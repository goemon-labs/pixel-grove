window.pixelBatch("4031-hi",[
function(){
const aqueduct_bridge_hi = (() => {
  // 古代の水道橋　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 2; OY = -2;
  const rock = M("#6e4a3c #a07450 #c89c68 #e4c48c #f6e2b4", stone);
  const water = M("#143c94 #1f5cb8 #3a94e4 #80d0fa");
  const moss = M("#2c6830 #4c9a40 #8cd058", grain);
  const joint = C("#8a604a"), hi = C("#fff2cc"), dk = C("#6e4a3c"), W = C("#f0fcff"), w = C("#80d0fa"), v = C("#3a94e4"), u = C("#1f5cb8");

  const arch = (x, y, cx, r, top) => (y >= top + r ? Math.abs(x - cx) <= r : (x - cx) * (x - cx) + (y - top - r) * (y - top - r) <= r * r);
  // 石積み（目地と石ごとの色むら）
  function masonry(x0, y0, x1, y1, solid) {
    area(x0, y0, x1, y1, (x, y, px, py) => {
      if (!solid(x, y)) return 0;
      const row = Math.floor((y + 0.5) / 4), bx = (x + row * 3.7) / 7.4, col = Math.floor(bx);
      const fx = (bx - col) * 7.4, fy = y + 0.5 - row * 4;
      let k = 0.62 + (h2(col, row) - 0.5) * 0.26 - (x - 32) * 0.0018;
      if (fy < 0.55 || fx < 0.55) k = 0.22;
      else if (fy < 1.15 || fx < 1.1) k += 0.2;
      else if (fy > 3.35) k -= 0.12;
      return shade(rock, k, x, y, px, py);
    });
  }
  // アーチの迫石
  function voussoirs(cx, r, top, n) {
    const cy = top + r;
    area(cx - r - 2.4, cy - r - 2.4, cx + r + 2.4, cy, (x, y, px, py) => {
      const d = Math.hypot(x - cx, y - cy);
      if (y > cy || d < r || d > r + 2.2) return 0;
      const a = (Math.atan2(y - cy, x - cx) + Math.PI) / Math.PI * n;
      const gap = a - Math.floor(a) < 0.12;
      return shade(rock, gap ? 0.2 : d < r + 0.6 ? 0.38 : 0.82 - (x - cx) * 0.02, x, y, px, py);
    });
  }
  const bridge = bake(() => {
    const low = [14, 32.5, 51], up = [10.5, 21.5, 32.5, 43.5, 54.5];
    part(() => {
      masonry(4, 40, 61, 64, (x, y) => !low.some(cx => arch(x, y, cx, 7, 44)));
      for (const cx of low) voussoirs(cx, 7, 44, 11);
      rect(4, 62, 58, 3, M("#6e4a3c #8a6048 #a07450", stone));
    });
    part(() => {
      rect(4, 37, 59, 4, rock, 0.02);
      clip(() => { for (let x = 7; x < 62; x += 6) line(x, 37.6, x, 40, joint, 0.45); line(4, 37, 63, 37, hi, 0.9); });
    });
    part(() => {
      masonry(6, 24, 59, 36, (x, y) => !up.some(cx => arch(x, y, cx, 3.6, 27)));
      for (const cx of up) voussoirs(cx, 3.6, 27, 7);
    });
    part(() => {
      rect(4, 21, 58, 4, rock, 0.06);
      clip(() => { for (let x = 9; x < 62; x += 6) line(x, 21.6, x, 24, joint, 0.45); line(4, 21, 62, 21, hi, 0.8); });
    });
    for (const [x, y, rx] of [[8, 40.6, 3], [27, 24.6, 2.6], [43, 40.6, 3.4], [58, 24.6, 2]]) {
      part(() => {
        ell(x, y, rx, 1, moss);
        line(x - 1, y, x - 1.2, y + 2.6, C("#4c9a40"), 0.6); line(x + 1.4, y, x + 1.4, y + 1.6, C("#8cd058"), 0.6);
      }, 0.4);
    }
    part(() => { rect(4, 14, 3, 8, rock, 0.1); rect(3.6, 13.6, 3.8, 2.4, rock, 0.22); });
    for (const x of [6, 23, 42, 58]) part(() => { rect(x - 2, 62, 5, 3, rock, 0.06); line(x - 2.4, 62, x + 2.4, 62, hi, 0.7); });
  });

  function render(f) {
    stamp(bridge);
    part(() => {
      area(4.5, 15.5, 61.5, 20.5, (x, y, px, py) => {
        const k = 0.66 - (y - 16) * 0.12 + Math.sin((x - f * 0.5) * Math.PI / 3 + y * 1.6) * 0.14;
        return shade(water, k, x, y, px, py);
      });
      clip(() => {
        for (let x = -8; x < 64; x += 12) {
          const a = x + (f % 12);
          line(a, 17, a + 3.6, 17, w, 0.8); line(a + 1, 17, a + 2.6, 17, W, 0.7);
        }
        for (let x = -12; x < 64; x += 16) { const a = x + ((f * 2) % 16); line(a, 19.2, a + 2.4, 19.2, w, 0.6); }
        line(5, 20.3, 62, 20.3, u, 0.6);
      });
    }, 0.4);
    part(() => {
      const fall = [[59.6, 15.6], [64, 17], [66, 22], [66, 63], [62, 63], [62, 23], [60, 20]];
      area(59.6, 15.6, 66, 63, (x, y, px, py) => {
        if (!inside(fall, x, y)) return 0;
        const p = ((y - f * 2 + h2(Math.floor((x - 59) * 1.8), 7) * 12) % 12 + 12) % 12;
        return p < 2.4 ? W : p < 6 ? w : x > 65 ? u : v;
      });
    }, 0.3);
    part(() => {
      const r = f % 8 < 4 ? 0 : 1;
      const foam = M("#3a94e4 #80d0fa #f0fcff #ffffff");
      ell(61, 63.5, 4 + r, 2.4, foam, 0.14);
      ell(65, 63.5 - r, 2.2, 2, foam, 0.24);
      ell(58.4, 64, 1.6 + (1 - r), 1.2, foam, 0.2);
    }, 0.3);
    after(() => {
      for (let i = 0; i < 8; i++) {
        const p = (f + i * 2) % 16;
        if (p < 9) dot(59 - (i % 3) * 1.6 + (i % 4) * 2 + ((i % 5) - 2.4) * p / 4, 60.5 - Math.sin(p / 9 * Math.PI) * (4 + i % 3 * 2), p < 4 ? 0.6 : 0.4, i % 2 ? w : W);
      }
    });
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 18 : 42, 16, k < 2 || k > 5 ? 1 : 2, W, w);
  }
  return run(render);
})();
return aqueduct_bridge_hi;
},
function(){
const food_truck_hi = (() => {
  // キッチンカー　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 2; OY = 4;
  const mint = M("#1c5450 #2f7c70 #48aa94 #70d0b4 #a2ecd0 #d8fff0");
  const cream = M("#b4a494 #d8ccc0 #fffaf0 #ffffff");
  const redM = M("#8c1424 #d02c38 #f8545a #ff8c84", weave);
  const creamC = M("#b4a494 #d8ccc0 #fffaf0 #ffffff", weave);
  const steel = M("#4c4a64 #8c8ca4 #d8dcec #ffffff", metal);
  const rubber = M("#1c1426 #34283c #5a485c #8c7890");
  const glass = M("#2c5098 #4c88d8 #78bcf0 #a8dcfa");
  const wood = M("#5c3018 #8c5430 #e08828 #ffc870", woodH);
  const gold = M("#b06a18 #e08828 #ffd040 #fff0a0");
  const skin = M("#c88860 #ffd0a8 #ffe8cc");
  const dark = M("#241a30 #34283c #5a485c", grain);
  const e = C("#d8fff0"), a = C("#2f7c70"), K = C("#251728"), W = C("#fffaf0"), l = C("#d8dcec"), red = C("#d02c38"), y = C("#ffd040");

  const truck = bake(() => {
    part(() => {
      const body = [[5, 24], [6, 20], [9, 18], [46, 18], [52, 22], [59, 24], [61, 28], [63, 34], [67, 39], [67, 55], [5, 55]];
      poly(body, mint, 0.02);
      clip(() => {
        rect(5, 18, 45, 4, mint, 0.2);
        rect(5, 47, 63, 4, cream, 0.08);
        rect(5, 51, 63, 5, mint, -0.2);
        rect(5, 24, 3, 23, mint, 0.16);
        rect(46, 24, 2, 31, mint, -0.18);
        line(12, 19, 42, 19, e, 0.9);
        for (let x = 8; x < 66; x += 4) dot(x, 53.6, 0.35, a);
        line(48.6, 24, 48.6, 46, a, 0.45); line(9, 26, 9, 45, C("#a2ecd0"), 0.45);
      });
    });
    part(() => {
      poly([[50, 27], [58, 27], [62, 39], [50, 39]], glass);
      clip(() => { line(52, 37, 57, 29, C("#d4f0ff"), 1.3); line(55, 37, 58.4, 32.6, C("#d4f0ff"), 0.6); });
    });
    rect(49, 42, 4, 1.4, steel);
    part(() => { ell(65, 44, 2, 2.4, gold, 0.1); });
    part(() => { rect(64, 51, 4, 3, steel); });
    part(() => { rect(11, 29, 31, 15, dark, -0.1); clip(() => { rect(12, 30, 29, 4, dark, 0.3); line(12, 35, 41, 35, C("#8c8ca4"), 0.4); for (let x = 15; x < 41; x += 5) line(x, 35, x, 36.6, l, 0.5); }); });
    part(() => { ell(32.3, 36, 4.2, 4.2, skin); rect(28, 40, 9, 4, cream); line(32.4, 40, 32.4, 44, C("#d8ccc0"), 0.4); });
    part(() => { rect(29, 30.5, 7, 3, cream); ell(32.5, 30.4, 3.8, 2.4, cream, 0.1); ell(30, 31, 1.8, 1.6, cream, 0.1); ell(35, 31, 1.8, 1.6, cream); });
    ell(30.6, 36, 0.55, 0.8, K); ell(34, 36, 0.55, 0.8, K);
    path([[31, 37.8], [32.3, 38.6], [33.6, 37.8]], red, 0.55);
    dot(29.4, 37.6, 0.7, C("#ff9a90")); dot(35.2, 37.6, 0.7, C("#ff9a90"));
    dot(32.3, 41.4, 0.9, red);
    part(() => {
      rect(14, 38, 9, 6, steel); rect(13, 37, 11, 1.6, steel, 0.2);
      line(14, 40.6, 22, 40.6, C("#4c4a64"), 0.4);
    });
    part(() => { seg(38, 38.6, 38, 43, 1.6, 1.6, redM); rect(37, 36, 3, 2, gold); rect(37, 40, 3, 1.6, cream); });
    part(() => { rect(9, 44, 35, 3, wood); clip(() => line(9, 44, 44, 44, C("#ffc870"), 0.7)); });
    part(() => {
      rect(17, 11, 20, 8, gold, 0.04);
      clip(() => { line(17.4, 11.4, 35.6, 11.4, W, 0.6); line(17.4, 18, 36, 18, C("#b06a18"), 0.6); });
      for (const [x, yy] of [[18, 12], [35, 12], [18, 17.4], [35, 17.4]]) dot(x, yy, 0.4, W);
      ell(23, 15, 3.2, 2.5, wood, 0.08); line(19.8, 15.2, 26.2, 15.2, C("#34283c"), 0.8); line(21, 13.6, 25, 13.6, C("#ffc870"), 0.4);
      ell(31, 15.3, 2.7, 2.7, redM, 0.06); line(31, 13.4, 31.8, 11.8, a, 0.7); dot(30, 14.2, 0.6, W);
    });
    part(() => { rect(41, 13, 4, 6, steel, -0.1); rect(40, 12, 6, 2, steel, 0.15); });
  });
  const wheels = bake(() => {
    for (const cx of [17, 54]) {
      part(() => {
        ell(cx, 57, 8, 8, rubber);
        for (let k = 0; k < 16; k++) line(cx + Math.cos(k * 0.393) * 6.7, 57 + Math.sin(k * 0.393) * 6.7, cx + Math.cos(k * 0.393) * 7.8, 57 + Math.sin(k * 0.393) * 7.8, K, 0.5);
        ell(cx, 57, 5, 5, steel);
      });
    }
  });

  function render(f, T) {
    const dy = f % 12 < 6 ? 0 : 0.5;
    stamp(truck, 0, dy);
    const sw = Math.sin(T * 2) * 1.4;
    part(() => {
      area(7.5, 21.5, 45.5, 32, (x, yy, px, py) => {
        const t = (yy - dy - 22) / 9;
        if (t < -0.05 || x < 11 - 3.2 * t - 0.4 || x > 42 + 3.2 * t + 0.4) return 0;
        const s = (x - 8 - sw * t) / 5, col = Math.floor(s), off = s - col;
        const hem = 30 + Math.sin(off * Math.PI) * 1.7 - 0.3;
        if (yy - dy > hem) return 0;
        const k = 0.72 - t * 0.2 + Math.sin(off * Math.PI) * 0.16 - 0.06 - (yy - dy > hem - 1.2 ? 0.18 : 0);
        return shade((col & 1) === 0 ? redM : creamC, k, x, yy, px, py);
      });
      rect(11, 21.6 + dy, 32, 1.4, steel, 0.1);
    });
    stamp(wheels);
    for (const cx of [17, 54]) {
      const a0 = T * 2 + cx;
      for (let k = 0; k < 6; k++) {
        const q = a0 + k * Math.PI / 3;
        line(cx, 57, cx + Math.cos(q) * 4.2, 57 + Math.sin(q) * 4.2, C("#5a485c"), 0.9);
      }
      ell(cx, 57, 1.6, 1.6, steel, 0.1);
    }
    after(() => {
      for (let i = 0; i < 3; i++) {
        const p = ((f + i * 16) % 48) / 48;
        const yy = 36 - p * 6 + dy, x = 18 + Math.sin(p * 9 + i) * 1.8;
        path([[x, yy], [x - 1, yy - 1.4], [x + 0.6, yy - 2.8]], p < 0.6 ? W : l, p < 0.6 ? 0.8 : 0.5);
      }
    });
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const y2 = 10 - p * 7, x2 = 43 + Math.sin(p * 6) * 3 + p * 6, r = 1 + p * 2.4;
      if (p < 0.9) part(() => {
        ell(x2, y2 + 0.5, r, r, cream, 0.12);
        ell(x2 + r * 0.7, y2 + r * 0.6, r * 0.6, r * 0.6, cream);
      }, 0.4);
    }
  }
  return run(render);
})();
return food_truck_hi;
},
function(){
const penny_farthing_hi = (() => {
  // ダルマ自転車　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 3; OY = 2;
  const iron = M("#1a1828 #2e2a40 #4c4866 #7c7896 #b4b4cc #e6eaf8", metal);
  const tire = M("#141020 #2e2a40 #4c4866 #7c7896", grain);
  const chrome = M("#4c4866 #7c7896 #b4b4cc #e6eaf8 #ffffff", metal);
  const leather = M("#4a2014 #6a3420 #9c5430 #cc8448", pore);
  const d = C("#b4b4cc"), eC = C("#e6eaf8"), W = C("#ffffff"), sh = C("#7c7896"), stitch = C("#f0b878");

  function wheel(cx, cy, R) {
    return bake(() => {
      part(() => {
        area(cx - R, cy - R, cx + R, cy + R, (x, y, px, py) => {
          const r = Math.hypot(x - cx, y - cy);
          if (r > R || r < R - 3.4) return 0;
          const dir = -((x - cx) * 0.6 + (y - cy) * 0.75) / (r || 1);
          if (r < R - 2.2) return shade(chrome, 0.5 + dir * 0.34, x, y, px, py);
          const prof = 1 - Math.abs((r - (R - 1.1)) / 1.1);
          return shade(tire, 0.22 + dir * 0.28 + prof * 0.26, x, y, px, py);
        });
      });
    });
  }
  const rimF = wheel(27, 40, 24), rimR = wheel(58, 56, 8.6);

  const frameArt = dy => bake(() => {
    const s0 = [30, 17 + dy], s1 = [50, 14 + dy], s2 = [57, 36 + dy], s3 = [58, 56];
    part(() => {
      let q = s0;
      for (let k = 1; k <= 24; k++) {
        const p = bez(s0, s1, s2, s3, k / 24);
        seg(q[0], q[1], p[0], p[1], 1.7, 1.7, iron);
        q = p;
      }
      q = s0;
      for (let k = 1; k <= 24; k++) {
        const p = bez(s0, s1, s2, s3, k / 24);
        if (k > 2 && k < 22) line(q[0], q[1] - 0.8, p[0], p[1] - 0.8, d, 0.5);
        q = p;
      }
    });
    part(() => {
      seg(27, 40, 31, 11 + dy, 2, 1.6, iron);
      line(26.4, 37, 30.2, 13 + dy, d, 0.6);
    });
    part(() => {
      seg(31, 11 + dy, 26, 8 + dy, 1.2, 1.2, chrome);
      seg(31, 11 + dy, 38, 9 + dy, 1.2, 1.2, chrome);
      seg(26, 8 + dy, 22, 11 + dy, 1.2, 1.2, chrome);
      ell(31, 11 + dy, 1.8, 1.8, chrome);
    });
    for (const [x, y] of [[21.5, 12], [39, 9]]) {
      part(() => {
        ell(x, y + dy, 2.7, 2.1, leather);
        line(x - 1, y - 1.6 + dy, x - 1, y + 1.6 + dy, C("#6a3420"), 0.35); line(x + 0.8, y - 1.6 + dy, x + 0.8, y + 1.6 + dy, C("#6a3420"), 0.35);
      });
    }
    part(() => {
      poly([[34, 12 + dy], [37, 12.4 + dy], [40, 14 + dy], [49, 15 + dy], [50.4, 18 + dy], [42, 19 + dy], [35, 16 + dy]], leather);
      path([[36, 13.8 + dy], [40.4, 15.4 + dy], [47, 16.2 + dy]], C("#cc8448"), 0.9);
      for (let x = 37; x < 49; x += 2) dot(x, 17.6 + dy + (x < 40 ? -1 : 0), 0.3, stitch);
    });
    part(() => { seg(43, 19 + dy, 44, 22 + dy, 0.9, 0.9, chrome); });
  });
  const frames = [frameArt(0), frameArt(-1)];

  const hubs = bake(() => {
    part(() => { ell(27, 40, 3.6, 3.6, chrome); dot(27, 40, 1.2, C("#4c4866")); dot(26.6, 39.6, 0.45, W); });
    part(() => { ell(58, 56, 2, 2, chrome); });
  });

  function spokes(cx, cy, R, n, turnA) {
    for (let k = 0; k < n; k++) {
      const q = turnA + k * Math.PI * 2 / n, c = Math.cos(q), s = Math.sin(q);
      line(cx + c * 2, cy + s * 2, cx + c * (R - 3.2), cy + s * (R - 3.2), k % 3 === 0 ? eC : k % 3 === 1 ? d : sh, 0.55);
      dot(cx + c * (R - 3.6), cy + s * (R - 3.6), 0.4, W);
    }
  }
  function render(f) {
    const low = f % 12 < 6 ? 0 : 1;
    stamp(rimF);
    spokes(27, 40, 24, 24, f * Math.PI / 48);
    stamp(rimR);
    spokes(58, 56, 8.6, 9, f * Math.PI * 2 / 48 * 2 / 1.125);
    stamp(frames[low]);
    const q = f * Math.PI / 12;
    for (const s of [1, -1]) {
      const px = 27 + Math.cos(q) * 8 * s, py = 40 + Math.sin(q) * 8 * s;
      part(() => { seg(27, 40, px, py, 1, 1, chrome); });
      part(() => {
        rect(px - 3, py - 1, 7, 2.8, leather);
        for (let x = -2; x <= 2; x += 2) line(px + x, py - 0.6, px + x, py + 1, C("#4a2014"), 0.45);
      });
    }
    stamp(hubs);
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 13 : 41, f < 24 ? 24 : 55, k < 2 || k > 5 ? 1 : 2, W, eC);
  }
  return run(render);
})();
return penny_farthing_hi;
},
function(){
const ink_line_pot_hi = (() => {
  // 墨つぼ　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 2; OY = -7;
  const amber = M("#4a1c0c #6a2e14 #98481c #c46e28 #e89840 #ffc870", woodH);
  const amberD = M("#3a1408 #6a2e14 #98481c #c46e28", woodH);
  const board = M("#a07c58 #c8a478 #e8d0a8 #f6e4c0", woodH);
  const inkM = M("#08040e #171020 #342a48 #6c6490");
  const shell = M("#6a2e14 #c46e28 #e89840 #ffdca0");
  const white = M("#b0a490 #e8d0a8 #fffaf0 #ffffff");
  const h = C("#171020"), iC = C("#342a48"), a = C("#6a2e14"), eC = C("#ffc870"), W = C("#fffaf0"), r = C("#d03838"), grainC = C("#c8a478"), black = C("#251728");

  const pot = bake(() => {
    part(() => {
      rect(4, 56, 64, 7, board);
      rect(4, 63, 64, 2, board, -0.45);
      clip(() => {
        path([[6, 59], [13, 58.6], [22, 59.2]], grainC, 0.5); path([[30, 61], [42, 61.4], [58, 60.6]], grainC, 0.5); path([[44, 58], [52, 58.4]], grainC, 0.5);
        ell(26, 59.4, 2, 0.8, M("#a07c58 #c8a478"));
      });
    });
    part(() => {
      const body = [[4, 29], [9, 24], [31, 24], [37, 31], [46, 33], [46, 42], [40, 48], [30, 53], [11, 53], [4, 44]];
      poly(body, amber);
      clip(() => {
        rect(4, 24, 33, 7, amber, 0.14);
        rect(4, 46, 44, 8, amber, -0.18);
        line(9, 25, 30, 25, eC, 0.9); line(31, 31, 44, 34, eC, 0.8);
        line(5.4, 31, 5.4, 43, C("#e89840"), 0.9);
        line(12, 52.4, 29, 52.4, a, 0.7);
        line(5, 45.6, 44, 45.6, a, 0.5); line(5, 46.4, 44, 46.4, C("#e89840"), 0.4);
      });
    });
    part(() => {
      ell(33.5, 36, 9, 5, amberD, 0.08);
      ell(33.5, 36, 6.6, 3.3, inkM, -0.12);
      path([[29, 35], [31, 34.2], [34, 34]], C("#6c6490"), 0.7); ell(35.6, 37, 1.4, 0.6, iC);
    });
    part(() => { ell(15.5, 34, 9, 9, amberD, -0.22); });
    // 亀の彫り
    part(() => {
      ell(14, 48.4, 4.4, 3.2, shell);
      path([[11, 48.4], [14, 46], [17, 48.4], [14, 50.8], [11, 48.4]], a, 0.45); line(14, 46, 14, 51, a, 0.4); line(9.8, 48.4, 18, 48.4, a, 0.4);
      ell(19.4, 47.6, 1.8, 1.4, shell, 0.1); dot(19.8, 47.2, 0.4, black);
      dot(11, 51.2, 0.8, eC); dot(16.4, 51.2, 0.8, eC); line(9.6, 48.6, 8, 49.6, eC, 0.6);
    });
    // 鶴の彫り
    part(() => {
      poly([[29, 47], [21.6, 42.6], [25, 48.4]], white); poly([[30, 47], [37.4, 41.8], [34, 48.4]], white);
      for (const k of [0.3, 0.55, 0.8]) { line(29 - 7 * k, 47.2 - 4.2 * k, 28 - 4 * k, 48, C("#c8a478"), 0.4); line(30 + 7 * k, 47.2 - 4.8 * k, 31 + 4 * k, 48, C("#c8a478"), 0.4); }
      ell(30, 48, 3.6, 2.1, white, 0.08);
      path([[32, 47], [34.2, 45.6], [35.6, 43.8]], W, 1.1);
      dot(36, 43.6, 1, W); dot(36.1, 42.9, 0.6, r); line(36.6, 43.8, 38, 44.2, black, 0.45);
    });
    line(29.4, 50, 28, 52.4, eC, 0.6); line(30.8, 50, 32.2, 52.4, eC, 0.6);
    part(() => {
      rect(62, 45, 4, 11, amber, 0.06);
      line(62.2, 45, 62.2, 55, eC, 0.6);
      for (const y of [48, 50, 52]) line(61.8, y, 65.4, y, a, 0.4);
      ell(64, 43, 3, 3, amber, 0.1); dot(63, 42, 0.7, C("#ffe8b4"));
    });
  });

  const reelRing = bake(() => {
    part(() => {
      area(8, 26.5, 23, 41.5, (x, y, px, py) => {
        const d = Math.hypot(x - 15.5, y - 34);
        if (d > 7.4 || d < 5) return 0;
        return shade(amber, 0.62 - ((x - 15.5) + (y - 34)) * 0.028 + (d > 6.6 || d < 5.6 ? -0.14 : 0.08), x, y, px, py);
      });
    });
  });

  function render(f) {
    stamp(pot);
    if (f >= 19) {
      for (let x = 42; x <= 62; x += 0.5) {
        if (f > 40 && ((x * 6) + f) % 5 < 1) continue;
        dot(x, 57 + h2((x * 2) | 0, 5) * 0.5, 0.55, h);
        if (h2((x * 2) | 0, 9) > 0.75) dot(x, 58, 0.45, iC);
      }
    }
    const turnA = f >= 12 && f < 36 ? (f - 12) * Math.PI / 6 : 0;
    stamp(reelRing);
    part(() => {
      for (let k = 0; k < 6; k++) {
        const q = turnA + k * Math.PI / 3 + 0.26;
        seg(15.5, 34, 15.5 + Math.cos(q) * 5.6, 34 + Math.sin(q) * 5.6, 0.9, 0.8, amber, 0.08);
      }
      ell(15.5, 34, 2.2, 2.2, shell, 0.1); dot(15.5, 34, 0.7, black);
    }, 0.6);
    let mid = 46;
    if (f >= 8 && f < 18) mid = 46 - Math.min(12, (f - 7) * 2);
    else if (f >= 18 && f < 21) mid = 57;
    else if (f >= 21 && f < 33) mid = 46 + ((f % 2 ? -1 : 1) * (33 - f)) / 2;
    after(() => {
      path([[41.6, 43], [52, mid], [62, 47]], h, 0.75);
      dot(41.8, 43, 0.8, h); dot(62, 47, 0.8, h);
    });
    if (f >= 8 && f < 18) {
      part(() => { ell(52, mid - 1.6, 2.6, 2, M("#c88860 #ffd0a8 #ffe8cc")); ell(53.6, mid - 3.4, 1.6, 1.8, M("#c88860 #ffd0a8 #ffe8cc")); });
    }
    if (f >= 19 && f <= 28) {
      const d = f - 18;
      after(() => {
        [[-6, -5], [-2, -8], [3, -7], [7, -4], [9, -1], [-9, -2], [1, -10], [-4, -7], [5, -9]].forEach(([vx, vy], k) => {
          const x = 52 + vx * d / 7, y = 55.5 + vy * d / 6 + d * d / 16;
          const rad = k % 2 === 0 && d < 7 ? 1 : 0.55;
          dot(x, y, rad, h);
          if (rad > 0.6) dot(x - 0.3, y - 0.3, 0.3, C("#6c6490"));
        });
      });
    }
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 10 : 38, 27, k < 2 || k > 5 ? 1 : 2, W, eC);
  }
  return run(render);
})();
return ink_line_pot_hi;
},
function(){
const hand_loom_hi = (() => {
  // 手織りの機織り機　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 1; OY = 2;
  const oak = M("#3c1c14 #5c2c1c #8a4a28 #b87038 #dc9c54 #f8c880", woodH);
  const oakV = M("#3c1c14 #5c2c1c #8a4a28 #b87038 #dc9c54 #f8c880", woodV);
  const thread = M("#a8a098 #d8d0c8 #fffcf4");
  const indigo = M("#141c50 #1f2c70 #3450a8 #6888d8 #a0bcf4", weave);
  const verm = M("#7c1c18 #b82c24 #e8542c #ff9060", weave);
  const whiteC = M("#b8b0a8 #d8d0c8 #fffcf4", weave);
  const gold = M("#b06a18 #e8a830 #ffd860 #fff4b0", weave);
  const y = C("#ffd860"), eC = C("#f8c880"), a = C("#5c2c1c"), gap = C("#5c4858"), dk = C("#251728"), W = C("#fffcf4");

  const warp = bake(() => {
    part(() => {
      for (let x = 14; x <= 58; x += 1.5) seg(x + 0.5, 14, x + 0.5, 58, 0.42, 0.42, thread);
    }, 0);
  });
  const cloth = bake(() => {
    part(() => {
      area(12.5, 40.5, 59.5, 57.5, (x, yy, px, py) => {
        const row = yy - 40.5;
        const thr = Math.floor(row * 2) % 2 ? -0.06 : 0.03;
        if (row < 3) return shade(verm, (row < 1 ? 0.95 : 0.66) + thr, x, yy, px, py);
        if (row < 5) return shade(whiteC, 0.72 + thr * 2, x, yy, px, py);
        if (row < 11) {
          const u = (((x + 2.5) % 8) + 8) % 8, vv = row - 5;
          const dd = Math.abs(u - 4) + Math.abs(vv - 3);
          if (dd < 0.9) return shade(verm, 0.7 + thr, x, yy, px, py);
          if (dd < 2.1) return shade(gold, 0.68 + thr, x, yy, px, py);
          if (dd < 2.8) return shade(indigo, 0.2, x, yy, px, py);
          if (dd < 3.7) return shade(indigo, 0.78 + thr, x, yy, px, py);
          return shade(indigo, 0.46 + thr, x, yy, px, py);
        }
        if (row < 12) return shade(whiteC, 0.72, x, yy, px, py);
        if (row < 15) return shade(verm, ((Math.floor((x + row) / 2) & 1) ? 0.68 : 0.3) + thr, x, yy, px, py);
        return shade(indigo, 0.22 + thr, x, yy, px, py);
      });
      clip(() => { for (let x = 14.5; x < 60; x += 3) line(x, 41, x, 57, C("#1f2c70"), 0.22); });
    });
  });
  const frameL = bake(() => {
    for (const x of [6, 60]) {
      part(() => {
        rect(x, 6, 7, 58, oakV);
        clip(() => {
          rect(x + 1, 6, 1.6, 58, oakV, 0.22); rect(x + 5.4, 6, 1.6, 58, oakV, -0.2);
          ell(x + 3.6, 26 + (x > 30 ? 8 : 0), 1, 2.4, M("#3c1c14 #5c2c1c #8a4a28"));
        });
      });
    }
    part(() => {
      rect(6, 8, 61, 7, oak, 0.04);
      clip(() => {
        line(6, 8.2, 67, 8.2, eC, 0.9); line(6, 13.6, 67, 13.6, a, 1);
        for (let x = 16; x < 58; x += 9) path([[x, 11], [x + 2, 10], [x + 4, 11], [x + 2, 12], [x, 11]], C("#dc9c54"), 0.45);
      });
    });
    part(() => {
      rect(6, 56, 61, 6, oak);
      clip(() => { line(6, 56.2, 67, 56.2, eC, 0.7); line(6, 60.8, 67, 60.8, a, 1.2); });
    });
    for (const x of [9, 63]) for (const yy of [11, 59]) { part(() => { ell(x, yy, 2, 2, oak, -0.1); line(x - 1, yy, x + 1, yy, a, 0.4); line(x, yy - 1, x, yy + 1, a, 0.4); }); }
    part(() => { rect(5, 63, 11, 3, oak, -0.1); });
    part(() => { rect(57, 63, 11, 3, oak, -0.1); });
  });
  const reedArt = bake(() => {
    part(() => {
      rect(9, 24, 55, 3, oak);
      line(9, 24, 63, 24, eC, 0.6);
      for (let x = 14.6; x <= 58; x += 1.5) line(x, 27, x, 30, gap, 0.45);
      rect(9, 30, 55, 2, oak, 0.14);
    });
  });

  function render(f) {
    const hh = f % 24, leftward = f >= 24;
    stamp(warp);
    stamp(cloth);
    stamp(frameL);
    let reed = 24;
    if (hh >= 11 && hh < 13) reed = 30;
    else if (hh >= 13 && hh < 17) reed = 34;
    else if (hh >= 17 && hh < 19) reed = 29;
    stamp(reedArt, 0, reed - 24);
    const t = Math.min(1, hh / 10), ease = t * t * (3 - 2 * t);
    const sx = leftward ? 49 - 26 * ease : 23 + 26 * ease, sy = 37;
    const yarn = leftward ? indigo : verm;
    if (hh < 15) path([[leftward ? 58 : 14, 40.4], [((leftward ? 58 : 14) + sx) / 2, 40.6], [sx, 39]], yarn.r[leftward ? 8 : 6], 0.6);
    part(() => {
      poly([[sx - 11, sy + 0.5], [sx - 5, sy - 2.6], [sx + 5, sy - 2.6], [sx + 11, sy + 0.5], [sx + 5, sy + 3.1], [sx - 5, sy + 3.1]], oak, 0.1);
      line(sx - 6, sy - 1.9, sx + 6, sy - 1.9, eC, 0.7);
      line(sx - 6, sy + 2.3, sx + 6, sy + 2.3, a, 0.7);
      rect(sx - 4, sy - 1, 9, 3, yarn, 0.02);
      for (let x = -3; x <= 4; x += 1.2) line(sx + x, sy - 1, sx + x - 0.6, sy + 2, leftward ? indigo.r[9] : verm.r[8], 0.35);
      dot(sx - 7.6, sy + 0.4, 0.6, dk); dot(sx + 7.6, sy + 0.4, 0.6, dk);
    });
    if (hh === 13 || hh === 14) { spark(11, 40, 1, y); spark(61, 40, 1, y); }
    if (hh >= 13 && hh < 17) spark(36, 39.6, hh === 14 ? 1 : 0.4, W, y);
  }
  return run(render);
})();
return hand_loom_hi;
},
function(){
const nutcracker_doll_hi = (() => {
  // くるみ割り人形　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 1; OY = 3;
  const coat = M("#4c0c1c #7c1428 #b41e30 #e03438 #ff6258 #ff9480", weave);
  const hat = M("#100c1c #1c1830 #38305a #645c90 #9890c0");
  const gold = M("#6a3c08 #8a5410 #e8a81c #ffd848 #fff4a8", metal);
  const boot = M("#0c0818 #1c1830 #38305a #8c84b8");
  const skin = M("#a86850 #d89870 #f4c49c #ffe0c0 #fff0dc");
  const beard = M("#9c9cb4 #c8ccdc #fffcf4 #ffffff", fur(1.4));
  const trous = M("#9c9cb4 #c8ccdc #fffcf4", weave);
  const green = M("#144c30 #2c7c50 #48a870", grain);
  const nut = M("#4a2410 #6a3a20 #a86830 #d89c54 #f4c480", stone);
  const h = C("#1c1830"), W = C("#fffcf4"), y = C("#e8a81c"), z = C("#ffd848"), q = C("#fff4a8"), a = C("#7c1428"), nd = C("#6a3a20"), blush = C("#e8605c");

  const legs = bake(() => {
    part(() => { rect(17, 62, 39, 4, green); clip(() => line(17, 62, 56, 62, z, 0.7)); });
    part(() => { rect(27, 50, 8, 9, trous, 0.06); rect(38, 50, 8, 9, trous, -0.06); line(36.5, 50, 36.5, 56, C("#9c9cb4"), 0.6); });
    part(() => { rect(26, 55, 10, 7, boot); rect(24, 59, 12, 3, boot, 0.04); line(28, 56, 28, 60, C("#8c84b8"), 0.8); line(25, 60, 29, 60, C("#8c84b8"), 0.5); line(26, 55.2, 35, 55.2, z, 0.7); });
    part(() => { rect(37, 55, 10, 7, boot, -0.05); rect(37, 59, 12, 3, boot); line(39, 56, 39, 60, C("#645c90"), 0.8); line(37, 55.2, 46, 55.2, y, 0.7); });
  });
  const torso = bake(() => {
    part(() => {
      poly([[24, 34], [49, 34], [47, 46], [50, 53], [23, 53], [26, 46]], coat, 0.02);
      clip(() => {
        rect(24, 34, 7, 20, coat, 0.12); rect(43, 34, 8, 20, coat, -0.18);
        rect(36, 34, 2, 19, coat, -0.34);
        line(30, 47, 28, 53, coat.r[4], 0.6); line(43, 47, 45.4, 53, coat.r[3], 0.6);
        line(23, 52.2, 50, 52.2, y, 0.8);
      });
    });
    for (let yy = 38; yy <= 44; yy += 4) {
      line(30, yy, 43, yy, y, 0.9); line(30, yy - 0.35, 43, yy - 0.35, z, 0.35);
      for (const x of [30, 33, 40, 43]) { dot(x, yy, 0.95, x < 36 ? z : y); dot(x - 0.3, yy - 0.3, 0.4, q); }
    }
    part(() => { rect(25, 46, 23, 4, boot, 0.02); });
    part(() => { rect(33, 45, 7, 6, gold, 0.08); rect(35, 47, 3, 2, gold, -0.45); });
    for (const x of [20, 53]) {
      const s = x < 36 ? 1 : -1;
      part(() => {
        seg(x + 2 * s, 37, x, 48, 3.4, 3, coat, s > 0 ? 0.1 : -0.1);
        rect(x - 3, 45, 7, 3, gold);
        for (let k = -2; k <= 2; k += 2) dot(x + k, 46.2, 0.4, a);
      });
      part(() => { ell(x, 51, 3, 3, beard); line(x - 1, 50, x - 1, 53, C("#c8ccdc"), 0.4); line(x + 0.8, 50, x + 0.8, 53, C("#c8ccdc"), 0.4); });
    }
    for (const x of [23, 50]) {
      part(() => {
        ell(x, 35, 5.5, 2.6, gold, 0.06);
        for (let k = -4.4; k <= 4.4; k += 1.5) line(x + k, 36.4, x + k, 38.8, k % 3 ? y : z, 0.8);
      });
    }
  });
  const headArt = blink => bake(() => {
    part(() => { ell(25, 25, 4.5, 8, beard); ell(48, 25, 4.5, 8, beard); });
    part(() => {
      area(26.5, 16.5, 46.5, 31.5, (x, yy, px, py) => shade(skin, 0.78 - (x - 33) * (x - 33) * 0.0026 - (yy < 19 ? (19 - yy) * 0.09 : 0) + Math.sin(x * 1.1) * 0.02, x, yy, px, py));
    });
    for (const x of [31, 41]) {
      path([[x - 1.6, 19.6], [x + 0.4, 18.6], [x + 2.6, 19.6]], h, 1.1);
      if (blink) line(x - 1.4, 23, x + 2.4, 23, h, 0.9);
      else {
        ell(x + 0.5, 22.6, 2.2, 2.2, M("#c8ccdc #fffcf4 #ffffff"), 0.2);
        ell(x + 0.7, 23, 1.2, 1.5, h); dot(x + 0.2, 22.3, 0.5, W);
      }
    }
    for (const x of [30, 44]) ell(x, 27, 2, 1.5, M("#c8403c #ff6258 #ff9480"));
    part(() => { seg(36.6, 22.4, 36.6, 27, 1.3, 2.1, skin, 0.08); });
    dot(29.4, 26.6, 0.4, blush);
  });
  const faceOpen = headArt(false), faceBlink = headArt(true);
  const hatArt = bake(() => {
    part(() => {
      rect(27, 4, 20, 13, hat);
      clip(() => {
        rect(30, 4, 4, 13, hat, 0.22); rect(41, 4, 6, 13, hat, -0.12);
        line(31.4, 5, 31.4, 15, C("#9890c0"), 0.6);
        line(27, 4, 47, 4, C("#645c90"), 1.4);
      });
    });
    part(() => { rect(26, 13, 22, 3, gold, 0.06); clip(() => { line(26, 13, 48, 13, q, 0.6); for (let x = 28; x < 47; x += 3) dot(x, 14.4, 0.55, a); }); });
    part(() => { rect(25, 16, 24, 2, boot, 0.1); });
    part(() => { ell(37, 9, 3, 3, gold, 0.06); dot(37, 9, 1.1, a); dot(36.6, 8.6, 0.45, C("#ff9480")); });
    part(() => {
      ell(49, 8, 2.4, 5, coat, 0.08); ell(50, 5, 2, 2.4, coat, 0.18);
      line(48.8, 4.6, 48.4, 12, C("#ff9480"), 0.45); line(50.4, 6, 49.8, 10, C("#b41e30"), 0.45);
    });
  });

  function render(f) {
    let open = 0, crack = -1;
    if (f >= 6 && f < 10) open = (f - 5) * 1.5;
    else if (f >= 10 && f < 24) open = 6;
    else if (f >= 24) crack = f - 24;
    if (f === 24) open = 2;
    stamp(legs);
    stamp(torso);
    stamp(f === 40 || f === 41 ? faceBlink : faceOpen);
    rect(29, 30, 16, 2 + open, M("#3c0814 #7c1428"), -0.1);
    rect(30, 30, 14, 1.2, W);
    for (let x = 31.6; x < 43; x += 2) line(x, 29.6, x, 30.8, C("#c8ccdc"), 0.35);
    if (open >= 4) {
      part(() => {
        ell(36.5, 34, 4, 3, nut);
        path([[36.4, 31], [35.8, 33], [37, 35], [36.6, 37]], nd, 0.6);
      });
    }
    const jy = 33 + open;
    part(() => {
      poly([[27, jy - 1], [47, jy - 1], [46.4, jy + 4], [42, jy + 3], [40, jy + 7.2], [37, jy + 5], [34, jy + 7.2], [32, jy + 3], [27.8, jy + 4]], beard, 0.14);
      for (const [x0, y0, x1, y1] of [[30, 2, 32, 0.6], [36, 1, 37, 4.6], [43, 2, 41, 3.4], [33.4, 2, 34, 5.4], [40.6, 1.4, 40, 5.4]]) line(x0, jy + y0, x1, jy + y1, C("#c8ccdc"), 0.5);
      rect(31, jy, 12, 1.2, W);
    });
    part(() => {
      seg(36, 29, 29, 30.2, 1.8, 0.8, beard, 0.14); seg(38, 29, 45, 30.2, 1.8, 0.8, beard);
      seg(29, 30.2, 27.4, 28.6, 0.8, 0.4, beard, 0.1); seg(45, 30.2, 46.6, 28.6, 0.8, 0.4, beard);
    });
    stamp(hatArt);
    if (crack >= 0 && crack < 14) {
      const d = Math.min(crack, 10);
      for (const s of [-1, 1]) {
        const x = 36.5 + s * (7 + d * 1.6), yy = 33 - 4 * Math.sin(Math.min(1, d / 6) * Math.PI) + d * d * 0.22;
        part(() => {
          ell(x, yy, 3, 3, nut);
          ell(x - s * 1.2, yy, 1.5, 2.1, M("#d89c54 #ffe0b0 #fff0d0"));
          line(x - s * 1.2, yy - 1.6, x - s * 1.2, yy + 1.6, C("#a86830"), 0.4);
        });
        after(() => { dot(x - s * 4.4, yy - 2, 0.55, C("#d89c54")); dot(x - s * 3, yy + 3.4, 0.45, C("#a86830")); });
      }
      if (crack < 5) { spark(16, 30, crack < 2 ? 1 : 2, z, q); spark(57, 30, crack < 2 ? 1 : 2, z, q); }
    }
  }
  return run(render);
})();
return nutcracker_doll_hi;
},
function(){
const higanbana_flower_hi = (() => {
  // 彼岸花　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 0; OY = 3;
  const petalM = M("#5c0420 #8c0c2c #c4142c #ee2c30 #ff5c48 #ff9878");
  const petalD = M("#4a0420 #8c0c2c #c4142c #e42830 #ff5c48");
  const stemM = M("#1c4828 #2c6c34 #48a03c #88d058", woodV);
  const anther = M("#b07820 #ffd850 #fff6b0");
  const b = C("#c4142c"), c = C("#ee2c30"), d = C("#ff6a50"), e = C("#ff9878"), a = C("#8c0c2c"), y = C("#ffd850"), z = C("#fff6b0"), dk = C("#251728");
  const cx = 36, cy = 31;
  const stamens = [[-28, 1, -10, -9], [-24, -16, -9, -15], [-14, -25, -4, -18], [-2, -28, 3, -18], [11, -26, 6, -18], [22, -19, 10, -17], [28, -5, 12, -13], [27, 12, 14, -3], [-27, 14, -14, -2]];
  const petals = [
    [[-17, -14], [-22, -2]], [[17, -14], [22, -2]], [[-8, -19], [-19, -13]], [[9, -19], [19, -12]],
    [[-21, -5], [-19, 9]], [[21, -5], [19, 9]], [[-1, -19], [8, -14]],
    [[-15, 4], [-9, 14]], [[15, 4], [9, 14]], [[-11, -10], [-18, -5]], [[11, -10], [18, -4]], [[-2, 9], [4, 15]]
  ];
  // 花びらは一枚ずつ保存し、そよぎに合わせて中心まわりにわずかに回す
  const petalL = petals.map(([m, en], i) => {
    const p0 = [cx, cy], p1 = [cx + m[0] * 0.7, cy + m[1] * 0.7], p2 = [cx + m[0] * 1.3, cy + m[1] * 1.1], p3 = [cx + en[0], cy + en[1]];
    return bake(() => part(() => {
      let q = p0;
      for (let k = 1; k <= 20; k++) {
        const t = k / 20, p = bez(p0, p1, p2, p3, t);
        const r = 0.6 + 1.7 * Math.sin(Math.PI * t * 0.9);
        seg(q[0], q[1], p[0], p[1], r, r, i % 3 === 2 ? petalD : petalM, 0.04);
        q = p;
      }
      clip(() => {
        q = bez(p0, p1, p2, p3, 0.2);
        for (let k = 5; k <= 18; k++) {
          const p = bez(p0, p1, p2, p3, k / 20);
          line(q[0], q[1] - 0.7, p[0], p[1] - 0.7, k > 13 ? e : d, 0.45);
          line(q[0], q[1] + 1, p[0], p[1] + 1, a, 0.45);
          q = p;
        }
      });
    }));
  });
  const core = bake(() => part(() => {
    ell(cx, cy + 1, 4, 3.5, petalM, -0.06);
    for (const [dx, dy] of [[-2, 0], [0, -1], [2, 0.4], [-0.6, 1.8], [1.4, 2]]) dot(cx + dx, cy + dy, 0.6, d);
  }));

  function render(f, T) {
    const sw = y0 => Math.sin(T) * 2.2 * Math.max(0, 64 - y0) / 36;
    part(() => {
      let q = [36, 65];
      for (let k = 1; k <= 8; k++) {
        const yy = 65 - k * 4, p = [36 + sw(yy), yy];
        seg(q[0], q[1], p[0], p[1], 1.6, 1.6, stemM);
        q = p;
      }
      clip(() => {
        for (let yy = 37; yy < 63; yy += 2) line(35.3 + sw(yy), yy, 35.3 + sw(yy + 2), yy + 2, C("#88d058"), 0.45);
      });
    });
    const ox = cx + sw(cy), oy = cy;
    stamens.forEach(([ex, ey, mx, my], i) => {
      const w = Math.sin(T * 2 + i) * 0.8;
      const p0 = [ox, oy], p1 = [ox + mx * 0.7, oy + my * 0.7], p2 = [ox + mx * 2, oy + my * 1.4], p3 = [ox + ex + w, oy + ey + w];
      let q = p0;
      for (let k = 1; k <= 14; k++) {
        const p = bez(p0, p1, p2, p3, k / 14);
        line(q[0], q[1], p[0], p[1], k < 7 ? b : k < 12 ? c : d, 0.7);
        q = p;
      }
    });
    const off = sw(cy);
    petals.forEach(([, en], i) => {
      const w = Math.sin(T * 2 + i * 0.8) * 0.7;
      turn(petalL[i], (en[0] * w - en[1] * w) / (en[0] * en[0] + en[1] * en[1]), cx, cy, off);
    });
    stamp(core, off, 0);
    stamens.forEach(([ex, ey], i) => {
      const w = Math.sin(T * 2 + i) * 0.8;
      const x = ox + ex + w, yy = oy + ey + w;
      part(() => { ell(x + 0.4, yy + 0.4, 1.3, 1.1, anther, 0.1); }, 0.4);
      const p = (f + i * 5) % 48;
      if (p < 10) spark(x, yy, p < 3 || p > 6 ? 1 : 2, z, y);
    });
  }
  return run(render);
})();
return higanbana_flower_hi;
},
function(){
const diamond_dust_hi = (() => {
  // ダイヤモンドダスト　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 3; OY = 1;
  const A = C("#2c5c9c"), B = C("#4c90cc"), Cc = C("#80c4ee"), D = C("#b8e6fc"), E = C("#e4f8ff"), W = C("#ffffff"), v = C("#9ca8ec"), yel = C("#fff4b8");
  const ice = M("#4c90cc #80c4ee #b8e6fc #e4f8ff #ffffff");

  // 光の柱（細かい点描）
  const pillar = [0, 1, 2, 3].map(ph => bake(() => {
    area(17, 4, 55, 66, (x, y, px, py) => {
      const half = 8 + y * 0.16, u = Math.abs(x - 36) / half;
      if (u >= 1) return 0;
      // 2画素角の小さな粒を、中心ほど多く流す
      const cx = px >> 1, cy = ((py - ph * 3 + 600) % 12) >> 1;
      const dens = (1 - u * u) * (0.1 + 0.09 * Math.max(0, Math.sin((x * 1.1 + y * 0.35) * 0.75)));
      const roll = h2(cx, cy + 41);
      if (roll >= dens) return 0;
      return roll < dens * 0.3 ? B : roll < dens * 0.7 ? Cc : D;
    });
  }));

  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let k = 0; k < 6; k++) pts.push([cx + Math.cos(rot + k * Math.PI / 3) * r, cy + Math.sin(rot + k * Math.PI / 3) * r]);
    return pts;
  }
  function flake(cx, cy, r, rot, glow) {
    const out6 = hexPts(cx, cy, r + 0.5, rot), in6 = hexPts(cx, cy, r * 0.62, rot);
    poly(out6, glow ? E : B);
    for (let k = 0; k < 6; k++) {
      const a = rot + (k + 0.5) * Math.PI / 3, lum = -(Math.cos(a) * 0.6 + Math.sin(a) * 0.8);
      const tone = ice.r[Math.max(0, Math.min(12, Math.round(6.5 + lum * 4.5 + (glow ? 3 : 0))))];
      poly([[cx, cy], hexPts(cx, cy, r - 0.3, rot)[k], hexPts(cx, cy, r - 0.3, rot)[(k + 1) % 6]], tone);
    }
    for (let k = 0; k < 6; k++) {
      const p = out6[k], q = out6[(k + 1) % 6];
      line(p[0], p[1], q[0], q[1], p[0] + q[0] - 2 * cx + p[1] + q[1] - 2 * cy > r * 0.5 ? A : B, 0.55);
      if (r >= 3) line(in6[k][0], in6[k][1], in6[(k + 1) % 6][0], in6[(k + 1) % 6][1], glow ? Cc : W, 0.4);
    }
    if (r >= 3.5) {
      for (let k = 0; k < 6; k++) {
        const a = rot + k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
        line(cx, cy, cx + c * (r - 0.8), cy + s * (r - 0.8), glow ? Cc : W, 0.45);
        if (r >= 4.5) {
          const mx = cx + c * r * 0.4, my = cy + s * r * 0.4;
          for (const off of [-0.7, 0.7]) line(mx, my, mx + Math.cos(a + off) * r * 0.24, my + Math.sin(a + off) * r * 0.24, glow ? Cc : W, 0.4);
        }
      }
    }
    dot(cx, cy, Math.max(0.6, r * 0.16), W);
  }
  const flakes = [
    [23, 4, 6.5, 1], [49, 26, 6, 1], [30, 44, 5.5, 1], [57, 52, 4.5, 1], [13, 30, 4.5, 1],
    [44, 6, 3.5, 2], [17, 56, 3.5, 1], [61, 14, 3, 1], [38, 24, 3, 2], [8, 8, 2.5, 1], [47, 46, 2.5, 2], [63, 36, 2.5, 1]
  ];

  function render(f, T) {
    stamp(pillar[(f >> 1) % 4]);
    flakes.forEach(([x, y0, r, spd], i) => {
      const y = 9 + ((y0 + f * spd * 54 / 48) % 54);
      const xx = x + Math.sin(T + i * 1.7) * 2;
      const p = (f + i * 9) % 48;
      const rot = (f * (i % 2 ? 1 : -1) * Math.PI / 72) + i;
      flake(xx, y, r, rot, p < 8);
      if (p < 10) spark(xx - r * 0.5, y - r * 0.5, p < 3 || p > 6 ? 2 : 3, W, Cc);
    });
    for (let i = 0; i < 34; i++) {
      const x = 6 + (i * 23) % 61, y = 4 + ((i * 17 + f * 61 / 48) % 61);
      const p = (f + i * 5) % 16;
      if (p < 4) spark(x, y, 0.8, i % 9 === 0 ? yel : B, B);
      else dot(x, y, i % 2 ? 0.7 : 0.5, i % 3 ? B : v);
      if (p >= 4 && p < 10) dot(x + 0.8, y - 0.4, 0.4, Cc);
    }
  }
  return run(render);
})();
return diamond_dust_hi;
},
function(){
const head_mirror_hi = (() => {
  // 額帯鏡　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 1; OY = 4;
  const leather = M("#0e0a14 #1a1424 #342a40 #5a4c68 #8c7c9c #c0b0d0", pore);
  const silver = M("#3c4464 #5c6484 #8890b0 #b4c0dc #dce6f8 #ffffff", metal);
  const brass = M("#5c4420 #8a7040 #e0b860 #fff0b0", metal);
  const W = C("#ffffff"), e = C("#f4f8ff"), u = C("#a8dcff"), h = C("#1a1424"), j = C("#5a4c68"), k2 = C("#a898b8"), a = C("#5c6484");

  const band = bake(() => {
    part(() => {
      area(4, 3, 68, 46, (x, y, px, py) => {
        const o = ((x - 36) / 30) ** 2 + ((y - 24) / 19) ** 2;
        const n = ((x - 36) / 24) ** 2 + ((y - 24) / 12) ** 2;
        if (o > 1 || n < 1) return 0;
        const v = 0.36 + ((36 - x) / 30 * 0.6 + (24 - y) / 19) * 0.24;
        return shade(leather, v, x, y, px, py);
      });
      for (let q = 0; q < 110; q++) {
        const t = q / 110 * Math.PI * 2;
        if (q % 2) line(36 + Math.cos(t) * 28.2, 24 + Math.sin(t) * 17, 36 + Math.cos(t + 0.045) * 28.2, 24 + Math.sin(t + 0.045) * 17, k2, 0.4);
        if (q % 2) line(36 + Math.cos(t) * 25.4, 24 + Math.sin(t) * 13.8, 36 + Math.cos(t + 0.045) * 25.4, 24 + Math.sin(t + 0.045) * 13.8, k2, 0.4);
      }
    });
    part(() => {
      rect(61, 19, 7, 10, brass);
      rect(63, 21, 3, 6, leather, -0.2);
      line(63, 24, 67, 23.4, C("#e0b860"), 0.7);
    });
  });

  function render(f, T) {
    const tilt = Math.sin(T);
    const cx = 36 + tilt * 1.4, cy = 40, rx = 21 - Math.abs(tilt) * 2.2, ry = 21;
    stamp(band);
    part(() => {
      seg(36, 11, cx, cy - ry + 3, 2.6, 2.6, silver);
      line(35, 12, cx - 1, cy - ry + 2, e, 0.6);
    });
    part(() => {
      ell(36, 10, 4.5, 4, silver);
      ell(36, 10, 2, 1.8, silver, -0.3);
      line(34.8, 10, 37.2, 10, h, 0.5);
    });
    part(() => {
      ell(cx, cy, rx + 1, ry + 1, silver, -0.04);
      const sweep = ((f % 24) / 24) * 76 - 38;
      area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
        const u0 = (x - cx) / (rx - 2), v0 = (y - cy) / (ry - 2), d2 = u0 * u0 + v0 * v0;
        if (d2 > 1) return 0;
        const d = Math.sqrt(d2);
        if (d > 0.93) return a;
        const s = (x - cx) + (y - cy) * 0.7 - sweep;
        if (Math.abs(s) < 2.5) return Math.abs(s) < 1.6 ? W : e;
        if (Math.abs(s - 6) < 1) return e;
        let k = 0.58 + (u0 + v0) * 0.26 * (d > 0.74 ? 1.25 : -0.8) - (d > 0.74 && d < 0.8 ? 0.26 : 0);
        k += Math.sin(d * 34) * 0.035 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.06;
        return shade(silver, k, 0, 0, px, py);
      });
    });
    part(() => {
      ell(cx + tilt, cy, 5.2 - Math.abs(tilt) * 0.5, 5.2, silver, -0.08);
      ell(cx + tilt, cy, 3.4 - Math.abs(tilt) * 0.3, 3.4, h);
      ell(cx + tilt + 0.8, cy + 1, 1.3, 1.2, j);
      dot(cx + tilt - 1.2, cy - 1.4, 0.5, k2);
    });
    for (let q = 0; q < 4; q++) {
      const t = q * Math.PI / 2 + Math.PI / 4, x = cx + Math.cos(t) * (rx - 0.6), y = cy + Math.sin(t) * (ry - 0.6);
      dot(x, y, 1.1, a); dot(x - 0.3, y - 0.3, 0.6, W);
    }
    const k = f % 24;
    if (k >= 4 && k < 14) spark(cx - 10, cy - 10, k < 7 || k > 10 ? 2 : 4, W, u);
  }
  return run(render);
})();
return head_mirror_hi;
},
function(){
const doctor_bag_hi = (() => {
  // 往診かばん　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 2; OY = 6;
  const hide = M("#2c1008 #5a2410 #88401a #b45c22 #d8822e #f6b054 #ffd494", pore);
  const brass = M("#5a3808 #8a5c14 #e0ac30 #ffe478 #fff8c8", metal);
  const tag = M("#a8acbc #d0d4e0 #fffcf4 #ffffff", grain);
  const redM = M("#8c1424 #d82c38 #ff7868");
  const blueM = M("#1c4c98 #3884d8 #88ccf8 #e0f4ff");
  const tube = M("#24243c #484860 #8890a8 #d0d4e0", metal);
  const W = C("#fffcf4"), e = C("#f6b054"), z = C("#ffe478"), m = C("#8a5c14"), a = C("#5a2410"), y = C("#e0ac30"), stitch = C("#ffd8a0");

  function render(f) {
    let o = 0;
    if (f >= 8 && f < 14) o = (f - 7) / 6;
    else if (f >= 14 && f < 34) o = 1;
    else if (f >= 34 && f < 40) o = (39 - f) / 6;
    const lift = o * 15;
    part(() => {
      seg(27, 24 - lift, 29, 17 - lift, 2.4, 2.4, hide);
      seg(29, 17 - lift, 43, 17 - lift, 2.4, 2.4, hide, 0.06);
      seg(43, 17 - lift, 45, 24 - lift, 2.4, 2.4, hide, -0.08);
      for (let x = 30; x < 43; x += 1.8) line(x, 16.6 - lift, x + 0.8, 16.6 - lift, stitch, 0.35);
    });
    part(() => {
      poly([[11, 33], [15, 28 - lift], [23, 23 - lift], [49, 23 - lift], [57, 28 - lift], [61, 33]], hide, -0.06);
      path([[17, 27 - lift], [24, 23.8 - lift], [48, 23.8 - lift], [55, 27 - lift]], z, 0.8);
      for (const x of [27, 45]) rect(x - 1.5, 22.6 - lift, 4, 3, brass);
    });
    if (lift > 1) {
      poly([[14, 34], [18, 30 - lift], [25, 26 - lift], [47, 26 - lift], [54, 30 - lift], [58, 34]], M("#160810 #2a1420 #48202c"), -0.1);
      const up = o * 12;
      part(() => {
        rect(41, 33 - up, 10, 12, blueM);
        line(42.4, 34 - up, 42.4, 43 - up, C("#e0f4ff"), 0.8);
        rect(43, 29 - up, 6, 4, blueM, 0.14);
        rect(43, 27 - up, 6, 2.6, redM, 0.06);
        rect(43, 36 - up, 7.4, 5.4, tag);
        rect(46, 37 - up, 1.4, 3.4, redM); rect(45, 38 - up, 3.4, 1.4, redM);
      });
      part(() => {
        const base = 36 - up;
        for (let k = 0; k <= 24; k++) {
          const t = Math.PI * (1 + k / 24);
          dot(26 + Math.cos(t) * 7.5, base - 1 + Math.sin(t) * 7.5, 0.95, tube);
        }
        seg(18.6, base - 1, 19, base + 8, 1, 1, tube); seg(33.4, base - 1, 33, base + 8, 1, 1, tube);
        ell(18.6, base - 2.4, 2, 1.3, tag); ell(33.4, base - 2.4, 2, 1.3, tag);
      });
      part(() => {
        const base = 36 - up;
        ell(33, base + 2, 4, 4, tube, 0.1); ell(33, base + 2, 2.6, 2.6, blueM, 0.18); dot(32.2, base + 1.2, 0.6, W);
      });
    }
    part(() => {
      const bag = [[11, 33], [61, 33], [65, 42], [67, 52], [66.6, 59], [63, 64], [9, 64], [5.4, 59], [5, 52], [7, 42]];
      poly(bag, hide, 0.04);
      clip(() => {
        rect(5, 33, 63, 8, hide, 0.1);
        rect(5, 56, 63, 9, hide, -0.2);
        path([[9, 41], [6.8, 49], [6.6, 57]], e, 1);
        path([[63.6, 43], [65.4, 57]], a, 0.9);
        line(13, 41, 17, 55.4, a, 0.6); line(59, 41, 55, 55.4, a, 0.6);
        line(13.8, 41, 17.8, 55.4, e, 0.35); line(59.8, 41, 55.8, 55.4, hide.r[9], 0.35);
        for (let x = 10; x < 63; x += 2.4) line(x, 61, x + 1.2, 61, stitch, 0.45);
        line(6, 55.6, 66, 55.6, a, 0.5);
      });
    });
    part(() => {
      rect(10, 32, 53, 4, brass, 0.04);
      line(10, 32, 62, 32, C("#fff8c8"), 0.5); line(10, 35, 62, 35, m, 0.6);
    });
    part(() => { ell(36.5, 34, 3.5, 3.5, brass, 0.06); dot(36.5, 34, 1.3, m); dot(36, 33.4, 0.5, W); });
    for (const x of [17, 55]) {
      part(() => { rect(x - 2, 36, 5, 6, brass); dot(x + 0.5, 39, 0.9, m); dot(x + 0.2, 38.7, 0.35, W); });
    }
    part(() => {
      rect(27, 43, 19, 16, tag, 0.1);
      clip(() => { line(27.6, 44, 44.4, 44, C("#d0d4e0"), 0.45); line(27, 57.6, 45, 57.6, C("#d0d4e0"), 1.6); });
      for (const [x, yy] of [[28.4, 44.4], [43.6, 44.4], [28.4, 56.6], [43.6, 56.6]]) dot(x, yy, 0.5, y);
    });
    rect(34, 45, 5, 12, redM, -0.02); rect(30, 49, 13, 4, redM, -0.02);
    line(34.2, 45.2, 34.2, 48.6, C("#ff9c8c"), 0.6); line(29.8, 48.8, 33.4, 48.8, C("#ff9c8c"), 0.6);
    if (o === 1) {
      const k = (f - 14) % 10;
      if (k < 7) spark(f < 24 ? 12 : 60, 12, k < 2 || k > 4 ? 1 : 2, z, y);
    }
    if (f >= 40) spark(14 + (f - 40), 37, f < 42 || f > 45 ? 1 : 2, W, z);
  }
  return run(render);
})();
return doctor_bag_hi;
}
]);
