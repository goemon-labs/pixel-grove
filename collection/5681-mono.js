window.pixelBatch("5681-mono",[
function(){
const tamarind_water_mono = (() => {
  // タマリンドの冷たい水　1bit 12fps 48コマ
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
    part(() => cap(36, 40, 45, 8, 2, 2, (x, y) => (mod(y - x * 0.3, 5) < 2 ? 0.25 : 1)));
    part(() => poly([[14, 17], [46, 17], [42, 64], [18, 64]], (x) => (x < 18 ? 1 : x > 41 ? 0.65 : 0.92)));
    part(() => {
      poly([[17, 25], [43, 25], [40, 60], [20, 60]], (x, y) => clamp(0.62 - (x - 20) / 55 - (y - 25) / 110, 0.1, 0.65));
      ell(30, 25, 12.8, 3, 0.75);
    }, 1);
    pen(18, 25, 42, 25, 1, 2);
    // 回る氷
    for (let i = 0; i < 3; i++) {
      const a = ph + i * TAU / 3;
      const cx = 29.5 + cos(a) * 7, cy = 33 + i * 6 + sin(a) * 3, r = 4.8;
      const t = a * 0.7;
      const sq = [0, 1, 2, 3].map((k) => [cx + cos(t + k * TAU / 4) * r * 1.15, cy + sin(t + k * TAU / 4) * r * 1.05]);
      part(() => poly(sq, (x, y) => ((x - cx) + (y - cy) < -1.5 ? 1 : (x - cx) + (y - cy) > 2.5 ? 0.45 : 0.8)), 2);
      pen(cx - 2.4, cy - 0.5, cx - 0.5, cy - 2.4, 2, 2);
    }
    pen(18, 19, 22, 58, 2, 2); pen(40, 29, 39, 43, 2, 2);
    pen(15, 18, 45, 18, 2, 2); pen(19, 62.4, 41, 62.4, 2, 2);
    part(() => cap(41.2, 21, 45, 8, 2, 2, (x, y) => (mod(y - x * 0.3, 5) < 2 ? 0.25 : 1)));
    // 水滴
    for (const d of [[20, 30, 0], [39, 22, 17], [35, 38, 31], [23, 40, 40]]) {
      const t = mod(f + d[2], 48) / 48;
      const y = d[1] + t * t * 22;
      part(() => { ell(d[0], y + 0.6, 1.4, 1.6, 1); poly([[d[0] - 1.1, y + 0.2], [d[0], y - 2.6], [d[0] + 1.1, y + 0.2]], 1); }, 1);
    }
    // さや
    const pod = (x, y, u, v) => (rnd(x * 1.5, y * 1.5) > 0.85 ? 0.1 : clamp(0.42 - u * 0.25 - v * 0.35, 0.08, 0.8));
    part(() => { ell(46, 63, 4, 3.5, pod); ell(52, 60, 4.5, 4, pod); ell(58, 56, 4.5, 4, pod); ell(62, 49, 4, 4.5, pod); cap(62, 45, 61, 41, 1.3, 1, 0.2); });
    part(() => { ell(46, 56, 4, 3.6, pod); ell(51, 51, 4.5, 4, pod); ell(52, 45, 3.6, 3.6, pod); });
    part(() => { ell(50, 52, 2.6, 2, [0, 0.4]); ell(52, 46, 2, 2, [0, 0.4]); }, 1);
    fill(49, 51, 0.6, 2); fill(51, 45, 0.5, 2);
    part(() => { ell(56, 39, 5.4, 2.6, [0.3, 1], -0.25); ell(49, 37, 3.4, 2, [0.3, 1], 0.3); });
    pen(52, 40, 60, 38, 1, 1);
    if (f % 24 < 5) glint(16, 21, 8 - abs(f % 24 - 2) * 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tamarind_water_mono;
},
function(){
const teething_ring_mono = (() => {
  // 赤ちゃんの歯固めリング　1bit 12fps 48コマ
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
    const a = 0.34 * sin(ph);
    const cx = 36 + a * 10, cy = 44;
    const P = (ang, r) => [cx + cos(ang + a) * r, cy + sin(ang + a) * r];
    const flop = sin(ph - 0.9) * 2.5;
    for (const s of [-1, 1]) {
      const b = P(-PI / 2 + s * 0.22, 19);
      const mid = [b[0] + s * 6 + flop * 0.5, b[1] - 9], tip = [b[0] + s * 8 + flop * 1.4, b[1] - 17 + (s > 0 ? 2 : 0)];
      part(() => chain([b, mid, tip], 3.4, 4.5, [0.72, 1]));
      part(() => chain([[b[0] + s * 2, b[1] - 3], mid, [tip[0], tip[1] + 1]], 1.2, 2.1, 0.45), 1);
    }
    part(() => {
      const ring = [];
      for (let i = 0; i <= 24; i++) ring.push(P(i * TAU / 24, 18));
      chain(ring, 3.3, 3.3, (x, y) => {
        const r = hypot(x - cx, y - cy), t = atan2(y - cy, x - cx) - a;
        return mod(r * 1.5 + sin(t * 5) * 0.8, 2.6) < 0.7 ? 0.1 : r > 19 ? 0.4 : r < 16.5 ? 0.85 : 0.68;
      });
    });
    const k = P(-PI / 2, 18);
    part(() => ell(k[0], k[1], 6, 4.6, [0.7, 1]));
    fill(k[0] - 2.2, k[1], 0.9, 1); fill(k[0] + 2.2, k[1], 0.9, 1);
    path([[k[0] - 1.2, k[1] + 1.6], [k[0], k[1] + 2.4], [k[0] + 1.2, k[1] + 1.6]], 1, 1);
    // 玉
    const gather = clamp(sin(ph - 0.7) * 1.8, -1, 1);
    const tones = [
      [0.3, 0.9],
      (x, y, u, v) => (mod(y * 0.9, 3) < 1.2 ? 0.15 : 1),
      [0.75, 1],
      (x, y, u, v) => (mod(floor(x * 0.6) + floor(y * 0.6), 2) ? 0.2 : 0.95),
      [0.08, 0.65]
    ];
    for (let i = 0; i < 5; i++) {
      const base = PI / 2 + (i - 2) * 0.46;
      const tight = PI / 2 + (i - 2) * 0.4 - gather * 0.45;
      const p = P(base + (tight - base) * abs(gather) - a, 18);
      part(() => ell(p[0], p[1], 4.4, 4.4, tones[i]), 2, 1);
      fill(p[0] - 1.6, p[1] - 1.8, 1, 2);
    }
    if (abs(cos(ph - 0.7)) < 0.25) {
      const s = sin(ph - 0.7) > 0 ? -1 : 1;
      ink([[cx + s * 19, 61], [cx + s * 23, 58]], 1);
      ink([[cx + s * 20, 64], [cx + s * 24, 64]], 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return teething_ring_mono;
},
function(){
const parkour_vault_mono = (() => {
  // パルクールの壁越え　1bit 12fps 48コマ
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
    part(() => box(5, 62, 62, 4, (x, y) => (y < 63.2 ? 1 : mod(x + f * 2, 12) < 2 ? 0 : 0.55)));
    const wx = 36 + mod((24 - f) * 1.5 + 36, 72) - 36;
    if (wx > 8 && wx < 64) {
      const l = max(5, wx - 5), r = min(66, wx + 5);
      part(() => box(l, 47, r - l, 15, (x, y) => {
        if (y < 50) return 1;
        if (mod(y - 50, 4) > 3 || mod(x - wx + mod(floor((y - 50) / 4), 2) * 3, 6) < 0.8) return 0;
        return x > wx + 2 ? 0.45 : 0.75;
      }));
    }
    const run = (p) => {
      const s = sin(p), c = cos(p);
      return [[33, 45 - abs(c) * 2], [37, 33 - abs(c) * 2], [40, 24 - abs(c) * 2],
        [37 + s * 10, 42 - c * 2], [37 - s * 10, 42 + c * 2],
        [33 + s * 12, 58 - max(0, c) * 8], [33 - s * 12, 58 - max(0, -c) * 8]];
    };
    const keys = [
      [0, run(0)], [6, run(PI)], [12, run(TAU)],
      [17, [[34, 39], [37, 29], [41, 20], [46, 44], [28, 28], [40, 52], [22, 48]]],
      [23, [[34, 35], [42, 34], [49, 27], [39, 46], [52, 24], [19, 34], [23, 42]]],
      [28, [[37, 43], [39, 31], [42, 22], [48, 34], [31, 27], [50, 53], [39, 57]]],
      [32, [[37, 51], [42, 47], [46, 47], [50, 58], [45, 59], [34, 58], [27, 56]]],
      [42, run(0)], [48, run(0)]
    ];
    const shoe = [0.7, 1];
    if (f >= 32 && f < 39) {
      const a = (f - 32) / 7 * TAU;
      const R = (ang, r) => [36 + cos(ang + a) * r, 50 + sin(ang + a) * r];
      part(() => ell(36, 50, 11, 11, [0.25, 0.85]));
      part(() => chain([R(1.2, 7), R(2.3, 11), R(3.3, 8)], 3, 2.4, [0, 0.35]), 2, 1);
      part(() => { const p = R(3.6, 8); ell(p[0], p[1], 3, 2.6, shoe); });
      part(() => { const p = R(-0.4, 8); ell(p[0], p[1], 6, 6, [0.8, 1]); }, 2);
      part(() => { const p = R(-0.8, 10); ell(p[0], p[1], 4.5, 4.5, 0); });
      part(() => { chain([R(0.3, 5), R(0.9, 10)], 2.2, 1.8, [0.3, 1]); const p = R(1, 11); ell(p[0], p[1], 2, 2, 0.9); });
      for (let k = 0; k < 3; k++) ink(arcPts(36, 50, 15.5, a - 2.4 - k * 0.6, a - 2 - k * 0.6), 1);
    } else {
      let i = 0;
      while (keys[i + 1][0] <= f) i++;
      const a = keys[i], b = keys[i + 1], t = (f - a[0]) / (b[0] - a[0]);
      let pose = a[1].map((q, k) => [q[0] + (b[1][k][0] - q[0]) * t, q[1] + (b[1][k][1] - q[1]) * t]);
      if (f < 12 || f >= 42) pose = run(f * TAU / 12 + 1.3);
      if (f >= 39 && f < 42) pose = [[34, 50], [39, 41], [43, 33], [46, 52], [36, 50], [40, 58], [27, 57]];
      const [hip, sh, hd, h1, h2, f1, f2] = pose;
      const elbow = (h) => [(sh[0] + h[0]) / 2 - 2, (sh[1] + h[1]) / 2 + 2];
      const knee = (ft) => [(hip[0] + ft[0]) / 2 + 3, (hip[1] + ft[1]) / 2 - 1];
      part(() => { chain([sh, elbow(h2), h2], 2.6, 2, 0.4); ell(h2[0], h2[1], 2.1, 2.1, 0.6); });
      part(() => { chain([hip, knee(f2), f2], 3.4, 2.4, 0.15); ell(f2[0] + 1, f2[1] + 1, 3.6, 2.4, 0.6); });
      part(() => cap(hip[0], hip[1], sh[0], sh[1], 4.6, 5.8, [0.45, 1]));
      part(() => chain([hip, knee(f1), f1], 3.6, 2.6, [0, 0.4]), 2, 1);
      part(() => ell(f1[0] + 1, f1[1] + 1, 3.8, 2.6, shoe));
      part(() => ell(hd[0], hd[1], 6.5, 6.5, [0.85, 1]));
      part(() => poly([[hd[0] - 7, hd[1] + 2], [hd[0] - 6, hd[1] - 5], [hd[0], hd[1] - 8], [hd[0] + 6, hd[1] - 4], [hd[0] + 2, hd[1] - 3], [hd[0] - 2, hd[1] + 1], [hd[0] - 4, hd[1] + 5]], 0), 1);
      pen(hd[0] - 5, hd[1] - 3, hd[0] + 6, hd[1] - 2, 2, 2);
      fill(hd[0] + 3, hd[1] + 0.4, 1, 1);
      pen(hd[0] + 2.5, hd[1] + 3.6, hd[0] + 4.5, hd[1] + 3.4, 1, 1);
      part(() => { chain([sh, elbow(h1), h1], 2.8, 2.1, [0.55, 1]); ell(h1[0], h1[1], 2.4, 2.4, 0.92); });
    }
    if (f < 17 || f >= 42) for (let k = 0; k < 3; k++) { const x = 17 - mod(f * 3 + k * 5, 12); ink([[x, 30 + k * 9], [x + 6, 30 + k * 9]], 1); }
    if (f >= 28 && f < 34) for (let k = 0; k < 4; k++) { const d = f - 28; bead(46 - d * 3 - k * 2, 59 - (k % 2) * 3, 1.3); bead(52 + d + k, 60 - (k % 3) * 2, 1.1); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return parkour_vault_mono;
},
function(){
const haggis_mono = (() => {
  // スコットランドのハギス　1bit 12fps 48コマ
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
    still("plate", () => {
      part(() => ell(36, 54, 32, 12, [0.75, 1]));
      part(() => ell(36, 53, 27, 9, (x, y) => (y < 49 ? 0.6 : 1)), 1);
      for (let i = 0; i < 26; i++) { const a = i * TAU / 26; fill(36 + cos(a) * 29.5, 54 + sin(a) * 10.4, 0.9, 1); }
      // かぶと芋
      const turn = (x, y, u, v) => (rnd(x * 1.3, y * 1.3) > 0.8 ? 0.2 : clamp(0.55 - u * 0.3 - v * 0.4, 0.15, 0.85));
      part(() => { ell(15, 45, 9, 7, turn); ell(13, 41, 5, 4, turn); });
      part(() => { ell(59, 46, 8, 7, [0.65, 1]); ell(57, 41, 5, 4.5, [0.7, 1]); });
      path([[53, 43], [56, 45], [60, 43], [64, 46]], 1, 1); path([[55, 39], [58, 40], [60, 38]], 1, 1);
      part(() => { ell(60, 37, 3.2, 1.8, [0, 0.5], -0.4); ell(63.5, 40, 2.4, 1.6, [0, 0.5], 0.4); }, 1);
      part(() => ell(34, 40, 18, 14, (x, y, u, v) => (rnd(x * 1.2, y * 1.2) > 0.9 ? 0.15 : clamp(0.66 - u * 0.3 - v * 0.42 - (u * u + v * v > 0.8 ? 0.2 : 0), 0.1, 0.92))));
      pen(24, 29, 30, 27.4, 2, 2);
      part(() => poly([[50, 37], [56, 33], [55, 39], [58, 43], [50, 43]], [0.3, 0.8]));
      part(() => cap(51, 36, 52, 44, 1.3, 1.3, 1), 1);
      // 切り口
      part(() => poly([[18, 33], [27, 29], [34, 34], [39, 45], [34, 53], [24, 50], [20, 44]], (x, y) => {
        const n = rnd(x * 0.8, y * 0.8);
        return n > 0.78 ? 1 : n < 0.3 ? 0 : 0.35;
      }), 2);
      path([[17, 33], [27, 28], [35, 33], [40, 45]], 2, 2);
      path([[15.8, 32.6], [27, 26.8], [36, 32.4], [41.2, 45]], 2, 1);
      part(() => { ell(25, 55, 8, 4, (x, y) => (rnd(x, y) > 0.7 ? 1 : 0.28)); ell(31, 57, 5, 3, (x, y) => (rnd(x, y) > 0.7 ? 1 : 0.28)); });
    });
    const t = mod(f, 24) / 24;
    part(() => ell(30 + t * 6, 50 + min(1, t * 1.6) * 9, 2.2, 1.8, [0.3, 0.9]));
    // 湯気
    for (let s = 0; s < 3; s++) {
      const bx = [22, 36, 48][s];
      const rise = mod(f + s * 5, 12) * 0.5;
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push([bx + sin(k * 0.8 - ph * 3 + s * 2) * 2.2, 24 - k * 1.5 - rise]);
      ink(pts.slice(0, 5), 1); ink(pts.slice(6), 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return haggis_mono;
},
function(){
const mica_flakes_mono = (() => {
  // はがれる雲母の薄片　1bit 12fps 48コマ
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
    const hex = (cx, cy, rx, ry) => [[cx - rx, cy], [cx - rx * 0.5, cy - ry], [cx + rx * 0.55, cy - ry], [cx + rx, cy], [cx + rx * 0.5, cy + ry], [cx - rx * 0.55, cy + ry]];
    stamp("stack", () => {
      part(() => poly([[7, 58], [14, 52], [58, 52], [66, 58], [60, 66], [16, 67]], (x, y) => (rnd(x * 0.7, y * 0.7) > 0.75 ? 0.6 : y < 58 ? 0.35 : 0.12)));
      for (let i = 0; i < 6; i++) {
        const cy = 55 - i * 4.4, cx = 35 + [0, 2, -2, 1, -1, 2][i];
        const rx = 27 - i * 1.3;
        part(() => poly(hex(cx, cy + 2.6, rx, 9), (x, y) => (mod(x, 2) < 1 ? 0 : 0.2)));
        part(() => poly(hex(cx, cy, rx, 9), (x, y) => {
          const d = (x - cx) * 0.6 + (y - cy) * 1.5;
          const base = d < -8 ? 0.82 : d > 8 ? 0.32 : 0.55;
          return i % 2 ? base - 0.18 : base + 0.08;
        }));
        pen(cx - rx + 2, cy, cx - rx * 0.5 + 1, cy - 7.6, 1, 2);
      }
      for (const q of [[24, 30], [30, 34], [42, 28], [46, 36]]) pen(q[0], q[1], q[0] + 6, q[1] - 2, 1, 2);
    });
    // 板の上を流れる光(網点の黒だけを白にする)
    const m = memo.stack;
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (m[i] === 1 && m[i - 1] === 2 && m[i + 1] === 2 && mod(x + y * 2 - f * 6, 98) < 9) buf[i] = 2;
    }
    // はがれる薄片
    const t = f / 48;
    const lift = sin(min(1, t * 1.25) * PI / 2);
    const back = t > 0.8 ? (t - 0.8) / 0.2 : 0;
    const fy = 33 - lift * 19 + back * 19, fx = 35 + sin(t * TAU) * 9;
    const tilt = sin(t * TAU * 2) * 0.35, sq = 0.45 + 0.55 * abs(cos(t * TAU));
    const tr = (k) => hex(0, 0, 16 * k, 7.4 * k).map((q) => [fx + q[0] * cos(tilt) - q[1] * sq * sin(tilt), fy + q[0] * sin(tilt) + q[1] * sq * cos(tilt)]);
    part(() => poly(tr(1), 1), 2, 1);
    part(() => poly(tr(0.76), (x, y) => {
      const band = mod(floor((x - fx + (y - fy) * 1.6 + f * 1.5) / 3.6), 4);
      return [0.15, 0.55, 1, 0.75][band];
    }), 1);
    if (f % 16 < 6) glint(fx + 17, fy - 7, 9 - abs(f % 16 - 3) * 2);
    if ((f + 8) % 16 < 6) glint(11, 36, 8 - abs((f + 8) % 16 - 3) * 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mica_flakes_mono;
},
function(){
const wig_craft_mono = (() => {
  // 水面すれすれの地面効果機　1bit 12fps 48コマ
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
    const b = sin(ph * 2) * 1.5;
    const B = (p) => p.map((q) => [q[0], q[1] + b]);
    part(() => poly([[4, 59], [10, 57], [62, 57], [68, 59], [66, 64], [6, 64]], (x, y) => {
      const w = sin((x + f * 2) * TAU / 12 + y * 1.3);
      return w > 0.7 ? 1 : y > 61 ? 0.1 : 0.4;
    }));
    for (let i = 0; i < 12; i++) {
      const t = mod(i * 3.5 + f * 2, 42);
      const x = 30 + t * 0.86, y = 57 - abs(sin(i * 2.7)) * (5 - t * 0.08) + (i % 3);
      if (x < 66) part(() => ell(x, y, 1.6 - t * 0.015, 1.3 - t * 0.012, 1), 1);
    }
    part(() => poly(B([[30, 36], [44, 24], [51, 24], [43, 37]]), 0.3));
    part(() => poly(B([[49, 38], [57, 15], [65, 15], [63, 39]]), [0.45, 1]));
    part(() => poly(B([[54, 27], [56, 21], [64, 21], [64, 27]]), (x, y) => (mod(x + y, 3) < 1.4 ? 0 : 0.6)), 1);
    part(() => poly(B([[50, 17], [56, 12], [67, 12], [66, 16]]), 0.25));
    part(() => poly(B([[6, 40], [11, 35], [22, 33], [46, 35], [66, 36], [66, 40], [52, 44], [44, 50], [18, 50], [10, 46]]), (x, y) => (y - b < 37.5 ? 1 : y - b < 42 ? 0.86 : y - b < 46 ? 0.62 : 0.4)), 2);
    part(() => poly(B([[9, 45], [48, 45], [43, 50], [18, 50]]), (x, y) => (y - b < 46.5 ? 0.3 : 0.12)), 1);
    path(B([[14, 43], [50, 42.4], [64, 39]]), 1, 1);
    part(() => poly(B([[11, 39], [15, 35.6], [22, 35.6], [22, 39.4]]), (x) => (x < 15.5 ? 1 : 0)), 2);
    for (let x = 27; x < 48; x += 5) { part(() => box(x, 37.6 + b, 2.8, 2.8, 0), 1); fill(x + 0.8, 38.4 + b, 0.6, 2); }
    part(() => { cap(20, 30 + b, 30, 30 + b, 3.6, 3, [0.15, 0.95]); cap(25, 32 + b, 28, 36 + b, 1.3, 1.3, 0.4); });
    pen(22, 27.5 + b, 22, 32.5 + b, 1, 1);
    const pr = f % 4;
    if (pr < 2) ink([[17, 23 + b], [17, 36 + b]], 2);
    else { ink([[17, 26 + b], [17, 33 + b]], 2); ink([[17, 21 + b], [17, 22.5 + b]], 1); ink([[17, 37 + b], [17, 38.5 + b]], 1); }
    part(() => ell(19, 30 + b, 1.6, 2, 0.3), 1);
    part(() => poly(B([[27, 43], [42, 43], [55, 53], [50, 54], [36, 52]]), [0.4, 1]), 2, 1);
    part(() => poly(B([[49, 49], [57, 50], [56, 55], [50, 54]]), 0.2));
    pen(31, 45 + b, 48, 51 + b, 1, 1);
    if (f % 24 < 5) glint(33, 34 + b, 9 - abs(f % 24 - 2) * 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wig_craft_mono;
},
function(){
const azekura_granary_mono = (() => {
  // 高床の校倉造り　1bit 12fps 48コマ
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
    stamp("house", () => {
      for (const x of [14, 26, 46, 58]) {
        part(() => cap(x, 50, x, 63, 3, 3, [0.1, 0.8]));
        part(() => ell(x, 64, 5, 2.4, (i, j) => (rnd(i * 1.5, j * 1.5) > 0.7 ? 0.35 : 0.75)));
      }
      part(() => box(6, 48, 61, 5, (x, y) => (y < 49.6 ? 1 : y < 51.4 ? 0.55 : 0.25)));
      part(() => box(11, 25, 51, 23, (x, y) => {
        const v = mod(y - 25, 3.85);
        if (v < 1.1) return 1;
        if (v > 3) return 0;
        return mod(x + floor((y - 25) / 3.85) * 5, 13) < 1 ? 0.15 : 0.55 - (v - 1.1) * 0.15;
      }));
      for (let r = 0; r < 6; r++) {
        const y = 25 + r * 3.85;
        for (const cx of [10, 62]) {
          part(() => poly([[cx - 4, y + 1.9], [cx, y - 0.3], [cx + 4, y + 1.9], [cx, y + 4.1]], (i, j) => (j < y + 1.9 ? 1 : 0.6)), 1);
          fill(cx, y + 1.9, 0.6, 1);
        }
      }
      // 扉
      part(() => box(28, 29, 17, 19, 0), 1);
      for (const x of [29.2, 37]) part(() => box(x, 30, 6.8, 18, (i) => (mod(i - x, 2.4) < 0.7 ? 0.3 : 0.75)), 1);
      for (const y of [33, 43]) for (const x of [29.2, 37]) { pen(x, y + 0.8, x + 6.4, y + 0.8, 3, 1); fill(x + 2, y + 0.8, 0.5, 2); fill(x + 5, y + 0.8, 0.5, 2); }
      part(() => box(33, 37, 7, 5.4, [0.7, 1]));
      ink([[34.2, 36.6], [34.2, 34.6], [38.4, 34.6], [38.4, 36.6]], 2);
      fill(36.5, 39.2, 0.9, 1); pen(36.5, 39.5, 36.5, 41, 2, 1);
      // 屋根
      part(() => poly([[3, 26], [14, 19], [22, 7], [51, 7], [59, 19], [70, 26]], (x, y) => {
        if (y < 9.4) return 0.85;
        const row = mod(y, 3.6), col = mod(x + floor(y / 3.6) * 2.2, 4.4);
        if (row < 1 || col < 0.8) return 0.05;
        return x < 30 ? 0.68 : x < 46 ? 0.45 : 0.28;
      }));
      part(() => chain([[20, 8], [53, 8]], 2, 2, [0.3, 0.9]));
      part(() => box(5, 24, 63, 3, (x, y) => (y < 25 ? 0.85 : 0.2)));
      part(() => { ell(20, 7, 2.6, 2.6, [0.5, 1]); ell(53, 7, 2.6, 2.6, [0.5, 1]); });
    });
    // 軒下を走る光
    const lx = 8 + (f % 32) * 2;
    if (f % 32 < 29) { beam([[max(6, lx - 7), 26.6], [lx, 26.6]], 3); glint(lx, 26.8, 5); }
    // 錠の輝き
    const s = f - 34;
    if (s >= 0 && s < 9) glint(34, 38, 11 - abs(s - 4) * 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return azekura_granary_mono;
},
function(){
const capsule_endoscope_mono = (() => {
  // 飲むカプセル内視鏡　1bit 12fps 48コマ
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
    const a = -0.55 + 0.22 * sin(ph);
    const ux = cos(a), uy = sin(a), bob = sin(ph * 2) * 1.5;
    const P = (u, v) => [35 + ux * u - uy * v, 39 + bob + uy * u + ux * v];
    const A = P(-13, 0), B = P(8, 0);
    const on = f % 12 < 6;
    part(() => { const d = P(13, 0); ell(d[0], d[1], 12, 12, (x, y, u, v) => (u * u + v * v > 0.62 && u + v > 0 ? 0.55 : 0.94)); });
    part(() => cap(A[0], A[1], B[0], B[1], 12, 12, (x, y) => {
      const u = (x - 35) * ux + (y - 39 - bob) * uy, v = -(x - 35) * uy + (y - 39 - bob) * ux;
      const th = Math.asin(clamp(v / 12, -1, 1)) + ph * 2 + u * 0.05;
      const k = mod(th, TAU / 3);
      if (u > -12 && u < 4) { if (k < 0.2) return 0.05; if (k < 0.42) return 1; }
      const l = -v / 12;
      return l > 0.75 ? 0.6 : l > 0.35 ? 1 : l > 0 ? 0.72 : l > -0.5 ? 0.45 : l > -0.8 ? 0.22 : 0.55;
    }), 2);
    for (const u of [-8, 6]) path([P(u, -12), P(u + 0.6, 0), P(u, 12)], 2, 1);
    path([P(7.6, -10.6), P(8.2, 0), P(7.6, 10.6)], 1, 2);
    const L = P(17, 0);
    part(() => ell(L[0], L[1], 5.8, 5.8, [0.35, 1]));
    part(() => ell(L[0], L[1], 3.8, 3.8, [0, 0.3]), 1);
    fill(L[0] - 1.2, L[1] - 1.4, 1.1, 2); fill(L[0] + 1.3, L[1] + 1.2, 0.6, 2);
    for (const s of [-1, 1]) {
      const p = P(16, s * 8.5);
      part(() => ell(p[0], p[1], 2.1, 2.1, on ? 1 : 0.2));
      if (on) glint(p[0], p[1], 6);
    }
    if (on) for (let k = -2; k <= 2; k++) ink([P(23.5, k * 4), P(27 + (k === 0 ? 2 : 0), k * 5.6)], 1);
    for (let i = 0; i < 2; i++) {
      const t = mod(f + i * 12, 24) / 24;
      const r = 6 + t * 16, o = P(-14, 0);
      ink(arcPts(o[0], o[1], r, a + PI - 0.9, a + PI + 0.9), t < 0.5 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return capsule_endoscope_mono;
},
function(){
const winnowing_basket_mono = (() => {
  // もみをふるう竹の箕　1bit 12fps 48コマ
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
    const ph = (f % 24) * TAU / 24;
    const tilt = -0.2 * sin(ph);
    const lift = -3 * max(0, sin(ph));
    const ct = cos(tilt), st = sin(tilt);
    const P = (x, y) => {
      const dx = x - 36, dy = y - 50;
      return [36 + dx * ct - dy * st, 50 + lift + dx * st + dy * ct];
    };
    const Q = (p) => p.map((q) => P(q[0], q[1]));
    part(() => poly(Q([[14, 44], [56, 41], [64, 54], [55, 62], [17, 63], [8, 54]]), (x, y) => {
      const u = (x - 36) * ct + (y - 50 - lift) * st, v = -(x - 36) * st + (y - 50 - lift) * ct;
      const over = (floor((u + 60) / 4) + floor((v + 60) / 4)) & 1;
      const m = mod(over ? v + 60 : u + 60, 4);
      const tone = m < 0.8 ? 0 : m < 2.2 ? 0.6 : 0.3;
      return v < -4 ? tone * 0.6 : tone;
    }));
    part(() => chain(Q([[14, 44], [8, 54], [17, 63], [55, 62], [64, 54], [56, 41]]), 2.6, 2.6, (x, y) => (mod(x + y, 3.6) < 1 ? 0.05 : 0.65)), 2, 1);
    part(() => chain(Q([[14, 44], [35, 41], [56, 41]]), 1.6, 1.6, 0.35));
    for (const q of [[11, 58], [27, 63], [45, 62], [60, 58]]) path(Q([[q[0] - 1, q[1] - 2.4], [q[0] + 1, q[1] + 2.4]]), 3, 1);
    // 重い粒
    const air = max(0, sin((f % 24) / 24 * PI * 1.25 - 0.2));
    const grains = [[18, 49], [25, 47], [33, 49], [41, 46], [50, 47], [56, 51], [15, 54], [23, 55], [30, 57], [38, 54], [46, 56], [53, 57], [20, 60], [44, 50], [35, 60], [49, 61], [28, 51]];
    grains.forEach((q, i) => {
      const h = air * (i % 3 === 0 ? 19 + (i % 7) : i % 3 === 1 ? 7 : 0);
      const p = P(q[0] + air * ((i % 5) - 2), q[1]);
      part(() => ell(p[0], p[1] - h, 1.9, 1.3, i % 4 ? 1 : 0.6, (i % 5) * 0.6), 1, h > 1 ? 0 : 1);
    });
    // 軽い殻
    for (let i = 0; i < 14; i++) {
      const t = mod(f + i * 3.4, 48) / 48;
      const x = 20 + ((i * 11) % 30) + t * 24 + sin(t * 12 + i) * 2;
      const y = 45 - sin(t * PI * 0.75) * (22 + (i % 4) * 5);
      const fl = (f + i) % 6 < 3 ? 0.5 : -0.5;
      part(() => ell(x, y, 2.4, 1.1, 0.9, fl + i), 1);
    }
    if (f % 24 >= 6 && f % 24 < 14) { ink([[6, 43], [8, 36]], 1); ink([[10, 39], [11, 34]], 1); ink([[65, 66], [60, 68]], 1); }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return winnowing_basket_mono;
},
function(){
const neck_massager_mono = (() => {
  // 首もみマッサージ器　1bit 12fps 48コマ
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
    const squeeze = sin(ph * 2) * 1.2;
    const U = (rad, open) => {
      const p = [[36 - rad - open, 14]];
      for (let i = 0; i <= 12; i++) {
        const a = PI - i * PI / 12;
        p.push([36 + cos(a) * rad, 38 + sin(a) * rad * 0.95]);
      }
      p.push([36 + rad + open, 14]);
      return p;
    };
    stamp("body" + round(squeeze * 2), () => {
    const sq = round(squeeze * 2) / 2;
    part(() => chain(U(22, -sq), 8.6, 8.6, (x, y) => {
      const r = y < 38 ? abs(x - 36) - 22 : hypot(x - 36, (y - 38) / 0.95) - 22;
      const grain = mod(floor(x * 1.3) + floor(y * 1.3), 4) === 0 ? 0.2 : 0;
      return r > 5 ? 0.2 : r > 1 ? 0.48 - grain : r > -4 ? 0.82 - grain : 1;
    }), 2);
    part(() => chain(U(17, -sq - 1).slice(0, 15), 4.3, 4.3, 0.18), 1);
    const seam = U(27.4, -sq);
    for (let i = 0; i < seam.length - 1; i++) {
      const a = seam[i], b = seam[i + 1];
      pen(a[0] + (b[0] - a[0]) * 0.15, a[1] + (b[1] - a[1]) * 0.15, a[0] + (b[0] - a[0]) * 0.6, a[1] + (b[1] - a[1]) * 0.6, 1, 2);
    }
    });
    const spots = [[20, 28, 1, 0], [21, 47, 1, 1], [52, 28, -1, 1], [51, 47, -1, 0]];
    for (const s of spots) {
      const push = sin(ph * 2 + s[3] * PI) * 2.4;
      const x = s[0] + push * s[2], y = s[1];
      part(() => ell(x - s[2], y, 7, 7, (i, j, u, v) => (u * u + v * v > 0.55 ? (push > 0 ? 0.75 : 0.3) : 0.1)), 1);
      part(() => ell(x, y, 5.3, 5.3, [0.35, 1]), 2);
      for (let k = 0; k < 3; k++) {
        const a = ph * 4 * s[2] + k * TAU / 3;
        fill(x + cos(a) * 2.8, y + sin(a) * 2.8, 1, 1);
      }
      fill(x - 1.8, y - 2.4, 1, 2);
      if (push > 1) { ink([[x + s[2] * 7.5, y - 3], [x + s[2] * 10, y - 4.5]], 1); ink([[x + s[2] * 7.5, y + 3], [x + s[2] * 10, y + 4.5]], 1); }
    }
    const glow = sin(ph * 2) > 0;
    part(() => ell(36, 58.4, 7, 2.6, glow ? 1 : 0.35), 2);
    if (glow) for (const q of [[-9, 0, -12, 0], [9, 0, 12, 0], [-6, 4.4, -8, 6.4], [6, 4.4, 8, 6.4]]) ink([[36 + q[0], 60 + q[1]], [36 + q[2], 60 + q[3]]], 1);
    part(() => { ell(61, 34, 2.5, 2.5, 1); ell(61, 41, 2.5, 2.5, 0.3); }, 2);
    for (let s = -1; s <= 1; s++) {
      const rise = mod(f + s * 4 + 8, 8) * 0.6;
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push([36 + s * 6 + sin(k * 1.1 - ph * 4 + s) * 1.6, 44 - k * 2 - rise - abs(s) * 4]);
      ink(pts.slice(0, 4), 1); ink(pts.slice(5), 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return neck_massager_mono;
}
]);
