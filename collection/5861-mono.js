window.pixelBatch("5861-mono",[
function(){
const monocle_chain_mono = (() => {
  // 金鎖の片眼鏡 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const by = Math.sin(ph);
    const cx = 27, cy = 26 + by;
    const sway = Math.sin(ph * 2);
    const p0 = [44, cy + 8], p1 = [44 + sway * 4, 58], p2 = [56 + sway * 3, 58], p3 = [57 + sway * 3, 34 + by];
    for (let k = 0; k <= 16; k++) {
      const [x, y] = bez(p0, p1, p2, p3, k / 16);
      part(() => {
        if (k % 2) { ell(x, y, 2.5, 2.5, [0.35, 1]); ell(x, y, 0.8, 0.8, B); }
        else ell(x, y, 1.7, 1.7, W);
      }, B, 2);
    }
    const ex = p3[0], ey = p3[1];
    part(() => { rrect(ex - 3, ey - 9, 7, 9, 2, [0.3, 0.95]); rect(ex - 2, ey - 8, 2, 7, W); rect(ex - 3, ey - 4, 7, 2, B); ell(ex, ey - 10, 2.4, 2, [0.4, 1]); });
    part(() => {
      ell(cx, cy, 21, 21, [0.1, 0.95]);
      ell(cx, cy, 18.4, 18.4, B);
      ell(cx, cy, 17.2, 17.2, W);
    });
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28;
      ell(cx + Math.cos(a) * 19.6, cy + Math.sin(a) * 19.6, 0.7, 0.7, k % 2 ? B : W);
    }
    const pos = -28 + (f % 24) * 3;
    part(() => {
      ell(cx, cy, 15.5, 15.5, (x, y) => {
        const d = (x - cx) + (y - cy) - pos;
        if ((d > 0 && d < 6) || (d > 8.5 && d < 11)) return W;
        return clamp(0.56 + ((x - cx) * 0.55 + (y - cy) * 0.8) * 0.024, 0.2, 0.94);
      });
      for (let k = 0; k < 22; k++) {
        const a = 2.9 + k * 0.08;
        dot(cx + Math.cos(a) * 12 - 0.5, cy + Math.sin(a) * 12 - 0.5, W);
      }
      for (let k = 0; k < 10; k++) {
        const a = 0.25 + k * 0.1;
        dot(cx + Math.cos(a) * 12 - 0.5, cy + Math.sin(a) * 12 - 0.5, W);
      }
    });
    part(() => { ell(45, cy + 7, 3.2, 3.2, [0.4, 1]); ell(45, cy + 7, 1, 1, B); });
    if (f % 24 >= 14 && f % 24 < 20) sparkle(10, cy - 16, f % 24 < 17 ? 3 : 2);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return monocle_chain_mono;
},
function(){
const flexatone_mono = (() => {
  // ひゅるひゅるフレクサトーン 1bit 12fps 48コマ
  const GRID = 72, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const bend = Math.sin(ph * 4);
    const tip = bend * 4;
    part(() => {
      seg(31, 48, 23, 38, 1.6, 1.6, 0.6); seg(23, 38, 34, 35, 1.6, 1.6, 0.6);
      seg(37, 48, 45, 38, 1.6, 1.6, W); seg(45, 38, 34, 35, 1.6, 1.6, W);
      seg(34, 35, 34, 48, 1.4, 1.4, 0.35);
    });
    part(() => {
      shape(22, 6.5, 46, 38.5, (x, y) => {
        const k = clamp((38 - y) / 31, 0, 1);
        const cx = 34 + tip * k * k, w = 7.3 - 4.2 * k;
        const u = (x - cx + w) / (2 * w);
        if (u < 0 || u > 1) return null;
        if (y > 11.5 && y < 34 && (y + f) % 14 < 2.4 && u > 0.12 && u < 0.62) return W;
        return u < 0.2 ? W : u < 0.45 ? 0.84 : u < 0.65 ? 0.64 : u < 0.85 ? 0.42 : 0.2;
      });
    });
    part(() => { rect(26, 35, 17, 4, 0.65); rect(26, 35, 17, 1, W); ell(28, 37, 1.2, 1.2, B); ell(40, 37, 1.2, 1.2, B); });
    for (const s of [-1, 1]) {
      const k = (38 - 20) / 31;
      const plate = 34 + tip * k * k;
      const gap = 8 + 7 * Math.max(0, -s * bend);
      const bx = plate + s * gap, by = 20 + Math.max(0, -s * bend) * 3;
      part(() => { seg(34 + s * 6, 36, 34 + s * 11, 28, 0.8, 0.8, 0.6); seg(34 + s * 11, 28, bx, by + 2, 0.8, 0.8, 0.6); }, B, 2);
      part(() => { ell(bx, by, 5, 5, [0.05, 0.75]); ell(bx - 2, by - 2, 1.2, 1.2, W); });
      if (s * bend > 0.6) sparkle(plate + s * 4, 13, 2);
    }
    part(() => { rect(30, 46, 9, 3, 0.65); rect(30, 46, 9, 1, W); });
    part(() => {
      cyl(29, 49, 11, 13, 0.02, 0.72, 4);
      for (let y = 52; y < 60; y += 3) rect(29, y, 11, 1, B);
    });
    for (const s of [-1, 1]) {
      for (let n = 0; n < 2; n++) {
        const x0 = 34 + s * (22 + n * 6);
        part(() => {
          const y0 = 12 + n * 4, y1 = 34 - n * 2;
          const px = y => x0 + 1.8 * Math.sin(y * 0.6 + ph * 6 * s + n * 2);
          for (let y = y0; y < y1; y += 2) seg(px(y), y, px(Math.min(y1, y + 2)), Math.min(y1, y + 2), 1, 1, n ? 0.55 : W);
        }, B, 2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return flexatone_mono;
},
function(){
const cpap_machine_mono = (() => {
  // 睡眠時無呼吸の送気装置 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const breath = Math.sin(ph * 2);
    const p0 = [23, 40], p1 = [18, 6], p2 = [42, 5], p3 = [47, 22];
    const r = 3.4 + 0.6 * breath;
    part(() => {
      for (let k = 0; k <= 36; k++) {
        const [x, y] = bez(p0, p1, p2, p3, k / 36);
        ell(x, y, r, r, 0.82);
      }
      for (let k = 1; k < 18; k++) {
        const [x, y] = bez(p0, p1, p2, p3, k / 18), [x2, y2] = bez(p0, p1, p2, p3, (k + 0.3) / 18);
        const len = Math.hypot(x2 - x, y2 - y) || 1;
        const nx = -(y2 - y) / len, ny = (x2 - x) / len;
        line(x - nx * r, y - ny * r, x + nx * r, y + ny * r, B, 2);
      }
    });
    part(() => {
      rrect(6, 40, 34, 21, 5, [0.45, 0.92]);
      rrect(6, 40, 34, 6, 3, 0.96);
      rect(6, 56, 34, 3, 0.4);
    });
    part(() => {
      rrect(10, 47, 16, 9, 1, B);
      for (let x = 11; x < 24; x++) {
        const y = s => 51.5 - 2.6 * Math.sin((s - 11) * 0.55 - ph * 4);
        line(x, y(x), x + 1, y(x + 1), W, 2);
      }
    });
    part(() => { ell(33, 50, 4, 4, [0.2, 0.9]); line(33, 50, 33 + Math.cos(ph) * 2.6, 50 + Math.sin(ph) * 2.6, B, 2.5); });
    rect(30, 57, 2, 1.4, W); rect(34, 57, 2, 1.4, B);
    part(() => { rrect(19, 37, 9, 5, 2, 0.25); rect(20, 38, 6, 1, 0.7); });
    part(() => { seg(51, 24, 60, 14, 1.6, 1.6, 0.3); seg(52, 33, 60, 40, 1.6, 1.6, 0.3); });
    part(() => {
      poly([[46, 18], [52, 19], [59, 34], [56, 38], [43, 37], [41, 32]], 0.7);
      poly([[46, 20], [50, 21], [52, 31], [44, 33]], 0.93);
      line(45, 30, 49, 22, W, 2.5);
    });
    part(() => { ell(50, 36, 10, 3.6, [0.15, 0.75]); });
    part(() => { ell(47, 22, 4.4, 4.4, [0.35, 1]); ell(47, 22, 1.8, 1.8, B); });
    for (let n = 0; n < 3; n++) {
      const y = 44 + n * 5 + breath * 2;
      const w = 5 + n * 2;
      part(() => {
        const py = x => y + Math.sin(x * 0.7 + ph * 4 + n);
        for (let x = -w; x < w; x += 2) seg(51 + x, py(x), 53 + x, py(x + 2), 0.9, 0.9, n === 0 ? W : n === 1 ? 0.8 : 0.6);
      }, B, 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return cpap_machine_mono;
},
function(){
const ping_marker_mono = (() => {
  // 地点を知らせるピン合図 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const hop = 6 * Math.abs(Math.sin(ph * 2));
    for (let k = 0; k < 3; k++) {
      const t = ((f % 24) / 24 + k / 3) % 1;
      const rx = 8 + t * 20, ry = rx * 0.34;
      part(() => {
        const th = t < 0.6 ? 2.2 : 1.2;
        shape(34 - rx - 1, 51 - ry - 1, 34 + rx + 1, 51 + ry + 1, (x, y) => {
          const e = Math.hypot((x - 34) / rx, (y - 51) / ry);
          const d = Math.abs(e - 1) * ry * (1 + Math.abs(x - 34) / rx * 1.2);
          return d < th * 0.5 ? (t < 0.35 ? W : t < 0.7 ? 0.75 : 0.5) : null;
        });
      }, B, 2);
    }
    part(() => ell(34, 51, 7 - hop * 0.5, 2.6 - hop * 0.15, B));
    xf(0, 0, 0, 0, -hop);
    part(() => {
      poly([[34, 10], [50, 29], [34, 51], [18, 29]], 0.45);
      poly([[34, 10], [34, 29], [18, 29]], 0.94);
      poly([[34, 29], [34, 51], [18, 29]], 0.7);
      poly([[34, 10], [50, 29], [34, 29]], 0.62);
      poly([[34, 29], [50, 29], [34, 51]], 0.3);
    });
    part(() => {
      poly([[34, 19], [42, 29], [34, 39], [26, 29]], 0.12);
      poly([[34, 19], [34, 29], [26, 29]], 0.42);
      poly([[34, 29], [42, 29], [34, 39]], 0);
    }, W, 2);
    part(() => { ell(34, 29, 3.6, 3.6, W); });
    line(33, 13, 23, 26, W, 2.5);
    const sh = f % 24;
    if (sh < 12) lighten((x, y) => { const d = x + y + hop - 34 - sh * 4; return d > 0 && d < 5; }, 0.4);
    xf();
    if (hop > 2) {
      for (const [x, len] of [[18, 7], [49, 7], [24, 4], [43, 4]]) {
        part(() => rect(x, 14 - (len === 4 ? 6 : 0) + 4 - hop, 2, len, W), B, 2);
      }
    } else {
      for (const [x, y] of [[13, 44], [55, 44], [19, 39], [49, 39]]) sparkle(x, y, 2 - (hop > 1 ? 1 : 0));
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ping_marker_mono;
},
function(){
const saihai_tassel_mono = (() => {
  // 武将の采配 1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PX = 78, PY = 114, ARM = 43;

  function set(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px[y * S + x] = c;
  }
  // tone: 0=黒ベタ .. 1=白ベタ、間は網点
  function ink(x, y, tone) {
    set(x, y, tone * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK);
  }

  // 太さが変わる線分
  function capsule(x0, y0, x1, y1, r0, r1, tone) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (qx * qx + qy * qy <= r * r) ink(x, y, tone);
      }
    }
  }

  // 紙の房1本: 黒ふち → 紙の面 → 折り目
  const pts = new Float32Array(18);
  function strand(hx, hy, a, len, vel, tone, crease) {
    const s = Math.sin(a), c = Math.cos(a);
    const mx = hx + s * len, my = hy - c * len;
    const ex = mx + s * len * 0.6 - vel * 4, ey = my - c * len * 0.45 + 40;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      pts[i * 2] = u * u * hx + 2 * u * t * mx + t * t * ex;
      pts[i * 2 + 1] = u * u * hy + 2 * u * t * my + t * t * ey;
    }
    const width = i => 2.7 - i * 0.16;
    const run = (grow, v) => {
      for (let i = 0; i < 8; i++) {
        capsule(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], width(i) + grow, width(i + 1) + grow, v);
      }
    };
    run(1.3, 0);
    run(0, tone);
    for (let i = 2; i < 6; i++) {
      capsule(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], 0.5, 0.5, crease);
    }
  }

  // 角丸の四角までの距離
  function box(u, v, cu, cv, hw, hh, r) {
    const qx = Math.abs(u - cu) - hw + r, qy = Math.abs(v - cv) - hh + r;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // 柄(黒塗り)と金具。u は横、v は握りの支点からの縦
  function handle(th) {
    const ca = Math.cos(th), sa = Math.sin(th);
    for (let y = PY - 54; y <= PY + 17; y++) {
      for (let x = PX - 32; x <= PX + 32; x++) {
        const dx = x - PX, dy = y - PY;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if (u < -16 || u > 16 || v < -52 || v > 17) continue;
        const head = box(u, v, 0, -43, 12, 7, 4);
        const cap = Math.sqrt(u * u / 64 + (v - 10) * (v - 10) / 36) * 6 - 6;
        const grip = box(u, v, 0, -16, 7, 24, 3);
        if (head <= 0) {
          let tone = u < -6 ? 1 : u < 3 ? 0.78 : u < 8 ? 0.5 : 0.3;
          if (v > -40 && v < -38) tone = 0;
          else if (v < -47) tone = 1;
          ink(x, y, head > -1.4 ? 0 : tone);
        } else if (head <= 2) {
          set(x, y, BLACK);
        } else if (cap <= 0) {
          const lit = (u + 3) * (u + 3) + (v - 8) * (v - 8) < 7;
          ink(x, y, cap > -1.4 ? 0 : lit ? 1 : u < 2 ? 0.65 : 0.35);
        } else if (cap <= 2) {
          set(x, y, BLACK);
        } else if (grip <= 0) {
          const band = (v > -32 && v < -27) || (v > -5 && v < 0);
          if (grip > -1.4) set(x, y, BLACK);
          else if (band) ink(x, y, u < -1 ? 1 : u < 3 ? 0.7 : 0.4);
          else if (u > -4.5 && u < -2) set(x, y, WHITE);
          else ink(x, y, u > 3 ? 0.22 : 0);
        } else if (grip <= 2) {
          set(x, y, BLACK);
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      set(cx + i, cy - 1, BLACK); set(cx + i, cy + 1, BLACK);
      set(cx - 1, cy + i, BLACK); set(cx + 1, cy + i, BLACK);
    }
    set(cx - r - 2, cy, BLACK); set(cx + r + 2, cy, BLACK);
    set(cx, cy - r - 2, BLACK); set(cx, cy + r + 2, BLACK);
    for (let i = -r; i <= r; i++) { set(cx + i, cy, WHITE); set(cx, cy + i, WHITE); }
  }

  const BACK = [-1.3, -1.02, -0.74, -0.46, -0.16, 0.16, 0.46, 0.74, 1.02, 1.3];
  const MID = [-1.18, -0.86, -0.56, -0.28, 0.28, 0.56, 0.86, 1.18];
  const FRONT = [-0.98, -0.62, 0.62, 0.98];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = f * TAU / 48;
    const th = 0.33 * Math.sin(ph * 2), vel = Math.cos(ph * 2);
    const hx = PX + Math.sin(th) * ARM, hy = PY - Math.cos(th) * ARM;
    const spread = 0.82 + 0.3 * Math.abs(vel);
    const angle = k => Math.max(-1.3, Math.min(1.3, th - vel * 0.3 + k * spread));
    px.fill(0);

    for (let i = 0; i < BACK.length; i++) strand(hx, hy, angle(BACK[i]), 32, vel, i % 2 ? 0.7 : 0.45, 1);
    for (let i = 0; i < MID.length; i++) strand(hx, hy, angle(MID[i]), 25, vel, i % 2 ? 1 : 0.8, i % 2 ? 0.5 : 1);
    for (let i = 0; i < FRONT.length; i++) strand(hx, hy, angle(FRONT[i]), 16, vel, i % 2 ? 0.85 : 1, 0.5);
    handle(th);

    // 握り尻の朱ひも(握りと一緒に傾く)
    const ca = Math.cos(th), sa = Math.sin(th);
    const X = (u, v) => PX + u * ca - v * sa, Y = (u, v) => PY + u * sa + v * ca;
    const cord = (u0, v0, u1, v1, r0, r1, tone) => capsule(X(u0, v0), Y(u0, v0), X(u1, v1), Y(u1, v1), r0, r1, tone);
    const sw = -vel * 3;
    cord(5, 12, 15, 5, 2.6, 2.6, 0);
    cord(15, 5, 19 + sw, 15, 2.6, 4.6, 0);
    cord(5, 12, 15, 5, 1.1, 1.1, 0.5);
    cord(15, 5, 19 + sw, 15, 1.1, 3.1, 0.5);

    // 大きく振れた瞬間の風切り線
    if (Math.abs(vel) > 0.75) {
      const s = vel > 0 ? -1 : 1;
      for (let i = 0; i < 14; i++) {
        const x = Math.round(PX + s * (58 - i * i * 0.09)), y = 88 + i * 2;
        for (let k = 0; k < 2; k++) {
          const ox = x - s * k * 8, oy = y + k * 12;
          set(ox, oy, BLACK); set(ox + 1, oy, BLACK); set(ox, oy + 1, BLACK); set(ox + 1, oy + 1, BLACK);
        }
      }
    }
    if (f % 16 < 5) sparkle(Math.round(hx) - 30, Math.round(hy) - 28, f % 16 < 3 ? 5 : 3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return saihai_tassel_mono;
},
function(){
const auto_stir_cooker_mono = (() => {
  // 自動かき混ぜ調理鍋 1bit 12fps 48コマ
  const GRID = 74, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    part(() => { rect(2, 37, 9, 6, 0.12); rect(57, 37, 9, 6, 0.12); rect(3, 37, 7, 2, 0.6); rect(58, 37, 7, 2, 0.6); });
    part(() => { rect(13, 58, 9, 4, B); rect(46, 58, 9, 4, B); });
    part(() => {
      ell(34, 50, 26, 11, [0.02, 0.5]);
      cyl(8, 33, 53, 18, 0.04, 0.72);
      rect(12, 36, 3, 14, 0.9);
    });
    part(() => {
      rrect(20, 47, 28, 11, 3, B);
      rrect(23, 49, 11, 6, 1, 0.8);
      for (let x = 24; x < 33; x += 3) rect(x, 50, 2, 4, (f >> 3) % 3 >= (x - 24) / 3 ? B : W);
      ell(39, 52, 2.2, 2.2, f % 16 < 8 ? W : 0.35);
      ell(44, 52, 2.2, 2.2, [0.3, 0.9]);
    });
    part(() => { ell(34, 33, 27, 11, [0.5, 1]); });
    part(() => {
      ell(34, 33, 23, 8.6, 0.08);
      ell(34, 34, 22, 7.4, 0.3);
      for (let k = 0; k < 40; k++) {
        const a = k * 0.19 + ph * 2, rr = 6 + k * 0.33;
        for (const b of [a, a + Math.PI]) dot(34 + Math.cos(b) * rr - 0.5, 34 + Math.sin(b) * rr * 0.33 - 0.5, 0.75);
      }
    }, B, 2);
    const veg = [0.75, W, 0.55, 0.75, W, 0.55];
    veg.forEach((c, k) => {
      const a = k * TAU / 6 + ph;
      const x = 34 + Math.cos(a) * 15, y = 34 + Math.sin(a) * 5;
      part(() => { ell(x, y, 3.2, 2.2, c); dot(x - 1.5, y - 1.5, W); }, B, 2);
    });
    for (const off of [0, Math.PI]) {
      const a = ph * 2 + off;
      const x = 34 + Math.cos(a) * 17, y = 33 + Math.sin(a) * 5.4;
      part(() => {
        seg(34, 29, x, y - 1, 1.6, 1.6, W);
        poly([[x - 4, y - 3], [x + 4, y - 3], [x + 3, y + 2], [x - 3, y + 2]], 0.6);
        rect(x - 3, y - 3, 6, 1, W);
      });
    }
    part(() => {
      for (let k = 0; k <= 24; k++) {
        const t = k / 24;
        ell(8 + t * 52, 30 - Math.sin(t * Math.PI) * 11, 2.6, 2.6, 0.78);
      }
    });
    part(() => { rect(32, 21, 5, 10, 0.45); rect(33, 21, 1, 10, W); });
    part(() => { rrect(25, 13, 19, 10, 4, [0.3, 0.95]); rect(28, 14, 11, 2, W); rect(27, 20, 15, 2, 0.25); rect(32, 17, 5, 2, B); });
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = [15, 52, 20, 48][k] + Math.sin(t * TAU + k) * 2.5, y = 29 - t * 20;
      part(() => ell(x, y, 2.7 - t * 1.2, 2.7 - t * 1.2, W), B, 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return auto_stir_cooker_mono;
},
function(){
const rotary_card_file_mono = (() => {
  // 回転式の名刺ホルダー 1bit 12fps 48コマ
  const GRID = 70, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / 48;
    const cy = 36;
    part(() => { rrect(7, 55, 55, 7, 3, 0.18); rect(10, 56, 48, 1, 0.75); rect(9, 60, 51, 1, B); });
    part(() => { poly([[9, 36], [14, 36], [19, 56], [10, 56]], 0.3); line(10.5, 37, 12.5, 54, W, 2); });
    const cards = [];
    for (let k = 0; k < 12; k++) {
      const idx = (k + ph * 4) % 12;
      cards.push({ k, th: idx * TAU / 12, idx });
    }
    cards.sort((a, b) => Math.sin(a.th) - Math.sin(b.th));
    for (const c of cards) {
      const near = Math.min(c.idx, 12 - c.idx);
      const popping = c.k % 4 === 0 && near < 1;
      const R = 21 + (popping ? 6 * (1 - near) : 0);
      const co = Math.cos(c.th), si = Math.sin(c.th);
      const P = (X, r) => [X + r * si * 0.34 - 2, cy - r * co * 0.92 + r * si * 0.3];
      part(() => {
        poly([P(18, 3), P(18, R - 3), P(21, R), P(47, R), P(50, R - 3), P(50, 3)], co < -0.3 ? 0.45 : si > -0.2 ? (co > 0.5 ? W : 0.93) : 0.72);
        for (const r of [R * 0.45, R * 0.65]) {
          const a = P(23, r), b = P(c.k % 2 ? 40 : 44, r);
          line(a[0], a[1], b[0], b[1], co < -0.3 ? B : 0.2, 1.6);
        }
        const s = (c.k % 4) * 5;
        poly([P(22 + s, R - 4), P(22 + s, R), P(30 + s, R), P(30 + s, R - 4)], [0.1, 0.4, 0.62, 0.25][c.k % 4]);
      }, B, 2);
    }
    part(() => { rect(10, cy - 2, 50, 4, 0.65); rect(10, cy - 2, 50, 1, W); rect(10, cy + 1, 50, 1, 0.25); });
    part(() => { poly([[53, 36], [58, 36], [59, 56], [50, 56]], 0.18); line(55, 38, 57, 54, 0.7, 2); });
    const spin = ph * TAU * 4;
    for (const x of [10, 57]) {
      part(() => {
        ell(x, cy, 6, 7.5, [0.02, 0.65]);
        ell(x, cy, 3, 4, [0.45, 1]);
        for (let k = 0; k < 4; k++) {
          const a = spin + k * TAU / 4;
          ell(x + Math.cos(a) * 4.6, cy + Math.sin(a) * 6, 0.8, 0.8, W);
        }
      });
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return rotary_card_file_mono;
},
function(){
const height_limit_gate_mono = (() => {
  // 高さ制限のゲート 1bit 12fps 48コマ
  const GRID = 72, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    part(() => { rect(4, 57, 60, 5, 0.18); rect(4, 57, 60, 1, 0.6); for (let x = 6; x < 60; x += 14) rect(x, 60, 7, 1, W); });
    const left = ((f * 2 + 46) % 96) - 28;
    clipX(4, 63);
    part(() => {
      rect(left, 39, 17, 13, 0.55); rect(left, 39, 17, 2, W); rect(left, 49, 17, 3, 0.2);
      rrect(left + 17, 41, 11, 11, 3, 0.9); rect(left + 17, 49, 11, 3, 0.45);
      rect(left + 20, 43, 6, 4, B); rect(left + 20, 43, 2, 2, W);
      rect(left + 26, 49, 2, 2, W);
      for (let x = 3; x < 16; x += 4) rect(left + x, 42, 1, 7, 0.3);
    });
    for (const w of [5, 22]) {
      part(() => {
        ell(left + w, 53, 4.4, 4.4, B);
        ell(left + w, 53, 2.2, 2.2, W);
        ell(left + w + Math.cos(f * 0.8) * 1.3, 53 + Math.sin(f * 0.8) * 1.3, 0.8, 0.8, B);
      }, W, 1);
    }
    xf();
    CL = 3; CR = S - 4;
    for (let k = 0; k < 5; k++) {
      const cx = 18 + k * 8;
      const hit = ((((cx - 46 - 28) / 2) % 48) + 48) % 48;
      const since = (f - Math.round(hit) + 96) % 48;
      const sw = since < 30 ? Math.sin(since * 0.75) * 6 * Math.exp(-since / 11) : 0;
      const bx = cx + sw, by = 33 - (since < 6 ? 2 : 0);
      line(cx + 0.5, 20, bx + 0.5, by, B, 5);
      for (let i = 1; i <= 5; i += 2) {
        const t = i / 6;
        dot(cx + (bx - cx) * t, 20 + (by - 20) * t, W);
      }
      part(() => { ell(bx + 0.5, by + 1, 2.8, 2.8, [0.4, 1]); rect(bx - 2, by + 3, 6, 2, 0.6); dot(bx, by + 5, B); });
    }
    for (const x of [5, 58]) {
      part(() => {
        cyl(x, 14, 6, 44, 0.3, 1, 1);
        for (let y = 40; y < 56; y += 8) rect(x, y, 6, 4, B);
      });
      part(() => { cyl(x - 1, 55, 8, 6, 0.05, 0.6, 1); });
    }
    part(() => {
      rect(4, 12, 61, 9, (x, y) => (((x + y) % 10 + 10) % 10 < 5 ? (y < 14.5 ? W : 0.92) : B));
      rect(4, 20, 61, 1, 0.3);
    });
    const on = f % 12 < 6;
    for (const x of [16, 52]) {
      const lit = x < 34 ? on : !on;
      part(() => { rect(x - 4, 10, 9, 3, B); ell(x, 9, 3.6, 3.8, lit ? [0.85, 1] : [0.02, 0.4]); });
      if (lit) for (const [dx, dy] of [[-6, 0], [6, 0], [-5, -4], [5, -4], [0, -6]]) line(x + dx, 9 + dy, x + dx * 1.35, 9 + dy * 1.3, B, 2.5);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return height_limit_gate_mono;
},
function(){
const redcap_goblin_mono = (() => {
  // 赤帽子の邪妖精レッドキャップ 1bit 12fps 48コマ
  const GRID = 76, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const lift = t < 10 ? 0 : t < 18 ? Math.min(7, (t - 9) * 1.6) : t < 20 ? 3 : 0;
    const slam = t >= 20 && t < 23;
    const by = slam ? 2 : -lift * 0.2;
    const glow = f % 16 < 8;
    xf(0, 0, 0, -2, -4);
    part(() => { seg(54, 61, 51, 10, 1.6, 1.6, 0.45); line(53.5, 58, 50.8, 14, W, 1.6); });
    part(() => {
      poly([[50, 13], [46, 8], [38, 7], [31, 11], [28, 18], [34, 14], [41, 13], [46, 15], [50, 18]], 0.7);
      poly([[50, 13], [46, 8], [38, 7], [31, 11], [39, 10], [46, 11]], 0.93);
      line(29, 17, 34, 13, W, 2);
      poly([[49, 11], [51, 3], [55, 11]], 0.75); line(51, 5, 50.5, 10, W, 2);
    });
    part(() => { rect(48, 12, 7, 6, 0.4); rect(48, 12, 7, 1, W); });
    xf(0, 0, 0, -3, 3);
    const boot = (x, y) => {
      part(() => { seg(x + 2, 46 + by, x + 2, y - 3, 3, 3, 0.25); });
      part(() => {
        rrect(x - 4, y - 5, 13, 9, 3, [0.08, 0.7]);
        rect(x - 3, y - 4, 8, 2, W); rect(x - 4, y + 2, 13, 2, B);
        dot(x - 2, y, W); dot(x + 2, y, W); dot(x + 6, y, W);
      });
    };
    boot(33, 57);
    boot(17, 57 - lift);
    part(() => {
      poly([[22, 34 + by], [39, 34 + by], [43, 50 + by], [39, 48 + by], [35, 52 + by], [31, 48 + by], [26, 52 + by], [23, 48 + by], [18, 50 + by]], 0.28);
      poly([[23, 35 + by], [30, 35 + by], [26, 48 + by], [20, 48 + by]], 0.5);
      rect(22, 43 + by, 19, 3, B); rect(29, 43 + by, 5, 3, W); dot(31, 44 + by, B);
    });
    part(() => { seg(38, 37 + by, 50, 39 + by, 3.4, 2.6, 0.55); ell(52, 39 + by, 3.6, 3.6, [0.35, 0.95]); });
    part(() => { for (let k = 0; k < 3; k++) seg(52, 37 + by + k * 2, 58, 36 + by + k * 3, 1.1, 0.5, W); }, B, 2);
    part(() => { seg(23, 37 + by, 13, 42 + by, 3.4, 2.6, 0.55); ell(12, 43 + by, 3.6, 3.6, [0.35, 0.95]); });
    part(() => { for (let k = 0; k < 3; k++) seg(10 + k * 2, 45 + by, 6 + k * 3, 52 + by, 1.2, 0.5, W); }, B, 2);
    part(() => {
      poly([[22, 24 + by], [9, 18 + by], [20, 32 + by]], 0.7);
      poly([[40, 24 + by], [50, 21 + by], [42, 32 + by]], 0.45);
      line(13, 21 + by, 20, 27 + by, B, 2);
    });
    part(() => { ell(31, 28 + by, 12, 10.5, [0.35, 1]); });
    for (const x of [25, 35]) {
      part(() => { ell(x, 27 + by, 3.4, 2.6, W); rect(x, 26 + by, 2, 3, B); });
    }
    line(21, 22 + by, 28, 25 + by, B, 4); line(39, 22 + by, 32, 25 + by, B, 4);
    part(() => { rrect(24, 33 + by, 14, 4, 2, B); for (const x of [25, 29, 33, 36]) rect(x, 33 + by, 2, 2, W); dot(27, 36 + by, W); dot(34, 36 + by, W); });
    part(() => { seg(30, 28 + by, 27, 33 + by, 1.6, 2.6, 0.82); });
    const tipx = 13 + (slam ? 2 : 0), tipy = 6 + by + (t >= 20 ? 1 : 0);
    part(() => {
      poly([[17, 23 + by], [23, 13 + by], [31, 8 + by], [tipx + 6, tipy - 1], [tipx, tipy + 7], [tipx + 2, tipy + 8], [23, 11.5 + by], [37, 9 + by], [42, 16 + by], [45, 23 + by], [31, 20 + by]], 0.16);
      poly([[19, 21 + by], [24, 13 + by], [31, 10 + by], [27, 20 + by]], glow ? 0.62 : 0.34);
      poly([[37, 11 + by], [42, 16 + by], [44, 22 + by], [36, 20 + by]], 0.02);
    }, W, 1);
    part(() => { seg(18, 22 + by, 31, 20 + by, 2, 2, B); seg(31, 20 + by, 44, 22 + by, 2, 2, B); line(19, 21.5 + by, 31, 19.5 + by, W, 1.5); line(31, 19.5 + by, 43, 21.5 + by, W, 1.5); });
    part(() => { ell(31, 20 + by, 2.6, 2.6, glow ? W : 0.55); });
    xf();
    if (glow) {
      sparkle(7, 8, f % 8 < 4 ? 1 : 2);
      sparkle(43, 19, f % 8 < 4 ? 2 : 1);
      for (const [x, y] of [[8, 17], [44, 26], [16, 7]]) glint(x, y + (f % 8 < 4 ? 0 : -1), 2);
    }
    if (t >= 20) {
      const s = t - 20;
      for (const [dx, dy] of [[-9, 2], [-7, -2], [11, 1], [13, -2]]) {
        const x = 19 + dx + Math.sign(dx) * s, y = 58 + dy - s;
        part(() => ell(Math.max(5, x), y, 3 - s * 0.5, 2.6 - s * 0.4, [0.7, 1]), B, 2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return redcap_goblin_mono;
},
function(){
const air_controller_mono = (() => {
  // 航空管制官 1bit 12fps 48コマ
  const GRID = 72, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const rx = 44, ry = 25;
    part(() => { rrect(39, 40, 11, 10, 1, 0.35); });
    part(() => { ell(rx, ry, 20, 20, [0.3, 0.95]); ell(rx, ry, 17.5, 17.5, B); });
    part(() => {
      const sw = ph * 2;
      ell(rx, ry, 16, 16, (x, y) => {
        const dx = x - rx, dy = y - ry, d = Math.sqrt(dx * dx + dy * dy);
        const back = (((sw - Math.atan2(dy, dx)) % TAU) + TAU) % TAU;
        if (back < 0.09 || (back > TAU - 0.09)) return W;
        if (Math.abs(d - 5.5) < 0.35 || Math.abs(d - 11) < 0.35 || Math.abs(dx) < 0.35 || Math.abs(dy) < 0.35) return 0.6;
        return back < 1.5 ? 0.62 * (1 - back / 1.5) + 0.06 : 0.06;
      });
      for (const [x, y, vx, vy] of [[-6, -8, 1, 0.3], [8, -3, -0.6, 0.6], [4, 9, -0.3, -1]]) {
        const m = Math.sin(ph) * 3;
        const X = rx + x + vx * m, Y = ry + y + vy * m;
        rect(X - 0.8, Y - 0.8, 3.6, 3.6, B);
        rect(X, Y, 2, 2, W);
        dot(X - vx * 2.4, Y - vy * 2.4, 0.7); dot(X - vx * 4.4, Y - vy * 4.4, 0.45);
      }
    }, W, 1);
    const bob = f % 24 < 12 ? 0 : 1;
    part(() => {
      poly([[5, 55], [7, 40], [13, 36], [24, 36], [29, 42], [31, 55]], 0.4);
      poly([[7, 41], [13, 37], [15, 55], [5, 55]], 0.66);
      poly([[25, 38], [29, 42], [31, 55], [24, 55]], 0.18);
      poly([[14, 36], [23, 36], [19, 43]], W);
      poly([[18, 39], [20, 39], [22, 49], [19, 52], [17, 49]], B);
    });
    part(() => { rect(15, 31, 7, 6, 0.7); });
    part(() => { ell(18, 23 + bob, 10, 10.5, [0.65, 1]); });
    part(() => {
      ell(17, 17 + bob, 11, 7, [0, 0.45]);
      poly([[6, 17 + bob], [13, 17 + bob], [11, 29 + bob], [8, 27 + bob]], 0.12);
      poly([[17, 19 + bob], [28, 18 + bob], [25, 15 + bob]], 0.12);
      line(10, 14 + bob, 20, 11.5 + bob, 0.75, 2);
    });
    const blink = f % 24 === 7 || f % 24 === 8;
    for (const x of [20, 25]) {
      if (blink) rect(x, 25 + bob, 2.4, 1, B);
      else { rect(x, 23 + bob, 2, 3.4, B); dot(x, 23 + bob, W); }
    }
    rect(21, 30 + bob, 4, 1, B);
    part(() => {
      for (let k = 0; k <= 14; k++) {
        const a = Math.PI + k * (Math.PI * 0.72) / 14;
        ell(17 + Math.cos(a) * 9.5, 23 + bob + Math.sin(a) * 11.5, 1.2, 1.2, B);
      }
      ell(10, 25 + bob, 3.8, 4.8, [0.05, 0.6]);
      ell(10, 25 + bob, 1.8, 2.6, f % 16 < 8 ? W : 0.3);
    }, W, 1);
    part(() => { seg(10, 28 + bob, 15, 33 + bob, 1, 1, B); seg(15, 33 + bob, 21, 33 + bob, 1, 1, B); ell(22, 33 + bob, 1.9, 1.7, 0.15); }, W, 1);
    const reach = f % 16 < 8 ? 0 : 2;
    part(() => {
      seg(22, 41, 27, 46, 3.8, 3.4, 0.55);
      seg(27, 46, 34 + reach, 39 - reach, 3.4, 2.8, 0.55);
      line(23, 39, 28, 43, W, 2);
    });
    part(() => {
      ell(36 + reach, 37 - reach, 3, 3, [0.65, 1]);
      seg(37 + reach, 36 - reach, 42 + reach, 32 - reach, 1.4, 1.1, W);
    });
    part(() => {
      poly([[6, 50], [60, 50], [63, 55], [4, 55]], 0.72);
      rect(6, 50, 55, 1, W);
      rect(4, 55, 60, 8, 0.25); rect(4, 55, 60, 1, W); rect(4, 61, 60, 2, 0.1);
    });
    for (let k = 0; k < 6; k++) part(() => rect(34 + k * 4, 52, 2, 2, (k + (f >> 2)) % 3 === 0 ? W : (k % 2 ? 0.4 : B)), B, 1);
    for (let x = 9; x < 24; x += 3) rect(x, 52, 2, 1, B);
    for (let x = 9; x < 30; x += 4) rect(x, 58, 2, 2, W);
    part(() => { rect(44, 57, 14, 3, B); rect(45, 58, 2 + ((f >> 1) % 11), 1, W); });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return air_controller_mono;
}
]);
