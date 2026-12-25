window.pixelBatch("4111-mono",[
function(){
const echidna_animal_mono = (() => {
  // ハリモグラ 1bit 12fps 48コマ
  const D = 76, OX = 6, OY = -1, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const breathe = Math.round(Math.sin(t * 2));
    function spike(a, rx, ry, len) {
      const x = 27 + Math.cos(a) * rx, y = 40 + Math.sin(a) * ry;
      const d = a - 0.28;
      const ex = x + Math.cos(d) * len, ey = y + Math.sin(d) * len;
      part(() => {
        P([[x - Math.sin(d) * 3, y + Math.cos(d) * 3], [ex, ey], [x + Math.sin(d) * 3, y - Math.cos(d) * 3]], [0.7, 1.2]);
        clip(() => { LN(x + Math.cos(d) * len * 0.62, y + Math.sin(d) * len * 0.62, ex, ey, BLK, 2); LN(x, y, x + Math.cos(d) * len * 0.4, y + Math.sin(d) * len * 0.4, 0.4, 1); });
      });
    }
    for (const x of [18, 38]) part(() => {
      SG(x, 50, x - 1, 58, 4, 3.5, [0.05, 0.5]);
      P([[x - 4, 59], [x + 4, 59], [x + 4, 62], [x - 4, 62]], 0.12);
      clip(() => { for (const u of [-3, 0, 3]) dot(x + u, 61, WHT, 2); });
    });
    for (let i = 0; i < 13; i++) spike(2.55 + i * 0.235, 17, 15 + breathe, 9);
    part(() => E(28, 41, 20, 15 + breathe * 0.5, [0.05, 0.4], 0.04));
    for (let i = 0; i < 10; i++) spike(2.85 + i * 0.27, 13, 11 + breathe, 8);
    for (let i = 0; i < 7; i++) spike(3.0 + i * 0.36, 7, 5, 7);
    for (let i = 0; i < 4; i++) spike(2.4 + i * 0.5, 2, 3, 6);
    const tw = [0, -1, 0, 1][Math.floor(f / 3) % 4] * ((f % 24) < 12 ? 1 : 0);
    part(() => {
      PA(bez([47, 44], [56, 44], [60, 50 + tw], 8), 5.5, 2.4, [0.3, 0.85]);
      clip(() => PL(bez([49, 48], [55, 49], [59, 52 + tw], 6), BLK, 1));
    });
    part(() => {
      E(45, 41, 10, 10, [0.3, 1.0]);
      clip(() => { for (const c of [[39, 37], [41, 34], [44, 33], [38, 41], [40, 46], [43, 48]]) LN(c[0], c[1], c[0] - 1.6, c[1] + 0.8, BLK, 1); });
    });
    part(() => { E(60.5, 50 + tw, 2.6, 2.4, 0.08); clip(() => dot(59.8, 49 + tw, WHT, 2)); });
    part(() => { E(47, 38, 3.4, 3.8, WHT); }, 1);
    part(() => { E(47.3, 38.3, 2.4, 2.9, BLK); clip(() => { dot(46.4, 37, WHT, 3, 3); dot(48.3, 40, WHT, 1); }); }, 0);
    for (const u of [41.5, 43, 44.5]) LN(u, 45.6, u + 0.8, 44, BLK, 1);
    part(() => { E(38, 34, 2.5, 3.5, [0.25, 0.8], -0.6); clip(() => E(38.3, 34.4, 1, 1.8, 0.1, -0.6)); });
    const q = f % 24;
    if (q > 8 && q < 22) {
      const L = Math.sin((q - 8) / 14 * Math.PI);
      part(() => {
        const p = bez([59, 52 + tw], [61, 52 + 8 * L], [61 - 8 * L, 53 + 8 * L], 8);
        PA(p, 1.4, 1.4, 0.72);
        clip(() => PL(p, WHT, 1));
      });
    }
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
return echidna_animal_mono;
},
function(){
const kinkajou_mono = (() => {
  // キンカジュー 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const HN = [0.18, 0.95], CRM = [0.72, 1.25];
    const sw = Math.sin(t) * 4;
    part(() => {
      SG(4, 13, 63, 9, 3.6, 3, [0.04, 0.45]);
      clip(() => { LN(8, 13, 20, 12, BLK, 2); LN(40, 11, 55, 10, BLK, 2); LN(6, 11, 30, 9.6, WHT, 1); LN(44, 8.6, 60, 7.8, WHT, 1); });
    });
    function leaf(x, y, a) {
      part(() => { E(x, y, 5.5, 2.8, [0.55, 1.0], a); clip(() => LN(x - 4 * Math.cos(a), y - 4 * Math.sin(a), x + 4 * Math.cos(a), y + 4 * Math.sin(a), BLK, 1)); });
    }
    leaf(10, 7, -0.5);
    leaf(57, 15, 0.6);
    const bx = 34 + sw * 0.7, hx = 34 + sw * 1.1;
    const tail = bez([bx, 32], [44, 24], [38, 13], 10).concat(bez([38, 13], [34, 4], [28, 9], 6), bez([28, 9], [26, 15], [33, 16], 6));
    part(() => {
      PA(tail, 4, 2.4, HN);
      clip(() => { for (let i = 2; i < tail.length - 1; i += 2) { const p = tail[i]; LN(p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1, BLK, 1); } });
    }, 2);
    part(() => E(bx, 34, 11, 12, HN), 2);
    part(() => { E(bx, 37, 7, 8, CRM); clip(() => { for (let i = 0; i < 5; i++) LN(bx - 3 + i * 1.5, 33 + (i % 2) * 2, bx - 3 + i * 1.5, 35 + (i % 2) * 2, 0.4, 1); }); }, 0);
    for (const d of [-1, 1]) {
      part(() => { SG(bx + d * 8, 30, bx + d * 14, 39 + d * sw * 0.3, 4, 3, HN); E(bx + d * 14, 41 + d * sw * 0.3, 3, 2.6, CRM); }, 2);
      part(() => E(hx + d * 12, 43, 4.8, 5, HN), 2);
      part(() => E(hx + d * 12, 43, 2.4, 2.8, [0.3, 0.7]));
    }
    part(() => {
      E(hx, 51, 13.5, 11.5, HN);
      clip(() => { LN(hx, 40, hx, 45, BLK, 2); LN(hx - 4, 42, hx - 3, 45, BLK, 1); LN(hx + 4, 42, hx + 3, 45, BLK, 1); });
    }, 2);
    part(() => { E(hx - 4, 54, 6.5, 5.5, CRM); E(hx + 4, 54, 6.5, 5.5, CRM); E(hx, 56, 7, 5, CRM); });
    const blink = f % 24 > 20;
    for (const d of [-1, 1]) {
      const ex = Math.round(hx + d * 6.5);
      if (blink) { PL([[ex - 3.5, 49], [ex - 1.5, 50.4], [ex + 1.5, 50.4], [ex + 3.5, 49]], BLK, 2); }
      else part(() => { E(ex, 49, 4, 4.3, BLK); clip(() => { dot(ex - 1.3, 47.4, WHT, 4, 4); dot(ex + 1.5, 51, WHT, 2); }); }, 1);
    }
    part(() => { E(hx, 54.5, 2.8, 2, 0.1); clip(() => dot(hx - 1, 53.8, WHT, 2)); });
    LN(hx, 56, hx, 58, BLK, 2);
    LN(hx - 2.2, 59, hx, 58, BLK, 2); LN(hx, 58, hx + 2.2, 59, BLK, 2);
    const q = (f % 24) / 24, L = Math.max(0, Math.sin(q * Math.PI * 2));
    if (L > 0.1) part(() => {
      const p = bez([hx, 60], [hx, 60 + 3 * L], [hx + 6 * L, 60 + 5 * L], 8);
      PA(p, 2.1, 1.5, 0.7);
      clip(() => PL(p, BLK, 1));
    });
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
return kinkajou_mono;
},
function(){
const slow_loris_mono = (() => {
  // スローロリス 1bit 12fps 48コマ
  const D = 73, OX = 3, OY = -1, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const LF = [0.28, 1.05];
    part(() => {
      SG(8, 53, 60, 49, 4.5, 3.6, [0.04, 0.45]);
      clip(() => { LN(6, 54, 24, 53, BLK, 2); LN(42, 50, 60, 49, BLK, 2); LN(12, 50, 30, 49, WHT, 1); LN(40, 47.5, 58, 46.5, WHT, 1); });
    });
    function leaf(x, y, a) {
      part(() => { E(x, y, 6, 3, [0.55, 1.0], a); clip(() => LN(x - 4 * Math.cos(a), y - 4 * Math.sin(a), x + 4 * Math.cos(a), y + 4 * Math.sin(a), BLK, 1)); });
    }
    leaf(9, 59, 0.5);
    leaf(58, 41, -0.8);
    const br = Math.round(Math.sin(t * 2) * 0.8);
    function fur(cx, cy, rx, ry, n) {
      for (let i = 0; i < n; i++) {
        const x = cx - rx + (i * 13.7) % (rx * 2), y = cy - ry + (i * 7.3) % (ry * 2);
        LN(x, y, x + 0.4, y + 1.6, i % 3 ? BLK : WHT, 1);
      }
    }
    part(() => { E(34, 43 - br * 0.5, 17, 15 + br * 0.5, LF); clip(() => { fur(34, 43, 17, 15, 36); PA([[34, 28], [34, 42]], 2.5, 1, 0.14); }); }, 2);
    part(() => E(34, 46, 10, 9, [0.72, 1.2]), 0);
    for (const d of [-1, 1]) {
      part(() => { SG(34 + d * 13, 38, 34 + d * 16, 50, 5.5, 4, LF); clip(() => fur(34 + d * 15, 44, 4, 6, 6)); }, 2);
      part(() => { E(34 + d * 15, 52, 5, 3.5, [0.7, 1.15]); });
      for (let k = -1; k <= 1; k++) LN(34 + d * 15 + k * 3, 53.6, 34 + d * 15 + k * 3, 57.4, BLK, 2);
    }
    const turn = 3.4 * Math.sin(t);
    const hx = 34 + turn * 0.5;
    for (const d of [-1, 1]) {
      part(() => E(hx + d * 14 - turn * 0.6, 17, 5, 5, LF), 2);
      part(() => E(hx + d * 14 - turn * 0.6, 17.5, 2.5, 2.5, 0.25));
    }
    part(() => { E(hx, 26, 17.5, 15, LF); clip(() => { for (let i = 0; i < 9; i++) LN(hx - 12 + i * 3, 13 + Math.abs(i - 4) * 0.5, hx - 11.6 + i * 3, 15.5 + Math.abs(i - 4) * 0.5, BLK, 1); }); }, 2);
    part(() => E(hx + turn * 0.4, 30, 14, 10, [0.75, 1.25]), 0);
    const blink = (f >= 20 && f < 30);
    for (const d of [-1, 1]) {
      const ex = hx + turn + d * 7;
      part(() => E(ex, 26.5, 6.3, 7, 0.12, -d * 0.35), 1);
      if (!blink) {
        part(() => E(ex, 27, 4.9, 5.1, WHT), 0);
        part(() => { E(ex, 27, 3.9, 4.1, BLK); clip(() => { dot(ex - 1.2, 25.6, WHT, 4, 4); dot(ex + 1.6, 29, WHT, 2); }); }, 0);
      } else if (f === 20 || f === 21 || f >= 28) {
        part(() => E(ex, 28, 4.6, 2.2, BLK), 0);
        LN(ex - 4, 25, ex + 4, 25, 0.75, 2);
      } else {
        PL([[ex - 4, 27], [ex - 1, 29], [ex + 1, 29], [ex + 4, 27]], WHT, 2);
      }
    }
    part(() => PA([[hx + turn * 0.3, 13], [hx + turn, 24], [hx + turn, 31]], 1.4, 2, WHT), 0);
    part(() => { E(hx + turn * 1.2, 33.5, 2.8, 2, 0.1); clip(() => dot(hx + turn * 1.2 - 1, 32.8, WHT, 2)); });
    LN(hx + turn * 1.2 - 2, 37, hx + turn * 1.2, 36, BLK, 2); LN(hx + turn * 1.2, 36, hx + turn * 1.2 + 2, 37, BLK, 2);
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
return slow_loris_mono;
},
function(){
const african_wild_dog_mono = (() => {
  // リカオン 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const TAN = [0.3, 0.88], BK = [0.0, 0.26], WT = [0.85, 1.25];
    const wag = Math.sin(t * 3);
    part(() => {
      const p = bez([14, 33], [4, 36], [8 + wag * 3, 49], 10);
      PA(p.slice(0, 7), 3.5, 4.2, TAN);
      PA(p.slice(6), 4.2, 2, WHT);
      PA(p.slice(3, 6), 4, 4.2, BK);
    }, 2);
    function leg(x, y, fx2, m, spot) {
      part(() => {
        PA([[x, y], [fx2 - 1, 51], [fx2, 59]], 3.6, 2.3, m);
        E(fx2 + 1.5, 60, 3.6, 2.2, m);
        clip(() => { E(fx2, 50, 4, 3, spot); E(x + 1, 43, 3, 2.5, WT); LN(fx2 + 1, 60.5, fx2 + 1, 62, BLK, 1); LN(fx2 + 3.5, 60.5, fx2 + 3.5, 62, BLK, 1); });
      }, 2);
    }
    leg(19, 40, 23, [0.1, 0.45], 0.05);
    leg(40, 40, 37, [0.1, 0.45], 0.05);
    const bob = Math.round(Math.sin(t * 2) * 0.8);
    part(() => {
      E(29, 38 + bob * 0.5, 18, 11.5, TAN);
      E(40, 37 + bob * 0.5, 10, 12, TAN);
      clip(() => {
        E(20, 33, 8, 6, BK, 0.4); E(35, 41, 7, 5, BK, -0.5); E(42, 30, 5, 6, BK);
        E(29, 33, 4, 3, WT); E(15, 42, 4, 3, 0.9); E(44, 43, 4, 4, WHT); E(27, 47, 6, 2.5, 0.08);
      });
    }, 2);
    leg(14, 41, 13, TAN, 0.08);
    leg(44, 41, 47, TAN, 0.08);
    part(() => { SG(41, 36, 48, 27 + bob, 8, 7.5, TAN); clip(() => { E(41, 31, 5, 6, BK, 0.6); E(48, 36, 4, 4, WHT); }); }, 2);
    function ear(x, y, a) {
      part(() => E(x + Math.sin(a) * 6, y - Math.cos(a) * 6, 6.5, 9, 0.08, a), 2);
      part(() => { E(x + Math.sin(a) * 6, y - Math.cos(a) * 6 + 1, 3.4, 5.8, [0.4, 0.95], a); });
    }
    const q = f % 24;
    ear(44, 21 + bob, -0.5 - (q < 8 ? Math.sin(q / 8 * Math.PI) * 0.35 : 0));
    ear(54, 21 + bob, 0.45 + (q >= 12 && q < 20 ? Math.sin((q - 12) / 8 * Math.PI) * 0.35 : 0));
    part(() => {
      E(49, 27 + bob, 10.5, 9.5, TAN);
      clip(() => { SG(49, 17 + bob, 49, 27 + bob, 1.2, 1.2, 0.05); E(43, 32 + bob, 4, 3, WT); });
    }, 2);
    part(() => { E(56, 32 + bob, 7.5, 5.5, BK, 0.25); clip(() => { PL(bez([51, 29 + bob], [57, 28 + bob], [62, 31 + bob], 6), WHT, 1); }); });
    part(() => { E(62, 31 + bob, 2.2, 2, BLK); clip(() => dot(61.4, 30.2 + bob, WHT, 2)); });
    LN(55, 35 + bob, 61, 35 + bob, WHT, 1);
    part(() => E(52, 26 + bob, 3, 2.8, WHT), 1);
    part(() => { E(52.4, 26.2 + bob, 1.6, 2.2, BLK); clip(() => dot(51.8, 25.2 + bob, WHT, 2)); }, 0);
    if (q > 14) part(() => { E(57, 37.5 + bob, 1.8, 2.2, 0.75); clip(() => LN(57, 36 + bob, 57, 39 + bob, BLK, 1)); });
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
return african_wild_dog_mono;
},
function(){
const flying_fox_bat_mono = (() => {
  // オオコウモリ 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const BF = [0.0, 0.4], OF = [0.6, 1.2], CH = [0.3, 0.85];
    const o = (1 - Math.cos(t)) / 2;
    part(() => {
      SG(4, 8, 63, 11, 3.5, 3.5, [0.2, 0.75]);
      clip(() => { LN(7, 8, 22, 9, BLK, 2); LN(44, 11, 60, 12, BLK, 2); LN(10, 10, 28, 11, BLK, 1); });
    });
    for (const x of [8, 58]) part(() => { const a = x < 30 ? 0.6 : -0.6, y = x < 30 ? 14 : 17; E(x, y, 3, 6, [0.6, 1.05], a); clip(() => LN(x + Math.sin(a) * 5, y - Math.cos(a) * 5, x - Math.sin(a) * 5, y + Math.cos(a) * 5, BLK, 1)); });
    function wing(d) {
      const X = v => 34 + d * v;
      const wx = 14 + 15 * o, tx = 10 + 19 * o;
      const pts = [[X(5), 20], [X(wx), 25 - 6 * o], [X(tx + 2), 37 - 3 * o], [X(tx), 51 - 5 * o], [X(tx * 0.74), 45 - 2 * o], [X(tx * 0.55), 54 - 4 * o], [X(tx * 0.33), 46], [X(4), 52]];
      part(() => {
        P(pts, 0.3);
        clip(() => { for (const k of [2, 3, 5]) { LN(X(wx), 25 - 6 * o, pts[k][0], pts[k][1], BLK, 3); LN(X(wx) - d, 25 - 6 * o, pts[k][0] - d, pts[k][1], WHT, 1); } });
      }, 2);
      part(() => { PA([[X(6), 22], [X(wx), 25 - 6 * o]], 2.4, 1.8, [0.25, 0.85]); }, 1);
      LN(X(wx), 25 - 6 * o, X(wx + 2), 22 - 6 * o, BLK, 2);
    }
    if (o >= 0.25) { wing(-1); wing(1); }
    for (const d of [-1, 1]) part(() => { SG(34 + d * 6, 23, 34 + d * 7, 12, 3, 2.2, BF); for (let k = -1; k <= 1; k++) LN(34 + d * 7 + k * 2, 7, 34 + d * 7 + k * 2, 12, k ? BLK : 0.3, 2); });
    part(() => { E(34, 27, 11, 13, BF); clip(() => { for (let i = 0; i < 16; i++) LN(26 + (i * 7) % 17, 17 + (i * 5) % 16, 26 + (i * 7) % 17, 18.5 + (i * 5) % 16, 0.75, 1); }); });
    part(() => {
      E(34, 34, 13, 9, CH);
      for (let i = 0; i < 7; i++) E(22 + i * 4, 39 - Math.abs(i - 3) * 1.2, 3, 4, CH);
      clip(() => { for (let i = 0; i < 22; i++) { const x = 24 + (i * 9) % 21, y = 29 + (i * 5) % 11; LN(x, y, x + (x - 34) * 0.08, y + 2.2, BLK, 1); } });
    });
    if (o < 0.25) {
      for (const d of [-1, 1]) {
        part(() => {
          P([[34 + d * 6, 17], [34 + d * 17, 27], [34 + d * 16, 46], [34 + d * 11, 55], [34 + d * 6, 46], [34 + d * 9, 30]], 0.28);
          clip(() => { LN(34 + d * 8, 20, 34 + d * 12, 52, BLK, 3); LN(34 + d * 9, 20, 34 + d * 13, 51, WHT, 1); LN(34 + d * 8, 20, 34 + d * 16, 43, WHT, 1); });
        }, 2);
      }
    }
    const bite = f % 12 < 6 ? 0 : 1;
    for (const d of [-1, 1]) {
      part(() => P([[34 + d * 4, 40], [34 + d * 13, 34], [34 + d * 11, 46]], 0.1), 2);
      part(() => P([[34 + d * 6, 41], [34 + d * 11, 37], [34 + d * 10, 43]], [0.4, 0.9]));
    }
    part(() => { E(34, 46 + bite, 10.5, 9, [0.78, 1.25]); clip(() => { for (let i = 0; i < 6; i++) LN(27 + i * 2.8, 39 + bite, 28 + i * 2.6, 41.5 + bite, BLK, 1); }); }, 2);
    part(() => E(34, 50.5 + bite, 4.2, 3.8, [0.3, 0.7]), 1);
    for (const d of [-1, 1]) {
      part(() => E(34 + d * 6, 44 + bite, 3, 3.2, WHT), 1);
      part(() => { E(34 + d * 6, 44.2 + bite, 2, 2.3, BLK); clip(() => dot(34 + d * 6 - 0.7, 43.3 + bite, WHT, 3, 3)); }, 0);
    }
    part(() => { E(34, 50 + bite, 2.6, 1.8, BLK); clip(() => dot(33.2, 49.4 + bite, WHT, 2)); });
    part(() => {
      E(34, 59, 7.5, 5.5, [0.2, 0.95]);
      if (f >= 6) { E(31, 53.5, 3, 2.2, WHT); }
      clip(() => { dot(31, 58, WHT, 3, 2); dot(32.4, 56.8, WHT, 2); for (let i = 0; i < 7; i++) dot(33 + (i * 3) % 7, 58 + (i * 5) % 6, BLK, 1); });
    });
    for (const d of [-1, 1]) part(() => E(34 + d * 8, 57, 2.6, 2.2, 0.15));
    if (bite) { halo([[24, 56], [22, 55]], 1); halo([[44, 55], [46, 54]], 1); halo([[22, 60], [20, 61]], 1); halo([[46, 60], [48, 61]], 1); }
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
return flying_fox_bat_mono;
},
function(){
const cassowary_mono = (() => {
  // ヒクイドリ 1bit 12fps 48コマ
  const D = 74, OX = 2, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const BK = [0.0, 0.32], NB = [0.25, 0.9], LG = [0.35, 0.9];
    const dx = Math.round(3 * Math.sin(t));
    const step = Math.max(0, Math.sin(t * 2));
    function leg(hx, fx2, fy, m) {
      part(() => {
        PA([[hx, 45], [hx - 3, 52], [fx2, fy]], 3.8, 2.8, m);
        for (const e of [[8, 2], [5, 3], [-4, 2]]) SG(fx2, fy, fx2 + e[0], fy + e[1], 2.2, 1, m);
        clip(() => {
          for (let k = 1; k < 5; k++) LN(hx - 5, 45 + k * 3.2, hx + 2, 44.4 + k * 3.2, BLK, 1);
          dot(fx2 + 8.6, fy + 2, BLK, 3); dot(fx2 + 5.6, fy + 3, BLK, 3); dot(fx2 - 4.4, fy + 2, BLK, 3);
        });
      }, 2);
    }
    leg(34, 36 + step * 6, 59 - step * 5, [0.15, 0.55]);
    leg(24, 22, 59, LG);
    part(() => {
      E(25, 37, 20, 14, BK, -0.12);
      for (let i = 0; i < 9; i++) E(8 + i * 4.4, 45 + Math.sin(i * 1.4) * 2 + (i < 2 ? -5 : 0), 3.2, 5.5, BK, 0.5);
      clip(() => {
        for (let i = 0; i < 40; i++) {
          const x = 7 + (i * 13) % 36, y = 24 + (i * 7) % 24;
          LN(x, y, x - 3, y + 3, i % 3 ? 0.55 : WHT, 1);
        }
      });
    });
    const hx = 50 + dx, hy = 17 + Math.round(Math.abs(dx) * 0.3);
    part(() => {
      PA(bez([44, 30], [51, 28], [hx - 1, hy + 2], 10), 4.6, 3.6, NB);
      clip(() => PL(bez([46, 29], [50, 26], [hx - 2, hy + 5], 8), BLK, 1));
    }, 2);
    const wsw = Math.sin(t * 2) * 1.5;
    part(() => { PA([[hx + 1, hy + 9], [hx + 2 + wsw, hy + 17]], 2, 2.8, [0.05, 0.6]); clip(() => dot(hx + 1.4 + wsw, hy + 15.5, WHT, 2)); }, 2);
    part(() => { PA([[hx - 3, hy + 10], [hx - 2 + wsw * 0.7, hy + 15]], 1.6, 2.3, [0.05, 0.6]); }, 2);
    part(() => {
      P([[hx - 6, hy - 2], [hx - 4, hy - 10], [hx + 1, hy - 13], [hx + 4, hy - 9], [hx + 4, hy - 3]], [0.35, 0.92]);
      clip(() => { PL(bez([hx - 4, hy - 4], [hx - 3, hy - 9], [hx + 1, hy - 11], 6), WHT, 1); LN(hx - 1, hy - 4, hx + 2, hy - 8, BLK, 1); });
    });
    part(() => E(hx, hy, 7, 6, NB), 2);
    part(() => { P([[hx + 4, hy - 2], [hx + 13, hy + 2], [hx + 11, hy + 4], [hx + 4, hy + 3]], [0.5, 1.1]); clip(() => LN(hx + 5, hy + 1, hx + 12, hy + 3, BLK, 1)); });
    part(() => E(hx + 1, hy - 1, 2.8, 2.8, WHT), 1);
    part(() => { E(hx + 1.6, hy - 0.8, 1.5, 1.7, BLK); clip(() => dot(hx + 1.1, hy - 1.6, WHT, 2)); }, 0);
    if (step > 0.1 && step < 0.5) { halo([[46, 62], [47, 61.4]], 1); halo([[49, 60], [50, 59.4]], 1); halo([[30, 63], [29, 62.4]], 1); }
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
return cassowary_mono;
},
function(){
const albatross_mono = (() => {
  // アホウドリ 1bit 12fps 48コマ
  const D = 76, OX = 2, OY = 2, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const bob = 3 * Math.sin(t), a = 0.11 * Math.sin(t + 1);
    const ca = Math.cos(a), sa = Math.sin(a);
    const Q = (x, y) => [34 + (x - 34) * ca - (y - 36) * sa, 36 + bob + (x - 34) * sa + (y - 36) * ca];
    const QL = list => list.map(q => Q(q[0], q[1]));
    const WT = [0.72, 1.3], BT = [0.0, 0.3];
    const tip = 2.5 * Math.sin(t * 2);
    part(() => P(QL([[28, 42], [40, 42], [42, 53], [34, 50], [26, 53]]), WT), 2);
    part(() => P(QL([[27, 50], [34, 48], [41, 50], [42, 54], [34, 51], [26, 54]]), BT));
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        P(QL([[X(5), 32], [X(14), 25], [X(24), 26 + tip * 0.4], [X(31), 36 + tip], [X(25), 35 + tip * 0.6], [X(19), 39], [X(14), 38], [X(6), 44]]), WT);
        clip(() => {
          P(QL([[X(21), 20], [X(35), 32 + tip], [X(35), 40 + tip], [X(23), 34], [X(22), 29]]), BT);
          const e = QL([[X(6), 39], [X(19), 34], [X(8), 35], [X(18), 30], [X(9), 41], [X(15), 37]]);
          for (let k = 0; k < 6; k += 2) LN(e[k][0], e[k][1], e[k + 1][0], e[k + 1][1], k < 4 ? BLK : 0.4, 1);
          const h = QL([[X(24), 28 + tip * 0.4], [X(29), 34 + tip]]);
          LN(h[0][0], h[0][1], h[1][0], h[1][1], WHT, 1);
        });
      }, 2);
    }
    const body = Q(34, 38), head = Q(35, 27);
    part(() => E(body[0], body[1], 9, 12, WT, a), 2);
    part(() => E(head[0], head[1], 8.5, 8, WT, a), 2);
    part(() => {
      PA(QL([[37, 29], [42, 31], [46, 34]]), 2.3, 1.4, [0.4, 0.95]);
      PA(QL([[46, 34], [46, 36]]), 1.5, 0.8, 0.2);
      const m = QL([[39, 30], [45, 33]]);
      LN(m[0][0], m[0][1], m[1][0], m[1][1], BLK, 1);
    }, 2);
    for (const d of [31, 39]) {
      const e = Q(d, 25.5);
      part(() => { E(e[0], e[1], 1.9, 2.1, BLK); clip(() => dot(e[0] - 0.6, e[1] - 0.8, WHT, 2)); }, 0);
      LN(e[0] - 2, e[1] - 4, e[0] + 2, e[1] - 3, BLK, 1);
    }
    for (let i = 0; i < 4; i++) {
      const x = 62 - ((f * 2 + i * 27) % 58), y = [9, 58, 14, 62][i];
      halo([[x, y], [x + 4, y], [x + 6, y + 1]], 1, 1.2);
    }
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
return albatross_mono;
},
function(){
const rock_ptarmigan_mono = (() => {
  // ライチョウ 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const SN = [0.55, 1.15], PW = [0.68, 1.3];
    const q = f % 24, shk = q < 12 ? (q % 2 ? 1 : -1) : 0, puff = q < 16 ? Math.sin(q / 16 * Math.PI) * 1.8 : 0;
    part(() => {
      E(34, 57, 30, 8, SN); E(18, 54, 12, 6, SN); E(50, 55, 12, 6, SN);
      clip(() => { for (let i = 0; i < 26; i++) dot(8 + (i * 17) % 53, 55 + (i * 5) % 9, BLK, 1); });
    }, 2);
    part(() => { for (const a of [3.45, 3.75, 4.05]) SG(17, 40, 17 + Math.cos(a) * 11, 40 + Math.sin(a) * 11, 3, 2.2, 0.1); });
    part(() => {
      E(29 + shk, 39 - puff * 0.5, 20 + puff, 16 + puff, PW);
      E(39 + shk, 38 - puff * 0.5, 13 + puff, 15 + puff, PW);
      clip(() => {
        for (let i = 0; i < 14; i++) { const x = 13 + (i * 11) % 34, y = 30 + (i * 7) % 20; PL([[x, y], [x + 1.2, y + 1.2], [x + 2.4, y]], BLK, 1); }
      });
    }, 2);
    part(() => { E(24 + shk, 40, 12 + puff * 0.5, 8, [0.55, 1.2], 0.25); clip(() => { LN(14, 40, 30, 45, BLK, 1); LN(16, 44, 28, 48, BLK, 1); LN(17, 37, 30, 41, BLK, 1); }); }, 2);
    part(() => E(43 + shk, 23 - puff, 11 + puff * 0.4, 10.5 + puff * 0.4, PW), 2);
    const ey = Math.round(23 - puff), ex = 46 + shk;
    part(() => { P([[ex + 6, ey], [ex + 14, ey + 3], [ex + 6, ey + 5]], 0.15); clip(() => LN(ex + 6, ey + 1.4, ex + 11, ey + 2.6, WHT, 1)); });
    LN(ex - 4, ey + 1, ex + 6, ey + 2, BLK, 2); LN(ex - 3, ey + 2.4, ex + 4, ey + 2.4, BLK, 1);
    part(() => { E(ex, ey, 2.4, 2.5, BLK); clip(() => dot(ex - 0.8, ey - 0.8, WHT, 2)); });
    part(() => { for (let i = 0; i < 4; i++) E(ex - 3 + i * 2.2, ey - 4.5 - (i === 1 || i === 2 ? 1 : 0), 1.7, 1.8, 0.22); clip(() => { for (let i = 0; i < 4; i++) dot(ex - 3.4 + i * 2.2, ey - 5 - (i === 1 || i === 2 ? 1 : 0), WHT, 2); }); });
    for (const x of [28, 40]) part(() => { E(x + shk, 54, 5, 3.2, PW); clip(() => { LN(x + shk - 1.5, 54, x + shk - 1.5, 57, BLK, 1); LN(x + shk + 1.5, 54, x + shk + 1.5, 57, BLK, 1); }); }, 2);
    part(() => { E(22, 58, 9, 3, SN); E(46, 58.5, 11, 3, SN); });
    for (let i = 0; i < 12; i++) {
      const p = (f + i * 5) % 24 / 24;
      const d = i % 2 ? 1 : -1;
      const x = 33 + d * (18 + p * 11 + (i % 3) * 2), y = 46 - Math.sin(p * Math.PI) * (10 + i) + p * 8;
      halo([[x, y], [x + (i % 3 === 0 ? 0.8 : 0.2), y]], 1, 1.2);
    }
    for (let i = 0; i < 5; i++) {
      const y = 4 + (f + i * 19) % 48 * 0.5, x = 9 + i * 12 + Math.round(Math.sin(t * 2 + i) * 2);
      if (x < 30 || x > 56) halo([[x, y], [x + 0.3, y]], 1, 1.3);
    }
    glint(10, 55, Math.round(6 * Math.sin(t * 2) - 1));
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
return rock_ptarmigan_mono;
},
function(){
const comb_jelly_mono = (() => {
  // クシクラゲ 1bit 12fps 48コマ
  const D = 74, OX = 3, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const by = Math.round(2.2 * Math.sin(t));
    const pulse = Math.sin(t * 2) * 1;
    const cy = 30 + by, rx = 19 + pulse, ry = 24 - pulse;
    for (const d of [-1, 1]) {
      const s = Math.sin(t + d) * 4;
      halo(bez([34 + d * 7, cy + 22], [34 + d * 20 + s, cy + 28], [34 + d * 17 - s, cy + 32], 12), 1, 1.3);
    }
    part(() => {
      E(34, cy, rx, ry, (x, y) => {
        const nx = (x - 34) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        return d > 0.78 ? 0.56 - 0.12 * (nx + ny) : 0.9 - 0.08 * (nx + ny);
      });
    }, 2);
    part(() => E(34, cy + 3, rx * 0.52, ry * 0.58, [0.7, 1.1]), 0);
    PL(Array.from({ length: 25 }, (_, i) => [34 + Math.cos(i * TAU / 24) * rx * 0.52, cy + 3 + Math.sin(i * TAU / 24) * ry * 0.58]), BLK, 1);
    part(() => { E(34, cy + 5, 4, 9, [0.2, 0.75]); E(34, cy + 16, 3, 4, [0.35, 0.9]); clip(() => { LN(34, cy - 2, 34, cy + 10, BLK, 1); dot(32.5, cy + 1, WHT, 2); }); });
    const tone = [0.05, 0.3, 0.55, 0.15, 0.45, 0.05, 0.3, 0.55];
    const rows = [-0.92, -0.58, 0.58, 0.92];
    for (let r = 0; r < 4; r++) {
      const line = [];
      for (let i = 0; i <= 16; i++) {
        const v = -0.88 + i * 0.11;
        line.push([34 + rows[r] * Math.sqrt(1 - v * v) * (rx - 2), cy + v * (ry - 1)]);
      }
      PL(line, BLK, 1);
      for (let i = 0; i < 17; i++) {
        const x = line[i][0], y = line[i][1];
        const k = (i + Math.floor(f / 2) + r * 2) % 8;
        const lit = (i * 2 + f + r * 3) % 12 < 5;
        if (lit) {
          part(() => { P([[x - 2.2, y - 0.9], [x + 2.2, y - 0.9], [x + 2.2, y + 0.9], [x - 2.2, y + 0.9]], WHT); }, 1);
        } else {
          LN(x - 1.2, y, x + 1.2, y, tone[k], 3);
        }
      }
    }
    PL(bez([22, cy - 4], [22, cy - 17], [31, cy - 20], 8), WHT, 3);
    dot(22, cy + 1.5, WHT, 3, 4);
    part(() => E(34, cy - ry + 2, 3, 2, [0.4, 1.0]));
    const gl = [[9, 16], [59, 22], [12, 48], [57, 50]];
    for (let i = 0; i < gl.length; i++) glint(gl[i][0], gl[i][1], Math.round(6 * Math.sin(t * 2 + i * 1.6) - 0.5));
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
return comb_jelly_mono;
},
function(){
const orchid_mantis_mono = (() => {
  // ハナカマキリ 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 0, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const PT = [0.42, 1.0], WP = [0.8, 1.3];
    const sw = Math.round(3 * Math.sin(t));
    part(() => PA(bez([34, 62], [30, 58], [34, 52], 6), 2.2, 2.2, 0.35));
    part(() => { E(46, 60, 9, 3, 0.35, -0.25); clip(() => LN(38, 62, 54, 58, WHT, 1)); });
    function petal(a, len, w) {
      part(() => {
        const cx = 34 + Math.cos(a) * len * 0.62, cy = 52 + Math.sin(a) * len * 0.34;
        E(cx, cy, len * 0.58, w, PT, Math.atan2(Math.sin(a) * 0.55, Math.cos(a)));
        clip(() => {
          const ex = cx + Math.cos(a) * len * 0.3, ey = cy + Math.sin(a) * len * 0.15;
          LN(34, 52, ex, ey, BLK, 1);
          for (const s of [-1, 1]) LN((34 + ex) / 2, (52 + ey) / 2, ex - Math.cos(a) * 2, ey + s * 2, 0.3, 1);
        });
      }, 2);
    }
    for (const a of [3.55, 5.87, 3.14, 0, 2.3, 0.84]) petal(a, 27, 6.5);
    petal(1.57, 20, 5);
    part(() => { E(34, 52, 6, 3.5, 0.2); clip(() => { for (let i = -2; i <= 2; i++) dot(34 + i * 2, 51.5 + (i & 1), WHT, 2); }); });
    const bx = 34 + sw * 0.5, hx = 34 + sw;
    part(() => {
      const p = bez([bx, 42], [bx - 14, 40], [15 + sw * 0.3, 27], 10);
      PA(p, 5.5, 2, WP);
      clip(() => { PL(p, BLK, 1); for (let i = 2; i < 9; i += 2) LN(p[i][0], p[i][1], p[i][0] - 3, p[i][1] + 3, 0.35, 1); });
    }, 2);
    for (const d of [-1, 1]) {
      part(() => { PA([[bx + d * 3, 41], [bx + d * 13, 37]], 1.6, 1.6, WP); E(bx + d * 14, 40, 6.5, 3.4, WP, d * 0.75); PA([[bx + d * 16, 41], [34 + d * 19, 51]], 1.6, 1, WP); }, 2);
    }
    part(() => { SG(bx - 3, 46, hx, 29, 6, 3.6, WP); clip(() => { LN(bx - 4, 45, hx - 2, 32, 0.45, 2); for (let i = 1; i < 4; i++) LN(bx - 6 + i * 1.6, 44 - i * 4, bx + 2 + i * 0.8, 46 - i * 4, BLK, 1); }); }, 2);
    for (const d of [-1, 1]) {
      part(() => {
        PA([[hx + d * 3, 32], [hx + d * 13, 34]], 2.2, 2.6, WP);
        E(hx + d * 12, 33, 4.5, 5.5, WP, -d * 0.5);
        PA([[hx + d * 13, 30], [hx + d * 5, 41], [hx + d * 3, 37]], 2.4, 1, [0.55, 1.1]);
        clip(() => { for (let k = 0; k < 4; k++) dot(hx + d * (10 - k * 1.5), 36 + k * 2, BLK, 2); });
      }, 2);
    }
    for (const d of [-1, 1]) LN(hx + d * 3, 15, hx + d * 9 + Math.sin(t * 2 + d) * 2, 5, BLK, 2);
    part(() => P([[hx - 12, 17], [hx - 3, 14], [hx + 3, 14], [hx + 12, 17], [hx + 3, 29], [hx - 3, 29]], WP), 2);
    part(() => P([[hx - 2, 15], [hx, 8], [hx + 2, 15]], 0.7), 1);
    for (const d of [-1, 1]) part(() => { E(hx + d * 8.5, 19, 4.6, 4.4, [0.0, 0.5]); clip(() => { dot(hx + d * 8 - 0.6, 17.6, WHT, 4); dot(hx + d * 8 + 1.2, 20.6, WHT, 2); }); }, 2);
    LN(hx - 1.4, 25, hx - 1, 25, BLK, 2); LN(hx + 1, 25, hx + 1.4, 25, BLK, 2); LN(hx - 1, 27, hx + 1, 27, BLK, 2);
    glint(9, 12, Math.round(6 * Math.sin(t * 2) - 0.6));
    glint(58, 24, Math.round(6 * Math.sin(t * 2 + 2.6) - 0.6));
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
return orchid_mantis_mono;
}
]);
