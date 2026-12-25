window.pixelBatch("4101-mono",[
function(){
const chicken_nuggets_mono = (() => {
  // チキンナゲット 1bit 12fps 48コマ
  const D = 69, OX = 0, OY = -6, Z = 0.975, DX = 0, DY = 0;
  function nugget(x, y, rx, ry, a) {
    part(() => {
      const m = [0.3, 1.12];
      E(x, y, rx, ry, m, a);
      E(x - rx * 0.5, y + ry * 0.2, rx * 0.6, ry * 0.7, m, a);
      E(x + rx * 0.45, y - ry * 0.15, rx * 0.6, ry * 0.75, m, a);
      clip(() => {
        const c = [[-3, -2], [2, 1], [-1, 3], [4, -1], [-5, 1], [1, -3], [3, 3], [-2, 1], [0, -1]];
        for (let i = 0; i < c.length; i++) {
          const u = x + c[i][0] * rx / 7.5, v = y + c[i][1] * ry / 7;
          dot(u, v, BLK, 2, 1); dot(u - 0.5, v - 0.5, WHT, 2, 2);
        }
      });
    });
  }
  function dish(x, y, rx, dark) {
    part(() => {
      E(x, y + 2, rx, 6, [0.4, 0.95]);
      E(x, y, rx, 5.5, WHT);
    });
    part(() => {
      E(x, y, rx - 2.2, 3.7, dark ? [0.02, 0.32] : [0.62, 0.9]);
      clip(() => {
        LN(x - rx + 5, y - 0.5, x - rx + 8, y - 2, WHT, 2);
        if (!dark) for (let i = -2; i <= 2; i++) dot(x + i * 2.4, y + 1.2 - Math.abs(i) * 0.4, BLK, 1);
      });
    });
  }
  function scene(f, t) {
    part(() => P([[6, 30], [38, 30], [36, 42], [8, 42]], 0.12));
    nugget(15, 29, 7, 7, -0.4);
    nugget(30, 30, 7, 7, 0.5);
    nugget(22, 23, 8, 7, 0.2);
    nugget(14, 37, 7, 6, 0.3);
    nugget(29, 38, 8, 6, -0.3);
    part(() => {
      P([[5, 36], [13, 41], [22, 43], [31, 41], [39, 36], [35, 59], [9, 59]], x => x < 13 ? 0.42 : x > 31 ? 0.1 : 0.24);
      clip(() => {
        LN(8, 39, 12, 58, WHT, 3); LN(10.6, 41, 14, 58, WHT, 1);
        P([[6, 47], [22, 52.5], [38, 47], [38, 52.5], [22, 58], [6, 52.5]], x => x < 26 ? 1 : 0.78);
        PL([[6, 47], [22, 52.5], [38, 47]], BLK, 2); PL([[6, 52.5], [22, 58], [38, 52.5]], BLK, 2);
        for (let x = 10; x < 36; x += 3) dot(x, 52 - Math.abs(x - 22) * 0.33, BLK, 2);
        PL([[5.5, 37], [13, 42], [22, 44], [31, 42], [38.5, 37]], WHT, 2);
      });
    });
    dish(34, 57, 10, false);
    dish(51, 54, 12, true);
    const L = (1 - Math.cos(t + 2.2)) / 2, ny = Math.round(50 - 24 * L);
    nugget(51, ny, 8, 7, -0.5);
    part(() => {
      E(51, ny + 4, 6, 3.5, [0.0, 0.3]);
      clip(() => { LN(47, ny + 3, 50, ny + 2.6, WHT, 2); dot(53, ny + 4, WHT, 2); });
    });
    if (L > 0.3) {
      const d = (f % 12) / 12, dy = ny + 8 + d * d * 12;
      if (dy < 52) part(() => { E(51, dy, 1.6, 2.2, 0.1); clip(() => dot(50.5, dy - 0.7, WHT, 2)); });
    } else {
      halo([[40, 52], [37.5, 51]], 1); halo([[63, 51], [65.5, 49.5]], 1); halo([[40, 49], [38, 47]], 1);
    }
    glint(56, 17, Math.round(6 + 4 * Math.sin(t * 2)));
    glint(8, 24, Math.round(4 + 4 * Math.sin(t * 2 + 3)));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return chicken_nuggets_mono;
},
function(){
const subuta_plate_mono = (() => {
  // 酢豚 1bit 12fps 48コマ
  const D = 72, OX = 2, OY = 1, Z = 1, DX = 0, DY = 0;
  function meat(x, y, r) {
    part(() => {
      E(x, y, r, r * 0.9, [-0.05, 0.68]);
      clip(() => {
        PL(bez([x - r * 0.6, y - r * 0.05], [x - r * 0.45, y - r * 0.6], [x + r * 0.15, y - r * 0.62], 6), WHT, 2);
        dot(x - r * 0.55, y + r * 0.25, WHT, 2); dot(x + r * 0.3, y + r * 0.2, BLK, 3); dot(x, y - r * 0.15, WHT, 1);
      });
    });
  }
  function carrot(p) {
    part(() => {
      P(p, [0.34, 0.86]);
      clip(() => {
        for (let k = -2; k <= 3; k++) LN(p[0][0] + k * 3, p[0][1] + 1, p[0][0] + k * 3 - 4, p[0][1] + 9, BLK, 1);
        LN(p[0][0] + 1, p[0][1] + 1.5, p[1][0] - 2, p[1][1] + 1, WHT, 2);
      });
    });
  }
  function pepper(x, y, d) {
    part(() => {
      P([[x - 6, y + 2 * d], [x - 1, y - 5], [x + 6, y - 2 * d], [x + 2, y - 1], [x - 2, y + 4]], [0.08, 0.6]);
      clip(() => { PL([[x - 4.6, y + 1.6 * d], [x - 1, y - 3.4], [x + 4, y - 1.6 * d]], WHT, 2); });
    });
  }
  function pine(x, y, d) {
    part(() => {
      P([[x - 6 * d, y + 3], [x, y - 7], [x + 6 * d, y + 3], [x, y + 5]], [0.72, 1.2]);
      clip(() => {
        LN(x, y - 6, x - 3, y + 3, BLK, 1); LN(x, y - 6, x + 3, y + 3, BLK, 1); LN(x, y - 6, x, y + 4, BLK, 1);
        for (let i = -3; i <= 3; i += 2) dot(x + i, y + 2, BLK, 2);
      });
    });
  }
  function scene(f, t) {
    part(() => {
      E(34, 48, 30, 15, [0.25, 0.9]);
      E(34, 46, 29, 13.5, WHT);
    });
    part(() => {
      E(34, 46.5, 25, 11, (x, y) => (y < 45 ? 0.72 : 0.94));
      E(34, 47, 21, 8.5, 0.34);
      clip(() => { LN(17, 49, 23, 53, WHT, 2); LN(45, 53, 51, 49, WHT, 2); });
    });
    for (let i = 0; i < 28; i++) {
      const q = i * TAU / 28;
      dot(34 + Math.cos(q) * 27, 46.2 + Math.sin(q) * 12.3, BLK, i % 2 ? 2 : 1);
    }
    carrot([[22, 29], [31, 31], [29, 39], [19, 37]]);
    pepper(41, 34, 1);
    pine(51, 39, 1);
    meat(33, 36, 7.5);
    pepper(14, 43, -1);
    meat(22, 44, 7.5);
    carrot([[42, 39], [50, 44], [44, 50], [37, 45]]);
    pine(33, 47, -1);
    meat(46, 50, 6.5);
    pepper(26, 53, 1);
    meat(15, 49, 5);
    const gl = [[31, 32], [20, 41], [45, 48], [45, 42], [24, 33], [50, 37]];
    for (let i = 0; i < gl.length; i++) glint(gl[i][0], gl[i][1], Math.round(6 * Math.sin(t * 2 + i * 1.7) - 1));
    steam(20, 26, 15, f, 0);
    steam(34, 23, 15, f, 7);
    steam(49, 28, 15, f, 15);
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return subuta_plate_mono;
},
function(){
const ebi_chili_mono = (() => {
  // エビチリ 1bit 12fps 48コマ
  const D = 72, OX = 2, OY = 2, Z = 1, DX = 0, DY = 0;
  function shrimp(x, y, d, a) {
    part(() => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const q = a + d * i * 0.43;
        pts.push([x + Math.cos(q) * 7.2, y + Math.sin(q) * 6]);
      }
      PA(pts, 3.9, 1.6, [0.55, 1.2]);
      const e = pts[10], q = a + d * 4.7;
      P([[e[0], e[1]], [e[0] + Math.cos(q - 0.9) * 6, e[1] + Math.sin(q - 0.9) * 5], [e[0] + Math.cos(q) * 3, e[1] + Math.sin(q) * 2], [e[0] + Math.cos(q + 0.9) * 6, e[1] + Math.sin(q + 0.9) * 5]], [0.25, 0.75]);
      clip(() => {
        for (let i = 1; i < 10; i += 2) {
          const p = pts[i];
          LN(x + (p[0] - x) * 0.55, y + (p[1] - y) * 0.55, x + (p[0] - x) * 1.6, y + (p[1] - y) * 1.6, BLK, 2);
        }
        PL(pts.slice(1, 9).map(p => [x + (p[0] - x) * 1.22, y + (p[1] - y) * 1.22]), WHT, 1);
      });
    }, 2);
  }
  function scene(f, t) {
    part(() => {
      P([[5, 38], [63, 38], [58, 51], [48, 59], [20, 59], [10, 51]], x => x < 46 ? 1 : x < 54 ? 0.78 : 0.56);
      clip(() => {
        PL([[7, 45], [16, 49], [52, 49], [61, 45]], BLK, 2);
        PL([[8, 47.6], [16, 51], [52, 51], [60, 47.6]], BLK, 1);
        for (let x = 16; x < 56; x += 8) { LN(x - 1.6, 55, x, 53.4, BLK, 2); LN(x, 53.4, x + 1.6, 55, BLK, 2); LN(x - 1.6, 55, x, 56.6, BLK, 2); LN(x, 56.6, x + 1.6, 55, BLK, 2); }
      });
    });
    part(() => R(24, 59, 20, 3, 0.66));
    function R(x, y, w, h, m) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m); }
    part(() => { E(34, 38, 29.5, 11, WHT); });
    part(() => {
      E(34, 38, 26, 8.5, [0.08, 0.3]);
      clip(() => { PL(bez([10, 37], [14, 31], [24, 30], 8), WHT, 2); PL(bez([52, 45], [58, 42], [59, 38], 6), WHT, 2); });
    });
    shrimp(46, 31, -1, 1.0);
    shrimp(20, 34, 1, 2.0);
    shrimp(35, 39, 1, 3.4);
    shrimp(52, 39, 1, 2.6);
    const egg = [[13, 39], [31, 28], [44, 44], [23, 44]];
    for (const p of egg) part(() => { E(p[0], p[1], 3.2, 2.1, WHT); E(p[0] + 1.4, p[1] - 0.8, 1.8, 1.4, WHT); clip(() => { dot(p[0] - 1, p[1], BLK, 1); dot(p[0] + 1, p[1] + 0.8, BLK, 1); }); });
    const onion = [[18, 41], [33, 30], [39, 33], [27, 37], [47, 43], [55, 40], [12, 34], [36, 45], [52, 32]];
    for (const p of onion) part(() => { E(p[0] + 0.8, p[1] + 0.8, 1.8, 1.5, WHT); clip(() => dot(p[0] + 0.8, p[1] + 0.8, BLK, 2)); });
    const bub = [[30, 44, 0], [56, 37, 9], [14, 39, 17], [42, 36, 5], [39, 43, 14]];
    for (const b of bub) {
      const q = (f + b[2]) % 24;
      if (q < 14) {
        const r = 1 + q / 6, y = b[1] - q / 7;
        part(() => { E(b[0], y, r + 0.3, r + 0.3, [0.05, 0.55]); clip(() => dot(b[0] - r * 0.4, y - r * 0.4, WHT, 2)); });
      } else if (q < 17) {
        halo([[b[0] - 2, b[1] - 2], [b[0] - 3.5, b[1] - 3.5]], 1); halo([[b[0] + 2, b[1] - 2], [b[0] + 3.5, b[1] - 3.5]], 1); halo([[b[0], b[1] - 3], [b[0], b[1] - 5]], 1);
      }
    }
    steam(19, 24, 14, f, 3);
    steam(34, 20, 14, f, 11);
    steam(49, 23, 14, f, 19);
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ebi_chili_mono;
},
function(){
const nikujaga_bowl_mono = (() => {
  // 肉じゃが 1bit 12fps 48コマ
  const D = 69, OX = 0, OY = 1, Z = 1, DX = 0, DY = 0;
  function potato(x, y, rx, ry, a) {
    part(() => {
      E(x, y, rx, ry, [0.66, 1.25], a);
      clip(() => {
        for (const c of [[3, 1], [1, 3], [-2, 2], [4, -2], [2, 3], [-4, 0]]) dot(x + c[0] * rx / 8, y + c[1] * ry / 7, BLK, 1);
        PL(bez([x - rx * 0.3, y + ry * 0.55], [x + rx * 0.5, y + ry * 0.6], [x + rx * 0.65, y], 6), BLK, 1);
      });
    });
  }
  function carrot(x, y) {
    part(() => {
      P([[x - 5, y - 3], [x + 3, y - 5], [x + 6, y + 2], [x - 2, y + 5]], [0.3, 0.72]);
      clip(() => {
        E(x + 0.5, y, 2.6, 2.3, 0.8); E(x + 0.5, y, 1, 0.9, 0.3);
        LN(x - 4, y - 2.6, x + 2.4, y - 4, WHT, 2);
      });
    });
  }
  function meat(x, y, d) {
    part(() => {
      PA(bez([x - 8, y + 2], [x - 1, y - 5 * d], [x + 3, y + 1]).concat(bez([x + 3, y + 1], [x + 6, y + 3], [x + 8, y - 2], 4)), 2.6, 2.2, [0.05, 0.55]);
      clip(() => { PL(bez([x - 6, y], [x - 1, y - 3.4 * d], [x + 3, y], 8), WHT, 1); dot(x + 5, y, WHT, 2); });
    });
  }
  function pea(x, y, a) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const p = bez([x - 4.8 * c, y - 4.8 * s], [x + 2 * s, y - 2 * c], [x + 4.8 * c, y + 4.8 * s], 8);
      PA(p, 1.9, 1.3, 0.5);
      clip(() => { PL(p.slice(1, 8), BLK, 1); PL(p.slice(1, 8).map(q => [q[0], q[1] - 1]), WHT, 1); });
    });
  }
  function scene(f, t) {
    part(() => P([[23, 58], [45, 58], [45, 62], [23, 62]], x => x < 30 ? 0.6 : 0.3));
    part(() => {
      P([[6, 38], [62, 38], [57, 51], [47, 60], [21, 60], [11, 51]], x => x < 18 ? 0.82 : x < 40 ? 0.6 : x < 52 ? 0.4 : 0.22);
      clip(() => {
        for (let i = 0; i < 34; i++) dot(10 + (i * 17) % 49, 46 + (i * 7) % 13, i % 3 ? BLK : WHT, 2, i % 2 ? 2 : 1);
        LN(11, 45, 14, 52, WHT, 3); LN(13.6, 45, 15.6, 50, WHT, 1);
        PL(bez([10, 52], [34, 58], [58, 52], 12), BLK, 1);
      });
    });
    part(() => { E(34, 38, 29, 10.5, [0.5, 1.15]); });
    part(() => {
      E(34, 38, 25.5, 8, [0.06, 0.3]);
      clip(() => { PL(bez([12, 37], [15, 32], [24, 31], 8), WHT, 2); });
    });
    potato(23, 30, 8, 7, -0.3);
    potato(43, 29, 8, 7, 0.4);
    carrot(33, 27);
    meat(33, 34, 1);
    potato(15, 39, 7, 6, 0.5);
    carrot(52, 37);
    potato(36, 41, 8, 6.5, 0.1);
    meat(22, 41, -1);
    meat(47, 41, 1);
    carrot(26, 45);
    pea(32, 32, -0.4);
    pea(48, 33, 0.6);
    pea(18, 34, 0.3);
    pea(44, 45, -0.3);
    const gl = [[20, 27], [40, 26], [33, 39], [13, 37], [50, 35]];
    for (let i = 0; i < gl.length; i++) glint(gl[i][0], gl[i][1], Math.round(6 * Math.sin(t * 2 + i * 1.9) - 1));
    steam(21, 21, 13, f, 0);
    steam(35, 19, 13, f, 9);
    steam(48, 22, 13, f, 17);
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return nikujaga_bowl_mono;
},
function(){
const tsukemen_set_mono = (() => {
  // つけ麺 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 7, Z = 1, DX = 0, DY = 0;
  function coil(x, y, rx, ry, a) {
    part(() => {
      const p = [];
      for (let i = 0; i <= 12; i++) { const q = a + i * 0.42; p.push([x + Math.cos(q) * rx, y + Math.sin(q) * ry]); }
      PA(p, 2, 2, [0.75, 1.2]);
    }, 1);
  }
  function scene(f, t) {
    part(() => {
      E(21, 52, 18, 10.5, [0.15, 0.7]);
      E(21, 50, 16, 8, 0.5);
      clip(() => {
        for (let x = 6; x < 38; x += 3) LN(x, 42, x, 59, BLK, 1);
        for (let y = 44; y < 59; y += 3) for (let x = 6 + (y % 2) * 1.5; x < 38; x += 6) LN(x, y, x + 2.6, y, WHT, 1);
      });
    });
    coil(17, 50, 10, 5, 2.6);
    coil(26, 49, 9, 5, 0.5);
    coil(20, 46, 9, 5, 4.0);
    coil(22, 49, 6, 3, 1.5);
    part(() => {
      P([[34, 40], [63, 40], [60, 53], [55, 60], [42, 60], [37, 53]], x => x < 42 ? 0.38 : x < 54 ? 0.14 : 0.02);
      clip(() => {
        LN(37, 45, 60, 45, WHT, 2); LN(37.5, 47, 59.5, 47, WHT, 1);
        for (let x = 40; x < 59; x += 4) PL([[x, 52], [x + 1.5, 50], [x + 3, 52]], WHT, 1);
        LN(39, 49, 41, 56, WHT, 2);
      });
    });
    part(() => { E(48.5, 40, 15, 5.5, [0.25, 0.85]); });
    part(() => {
      E(48.5, 40.5, 12.5, 3.8, 0.12);
      clip(() => {
        PL(bez([38, 40], [42, 37.6], [50, 37.6], 8), WHT, 1);
        E(42, 41, 1.8, 1, WHT); E(55, 39.6, 1.4, 1, WHT); E(52, 42, 2, 1.2, 0.6); dot(52, 42, BLK, 2);
      });
    });
    const p = (1 - Math.cos(t)) / 2;
    const hx = Math.round(23 + 24 * p), hy = Math.round(14 + 7 * p - 5 * Math.sin(Math.PI * p));
    for (let i = -2; i <= 2; i++) {
      const end = Math.min(hy + 22 + (i & 1) * 3, p > 0.6 ? 40 : 46);
      const sw = Math.sin(t * 3 + i) * 1.1;
      part(() => PA(bez([hx + i, hy], [hx + i * 3.6 + sw, hy + 9], [hx + i * 3 - sw, end], 10), 1.15, 1.15, i < 1 ? WHT : 0.82), 1);
    }
    part(() => { E(hx, hy + 1, 4, 2.8, [0.75, 1.2]); clip(() => { LN(hx - 3, hy + 1, hx + 3, hy, BLK, 1); }); });
    part(() => { SG(hx - 4, hy + 2, hx + 14, hy - 9, 1, 1.6, 0.2); clip(() => LN(hx - 2, hy + 0.4, hx + 13, hy - 8.8, WHT, 1)); });
    part(() => { SG(hx - 4, hy - 1, hx + 10, hy - 11, 1, 1.6, 0.2); clip(() => LN(hx - 2, hy - 2.6, hx + 9, hy - 10.6, WHT, 1)); });
    if (p > 0.6) {
      halo([[hx - 6, 39], [hx - 8, 37]], 1); halo([[hx + 6, 39], [hx + 8, 37]], 1);
    } else {
      const d = (f % 12) / 12, dy = hy + 25 + d * d * 14;
      if (dy < 44) part(() => { E(hx + 1, dy, 1.5, 2.4, 0.25); clip(() => dot(hx + 0.6, dy - 0.6, WHT, 2)); });
    }
    glint(55, 39, Math.round(6 * Math.sin(t * 3) - 1));
    glint(8, 30, Math.round(3 + 4 * Math.sin(t * 2)));
    steam(58, 33, 10, f, 4);
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tsukemen_set_mono;
},
function(){
const pirozhki_bun_mono = (() => {
  // ピロシキ 1bit 12fps 48コマ
  const D = 68, OX = -1, OY = -3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const CR = [0.12, 1.05];
    part(() => {
      E(27, 28, 21, 13, CR, -0.28);
      clip(() => {
        PL(bez([13, 27], [23, 17], [40, 19]), WHT, 3);
        LN(17, 25, 21, 22, WHT, 2); LN(22, 22, 26, 21, WHT, 1);
        for (let i = 0; i < 7; i++) PL(bez([12 + i * 5.4, 36 - i * 2.1], [14 + i * 5.4, 38 - i * 2.1], [17 + i * 5.4, 36 - i * 2.1], 4), BLK, 1);
        for (let i = 0; i < 24; i++) dot(12 + (i * 13) % 31, 19 + (i * 7) % 18, BLK, 1);
      });
    }, 2);
    part(() => {
      E(39, 46, 24, 15, CR, 0.05);
      clip(() => {
        PL(bez([46, 35], [59, 37], [61, 47]), WHT, 3); LN(50, 35, 54, 37, WHT, 2);
        for (let i = 0; i < 16; i++) dot(52 + (i * 7) % 10, 38 + (i * 5) % 18, BLK, 1);
      });
    }, 2);
    part(() => { E(33, 46.5, 16, 12.5, [0.7, 1.25]); });
    part(() => {
      E(33, 47, 12.5, 9.5, [0.05, 0.4]);
      clip(() => {
        for (let i = 0; i < 44; i++) {
          const x = 21 + (i * 13) % 25, y = 39 + (i * 7) % 17;
          if (i % 3 === 0) { dot(x, y, WHT, 3, 2); dot(x + 0.6, y + 0.8, BLK, 2, 1); }
          else if (i % 3 === 1) dot(x, y, BLK, 3, 2);
          else dot(x, y, 0.6, 3, 2);
        }
      });
    });
    function egg(x, y, r) {
      part(() => E(x, y, r, r * 0.85, [0.82, 1.3]));
      part(() => { E(x + 0.5, y + 0.5, r * 0.55, r * 0.5, [0.35, 0.95]); clip(() => dot(x - 0.3, y - 0.3, WHT, 2)); });
    }
    egg(29, 45, 5.5);
    egg(39, 50, 3.8);
    part(() => { E(41, 44, 1.6, 1.3, 0.45); });
    part(() => { E(26, 52.5, 1.6, 1.1, 0.45); });
    steam(29, 37, 24, f, 0);
    steam(40, 36, 21, f, 8);
    glint(55, 22, Math.round(5 * Math.sin(t * 2) + 1));
    glint(9, 48, Math.round(5 * Math.sin(t * 2 + 2.5)));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return pirozhki_bun_mono;
},
function(){
const stollen_cake_mono = (() => {
  // シュトレン 1bit 12fps 48コマ
  const D = 72, OX = 2, OY = 1, Z = 1, DX = 0, DY = 0;
  function fruit(c, r, m) {
    part(() => {
      E(c[0], c[1], r, r * 0.9, m);
      clip(() => dot(c[0] - r * 0.35, c[1] - r * 0.35, WHT, 2));
    });
  }
  function scene(f, t) {
    part(() => {
      E(34, 56, 30, 7, [0.1, 0.55]);
      clip(() => { PL(bez([8, 57], [30, 61], [60, 57], 10), WHT, 1); PL(bez([10, 60], [30, 63], [52, 61], 10), BLK, 1); });
    });
    part(() => {
      P([[5, 46], [7, 34], [14, 25], [24, 20], [43, 23], [33, 35], [30, 56], [13, 53], [7, 51]], [0.62, 1.2]);
      clip(() => {
        PL(bez([9, 39], [20, 24], [40, 25]), BLK, 1);
        for (let i = 0; i < 34; i++) dot(8 + (i * 11) % 27, 27 + (i * 17) % 25, BLK, i % 4 ? 1 : 2);
        LN(7, 50, 29, 55, BLK, 1); PL([[7, 48.6], [29, 53.6]], 0.45, 2);
      });
    });
    const face = [[29, 56], [30, 41], [34, 31], [41, 24], [48, 23], [55, 28], [60, 37], [62, 56]];
    part(() => P(face, [0.82, 1.25]), 2);
    part(() => {
      P([[32, 53], [33, 42], [37, 33], [42, 28], [48, 27], [53, 31], [57, 39], [59, 53]], [0.55, 0.92]);
      clip(() => {
        for (let i = 0; i < 40; i++) dot(33 + (i * 13) % 26, 29 + (i * 7) % 24, i % 2 ? BLK : WHT, i % 2 ? 1 : 2);
      });
    });
    part(() => { E(46, 42, 5.5, 5, WHT); clip(() => { E(46, 42, 3, 2.7, 0.7); dot(45, 41, WHT, 3, 2); }); });
    for (const c of [[37, 45], [43, 32], [54, 45], [40, 51], [52, 36]]) fruit(c, 2.7, 0.06);
    for (const c of [[36, 37], [50, 31], [48, 51], [56, 51]]) fruit(c, 2.5, 0.5);
    for (let i = 0; i < 16; i++) {
      const y = 6 + ((i * 13 + f) % 48), x = 7 + (i * 23) % 55 + Math.round(1.5 * Math.sin(t * 2 + i));
      const lim = x > 32 ? 22 : 18;
      if (y < lim) halo([[x, y], [x + 0.3, y]], 1, 1.3);
    }
    const gl = [[17, 27], [31, 23], [48, 25], [12, 41], [58, 34]];
    for (let i = 0; i < gl.length; i++) glint(gl[i][0], gl[i][1], Math.round(7 * Math.sin(t * 2 + i * 2.1) - 2));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return stollen_cake_mono;
},
function(){
const buche_de_noel_mono = (() => {
  // ブッシュドノエル 1bit 12fps 48コマ
  const D = 73, OX = 3, OY = 3, Z = 1, DX = 0, DY = 0;
  function leaf(x, y, a) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      P([[x, y], [x + 5 * c - 4 * s, y + 5 * s + 4 * c], [x + 7 * c - s, y + 7 * s + c], [x + 11 * c, y + 11 * s], [x + 7 * c + s, y + 7 * s - c], [x + 5 * c + 4 * s, y + 5 * s - 4 * c]], 0.8);
      clip(() => { LN(x, y, x + 9 * c, y + 9 * s, BLK, 1); LN(x + 3 * c + s, y + 3 * s - c, x + 8 * c + s, y + 8 * s - c, WHT, 1); });
    });
  }
  function scene(f, t) {
    part(() => { E(34, 55, 30, 8, [0.45, 1.15]); });
    part(() => { E(34, 54, 24, 5.5, WHT); }, 1);
    part(() => {
      SG(16, 43, 44, 44, 12.5, 12.5, [-0.05, 0.5]);
      clip(() => {
        for (let k = 0; k < 6; k++) {
          const y = 33 + k * 4;
          PL([[6 + (k % 2) * 4, y], [18, y + 1], [30 + k, y - 1], [48, y + 1]], BLK, 2);
          LN(12 + (k * 7) % 20, y - 1.6, 20 + (k * 7) % 20, y - 1.6, WHT, 1);
          LN(8 + (k * 11) % 24, y + 2, 13 + (k * 11) % 24, y + 2, 0.7, 1);
        }
      });
    }, 2);
    part(() => { SG(20, 36, 13, 27, 5, 5, [-0.05, 0.5]); clip(() => LN(16, 34, 12, 28, WHT, 1)); }, 2);
    part(() => { E(12.5, 26, 5.5, 3.8, [0.65, 1.15], -0.85); });
    part(() => { E(12.5, 26, 2.8, 1.8, 0.2, -0.85); clip(() => dot(12, 25.6, WHT, 2)); }, 0);
    part(() => E(47, 44, 10.5, 13, [-0.05, 0.5]), 2);
    part(() => {
      E(47.5, 44, 8.5, 11, [0.8, 1.25]);
      const p = [];
      for (let i = 0; i <= 34; i++) { const q = i * 0.42, r = 0.6 + i * 0.22; p.push([47.5 + Math.cos(q) * r, 44 + Math.sin(q) * r * 1.28]); }
      clip(() => PA(p, 0.75, 0.75, 0.12));
    });
    part(() => {
      PA([[14, 33], [22, 31], [34, 32], [44, 31]], 2.3, 2.3, [0.8, 1.3]);
      E(20, 35, 2, 3, WHT); E(36, 35, 1.8, 2.5, WHT); E(29, 34, 1.4, 1.8, WHT);
    });
    leaf(38, 29, -2.7);
    leaf(39, 29, -0.35);
    for (const b of [[36, 29], [42, 28], [39, 32]]) part(() => { E(b[0], b[1], 3, 3, 0.1); clip(() => dot(b[0] - 1, b[1] - 1, WHT, 3, 2)); });
    part(() => {
      P([[25, 19], [30, 19], [30, 32], [25, 32]], x => x < 28 ? 1 : 0.6);
      clip(() => { LN(25, 22, 30, 25.5, BLK, 2); LN(25, 27, 30, 30.5, BLK, 2); });
    });
    LN(27.4, 18.4, 27.4, 16.6, BLK, 2);
    const w = [0, 1, 0, -1][Math.floor(f / 3) % 4], hh = [0, 1, 0, 0, 1, 1][Math.floor(f / 2) % 6];
    part(() => {
      P([[23.5, 13], [27 + w, 5 - hh], [31, 13], [29, 16], [25, 16]], 0.72);
      E(27, 13.5, 2.1, 2.8, WHT);
    }, 1);
    for (const d of [[10, 54], [18, 58], [30, 57], [56, 55], [45, 59]]) dot(d[0], d[1], BLK, 3, 3);
    glint(52, 19, Math.round(6 * Math.sin(t * 2)));
    glint(8, 43, Math.round(6 * Math.sin(t * 2 + 2.5) - 1));
    glint(37, 12, Math.round(4 * Math.sin(t * 2 + 4)));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return buche_de_noel_mono;
},
function(){
const mooncake_geppei_mono = (() => {
  // 月餅 1bit 12fps 48コマ
  const D = 71, OX = 2, OY = 2, Z = 1, DX = 0, DY = 0;
  function scallop(cx, cy, rx, ry, m) {
    E(cx, cy, rx, ry, m);
    for (let i = 0; i < 14; i++) {
      const q = i * TAU / 14;
      E(cx + Math.cos(q) * (rx - 1), cy + Math.sin(q) * (ry - 0.8), 4.4, 3.4, m);
    }
  }
  function scene(f, t) {
    part(() => {
      for (let k = 8; k >= 0; k--) scallop(28, 24 + k, 20, 13.5, k ? (x => x < 18 ? 0.5 : x < 38 ? 0.3 : 0.14) : 0.6);
      clip(() => { for (let i = 0; i < 12; i++) { const x = 10 + i * 3.4; LN(x, 34 + 3 * Math.sin(i * 0.28), x, 41 + 3 * Math.sin(i * 0.28), BLK, 1); } });
    });
    part(() => scallop(28, 23, 20, 13.5, [0.45, 1.05]), 2);
    part(() => E(28, 23, 15.5, 10, [0.62, 0.3]));
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 + 0.25;
      part(() => {
        const cx = 28 + Math.cos(q) * 8.5, cy = 23 + Math.sin(q) * 5.6, a = Math.atan2(Math.sin(q) * 0.65, Math.cos(q));
        E(cx, cy, 4.2, 3, [0.6, 1.2], a);
        clip(() => LN(cx - Math.cos(a) * 2, cy - Math.sin(a) * 2, cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, BLK, 1));
      });
    }
    part(() => { E(28, 23, 3.5, 2.6, [0.7, 1.2]); clip(() => dot(28, 23, BLK, 3, 2)); });
    const half = [[26, 45], [30, 39], [38, 36], [50, 36], [58, 39], [63, 45], [62, 56], [56, 60], [34, 60], [27, 56]];
    part(() => {
      P(half, [0.25, 0.85]);
      clip(() => { for (let x = 33; x < 60; x += 5) { LN(x, 37, x - 1.5, 41, BLK, 2); } LN(32, 39.6, 39, 37.4, WHT, 2); });
    }, 2);
    part(() => {
      P([[29, 46], [33, 42], [56, 42], [60, 46], [59, 55], [55, 57], [34, 57], [30, 55]], 0.28);
      clip(() => { for (let i = 0; i < 30; i++) dot(31 + (i * 11) % 29, 43 + (i * 5) % 14, WHT, 1); });
    });
    part(() => {
      E(44.5, 49.5, 8.5, 7, [0.6, 1.1]);
      clip(() => { E(42.5, 47, 2.2, 1.7, WHT); for (let i = 0; i < 8; i++) dot(42 + (i * 5) % 8, 50 + (i * 3) % 5, BLK, 1); });
    });
    for (let i = 0; i < 2; i++) {
      const q = t + i * Math.PI;
      const x = 28 + Math.cos(q) * 18, y = 23 + Math.sin(q) * 11.5;
      const tr = [];
      for (let k = 6; k >= 1; k--) tr.push([28 + Math.cos(q - k * 0.07) * 18, 23 + Math.sin(q - k * 0.07) * 11.5]);
      tr.push([x, y]);
      halo(tr, 1, 1);
      glint(x, y, 7);
    }
    glint(57, 17, Math.round(6 * Math.sin(t * 2)));
    glint(10, 52, Math.round(6 * Math.sin(t * 2 + 3)));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return mooncake_geppei_mono;
},
function(){
const annin_tofu_mono = (() => {
  // 杏仁豆腐 1bit 12fps 48コマ
  const D = 74, OX = 3, OY = -1, Z = 1, DX = 0, DY = 0;
  function tofu(x, y, ph, t) {
    const j = Math.sin(t * 3 + ph), w = 9 + j * 0.9, h = 5 - j * 0.6, sk = Math.round(j * 1.2);
    part(() => P([[x - w, y], [x, y + h], [x + w, y], [x + w, y + 4], [x, y + h + 4], [x - w, y + 4]], u => u < x ? 0.78 : 0.5));
    part(() => {
      P([[x - w, y], [x + sk, y - h], [x + w, y], [x, y + h]], WHT);
      clip(() => { LN(x + sk - 4, y - 0.6, x + sk - 1, y - 2.4, 0.6, 2); dot(x + sk + 3, y + 0.5, 0.6, 2); });
    });
  }
  function scene(f, t) {
    part(() => P([[23, 57], [45, 57], [45, 62], [23, 62]], x => x < 36 ? 0.85 : 0.5));
    part(() => {
      P([[4, 30], [64, 30], [61, 43], [53, 53], [44, 59], [24, 59], [15, 53], [7, 43]], x => x < 44 ? 1 : x < 54 ? 0.78 : 0.55);
      clip(() => {
        PL([[8, 45], [60, 45]], BLK, 2); PL([[10, 47.5], [58, 47.5]], BLK, 1);
        for (let x = 14; x <= 54; x += 10) {
          E(x, 52, 2.7, 2.5, 0.15); dot(x, 52, WHT, 2);
          dot(x + 4.3, 50.2, BLK, 2); dot(x + 5.3, 51.6, BLK, 2); dot(x + 4.3, 53, BLK, 2);
        }
      });
    });
    part(() => E(34, 31, 30.5, 13, [0.7, 1.2]), 2);
    part(() => {
      E(34, 31, 27, 10.5, (x, y) => (y < 27 ? 0.3 : y < 29 ? 0.5 : 0.72));
      clip(() => {
        for (let i = 0; i < 6; i++) { const x = 11 + (i * 17) % 44, y = 30 + (i * 7) % 10; PL(bez([x, y], [x + 3, y + 1.6], [x + 6, y], 5), WHT, 1); }
      });
    }, 2);
    tofu(34, 20, 0, t);
    tofu(19, 27, 1.6, t);
    tofu(49, 27, 3.1, t);
    tofu(34, 32, 4.5, t);
    for (const b of [[34, 26], [15, 34], [50, 36], [56, 29], [23, 19], [25, 37]]) {
      const by = b[1] + Math.sin(t * 2 + b[0]);
      part(() => { E(b[0], by, 3, 2.2, 0.12, -0.4); clip(() => dot(b[0] - 1, by - 0.8, WHT, 2)); });
    }
    const gl = [[11, 29], [47, 18], [44, 37], [15, 39], [58, 33]];
    for (let i = 0; i < gl.length; i++) glint(gl[i][0], gl[i][1], Math.round(6 * Math.sin(t * 2 + i * 1.8) - 1));
    const rip = (f % 24) / 24;
    LN(12 + rip * 5, 35 + rip * 3, 14.5 + rip * 5, 35 + rip * 3, WHT, 2);
    LN(52 - rip * 4, 22 + rip * 2, 54.5 - rip * 4, 22 + rip * 2, WHT, 2);
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return annin_tofu_mono;
}
]);
