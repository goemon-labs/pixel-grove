window.pixelBatch("4141-mono",[
function(){
const moxa_cupping_mono = (() => {
  // お灸　1bit 12fps 48コマ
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
    part(() => { ell(34, 54, 29, 9, 0.2, 0.7); box(5, 50, 59, 4, 0.55); });
    part(() => ell(34, 49, 29, 8, 0.78, 1.1));
    const moxa = (x, y, k) => {
      part(() => {
        ell(x, y + 1.5, 6.5, 2.6, 0.5);
        cyl(x - 6, y - 5, 13, 7, 0.3, 1);
      });
      part(() => ell(x, y - 5, 6.5, 2.4, 0.75, 1.1), 1);
      box(x - 6, y - 1, 13, 1.2, 0);
      const glow = (Math.sin(ph * 3 + k * 2.1) + 1) / 2;
      part(() => poly([[x - 5, y - 5], [x - 3, y - 11], [x, y - 17], [x + 3, y - 11], [x + 5, y - 5], [x, y - 4]], (px, py, dx, dy) => {
        const v = px < x - 1 ? 0.55 : px < x + 2 ? 0.34 : 0.14;
        return (dx * 3 + dy * 5) % 7 < 2 ? v - 0.35 : v;
      }));
      // 火種(明滅)
      part(() => ell(x, y - 15, 2.9, 2.9, glow > 0.5 ? 1 : 0.15, glow > 0.5 ? 1.3 : 0.7), 2);
      if (glow > 0.6) {
        stroke([[x - 4.2, y - 16], [x - 5.6, y - 17]], 2, true);
        stroke([[x + 4.2, y - 16], [x + 5.6, y - 17]], 2, true);
      }
      const len = y - 22, pts = [];
      for (let j = 0; j < len - 3; j++) {
        const yy = y - 20 - j;
        if (yy < 4) break;
        pts.push([x + Math.sin(j * 0.33 - ph * 2 + k) * Math.min(3.5, j * 0.3), yy]);
      }
      const cut = Math.floor(pts.length * 0.7);
      stroke(pts.slice(0, cut + 1), 2, true);
      for (let j = cut + 2; j + 1 < pts.length; j += 3) stroke([pts[j], pts[j + 1]], 1, false);
    };
    moxa(34, 45, 1);
    moxa(17, 53, 0);
    moxa(51, 53, 2);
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
return moxa_cupping_mono;
},
function(){
const knee_brace_mono = (() => {
  // 膝サポーター　1bit 12fps 48コマ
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
    const squeeze = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
    const n = squeeze * 2;
    const half = (y) => {
      const b = y < 34 ? 19 - 5 * Math.sin((y - 9) / 25 * Math.PI / 2) : 14 + 2.5 * Math.sin((y - 34) / 26 * Math.PI) - (y - 34) * 0.05;
      const d = Math.min(Math.abs(y - 19), Math.abs(y - 49));
      return b - (d < 7 ? squeeze * 2.5 * (1 - d / 7) : 0);
    };
    const curve = (x, w) => 3 * (1 - Math.min(1, ((x - 34) / w) ** 2));
    part(() => {
      const pts = [];
      for (let y = 8; y <= 59; y += 3) pts.push([34 - half(y), y]);
      for (let x = -12; x <= 12; x += 4) pts.push([34 + x, 59 + curve(34 + x, 16)]);
      for (let y = 59; y >= 8; y -= 3) pts.push([34 + half(y), y]);
      for (let x = 16; x >= -16; x -= 4) pts.push([34 + x, 7 + curve(34 + x, 19)]);
      poly(pts, (x, y, px, py) => {
        const u = (x - 34) / half(Math.max(8, Math.min(59, y)));
        if (u < -0.82) return 0.9;
        if (u < -0.45) return 0.5;
        if (u > 0.82) return 0.4;
        if (u > 0.45) return 0.2;
        return (px + py) % 6 === 0 || (px - py + 600) % 6 === 0 ? 0.6 : 0;
      });
    });
    const stitch = (y0, x0, x1, w) => {
      for (let x = x0; x <= x1; x += 2.6) line([[x, y0 + curve(x, w)], [x + 1, y0 + curve(x + 1, w)]], 0.35, 1);
    };
    stitch(9.8, 18, 49, 19);
    stitch(56.8, 21, 46, 16);
    part(() => ell(34, 34, 11.4, 11.9, 0.3, 0.9));
    part(() => ell(34, 34, 6.8, 7.3, 0.72, 1.15), 2);
    ell(32, 32, 2, 2, 1);
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      ell(34 + Math.cos(a) * 9.1, 34 + Math.sin(a) * 9.5, 0.7, 0.7, 1);
    }
    for (const y of [17, 47]) {
      const w = half(y + 3) + 2;
      const band = (x0, x1, hi, mid, low) => {
        const up = [], dn = [];
        for (let i = 0; i <= 8; i++) {
          const x = x0 + (x1 - x0) * i / 8, c = y + curve(x, w);
          up.push([x, c - 2.5]);
          dn.unshift([x, c + 3.5]);
        }
        poly(up.concat(dn), (x, py) => {
          const v = py - y - curve(x, w);
          return v < -0.8 ? hi : v > 2.3 ? low : mid;
        });
      };
      part(() => band(34 - w, 34 + w, 1, 0.55, 0.25));
      part(() => band(37 + n, 46, 0.5, 0.05, 0.05), 1);
      for (let x = 39 + n; x < 45; x += 2) ell(x, y + 0.5 + curve(x, w), 0.6, 0.6, 1);
      part(() => band(24 - n, 27.5 - n, 1, 0.85, 0.4), 1);
    }
    const r = squeeze > 0.85 ? 3 : squeeze > 0.45 ? 2 : 1;
    const tw = Math.floor(f / 4) % 2;
    spark(9, 33, r - (squeeze > 0.45 ? 0 : tw));
    spark(59, 27, Math.max(0, r - 1));
    spark(57, 41, squeeze > 0.45 ? r : tw);
    spark(10, 47, Math.max(0, r - 1));
    if (squeeze > 0.45) spark(11, 11, r - 1);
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
return knee_brace_mono;
},
function(){
const eyeball_section_mono = (() => {
  // 眼球の断面　1bit 12fps 48コマ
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
    const p = (1 - Math.cos(ph)) / 2;
    const pr = 2.4 + p * 3;
    part(() => tube([[48, 42], [54, 46], [58, 47]], 5, 4, 0.45, 0.75, 1));
    line([[52, 45], [58, 46]], 0.6, 0.1);
    line([[52, 48], [58, 49]], 0.5, 0);
    part(() => ell(32, 33, 26, 26, 0.55, 1.3));
    const vein = (pts) => {
      for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.8 - i * 0.18, 0.65 - i * 0.18, 0);
    };
    vein([[24, 8], [27, 14], [24, 18], [27, 21]]);
    vein([[27, 14], [32, 16]]);
    vein([[9, 47], [15, 46], [20, 49], [23, 47]]);
    vein([[15, 46], [16, 52]]);
    vein([[29, 58], [28, 52], [32, 50]]);
    vein([[7, 27], [11, 24], [12, 19]]);
    part(() => ell(19, 33, 11, 13, 0.25, 0.6));
    for (let k = 0; k < 20; k++) {
      const a = k * Math.PI / 10;
      line([[19 + Math.cos(a) * 5.5, 33 + Math.sin(a) * 6.5], [19 + Math.cos(a) * 9.5, 33 + Math.sin(a) * 11.5]], 0.3, k % 2 ? 1 : 0);
    }
    ell(19, 33, pr * 0.9 + 0.8, pr * 1.1 + 0.8, 0);
    ell(19, 33, pr * 0.9, pr * 1.1, 0);
    ell(15.5, 27.5, 2.2, 2, 1);
    ell(23, 40, 1.1, 1.1, 1);
    part(() => ell(43, 33, 13.5, 23, 0.92));
    ell(43, 33, 12, 21.5, 0.1);
    ell(43, 33, 10.5, 20, 0.55);
    ell(43, 33, 9, 18.5, 0.3);
    ell(43, 33, 8, 17.5, 0.85);
    ell(45, 36, 5, 11, 1);
    line([[35, 25], [38, 21]], 1.4, 0.2);
    line([[35, 41], [38, 45]], 1.4, 0.2);
    part(() => ell(37, 33, 4.5, 8.5 - p * 1.2, 0.6, 1.3));
    ell(36, 29.5, 1, 1.4, 1);
    vein([[51, 39], [48, 35], [49, 28], [46, 24]]);
    vein([[50, 41], [45, 45], [43, 49]]);
    vein([[49, 28], [46, 30]]);
    part(() => ell(50, 40, 2, 2.6, 1), 1);
    if (f % 24 < 12) spark(56, 11, f % 24 < 6 ? 2 : 1);
    else spark(7, 57, f % 24 < 18 ? 2 : 1);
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
return eyeball_section_mono;
},
function(){
const waving_hand_mono = (() => {
  // バイバイの手　1bit 12fps 48コマ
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
    const s = Math.sin(ph * 2);
    const skin = [0.55, 0.86, 1.1];
    xf(s * 0.3, 34, 53);
    part(() => {
      const finger = (x0, y0, x1, y1, r) => part(() => tube([[x0, y0], [x1, y1]], r + 0.4, r, ...skin));
      finger(26, 34, 21, 17, 3.6);
      finger(32, 32, 31, 11, 3.8);
      finger(38, 32, 41, 13, 3.7);
      finger(43, 35, 50, 21, 3.2);
      part(() => tube([[27, 46], [18, 40], [14, 32]], 5, 3.6, ...skin));
      ell(34, 39, 12.5, 12, 0.7, 1.05);
      box(27, 44, 15, 8, 0.86);
    });
    line(bez([27, 40], [29, 44], [31, 46], [35, 47], 6), 0.4, 0);
    line(bez([30, 37], [34, 36], [38, 37], [42, 39], 6), 0.4, 0);
    line([[22.6, 28], [27.5, 27]], 0.3, 0.2);
    line([[29, 24], [34, 24]], 0.3, 0.2);
    line([[37, 25], [42, 26]], 0.3, 0.2);
    for (const [x, y] of [[21.3, 18], [31, 12.2], [40.8, 14], [49, 22]]) {
      ell(x, y, 2, 2.4, 0.25);
      ell(x, y, 1.4, 1.8, 1);
    }
    part(() => poly([[24, 53], [44, 53], [47, 61], [21, 61]], (x) => (x < 27 ? 0.7 : x < 39 ? 0.38 : 0.18)));
    part(() => { box(23, 49, 23, 6, 0.28); box(23, 49, 23, 1.2, 0.9); box(23, 54, 23, 1, 0); });
    part(() => ell(40, 52, 1.7, 1.7, 0.7, 1.3), 1);
    xf();
    const arc = (r, a0, a1) => {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const a = a0 + (a1 - a0) * i / 8;
        pts.push([34 + Math.cos(a) * r, 46 + Math.sin(a) * r]);
      }
      stroke(pts, 2, true);
    };
    if (s < -0.25) {
      arc(29, -0.75, -0.2);
      arc(25, -0.62, -0.32);
    } else if (s > 0.25) {
      arc(29, Math.PI + 0.2, Math.PI + 0.75);
      arc(25, Math.PI + 0.32, Math.PI + 0.62);
    } else {
      arc(29, -0.6, -0.35);
      arc(29, Math.PI + 0.35, Math.PI + 0.6);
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
return waving_hand_mono;
},
function(){
const mermaid_tail_mono = (() => {
  // 人魚の尾びれ　1bit 12fps 48コマ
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
    const s = Math.sin(ph * 2);
    const jx = 32 + s * 3, jy = 24 + Math.abs(s) * 2;
    const fin = (dir, k) => {
      const flap = Math.sin(ph * 2 - k) * 2.5;
      const X = (d) => jx + dir * d;
      part(() => poly([[X(2), jy - 3], [X(9), jy - 12 + flap * 0.3], [X(17), jy - 17 + flap * 0.7], [X(25), jy - 17 + flap],
        [X(24), jy - 11 + flap], [X(24), jy - 7 + flap], [X(20), jy - 4 + flap * 0.7], [X(20), jy + flap * 0.5],
        [X(13), jy + 1], [X(10), jy + 5], [X(2), jy + 3]], (x, y) => {
        const d = Math.hypot(x - jx, y - jy);
        const ang = Math.atan2(y - jy, Math.abs(x - jx));
        if (d > 6 && Math.abs(((ang * 5 + 30) % 1) - 0.5) > 0.4) return 0.1;
        return d > 19 ? 1 : d > 12 ? 0.8 : 0.55;
      }));
    };
    fin(-1, 0);
    fin(1, 0.7);
    const spine = bez([39, 52], [52, 42], [26 + s * 2, 38], [jx, jy], 20);
    const rad = (i) => 9.6 - i * 0.32;
    part(() => {
      for (let i = 0; i < 20; i++) {
        seg(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], rad(i), rad(i + 1), (t, side) => (side < -0.6 ? 1 : side < -0.1 ? 0.78 : side < 0.5 ? 0.5 : 0.25));
      }
    });
    for (let i = 1; i < 18; i += 2) {
      const r = rad(i);
      const ax = spine[i + 1][0] - spine[i][0], ay = spine[i + 1][1] - spine[i][1], L = Math.hypot(ax, ay) || 1;
      const px = ax / L, py = ay / L, nx = -py, ny = px;
      for (let k = -r + 2.2 + (i % 4 === 1 ? 0 : 2); k < r - 1.4; k += 4) {
        const x = spine[i][0] + nx * k, y = spine[i][1] + ny * k;
        line([[x - nx * 1.8, y - ny * 1.8], [x - px * 1.2, y - py * 1.2], [x - px * 1.8, y - py * 1.8], [x - px * 1.2, y - py * 1.2], [x + nx * 1.8, y + ny * 1.8]], 0.33, 0);
        ell(x + px * 0.2, y + py * 0.2, 0.7, 0.7, 1);
      }
    }
    part(() => ell(jx, jy, 3.4, 3, 0.3, 0.9), 1);
    // 水面
    part(() => ell(35, 56, 28, 6.5, (x, y) => ((y - 56 + Math.sin(x * 0.45 + ph * 2) * 0.8 + 20) % 2.8 < 0.9 ? 0.75 : 0.15)));
    ell(39, 54, 13, 2.6, 0);
    [[31, 54, 2.4], [35, 55, 3], [40, 55.5, 3.2], [45, 55, 2.8], [48, 54, 2]].forEach(([x, y, r], i) => {
      part(() => ell(x, y + ((Math.floor(f / 4) + i) % 2), r, r * 0.7, 0.85, 1.3), 1);
    });
    for (let k = 0; k < 3; k++) {
      const w = 8 + ((f + k * 16) % 48) * 0.4;
      for (let a = 0.15; a < Math.PI - 0.15; a += 0.07) {
        const x = 38 + Math.cos(a) * w * 1.3, y = 55 + Math.sin(a) * w * 0.28;
        if (((x - 35) / 27) ** 2 + ((y - 56) / 6) ** 2 < 1) box(x, y, 0.8, 0.8, 1);
      }
    }
    [[50, 52, 9, -20, 0], [27, 53, -12, -16, 8], [47, 52, 10, -11, 16], [28, 53, -13, -9, 30], [52, 52, 5, -15, 36]].forEach(([x, y, vx, vy, off]) => {
      const t = ((f + off) % 24) / 24;
      puff(x + vx * t, y + vy * 3.6 * t * (1 - t), t < 0.7 ? 1.6 : 1);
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
return mermaid_tail_mono;
},
function(){
const tardigrade_mono = (() => {
  // クマムシ　1bit 12fps 48コマ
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
    const bob = Math.sin(ph * 4) * 0.8;
    const leg = (x, y, k, lo, mid, hi) => {
      const a = ph * 2 + k * Math.PI / 2;
      const sx = Math.sin(a) * 3, up = Math.max(0, Math.cos(a)) * 3;
      part(() => tube([[x, y], [x + sx, y + 9 - up]], 4.6, 3, lo, mid, hi));
      for (let c = -2; c <= 2; c += 2) stroke([[x + sx + c, y + 11.4 - up], [x + sx + c - 0.8, y + 12.8 - up]], 1, false);
    };
    [[22, 42], [33, 43], [44, 42], [54, 38]].forEach(([x, y], i) => leg(x, y - 1, i + 2, 0.1, 0.25, 0.45));
    part(() => {
      ell(36, 31 + bob, 23, 16, 0.35, 1.1);
      ell(52, 34 + bob, 10, 11, 0.3, 0.8);
    });
    part(() => ell(18, 33 + bob, 11, 11.5, 0.6, 1.1));
    for (const [x, h] of [[29, 14], [39, 15], [49, 12]]) {
      const pts = [];
      for (let a = -1.15; a <= 1.2; a += 0.235) pts.push([x + Math.cos(a) * 4, 31 + bob + Math.sin(a) * h]);
      line(pts, 0.4, 0);
      line(pts.map(([px, py]) => [px + 1, py]), 0.35, 1);
    }
    ell(30, 21.5 + bob, 5, 2.2, 1);
    part(() => ell(8.5, 36 + bob, 4.5, 4.8, 0.5, 1.1));
    part(() => ell(7, 36 + bob, 2.1, 2.5, 0.1, 0.35), 1);
    if (f >= 36 && f < 39) {
      line([[14, 29 + bob], [16, 30 + bob], [18, 29 + bob]], 0.6, 0);
    } else {
      part(() => ell(16, 29 + bob, 2.5, 2.9, 0), 1);
      ell(15.4, 27.8 + bob, 0.9, 1.1, 1);
    }
    for (let i = 0; i < 3; i++) line([[18.5 + i * 1.6, 37 + bob], [17.8 + i * 1.6, 38.4 + bob]], 0.3, 0);
    [[19, 43], [30, 45], [41, 45], [52, 42]].forEach(([x, y], i) => leg(x, y, i, 0.45, 0.82, 1.05));
    part(() => {
      ell(34, 60, 27, 3.4, 0.15, 0.65);
      for (const [x, y, r] of [[9, 59, 4.5], [17, 60, 3.5], [27, 61, 3], [46, 61, 3.5], [55, 59, 4.5], [58, 60, 3]]) part(() => ell(x, y, r, r * 0.75, 0.15, 0.8), 1);
    });
    for (let i = 0; i < 16; i++) ell(8 + (i * 13) % 53, 58 + (i * 5) % 5, 0.6, 0.6, i % 2 ? 1 : 0);
    for (const [x, k] of [[9, 0], [58, 2]]) {
      const sw = Math.sin(ph * 2 + k) * 2;
      part(() => tube([[x, 57], [x + sw * 0.4, 50], [x + sw, 45]], 1.8, 1, 0.2, 0.45, 0.8));
      part(() => ell(x + sw, 44, 2, 2, 0.6, 1.2), 1);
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
return tardigrade_mono;
},
function(){
const periodic_tiles_mono = (() => {
  // 元素ブロック　1bit 12fps 48コマ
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
    // 色分けは ケース側面と額の濃さ・模様で表す
    const items = [[5, 45, 0.72], [25, 45, 0.9], [45, 45, 0.45], [25, 27, 0.2], [45, 27, 0.6], [45, 9, 0.32]];
    const active = Math.floor(f / 8) % 6;
    items.forEach(([x, iy, v], i) => {
      const on = i === active;
      const y = iy - (on ? 1 + Math.sin((f % 8) / 8 * Math.PI) * 2 : 0);
      part(() => {
        poly([[x, y + 3], [x + 3, y], [x + 16, y], [x + 16, y + 13], [x + 13, y + 16], [x, y + 16]], v * 0.4);
        poly([[x, y + 3], [x + 3, y], [x + 16, y], [x + 13, y + 3]], Math.min(1, v + 0.35));
        part(() => box(x, y + 3, 14, 14, v), 1);
        part(() => box(x + 2, y + 5, 10, 10, on ? 1 : 0.9), 1);
        if (!on) box(x + 2, y + 5, 10, 2, 0.5);
      });
      const cx = x + 6.5, cy = y + 10;
      if (i === 0) {
        part(() => {
          poly([[cx - 4, cy + 3], [cx - 3, cy - 1], [cx, cy - 3], [cx + 4, cy], [cx + 3, cy + 3]], 0.45);
          ell(cx - 1, cy, 2.5, 2.5, 0.35, 1.2);
        }, 1);
      } else if (i === 1) {
        part(() => {
          poly([[cx - 4, cy - 1], [cx - 1, cy - 4], [cx + 4, cy - 2], [cx + 1, cy + 1]], 0.82);
          poly([[cx - 4, cy - 1], [cx + 1, cy + 1], [cx + 1, cy + 4], [cx - 4, cy + 2]], 0.5);
          poly([[cx + 1, cy + 1], [cx + 4, cy - 2], [cx + 4, cy + 1], [cx + 1, cy + 4]], 0.15);
        }, 1);
        line([[cx - 4, cy - 1], [cx + 1, cy + 1], [cx + 4, cy - 2]], 0.25, 0);
      } else if (i === 2) {
        part(() => cyl(cx - 3, cy - 3, 7, 7, 0.15, 0.8), 1);
        part(() => box(cx - 2, cy - 4.5, 5, 2, 0.1), 1);
        for (let k = 0; k < 3; k++) ell(cx - 1.8 + k * 1.8, cy + 2.5 - ((Math.floor(f / 3) + k * 2) % 5), 0.7, 0.7, 1);
      } else if (i === 3) {
        for (let k = 0; k < 3; k++) part(() => ell(cx, cy - 2.2 + k * 2.5, 4.2, 1.6, 0.2, 0.85), 1);
      } else if (i === 4) {
        part(() => poly([[cx - 4.5, cy + 4], [cx - 3, cy - 2], [cx - 1.2, cy + 4]], 0.55), 1);
        part(() => poly([[cx + 1.5, cy + 4], [cx + 3, cy - 1], [cx + 4.5, cy + 4]], 0.2), 1);
        part(() => poly([[cx - 2, cy + 4], [cx, cy - 4], [cx + 2.4, cy + 4]], 0.8), 1);
      } else {
        part(() => {
          ell(cx - 1, cy + 1, 3.5, 3.2, 0.1, 0.9);
          ell(cx + 2.8, cy - 2 + Math.sin(ph * 3), 1.6, 1.6, 0.3, 1);
        }, 1);
        ell(cx - 2, cy, 0.8, 0.8, 1);
      }
      if (on) {
        spark(x + 1, y - 1, 2);
        spark(x + 16, y + 15, 1);
      }
    });
    const t = Math.floor(f / 6) % 2;
    spark(12, 14, 1 + t);
    spark(23, 22, t);
    spark(8, 30, 1 - t);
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
return periodic_tiles_mono;
},
function(){
const separatory_funnel_mono = (() => {
  // 分液ろうと　1bit 12fps 48コマ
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
    part(() => { cyl(54, 7, 4, 52, 0.25, 1); box(47, 58, 15, 4, 0.2); box(47, 58, 15, 1.2, 0.9); });
    part(() => poly([[17, 46], [45, 46], [43, 48], [43, 61], [19, 61], [19, 48]], 1));
    const level = 56 - (f / 48) * 2;
    box(20, level, 23, 61 - level, (x, y) => (y < level + 1 ? 0 : x > 39 || y > 58.5 ? 0.18 : 0.4));
    box(21, 49, 2, 11, 1);
    for (let y = 50; y < 56; y += 2.4) box(36, y, 7, 0.8, 0);
    line([[18, 46], [44, 46]], 0.3, 0);
    part(() => box(29, 39, 6, 9, (x) => (x < 30.5 ? 1 : x > 33 ? 0.6 : 0.3)), 1);
    const inside = [[27, 9], [37, 9], [43, 11], [47, 16], [47, 21], [43, 27], [35, 37], [29, 37], [21, 27], [17, 21], [17, 16], [21, 11]];
    part(() => poly(inside, (x, y) => {
      const u = (x - 32) / 15;
      const wave = Math.sin(x * 0.5 + ph * 2) * 0.7;
      if (y < 14) return u > 0.6 ? 0.7 : 1;
      // 上層(黄)は淡い網点、下層(青)は濃い網点
      if (y < 24 + wave) return y < 15.2 + wave ? 0 : u < -0.6 ? 1 : u > 0.55 ? 0.6 : 0.8;
      if (y < 25.2 + wave) return 0;
      return u < -0.45 ? 0.5 : u > 0.35 ? 0.1 : 0.28;
    }));
    line([[20, 15], [20, 21], [22, 24]], 0.8, 1);
    line([[23.5, 26], [26, 29]], 0.6, 1);
    box(21, 12, 3, 1.4, 1);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      ell(30 + k * 4 + Math.sin(p * 8), 34 - p * 7, 0.8, 0.8, 1);
    }
    part(() => box(28, 6, 9, 4, 0.9), 1);
    part(() => { poly([[29, 5], [36, 5], [35, 7], [30, 7]], 0.5); box(28, 3.5, 9, 2.2, 0.75); });
    part(() => { box(44, 19, 12, 3, 0.35); box(15.5, 20, 4, 3, 0.35); box(52, 17, 7, 7, 0.15); });
    ell(54, 19, 1.1, 1.1, 1);
    part(() => ell(32, 41, 5, 3.2, 0.4, 1.2), 1);
    part(() => { box(20, 40, 10, 3, 0.15); ell(20, 41.5, 2.8, 3.8, 0, 0.55); });
    ell(19, 40, 0.8, 1.2, 1);
    const t = f % 12;
    const y = 49 + t * t * 0.09;
    if (y < level - 1) {
      part(() => {
        ell(32, y + 1, 2, 2.2, 0.15, 0.6);
        poly([[30.6, y + 0.4], [32, y - 2.6], [33.4, y + 0.4]], 0.3);
      }, 2);
    }
    if (t >= 8) {
      const r = t - 6;
      for (const d of [-1, 1]) {
        ell(32 + d * r, level - 1.2, 0.8, 0.8, 0);
        ell(32 + d * (r - 1), level - 2.6, 0.7, 0.7, 0);
      }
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
return separatory_funnel_mono;
},
function(){
const stevenson_screen_mono = (() => {
  // 百葉箱　1bit 12fps 48コマ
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
    part(() => { box(23, 42, 3, 15, 0.45); box(39, 42, 3, 15, 0.45); });
    line([[20, 45], [45, 57]], 1, 0.35);
    line([[45, 45], [20, 57]], 1, 0.35);
    part(() => { box(18, 41, 4, 21, 1); box(20.5, 41, 1.5, 21, 0.6); box(43, 41, 4, 21, 0.85); box(45.5, 41, 1.5, 21, 0.4); });
    part(() => { box(16, 17, 33, 26, 1); box(44, 17, 5, 26, 0.6); });
    for (let y = 20; y < 39; y += 3.5) {
      box(18, y, 29, 1, 0.65);
      box(18, y + 1, 29, 0.9, 0);
    }
    line([[17, 18], [17, 40]], 0.5, 0.4);
    part(() => { box(15, 40, 35, 4, 0.75); box(15, 40, 35, 1.2, 1); });
    part(() => box(26, 20, 13, 20, 0));
    for (const [x, b, k] of [[29, 27, 0], [35, 30, 2]]) {
      box(x - 1.2, 22, 3.4, 13, 1);
      ell(x + 0.5, 36, 2.4, 2.4, 1);
      ell(x + 0.5, 36, 1.6, 1.6, 0);
      const h = b + Math.sin(ph + k) * 2;
      box(x, h, 1.2, 36 - h, 0);
      for (let y = 24; y < 34; y += 3) box(x + 1.4, y, 1, 0.6, 0);
    }
    part(() => {
      poly([[19, 9], [46, 9], [54, 16], [11, 16]], (x, y) => (y < 11 ? 1 : x > 42 ? 0.45 : (y - 11) % 2 < 0.6 ? 0.4 : 0.8));
      box(11, 15, 44, 3, 1);
      box(11, 17, 44, 1, 0.4);
    });
    part(() => {
      ell(33, 61, 25, 2.6, 0.15, 0.65);
      for (const x of [10, 15, 28, 33, 39, 51, 56]) {
        const sw = Math.sin(ph * 2 + x);
        part(() => poly([[x - 2, 61], [x - 2 + sw, 54.5], [x, 59], [x + 2 + sw, 53.5], [x + 3, 61]], x % 2 ? 0.35 : 0.6), 1);
      }
    });
    const fly = (x, y, k, v) => {
      const w = [1, 0.85, 0.65, 0.85][Math.floor(f / 3 + k) % 4];
      part(() => {
        for (const d of [-1, 1]) {
          poly([[x, y], [x + d * 2 * w, y - 5.5], [x + d * 6 * w, y - 5.5], [x + d * 5.5 * w, y - 1], [x, y + 1]], v);
          poly([[x, y + 1], [x + d * 4.5 * w, y + 1], [x + d * 4 * w, y + 3.5], [x + d * 2 * w, y + 5]], 1 - v * 0.5);
        }
      });
      for (const d of [-1, 1]) {
        ell(x + d * 3.5 * w, y - 3, 1, 1, v > 0.5 ? 0 : 1);
        stroke([[x, y - 2.5], [x + d * 2, y - 6.5]], 1, false);
      }
      line([[x, y - 2.5], [x, y + 3.5]], 0.7, 0);
    };
    fly(11.5 + Math.sin(ph), 30 + Math.sin(ph * 2) * 7, 0, 0.85);
    fly(55 + Math.sin(ph + 2), 29 - Math.sin(ph * 2) * 8, 2, 0.3);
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
return stevenson_screen_mono;
},
function(){
const korean_hanbok_mono = (() => {
  // チマチョゴリ　1bit 12fps 48コマ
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
    const sw = Math.sin(ph);
    const hem = (x) => Math.sin(x * 0.33 - ph * 2) * 1.4;
    const half = (y) => 10 + 17 * Math.sin(Math.min(1, (y - 22) / 34) * Math.PI / 2) + (y > 45 ? sw * 0.6 : 0);
    part(() => {
      const pts = [];
      for (let y = 22; y <= 58; y += 4) pts.push([34 - half(y) + (y > 40 ? sw * 1.2 : 0), y]);
      for (let x = 6; x <= 62; x += 4) pts.push([Math.max(34 - half(59), Math.min(34 + half(59), x)) + sw * 1.2, 60 + hem(x)]);
      for (let y = 58; y >= 22; y -= 4) pts.push([34 + half(y) + (y > 40 ? sw * 1.2 : 0), y]);
      poly(pts, (x, y) => {
        const u = (x - 34 - (y > 40 ? sw * 1.2 : 0)) / half(Math.min(58, Math.max(22, y)));
        const fold = Math.sin(u * 11 + Math.sin(ph * 2) * 0.5);
        if (y < 27) return 0.2;
        if (y > 53 + hem(x) && y < 56 + hem(x)) return (x + 70) % 3 < 1.5 ? 1 : 0.6;
        if (fold < -0.75) return 0.05;
        if (fold > 0.65 && u < 0.5) return 0.65;
        return u > 0.55 ? 0.2 : 0.38;
      });
    });
    part(() => box(23, 26, 23, 3, 1), 1);
    const sleeve = (dir) => {
      const X = (d) => 34 + dir * d;
      const lift = Math.sin(ph * 2 + (dir > 0 ? 0 : 1)) * 0.8;
      part(() => poly([[X(7), 9], [X(16), 11], [X(27), 17 + lift], [X(27), 25 + lift], [X(22), 29 + lift], [X(14), 26], [X(8), 21]],
        (x, y) => (y < 14 ? 1.05 : y > 24 ? 0.65 : 0.85)));
      part(() => poly([[X(23), 14 + lift], [X(26), 17 + lift], [X(27), 25 + lift], [X(23), 28 + lift]], 0.12), 1);
      line([[X(24.5), 16 + lift], [X(25), 26.5 + lift]], 0.4, 1);
      line([[X(22), 15 + lift], [X(22), 28 + lift]], 0.5, 1);
    };
    sleeve(-1);
    sleeve(1);
    part(() => poly([[27, 7], [41, 7], [47, 11], [45, 25], [34, 27], [23, 25], [21, 11]], (x) => (x < 27 ? 1.05 : x > 42 ? 0.68 : 0.86)));
    part(() => {
      poly([[27, 7], [31, 7], [38, 18], [34, 21]], 0.15);
      poly([[41, 7], [37, 7], [31, 17], [35, 19]], 0.15);
    }, 1);
    line([[30, 7], [36, 18]], 0.7, 1);
    line([[38, 7], [33, 16]], 0.7, 1);
    poly([[31, 6], [37, 6], [34, 11]], 1);
    line([[31, 6], [34, 11], [37, 6]], 0.35, 0);
    const ribbon = (dx, len, k, lo, mid, hi) => {
      const s = Math.sin(ph * 2 - k);
      const pts = bez([37, 21], [37 + dx, 28], [36 + dx + s * 3, 38], [38 + dx + s * 3.5, len], 10);
      part(() => tube(pts, 1.6, 2.8, lo, mid, hi), 2);
    };
    ribbon(1, 49, 0, 0, 0.12, 0.55);
    ribbon(7, 44, 1.2, 0, 0.2, 0.65);
    part(() => { ell(33, 20, 3.8, 2.4, 0.05, 0.6); ell(37.5, 22, 2.6, 2.6, 0.05, 0.6); });
    for (const [x, y] of [[17, 48], [27, 51], [47, 50], [52, 46], [22, 40]]) {
      const ox = sw * 1.2;
      box(x + ox - 1.5, y, 4, 1, 1);
      box(x + ox, y - 1.5, 1, 4, 1);
      box(x + ox, y, 1, 1, 0);
    }
    if (f % 24 < 10) spark(10, 40, f % 24 < 3 || f % 24 > 6 ? 1 : 2);
    if ((f + 12) % 24 < 10) spark(58, 36, 1);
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
return korean_hanbok_mono;
}
]);
