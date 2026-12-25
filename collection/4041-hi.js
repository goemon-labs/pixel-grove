window.pixelBatch("4041-hi",[
function(){
const baby_incubator_hi = (() => {
  // 新生児保育器　12fps・48コマ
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

  OX = 1; OY = 1;
  const glass = M("#5878a8 #8cb4dc #c4e4f8 #e4f6ff #ffffff");
  const plastic = M("#7c8098 #a8acc4 #d4d8e8 #f0f2fa #ffffff", grain);
  const metalM = M("#4c5068 #7c8098 #a8acc4 #e4e8f4", metal);
  const cloth = M("#8c90ac #c8ccdc #e8eaf4 #ffffff", weave);
  const skin = M("#a85c4c #d8906c #f4bc94 #ffdcc0 #ffecdc");
  const hat = M("#a85070 #d87898 #f8a8c0 #ffd0dc", weave);
  const W = C("#ffffff"), n = C("#6a3c28"), p = C("#ff8c94"), s = C("#d8906c"), r = C("#f8a8c0"), w = C("#b0b4cc"), q = C("#48e070"), z = C("#c0ffc8"), m = C("#207848"), a = C("#5878a8"), b = C("#8cb4dc"), K = C("#251728");

  const stand = bake(() => {
    part(() => { rect(17, 55, 5, 8, metalM, 0.08); rect(50, 55, 5, 8, metalM, -0.08); rect(17, 59, 38, 3, metalM); });
    for (const x of [19, 53]) part(() => { ell(x, 63.5, 2.6, 2.4, M("#24243c #484860 #8890a8")); dot(x, 63.5, 0.8, W); });
    part(() => {
      poly([[7, 46], [7, 24], [8, 20], [10, 17], [13, 14.6], [17, 13], [55, 13], [59, 14.6], [62, 17], [64, 20], [65, 24], [65, 46]], glass, -0.14);
      clip(() => {
        rect(10, 16, 53, 28, glass, 0.04);
        rect(62, 22, 3, 24, glass, -0.34);
        rect(7, 42, 59, 4, glass, -0.18);
      });
    });
    part(() => {
      rect(10, 41, 53, 5, cloth, 0.02); rect(10, 44, 53, 2, cloth, -0.26);
      for (let x = 14; x < 62; x += 6) line(x, 41.4, x - 1, 43.6, w, 0.35);
    });
  });
  const headArt = bake(() => {
    part(() => {
      ell(21, 34, 8.5, 8, skin, 0.06);
      ell(28.6, 35.4, 1.6, 2.2, skin);
    });
    part(() => {
      area(11, 24, 31, 35, (x, y, px, py) => {
        const u = (x - 20) / 9.2, v = (y - 33) / 8.7;
        if (u * u + v * v > 1 || y > 31 - (x - 20) * 0.2) return 0;
        const rib = Math.floor((x + y * 0.3) * 1.1) % 2 ? -0.1 : 0.06;
        return shade(hat, 0.66 - u * 0.2 - v * 0.14 + rib - (y > 29.2 - (x - 20) * 0.2 ? 0.26 : 0), x, y, px, py);
      });
      ell(15, 26, 2.6, 2.6, hat, 0.08);
    });
    path([[17.6, 35], [19, 36.2], [21.2, 35]], n, 0.7);
    path([[24.6, 35], [26.4, 36.2], [28, 35]], n, 0.7);
    line(18.4, 36.4, 18, 37.2, n, 0.3); line(27.2, 36.4, 27.6, 37.2, n, 0.3);
    ell(17.6, 38.4, 1.7, 1.1, p); ell(27.4, 38.4, 1.7, 1.1, p);
    dot(23, 37.8, 0.7, s); dot(22.6, 37.4, 0.35, C("#ffecdc"));
    path([[21.8, 39.8], [22.8, 40.4], [23.8, 39.8]], n, 0.55);
  });
  const shell = bake(() => {
    line(11, 22, 14, 18, W, 0.9); line(11, 29, 11, 24, W, 0.9); line(17, 16, 30, 16, W, 0.8);
    line(57, 18, 61, 22, W, 0.9); line(34, 16, 37, 16, W, 0.8); line(12.8, 24, 15.4, 20, C("#e4f6ff"), 0.45); line(62.6, 30, 62.6, 39, C("#c4e4f8"), 0.6);
    for (const x of [30, 50]) {
      area(x - 6, 37, x + 6, 49, (lx, ly, px, py) => {
        const d = Math.hypot(lx - x, ly - 43);
        if (d > 5.8 || d < 4) return 0;
        return shade(glass, 0.3 - (ly - 43) * 0.055 + (d < 4.7 ? 0.2 : -0.04), lx, ly, px, py);
      });
      path([[x - 3, 41], [x - 2, 40], [x - 0.6, 39.4]], W, 0.6);
      dot(x + 6, 43, 0.7, a);
    }
    part(() => {
      rect(17, 10, 39, 4, plastic, 0.02); line(17, 10, 55, 10, W, 0.5);
      rect(30, 7, 13, 3, metalM, 0.08);
      for (let x = 32; x < 42; x += 2) line(x, 8, x, 9, C("#4c5068"), 0.4);
    });
    part(() => {
      rect(5, 47, 63, 9, plastic, -0.04);
      rect(5, 47, 63, 2, plastic, 0.14); rect(5, 54, 63, 2, plastic, -0.26);
    });
    rect(9, 50, 20, 4.4, K);
    for (const x of [46, 52, 58]) {
      ell(x, 51.5, 2.1, 2.1, x === 46 ? M("#38588c #5878a8 #a8d0f8") : x === 52 ? M("#8c3c58 #d87898 #ffc0d4") : metalM, 0.06);
      dot(x - 0.6, 50.8, 0.5, W);
    }
  });

  function render(f, T) {
    const br = Math.sin(T * 2);
    stamp(stand);
    part(() => {
      ell(41, 36 - (br > 0 ? 0.5 : 0), 15, 6.5 + (br > 0 ? 0.8 : br * 0.2), cloth, 0.06);
      ell(55, 38, 5, 4, cloth, -0.04);
      path([[34, 32 - (br > 0 ? 1 : 0)], [39, 37], [43, 42]], w, 0.6);
      path([[46, 32], [43, 36], [38, 39]], w, 0.6);
      path([[52, 34], [54, 37], [55, 41]], w, 0.6);
      path([[37, 33 - (br > 0 ? 1 : 0)], [41, 37], [45, 41]], r, 0.9);
      path([[38.6, 33 - (br > 0 ? 1 : 0)], [42.6, 37], [46.6, 41]], r, 0.4);
    });
    stamp(headArt);
    stamp(shell);
    const scan = f * 20 / 48;
    const wave = [0, 0, 0, 0, -1, 1, -2, 0, 0, 0];
    const at = x => Math.max(-2, Math.min(1, wave[((Math.floor(x - scan) % 10) + 10) % 10]));
    for (let x = 0; x < 17; x++) line(10 + x, 52.2 + at(x), 11 + x, 52.2 + at(x + 1), q, 0.55);
    const pulse = f % 16 < 8;
    part(() => { ell(36, 51.5, 2.6, 2.6, pulse ? M("#48e070 #48e070 #c0ffc8 #ffffff") : M("#10482c #207848 #48e070")); });
    if (pulse) { spark(36, 46.6, 0.6, z, q); spark(31.4, 51.4, 0.6, q, q); spark(40.6, 51.4, 0.6, q, q); }
    else dot(35.2, 50.8, 0.4, m);
    const g0 = (f % 24) / 24;
    if (g0 < 0.4) spark(13 + g0 * 6, 20 - g0 * 4, g0 < 0.1 || g0 > 0.3 ? 0.5 : 1.4, W, b);
  }
  return run(render);
})();
return baby_incubator_hi;
},
function(){
const glucose_meter_hi = (() => {
  // 血糖測定器　12fps・48コマ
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

  OX = 0; OY = 2;
  const shell = M("#6c749c #8c94b4 #b8c0d8 #dce2f0 #f2f5fc #ffffff", grain);
  const lcd = M("#587060 #8cac84 #bcd8a8 #d8ecc0");
  const paper = M("#a8946c #d8c498 #fff0c8 #fffaea", weave);
  const blood = M("#600820 #a81430 #e02c40 #ff7880 #ffc0c4");
  const blue = M("#1c4888 #3878c8 #78b8f0 #d0ecff");
  const gold = M("#8c5c10 #e0a830 #ffe488", metal);
  const W = C("#ffffff"), h = C("#34303c"), i = C("#283c2c"), l = C("#8cac84"), n = C("#d8ecc0"), q = C("#40d868"), t = C("#ff7880"), s = C("#e02c40"), y = C("#e0a830"), g1 = C("#587060"), a = C("#8c94b4");

  const meter = bake(() => {
    part(() => {
      rect(27, 52, 9, 14, paper, 0.08);
      rect(34, 52, 2, 14, paper, -0.22);
      rect(29, 58, 1.2, 7, gold); rect(32, 58, 1.2, 7, gold);
      rect(27, 62, 9, 3, blood);
    });
    part(() => {
      for (const [x, y0] of [[19, 14], [44, 14], [19, 48], [44, 48]]) ell(x, y0, 9, 9, shell, 0.0);
      rect(19, 5, 26, 53, shell, 0.04); rect(10, 14, 44, 35, shell, 0.04);
      clip(() => {
        rect(10, 10, 6, 45, shell, 0.1);
        rect(48, 10, 7, 46, shell, -0.14);
        rect(12, 52, 40, 7, shell, -0.14);
        line(19, 6, 42, 6, W, 0.9); line(11.2, 17, 11.2, 44, W, 0.9);
        line(14, 50.6, 50, 50.6, a, 0.4);
      });
    });
    part(() => { rect(15, 11, 33, 26, M("#1c1824 #34303c #5c5868"), 0.02); });
    part(() => {
      rect(17, 13, 29, 22, lcd, 0.1);
      clip(() => {
        rect(17, 13, 29, 1.6, lcd, -0.24); rect(17, 13, 1.6, 22, lcd, -0.24);
        line(40, 16, 43, 19, n, 0.9); line(36, 16, 44, 24, n, 1.6);
      });
    }, 0);
    for (let k = 0; k < 5; k++) { const x = 20 + k * 5; line(x, 31, x + 3, 31, l, 0.6); }
    line(20, 32.4, 43.6, 32.4, g1, 0.6);
    poly([[20.8, 14.6], [23.6, 19.6], [18, 19.6]], i); ell(20.8, 20, 2.7, 2.3, i); dot(19.8, 19.6, 0.5, l);
    part(() => { ell(33, 45, 5.5, 4.5, blue, 0.04); ell(33, 45, 3.6, 2.8, blue, 0.14); line(31, 45, 35, 45, W, 0.6); line(33, 43.4, 33, 46.6, W, 0.6); });
    part(() => { ell(45, 43, 3, 3, shell, -0.14); dot(45, 43, 1.1, a); });
    part(() => { ell(43, 50, 2.4, 2.4, shell, -0.14); dot(43, 50, 0.8, a); });
    rect(27, 54, 9, 2, h);
    for (let x = 14; x <= 18; x += 2) line(x, 53.6, x, 56, a, 0.5);
  });

  function render(f, T) {
    stamp(meter);
    const nb = f < 6 ? 0 : Math.min(5, 1 + Math.floor((f - 6) / 5));
    for (let k = 0; k < 5; k++) {
      const x = 20 + k * 5, hh = 4 + k * 3;
      if (k < nb) {
        rect(x, 31 - hh, 4, hh, M("#14241c #283c2c #48604c"));
        line(x, 31 - hh, x, 30, C("#587060"), 0.35);
      } else line(x, 31 - hh, x + 3, 31 - hh, l, 0.6);
    }
    const on = nb === 5 && f % 8 < 5;
    part(() => { ell(20, 43, 3.2, 3.2, on ? M("#40d868 #40d868 #c8ffd0 #ffffff") : M("#385040 #587060 #88a890")); });
    if (on) { spark(20, 38, 0.6, q, q); spark(15, 43, 0.6, q, q); spark(20, 48, 0.6, q, q); }
    if (f === 4 || f === 5) { spark(24, 55, 1, y, y); spark(39, 55, 1, y, y); }
    const b = 1.3 * Math.sin(T * 2);
    part(() => {
      area(52, 39 + b, 66, 63 + b, (x, yy, px, py) => {
        const dy = yy - b;
        const dx = (x - 59) / 6.8, v = (dy - 55) / 6.8;
        const round = dx * dx + v * v <= 1;
        const top = dy >= 40 && dy < 54 && Math.abs(x - 59) <= (dy - 40) / 14 * 6.4 + 0.2;
        if (!round && !top) return 0;
        const k = 0.5 - dx * 0.2 - v * 0.12 - (dx * dx + v * v > 0.62 && v + dx > 0.3 ? 0.16 : 0);
        return shade(blood, k, x, yy, px, py);
      });
    });
    path([[55, 54 + b], [55.6, 51 + b], [57.2, 48 + b]], t, 0.9);
    ell(56, 55.4 + b, 0.9, 1.6, W); dot(57.4, 52.6 + b, 0.5, W);
    path([[60, 61 + b], [62.6, 59.6 + b], [64, 57 + b]], s, 0.6);
    if (f >= 30 && f < 40) spark(62, 37, f < 33 || f > 36 ? 1 : 2, t, s);
  }
  return run(render);
})();
return glucose_meter_hi;
},
function(){
const intestine_organ_hi = (() => {
  // 腸　12fps・48コマ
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
  const colon = M("#8c2c50 #a03c5c #cc5c74 #ee8088 #ffa4a0 #ffd0c4", pore);
  const small = M("#8c2c58 #b8486c #dc6c88 #f894a8 #ffbcc8 #ffe4e4", grain);
  const K = C("#251728"), W = C("#ffffff"), b = C("#cc5c74"), j = C("#ffe4e4"), i = C("#ffbcc8"), fdk = C("#b8486c"), p = C("#ff5c80"), yl = C("#fff0a0");

  const pts = [[13, 56], [12, 44], [12, 30], [13, 17], [22, 11], [36, 13], [50, 11], [59, 17], [61, 30], [60, 44], [56, 54], [46, 57], [39, 58], [37, 65]];
  const big = [];
  let len = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 1.5);
    for (let m = 0; m < n; m++) big.push([x0 + (x1 - x0) * m / n, y0 + (y1 - y0) * m / n, len + d * m / n]);
    len += d;
  }
  big.push([37, 63, len]);
  const near = new Float32Array(S * S), who = new Uint16Array(S * S);

  // ぜん動は24コマ周期なので、各コマの腸を一度作れば繰り返し使える
  function gut(f, T) {
    const wave = s => Math.sin(s * 0.22 - T * 2);
    const rad = s => (s > 132 ? 3.2 : 5.3 + 0.9 * Math.abs(Math.sin(s * 0.42)) + 0.9 * Math.max(0, wave(s)));
    // 点ごとの受け持ち範囲だけを調べて、いちばん近い丸を画素に記録する
    near.fill(1.0001);
    for (let k = 0; k < big.length; k++) {
      const cx = big[k][0], cy = big[k][1], r = rad(big[k][2]);
      const xa = Math.max(1, Math.floor((cx - r + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((cx + r + OX + 0.5) * Z - 0.5));
      const ya = Math.max(1, Math.floor((cy - r + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((cy + r + OY + 0.5) * Z - 0.5));
      for (let py = ya; py <= yb; py++) {
        const dy = ((py + 0.5) / Z - 0.5 - OY - cy) / r;
        for (let px = xa; px <= xb; px++) {
          const dx = ((px + 0.5) / Z - 0.5 - OX - cx) / r, d = dx * dx + dy * dy, at = py * S + px;
          if (d < near[at]) { near[at] = d; who[at] = k; }
        }
      }
    }
    part(() => {
      area(4, 2, 70, 68, (x, y, px, py) => {
        const at = py * S + px;
        if (near[at] > 1) return 0;
        const q = big[who[at]], r = rad(q[2]);
        const nx = (x - q[0]) / r, ny = (y - q[1]) / r;
        let v = light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + 0.02 + Math.max(0, wave(q[2])) * 0.08;
        const crease = (q[2] * 0.42 / Math.PI) % 1;
        if (q[2] < 132 && (crease < 0.13 || crease > 0.93)) v -= 0.16;
        return shade(colon, v, x, y, px, py);
      });
    });
    part(() => { ell(13, 58, 6, 5.5, colon, 0.04); seg(14, 62, 19, 65, 1.6, 1.2, colon); });
    [23, 31.5, 40, 48.5].forEach((y0, k) => {
      const dir = k % 2 ? -1 : 1;
      const node = u => {
        const t = u / 22;
        return [dir > 0 ? 24 + 24 * t : 48 - 24 * t, y0 + Math.sin(t * Math.PI * 3 + k) * 1.2, k * 40 + u * 1.3];
      };
      part(() => {
        for (let u = 0; u < 22; u++) {
          const a = node(u), c = node(u + 1);
          seg(a[0], a[1], c[0], c[1], 3.6 + 1.1 * wave(a[2]), 3.6 + 1.1 * wave(c[2]), small, 0.04);
        }
        if (k < 3) {
          const ex = dir > 0 ? 48 : 24;
          let q = [ex, y0];
          for (let u = 1; u <= 10; u++) {
            const t = -Math.PI / 2 + Math.PI * u / 10;
            const c = [ex + dir * Math.cos(t) * 3.5, y0 + 4.2 + Math.sin(t) * 4.2];
            seg(q[0], q[1], c[0], c[1], 3.4, 3.4, small);
            q = c;
          }
        }
        clip(() => {
          for (let u = 1; u < 22; u++) {
            const a = node(u), c = node(u + 0.8);
            const ra = 3.6 + 1.1 * wave(a[2]);
            line(a[0], a[1] - ra + 1.6, c[0], c[1] - ra + 1.6, wave(a[2]) > 0.3 ? j : i, 0.7);
            line(a[0], a[1] + ra - 0.9, c[0], c[1] + ra - 0.9, fdk, 0.6);
          }
        });
      });
    });
    const blink = f === 34 || f === 35;
    for (const x of [31, 42]) {
      if (blink) line(x - 1.4, 32, x + 1.4, 32, K, 0.9);
      else { ell(x, 31.6, 1.5, 2.1, K); dot(x - 0.5, 30.6, 0.6, W); dot(x + 0.5, 32.6, 0.3, W); }
    }
    path([[34.6, 34], [35.6, 35.2], [36.6, 35.4], [37.6, 35], [38.4, 34]], K, 0.8);
    for (const x of [27.2, 46]) { ell(x, 34.8, 2, 1.2, p); line(x - 0.8, 35.4, x, 34.2, i, 0.4); }
  }
  const cached = [];

  function render(f, T) {
    const key = f === 34 || f === 35 ? 24 : f % 24;
    if (!cached[key]) cached[key] = bake(() => gut(f, T));
    stamp(cached[key]);
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 66 : 6, f < 24 ? 8 : 24, k < 2 || k > 5 ? 1 : 2, yl, yl);
  }
  return run(render);
})();
return intestine_organ_hi;
},
function(){
const nose_bubble_hi = (() => {
  // 寝息の鼻ちょうちん　12fps・48コマ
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

  OX = 5; OY = 3;
  const skin = M("#a05c4c #c8785c #eca47c #fcc8a0 #ffe0c0 #fff0dc");
  const hair = M("#24142c #3c2438 #64384c #985868 #c08890", fur(1.45));
  const pillow = M("#6474a8 #8494c8 #b4c4ec #e0e8ff #ffffff", weave);
  const h = C("#3c2438"), j = C("#985868"), a = C("#c8785c"), d = C("#ffe0c0"), p = C("#ff9090"), m = C("#8494c8");
  const u = C("#3c88d0"), v = C("#80ccf4"), w = C("#c0ecff"), x1 = C("#eafcff"), W = C("#ffffff");

  const pillowArt = bake(() => {
    part(() => {
      ell(32, 56, 28, 9.5, pillow, 0.06);
      poly([[4, 51], [12, 54], [6, 60]], pillow); poly([[61, 51], [52, 54], [59, 60]], pillow, -0.14);
      path([[8, 56], [16, 60], [27, 62]], m, 0.5); path([[56, 56], [48, 60], [38, 62]], m, 0.5);
      path([[9, 53], [20, 57], [32, 58], [46, 56.6], [55, 53]], C("#e0e8ff"), 0.6);
    });
  });
  const headArt = bake(() => {
    part(() => { ell(30, 29, 25, 23, hair, -0.04); });
    part(() => {
      ell(9, 37, 4.5, 5, skin);
      path([[10.6, 35], [8.4, 35.6], [8, 38], [10, 39.6]], a, 0.7);
    });
    part(() => { ell(32, 35, 21, 19, skin, 0.13); });
    part(() => {
      const bang = [[9, 31], [10, 18], [13, 14], [19, 10], [25, 7.8], [32, 7], [39, 8], [45, 11], [50, 16], [53, 22], [54, 33], [49, 25], [46, 29], [41, 21], [37, 27], [32, 20], [26, 28], [23, 21], [16, 29], [14, 25]];
      poly(bang, hair, 0.02);
      clip(() => {
        for (const [x0, y0, x2, y2] of [[30, 9, 14, 20], [31, 9, 19, 24], [32, 9, 26, 26], [33, 9, 37, 25], [34, 9, 45, 26], [35, 9, 52, 27], [28, 9, 11, 26], [37, 10, 50, 19]]) {
          path([[x0, y0], [(x0 + x2) / 2, (y0 + y2) / 2 - 2.4], [x2, y2]], x0 < 33 ? j : h, 0.5);
        }
        path([[14, 18], [21, 12.6], [30, 10.4]], C("#c08890"), 1);
      });
    });
    for (const x of [22, 42]) {
      path([[x - 4.2, 35], [x - 2, 37], [x, 37.6], [x + 2, 37], [x + 4.2, 35]], h, 1.1);
      for (const k of [-3.4, 0, 3.4]) line(x + k, 37, x + k * 1.25, 39, h, 0.45);
      path([[x - 3, 30.4], [x, 29.6], [x + 3, 30.4]], a, 0.7);
    }
    for (const x of [17, 46]) {
      ell(x, 43, 4, 2.4, p);
      line(x - 2, 44, x - 1, 42, d, 0.5); line(x + 0.2, 44, x + 1.2, 42, d, 0.5); line(x + 2.4, 43.6, x + 3.2, 42, d, 0.5);
    }
    path([[33, 39.6], [34.2, 41.8], [33.4, 43], [32, 43]], a, 0.6);
    dot(32, 40.6, 0.4, d);
  });

  function render(f) {
    const br = f < 36 ? f / 36 : 0, dy = br > 0.45 ? 1 : br > 0.15 ? 0.5 : 0;
    stamp(pillowArt);
    stamp(headArt, 0, dy);
    part(() => {
      const tip = 4 + (f % 24 < 12 ? 0 : 1) + dy;
      seg(32, 8 + dy, 36, 4.4 + dy, 2.2, 1.6, hair); seg(36, 4.4 + dy, 39.6, tip, 1.6, 0.5, hair);
    });
    ell(30, 49 + dy, 2.6, 1.8 + (br > 0.5 ? 0.6 : 0), h); ell(30, 49.9 + dy, 1.5, 0.8, p);
    const nx = 34, ny = 43 + dy;
    if (f < 40) {
      const g0 = Math.min(1, f / 37);
      const r = 2.4 + 12.6 * (g0 * g0 * (3 - 2 * g0)) + (f > 36 ? (f % 2) * 0.6 : 0);
      const cx = nx + r * 0.72 + 0.5, cy = ny + r * 0.42;
      after(() => {
        area(cx - r, cy - r, cx + r, cy + r, (x, y, px, py) => {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist > r) return 0;
          const s = ((x - cx) + (y - cy)) / r, bay = BY[(py & 3) * 4 + (px & 3)];
          if (dist > r - 0.75) return u;
          if (dist > r - 1.6) return s > 0 ? v : w;
          if (dist > r - 2.3) return bay < 8 ? w : 0;
          if (dist > r * 0.55 && s > 0.2) return bay < (dist / r - 0.5) * 16 ? w : 0;
          if (s < -0.5 && dist > r * 0.4) return bay < 2 ? x1 : 0;
          return 0;
        });
        for (let q = 0; q < 14; q++) {
          const t = 3.45 + q * 0.072;
          dot(cx + Math.cos(t) * r * 0.66, cy + Math.sin(t) * r * 0.66, q > 2 && q < 11 ? Math.min(1, r * 0.09) : 0.4, W);
        }
        ell(cx - r * 0.24, cy - r * 0.48, r * 0.12 + 0.3, r * 0.09 + 0.3, W);
        dot(cx + r * 0.46, cy + r * 0.36, r * 0.07 + 0.3, x1);
        line(nx - 1, ny, nx + 2, ny + 1, v, 1.4);
      });
    } else {
      const t = f - 40, cx = 45, cy = 50 + dy;
      after(() => {
        if (t < 5) {
          for (let q = 0; q < 12; q++) {
            const ang = q * Math.PI / 6, r = 8 + t * 1.5, c = Math.cos(ang), s = Math.sin(ang) * 0.9;
            line(cx + c * r, cy + s * r, cx + c * (r + 2.6 - t * 0.3), cy + s * (r + 2.6 - t * 0.3), q % 2 ? u : v, 0.9);
            dot(cx + Math.cos(ang + 0.26) * (r + 1), cy + Math.sin(ang + 0.26) * (r + 1) * 0.9, 0.6, w);
          }
        }
        if (t >= 4) { ell(35, 44 + dy, 2, 2, v); ell(34.6, 43.6 + dy, 1.2, 1.2, w); dot(34.2, 43.2 + dy, 0.5, W); }
      });
    }
  }
  return run(render);
})();
return nose_bubble_hi;
},
function(){
const blush_cheeks_hi = (() => {
  // 赤らむほっぺ　12fps・48コマ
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
  const skin = M("#b86c58 #cc7c62 #eea684 #fcc6a4 #ffdcc0 #fff0dc");
  const hair = M("#2c1830 #3c2438 #6c3c4c #a06068 #c89090", fur(1.55));
  const h = C("#3c2438"), j = C("#c08080"), a = C("#cc7c62"), b = C("#eea684"), p = C("#ffa0a4"), q = C("#ff7888"), r = C("#e84c6c"), s = C("#b82c50"), W = C("#ffffff"), eC = C("#fff0dc");

  const neck = bake(() => {
    part(() => { rect(27, 54, 19, 11, skin, -0.2); rect(29, 56, 9, 9, skin, -0.06); line(31, 62, 36, 64.4, a, 0.5); line(42, 62, 38, 64.4, a, 0.5); });
  });
  const faces = [0, 0.5, 1].map(lv => bake(() => part(() => {
    area(5, 14, 67, 62, (x, y, px, py) => {
      const inMain = ((x - 36) / 27) ** 2 + ((y - 24) / 36) ** 2 <= 1;
      const lx = ((x - 19) / (13 + lv * 0.4)) ** 2 + ((y - 39) / 15) ** 2;
      const rx = ((x - 53) / (13 + lv * 0.4)) ** 2 + ((y - 39) / 15) ** 2;
      if (!inMain && lx > 1 && rx > 1) return 0;
      let v = 0.76 - (x - 36) / 170 - (y - 34) / 120;
      const u = (x - 36) / 27, w = (y - 24) / 36, edge = Math.min(u * u + w * w, lx, rx);
      if (edge > 0.7) v -= (edge - 0.7) * 0.85;
      v += Math.max(0, 1 - Math.min(lx, rx) * 2.4) * 0.08;
      return shade(skin, v, x, y, px, py);
    });
  })));
  const bangs = bake(() => {
    part(() => {
      poly([[9, 8], [13, 6], [20, 4], [36, 3], [52, 4], [59, 6], [63, 8], [66, 17], [66, 26], [62, 20], [59, 24], [56, 16], [49, 21], [45, 15], [38, 22], [33, 15], [25, 21], [21, 15], [15, 24], [12, 19], [6, 27], [7, 16]], hair, 0.02);
      clip(() => {
        for (const [x0, y0, x1, y1] of [[24, 5, 9, 22], [28, 5, 16, 21], [32, 5, 25, 19], [36, 4, 37, 20], [40, 5, 48, 19], [45, 6, 57, 18], [50, 6, 64, 20]]) {
          path([[x0, y0], [(x0 + x1) / 2 + (x1 < x0 ? -1 : 1), (y0 + y1) / 2 - 1.6], [x1, y1]], x0 < 36 ? j : h, 0.55);
        }
        path([[14, 11], [22, 7.6], [33, 6]], C("#c89090"), 1.1);
      });
    });
  });
  const features = bake(() => {
    for (const x of [23, 49]) {
      path([[x - 4.2, 28], [x - 2, 30], [x, 30.6], [x + 2, 30], [x + 4.2, 28]], h, 1.1);
      for (const k of [-3, -0.6, 2.6]) line(x + k, 30, x + k * 1.3, 32, h, 0.45);
      path([[x - 3.6, 23.6], [x, 22.6], [x + 3.6, 23.6]], C("#a06068"), 0.7);
    }
    path([[35.4, 36], [36.8, 37.8], [36.2, 38.6]], a, 0.7); dot(35.4, 37.2, 0.5, eC);
    ell(36, 55.4, 5, 1.8, eC);
  });
  const rosy = M("#f07088 #ff8c98 #ffa0a4 #ffbcb4");

  function render(f, T) {
    const lv = (1 - Math.cos(T)) / 2;
    stamp(neck);
    stamp(faces[Math.round(lv * 2)]);
    stamp(bangs);
    stamp(features);
    for (const x of [18, 54]) {
      const rx = 7.5 + lv * 2.5, ry = 5 + lv * 2;
      area(x - rx, 41 - ry, x + rx, 41 + ry, (px0, py0, px, py) => {
        const d = ((px0 - x) / rx) ** 2 + ((py0 - 41) / ry) ** 2;
        if (d > 1) return 0;
        const bay = BY[(py & 3) * 4 + (px & 3)];
        if (d > 0.45) return bay < (1 - d) * 26 ? p : 0;
        return shade(rosy, 0.72 + d * 0.3 - lv * 0.55 * (1 - d * 2), px0, py0, px, py);
      });
      const sh = Math.sin(T * 4 + x) * lv;
      for (let k = -1; k <= 1; k++) {
        const bx = x + k * 4.6 + sh;
        line(bx - 1.2, 44, bx + 1.8, 38.4, lv > 0.4 ? s : r, lv > 0.4 ? 1.1 : 0.7);
        if (lv > 0.7) line(bx + 0.2, 43.4, bx + 2.6, 39, q, 0.45);
      }
      ell(x - 5, 35, 2.4, 1.3, eC); ell(x - 6, 34.4, 1, 0.6, W);
    }
    if (lv > 0.55) {
      path([[33, 47], [35, 45], [37, 47], [39, 45]], s, 0.9);
      dot(31.4, 46, 0.5, a); dot(40.8, 46, 0.5, a); line(34, 49, 38, 49, b, 0.7);
    } else {
      path([[33, 46], [35, 47], [37, 47], [39, 46]], s, 0.9);
      line(34.6, 49, 37.6, 49, b, 0.7);
    }
    if (lv > 0.7) {
      const k = f % 6;
      spark(5, 24, k < 3 ? 1 : 2, q, p);
      spark(66, 30, k < 3 ? 2 : 1, q, p);
    }
  }
  return run(render);
})();
return blush_cheeks_hi;
},
function(){
const superconductor_levitation_hi = (() => {
  // 超伝導の浮遊磁石　12fps・48コマ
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

  OX = 1; OY = 1;
  const ceram = M("#0c0814 #141020 #2a2640 #484468 #706c98 #a8a4cc", stone);
  const cube = M("#585c7c #848cac #b0bcd4 #d8e2f2 #f4f8ff #ffffff", metal);
  const W = C("#ffffff"), e = C("#f4f8ff"), a = C("#585c7c"), u = C("#4890d8"), v = C("#98d0f4"), w = C("#cceeff"), k0 = C("#706c98");

  const disc = bake(() => {
    part(() => {
      ell(36, 57, 27, 8, ceram, -0.2);
      area(8.5, 49, 63.5, 57, (x, y, px, py) => {
        const t = (x - 36) / 27.5;
        if (Math.abs(t) > 1) return 0;
        return shade(ceram, 0.34 - t * 0.14 + Math.max(0, 1 - Math.abs(t + 0.45) * 3) * 0.3, x, y, px, py);
      });
      clip(() => { for (let x = 11; x < 62; x += 3) line(x, 58 + Math.sqrt(Math.max(0, 1 - ((x - 36) / 27) ** 2)) * 4, x, 60 + Math.sqrt(Math.max(0, 1 - ((x - 36) / 27) ** 2)) * 4, C("#706c98"), 0.35); });
    });
    part(() => {
      area(9, 41, 63, 57, (x, y, px, py) => {
        const dx = (x - 36) / 27, dy = (y - 49) / 8, d = dx * dx + dy * dy;
        if (d > 1) return 0;
        let k = 0.5 - (dx + dy) * 0.14;
        if (d > 0.72) k = y < 49 ? 0.56 - dx * 0.2 : 0.8 - dx * 0.2;
        else if (d > 0.66) k -= 0.2;
        return shade(ceram, k, x, y, px, py);
      });
    });
  });

  // 横にたなびく冷気（ふちは点描でほどける）
  function mist(x, y, r) {
    area(x - r * 1.6, y - r, x + r * 1.6, y + r, (lx, ly, px, py) => {
      const dx = (lx - x) / (r * 1.6), dy = (ly - y) / (r * 0.8);
      const d = dx * dx + dy * dy + (vn(lx * 0.7, ly * 1.7) - 0.5) * 0.9;
      if (d > 1) return 0;
      const bay = BY[(py & 3) * 4 + (px & 3)];
      if (bay >= (1 - d) * 17 + 1) return 0;
      return d < 0.1 ? W : dy > 0.2 ? v : w;
    });
  }

  function render(f, T) {
    stamp(disc);
    const bob = 3 * Math.sin(T);
    ell(36, 50, 10 - bob * 0.7, 2.8 - bob * 0.2, ceram.r[3]);
    after(() => {
      for (let i = 0; i < 4; i++) {
        const p = ((f + i * 12) % 48) / 48;
        const x = 26 - p * 15, y = 49 + Math.sin(p * 6) * 2;
        mist(x, y, 2 + Math.sin(p * Math.PI) * 2);
        mist(72 - x, y + 1, 2 + Math.sin(p * Math.PI) * 2);
      }
      [[11, 0], [19, 20], [31, 8], [44, 30], [54, 14], [61, 38]].forEach(([x0, o]) => {
        const p = ((f + o) % 48) / 48;
        const x = x0 + (x0 - 36) * p * 0.14 + Math.sin(p * 9) * 1.5, y = 53 + p * 10;
        mist(x, y, 1.4 + Math.sin(p * Math.PI) * 2.4);
        mist(x + Math.sin(p * 7) * 2, y - 3.4, 0.8 + Math.sin(p * Math.PI));
      });
    });
    const cx = 36, ty = 17 + bob, R = 15, H = 15, rot = f * Math.PI / 96 + 0.3;
    const corner = k => {
      const t = rot + k * Math.PI / 2;
      return [cx + Math.cos(t) * R, ty + Math.sin(t) * R * 0.45, Math.sin(t + Math.PI / 4), Math.cos(t + Math.PI / 4)];
    };
    const cs = [0, 1, 2, 3].map(corner);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const p = cs[k], q = cs[(k + 1) % 4];
        if (p[2] <= 0) continue;
        const face = [[p[0], p[1]], [q[0], q[1]], [q[0], q[1] + H], [p[0], p[1] + H]];
        const base0 = 0.5 - p[3] * 0.22;
        const x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]);
        if (x1 - x0 < 0.5) continue;
        area(x0, Math.min(p[1], q[1]), x1, Math.max(p[1], q[1]) + H, (x, y, px, py) => {
          if (!inside(face, x, y)) return 0;
          const s = (x - p[0]) / (q[0] - p[0] || 1), t = (y - (p[1] + (q[1] - p[1]) * s)) / H;
          const refl = Math.max(0, 1 - Math.abs(s + t * 0.6 - 0.55) * 5) * 0.22;
          return shade(cube, base0 + 0.16 - t * 0.3 + refl, x, y, px, py);
        });
        line(p[0], p[1] + H, q[0], q[1] + H, a, 0.8);
        line(p[0], p[1] + 1, p[0], p[1] + H, e, 0.6);
      }
      poly(cs.map(c => [c[0], c[1]]), cube, 0.22);
      for (let k = 0; k < 4; k++) {
        const p = cs[k], q = cs[(k + 1) % 4];
        line(p[0], p[1], q[0], q[1], p[2] > 0 ? W : e, 0.7);
      }
      ell(cx - 3, ty - 1, 4.4, 1.5, W);
    }, 0.5);
    const k = f % 24;
    if (k < 10) spark(f < 24 ? 26 : 46, ty + (f < 24 ? 8 : -1), k < 3 || k > 6 ? 1 : 3, W, v);
    for (let i = 0; i < 6; i++) {
      const p = (f + i * 4) % 24, x = 22 + i * 5.6, y = 43 - p / 4;
      if (p < 14) spark(x, y, p % 4 < 2 ? 0.5 : 0, p % 4 < 2 ? u : v, k0);
    }
  }
  return run(render);
})();
return superconductor_levitation_hi;
},
function(){
const ferrofluid_spikes_hi = (() => {
  // 磁性流体　12fps・48コマ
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

  OX = 1; OY = -1;
  const oil = M("#08040f #0e0a18 #221c38 #3c3460 #685c94 #a89cd4");
  const glass = M("#3c648c #6c94bc #a0c8e4 #cce8f8 #eaf8ff #ffffff");
  const redM = M("#8c1424 #d82c3c #ff7868", metal);
  const blueM = M("#143c88 #2c64c8 #70a8f4", metal);
  const W = C("#ffffff"), l = C("#a89cd4"), k0 = C("#685c94"), a = C("#6c94bc"), dk = C("#3c3460"), v0 = C("#eaf8ff");

  const dish = bake(() => {
    part(() => { ell(36, 52, 31, 9, glass, -0.08); });
    part(() => {
      ell(36, 50.5, 29, 7.5, glass, 0.08);
      ell(36, 51, 26, 6, glass, 0.22);
    }, 0.5);
    line(8, 55, 20, 59, a, 0.7); line(52, 59, 64, 55, a, 0.7); line(22, 60.2, 50, 60.2, a, 0.7);
    line(10, 56.6, 16, 58.8, v0, 0.5); line(28, 61, 40, 61, v0, 0.5);
  });
  const pool = bake(() => {
    part(() => {
      ell(36, 50, 23, 6.5, oil, -0.06);
      clip(() => { path([[16, 50], [20, 53.4], [29, 55.4]], k0, 0.8); path([[50, 54.4], [55, 52.4]], dk, 0.9); });
    });
  });
  const spikes = [
    [23, 47, 11, 4], [49, 47, 11, 4], [30, 46, 21, 4.6], [43, 46, 20, 4.6],
    [36, 48, 32, 6.5], [18, 50, 9, 3.6], [54, 50, 9, 3.6],
    [27, 52, 17, 4.8], [46, 52, 16, 4.8], [37, 55, 11, 4.4]
  ];

  function render(f, T) {
    const mx = Math.sin(T) * 4;
    part(() => {
      rect(25 + mx, 62, 11, 4, redM, 0.04); rect(36 + mx, 62, 11, 4, blueM, 0.04);
      line(25 + mx, 62, 35 + mx, 62, C("#ffb0a0"), 0.5); line(36 + mx, 62, 46 + mx, 62, C("#b8d4ff"), 0.5);
    });
    stamp(dish);
    stamp(pool);
    spikes.forEach(([x, y, h, w], i) => {
      const near = 1 - Math.min(1, Math.abs(x - 36 - mx * 2.5) / 30);
      const hh = h * (0.55 + 0.5 * near + 0.12 * Math.sin(T * 3 + i * 1.3));
      const tip = x + (mx + 36 - x) * -0.08 + (x - 36) * 0.18;
      const half = t => w * Math.pow(1 - t, 1.8) + 0.45;
      const sweep = (f * 2 + i * 7) % 48;
      part(() => {
        area(Math.min(x - w - 1, tip - 1), y - hh, Math.max(x + w + 1, tip + 1), y + 2.6, (lx, ly, px, py) => {
          const t = (y - ly) / hh;
          if (t > 1) return 0;
          let s;
          if (t >= 0) s = (lx - (x + (tip - x) * t)) / half(t);
          else {
            const e0 = ((lx - x) / (w + 0.8)) ** 2 + ((ly - y) / 2.6) ** 2;
            if (e0 > 1) return 0;
            s = (lx - x) / (w + 0.8);
          }
          if (Math.abs(s) > 1) return 0;
          let k = 0.2 - s * 0.14 + Math.max(0, 1 - Math.abs(s + 0.55) * 3.4) * 0.55 + Math.max(0, 1 - Math.abs(s - 0.78) * 7) * 0.22;
          if (t > 0.6) k += (t - 0.6) * 0.5;
          if (t < 0.12) k -= (0.12 - t) * 0.9;
          if (t > 0 && Math.abs((y - ly) - sweep * 0.8) < 2 && s < -0.2 && s > -0.85) return Math.abs((y - ly) - sweep * 0.8) < 0.8 ? W : l;
          return shade(oil, k, lx, ly, px, py);
        });
      }, 0.5);
      const p = (f + i * 5) % 24;
      if (p < 7) spark(tip, y - hh, p < 2 || p > 4 ? 1 : 2, W, l);
    });
    path([[26, 53.4], [28.6, 54.6], [31, 55]], k0, 0.7); path([[17, 50], [18.4, 51.4], [20, 52]], l, 0.7); dot(50, 53, 0.7, k0);
    line(10, 49, 16, 46, W, 0.8); line(55, 57, 61, 55, W, 0.8); line(12, 51, 13.6, 50, W, 0.5);
  }
  return run(render);
})();
return ferrofluid_spikes_hi;
},
function(){
const armillary_sphere_hi = (() => {
  // 天球儀アーミラリ　12fps・48コマ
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
  const gold = M("#4c2c08 #7a4c10 #b87c1c #e8ac30 #ffd860 #fff6b8", metal);
  const wood = M("#2c1008 #4c2416 #7c4024 #ac6434 #d89050", woodH);
  const sea = M("#0c2468 #1c3c9c #2c6cd0 #4ca4f0 #a8e0ff", grain);
  const land = M("#1c5838 #48a860 #8cd470 #c8f098", stone);
  const q = C("#fff6b8"), W = C("#ffffff"), x1 = C("#a8e0ff"), m = C("#7a4c10");
  const cx = 36, cy = 30;

  const standArt = bake(() => {
    part(() => {
      poly([[30, 56], [43, 56], [46, 61], [27, 61]], wood);
      ell(36.5, 62, 16, 3.6, wood, 0.06);
      rect(21, 62, 32, 3, wood, -0.04); line(21, 62, 52, 62, C("#d89050"), 0.7); rect(25, 64, 24, 1, wood, -0.3);
      for (let x = 24; x < 51; x += 5) dot(x, 63.4, 0.55, C("#e8ac30"));
    });
    part(() => { rect(34, 53, 5, 6, gold); line(34, 55, 38, 55, m, 0.5); line(34, 57, 38, 57, q, 0.4); });
  });
  const meridian = bake(() => {
    part(() => {
      area(8, 2, 64, 58, (x, y, px, py) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 27.4 || d < 24.6) return 0;
        const dir = -((x - cx) * 0.6 + (y - cy) * 0.75) / d;
        const prof = 1 - Math.abs(d - 26) / 1.4;
        return shade(gold, 0.24 + dir * 0.22 + prof * 0.28, x, y, px, py);
      });
      for (let k = 0; k < 48; k++) {
        const t = k * Math.PI / 24, len = k % 4 === 0 ? 1.1 : 0.4;
        line(cx + Math.cos(t) * (26 - len), cy + Math.sin(t) * (26 - len), cx + Math.cos(t) * (26 + len * 0.4), cy + Math.sin(t) * (26 + len * 0.4), k % 4 === 0 ? q : m, 0.4);
      }
    });
  });
  const lands = [[2, -3, 3.5, 2.5], [8, 2, 2.5, 3.5], [15, -1, 4, 2.5], [20, 4, 2.5, 2]];

  function ringPts(R, ax, ay, az) {
    const res = [];
    for (let k = 0; k <= 96; k++) {
      const t = k / 96 * Math.PI * 2, x = Math.cos(t) * R, y = Math.sin(t) * R;
      const y1 = y * Math.cos(ax), z1 = y * Math.sin(ax);
      const x2 = x * Math.cos(ay) + z1 * Math.sin(ay), z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
      res.push([cx + x2 * Math.cos(az) - y1 * Math.sin(az), cy + x2 * Math.sin(az) + y1 * Math.cos(az), z2]);
    }
    return res;
  }
  function drawRings(rings, front) {
    for (const pts of rings) {
      part(() => {
        for (let k = 0; k < 96; k++) {
          const p = pts[k], nx = pts[k + 1];
          if ((p[2] >= 0) !== front) continue;
          const s = (p[0] - cx) + (p[1] - cy);
          const tone = !front ? gold.r[s < 0 ? 6 : 4] : gold.r[s < -8 ? 12 : s > 14 ? 6 : 9];
          line(p[0], p[1], nx[0], nx[1], tone, front ? 2 : 1.7);
          if (front) line(p[0] - 0.4, p[1] - 0.4, nx[0] - 0.4, nx[1] - 0.4, gold.r[s < 0 ? 14 : 11], 0.5);
          if (front && k % 8 === 0) dot(p[0], p[1], 0.6, q);
        }
      }, 0.3);
    }
  }

  function render(f, T) {
    const rings = [
      ringPts(24, 1.25, 0, -0.42),
      ringPts(20.5, T / 2 + 0.5, 0.25, 0),
      ringPts(16.5, 0.3, T / 2 + 1.9, 0.5)
    ];
    stamp(standArt);
    stamp(meridian);
    drawRings(rings, false);
    part(() => { seg(27, 8, 45, 52, 0.9, 0.9, gold); });
    part(() => {
      ell(cx, cy, 8.5, 8.5, sea, 0.03);
      const off = f * 24 / 48;
      clip(() => {
        for (const [ox, oy, rx, ry] of lands) {
          const x = cx - 12 + ((ox + off) % 24);
          area(x - rx - 1, cy + oy - ry - 1, x + rx + 1, cy + oy + ry + 1, (lx, ly, px, py) => {
            const dx = (lx - x) / rx, dy = (ly - cy - oy) / ry;
            const gx = (lx - cx) / 8.5, gy = (ly - cy) / 8.5, gd = gx * gx + gy * gy;
            if (gd > 1 || dx * dx + dy * dy + (vn(dx * 2.6 + ox, dy * 2.6 + oy) - 0.5) * 0.9 > 1) return 0;
            return shade(land, light(gx, gy, Math.sqrt(1 - gd)) - 0.04, lx, ly, px, py);
          });
        }
      });
      ell(33, 26.4, 1.8, 1.3, x1); dot(32.6, 26, 0.7, W);
    });
    drawRings(rings, true);
    part(() => { ell(36, 3.5, 2, 2, gold, 0.1); });
    part(() => { ell(36, 55, 4, 2.6, gold, 0.02); });
    const k = f % 16, n = Math.floor(f / 16);
    if (k < 8) spark([18, 56, 47][n], [13, 40, 8][n], k < 2 || k > 5 ? 1 : 2, W, q);
  }
  return run(render);
})();
return armillary_sphere_hi;
},
function(){
const crystal_growing_hi = (() => {
  // 結晶育成ビーカー　12fps・48コマ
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
  const glass = M("#3c5c8c #5c84b0 #98c0e0 #c8e8fa #e8f8ff #ffffff");
  const liquid = M("#4ca4d8 #64b0e0 #8cd0f0 #b4e4f8 #dcf6ff");
  const gem = M("#0c1c68 #142c8c #2050c8 #3884f4 #68c0ff #b8f0ff #ffffff", grain);
  const wood = M("#5c3014 #8c5428 #c88844 #f0bc74 #ffdca0", woodH);
  const thread = M("#b4a488 #f4ecdc #ffffff", weave);
  const W = C("#ffffff"), a = C("#5c84b0"), y = C("#b8f0ff"), x1 = C("#68c0ff"), s0 = C("#f4ecdc"), u = C("#142c8c"), n = C("#64b0e0"), o = C("#8c5428"), b = C("#98c0e0");

  const jar = bake(() => {
    part(() => {
      poly([[13, 15], [60, 15], [60, 60], [58.6, 63], [56, 65], [17, 65], [14.4, 63], [13, 60]], glass, -0.02);
      clip(() => { rect(16, 15, 41, 47, glass, 0.06); });
    });
    area(15.5, 22.5, 58.5, 63, (x, yy, px, py) => {
      const poly0 = [[16, 23], [58, 23], [58, 60], [55, 63], [18, 63], [16, 60]];
      if (!inside(poly0, x, yy)) return 0;
      let k = 0.78 - (yy - 23) * 0.0075 - Math.max(0, (x - 46) * 0.032) - Math.max(0, (19 - x) * 0.08);
      if (yy < 25) k = 0.95;
      return shade(liquid, k, x, yy, px, py);
    });
    line(17, 25.2, 57, 25.2, n, 0.7); line(17, 22.8, 57, 22.8, W, 0.5);
    part(() => { rect(10, 13, 53, 3, glass, 0.06); line(11, 13, 61, 13, W, 0.5); });
    part(() => {
      rect(6, 8, 61, 4, wood); line(6, 8, 66, 8, C("#ffdca0"), 0.6); line(6, 11, 66, 11, o, 0.6);
      ell(7.6, 10, 1.6, 2, wood, -0.2); ell(65, 10, 1.6, 2, wood, -0.2);
    });
    part(() => { rect(33, 7, 7, 6, thread); for (let yy = 8; yy < 13; yy += 1.4) line(33, yy, 39, yy + 0.8, C("#b4a488"), 0.35); });
    line(36.2, 13, 36.2, 30, s0, 0.6); line(36.8, 13, 36.8, 30, a, 0.35);
  });
  const gems = [
    [36, 42, 36, 24, 5.5], [34, 43, 22, 33, 4.5], [39, 43, 51, 33, 4.5],
    [34, 46, 23, 53, 4.5], [39, 46, 50, 52, 4.2], [36, 46, 35, 59, 5]
  ];
  const crystals = [-1, 0, 1, 2, 3, 4, 5].map(on => bake(() => {
    gems.forEach(([bx, by, tx, ty, w], i) => {
      const d = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / d, uy = (ty - by) / d, nx = -uy, ny = ux;
      const sx = tx - ux * w * 1.1, sy = ty - uy * w * 1.1, lift = on === i ? 0.18 : 0;
      const sideA = (-nx * 0.6 - ny * 0.8) > 0 ? 0.62 : 0.36, sideB = sideA > 0.5 ? 0.34 : 0.62;
      part(() => {
        poly([[bx + nx * w, by + ny * w], [sx + nx * w, sy + ny * w], [tx, ty], [bx, by]], gem, sideA - 0.62 + lift);
        poly([[bx - nx * w, by - ny * w], [sx - nx * w, sy - ny * w], [tx, ty], [bx, by]], gem, sideB - 0.62 + lift);
        line(bx, by, tx, ty, on === i ? y : x1, 0.7);
        line(sx + nx * w, sy + ny * w, sx, sy, x1, 0.4); line(sx - nx * w, sy - ny * w, sx, sy, x1, 0.4);
        line(bx + nx * (w - 1), by + ny * (w - 1), sx + nx * (w - 1), sy + ny * (w - 1), on === i ? y : x1, 0.45);
        line(bx - nx * (w - 1), by - ny * (w - 1), sx - nx * (w - 1), sy - ny * (w - 1), u, 0.55);
      });
    });
    part(() => {
      poly([[36, 36], [44, 43], [36, 51], [29, 43]], gem, -0.12);
      poly([[36, 36], [36, 44], [29, 43]], gem, 0.14); poly([[36, 36], [44, 43], [36, 44]], gem, 0.0); poly([[36, 44], [44, 43], [36, 51]], gem, -0.3);
      line(36, 36, 36, 50, y, 0.55); path([[29, 43], [36, 44], [44, 43]], x1, 0.5);
      dot(33, 41, 0.8, W);
    });
  }));
  const front = bake(() => {
    line(19, 28, 19, 52, W, 0.9); line(20.6, 28, 20.6, 40, W, 0.5); line(19, 55.6, 19, 58, W, 0.9);
    for (let yy = 30; yy <= 54; yy += 3) line(yy % 2 ? 55.4 : 53.6, yy, 57, yy, a, 0.45);
    line(58.6, 20, 58.6, 56, glass.r[14], 0.45); line(15, 61, 18, 63.6, b, 0.6);
  });

  function render(f) {
    stamp(jar);
    const lit = Math.floor(f / 8), on = lit % 6;
    stamp(crystals[on + 1]);
    const g0 = gems[on], k = f % 8;
    spark(g0[0] + (g0[2] - g0[0]) * 0.7, g0[1] + (g0[3] - g0[1]) * 0.7, k < 2 || k > 5 ? 1 : 3, W, y);
    [[20, 0, 1.8], [54, 16, 1.5], [24, 30, 1.2], [50, 40, 2], [28, 12, 0.8], [47, 6, 0.9]].forEach(([x, off, r]) => {
      const p = ((f + off) % 48) / 48;
      const yy = 60 - p * 33, xx = x + Math.sin(p * 12) * 1.3;
      part(() => {
        area(xx - r - 0.4, yy - r - 0.4, xx + r + 0.4, yy + r + 0.4, (lx, ly) => {
          const d = Math.hypot(lx - xx, ly - yy);
          return d > r + 0.3 ? 0 : d > r - 0.55 ? a : d < r * 0.35 ? liquid.r[11] : y;
        });
      }, 0);
      dot(xx - r * 0.35, yy - r * 0.35, 0.45, W);
    });
    stamp(front);
  }
  return run(render);
})();
return crystal_growing_hi;
},
function(){
const cheongsam_dress_hi = (() => {
  // チャイナドレス　12fps・48コマ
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
  const silk = M("#48061c #700c28 #a4122c #d01e30 #ee3c3c #ff705c #ffa088", grain);
  const gold = M("#6c4008 #96600c #e0a41c #ffd444 #fff6b0", metal);
  const goldD = M("#6c4008 #96600c #c88a14 #ffd444", metal);
  const z = C("#ffd444"), y = C("#e0a41c"), q = C("#fff6b0"), m = C("#96600c"), a = C("#700c28"), e = C("#ff705c"), W = C("#ffffff");

  const prof = [[10, 9], [14, 14], [19, 11.5], [24, 10.5], [30, 8], [33, 8.2], [40, 12], [44, 12.6], [54, 11.6], [63, 10.8], [65.4, 11]];
  const half = yy => {
    for (let k = 1; k < prof.length; k++) {
      if (yy <= prof[k][0]) {
        const [y0, w0] = prof[k - 1], [y1, w1] = prof[k];
        return w0 + (w1 - w0) * (yy - y0) / (y1 - y0);
      }
    }
    return 11;
  };
  const top = bake(() => {
    part(() => { poly([[27, 11], [19, 14], [17, 22], [24, 23], [28, 16]], silk, 0.04); line(18, 21, 24, 22, z, 0.9); line(20, 14, 26, 12, e, 0.7); path([[25, 14], [22, 17], [21, 20]], silk.r[5], 0.5); });
    part(() => { poly([[45, 11], [53, 14], [55, 22], [48, 23], [44, 16]], silk, -0.1); line(48, 22, 54, 21, y, 0.9); path([[47, 14], [50, 17], [51, 20]], silk.r[4], 0.5); });
  });

  // 身頃は刺繍ごと一度だけ描き、裾は行ごとに横へずらしてそよがせる
  const body = bake(() => {
    part(() => {
      area(20, 9.6, 52, 65.4, (x, yy, px, py) => {
        const w = half(yy), x0 = 36 - w, x1 = 36 + w;
        if (x < x0 - 0.4 || x > x1 + 0.4) return 0;
        if (yy < 13 && (x - x0 < 13 - yy || x1 - x < 13 - yy)) return 0;
        if (yy > 47 && x > 40 + (65 - yy) * 0.05 && x < 40 + (yy - 47) * 0.28) return 0;
        const s = (x - 36) / w;
        let k = 0.62 - s * 0.2 - s * s * 0.14 + Math.max(0, 1 - Math.abs(s + 0.5) * 3.2) * 0.14;
        if (yy > 44) k += Math.sin(x * 0.75 + 1) * 0.11 * Math.min(1, (yy - 44) / 8);
        if (yy > 28 && yy < 36) k -= (1 - Math.abs(yy - 32) / 4) * Math.abs(s) * 0.14;
        return shade(silk, k, x, yy, px, py);
      });
      clip(() => {
        line(20, 64, 54, 64, z, 1); line(20, 62, 54, 62, y, 0.55);
        for (let x = 25; x < 50; x += 1.8) dot(x, 63, 0.3, q);
        path([[40, 47], [42.6, 56], [45.4, 66]], z, 1); line(39, 47, 39, 65, y, 0.6);
        for (let k = 0; k < 14; k++) {
          const at = t => [36 + t * 0.72, 11 + t * 0.75 + Math.sin(t / 14 * Math.PI) * 2.5];
          const p = at(k), r = at(k + 1);
          line(p[0], p[1], r[0], r[1], z, 0.8); line(p[0], p[1] + 1.1, r[0], r[1] + 1.1, a, 0.6);
        }
        const leaf = (x, yy, dx, dy) => {
          seg(x, yy, x + dx, yy + dy, 1.4, 0.3, goldD);
          line(x, yy, x + dx * 0.8, yy + dy * 0.8, q, 0.35);
        };
        leaf(29, 49, -4, -6); leaf(34, 56, 4, 3); leaf(27, 55, -1, 6); leaf(31, 25, -5, 4); leaf(34, 22, 3, -4);
        const peony = (x, yy, r) => {
          for (let k = 0; k < 6; k++) {
            const t = k * Math.PI / 3 - 0.5, px = x + Math.cos(t) * r, py = yy + Math.sin(t) * r * 0.9;
            ell(px, py, r * 0.66, r * 0.66, gold, k >= 2 && k <= 4 ? 0.1 : -0.04);
            path([[px - Math.cos(t + 1.2) * r * 0.36, py - Math.sin(t + 1.2) * r * 0.36], [px + Math.cos(t) * r * 0.24, py + Math.sin(t) * r * 0.24], [px - Math.cos(t - 1.2) * r * 0.36, py - Math.sin(t - 1.2) * r * 0.36]], m, 0.4);
          }
          ell(x, yy, r * 0.58, r * 0.58, m);
          for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.26) * r * 0.3, yy + Math.sin(k * 1.26) * r * 0.3, r * 0.11 + 0.2, q);
        };
        peony(31, 51, 4.6);
        peony(30, 22, 3);
        peony(35, 40, 2.2);
        path([[33, 46], [34.6, 44.6], [35, 43]], y, 0.5); path([[30, 56], [31.6, 57.6], [32, 60]], y, 0.5);
      });
    });
    for (const [x, yy] of [[37, 13], [42, 19], [46, 23]]) {
      line(x - 2, yy + 2, x + 2, yy - 2, q, 0.8); dot(x, yy, 1, m); dot(x - 0.3, yy - 0.3, 0.4, q);
      dot(x - 2, yy + 2, 0.75, z); dot(x + 2, yy - 2, 0.75, z);
    }
  });
  const collar = bake(() => {
    part(() => {
      poly([[30, 4], [42, 4], [43, 11], [29, 11]], silk, 0.02);
      line(30, 4.2, 41.6, 4.2, z, 0.8); line(29.4, 10, 42, 10, z, 0.8);
      line(31, 6, 30.8, 9, e, 0.7);
      line(36, 4, 36, 10.6, a, 0.7);
      path([[32, 7], [33.4, 6.2], [34.4, 7.4]], y, 0.5); path([[38, 7.4], [39, 6.2], [40.4, 7]], y, 0.5);
    });
    dot(35, 7, 0.7, q); dot(37, 7, 0.7, q);
  });
  const isGold = c => (c & 255) > 140 && ((c >> 8) & 255) > 90 && ((c >> 16) & 255) < ((c >> 8) & 255);

  function render(f, T) {
    stamp(top);
    for (let py = body.y0; py <= body.y1; py++) {
      const yy = (py + 0.5) / Z - 0.5 - OY;
      const o = yy > 40 ? Math.sin(T - (yy - 40) * 0.07) * 2.6 * (yy - 40) / 25 : 0;
      const n = Math.round(o * Z);
      for (let px = body.x0; px <= body.x1; px++) {
        const c = body.d[py * S + px];
        if (c && px + n > 0 && px + n < S - 1) g[py * S + px + n] = c;
      }
    }
    stamp(collar);
    // 刺繍を走る光
    const sweep = (((f % 24) * 4 + 20) + OX + OY + 1) * Z;
    for (let py = body.y0; py <= body.y1; py++) {
      for (let px = Math.max(1, Math.round(sweep - py - 5)); px <= Math.min(S - 2, Math.round(sweep - py + 5)); px++) {
        const i = py * S + px, c = g[i];
        if (!c) continue;
        if (isGold(c)) g[i] = Math.abs(px + py - sweep) < 2 ? W : q;
        else if ((c & 255) > 90) g[i] = mix(c, e, 0.45);
      }
    }
    const k = f % 24;
    const sx = 31 + Math.sin(T - 0.77) * 1.15;
    if (k >= 6 && k < 14) spark(sx, 51, k < 8 || k > 11 ? 1 : 3, W, q);
  }
  return run(render);
})();
return cheongsam_dress_hi;
}
]);
