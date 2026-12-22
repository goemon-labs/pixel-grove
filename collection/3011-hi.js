window.pixelBatch("3011-hi",[
function(){
const chozuya_basin_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = b[i - 1] || b[i + 1] || b[i - S] || b[i + S];
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#2c3340", b: "#46506a", c: "#69758c", d: "#929eb2", e: "#c0cada", f: "#e8eef6",
    g: "#1f4a24", h: "#34782e", i: "#5cac3e", j: "#9ad45a",
    p: "#1f5f9a", q: "#3a9acc", r: "#82d8ec", s: "#e0fbff",
    t: "#25682b", u: "#46973f", v: "#7cc656", w: "#bff088", G: "#17421d",
    l: "#4e2812", m: "#82481e", n: "#c07c3c", o: "#efb96e"
  });
  const N = 48;
  function statics() {
    grain(0.09);
    tex((lx, ly) => (fbm(lx * 1.1, ly * 1.3) - 0.5) * 0.4);
    // 石の胴体
    tag(2);
    shape(10, 36, 58, 65, (lx, ly, x, y) => {
      const inR = ly <= 54 && lx >= 11 && lx <= 57;
      const nx = (lx - 34) / 23, ny = (ly - 54) / 8.5;
      if (!inR && !(ly > 54 && nx * nx + ny * ny < 1)) return null;
      const t = (lx - 11) / 46;
      let v = 1 - Math.abs(t - 0.3) * 1.5;
      v -= Math.max(0, (ly - 52) / 14) * 0.25;
      return RP("abcdef", tv(v, lx, ly, x, y), x, y);
    });
    // ノミ跡と石の粒
    for (let k = 0; k < 150; k++) {
      const lx = 12 + hs(k, 3) * 44, ly = 40 + hs(k, 9) * 22;
      const d = Math.min(1, (ly - 54) / 8);
      if (ly > 54 && ((lx - 34) / 23) ** 2 + ((ly - 54) / 8.5) ** 2 > 0.9) continue;
      const len = 0.6 + hs(k, 5) * 1.6;
      seg(lx, ly, lx + len, ly - len * 0.45, 0.22, 0.18, hs(k, 7) > 0.45 ? "b" : "e", [2]);
    }
    seg(14, 49, 55, 49, 0.28, 0.28, "a", [2]);
    seg(24, 49, 23.4, 54, 0.26, 0.26, "a", [2]);
    seg(42, 40, 41.4, 48.6, 0.26, 0.26, "a", [2]);
    seg(15, 50.2, 55, 50.2, 0.2, 0.2, "d", [2]);
    // 縁の石の輪
    grain(0.07);
    ell(34, 39, 24.4, 9.8, "abcdef");
    // 水面（縁の内側）
    tag(1);
    ellf(34, 40, 19.8, 6.8, (nx, ny, d, x, y, lx, ly) => {
      const w = 0.5 + 0.5 * Math.sin(lx * 1.4 + ly * 0.9) * 0.3;
      return RP("pqrs", cl(0.12 + (ny + 1) * 0.32 + (nx < -0.5 ? 0.06 : 0) + (fbm(lx * 1.3, ly * 2.2) - 0.5) * 0.35 + w * 0.05, 0, 1), x, y);
    });
    // 縁の内側の影
    ellf(34, 40, 19.8, 6.8, (nx, ny, d, x, y) => (d > 0.86 && ny < 0.2) ? RP("abc", 0.3 + (1 - d) * 3, x, y) : null, [1]);
    // 縁の上面のつや
    tag(2);
    seg(14, 35.5, 26, 31.6, 0.4, 0.4, "f", [2]);
    seg(44, 31.5, 52, 34.4, 0.3, 0.3, "f", [2]);
    // 苔
    tex(null);
    shape(8, 30, 60, 65, (lx, ly, x, y) => {
      const p = Math.max(0, (ly - 49) / 14) * 0.85 + (lx < 22 ? 0.2 : 0) + (ly < 36 && lx < 20 ? 0.3 : 0);
      const r = fbm(lx * 1.4 + 7, ly * 2.4 + 1);
      if (r > p * 0.95 + 0.02) return null;
      const v = hs(x, y) * 0.35 + vn(lx * 3, ly * 3) * 0.55 + (1 - ly / 70) * 0.3;
      return RP("ghij", v, x, y);
    }, [2]);
    // 竹の支柱
    tag(3);
    cyl(49, 9, 8, 31, "tuvw");
    for (const ny of [15, 25, 33]) {
      rect(49, ny, 8, 1, "G");
      rect(49, ny + 1, 8, 1, RP("tuv", 0.4, 3, 3));
      rect(49, ny + 1.6, 4, 1, "w");
    }
    for (let k = 0; k < 40; k++) {
      const lx = 50 + hs(k, 1) * 6, ly = 10 + hs(k, 2) * 28;
      seg(lx, ly, lx, ly + 1 + hs(k, 4) * 1.6, 0.18, 0.18, hs(k, 6) > 0.5 ? "t" : "v", [3]);
    }
    ell(53, 9, 4, 1.7, "G");
    ell(53, 9, 3.2, 1.1, "tu");
    // 竹の水落とし（左へ伸びる横竹）
    shape(32, 8, 55, 17, (lx, ly, x, y) => {
      const cy = 10 + (55 - lx) * 0.12;
      const d = ly - cy;
      if (d < -3 || d > 3.2) return null;
      return RP("tuvw", tv(0.95 - (d + 3) / 6.2 * 1.05 + (d < -1.8 ? 0.15 : 0), lx, ly, x, y), x, y);
    });
    for (const nx of [40, 48]) rect(nx, 8, 1, 8, "G");
    ell(32.5, 14, 1.7, 3.1, "G");
    ell(32.5, 14, 1.0, 2.2, "tu");
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    const wy = 17;
    // 水（竹の先から鉢へ）
    for (let y = wy; y < 40; y += 0.45) {
      const wob = Math.sin(ph * 2 + y * 0.5) * 0.35;
      const wd = 1.0 + Math.min(0.5, (y - wy) * 0.03);
      const yy = Math.round(y * 10) / 10;
      seg(33 + wob, yy, 33 + wob, yy + 0.5, wd, wd, (lx, ly, x, yv, t) => {
        const nx = (lx - (33 + wob)) / wd;
        const v = 0.55 - nx * 0.35 + 0.18 * Math.sin(ph * 4 - ly * 1.1);
        return RP("pqrs", cl(v, 0, 1), x, yv);
      });
    }
    for (let k = 0; k < 3; k++) {
      const yy = wy + ((f + k * 8) % 24);
      if (yy < 39) seg(32.6, yy, 32.6, yy + 1.6, 0.28, 0.28, "s");
    }
    // 波紋
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const r = 1.5 + t * 13;
      ellf(33, 41, r * 1.35, r * 0.5, (nx, ny, d, x, y) => (d > 0.8 && d < 0.96 && (x + y) % 5 !== 0) ? (t < 0.5 ? "s" : "r") : (d > 0.62 && d <= 0.8 && t < 0.35 ? "r" : null), [1]);
    }
    // 着水の水しぶき
    if (f % 24 < 12) {
      const up = Math.abs(((f % 24) - 6)) < 4 ? 1 : 0;
      glint(30, 37 - up, "s"); glint(36, 38 - up, "s"); glint(34, 36 - up * 0.5, "r");
      glint(28.5, 38.5, "r"); glint(37.8, 37.4, "r");
    }
    // 竹の切り口のきらり
    if (f % 24 > 18) sparkle(46, 11, 2, "s", "w");
  }
  function fronts() {
    // 木のひしゃく（縁に置く）
    grain(0.08);
    tex((lx, ly) => Math.sin(lx * 3.2 + ly * 1.1) * 0.06);
    seg(12, 44, 30, 33, 1.35, 1.15, "lmno");
    seg(12.4, 43, 30, 32, 0.3, 0.3, "o");
    ell(11, 45, 4.6, 3.4, "lmno");
    ellf(11, 45, 3.4, 2.2, (nx, ny, d, x, y) => RP("lmn", 0.2 + (ny + 1) * 0.1, x, y));
    ellf(10.5, 44.6, 2.3, 1.2, (nx, ny, d, x, y) => RP("pq", 0.3 + (1 - d) * 0.4, x, y));
    seg(11.2, 46.4, 14, 47, 0.3, 0.2, "n");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    curBuf.set(baseBuf); curTag.set(baseTag);
    buf = curBuf; tg = curTag;
    post.length = 0;
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return chozuya_basin_hi;
},
function(){
const hamaya_arrow_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = b[i - 1] || b[i + 1] || b[i - S] || b[i + S];
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#6a3c0c", b: "#b87818", c: "#f2c230", d: "#fff2a0",
    e: "#8e5a22", f: "#c98e44", g: "#ecc078", h: "#fae6ac",
    i: "#5e0c1a", j: "#a81a2a", k: "#e03a3a", l: "#ff8070",
    m: "#8794b8", n: "#bfc9e0", o: "#eef2fb", p: "#ffffff", q: "#fff3b0", r: "#3e2f48"
  });
  view(2.4, 2.0, 5.0);
  const N = 48;
  const A = 0.62;
  const BX = 34 + 10 * Math.sin(A), BY = 34 - 10 * Math.cos(A);
  function featherC(side) {
    return (lx, ly, x, y) => {
      const u = Math.abs(lx - 34);
      const bar = Math.sin((ly + (side ? -u : u) * 0.9) * 2.4);
      let v = 0.82 - (u < 2 ? 0.45 : u < 3.4 ? 0.25 : 0) + bar * 0.1 + (side ? 0.1 : 0);
      v -= Math.max(0, (u - 7.5)) * 0.06;
      if (u > 5 && hs(x, y) > 0.95) v -= 0.14;
      return RP("mnop", cl(v + (hs(x, y) - 0.5) * 0.08, 0, 1), x, y);
    };
  }
  function statics() {
    xf(A, 34, 34, 0, -1);
    // 矢柄（白木の細い竹）
    tag(1);
    tex((lx, ly) => (vn(lx * 4, ly * 0.5) - 0.5) * 0.22);
    cyl(32, 12, 4, 51, "efgh");
    rect(31, 61, 6, 2, "r");
    tex(null);
    // 金の鏃
    tag(2);
    poly([[34, 0], [39.4, 9], [34, 14.5], [28.6, 9]], (lx, ly, x, y) => {
      const t = (lx - 28.6) / 10.8;
      const edge = lx < 34 ? 0.92 - Math.abs(lx - 31.2) * 0.1 : 0.5 - (lx - 34) * 0.06;
      return RP("abcd", cl(edge + (1 - ly / 14) * 0.08 + (hs(x, y) - 0.5) * 0.06, 0, 1), x, y);
    });
    seg(34, 1.2, 34, 13.6, 0.22, 0.22, "d");
    seg(33.2, 4, 30.6, 8.8, 0.2, 0.2, "d", [2]);
    // 矢羽根（白）
    tag(4);
    poly([[33, 43], [27, 46], [24, 54], [25, 64], [30, 62], [33, 57]], featherC(false));
    poly([[35, 43], [41, 46], [44, 54], [43, 64], [38, 62], [35, 57]], featherC(true));
    seg(34, 43, 34, 63, 0.38, 0.38, "m", [4]);
    tag(1);
    // 赤と金の巻き糸
    cyl(31, 15, 6, 2, "ijkl");
    cyl(31, 17, 6, 1, "abcd");
    cyl(31, 40, 6, 2, "ijkl");
    cyl(31, 42, 6, 1, "abcd");
    cyl(31, 12, 6, 1, "abcd");
    xf(0, 0, 0, 0, 0);
    // 金の鈴
    tag(3);
    seg(BX, BY, BX + 5, BY + 1, 0.6, 0.6, "jk");
    ell(BX, BY, 1.9, 1.7, "ijkl");
    ell(BX + 5, BY + 4, 4.3, 4.3, "abcd");
    seg(BX + 2, BY + 4.5, BX + 8, BY + 4.5, 0.32, 0.32, "a", [3]);
    ell(BX + 5, BY + 6, 0.8, 0.5, "a", [3]);
    dot(BX + 3, BY + 2, "d");
    seg(BX + 3.2, BY + 2.6, BX + 3.8, BY + 3.2, 0.2, 0.2, "d");
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph);
    const sweep = f >= 6 ? 64 - (f - 6) * 1.1 : -10;
    // 羽根に沿って走る淡い光
    xf(A, 34, 34, 0, -1);
    shape(23, 42, 45, 65, (lx, ly) => {
      const d = Math.abs(ly - sweep);
      return d < 1.1 ? "p" : d < 2.7 ? "q" : null;
    }, [4]);
    xf(0, 0, 0, 0, 0);
    // 赤い房（鈴の下で揺れる）
    const bx = BX + 5, by = BY + 4, sx = sw * 1.7;
    for (let k = -2; k <= 2; k++) {
      const x0 = bx + k * 1.0, x1 = bx + k * 1.7 + sx * (1 + Math.abs(k) * 0.1);
      seg(x0, by + 4.2, x1, by + 16, 0.75, 0.55, k < 0 ? "jkl" : k === 0 ? "jk" : "ij");
    }
    seg(bx - 1.2, by + 5, bx - 2.2 + sx, by + 14, 0.25, 0.25, "l");
    seg(bx + sx * 0.05 - 3.4, by + 4.4, bx + sx * 0.05 + 3.4, by + 4.4, 0.7, 0.7, "bcd");
    if (f > 28 && f < 38) sparkle(52, 8, 2.3, "p", "q");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    curBuf.set(baseBuf); curTag.set(baseTag);
    buf = curBuf; tg = curTag;
    post.length = 0;
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return hamaya_arrow_hi;
},
function(){
const bonsho_bell_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = b[i - 1] || b[i + 1] || b[i - S] || b[i + S];
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#0c2a2a", b: "#17494c", c: "#26706a", d: "#44988a", e: "#7cc4a6", f: "#c0eed2",
    g: "#4e3010", h: "#80521c", i: "#c08a30", j: "#f4cc66",
    w: "#4a2812", x: "#7e4a24", y: "#b87a3c", z: "#e4a868", t: "#c8a468", u: "#86663a",
    q: "#fff2a8", r: "#ffd75a"
  });
  view(2.35, 4.0, 3.2);
  const N = 48;
  const CX = 23, HIT = 26;
  const bellL = layer();
  function halfW(y) {
    if (y < 14) return 6.5;
    if (y < 17) return 6.5 + (y - 14) * 1.2;
    return 10 + 5.2 * Math.pow((y - 17) / 38, 1.7);
  }
  function statics() {
    // 上の梁（木目）
    tag(1);
    tex((lx, ly) => (vn(lx * 0.45, ly * 2.6) - 0.5) * 0.3);
    grain(0.05);
    shape(8, 2, 60, 6, (lx, ly, x, y) => {
      const v = ly < 3.4 ? 0.95 : ly < 4.4 ? 0.75 : ly < 5.2 ? 0.4 : 0.15;
      return RP("wxyz", tv(v, lx, ly, x, y), x, y);
    });
    tex(null); grain(0);
    seg(8, 2.6, 60, 2.6, 0.2, 0.2, "z");
    // 鐘（レイヤー）
    into(bellL);
    tag(2);
    // 吊り環
    ellf(CX, 9, 6, 4.4, (nx, ny, d, x, y) => d > 0.4 ? RP("ghij", 0.95 - (nx + ny + 1) * 0.35, x, y) : null);
    rect(CX - 2, 12, 5, 2, "h");
    tex((lx, ly) => (fbm(lx * 0.9, ly * 0.5) - 0.5) * 0.4 + (vn(lx * 1.6, ly * 0.18) - 0.5) * 0.22);
    grain(0.06);
    shape(CX - 17, 12, CX + 17, 58, (lx, ly, x, y) => {
      if (ly < 13 || ly > 54.6) return null;
      const w = halfW(ly), dx = lx - CX;
      if (Math.abs(dx) > w) return null;
      const t = (dx + w) / (2 * w);
      return RP("abcdef", tv(0.8 - Math.abs(t - 0.3) * 1.35 - (ly > 50 ? (ly - 50) * 0.03 : 0), lx, ly, x, y), x, y);
    });
    tex(null); grain(0.04);
    const band = (y0, h) => shape(CX - 17, y0, CX + 17, y0 + h - 1, (lx, ly, x, y) => {
      const w = halfW(ly), dx = lx - CX;
      if (Math.abs(dx) > w) return null;
      const t = (dx + w) / (2 * w);
      return RP("ghij", tv(1 - Math.abs(t - 0.3) * 1.5, lx, ly, x, y), x, y);
    });
    band(18, 2); band(36, 1); band(46, 2); band(53, 3);
    seg(CX - 9, 20.2, CX + 9, 20.2, 0.2, 0.2, "j", [2]);
    // 乳（突起）
    for (const yy of [22.5, 28.5]) {
      for (let c = -1; c <= 1; c++) {
        const xx = CX + c * 5;
        if (Math.abs(xx - CX) > halfW(yy) - 1.5) continue;
        ell(xx, yy, 1.95, 1.95, "abcdef");
        seg(xx - 0.9, yy - 1, xx - 0.5, yy - 1.4, 0.18, 0.18, "f");
      }
    }
    // 撞座（蓮の文様）
    ell(CX, 42, 4.9, 4.9, "ghijj");
    for (let k = 0; k < 8; k++) {
      const an = k / 8 * Math.PI * 2;
      ell(CX + Math.cos(an) * 3.1, 42 + Math.sin(an) * 3.1, 1.15, 1.15, "ghi");
    }
    ell(CX, 42, 1.8, 1.8, "ghij");
    // 縦の継ぎ目
    seg(CX + 7, 20, CX + 10, 52, 0.25, 0.25, "a", [2]);
    seg(CX + 6.5, 20, CX + 9.5, 52, 0.15, 0.15, "b", [2]);
    // 緑青の斑点と筋
    shape(CX - 17, 14, CX + 17, 56, (lx, ly, x, y) => {
      const n = fbm(lx * 1.1 + 3, ly * 0.8) + (vn(lx * 2.2, ly * 0.2) - 0.5) * 0.4;
      return n > 0.78 ? RP("cde", 0.3 + (n - 0.78) * 2.4, x, y) : null;
    }, [2]);
    seg(CX - 4.6, 14.5, CX - 6, 24, 0.5, 0.35, "f", [2]);
    seg(CX - 7.4, 30, CX - 8.6, 38, 0.3, 0.2, "e", [2]);
    into(null);
  }
  function dynamics(f) {
    const vib = f >= HIT && f < HIT + 10 ? (f % 2 ? 2 : 0) : 0;
    blit(bellL, vib, 0);
    // 撞木（縄で吊られた丸太）
    let a;
    if (f < 12) a = 0.17 * Math.sin(f / 12 * Math.PI / 2);
    else if (f < 18) a = 0.17;
    else if (f < HIT) { const t = (f - 18) / (HIT - 18); a = 0.17 - 0.17 * t * t; }
    else if (f < HIT + 6) { const t = (f - HIT) / 6; a = -0.03 * Math.sin(t * Math.PI); }
    else { const t = (f - HIT - 6) / (N - HIT - 6); a = 0.17 * t * 0.5; }
    const back = f >= HIT + 6 && f < 40 ? 0.05 * Math.sin((f - HIT - 6) / (40 - HIT - 6) * Math.PI) : 0;
    const ang = f < HIT + 6 ? a : 0;
    xf(-(ang + back), 45, 6, 0, 0);
    tag(3);
    seg(41, 6, 39, 38, 0.75, 0.75, (lx, ly, x, y, t) => RP("uttz", 0.55 + 0.4 * Math.sin((ly * 2.4 + lx * 0.6)) * 0.5 + (lx < 40 - t * 1 ? 0.15 : -0.1), x, y));
    seg(49, 6, 51, 38, 0.75, 0.75, (lx, ly, x, y, t) => RP("uttz", 0.45 + 0.4 * Math.sin((ly * 2.4 - lx * 0.6)) * 0.5 + (lx < 50 + t ? 0.15 : -0.1), x, y));
    shape(36, 37, 56, 46, (lx, ly, x, y) => {
      const nx = (lx - 46) / 10, ny = (ly - 41.5) / 4.5;
      if (ly < 37.4 || ly > 45.6) return null;
      if (lx < 36.8 && Math.abs(ny) > 0.85) return null;
      let v = 0.95 - (ly - 37.4) / 8.2 * 1.05;
      v += (vn(lx * 0.5, ly * 3.2) - 0.5) * 0.3 + Math.sin(lx * 1.3 + vn(lx, ly * 2) * 3) * 0.04;
      if (lx > 55) v -= 0.25;
      return RP("wxyz", cl(v, 0, 1), x, y);
    });
    ellf(36.2, 41.6, 1.4, 4.1, (nx, ny, d, x, y) => RP("xyz", 0.45 + (1 - d) * 0.4 - ny * 0.1, x, y));
    cyl(38, 35, 3, 4, "uttz"); cyl(50, 35, 3, 4, "uttz");
    seg(37.5, 42.5, 55, 42.5, 0.25, 0.25, "w", [3]);
    xf(0, 0, 0, 0, 0);
    // 響きの輪
    if (f >= HIT && f < 47) {
      for (let k = 0; k < 3; k++) {
        const t = (f - HIT - k * 5) / 18;
        if (t < 0 || t > 1) continue;
        const rx = 9 + t * 11, ry = 2 + t * 4;
        for (let s = 0; s < 180; s++) {
          const an = s / 180 * Math.PI * 2;
          const wx = CX + Math.cos(an) * rx, wy = 54 + Math.sin(an) * ry;
          if (Math.sin(an) < -0.2 && Math.abs(wx - CX) < 12) continue;
          const X = w2x(wx), Y = w2y(wy);
          if (hs(Math.round(X), Math.round(Y) + k * 3) < t * 0.8) continue;
          px(X, Y, t < 0.5 ? "q" : "r");
          if (t < 0.6) px(X + 1, Y, "q");
        }
      }
    }
    if (f >= HIT - 1 && f <= HIT + 2) sparkle(36.5, 41, 2.2, "q", "r");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    curBuf.set(baseBuf); curTag.set(baseTag);
    buf = curBuf; tg = curTag;
    post.length = 0;
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return bonsho_bell_hi;
},
function(){
const mokugyo_drum_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = b[i - 1] || b[i + 1] || b[i - S] || b[i + S];
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#34100e", b: "#64201a", c: "#9a3822", d: "#c85a2e", e: "#ea8a4e", f: "#ffc894",
    g: "#2a1440", h: "#4e2c78", i: "#7a52ac", j: "#aa84d8",
    k: "#b8761a", l: "#ffd84a", m: "#8c582a", n: "#c48848", o: "#f0c482", p: "#fff2c8",
    s: "#160808"
  });
  view(2.3, 4.0, 10.0);
  const N = 48;
  const drumL = layer();
  function ease(t) { return t * t * (3 - 2 * t); }
  function statics() {
    // 座布団（紫の織物）
    tag(1);
    tex((lx, ly) => (Math.sin(lx * 5.5) * Math.sin(ly * 7) * 0.04));
    grain(0.06);
    ell(34, 53, 27, 7.8, "ghij");
    ellf(34, 51.5, 26, 5.8, (nx, ny, d, x, y, lx, ly) => {
      if (d > 0.82) return RP("kl", 0.35 + (nx + ny < -0.4 ? 0.5 : 0), x, y);
      const wv = Math.floor(Math.abs(Math.atan2(ny, nx)) * 6.2) % 2 ? 0.04 : -0.02;
      return RP("ghij", tv(0.3 + (-nx - ny) * 0.18 + wv + (1 - d) * 0.15, lx, ly, x, y), x, y);
    });
    ellf(34, 52, 21, 3.9, (nx, ny, d, x, y) => d > 0.9 ? RP("kl", 0.3 + (ny < 0 ? 0.3 : 0), x, y) : null);
    tex(null); grain(0);
    for (const tx of [9, 59]) {
      const s = tx < 30 ? -1 : 1;
      seg(tx, 55, tx + s * 1.2, 61, 1.0, 0.6, "kl");
      seg(tx - 0.4, 55.4, tx + s * 1.4 - 0.4, 61, 0.25, 0.2, "l");
    }
    // 木魚の本体（レイヤー）
    into(drumL);
    tag(2);
    tex((lx, ly) => Math.sin(lx * 0.9 + vn(lx * 0.6, ly * 0.9) * 5) * 0.055 + (vn(lx * 0.7, ly * 2.4) - 0.5) * 0.12);
    shape(8, 12, 60, 52, (lx, ly, x, y) => {
      const nx = (lx - 34) / 24, ny = (ly - 32) / 19, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const v = -0.5 * nx - 0.6 * ny + 0.78 * Math.sqrt(1 - d);
      return RP("abcdef", tv(v, lx, ly, x, y), x, y);
    });
    tex(null);
    ellf(11.5, 22, 5.4, 5.4, (nx, ny, d, x, y) => d > 0.34 ? RP("abcde", 0.55 - (nx + ny) * 0.28, x, y) : null);
    seg(13, 24.5, 18, 24.5, 0.5, 0.5, "c");
    // 鱗の彫り模様
    shape(10, 14, 58, 40, (lx, ly, x, y) => {
      const nx = (lx - 34) / 24, ny = (ly - 32) / 19;
      if (nx * nx + ny * ny > 0.78 || ly > 34) return null;
      const r0 = Math.floor((ly - 14) / 4.6);
      for (let r = r0 + 1; r >= r0 - 1; r--) {
        const cy = 14 + r * 4.6 + 1, off = (r & 1) * 3.2;
        const cx = Math.round((lx - off - 1.6) / 6.4) * 6.4 + off + 1.6;
        const dx = lx - cx, dy = ly - cy;
        if (dy < -0.3) continue;
        const dd = Math.sqrt(dx * dx + dy * dy);
        if (dd > 3.15 && dd < 3.75) return "b";
        if (dd > 2.5 && dd <= 3.15 && dx + dy > 0.4) return RP("cd", 0.3, x, y);
        if (dd >= 3.75 && dd < 4.2 && dx + dy < -0.5) return "e";
      }
      return null;
    }, [2]);
    // 口（下の長い切れ込み）
    ellf(34, 41.5, 19.8, 5.2, (nx, ny, d, x, y) => RP("bcdef", 0.5 - ny * 0.35 + (nx < -0.5 ? 0.12 : 0), x, y));
    ellf(34, 42, 17.8, 3.6, (nx, ny, d, x, y) => ny < -0.2 ? "s" : ny < 0.45 ? RP("sab", 0.2 + (ny + 0.2) * 0.8, x, y) : "b");
    seg(20, 43.7, 48, 43.7, 0.45, 0.45, "c");
    // つや
    ell(23, 21, 3.6, 2.1, "f", [2]);
    ell(20, 26.5, 1.4, 2.5, "f", [2]);
    seg(21, 18, 28, 16.2, 0.4, 0.4, "f", [2]);
    into(null);
  }
  function dynamics(f) {
    let a;
    if (f < 14) a = 0.5;
    else if (f < 22) a = 0.5 * (1 - ease((f - 14) / 8));
    else if (f < 24) a = 0;
    else if (f < 38) a = 0.5 * ease((f - 24) / 14);
    else a = 0.5;
    const sink = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 1, 0][f] || 0;
    blit(drumL, 0, Math.round(sink * 2.2));
    // ばち
    const hx0 = 59, hy0 = 3;
    const ca = Math.cos(a), sa = Math.sin(a);
    const hx = hx0 - 13 * ca - 10.5 * sa, hy = hy0 - 13 * sa + 10.5 * ca + (a < 0.05 ? sink : 0);
    tag(3);
    seg(hx0, hy0, hx, hy, 1.75, 1.35, "mnop");
    seg(hx0 - 0.8, hy0 - 0.3, hx - 0.8, hy - 0.3, 0.3, 0.3, "p", [3]);
    ell(hx, hy, 4.7, 4.7, "mnop");
    ell(hx - 1.4, hy - 1.6, 1.3, 0.9, "p", [3]);
    if (a < 0.05) sparkle(hx - 5, hy - 4, 2.3, "p", "o");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    curBuf.set(baseBuf); curTag.set(baseTag);
    buf = curBuf; tg = curTag;
    post.length = 0;
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return mokugyo_drum_hi;
},
function(){
const orin_bell_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = b[i - 1] || b[i + 1] || b[i - S] || b[i + S];
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#5a3408", b: "#a06418", c: "#dc9c2c", d: "#ffd44c", e: "#fff08c", f: "#fffcd8",
    g: "#6e0a1a", h: "#b01a30", i: "#e63a46", j: "#ff8480",
    m: "#b4aac6", n: "#ece6f4", o: "#ffffff", p: "#fff7c8",
    t: "#5e3010", u: "#96582a", v: "#c88a48", w: "#f2c680",
    x: "#3a2210", y: "#fffdf0"
  });
  view(2.4, 2.4, 14.0);
  const N = 48, HIT = 10;
  const bowlL = layer();
  function statics() {
    // 座布団の側面（紅白の縦縞）
    tag(1);
    grain(0.05);
    shape(9, 44, 59, 60, (lx, ly, x, y) => {
      const nx = (lx - 34) / 24.5, ny = (ly - 52) / 7.8;
      if (ly < 50.5 || nx * nx + ny * ny >= 1) return null;
      const stripe = Math.floor((lx + 40) / 4) % 2 === 0;
      const t = (lx - 9) / 50;
      const v = 1.02 - Math.abs(t - 0.3) * 1.4 - Math.max(0, (ly - 57)) * 0.08;
      const w = Math.sin(ly * 6) * 0.03;
      return stripe ? RP("ghij", tv(v + w, lx, ly, x, y), x, y) : RP("mnoo", tv(v + w, lx, ly, x, y), x, y);
    });
    // 座布団の上面（放射状の紅白）
    ellf(34, 50, 24.6, 6.2, (nx, ny, d, x, y, lx, ly) => {
      if (d > 0.9) return RP("ghij", 0.6 + (nx + ny < 0 ? 0.25 : 0), x, y);
      const wedge = Math.floor((Math.atan2(ny * 2.2, nx) + Math.PI) / (Math.PI * 2) * 16) % 2;
      const shade = 0.55 + (-nx - ny) * 0.12;
      return wedge ? RP("hij", tv(shade, lx, ly, x, y), x, y) : RP("mnoo", tv(shade + 0.2, lx, ly, x, y), x, y);
    });
    ellf(34, 50, 8.6, 2.1, (nx, ny, d, x, y) => RP("abcd", 0.4 + (-ny) * 0.3, x, y));
    grain(0);
    for (const tx of [9, 59]) {
      seg(tx, 52, tx + (tx < 30 ? -0.6 : 0.6), 58, 1.3, 0.9, "bcd");
      seg(tx - 0.5, 52.4, tx - 0.5, 57, 0.3, 0.2, "e");
    }
    ell(34, 48.2, 8.2, 2.7, "abcd");
    // おりん（レイヤー）
    into(bowlL);
    tag(2);
    tex((lx, ly) => (vn(lx * 0.4, ly * 2.5) - 0.5) * 0.1 + (hs(Math.round(lx * 3), Math.round(ly * 3)) - 0.5) * 0.03);
    shape(14, 24, 54, 50, (lx, ly, x, y) => {
      if (ly < 29) return null;
      const nx = (lx - 34) / 17, ny = (ly - 29) / 18.5, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const v = -0.5 * nx - 0.45 * ny + 0.8 * Math.sqrt(1 - d);
      return RP("abcdef", tv(v, lx, ly, x, y), x, y);
    });
    tex(null);
    // 縁の帯
    shape(14, 34, 54, 38, (lx, ly, x, y) => {
      const nx = (lx - 34) / 17, ny = (ly - 29) / 18.5;
      if (nx * nx + ny * ny >= 1) return null;
      return ly < 36 ? RP("abcd", 0.55 + (-nx) * 0.3, x, y) : (ly < 36.6 ? "a" : null);
    }, [2]);
    seg(19, 36.2, 49, 36.2, 0.2, 0.2, "a", [2]);
    // 胴のつや
    seg(21, 35.5, 24.2, 43, 0.9, 0.35, "f", [2]);
    seg(19.6, 32.5, 19.9, 34, 0.5, 0.4, "f", [2]);
    seg(27, 38, 28.4, 41, 0.35, 0.2, "e", [2]);
    // 口の縁（開口部）
    ellf(34, 29.5, 17.5, 5.3, (nx, ny, d, x, y) => d > 0.7 ? RP("cdef", 0.55 + (nx < 0 ? 0.25 : 0.05) + (ny < 0 ? 0.0 : 0.05), x, y) : RP("abc", 0.1 + (ny + 1) * 0.3, x, y));
    ellf(34, 30, 15.2, 3.7, (nx, ny, d, x, y) => RP("abc", 0.05 + (ny + 1) * 0.28, x, y));
    into(null);
  }
  function dynamics(f) {
    const wob = f >= HIT && f < HIT + 8 ? (f % 2 ? 1 : 0) : 0;
    blit(bowlL, wob, 0);
    // 打たれた瞬間に口の縁が光る
    if (f >= HIT && f < HIT + 10) {
      ellf(34, 29.5, 17.5, 5.3, (nx, ny, d, x, y) => d > 0.74 && d < 0.98 ? (nx < 0.2 ? "f" : "e") : null, [2]);
    }
    const hitT = f < HIT - 6 ? 0 : f < HIT ? (f - (HIT - 6)) / 6 : f < HIT + 6 ? 1 - (f - HIT) / 6 : 0;
    const tx = 56 - 7 * hitT, ty = 20 + 9 * hitT;
    tag(3);
    seg(62, 9, tx, ty, 1.75, 1.25, "tuvw");
    seg(61, 8.2, tx - 0.5, ty - 0.7, 0.3, 0.3, "w", [3]);
    ell(tx, ty, 2.3, 2.3, "tuvw");
    // 音の輪（ふわりと昇って消える）
    if (f >= HIT) {
      for (let k = 0; k < 3; k++) {
        const t = (f - HIT - k * 7) / 26;
        if (t < 0 || t > 1) continue;
        const cy = 28 - t * 21, rx = 8 + t * 6, ry = 2.2 + t * 1.6;
        for (let s = 0; s < 170; s++) {
          const an = s / 170 * Math.PI * 2;
          const X = w2x(34 + Math.cos(an) * rx), Y = w2y(cy + Math.sin(an) * ry);
          if (hs(Math.round(X), Math.round(Y) + k * 5) < t * 0.95) continue;
          px(X, Y, t < 0.5 ? "y" : "p");
          if (t < 0.55) px(X, Y + 1, "y");
        }
      }
    }
    if (f >= HIT && f < HIT + 3) sparkle(tx - 2.5, ty - 3.4, 2.3, "y", "p");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    curBuf.set(baseBuf); curTag.set(baseTag);
    buf = curBuf; tg = curTag;
    post.length = 0;
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return orin_bell_hi;
},
function(){
const koro_censer_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = b[i - 1] || b[i + 1] || b[i - S] || b[i + S];
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#10242a", b: "#223f48", c: "#366268", d: "#58908c", e: "#90c2b0", f: "#d2f0e2",
    g: "#684612", h: "#a8741f", i: "#e0a838", j: "#ffe27a",
    p: "#625e6c", q: "#8a8694", r: "#b2aebc", s: "#dad6e4",
    t: "#e8d6b0", u: "#c4a070", v: "#ff7a2a", w: "#ffd24a",
    y: "#f6faff", z: "#b4c4e0"
  });
  view(2.4, 1.6, 9.0);
  const N = 48;
  const STICKS = [[20, 1], [25, 2], [30, 0], [35, 3], [40, 1], [45, 2], [49, 0]];
  function statics() {
    tag(1);
    grain(0.06);
    tex((lx, ly) => (fbm(lx * 1.2, ly * 1.2) - 0.5) * 0.3);
    // 三本脚
    for (const [lx0, w] of [[17, 7], [44, 7]]) {
      shape(lx0, 48, lx0 + w, 61, (lx, ly, x, y) => {
        const t = (lx - lx0) / w, taper = (ly - 48) / 13;
        if (lx < lx0 + taper * 1.5 || lx > lx0 + w - taper * 1.5) return null;
        return RP("abcde", tv(1 - Math.abs(t - 0.3) * 1.5, lx, ly, x, y), x, y);
      });
      ell(lx0 + w / 2, 60, w / 2 + 0.6, 1.7, "bcd");
    }
    shape(31, 50, 38, 61, (lx, ly, x, y) => RP("abcd", tv(1 - Math.abs((lx - 31) / 7 - 0.3) * 1.5, lx, ly, x, y), x, y));
    // 丸い胴（古い青銅）
    shape(10, 32, 58, 57, (lx, ly, x, y) => {
      const nx = (lx - 34) / 23, ny = (ly - 38) / 17, d = nx * nx + ny * ny;
      if (ly < 33 || d >= 1) return null;
      const v = -0.5 * nx - 0.45 * ny + 0.8 * Math.sqrt(1 - d);
      return RP("abcdef", tv(v - 0.06, lx, ly, x, y), x, y);
    });
    tex(null);
    // 緑青のまだら
    shape(10, 34, 58, 56, (lx, ly, x, y) => {
      const n = fbm(lx * 1.0 + 2, ly * 0.9);
      return n > 0.66 ? RP("de", 0.35 + (n - 0.66) * 2, x, y) : null;
    }, [1]);
    // 金の帯と模様
    seg(13.4, 44, 54.6, 44, 0.45, 0.45, "ghi", [1]);
    seg(13.8, 46.2, 54.2, 46.2, 0.35, 0.35, "ghi", [1]);
    for (let k = 0; k < 9; k++) {
      const x = 17 + k * 4.5;
      ell(x, 40.6, 1.55, 2.1, "ghij", [1]);
      seg(x, 38.6, x, 42.6, 0.15, 0.15, "g", [1]);
    }
    // 縁の鍔
    ell(34, 33, 25, 6.3, "bcdefef");
    seg(11, 33.5, 20, 37, 0.2, 0.2, "f", [1]);
    // 灰
    tag(2);
    ellf(34, 33, 21.4, 4.7, (nx, ny, d, x, y, lx, ly) => {
      const rake = Math.sin(Math.sqrt(d) * 20) * 0.07;
      const v = 0.45 + (-ny) * 0.12 + rake + (hs(x, y) - 0.5) * 0.18 + (d > 0.8 ? -0.1 : 0);
      return RP("pqrs", cl(v, 0, 1), x, y);
    });
    // 左右の耳（輪）
    tag(1);
    for (const sx of [-1, 1]) {
      const cx = 34 + sx * 25.6;
      ellf(cx, 37, 3.5, 4.7, (nx, ny, d, x, y) => d > 0.34 ? RP("bcde", 0.65 - nx * sx * 0.4 - ny * 0.2, x, y) : null);
    }
    // 線香
    for (const [x, o] of STICKS) {
      const top = 27 + (o % 2 ? 1 : 0);
      cyl(x, top, 2, 8, "tu");
      seg(x + 0.5, top - 0.6, x + 0.5, top + 0.2, 0.55, 0.55, "v");
    }
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    // 縁をなぞる光
    for (let k = 0; k < 2; k++) {
      const an = ((f + k * 24) % 48) / 48 * Math.PI * 2;
      if (Math.sin(an) > 0.1) {
        const X = w2x(34 + Math.cos(an) * 24.6), Y = w2y(33 + Math.sin(an) * 6.1);
        px(X, Y, "f"); px(X + 1, Y, "f"); px(X - 1, Y, "e"); px(X + 2, Y, "e"); px(X, Y + 1, "e");
      }
    }
    // 線香の火種
    for (const [x, o] of STICKS) {
      const top = 27 + (o % 2 ? 1 : 0);
      const X = w2x(x + 0.5), Y = w2y(top - 0.7);
      px(X, Y, f % 6 < 3 ? "w" : "v"); px(X + 1, Y, "v"); px(X, Y - 1, f % 6 < 3 ? "v" : "w");
    }
    // 立ち昇る煙
    for (const [x, o] of STICKS) {
      const top = 25.5 + (o % 2 ? 1 : 0), sh = o * 7;
      for (let k = 0; k < 21; k += 0.28) {
        const y = top - k;
        if (y < 4) break;
        const amp = 0.7 + k * 0.13;
        const xx = x + 0.5 + Math.sin(k * 0.3 - ph * 2 + sh) * amp;
        const X = Math.round(w2x(xx)), Y = Math.round(w2y(y));
        if (k > 11 && hs(X + o, Y + f) > 1.05 - (1 - k / 21) * 1.1 + 0.25) continue;
        const c = k < 10 ? "y" : "z";
        px(X, Y, c);
        if (k < 14) px(X + 1, Y, c);
        if (k > 3 && k < 12 && hs(X, Y) > 0.5) px(X + 2, Y, "z");
      }
    }
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    curBuf.set(baseBuf); curTag.set(baseTag);
    buf = curBuf; tg = curTag;
    post.length = 0;
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return koro_censer_hi;
},
function(){
const shinto_gohei_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#b4a284", b: "#dccdb0", c: "#f4ead2", d: "#fffaf0",
    m: "#8896ba", n: "#b6c2dc", o: "#e2e8f5", p: "#ffffff", q: "#6c7ca2",
    g: "#8a5a20", h: "#e0a838", i: "#ffe27a"
  });
  view(2.4, 6.0, 6.0);
  const N = 48;
  function statics() {}
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.18 * Math.sin(ph), om = 0.18 * Math.cos(ph);
    const PX = 34, PY = 59;
    const C = Math.cos(th), Sn = Math.sin(th);
    const T = (x, y) => [PX + (x - PX) * C - (y - PY) * Sn, PY + (x - PX) * Sn + (y - PY) * C];
    const ribbon = (p0, p1, lite) => {
      const h = 2.7, dxs = p1[0] - p0[0] || 1;
      poly([[p0[0], p0[1] - h], [p1[0], p1[1] - h], [p1[0], p1[1] + h], [p0[0], p0[1] + h]], (lx, ly, x, y) => {
        const t = cl((lx - p0[0]) / dxs, 0, 1);
        const yc = p0[1] + (p1[1] - p0[1]) * t, r = (ly - yc) / h;
        const fib = (vn(lx * 4.5, ly * 1.2) - 0.5) * 0.12;
        let v = lite ? 0.84 - t * 0.1 - r * 0.06 : 0.42 + t * 0.2 - r * 0.1;
        if (Math.abs(t - 0.5) > 0.46) v -= 0.14;
        if (r > 0.8) v -= 0.1;
        return RP("mnopp", cl(v + fib, 0, 1), x, y);
      });
    };
    // 棒（白木）
    tag(1);
    const bt = T(34, 6), bb = T(34, 59);
    const sx = (t) => bb[0] + (bt[0] - bb[0]) * t;
    seg(bb[0], bb[1], bt[0], bt[1], 2.5, 2.0, (lx, ly, x, y, t) => {
      const s = (lx - sx(t)) / 2.2;
      const v = 0.72 - s * 0.4 + (vn(lx * 4, ly * 0.45) - 0.5) * 0.22 + Math.sin(ly * 1.3 + lx * 6) * 0.03;
      return RP("abcd", cl(v, 0, 1), x, y);
    });
    ell(bt[0], bt[1] + 1, 2.7, 2.0, "abcd");
    // 折り紙（ジグザグに折られて垂れる和紙）
    tag(2);
    const strip = (side, y0, n, flip) => {
      const cx = 34 + side * 11;
      const pts = [];
      for (let k = 0; k <= n; k++) {
        const lag = om * (k * 6.4 + 6) * 0.5 * side;
        pts.push(T(cx + (k % 2 ? 5.2 : -5.2) + lag, y0 + 3 + k * 6.4));
      }
      const top = T(34, y0), tp = T(cx - 5.2, y0 + 3);
      seg(top[0], top[1], tp[0], tp[1], 1.7, 1.7, (lx, ly, x, y, t) => RP("nopp", 0.62 + (0.5 - t) * 0.2 + (vn(lx * 4, ly * 4) - 0.5) * 0.1, x, y));
      let prev = tp;
      for (let k = 1; k <= n; k++) {
        const cur = pts[k];
        ribbon(prev, cur, (k + flip) % 2 === 0);
        prev = cur;
      }
    };
    for (const side of [-1, 1]) {
      strip(side, 10, 4, side < 0 ? 0 : 1);
      strip(side, 41, 2, side < 0 ? 1 : 0);
    }
    // 棒の中央を手前に
    tag(1);
    const cb = T(34, 10), cc = T(34, 59);
    seg(cc[0], cc[1], cb[0], cb[1], 1.15, 0.95, (lx, ly, x, y, t) => RP("abcd", 0.85 - (lx - (cc[0] + (cb[0] - cc[0]) * t)) * 0.5 + (vn(lx * 4, ly * 0.45) - 0.5) * 0.15, x, y));
    // 結びの金の紐
    for (const yy of [9, 40]) {
      const e = T(34, yy);
      seg(e[0] - 3.6, e[1] + 0.6, e[0] + 3.6, e[1] + 0.6, 1.0, 1.0, "ghi");
      seg(e[0] - 3.4, e[1] + 0.2, e[0] + 3.4, e[1] + 0.2, 0.25, 0.25, "i");
    }
    // 和紙のきらめき
    if (f % 8 < 2) {
      const gl = T(34 + (f % 16 < 8 ? -9 : 9), 20 + (f % 24));
      sparkle(gl[0], gl[1], 1.6, "p", "p");
    }
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return shinto_gohei_hi;
},
function(){
const lucky_mallet_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    a: "#52080f", b: "#861020", c: "#bc1a2c", d: "#e83040", e: "#ff6c5c", f: "#ffc2ae",
    g: "#86500e", h: "#cc8a1c", i: "#ffcb3d", j: "#fff2a0",
    m: "#58300f", n: "#865028", o: "#bc7c3e", p: "#e8ac6c",
    r: "#d02432", w: "#fffbd0"
  });
  view(2.3, 4.0, 8.0);
  const N = 48;
  function ease(t) { return t * t * (3 - 2 * t); }
  function statics() {}
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    let a, dy = 0;
    if (f < 6) { a = 0.6; }
    else if (f < 12) { const t = ease((f - 6) / 6); a = 0.6 + 0.28 * t; dy = -2 * t; }
    else if (f < 16) { const t = (f - 12) / 4; a = 0.88 - 0.58 * t * t; dy = -2 + 2 * t; }
    else if (f < 18) { a = 0.3; dy = 1; }
    else if (f < 26) { const t = ease((f - 18) / 8); a = 0.3 + 0.34 * t; dy = 1 - t; }
    else if (f < 32) { const t = (f - 26) / 6; a = 0.64 - 0.04 * Math.sin(t * Math.PI * 2); }
    else a = 0.6;
    dy -= 2;
    xf(a, 32, 36, 0, dy);
    // 柄（木）
    tag(1);
    shape(29, 28, 39, 54, (lx, ly, x, y) => {
      const w = 3.3 - (ly - 29) * 0.02, dx = lx - 34;
      if (Math.abs(dx) > w + 0.4) return null;
      const t = (dx + w) / (2 * w);
      const v = 1 - Math.abs(t - 0.3) * 1.5 + (vn(lx * 1.5, ly * 0.4) - 0.5) * 0.2 + Math.sin(ly * 0.9 + lx * 2) * 0.03;
      return RP("mnop", cl(v, 0, 1), x, y);
    });
    for (const yy of [38, 46]) rect(30, yy, 8, 1, "m");
    // 柄尻の金の飾り
    cyl(30, 50, 8, 3, "ghij");
    cyl(31, 52, 6, 1.4, "ghi");
    // 槌頭（赤い漆）
    tag(2);
    shape(15, 9.5, 53, 30.5, (lx, ly, x, y) => {
      const sag = ((lx - 34) / 19) ** 2;
      const top = 10 + sag * 1.4, bot = 30 - sag * 1.4;
      if (ly < top || ly > bot) return null;
      const nx = (lx - 34) / 19;
      if (Math.abs(nx) > 0.97 + (1 - Math.abs((ly - 20) / 10.5)) * 0.03) return null;
      const t = (ly - top) / (bot - top);
      let v = 1.0 - t * 1.0 - Math.abs(nx) * 0.1 + (t > 0.86 ? 0.12 : 0);
      if (t < 0.16 && Math.abs(nx) < 0.6) v += 0.08;
      return RP("abcdef", cl(v, 0, 1), x, y);
    });
    // 漆のつや
    seg(22, 13.6, 42, 13.2, 0.7, 0.5, "f", [2]);
    seg(25, 15.6, 37, 15.4, 0.35, 0.25, "e", [2]);
    seg(21, 27.4, 40, 27.6, 0.35, 0.3, "d", [2]);
    // 金の輪
    for (const bx of [21, 45]) {
      shape(bx - 1.2, 9.5, bx + 1.6, 30.5, (lx, ly, x, y) => {
        const sag = ((bx - 34) / 19) ** 2;
        if (ly < 10 + sag * 1.4 || ly > 30 - sag * 1.4) return null;
        const t = (ly - 10) / 20;
        return RP("ghij", cl(0.95 - t * 0.9 + ((lx - bx) < 0.2 ? 0.1 : -0.12), 0, 1), x, y);
      }, [2]);
    }
    // 端面（左右の丸い面）
    ellf(16.8, 20, 3.4, 8.8, (nx, ny, d, x, y) => d > 0.78 ? RP("ab", 0.45, x, y) : RP("bcde", 0.35 - nx * 0.15 - ny * 0.3, x, y));
    ellf(51.2, 20, 3.4, 8.8, (nx, ny, d, x, y) => d > 0.78 ? "a" : RP("abc", 0.35 - ny * 0.25, x, y));
    // 金の巴模様（三つ巴）
    ell(34, 20.5, 6.6, 6.6, "ghij");
    ellf(34, 20.5, 5.6, 5.6, (nx, ny, d, x, y, lx, ly) => RP("abcd", 0.35 + (-nx - ny) * 0.2, x, y));
    ellf(34, 20.5, 5.4, 5.4, (nx, ny, d, x, y) => {
      const r = Math.sqrt(d), an = Math.atan2(ny, nx) + r * 2.2;
      const ph3 = ((an / (Math.PI * 2)) * 3 % 1 + 1) % 1;
      if (r < 0.62 && ph3 < 0.5 && r > 0.12) return RP("ghij", 0.78 - r * 0.3 + (-nx - ny) * 0.12, x, y);
      if (r < 0.2) return RP("ghij", 0.8 - r, x, y);
      return null;
    });
    // 房ひも（重力方向に揺れる）
    xf(0, 0, 0, 0, 0);
    const ex = 32 + 2 * Math.cos(a) - 17 * Math.sin(a), ey = 36 + 2 * Math.sin(a) + 17 * Math.cos(a) + dy;
    const sx = Math.sin(ph * 2) * 1.4 + Math.sin(a) * -2;
    tag(3);
    seg(ex, ey, ex + sx * 0.5, ey + 4, 0.65, 0.65, "bcd");
    seg(ex + sx * 0.5, ey + 3, ex + sx, ey + 9, 2.0, 1.5, (lx, ly, x, y, t) => {
      const cxl = ex + sx * (0.5 + t * 0.5);
      const strand = Math.sin((lx - cxl) * 5.5) * 0.06;
      return RP("abcde", cl(0.55 + (cxl - lx) * 0.18 + strand + (hs(x, y) - 0.5) * 0.08, 0, 1), x, y);
    });
    cyl(ex + sx * 0.5 - 2, ey + 3, 4, 1.8, "ghij");
    // きらめく金の星粒（三つ）
    if (f >= 14 && f < 34) {
      const t = f - 14;
      const rev = [[0, -4], [-6, 3], [5, 5]];
      const cxp = 32 + 21 * Math.cos(0.3) + 16 * Math.sin(0.3), cyp = 36 + 21 * Math.sin(0.3) - 16 * Math.cos(0.3);
      for (let k = 0; k < 3; k++) {
        const tk = t - k * 3;
        if (tk < 0 || tk > 12) continue;
        const rise = Math.sin(tk / 12 * Math.PI) * 5;
        sparkle(cxp + 1 + rev[k][0] * 0.8, cyp - 3 + rev[k][1] * 0.9 - rise, tk > 3 && tk < 9 ? 2.4 : 1.4, "w", "j");
      }
    }
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return lucky_mallet_hi;
},
function(){
const kadomatsu_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    e: "#1a5226", f: "#2e8a3c", g: "#58bc54", h: "#a8e878", G: "#0e3318", I: "#eefbd0",
    i: "#0e3a22", j: "#1c6a32", k: "#2c8038", l: "#58b44a",
    a: "#7a5416", b: "#a87a22", c: "#d4a640", d: "#f4d67c", r: "#4a3310", s: "#8a6a30",
    t: "#5e3418", u: "#8a5230", v: "#d02a3a", w: "#ff6a78", x: "#fff0f0", y: "#ffd24a", W: "#ffffff",
    q: "#9a1428"
  });
  view(2.1, 10.9, 13.0);
  const N = 48;
  const D = Math.PI / 180;
  const CL = [
    [34, 17, [200, 222, 244, 266, 288, 310, 332, 352, 180], 9.8, 0],
    [19, 36, [160, 185, 210, 235, 262, 285], 11.2, 2],
    [49, 36, [255, 280, 305, 330, 355, 20], 11.2, 4]
  ];
  function backs(f) {
    const ph = f * Math.PI * 2 / N;
    tag(250);
    for (const [cx, cy, angs, len, id] of CL) {
      angs.forEach((an0, n) => {
        for (let m = 0; m < 6; m++) {
          const an = an0 * D + (m - 2.5) * 0.075;
          const L = (len + (n % 3) * 1.6) * (0.82 + hs(n * 7 + id, m) * 0.36);
          const sw = Math.sin(ph + n * 0.7 + id + m * 0.3) * 1.1;
          const ex = cx + Math.cos(an) * L + sw, ey = cy + Math.sin(an) * L + sw * 0.3;
          thin(cx, cy, ex, ey, 2, (t) => t < 0.3 ? "i" : t < 0.62 ? "j" : t < 0.88 ? "k" : "l");
        }
      });
    }
  }
  function statics() {
    // 竹三本（斜め切り）
    tag(1);
    const bam = (x0, w, top, slope) => {
      tex((lx, ly) => (vn(lx * 0.8, ly * 0.2) - 0.5) * 0.12 + Math.sin(lx * 1.6) * 0.02);
      cyl(x0, top + slope, w, 50 - top - slope, "efgh");
      tex(null);
      const mid = x0 + (w - 1) / 2;
      for (let ny = top + slope + 11; ny < 46; ny += 12) {
        rect(x0, ny, w, 1, "G");
        cyl(x0, ny + 1, w, 1.3, "fgh");
        seg(x0, ny + 2.4, x0 + w - 1, ny + 2.4, 0.2, 0.2, "e", [1]);
      }
      // 斜めの切り口
      poly([[x0 - 0.4, top + slope], [x0 + w - 0.6, top], [x0 + w - 0.6, top + 2.4], [x0 - 0.4, top + slope + 2.4]], (lx, ly, x, y) => RP("fgh", 0.7 - (lx - x0) / w * 0.4 + (ly - top) * 0.02, x, y));
      ellf(mid, top + slope / 2 + 0.6, w / 2 - 0.1, 2.0 + slope * 0.15, (nx, ny, d, x, y) => d > 0.5 ? RP("hII", 0.4 + (-nx - ny) * 0.25, x, y) : RP("Gef", 0.25 + (d) * 0.2 - ny * 0.1, x, y));
    };
    bam(21, 8, 24, 5);
    bam(30, 9, 7, 5);
    bam(40, 8, 17, 5);
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    // 切り口のきらり
    const sp = [[34, 9], [25, 26], [43, 19]];
    const so = [4, 18, 32];
    sp.forEach((p, i) => {
      const t = (f - so[i] + 48) % 48;
      if (t < 5) sparkle(p[0], p[1] - 1, t < 3 ? 2.6 : 1.6, "W", "I");
    });
    // 赤い梅の枝
    const sw = Math.sin(ph) * 1.0;
    tag(3);
    seg(45, 45, 54 + sw, 34, 1.35, 0.85, "tu");
    seg(51, 38, 59 + sw, 33, 0.85, 0.5, "tu");
    seg(52, 36, 53 + sw, 26, 0.85, 0.5, "tu");
    const flower = (x, y) => {
      for (let k = 0; k < 5; k++) {
        const an = k / 5 * Math.PI * 2 - Math.PI / 2;
        ell(x + Math.cos(an) * 1.9, y + Math.sin(an) * 1.9, 1.75, 1.75, "qvwx");
      }
      ell(x, y, 1.3, 1.3, "qvv");
      for (let k = 0; k < 5; k++) {
        const an = k / 5 * Math.PI * 2;
        seg(x, y, x + Math.cos(an) * 1.0, y + Math.sin(an) * 1.0, 0.18, 0.18, "y");
      }
    };
    flower(59 + sw, 32); flower(53 + sw, 25); flower(48 + sw, 31);
    ell(57 + sw, 39, 1.6, 1.6, "qvw");
    seg(57 + sw, 37.6, 55.4, 38.2, 0.3, 0.3, "u");
  }
  function fronts() {
    // わら菰
    tag(4);
    shape(14, 41, 54, 63, (lx, ly, x, y) => {
      const nx = (lx - 34) / 20;
      if (ly < 44.5 && Math.abs(nx) > 0.96) return null;
      const bot = ly > 56 ? (ly - 56) / 5 : 0;
      if (ly > 60.8 || Math.abs(nx) > 1 - bot * bot * 0.35) return null;
      if (ly < 42) return null;
      const t = (lx - 14) / 40;
      const strand = Math.floor(lx * 2.6);
      let v = 1.0 - Math.abs(t - 0.32) * 1.35;
      v += (hs(strand, 3) - 0.5) * 0.2 + (vn(lx * 2, ly * 0.4 + strand) - 0.5) * 0.16;
      if (((lx * 2.6) % 1) < 0.14) v -= 0.14;
      return RP("rabcd", cl(v, 0, 1), x, y);
    });
    ell(34, 42, 20, 3, "bcdd");
    seg(15, 43, 53, 43, 0.4, 0.4, "d", [4]);
    // 縄の帯
    for (const yy of [46, 51, 56]) {
      shape(14, yy, 54, yy + 2.2, (lx, ly, x, y) => {
        const nx = (lx - 34) / 20;
        if (Math.abs(nx) > 1 - Math.max(0, (ly - 56) / 5) * 0.2) return null;
        const tw = Math.sin((lx * 3.1 + (ly - yy) * 2.6)) > 0;
        const lit = ly - yy < 0.9;
        return tw ? (lit ? "s" : "r") : (lit ? "b" : "s");
      });
    }
    // 藁の端のほつれ
    for (let k = 0; k < 16; k++) {
      const x = 16.5 + k * 2.2;
      const dx = (k % 3 - 1) * 0.9;
      thin(x, 60, x + dx, 62.6 + (k % 2) * 0.8, 2, (t) => t < 0.5 ? "c" : "b");
    }
    // 赤い飾り紐と結び
    tag(5);
    seg(24, 49.2, 44, 49.2, 0.5, 0.5, "qvw", [4]);
    ell(34, 49, 3.2, 2.5, "qvwx");
    ell(34, 49, 1.0, 1.0, "q");
    seg(32, 51, 29, 58, 0.85, 0.65, "qvw");
    seg(36, 51, 39.4, 58, 0.85, 0.65, "qvw");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return kadomatsu_hi;
},
function(){
const kagamimochi_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const NP = S * S;
  const baseBuf = new Uint32Array(NP), baseTag = new Uint8Array(NP);
  const frontBuf = new Uint32Array(NP);
  const curBuf = new Uint32Array(NP), curTag = new Uint8Array(NP);
  let buf = baseBuf, tg = baseTag;
  let K = 2.3, OX0 = 3.8, OY0 = 3.8;
  let TAG = 0, GRAIN = 0, TEX = null;
  const post = [];
  const PAL = {}, PRGB = {};
  const RAMPS = {};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(o) {
    for (const k in o) {
      PAL[k] = hex(o[k]);
      const n = parseInt(o[k].slice(1), 16);
      PRGB[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1 - 3) * 0.3 + vn(x * 4.3 - 7, y * 4.3 + 2) * 0.15; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(str, n) {
    const key = str + "/" + n;
    if (RAMPS[key]) return RAMPS[key];
    const m = str.length, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = m === 1 ? 0 : i / (n - 1) * (m - 1);
      const a = Math.min(m - 2 < 0 ? 0 : m - 2, Math.floor(p)), t = m === 1 ? 0 : p - a;
      const c0 = PRGB[str[a]], c1 = PRGB[str[Math.min(m - 1, a + 1)]];
      r[i] = rgb32(c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t);
    }
    RAMPS[key] = r;
    return r;
  }
  // 暗→明のパレット文字列から、段数の多いなめらかな階調＋ディザで色を選ぶ
  function RP(str, v, x, y, n) {
    n = n || 14;
    const r = mkRamp(str, n);
    let i = Math.floor(v * (n - 1) + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function col(c) { return typeof c === "string" ? PAL[c] : c; }
  function grain(g) { GRAIN = g; }
  function tex(fn) { TEX = fn; }
  function tag(t) { TAG = t; }
  function view(k, ox, oy) { K = k; OX0 = ox; OY0 = oy; }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function w2x(wx) { return (wx + 0.5) * K + OX0 - 0.5; }
  function w2y(wy) { return (wy + 0.5) * K + OY0 - 0.5; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(w2x(a - 0.5))), xb = Math.min(S - 2, Math.ceil(w2x(e + 0.5)));
    const ya = Math.max(1, Math.floor(w2y(b - 0.5))), yb = Math.min(S - 2, Math.ceil(w2y(f + 0.5)));
    const inv = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const wy = (y + 0.5 - OY0) * inv - 0.5;
      for (let x = xa; x <= xb; x++) {
        const wx = (x + 0.5 - OX0) * inv - 0.5;
        const dx = wx - OX - TX, dy = wy - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && over.indexOf(tg[i]) < 0) continue;
        const c = fn(lx, ly, x, y);
        if (c) { buf[i] = col(c); tg[i] = TAG; }
      }
    }
  }
  function tv(v, lx, ly, x, y) {
    if (GRAIN) v += (hs(x, y) - 0.5) * GRAIN;
    if (TEX) v += TEX(lx, ly, x, y);
    return v;
  }
  function dot(x, y, c) { shape(x - 0.5, y - 0.5, x + 0.5, y + 0.5, () => c); }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp.length === 1) return ramp;
      return RP(ramp, tv(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d), lx, ly, x, y), x, y);
    }, over);
  }
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y, lx, ly);
    }, over);
  }
  // 縦向きの円柱（左上から光）
  function cyl(x, y, w, h, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const t = (lx - x + 0.5) / w;
      return RP(ramp, tv(1 - Math.abs(t - 0.32) * 1.5, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  function rrect(x, y, w, h, r, ramp, over) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, x2, y2) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      return RP(ramp, tv(0.62 - 0.3 * nx - 0.36 * ny, lx, ly, x2, y2), x2, y2);
    }, over);
  }
  // 太さが変わる線／チューブ。c が文字列で2文字以上ならチューブ状に陰影、1文字ならベタ、関数ならそのまま
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    const px = -ddy / L, py = ddx / L;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ddx - lx, qy = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      const dd = qx * qx + qy * qy;
      if (dd > r * r) return null;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      if (c.length === 1) return c;
      const sn = (-(qx * px + qy * py)) / (r || 1);
      const lit = (-0.6 * px - 0.75 * py) * sn + 0.5 * Math.sqrt(Math.max(0, 1 - sn * sn));
      return RP(c, tv(0.18 + lit * 1.05, lx, ly, x, y), x, y);
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 輪郭の外側にも載るきらめき（ハイビット用の細い十字）
  function glint(x, y, c) { post.push([x, y, c, 0]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(w2x(x)), Y = Math.round(w2y(y)), L = Math.round(r * K * 0.9);
    post.push([X, Y, c2 || c, 1]);
    post.push([X + 1, Y, c2 || c, 1]); post.push([X, Y + 1, c2 || c, 1]); post.push([X + 1, Y + 1, c2 || c, 1]);
    for (let k = 1; k <= L; k++) {
      const cc = k > L * 0.6 ? c : (c2 || c);
      post.push([X - k, Y, cc, 1]); post.push([X + 1 + k, Y, cc, 1]);
      post.push([X, Y - k, cc, 1]); post.push([X, Y + 1 + k, cc, 1]);
    }
  }
  // 画面座標（ピクセル単位）の細かい点
  function px(X, Y, c) { post.push([Math.round(X), Math.round(Y), c, 1]); }

  // 事前に描いておいた部品（レイヤー）を、ずらして重ねる
  function layer() { return { b: new Uint32Array(NP), t: new Uint8Array(NP), idx: null }; }
  function into(L) { if (L) { buf = L.b; tg = L.t; } else { buf = baseBuf; tg = baseTag; } }
  function blit(L, dx, dy) {
    if (!L.idx) { L.idx = []; for (let i = 0; i < NP; i++) if (L.b[i]) L.idx.push(i); }
    const ix = L.idx;
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], x = i % S + dx, y = ((i / S) | 0) + dy;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const j = y * S + x;
      curBuf[j] = L.b[i]; curTag[j] = L.t[i];
    }
  }

  // 細い線（針・煙・糸用）。wpx は画素幅（1か2）、c は色または fn(t,X,Y)
  function thin(x0, y0, x1, y1, wpx, c, over) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L * K * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const X = Math.round(w2x(x0 + (x1 - x0) * t) - (wpx > 1 ? 0.5 : 0)), Y = Math.round(w2y(y0 + (y1 - y0) * t) - (wpx > 1 ? 0.5 : 0));
      const cc = col(typeof c === "function" ? c(t, X, Y) : c);
      if (!cc) continue;
      for (let dy = 0; dy < wpx; dy++) for (let dx = 0; dx < wpx; dx++) {
        const xx = X + dx, yy = Y + dy;
        if (xx < 1 || yy < 1 || xx > S - 2 || yy > S - 2) continue;
        const j = yy * S + xx;
        if (over && over.indexOf(tg[j]) < 0) continue;
        buf[j] = cc; tg[j] = TAG;
      }
    }
  }

  function flush() {
    const b = curBuf;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = b[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          const n = (b[i - 1] && curTag[i - 1] !== 250) ? b[i - 1] : (b[i + 1] && curTag[i + 1] !== 250) ? b[i + 1] : (b[i - S] && curTag[i - S] !== 250) ? b[i - S] : (b[i + S] && curTag[i + S] !== 250) ? b[i + S] : 0;
          if (n) {
            const r = n & 255, g = (n >> 8) & 255, bl = (n >> 16) & 255;
            c = rgb32(r * 0.26 + 22, g * 0.2 + 12, bl * 0.26 + 30);
          }
        }
        out32[i] = c;
      }
    }
    for (const q of post) {
      let x = q[0], y = q[1];
      if (q[3] === 0) { x = Math.round(w2x(x)); y = Math.round(w2y(y)); }
      if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
      out32[y * S + x] = col(q[2]);
      if (q[3] === 0) { out32[y * S + x + 1] = col(q[2]); out32[(y + 1) * S + x] = col(q[2]); out32[(y + 1) * S + x + 1] = col(q[2]); }
    }
    ctx.putImageData(img, 0, 0);
  }

  pal({
    s: "#98a2c4", t: "#c4cde6", u: "#e6ecf8", v: "#fafcff", W: "#ffffff",
    m: "#a47436", n: "#d4a468", o: "#f0cc92", p: "#fce8c0", q: "#74502a",
    a: "#b04406", b: "#ec7612", c: "#ffa82c", d: "#ffdc88",
    e: "#1a5426", f: "#2e8a3c", g: "#58bc54", h: "#a8e878",
    y: "#e8e4ee", z: "#c4c8dc", x: "#8e94b4"
  });
  view(2.35, 4.0, 5.0);
  const N = 48;
  function statics() {
    // 三方（白木の台）
    tag(1);
    tex((lx, ly) => (vn(lx * 0.5, ly * 3) - 0.5) * 0.18);
    shape(12, 50, 56, 63, (lx, ly, x, y) => {
      if (ly < 51.5) return null;
      const t = (lx - 12) / 44;
      if (ly > 58.5 && (lx < 14.5 || lx > 53.5)) return null;
      if (ly > 60.8) return null;
      const dark = ly > 56 ? 0.28 : 0;
      return RP("mnop", tv(1.05 - Math.abs(t - 0.3) * 1.15 - dark, lx, ly, x, y), x, y);
    });
    tex(null);
    rect(12, 51, 45, 2, "p");
    rect(12, 53, 45, 1, "o");
    ellf(34, 58, 8.4, 3.0, (nx, ny, d, x, y) => ny < -0.1 ? "q" : RP("mn", 0.3 - ny * 0.2, x, y));
    seg(26, 58.4, 42, 58.4, 0.3, 0.3, "q");
    // 白い紙（四方に垂れる）
    tag(2);
    poly([[10, 47], [15, 44], [53, 44], [58, 47], [56, 51], [12, 51]], (lx, ly, x, y) => {
      const fold = (Math.round(lx) % 9 === 0) ? -0.12 : 0;
      return RP("tuvW", cl((ly < 46 ? 0.95 : ly > 49 ? 0.5 : 0.7) + fold + (vn(lx * 4, ly * 4) - 0.5) * 0.08, 0, 1), x, y);
    });
    poly([[10, 47], [12, 51], [14, 51], [13, 46]], (lx, ly, x, y) => RP("stu", 0.5, x, y));
    seg(14, 50, 54, 50, 0.35, 0.35, "t", [2]);
  }
  function dynamics(f) {
    const ph = f * Math.PI * 2 / N;
    const e = Math.sin(ph);
    const up = e > 0 ? e * 1.6 : 0;
    const sq = e < 0 ? -e : 0;
    const mochi = (nx, ny, d, x, y, lx, ly) => {
      const v = -0.5 * nx - 0.65 * ny + 0.72 * Math.sqrt(1 - d) + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.08 + (hs(x, y) - 0.5) * 0.06;
      return RP("sstuvW", cl(v, 0, 1), x, y);
    };
    tag(3);
    // 大きい餅
    const bw = 22 + sq * 1.4, bh = 10.5 - sq * 1.0;
    ellf(34, 43, bw, bh, mochi);
    // 小さい餅
    const cy2 = 29 - up + sq * 0.8, sw2 = 15 + sq * 1.0, sh2 = 9 - sq * 0.8;
    ellf(34, cy2 + 3, sw2 + 1.5, 4.6, (nx, ny, d, x, y) => ny > 0 ? RP("sst", 0.35 - ny * 0.1, x, y) : RP("stu", 0.5, x, y));
    ellf(34, cy2, sw2, sh2, mochi);
    // つや
    ell(22, 38.4, 4.8, 1.5, "W", [3]);
    ell(24.4, cy2 - 4.4, 3.6, 1.3, "W", [3]);
    // みかん
    const my = cy2 - 11;
    tag(4);
    ellf(34, my, 8.2, 7.0, (nx, ny, d, x, y, lx, ly) => {
      const v = -0.5 * nx - 0.6 * ny + 0.75 * Math.sqrt(1 - d) + (hs(x, y) > 0.82 ? -0.1 : 0) + (vn(lx * 3, ly * 3) - 0.5) * 0.08;
      return RP("abcd", cl(v, 0, 1), x, y);
    });
    ell(31.4, my - 2.7, 2.3, 1.5, "d", [4]);
    ellf(34, my - 6.4, 1.9, 1.3, (nx, ny, d, x, y) => RP("ef", 0.3 + (-ny) * 0.3, x, y));
    // 葉
    tag(5);
    poly([[34, my - 6], [41, my - 11.4], [43.4, my - 7], [37, my - 5]], (lx, ly, x, y) => RP("efg", 0.82 - Math.abs((ly - (my - 8.3)) - (lx - 38) * -0.7) * 0.18 - (lx > 40 ? 0.18 : 0), x, y));
    poly([[34, my - 6], [27.6, my - 11.4], [25.4, my - 7.5], [31, my - 5]], (lx, ly, x, y) => RP("efgh", 0.9 - (lx > 28.5 ? 0.35 : 0) + (lx < 28.5 ? 0.0 : 0), x, y));
    seg(34, my - 6, 41, my - 9.8, 0.2, 0.2, "e", [5]);
    seg(34, my - 6, 27.8, my - 9.8, 0.2, 0.2, "f", [5]);
    // みかんの光
    if (f > 8 && f < 15) sparkle(30, my - 3, f < 12 ? 2.4 : 1.4, "W", "d");
  }


  function reset() { TAG = 0; GRAIN = 0; TEX = null; xf(0, 0, 0, 0, 0); }
  reset();
  buf = baseBuf; tg = baseTag;
  statics();
  reset();
  const frontIdx = [];
  if (typeof fronts === "function") {
    buf = frontBuf; tg = new Uint8Array(NP);
    fronts();
    reset();
    for (let i = 0; i < NP; i++) if (frontBuf[i]) frontIdx.push(i);
  }

  const baseIdx = [];
  for (let i = 0; i < NP; i++) if (baseBuf[i]) baseIdx.push(i);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf = curBuf; tg = curTag;
    post.length = 0;
    if (typeof backs === "function") {
      curBuf.fill(0); curTag.fill(0);
      reset();
      backs(f);
      for (let k = 0; k < baseIdx.length; k++) { const i = baseIdx[k]; curBuf[i] = baseBuf[i]; curTag[i] = baseTag[i]; }
    } else {
      curBuf.set(baseBuf); curTag.set(baseTag);
    }
    reset();
    dynamics(f);
    for (let k = 0; k < frontIdx.length; k++) curBuf[frontIdx[k]] = frontBuf[frontIdx[k]];
    flush();
    return canvas;
  };
})();
return kagamimochi_hi;
}
]);
