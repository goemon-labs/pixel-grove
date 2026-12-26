window.pixelBatch("5871-mono",[
function(){
const coati_mono = (() => {
  // しま尾のハナグマ 1bit 12fps 48コマ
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
    const sniff = 1.5 * Math.sin(ph * 4);
    const nod = 1.2 * Math.sin(ph * 2);
    const wag = Math.sin(ph * 2);
    const p0 = [20, 40], p1 = [3, 36], p2 = [8 + wag * 2, 16], p3 = [18 + wag * 9, 9 + Math.abs(wag) * 2];
    part(() => {
      for (let k = 0; k <= 36; k++) {
        const u = k / 36;
        const [x, y] = bez(p0, p1, p2, p3, u);
        const r = 4.8 - u * 1.2;
        ell(x, y, r, r, Math.floor(u * 9) % 2 ? [0, 0.3] : [0.6, 1]);
      }
    });
    part(() => { seg(29, 46, 31, 56, 3.4, 2.6, 0.12); seg(44, 46, 44, 56, 3.2, 2.4, 0.12); ell(33, 57, 4, 2.2, 0.08); ell(46, 57, 4, 2.2, 0.08); });
    const fur = (lo, hi, cx, cy, rx, ry) => (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1) - (noise(x * 1.1 + y * 0.5, y * 2.2) > 0.82 ? 0.28 : 0);
    };
    part(() => {
      ell(31, 42, 16, 11, fur(0.2, 0.75, 31, 42, 16, 11));
      ell(40, 43, 10, 10, fur(0.2, 0.75, 40, 43, 10, 10));
      ell(32, 48, 11, 4, 0.82);
    });
    part(() => { seg(22, 45, 20, 56, 4.6, 2.8, [0.2, 0.7]); ell(22, 57.5, 4.6, 2.6, 0.14); });
    part(() => { seg(39, 47, 39, 56, 3.8, 2.6, [0.2, 0.7]); ell(41, 57.5, 4.6, 2.6, 0.14); });
    for (const x of [23, 25, 42, 44]) dot(x, 59, W);
    const hy = 39 + nod;
    part(() => { ell(41, hy - 9, 3.2, 3.6, 0.2); dot(41, hy - 9, 0.8); });
    part(() => { ell(46, hy, 9.5, 9, [0.35, 0.85]); });
    part(() => {
      seg(49, hy + 2, 57, hy + 9 + sniff, 5.2, 2.6, 0.72);
      seg(57, hy + 9 + sniff, 61, hy + 8 + sniff, 2.4, 1.8, 0.72);
      line(50, hy - 1, 58, hy + 6 + sniff, W, 2.5);
      seg(48, hy + 6, 57, hy + 11 + sniff, 2.2, 1.2, W);
    });
    part(() => { ell(61.5, hy + 8 + sniff, 2.2, 2.4, B); dot(61, hy + 7 + sniff, W); }, W, 1);
    part(() => { ell(38, hy - 7, 3.4, 4, 0.25); ell(38, hy - 6.5, 1.4, 2, 0.85); });
    ell(49, hy - 2, 3.8, 3.4, B);
    rect(47, hy - 7, 5.5, 1.4, W); rect(47, hy + 2, 4, 1.4, W);
    if (f % 24 === 11 || f % 24 === 12) rect(47.6, hy - 2, 3, 1, W);
    else { ell(49, hy - 2, 2, 2, W); rect(49, hy - 3, 2, 3, B); }
    if (f % 12 < 8) {
      const s = f % 12;
      for (const [dx, dy] of [[0, 0], [-6, 2]]) {
        const x = 58 + dx - s * 0.5, y = 58 + dy - s * 0.6;
        glint(x, y, 2); glint(x + 2, y - 2, 2); glint(x + 4, y + 1, 2);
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
return coati_mono;
},
function(){
const suction_tentacle_mono = (() => {
  // 吸盤の並ぶ触手 1bit 12fps 48コマ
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
    const curl = 1 + 0.16 * Math.sin(ph);
    const sway = 0.14 * Math.sin(ph * 2);
    const L = 92, n = 92;
    const pts = [];
    let x = 17, y = 57;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const a = -1.5 + sway * s + 1.5 * s * curl + 6.2 * s * s * s * curl;
      pts.push({ x, y, a, s, r: 9 * (1 - s) + 1.6 });
      x += Math.cos(a) * L / n * 0.98;
      y += Math.sin(a) * L / n * 0.98;
    }
    part(() => { ell(18, 58, 13, 4.6, [0.05, 0.65]); });
    part(() => {
      for (let i = 0; i <= n; i += 2) ell(pts[i].x, pts[i].y, pts[i].r, pts[i].r, 0.1);
      for (let i = 0; i <= n; i += 2) { const p = pts[i]; ell(p.x - 0.6, p.y - 0.8, p.r * 0.78, p.r * 0.78, 0.33); }
      for (let i = 0; i <= n; i += 2) { const p = pts[i]; ell(p.x - p.r * 0.34, p.y - p.r * 0.42, p.r * 0.3, p.r * 0.3, 0.62); }
    });
    for (let k = 0, i = 7; i <= n - 2; k++, i += Math.round(pts[i].r * 0.9) + 2) {
      const p = pts[i];
      const pop = Math.max(0, Math.sin(ph * 3 - k * 0.7));
      const r = Math.max(1.3, p.r * 0.42) + (pop > 0.75 ? 0.8 : 0);
      const off = p.r * 0.6 + (pop > 0.75 ? 1 : 0);
      const sx = p.x - Math.sin(p.a) * off, sy = p.y + Math.cos(p.a) * off;
      part(() => {
        ell(sx, sy, r, r, W);
        if (r > 2) ell(sx, sy, r * 0.45, r * 0.45, 0.25);
      }, B, 2);
    }
    for (const [bx, by, o] of [[55, 56, 0], [9, 26, 16], [59, 40, 32]]) {
      const t = ((f + o) % 24) / 24;
      const yy = by - t * 14, xx = bx + Math.sin(t * TAU) * 2;
      part(() => { ell(xx, yy, 2.6, 2.6, 0.85); ell(xx - 0.7, yy - 0.7, 0.9, 0.9, W); }, B, 2);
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
return suction_tentacle_mono;
},
function(){
const sack_race_mono = (() => {
  // 麻袋の跳びくらべ 1bit 12fps 48コマ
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
    const t = (f % 12) / 12;
    const hop = 6 * Math.sin(t * Math.PI);
    const land = f % 12 === 0 || f % 12 === 1 || f % 12 === 11;
    const squash = land ? 3 : 0;
    part(() => { rect(5, 59, 58, 3, 0.4); rect(5, 59, 58, 1, W); for (let k = 0; k < 5; k++) { const x = ((k * 12 - f) % 60 + 60) % 60; if (x < 57) rect(5 + x, 61, Math.min(4, 58 - x), 1, B); } });
    if (hop > 3) part(() => ell(35, 59, 12 - hop * 0.4, 1.6, B));
    xf(0.07 + 0.08 * Math.cos(t * TAU), 34, 55, 0, -hop + squash);
    const top = 33;
    part(() => { rrect(27, 27, 16, 12, 4, 0.2); rect(29, 29, 4, 8, 0.45); rect(27, 32, 16, 2, W); });
    part(() => {
      const w = squash ? 2 : 0;
      const weave = base => (x, y) => (((x + y) % 4 + 4) % 4 < 0.9 || ((x - y) % 4 + 4) % 4 < 0.9 ? base - 0.28 : base);
      poly([[23, top + 2], [46, top + 2], [48 + w, 45], [47 + w, 56 - squash], [40, 57 - squash], [35, 54 - squash], [30, 57 - squash], [22 - w, 56 - squash], [21 - w, 45]], weave(0.8));
      poly([[23, top + 2], [30, top + 2], [28, 55 - squash], [22 - w, 55 - squash], [21 - w, 45]], weave(1.05));
      poly([[41, top + 2], [46, top + 2], [48 + w, 45], [47 + w, 55 - squash], [41, 55 - squash]], weave(0.55));
      ell(27, 56 - squash, 5, 3, [0.4, 0.95]); ell(43, 56 - squash, 5, 3, [0.25, 0.8]);
      if (squash) {
        line(24, 47, 31, 49, B); line(31, 49, 37, 46, B); line(37, 46, 46, 49, B);
        line(25, 51, 32, 53, B); line(39, 52, 45, 50, B);
      } else {
        line(33, 46, 32, 53, 0.25); line(38, 44, 40, 52, 0.25);
      }
    });
    part(() => { rect(32, 42, 8, 7, 0.15); rect(33, 43, 2, 2, W); dot(31, 43, B); dot(31, 47, B); dot(40, 43, B); dot(40, 47, B); }, W, 1);
    part(() => { seg(22, top + 2, 47, top + 2, 2.2, 2.2, W); for (let x = 24; x < 46; x += 4) dot(x, top + 2, B); });
    const flop = 2 * Math.cos(t * TAU);
    part(() => { ell(36, 18, 11.5, 11, [0.65, 1]); });
    part(() => {
      ell(34, 12, 12.5, 7.5, [0, 0.45]);
      poly([[22, 12], [28, 12], [26, 24 + flop], [22, 21 + flop]], 0.12);
      poly([[30, 14], [34, 19], [36, 14], [41, 18], [43, 13]], 0.12);
    });
    part(() => { rect(24, 12, 23, 2.4, W); }, B, 2);
    part(() => { seg(24, 13, 17, 12 + flop, 1.4, 1.8, W); });
    for (const x of [35, 43]) {
      if (land) { line(x - 1, 20, x + 1, 21, B); line(x + 1, 21, x - 1, 22, B); }
      else { rect(x, 19, 2, 4, B); dot(x, 19, W); }
    }
    rect(32, 23, 3, 2, 0.45); rect(45, 23, 2, 2, 0.45);
    part(() => { rrect(38, 24, 5, land ? 2 : 4, 1, B); if (!land) rect(39, 26, 3, 1, W); }, W, 1);
    part(() => { seg(29, 31, 25, 34, 2.8, 2.4, 0.45); ell(25, 35, 2.8, 2.6, [0.65, 1]); });
    part(() => { seg(41, 31, 46, 34, 2.8, 2.4, 0.25); ell(46, 35, 2.8, 2.6, [0.65, 1]); });
    xf();
    if (f % 12 < 5) {
      const s = f % 12;
      for (const [bx, by, d] of [[18, 56, -1], [14, 58, -1], [50, 56, 1], [54, 58, 1]]) {
        part(() => ell(bx + d * s * 1.2, by - s * 0.8, 3.6 - s * 0.55, 3 - s * 0.45, [0.7, 1]), B, 2);
      }
    }
    if (hop > 4) for (let k = 0; k < 3; k++) part(() => rect(7, 26 + k * 9, 8 - k, 1.2, W), B, 2);
  }

  // 跳びは12コマで一巡するので、描いたコマは使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((frame % 12) + 12) % 12;
    if (cache[f]) {
      px32.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(f);
    flush();
    cache[f] = px32.slice();
    return canvas;
  };
})();
return sack_race_mono;
},
function(){
const sofa_bed_mono = (() => {
  // 変身ソファベッド 1bit 12fps 48コマ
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
    let p;
    if (f < 10) p = 0;
    else if (f < 18) p = (f - 9) / 8;
    else if (f < 37) p = 1;
    else if (f < 45) p = 1 - (f - 36) / 8;
    else p = 0;
    part(() => { for (const x of [10, 54]) poly([[x, 55], [x + 5, 55], [x + 4, 61], [x + 1, 61]], 0.3); });
    const top = 12 + 19 * p;
    const inset = 3 * p;
    const cloth = base => (x, y) => (noise(x * 2.2, y * 2.2) > 0.86 ? base - 0.3 : base);
    part(() => {
      if (p < 0.55) {
        rrect(10 + inset, top, 48 - inset * 2, 44 - top, 6, cloth(0.5));
        rrect(12 + inset, top + 2, 44 - inset * 2, 5, 2, 0.75);
        rect(33, top + 3, 2, 40 - top, 0.2);
        for (const x of [21, 46]) { ell(x + 0.5, top + 11, 1.2, 1.2, B); dot(x, top + 9.5, W); }
      } else {
        poly([[11 + inset, top], [57 - inset, top], [60, 42], [8, 42]], cloth(0.75));
        line(34, top, 34, 42, B);
        rect(13 + inset, top, 42 - inset * 2, 1, W);
      }
    });
    part(() => {
      poly([[9, 40], [59, 40], [62, 48], [6, 48]], cloth(0.82));
      rect(9, 40, 51, 1, W);
      line(34, 40, 34, 47, B);
    });
    part(() => {
      rrect(6, 47, 57, 10, 3, cloth(0.45));
      rect(8, 48, 53, 1, W);
      rect(6, 54, 57, 3, 0.18);
      line(34, 49, 34, 55, B);
    });
    if (p < 0.55) {
      const h = 34 + 14 * p;
      for (const x of [4, 55]) {
        part(() => { rrect(x, h, 10, 57 - h, 4, cloth(0.6)); rrect(x + 1, h + 1, 8, 4, 2, 0.92); rect(x + 7, h + 6, 2, 49 - h, 0.2); });
      }
      part(() => { poly([[15, 31 + 8 * p], [27, 29 + 8 * p], [29, 41], [16, 43]], 0.94); line(17, 33 + 8 * p, 25, 32 + 8 * p, W); ell(22.5, 37.5, 2, 2, 0.15); });
    }
    if (f >= 20 && f < 37) {
      const k = f - 20;
      const s = k < 2 ? 0.6 : k < 4 ? 1.18 : k > 14 ? 0.7 : 1;
      const lift = k < 4 ? 4 - k : 0;
      part(() => {
        rrect(21 - 9 * s, 35 - lift - 5 * s, 18 * s, 10 * s, 3, W);
        rect(21 - 6 * s, 38 - lift, 12 * s, 2, 0.6);
      });
      if (k < 6) { sparkle(9, 27, k < 3 ? 2 : 1); sparkle(34, 25, k < 3 ? 2 : 1); }
      if (k > 4) {
        for (let j = 0; j < 2; j++) {
          const zx = 44 + j * 8, zy = 20 - j * 6 - ((f >> 2) % 3);
          part(() => { line(zx, zy, zx + 4, zy, W, 3); line(zx + 4, zy, zx, zy + 4, W, 3); line(zx, zy + 4, zx + 4, zy + 4, W, 3); }, B, 2);
        }
      }
    }
    if (p > 0 && p < 1) {
      for (const x of [6, 60]) { glint(x, top, 2); glint(x, top - 3, 2); glint(x + (x < 34 ? 2 : -2), top - 6, 2); }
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
return sofa_bed_mono;
},
function(){
const brown_sugar_milk_mono = (() => {
  // 黒糖しましまミルク 1bit 12fps 48コマ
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
    const ph = f * TAU / 48;
    const slide = f * 0.5;
    part(() => {
      seg(45, 6, 37, 24, 3.2, 3.2, 0.3);
      seg(44, 6, 36, 24, 1, 1, 0.8);
      ell(45, 6, 2.8, 1.8, B);
    });
    part(() => {
      poly([[15, 17], [53, 17], [47, 60], [44, 62], [24, 62], [21, 60]], (x, y) => {
        if (y < 22) return x < 22 ? W : 0.86;
        const u = (x - 34) / (19 - (y - 17) * 0.14);
        const edge = u < -0.7 ? 0 : u > 0.68 ? 2 : 1;
        const wob = y - slide + 4.5 * Math.sin(x * 0.34 + 1) + 2 * Math.sin(x * 0.9);
        const band = ((wob % 12) + 12) % 12;
        const fade = (y - 22) / 34;
        const drip = Math.sin(x * 1.05) > 0.55 && ((y - slide * 1.5 + x * 2.3) % 18 + 18) % 18 < 10;
        if ((band < 5.2 - fade * 3 || (drip && y < 46)) && y < 52) return edge === 0 ? 0.3 : edge === 2 ? 0 : band < 1.6 ? 0.34 : 0.1;
        if (band < 7 - fade * 3 && y < 50) return 0.55;
        return edge === 0 ? W : edge === 2 ? 0.7 : y > 50 ? 0.82 : 0.96;
      });
    });
    [[25, 57], [31, 58], [37, 57], [43, 57], [28, 52], [35, 52], [41, 52], [23, 51], [32, 47], [45, 49]].forEach(([x, y], k) => {
      const dy = Math.sin(ph * 2 + k * 1.7) * (k > 6 ? 1.5 : 0.7);
      part(() => { ell(x, y + dy, 3, 3, B); ell(x - 1, y - 1 + dy, 0.8, 0.8, W); }, W, 1);
    });
    line(19, 24, 24, 56, W, 3);
    line(48, 26, 45, 46, W, 2);
    part(() => { rrect(13, 14, 43, 5, 2, 0.8); rect(15, 14, 39, 1, W); rect(14, 18, 41, 1, 0.35); });
    part(() => { rrect(19, 11, 31, 4, 2, 0.9); rect(21, 11, 20, 1, W); });
    part(() => {
      seg(43, 9, 40, 14, 3.2, 3.2, 0.3);
      seg(42, 9, 39, 14, 1, 1, 0.8);
    });
    for (const [x, o] of [[11, 0], [57, 24]]) {
      const t = (f + o) % 48;
      if (t < 30) {
        const y = 22 + t;
        part(() => { ell(x, y, 2, 2.4, 0.85); seg(x, y - 3, x, y - 1, 0.4, 1.2, 0.85); dot(x - 1, y - 1, W); }, B, 2);
      }
    }
    if (f % 24 < 6) sparkle(16, 9, f % 24 < 3 ? 2 : 1);
  }

  // 48コマで一巡するので、描いたコマは使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    if (cache[f]) {
      px32.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(f);
    flush();
    cache[f] = px32.slice();
    return canvas;
  };
})();
return brown_sugar_milk_mono;
},
function(){
const fortune_ball_mono = (() => {
  // 答えが浮かぶ占い玉 1bit 12fps 48コマ
  const S16 = 68;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(frame) {
    const f = (frame + 32) % N;
    const cx = 34 + (f < 12 ? [0, 2, 0, -2][f % 4] : 0), cy = 34;
    // glossy black shell with a reflected rim light
    ell(cx, cy, 26.5, 26.5, (u, v, nx, ny, d) => {
      const l = -0.55 * nx - 0.65 * ny + 0.5 * Math.sqrt(1 - d);
      let t = l > 0.55 ? (l - 0.55) * 1.6 : 0.02;
      if (d > 0.74 && d < 0.93 && nx + ny > 0.55) t = 0.42 * Math.min(1, (nx + ny - 0.55) * 1.8);
      return t;
    });
    ell(cx - 14, cy - 15, 5.2, 3.2, 1);
    ell(cx - 17.5, cy - 9.5, 1.3, 1.8, 1);
    part(() => {
      ell(cx, cy + 1, 16.4, 16.4, [0.25, 1]);
      ell(cx, cy + 1, 14, 14, B);
      ell(cx, cy + 1, 12.6, 12.6, (u, v, nx, ny, d) => {
        const s = Math.sin(Math.atan2(ny, nx) * 3 + Math.sqrt(d) * 7 - f * TAU / 24);
        return d > 0.78 ? 0.1 : 0.34 - ny * 0.1 + (s > 0.8 ? 0.22 : 0);
      });
    }, 2);
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12;
      ell(cx + Math.cos(a) * 15.1, cy + 1 + Math.sin(a) * 15.1, 0.45, 0.45, B);
    }
    const rise = f < 12 ? 0 : f < 42 ? ease(f, 14, 28) : 1 - ease(f, 42, 47);
    if (rise > 0.05) {
      const s = 3 + 7 * rise, ty = cy + 5 - 3 * rise + (f > 28 && f < 42 ? Math.sin(f * 0.6) * 0.8 : 0);
      const tri = [[cx - s, ty - s * 0.55], [cx + s + 0.6, ty - s * 0.55], [cx + 0.3, ty + s * 0.98]];
      part(() => {
        poly(tri, (u, v) => (rise > 0.7 ? (u - cx + v - ty < 0 ? 1 : 0.82) : 0.6));
      }, 2.2);
      if (rise > 0.7) {
        const star = [];
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 1.8 : 4.4;
          star.push([cx + 0.3 + Math.cos(a) * r, ty - 0.2 + Math.sin(a) * r]);
        }
        poly(star, B);
        ell(cx + 0.3, ty - 0.2, 0.7, 0.7, W);
      }
    }
    if (f < 22) {
      for (let k = 0; k < 9; k++) {
        const a = k * 0.7 + f * 0.55, r = 3 + (k % 4) * 2.4, size = k % 3 ? 1.1 : 1.7;
        const bx = cx + Math.cos(a) * r, by = cy + 1 + Math.sin(a) * r;
        ell(bx, by, size, size, W);
        if (size > 1.4) ell(bx + 0.3, by + 0.3, 0.8, 0.8, 0.3);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const by = cy + 10 - ((f + k * 9) % 20);
        ell(cx - 8 + k * 8 + (k === 1 ? 9 : 0), by, 1, 1, W);
      }
    }
    // port glass glint
    arc(cx, cy + 1, 10.6, 10.6, 3.5, 4.4, W, 2);
    if (f >= 29 && f < 40) {
      spark(cx + 19, cy - 18, f % 4 < 2 ? 4 : 2.5);
      spark(cx - 21, cy + 14, f % 4 < 2 ? 2.5 : 3.5);
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fortune_ball_mono;
},
function(){
const arm_wrestling_mono = (() => {
  // 腕ずもうの力くらべ 1bit 12fps 48コマ
  const S16 = 78;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let lean;
    if (f < 30) lean = Math.round(3 * Math.sin(f * TAU / 15)) + (f % 2 ? 1 : 0);
    else if (f < 42) lean = Math.round(11 * ease(f, 30, 35));
    else lean = Math.round(11 * (1 - ease(f, 42, 47)));
    const hx = 34 + lean, hy = 22 + Math.round(Math.abs(lean) * 0.55);
    // barrel
    part(() => {
      poly([[16, 44], [52, 44], [56, 52], [52, 63], [16, 63], [12, 52]], (u, v) => {
        const x = (u - 34) / (22 - Math.abs(v - 53) * 0.3);
        const stave = Math.abs(((x * 3.2 + 10) % 1) - 0.5) > 0.43;
        if (stave) return 0.05;
        const grain = Math.sin(u * 4.3 + Math.sin(v * 0.7) * 1.5) > 0.8 ? -0.22 : 0;
        return clamp(0.62 - x * 0.42 - x * x * 0.2 + grain, 0.08, 0.9);
      });
      for (const y of [48.5, 58]) {
        part(() => {
          rect(13, y, 43, 2.8, (u) => clamp(0.95 - Math.abs(u - 24) / 34, 0.12, 1));
        }, 1.6);
        for (let x = 18; x < 54; x += 8.5) { ell(x, y + 0.9, 0.9, 0.9, B); ell(x - 0.3, y + 0.6, 0.35, 0.35, W); }
      }
    });
    part(() => {
      ell(34, 44, 19.5, 4.8, (u, v, nx, ny, d) => {
        const ring = Math.sin(Math.sqrt(d) * 17) > 0.7;
        return d > 0.82 ? 0.4 : ring ? 0.45 : 0.9;
      });
    });
    const skinL = (u, v, t, s) => clamp(0.8 + s * 0.28, 0.45, 1);
    const skinR = (u, v, t, s) => clamp(0.45 + s * 0.3, 0.14, 0.72);
    // upper arms and forearms
    part(() => { seg(17, 42, hx - 3.5, hy + 4, 6.6, 4.6, skinL); seg(9, 33, 17, 42, 5.2, 6.6, skinL); });
    line(17, 37, 22, 40, B, 1.8);
    curve([[20, 41], [24, 35.5], [hx - 8, hy + 10]], 0.45, 1.6);
    part(() => { seg(51, 42, hx + 3.5, hy + 4, 6.6, 4.6, skinR); seg(59, 33, 51, 42, 5.2, 6.6, skinR); });
    line(51, 37, 46, 40, B, 1.8);
    curve([[48, 41], [44, 35.5], [hx + 8, hy + 10]], 0.82, 1.6);
    // rolled sleeves
    part(() => { seg(6, 30, 11, 35, 6, 6.2, (u, v) => (((u + v) % 3.2 + 3.2) % 3.2 < 1.1 ? 0.95 : 0.12)); });
    part(() => { seg(62, 30, 57, 35, 6, 6.2, (u, v) => ((u % 3 + 3) % 3 < 1.2 && (v % 3 + 3) % 3 < 1.2 ? 0.2 : 0.92)); });
    // clasped fists
    part(() => { ell(hx + 0.5, hy, 9.4, 8.4, [0.2, 0.75]); });
    part(() => {
      for (let k = 0; k < 4; k++) part(() => {
        seg(hx - 7.4, hy - 5.2 + k * 3.5, hx - 0.6, hy - 5 + k * 3.5, 1.8, 1.75, [0.72, 1]);
      }, 1.5);
    });
    part(() => { seg(hx + 6.4, hy - 6, hx - 1.4, hy - 8.2, 2.5, 2.1, [0.5, 0.98]); });
    ell(hx - 0.4, hy - 8.4, 1.2, 0.9, 1);
    for (let k = 0; k < 3; k++) {
      line(hx + 3.5, hy - 2 + k * 3.2, hx + 7.5, hy - 2.6 + k * 3.2, B, 1.6);
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 5) % 14;
      if (t < 9) {
        for (const s of [-1, 1]) {
          const x = hx + s * (11 + t * 1.1), y = hy - 5 - k * 3 + t * t * 0.12;
          dot(x, y, 2); dot(x - s * 0.8, y - 1.4, 1);
        }
      }
    }
    if (f >= 34 && f < 40) {
      spark(hx + 10, hy + 13, 4.5);
      spark(hx - 13, hy - 8, 3);
      for (const a of [-2.2, -1.6, -1]) fx(hx + Math.cos(a) * 12, hy + Math.sin(a) * 12, hx + Math.cos(a) * 16, hy + Math.sin(a) * 16, 1.4);
    } else if (f < 30 && f % 6 < 3) {
      fx(hx - 3, hy - 13, hx - 4.5, hy - 17, 1.4);
      fx(hx + 3, hy - 13, hx + 4.5, hy - 17, 1.4);
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return arm_wrestling_mono;
},
function(){
const napkin_ring_mono = (() => {
  // 布を束ねるナプキンリング 1bit 12fps 48コマ
  const S16 = 68;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const slide = f < 6 ? 0 : f < 24 ? ease(f, 6, 24) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const open = f < 18 ? 0 : f < 30 ? ease(f, 18, 30) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const flut = Math.sin(f * TAU / 12);
    const ry = 31 + 6 * slide, top = 19 + 7 * open, bot = 9 + 9 * open;
    part(() => {
      const pts = [[28, ry], [40, ry]];
      for (let k = 6; k >= 0; k--) {
        pts.push([34 + (k - 3) / 3 * top, 5 + Math.abs(k - 3) * 2 + (k % 2 ? 4 : 0) - (k % 2 ? 0 : flut) + 2 * (1 - open)]);
      }
      poly(pts, (u, v) => {
        const a = (u - 34) / Math.max(1, ry - v) * 4.2 + 20;
        const fold = a - Math.floor(a);
        const band = v - Math.abs(u - 34) * 0.4;
        if (band > 12 && band < 15.2) return band > 13 && band < 14.2 ? ((u % 2 + 2) % 2 < 1 ? 0.15 : 0.95) : 0.98;
        const lit = Math.floor(a) % 2 ? 0.52 : 0.22;
        return fold < 0.1 ? 0.04 : lit + (fold > 0.72 ? 0.22 : 0);
      });
    });
    part(() => {
      poly([[28, ry], [40, ry], [34 + bot, 59 + flut], [34 + bot * 0.5, 55], [34, 62], [34 - bot * 0.5, 55], [34 - bot, 59 - flut]], (u, v) => {
        const a = (u - 34) / Math.max(4, v - ry) * 5 + 20;
        const fold = a - Math.floor(a);
        if (v > 49.6 && v < 52.8) return v > 50.6 && v < 51.8 ? ((u % 2 + 2) % 2 < 1 ? 0.15 : 0.95) : 0.98;
        const lit = Math.floor(a) % 2 ? 0.55 : 0.26;
        return fold < 0.12 ? 0.04 : lit + (fold > 0.72 ? 0.2 : 0);
      });
    });
    // engraved silver ring
    const silver = (u) => {
      const x = (u - 34) / 12.5;
      return clamp(0.98 - Math.abs(x + 0.35) * 0.55 + (x > 0.8 ? 0.3 : 0), 0.28, 1);
    };
    part(() => {
      ell(34, ry + 6, 12.4, 3.4, (u) => silver(u));
      rect(22, ry - 6, 25, 12.5, silver);
    });
    part(() => { ell(34, ry - 6, 12.4, 3.6, [0.6, 1]); }, 1.5);
    ell(34, ry - 6, 9.2, 2.2, 0.28);
    curve([[28, ry - 5], [31, ry - 4.4], [37, ry - 4.4], [40, ry - 5]], 0.08, 2.2);
    for (const y of [-2.8, 5.2]) {
      arc(34, ry + y - 1, 12.2, 2.6, 0.12, Math.PI - 0.12, B, 1.6);
      for (let x = 23.5; x < 45; x += 2.6) ell(x, ry + y + 1.4 + 0.6 * Math.cos((x - 34) / 8), 0.6, 0.6, B);
    }
    for (const fxp of [27, 34, 41]) {
      const s = fxp === 34 ? 1 : 0.85;
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        const px = fxp + Math.cos(a) * 2.3 * s, py = ry + 2.2 + Math.sin(a) * 2.2;
        ell(px, py, 1.55 * s, 1.55, B);
        ell(px, py, 0.9 * s, 0.9, W);
      }
      ell(fxp, ry + 2.2, 1.1, 1.1, B);
    }
    const sh = (f * 2) % 48;
    if (sh < 22) line(25 + sh, ry - 3.4, 22.5 + sh, ry + 4, W, 3);
    if (f >= 29 && f < 37) { spark(53, ry - 9, 4); spark(13, ry + 5, 3); }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return napkin_ring_mono;
},
function(){
const smoke_signal_mono = (() => {
  // 合図ののろし 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const flick = [0, 1, 2, 1][Math.floor(f / 2) % 4];
    const stone = (x, y, rx, ry, seed) => part(() => {
      ell(x, y, rx, ry, (u, v, nx, ny, d) => {
        const l = -0.45 * nx - 0.65 * ny + 0.5 * Math.sqrt(1 - d);
        return clamp(0.42 + l * 0.55 + (hash(u * 1.3 + seed, v * 1.3) - 0.5) * 0.3, 0.1, 0.96);
      });
      line(x - rx * 0.3, y - ry * 0.1, x + rx * 0.1, y + ry * 0.45, B, 1.4);
    });
    stone(20, 53, 5.2, 4.2, 1); stone(29, 50, 5.2, 4.2, 2); stone(39, 50, 5.2, 4.2, 3); stone(48, 53, 5.2, 4.2, 4);
    const log = (x0, y0, x1, y1) => {
      part(() => {
        seg(x0, y0, x1, y1, 3, 3, (u, v, t, s) => (Math.sin(s * 11 + t * 6) > 0.65 ? 0.06 : clamp(0.34 + s * 0.3, 0.1, 0.65)));
      });
      part(() => { ell(x0, y0, 2.5, 2.7, (u, v, nx, ny, d) => (Math.sin(Math.sqrt(d) * 11) > 0.4 ? 0.3 : 0.92)); }, 1.5);
    };
    log(22, 58, 44, 51);
    log(46, 58, 24, 51);
    part(() => {
      poly([[24.5, 55], [22.5, 49], [23.5, 45], [27, 49.5], [27.5, 45], [30.5, 40 - flick], [31.5, 45], [34, 47], [34, 42], [37.5, 36 + flick], [38.5, 42], [41, 46.5], [43, 44], [45.5, 41.5 - flick], [45.5, 49], [43.5, 55]], 1);
      poly([[27, 55], [26, 50], [28.5, 48], [30.5, 51], [31, 47], [33.5, 43 + flick], [36, 49.5], [38, 48], [39.5, 44], [42.5, 50], [41.5, 55]], 0.42);
      poly([[29.5, 55], [30, 51.5], [32.5, 48 + flick], [34.5, 52], [36.5, 46.5 - flick], [39.5, 52], [39, 55]], 1);
      curve([[32.5, 54], [34.5, 51.5], [36, 54]], B, 1.5);
    }, 2);
    stone(15, 57.5, 6.2, 4, 5); stone(54, 56.5, 5.4, 3.8, 6);
    stone(25, 60, 6.4, 3.8, 7); stone(46, 60, 6.4, 3.8, 8); stone(35.5, 61, 6.4, 3.6, 9);
    for (let k = 2; k >= 0; k--) {
      const age = (f + 40 - k * 16) % N;
      const y = 39 - age * 0.7;
      const r = 3.2 + Math.min(age, 30) * 0.14 - Math.max(0, age - 40) * 0.5;
      const x = 34 + Math.max(0, age - 12) * 0.45 + Math.sin(age * 0.3) * 1.2;
      const puff = (px, py, pr) => ell(px, py, pr, pr * 0.92, (u, v, nx, ny, d) => {
        const l = -0.5 * nx - 0.65 * ny;
        return l < -0.45 ? 0.62 : l < -0.15 ? 0.84 : 1;
      });
      part(() => {
        puff(x - r * 0.75, y + 1, r * 0.78);
        puff(x + r * 0.85, y + 1.1, r * 0.72);
        puff(x, y - 1, r);
        puff(x + r * 0.15, y + r * 0.45, r * 0.62);
      });
      arc(x - r * 0.1, y - 0.8, r * 0.55, r * 0.5, 0.3, 2.2, B, 1.5);
    }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 7) % 16;
      dot(28 + k * 4 + Math.sin(t * 0.7 + k) * 2, 41 - t * 0.8, t < 8 ? 1.6 : 0.8);
    }
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return smoke_signal_mono;
},
function(){
const pancake_ice_mono = (() => {
  // 丸い蓮葉氷 1bit 12fps 48コマ
  const S16 = 76;
  const S = 156, N = 48, TAU = Math.PI * 2, K = S / S16, O = (S16 - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 0, W = 1;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const layer = () => ({ d: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer(), pool = [], post = [];
  let cur = base, depth = 0;
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) o.push(y * S + x);
    return (discs[r] = o);
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const DX = u => (u + O + 0.5) * K, DY = v => (v + O + 0.5) * K;
  const UX = X => (X + 0.5) / K - O - 0.5;
  function hash(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ease(f, a, b) {
    const t = clamp((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function put(X, Y, c) {
    if (c === null || c === undefined) return;
    const L = cur;
    L.d[Y * S + X] = c < 0 ? 0 : c > 1 ? 1 : c;
    if (X < L.x0) L.x0 = X;
    if (X > L.x1) L.x1 = X;
    if (Y < L.y0) L.y0 = Y;
    if (Y > L.y1) L.y1 = Y;
  }
  const lo = a => Math.max(3, Math.floor(a) - 1), hi = a => Math.min(S - 4, Math.ceil(a) + 1);
  function area(u0, v0, u1, v1, fn) {
    const xa = lo(DX(u0)), xb = hi(DX(u1)), ya = lo(DY(v0)), yb = hi(DY(v1));
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      for (let X = xa; X <= xb; X++) put(X, Y, fn(UX(X), v));
    }
  }
  // tone: number, [shadow, light] for a lit volume, or a callback
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return c(u, v, nx, ny, d);
      if (!vol) return c;
      const l = -0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((l + 0.4) / 1.3, 0, 1);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) =>
      u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5 ? null : fn ? c(u, v) : c);
  }
  function poly(p, c) {
    const fn = typeof c === "function", n = p.length;
    let v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < n; i++) { v0 = Math.min(v0, p[i][1]); v1 = Math.max(v1, p[i][1]); }
    const ya = lo(DY(v0)), yb = hi(DY(v1)), xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const v = UX(Y);
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(DX(xs[k]) - 0.5)), xb = Math.min(S - 4, Math.floor(DX(xs[k + 1]) - 0.5));
        for (let X = xa; X <= xb; X++) put(X, Y, fn ? c(UX(X), v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux = -ux; uy = -uy; }
    const fn = typeof c === "function", vol = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const ex = u - x0 - t * dx, ey = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (!fn && !vol) return c;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (fn) return c(u, v, t, side);
      return c[0] + (c[1] - c[0]) * clamp(side * 0.75 + 0.55, 0, 1);
    });
  }
  // thin stroke, w = width in output pixels
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 1.8) / 2, ax = DX(x0) - 0.5, ay = DY(y0) - 0.5, bx = DX(x1) - 0.5, by = DY(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = ax + (bx - ax) * i / n, cy = ay + (by - ay) * i / n;
      for (let Y = Math.ceil(cy - r); Y <= cy + r; Y++) {
        for (let X = Math.ceil(cx - r); X <= cx + r; X++) {
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) <= r * r && X > 2 && Y > 2 && X < S - 3 && Y < S - 3) put(X, Y, c);
        }
      }
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w);
  }
  // unchanging scenery is rendered once, then copied (must be drawn first)
  let scenery = null;
  function backdrop(fn) {
    if (scenery) base.d.set(scenery);
    else {
      fn();
      scenery = base.d.slice();
    }
  }
  // draws a group with its own dark contour over whatever is behind it
  function part(fn, rim) {
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const t = L.d, g = under.d, ds = disc(rim === undefined ? 2 : rim);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) {
          const j = i + ds[k];
          if (t[j] < 0 && g[j] >= 0) g[j] = 0;
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0) { put(x, y, t[i]); t[i] = -1; }
      }
    }
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // overlay effects, drawn after the outer contour
  function mark(X, Y, c) {
    if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2) out[Y * S + X] = c;
  }
  function blob(X, Y, r, c) {
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++)
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
        if (x * x + y * y <= r * r + 0.5) mark(X + x, Y + y, c);
  }
  function dot(u, v, r) { post.push([0, Math.round(DX(u)), Math.round(DY(v)), r || 1.5]); }
  function spark(u, v, r) { post.push([1, Math.round(DX(u)), Math.round(DY(v)), Math.round(r * K)]); }
  function fx(x0, y0, x1, y1, w) { post.push([2, DX(x0), DY(y0), w || 1, DX(x1), DY(y1)]); }
  function stroke(q, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[4] - q[1]), Math.abs(q[5] - q[2]))));
    for (let i = 0; i <= n; i++) blob(Math.round(q[1] + (q[4] - q[1]) * i / n), Math.round(q[2] + (q[5] - q[2]) * i / n), r, c);
  }
  function overlay() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        blob(X, Y, r + 1.4, BLACK);
        blob(X, Y, r, WHITE);
      } else if (q[0] === 2) {
        stroke(q, r + 1.4, BLACK);
        stroke(q, r - 0.2, WHITE);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        blob(X, Y, 3, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        for (let i = -(r >> 1); i <= r >> 1; i++) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
        blob(X, Y, 1.5, WHITE);
      }
    }
  }
  function flush() {
    const g = base.d, ds = disc(2);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (g[i] < 0 || (g[i - 1] >= 0 && g[i + 1] >= 0 && g[i - S] >= 0 && g[i + S] >= 0)) continue;
        for (let k = 0; k < ds.length; k++) if (g[i + ds[k]] === -1) g[i + ds[k]] = -0.5;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        out[i] = v === -1 ? 0 : v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    overlay();
    ctx.putImageData(img, 0, 0);
  }

  const seaCache = [];
  function sea(ph) {
    part(() => {
      ell(34, 37, 30.5, 24.5, (u, v, nx, ny, d) => {
        const w = Math.sin(u * 0.55 + Math.sin(v * 0.8) * 1.3 - ph * 2) + Math.sin(v * 1.9 + u * 0.12) * 0.7;
        if (w > 1.15) return 0.62;
        if (d > 0.9) return 0.05;
        return 0.1 + (ny + 1) * 0.06;
      });
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    if (seaCache[f % 24]) base.d.set(seaCache[f % 24]);
    else {
      sea(f % 24 * TAU / N);
      seaCache[f % 24] = base.d.slice();
    }
    const discs = [
      [24, 20, 9, 4.5, 1, 0], [44, 19, 10, 5, -1, 1], [13, 31, 8, 5, 1, 2], [33, 30, 11, 6, 0, 3],
      [54, 32, 8, 5.5, -1, 4], [21, 43, 11, 6.5, 1, 5], [46, 43, 12, 7, -1, 6], [33, 54, 9, 5, 0, 7],
      [14, 53, 5, 3, 1, 8], [52, 54, 6, 3.5, -1, 9]
    ];
    const push = Math.sin(ph * 2);
    for (const [x0, y0, rx, ry, s, k] of discs) {
      const x = x0 + s * push * 1.4;
      const y = y0 + 1.8 * Math.sin(ph * 2 - x0 * 0.09 - y0 * 0.05);
      part(() => {
        // submerged side of the floe
        ell(x, y + 2.2, rx, ry, k % 2 ? 0.34 : 0.48);
      });
      part(() => {
        ell(x, y, rx, ry, 1);
      }, 1.3);
      {
        // raised rim and flat centre
        const ix = rx - 1.9, iy = ry - 1.55;
        ell(x, y + 0.2, ix, iy, (u, v, nx, ny, d) => {
          if (hash(u * 2 - x * 2, v * 2 - y * 2 + k * 7) > 0.93) return 1;
          return ny < -0.35 ? 0.55 : 0.8 + nx * 0.04;
        });
        arc(x, y + 0.2, ix, iy, Math.PI * 0.95, Math.PI * 2.05, B, 1.4);
        curve([[x - rx * 0.4, y + 1], [x - rx * 0.12, y + 0.2], [x + rx * 0.08, y + 0.9]], 0.3, 1.3);
      }
    }
    if (Math.abs(push) > 0.8) {
      for (const [x, y] of [[34, 17], [22, 33], [45, 31], [34, 45]]) {
        dot(x, y, 1.6); dot(x - 1.4, y - 2, 0.8); dot(x + 2, y - 1.2, 1); dot(x + 1.4, y + 1.4, 0.6);
      }
    }
    spark(44 + (f < 24 ? 0 : -23), f < 24 ? 14 : 39, f % 12 < 6 ? 2.8 : 1.6);
  }


  return function(frame = 0) {
    base.d.fill(-1);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pancake_ice_mono;
}
]);
