window.pixelBatch("5101-mono",[
function(){
const laryngoscope_mono = (() => {
  // 喉頭鏡 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 68, MX = -4, MY = -3;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    let a = 0;
    if (f >= 24 && f < 30) a = (f - 23) / 6;
    else if (f >= 30 && f < 39) a = 1;
    else if (f === 39) a = 0.7;
    else if (f === 40) a = 0.25;
    else if (f === 41) a = -0.09;
    const lit = f < 24 || f >= 42;
    part(() => {
      cyl(12, 22, 15, 38, 0.12, 0.95);
      for (let y = 30; y <= 52; y += 4) {
        line(12.5, y, 26, y, B, 2);
        line(15, y + 1.2, 19, y + 1.2, W, 2);
      }
      cyl(10, 57, 19, 7, 0.1, 0.9);
      cyl(11, 22, 17, 5, 0.2, 1);
    }, "grip");
    part(() => {
      xf(a * 0.98, 20, 18);
      poly([[20, 12], [38, 10], [50, 13], [58, 19], [64, 28], [60, 31], [53, 25], [44, 21], [32, 20], [20, 22]],
        (x, y) => y < 13.8 || (x > 46 && y < 0.62 * x - 15.5) ? W : y > 19 ? 0.4 : 0.8);
      line(27, 15.4, 45, 16.4, B, 2);
      line(45, 16.4, 58, 24, B, 2);
      seg(30, 22, 46, 24, 1.2, 1, 0.3, 0.9);
      seg(46, 24, 57, 31, 1, 0.8, 0.3, 0.9);
    });
    part(() => {
      xf(0);
      box(13, 11, 14, 12, 0.7, 3);
      ell(20, 17, 3.4, 3.4, B);
      ell(20, 17, 2.1, 2.1, 0.3, 1);
    }, "hinge");
    xf(a * 0.98, 20, 18);
    part(() => {
      ell(47, 25, 2.9, 2.9, lit ? W : 0.15, lit ? W : 0.7);
    });
    if (lit) {
      const r = (f >> 2) % 2;
      fx(() => {
        for (const d of [[0.2, 1], [0.75, 0.75], [-0.4, 1], [1, 0.3]]) {
          const n = Math.hypot(d[0], d[1]), ux = d[0] / n, uy = d[1] / n;
          line(47 + ux * 5.5, 25 + uy * 5.5, 47 + ux * (10 + r * 3), 25 + uy * (10 + r * 3), B, 3);
        }
      });
      spark(52, 36 + r, 2);
    }
    xf(0);
    if (f >= 41 && f < 45) spark(33, 30, 3);
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return laryngoscope_mono;
},
function(){
const ambu_bag_mono = (() => {
  // 手押し蘇生バッグ 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 76, MX = 4, MY = -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const t = f / 48 * Math.PI * 4;
    const sq = Math.max(0, Math.sin(t));
    const ry = 16 - 6 * sq, rx = 18 + 1.5 * sq;
    part(() => {
      cyl(58, 22, 6, 12, 0.2, 0.95, true);
      cyl(62, 24, 4, 8, 0.05, 0.55, true);
    }, "tail");
    part(() => {
      ell(44, 28, rx - 1, ry, 0.5, 1.08);
      for (const k of [-0.45, 0.35]) {
        for (let y = -ry + 2; y <= ry - 2; y += 0.4) {
          const w = Math.sqrt(1 - (y * y) / (ry * ry));
          dot(44 + k * (rx - 1) * w, 28 + y, B, 2);
        }
      }
      ell(36, 28 - ry * 0.52, 4.5, ry * 0.17 + 0.5, W);
      ell(53, 28 + ry * 0.55, 4, 1.1, W);
    });
    part(() => {
      cyl(14, 23, 9, 14, 0.2, 0.95);
      cyl(19, 23, 9, 10, 0.2, 0.95, true);
      cyl(25, 21, 5, 14, 0.05, 0.55, true);
      cyl(16, 17, 5, 7, 0.1, 0.7);
      cyl(12, 35, 13, 5, 0.2, 0.9);
    }, "valve");
    part(() => {
      poly([[14, 40], [23, 40], [33, 53], [4, 53]], (x, y) => x < 15 && y > 44 ? W : x > 24 ? 0.45 : 0.78);
      seg(15, 42, 9, 50, 0.8, 0.8, W);
    }, "mask");
    part(() => {
      ell(18.5, 54, 15, 4.5, 0.15, 0.85);
      ell(18.5, 53, 10, 1.8, 0.1);
    }, "rim");
    if (sq > 0.15) {
      const p = (f % 12) / 12;
      fx(() => {
        for (let k = 0; k < 3; k++) {
          const x = 10 + k * 8, y = 60 + p * 3 + (k === 1 ? 1 : 0);
          line(x, y, x - 2 + k * 2, y + 3.5, k === 1 ? W : B, 3);
        }
        line(3, 59 + p * 2, 1, 63 + p * 2, B, 2);
        line(35, 58 + p * 2, 38, 62 + p * 2, B, 2);
      });
    }
    if (sq > 0.6) {
      fx(() => {
        for (const s of [-1, 1]) {
          const y = 28 + s * (ry + 4);
          line(39, y, 37, y + s * 3, B, 2);
          line(45, y, 45, y + s * 3, B, 2);
          line(51, y, 53, y + s * 3, B, 2);
        }
      });
    }
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ambu_bag_mono;
},
function(){
const insulin_pump_mono = (() => {
  // 携帯インスリンポンプ 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const P = [[25, 20], [30, -1], [60, 6], [52, 42]];
    const bez = (t) => {
      const u = 1 - t;
      return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]);
    };
    part(() => {
      for (let k = 0; k < 24; k++) {
        const a = bez(k / 24), b = bez((k + 1) / 24);
        seg(a[0], a[1], b[0], b[1], 1.7, 1.7, W);
      }
    }, "tube");
    for (let k = 0; k < 3; k++) {
      const p = bez(((f % 16) / 16 + k) / 3);
      ell(p[0], p[1], 1.5, 1.5, B);
      dot(p[0] - 0.4, p[1] - 0.6, W, 2);
    }
    part(() => {
      ell(51, 47, 13, 11, 0.45, 1);
      ell(51, 47, 10, 8, 0.92);
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * Math.PI * 2;
        dot(51 + Math.cos(a) * 11.4, 47 + Math.sin(a) * 9.4, B, 2);
      }
    }, "patch");
    part(() => {
      ell(52, 45, 5.5, 5, 0.1, 0.8);
      box(49, 38, 7, 6, 0.75, 2);
    }, "port");
    part(() => {
      box(5, 24, 36, 37, 0.5, 6);
      box(11, 18, 16, 8, 0.75, 2);
    }, "body");
    part(() => {
      box(9, 28, 28, 19, 0.15, 2);
      rect(11, 30, 24, 15, B);
    }, "screen");
    const on = f % 16 < 10;
    poly([[20, 31], [25, 39.5], [15, 39.5]], on ? W : 0.25);
    ell(20, 39.5, 4.6, 3.8, on ? W : 0.25);
    if (on) ell(18.3, 39.5, 1.1, 1.8, B);
    for (let k = 0; k < 4; k++) rect(28, 41 - k * 3, 6, 2, k <= (f >> 3) % 4 ? W : 0.2);
    for (let k = 0; k < 3; k++) {
      part(() => {
        ell(13 + k * 10, 54, 3.4, 3.2, k === 1 ? 0.05 : 0.45, k === 1 ? 0.7 : 1);
      }, "btn" + k);
    }
    spark(34, 26, f % 24 < 6 ? 2 : 1);
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return insulin_pump_mono;
},
function(){
const blood_pack_mono = (() => {
  // 輸血用の血液パック 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const th = 0.085 * Math.sin(ph);
    const sx = -th * 46;
    part(() => {
      const pts = [[34 + sx, 54], [34 + sx * 0.5, 58], [40, 62], [50, 61], [54, 55]];
      for (let k = 0; k < 4; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 1.4, 1.4, 0.2);
    });
    part(() => { box(51, 50, 7, 6, 0.7, 1); }, "clamp");
    xf(th, 34, 4);
    part(() => {
      ell(34, 6, 3.8, 3.8, 0.4, 1);
      ell(34, 6, 1.4, 1.4, E);
    });
    part(() => {
      box(27, 8, 15, 7, 0.7, 2);
      rect(31, 10, 7, 2, 0.1);
    });
    part(() => {
      box(16, 13, 37, 30, 0.85, 6);
      const wave = (x) => 18.5 + 1.2 * Math.sin(x * 0.35 + ph * 3);
      shape(18, 16, 50, 40, (x, y) => {
        const ex = Math.max(22 - x, x - 46, 0), ey = Math.max(y - 36, 0);
        if (ex * ex + ey * ey > 17 || y < wave(x)) return null;
        if (y < wave(x) + 1.4) return W;
        return x > 45 || y > 36 ? 0.06 : x > 40 || y > 32 ? 0.16 : x < 22 ? 0.45 : 0.3;
      });
      seg(20.5, 20, 20.5, 33, 0.7, 0.7, W);
      dot(20.5, 36.5, W, 3);
    });
    part(() => {
      box(25, 23, 22, 15, 0.97, 1);
      poly([[30, 25.5], [33.3, 31], [26.7, 31]], B);
      ell(30, 31.5, 3, 2.6, B);
      dot(28.8, 31, W, 2);
      for (let k = 0; k < 3; k++) rect(36, 27 + k * 3, k === 2 ? 5 : 8, 1, B);
    });
    part(() => {
      cyl(31, 42, 7, 4, 0.2, 0.9);
      box(29, 45, 11, 11, 0.95, 3);
      rect(31, 51.5, 7, 3.5, 0.2);
    });
    const d = f % 16;
    if (d < 10) {
      const y = 46 + Math.min(5, d * d * 0.08 + d * 0.1);
      ell(34, y + 0.6, 1.3, 1.5, B);
      dot(34, y - 1, B, 2);
    } else {
      dot(31.5, 51, B, 2);
      dot(36.5, 51, B, 2);
    }
    xf(0);
    spark(11, 20, 1 + ((f >> 3) % 2));
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return blood_pack_mono;
},
function(){
const pelvis_bone_mono = (() => {
  // 骨盤の骨 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 70, MX = 1, MY = -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const L = [[5, 18], [8, 12], [15, 10], [23, 12], [28, 18], [29, 28], [23, 33], [23, 40], [28, 46], [34, 48], [34, 55], [29, 53], [26, 58], [19, 60], [13, 55], [13, 49], [17, 42], [11, 35], [6, 27]];
    const mirror = (p) => p.map((q) => [67 - q[0], q[1]]);
    for (const side of [0, 1]) {
      const m = (x) => side ? 67 - x : x;
      part(() => {
        poly(side ? mirror(L) : L, (x, y) => {
          const u = side ? 67 - x : x;
          if (y < 14 || (u < 10 && y < 26)) return W;
          if (side ? u < 10 : u > 25 && y < 36) return 0.68;
          return y > 54 ? 0.7 : 0.92;
        });
        ell(m(16), 23, 6.5, 8, side ? 0.45 : 0.55, 0.85);
        seg(m(8), 15, m(15), 12.5, 0.8, 0.8, W);
        seg(m(15), 12.5, m(24), 15.5, 0.8, 0.8, W);
        line(m(9), 20, m(19), 36, W, 3);
        ell(m(20.5), 51.5, 4.5, 3.8, B);
        ell(m(20.5), 51.5, 3.2, 2.6, E);
      }, "wing" + side);
    }
    part(() => {
      poly([[24, 14], [43, 14], [41, 26], [36, 39], [33.5, 42], [31, 39], [26, 26]], (x) => x < 30 ? W : x > 38 ? 0.6 : 0.86);
      for (let k = 0; k < 4; k++) {
        const y = 19 + k * 5, dx = 4.5 - k * 0.8;
        ell(33.5 - dx, y, 1.3, 1.1, B);
        ell(33.5 + dx, y, 1.3, 1.1, B);
        line(31, y + 2.5, 36, y + 2.5, B, 1);
      }
      rect(29, 14, 10, 2, W);
    }, "sacrum");
    const glow = Math.sin(ph * 2);
    for (const side of [0, 1]) {
      const x = side ? 52 : 15, on = side ? glow < 0 : glow >= 0;
      part(() => {
        ell(x, 43, 5.5, 5.5, 0.4, 1);
        ell(x, 43, 3.2, 3.2, B);
        ell(x, 43, 2, 2, on ? W : 0.25);
      }, "joint" + side + on);
      if (on) spark(x, 43, 3 + (Math.abs(glow) > 0.7 ? 2 : 0));
    }
    const ring = L.slice(0, 5).concat([[34, 13]], mirror(L.slice(0, 5)).reverse(), mirror(L.slice(5)), L.slice(5).reverse());
    const total = ring.length;
    for (let s = 0; s < 2; s++) {
      for (let k = 0; k < 4; k++) {
        const t = ((f / 48 + s / 2) * total - k * 0.35 + total) % total;
        const i = Math.floor(t), a = ring[i], b = ring[(i + 1) % total], u = t - i;
        const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        if (k === 0) spark(x, y, 2);
        else fx(() => dot(x, y, W, k < 3 ? 3 : 2));
      }
    }
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pelvis_bone_mono;
},
function(){
const mohawk_hair_mono = (() => {
  // 逆立つモヒカン 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = -1, MY = 1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    part(() => {
      rect(28, 56, 12, 6, 0.6);
      box(19, 59, 30, 6, 0.2, 3);
    }, "neck");
    for (const x of [16, 52]) {
      part(() => {
        ell(x, 46, 4, 5, 0.55, 1);
        ell(x, 46, 1.5, 2.5, 0.35);
      }, "ear" + x);
    }
    part(() => {
      ell(34, 44, 17.5, 18, 0.55, 1.12);
      shape(16, 26, 52, 42, (x, y, X, Y) => {
        const nx = (x - 34) / 17.5, ny = (y - 44) / 18;
        if (nx * nx + ny * ny > 1 || y > 33 + Math.abs(x - 34) * 0.35 || Math.abs(x - 34) < 6) return null;
        return (X % 3 === 0 && Y % 3 === 0) || ((X + 1) % 3 === 0 && (Y + 2) % 3 === 0) ? B : 0.62;
      });
    }, "head");
    part(() => {
      for (const x of [27, 41]) {
        ell(x, 45, 2.6, 3, B);
        dot(x - 0.8, 43.6, W, 3);
      }
      seg(22, 40, 30, 41.5, 0.8, 1.2, B);
      seg(46, 40, 38, 41.5, 0.8, 1.2, B);
      for (const x of [22.5, 45.5]) for (let k = -1; k <= 1; k++) line(x + k * 1.6, 50.5, x + k * 1.6 - 0.8, 52, B, 1);
      line(34, 48.5, 34, 50, B, 2);
      line(34, 50, 33, 50, B, 2);
      poly([[28, 53], [40, 53], [37, 57], [31, 57]], B);
      rect(29, 53, 11, 1.2, W);
    }, "face");
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const d = i - 3;
      const t = ((f - i * 4 + 48) % 48);
      const hop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
      const a = d * 0.36;
      const len = 26 - Math.abs(d) * 1.2 + hop * 2.2;
      const bx = 34 + d * 2.2, by = 32 + Math.abs(d) * 0.8;
      const tx = bx + Math.sin(a) * len, ty = by - Math.cos(a) * len;
      const nx = Math.cos(a), ny = Math.sin(a);
      part(() => {
        poly([[bx - nx * 4.5, by - ny * 4.5], [(bx + tx) / 2 - nx * 3.8, (by + ty) / 2 - ny * 3.8], [tx + nx * hop * 2.5, ty + ny * hop * 2.5], [(bx + tx) / 2 + nx * 3.8, (by + ty) / 2 + ny * 3.8], [bx + nx * 4.5, by + ny * 4.5]],
          (x, y) => (x - bx) * nx + (y - by) * ny < 0 ? 0.4 : 0.14);
        seg(bx - nx * 2, by - ny * 2 - 3, (bx + tx) / 2 - nx * 1.5 + Math.sin(a) * 3, (by + ty) / 2 - ny * 1.5 - Math.cos(a) * 3, 0.6, 0.6, W, null, true);
        if (hop > 0.4) line((bx + tx) / 2 - nx, (by + ty) / 2 - ny, tx - Math.sin(a) * 4, ty + Math.cos(a) * 4, W, 2);
      });
      if (hop > 0.8) spark(tx + nx * 4, ty + ny * 4 + 2, 2);
    }
    part(() => {
      ell(34, 32, 9.5, 4, 0.05, 0.3);
      seg(29, 31, 33, 29.5, 0.6, 0.6, W);
    }, "root");
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mohawk_hair_mono;
},
function(){
const yawn_mouth_mono = (() => {
  // 大あくびの口 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 2, MY = 1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    let o = 1;
    if (f >= 14 && f < 22) o = 1 - (f - 13) / 9 * 0.85;
    else if (f >= 22 && f < 36) o = 0.15;
    else if (f >= 36) o = 0.15 + (f - 35) / 13 * 0.85;
    part(() => {
      ell(31, 34, 27, 29, 0.6, 1.18);
    }, "face");
    for (const x of [12, 50]) for (let k = -1; k <= 1; k++) line(x + k * 3, 32.5, x + k * 3 - 2, 35.5, B, 2);
    const lift = o > 0.6 ? 0 : 1;
    for (const s of [-1, 1]) {
      const cx = 31 + s * 12;
      seg(cx - s * 5, 21 + lift, cx, 23, 0.9, 1.1, B);
      seg(cx, 23, cx + s * 5, 20 + lift, 1.1, 0.8, B);
      seg(cx - s * 5, 15 - o * 2, cx + s * 4, 13 - o * 2 + lift, 1.2, 0.8, B);
    }
    line(30, 29, 31, 30, B, 2);
    line(31, 30, 32, 30, B, 2);
    line(32, 30, 33, 29, B, 2);
    const rx = 8 + 8 * o, ry = 2.5 + 13 * o, cy = 36 + ry * 0.75;
    part(() => {
      ell(31, cy, rx + 1.8, ry + 1.8, 0.45);
      ell(31, cy, rx, ry, 0.08);
      if (o > 0.35) {
        ell(31, cy - ry * 0.18, rx * 0.55, ry * 0.45, B);
        ell(31, cy - ry * 0.45, 1.8, ry * 0.24, 0.5, 1);
        ell(31, cy + ry * 0.62, rx * 0.72, ry * 0.42, 0.35, 0.8, true);
        line(31, cy + ry * 0.4, 31, cy + ry * 0.85, B, 2);
      }
      shape(31 - rx, cy - ry, 31 + rx, cy + ry, (x, y) => {
        const nx = (x - 31) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 0.95) return null;
        const top = cy - ry * Math.sqrt(Math.max(0, 1 - nx * nx * 0.8));
        const bot = cy + ry * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        const gap = Math.abs(((x - 31 + 52.5) % 5) - 2.5) > 2.2;
        if (y < top + 1.5 + 2.5 * Math.min(1, o * 1.5)) return gap ? B : W;
        if (y > bot - 2.8 && Math.abs(nx) > 0.35 && o > 0.35) return gap ? B : W;
        return null;
      });
    });
    if (o > 0.3) {
      for (const s of [-1, 1]) {
        const x = 31 + s * 19, y = 23 + (f % 12) * 0.15;
        part(() => {
          poly([[x, y - 1.5], [x + 2.8, y + 4], [x - 2.8, y + 4]], W);
          ell(x, y + 4, 2.8, 2.6, 0.7, 1);
          dot(x + 0.8, y + 4.8, B, 2);
        });
      }
    }
    if (f >= 18 && f < 36) {
      const t = (f - 18) / 18;
      const x = 51 + t * 6, y = 46 - t * 16, r = 3 + Math.sin(t * Math.PI) * 2;
      part(() => {
        ell(x, y, r, r * 0.85, 0.75, 1);
        ell(x + r * 0.9, y - r * 0.4, r * 0.75, r * 0.65, 0.75, 1);
        ell(x - r * 0.6, y + r * 0.6, r * 0.55, r * 0.5, 0.75, 1);
      });
    }
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return yawn_mouth_mono;
},
function(){
const pinched_fingers_mono = (() => {
  // 指先をすぼめた手 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 74, MX = 2, MY = 4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const s = Math.sin(f / 48 * Math.PI * 8);
    const dy = Math.round(-3 * s);
    part(() => {
      poly([[24, 55], [46, 55], [49, 64], [21, 64]], (x) => x < 28 ? 0.55 : x > 42 ? 0.12 : 0.3);
      box(22, 52 + Math.round(dy * 0.4), 27, 6, 0.75, 2);
    });
    xf(0, 0, 0, 0, dy);
    part(() => {
      poly([[26, 44], [45, 44], [43, 55], [27, 55]], (x) => x > 40 ? 0.65 : 0.9);
    });
    part(() => { ell(35, 40, 14, 11, 0.55, 1.1); });
    const finger = (a, b, c, r) => {
      part(() => {
        seg(a[0], a[1], b[0], b[1], r + 0.8, r + 0.2, 0.62, 1.1);
        seg(b[0], b[1], c[0], c[1], r + 0.2, r - 1, 0.62, 1.1);
        line(b[0] - 2, b[1] + 0.5, b[0] + 2, b[1], B, 1);
      });
    };
    const nail = (x, y, rx, ry) => {
      part(() => {
        ell(x, y, rx, ry, 0.95);
        dot(x - 0.5, y - 0.8, W, 2);
      });
    };
    finger([45, 40], [46, 25], [39, 14], 3.3);
    finger([41, 36], [42, 20], [37, 9], 3.6);
    finger([25, 37], [24, 21], [30, 9], 3.8);
    finger([33, 35], [33, 18], [34, 7], 3.8);
    for (const n of [[34, 7.5], [30, 9.5], [37.5, 10]]) nail(n[0], n[1], 1.7, 2.1);
    finger([24, 46], [17, 33], [28, 17], 4.2);
    nail(27, 18, 1.8, 2.4);
    line(29, 44, 37, 46, B, 2);
    xf(0);
    const big = Math.abs(s) > 0.4;
    fx(() => {
      for (const sd of [-1, 1]) {
        const x = 34 + sd * 23;
        const off = s > 0 ? 3 : -3;
        line(x, 20 + off, x + sd * 3, 25 + off, B, 3);
        line(x + sd * 3, 25 + off, x + sd * 3, 31 + off, B, 3);
        if (big) {
          line(x + sd * 6, 18 + off, x + sd * 8, 23 + off, B, 2);
          line(x - sd * 2, 36 + off, x + sd * 2, 40 + off, B, 2);
        }
      }
      line(15, 10 - dy, 19, 14 - dy, B, 3);
      line(52, 8 - dy, 48, 13 - dy, B, 3);
    });
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pinched_fingers_mono;
},
function(){
const wimshurst_machine_mono = (() => {
  // ウィムズハースト起電機 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 2, MY = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const spin = f / 48 * Math.PI * 2;
    part(() => {
      box(6, 56, 56, 8, 0.45, 2);
      rect(10, 60, 48, 1, 0.1);
    }, "base");
    part(() => {
      box(18, 40, 6, 17, 0.35, 1);
      box(44, 40, 6, 17, 0.35, 1);
    }, "posts");
    const disc = (cx, cy, r, dir, tone, foil) => {
      part(() => {
        shape(cx - r, cy - r, cx + r, cy + r, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r) return null;
          if (d > r - 1.5) return dx + dy < 0 ? W : 0.4;
          const a = Math.atan2(dy, dx) + dir * spin * 0.5;
          const u = (a / (Math.PI / 4) % 1 + 1) % 1;
          if (d > r * 0.45 && d < r - 3 && u < 0.34) return u < 0.05 || u > 0.29 ? B : foil;
          return dx + dy < -r * 0.6 ? tone + 0.2 : tone;
        });
      });
    };
    disc(38, 33, 19, -1, 0.22, 0.8);
    disc(31, 37, 19, 1, 0.68, 1);
    part(() => {
      ell(31, 37, 5, 5, 0.2, 1);
      ell(31, 37, 1.8, 1.8, B);
    }, "hub");
    line(22, 24, 40, 50, B, 3);
    part(() => {
      ell(22, 24, 1.6, 1.6, W);
      ell(40, 50, 1.6, 1.6, W);
    }, "brush");
    part(() => {
      seg(11, 38, 13, 14, 1.3, 1.3, 0.35, 1);
      seg(13, 38, 18, 38, 1.3, 1.3, 0.35, 1);
      seg(58, 36, 55, 14, 1.3, 1.3, 0.35, 1);
      seg(51, 36, 57, 36, 1.3, 1.3, 0.35, 1);
    }, "rods");
    for (const x of [16, 52]) {
      part(() => {
        ell(x, 11, 7, 7, 0.05, 1);
        ell(x - 2.5, 8.5, 1.5, 1.3, W);
      }, "ball" + x);
    }
    if (f % 8 < 6) {
      const seed = f >> 1;
      const pts = [[23, 11]];
      for (let k = 1; k < 5; k++) {
        const j = ((seed * 7 + k * 13) % 9) - 4;
        pts.push([23 + k * 4.4, 11 + j * (k % 2 ? 1 : -1) * 0.9]);
      }
      pts.push([45, 11]);
      fx(() => {
        for (let k = 0; k < 5; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], W, 3);
        line(pts[2][0], pts[2][1], pts[2][0] + 2, pts[2][1] + 6, W, 2);
      });
      spark(23, 11, 2);
      spark(45, 11, 2);
    }
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return wimshurst_machine_mono;
},
function(){
const bell_jar_vacuum_mono = (() => {
  // 真空ベル鐘の実験 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const base = new Float32Array(N), layer = new Float32Array(N).fill(-1), over = new Uint8Array(N);
  const cache = {};
  const NEAR = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  const B = 0, W = 1, E = -2;
  let g = base, used = [], CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + MX + 0.5) * K;
  const devY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + MY + 0.5) * K;
  function put(i, v) {
    if (g === over) over[i] = v === E ? 0 : v > 0.5 ? 2 : 1;
    else if (g === layer) {
      if (layer[i] === -1) used.push(i);
      layer[i] = v === E ? -3 : v;
    } else base[i] = v === E ? -1 : v;
  }
  // fn(lx, ly, px, py) は明るさ 0..1 / E(くり抜き) / null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const X = devX(k & 1 ? x1 : x0, k & 2 ? y1 : y0), Y = devY(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(c));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(d));
    const solid = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - MY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - MX - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && (g === layer ? layer[i] < 0 : base[i] < 0)) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v !== null) put(i, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    const ax = rx + 0.25, ay = ry + 0.25;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      return mix(lo, hi, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.55);
    }, clip);
  }
  function rect(x, y, w, h, v, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v, clip);
  }
  // 面取りのある角丸箱
  function box(x, y, w, h, v, r) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, q = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const ex = Math.max(x0 + q - lx, lx - x1 + q, 0), ey = Math.max(y0 + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.3) return null;
      if (ly < y0 + 1.1) return mix(v, 1, 0.85);
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return v * 0.4;
      if (lx < x0 + 1.4) return mix(v, 1, 0.5);
      return lx > x0 + w * 0.72 ? v * 0.75 : v;
    });
  }
  // 円柱（横倒しは horizontal）
  function cyl(x, y, w, h, lo, hi, horizontal) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      return mix(lo, hi, 1.1 - Math.abs(t - 0.3) * 1.6);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v, hi, clip) {
    const R = Math.max(r0, r1) + 0.6, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t + 0.2;
      if (qx * qx + qy * qy > r * r) return null;
      if (hi === undefined || hi === null) return v;
      return mix(v, hi, 0.5 + (qx * 0.6 + qy * 0.8) / r);
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, v, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    shape(a, b, c, d, (x, y, X, Y) => (inPoly(p, x, y) ? (typeof v === "function" ? v(x, y, X, Y) : v) : null), clip);
  }
  // 画素指定の太さを持つ点と線
  function stamp(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let y = y0; y < y0 + w; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(y * S + x, v);
    }
  }
  function dot(x, y, v, w) { stamp(devX(x, y), devY(x, y), v, w || 2); }
  function line(x0, y0, x1, y1, v, w) {
    const a = devX(x0, y0), b = devY(x0, y0), c = devX(x1, y1), d = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
    for (let k = 0; k <= n; k++) stamp(a + (c - a) * k / n, b + (d - b) * k / n, v, w || 2);
  }
  function compose(p) {
    const at = p.at, val = p.val, edge = p.edge;
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k];
      for (let n = 0; n < NEAR.length; n++) {
        const j = i + NEAR[n];
        if (base[j] >= 0) base[j] = 0;
      }
    }
    for (let k = 0; k < at.length; k++) base[at[k]] = val[k] < 0 ? -1 : val[k];
  }
  // 重なる部品に黒い境界線をつけて合成（key があれば静止部品として使い回す）
  function part(fn, key) {
    let p = key && cache[key];
    if (!p) {
      used = [];
      g = layer;
      fn();
      g = base;
      const edge = used.filter((i) => layer[i] >= 0 && (layer[i - 1] < 0 || layer[i + 1] < 0 || layer[i - S] < 0 || layer[i + S] < 0));
      p = { at: used, val: used.map((i) => layer[i]), edge };
      for (const i of used) layer[i] = -1;
      if (key) cache[key] = p;
    }
    compose(p);
  }
  // 輪郭をつけない光・煙・動きの線（明るさ0.5超は白＋黒ふち）
  function fx(fn) {
    const under = g;
    g = over;
    fn();
    g = under;
  }
  function spark(x, y, r) {
    fx(() => {
      const X = devX(x, y), Y = devY(x, y), n = Math.round(r * K);
      for (let k = -n; k <= n; k++) { stamp(X + k, Y, W, 2); stamp(X, Y + k, W, 2); }
      if (n > 3) stamp(X, Y, W, 4);
    });
  }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const k = 0.5 - 0.5 * Math.cos(ph + 1.9);
    const stroke = Math.sin(ph * 4);
    part(() => {
      box(4, 52, 48, 7, 0.65, 2);
      box(9, 58, 38, 6, 0.2, 1);
    }, "stand");
    part(() => { seg(50, 55, 58, 55, 1.6, 1.6, 0.1, 0.6); }, "hose");
    part(() => {
      cyl(55, 38, 8, 20, 0.05, 0.7);
      cyl(54, 36, 10, 4, 0.2, 1);
      cyl(54, 57, 10, 5, 0.2, 1);
    }, "pump");
    const hy = 24 + Math.round(5 * stroke);
    part(() => {
      cyl(58, hy, 3, 37 - hy, 0.3, 1);
      box(54, hy - 4, 11, 5, 0.35, 2);
    });
    const r = 7 + 9 * k;
    const by = 45 - r;
    part(() => {
      ell(28, by, r, r * 1.08, 0.04, 0.72);
      ell(28 - r * 0.4, by - r * 0.45, r * 0.18 + 0.5, r * 0.26 + 0.5, W);
      poly([[28, by + r], [31, by + r + 4], [25, by + r + 4]], 0.3);
    });
    part(() => {
      line(28, by + r + 4, 26, 51, B, 2);
      box(22, 49, 13, 4, 0.4, 1);
    });
    const inside = (x, y, m) => {
      const rr = 21 - m;
      if (y > 51) return false;
      if (y >= 29) return Math.abs(x - 28) <= rr;
      return (x - 28) * (x - 28) + (y - 29) * (y - 29) <= rr * rr;
    };
    part(() => {
      shape(6, 7, 50, 51, (x, y) => {
        if (!inside(x, y, 0) || inside(x, y, 1.8)) return null;
        return x < 20 ? W : x > 40 ? 0.55 : 0.85;
      });
      box(8, 49, 41, 4, 0.7, 1);
    }, "jar");
    part(() => { ell(28, 6, 4, 3, 0.4, 1); }, "knob");
    fx(() => {
      line(11, 29, 11, 43, B, 1);
      line(12.5, 27, 12.5, 31, B, 1);
      for (let a = 3.45; a < 4.3; a += 0.04) dot(28 + Math.cos(a) * 17, 29 + Math.sin(a) * 17, B, 2);
      line(45, 34, 45, 45, B, 1);
      if (Math.cos(ph * 4) > 0) {
        const p = (f % 6) / 6;
        dot(37 + p * 6, 46.5, B, 3);
        dot(40 + p * 6, 44.5, B, 2);
        dot(14 + p * 5, 47, B, 3);
      }
    });
    if (k > 0.85) {
      fx(() => {
        line(2, 18, 5, 21, B, 3);
        line(2, 30, 5, 30, B, 3);
        line(54, 18, 51, 21, B, 3);
      });
    }
  };

  function flush() {
    px.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x, v = base[i];
        if (v < 0) continue;
        px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        if (base[i - 1] < 0 || base[i + 1] < 0 || base[i - S] < 0 || base[i + S] < 0) {
          for (let n = 0; n < NEAR.length; n++) {
            const j = i + NEAR[n];
            if (base[j] < 0) px[j] = BLACK;
          }
        }
      }
    }
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (over[i] !== 2) continue;
      for (let n = 0; n < 8; n++) {
        const j = i + NEAR[n];
        if (over[j] !== 2) px[j] = BLACK;
      }
    }
    for (let i = 0; i < N; i++) if (over[i]) px[i] = over[i] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(-1);
    over.fill(0);
    g = base;
    xf(0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bell_jar_vacuum_mono;
}
]);
