window.pixelBatch("5121-mono",[
function(){
const deck_chair_mono = (() => {
  // 縞布のデッキチェア 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 76, MX = 2, MY = 4;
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
    const puff = 2.5 + 2.5 * Math.sin(ph * 2);
    part(() => {
      seg(41, 9, 52, 61, 1.8, 1.8, 0.15, 0.55);
      seg(44, 27, 20, 61, 1.8, 1.8, 0.15, 0.55);
      seg(35, 43, 50, 49, 1.3, 1.3, 0.15, 0.55);
    }, "back");
    part(() => {
      const L = [], R = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const bulge = Math.sin(u * Math.PI) * puff;
        const sag = u * u * 9;
        L.push([9 + u * 9 - bulge + sag * 0.2, 10 + u * 40 + sag * 0.3]);
        R.push([39 + u * 9 - bulge * 0.7 + sag * 0.2, 10 + u * 37 + sag * 0.3]);
      }
      poly(L.concat(R.slice().reverse()), (x, y) => {
        const u = Math.max(0, Math.min(1, (y - 11) / 41));
        const left = 9 + u * 9 - Math.sin(u * Math.PI) * puff * 0.85 + u * u * 1.8;
        const w = (x - left) / 30;
        const stripe = Math.floor(w * 7);
        const shade = u > 0.82 || w > 0.88;
        if (((stripe % 2) + 2) % 2) return shade ? 0.75 : W;
        const hi = Math.abs(u - 0.45) < 0.1 + puff * 0.02 && w < 0.7;
        return shade ? 0.08 : hi ? 0.45 : 0.25;
      });
    });
    part(() => {
      seg(6, 10, 42, 10, 2.4, 2.4, 0.4, 0.95);
      seg(18, 54, 52, 51, 2.4, 2.4, 0.4, 0.95);
    }, "bars");
    part(() => { seg(7, 11, 22, 62, 2.2, 2.2, 0.3, 0.85); }, "front1");
    part(() => {
      seg(20, 37, 5, 62, 2.2, 2.2, 0.3, 0.85);
      seg(17, 39, 38, 36, 2, 2, 0.45, 0.95);
      seg(38, 36, 40, 44, 1.5, 1.5, 0.3, 0.85);
    }, "front2");
    for (const p of [[14, 36], [20, 38], [38, 36]]) {
      ell(p[0], p[1], 1.6, 1.6, B);
      dot(p[0], p[1], W, 2);
    }
    const th = 0.22 * Math.sin(ph * 2 + 0.6);
    line(42, 10, 54, 18, B, 2);
    xf(th, 54, 17, 2, 2);
    part(() => {
      ell(52, 29, 12, 12, 0.6, 1.05);
      for (let r = 8; r <= 11; r += 3) {
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * Math.PI * 2;
          dot(52 + Math.cos(a) * r, 29 + Math.sin(a) * r, B, 2);
        }
      }
    });
    part(() => {
      ell(52, 29, 6.5, 6.5, 0.65, 1.1);
      shape(45, 22, 59, 36, (x, y) => {
        const d = Math.hypot(x - 52, y - 29);
        return d < 6.8 && d > 4.4 && y > 28 ? 0.1 : null;
      });
    });
    part(() => {
      seg(55, 34, 57, 42, 1.5, 1.8, 0.1, 0.4);
      seg(54, 34, 52, 40, 1.5, 1.2, 0.15, 0.5);
    });
    xf(0);
    fx(() => {
      const p = f % 16;
      for (const [x, y] of [[44, 4], [52, 55]]) {
        line(x + p * 0.4, y, x + 7 + p * 0.4, y, B, 2);
        line(x + 7 + p * 0.4, y, x + 8 + p * 0.4, y - 1.5, B, 2);
        line(x + 8 + p * 0.4, y - 1.5, x + 6 + p * 0.4, y - 2.5, B, 2);
      }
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
return deck_chair_mono;
},
function(){
const barrel_table_mono = (() => {
  // 酒樽の丸テーブル 1bit 12fps 48コマ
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
    part(() => {
      shape(13, 35, 55, 63, (x, y) => {
        const u = (y - 35) / 28;
        const half = 16 + Math.sin(u * Math.PI) * 5;
        const dx = x - 34;
        if (Math.abs(dx) > half) return null;
        const w = dx / half;
        const seam = Math.abs(((w * 3.6 + 10) % 1) - 0.5) < 0.08;
        if (seam) return B;
        return w < -0.75 ? 0.45 : w < -0.35 ? 0.8 : w < 0.2 ? 0.6 : w < 0.65 ? 0.4 : 0.2;
      });
      for (const y0 of [41, 55]) {
        shape(12, y0 - 0.5, 56, y0 + 3, (x, y) => {
          const u = (y - 35) / 28;
          const half = 16.5 + Math.sin(u * Math.PI) * 5;
          if (Math.abs(x - 34) > half) return null;
          return y < y0 + 0.6 ? W : y > y0 + 2.2 || x > 45 ? B : 0.15;
        });
        for (const x of [18, 30, 42, 50]) dot(x, y0 + 1.6, W, 2);
      }
    }, "barrel");
    part(() => {
      ell(34, 36, 30, 6.5, 0.25);
      ell(34, 33, 30, 6.5, 0.97);
      ell(34, 33.5, 28, 5.2, 0.75);
      line(14, 32, 30, 32, B, 1);
      line(36, 36, 52, 36, B, 1);
    }, "top");
    const fl = Math.round(Math.sin(ph * 6) + Math.sin(ph * 4) * 0.6);
    part(() => {
      ell(18, 9, 4.5, 4.5, 0.3, 1);
      ell(18, 9, 2.6, 2.6, E);
    }, "hang");
    part(() => {
      box(11, 30, 15, 4, 0.2, 1);
      poly([[13, 15], [23, 15], [25, 24], [23, 30], [13, 30], [11, 24]], (x, y) => Math.hypot(x - 18, (y - 24) * 0.8) < 4.8 ? W : 0.72);
      poly([[13, 15], [23, 15], [20, 11], [16, 11]], 0.15);
      box(10, 13, 17, 4, 0.2, 1);
    }, "lantern");
    part(() => {
      poly([[18, 18 - fl], [21, 24], [18, 28], [15, 24]], B);
      ell(18, 25, 2.2, 2.8, B);
      ell(18, 25.3, 1.1, 1.7, W);
      dot(18 + (fl > 0 ? 1 : 0), 20.5 - fl, W, 2);
    });
    line(13, 17, 13, 29, B, 2);
    line(23, 17, 23, 29, B, 2);
    fx(() => {
      const r = 11 + (fl > 0 ? 1 : 0);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2 + 0.4;
        if (Math.sin(a) < 0.7) line(18 + Math.cos(a) * r, 22 + Math.sin(a) * r, 18 + Math.cos(a) * (r + 1.5), 22 + Math.sin(a) * (r + 1.5), B, 2);
      }
    });
    part(() => {
      ell(55, 24, 5, 6, 0.75, 1);
      ell(55, 24, 2.4, 3.2, E);
    }, "grip");
    part(() => {
      box(40, 15, 15, 19, 0.45, 2);
      for (const x of [44, 49]) line(x, 20, x, 30, W, 3);
      rect(40, 30.5, 15, 2, B);
    }, "mug");
    part(() => {
      ell(44, 15, 5, 3.8, 0.85, 1.1);
      ell(50, 14, 5.5, 4.4, 0.85, 1.1);
      ell(54, 16, 3, 3, 0.85, 1.1);
      ell(41, 19, 2, 3, 0.85, 1.1);
    }, "foam");
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 24;
      const x = 42 + (k * 11) % 15, y = 11 - (k % 2) * 2 - p * 0.2;
      if (p < 16) {
        part(() => {
          ell(x, y, 1.8, 1.8, W);
          dot(x + 0.4, y + 0.4, B, 1);
        });
      } else if (p < 20) {
        spark(x, y, 2);
      }
    }
    for (let k = 0; k < 3; k++) {
      const y = 29 - ((f + k * 8) % 16) * 0.6;
      dot(42 + k * 5, y, W, 2);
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
return barrel_table_mono;
},
function(){
const murphy_bed_mono = (() => {
  // 壁収納の跳ね上げベッド 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 76, MX = 3, MY = 2;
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
    const ease = (u) => u * u * (3 - 2 * u);
    if (f >= 14 && f < 24) o = 1 - ease((f - 13) / 11);
    else if (f >= 24 && f < 32) o = 0;
    else if (f >= 32 && f < 42) o = ease((f - 31) / 11);
    part(() => {
      box(3, 8, 24, 52, 0.55, 1);
      rect(9, 13, 18, 43, 0.15);
      line(11, 14, 11, 54, 0.6, 2);
      box(2, 4, 28, 6, 0.65, 1);
      box(2, 59, 27, 5, 0.45, 1);
    }, "cabinet");
    part(() => {
      line(11, 20, 24, 20, W, 2);
      box(13, 15, 4, 5, 0.65, 0);
      box(18, 16, 3, 4, 0.85, 0);
    }, "shelf");
    const a = -(1 - o) * Math.PI / 2;
    xf(a, 23, 52);
    part(() => { box(20, 49, 43, 6, 0.4, 1); });
    part(() => { box(23, 42, 39, 8, 0.94, 3); });
    part(() => { ell(29.5, 39, 7, 4.2, 0.65, 1.1); });
    part(() => {
      poly([[36, 40], [44, 38.5], [52, 39.5], [62, 40], [63, 50], [36, 49]], (x, y) => y < 41.5 ? W : ((x - 36) % 9 < 2 || (y > 45 && y < 47)) ? 0.8 : y > 47 ? 0.1 : 0.3);
      box(35, 40, 4, 10, 0.9, 1);
    });
    xf(0);
    if (o > 0.92) {
      part(() => {
        cyl(56, 55, 4, 8, 0.3, 1);
        box(54, 61, 8, 3, 0.2, 1);
      }, "leg");
    }
    part(() => {
      box(20, 50, 8, 10, 0.6, 2);
      ell(23, 52, 2.4, 2.4, B);
      ell(23, 52, 1.2, 1.2, W);
    }, "pivot");
    if (o > 0 && o < 1) {
      fx(() => {
        const r = 46 * 0.95;
        for (let k = 0; k < 9; k += 0.5) {
          const an = a - 0.1 - k * 0.04 + (f < 24 ? 0.5 : -0.1);
          dot(23 + Math.cos(an) * r, 52 + Math.sin(an) * r, B, 2);
        }
      });
    }
    part(() => {
      ell(52, 14, 7, 7, o === 1 ? W : 0.45);
      ell(55, 12, 5.8, 5.8, E);
    }, "moon" + (o === 1));
    if (o === 1) {
      const p = f % 8;
      spark(43, 31 - (p > 3 ? 1 : 0), 2);
      spark(56, 25 + (p > 3 ? 1 : 0), 1);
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
return murphy_bed_mono;
},
function(){
const vampire_coffin_mono = (() => {
  // 吸血鬼の棺 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 74, MX = 4, MY = 3;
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
    if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
    else if (f >= 28 && f < 36) o = 0;
    else if (f >= 36 && f < 44) o = (f - 35) / 8;
    const hex = [[18, 3], [38, 3], [50, 20], [40, 63], [16, 63], [6, 20]];
    part(() => { poly(hex, (x) => x > 28 ? 0.08 : 0.3); }, "shell");
    part(() => {
      poly([[20, 6], [36, 6], [46, 21], [37, 60], [19, 60], [10, 21]], (x) => x > 40 ? 0.45 : 0.68);
      poly([[24, 11], [35, 11], [44, 22], [36, 55], [22, 55], [15, 22]], B);
      for (let y = 27; y < 52; y += 6) dot(43.5 - (y - 22) * 0.21, y, W, 2);
    }, "lining");
    if (o > 0.55) {
      const blink = f >= 9 && f <= 10;
      for (const sd of [-1, 1]) {
        const x = 34.8 + sd * 4;
        if (blink) {
          line(x - 3, 29, x + 3, 29, W, 2);
        } else {
          poly([[x + sd * 3, 26], [x + sd * 2.4, 30], [x - sd * 0.5, 31], [x - sd * 2.2, 29]], W);
          dot(x, 29.2, B, 2);
        }
      }
    }
    const sq = 1 - 0.5 * o;
    const X = (x) => 6 + (x - 6) * sq;
    const skew = (x) => (x - 6) / 44 * o * 2;
    const M = (p) => p.map((q) => [X(q[0]), q[1] + (q[1] > 30 ? -skew(q[0]) : skew(q[0]))]);
    part(() => {
      poly(M(hex), (x, y) => y < 7 ? 0.7 : x < X(20) ? 0.45 : x > X(36) ? 0.05 : 0.18);
    });
    part(() => {
      poly(M([[20, 7], [36, 7], [46, 21], [37, 59], [19, 59], [10, 21]]), (x) => x > X(34) ? 0.12 : 0.32);
    });
    part(() => {
      poly(M([[22, 9], [34, 9], [43, 21], [35, 56], [21, 56], [13, 21]]), (x) => x < X(19) ? 0.2 : 0.06);
      line(X(18), 20, X(23), 46, W, 2);
      line(X(22), 14, X(18), 20, W, 2);
    });
    part(() => {
      poly(M([[26, 16], [30, 16], [30, 23], [36, 23], [36, 27], [30, 27], [30, 46], [26, 46], [26, 27], [20, 27], [20, 23], [26, 23]]), (x, y) => x < X(28) ? W : y > 40 ? 0.45 : 0.75);
    });
    for (const q of [[18, 5], [37, 5], [8, 20], [47, 20], [18, 60], [38, 60]]) {
      const m = M([q])[0];
      part(() => {
        ell(m[0], m[1], 2.2, 2.2, 0.55, 1.1);
      });
    }
    const flap = (f % 8 < 4) ? -3 : 2;
    const bx = 56, by = 36 + Math.round(3 * Math.sin(f / 48 * Math.PI * 4));
    part(() => {
      poly([[bx, by - 1], [bx - 5, by + flap - 2], [bx - 8, by + flap + 2], [bx - 5, by + 1], [bx - 3, by + 3], [bx, by + 2]], 0.12);
      poly([[bx, by - 1], [bx + 5, by + flap - 2], [bx + 8, by + flap + 2], [bx + 5, by + 1], [bx + 3, by + 3], [bx, by + 2]], 0.12);
      ell(bx, by + 1, 2.6, 3, 0.05, 0.45);
      dot(bx - 2, by - 3, B, 3);
      dot(bx + 2, by - 3, B, 3);
      dot(bx - 1, by, W, 2);
      dot(bx + 1, by, W, 2);
    });
    part(() => {
      ell(56, 12, 6.5, 6.5, 0.75, 1.1);
      ell(59, 10, 5.4, 5.4, E);
    }, "moon");
    const d = Math.round(2 * Math.sin(f / 48 * Math.PI * 2));
    fx(() => {
      for (const [x, y, w] of [[5, 59, 10], [2, 63, 15], [38, 61, 12], [44, 65, 14], [52, 57, 8]]) {
        const s = y % 2 ? d : -d;
        line(x + s, y, x + s + w, y, W, 3);
        line(x + s + 2, y - 1.5, x + s + w - 3, y - 1.5, W, 2);
      }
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
return vampire_coffin_mono;
},
function(){
const erasing_shield_mono = (() => {
  // 字消し板 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 76, MX = 1, MY = 8;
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
    const t = (f + 20) % 48;
    part(() => {
      poly([[5, 6], [56, 4], [62, 10], [63, 60], [6, 62]], (x, y) => x > 60 || y > 59 ? 0.75 : W);
      poly([[56, 4], [55, 11], [62, 10]], 0.55);
      for (let y = 14; y < 60; y += 8) line(8, y, 60, y, 0.7, 1);
      line(10, 13, 52, 12, B, 2);
      line(10, 57, 30, 58, B, 2);
      line(34, 56, 58, 57, B, 2);
    }, "paper");
    const L = 14, R = 46;
    let cut = L - 1;
    if (t >= 8 && t < 32) cut = L + (R - L) * Math.min(1, (t - 8) / 20);
    else if (t >= 32 && t < 44) cut = R + 1;
    const hole = (x, y) => y >= 30.5 && y <= 37.5 && x >= L && x <= R;
    const holes = (x, y) => {
      if (hole(x, y)) return true;
      if (Math.hypot(x - 17, y - 23) < 3.4) return true;
      if (y >= 20 && y <= 26 && Math.abs(x - 28) <= (y - 20) * 0.62) return true;
      if (x >= 36 && x <= 48 && y >= 20.5 && y <= 24.5) return true;
      if (x >= 14 && x <= 24 && Math.abs(y - (44 + Math.sin(x * 0.9) * 2)) < 1.8) return true;
      if (x >= 29 && x <= 34 && y >= 41 && y <= 48) return true;
      if (Math.abs(x - 42) + Math.abs(y - 45) <= 4.5) return true;
      return false;
    };
    part(() => {
      shape(8, 16, 54, 52, (x, y) => {
        const ex = Math.max(12 - x, x - 50, 0), ey = Math.max(20 - y, y - 48, 0);
        if (ex * ex + ey * ey > 17) return null;
        if (holes(x, y)) return null;
        if (y < 17.5 || x < 9.5) return W;
        if (y > 50 || x > 52) return 0.2;
        const d = (x + y) % 30;
        return d > 8 && d < 13 ? 0.8 : d >= 13 && d < 15 ? W : 0.55;
      });
    }, "plate");
    part(() => {
      shape(8, 16, 54, 52, (x, y) => {
        if (!holes(x, y)) return null;
        if (!holes(x, y - 0.8) || !holes(x - 0.8, y) || !holes(x, y + 0.6) || !holes(x + 0.6, y)) return B;
        if (y >= 33.2 && y <= 35.2 && (!hole(x, y) || x > cut)) return B;
        if ((Math.abs(y - 23) < 0.7 && x < 34) || (Math.abs(y - 45) < 0.7 && x > 27)) return B;
        return W;
      });
    });
    let ex = 52, ey = 18;
    if (t >= 8 && t < 32) {
      ex = Math.min(cut, R) + Math.round(3 * Math.sin(t * 1.6));
      ey = 34;
    } else if (t < 8) {
      ex = 52 + (L - 52) * (t / 8);
      ey = 18 + 16 * (t / 8);
    } else if (t < 44) {
      const k = Math.min(1, (t - 32) / 6);
      ex = R + 6 * k;
      ey = 34 - 16 * k;
    }
    part(() => {
      xf(0.55, ex, ey, 2, -2);
      box(ex - 5, ey - 19, 12, 20, 0.9, 2);
      box(ex - 6, ey - 16, 14, 12, 0.2, 1);
      rect(ex - 5, ey - 11, 12, 2, W);
    });
    xf(0);
    if (t >= 12 && t < 44) {
      for (const q of [[18, 54], [23, 55], [33, 54], [40, 55]]) {
        if (q[0] < cut + 2) {
          rect(q[0], q[1], 3, 2, B);
          dot(q[0], q[1], W, 1);
        }
      }
    }
    if (t >= 32 && t < 44) {
      spark(16, 34, 3);
      spark(30, 30, 2);
      spark(42, 39, (t >> 1) % 2 + 1);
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
return erasing_shield_mono;
},
function(){
const eraser_stamp_mono = (() => {
  // 消しゴムはんこ 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function catFace(cx, cy, tone, line2) {
    poly([[cx - 9.5, cy + 1], [cx - 8.5, cy - 9], [cx - 2, cy - 4]], tone);
    poly([[cx + 9.5, cy + 1], [cx + 8.5, cy - 9], [cx + 2, cy - 4]], tone);
    ell(cx, cy, 9.5, 6.8, tone);
    ell(cx - 3.6, cy - 1, 1.5, 1.7, line2);
    ell(cx + 3.6, cy - 1, 1.5, 1.7, line2);
    poly([[cx - 1.4, cy + 1], [cx + 1.4, cy + 1], [cx, cy + 2.6]], line2);
    line(cx, cy + 2.4, cx - 2.2, cy + 3.8, line2);
    line(cx, cy + 2.4, cx + 2.2, cy + 3.8, line2);
    line(cx - 9, cy + 1, cx - 5, cy + 1.8, line2);
    line(cx + 9, cy + 1, cx + 5, cy + 1.8, line2);
  }
  function scene(t) {
    obj(() => poly([[5, 44], [50, 42], [56, 61], [9, 63]], (x, y) => y > 59.5 ? 0.7 : 1));
    if (t >= 18 || t < 9) {
      const faded = t > 2 && t < 9;
      catFace(27, 53.5, faded ? (x, y, i, j) => (i + j) % 2 : (x, y, i, j) => mod(i * 7 + j * 3, 23) === 0 ? 1 : 0, 1);
    }
    const down = t < 9 ? 0 : t < 17 ? (t - 8) / 8 * 22 : t < 22 ? 22 : t < 31 ? (31 - t) / 9 * 22 : 0;
    const squash = t >= 17 && t < 21 ? 1 : 0;
    const y = 8 + down + squash, h = 18 - squash;
    obj(() => {
      poly([[13, y + 6], [19, y], [43, y], [37, y + 6]], 1);
      poly([[37, y + 6], [43, y], [43, y + h], [37, y + h + 6]], 0.38);
      rect(13, y + 6, 24, h, x => x < 16 ? 1 : 0.9);
      rect(13, y + h + 2, 24, 4, 0.12);
    });
    line(13, y + 6, 37, y + 6, 0, 2);
    line(37, y + 6, 37, y + h + 5, 0, 2);
    obj(() => catFace(25, y + 14.2, 0.5, (a, b, i, j) => 0), 1);
    obj(() => {
      seg(58.5, 24, 53.5, 43, 2.7, (x, yy) => x + yy * 0.26 < 62.5 ? 0.85 : x + yy * 0.26 > 65.5 ? 0.25 : 0.55);
      seg(53.5, 42.5, 52.8, 45.5, 2.4, 0.3);
      poly([[50.3, 46], [55.4, 47.2], [48.8, 58]], x => x < 52 ? 1 : 0.65);
    });
    line(55.5, 31, 61, 32.4, 0, 3);
    line(55, 34, 60.4, 35.4, 0, 3);
    if (t >= 17 && t < 22) {
      const k = t - 17;
      obj(() => {
        line(10 - k, 49, 7 - k, 46 - k, 1, 3);
        line(44 + k, 39 + k, 48 + k, 37 + k, 1, 3);
        line(10 - k, 57, 6 - k, 59, 1, 3);
      }, 1);
    }
    if (t > 30 && t < 40) spark(52, 53, t % 4 < 2 ? 4 : 2);
    if (t > 22 && t < 34) spark(41, 47, t < 28 ? 5 : 3);
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eraser_stamp_mono;
},
function(){
const type_sorts_mono = (() => {
  // 活版の金属活字 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function sort(x, y, mark) {
    obj(() => {
      rect(x, y, 7, 3.2, 1);
      rect(x, y + 3.2, 7, 7.8, a => a < x + 2 ? 0.82 : a > x + 5 ? 0.25 : 0.55);
    });
    line(x, y + 3.2, x + 7, y + 3.2, 0, 1.5);
    const m = [[[2, .5], [3.5, 1.6], [5, 2.6]], [[2, 1.6], [3.5, 1.6], [5, 1.6], [3.5, .6], [3.5, 2.6]], [[2, .7], [2, 2.5], [5, .7], [5, 2.5]], [[2, .7], [3.5, .7], [5, .7], [5, 1.6], [2, 2.5], [3.5, 2.5]]][mark % 4];
    for (const q of m) ell(x + q[0], y + q[1], 0.75, 0.6, 0);
  }
  function scene(frame) {
    const t = (frame + 44) % 48;
    const n = Math.floor(t / 16), k = t % 16;
    obj(() => {
      rect(6, 33, 56, 29, (x, y) => y < 36 ? 0.88 : x < 9 ? 0.75 : mod(y * 2.1 + Math.sin(x / 6) * 2, 5) < 1 ? 0.2 : 0.55);
      rect(9.5, 36, 49, 23, 0.08);
    });
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        if (row === 0 && col === 1 + n * 2 && k >= 2) continue;
        sort(11 + col * 8, 36 + row * 11 + (col % 2), col + row * 3);
      }
    }
    obj(() => {
      rect(8, 25, 46, 4.5, (x, y) => y < 26.2 ? 1 : y > 28 ? 0.3 : 0.65);
      rect(8, 13, 4.5, 12, x => x < 9.5 ? 1 : 0.5);
      rect(51, 17, 4.5, 12, x => x < 52.5 ? 0.6 : 0.25);
      rect(51, 13.5, 4.5, 3.5, 0.9);
    });
    for (let s = 0; s < n; s++) sort(14 + s * 12, 14, 1 + s * 2);
    const sx = 11 + (1 + n * 2) * 8, sy = 37, tx = 14 + n * 12, ty = 14;
    if (k >= 2) {
      const u = Math.min(1, (k - 2) / 9);
      sort(sx + (tx - sx) * u, sy + (ty - sy) * u - Math.sin(u * Math.PI) * 7, 1 + n * 2);
      if (k >= 11) spark(tx + 7, ty - 4, k < 14 ? 6 : 3);
    } else {
      spark(sx + 3.5, sy - 3, 4);
    }
    for (let s = 0; s < n; s++) if ((t + s * 5) % 12 < 3) spark(15 + s * 12, 15, 3);
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return type_sorts_mono;
},
function(){
const lightning_rod_mono = (() => {
  // 屋根の避雷針 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const flash = t >= 7 && t < 15;
    obj(() => rect(21, 43, 26, 14, (x, y) => {
      const off = Math.floor((y - 43) / 3.5) % 2 * 3.5;
      return mod(y - 43, 3.5) > 2.8 || mod(x + off, 7) < 0.6 ? 0.1 : x > 39 ? 0.55 : 0.9;
    }));
    const lit = t >= 24 && t < 40;
    obj(() => rect(29.5, 46.5, 9, 10, 0.05), 1);
    rect(30.8, 48, 6.6, 8.5, lit ? 1 : 0.3);
    line(34, 47, 34, 56.5, 0, 2);
    line(30, 52, 38, 52, 0, 2);
    obj(() => rect(9, 56.5, 50, 5, (x, y) => y < 58 ? 0.85 : mod(x * 5 + y * 7, 13) < 3 ? 0 : 0.35));
    obj(() => {
      poly([[34, 19], [53, 44], [15, 44]], (x, y) => {
        const row = Math.floor(y / 4);
        if (mod(y, 4) < 0.8 || mod(x + row % 2 * 3, 6) < 0.7) return 0;
        return x < 28 ? 0.8 : x > 39 ? 0.25 : 0.5;
      });
      rect(13.5, 43, 41, 3.2, (x, y) => y < 44.2 ? 1 : x > 40 ? 0.3 : 0.7);
    });
    obj(() => {
      rect(32.5, 15, 3.5, 7, x => x < 34 ? 0.9 : 0.4);
      ball(34, 22.5, 3.4, 2.4, 0.2, 1);
    });
    obj(() => {
      line(34.2, 7, 34.2, 15, 0.8, 3);
      ell(34.2, 7, 1.4, 1.4, 1);
    });
    const wire = [[35, 16], [39, 23], [55, 44], [50, 46], [50, 58]];
    const lens = [];
    let total = 0;
    for (let i = 1; i < wire.length; i++) {
      const d = Math.hypot(wire[i][0] - wire[i - 1][0], wire[i][1] - wire[i - 1][1]);
      lens.push(d); total += d;
    }
    obj(() => {
      for (let i = 1; i < wire.length; i++) line(wire[i - 1][0], wire[i - 1][1], wire[i][0], wire[i][1], 0.45, 3);
    }, 1);
    const at = d => {
      let i = 0;
      while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
      const u = Math.min(1, d / lens[i]);
      return [wire[i][0] + (wire[i + 1][0] - wire[i][0]) * u, wire[i][1] + (wire[i + 1][1] - wire[i][1]) * u];
    };
    if (t >= 10 && t < 34) {
      const hd = (t - 10) * 3.6;
      obj(() => {
        for (let d = Math.max(0, hd - 15); d < Math.min(total, hd); d += 0.8) {
          const q = at(d), r = hd - d < 5 ? 1.7 : 0.9;
          ell(q[0], q[1], r, r, 1);
        }
      });
    }
    obj(() => {
      const c = flash ? (x, y) => y < 10 ? 1 : 0.75 : (x, y) => y < 8 ? 0.55 : y < 12 ? 0.35 : 0.18;
      ell(14, 11, 8, 5, c); ell(19, 8.5, 7, 5, c); ell(11, 9, 5, 4, c); ell(22, 12, 6, 4, c);
    });
    if (flash && t !== 11) {
      obj(() => {
        const pts = [[23, 11], [30, 9.5], [27, 6], [34, 6.5]];
        for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, 4);
      });
      spark(34, 7, 8);
      obj(() => {
        line(42, 9, 47, 6, 1, 3); line(42, 14, 49, 16, 1, 3); line(27, 15, 23, 19, 1, 3);
      }, 1);
    } else if (t < 7 && t % 3 === 0) {
      spark(21, 10, 3); spark(34, 7, 3);
    } else if (t % 8 < 4) {
      spark(34.2, 6, 2);
    }
    if (t >= 28 && t < 40) {
      const k = t - 28;
      spark(50, 57, k < 6 ? 5 : 3);
      obj(() => {
        ell(50 - k * 0.9 - 2, 55 - (k % 4), 0.9, 0.9, 1);
        ell(50 + k * 0.9 + 2, 55 - ((k + 2) % 4), 0.9, 0.9, 1);
      }, 1);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lightning_rod_mono;
},
function(){
const suikinkutsu_mono = (() => {
  // 水琴窟 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    obj(() => {
      rect(7, 28, 54, 34, (x, y) => mod(x * 7 + y * 11, 29) < 2 ? 0.8 : y > 55 ? 0.12 : 0.3);
      for (let x = 10; x < 60; x += 5.2) ball(x, 58.5 + mod(x, 3) * 0.6, 2.6, 2.2, 0.3, 1);
    });
    obj(() => {
      const c = (x, y) => mod(y - x * x * 0.012, 5) < 0.8 && y > 46 ? 0.25 : cyl(16, 52, 0.35, 0.95)(x);
      ell(34, 45, 18, 15, c);
      rect(16, 45, 36, 12, c);
    });
    ell(34, 45, 15, 12, 0);
    rect(19, 45, 30, 11.5, 0);
    rect(31.5, 28, 5, 6, 0);
    rect(19, 51.5, 30, 5, (x, y) => y < 52.5 ? 1 : mod(x + y * 3, 6) < 1.4 ? 0.8 : 0.2);
    const hit = t % 24;
    for (let k = 0; k < 3; k++) {
      const u = (hit - 8 - k * 4 + 24) % 24;
      if (u > 13) continue;
      const r = 3 + u;
      ring(34, 51, r, r * 0.75, u < 5 ? 2.5 : 1.6, u < 9 ? 1 : 0.6, (x, y) => y < 51 && x > 20 && x < 49 && y > 35);
      const w = Math.min(14, 2 + u);
      line(34 - w, 54, 34 - w + 2.5, 54, 1);
      line(34 + w - 2.5, 54, 34 + w, 54, 1);
    }
    for (const x of [7, 39]) obj(() => rect(x, 26, 22.5, 4, (a, b) => b < 27.5 ? 0.9 : mod(a * 3 + b * 5, 7) < 2 ? 0.2 : 0.55));
    obj(() => ball(15.5, 22, 9, 6, 0.2, 0.95));
    obj(() => ball(53, 23, 8.5, 5.2, 0.2, 0.95));
    obj(() => {
      const moss = (x, y) => mod(x * 9 + y * 7, 5) < 2 ? 0.9 : 0.25;
      ell(14, 17, 5, 2.6, moss); ell(20, 19, 3, 2.2, moss); ell(55, 19, 4, 2.2, moss);
    }, 1);
    obj(() => ball(26, 26, 4.2, 2.6, 0.3, 1));
    obj(() => ball(43, 26, 3.6, 2.6, 0.3, 1));
    obj(() => seg(38, 10.5, 58, 7.5, 1.6, (x, y) => mod(x, 7) < 1 ? 0.1 : y < 9.6 - (x - 38) * 0.15 ? 1 : 0.6));
    obj(() => {
      rect(27, 7, 13, 9, cyl(27, 40, 0.35, 1));
      ell(33.5, 16, 6.5, 1.5, 0.5);
    });
    obj(() => ell(33.5, 7, 6.5, 2.2, 0.85), 1);
    ell(33.5, 7.3, 4.6, 1.3, 0.2);
    line(27, 13, 40, 13, 0, 2);
    const u = hit;
    if (u < 5) {
      obj(() => ell(33.5, 17.5 + (u > 2 ? 2 : u * 0.3), 1.2, 1.6, 1), 1);
    } else if (u < 9) {
      const y = [23, 31, 40, 48][u - 5];
      obj(() => {
        ell(34, y, 1.6, 2, 1);
        poly([[32.8, y - 0.6], [34, y - 4.5], [35.2, y - 0.6]], 1);
      });
    } else if (u < 12) {
      const k = u - 9;
      obj(() => {
        ell(31 - k, 49 - k, 0.9, 0.9, 1);
        ell(37 + k, 49 - k, 0.9, 0.9, 1);
        ell(34, 48 - k * 2, 1, 1.3, 1);
      }, 1);
    }
    if (t % 16 < 4) spark(57, 7, 3);
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suikinkutsu_mono;
},
function(){
const crosswalk_button_mono = (() => {
  // 押しボタン信号箱 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(frame) {
    const t = (frame + 13) % 48;
    obj(() => rect(18, 5, 12, 58, (x, y) => cyl(18, 30, 0.1, 0.95)(x)));
    const press = t >= 8 && t < 18;
    obj(() => {
      rect(12, 12, 28, 43, (x, y) => y < 14 || x < 15 ? 1 : x > 36 || y > 51 ? 0.55 : 0.88);
      rect(14, 10, 24, 3, x => x > 33 ? 0.55 : 1);
    });
    obj(() => rect(15.5, 15.5, 21, 12, 0), 1);
    const lit = t >= 12 ? Math.floor((t - 12) / 4) % 4 : -1;
    for (let i = 0; i < 3; i++) {
      const on = lit === i || lit === 3;
      const cx = 19.8 + i * 6.2;
      ring(cx, 21.5, 2.9, 2.9, 1.5, 0.7);
      if (on) {
        ell(cx, 21.5, 2.5, 2.5, 1);
        line(cx, 16.6, cx, 17.8, 1);
        line(cx, 25.2, cx, 26.4, 1);
      } else ell(cx, 21.5, 1.6, 1.6, 0.25);
    }
    obj(() => ball(26, 39, 10, 10, 0.25, 1));
    ell(26, 39, 8.2, 8.2, 0);
    if (press) ball(26.5, 39.5, 6, 6, 0.05, 0.35);
    else {
      ball(26, 39, 7, 7, 0.1, 0.65);
      ell(23.4, 36.4, 1.8, 1.4, 1);
    }
    obj(() => rect(17, 50.5, 18, 2.4, 0.2), 1);
    for (const q of [[15, 15], [37.5, 15], [15, 52], [37.5, 52]]) ell(q[0], q[1], 1, 1, 0);
    const d = t < 4 ? 9 : t < 8 ? 9 - (t - 3) * 2 : press ? 0 : t < 24 ? (t - 17) * 1.5 : 9;
    const x = 29 + d, y = 40 + d * 0.3;
    obj(() => {
      seg(x + 1, y, x + 13, y + 3, 2.8, (i, j) => j > y + (i - x) * 0.25 + 1 ? 0.7 : 0.95);
      ball(x + 16, y + 8, 7, 7, 0.6, 1);
      seg(x + 11, y + 6, x + 6, y + 9, 2.4, 0.82);
      seg(x + 13, y + 11, x + 8, y + 13, 2.3, 0.68);
    });
    line(x + 7, y + 7, x + 13, y + 4.5, 0, 2);
    line(x + 9, y + 11, x + 15, y + 9, 0, 2);
    line(x + 1.5, y - 1.2, x + 4, y - 0.6, 0, 1.5);
    obj(() => {
      poly([[x + 17, y + 1], [x + 24, y + 6], [x + 19, y + 18], [x + 12, y + 14]], (a, b) => mod(a + b, 4) < 1 ? 0.45 : 0.15);
      seg(x + 17, y + 2, x + 13, y + 13, 1.2, 1);
    });
    if (t >= 8 && t < 12) {
      obj(() => {
        line(15.5, 33, 11, 30, 1, 3); line(14.5, 39, 9, 39, 1, 3); line(15.5, 45, 11, 48, 1, 3);
      }, 1);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crosswalk_button_mono;
}
]);
