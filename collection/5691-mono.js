window.pixelBatch("5691-mono",[
function(){
const spiral_gear_ruler_mono = (() => {
  // 歯車の模様描き定規　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  zoom(0.96);
  function scene(f) {
    const R = 24, r = 9, d = 7, cx = 36, cy = 37;
    const prog = min(1, (f + 1) / 42) * TAU * 2;
    // 透明な大きな輪
    stamp("ring", () => {
      part(() => raster(cx - 31, cy - 31, cx + 31, cy + 31, (x, y) => {
        const rr = hypot(x - cx, y - cy), a = atan2(y - cy, x - cx);
        const inner = R + (mod(a / TAU * 48, 1) < 0.5 ? 0 : 1.6);
        if (rr > 31 || rr < inner) return null;
        if (rr > 29.6) return x + y < 70 ? 1 : 0.15;
        if (rr > 27.6 && rr < 28.6 && mod(a / TAU * 48, 2) < 0.6) return 0;
        return x + y < 58 ? 0.92 : x + y > 92 ? 0.5 : 0.75;
      }));
    });
    const t = prog;
    const gx = cx + (R - r) * cos(t), gy = cy + (R - r) * sin(t);
    const spin = -t * (R - r) / r;
    part(() => raster(gx - r - 1, gy - r - 1, gx + r + 1, gy + r + 1, (x, y) => {
      const rr = hypot(x - gx, y - gy), a = atan2(y - gy, x - gx) - spin;
      const out = r - 1.5 + (mod(a / TAU * 16, 1) < 0.5 ? 0 : 1.8);
      if (rr > out) return null;
      return rr > r - 3 ? (x - gx + y - gy < 0 ? 0.6 : 0.2) : 0.42;
    }), 1);
    for (let i = 0; i < 5; i++) {
      const a = spin + i * TAU / 5, q = i % 2 ? 3.6 : 5.2;
      part(() => ell(gx + cos(a) * q, gy + sin(a) * q, 1.3, 1.3, 1), 1);
    }
    // 花形の曲線
    const pt = (u) => { const q = 14.5 + d * cos(u * 6 + (u > TAU ? PI : 0)); return [cx + q * cos(u), cy + q * sin(u)]; };
    const curve = [];
    for (let u = 0; u <= prog + 0.001; u += 0.05) curve.push(pt(u));
    if (f >= 45) for (let i = 0; i < curve.length - 1; i += 3) ink([curve[i], curve[i + 1]], 1);
    else ink(curve, 2);
    const p = pt(prog);
    part(() => cap(p[0] + 2, p[1] - 3, p[0] + 7.5, p[1] - 14, 2.1, 2.8, (x, y, k) => (k > 0.62 && k < 0.8 ? 0.95 : [0, 0.6][floor(k * 8) & 1 ? 1 : 0])), 2, 1);
    part(() => cap(p[0] + 0.6, p[1] - 0.8, p[0] + 2, p[1] - 3, 0.6, 1.7, 1), 2);
    fill(p[0], p[1], 1.2, 1);
    if (f >= 42) { glint(13, 15, 9 - abs(f - 44) * 2); glint(59, 58, 6); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spiral_gear_ruler_mono;
},
function(){
const weather_radome_mono = (() => {
  // 白い球の気象レーダー塔　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    stamp("tower", () => {
      part(() => { cap(29, 40, 25, 63, 1.6, 1.9, 0.75); cap(43, 40, 47, 63, 1.6, 1.9, 0.35); }, 1);
      for (let y = 41; y < 62; y += 7) {
        const w = 7 + (y - 40) * 0.17;
        pen(36 - w, y, 36 + w, y + 7, 2, 1); pen(36 + w, y, 36 - w, y + 7, 2, 1); pen(36 - w, y, 36 + w, y, 3, 1);
      }
      part(() => cap(36, 40, 36, 63, 2, 2, [0.2, 1]), 1);
      part(() => box(19, 63, 35, 5, (x, y) => (y < 65 ? 0.9 : rnd(x * 1.2, y * 1.2) > 0.6 ? 0.55 : 0.2)));
      part(() => box(23, 37, 27, 4, (x, y) => (y < 38.6 ? 1 : 0.35)));
      for (let x = 23; x < 50; x += 4) pen(x, 33, x, 36.5, 2, 1);
      pen(23, 33, 49, 33, 3, 1);
    });
    const cx = 36, cy = 22, R = 17;
    part(() => ell(cx, cy, R, R, [0.55, 1.05]), 2, 1);
    // 透けて回る皿
    const a = ph * 2, c = cos(a);
    const w = max(2, abs(c) * 10);
    part(() => ell(cx + sin(a) * 3, cy + 1, w, 9.5, (x, y) => (y < cy - 2 ? 0.55 : 0.32)), 1);
    part(() => ell(cx + sin(a) * 4, cy + 1, max(1, w - 2.5), 6.5, sin(a) > 0 ? 0.12 : 0.7), 0);
    pen(cx + sin(a) * 4, cy + 1, cx + sin(a) * 11, cy - 2, 2, 1); fill(cx + sin(a) * 11, cy - 2, 1.3, 1);
    pen(cx, cy + 10.5, cx, cy + 15, 3, 1);
    // 多面体の継ぎ目
    for (const row of [-12, -6, 0, 6, 12]) {
      const half = sqrt(R * R - row * row);
      const pts = [];
      for (let k = 0; k <= 8; k++) { const x = -half + k * half / 4; pts.push([cx + x, cy + row + abs(x / half) * (row < 0 ? 2 : -2)]); }
      path(pts, 1, 1);
    }
    const bands = [[-17, -12], [-12, -6], [-6, 0], [0, 6], [6, 12], [12, 17]];
    for (let j = 0; j < bands.length; j++) for (let k = 0; k < 4; k++) {
      const th = -1.3 + k * 0.86 + (j & 1) * 0.43;
      const y0 = bands[j][0], y1 = bands[j][1];
      const h0 = sqrt(max(0, R * R - y0 * y0)), h1 = sqrt(max(0, R * R - y1 * y1));
      pen(cx + sin(th) * h0, cy + y0 + 0.5, cx + sin(th) * h1, cy + y1 - 0.5, 1, 1);
    }
    path([[cx - 11, cy - 6], [cx - 9, cy - 10], [cx - 5, cy - 13]], 3, 2);
    part(() => ell(36, 4.4, 1.9, 1.9, f % 16 < 8 ? 1 : 0.2), 2);
    // 電波の輪
    for (let i = 0; i < 3; i++) {
      const t = mod(f + i * 8, 24) / 24;
      const r = 20 + t * 12.5;
      const h = t < 0.5 ? 0.55 : 0.4;
      ink(arcPts(cx, cy, r, -h, h), t < 0.5 ? 2 : 1);
      ink(arcPts(cx, cy, r, PI - h, PI + h), t < 0.5 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return weather_radome_mono;
},
function(){
const kasha_cat_mono = (() => {
  // 炎の車を引く火車　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  zoom(0.935);
  function scene(f) {
    const ph = f * TAU / N;
    const b = sin(ph * 2) * 1.5;
    const B = (p) => p.map((q) => [q[0], q[1] + b]);
    // 黒雲
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 10 + mod(i * 6 + f * 1.125, 54);
        const s = sin((x - 8) / 58 * PI);
        ell(x, 62 - (i % 3) * 2 + b * 0.5, 2 + s * 6, 1.5 + s * 3.5, (i, j, u, v) => (v < -0.55 ? 0.6 : 0.16));
      }
    }, 2, 1);
    // 根元(x,y)から向き ang へ伸びる炎
    const flame = (x, y, r, len, ang, k) => {
      const c = cos(ang), n = sin(ang), w = sin(ph * 4 + k);
      const q = (u, v) => [x + c * u - n * v, y + n * u + c * v];
      part(() => {
        poly([q(0, -r), q(len * 0.45, -r * 0.8), q(len * (1 + w * 0.15), w * r), q(len * 0.4, r * 0.2), q(len * 0.6, r * 1.1), q(0, r)], 0.82);
        ell(x, y, r, r, 0.82);
      }, 2);
      part(() => poly([q(-r * 0.3, -r * 0.55), q(len * 0.55, w * r * 0.4), q(-r * 0.3, r * 0.55)], 1), 0);
    };
    const wx = 52, wy = 47 + b;
    part(() => poly(B([[41, 24], [46, 20], [64, 20], [65, 39], [43, 41]]), (x, y) => (mod(x, 5) < 1 ? 0 : y - b < 25 ? 0.7 : 0.35)));
    part(() => poly(B([[38, 24], [45, 16], [64, 16], [66, 22], [46, 22]]), (x, y) => (mod(x + 2, 4) < 1.2 ? 0.1 : y - b < 19 ? 0.95 : 0.6)));
    part(() => cap(24, 45 + b, 45, 40 + b, 1.6, 1.8, 0.5));
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + ph * 2;
      flame(wx + cos(a) * 13.4, wy + sin(a) * 13.4, 2.8, 6.4 + (i % 3) * 0.6, a - 0.55, i * 1.7);
    }
    part(() => raster(wx - 14, wy - 14, wx + 14, wy + 14, (x, y) => {
      const r = hypot(x - wx, y - wy);
      return r <= 13.5 && r >= 9.5 ? (r > 12 ? 0.15 : x - wx + y - wy < 0 ? 0.92 : 0.5) : null;
    }));
    part(() => {
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - ph * 3; cap(wx, wy, wx + cos(a) * 10, wy + sin(a) * 10, 1.2, 1.2, 0.85); }
    }, 1);
    part(() => ell(wx, wy, 3.6, 3.6, [0.1, 0.9]));
    for (let i = 2; i >= 0; i--) flame(33 + i * 1.5 + sin(ph * 3 - i) * 1.2, 36 + b - i * 9, 4 - i * 0.7, 10 - i, -1.35 + i * 0.25, i * 2);
    // 猫
    const s = sin(ph * 3) * 4;
    const fur = (x, y) => (mod(x * 0.6 + (y - b) * 1.6 + sin(x), 7) < 1.6 ? 0.1 : 0.62);
    part(() => chain([[21, 45 + b], [28 + s, 50 + b], [31 + s, 56 + b]], 3.4, 2.6, 0.3));
    part(() => ell(21, 40 + b, 7.5, 10, fur), 2, 1);
    part(() => ell(18, 41 + b, 4, 6.5, 0.95), 1);
    part(() => chain([[20, 46 + b], [14 - s, 51 + b], [12 - s, 57 + b]], 4, 2.8, fur), 2, 1);
    part(() => ell(11 - s, 58 + b, 3.6, 2.4, 1));
    part(() => { poly(B([[8, 22], [8, 10], [17, 17]]), 0.45); poly(B([[21, 17], [30, 11], [29, 23]]), 0.45); }, 2, 1);
    part(() => { poly(B([[10, 19], [10, 14], [14, 18]]), 0.95); poly(B([[24, 18], [28, 15], [27, 20]]), 0.95); }, 1);
    part(() => ell(19, 26 + b, 12, 10, (x, y, u, v) => (v < -0.25 && mod(x + 1.2, 3) < 1 && abs(u) < 0.45 ? 0 : clamp(0.78 - u * 0.2 - v * 0.2, 0.4, 0.92))), 2, 1);
    part(() => ell(17, 30.5 + b, 7, 4.5, 1), 1);
    for (const ex of [13, 22]) {
      part(() => ell(ex, 25 + b, 2.7, 2.5, 1), 2);
      pen(ex, 23.4 + b, ex, 26.6 + b, 2, 1); fill(ex - 1, 24 + b, 0.5, 2);
    }
    fill(16.8, 29.2 + b, 1.2, 1);
    path(B([[13, 31], [15, 33], [17, 32], [19, 33], [21, 31]]), 2, 1);
    part(() => { poly(B([[14, 32], [16, 33], [15, 35.6]]), 1); poly(B([[18, 33], [20, 32], [19, 35.6]]), 1); }, 1);
    ink(B([[4.5, 28], [9, 29.4]]), 1); ink(B([[4.5, 33.5], [8.5, 31.4]]), 1); ink(B([[26.5, 30], [32, 29]]), 1);
    part(() => chain([[23, 37 + b], [29, 43 + b], [27, 45 + b]], 3, 2.4, fur), 2, 1);
    part(() => ell(27, 45 + b, 3, 2.8, 0.95));
    for (let i = 0; i < 6; i++) { const t = mod(f + i * 8, 24) / 24; bead(34 + i * 5 + t * 6, 12 + (i % 3) * 3 - t * 6, 1.3 - t * 0.6); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kasha_cat_mono;
},
function(){
const optician_mono = (() => {
  // 眼鏡調整の職人　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lift = f < 26 ? 0 : f < 32 ? (f - 25) / 7 : f < 42 ? 1 : (48 - f) / 6;
    const twist = f < 26 ? sin(f * TAU / 6.5) : 0;
    const breathe = sin(ph * 2) * 0.6;
    const shirt = [0.75, 1];
    part(() => poly([[19, 40], [28, 35], [44, 35], [53, 40], [56, 62], [16, 62]], shirt));
    part(() => poly([[23, 38], [30, 36], [36, 48], [42, 36], [49, 38], [51, 62], [21, 62]], (x, y) => {
      const stripe = mod(x, 3) < 1 ? -0.2 : 0;
      return (x < 29 ? 0.6 : x > 44 ? 0.28 : 0.42) + stripe;
    }));
    part(() => poly([[34, 40], [38, 40], [37, 43], [39, 50], [36, 53], [33, 50], [35, 43]], 0.08), 1);
    fill(36, 56, 1, 2); fill(36, 60, 1, 2);
    const hy = 22 + breathe - lift;
    part(() => ell(36, hy + 1, 12.5, 12.5, [0.82, 1.02]));
    part(() => {
      const hair = (x, y) => (mod(x * 0.8 + (y - hy) * 0.3, 2.6) < 0.7 && y < hy - 7 ? 0.7 : 0.05);
      poly([[23, hy + 2], [23, hy - 8], [30, hy - 14], [42, hy - 14], [49, hy - 8], [50, hy + 2], [46, hy - 3], [43, hy - 7], [34, hy - 5], [27, hy - 5], [25, hy]], hair);
      ell(38, hy - 10, 9, 5, hair);
    });
    for (const ex of [31, 42]) {
      part(() => ell(ex, hy + 2, 4.4, 4.2, 0), 1);
      part(() => ell(ex, hy + 2, 3.3, 3.1, 1), 0);
      fill(ex, hy + 2.4 - lift, 1.1, 1);
    }
    pen(35, hy + 1, 38, hy + 1, 2, 1);
    pen(36.4, hy + 5, 36.4, hy + 6.4, 1, 1);
    path([[34, hy + 8.4], [35.4, hy + 9.4], [37.4, hy + 9.4], [38.8, hy + 8.4]], 1, 1);
    for (const x of [27, 45]) for (let i = 0; i < 3; i++) pen(x + i * 1.2, hy + 7.6, x + i * 1.2 - 0.6, hy + 8.6, 1, 1);
    // 作業台
    part(() => box(6, 61, 61, 6, (x, y) => (y < 62.6 ? 0.9 : mod(x, 17) < 1 ? 0 : mod(y * 2 + sin(x * 0.4), 3) < 1 ? 0.2 : 0.5)));
    part(() => poly([[52, 56], [63, 56], [62, 61], [53, 61]], (x) => (mod(x, 2.6) < 0.8 ? 0.5 : 0.95)), 2);
    pen(55, 53.6, 55, 56, 2, 1); pen(59, 54.4, 59, 56, 2, 1);
    const gx = 30 - lift * 9, gy = 49 - lift * 22;
    part(() => chain([[23, 42], [13 - lift, 53 - lift * 8], [gx - 12, gy + 2]], 4.6, 3, shirt), 2, 1);
    part(() => { ell(gx - 7, gy, 6.2, 5.7, 0); ell(gx + 7, gy, 6.2, 5.7, 0); cap(gx - 2, gy - 1, gx + 2, gy - 1, 1, 1, 0); }, 1, 2);
    part(() => { ell(gx - 7, gy, 4.2, 3.7, 0.9); ell(gx + 7, gy, 4.2, 3.7, 0.9); }, 0);
    pen(gx - 10, gy - 0.6, gx - 7.6, gy - 2.8, 2, 2); pen(gx + 4, gy - 0.6, gx + 6.4, gy - 2.8, 2, 2);
    ink([[gx + 12.5, gy - 1], [gx + 16, gy - 4], [gx + 17, gy - 1]], 2);
    part(() => ell(gx - 12, gy + 2, 3.4, 3.2, [0.6, 1]));
    const hx = 55 - lift, hyy = 46 + twist + lift * 10;
    part(() => chain([[49, 42], [60, 52], [hx, hyy + 1]], 4.6, 3, shirt), 2, 1);
    if (lift < 0.3) {
      ink([[gx + 17, gy - 2], [hx - 6, hyy - 1]], 1);
      part(() => cap(hx - 6, hyy - 1, hx + 3, hyy - 3 + twist, 2.2, 2.2, (x) => (mod(x + twist * 2, 2.4) < 1 ? 0.1 : 0.75)), 2);
      if (f < 26 && f % 7 < 3) glint(gx + 17, gy - 6, 6);
    } else {
      part(() => cap(hx - 1, hyy - 2, hx + 2, hyy - 10, 2, 2, 0.35));
      ink([[hx + 2, hyy - 11], [hx + 3, hyy - 15]], 1);
    }
    part(() => ell(hx, hyy, 3.4, 3.2, [0.6, 1]));
    if (lift >= 1) {
      glint(gx - 9, gy - 3, max(2, 9 - abs((f - 32) % 8 - 3) * 2));
      for (let k = 0; k < 4; k++) ink([[6 + k * 4, 7], [8 + k * 4, 11 + (k % 2)]], 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return optician_mono;
},
function(){
const passport_book_mono = (() => {
  // 旅券の冊子　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const o = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 42 ? 1 : max(0, (47 - f) / 6);
    const bob = f < 6 || f >= 47 ? sin(f * TAU / 8) : 0;
    const cover = (x, y) => (rnd(x * 1.4, (y - bob) * 1.4) > 0.86 ? 0.5 : 0.1);
    const emblem = (cx, cy, w) => {
      const k = w / 30;
      path(arcPts(cx, cy, 9.4 * k, 0, TAU, 9.4), 2, 2);
      part(() => ell(cx, cy, 4.6 * k, 4.6, [0.6, 1]), 0);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; fill(cx + cos(a) * 6.8 * k, cy + sin(a) * 6.8, 0.8, 2); }
      for (const y of [cy + 14, cy + 17]) pen(cx - 8 * k + (y - cy - 14), y, cx + 8 * k - (y - cy - 14), y, 2, 2);
      pen(cx - 9 * k, cy - 15, cx + 9 * k, cy - 15, 3, 2);
    };
    if (o === 0) {
      part(() => box(19, 13 + bob, 37, 51, 0.15));
      part(() => box(20, 14 + bob, 34, 48, (x, y) => (mod(y - bob, 2) < 1 ? 0.45 : 1)), 1);
      part(() => box(17, 11 + bob, 36, 50, cover));
      pen(20.4, 12 + bob, 20.4, 60 + bob, 1, 2);
      emblem(36, 33 + bob, 30);
      if (f < 6) glint(46, 18 + f, 9 - abs(f - 2) * 2);
      return;
    }
    const c = cos(o * PI);
    const spine = 19 + 17 * o;
    const w = 29;
    const page = (x, y) => (x < spine + 2 ? 0.3 : x < spine + 4.5 ? 0.7 : 1);
    part(() => box(spine - 1, 13, w + 4, 50, cover));
    part(() => box(spine, 14, w, 47, page));
    if (c < 0) {
      const lw = -c * 30;
      part(() => box(spine - lw - 3, 13, lw + 3, 50, cover));
      part(() => box(spine - lw, 14, lw, 47, (x) => (x > spine - 2 ? 0.3 : x > spine - 4.5 ? 0.7 : 1)));
    }
    if (c >= 0) {
      const cw = c * 30, sk = (1 - c) * 4;
      part(() => poly([[spine, 13], [spine + cw + 1, 13 - sk], [spine + cw + 1, 63 - sk], [spine, 63]], cover), 2, 1);
      if (cw > 24) emblem(spine + cw / 2, 33 - sk / 2, cw);
    }
    pen(spine, 14, spine, 61, 2, 1);
    if (o >= 1) {
      for (let y = 20; y <= 26; y += 3) pen(10, y, 20, y, 2, 1);
      part(() => box(23, 18, 9, 11, 0.72), 1);
      part(() => { ell(27.5, 22, 2.4, 2.4, 0.15); ell(27.5, 28, 3.4, 2, 0.15); }, 0);
      const stamps = [[16, 39, 15, 0.1, 6.4], [49, 24, 19, 0.45, 7.2], [27, 51, 23, 0.25, 6.4], [55, 45, 27, 0.6, 6], [43, 51, 31, 0.35, 5]];
      stamps.forEach((s, n) => {
        const t = f - s[2];
        if (t < 0) return;
        const r = s[4] * (t === 0 ? 1.4 : t === 1 ? 1.15 : 1);
        const ring = arcPts(s[0], s[1], r, 0, TAU);
        if (n % 2) for (let i = 0; i < ring.length - 1; i += 5) path(ring.slice(i, i + 4), 2, 1);
        else path(ring, 2, 1);
        if (n % 3 === 0) { path(arcPts(s[0], s[1], r - 2.2, 0, TAU), 1, 1); fill(s[0], s[1], r * 0.28, 1); }
        else if (n % 3 === 1) part(() => poly([[s[0], s[1] - r * 0.55], [s[0] + r * 0.6, s[1] + r * 0.4], [s[0] - r * 0.6, s[1] + r * 0.4]], s[3]), 1);
        else part(() => box(s[0] - r * 0.6, s[1] - r * 0.3, r * 1.2, r * 0.6, s[3]), 1);
        if (t < 3) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; ink([[s[0] + cos(a) * (r + 1.5 + t), s[1] + sin(a) * (r + 1.5 + t)], [s[0] + cos(a) * (r + 3 + t), s[1] + sin(a) * (r + 3 + t)]], 1); }
      });
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return passport_book_mono;
},
function(){
const mud_splat_mono = (() => {
  // べちゃりと泥はね　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  zoom(0.97);
  function scene(f) {
    const cx = 36, cy = 37;
    const mud = (x, y, u, v) => (rnd(x * 1.1, y * 1.1) > 0.9 ? 0.6 : clamp(0.24 - u * 0.2 - v * 0.3, 0, 0.62));
    const blob = (x, y, r) => { part(() => ell(x, y, r, r, mud), 2, 1); if (r > 2) fill(x - r * 0.4, y - r * 0.45, r * 0.22, 2); };
    if (f < 6) {
      const t = f / 6;
      const x = 12 + t * 24, y = 58 - t * 21, r = 6 + t * 3;
      part(() => chain([[x - 9, y + 8], [x - 4, y + 4], [x, y]], 1, r * 0.8, 0.3), 2, 1);
      blob(x, y, r);
      for (let k = 0; k < 4; k++) ink([[x - 14 + k * 3, y + 4 + k * 3], [x - 10 + k * 3, y + 1 + k * 3]], 1);
      for (const q of [[52, 20], [58, 30], [46, 14]]) blob(q[0], q[1] + f, 2.2);
      return;
    }
    const t = f - 6;
    const grow = min(1, (t + 1) / 5);
    const fall = max(0, t - 10);
    const shrink = t < 30 ? 1 : max(0, 1 - (t - 30) / 11);
    const g = grow * (0.35 + 0.65 * shrink);
    const spikes = [[-2.75, 27, 3.6], [-2.2, 25, 3], [-1.62, 28, 3.8], [-1.05, 24, 3], [-0.45, 28, 3.6], [0.15, 22, 2.8], [3.35, 24, 2.8], [0.75, 17, 2.6], [2.35, 18, 2.6]];
    if (shrink > 0) {
      const skin = (x, y) => {
        const d = hypot(x - cx, y - cy) / (30 * g + 1);
        return rnd(x * 1.1, y * 1.1) > 0.91 ? 0.65 : clamp(0.3 - (x - cx + (y - cy) * 1.4) / 90 - d * 0.1, 0.04, 0.55);
      };
      part(() => {
        for (const s of spikes) {
          const L = s[1] * 0.95 * g;
          const x = cx + cos(s[0]) * L, y = cy + sin(s[0]) * L + min(5, fall * 0.2);
          cap(cx + cos(s[0]) * 7, cy + sin(s[0]) * 6, x, y, s[2] + 1.5, 1.2, skin);
          ell(x, y, s[2] * (0.5 + shrink * 0.5), s[2] * (0.5 + shrink * 0.5), skin);
        }
        ell(cx, cy, 16 * g + 1, 14 * g + 1, skin);
        for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.3; ell(cx + cos(a) * 14 * g, cy + sin(a) * 12 * g, 4.5 * g, 4.5 * g, skin); }
      }, 2, 1);
      part(() => ell(cx - 1, cy - 1, 9.5 * g, 8 * g, (x, y, u, v) => clamp(0.3 - u * 0.3 - v * 0.45, 0, 0.75)), 1);
      path([[cx - 8 * g, cy - 3 * g], [cx - 6 * g, cy - 6.6 * g], [cx - 2 * g, cy - 8 * g]], 3, 2);
      fill(cx + 4 * g, cy + 3 * g, 1 * g, 2); fill(cx - 14 * g, cy + 3 * g, 1.1 * g, 2); fill(cx + 9 * g, cy - 11 * g, 1.1 * g, 2);
    }
    for (const d of [[-10, 0, 1], [1, 3, 1.35], [11, 6, 0.85]]) {
      const u = t - d[1] - 3;
      if (u < 0 || shrink <= 0.15) continue;
      const len = min(19, u * 0.8 * d[2]) * (0.4 + 0.6 * shrink);
      const x = cx + d[0], y0 = cy + 9 * g, y1 = min(64, y0 + len);
      part(() => cap(x, y0, x, y1, 2.4, 1.3, [0.05, 0.45]), 2, 1);
      blob(x, y1, 2.8 * (0.5 + 0.5 * shrink));
    }
    const dots = [[-2.5, 30], [-1.9, 29], [-1.3, 31], [-0.7, 30], [0, 29], [3.0, 30], [0.5, 27], [2.6, 27]];
    dots.forEach((s, i) => {
      const L = s[1] * 0.95 * min(1, 0.4 + t / 8);
      const x = cx + cos(s[0]) * L, y = cy + sin(s[0]) * L + fall * fall * 0.02 * (1 + i % 3);
      if (y < 64 && t < 34 - i) blob(x, y, 1.5 + (i % 2) * 0.8);
    });
    if (t < 4) for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ink([[cx + cos(a) * (22 + t * 2), cy + sin(a) * (22 + t * 2)], [cx + cos(a) * (25 + t * 2), cy + sin(a) * (25 + t * 2)]], 1); }
    if (t >= 34) { const k = t - 34; blob(cx - 24 + k * 3 - 2, cy + 23 - k * 1.5, 1.5 + k * 0.5); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mud_splat_mono;
},
function(){
const mammatus_cloud_mono = (() => {
  // こぶが垂れる乳房雲　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      const top = (x, y) => clamp(1.05 - (y - 8) / 30 + (rnd(x * 0.9, y * 0.9) - 0.5) * 0.08, 0.3, 1);
      ell(19, 22, 14, 11, top); ell(36, 17, 17, 12, top); ell(53, 22, 14, 11, top);
      ell(11, 28, 8, 7, top); ell(61, 28, 8, 7, top);
      box(8, 24, 57, 10, top);
    });
    for (const q of [[28, 12, 8], [46, 15, 7], [15, 19, 6], [56, 21, 5]]) path(arcPts(q[0], q[1] + 7, q[2], -2.6, -1.0), 2, 1);
    part(() => ell(36, 33, 31, 7, (x, y) => (y < 31 ? 0.45 : 0.22)), 1);
    const lobe = (x, y, r, k, lift) => {
      const s = sin(ph * 2 - x * 0.14 + k);
      const yy = y + s * 1.6, ry = r * (1.04 + 0.08 * s);
      part(() => ell(x, yy, r, ry, (i, j, u, v) => {
        if (v < -0.5) return 0.18 + lift;
        const l = v * 0.9 - u * 0.32 + s * 0.2 * u;
        return clamp(0.22 + l * 0.85 + lift, 0.08, 1);
      }), 1);
    };
    for (const q of [[13, 36, 6], [24, 38, 6.5], [37, 37, 6], [49, 39, 6.5], [60, 36, 5.5]]) lobe(q[0], q[1], q[2], 1.6, -0.12);
    for (const q of [[18, 44, 7], [31, 47, 8], [45, 45, 7.5], [56, 43, 6]]) lobe(q[0], q[1], q[2], 0, 0);
    for (const q of [[10, 42, 4.5], [24, 54, 5], [39, 55, 6], [52, 52, 5], [63, 40, 4]]) lobe(q[0], q[1], q[2], 3.1, 0.04);
    for (let i = 0; i < 3; i++) {
      const x = 8 + mod(f * 1.15 + i * 19, 52);
      ink([[x, 63 + i * 1.6], [x + 7, 63 + i * 1.6]], i === 1 ? 2 : 1);
    }
    if (f % 24 < 7) glint(63, 14, 10 - abs(f % 24 - 3) * 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mammatus_cloud_mono;
},
function(){
const crucible_heating_mono = (() => {
  // 素焼きるつぼの加熱　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    stamp("stand", () => {
      part(() => { cap(17, 41, 11, 65, 2, 2.3, [0.1, 0.75]); cap(55, 41, 61, 65, 2, 2.3, [0.05, 0.6]); });
      part(() => cap(36, 55, 36, 63, 3.4, 3.4, [0.3, 1]));
      part(() => ell(36, 64, 12, 3, [0.1, 0.8]));
      part(() => box(31, 52, 11, 4, (x) => (x < 34 ? 1 : x > 39 ? 0.25 : 0.6)));
      part(() => cap(40, 59, 50, 62, 1.3, 1.3, 0.3), 1);
    });
    const s = sin(ph * 6), s2 = cos(ph * 8);
    part(() => poly([[30, 51], [29, 46], [31 + s, 40], [34, 44], [36 + s2, 37], [39, 44], [42 - s, 40], [43, 46], [42, 51]], 0.3));
    part(() => poly([[32, 51], [32, 47], [34 + s2, 43], [36, 46], [38 - s, 42], [40, 47], [40, 51]], 0.7), 1);
    part(() => ell(36, 49, 2.5 + s * 0.3, 3.5 + s2 * 0.5, 1), 0);
    part(() => chain([[13, 40], [59, 40]], 2.3, 2.3, (x, y) => (mod(x, 6) < 1 ? 0.05 : y < 39.4 ? 1 : 0.65)));
    part(() => chain([[13, 40], [24, 34], [48, 34], [59, 40]], 1.7, 1.7, [0.1, 0.7]), 1);
    part(() => poly([[21, 18], [51, 18], [48, 31], [43, 38], [29, 38], [24, 31]], (x, y) => (rnd(x * 1.2, y * 1.2) > 0.93 ? 0.25 : clamp(1.2 - (x - 21) / 34, 0.28, 1))), 2, 1);
    const glow = 0.5 + 0.5 * sin(ph * 2);
    part(() => poly([[28, 34], [44, 34], [43, 38], [29, 38]], (x) => (x > 32 && x < 40 ? 0.72 : 0.4) + glow * 0.3 - 0.15), 1);
    for (let x = 28; x <= 44; x += 4) ink([[x, 34], [x, 32 - glow * 1.6]], 1);
    part(() => ell(36, 18.5, 16, 3.2, (x, y) => (y < 18.4 ? 0.15 : clamp(0.45 + glow * 0.5 - abs(x - 36) / 60, 0.1, 1))));
    const j = f % 12 < 6 ? [0, -2, -3, -1, 0, -1][f % 6] : 0;
    const tl = f % 12 < 3 ? -1.5 : f % 12 < 6 ? 1.5 : 0;
    part(() => poly([[20, 15 + j - tl], [26, 11 + j - tl * 0.5], [36, 10 + j], [46, 11 + j + tl * 0.5], [52, 15 + j + tl], [36, 17 + j]], (x, y) => (x < 30 ? 1 : x < 42 ? 0.82 : 0.55)), 2, 1);
    part(() => ell(36, 8.4 + j, 3.5, 2.8, [0.4, 1]));
    if (j < -1) { ink([[18, 14], [14, 11.5]], 1); ink([[54, 14], [58, 11.5]], 1); }
    for (let k = 0; k < 2; k++) {
      const rise = mod(f + k * 6, 12) * 0.5;
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push([(k ? 59 : 13) + sin(i * 1.1 - ph * 4) * 1.8, 28 - i * 2 - rise]);
      ink(pts, 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crucible_heating_mono;
},
function(){
const sarong_wrap_mono = (() => {
  // 腰に巻くサロン　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wave = (y) => sin(ph * 2 - y * 0.16) * max(0, (y - 24) / 14);
    part(() => poly([[25, 6], [47, 6], [45, 12], [48, 20], [24, 20], [27, 12]], (x) => (x < 30 ? 1 : x > 42 ? 0.6 : 0.85)));
    pen(36, 12.6, 36, 14.6, 2, 1);
    part(() => { cap(29, 56, 28, 65, 3, 2.6, [0.55, 1]); cap(43, 56, 44, 65, 3, 2.6, [0.55, 1]); });
    part(() => { ell(26, 66, 4.5, 2.2, [0.6, 1]); ell(46, 66, 4.5, 2.2, [0.6, 1]); });
    const left = [], right = [];
    for (let y = 17; y <= 59; y += 6) {
      const k = (y - 17) / 42;
      const w = y < 26 ? 13 + (y - 17) * 0.45 : 17 + sin(k * 2.6) * 1.5 - k * 2;
      left.push([36 - w + wave(y), y]);
      right.push([36 + w + wave(y), y]);
    }
    // ろうけつ染めの模様
    const pattern = (x, y) => {
      const u = x - wave(y), v = y + sin(ph * 2 - x * 0.22) * 1.6 - 17;
      const fold = sin((u - 36) * 0.42 - y * 0.02 + 0.6);
      const sh = fold < -0.6 ? 0.22 : 0;
      if (v < 4) return 0.15;
      if (v < 6 || (v >= 30 && v < 32)) return 1 - sh;
      if (v >= 32) return mod(u + v, 6) < 2.2 ? 1 - sh : 0.12;
      const a = mod(u + v, 12), b = mod(u - v, 12);
      const dx = mod(u, 12) - 6, dy = mod(v, 12) - 6, m = abs(dx) + abs(dy);
      if (m <= 1.7) return 1;
      if (a < 1.8 || b < 1.8) return 0.02;
      if (m >= 3.4 && m < 4.8) return 0.92 - sh;
      return 0.38 - sh * 0.8;
    };
    part(() => poly(left.concat(right.slice().reverse()), pattern), 2, 1);
    path([[38, 25], [44 + wave(56), 58]], 2, 1); path([[39.6, 25], [45.6 + wave(56), 58]], 2, 2);
    part(() => poly([[22, 16], [50, 16], [52, 22], [36, 24], [20, 22]], (x, y) => (y < 17.6 ? 1 : mod(x, 5) < 1.2 ? 0.1 : 0.55)), 2);
    const s = sin(ph * 2), s2 = sin(ph * 2 - 1.3);
    part(() => poly([[37, 23], [43, 22], [51 + s * 3, 32 + s], [56 + s2 * 4, 45], [50 + s2 * 4, 43 + s2], [47 + s2 * 3, 48], [43 + s * 2, 35]], (x, y) => (mod(x + y, 5) < 1.4 ? 0.9 : 0.25)), 2, 1);
    part(() => chain([[40, 24], [47 + s * 3, 33], [51 + s2 * 4, 43]], 1.2, 1.8, 1), 1);
    part(() => poly([[36, 23], [40, 25], [40 + s2, 37], [36 + s2 * 2, 40], [33 + s, 33]], 0.62), 2, 1);
    fill(36 + s, 31, 0.9, 1); fill(37 + s, 34, 0.9, 1); fill(36 + s2, 37, 0.9, 1);
    part(() => ell(38, 21.5, 5, 4, [0.25, 0.9]), 2, 1);
    part(() => { ell(34, 19.5, 3.5, 2.6, [0.1, 0.7]); ell(43, 20, 3.2, 2.4, [0.1, 0.7]); }, 1);
    if (abs(s) > 0.8) { const d = s > 0 ? 1 : -1; ink([[60 + d, 34], [62 + d, 37]], 1); ink([[62 + d, 40], [62.6 + d, 43]], 1); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sarong_wrap_mono;
},
function(){
const wobbegong_mono = (() => {
  // 海底に化けるオオセ　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const gulp = f >= 27 && f < 35 ? 1 : f >= 24 && f < 27 ? (f - 23) / 4 : f >= 35 && f < 39 ? (39 - f) / 5 : 0;
    for (let k = 0; k < 2; k++) {
      const bx = k ? 62 : 54;
      part(() => chain([[bx, 52], [bx + 2 + sin(ph * 2 + k) * 2, 40], [bx + sin(ph * 2 + k + 1.5) * 3, 26 + k * 8]], 2, 1.3, 0.3));
    }
    const sand = (x, y) => (rnd(x * 1.1, y * 1.1) > 0.8 ? 0.1 : y < 54 ? 0.95 : 0.7);
    part(() => ell(36, 58, 31, 9, sand));
    const tw = sin(ph) * 2;
    // まだら模様つきの体
    const spots = [[20, 36, 3.4], [33, 37, 4], [44, 41, 3.2], [29, 45, 3], [40, 50, 3.4], [53, 45, 2.6], [17, 45, 2.4], [37, 44, 2], [59, 41, 2]];
    const hide = (x, y) => {
      for (const s of spots) {
        const q = hypot(x - s[0], (y - s[1]) / 0.75) / s[2];
        if (q < 0.45) return 0.4;
        if (q < 1) return 0.08;
        if (q < 1.5 && mod(atan2(y - s[1], x - s[0]) * 7 / TAU, 1) < 0.55 && q > 1.2) return 1;
      }
      return rnd(x * 1.2, y * 1.2) > 0.86 ? 0.2 : clamp(0.72 - (y - 34) / 60, 0.45, 0.75);
    };
    part(() => poly([[52, 40], [60, 36 + tw], [66, 27 + tw], [66, 39 + tw], [63, 46 + tw], [54, 50]], (x, y) => (mod(x - y * 0.4, 4) < 1.2 ? 0.15 : 0.45)), 2, 1);
    part(() => { poly([[30, 48], [38, 62], [48, 60], [46, 47]], 0.35); poly([[38, 34], [46, 24], [52, 27], [50, 38]], 0.35); }, 2, 1);
    part(() => { ell(27, 44, 21, 12.5, hide); chain([[34, 44], [48, 43], [60, 43 + tw * 0.5]], 9, 3.5, hide); }, 2, 1);
    for (const e of [[17, 36], [27, 33]]) {
      part(() => ell(e[0], e[1], 3.2, 2.8, 1), 2);
      if (gulp >= 1) pen(e[0] - 2, e[1], e[0] + 1.6, e[1], 2, 1);
      else { fill(e[0] - 0.2, e[1] + 0.2, 1.6, 1); fill(e[0] - 0.8, e[1] - 0.6, 0.6, 2); }
    }
    const mh = 1.2 + gulp * 5.5;
    part(() => ell(17, 50, 11 - gulp * 1.5, mh, (x, y) => (y > 50 + mh * 0.35 ? 0.3 : 0)), 1);
    pen(8, 49 - mh * 0.75, 26, 49 - mh * 0.75, 2, 2);
    if (gulp > 0.5) for (let x = 11; x <= 23; x += 3) {
      part(() => poly([[x, 50 - mh + 0.5], [x + 2, 50 - mh + 0.5], [x + 1, 50 - mh + 3]], 1), 0);
      part(() => poly([[x, 50 + mh - 0.5], [x + 2, 50 + mh - 0.5], [x + 1, 50 + mh - 3]], 1), 0);
    }
    // 房
    const tassel = [[9, 45, -5, -1], [7, 49, -4, 2], [9, 52 + mh * 0.4, -3, 5], [14, 51 + mh * 0.8, -1, 6], [20, 51 + mh * 0.8, 1, 6], [25, 50 + mh * 0.5, 3, 5], [10, 41, -5, -4]];
    tassel.forEach((t, i) => {
      const w = sin(ph * 3 + i * 1.3) * 1.6;
      const mx = t[0] + t[2] * 0.6 + w * 0.5, my = t[1] + t[3] * 0.6;
      part(() => {
        chain([[t[0], t[1]], [mx, my], [t[0] + t[2] + w, t[1] + t[3] + w * 0.3]], 1.6, 0.9, i % 2 ? 0.45 : 1);
        cap(mx, my, mx + t[2] * 0.2 - w, my + 3, 0.9, 0.7, i % 2 ? 0.45 : 1);
      }, 1, 1);
    });
    if (f < 30) {
      let x, y;
      if (f < 12) { x = 34 - f * 2; y = 14 + f * 2.6; }
      else if (f < 24) { x = 10 + (f - 12) * 0.2; y = 45 + sin(f) * 1.5 + (f < 16 ? (16 - f) * 0.4 : 0); }
      else { const t = (f - 23) / 7; x = 12 + t * 6; y = 45 + t * 5; }
      const sz = f < 24 ? 1 : 1 - (f - 23) / 9;
      part(() => {
        ell(x, y, 4.5 * sz, 2.8 * sz, [0.75, 1]);
        poly([[x + 3 * sz, y], [x + 8 * sz, y - 3 * sz], [x + 8 * sz, y + 3 * sz]], 0.6);
      }, 2, 1);
      fill(x - 2 * sz, y - 0.6, 0.8 * sz, 1);
    }
    if (f >= 26 && f < 34) for (let i = 0; i < 6; i++) { const t = mod(f * 2 + i * 3, 10) / 10; bead(5 + t * 6, 36 + i * 4.5 + t * (14 - i * 4.5), 0.9); }
    if (f >= 36 || f < 6) { const u = (f + 12) % 48; bead(14 - (u % 5), 34 - u * 0.9, 1.5); bead(20, 28 - u * 0.8, 1.1); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wobbegong_mono;
}
]);
