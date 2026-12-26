window.pixelBatch("5111-mono",[
function(){
const bernoulli_ball_mono = (() => {
  // 気流に浮かぶ球 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 70, MX = 1, MY = 0;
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
    const bx = 34 + 5 * Math.sin(ph), by = 21 + 2.5 * Math.sin(ph * 3);
    part(() => { box(12, 57, 45, 7, 0.25, 2); }, "base");
    part(() => {
      poly([[24, 46], [44, 46], [50, 58], [18, 58]], (x) => x < 25 ? 0.95 : x < 31 ? 0.75 : x > 42 ? 0.2 : 0.5);
      for (let k = 0; k < 3; k++) rect(30, 51 + k * 2, 9, 1, B);
    }, "nozzle");
    part(() => {
      ell(34, 46, 12, 4, 0.4, 1);
      ell(34, 46, 9, 2.4, B);
      line(27, 46, 41, 46, W, 1);
    }, "mouth");
    ell(52, 61, 2, 1.6, f % 24 < 18 ? W : 0.2);
    fx(() => {
      for (const s of [-1, 1]) {
        for (let lane = 0; lane < 2; lane++) {
          for (let y = 42; y >= 5 + lane * 6; y -= 0.6) {
            const near = Math.max(0, 1 - Math.abs(y - by) / 18);
            const x = 34 + (bx - 34) * near + s * (5 + lane * 5 + near * (10 + lane * 1.5) + Math.max(0, 14 - y) * 0.35);
            const u = ((y + f * 2 + lane * 6) % 16 + 16) % 16;
            if (u < 10) dot(x, y, B, lane ? 2 : 3);
          }
        }
      }
      for (const dx of [-4, 3]) {
        for (let y = by + 15; y < 43; y += 0.6) {
          if ((((y + f * 2 + dx) % 8) + 8) % 8 < 4) dot(34 + dx + (bx - 34) * (43 - y) / 20, y, B, 2);
        }
      }
    });
    part(() => {
      ell(bx, by, 13, 13, 0.18, 1.1);
      const a = ph * 2;
      shape(bx - 13, by - 13, bx + 13, by + 13, (x, y) => {
        const dx = x - bx, dy = y - by;
        if (dx * dx + dy * dy > 169) return null;
        const v = dy * Math.cos(a) - dx * Math.sin(a);
        const w = dx * Math.cos(a) + dy * Math.sin(a);
        const c = 5 * Math.sqrt(Math.max(0, 1 - w * w / 169));
        return Math.abs(v - c) < 0.9 ? B : null;
      });
      ell(bx - 5, by - 6, 3, 2.4, W);
    });
    spark(8, 12 + Math.round(2 * Math.sin(ph * 2)), f % 16 < 8 ? 2 : 1);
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
return bernoulli_ball_mono;
},
function(){
const micropipette_mono = (() => {
  // マイクロピペット 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 74, MX = -4, MY = 5;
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
    const t = f % 48;
    const press = t < 6 ? t / 6 : t < 26 ? 1 : t < 34 ? 1 - (t - 26) / 8 : 0;
    const py = Math.round(5 * press);
    part(() => {
      poly([[13, 47], [30, 47], [28, 57], [23, 63], [20, 63], [15, 57]], (x) => x < 17 ? W : x > 26 ? 0.7 : 0.95);
      line(17, 49, 17, 57, W, 3);
    }, "tubeA");
    part(() => {
      box(11, 45, 21, 4, 0.75, 1);
      seg(31, 46, 36, 42, 1, 1, 0.8);
      box(34, 37, 10, 5, 0.75, 2);
    }, "cap");
    if (t > 26 && press > 0) dot(21, 61, B, 3);
    xf(0.78, 22, 44, 0, -2);
    part(() => {
      poly([[18, 30], [26, 30], [23, 44], [21, 44]], (x) => x > 23 ? 0.75 : W);
      if (press < 0.5 || t < 8) poly([[20, 37], [24, 37], [23, 43], [21, 43]], 0.15);
      line(20, 31, 21, 41, B, 1);
    });
    part(() => {
      cyl(19, 24, 7, 8, 0.3, 1);
      poly([[15, 6], [29, 6], [27, 25], [17, 25]], (x) => x > 25 ? 0.65 : x < 19 ? 0.9 : W);
    });
    part(() => {
      cyl(14, 2, 17, 6, 0.05, 0.6);
      box(18, 11, 8, 8, 0.1, 1);
      rect(19.5, 13, 5, 1, W);
      rect(19.5, 16, 4, 1, W);
    });
    part(() => {
      seg(28, 7, 33, 10, 1.8, 1.8, 0.1, 0.55);
      seg(33, 10, 32, 14, 1.8, 1.4, 0.1, 0.55);
    });
    part(() => {
      cyl(20, -7 + py, 5, 9 - py, 0.2, 0.95);
      cyl(17, -10 + py, 11, 5, 0.1, 0.85);
    });
    part(() => {
      seg(35, -3 + py, 25, -12 + py, 4.6, 3.8, 0.55, 1.05);
      ell(23.5, -12.5 + py, 2.4, 1.8, W);
    });
    part(() => { seg(35, -3 + py, 36, 9, 5, 4.2, 0.55, 1.05); });
    xf(0);
    if (t >= 8 && t < 22) {
      const y = 43 + Math.min(16, (t - 8) * (t - 8) * 0.12);
      part(() => {
        poly([[21.5, y - 3.5], [24, y + 1], [19, y + 1]], B);
        ell(21.5, y + 1, 2.3, 2.1, 0.2);
        dot(20.6, y + 0.4, W, 2);
      });
    }
    if (t >= 22 && t <= 40) {
      part(() => {
        poly([[17, 57], [26, 57], [23, 61], [20, 61]], 0.15);
        rect(18, 57, 8, 1, 0.6);
      });
      if (t < 28) spark(21, 53, 3);
    } else {
      rect(19, 59, 5, 3, 0.15);
      rect(19, 59, 5, 1, 0.6);
    }
    for (const [x, tone] of [[45, 0.5], [55, 0.2]]) {
      part(() => {
        poly([[x, 48], [x + 8, 48], [x + 7, 58], [x + 4, 62], [x + 1, 58]], (u, v) => v > 53 ? tone : u < x + 3 ? W : 0.95);
        line(x + 1, 53.5, x + 7, 53.5, B, 2);
        box(x - 1, 45, 11, 4, 0.75, 1);
      }, "spare" + x);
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
return micropipette_mono;
},
function(){
const diatom_mono = (() => {
  // ケイソウの殻 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 1;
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
    const rot = f / 48 * Math.PI / 3;
    part(() => {
      ell(34, 34, 30.5, 30.5, 0.12, 0.9);
    }, "lens");
    part(() => {
      ell(34, 34, 26.5, 26.5, B);
      ell(32.5, 32.5, 23, 23, 0.1);
    }, "field");
    const sweep = ph * 2;
    part(() => {
      shape(12, 12, 56, 56, (x, y) => {
        const dx = x - 34, dy = y - 34, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 21.5) return null;
        const dir = Math.atan2(dy, dx), a = dir - rot;
        const u = ((a / (Math.PI / 6)) % 1 + 1) % 1;
        if (d > 20 + 1.2 * Math.cos(a * 12)) return null;
        const glint = Math.cos(dir - sweep) > 0.82;
        if (d > 17.8) return W;
        if (d > 16) return u < 0.5 ? (glint ? W : 0.55) : B;
        if (d > 14.5) return W;
        if (d > 7.5) {
          if (u < 0.12 || u > 0.88) return W;
          const ring = Math.floor((d - 7.5) / 2.4);
          if ((d - 7.5) % 2.4 < 1.4 && Math.abs(u - 0.5) < (ring === 0 ? 0.18 : 0.24)) return glint ? 0.45 : B;
          return glint ? W : 0.7;
        }
        if (d > 6) return W;
        const v = ((a / (Math.PI / 3)) % 1 + 1) % 1;
        if (d < 5.5 * Math.sin(v * Math.PI)) return d < 2.5 ? 0.55 : W;
        return B;
      });
    });
    ell(34, 34, 1.6, 1.6, W);
    part(() => {
      xf(-0.7, 51, 52, 0, Math.sin(ph) * 1.5);
      ell(51, 52, 9, 3.6, 0.55, 1);
      line(44, 52, 58, 52, B, 2);
      for (let x = 46; x <= 56; x += 2) { dot(x, 50, B, 2); dot(x, 54, B, 2); }
    });
    xf(0);
    fx(() => {
      for (let a = 3.5; a < 4.4; a += 0.03) dot(34 + Math.cos(a) * 24, 34 + Math.sin(a) * 24, W, 2);
      dot(13 + Math.sin(ph) * 2, 42, W, 3);
      dot(52, 17 + Math.cos(ph) * 2, W, 3);
      dot(20, 53, W, 2);
    });
    spark(21, 17, f % 24 < 10 ? 3 : 1);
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
return diatom_mono;
},
function(){
const limbo_dance_mono = (() => {
  // リンボーダンスの棒 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 76, MX = 4, MY = 2;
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
    const dip = Math.round(1.5 + 1.5 * Math.sin(ph * 2));
    const bar = 17 + dip;
    for (const x of [4, 59]) {
      part(() => {
        cyl(x, 11, 5, 49, 0.45, 1);
        for (let y = 15; y < 56; y += 9) cyl(x, y, 5, 4, 0.05, 0.4);
        ell(x + 2, 10, 3.6, 3.6, 0.15, 1);
        box(x - 2, 59, 9, 5, 0.3, 1);
      }, "pole" + x);
    }
    part(() => {
      seg(7, bar, 34, bar + 1.2, 2, 2, 0.45, 0.95);
      seg(34, bar + 1.2, 60, bar, 2, 2, 0.45, 0.95);
    }, "bar" + dip);
    const flowers = [[14, W], [24, 0.55], [34, 0.2], [44, W], [54, 0.55]];
    flowers.forEach(([x, c], i) => {
      const sw = Math.round(1.5 * Math.sin(ph * 3 + i));
      const y = bar + 6 + (i % 2);
      line(x, bar + 2, x + sw, y - 2, B, 2);
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * Math.PI * 2 + sw * 0.25;
          ell(x + sw + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.6, 1.6, c);
        }
        ell(x + sw, y, 1.2, 1.2, c === W ? B : W);
      });
    });
    const mx = Math.round(4 * Math.sin(ph));
    const b = Math.round(Math.abs(Math.sin(ph * 4)));
    xf(0, 0, 0, mx, 0);
    part(() => {
      seg(34, 46, 45, 46, 3.4, 2.8, 0.45, 0.85);
      seg(45, 46, 43 + b, 59, 2.6, 2, 0.45, 0.85);
      box(40 + b, 59, 8, 4, 0.15, 1);
    });
    part(() => { seg(31, 42, 16, 52, 2.2, 1.6, 0.6, 1); });
    part(() => {
      seg(22, 40, 34, 46, 5.4, 4.6, 0.05, 0.4);
      line(23, 38, 31, 41.5, W, 2);
    });
    part(() => { seg(33, 45, 37, 46, 4.8, 4.4, W); });
    part(() => {
      seg(37, 47, 50, 42 - b, 3.6, 3, 0.65, 1.1);
      seg(50, 42 - b, 51, 58, 2.8, 2.1, 0.65, 1.1);
      box(48, 58, 9, 5, 0.2, 2);
    });
    part(() => { seg(34, 46, 42, 45, 4, 3.6, 0.85, 1); });
    part(() => {
      ell(14, 37, 7.5, 7, 0.6, 1);
      ell(11, 39.5, 6, 6, 0.1);
      ell(16, 34.5, 6, 3.6, 0.1);
    });
    part(() => {
      ell(14.5, 37, 5.2, 5, 0.85, 1.1);
      line(13.8, 34, 15.2, 34, B, 2);
      line(17, 36, 18, 37, B, 2);
      line(15, 39, 16, 40, B, 3);
      dot(12.5, 37, B, 1);
    });
    part(() => {
      seg(23, 39, 30, 32, 2.4, 1.8, 0.6, 1.05);
      seg(30, 32, 39, 33, 1.8, 1.5, 0.6, 1.05);
    });
    xf(0);
    fx(() => {
      line(10 + mx, 55, 15 + mx, 55, B, 2);
      line(10 + mx, 59, 16 + mx, 59, B, 2);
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
return limbo_dance_mono;
},
function(){
const three_legged_race_mono = (() => {
  // 二人三脚 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 1;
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
    const ph = f / 48 * Math.PI * 8;
    const s = Math.sin(ph);
    const bob = -Math.round(Math.abs(Math.cos(ph)) * 2);
    const out = Math.round(Math.max(0, s) * 5);
    const inn = Math.round(Math.max(0, -s) * 5);
    const leg = (hx, fx0, lift) => {
      part(() => {
        const ky = 49 + bob - lift * 0.3;
        seg(hx, 44 + bob, fx0, ky + 2, 3.2, 2.7, 0.65, 1.05);
        seg(fx0, ky + 2, fx0, 57 - lift, 2.7, 2.2, 0.65, 1.05);
        box(fx0 - 4, 57 - lift, 9, 6, 0.15, 2);
      });
    };
    leg(18, 15, out);
    leg(50, 53, out);
    leg(27, 30, inn);
    leg(41, 38, inn);
    const ty = 49 - inn;
    part(() => { box(27, ty, 15, 4, 0.12, 1); });
    part(() => {
      ell(34, ty + 1.5, 2.4, 2.4, 0.05, 0.5);
      seg(34, ty + 2, 32 - (f % 8 < 4 ? 1 : 0), ty + 6, 1, 0.6, 0.15);
      seg(34, ty + 2, 36, ty + 6, 1, 0.6, 0.15);
    });
    const kid = (cx, dark, side) => {
      const shirt = dark ? 0.22 : 0.62;
      part(() => { box(cx - 10, 40 + bob, 20, 8, dark ? 0.55 : 0.2, 2); });
      part(() => {
        poly([[cx - 8, 28 + bob], [cx + 8, 28 + bob], [cx + 10, 43 + bob], [cx - 10, 43 + bob]], (x) => x < cx - 5 ? shirt + 0.2 : x > cx + 5 ? shirt - 0.15 : shirt);
        rect(cx - 4, 33 + bob, 9, 6, W);
        rect(cx - 0.5, 34 + bob, 2, 4, B);
      });
      part(() => {
        const swing = Math.round(s * 4) * side;
        seg(cx + side * 8, 31 + bob, cx + side * 14, 36 + bob, 2.8, 2.4, shirt);
        seg(cx + side * 14, 36 + bob, cx + side * 14, 31 + bob - swing, 2.2, 2.2, 0.9);
        ell(cx + side * 14, 30 + bob - swing, 2.8, 2.8, 0.65, 1.1);
      });
      part(() => {
        ell(cx, 18 + bob, 12, 11.5, 0.7, 1.15);
        shape(cx - 13, 5 + bob, cx + 13, 22 + bob, (x, y) => {
          const nx = (x - cx) / 12.8, ny = (y - 17 - bob) / 11.8;
          if (nx * nx + ny * ny > 1) return null;
          if (y > 14 + bob + (Math.abs(x - cx) > 9 ? 6 : 0) + (((x | 0) % 4) < 2 ? 1 : -1)) return null;
          if (dark) return nx + ny < -0.75 ? 0.45 : 0.06;
          return nx + ny < -0.75 ? 0.75 : nx > 0.5 ? 0.25 : 0.45;
        });
        rect(cx - 12, 13 + bob, 25, 3, W, true);
        line(cx - 11.5, 12.6 + bob, cx + 12, 12.6 + bob, B, 2);
        line(cx - 11.5, 16 + bob, cx + 12, 16 + bob, B, 2);
      });
      for (const ex of [cx - 5, cx + 4]) {
        rect(ex, 19 + bob, 2, 3, B);
        dot(ex, 19 + bob, W, 2);
      }
      for (const x of [cx - 7.5, cx + 7.5]) line(x - 1, 24.5 + bob, x + 1, 24.5 + bob, B, 1);
      poly([[cx - 2.5, 24.5 + bob], [cx + 3, 24.5 + bob], [cx + 0.5, 28 + bob]], B);
    };
    kid(21, true, -1);
    kid(47, false, 1);
    part(() => {
      seg(27, 31 + bob, 41, 32 + bob, 2.4, 2.4, 0.3, 0.7);
      ell(42, 32 + bob, 2.6, 2.4, 0.9);
    });
    const p = (f % 6) / 6;
    for (const sd of [-1, 1]) {
      const x = 34 + sd * (23 + p * 4);
      part(() => {
        ell(x, 60 - p * 3, 3.6 - p * 1.6, 3 - p * 1.4, 0.65, 1);
        ell(x - sd * 5, 62 - p, 2.2 - p, 2 - p, 0.65, 1);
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
return three_legged_race_mono;
},
function(){
const checkers_board_mono = (() => {
  // ドラフツの盤 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 74, MX = 3, MY = -2;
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
    const t = (f + 14) % 48;
    const P = (u, v) => [34 + (u - 4) * (5.8 + v * 0.2), 17 + v * 4.8];
    part(() => {
      poly([[8, 56], [60, 56], [65, 58], [63, 63], [5, 63], [3, 58]], 0.35);
      rect(5, 61, 59, 2, 0.1);
    }, "edge");
    part(() => {
      poly([[10, 15], [58, 15], [65, 57], [3, 57]], 0.6);
      shape(0, 17, 67, 55.4, (x, y) => {
        const v = (y - 17) / 4.8, u = (x - 34) / (5.8 + v * 0.2) + 4;
        if (u < 0 || u >= 8 || v < 0 || v >= 8) return null;
        return (Math.floor(u) + Math.floor(v)) % 2 ? 0.3 : 0.96;
      });
      line(10, 16, 58, 16, W, 2);
    }, "board");
    const piece = (x, y, red, crown) => {
      part(() => {
        ell(x, y + 1, 4.6, 2.8, red ? 0.35 : B);
        ell(x, y - 1, 4.6, 2.8, red ? 0.97 : 0.08);
        ell(x, y - 1, 2.8, 1.5, red ? B : W);
        ell(x, y - 1, 1.8, 0.8, red ? 0.75 : B);
      });
      if (crown) {
        part(() => {
          poly([[x - 4.5, y - 5], [x - 4.5, y - 11], [x - 2, y - 8], [x, y - 12], [x + 2, y - 8], [x + 4.5, y - 11], [x + 4.5, y - 5]], W);
          rect(x - 4, y - 6, 9, 2, 0.45);
          dot(x, y - 7.5, B, 2);
        });
      }
    };
    const at = (i, j, red) => {
      const p = P(i + 0.5, j + 0.5);
      part(() => {
        piece2(p[0], p[1], red);
      }, "p" + i + j);
    };
    function piece2(x, y, red) {
      ell(x, y + 1, 4.6, 2.8, red ? 0.35 : B);
      ell(x, y - 1, 4.6, 2.8, red ? 0.97 : 0.08);
      ell(x, y - 1, 2.8, 1.5, red ? B : W);
      ell(x, y - 1, 1.8, 0.8, red ? 0.75 : B);
    }
    for (const [i, j] of [[1, 0], [5, 0], [7, 0], [0, 1], [6, 1]]) at(i, j, false);
    const mid = P(3.5, 4.5);
    if (t < 20 || t >= 42) piece(mid[0], mid[1], false);
    for (const [i, j] of [[0, 7], [4, 7], [6, 7], [7, 6]]) at(i, j, true);
    const a = P(2.5, 5.5), b = P(4.5, 3.5);
    let k = 0, crown = false;
    if (t >= 8 && t < 20) k = (t - 8) / 12;
    else if (t >= 20 && t < 42) { k = 1; crown = true; }
    const x = a[0] + (b[0] - a[0]) * k;
    const y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 14;
    if (k > 0 && k < 1) {
      fx(() => {
        for (let j = 1; j <= 5; j++) {
          const q = k - j * 0.09;
          if (q > 0) dot(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * 14, W, 3);
        }
      });
    }
    piece(x, y, true, crown);
    if (crown) {
      const r = (t >> 2) % 2;
      spark(b[0] - 8, b[1] - 12, 2 + r);
      spark(b[0] + 9, b[1] - 8, 3 - r);
      spark(b[0], b[1] - 17, 1 + r);
    }
    if (t >= 20 && t < 27) {
      const d = (t - 19) * 1.2;
      for (const q of [[-1, -1], [1, -1], [-1, 0.4], [1, 0.4]]) spark(mid[0] + q[0] * d, mid[1] + q[1] * d - 1, 1);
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
return checkers_board_mono;
},
function(){
const smartball_mono = (() => {
  // 昭和のスマートボール台 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 1;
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
      box(9, 58, 7, 6, 0.3, 1);
      box(52, 58, 7, 6, 0.3, 1);
    }, "legs");
    part(() => {
      poly([[15, 4], [53, 4], [64, 59], [4, 59]], (x, y) => y < 6 ? W : x < 34 - (y - 4) * 0.34 - 17 ? 0.8 : x > 34 + (y - 4) * 0.34 + 16 ? 0.3 : 0.55);
      rect(4, 57, 61, 3, 0.25);
    }, "frame");
    part(() => {
      poly([[18, 8], [50, 8], [59, 54], [9, 54]], (x, y, X, Y) => y < 11 ? 0.45 : (X + Y * 2) % 12 === 0 ? 0.6 : 0.93);
    }, "field");
    const hit = f % 16 >= 11;
    for (let k = 0; k < 5; k++) {
      const lit = hit || (k + (f >> 2)) % 3 === 0;
      part(() => {
        ell(22 + k * 6, 13, 2.3, 2.3, B);
        ell(22 + k * 6, 13, 1.3, 1.3, lit ? W : 0.3);
      }, "lamp" + k + lit);
    }
    line(48, 17, 55.5, 52, B, 3);
    const pins = [[24, 20], [31, 19], [38, 20], [44, 19], [20, 27], [28, 26], [35, 27], [42, 26], [48, 28], [17, 36], [25, 35], [33, 36], [41, 35], [49, 37], [14, 45], [30, 45], [46, 44]];
    for (const p of pins) {
      dot(p[0] + 0.5, p[1] + 0.5, B, 4);
      dot(p[0], p[1], W, 2);
    }
    const holes = [[22, 47], [37, 49], [50, 47]];
    const active = Math.floor(f / 16) % 3;
    holes.forEach((h, i) => {
      const glow = hit && i === active;
      part(() => {
        ell(h[0], h[1], 5.2, 3.8, glow ? W : 0.5);
        ell(h[0], h[1], 3.6, 2.5, B);
      }, "hole" + i + glow);
    });
    const paths = [
      [[41, 16], [36, 23], [39, 31], [29, 32], [29, 40], [22, 46]],
      [[27, 16], [32, 23], [24, 31], [37, 31], [33, 41], [37, 48]],
      [[35, 16], [45, 23], [38, 31], [46, 32], [52, 39], [50, 46]]
    ];
    const ball = (p, t) => {
      const n = p.length - 1, q = Math.min(n - 0.001, t * n), i = Math.floor(q), u = q - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u;
      const y = p[i][1] + (p[i + 1][1] - p[i][1]) * u - Math.sin(u * Math.PI) * 1.5;
      const r = t > 0.9 ? 3.6 - (t - 0.9) * 18 : 3.6;
      part(() => {
        ell(x, y, r, r, 0.2, 1.15);
        if (r > 3) dot(x - 1, y - 1, W, 3);
      });
    };
    const local = f % 16;
    if (local < 13) ball(paths[active], local / 12.5);
    ball(paths[(active + 1) % 3], 0.1 + local / 80);
    if (hit) {
      const h = holes[active];
      spark(h[0], h[1] - 7, 3);
      spark(h[0] - 8, h[1] - 3, 1);
      spark(h[0] + 8, h[1] - 3, 1);
    }
    part(() => {
      const pull = f % 16 < 4 ? 2 : 0;
      cyl(54, 55 + pull, 4, 5, 0.3, 1);
      ell(56, 60 + pull, 3.5, 2.8, 0.05, 0.6);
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
return smartball_mono;
},
function(){
const deep_fryer_mono = (() => {
  // 卓上電気フライヤー 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 0, MY = 2;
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
    let up = 0;
    if (t >= 10 && t < 18) up = (t - 10) / 8;
    else if (t >= 18 && t < 40) up = 1;
    else if (t >= 40) up = 1 - (t - 40) / 8;
    const dy = Math.round(-19 * up);
    part(() => {
      box(6, 40, 50, 21, 0.7, 3);
      box(9, 60, 8, 4, 0.2, 1);
      box(45, 60, 8, 4, 0.2, 1);
    }, "body");
    part(() => { box(12, 46, 38, 11, 0.22, 2); }, "panel");
    part(() => {
      ell(22, 51.5, 4.2, 4.2, 0.2, 1);
      line(22, 48, 22, 51, B, 2);
    }, "dial");
    ell(34, 51, 2, 2, f % 16 < 8 ? W : B);
    ell(42, 51, 2, 2, W);
    part(() => {
      poly([[10, 32], [52, 32], [57, 42], [5, 42]], (x, y) => y < 34 ? 0.6 : 0.88);
      line(6, 41, 56, 41, W, 2);
    }, "lip");
    part(() => {
      poly([[13, 34], [49, 34], [52, 40], [10, 40]], (x, y) => y < 36 ? 0.3 : x > 42 ? 0.45 : 0.6);
      line(14, 38, 22, 38, W, 2);
    }, "oil");
    for (let k = 0; k < 9; k++) {
      const ph = (f * 3 + k * 17) % 24;
      const x = 13 + (k * 13) % 36, y = 36 + (k * 7) % 4;
      if (ph < 16) {
        const r = 0.6 + ph / 10;
        ell(x, y, r + 0.4, r + 0.4, B);
        ell(x, y, r - 0.3, r - 0.3, W);
      }
    }
    const top = 29 + dy, bot = 41 + dy;
    const clip = up < 0.3 ? 37 : 99;
    const food = [[22, 29, 6, 4.5], [33, 27, 6.5, 5], [42, 30, 5, 4], [28, 31, 5.5, 4]];
    for (const q of food) {
      if (q[1] + dy - q[3] > clip) continue;
      part(() => {
        ell(q[0], q[1] + dy, q[2], q[3], 0.25, 0.95);
        dot(q[0] - 2, q[1] + dy - 2, W, 3);
        dot(q[0] + 2, q[1] + dy - 1, B, 2);
        dot(q[0], q[1] + dy + 1, B, 2);
        dot(q[0] - 3, q[1] + dy + 1, B, 1);
      });
    }
    part(() => {
      shape(14, top, 48, Math.min(bot, clip), (x, y, X, Y) => {
        if (y < top + 2) return 0.95;
        const taper = (y - top) * 0.2;
        if (x < 14 + taper || x > 48 - taper) return null;
        if (y > bot - 1.8 || x < 15.5 + taper || x > 46.5 - taper) return 0.75;
        return (X + Y) % 10 < 2 || (X - Y + 400) % 10 < 2 ? B : null;
      });
    });
    part(() => {
      seg(47, top + 1, 54, top - 2, 1.2, 1.2, 0.3, 0.9);
      seg(54, top - 2, 63, top - 3, 2.6, 2.6, 0.05, 0.6);
    });
    if (up > 0.5) {
      const d = f % 8;
      fx(() => {
        dot(20, bot + 1 + d * 0.8, B, 3);
        dot(37, bot + 1 + ((d + 4) % 8) * 0.8, B, 3);
        for (const x0 of [20, 33, 44]) {
          for (let k = 0; k < 7; k += 0.4) {
            const y = 20 - k - ((f % 6) / 2) + (x0 === 33 ? -3 : 0);
            dot(x0 + Math.sin((k + f * 0.5) * 0.9) * 1.6, y, B, 2);
          }
        }
      });
      spark(55, 14, 1 + (f >> 2) % 2);
    } else {
      fx(() => {
        for (const x0 of [17, 31, 45]) {
          for (let k = 0; k < 8; k += 0.4) dot(x0 + Math.sin((k + f * 0.8) * 0.8) * 2, 20 - k + (x0 % 3) * 2, B, 2);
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
return deep_fryer_mono;
},
function(){
const chest_freezer_mono = (() => {
  // 業務用の冷凍庫 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = 1, MY = 0;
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
    const lift = Math.round(22 * o);
    if (o > 0) {
      part(() => {
        poly([[9, 31 - lift], [59, 31 - lift], [61, 32], [7, 32]], 0.85);
        poly([[12, 34 - lift], [56, 34 - lift], [57, 30], [11, 30]], (x, y) => y < 36 - lift ? 0.3 : x > 45 ? 0.7 : 0.93);
        line(16, 28, 16 + 6 * o, 34 - lift + 3, W, 3);
        line(20, 29, 20 + 6 * o, 34 - lift + 3, W, 2);
      });
      part(() => { box(25, 29 - lift, 18, 4, 0.6, 1); });
    }
    part(() => {
      poly([[7, 32], [61, 32], [64, 42], [4, 42]], 0.85);
      poly([[10, 34], [58, 34], [60, 41], [8, 41]], (x, y) => y < 36 ? B : 0.2);
    }, "inner");
    if (o > 0.15) {
      const pops = [[14, 0.25], [23, 0.75], [33, 0.5], [42, 0.95], [50, 0.4]];
      pops.forEach(([x, tone], i) => {
        const y = 31 + (i % 2) * 2 + (o < 0.7 ? 3 : 0);
        part(() => {
          box(x, y, 7, 40 - y, tone, 3);
          dot(x + 2, y + 2, W, 3);
        });
      });
    }
    part(() => {
      box(4, 40, 61, 21, 0.9, 2);
      box(8, 60, 8, 4, 0.2, 1);
      box(52, 60, 8, 4, 0.2, 1);
      rect(6, 43, 57, 2, 0.45);
      rect(6, 45.5, 57, 1, B);
      for (let k = 0; k < 5; k++) rect(46, 49 + k * 2, 14, 1, B);
      box(9, 49, 16, 8, 0.55, 1);
    }, "body");
    ell(13, 53, 2, 2, B);
    ell(13, 53, 1, 1, W);
    ell(20, 53, 2, 2, B);
    ell(20, 53, 1.1, 1.1, f % 12 < 6 ? W : 0.2);
    if (o === 0) {
      part(() => {
        poly([[8, 33], [60, 33], [64, 40], [4, 40]], (x, y) => y < 35 ? W : x > 48 ? 0.65 : 0.9);
        rect(4, 40, 61, 3, 0.55);
        box(26, 39, 16, 4, 0.6, 1);
      }, "lid");
    }
    const puff = (x, y, r) => {
      part(() => {
        ell(x, y, r, r * 0.75, 0.75, 1.1);
        ell(x + r * 0.9, y + 1, r * 0.65, r * 0.55, 0.75, 1.1);
      });
    };
    if (o > 0.4) {
      const p = (f % 12) / 12;
      puff(9 - p * 2, 41 + p * 9, 4 - p * 1.5);
      puff(54 + p * 3, 40 + p * 10, 4.2 - p * 1.5);
      puff(29 - p * 3, 40 + p * 5, 3.2 - p * 1.5);
      fx(() => {
        dot(12, 24 - p * 8, W, 3);
        dot(56, 22 - p * 9, W, 3);
        dot(34, 20 - p * 8, W, 2);
      });
      spark(55, 14, 2);
      spark(13, 19, 1 + (f >> 3) % 2);
    } else {
      puff(7 + (o === 0 ? (f - 28) * 0.2 : 0), 34, 2.4);
      puff(58, 33 - (f % 8) * 0.4, 2.4);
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
return chest_freezer_mono;
},
function(){
const mosquito_racket_mono = (() => {
  // 電撃ラケット蚊取り 1bit 12fps 48コマ
  const S = 156, N = S * S, K = S / 72, MX = -2, MY = 2;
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
    const t = (f + 24) % 48;
    const zap = t >= 24 && t < 34;
    const kick = zap && t % 2 === 0 ? 1 : 0;
    xf(-0.72, 27, 26, kick, 0);
    part(() => {
      poly([[23, 43], [31, 43], [30, 52], [24, 52]], (x) => x < 26 ? W : x > 28 ? 0.6 : 0.82);
      cyl(22, 50, 11, 19, 0.35, 1);
      for (let y = 57; y < 66; y += 3) line(22.5, y, 32, y, B, 2);
      box(21, 67, 13, 3, 0.15, 1);
    }, "handle" + kick);
    part(() => { box(25, 52, 5, 5, 0.15, 2); }, "button" + kick);
    part(() => {
      ell(27, 25, 19, 21, 0.25, 1);
      ell(27, 25, 15.8, 17.8, E);
    }, "ring" + kick);
    part(() => {
      shape(11, 7, 43, 43, (x, y) => {
        const nx = (x - 27) / 16.2, ny = (y - 25) / 18.2;
        if (nx * nx + ny * ny > 1) return null;
        const u = (((x - 27) % 4.6) + 4.6) % 4.6, v = (((y - 25) % 4.6) + 4.6) % 4.6;
        return u < 0.8 || v < 0.8 ? W : B;
      });
    }, "net" + kick);
    xf(0);
    const mosquito = (x, y, wing) => {
      part(() => {
        ell(x - 3.4, y - 4.5 + wing, 3.4, 2, W);
        ell(x + 3.4, y - 4.5 + wing, 3.4, 2, 0.8);
      });
      fx(() => {
        line(x - 2, y + 2, x - 5, y + 5, B, 2);
        line(x, y + 2, x - 1, y + 6, B, 2);
        line(x + 2, y + 2, x + 4, y + 5, B, 2);
        line(x - 3, y, x - 7, y + 2, B, 2);
      });
      part(() => {
        ell(x + 2, y + 1, 3.6, 2.2, 0.08, 0.5);
        ell(x - 2, y - 1, 2.4, 2.4, 0.08, 0.5);
        line(x + 1, y - 0.5, x + 1, y + 2.5, W, 1);
        line(x + 4, y - 0.5, x + 4, y + 2.5, W, 1);
        dot(x - 3, y - 2, W, 2);
      });
    };
    if (t < 24) {
      const k = t / 24;
      mosquito(57 - 25 * k + Math.sin(k * 14) * 2, 9 + 14 * k + Math.cos(k * 17) * 2, t % 2);
    } else if (zap) {
      const x = 30, y = 23, n = t - 24;
      const R = 10 + (n % 3) * 2;
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const an = i / 16 * Math.PI * 2 + (n % 2) * 0.2;
        const r = i % 2 ? R * 0.4 : R + (i % 4 ? 3 : 0);
        pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
      }
      part(() => {
        poly(pts, W);
        ell(x, y, R * 0.36, R * 0.36, B);
        ell(x, y, R * 0.24, R * 0.24, W);
      });
      fx(() => {
        line(x + 9, y - 6, x + 15, y - 8, W, 3);
        line(x + 15, y - 8, x + 14, y - 13, W, 3);
        line(x + 14, y - 13, x + 21, y - 15, W, 3);
        line(x - 8, y + 6, x - 15, y + 7, W, 3);
        line(x - 15, y + 7, x - 17, y + 13, W, 3);
      });
      spark(x - 14, y - 12, 2);
    } else {
      const k = (t - 34) / 14;
      part(() => {
        ell(30 + k * 3, 21 - k * 9, 3.4 * (1 - k) + 1, 3 * (1 - k) + 1, 0.3, 0.9);
      });
      mosquito(62 - (t - 34) * 0.35, 10 - k, t % 2);
    }
    spark(57, 24, f % 16 < 8 ? 2 : 1);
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
return mosquito_racket_mono;
}
]);
