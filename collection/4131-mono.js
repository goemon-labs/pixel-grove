window.pixelBatch("4131-mono",[
function(){
const ryugu_palace_mono = (() => {
  // 竜宮城　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const roof = (y, hw, h) => {
      part(() => {
        poly([[34 - hw * 0.55, y], [34 + hw * 0.55, y], [34 + hw * 0.72, y + h * 0.55], [34 + hw + 3, y + h - 4],
          [34 + hw, y + h], [34 - hw, y + h], [34 - hw - 3, y + h - 4], [34 - hw * 0.72, y + h * 0.55]], (x, py) => {
          const band = (x + py * 0.5 - f * 1.5 + 96) % 24;
          const rib = (x + 100) % 3.2 < 0.8;
          const lit = band < 4;
          if (py <= y + 0.8) return 1;
          return rib ? (lit ? 0.4 : 0) : lit ? 1 : 0.42;
        });
        box(34 - hw, y + h - 1.3, hw * 2 + 1, 2.2, 1);
      });
      part(() => box(34 - hw * 0.55, y - 1.2, hw * 1.1 + 1, 2, 0.8), 1);
    };
    const wall = (y, hw, h) => {
      part(() => cyl(34 - hw, y, hw * 2 + 1, h, 0.05, 0.6));
      for (let x = 34 - hw + 3; x < 34 + hw - 2; x += 7) part(() => { box(x, y + 2, 4, h - 2, 1); box(x + 1.7, y + 2, 0.6, h - 2, 0); }, 1);
    };
    part(() => {
      ell(34, 59, 27, 3.4, 0.2, 0.6);
      box(13, 54, 43, 5, (x, y) => (y < 55 ? 1 : (x + (y > 56.5 ? 3 : 0)) % 7 < 0.7 ? 0.2 : 0.75));
    });
    wall(42, 18, 12);
    wall(28, 13, 8);
    wall(18, 8, 6);
    roof(36, 24, 9);
    roof(23, 18, 8);
    roof(11, 11, 8);
    part(() => { ell(34, 7, 3, 3, 0.55, 1.2); box(32, 9, 5, 2, 0.3); });
    part(() => { ell(34, 49, 7, 6, 0.9); box(27, 49, 15, 9, 0.9); });
    ell(34, 50, 5, 4.5, 0);
    box(29, 50, 11, 8, 0);
    box(33.3, 47, 1.4, 11, 0.6);
    ell(31.8, 53, 0.9, 0.9, 1);
    ell(36.2, 53, 0.9, 0.9, 1);
    for (const [bx, dir] of [[11, -1], [57, 1]]) {
      const hi = dir < 0 ? 1.1 : 0.8;
      part(() => {
        tube([[bx, 60], [bx - dir, 52], [bx + dir, 45], [bx + dir * 2, 40]], 2.6, 1.6, hi - 0.6, hi - 0.2, 1);
        tube([[bx - dir, 53], [bx - dir * 5, 48], [bx - dir * 5, 43]], 1.8, 1.3, hi - 0.6, hi - 0.2, 1);
        tube([[bx, 49], [bx + dir * 4, 45], [bx + dir * 4, 40]], 1.6, 1.2, hi - 0.6, hi - 0.2, 1);
      });
    }
    [[7, 0, 2.2], [59, 17, 1.7], [12, 30, 1.4], [55, 40, 2.2], [52, 8, 1.4]].forEach(([x, off, r], i) => {
      const p = ((f + off) % 48) / 48;
      puff(x + Math.sin(p * 9 + i) * 1.5, 36 - p * 30, r);
    });
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ryugu_palace_mono;
},
function(){
const kago_palanquin_mono = (() => {
  // 駕籠　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const bob = Math.abs(sw) * 2;
    const a = sw * 0.1;
    const ty = 13 + bob;
    const tassel = (x, y, k) => {
      const d = Math.sin(ph * 2 - 1.2 - k) * 2.5;
      const hop = Math.abs(Math.sin(ph * 4 - k));
      line([[x, y], [x + d * 0.5, y + 3 + hop]], 0.5, 0);
      part(() => poly([[x + d * 0.5 - 1.2, y + 5 + hop], [x + d * 0.5 + 1.2, y + 5 + hop], [x + d + 3.2, y + 12 + hop], [x + d - 3.2, y + 12 + hop]],
        (px, py) => ((px - x - d * (py - y - 5) / 7 + 20) % 1.6 < 0.55 ? 0.05 : 0.6)));
      part(() => ell(x + d * 0.5, y + 4 + hop, 2.2, 2, 0.5, 1.2), 1);
    };
    xf(a, 34, ty, 0, 0);
    part(() => {
      poly([[24, ty], [27, ty], [20, 29 + bob], [17, 29 + bob]], 0.8);
      poly([[41, ty], [44, ty], [51, 29 + bob], [48, 29 + bob]], 0.55);
    });
    part(() => {
      box(17, 30 + bob, 35, 24, 0);
      box(18, 31 + bob, 2, 22, 0.55);
      box(21, 51 + bob, 27, 1, 0.3);
    });
    part(() => {
      poly([[24, 20 + bob], [44, 20 + bob], [52, 25 + bob], [58, 29 + bob], [55, 32 + bob], [13, 32 + bob], [10, 29 + bob], [16, 25 + bob]],
        (x, y) => ((x + 40) % 4 < 0.6 ? 0.85 : y < 23 + bob ? 0.45 : y < 28 + bob ? 0.2 : 0.05));
      box(13, 30 + bob, 43, 2, 1);
      box(23, 20 + bob, 23, 2, 0.8);
    });
    part(() => box(22, 36 + bob, 25, 14, (x, y) => {
      if ((y - bob + 0.5) % 2 < 0.65) return 0.15;
      return (x - 23.5) % 5 < 0.9 ? 0.35 : 0.92;
    }));
    part(() => { box(21, 34 + bob, 27, 3, 0.3); box(21, 34 + bob, 27, 1, 1); }, 1);
    for (const x of [28, 40]) {
      line([[x, 36 + bob], [x, 42 + bob]], 0.8, 0);
      part(() => ell(x, 43.5 + bob, 2, 2, 0.1, 0.8), 1);
    }
    part(() => {
      box(15, 53 + bob, 39, 4, 0.1);
      box(15, 53 + bob, 39, 1.1, 0.9);
      box(18, 57 + bob, 4, 3, 0.35);
      box(47, 57 + bob, 4, 3, 0.2);
    });
    for (const x of [18, 34, 50]) ell(x, 55 + bob, 1.2, 1.2, 1);
    xf();
    part(() => tube([[9, ty - 1], [22, ty - 3], [34, ty - 3], [46, ty - 3], [59, ty - 1]], 3.4, 3.4, 0.3, 0.68, 1));
    for (const x of [18, 50]) line([[x - 2, ty - 3], [x + 3, ty - 2.6]], 0.3, 0);
    for (const x of [11, 26, 42, 57]) {
      const y = ty - (x < 13 || x > 55 ? 4 : 6);
      part(() => { box(x - 1, y, 3, 7, 0.2); box(x - 1, y, 1, 7, 1); }, 1);
    }
    tassel(10, ty + 2, 0);
    tassel(57, ty + 2, 0.8);
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kago_palanquin_mono;
},
function(){
const school_bus_mono = (() => {
  // スクールバス　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const Y = f % 8 < 4 ? 0 : 0.5;
    part(() => poly([[17, 17 + Y], [58, 17 + Y], [62, 22 + Y], [62, 49 + Y], [6, 49 + Y], [6, 37 + Y], [10, 33 + Y], [16, 32 + Y]],
      (x, y) => (y < 21 + Y ? 1.1 : y > 45 + Y ? 0.55 : y > 34 + Y ? 0.86 : 1)));
    const pane = (x, y, w, h) => {
      part(() => box(x, y, w, h, (px, py) => 0.42 - (py - y) * 0.03));
      line([[x + 0.6, y + h * 0.5], [x + w * 0.5, y + 0.8]], 0.45, 1);
    };
    pane(17, 23 + Y, 9, 12);
    for (let i = 0; i < 4; i++) pane(29 + i * 8, 23 + Y, 6, 9);
    for (const x of [32, 48]) {
      part(() => ell(x, 30 + Y, 2.6, 2.6, 1), 1);
      part(() => ell(x, 27.8 + Y, 2.8, 1.6, 0), 1);
      box(x - 1.4, 30 + Y, 0.8, 0.9, 0);
      box(x + 0.8, 30 + Y, 0.8, 0.9, 0);
    }
    box(6, 39 + Y, 57, 2, 0);
    box(6, 43 + Y, 57, 2, 0);
    line([[21.5, 36 + Y], [21.5, 49 + Y]], 0.4, 0);
    line([[15.5, 22 + Y], [15.5, 37 + Y], [27, 37 + Y]], 0.3, 0);
    box(19, 37 + Y, 1, 2, 0);
    part(() => box(6, 41 + Y, 3, 5, 1), 1);
    part(() => box(5, 47 + Y, 8, 4, 0.3));
    part(() => box(55, 47 + Y, 9, 4, 0.3));
    box(60.5, 37 + Y, 2, 5, 0.1);
    const on = f % 16 < 8;
    part(() => ell(21, 16 + Y, 2.5, 2.5, on ? 0.9 : 0.05, on ? 1.2 : 0.35));
    part(() => ell(54, 16 + Y, 2.5, 2.5, on ? 0.05 : 0.9, on ? 0.35 : 1.2));
    spark(on ? 21 : 54, 10.5 + Y, 1);
    for (const x of [17, 50]) {
      part(() => ell(x, 52, 8.2, 8.2, 0, 0.3));
      part(() => ell(x, 52, 4.8, 4.8, 0.55, 1.15), 1);
      for (let k = 0; k < 3; k++) {
        const a = -ph * 3 + k * Math.PI * 2 / 3;
        line([[x, 52], [x + Math.cos(a) * 3.8, 52 + Math.sin(a) * 3.8]], 0.6, 0);
      }
      part(() => ell(x, 52, 1.5, 1.5, 1), 1);
    }
    const t = f % 48;
    const open = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 38 ? 1 : t < 46 ? 1 - (t - 38) / 8 : 0;
    const w = 1.2 + 6.3 * open, cx = 42 + w;
    line([[41, 38 + Y], [cx, 38 + Y]], 1, 0.3);
    part(() => poly([[cx - w * 0.45, 31 + Y], [cx + w * 0.45, 31 + Y], [cx + w, 35 + Y], [cx + w, 41 + Y], [cx + w * 0.45, 45 + Y], [cx - w * 0.45, 45 + Y], [cx - w, 41 + Y], [cx - w, 35 + Y]], 0), 2);
    if (w > 2.5) line([[cx - w * 0.45, 32.3 + Y], [cx + w * 0.45, 32.3 + Y], [cx + w - 1.2, 35.5 + Y], [cx + w - 1.2, 40.5 + Y], [cx + w * 0.45, 43.7 + Y], [cx - w * 0.45, 43.7 + Y], [cx - w + 1.2, 40.5 + Y], [cx - w + 1.2, 35.5 + Y], [cx - w * 0.45, 32.3 + Y]], 0.3, 1);
    if (open > 0.7) {
      box(cx - w * 0.6, 37 + Y, w * 1.2, 2.4, 1);
      ell(cx, 34.2 + Y, 0.9, 0.9, f % 8 < 4 ? 1 : 0.4);
      ell(cx, 41.8 + Y, 0.9, 0.9, f % 8 < 4 ? 0.4 : 1);
    }
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24;
      puff(60 + p * 2, 56 - p * 3, 1 + p);
    }
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return school_bus_mono;
},
function(){
const mochi_pounding_set_mono = (() => {
  // 杵と臼　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const t = f % 24;
    const lift = t < 3 ? 0 : t < 15 ? (t - 3) / 12 : t < 20 ? 1 : t < 22 ? 0.55 : 0.1;
    const hit = t < 3 ? [1, 0.8, 0.5][t] : t === 23 ? 0.5 : 0;
    part(() => {
      poly([[11, 45], [57, 45], [55, 51], [50, 55], [54, 62], [14, 62], [18, 55], [13, 51]], (x, y) => {
        const u = (x - 34) / 23;
        const grain = (x + Math.sin(y * 0.4) * 2 + 70) % 6 < 0.7;
        const v = u < -0.55 ? 0.62 : u < -0.3 ? 0.88 : u < 0.5 ? 0.52 : 0.28;
        return grain ? v - 0.42 : v;
      });
      box(17, 54, 35, 2, 0.12);
      box(16, 57, 37, 1.4, 0.2);
    });
    part(() => ell(34, 45, 23, 7, 0.7, 1.05));
    part(() => ell(34, 45, 18, 5, 0.2), 1);
    ell(34, 46, 16, 3.6, 0.05);
    const mw = 13 + hit * 5, mh = 6.5 - hit * 3.2;
    part(() => ell(34, 46 - mh * 0.45, mw, mh, 0.8, 1.35));
    if (hit > 0) {
      part(() => {
        ell(34 - mw - 1, 46, 2.5 * hit + 0.8, 1.8, 0.85, 1.2);
        ell(34 + mw + 1, 46, 2.5 * hit + 0.8, 1.8, 0.85, 1.2);
      }, 1);
    }
    const ang = (168 + 32 * lift) * Math.PI / 180;
    const px = 55, py = 30 - lift * 8;
    const hx = px + Math.cos(ang) * 23, hy = py + Math.sin(ang) * 23;
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    part(() => tube([[hx, hy], [px - 5 * Math.cos(ang), py - 5 * Math.sin(ang)]], 2.4, 2.4, 0.3, 0.65, 1));
    part(() => {
      tube([[hx - nx * 6, hy - ny * 6], [hx + nx * 6, hy + ny * 6]], 5.4, 5.4, 0.3, 0.7, 1);
      for (const d of [-3.5, 3.5]) line([[hx + nx * d - ny * 5, hy + ny * d + nx * 5], [hx + nx * d + ny * 5, hy + ny * d - nx * 5]], 0.55, 0.1);
    });
    if (t < 4) {
      const r = t * 2;
      stroke([[14 - r * 0.5, 39 - r * 0.6], [10 - r * 0.6, 36 - r * 0.8]], 2, true);
      spark(13 - r, 42 - r, t < 2 ? 2 : 1);
      spark(52 + r, 37 - r * 0.6, 1);
    }
    for (let k = 0; k < 3; k++) {
      const p = ((f + 46 + k * 3) % 24) / 24;
      if (p < 0.75) puff(14 - k * 2 - p * 3 + (k === 2 ? 45 : 0), 36 - p * 18 + k * 3, 1.2 + Math.sin(p * 4) * 1.6);
    }
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mochi_pounding_set_mono;
},
function(){
const pasta_machine_mono = (() => {
  // 手回しパスタマシン　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const grow = (f % 24) / 24;
    part(() => poly([[20, 8], [30, 6], [44, 9], [43, 31], [21, 31]], (x) => (x < 25 ? 1.1 : x > 39 ? 0.7 : 0.9)));
    for (let k = 0; k < 4; k++) {
      const y = 9 + ((f + k * 12) % 48) * 0.42;
      line([[26 + (k % 2) * 7, y], [30 + (k % 2) * 7, y + 1]], 0.5, 0.2);
    }
    part(() => { box(12, 46, 8, 13, 0.6); box(13, 46, 2, 13, 1); box(44, 46, 8, 13, 0.3); box(45, 46, 2, 13, 0.85); });
    part(() => { box(8, 58, 16, 4, 0.55); box(8, 58, 16, 1.2, 1); box(40, 58, 16, 4, 0.55); box(40, 58, 16, 1.2, 1); });
    const roller = (y) => {
      part(() => box(18, y - 5, 29, 9.5, (x, py) => {
        const v = py - y;
        if ((x - f / 2 + 60) % 6 < 0.8 && v > -2 && v < 2) return 1;
        return v < -3 ? 0.7 : v < -1 ? 1.1 : v < 2 ? 0.55 : 0.2;
      }));
    };
    roller(30);
    roller(41);
    part(() => box(19, 34.6, 27, 2.6, 1), 1);
    for (const x of [10, 45]) {
      part(() => poly([[x + 2, 22], [x + 7, 22], [x + 9, 26], [x + 9, 48], [x, 48], [x, 26]], (px) => (px < x + 2.5 ? 1.1 : px > x + 6 ? 0.3 : 0.72)));
      for (const y of [30, 41]) {
        part(() => ell(x + 4.5, y, 2.2, 2.2, 0.35, 1.2), 1);
        line([[x + 3.4, y + 1], [x + 5.6, y - 1]], 0.25, 0);
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = 19 + i * 4;
      const len = 12 + 5 * Math.sin(grow * Math.PI * 2 + i * 0.9) - (i % 2) * 2;
      const pts = [];
      for (let j = 0; j <= 6; j++) pts.push([x + Math.sin(j * 1.3 - ph * 2 + i) * 1.1 * Math.min(1, j / 2), 45 + len * j / 6]);
      part(() => tube(pts, 1.5, 1.3, 0.55, 0.9, 1.1));
    }
    box(17, 45, 29, 1, 0);
    const a = ph * 2, cx = 53, cy = 33;
    const kx = cx + Math.cos(a) * 8, ky = cy + Math.sin(a) * 8;
    part(() => ell(cx, cy, 3.6, 3.6, 0.35, 1.2));
    part(() => tube([[cx, cy], [kx, ky]], 1.8, 1.8, 0.4, 0.8, 1));
    part(() => ell(kx, ky, 3.9, 3.9, 0, 0.35));
    ell(kx - 1.2, ky - 1.4, 1, 1, 1);
    part(() => ell(cx, cy, 1.5, 1.5, 0.2), 1);
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pasta_machine_mono;
},
function(){
const bee_smoker_mono = (() => {
  // 養蜂の燻煙器　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sq = Math.max(0, Math.sin(ph * 3));
    const bx = 58 - sq * 6;
    part(() => poly([[41, 34], [bx, 28], [bx, 55], [41, 57]], (x, y) => {
      const w = Math.max(1.6, (bx - 41) / 5);
      const k = (x - 41) / w, r = k % 1;
      if (r < 0.14) return 0;
      return Math.floor(k) % 2 ? 0.25 : y < 40 ? 0.7 : 0.5;
    }));
    part(() => poly([[bx, 26], [bx + 4, 26], [bx + 4, 58], [bx, 58]], (x) => (x < bx + 2 ? 0.95 : 0.55)));
    ell(bx + 2, 30, 0.9, 0.9, 0);
    ell(bx + 2, 53, 0.9, 0.9, 0);
    part(() => box(39, 33, 4, 26, 0.2));
    part(() => {
      ell(29, 58, 12, 3.5, 0.2, 0.7);
      cyl(17, 29, 24, 30, 0.3, 1.2);
    });
    for (const y of [33, 52]) {
      part(() => cyl(17, y, 24, 2.6, 0.1, 0.7), 1);
      for (let x = 20; x < 39; x += 4) ell(x, y + 0.8, 0.7, 0.7, 1);
    }
    for (const x of [20, 27, 34]) line([[x, 37], [x, 50]], 0.55, 0);
    for (const y of [40, 47]) line([[18, y], [39, y]], 0.4, 0);
    part(() => { box(15, 58, 28, 4, 0.2); box(15, 58, 28, 1.2, 0.9); });
    part(() => poly([[16, 30], [17, 24], [13, 17], [15, 15], [27, 19], [38, 23], [42, 30]], (x) => (x < 22 ? 1.15 : x < 31 ? 0.82 : 0.5)));
    part(() => box(16, 28, 27, 3, 0.9), 1);
    part(() => tube([[14, 16], [11, 13]], 2.6, 2, 0.35, 0.75, 1));
    ell(11, 13, 1.1, 1.1, 0);
    part(() => ell(30, 25, 1.7, 1.7, 0.4, 1.2), 1);
    for (let k = 0; k < 3; k++) {
      const p = ((f + 44 - k * 16) % 48) / 48;
      const x = 11 + Math.sin(p * Math.PI * 0.9) * 8 + p * p * 24;
      const y = 10 - Math.sin(p * Math.PI) * 2.5 + p * 2;
      puff(x, y, 1.5 + Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.75) * 3.4);
    }
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return bee_smoker_mono;
},
function(){
const saiun_cloud_mono = (() => {
  // 彩雲　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const cloud = (blobs, baseY, dx, dy) => {
      const inner = (x, y) => {
        let m = baseY - y;
        if (m <= 0) return 0;
        let e = 0;
        for (let i = 0; i < blobs.length; i++) {
          const b = blobs[i], qx = x - b[0], qy = y - b[1], q = qx * qx + qy * qy, need = b[2] - e;
          if (need > 0 && q < need * need) e = b[2] - Math.sqrt(q);
        }
        return Math.min(e, m + 0.5);
      };
      const x0 = Math.min(...blobs.map((b) => b[0] - b[2])) + dx, x1 = Math.max(...blobs.map((b) => b[0] + b[2])) + dx;
      const y0 = Math.min(...blobs.map((b) => b[1] - b[2])) + dy;
      part(() => shape(x0, y0, x1, baseY + dy, (x, y) => {
        const lx = x - dx, ly = y - dy;
        const d = inner(lx, ly);
        if (d <= 0) return null;
        const flow = (x + y * 0.8 - dx) / 7 - f / 8;
        if (d < 5.5) {
          // 虹色の帯は濃さの違う網点で流れる
          const i = ((Math.floor(flow + d * 0.5) % 4) + 4) % 4;
          return [1, 0.72, 0.42, 0.72][i];
        }
        return ly > baseY - 7 ? 0.86 : 1;
      }));
    };
    const d = Math.sin(ph), b = Math.sin(ph * 2);
    cloud([[20, 30, 12], [34, 23, 15], [49, 31, 11], [12, 37, 6.5], [56, 38, 5.5], [35, 36, 14]], 43, d, b);
    for (const [cx, cy, r] of [[27, 30, 8], [44, 32, 7], [16, 39, 4]]) {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const a = Math.PI * (1.05 + k * 0.07);
        pts.push([cx + d + r * Math.cos(a), cy + b + r * Math.sin(a)]);
      }
      line(pts, 0.4, 0);
    }
    cloud([[18, 55, 6], [26, 52, 7], [33, 56, 5], [11, 57, 4]], 58, -d, -b);
    cloud([[48, 55, 5], [55, 53, 5.5], [60, 56, 3]], 57, -d / 2, 0);
    [[8, 14, 0], [57, 13, 8], [44, 49, 16], [60, 24, 4], [6, 48, 12]].forEach(([x, y, o]) => {
      const t = (f + o) % 24;
      if (t < 12) spark(x, y, t < 3 || t > 8 ? 1 : 2);
    });
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return saiun_cloud_mono;
},
function(){
const frost_columns_mono = (() => {
  // 霜柱　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const soil = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (x, y, px, py) => {
      const n = (px * 5 + py * 11 + ((px * py) % 7)) % 13;
      const v = 0.18 - 0.03 * (y - cy);
      return n < 2 ? 0.85 : n < 5 ? v + 0.2 : v - 0.15;
    });
    part(() => soil(34, 55, 29, 8));
    const cols = [
      [12, 39, 0, -1], [18, 27, 1, -2], [24, 19, 2, 0], [30, 24, 3, -1], [36, 14, 4, 1], [42, 22, 5, 2], [48, 18, 6, 1], [54, 34, 7, 2],
      [15, 45, 8, 0], [27, 38, 9, 1], [39, 35, 10, -1], [50, 42, 11, 1]
    ];
    cols.forEach(([x, top, k, lean], i) => {
      const t = top - (1.5 * Math.sin(ph - k * 0.5) + 1.5);
      const shine = Math.floor(f / 4) === k;
      const bottom = i < 8 ? 52 : 57;
      part(() => poly([[x - 2.7, bottom], [x - 2.7 + lean, t], [x + 2.7 + lean, t], [x + 2.7, bottom]], (px, py) => {
        const u = px - x - lean * (bottom - py) / (bottom - t);
        if (shine) return u > 0.9 && u < 1.7 ? 0.7 : 1;
        if (u < -1.4) return 0.8;
        if (u < -0.4) return 1;
        if (u < 0.3) return 0.05;
        if (u < 1.6) return (py + k * 3) % 11 < 2 ? 1 : 0.68;
        return 0.4;
      }));
      part(() => {
        ell(x + lean, t - 1, 3.6, 2.4, 0.1, 0.7);
        ell(x + lean + 2, t - 2, 1.8, 1.5, 0.25, 0.85);
      });
      ell(x + lean - 1.2, t - 2.2, 0.7, 0.7, 1);
      if (shine) spark(x + lean - 1, t + 6, 2);
    });
    for (const [x, y, r] of [[9, 58, 3.5], [21, 60, 4], [33, 61, 3], [45, 60, 4.5], [58, 57, 3.5]]) {
      part(() => ell(x, y, r, r * 0.7, 0.1, 0.65));
    }
    spark(7, 22, Math.floor(f / 6) % 3 === 0 ? 2 : 1);
    spark(60, 14, Math.floor(f / 6) % 3 === 1 ? 2 : 1);
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return frost_columns_mono;
},
function(){
const endoscope_mono = (() => {
  // 内視鏡　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const bend = Math.sin(ph);
    const tip = [18 + bend * 3, 17 - Math.abs(bend) * 2 + bend * 2];
    const dirA = -2.3 + bend * 0.55;
    const dx = Math.cos(dirA), dy = Math.sin(dirA);
    const c1 = bez([44, 50], [38, 63], [10, 64], [11, 45], 14);
    const c2 = bez([11, 45], [12, 28], [tip[0] - dx * 14, tip[1] - dy * 14], [tip[0], tip[1]], 14);
    const hose = c1.concat(c2.slice(1));
    part(() => tube(hose, 3.2, 3.2, 0, 0.12, 0.6));
    for (let i = 2; i < hose.length - 2; i += 2) {
      const [x, y] = hose[i], ax = hose[i + 1][0] - hose[i - 1][0], ay = hose[i + 1][1] - hose[i - 1][1], l = Math.hypot(ax, ay) || 1;
      line([[x + ay / l * 2.2, y - ax / l * 2.2], [x - ay / l * 0.4, y + ax / l * 0.4]], 0.3, 0.75);
    }
    part(() => {
      poly([[41, 28], [49, 24], [56, 29], [55, 48], [50, 56], [42, 55], [40, 45]], (x) => (x < 43 ? 0.9 : x < 50 ? 0.55 : 0.25));
      tube([[48, 25], [50, 14], [56, 10]], 3, 2.4, 0, 0.15, 0.65);
    });
    line([[44, 31], [44, 50]], 0.45, 1);
    part(() => box(44, 46, 9, 4, (x, y) => (y < 47 ? 0.8 : 0.3)), 1);
    const knob = (x, y, r, a) => {
      part(() => ell(x, y, r, r, 0.45, 1.2));
      for (let k = 0; k < 8; k++) {
        const q = a + k * Math.PI / 4;
        ell(x + Math.cos(q) * (r - 1.1), y + Math.sin(q) * (r - 1.1), 0.7, 0.7, 0);
      }
      part(() => ell(x, y, r * 0.45, r * 0.45, 0.05, 0.4), 1);
      line([[x, y], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]], 0.55, 1);
    };
    knob(54, 36, 8, bend * 2.2);
    knob(56, 49, 5, -bend * 3);
    part(() => ell(47, 29, 2.4, 2.4, 0.1, 0.8), 1);
    const tx = tip[0] + dx * 5, ty = tip[1] + dy * 5;
    for (let k = -2; k <= 2; k++) {
      const q = dirA + k * 0.42, s = 5.5 + (f % 4) * 0.5;
      stroke([[tip[0] + Math.cos(q) * (s + 1), tip[1] + Math.sin(q) * (s + 1)], [tip[0] + Math.cos(q) * (s + 4 - Math.abs(k)), tip[1] + Math.sin(q) * (s + 4 - Math.abs(k))]], 2, true);
    }
    part(() => tube([[tip[0] - dx * 4, tip[1] - dy * 4], [tip[0] + dx * 2, tip[1] + dy * 2]], 4.2, 4.2, 0.4, 0.85, 1));
    part(() => ell(tx - dx * 2.2, ty - dy * 2.2, 2.9, 2.9, 0.05, 0.6), 1);
    ell(tx - dx * 2.2 - 0.8, ty - dy * 2.2 - 0.8, 0.9, 0.9, 1);
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return endoscope_mono;
},
function(){
const ventilator_machine_mono = (() => {
  // 人工呼吸器　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const br = (1 - Math.cos(ph * 2)) / 2;
    part(() => { box(38, 40, 8, 17, 0.62); box(39, 40, 2, 17, 1); });
    part(() => { poly([[26, 55], [58, 55], [61, 59], [23, 59]], 0.9); box(23, 58, 39, 2, 0.45); });
    for (const x of [26, 42, 58]) {
      part(() => ell(x, 62, 2.6, 2.6, 0, 0.3), 1);
      ell(x, 62, 0.8, 0.8, 1);
    }
    part(() => { box(27, 7, 34, 30, 0.92); box(28, 6, 32, 1.2, 0.92); box(28, 7, 31, 2, 1); box(57, 9, 4, 28, 0.5); });
    part(() => box(30, 11, 28, 17, 0));
    for (let x = 34; x < 56; x += 6) for (let y = 13; y < 26; y += 3) box(x, y, 0.5, 0.5, 1);
    const pts = [];
    for (let i = 0; i < 26; i++) {
      const t = ((i + f) % 24) / 24;
      pts.push([31 + i, t < 0.1 ? 20 - t * 60 : t < 0.35 ? 14 + (t - 0.1) * 6 : t < 0.5 ? 16 + (t - 0.35) * 50 : 21]);
    }
    line(pts, 0.45, 1);
    box(32, 24, 6, 1, 0.6);
    box(41, 24, 4, 1, 1);
    part(() => ell(33, 32.5, 2.4, 2.4, f % 16 < 8 ? 0.9 : 0.05, f % 16 < 8 ? 1.2 : 0.4), 1);
    part(() => ell(41, 32.5, 2.4, 2.4, 0.3, 0.85), 1);
    part(() => ell(52, 32.5, 3.6, 3.6, 0.45, 1.2), 1);
    line([[52, 32.5], [52 + Math.cos(ph) * 2.7, 32.5 - Math.abs(Math.sin(ph)) * 2.7]], 0.45, 0);
    const top = 48 - br * 7;
    part(() => {
      box(48, top, 12, 54 - top, (x, y) => {
        const k = ((y - top) / (54 - top) * 5) % 1;
        if (k > 0.55) return x < 49 || x > 58 ? null : 0.15;
        return x < 51 ? 1 : 0.65;
      });
      box(47, top - 3, 14, 3, 0.9);
      box(47, 53, 14, 3, 0.55);
    });
    const hose = bez([28, 33], [10, 30], [2, 52], [16, 55], 22).concat(bez([16, 55], [30, 58], [30, 46], [38, 46], 10).slice(1));
    part(() => tube(hose, 3.4, 3.4, 0.15, 0.45, 0.85));
    for (let i = 2; i < hose.length - 1; i += 2) {
      const [x, y] = hose[i], ax = hose[i + 1][0] - hose[i - 1][0], ay = hose[i + 1][1] - hose[i - 1][1], l = Math.hypot(ax, ay) || 1;
      line([[x + ay / l * 2.8, y - ax / l * 2.8], [x - ay / l * 2.8, y + ax / l * 2.8]], 0.4, 0);
    }
    const clear = bez([28, 16], [20, 8], [8, 14], [12, 28], 16);
    part(() => tube(clear, 2.2, 2.2, 0.7, 1, 1));
    const m = clear[Math.floor((f % 24) / 24 * 16)];
    ell(m[0], m[1], 1.2, 1.2, 0);
    part(() => {
      poly([[9, 27], [15, 27], [19, 35], [17, 39], [7, 39], [5, 35]], (x) => (x < 11 ? 1.1 : 0.8));
      box(8, 37, 9, 3, 0.35);
    });
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ventilator_machine_mono;
}
]);
