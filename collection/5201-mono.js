window.pixelBatch("5201-mono",[
function(){
const neti_pot_mono = (() => {
  // 鼻うがいポット　1bit 12fps 48コマ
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
    const W = [0.45, 1.25];
    const t = (f + 14) % 48;
    const tilt = sm(t, 0, 10) - sm(t, 36, 46);
    rot(-0.08 - 0.32 * tilt, 40, 34);
    layer(() => path([[50, 27], [56, 25], [59, 31], [57, 38], [50, 41]], 2.8, W), 3);
    layer(() => path([[36, 40], [27, 37], [20, 30], [13, 25]], [4.6, 2], W), 3);
    layer(() => { ell(41, 46, 9, 3, [0.2, 0.8]); ell(41, 34, 15, 13, W); }, 3);
    // 藍の帯模様
    const band = x => 35 + 2.4 * Math.sin((x - 27) / 28 * Math.PI);
    for (let x = 27; x < 55; x += 1) {
      line(x, band(x), x + 1, band(x + 1), 0, 3);
      line(x, band(x) + 2.4, x + 1, band(x + 1) + 2.4, 0, 1);
    }
    for (let x = 31; x <= 49; x += 6) {
      const y = band(x) + 5;
      poly([[x, y - 1.6], [x + 1.8, y + 0.4], [x, y + 2.4], [x - 1.8, y + 0.4]], 0);
      dot(x, y + 0.4, 1, 1);
    }
    layer(() => ell(41, 21.5, 9.5, 3.4, [0.6, 1.2]));
    ell(41, 21.5, 7, 2, 0);
    ell(41, 22.4, 5.5, 1, 0.6);
    line(29, 31, 33, 25, 1, 3);
    dot(28.5, 34, 1, 3);
    const tip = fwd(12, 24.5);
    rot();
    const flow = sm(t, 7, 12) - sm(t, 36, 42);
    if (flow > 0.05) {
      const x0 = tip[0] - 1, y0 = tip[1] + 1, H = 59 - y0;
      const head = t < 20 ? sm(t, 7, 13) : 1;
      const start = t > 36 ? sm(t, 36, 42) : 0;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const u = start + (head - start) * i / 10;
        pts.push([x0 - 5.5 * Math.sqrt(u), y0 + H * u]);
      }
      layer(() => {
        path(pts, [1.5 * flow + 0.3, 1.1], (x, y) => ((y * 1.2 - f * 1.5 + x) % 5 + 5) % 5 < 1.6 ? 1 : 0.5);
        }, 1);
    }
    if (flow > 0.5) {
      const w = 6 + (f % 6 > 2 ? 1 : 0);
      layer(() => ell(tip[0] - 3, 60, w, 1.8, 0.75));
      line(tip[0] - 6, 59.5, tip[0] - 2, 59.5, 1, 2);
      for (let i = 0; i < 4; i++) {
        const u = ((f + i * 3) % 12) / 12, dir = i % 2 ? 1 : -1;
        bead(tip[0] - 3 + dir * (3 + (i > 1 ? 7 : 4.5) * u), 59 - 9 * Math.sin(u * Math.PI), u < 0.7 ? 2 : 1);
      }
    } else {
      const u = (f % 12) / 12;
      bead(tip[0] - 1, tip[1] + 3 + 12 * u * u, 2);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return neti_pot_mono;
},
function(){
const dental_tray_mono = (() => {
  // 歯型取りのトレー　1bit 12fps 48コマ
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
    const M = [0.12, 1.15];
    const down = sm(f, 10, 18) - sm(f, 26, 34);
    const press = f >= 17 && f < 28 ? 1 : 0;
    const U = (cy, rx, ry) => {
      const p = [[34 - rx - 1, cy - 4]];
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI - Math.PI * i / 8;
        p.push([34 + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
      p.push([34 + rx + 1, cy - 4]);
      return p;
    };
    const spot = (cy, i) => {
      const a = Math.PI - Math.PI * (i + 0.15) / 8.3;
      return [34 + 21 * Math.cos(a), cy + 14 * Math.sin(a)];
    };
    // 下のトレーは状態ごとに一度だけ描いて使い回す
    const print = f >= 26 || f < 12;
    const lower = scene.lower || (scene.lower = []);
    const key = press * 2 + (print ? 1 : 0);
    if (lower[key]) base.set(lower[key]);
    else {
      layer(() => { path([[34, 54], [34, 60]], 4, M); ell(34, 59.5, 6.5, 2.8, M); }, 3);
      for (const x of [31.5, 34, 36.5]) dot(x, 59.5, 0, 2);
      layer(() => path(U(41, 22, 15), 7.2, M), 3);
      // 銀皿の光
      for (let i = 1; i < 7; i++) {
        const a = Math.PI - Math.PI * i / 12, b = Math.PI - Math.PI * (i + 0.7) / 12;
        line(34 + 27 * Math.cos(a), 41 + 20 * Math.sin(a), 34 + 27 * Math.cos(b), 41 + 20 * Math.sin(b), 1, 2);
      }
      layer(() => path(U(40, 21.5, 14.5), 4.6 + press * 0.8, [0.45, 0.78]));
      if (print) {
        for (let i = 0; i < 9; i++) {
          const [x, y] = spot(39.5, i);
          const w = i >= 3 && i <= 5 ? 1.7 : 2.2;
          ell(x, y, w + 0.3, 2.5, 0);
          ell(x + 0.4, y + 0.6, w - 0.9, 1.2, 0.3);
          line(x - 1.4, y + 3.4, x + 1.4, y + 3.4, 1, 2);
        }
      }
      lower[key] = base.slice();
    }
    const oy = 12 + down * 26;
    layer(() => path(U(oy + 0.5, 21, 13), 4.3, [0.15, 0.6]), 3);
    for (let i = 0; i < 9; i++) {
      const [x, y] = spot(oy + 1.5, i);
      const front = i >= 3 && i <= 5;
      layer(() => ell(x, y, front ? 2.3 : 2.9, front ? 3.6 : 3, [0.6, 1.3]));
    }
    if (f >= 17 && f < 23) {
      const r = (f - 17) >> 1;
      for (const [x, y, d] of [[6, 37, -1], [61, 37, 1], [9, 52, -1], [58, 52, 1]]) tick(x + d * r, y + r, x + d * (r + 2), y + r + 1.5);
    }
    if (f >= 34 && f < 46) spark(52, 45, Math.min(3, (f - 34) >> 1, (45 - f) >> 1));
    if (f < 9) spark(13, 44, Math.min(3, f >> 1, (8 - f) >> 1));
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return dental_tray_mono;
},
function(){
const fetal_doppler_mono = (() => {
  // 胎児心音の聴取器　1bit 12fps 48コマ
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
    const beat = f % 12;
    const thump = beat < 3 ? 1 : 0;
    // お腹の曲線
    layer(() => poly([[5, 62], [5, 50], [9, 41], [16, 35], [25, 32], [35, 34], [43, 40], [48, 48], [50, 62]], (x, y) =>
      1.08 - Math.hypot(x - 21, y - 40) / 48), 3);
    ell(22, 50.5, 2, 1.2, 0);
    line(24, 53, 25, 58, 0.25, 1);
    layer(() => {
      poly([[5, 57], [20, 60], [36, 59], [50, 55], [50, 62], [5, 62]], (x, y) => ((x + y * 1.5) % 5 < 1.6 ? 1 : 0.15));
    });
    const sway = Math.sin(f / 48 * TAU * 2);
    layer(() => path([[44, 30], [50, 37 + sway], [56, 40 + sway], [60, 36], [57, 30], [54, 27]], 1.2, 0.3));
    layer(() => poly([[44, 5], [60, 5], [62, 7], [62, 27], [60, 29], [44, 29], [42, 27], [42, 7]], (x, y) =>
      x < 44 || y < 7 ? 1 : x > 59 || y > 26 ? 0.45 : 0.85), 3);
    layer(() => rect(45, 8, 14, 11, 0));
    const heart = thump
      ? ["..###.###..", ".#########.", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."]
      : ["...........", "...##.##...", "..#######..", "..#######..", "...#####...", "....###....", ".....#....."];
    heart.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") rect(46 + i, 10 + j, 1, 1, 1);
    });
    dot(49, 11.5, 0, 2);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) dot(46 + i * 2.4, 22.5 + j * 2.6, 0, 2);
    layer(() => ell(56, 23.5, 2.6, 2.6, [0.1, 0.8]));
    const push = thump ? 1 : 0;
    rot(0.7, 39, 35, -push, push);
    layer(() => {
      cyl(35, 22, 9, 11, [0.35, 1.2]);
      rect(35, 27, 9, 2, 0);
      ell(39.5, 34, 7.5, 3.8, [0.3, 1.1]);
      line(33, 33, 39, 31.5, 1, 2);
    }, 3);
    rect(33, 35.5, 13, 1.4, 0);
    rot();
    for (let k = 0; k < 2; k++) {
      const r = 7 + ((beat + k * 6) % 12) * 1.2;
      if (r > 18) continue;
      for (let a = 2.7; a < 4.3; a += 0.36) tick(35 + r * Math.cos(a), 39 + r * Math.sin(a), 35 + r * Math.cos(a + 0.2), 39 + r * Math.sin(a + 0.2));
    }
    const wave = [0, 0, 0, -1, 0, 2, -7, 4, 0, 0, -2, -2];
    for (let x = 5; x < 36; x++) tick(x, 15 + wave[(x + f) % 12], x + 1, 15 + wave[(x + 1 + f) % 12]);
    bead(36, 15 + wave[(36 + f) % 12], 2);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return fetal_doppler_mono;
},
function(){
const thyroid_gland_mono = (() => {
  // 甲状腺　1bit 12fps 48コマ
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
    const p = Math.sin(f / 48 * TAU * 2);
    layer(() => { cyl(27, 17, 15, 43, [0.4, 1.15]); ell(34, 59, 7, 3, 0.6); }, 3);
    for (let y = 46; y <= 58; y += 5) {
      const pts = [];
      for (let x = 27; x <= 41; x += 2) pts.push([x, y + 1.6 * Math.sin((x - 27) / 14 * Math.PI)]);
      layer(() => path(pts, 1.1, [0.9, 1.3]), 2);
    }
    layer(() => poly([[24, 7], [30, 6], [34, 10], [38, 6], [44, 7], [42, 17], [40, 22], [28, 22], [26, 17]], (x, y) =>
      1.25 - Math.abs(x - 30) / 18 - (y - 6) / 45), 3);
    line(34, 11, 34, 20, 0, 1);
    line(28, 23.5, 40, 23.5, 0, 2);
    ell(34, 4.8, 8, 1.6, 0.7);
    for (const s of [-1, 1]) {
      const k = 1 + 0.07 * p;
      const X = d => 34 + s * d * k;
      const Y = v => 37 + (v - 37) * k;
      layer(() => {
        poly([[X(3), Y(36)], [X(7), Y(26)], [X(13), Y(16)], [X(18), Y(15)], [X(22), Y(20)], [X(24), Y(29)], [X(23), Y(40)],
          [X(19), Y(48)], [X(13), Y(53)], [X(8), Y(50)], [X(5), Y(44)], [X(2), Y(42)]], (x, y) => {
          const nx = (x - X(13)) / 13, ny = (y - Y(33)) / 20;
          return 0.55 - 0.22 * nx - 0.3 * ny - 0.3 * (nx * nx + ny * ny);
        });
      }, 3);
      line(X(15), Y(18), X(14), Y(26), 0, 2);
      line(X(14), Y(26), X(9), Y(33), 0, 2);
      line(X(14), Y(26), X(18), Y(32), 0, 2);
      line(X(9), Y(33), X(9), Y(38), 0, 1);
      for (const [dx, y] of [[18, 25], [11, 41], [17, 42], [13, 48], [20, 36]]) {
        line(X(dx - 1), Y(y), X(dx + 1), Y(y - 0.6), 1, 2);
        line(X(dx - 1), Y(y + 2), X(dx + 1), Y(y + 1.6), 0, 2);
      }
      ell(X(17) - (s > 0 ? 2 : 0), Y(20), 1.5, 2, 1);
    }
    layer(() => path([[28, 39], [34, 41], [40, 39]], 3.4 + 0.4 * p, [0.1, 0.75]), 2);
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 14) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const a = [-0.9, -0.35, 0.15, 0.65, 1.0][i >> 1];
      const x = 34 + side * (19 + 10 * u * Math.cos(a)), y = 35 + (12 + 14 * u) * Math.sin(a) * 1.3;
      if (u < 0.3) spark(x, y, 1);
      else if (u < 0.75) spark(x, y, u > 0.55 ? 1.2 : 2);
      else bead(x, y, 1);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return thyroid_gland_mono;
},
function(){
const dreadlocks_mono = (() => {
  // 束ねたドレッドヘア　1bit 12fps 48コマ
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
    const H = [0.0, 0.6];
    const swing = Math.sin(f / 48 * TAU * 2);
    const lock = (x0, y0, x1, y1, r, lag, beads) => {
      const s = Math.sin(f / 48 * TAU * 2 - lag);
      const hop = Math.abs(Math.cos(f / 48 * TAU * 2 - lag)) * 1.6;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const bow = Math.sin(u * Math.PI) * (x1 - x0) * 0.22;
        pts.push([x0 + (x1 - x0) * u + bow + s * 4.2 * u * u, y0 + (y1 - y0) * u - hop * u * u]);
      }
      layer(() => {
        path(pts, [r, r - 0.7], H);
        for (let i = 1; i < 8; i++) {
          const [x, y] = pts[i];
          line(x - r + 1.2, y - 1.8, x, y + 0.2, 1, 1);
          line(x, y + 0.2, x + r - 1.6, y + 1.2, 0, 2);
          dot(x - 1.4, y - 2.2, 1, 2);
        }
      }, 3);
      for (const [i, kind] of beads) {
        const [x, y] = pts[i];
        layer(() => {
          ell(x, y, r + 0.6, 2.9, kind === 1 ? [0.5, 1.2] : kind === 2 ? [0.2, 0.8] : [0.75, 1.4]);
          if (kind === 3) { line(x - r, y - 1, x + r, y - 1, 0, 2); line(x - r, y + 1.2, x + r, y + 1.2, 0, 2); }
        });
        dot(x - 1.6, y - 1.2, 1, 2);
      }
    };
    lock(27, 22, 11, 48, 4.2, 0.9, [[6, 1]]);
    lock(41, 22, 57, 48, 4.2, 0.9, [[5, 2]]);
    lock(30, 23, 22, 55, 4.6, 0.6, [[5, 3], [7, 1]]);
    lock(38, 23, 46, 55, 4.6, 0.6, [[4, 1]]);
    lock(34, 24, 34, 59, 5, 0.3, [[6, 2]]);
    layer(() => ell(34 + swing, 12, 12, 8.5, H), 3);
    for (let k = -2; k <= 2; k++) {
      line(34 + swing + k * 4, 6 + Math.abs(k), 34 + swing + k * 3, 12, k < 1 ? 1 : 0.5, 1);
      line(34 + swing + k * 3, 12, 34 + swing + k * 2.2, 18, 0, 2);
      dot(33 + swing + k * 4, 7 + Math.abs(k), 1, 2);
    }
    for (let i = 0; i < 3; i++) {
      layer(() => path([[24 + i * 0.5, 18 + i * 3.3], [34, 19.5 + i * 3.3], [44 - i * 0.5, 18 + i * 3.3]], 1.1,
        i === 1 ? ((x, y) => (Math.floor(x / 2) % 2 ? 1 : 0.2)) : 0.92), 2);
    }
    layer(() => path([[43, 21], [48 + swing * 2, 27], [49 + swing * 3, 32]], 0.6, 1));
    layer(() => ell(49 + swing * 3, 34, 2.6, 2.6, [0.4, 1.2]));
    const hit = f % 12;
    if (hit < 5) {
      const s = swing > 0 || (f % 24) < 12 ? 1 : -1;
      const x = 34 + s * 25, y = 36;
      const d = hit > 2 ? 1 : 0;
      for (let k = -1; k <= 1; k++) tick(x + s * d, y + k * 5, x + s * (d + 3), y + k * 6.5);
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return dreadlocks_mono;
},
function(){
const shush_finger_mono = (() => {
  // しーっの人差し指　1bit 12fps 48コマ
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
    const SK = [0.55, 1.2];
    const H = [0.0, 0.45];
    const near = sm(f, 4, 12) - sm(f, 34, 44);
    const wink = f >= 14 && f < 32;
    const bob = Math.round(near);
    layer(() => ell(34, 30.5, 27, 25.5, H), 3);
    layer(() => { ell(9.5, 34, 4, 5.5, SK); ell(58.5, 34, 4, 5.5, SK); });
    layer(() => ell(34, 33, 23, 24, (x, y) => 1.3 - Math.max(0, Math.hypot(x - 29, y - 30) - 16) / 16));
    layer(() => poly([[9, 30], [8, 18], [16, 8], [28, 4], [44, 5], [55, 12], [60, 26], [59, 32], [53, 22], [49, 17], [46, 22], [42, 15], [36, 20], [30, 14], [23, 21], [19, 17], [14, 26], [11, 33]], (x, y) =>
      0.5 - Math.hypot(x - 24, y - 8) / 50));
    line(17, 12, 26, 7, 1, 2); line(29, 6.5, 36, 6.5, 1, 2); line(44, 8, 50, 12, 1, 1);
    line(17, 24, 25, 22 + bob, 0, 3);
    line(43, 22 + bob, 51, 24, 0, 3);
    const eye = x => {
      ell(x, 31, 3.6, 4.6, 0);
      ell(x - 1.2, 29, 1.2, 1.4, 1);
      dot(x + 1.6, 33, 1, 2);
      line(x - 4, 25.6, x + 3.5, 25.6, 0, 2);
    };
    eye(22);
    if (wink) {
      line(42, 30, 45.5, 33, 0, 3); line(45.5, 33, 50, 30, 0, 3); line(49, 31, 51.5, 28.5, 0, 2);
      if (f < 22) spark(57, 23, Math.min(3, (f - 14) >> 1, (21 - f) >> 1));
    } else eye(46);
    for (const x of [16, 52]) {
      for (let i = -1; i <= 1; i++) line(x + i * 2.4 - 0.6, 40.5, x + i * 2.4 + 0.8, 37.8, 0.15, 1);
    }
    layer(() => ell(34, 43, 6.5 - near, 4.4, [0.15, 0.75]));
    line(29, 43, 39, 43, 0, 2);
    dot(31.5, 41, 1, 3);
    const y = 60 - 4 - near * 2.5;
    const dy = Math.round(y - 56);
    layer(() => path([[36, 57 + dy], [37, 54 + dy]], 6.8, SK), 3);
    layer(() => path([[34, 53 + dy], [34, 38 + dy]], [3.9, 3.3], SK), 3);
    layer(() => ell(34, 37.8 + dy, 1.6, 2.2, 1), 1);
    line(32, 46 + dy, 36, 46 + dy, 0, 1);
    line(32, 48 + dy, 35, 48 + dy, 0, 1);
    for (let i = 0; i < 3; i++) {
      layer(() => path([[38, 52 + dy + i * 3.6], [45 - i, 52 + dy + i * 3.6]], 2.1, [0.45, 1.15]), 2);
    }
    layer(() => path([[28, 58 + dy], [33, 54 + dy], [39, 56 + dy]], [3.2, 2.6], SK), 2);
    if (near > 0.4) {
      const k = (f % 8) >> 1;
      for (let i = 0; i < 3; i++) {
        const vy = (i - 1) * 4.5, x0 = 24 - k * 2;
        tick(x0, 45 + vy, x0 - 4, 45 + vy + (i - 1) * 2);
      }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return shush_finger_mono;
},
function(){
const forked_tongue_mono = (() => {
  // 二又の蛇の舌　1bit 12fps 48コマ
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
    const G = [0.12, 0.85];
    const c = (f + 7) % 24;
    const out = c < 18 ? sm(c, 0, 4) * (1 - sm(c, 14, 18)) : 0;
    const ext = 0.25 + 0.75 * (f % 48 < 24 ? out : out * 0.9);
    const wob = Math.sin(f * TAU / 4) * 2.6 * out;
    const gape = Math.round(out);
    layer(() => path([[50, 30], [55, 40], [52, 51], [42, 56], [30, 57]], [10, 6], G), 3);
    layer(() => path([[48, 42], [47, 50], [40, 54], [31, 56]], [3.4, 2.4], [0.75, 1.25]), 1);
    for (let x = 33; x <= 46; x += 4) line(x, 53 - (x - 33) / 5, x + 1, 59 - (x - 33) / 3, 0, 1);
    for (const [x, y] of [[55, 34], [58, 41], [56, 48], [52, 55], [46, 60], [37, 61]]) {
      line(x - 1.5, y - 1, x, y + 0.5, 0, 2); line(x, y + 0.5, x + 1.5, y - 1, 0, 2);
    }
    layer(() => poly([[18, 33], [46, 30], [48, 40], [22, 45 + gape]], 0));
    layer(() => poly([[21, 43 + gape], [30, 42 + gape], [40, 39], [50, 34], [53, 42], [46, 48], [34, 50 + gape], [25, 48 + gape]], (x, y) =>
      y > 45 + gape ? 1.3 - x / 80 : 0.85 - x / 110), 3);
    line(22, 43 + gape, 30, 42 + gape, 1, 2);
    line(30, 42 + gape, 42, 38, 1, 2);
    const x0 = 42, y0 = 38, fork = 40 - 35 * ext - 3;
    const bx = Math.max(12, fork + 7);
    const by = 39 + wob * 0.5;
    layer(() => {
      path([[x0, y0], [30, 39], [bx, by]], [2.6, 1.8], 0.55);
      path([[bx, by - 0.5], [bx - 4, by - 2], [bx - 8, by - 5 + wob]], [1.5, 0.6], 0.55);
      path([[bx, by + 0.5], [bx - 4, by + 2], [bx - 8, by + 5 + wob]], [1.5, 0.6], 0.55);
    }, 2);
    line(bx + 1, by - 0.5, 35, 38.6, 1, 2);
    layer(() => poly([[15, 29], [17, 23], [24, 19], [32, 17], [38, 11], [48, 9], [57, 13], [62, 22], [61, 32], [54, 37], [46, 34], [38, 33], [26, 35], [18, 34]], (x, y) =>
      1.12 - Math.hypot(x - 32, y - 12) / 40), 3);
    line(18, 33, 26, 33.5, 1, 2); line(26, 33.5, 40, 31.8, 1, 2);
    for (const [x, y] of [[40, 14], [46, 13], [52, 16], [46, 18], [56, 22], [51, 27], [56, 30], [45, 29], [30, 21]]) {
      line(x - 1.6, y, x, y + 1.4, 0, 2); line(x, y + 1.4, x + 1.6, y, 0, 2); dot(x, y - 1, 1, 1);
    }
    for (const x of [20, 27]) layer(() => poly([[x, 34], [x + 3.5, 34], [x + 1.2, 39.5]], 1));
    layer(() => ell(37, 21.5, 5.5, 5, 1), 3);
    line(29, 15, 42, 14.5, 0, 3);
    if (f >= 34 && f < 36) {
      ell(37, 21.5, 5.5, 5, 0.5);
      line(32, 22, 42, 22, 0, 2);
    } else {
      ell(37, 21.5, 1.4, 4.4, 0);
      dot(35.6, 19.5, 1, 2);
    }
    ell(19.5, 25.5, 1.1, 0.9, 0);
    line(21, 21, 25, 19.5, 1, 2);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return forked_tongue_mono;
},
function(){
const luminol_glow_mono = (() => {
  // ルミノール発光実験　1bit 12fps 48コマ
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
    const half = y => (y < 29 ? 6.5 : 6.5 + (y - 29) * 0.66);
    const body = [[27, 19], [39, 19], [39, 29], [59, 56], [57, 60], [53, 62], [13, 62], [9, 60], [7, 56], [27, 29]];
    layer(() => poly(body, (x, y) => (x < 33 - half(y) * 0.6 ? 0.22 : x > 33 + half(y) * 0.6 ? 0 : 0.07)), 3);
    const top = 34 + Math.round(Math.sin(ph * 2));
    area(8, top, 58, 60, (x, y) => {
      if (Math.abs(x - 33) > half(y) - 3) return null;
      const dx = x - 33, dy = (y - 50) * 1.45;
      const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const s = Math.sin(a * 2 + r * 0.42 - ph * 4);
      let v = 0.34 + 0.55 * s + 0.6 * (1 - r / 17);
      if (y < top + 0.6) v = 1;
      return v;
    });
    line(28.6, 22, 28.6, 29, 1, 2);
    line(27.5, 31, 12, 54, 1, 2);
    dot(11, 57, 1, 3);
    for (let y = 42; y <= 56; y += 7) line(33 + half(y) - 6, y, 33 + half(y) - 3, y, 1, 2);
    layer(() => ell(33, 19, 9, 2.6, 0.75));
    ell(33, 19, 6.5, 1.4, 0);
    rot(-0.95, 49, 9);
    layer(() => {
      cyl(45, 1, 9, 17, [0.8, 1.3]);
      ell(49, 1.5, 4, 2.5, 0.85);
      rect(46, 8, 7, 10, 0.45);
      rect(46, 8, 7, 1, 0);
      line(47, 3, 47, 16, 1, 2);
      ell(49, 18, 5.5, 1.6, 1);
    }, 3);
    const tip = fwd(46, 18);
    rot();
    layer(() => {
      path([[tip[0], tip[1] + 1], [35.5, 14], [33, 20]], 1.1, 0.82);
      for (let i = 0; i < 3; i++) {
        const u = ((f + i * 4) % 12) / 12;
        dot(tip[0] + (33 - tip[0]) * u, tip[1] + 1 + (19 - tip[1]) * u * u, 1, 3);
      }
    });
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 33 + s * (9 + 17 * u + 2 * Math.sin(ph * 3 + i));
      const y = 19 - 9 * Math.sin(u * Math.PI) + 16 * u * u + (i % 3) * 2;
      if (i % 3 === 0) spark(x, y, u < 0.6 ? 2 : 1);
      else bead(x, y, u < 0.7 ? 2 : 1);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((f + i * 10) % 24) / 24;
      const x = 24 + i * 4.6 + Math.sin(u * TAU) * 2, y = 58 - u * 20;
      if (y > top + 2) { dot(x, y, 1, 3); }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return luminol_glow_mono;
},
function(){
const newton_disc_mono = (() => {
  // ニュートンの色円盤　1bit 12fps 48コマ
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
    const u = f / 48;
    const speed = (1 - Math.cos(u * TAU)) / 2;
    const ang = TAU * 3 * (u - Math.sin(u * TAU) / TAU) + 0.25;
    const blur = Math.round(sm(speed, 0.25, 0.95) * 4);
    const fills = [
      () => 0,
      () => 0.75,
      () => 1,
      (x, y, X, Y) => ((X + Y) % 6 < 3 ? 0 : 1),
      () => 0.5,
      (x, y, X, Y) => (X % 5 < 2 && Y % 5 < 2 ? 1 : 0.06),
      (x, y, X, Y) => (Y % 4 < 2 ? 0.1 : 0.9)
    ];
    const tones = [0, 0.75, 1, 0.5, 0.5, 0.15, 0.45];
    layer(() => cyl(30, 40, 9, 18, [0.1, 1]), 3);
    layer(() => poly([[15, 56], [53, 56], [57, 60], [57, 63], [11, 63], [11, 60]], (x, y) => (y < 58 ? 0.9 : grain(0.55, 0.1, 3, 0.6)(x, y))), 2);
    layer(() => ell(34, 27, 25, 25, [0.15, 1.1]), 3);
    layer(() => ell(34, 27, 21.8, 21.8, (x, y, X, Y) => {
      const dx = x - 34, dy = y - 27, r = Math.hypot(dx, dy);
      let a = (Math.atan2(dy, dx) - ang) / TAU * 7;
      a = ((a % 7) + 7) % 7;
      const i = Math.floor(a);
      if (blur < 2) return (a - i) * r < 0.9 ? (i % 2 ? 0 : 1) : fills[i](x, y, X, Y);
      const k = blur === 2 ? 0.35 : blur === 3 ? 0.65 : 0.92;
      if (blur === 4 && (r + 0.5) % 6 < 0.8) return 0.7;
      return tones[i] + (1 - tones[i]) * k;
    }), 2);
    layer(() => ell(34, 27, 4.5, 4.5, [0.1, 1]), 2);
    dot(33.4, 26.4, 1, 3);
    for (let a = 3.5; a <= 4.5; a += 0.08) dot(34 + 23.2 * Math.cos(a), 27 + 23.2 * Math.sin(a), 1, 2);
    const h = ang / 3;
    layer(() => ell(48, 53, 6, 6, [0.35, 1.1]), 3);
    line(34, 50, 46, 52, 0, 3);
    const kx = 48 + 6.5 * Math.cos(h * 2), ky = 53 + 6.5 * Math.sin(h * 2);
    layer(() => path([[48, 53], [kx, ky]], 1.3, 0.9));
    layer(() => ell(kx, ky, 2.8, 2.8, [0.0, 0.7]));
    dot(kx - 1, ky - 1, 1, 2);
    dot(48, 53, 0, 3);
    if (speed > 0.55) {
      const k = f % 4;
      for (let a = -0.5; a <= 0.2; a += 0.35) {
        const b = a + k * 0.12;
        tick(34 + 28.5 * Math.cos(b), 27 + 28.5 * Math.sin(b), 34 + 28.5 * Math.cos(b + 0.2), 27 + 28.5 * Math.sin(b + 0.2));
        tick(34 - 28.5 * Math.cos(b), 27 - 28.5 * Math.sin(b), 34 - 28.5 * Math.cos(b + 0.2), 27 - 28.5 * Math.sin(b + 0.2));
      }
    }
    if (speed > 0.9) spark(56, 7, f % 2 + 2);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return newton_disc_mono;
},
function(){
const capillary_tubes_mono = (() => {
  // 毛細管現象の実験　1bit 12fps 48コマ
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
    layer(() => { ell(34, 57, 29, 6.5, [0.35, 1.1]); rect(5, 50, 59, 8, grain(0.85, 0.85)); rect(61, 50, 3, 8, 0.45); }, 3);
    layer(() => ell(34, 50.5, 29, 6, 0.9));
    ell(34, 51, 26, 4.4, 0.35);
    for (let x = 10; x <= 58; x++) {
      const y = 55 + 2.5 * Math.sin((x - 6) / 57 * Math.PI);
      rect(x, y, 1, 2, 0.4);
    }
    const tubes = [[9, 13, 44], [27, 9, 33], [41, 7, 22], [53, 5, 11]];
    tubes.forEach(([x, w, top], i) => {
      const lv = top + Math.round(1.4 * Math.sin(ph * 2 + i * 1.4));
      const mid = x + (w - 1) / 2;
      const curve = lx => { const t = (lx - mid) / ((w - 1) / 2); return lv + 1 - t * t * (w > 8 ? 1.8 : 2.4); };
      layer(() => {
        rect(x, 5, w, 48, 1);
        area(x + 1, lv - 3, x + w - 2, 52, (lx, ly) => (ly >= curve(lx) ? (lx > x + w - 3 ? 0.1 : lx < x + 2.5 && w > 5 ? 0.65 : 0.32) : null));
        for (let k = 1; k < w - 2; k++) line(x + k, curve(x + k), x + k + 1, curve(x + k + 1), 0, 2);
        ell(mid, 5, w / 2 - 0.5, 1.6, 0.6);
        if (w > 5) ell(mid, 5, w / 2 - 2, 0.6, 0);
      }, 2);
      line(x + 2, 9, x + 2, Math.max(9, lv - 5), 0.6, 1);
      const gy = 48 - ((f + i * 12) % 24) / 24 * (48 - lv - 4);
      ell(mid, gy, 0.8, 1.1, 1);
      line(x - 1.2, 53, x + w + 0.2, 53, 1, 2);
      const s = (f + i * 12) % 48;
      spark(x + 2, lv - 1, s < 4 ? 2 : s < 8 ? 1 : 0);
    });
    line(12, 55.5, 18, 57.5, 1, 2);
    line(22, 58.5, 24, 58.5, 1, 2);
    const sx = 8 + (f % 48);
    if (sx < 58) line(sx, 51.5, sx + 2, 51.5, 1, 2);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return capillary_tubes_mono;
}
]);
