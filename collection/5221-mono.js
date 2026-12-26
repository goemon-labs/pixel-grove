window.pixelBatch("5221-mono",[
function(){
const step_stool_mono = (() => {
  // 折りたたみ踏み台　1bit 12fps 48コマ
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
    const R = [0.05, 0.55];
    const t = (f + 4) % 48;
    const o = t < 28 ? 1 : t < 34 ? 1 - sm(t, 27, 34) : t < 38 ? 0 : sm(t, 37, 43);
    const lit = f < 8 ? 0 : f < 16 ? 1 : f < 22 ? 2 : -1;
    const top = [34, 14 - (1 - o) * 4];
    const spread = 4 + 14 * o;
    const floor = 58;
    const legs = (dx, dy, c) => {
      const a = [top[0] - 6 + dx, top[1] + dy], b = [top[0] + 6 + dx, top[1] + dy];
      layer(() => path([b, [34 + spread + dx, floor + dy]], 2.2, c), 2);
      layer(() => path([a, [34 - spread + dx, floor + dy]], 2.4, c), 2);
      layer(() => path([[34 - spread * 0.5 + dx, 40 + dy], [34 + spread * 0.62 + dx, 40 + dy]], 1.1, c), 2);
      for (const x of [34 - spread, 34 + spread]) layer(() => ell(x + dx, floor + dy + 2, 3, 1.8, [0.0, 0.3]), 2);
    };
    legs(8, -4, 0.1);
    const step = (h, n) => {
      const x = top[0] - 6 + (34 - spread - (top[0] - 6)) * h;
      const y = top[1] + (floor - top[1]) * h;
      const w = 4 + 15 * o;
      const rise = (1 - o) * 11;
      const on = lit === n;
      layer(() => {
        poly([[x - 3, y], [x + w, y - rise], [x + w + 8, y - 4 - rise], [x + 5, y - 4]], on ? 1 : 0.7);
        if (!on) for (let i = 2; i < w; i += 3) line(x + i, y - 1 - rise * i / w, x + i + 4, y - 3 - rise * i / w, 0.1, 1);
      }, 2);
      layer(() => poly([[x - 3, y], [x + w, y - rise], [x + w, y + 3 - rise], [x - 3, y + 3]], on ? 0.85 : 0.3), 2);
      if (on) {
        spark(x + w + 10, y - 7, 2 + (f % 4 < 2 ? 1 : 0));
        spark(x - 6, y - 3, 1.4);
      }
    };
    step(0.7, 0);
    step(0.36, 1);
    legs(0, 0, R);
    line(top[0] - 6, top[1] + 4, 34 - spread - 0.6, floor - 2, 1, 1);
    layer(() => poly([[top[0] - 10, top[1] - 1], [top[0] + 7, top[1] - 1], [top[0] + 16, top[1] - 6], [top[0] - 1, top[1] - 6]], lit === 2 ? 1 : 0.75), 2);
    layer(() => {
      poly([[top[0] - 10, top[1] - 1], [top[0] + 7, top[1] - 1], [top[0] + 7, top[1] + 3], [top[0] - 10, top[1] + 3]], lit === 2 ? 0.85 : 0.35);
      poly([[top[0] + 7, top[1] - 1], [top[0] + 16, top[1] - 6], [top[0] + 16, top[1] - 2], [top[0] + 7, top[1] + 3]], 0.12);
    }, 2);
    line(top[0] - 9, top[1] - 0.6, top[0] + 6, top[1] - 0.6, 1, 1);
    layer(() => ell(top[0] - 4, top[1] + 6, 2, 2, [0.4, 1.2]), 2);
    if (lit === 2) { spark(top[0] - 12, top[1] - 6, 2.6); spark(top[0] + 19, top[1] - 8, 2.6); }
    if (t >= 42 || t < 2) {
      const k = t >= 42 ? t - 42 : t + 6;
      for (const s of [-1, 1]) {
        const x = 34 + s * (spread + 6 + k * 0.6);
        tick(x, 60, x + s * 2.4, 58); tick(x, 54, x + s * 2.4, 50);
      }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return step_stool_mono;
},
function(){
const technical_pen_mono = (() => {
  // 製図用の極細ペン　1bit 12fps 48コマ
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
    layer(() => poly([[5, 26], [42, 21], [47, 60], [10, 64]], (x, y) => (x + y > 101 ? 0.82 : 1)), 3);
    layer(() => poly([[40, 60], [47, 60], [46, 53]], 0.45), 2);
    const t = (f + 30) % 48;
    const prog = Math.min(1, t / 40);
    const spiral = u => {
      const a = u * TAU * 2.6, r = 1 + 14.5 * u;
      return [25 + r * Math.cos(a), 43 + r * Math.sin(a) * 0.93];
    };
    const fade = sm(t, 44, 48);
    let prev = spiral(0);
    for (let i = 1; i <= 160; i++) {
      const p = spiral(prog * i / 160);
      if (i / 160 >= fade) line(prev[0], prev[1], p[0], p[1], 0, 2);
      prev = p;
    }
    const lift = sm(t, 40, 44) - sm(t, 45, 48);
    const end = spiral(prog), start = spiral(0);
    const back = sm(t, 41, 48);
    const x = end[0] + (start[0] - end[0]) * back, y = end[1] + (start[1] - end[1]) * back - lift * 3;
    const at = d => [x + d * 0.7, y - d * 0.72];
    layer(() => path([at(0), at(6)], 0.5, 0.9), 2);
    layer(() => path([at(6), at(11)], [1.6, 3], [0.4, 1.2]), 2);
    layer(() => path([at(11), at(15)], 3.4, [0.3, 1.2]), 2);
    layer(() => path([at(15), at(32)], 4.2, [0.0, 0.35]), 3);
    layer(() => path([at(19), at(23)], 4.0, [0.6, 1.3]), 1);
    layer(() => path([at(25), at(26)], 4.0, 0.6), 1);
    layer(() => path([at(32), at(35)], 3.2, [0.3, 1.2]), 2);
    const a = at(16), b = at(18.4), c = at(27), d = at(30);
    line(a[0] - 2, a[1] - 2, b[0] - 2, b[1] - 2, 1, 2);
    line(c[0] - 2, c[1] - 2, d[0] - 2, d[1] - 2, 1, 2);
    const g = at(12);
    line(g[0] - 1.4, g[1] - 1.8, g[0], g[1] - 3.2, 1, 2);
    for (let k = 13; k <= 14; k++) { const q = at(k); line(q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2, 0, 1); }
    spark(at(28)[0] - 4, at(28)[1] - 5, f % 24 < 8 ? [1, 2, 2, 1][(f % 8) >> 1] : 0);
    if (t < 40) { dot(x - 2, y + 1, 0, 2); if (f % 4 < 2) dot(x - 2.4, y - 1.4, 0, 2); }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return technical_pen_mono;
},
function(){
const watoji_book_mono = (() => {
  // 和綴じの帳面　1bit 12fps 48コマ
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
    const tight = f < 20 ? sm(f, 3, 8) - sm(f, 12, 18) : 0;
    layer(() => poly([[10, 22], [52, 17], [60, 56], [18, 62]], 0.2), 3);
    layer(() => poly([[10, 20], [52, 15], [59, 54], [17, 60]], (x, y) => (Math.floor((y - x * 0.13) * 1.2) % 2 ? 1 : 0.35)), 2);
    const C = [[9, 15], [50, 9], [57, 50], [16, 56]];
    // 藍の表紙（麻の葉風の地紋）
    layer(() => poly(C, (x, y) => {
      const u = x - y * 0.16, v = y + x * 0.14;
      const a = ((u + v) % 8 + 8) % 8, b = ((u - v) % 8 + 8) % 8;
      return a < 0.6 || b < 0.6 ? 0.55 : x + y < 40 ? 0.25 : 0.1;
    }), 3);
    line(9.5, 15.4, 49.5, 9.4, 1, 2);
    line(9.5, 15.4, 16.3, 55.5, 0.7, 1);
    // 題簽
    layer(() => poly([[15, 18], [24, 16.6], [28.5, 41], [19.5, 42.4]], 1), 2);
    line(17, 20, 22.5, 19, 0, 1); line(17, 20, 20.5, 40, 0, 1);
    line(22.5, 19, 26.5, 39.5, 0, 1); line(20.5, 40, 26.5, 39.5, 0, 1);
    ell(23.6, 34, 1.6, 1.6, 0.45);
    // 綴じ糸
    const spine = u => [44.5 + 7 * u, 10 + 40.8 * u];
    const edge = u => [50 + 7 * u, 9 + 41 * u];
    const pull = tight * 1.4;
    const stitch = (a, b) => {
      line(a[0], a[1] + 1, b[0], b[1] + 1, 0, 3);
      line(a[0], a[1], b[0], b[1], 1, tight > 0.6 ? 3 : 2);
    };
    const mid = [spine(0.5)[0] - pull, spine(0.5)[1]];
    stitch(spine(0), mid);
    stitch(mid, spine(1));
    for (const u of [0.1, 0.36, 0.64, 0.9]) {
      stitch(spine(u), edge(u));
      const h = spine(u);
      ell(h[0] - pull, h[1], 0.8, 0.8, 0);
    }
    if (tight > 0.8) {
      spark(spine(0.36)[0] - 3, spine(0.36)[1], 2.4);
      spark(edge(0.64)[0] + 3, edge(0.64)[1], 2.4);
    }
    const sw = Math.sin(f / 48 * TAU * 2) * 1.5;
    layer(() => path([spine(1), [53 + sw, 57], [51 + sw * 2, 62]], 0.5, 1), 2);
    // ぱらぱらめくれる頁
    if (f >= 20 && f < 46) {
      for (let k = 2; k >= 0; k--) {
        const u = (f - 20 - k * 4) / 16;
        if (u <= 0 || u >= 1) continue;
        const th = u * Math.PI * 0.55;
        const c = Math.cos(th), s = Math.sin(th);
        const top = [44 - 35 * c, 10 + 5 * c - 5 * s];
        const bot = [51 - 35 * c, 51 + 5 * c - 12 * s];
        layer(() => {
          poly([[44, 10], [(44 + top[0]) / 2, (10 + top[1]) / 2 - 4 * s], top, bot, [(51 + bot[0]) / 2, (51 + bot[1]) / 2 - 5 * s], [51, 51]], (x, y) =>
            (x > 42 - 8 * c ? 0.65 : x < top[0] + 7 ? 1 : 0.88));
          for (let i = 1; i < 5; i++) {
            const v = i / 5.5;
            const x = top[0] + (44 - top[0]) * v, y = top[1] + (10 - top[1]) * v;
            line(x + 1, y + 6 - 4 * s * (1 - v), x + 5, y + 30 - 6 * s * (1 - v), 0.15, 1);
          }
        }, 2);
      }
    }
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return watoji_book_mono;
},
function(){
const wax_tablet_mono = (() => {
  // 蝋板と尖筆　1bit 12fps 48コマ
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
    const M = [0.3, 1.2];
    for (const x of [5, 35]) {
      layer(() => rect(x, 12, 29, 42, (px0, py0) => {
        if (px0 < x + 1 || py0 < 13) return 1;
        if (px0 > x + 26.5 || py0 > 51.5) return 0.3;
        const v = px0 + Math.sin(py0 * 0.2 + x) * 1.2;
        return v % 4.5 < 0.8 ? 0.15 : 0.72;
      }), 3);
      layer(() => rect(x + 4, 16, 21, 34, 0), 2);
      line(x + 5, 49.6, x + 24, 49.6, 1, 1); line(x + 24.6, 17, x + 24.6, 49, 1, 1);
    }
    for (const y of [19, 43]) {
      layer(() => rect(30, y, 9, 4, 0.35), 2);
      dot(31.5, y + 1.6, 1, 2); dot(37, y + 1.6, 1, 2);
    }
    const wavy = (x0, y, len, seed) => {
      let prev = y;
      for (let i = 0; i <= len; i++) {
        const gap = (i + seed) % 7 === 5;
        const yy = y + Math.sin((i + seed) * 1.7) * 1.2;
        if (!gap) line(x0 + i, i ? prev : yy, x0 + i, yy, 1, 2);
        prev = yy;
      }
    };
    for (let i = 0; i < 5; i++) wavy(11, 21 + i * 6, i === 4 ? 9 : 15, i * 3);
    const t = (f + 16) % 48;
    const rows = [22, 29, 36, 43];
    const written = Math.min(4, t / 7);
    const wipe = sm(t, 32, 45);
    const edge = 17 + 33 * wipe;
    for (let i = 0; i < 4; i++) {
      const q = Math.max(0, Math.min(1, written - i));
      if (q <= 0 || (rows[i] < edge - 1 && t >= 32)) continue;
      wavy(40, rows[i], Math.round(q * 14), i * 5 + 1);
    }
    let tx, ty, flat = false;
    if (t < 28) {
      const i = Math.min(3, Math.floor(t / 7));
      const q = (t % 7) / 7;
      tx = 40 + q * 14; ty = rows[i] + Math.sin((q * 14 + i * 5 + 1) * 1.7) * 1.2;
    } else if (t < 32) {
      tx = 54 - (t - 28) * 1.5; ty = 43 - (t - 28) * 6;
    } else if (t < 45) {
      tx = 48 + Math.round(Math.sin(t * TAU / 4) * 4); ty = edge; flat = true;
    } else {
      tx = 46 - (t - 45) * 1.6; ty = 47 - (t - 45) * 8;
    }
    if (flat && wipe > 0.02) for (let x = 41; x <= 57; x += 3) dot(x, ty - 2, 0.5, 1);
    const at = d => [tx + d * 0.55, ty - d * 0.84];
    if (flat) {
      layer(() => path([at(5), at(17)], 1.5, M), 2);
      layer(() => poly([[tx - 5, ty - 1], [tx + 4, ty - 1], [tx + 5, ty - 5], [tx + 1, ty - 7], [tx - 2, ty - 5]], (x, y) => (y > ty - 3 ? 1 : 0.6)), 2);
      layer(() => ell(at(18)[0], at(18)[1], 2, 2, M), 2);
    } else {
      layer(() => path([at(0), at(6)], [0.3, 1.5], 1), 2);
      layer(() => path([at(6), at(16)], 1.5, M), 2);
      layer(() => poly([at(15), [at(18)[0] - 3, at(18)[1] - 2], at(20), [at(17)[0] + 2, at(17)[1] + 1]], 0.8), 2);
      line(at(8)[0] - 0.6, at(8)[1] - 0.6, at(14)[0] - 0.6, at(14)[1] - 0.6, 1, 1);
      if (t < 28 && f % 4 < 2) { bead(tx - 2.4, ty - 1, 1); bead(tx + 2, ty + 2.4, 1); }
    }
    if (t >= 45) spark(52, 23, t - 45 < 2 ? 1.4 : 2.4);
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return wax_tablet_mono;
},
function(){
const library_card_stamp_mono = (() => {
  // 図書の貸出票と日付印　1bit 12fps 48コマ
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
    layer(() => poly([[5, 27], [63, 27], [63, 62], [34, 60], [5, 62]], (x, y) => (y > 58 ? 0.08 : 0.25)), 3);
    layer(() => poly([[8, 29], [60, 29], [60, 59], [34, 57], [8, 59]], (x, y) => (x > 34 && x < 37 ? 0.6 : 0.88)), 2);
    line(34, 30, 34, 56, 0.2, 1);
    for (let y = 34; y < 54; y += 4) line(11, y, 14, y, 0.2, 1);
    const down = sm(f, 30, 38) - sm(f, 39, 46);
    const top = Math.round(14 + 28 * down);
    layer(() => rect(18, top, 33, 59 - top, (x, y) => (x > 48 ? 0.82 : 1)), 3);
    line(19, top + 5, 49, top + 5, 0, 2);
    for (let y = top + 11; y < 56; y += 6) line(19, y, 49, y, 0.3, 1);
    line(28, top + 6, 28, 56, 0, 1); line(39, top + 6, 39, 56, 0, 1);
    for (let x = 24; x < 45; x += 3) rect(x, top + 1.6, 2, 2, 0);
    const mark = (cx, cy, fresh) => {
      if (cy > 40 && down > 0.5) return;
      for (let a = 0; a < TAU; a += 0.09) dot(cx + 4.6 * Math.cos(a), cy + 4.6 * Math.sin(a), 0, fresh ? 3 : 2);
      line(cx - 3.4, cy - 1.4, cx + 3.4, cy - 1.4, 0, 1);
      line(cx - 3.4, cy + 1.8, cx + 3.4, cy + 1.8, 0, 1);
      line(cx - 2, cy + 0.2, cx + 2, cy + 0.2, 0, 2);
    };
    mark(23, top + 14, false);
    if (f >= 14 && f < 39) mark(43.5, top + 14, true);
    // 内ポケット
    layer(() => poly([[14, 42], [23, 42], [28, 46], [40, 46], [45, 42], [54, 42], [52, 61], [16, 61]], (x, y) => (x > 48 ? 0.35 : 0.65)), 3);
    for (let x = 19; x < 50; x += 3) line(x, 57.5, x + 1.2, 57.5, 0, 1);
    line(16, 43.4, 23, 43.4, 1, 1); line(46, 43.4, 52, 43.4, 1, 1);
    // 日付印
    const press = sm(f, 6, 12) - sm(f, 18, 25);
    const hover = Math.sin(f / 48 * TAU * 3) * 1.2 * (1 - press);
    const away = sm(f, 24, 31) - sm(f, 43, 48);
    const x = 43 + 9 * away + 4 * (1 - press) * (1 - away);
    const y = 28 - (1 - press) * 6 + hover - away;
    layer(() => ell(x, y - 15, 5.5, 5, [0.0, 0.75]), 3);
    layer(() => cyl(Math.round(x) - 2, Math.round(y) - 11, 5, 6, [0.1, 0.8]), 2);
    layer(() => rect(Math.round(x) - 6, Math.round(y) - 6, 13, 6, grain(0.6, 0.15, 2.6, 0.5)), 2);
    layer(() => rect(Math.round(x) - 6, Math.round(y), 13, 3, 0.1), 2);
    line(x - 5.5, y - 5.4, x + 5.5, y - 5.4, 1, 1);
    line(x - 2.6, y - 17.4, x - 3.6, y - 15.4, 1, 2);
    if (f >= 12 && f < 17) {
      const k = f - 12;
      for (const s of [-1, 1]) {
        tick(x + s * (8 + k), y + 1, x + s * (10.5 + k), y - 1);
        tick(x + s * (8 + k), y + 5, x + s * (10.5 + k), y + 7);
      }
    }
    if (f >= 20 && f < 28) spark(53, top + 10, Math.min(3, (f - 20) >> 1, (27 - f) >> 1));
  };

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return library_card_stamp_mono;
},
function(){
const rain_gauge_mono = (() => {
  // 雨量観測の転倒ます
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const back = bake(() => {
    // 台座
    ell(34, 58, 24, 5, ball(0.2, 0.95));
    // 白い円筒
    rect(14, 14, 41, 43, cyl(14, 54, 0.25, 1.15), { ol: 2 });
    ell(34, 56, 20.4, 3.5, cyl(14, 54, 0.2, 0.9), { ol: 0 });
    rect(15, 51, 39, 1, 0, { clip: true });
    for (const bx of [15, 53]) { dot(bx, 58, 3, 1); dot(bx, 58, 1, 2); }
    // 受水口
    ell(34, 14, 22, 6, ball(0.4, 1.1), { ol: 3 });
    ell(34, 13, 19, 4.2, 0.45);
    ell(34, 14, 17, 3, 0.08, { ol: 0 });
    ell(34, 15, 5, 1.6, 0.8, { ol: 1 });
    // のぞき窓
    rect(18, 24, 33, 29, 0, { ol: 1 });
    rect(20, 26, 29, 25, (u, v) => 0.07 + 0.1 * clamp((v - 36) / 16, 0, 1), { ol: 1 });
    rect(31, 21, 7, 4, cyl(31, 37, 0.3, 1));
    rect(33, 25, 3, 2, 0.8, { ol: 1 });
  });
  function scene(f) {
    G.set(back);
    const half = Math.floor(f / 24), k = f % 24, sign = half ? -1 : 1;
    // 窓の底の水面
    rect(20, 48, 29, 3, (u, v) => (v < 48.3 ? (((u + f / 2) % 5 + 5) % 5 < 2.5 ? 1 : 0.1) : 0.45), { ol: 0 });
    const th = sign * 0.3 * (k < 19 ? 1 : Math.max(-1, 1 - (k - 18) * 0.4));
    const cs = Math.cos(th), sn = Math.sin(th);
    const R = (x, y) => [34 + x * cs - y * sn, 39 + x * sn + y * cs];
    for (const s of [-1, 1]) {
      poly([R(s * 13.4, -5.4), R(s * 0.6, -3), R(s * 0.6, 4.4), R(s * 8.2, 4.4)], s < 0 ? 0.95 : 0.7, { glow: 0, ol: 2 });
      path([R(s * 13, -5), R(s * 8, 4), R(0, 4)], 1, 2);
    }
    if (k < 19) {
      const lv = 4 - Math.floor(k / 3);
      const s = half ? 1 : -1;
      poly([R(s * 11, Math.max(-4, lv - 4)), R(s * 1.5, Math.max(-3, lv - 4)), R(s * 1.5, 3.4), R(s * 7, 3.4)], (u, v, x, y) => ((y + (x >> 2)) % 4 < 2 ? 0 : 1), { ol: 1 });
      path([R(s * 10.5, Math.max(-4, lv - 4)), R(s * 1.6, Math.max(-3, lv - 4))], 1, 2);
    }
    beam([R(0, -8), R(0, 4)], 1, 1);
    rect(33, 45, 3, 5, 0.75, { ol: 1 });
    ell(34, 41.5, 2, 2, ball(0.4, 1.1));
    // ますに落ちるしずく
    if (k < 19) {
      const s = half ? 1 : -1;
      const yy = 28 + (f % 4) * 2;
      line(34 + s * 2.5, yy, 34 + s * 2.5, yy + 1.4, 1, 2);
    }
    // 流れ出る水
    if (k >= 20 || (f % 24 < 5 && f >= 1)) {
      const s = k >= 20 ? (half ? 1 : -1) : (half ? -1 : 1);
      for (let y = 43; y < 49; y++) if ((y + f) % 3) line(34 + s * 11.5, y, 34 + s * 12, y + 1, 1, 2);
      dot(34 + s * 13.5, 46.5 - (f % 2), 1, 2);
      dot(34 + s * 8.5, 46.5 - ((f + 1) % 2), 1, 2);
    }
    // 雨
    for (let i = 0; i < 7; i++) {
      const x = [9, 19, 27, 40, 49, 59.5, 61][i];
      const y = 5 + ((i * 7 + f) % 12) * (i === 0 || i > 4 ? 3.5 : 0.4);
      bead(x, y + 1.4, 1);
      bead(x + 0.2, y + 0.5, 0);
      bead(x + 0.4, y - 0.2, 0);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rain_gauge_mono;
},
function(){
const snowmelt_nozzle_mono = (() => {
  // 道路の融雪ノズル
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const edgeAt = (v) => 15 + (v - 16) * 0.33;
  const banks = () => {
    for (const s of [-1, 1]) {
      const snow = (u, v) => clamp(1.12 - Math.max(0, (u - 34) * s - 18) * 0.055 - (((u * s + v) % 9 + 9) % 9 < 1.6 ? 0.28 : 0), 0, 1);
      poly([[34 + s * 14, 17], [34 + s * 18, 18], [34 + s * 19, 24], [34 + s * 22, 27], [34 + s * 23, 35], [34 + s * 27, 40], [34 + s * 28.4, 53], [34 + s * 23, 50], [34 + s * 20, 38], [34 + s * 17, 30]], snow, { ol: 2 });
      ell(34 + s * 18, 22, 4, 3, ball(0.55, 1.2), { ol: 1 });
      ell(34 + s * 23, 36, 4, 3, ball(0.55, 1.2), { ol: 1 });
    }
  };
  function scene(f) {
    const ph = f / N * TAU;
    const melt = 0.5 - 0.5 * Math.cos(ph);
    poly([[6, 54], [62, 54], [62, 60], [6, 60]], 0.35);
    rect(6, 58, 57, 3, (u, v, x, y) => ((x + y) % 5 === 0 ? 1 : 0.1));
    poly([[19, 16], [49, 16], [62.4, 55], [5.6, 55]], (u, v, x, y) => {
      const d = Math.abs(u - 34), wob = Math.sin(v * 0.7) * 1.5 + Math.sin(v * 1.9 + u * 0.3);
      const clear = 6 + (v - 16) * 0.28 + melt * 5 + wob;
      if (d < clear - 0.8) return 0;
      if (d < clear + 0.4) return 0.5;
      if (d > edgeAt(v) - 1) return 0.6;
      return hash(x >> 1, y >> 1) > 0.94 ? 0.3 : d < clear + 2.4 ? 0.8 : 1;
    });
    banks();
    const nz = [[34, 25, 0.62], [34, 37, 0.82], [34, 50, 1]];
    nz.forEach((p, n) => {
      const [x, y, k] = p;
      ell(x, y + 1, 5 * k + 0.5, 2.6 * k + 0.4, 0.3, { glow: 1 });
      ell(x, y, 3.6 * k, 2 * k + 0.2, ball(0.35, 1.15), { ol: 2 });
      dot(x, y, 1, 1);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 2; j++) {
          const len = (13 + j * 9) * k, hi = (16 - j * 10) * k;
          const pos = (i) => {
            const t = i / 36;
            return [x + side * t * len, y - 1 - hi * 4 * t * (1 - t * 0.8) * 0.9 + t * j * 2];
          };
          let run = [];
          for (let i = 3; i <= 37; i++) {
            const flow = (i + 96 - f * 2 + j * 5 + n * 3) % 12;
            if (flow <= 7 && i <= 36) run.push(pos(i));
            else if (run.length) {
              if (run.length > 1) beam(run, k > 0.7 ? 1 : 0, 2);
              const e = run[run.length - 1];
              bead(e[0], e[1], k > 0.7 ? 1 : 0);
              run = [];
            }
          }
          if ((f + j * 2 + n) % 4 < 2) { bead(x + side * (len + 1), y + 3 + j, 1); bead(x + side * (len - 2), y + 4.5 + j, 0); }
        }
      }
    });
    for (let i = 0; i < 9; i++) {
      const x = 7 + (i * 23) % 55 + Math.round(Math.sin(ph + i) * 2);
      const y = 4 + (i * 17 + f) % 24;
      bead(x, y, i % 3 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snowmelt_nozzle_mono;
},
function(){
const fish_ladder_mono = (() => {
  // 川の魚道
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const tops = [50, 41, 32, 23];
  const wall = bake(() => {
    poly([[5, 40], [20, 40], [20, 31], [34, 31], [34, 22], [48, 22], [48, 13], [62, 13], [62, 30], [5, 58]], (u, v) => {
      const row = Math.floor(v / 5);
      const joint = ((v % 5) + 5) % 5 < 0.7 || (((u + (row % 2) * 6) % 12) + 12) % 12 < 0.7;
      return joint ? 0.2 : 0.78;
    });
    for (let i = 0; i < 4; i++) rect(5 + i * 14, 38 - i * 9, 15, 2, 1);
    for (let i = 0; i < 4; i++) {
      const x0 = 5 + i * 14, t = tops[i];
      rect(x0, t, 15, 62 - t, (u, v, x, y) => {
        if (hash(x >> 1, y >> 1) > 0.95) return 0;
        return u < x0 + 1.6 ? 0.85 : u > x0 + 11.6 ? 0.18 : 0.45;
      });
      rect(x0, t + 5, 15, 2, 1, { ol: 1 });
    }
  });
  function scene(f) {
    G.set(wall);
    for (let i = 0; i < 4; i++) {
      const x0 = 5 + i * 14, t = tops[i];
      rect(x0, t - 3, 15, 5, (u, v) => {
        if (v < t - 2.3) return (((u + f / 2) % 6) + 6) % 6 < 3.4 ? 1 : 0.5;
        return (((u + v * 2 + f / 2) % 9) + 9) % 9 < 2.4 ? 1 : 0.12;
      });
    }
    // 落水
    for (let i = 1; i < 4; i++) {
      const x0 = 5 + i * 14, t = tops[i];
      rect(x0 - 2, t - 2, 5, 12, (u, v) => {
        if (u < x0 - 1 && v < t) return null;
        const col = Math.floor((u - x0 + 2.5) / 1.25);
        const w = (((v - f + col * 7) % 12) + 12) % 12;
        return col % 2 ? (w < 9 ? 1 : 0.1) : w < 6 ? 0.1 : 1;
      }, { ol: 1 });
      for (let k = 0; k < 4; k++) {
        const a = (f + k * 3 + i) % 6;
        bead(x0 - 4 + k * 2.2, t + 7 - (a < 3 ? a : 6 - a), k % 2);
      }
    }
    rect(5, 53, 57, 9, (u, v) => {
      const w = (((u - f / 2 + Math.floor(v / 2) * 5) % 11) + 11) % 11;
      return Math.floor(v - 53) % 3 === 1 && w < 5 ? 1 : v > 58 ? 0.06 : 0.22;
    });
    // 跳ねる銀の魚
    for (let j = 0; j < 3; j++) {
      const k = (f - j * 16 + 48) % 48;
      const x0 = 11 + j * 14, x1 = x0 + 15, y0 = tops[j] - 2, y1 = tops[j + 1] - 2;
      if (k >= 16) continue;
      const pos = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 44 * t * (1 - t)];
      const t = (k + 0.5) / 16;
      const [fx, fy] = pos(t), [gx, gy] = pos(t + 0.02);
      const a = Math.atan2(gy - fy, gx - fx), c = Math.cos(a), s = Math.sin(a);
      const R = (u, v) => [fx + (u * c - v * s) * 1.15, fy + (u * s + v * c) * 1.15];
      const tail = R(-4, 0), mid = R(1, 0), head = R(5, 0);
      poly([R(-4, 0), R(-9.5, -4.4), R(-7, 0), R(-9.5, 4.4)], 0.6, { glow: 1, ol: 2, halo: true });
      seg(tail[0], tail[1], mid[0], mid[1], 1.3, 3.4, (u, v, x, y) => ((x + y) % 6 < 2 && (x - y + 600) % 6 < 3 ? 0.2 : 1), { glow: 0, ol: 3, halo: true });
      seg(mid[0], mid[1], head[0], head[1], 3.4, 1.5, 1, { ol: 0 });
      path([R(-3.5, -1.8), R(2.5, -2.3)], 1, 1);
      path([R(1.8, -2), R(1.2, 0), R(1.8, 2)], 0, 1);
      const e = R(3.8, -0.6);
      dot(e[0], e[1], 2, 1);
      if (k < 5) for (let n = -2; n <= 2; n++) bead(x0 + n * 3, y0 - 1 - k + Math.abs(n), 0);
      if (k > 11) for (let n = -2; n <= 2; n++) bead(x1 + n * 3, y1 - 2 - (15 - k) + Math.abs(n), 0);
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fish_ladder_mono;
},
function(){
const garbage_net_mono = (() => {
  // ごみ集積所の防鳥ネット
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    ell(31, 58, 25, 4, 0.2);
    const hit = f >= 14 && f < 20;
    const bulge = hit ? [3, 4, 3, 2, 1, 1][f - 14] : 0;
    const bag = (cx, cy, rx, ry) => {
      ell(cx, cy, rx, ry, ball(0.55, 1.25), { ol: 3 });
      poly([[cx - 3, cy - ry + 1], [cx - 4.5, cy - ry - 3], [cx, cy - ry - 1], [cx + 4.5, cy - ry - 3], [cx + 3, cy - ry + 1]], 0.9);
      path([[cx - 2.5, cy - ry + 1], [cx + 2.5, cy - ry + 1]], 1, 1);
      path([[cx - rx + 4, cy + 2], [cx - rx + 7, cy + 5]], 0, 1);
    };
    bag(25, 34, 11, 10);
    bag(15, 47, 10, 11);
    bag(36 - bulge, 47, 10, 11);
    bag(25, 51, 9, 9);
    // 防鳥ネット
    const inNet = (u, v) => {
      const nx = (u - 26) / (21 + (u > 26 && v > 34 && v < 56 ? bulge * 0.6 : 0)), ny = (v - 58) / 36;
      return nx * nx * nx * nx + ny * ny <= 1 && v <= 59;
    };
    shape(2, 18, 53, 59, (u, v, x, y) => {
      if (!inNet(u, v)) return null;
      if (!inNet(u - 0.9, v) || !inNet(u + 0.9, v) || !inNet(u, v - 0.9) || v > 58.2) return 0;
      const a = (x + y) % 14, b = (x - y + 560) % 14;
      return a < 2 || b < 2 ? 0 : G[y * S + x] ? null : 0.72;
    }, { ol: 0 });
    for (const wx of [7, 17, 27, 37, 46]) ell(wx, 59, 2.4, 2, ball(0.1, 0.7));
    // 烏
    let dx = 0, dy = 0, lean = 0, flap = 0;
    if (f < 10) { dx = 3; }
    else if (f < 14) { dx = 3 - (f - 9); lean = f - 9; }
    else if (f < 18) { dx = -1; lean = 5; }
    else if (f < 36) {
      const t = (f - 18) / 18;
      dx = Math.round(-1 + 7 * Math.sin(t * Math.PI * 0.75)); dy = -Math.round(15 * Math.sin(t * Math.PI)); flap = 1;
    } else { dx = Math.round(3 + 1.2 * (1 - (f - 36) / 12)); }
    const bx = 48 + dx, by = 45 + dy;
    const W1 = { ol: 1, glow: 2, halo: true };
    if (!flap) {
      for (const lx of [bx - 1, bx + 3]) beam([[lx, by + 5], [lx, 58], [lx - 2.4, 58.4]], 0, 2);
    } else {
      beam([[bx - 1, by + 6], [bx - 3, by + 10]], 0, 2);
      beam([[bx + 2, by + 6], [bx + 2, by + 10]], 0, 2);
    }
    const up = flap && (f % 4 < 2);
    if (flap) poly([[bx + 1, by - 1], [bx + 4, by + (up ? -13 : 9)], [bx + 9, by + (up ? -9 : 10)], [bx + 7, by + 2]], 0.18, W1);
    poly([[bx + 3, by], [bx + 10.4, by + 5 - lean], [bx + 9, by + 8.4 - lean], [bx + 1, by + 5]], 0, W1);
    ell(bx + 1, by + 2, 7, 5.5, 0, W1);
    const hx = bx - 4 - Math.round(lean * 0.9), hy = by - 4 + lean;
    seg(bx - 1, by, hx, hy, 3.5, 3.5, 0, { ol: 0 });
    poly([[hx - 3, hy - 2.4], [hx - 10.4, hy + 2 + lean * 0.4], [hx - 3, hy + 2.4]], 0.85, W1);
    path([[hx - 8, hy + 1], [hx - 4, hy + 0.4]], 0, 1);
    ell(hx, hy, 4.5, 4.2, 0, { ol: 1, glow: 2 });
    path([[bx - 1.6, by + 4], [bx + 2, by + 5.4], [bx + 5, by + 5]], 0, 2);
    dot(hx - 1.4, hy - 1.4, 2, 2); dot(hx - 1.6, hy - 1.2, 1, 1);
    if (!flap) {
      poly([[bx - 1, by], [bx + 5, by - 1], [bx + 11.4, by + 6 - lean], [bx + 3, by + 5]], 0, W1);
      path([[bx + 1, by + 1], [bx + 8, by + 4 - lean]], 0, 2);
      path([[bx + 2, by + 3], [bx + 6, by + 5 - lean * 0.6]], 0, 2);
    } else {
      poly([[bx - 1, by + 1], [bx + 3, by + (up ? -11 : 8)], [bx + 9, by + (up ? -7 : 11)], [bx + 6, by + 3]], 0.08, W1);
      path([[bx + 1, by + 1], [bx + 4, by + (up ? -8 : 7)]], 0, 2);
    }
    if (hit) spark(36 - bulge + 7, 47, f < 17 ? 8 : 5);
    if (f >= 18 && f < 40) {
      const t = f - 18;
      for (const [ox, oy] of [[43, 36], [54, 44]]) {
        const x = ox + Math.round(Math.sin(t * 0.5) * 2), y = oy + Math.floor(t * 0.7);
        path([[x - 0.6, y + 0.6], [x + 2.4, y - 1.4]], 1, 1);
        dot(x + 0.8, y - 0.4, 0, 2);
      }
    }
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return garbage_net_mono;
},
function(){
const bunad_mono = (() => {
  // 北欧の刺繍民族衣装
  const S = 156, K = 2.22, OX = (S - 68 * K) / 2, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  // 0 = 透明, 1 = 黒, 2 = 白
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S), list = new Int32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const UU = new Float32Array(S);
  for (let i = 0; i < S; i++) UU[i] = (i + 0.5 - OX) / K - 0.5;
  const dev = (u) => Math.round((u + 0.5) * K + OX - 0.5);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const discs = [];
  for (let r = 0; r <= 5; r++) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    discs.push(o);
  }
  const tone = (x, y, v) => (v > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1);

  // fn(u, v, x, y) は明るさ 0（黒）〜1（白）か null を返す。
  // o: ol=境目の輪郭の太さ, halo=透明部分にも輪郭, glow=外側の白い縁, clip=描いた所の上だけ
  function shape(x0, y0, x1, y1, fn, o) {
    o = o || {};
    const xa = Math.max(1, Math.floor((x0 + 0.5) * K + OX - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * K + OX - 0.5));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * K + OX - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * K + OX - 0.5));
    const cst = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (o.clip && !G[i]) continue;
        const val = cst ? fn : fn(UU[x], UU[y], x, y);
        if (val === null) continue;
        G[i] = tone(x, y, val);
        list[n++] = i;
      }
    }
    const ol = o.ol === undefined ? (o.clip ? 0 : 2) : o.ol;
    if (!ol && !o.glow) return;
    for (let k = 0; k < n; k++) M[list[k]] = 1;
    const gw = o.glow || 0, far = discs[ol + gw];
    for (let k = 0; k < n; k++) {
      const i = list[k];
      if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
      if (gw) for (const d of discs[gw]) { const j = i + d; if (!M[j] && G[j]) G[j] = 2; }
      for (const d of far) {
        const j = i + d;
        if (M[j] || (!G[j] && !o.halo)) continue;
        if (gw) {
          let near = false;
          for (const e of discs[gw]) if (M[j + e]) { near = true; break; }
          if (near) continue;
        }
        G[j] = 1;
      }
    }
    for (let k = 0; k < n; k++) M[list[k]] = 0;
  }
  const val = (c, u, v, x, y, a, b) => (typeof c === "function" ? c(u, v, x, y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o) {
    const ax = rx + 0.3, ay = ry + 0.3;
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (u, v, x, y) => {
      const nx = (u - cx) / ax, ny = (v - cy) / ay;
      return nx * nx + ny * ny > 1 ? null : val(c, u, v, x, y, nx, ny);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h;
    shape(a, b, e, f, (u, v, x, y) => (u < a || u >= e || v < b || v >= f ? null : val(c, u, v, x, y)), o);
  }
  function inPoly(p, u, v) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, o) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => (inPoly(p, u, v) ? val(c, u, v, x, y) : null), o);
  }
  // 太さが変化する帯
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L, 0, 1);
      const dx = x0 + t * ax - u, dy = y0 + t * ay - v, r = r0 + (r1 - r0) * t + 0.2;
      return dx * dx + dy * dy > r * r ? null : val(c, u, v, x, y, t);
    }, o);
  }
  // 画面ピクセル単位の太さの線（ink: 1=黒, 2=白）
  function stamp(x, y, r, ink) {
    for (const d of discs[r]) {
      const j = y * S + x + d;
      const jx = j % S, jy = (j / S) | 0;
      if (jx > 0 && jy > 0 && jx < S - 1 && jy < S - 1) G[j] = ink;
    }
  }
  function line(x0, y0, x1, y1, r, ink) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) stamp(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), r, ink);
  }
  // 黒ふち付きの白い線
  function beam(pts, r, hr) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r + (hr || 2), 1);
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, 2);
  }
  function path(pts, r, ink) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ink);
  }
  function dot(u, v, r, ink) { stamp(dev(u), dev(v), r, ink); }
  // 輪郭処理の後に載せる小さな粒（しぶき・雨・雪）
  const post = [];
  function bead(u, v, r) { post.push(dev(u), dev(v), r); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function grain(x, y, r) {
    for (const [rr, c] of [[r + 1, BLACK], [r, WHITE]]) {
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + rr * 0.6) put(x + i, y + j, c);
    }
  }
  function spark(u, v, r) {
    if (r < 2) return;
    const cx = dev(u), cy = dev(v);
    for (let i = -r - 1; i <= r + 1; i++) { stamp(cx + i, cy, 1, 1); stamp(cx, cy + i, 1, 1); }
    stamp(cx, cy, 3, 1);
    for (let i = -r; i <= r; i++) { stamp(cx + i, cy, 0, 2); stamp(cx, cy + i, 0, 2); }
    stamp(cx, cy, 1, 2);
  }
  // 球の陰影（左上から光）
  const ball = (lo, hi) => (u, v, x, y, nx, ny) => {
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * clamp((l + 0.35) / 1.15, 0, 1);
  };
  // 円筒の陰影
  const cyl = (x0, x1, lo, hi) => (u) => lo + (hi - lo) * clamp((1 - Math.abs((u - x0) / (x1 - x0) - 0.3) * 1.45) * 1.25, 0, 1);
  // 一度だけ描いて使い回す静止部分
  function bake(fn) { G.fill(0); fn(); const b = G.slice(); G.fill(0); return b; }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = G[i] === 2 ? WHITE : G[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!G[i] || (G[i - 1] && G[i + 1] && G[i - S] && G[i + S])) continue;
        for (const d of discs[2]) { const j = i + d; if (!G[j]) out[j] = BLACK; }
      }
    }
    for (let i = 0; i < post.length; i += 3) grain(post[i], post[i + 1], post[i + 2]);
    post.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  const flower = (x, y) => {
    for (const [ox, oy] of [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]]) dot(x + ox, y + oy, 2, 2);
    dot(x, y, 1, 1);
  };
  function scene(f) {
    const sway = Math.round(2 * Math.sin(f / N * TAU));
    // スカート
    poly([[26, 31], [42, 31], [55 + sway, 61.4], [13 + sway, 61.4]], (u, v) => {
      const t = (v - 31) / 30, k = (u - 34 - sway * t) / (8 + 13 * t);
      const fold = Math.sin(k * 11);
      if (v > 57.5) return v < 58.3 ? 1 : fold > 0.3 ? 0.7 : 0.45;
      return fold > 0.75 ? 0.6 : fold > 0.3 ? 0.2 : 0;
    });
    for (let i = -3; i <= 3; i++) {
      const x = 34 + sway + i * 6;
      flower(x, 52.4);
      dot(x + 3, 54.6, 1, 2); dot(x, 49, 1, 2); dot(x - 2.4, 54.6, 1, 2); dot(x + 1.8, 55.8, 0, 2); dot(x, 55.8, 0, 2);
    }
    // 袖
    for (const s of [-1, 1]) {
      ell(34 + s * 13, 20, 7, 7, ball(0.6, 1.25), { ol: 3 });
      seg(34 + s * 15, 23, 34 + s * 19, 36, 5, 3.5, s < 0 ? 1 : 0.86);
      path([[34 + s * 12, 16.5], [34 + s * 17, 24]], 0, 1);
      path([[34 + s * 15.5, 26], [34 + s * 17.5, 33]], 0, 1);
      seg(34 + s * 17, 37, 34 + s * 21, 36, 2, 2, 0.45);
      dot(34 + s * 18, 37, 1, 2); dot(34 + s * 20, 36, 1, 2);
    }
    // 胴衣
    poly([[25, 14], [43, 14], [44, 32], [24, 32]], (u) => (u < 27.5 ? 0.3 : u > 40.5 ? 0 : 0.1));
    poly([[28, 13], [40, 13], [36, 22], [32, 22]], 1, { ol: 1 });
    rect(32, 22, 5, 9, 0.5);
    for (const s of [-1, 1]) {
      path([[34 + s * 6.4, 14], [34 + s * 3, 23]], 1, 2);
      path([[34 + s * 7.8, 14], [34 + s * 4.4, 23]], 0, 1);
    }
    flower(27.4, 26); flower(40.8, 26);
    dot(27, 21.4, 1, 2); dot(41, 21.4, 1, 2); dot(27.6, 29, 1, 2); dot(40.4, 29, 1, 2);
    // 首と襟
    ell(34, 9, 3.6, 3.5, ball(0.45, 0.95));
    poly([[28, 11], [33, 12], [35, 12], [40, 11], [40, 15.4], [28, 15.4]], 1);
    for (let x = 29; x <= 39; x += 2) dot(x, 13.8, 1, 1);
    // 銀の留め具
    rect(24, 31, 21, 3.4, 0);
    for (let x = 25; x < 44; x += 4) { rect(x, 31.4, 3, 2.4, 1, { ol: 1 }); dot(x + 1, 32.2, 1, 1); }
    ell(34, 18, 3.2, 3.2, ball(0.5, 1.3));
    dot(34, 18, 2, 1);
    dot(31, 21.4, 2, 2); dot(34, 22, 2, 2); dot(37, 21.4, 2, 2);
    for (const y of [24.4, 28]) {
      ell(34, y, 1.6, 1.6, 1, { ol: 2 });
      dot(34, y, 1, 1); dot(31.8, y, 1, 2); dot(36.2, y, 1, 2);
    }
    const brooch = [[34, 18], [34, 24], [34, 28], [28, 32], [34, 32], [40, 32]];
    const [sx, sy] = brooch[Math.floor(f / 8)];
    spark(sx, sy, [3, 5, 8, 10, 8, 5, 3, 0][f % 8]);
  }

  return function(frame = 0) {
    G.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bunad_mono;
}
]);
