window.pixelBatch("5211-mono",[
function(){
const soxhlet_extractor_mono = (() => {
  // ソックスレー抽出器　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const level = f < 34 ? sm(f, 0, 34) : 1 - sm(f, 34, 40);
    const ly = Math.round(40 - 13 * (0.15 + 0.85 * level));
    const dump = f >= 34 && f < 42;
    const G = [0.8, 1.35];
    layer(() => cyl(54, 5, 4, 56, [0.0, 0.8]));
    layer(() => rect(38, 60, 24, 4, [0.05, 0.6]));
    layer(() => rect(41, 24, 14, 3, 0.3));
    layer(() => path([[24, 46], [17, 42], [17, 23], [24, 20]], 1.8, 0.85));
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      ell(17 + Math.sin(u * 9) * 0.8, 42 - 20 * u, 1.2, 1.2, 0.25);
    }
    layer(() => { cyl(27, 40, 11, 10, G); ell(32, 52, 12, 11, G); }, 3);
    area(20, 50, 44, 63, (x, y) => {
      const nx = (x - 32) / 10, ny = (y - 52) / 9;
      return nx * nx + ny * ny <= 1 && y >= 52 + Math.sin(x * 0.7 + f * TAU / 12) * 0.6 ? 0.42 - 0.25 * nx - 0.15 * ny : null;
    });
    line(23, 52.5, 41, 52.5, 0, 1);
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 3) % 12) / 12;
      dot(25 + i * 4, 60 - u * 7, 1, 3);
    }
    line(23, 48, 22, 54, 1, 2); dot(24, 46, 1, 2);
    layer(() => cyl(23, 19, 19, 23, G), 3);
    rect(25, 27, 15, 14, 1);
    line(25, 27, 25, 40, 0, 1); line(39.5, 27, 39.5, 40, 0, 1); line(25, 27, 39.5, 27, 0, 1);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) line(27 + i * 2.6 + (j % 2) * 1.2, 30 + j * 2.3, 27.6 + i * 2.6 + (j % 2) * 1.2, 30.4 + j * 2.3 - (i % 2), (i + j) % 3 ? 0.3 : 0, 2);
    area(24, ly, 40, 40, (x, y, X, Y) => {
      const paper = x >= 27 && x <= 37 && y >= 29;
      return paper && (X + Y) % 2 ? null : x < 28 ? 0.6 : x > 36 ? 0.2 : 0.38;
    });
    line(24, ly, 40, ly, 0, 2);
    line(24, 21, 24, Math.max(22, ly - 2), 0.6, 1);
    layer(() => ell(32, 42, 7, 2.4, 0.85));
    const sip = [[40, 40], [45, 39], [47, 30], [50, 31], [49, 43], [45, 45.5], [38, 45.5]];
    layer(() => path(sip, 0.9, 0.8));
    if (dump || level > 0.75) {
      for (let i = 0; i < sip.length - 1; i++) line(sip[i][0], sip[i][1], sip[i + 1][0], sip[i + 1][1], (i + f) % 3 ? 0 : 0.6, 2);
    }
    if (dump) {
      for (let i = 0; i < 3; i++) bead(36 - i * 1.6, 50 + ((f + i * 2) % 6), 1);
    }
    layer(() => cyl(25, 4, 15, 15, G), 3);
    for (let y = 6; y <= 14; y += 4) line(28, y + 2.5, 36, y, 0, 2);
    cyl(31, 5, 3, 14, 1);
    line(30.6, 5, 30.6, 18, 0, 1); line(33.4, 5, 33.4, 18, 0, 1);
    for (let y = 6; y <= 14; y += 4) dot(28 + (f % 9), y + 2.5 - (f % 9) * 0.3, 1, 2);
    layer(() => path([[40, 15], [45, 15]], 1.5, 0.75));
    layer(() => path([[40, 7], [45, 7]], 1.5, 0.75));
    layer(() => ell(32, 4.5, 5, 1.8, 0.7));
    layer(() => ell(32, 19.5, 9, 2, 0.8));
    line(27, 7, 27, 16, 1, 2);
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 6) % 12) / 12;
      const y = 22 + u * u * Math.max(2, ly - 24);
      ell(32 + i * 1.6, y, 0.9, 1.4, 0);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return soxhlet_extractor_mono;
},
function(){
const fullerene_mono = (() => {
  // 球状の炭素分子　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const P = (1 + Math.sqrt(5)) / 2;
    const V = [];
    for (const s of [[0, 1, 3 * P], [1, 2 + P, 2 * P], [P, 2, 2 * P + 1]]) {
      for (let m = 0; m < 8; m++) {
        const q = s.map((v, i) => ((m >> i) & 1 ? -v : v));
        if (s[0] === 0 && (m & 1)) continue;
        for (let k = 0; k < 3; k++) V.push([q[k % 3], q[(k + 1) % 3], q[(k + 2) % 3]]);
      }
    }
    const t = Math.atan2(P, 1), spin = f / 48 * TAU / 5, tilt = 0.45;
    const R = 27.5 / Math.sqrt(9 * P * P + 1);
    const Q = V.map(([x, y, z]) => {
      const y1 = y * Math.cos(t) + z * Math.sin(t), z1 = -y * Math.sin(t) + z * Math.cos(t);
      const x2 = x * Math.cos(spin) + z1 * Math.sin(spin), z2 = -x * Math.sin(spin) + z1 * Math.cos(spin);
      const y3 = y1 * Math.cos(tilt) - z2 * Math.sin(tilt), z3 = y1 * Math.sin(tilt) + z2 * Math.cos(tilt);
      return [34 + x2 * R, 33.5 + y3 * R, z3 * R];
    });
    const E = [];
    for (let i = 0; i < V.length; i++) {
      for (let j = i + 1; j < V.length; j++) {
        if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < 2.1) E.push([Q[i], Q[j], (Q[i][2] + Q[j][2]) / 2]);
      }
    }
    E.sort((a, b) => a[2] - b[2]);
    const wave = (f % 24) / 24;
    const lit = (a, b) => Math.abs(((a[1] + b[1]) / 2 - 6) / 54 - (wave * 1.4 - 0.2)) < 0.1;
    for (const [a, b, z] of E) {
      if (z >= -2) continue;
      line(a[0], a[1], b[0], b[1], 0, lit(a, b) ? 2 : 1);
    }
    for (const p of Q) if (p[2] < -8) ell(p[0], p[1], 0.8, 0.8, 0);
    for (const [a, b, z] of E) {
      if (z < -2) continue;
      const on = lit(a, b);
      layer(() => path([[a[0], a[1]], [b[0], b[1]]], on ? 1.15 : 0.6, on ? 1 : z > 14 ? 0.8 : 0.5), 2);
      if (on) line(a[0], a[1], b[0], b[1], 1, 3);
    }
    for (const p of Q.filter(p => p[2] >= -2).sort((a, b) => a[2] - b[2])) {
      const r = p[2] > 14 ? 2.6 : 2.1;
      layer(() => ell(p[0], p[1], r, r, [0.0, 0.3]), 1);
      dot(p[0] - 1, p[1] - 1, 1, 2);
    }
    const k = Math.floor(f / 12);
    const sp = [[8, 12], [61, 50], [58, 9], [10, 55]][k % 4];
    spark(sp[0], sp[1], [0, 1, 2, 3, 2, 1][Math.floor((f % 12) / 2)]);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return fullerene_mono;
},
function(){
const thumb_wrestling_mono = (() => {
  // 指相撲　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const A = [0.6, 1.25];
    const B = [0.18, 0.72];
    const t = f % 48;
    const pin = sm(t, 24, 30) - sm(t, 42, 47);
    const free = 1 - pin;
    const w = f / 48 * TAU;
    const shake = pin > 0.9 ? (f % 2) : 0;
    layer(() => path([[10, 57], [21, 44]], 6, (x, y) => ((x + y) % 5 < 1.8 ? 0 : 1)), 3);
    layer(() => path([[57, 57], [46, 44]], 6, [0.0, 0.3]), 3);
    line(13, 46, 23, 52, 1, 3); line(54, 46, 44, 52, 1, 3);
    rot(0, 0, 0, 0, -5);
    layer(() => path([[21, 50], [25, 47]], 5, A), 3);
    layer(() => path([[47, 50], [43, 47]], 5, B), 3);
    layer(() => ell(27, 45, 11, 10, A), 3);
    layer(() => ell(41, 45, 11, 10, B), 3);
    for (let i = 0; i < 4; i++) {
      const y = 41 + i * 5;
      layer(() => path([[41, y + 1], [30 - (i === 3 ? -2 : 0), y]], 2.4, [0.25, 0.75]), 2);
      layer(() => path([[24, y + 3], [36 - (i === 3 ? 2 : 0), y + 3]], 2.4, [0.65, 1.3]), 2);
      dot(34, y + 2.4, 1, 2);
    }
    const lx = 30 + 7 * Math.sin(w * 3), ly = 20 + 5 * Math.cos(w * 4);
    const rx = 39 + 7 * Math.sin(w * 3 + 2.2), ry = 19 + 5 * Math.cos(w * 4 + 2);
    const aTip = [lx * free + 43 * pin, ly * free + 29 * pin + shake];
    const bTip = [rx * free + 38 * pin, ry * free + 34 * pin + shake];
    layer(() => path([[47, 40], [48 - 2 * pin, 31 + 4 * pin], bTip], [5.2, 3.8], B), 3);
    layer(() => ell(bTip[0] - 0.5, bTip[1] - 0.5, 1.8, 2.2, 0.85), 1);
    layer(() => path([[21, 40], [22 + 6 * pin, 30 - 7 * pin], aTip], [5.2, 3.8], A), 3);
    layer(() => ell(aTip[0] + 0.5, aTip[1] - 0.5, 1.8, 2.2, 1), 1);
    rot();
    if (pin > 0.9) {
      const k = (t >> 1) % 2;
      for (const [x, y, dx, dy] of [[52, 27, 1, -0.4], [50, 19, 0.8, -1], [56, 33, 1, 0.2]]) tick(x + dx * k, y + dy * k, x + dx * (k + 4), y + dy * (k + 4));
      spark(36, 15, 3 + k);
    } else if (pin < 0.1) {
      for (let j = 0; j < 3; j++) {
        const a = -2.3 + j * 0.28;
        const d = f % 4;
        tick(30 + 23 * Math.cos(a) - d, 30 + 23 * Math.sin(a), 30 + 23 * Math.cos(a + 0.16) - d, 30 + 23 * Math.sin(a + 0.16));
        tick(39 - 23 * Math.cos(a) + d, 30 + 23 * Math.sin(a), 39 - 23 * Math.cos(a + 0.16) + d, 30 + 23 * Math.sin(a + 0.16));
      }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return thumb_wrestling_mono;
},
function(){
const chalk_art_mono = (() => {
  // 地面のチョーク落書き　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const noise = (x, y) => {
      const X = Math.floor(x * 1.5), Y = Math.floor(y * 1.5);
      return ((X * 37 + Y * 91 + X * Y * 7) % 23 + 23) % 23;
    };
    layer(() => poly([[5, 56], [63, 56], [63, 62], [5, 62]], (x, y) => (y > 60 ? 0.2 : 0.55)), 3);
    layer(() => poly([[11, 6], [57, 6], [63, 56], [5, 56]], (x, y) => {
      const n = noise(x, y);
      return y < 7.5 ? 0.6 : n === 0 ? 0.7 : n === 5 ? 0 : 0.12;
    }), 3);
    line(8, 31, 61, 31, 0, 2); line(34, 32, 34, 55, 0, 1); line(33, 7, 34, 30, 0, 1);
    // 太陽
    for (let a = 0; a < TAU; a += 0.09) dot(18 + 4.8 * Math.cos(a), 16 + 4.8 * Math.sin(a), 1, 2);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + (f % 24 < 12 ? 0 : 0.39);
      line(18 + 7 * Math.cos(a), 16 + 7 * Math.sin(a), 18 + 9.5 * Math.cos(a), 16 + 9.5 * Math.sin(a), 1, 2);
    }
    dot(16.2, 14.8, 1, 2); dot(19.8, 14.8, 1, 2); line(16, 17.6, 18, 19, 1, 1); line(18, 19, 20, 17.6, 1, 1);
    // 花
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.57;
      for (let b = 0; b < TAU; b += 0.25) dot(18 + 5 * Math.cos(a) + 3 * Math.cos(b), 40 + 5 * Math.sin(a) + 3 * Math.sin(b), 1, 1);
    }
    ell(18, 40, 2, 2, 1);
    line(18, 48, 18, 54.5, 1, 2);
    line(18, 52.5, 13, 49, 1, 2); line(18, 52.5, 24, 49, 1, 2);
    // 家
    line(39, 42, 39, 53, 1); line(58, 42, 58, 53, 1); line(39, 53, 58, 53, 1);
    line(36, 43, 48.5, 34, 1, 3); line(48.5, 34, 61, 43, 1, 3);
    line(39, 42.5, 58, 42.5, 1, 1);
    line(45, 53, 45, 46, 1); line(45, 46, 50, 46, 1); line(50, 46, 50, 53, 1);
    line(52, 45, 56, 45, 1, 1); line(56, 45, 56, 49, 1, 1); line(56, 49, 52, 49, 1, 1); line(52, 49, 52, 45, 1, 1);
    line(54, 45, 54, 49, 1, 1); line(52, 47, 56, 47, 1, 1);
    line(54, 37, 54, 33, 1); line(54, 33, 57, 33, 1); line(57, 33, 57, 39, 1);
    // 描き足される虹
    const t = (f + 22) % 48;
    const prog = sm(t, 0, 36);
    const fade = sm(t, 42, 48);
    const cx = 43, cy = 28;
    for (let i = 0; i < 5; i++) {
      const r = 17 - i * 2.6;
      const end = Math.PI + Math.PI * sm(prog, i * 0.06, 0.76 + i * 0.06);
      let n = 0;
      for (let a = Math.PI; a < end; a += 0.9 / (r * K), n++) {
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        if ((n * 7 + i) % 11 / 11 < fade) continue;
        if (i % 2 === 0) dot(x, y, 1, i ? 2 : 3);
        else if (n % 10 < (i === 1 ? 6 : 3)) dot(x, y, 1, 2);
      }
    }
    const lead = Math.PI + Math.PI * sm(prog, 0, 0.76);
    const tip = t < 36 ? [cx + 17 * Math.cos(lead), cy + 17 * Math.sin(lead)] : [57, 27];
    layer(() => path([[tip[0] + 1, tip[1] - 1], [tip[0] + 3.4, tip[1] - 7]], 2.1, [0.6, 1.3]), 3);
    line(tip[0] + 1, tip[1] - 3.6, tip[0] + 4, tip[1] - 2.6, 0, 2);
    if (t < 36 && f % 4 < 2) { bead(tip[0] - 2.4, tip[1] + 2, 1); bead(tip[0] + 2.4, tip[1] + 3, 1); }
    layer(() => path([[26, 52], [31.5, 54]], 1.5, [0.55, 1.1]), 2);
    layer(() => path([[8.5, 53.5], [13, 51]], 1.4, 1), 2);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return chalk_art_mono;
},
function(){
const trouser_press_mono = (() => {
  // ズボンプレッサー　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const c = -0.5 + 1.5 * (sm(f, 14, 21) - sm(f, 36, 43));
    layer(() => path([[25, 52], [19, 61]], 1.8, 0.35), 2);
    layer(() => path([[47, 52], [53, 61]], 1.8, 0.35), 2);
    layer(() => rect(22, 56, 29, 3, 0.55));
    // 背板（木目）
    layer(() => poly([[24, 5], [50, 5], [53, 8], [53, 53], [50, 55], [24, 55], [21, 53], [21, 8]], (x, y) => {
      if (x > 50) return 0.35;
      if (y < 7 || x < 23) return 1;
      const v = x + Math.sin(y * 0.2 + Math.floor(x / 5)) * 1.3;
      return v % 5 < 0.8 ? 0.15 : 0.82;
    }), 3);
    // 紺のズボン
    layer(() => poly([[27, 12], [47, 12], [48, 24], [46, 52], [39, 52], [37, 28], [35, 52], [28, 52], [26, 24]], (x, y) =>
      x < 29 ? 0.35 : x > 45 ? 0.05 : 0.17), 3);
    line(27, 15, 47, 15, 1, 1);
    rect(36, 12.5, 3, 2.5, 1);
    line(37, 16, 37, 27, 1, 1);
    line(30, 16, 27, 20, 1, 1); line(44, 16, 47, 20, 1, 1);
    line(31.5, 20, 31.5, 50, 1, 2); line(42, 20, 43, 50, 1, 2);
    line(33, 21, 33, 50, 0, 2); line(44, 21, 45, 50, 0, 2);
    if (c < 0) {
      const t = f < 14 ? f : f - 42;
      const gy = 20 + ((t + 8) % 20) * 1.6;
      spark(31.5, gy, 2.4);
      spark(42.5, 70 - gy, 1 + (f % 4 < 2 ? 1 : 0));
    }
    // 開閉する押さえ板
    const ex = 22 + 30 * c;
    const lift = Math.round((1 - Math.abs(c)) * 4);
    layer(() => {
      poly([[21, 16], [ex, 16 - lift], [ex, 46 + lift], [21, 46]], (x, y) => {
        if (c < 0) return x < ex + 2 ? 0 : 0.3;
        if (x > ex - 2) return 0.3;
        const v = y + Math.sin(x * 0.2) * 1.2;
        return v % 6 < 0.8 ? 0.1 : 0.68;
      });
    }, 3);
    if (c > 0.5) line(23, 17 - lift, 23, 45, 1, 2);
    if (Math.abs(c) > 0.3) layer(() => {
      const hx = Math.round(c > 0 ? ex - 5 : ex + 2);
      rect(hx, 27, 3, 9, [0.6, 1.3]);
    }, 2);
    layer(() => { rect(20, 19, 3, 6, 0.9); rect(20, 37, 3, 6, 0.9); });
    layer(() => ell(47.5, 9.2, 2.2, 2.2, [0.0, 0.5]));
    dot(46.8, 8.5, 1, 2);
    if (f >= 20 && f < 42) {
      for (let i = 0; i < 6; i++) {
        const u = ((f - 20 + i * 4) % 12) / 12;
        const side = i % 2 ? 1 : -1;
        const x = 37 + side * (18 + u * 6) + Math.sin(u * TAU + i) * 1.5;
        const y = 34 - (i >> 1) * 9 + 8 - u * 12;
        const r = u < 0.3 ? 2 : u < 0.7 ? 3 : 2;
        layer(() => ell(x, y, r, r - 0.4, [0.8, 1.4]), 2);
      }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return trouser_press_mono;
},
function(){
const sensor_light_mono = (() => {
  // 人感センサーライト　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const t = (f + 20) % 48;
    const near = sm(t, 4, 16) - sm(t, 32, 44);
    const L = Math.round(4 * (sm(t, 10, 14) - sm(t, 34, 46)));
    const G = [[0.0, 0.3], [0.15, 0.55], [0.45, 0.85], [0.75, 1.1], [1, 1]][L];
    layer(() => ell(42, 26, 19, 19, [0.4, 1.25]), 3);
    layer(() => ell(42, 26, 16, 16, 0.55), 1);
    layer(() => ell(42, 26, 14.5, 14.5, G), 2);
    for (let a = 3.5; a < 4.4; a += 0.08) dot(42 + 12 * Math.cos(a), 26 + 12 * Math.sin(a), 1, 2);
    if (L >= 3) {
      for (let a = 0; a < TAU; a += 0.14) dot(42 + 6.5 * Math.cos(a), 27 + 6.5 * Math.sin(a), 0.5, 1);
      ell(42, 27, 3, 3, 1);
    }
    for (const [x, y] of [[42, 8.6], [25, 26], [59, 26]]) ell(x, y, 0.8, 0.8, 0);
    layer(() => poly([[35, 47], [49, 47], [50, 55], [46, 60], [38, 60], [34, 55]], (x, y) => (x > 46 ? 0.45 : x < 38 ? 1 : 0.8)), 3);
    layer(() => ell(42, 53, 5, 4.5, [0.0, 0.3]));
    ell(40.3, 51.3, 1.1, 1.1, 1);
    ell(46.5, 58, 1.3, 1.3, L ? 1 : 0);
    const x = 10 + 8 * near;
    const step = near > 0.02 && near < 0.98 ? Math.round(Math.sin(f * TAU / 8) * 3) : 0;
    const P = L >= 2 ? [0.02, 0.4] : [0.0, 0.2];
    layer(() => {
      path([[x - 1, 53], [x - 2 - step, 61]], 2.2, P);
      path([[x + 2, 53], [x + 3 + step, 61]], 2.2, P);
      path([[x, 44], [x + 1, 53]], [5.2, 4.4], P);
      path([[x, 44], [x + 6, 49 - step / 2]], 1.8, P);
    }, 2);
    layer(() => ell(x + 1, 35, 6, 6, P), 2);
    for (let a = -0.9; a <= 0.9; a += 0.1) dot(x + 1 + 5.3 * Math.cos(a), 35 + 5.3 * Math.sin(a), 1, 2);
    line(x + 4.4, 43, x + 5.6, 50, L >= 2 ? 1 : 0.6, 2);
    if (L >= 3) {
      const pulse = f % 8 < 4 ? 0 : 1;
      for (const a of [-2.75, -2.2, -1.57, -0.94, -0.39, 0.2, 2.6]) {
        const r = 21.5 + pulse;
        tick(42 + r * Math.cos(a), 26 + r * Math.sin(a), 42 + (r + 2) * Math.cos(a), 26 + (r + 2) * Math.sin(a));
      }
    }
    if (near > 0.3 && near < 0.99 && t < 24) {
      for (let k = 0; k < 2; k++) {
        const r = 8 + k * 4 + (f % 4);
        for (let a = 2.8; a < 3.4; a += 0.3) tick(38 + r * Math.cos(a), 53 + r * Math.sin(a), 38 + r * Math.cos(a + 0.3), 53 + r * Math.sin(a + 0.3));
      }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return sensor_light_mono;
},
function(){
const robot_mower_mono = (() => {
  // ロボット芝刈り機　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const bob = f % 8 < 4 ? 0 : 1;
    // 芝生と刈り跡の帯
    layer(() => poly([[5, 52], [63, 52], [63, 61], [60, 63], [8, 63], [5, 61]], (x, y) => {
      if (y > 59) return (Math.floor(x) * 3 + Math.floor(y) * 5) % 7 === 0 ? 0.7 : 0.08;
      if (x > 40) return y < 54 ? 1 : y < 56.5 ? 0.85 : 0.65;
      return (x + y * 2) % 4 < 1.4 ? 0.1 : 0.6;
    }), 3);
    for (let x = 42; x < 62; x += 6) { const sx = 42 + (x - 42 + f % 6) % 20; line(sx, 55, sx + 2, 55, 0, 1); }
    for (let i = 0; i < 6; i++) {
      const x = 6 + ((i * 4 + f / 2) % 24);
      if (x > 16) continue;
      const h = 9 + (i * 5) % 5;
      const s = Math.sin(f * TAU / 24 + i) * 1.5;
      layer(() => {
        path([[x, 55], [x + s, 55 - h]], [1.3, 0.3], 0.75);
        path([[x + 1, 55], [x - 2 + s, 57 - h]], [1.1, 0.3], 0.4);
      }, 2);
    }
    const wheel = (x, y, r) => {
      layer(() => ell(x, y, r, r, [0.0, 0.25]), 2);
      ell(x, y, r - 3, r - 3, 0.85);
      const a = -f * TAU / 16;
      for (let k = 0; k < 3; k++) {
        dot(x + (r - 1.4) * Math.cos(a + k * TAU / 3), y + (r - 1.4) * Math.sin(a + k * TAU / 3), 1, 2);
        line(x, y, x + (r - 3) * Math.cos(a + k * TAU / 3), y + (r - 3) * Math.sin(a + k * TAU / 3), 0, 1);
      }
      ell(x, y, 0.9, 0.9, 0);
    };
    layer(() => poly([[13, 47], [14, 37], [19, 29], [28, 24], [42, 23], [52, 27], [58, 34], [60, 44], [57, 50], [18, 51]].map(p => [p[0], p[1] + bob]), (x, y) =>
      1.08 - Math.hypot(x - 28, y - 25 - bob) / 36), 3);
    line(20, 31 + bob, 29, 26 + bob, 1, 2); line(31, 25 + bob, 36, 25 + bob, 1, 2);
    line(15, 44 + bob, 58, 43 + bob, 0, 2); line(15, 45.4 + bob, 58, 44.4 + bob, 1, 1);
    layer(() => poly([[15, 46], [59, 45], [57, 50], [18, 51]].map(p => [p[0], p[1] + bob]), 0.2), 2);
    wheel(48, 51, 8);
    wheel(21, 53, 5);
    layer(() => ell(40, 24 + bob, 7, 3.4, [0.0, 0.35]), 2);
    layer(() => ell(40, 21.5 + bob, 4, 2.6, [0.5, 1.2]), 2);
    layer(() => poly([[15, 36], [34, 33], [36, 42], [15, 43]].map(p => [p[0], p[1] + bob]), 0), 2);
    const blink = f % 48 >= 40 && f % 48 < 42;
    for (const [x, y] of [[20, 39], [29, 38]]) {
      if (blink) line(x - 2, y + bob, x + 2, y + bob, 1, 2);
      else {
        ell(x, y + bob, 3, 3, 1);
        ell(x - 0.4, y + bob, 1.2, 1.6, 0);
        dot(x - 1, y - 1 + bob, 1, 2);
      }
    }
    const sway = Math.round(Math.sin(f * TAU / 16) * 1.5);
    layer(() => path([[50, 27 + bob], [53 + sway, 14 + bob]], 0.5, 0.9), 2);
    layer(() => ell(53 + sway, 13 + bob, 2.4, 2.4, f % 12 < 6 ? 1 : [0.0, 0.3]), 2);
    if (f % 12 < 6) spark(57 + sway, 9 + bob, 1);
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 3) % 24) / 24;
      const x = 55 + u * 8 + (i % 3);
      const y = 50 - Math.sin(u * Math.PI) * (10 + (i % 4) * 5) + u * 4;
      if (x > 63) continue;
      if ((i + (f >> 1)) % 2) tick(x, y, x + 1.4, y - 1.4);
      else tick(x, y, x + 1.4, y + 1.4);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return robot_mower_mono;
},
function(){
const kamidana_mono = (() => {
  // 白木の神棚　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const H = [0.65, 1.2];
    const wood = grain(0.92, 0.35, 4.5, 0.8);
    for (const x of [13, 52]) layer(() => poly([[x, 52], [x + 4, 52], [x + 4, 62], [x + 2, 62]], 0.55), 2);
    layer(() => rect(5, 48, 59, 7, (x, y) => (y < 50 ? 1 : y > 53 ? 0.35 : grain(0.75, 0.1, 3.5, 0.7)(x, y))), 3);
    layer(() => rect(23, 43, 23, 5, (x, y) => (y > 46 ? 0.5 : wood(x, y))), 2);
    layer(() => rect(25, 24, 19, 19, wood), 3);
    rect(29, 29, 11, 14, 0.25);
    layer(() => { rect(30, 30, 4, 13, 0.85); rect(35, 30, 4, 13, 0.85); }, 1);
    dot(33, 36, 0, 2); dot(35.6, 36, 0, 2);
    layer(() => { cyl(25, 27, 3, 18, H); cyl(41, 27, 3, 18, H); }, 2);
    layer(() => { path([[28, 15], [21, 5]], 1.2, 0.9); path([[41, 15], [48, 5]], 1.2, 0.9); }, 2);
    layer(() => { path([[30, 13], [27, 7]], 0.8, 0.7); path([[39, 13], [42, 7]], 0.8, 0.7); }, 2);
    layer(() => poly([[34.5, 11], [46, 18], [52, 26], [44, 25], [34.5, 19], [25, 25], [17, 26], [23, 18]], (x, y) => (x < 34.5 ? 0.85 : 0.5)), 3);
    line(34, 12.5, 21, 24, 1, 1); line(35, 12.5, 49, 24, 0, 1);
    layer(() => rect(28, 11, 14, 4, H), 2);
    for (const x of [30, 34, 38]) layer(() => ell(x + 0.5, 10, 1.3, 2.2, H), 2);
    layer(() => path([[24, 24], [29, 27], [34.5, 28], [40, 27], [45, 24]], 1.3, (x, y) => ((x * 1.4 + y) % 3 < 1 ? 0.1 : 0.85)), 2);
    const sw = Math.round(Math.sin(f * TAU / 24));
    for (const x of [29, 39]) {
      layer(() => poly([[x, 28], [x + 3, 28], [x + 1 + sw, 31], [x + 3 + sw, 31], [x + 1 + sw, 36], [x - 1 + sw, 36], [x + sw, 33], [x - 2 + sw, 33]], 1), 2);
    }
    const sakaki = (cx, phase) => {
      const s = Math.sin(f * TAU / 24 + phase) * 1.5;
      line(cx, 38, cx + s * 0.6, 22, 0, 2);
      for (const [dx, y, side] of [[-3, 35, -1], [3, 33, 1], [-3, 29, -1], [3, 27, 1], [-2, 23, -1], [2, 21, 1], [0, 18, 0]]) {
        const k = s * (38 - y) / 18;
        layer(() => path([[cx + k + dx * 0.3, y + 1.5], [cx + k + dx * 1.4 + side, y - 2]], [2.2, 1], 0.14), 2);
        line(cx + k + dx * 0.5, y + 0.8, cx + k + dx * 1.2 + side * 0.6, y - 1.2, 1, 1);
      }
      layer(() => { cyl(cx - 3, 40, 7, 8, [0.6, 1.3]); cyl(cx - 2, 36, 5, 5, [0.6, 1.3]); rect(cx - 3, 36, 7, 2, 1); }, 2);
      line(cx - 2.6, 43, cx + 2.6, 43, 0, 2);
    };
    sakaki(11, 0);
    sakaki(57, 2);
    const flame = (cx, ph) => {
      layer(() => { rect(cx - 2, 46, 5, 2, 0.3); rect(cx - 1, 40, 3, 6, 1); }, 2);
      const fl = [0, 1, 1, 0, 2, 1][Math.floor((f + ph) / 2) % 6];
      const sway = [0, 0, 1, 0, -1, 0][Math.floor((f + ph) / 4) % 6];
      layer(() => { ell(cx, 36.5, 2, 2.6, 1); path([[cx, 36], [cx + sway, 32.6 - fl]], [1.6, 0.3], 1); }, 3);
      ell(cx, 37.2, 0.6, 1, 0.3);
      if (fl === 2) { tick(cx - 4.5, 36, cx - 3.8, 36); tick(cx + 3.8, 36, cx + 4.5, 36); }
      bead(cx + ((f + ph) % 12 < 6 ? -3 : 3), 31.5, 1);
    };
    flame(19, 0);
    flame(49, 5);
    for (const [x, kind] of [[27, 0], [34.5, 1], [42, 2]]) {
      layer(() => { ell(x, 49.5, 3.6, 1.8, [0.7, 1.3]); rect(x - 1, 50, 3, 2, 0.6); }, 2);
      if (kind === 0) layer(() => ell(x, 47.8, 2.4, 1.5, 1), 1);
      else if (kind === 1) { layer(() => ell(x, 46.8, 2.4, 2.4, [0.6, 1.3]), 2); rect(x - 1, 44, 3, 1.4, 0); }
      else layer(() => poly([[x - 2.2, 49], [x, 44.6], [x + 2.2, 49]], (lx, ly) => (lx < x ? 1 : 0.6)), 2);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return kamidana_mono;
},
function(){
const kitchen_island_mono = (() => {
  // キッチンアイランド　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const ph = f / 48 * TAU;
    layer(() => rect(12, 43, 45, 19, (x, y) => (x < 14 ? 1 : y > 59 ? 0.15 : x > 54 ? 0.3 : 0.55)), 3);
    for (const x of [15, 36]) {
      layer(() => rect(x, 46, 18, 12, 0.85), 2);
      line(x + 2, 55.5, x + 15, 55.5, 0.3, 1); line(x + 15, 48, x + 15, 55.5, 0.3, 1);
    }
    layer(() => { rect(28, 50, 3, 2, 1); rect(38, 50, 3, 2, 1); }, 2);
    layer(() => rect(5, 38, 59, 6, (x, y) => (y < 39.2 ? 1 : y > 42 ? 0.2 : grain(0.68, 0.05, 2.6, 0.7)(x, y))), 3);
    const a = 0.2 * Math.sin(ph);
    const bx = 34 + 19 * Math.sin(a), by = 4 + 19 * Math.cos(a);
    layer(() => path([[34, 4], [bx, by - 6]], 0.5, 0.7), 2);
    layer(() => rect(30, 3, 9, 2, 0.5), 2);
    rot(-a, bx, by);
    layer(() => ell(bx, by + 4, 3.5, 3.5, 1), 3);
    layer(() => poly([[bx - 4, by - 6], [bx + 4, by - 6], [bx + 6, by - 2], [bx + 11, by + 3], [bx - 11, by + 3], [bx - 6, by - 2]], (x, y) =>
      0.6 - Math.abs(x - bx + 4) / 22), 3);
    layer(() => rect(Math.round(bx) - 2, Math.round(by) - 9, 5, 3, 0.85), 2);
    line(bx - 9, by + 2, bx + 9, by + 2, 1, 2);
    line(bx - 3.4, by - 4, bx - 7, by, 1, 2);
    rot();
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 7) % 24) / 24;
      const x = bx + (k - 3) * (2.2 + u * 2.6), y = by + 9 + u * 7;
      if (y < 34) bead(x, y, u < 0.5 ? 2 : 1);
    }
    // 果物かご
    layer(() => ell(14, 30, 4.5, 4.5, [0.35, 1.1]), 2);
    layer(() => ell(23, 31, 4.5, 4.2, [0.15, 0.75]), 2);
    layer(() => path([[13, 27], [18, 23], [24, 24]], [1.6, 2.6], [0.75, 1.35]), 2);
    for (const [x, y] of [[19, 28], [17, 31], [22, 28]]) {
      layer(() => ell(x, y, 2.6, 2.6, [0.0, 0.45]), 2);
      dot(x - 1, y - 1, 1, 2);
    }
    layer(() => poly([[8, 31], [29, 31], [26, 38], [11, 38]], (x, y) =>
      (y < 32.6 ? 1 : (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 0.75 : 0.2)), 3);
    const roll = (1 - Math.cos(ph)) / 2;
    const x = 38 + 19 * roll;
    const th = (x - 38) / 5;
    layer(() => ell(x, 33, 5.2, 5, [0.02, 0.65]), 3);
    const sx = Math.sin(th), sy = -Math.cos(th);
    layer(() => path([[x + sx * 4, 33 + sy * 4], [x + sx * 7, 33 + sy * 7]], 0.6, 0), 1, 1);
    layer(() => path([[x + sx * 6 - sy, 33 + sy * 6 + sx], [x + sx * 7 - sy * 4, 33 + sy * 7 + sx * 4]], [1.5, 0.6], 0.8), 2);
    ell(x + Math.cos(th + 2.4) * 2.8, 33 + Math.sin(th + 2.4) * 2.8, 1, 1, 1);
    dot(x - 2, 31, 1, 3);
    const v = Math.sin(ph);
    if (Math.abs(v) > 0.6) {
      const d = v > 0 ? -1 : 1;
      tick(x + d * 7, 30.5, x + d * 10, 30.5);
      tick(x + d * 7, 35, x + d * 11, 35);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return kitchen_island_mono;
},
function(){
const drafting_table_mono = (() => {
  // 傾斜式の製図台　1bit 12fps 48コマ
  const S = 156, K = 2.15, OF = 5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Uint8Array(S * S), pool = [], post = [];
  let g = base, box = null, T = null, depth = 0;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  const dv = v => Math.round(OF + (v + 0.5) * K - 0.5);
  // 濃淡（0=黒, 1=白, 中間は網点）。配列は [影, 光]、関数は模様
  function val(c, lx, ly, X, Y, nx, ny) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, X, Y);
    const d = nx * nx + ny * ny;
    let u = 0.15 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(d < 1 ? 1 - d : 0);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return c[0] + (c[1] - c[0]) * u;
  }
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v;
    if (box) {
      if (X < box[0]) box[0] = X;
      if (Y < box[1]) box[1] = Y;
      if (X > box[2]) box[2] = X;
      if (Y > box[3]) box[3] = Y;
    }
  }
  const tone = (v, X, Y) => (v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1);
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, dv(a - 0.7)), xb = Math.min(S - 2, dv(e + 0.7));
    const ya = Math.max(1, dv(b - 0.7)), yb = Math.min(S - 2, dv(f + 0.7));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        let lx = (X + 0.5 - OF) / K - 0.5, ly = (Y + 0.5 - OF) / K - 0.5;
        if (T) {
          const dx = lx - T.ox - T.tx, dy = ly - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = fn(lx, ly, X, Y);
        if (v !== null) set(X, Y, tone(v, X, Y));
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / w * 1.4 - 0.7, (ly - y) / h * 1.4 - 0.7));
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) =>
      val(c, lx, ly, X, Y, (lx - x) / Math.max(1, w - 1) * 1.8 - 0.9, 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25;
    area(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, X, Y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, lx, ly, X, Y, nx, ny);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y, (x - a) / (e - a || 1) * 1.4 - 0.7, (y - b) / (f - b || 1) * 1.4 - 0.7) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1) + 0.3, n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y, X, Y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      return best >= 0.25 ? null : val(c, x, y, X, Y, nx, ny);
    });
  }
  function stamp(X, Y, w, v) {
    const o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X - o + i, Y - o + j, v);
  }
  function seg(a, b, fn) {
    const x0 = dv(a[0]), y0 = dv(a[1]), x1 = dv(b[0]), y1 = dv(b[1]);
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  // 画素幅 w の線。c は 0=黒 / 1=白 / 中間=網点
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(fwd(x0, y0), fwd(x1, y1), (X, Y) => stamp(X, Y, w, tone(c, X, Y)));
  }
  function dot(x, y, c, w = 2) {
    const p = fwd(x, y), X = dv(p[0]), Y = dv(p[1]);
    stamp(X, Y, w, tone(c, X, Y));
  }
  // 部品ごとに黒い主線をつけて重ねる
  function layer(fn, ow = 2, oc = 0) {
    const prev = g, pbox = box;
    const L = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    depth++;
    g = L;
    const b = box = [S, S, -1, -1];
    fn();
    depth--;
    g = prev;
    box = pbox;
    const edge = [];
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!L[i]) continue;
        set(x, y, L[i]);
        if (ow && (!L[i - 1] || !L[i + 1] || !L[i - S] || !L[i + S])) edge.push(x, y);
      }
    }
    for (let k = 0; k < edge.length; k += 2) {
      for (let dy = -ow; dy <= ow; dy++) {
        for (let dx = -ow; dx <= ow; dx++) {
          if (dx * dx + dy * dy > ow * ow + 0.5) continue;
          const X = edge[k] + dx, Y = edge[k + 1] + dy;
          if (!L[Y * S + X]) set(X, Y, oc + 1);
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
  }
  // 最前面の光と効果線
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  function spark(x, y, r) {
    if (r < 0.4) return;
    post.push(() => {
      const X = dv(x), Y = dv(y), a = Math.round(r * K) + 1;
      for (let i = -a - 1; i <= a + 1; i++) {
        const w = Math.abs(i) < 3 ? 2 : 1;
        for (let j = -w; j <= w; j++) { mark(X + i, Y + j, BK); mark(X + j, Y + i, BK); }
      }
      for (let i = -a; i <= a; i++) { mark(X + i, Y, WH); mark(X, Y + i, WH); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X + i, Y + j, WH);
    });
  }
  // 白ふちのある黒い効果線
  function tick(x0, y0, x1, y1) {
    post.push(() => {
      seg([x0, y0], [x1, y1], (X, Y) => {
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if (out[(Y + j) * S + X + i] !== BK) mark(X + i, Y + j, WH);
      });
      seg([x0, y0], [x1, y1], (X, Y) => { mark(X, Y, BK); mark(X + 1, Y, BK); mark(X, Y + 1, BK); mark(X + 1, Y + 1, BK); });
    });
  }
  // 黒ふちの白い粒（r は画素）
  function bead(x, y, r = 2) {
    post.push(() => {
      const X = dv(x), Y = dv(y);
      for (let j = -r - 1; j <= r + 1; j++) {
        for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + 1) mark(X + i, Y + j, WH);
          else if (d <= (r + 1.3) * (r + 1.3)) mark(X + i, Y + j, BK);
        }
      }
    });
  }
  const grain = (a, b, gap = 6, wave = 1.6) => (x, y) => {
    const v = y + Math.sin(x * 0.23 + Math.floor(y / gap) * 2) * wave;
    return ((v % gap) + gap) % gap < 0.75 ? b : a;
  };
  function render(f) {
    base.fill(0);
    post.length = 0;
    g = base;
    box = null;
    T = null;
    depth = 0;
    scene(f);
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 2 ? WH : base[i] ? BK : 0;
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2)) out[i] = BK;
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }

  const scene = f => {
    const t = (f + 20) % 48;
    const M = [0.15, 0.95];
    layer(() => { path([[20, 42], [12, 62]], 1.8, M); path([[48, 42], [56, 62]], 1.8, M); }, 2);
    layer(() => path([[16, 54], [52, 54]], 1.2, M), 2);
    layer(() => path([[34, 40], [34, 54]], 2.2, M), 2);
    layer(() => ell(34, 54, 3.5, 3.5, [0.0, 0.6]), 2);
    dot(33, 53, 1, 2);
    layer(() => poly([[12, 7], [58, 7], [63, 44], [7, 44]], (x, y) => (x > 56 + y / 10 ? 0.7 : 1)), 3);
    layer(() => rect(6, 44, 58, 4, (x, y) => (y < 45 ? 0.9 : grain(0.4, 0.05, 2.4, 0.5)(x, y))), 3);
    // 青焼き図面（黒地に白線）
    layer(() => poly([[15, 10], [54, 10], [57, 41], [13, 41]], 0.08), 2);
    for (let x = 19; x < 54; x += 7) line(x, 11, x - 1, 40, 0.32, 1);
    for (let y = 17; y < 40; y += 7) line(15, y, 55, y, 0.32, 1);
    line(20, 14, 34, 14, 1); line(20, 14, 19, 26, 1); line(34, 14, 34, 26, 1); line(19, 26, 34, 26, 1);
    line(27, 14, 27, 20, 1, 1); line(19, 20, 27, 20, 1, 1);
    for (let a = 0; a < TAU; a += 0.1) dot(45 + 6 * Math.cos(a), 19 + 6 * Math.sin(a), 1, 1);
    line(37, 19, 53, 19, 1, 1); line(45, 11, 45, 27, 1, 1);
    const slide = sm(t, 0, 14) - sm(t, 40, 48);
    const ry = Math.round(24 + 9 * slide);
    const draw = sm(t, 16, 34);
    const hold = t < 42;
    const lx = 19 + 32 * draw;
    if (draw > 0 && hold) line(19, 31.5, lx, 31.5, 1, 3);
    if (t >= 34 && hold) { line(19, 36.5, 40, 36.5, 1); line(19, 34.5, 19, 38.5, 1); line(40, 34.5, 40, 38.5, 1); }
    layer(() => rect(9, ry, 52, 6, (x, y) => (y < ry + 1.4 ? 1 : y > ry + 4 ? 0.35 : 0.78)), 2);
    for (let x = 13; x < 57; x += 3) line(x, ry + 1, x, ry + (x % 9 === 4 ? 3.6 : 2.4), 0, 1);
    layer(() => rect(7, ry - 3, 5, 11, [0.05, 0.6]), 2);
    const rest = t < 14 || t >= 36;
    const tx = rest ? 52 : lx, ty = rest ? 25 : 31;
    layer(() => path([[tx + 2, ty - 3], [tx + 7, ty - 12]], 1.8, [0.0, 0.6]), 2, 1);
    layer(() => path([[tx, ty], [tx + 2, ty - 3]], [0.4, 1.4], 0.9), 2);
    if (!rest && draw < 1 && f % 4 < 2) { bead(lx + 1.5, 33.5, 1); bead(lx + 3, 35, 1); }
    if (t >= 35 && t < 41) spark(51, 31.5, Math.min(3, t - 35, 40 - t));
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return drafting_table_mono;
}
]);
