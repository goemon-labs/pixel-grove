window.pixelBatch("3141-16bit",[
function(){
const stencil_ruler_16bit = (() => {
  // テンプレート定規
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    xf(-0.17 + 0.05 * Math.sin(ph), 34, 34, 0, 0);
    // プレート
    rr(8, 14, 60, 54, 4, (lx, ly) => (lx < 10.5 || ly < 16.5) ? "B" : (lx > 57.5 || ly > 51.5) ? "y" : "A");
    rr(10, 16, 58, 52, 3, (lx, ly) => (lx < 11.5 || ly < 17.5) ? "B" : (lx > 56.5 || ly > 50.5) ? "z" : "A");
    // 抜き穴の縁取り
    const hole = (cx, cy, r) => ell(cx, cy, r + 1.8, r + 1.8, "B");
    hole(21, 34, 8); hole(38, 25, 5); hole(38, 43, 3);
    poly([[47, 15], [58, 15], [52.5, 25]].map((p) => p), "B");
    rr(46, 33, 57, 47, 1, "B");
    // 抜き穴（透明）
    ell(21, 34, 8, 8, "!");
    ell(38, 25, 5, 5, "!");
    ell(38, 43, 3, 3, "!");
    poly([[49, 19], [56, 19], [52.5, 25]], "!");
    rr(48, 35, 55, 45, 0, "!");
    // 動く白い光
    const t = f / N * 110 - 25;
    band(8, 14, 60, 54, t, 5, "W", "AB");
    band(8, 14, 60, 54, t + 7, 2, "W", "AB");
    xf(0, 0, 0, 0, 0);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stencil_ruler_16bit;
},
function(){
const index_tabs_16bit = (() => {
  // インデックスシール
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  const COL = ["qrs", "CDE", "yzA", "tuv"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const a = Math.max(0, Math.sin(ph));
    const L = Math.round(a * 5);
    // 台紙
    rr(12, 9, 56, 63, 3, (lx, ly) => (lx > 53.5 || ly > 60.5) ? "m" : "o");
    rect(14, 11, 40, 1, "W");
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const x = 17 + c * 19, y = 14 + r * 12, w = 16, h = 10;
        const k = COL[r];
        if (r === 0 && c === 0) {
          // めくれたあとの台紙のあと
          rect(x, y, w, h, "m");
          rect(x, y, w, 1, "l");
          const p = [[x, y + 1 + (L ? 1 : 0)], [x + w - 1, y - L], [x + w - 1, y + h - 1 - Math.round(L * 0.5)], [x, y + h - 1]];
          rect(x + 4, y + h, w - 4, 1, "l", "o");
          poly(p, (lx, ly) => {
            if (lx > x + w - 2.5 || ly > y + h - 2.5 - L * 0.4) return k[0];
            if (ly < y + 2.5 - L * 0.9 || lx < x + 1.5) return k[2];
            return k[1];
          });
          if (L > 2) {
            poly([[x + w - 5, y - L + 1], [x + w - 1, y - L], [x + w - 1, y + 2]], "o");
          }
        } else {
          rr(x, y, x + w - 1, y + h - 1, 2, (lx, ly) => (lx > x + w - 2.5 || ly > y + h - 2.5) ? k[0] : (ly < y + 2.5 || lx < x + 1.5) ? k[2] : k[1]);
          rect(x + 2, y + 1, 3, 1, "W");
        }
      }
    }
    if (L >= 5) sparkle(52, 12, 2, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return index_tabs_16bit;
},
function(){
const sticker_sheet_16bit = (() => {
  // シールシート
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function star(cx, cy, R, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.46 : R, a = -Math.PI / 2 + i * Math.PI / 5;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    poly(p, c);
  }
  function heart(cx, cy, s, fn) {
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      const X = (lx - cx) / s, Y = -(ly - cy) / s + 0.2;
      const v = Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y;
      return v < 0 ? fn(lx, ly) : null;
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    xf(0.06 * Math.sin(ph), 34, 34, 0, 0);
    // 光沢台紙
    rr(10, 8, 58, 60, 4, (lx, ly) => (lx < 12.5 || ly < 10.5) ? "k" : (lx > 55.5 || ly > 57.5) ? "v" : "x");
    rr(12, 10, 56, 58, 3, (lx, ly) => ((lx + ly) % 14 < 2) ? "k" : (lx > 54.5 || ly > 55.5) ? "v" : "x");
    // 黄色い星
    star(26, 26, 14, "W");
    star(26, 26, 12, "E");
    star(26, 27, 9, "D");
    star(25, 25, 7, "E");
    rect(21, 21, 2, 2, "F");
    // 赤いハート
    heart(45, 24, 8.5, () => "W");
    heart(45, 24, 7.3, (lx, ly) => ly > 27 ? "q" : lx > 47 ? "r" : "r");
    heart(45, 23.5, 6, (lx, ly) => ly > 26 ? "r" : "s");
    rect(40, 19, 2, 2, "W");
    // 桃色のリボン
    const bx = 35, by = 47;
    poly([[bx - 2, by + 2], [bx - 8, by + 12], [bx - 3, by + 10], [bx, by + 4]], "W");
    poly([[bx + 2, by + 2], [bx + 8, by + 12], [bx + 3, by + 10], [bx, by + 4]], "W");
    ell(bx - 8, by, 9, 7, "W"); ell(bx + 8, by, 9, 7, "W");
    poly([[bx - 1, by + 2], [bx - 6, by + 11], [bx - 3, by + 9], [bx + 1, by + 3]], "J");
    poly([[bx + 1, by + 2], [bx + 6, by + 11], [bx + 3, by + 9], [bx - 1, by + 3]], "L");
    ell(bx - 8, by, 8, 6, "JJLLM");
    ell(bx + 8, by, 8, 6, "JJLLM");
    ell(bx, by, 3.2, 3.8, "JLLM");
    rect(bx - 8, by - 2, 2, 1, "W");
    // きらきら（順番に）
    const seq = Math.floor(f / N * 4), u = (f / N * 4) % 1;
    const r = Math.round(3 * Math.sin(u * Math.PI));
    const P = [tp(21, 21), tp(41, 19), tp(28, 46)][seq];
    xf(0, 0, 0, 0, 0);
    if (P && r >= 1) sparkle(P[0], P[1], r, "W", "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sticker_sheet_16bit;
},
function(){
const document_tray_16bit = (() => {
  // 書類トレー
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function tier(x0, Y) {
    // 内側（奥の壁）
    poly([[x0 + 3, Y], [x0 + 45, Y], [x0 + 48, Y + 12], [x0, Y + 12]], (lx, ly) => (ly < Y + 1.5) ? "k" : ((Math.round(lx) + Math.round(ly)) % 4 === 0 ? "i" : "j"));
    // 用紙の束（上面と手前の端）
    poly([[x0 + 7, Y + 4], [x0 + 41, Y + 4], [x0 + 44, Y + 12], [x0 + 4, Y + 12]], (lx, ly) => ly < Y + 5.5 ? "W" : ((lx * 5 + ly * 3) % 23 === 0 ? "m" : "o"));
    rect(x0 + 4, Y + 12, 41, 5, (lx, ly) => (ly - Y) % 2 === 0 ? "n" : "m");
    // 手前の壁（ワイヤー網）
    rect(x0, Y + 14, 49, 9, (lx, ly) => (ly < Y + 15.5) ? "k" : (ly > Y + 21.5) ? "h" : ((lx - x0) % 4 === 0 || ly === Math.round(Y + 18)) ? "i" : "j");
    // 縁の針金
    seg(x0 + 3, Y, x0, Y + 14, 0.8, 0.8, "k");
    seg(x0 + 45, Y, x0 + 48, Y + 14, 0.8, 0.8, "h");
    rect(x0 + 3, Y, 43, 1, "k");
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const a = (1 - Math.cos(ph)) / 2;
    const dx = -Math.round(2 * a), dy = Math.round(4 * a);
    // 脚と支柱
    rect(10, 46, 2, 14, "j"); rect(56, 46, 2, 14, "h");
    rect(10, 58, 49, 3, gy(58, 60, "jih"));
    // 下段
    tier(9, 38);
    // 上段（引き出される）
    tier(9 + dx, 10 + dy);
    if (a > 0.8) sparkle(14 + dx, 12 + dy, 2, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return document_tray_16bit;
},
function(){
const metal_bookend_16bit = (() => {
  // ブックエンド
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    // 底板の上面
    poly([[9, 52], [44, 52], [50, 61], [6, 61]], (lx, ly) => ly < 53.5 ? "X" : lx < 12 ? "X" : "V");
    rect(6, 61, 45, 3, (lx, ly) => ly < 61.5 ? "X" : ly > 62.5 ? "U" : "V");
    rect(5, 61, 1, 3, "V");
    // 縦板の側面
    poly([[44, 11], [50, 7], [50, 47], [44, 52]], "U");
    rect(45, 12, 1, 38, "V");
    // 縦板の上面
    poly([[10, 11], [44, 11], [50, 7], [16, 7]], (lx, ly) => ly < 8.5 ? "k" : "X");
    // 縦板の前面
    rect(10, 11, 35, 42, gx(10, 44, "XXVVVVVVUU"));
    rect(10, 11, 35, 2, "X");
    rect(10, 12, 35, 1, "k");
    rect(10, 52, 35, 1, "U");
    // 三本の細長い抜き
    for (const x of [18, 26, 34]) {
      rr(x, 17, x + 2, 41, 1, "!");
    }
    const t = f / N * 90 - 15;
    band(10, 11, 44, 52, t, 5, "W", "XV");
    band(10, 11, 44, 52, t + 7, 2, "k", "XV");
    if (f % N > 14 && f % N < 24) sparkle(10, 11, 3, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return metal_bookend_16bit;
},
function(){
const accordion_file_16bit = (() => {
  // 蛇腹ファイル
  const S = 68;
  const PAL = {
    1: "#cdb88c", 2: "#e6d5ad", 3: "#f4e8c8", 4: "#9c8660", K: "#251728", W: "#ffffff", a: "#4a2a14",
    b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3",
    i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0",
    x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429",
    E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0",
    M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f",
    T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  const TAB = ["qrs", "GHI", "CDE", "yzA", "tuv"];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const a = (1 - Math.cos(ph)) / 2;
    const e = Math.round(4 * a);
    // 色分け見出し（階段状）
    for (let i = 0; i < 5; i++) {
      const x = 9 + i * 10, y = 8 + i * 3;
      rr(x, y, x + 11, y + 26 + e, 2, (lx, ly) => (lx > x + 9.5) ? TAB[i][0] : (ly < y + 2.5 || lx < x + 1.5) ? TAB[i][2] : TAB[i][1]);
      rect(x + 2, y + 1, 4, 1, "W");
    }
    // ケース前面
    rr(8, 24 + e, 60, 52 + e, 3, (lx, ly) => (ly < 26.5 + e) ? "3" : (lx > 57.5) ? "1" : "2");
    rect(9, 25 + e, 50, 1, "W");
    // ラベル窓
    rr(24, 31 + e, 44, 42 + e, 1, "4");
    rr(25, 32 + e, 43, 41 + e, 1, "o");
    rect(25, 41 + e, 19, 1, "m");
    // 留めひも
    rect(32, 24 + e, 3, 28, "r"); rect(32, 24 + e, 1, 28, "s"); rect(34, 24 + e, 1, 28, "q");
    // 蛇腹（奥行き）
    const H = 5 + e;
    rect(9, 52 + e, 50, H, (lx, ly) => {
      const r = (ly - 52 - e) / H;
      const k = Math.floor((ly - 52 - e) / 2);
      return k % 2 === 0 ? "1" : "4";
    });
    rect(9, 52 + e + H - 1, 50, 1, "4");
    rect(8, 52 + e, 1, H, "4");
    rect(59, 52 + e, 1, H, "4");
    if (e >= 3) sparkle(60, 10, 2, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return accordion_file_16bit;
},
function(){
const chalk_box_16bit = (() => {
  // チョークの箱
  const S = 68;
  const PAL = {
    1: "#cdb88c", 2: "#e6d5ad", 3: "#f4e8c8", 4: "#9c8660", K: "#251728", W: "#ffffff", a: "#4a2a14",
    b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3",
    i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0",
    x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429",
    E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0",
    M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f",
    T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  const ROWS = [["W", "k", "j"], ["s", "r", "q"], ["F", "E", "D"], ["x", "v", "u"], ["W", "k", "j"]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 開いたふた（奥）
    poly([[14, 8], [54, 8], [59, 24], [9, 24]], (lx, ly) => (ly < 10.5) ? "3" : (lx < 12.5 || lx > 55) ? "1" : "2");
    poly([[18, 12], [50, 12], [54, 22], [14, 22]], "1");
    rect(16, 12, 36, 1, "4");
    // 箱の奥の壁と床
    rect(8, 24, 53, 5, (lx, ly) => ly < 25.5 ? "3" : "1");
    rect(9, 28, 51, 25, "4");
    rect(9, 28, 51, 1, "K");
    // チョーク（ぎっしり）
    const lens = [[10, 8, 13, 7, 12], [9, 12, 10, 13, 8], [11, 9, 12, 11, 7], [8, 13, 9, 10, 11], [12, 10, 8, 12, 9]];
    for (let r = 0; r < 5; r++) {
      let x = 10;
      const cc = ROWS[r];
      for (let k = 0; k < 5; k++) {
        const L = lens[r][k];
        if (x + L > 59) break;
        let y = 30 + r * 4.5, dy = Math.round(0.7 * Math.sin(ph + r * 1.3 + k * 0.8));
        // 一本だけふわりと浮く
        if (r === 0 && k === 1) dy -= Math.round(3 * Math.max(0, Math.sin(ph)));
        const yy = Math.round(y) + dy;
        rr(x, yy, x + L - 2, yy + 3, 1, (lx, ly) => ly < yy + 0.5 ? cc[0] : ly > yy + 2.5 ? cc[2] : cc[1]);
        rect(x + L - 2, yy + 1, 1, 2, "W");
        rect(x + 1, yy, 2, 1, "W");
        x += L;
      }
    }
    // 手前の壁
    rect(8, 51, 53, 9, (lx, ly) => ly < 52.5 ? "3" : ly > 58.5 ? "4" : lx > 58 ? "1" : "2");
    rect(8, 52, 53, 1, "o");
    rect(10, 55, 49, 1, "1");
    // 粉
    const dust = [[16, 49], [27, 46], [41, 48], [52, 47], [34, 50]];
    dust.forEach((p, i) => { if ((f + i * 9) % 24 < 14) rect(p[0], p[1], 1, 1, "W"); });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chalk_box_16bit;
},
function(){
const open_textbook_16bit = (() => {
  // 開いた教科書
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 60;
  function rightTex(px, py) {
    // 右ページ（赤いグラフ風）: px 0..25, py 0..37
    if (px > 2.5 && px < 4 && py > 6 && py < 30) return "l";
    if (py > 29 && py < 31 && px > 2 && px < 24) return "l";
    const bars = [[5, 20, "r"], [10, 12, "q"], [15, 17, "r"], [20, 8, "s"]];
    for (const b of bars) if (px >= b[0] && px < b[0] + 4 && py < 29 && py >= b[1]) return px < b[0] + 1 ? "s" : b[2];
    if (py > 3 && py < 5 && px > 3 && px < 17) return "m";
    return null;
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 2.7 * Math.max(0, Math.sin(ph)) ** 0.9;
    // 表紙と厚み
    rr(5, 12, 63, 58, 3, (lx, ly) => ly > 56 ? "t" : ly > 53 ? "u" : "t");
    rect(6, 55, 56, 1, "v");
    rect(10, 51, 48, 4, (lx, ly) => (ly - 51) % 2 === 0 ? "n" : "m");
    // 左ページ（青い図形）
    rect(9, 14, 25, 37, (lx, ly) => lx > 30.5 ? "m" : "n");
    ell(20, 25, 6.5, 6.5, "tuvx");
    poly([[12, 44], [20, 33], [28, 44]], gx(12, 28, "tuuvv"));
    rect(26, 20, 6, 6, "u");
    rect(27, 21, 2, 2, "x");
    rect(14, 45, 14, 1, "x");
    // 右ページ（めくれる前の下の紙）
    rect(34, 14, 25, 37, (lx, ly) => lx < 36.5 ? "m" : "n");
    rr(41, 24, 52, 35, 2, "A");
    rr(42, 25, 51, 34, 1, "B");
    rect(41, 39, 12, 1, "z");
    // 製本の谷
    rect(33, 14, 2, 37, "l");
    // めくれるページ
    const w = 25 * Math.cos(th), s = Math.sin(th);
    const lift = Math.round(3 * s), lift2 = Math.round(1.5 * s);
    if (Math.abs(w) > 0.5) {
      const xE = 34 + w;
      const front = th < Math.PI / 2;
      poly([[34, 14], [xE, 14 - lift], [xE, 51 - lift2], [34, 51]], (lx, ly, x, y) => {
        const edge = Math.abs(lx - xE) < 1.2;
        if (front) {
          const px = (lx - 34) / Math.max(w, 0.1) * 25, py = ly - 14;
          const c = rightTex(px, py);
          if (c) return c;
          return edge ? "m" : "o";
        }
        return edge ? "l" : (ly > 48 ? "m" : "n");
      });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return open_textbook_16bit;
},
function(){
const music_notebook_16bit = (() => {
  // 五線譜ノート
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const a = Math.max(0, Math.sin(ph));
    const L = a * 5;
    // 折り返した表紙（左）
    rr(4, 16, 22, 58, 3, gy(16, 58, "EEDDC"));
    rect(5, 17, 1, 40, "F");
    // 背表紙・下の表紙
    rr(8, 13, 62, 58, 3, (lx, ly) => (lx > 59.5 || ly > 55.5) ? "C" : (ly < 15.5 || lx < 10.5) ? "F" : "E");
    // 紙面（列ごとに右端が浮く）
    const win = f / N * 70 - 10;
    for (let x = 12; x <= 58; x++) {
      const lift = Math.round(L * ease((x - 42) / 16));
      const top = 17 - lift, bot = 54 - lift;
      rect(x, top, 1, bot - top + 1, (lx, ly) => {
        const yy = ly + lift;
        if (x === 58) return "l";
        if (yy > 53.5) return "m";
        if (yy < 17.5) return "o";
        const near = Math.abs(lx - win) < 6;
        for (const s of [22, 40]) for (let k = 0; k < 5; k++) if (Math.round(yy) === s + k * 3) return near ? "v" : "i";
        if (near) return Math.abs(lx - win) < 3 ? "W" : "o";
        return lx < 14 ? "n" : "o";
      });
      // 浮いた部分の下の影
      if (lift > 0) rect(x, bot + 1, 1, Math.min(2, lift), "D", "EC");
    }
    // 左の五線の始まりの縦線と小さな括弧風の線
    rect(15, 22, 1, 13, "h", "mno");
    rect(15, 40, 1, 13, "h", "mno");
    if (L > 3.5) sparkle(61, 14 - Math.round(L * 0.5), 2, "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return music_notebook_16bit;
},
function(){
const hanamaru_paper_16bit = (() => {
  // 花丸の答案用紙
  const S = 68;
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a",
    f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0",
    m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62",
    t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a",
    B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a",
    I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const ALL = Object.keys(PAL).join("");
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c === "!" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 変換後の座標を返す
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  // 矩形（x, y, 幅, 高さ）
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸矩形（両端の座標を含む）
  function rr(x0, y0, x1, y1, r, c, over) {
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      const dx = lx - cx, dy = ly - cy;
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 縦・横・斜めのグラデーション関数
  function gy(y0, y1, ramp) {
    return (lx, ly) => { let k = Math.floor((ly - y0) / (y1 - y0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  function gx(x0, x1, ramp) {
    return (lx, ly) => { let k = Math.floor((lx - x0) / (x1 - x0 + 1) * ramp.length); return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k]; };
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 1ピクセル幅の直線
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  // 斜めの光の帯：既存の色（over）の上にだけ描く。t は帯の位置、w は幅
  function band(x0, y0, x1, y1, t, w, c, over) {
    shape(x0, y0, x1, y1, (lx, ly) => {
      const u = (lx - x0) + (ly - y0);
      return u >= t && u < t + w ? c : null;
    }, over || ALL);
  }
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  const tri = (ph) => Math.sin(ph);
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = (1 + Math.sin(ph - 1)) / 2;
    // 答案用紙
    rr(13, 6, 55, 62, 2, (lx, ly) => (lx > 52.5 || ly > 59.5) ? "m" : (lx < 14.5 || ly < 7.5) ? "W" : "o");
    for (let y = 13; y < 60; y += 5) rect(16, y, 36, 1, "x", "mo");
    rect(16, 9, 36, 1, "v", "mo");
    rect(19, 7, 1, 54, "M", "mo");
    // 赤い花丸
    const cx = 34, cy = 34;
    const pts = [], inner = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120 * Math.PI * 2;
      const r = 13 + 3.6 * Math.abs(Math.sin(4 * t)) ** 0.8;
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    for (let i = 0; i <= 90; i++) {
      const t = i / 90 * Math.PI * 3.2 - 0.6;
      const r = 8.6 - 5.2 * i / 90;
      inner.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    const strokes = [pts, inner];
    if (b > 0.45) {
      for (const s of strokes) for (let i = 0; i < s.length - 1; i++) seg(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], 2.4, 2.4, "M", "moxvM");
    }
    for (const s of strokes) {
      for (let i = 0; i < s.length - 1; i++) {
        seg(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], 1.6, 1.6, (lx, ly) => ((lx - cx) + (ly - cy)) < -4 ? (b > 0.6 ? "M" : "s") : ((lx - cx) + (ly - cy)) > 8 ? "q" : (b > 0.6 ? "s" : "r"));
      }
    }
    // 小さな赤い星粒
    const u = f / N;
    const r1 = Math.round(2 * Math.sin(clamp01((u - 0.1) / 0.4) * Math.PI));
    const r2 = Math.round(2 * Math.sin(clamp01((u - 0.5) / 0.4) * Math.PI));
    if (r1 >= 1) sparkle(46, 17, r1, "r", "s");
    if (r2 >= 1) sparkle(23, 52, r2, "r", "s");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hanamaru_paper_16bit;
}
]);
