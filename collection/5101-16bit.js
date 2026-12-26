window.pixelBatch("5101-16bit",[
function(){
const laryngoscope_16bit = (() => {
  const S = 68;
  const MX = -4, MY = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 円柱の陰影（horizontal が真なら横倒し）
  function cyl(x, y, w, h, ramp, horizontal) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  function spark(x, y, r, c, c2) {
    fx(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : c2 || c;
        dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
      }
      dot(x, y, c2 || c);
    });
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    // 開き角: 開いて点灯 → 折りたたむ → かちっと開く
    let a = 0;
    if (f >= 24 && f < 30) a = (f - 23) / 6;
    else if (f >= 30 && f < 39) a = 1;
    else if (f === 39) a = 0.7;
    else if (f === 40) a = 0.25;
    else if (f === 41) a = -0.09;
    const lit = f < 24 || f >= 42;
    // 持ち手
    part(() => {
      cyl(12, 22, 15, 38, "12345");
      for (let y = 30; y <= 52; y += 4) {
        rect(13, y, 13, 1, "2");
        rect(15, y + 1, 4, 1, "5");
      }
      cyl(10, 57, 19, 7, "12345");
      cyl(11, 22, 17, 5, "12345");
    });
    // 刃
    part(() => {
      xf(a * 0.98, 20, 18, 0, 0);
      poly([[20, 12], [38, 10], [50, 13], [58, 19], [64, 28], [60, 31], [53, 25], [44, 21], [32, 20], [20, 22]],
        (x, y) => y < 13.5 || (x > 46 && y < 0.62 * x - 16) ? "5" : y > 19 ? "2" : "4");
      seg(27, 15, 45, 16, 0.8, 0.8, "3");
      seg(45, 16, 58, 24, 0.8, 0.8, "3");
      seg(30, 22, 46, 24, 1.2, 1, "123");
      seg(46, 24, 57, 31, 1, 0.8, "123");
    });
    part(() => {
      xf(0, 0, 0, 0, 0);
      box(13, 11, 14, 12, "12345", 3);
      ell(20, 17, 3, 3, "1234");
      dot(19, 16, "5");
    });
    // 先端の灯
    xf(a * 0.98, 20, 18, 0, 0);
    part(() => {
      ell(47, 25, 2.6, 2.6, lit ? "pqq5" : "1123");
    });
    if (lit) {
      const r = (f >> 2) % 2;
      fx(() => {
        ell(47, 25, 1.2, 1.2, "5");
        for (const d of [[0.2, 1], [0.75, 0.75], [-0.4, 1], [1, 0.3]]) {
          const n = Math.hypot(d[0], d[1]), ux = d[0] / n, uy = d[1] / n;
          line(47 + ux * 6, 25 + uy * 6, 47 + ux * (10 + r * 3), 25 + uy * (10 + r * 3), "p");
          dot(47 + ux * 5, 25 + uy * 5, "q");
        }
      });
      spark(52, 36 + r, 2, "o", "q");
    }
    xf(0, 0, 0, 0, 0);
    if (f >= 41 && f < 45) {
      spark(33, 30, 3, "o", "p");
    }
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return laryngoscope_16bit;
},
function(){
const ambu_bag_16bit = (() => {
  const S = 76;
  const MX = 4, MY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 円柱の陰影（horizontal が真なら横倒し）
  function cyl(x, y, w, h, ramp, horizontal) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const t = f / 48 * Math.PI * 4;
    const sq = Math.max(0, Math.sin(t));
    const ry = 16 - 6 * sq, rx = 18 + 1.5 * sq;
    // 尾部の接続口
    part(() => {
      cyl(58, 22, 6, 12, "12345", true);
      cyl(62, 24, 4, 8, "xyyz", true);
    });
    // 袋
    part(() => {
      ell(44, 28, rx - 1, ry, "CDEE45");
      for (const k of [-0.45, 0.35]) {
        for (let y = -ry + 2; y <= ry - 2; y++) {
          const w = Math.sqrt(1 - (y * y) / (ry * ry));
          dot(44 + k * (rx - 1) * w, 28 + y, "D");
        }
      }
      ell(37, 28 - ry * 0.5, 4.5, ry * 0.18 + 0.6, "5");
      dot(32, 28 - ry * 0.15, "5");
      ell(53, 28 + ry * 0.55, 4, 1.2, "5");
    });
    // 弁（袋の口から下へ曲がる管）
    part(() => {
      cyl(14, 23, 9, 14, "12345");
      cyl(19, 23, 9, 10, "12345", true);
      cyl(25, 21, 5, 14, "xyyz", true);
      cyl(16, 17, 5, 7, "xyyz");
      cyl(12, 35, 13, 5, "xyzz");
    });
    // 三角の口当て
    part(() => {
      poly([[14, 40], [23, 40], [33, 53], [4, 53]], (x, y) => x < 15 && y > 44 ? "E" : x > 24 ? "C" : "D");
      seg(15, 42, 9, 50, 0.7, 0.7, "5");
    });
    part(() => {
      ell(18.5, 54, 15, 4.5, "ABCDE");
      ell(18.5, 53, 10, 1.8, "B");
    });
    // 空気の流れ
    if (sq > 0.15) {
      const p = ((f % 12) / 12);
      fx(() => {
        for (let k = 0; k < 3; k++) {
          const x = 10 + k * 8, y = 60 + p * 3 + (k === 1 ? 1 : 0);
          line(x, y, x - 2 + k * 2, y + 3, k === 1 ? "D" : "C");
          dot(x + 1, y, "E");
        }
        line(3, 59 + p * 2, 1, 63 + p * 2, "D");
        line(35, 58 + p * 2, 38, 62 + p * 2, "D");
      });
    }
    if (sq > 0.6) {
      fx(() => {
        for (const s of [-1, 1]) {
          const y = 28 + s * (ry + 4);
          line(39, y, 37, y + s * 3, "2");
          line(45, y, 45, y + s * 3, "2");
          line(51, y, 53, y + s * 3, "2");
        }
      });
    }
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ambu_bag_16bit;
},
function(){
const insulin_pump_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  function spark(x, y, r, c, c2) {
    fx(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : c2 || c;
        dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
      }
      dot(x, y, c2 || c);
    });
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const P = [[25, 20], [30, -1], [60, 6], [52, 42]];
    const bez = (t) => {
      const u = 1 - t;
      return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]);
    };
    // 管
    part(() => {
      for (let k = 0; k < 24; k++) {
        const a = bez(k / 24), b = bez((k + 1) / 24);
        seg(a[0], a[1], b[0], b[1], 1.5, 1.5, "E");
      }
    });
    // 管を進む液の粒
    for (let k = 0; k < 3; k++) {
      const p = bez(((f % 16) / 16 + k) / 3);
      ell(p[0], p[1], 1.4, 1.4, "C");
      dot(p[0], p[1] - 1, "D");
    }
    // 貼り付け部
    part(() => {
      ell(51, 47, 13, 11, "34455");
      ell(51, 47, 10, 8, "kllw");
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2;
        dot(51 + Math.cos(a) * 11.5, 47 + Math.sin(a) * 9.5, "3");
      }
    });
    part(() => {
      ell(52, 45, 5.5, 5, "ABCDE");
      box(49, 38, 7, 6, "12345", 2);
    });
    // 本体
    part(() => {
      box(5, 24, 36, 37, "ABBCD", 6);
      box(11, 18, 16, 8, "12345", 2);
    });
    part(() => {
      box(9, 28, 28, 19, "VVWWX", 2);
      rect(11, 30, 24, 15, "A");
    });
    const on = f % 16 < 10;
    // 雫の表示
    poly([[20, 32], [24.5, 39], [15.5, 39]], on ? "D" : "B");
    ell(20, 39.5, 4.6, 3.8, on ? "CDDE" : "BBBC");
    if (on) dot(18, 38, "5");
    for (let k = 0; k < 4; k++) {
      rect(28, 41 - k * 3, 5, 2, k <= (f >> 3) % 4 ? "I" : "G");
    }
    // ボタン
    for (let k = 0; k < 3; k++) {
      part(() => {
        ell(13 + k * 10, 54, 3.4, 3.2, k === 1 ? "mnopq" : "12345");
      });
    }
    spark(34, 26 + 0, f % 24 < 6 ? 2 : 1, "D", "5");
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return insulin_pump_16bit;
},
function(){
const blood_pack_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 円柱の陰影（horizontal が真なら横倒し）
  function cyl(x, y, w, h, ramp, horizontal) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  function spark(x, y, r, c, c2) {
    fx(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : c2 || c;
        dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
      }
      dot(x, y, c2 || c);
    });
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const th = 0.085 * Math.sin(ph);
    // 管（下側）
    const sx = -th * 46;
    part(() => {
      seg(34 + sx, 54, 34 + sx * 0.5, 58, 1.3, 1.3, "d");
      seg(34 + sx * 0.5, 58, 40, 62, 1.3, 1.3, "d");
      seg(40, 62, 50, 61, 1.3, 1.3, "d");
      seg(50, 61, 54, 55, 1.3, 1.3, "d");
    });
    part(() => {
      box(51, 50, 7, 6, "12345", 1);
    });
    xf(th, 34, 4, 0, 0);
    // つり輪
    part(() => {
      ell(34, 6, 3.5, 3.5, "12345");
      ell(34, 6, 1.4, 1.4, ".");
    });
    part(() => {
      box(27, 8, 15, 7, "23455", 2);
      rect(31, 10, 7, 2, "2");
    });
    // 袋
    part(() => {
      box(16, 13, 37, 30, "34455", 6);
      const wave = (x) => 18.5 + 1.2 * Math.sin(x * 0.35 + ph * 3);
      shape(18, 16, 50, 40, (x, y) => {
        const ex = Math.max(22 - x, x - 46, 0), ey = Math.max(y - 36, 0);
        if (ex * ex + ey * ey > 17 || y < wave(x)) return null;
        if (y < wave(x) + 1.3) return "e";
        if (x < 22) return "d";
        return x > 45 || y > 36 ? "a" : x > 40 || y > 32 ? "b" : "c";
      });
      seg(20, 20, 20, 33, 0.6, 0.6, "e");
      dot(20, 36, "T");
    });
    // 札
    part(() => {
      box(25, 23, 22, 15, "klwww", 1);
      poly([[30, 26], [33, 31], [27, 31]], "c");
      ell(30, 31.5, 3, 2.6, "bccd");
      for (let k = 0; k < 3; k++) rect(36, 27 + k * 3, k === 2 ? 5 : 8, 1, "2");
    });
    // 点滴の筒
    part(() => {
      cyl(31, 42, 7, 4, "12345");
      box(29, 45, 11, 11, "DEE55", 3);
      rect(31, 52, 7, 3, "c");
      rect(31, 52, 7, 1, "e");
    });
    const d = f % 16;
    if (d < 10) {
      const y = 46 + Math.min(5, d * d * 0.08 + d * 0.1);
      dot(34, y, "d"); dot(34, y + 1, "c"); dot(33, y + 1, "c");
    } else {
      dot(32, 51, "e"); dot(36, 51, "e");
    }
    xf(0, 0, 0, 0, 0);
    spark(12, 20, 1 + ((f >> 3) % 2), "E", "5");
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return blood_pack_16bit;
},
function(){
const pelvis_bone_16bit = (() => {
  const S = 70;
  const MX = 1, MY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  function spark(x, y, r, c, c2) {
    fx(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : c2 || c;
        dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
      }
      dot(x, y, c2 || c);
    });
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const L = [[5, 18], [8, 12], [15, 10], [23, 12], [28, 18], [29, 28], [23, 33], [23, 40], [28, 46], [34, 48], [34, 55], [29, 53], [26, 58], [19, 60], [13, 55], [13, 49], [17, 42], [11, 35], [6, 27]];
    const mirror = (p) => p.map((q) => [67 - q[0], q[1]]);
    for (const side of [0, 1]) {
      const m = (x) => side ? 67 - x : x;
      part(() => {
        poly(side ? mirror(L) : L, (x, y) => {
          const u = side ? 67 - x : x;
          if (y < 14 || (u < 10 && y < 26)) return "w";
          if (side ? u < 10 : u > 25 && y < 36) return "k";
          return y > 54 ? "k" : "l";
        });
        ell(m(16), 23, 6.5, 8, side ? "rkkl" : "kkll", "klw");
        seg(m(8), 15, m(15), 12.5, 0.8, 0.8, "w");
        seg(m(15), 12.5, m(24), 15.5, 0.8, 0.8, "w");
        seg(m(9), 20, m(19), 36, 0.7, 0.7, "w");
        ell(m(20.5), 51.5, 4.3, 3.6, ".");
      });
    }
    // 仙骨
    part(() => {
      poly([[24, 14], [43, 14], [41, 26], [36, 39], [33.5, 42], [31, 39], [26, 26]], (x, y) => x < 30 ? "w" : x > 38 ? "k" : "l");
      for (let k = 0; k < 4; k++) {
        const y = 19 + k * 5, dx = 4.5 - k * 0.8;
        ell(33.5 - dx, y, 1.3, 1.1, "r");
        ell(33.5 + dx, y, 1.3, 1.1, "r");
      }
      rect(29, 14, 10, 2, "w");
    });
    // 股関節
    const glow = Math.sin(ph * 2);
    for (const side of [0, 1]) {
      const x = side ? 52 : 15, on = side ? glow < 0 : glow >= 0;
      part(() => {
        ell(x, 43, 5.5, 5.5, "rkllw");
        ell(x, 43, 3, 3, on ? "opq5" : "rrkk");
      });
      if (on) spark(x, 43, 3 + (Math.abs(glow) > 0.7 ? 2 : 0), "p", "5");
    }
    // 輪郭を巡る光
    const path = L.slice(0, 7);
    const full = [[34, 14]].concat(mirror(path.slice().reverse()), mirror(L.slice(7).reverse()).reverse().reverse(), []);
    const ring = L.slice(0, 5).concat([[34, 13]], mirror(L.slice(0, 5)).reverse(), mirror(L.slice(5)), L.slice(5).reverse());
    const total = full.length ? ring.length : 0;
    for (let s = 0; s < 2; s++) {
      for (let k = 0; k < 4; k++) {
        const t = ((f / 48 + s / 2) * total - k * 0.35 + total) % total;
        const i = Math.floor(t), a = ring[i], b = ring[(i + 1) % total], u = t - i;
        const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        if (k === 0) spark(x, y, 2, "D", "5");
        else fx(() => dot(x, y, k < 3 ? "E" : "D"));
      }
    }
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pelvis_bone_16bit;
},
function(){
const mohawk_hair_16bit = (() => {
  const S = 72;
  const MX = -1, MY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  function spark(x, y, r, c, c2) {
    fx(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : c2 || c;
        dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
      }
      dot(x, y, c2 || c);
    });
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    // 首と肩
    part(() => {
      rect(28, 56, 12, 6, "t");
      box(19, 59, 30, 6, "VWXYZ", 3);
    });
    // 耳
    for (const x of [16, 52]) {
      part(() => {
        ell(x, 46, 4, 5, "stuv");
        ell(x, 46, 1.5, 2.5, "t");
      });
    }
    // 頭
    part(() => {
      ell(34, 44, 17.5, 18, "stuuvv");
      // 刈り込み
      shape(16, 26, 52, 42, (x, y, px, py) => {
        const nx = (x - 34) / 17.5, ny = (y - 44) / 18;
        if (nx * nx + ny * ny > 1 || y > 33 + Math.abs(x - 34) * 0.35 || Math.abs(x - 34) < 6) return null;
        return (px + py) % 2 ? "s" : "t";
      });
    });
    // 顔
    for (const x of [27, 41]) {
      ell(x, 45, 2.6, 3, "V");
      dot(x - 1, 44, "5"); dot(x - 1, 43, "5");
    }
    seg(22, 40, 30, 41.5, 0.8, 1.2, "M");
    seg(46, 40, 38, 41.5, 0.8, 1.2, "M");
    ell(22.5, 51, 2.5, 1.5, "S");
    ell(45.5, 51, 2.5, 1.5, "S");
    dot(34, 49, "s"); dot(34, 50, "s"); dot(33, 50, "s");
    poly([[28, 53], [40, 53], [37, 57], [31, 57]], "a");
    rect(29, 53, 11, 1, "5");
    // 扇状の髪（毛先が順にはねる）
    const order = [0, 6, 1, 5, 2, 4, 3];
    for (const i of order) {
      const d = i - 3;
      const t = ((f - i * 4 + 48) % 48);
      const hop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
      const a = d * 0.36;
      const len = 26 - Math.abs(d) * 1.2 + hop * 2.2;
      const bx = 34 + d * 2.2, by = 32 + Math.abs(d) * 0.8;
      const tx = bx + Math.sin(a) * len, ty = by - Math.cos(a) * len;
      const nx = Math.cos(a), ny = Math.sin(a);
      part(() => {
        poly([[bx - nx * 4.5, by - ny * 4.5], [(bx + tx) / 2 - nx * 3.8, (by + ty) / 2 - ny * 3.8], [tx + nx * hop * 2.5, ty + ny * hop * 2.5], [(bx + tx) / 2 + nx * 3.8, (by + ty) / 2 + ny * 3.8], [bx + nx * 4.5, by + ny * 4.5]],
          (x, y) => (x - bx) * nx + (y - by) * ny < 0 ? "O" : "N");
        seg(bx - nx * 2, by - ny * 2 - 3, (bx + tx) / 2 - nx * 1.5 + Math.sin(a) * 3, (by + ty) / 2 - ny * 1.5 - Math.cos(a) * 3, 0.7, 0.7, "P", "NO");
        if (hop > 0.4) line((bx + tx) / 2 - nx, (by + ty) / 2 - ny, tx - Math.sin(a) * 4, ty + Math.cos(a) * 4, "Q");
      });
      if (hop > 0.8) spark(tx + nx * 4, ty + ny * 4 + 2, 2, "Q", "5");
    }
    part(() => {
      ell(34, 32, 9.5, 4, "MNNO");
      seg(29, 31, 33, 29.5, 0.7, 0.7, "P");
    });
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mohawk_hair_16bit;
},
function(){
const yawn_mouth_16bit = (() => {
  const S = 72;
  const MX = 2, MY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    let o = 1;
    if (f >= 14 && f < 22) o = 1 - (f - 13) / 9 * 0.85;
    else if (f >= 22 && f < 36) o = 0.15;
    else if (f >= 36) o = 0.15 + (f - 35) / 13 * 0.85;
    // 顔
    part(() => {
      ell(31, 34, 27, 29, "stuuvvv");
    });
    ell(12, 34, 4.5, 2.5, "S");
    ell(50, 34, 4.5, 2.5, "S");
    // 閉じた目
    const lift = o > 0.6 ? 0 : 1;
    for (const s of [-1, 1]) {
      const cx = 31 + s * 12;
      seg(cx - s * 5, 21 + lift, cx, 23, 0.9, 1.1, "K");
      seg(cx, 23, cx + s * 5, 20 + lift, 1.1, 0.8, "K");
      seg(cx - s * 5, 15 - o * 2, cx + s * 4, 13 - o * 2 + lift, 1.2, 0.8, "g");
    }
    dot(30, 29, "s"); dot(31, 30, "s"); dot(32, 30, "s"); dot(33, 29, "s");
    // 口
    const rx = 8 + 8 * o, ry = 2.5 + 13 * o, cy = 36 + ry * 0.75;
    part(() => {
      ell(31, cy, rx + 1.5, ry + 1.5, "R");
      ell(31, cy, rx, ry, "a");
      if (o > 0.35) {
        ell(31, cy - ry * 0.18, rx * 0.55, ry * 0.45, "V", "a");
        ell(31, cy - ry * 0.45, 1.8, ry * 0.24, "cdde", "aV");
        ell(31, cy + ry * 0.62, rx * 0.72, ry * 0.42, "ccddeS", "aV");
        line(31, cy + ry * 0.4, 31, cy + ry * 0.85, "c");
      }
      shape(31 - rx, cy - ry, 31 + rx, cy + ry, (x, y) => {
        const nx = (x - 31) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 0.95) return null;
        const top = cy - ry * Math.sqrt(Math.max(0, 1 - nx * nx * 0.8));
        const bot = cy + ry * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        const gap = Math.round(x - 31) % 5 === 0;
        if (y < top + 1.5 + 2.5 * Math.min(1, o * 1.5)) return gap ? "3" : "5";
        if (y > bot - 2.8 && Math.abs(nx) > 0.35 && o > 0.35) return gap ? "3" : "4";
        return null;
      });
    });
    // 涙
    const drop = Math.max(0, o - 0.3);
    if (drop > 0) {
      for (const s of [-1, 1]) {
        const x = 31 + s * 19, y = 23 + (f % 12) * 0.15;
        part(() => {
          poly([[x, y - 1], [x + 2.5, y + 4], [x - 2.5, y + 4]], "D");
          ell(x, y + 4, 2.6, 2.4, "CDE5");
        });
      }
    }
    // 息の雲
    if (f >= 18 && f < 36) {
      const t = (f - 18) / 18;
      const x = 51 + t * 6, y = 46 - t * 16, r = 3 + Math.sin(t * Math.PI) * 2;
      part(() => {
        ell(x, y, r, r * 0.85, "3455");
        ell(x + r * 0.9, y - r * 0.4, r * 0.75, r * 0.65, "3455");
        ell(x - r * 0.6, y + r * 0.6, r * 0.55, r * 0.5, "3455");
      });
    }
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return yawn_mouth_16bit;
},
function(){
const pinched_fingers_16bit = (() => {
  const S = 74;
  const MX = 2, MY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const s = Math.sin(f / 48 * Math.PI * 8);
    const dy = Math.round(-3 * s);
    // 袖
    part(() => {
      poly([[24, 55], [46, 55], [49, 64], [21, 64]], (x) => x < 28 ? "C" : x > 42 ? "A" : "B");
      box(22, 52 + Math.round(dy * 0.4), 27, 6, "34455", 2);
    });
    xf(0, 0, 0, 0, dy);
    // 手首と手のひら
    part(() => {
      poly([[26, 44], [45, 44], [43, 55], [27, 55]], (x) => x < 31 ? "u" : x > 40 ? "t" : "u");
    });
    part(() => {
      ell(35, 40, 14, 11, "stuuv");
    });
    const finger = (a, b, c, r) => {
      part(() => {
        seg(a[0], a[1], b[0], b[1], r + 0.8, r + 0.2, "tuv");
        seg(b[0], b[1], c[0], c[1], r + 0.2, r - 1, "tuv");
        ell(b[0] - 1, b[1] - 1, 1.2, 1.2, "v");
      });
    };
    finger([45, 40], [46, 25], [39, 14], 3.3);
    finger([41, 36], [42, 20], [37, 9], 3.6);
    finger([25, 37], [24, 21], [30, 9], 3.8);
    finger([33, 35], [33, 18], [34, 7], 3.8);
    // 爪
    for (const n of [[34, 7.5], [30, 9.5], [37.5, 10]]) ell(n[0], n[1], 1.7, 2.1, "STTw");
    finger([24, 46], [17, 33], [28, 17], 4.2);
    ell(27, 18, 1.8, 2.4, "STTw");
    seg(29, 44, 37, 46, 0.6, 0.6, "t");
    xf(0, 0, 0, 0, 0);
    // 動きの線
    const big = Math.abs(s) > 0.4;
    fx(() => {
      for (const sd of [-1, 1]) {
        const x = 34 + sd * 23;
        const off = s > 0 ? 3 : -3;
        line(x, 20 + off, x + sd * 3, 25 + off, "2");
        line(x + sd * 3, 25 + off, x + sd * 3, 31 + off, "2");
        if (big) {
          line(x + sd * 6, 18 + off, x + sd * 8, 23 + off, "3");
          line(x - sd * 2, 36 + off, x + sd * 2, 40 + off, "3");
        }
      }
      line(15, 10 - dy, 19, 14 - dy, "o");
      line(52, 8 - dy, 48, 13 - dy, "o");
    });
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pinched_fingers_16bit;
},
function(){
const wimshurst_machine_16bit = (() => {
  const S = 72;
  const MX = 2, MY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  function spark(x, y, r, c, c2) {
    fx(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : c2 || c;
        dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
      }
      dot(x, y, c2 || c);
    });
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const spin = f / 48 * Math.PI * 2;
    // 台
    part(() => {
      box(6, 56, 56, 8, "fghij", 2);
      rect(10, 60, 48, 1, "g");
    });
    part(() => {
      box(18, 40, 6, 17, "fghij", 1);
      box(44, 40, 6, 17, "fghij", 1);
    });
    const disc = (cx, cy, r, dir, ramp, foil) => {
      part(() => {
        shape(cx - r, cy - r, cx + r, cy + r, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          if (d > r) return null;
          if (d > r - 1.5) return dx + dy < 0 ? ramp[2] : ramp[0];
          const a = Math.atan2(dy, dx) + dir * spin * 0.5;
          const u = (a / (Math.PI / 4) % 1 + 1) % 1;
          if (d > r * 0.45 && d < r - 3 && u < 0.34) return foil[u < 0.14 ? 1 : 0];
          return dx + dy < -r * 0.6 ? ramp[2] : ramp[1];
        });
      });
    };
    disc(38, 33, 19, -1, "ABC", "no");
    disc(31, 37, 19, 1, "xyz", "34");
    // 軸
    part(() => {
      ell(31, 37, 5, 5, "mnopq");
      ell(31, 37, 1.8, 1.8, "1234");
    });
    // 中和棒
    line(22, 24, 40, 50, "n");
    ell(22, 24, 1.5, 1.5, "p");
    ell(40, 50, 1.5, 1.5, "p");
    // 集電子と金属球
    part(() => {
      seg(11, 38, 13, 14, 1.3, 1.3, "123");
      seg(13, 38, 18, 38, 1.3, 1.3, "123");
      seg(58, 36, 55, 14, 1.3, 1.3, "123");
      seg(51, 36, 57, 36, 1.3, 1.3, "123");
    });
    for (const x of [16, 52]) {
      part(() => {
        ell(x, 11, 7, 7, "12345");
        dot(x - 3, 8, "5"); dot(x - 2, 7, "5");
      });
    }
    // 青い稲妻
    if (f % 8 < 6) {
      const seed = f >> 1;
      const pts = [[23, 11]];
      for (let k = 1; k < 5; k++) {
        const j = ((seed * 7 + k * 13) % 9) - 4;
        pts.push([23 + k * 4.4, 11 + j * (k % 2 ? 1 : -1) * 0.9]);
      }
      pts.push([45, 11]);
      fx(() => {
        for (let k = 0; k < 5; k++) {
          const a = pts[k], b = pts[k + 1];
          line(a[0], a[1] - 1, b[0], b[1] - 1, "C");
          line(a[0], a[1] + 1, b[0], b[1] + 1, "C");
          line(a[0], a[1], b[0], b[1], "E");
        }
        line(pts[2][0], pts[2][1], pts[2][0] + 2, pts[2][1] + 6, "D");
      });
      spark(23, 11, 2, "D", "5");
      spark(45, 11, 2, "D", "5");
    }
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return wimshurst_machine_16bit;
},
function(){
const bell_jar_vacuum_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const top = new Array(S * S).fill("");
  let g = base;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = MX + OX + TX + cx * CA - cy * SA, Y = MY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - MX - OX - TX, dy = y - MY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - MX, y - MY);
        if (c) g[i] = c === "." ? "" : c;
      }
    }
  }

  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = MX + Math.round(OX + TX + dx * CA - dy * SA), Y = MY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "." ? "" : c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 角丸と面取り陰影のある箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp, r) {
    const x1 = x + w - 1, y1 = y + h - 1, q = r || 0;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.max(x + q - lx, lx - x1 + q, 0), ey = Math.max(y + q - ly, ly - y1 + q, 0);
      if (ex * ex + ey * ey > q * q + 0.5) return null;
      if (ly < y + 1.5) return ramp[4];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[1];
      if (lx < x + 1.5) return ramp[3];
      return lx > x + w * 0.72 || ly > y + h * 0.78 ? ramp[2] : ramp[3];
    });
  }
  // 円柱の陰影（horizontal が真なら横倒し）
  function cyl(x, y, w, h, ramp, horizontal) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const t = horizontal ? (ly - y + 0.5) / h : (lx - x + 0.5) / w;
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (c.length === 1) return c;
      const s = (px * 0.6 + py * 0.8) / (r || 1);
      return s > 0.3 ? c[2] : s < -0.4 ? c[0] : c[1];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 重なる部品に内側の輪郭線をつけて合成する
  function part(fn) {
    const under = g;
    layer.fill("");
    g = layer;
    fn();
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = "K";
    }
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }

  const PAL = {
    "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728",
    a: "#5e0c22", b: "#931732", c: "#c9263a", d: "#ee4b45", e: "#ff8d72", m: "#87461a",
    n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", f: "#4a2420", g: "#743a24",
    h: "#a45b2d", i: "#cd8a46", j: "#ecba74", s: "#a85a48", t: "#d98e6c", u: "#f5bc92",
    v: "#ffdfc0", A: "#1d2a64", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", E: "#baeaff",
    F: "#133f34", G: "#1f6b40", H: "#37a04a", I: "#78cc50", J: "#c6ee7c", M: "#4a1052",
    N: "#7d1a78", O: "#b52c98", P: "#e552b0", Q: "#ff9ed8", V: "#17121f", W: "#2b2538",
    X: "#423b55", Y: "#615a78", Z: "#8b85a2", r: "#a2826c", k: "#cfb494", l: "#eedcba",
    w: "#fff6e2", x: "#1a5f6c", y: "#2aa3a2", z: "#80ded2", R: "#d85a78", S: "#f68b9c",
    T: "#ffc2c4"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const scene = function (f) {
    const ph = f / 48 * Math.PI * 2;
    const k = 0.5 - 0.5 * Math.cos(ph + 1.9);
    const stroke = Math.sin(ph * 4);
    // 台
    part(() => {
      box(4, 52, 48, 7, "12345", 2);
      box(9, 58, 38, 6, "VWXYZ", 1);
    });
    // 管とポンプ
    part(() => {
      seg(50, 55, 58, 55, 1.6, 1.6, "VXY");
    });
    part(() => {
      cyl(55, 38, 8, 20, "abcde");
      cyl(54, 36, 10, 4, "12345");
      cyl(54, 57, 10, 5, "12345");
    });
    const hy = 24 + Math.round(5 * stroke);
    part(() => {
      cyl(58, hy, 3, 37 - hy, "12345");
      box(54, hy - 4, 11, 5, "fghij", 2);
    });
    // 風船
    const r = 7 + 9 * k;
    const by = 45 - r;
    part(() => {
      ell(28, by, r, r * 1.08, "abcdde");
      ell(28 - r * 0.4, by - r * 0.45, r * 0.2 + 0.5, r * 0.28 + 0.5, "T");
      dot(28 - r * 0.4, by - r * 0.5, "5");
      poly([[28, by + r], [31, by + r + 4], [25, by + r + 4]], "c");
    });
    part(() => {
      line(28, by + r + 4, 26, 51, "r");
      box(22, 49, 13, 4, "fghij", 1);
    });
    // ガラスの釣鐘
    const inside = (x, y, m) => {
      const rr = 21 - m;
      if (y > 51 - m * 0) return false;
      if (y >= 29) return Math.abs(x - 28) <= rr;
      return (x - 28) * (x - 28) + (y - 29) * (y - 29) <= rr * rr;
    };
    part(() => {
      shape(6, 7, 50, 51, (x, y) => {
        if (!inside(x, y, 0) || inside(x, y, 2)) return null;
        return x < 20 ? "E" : x > 40 ? "C" : "D";
      });
      box(8, 49, 41, 4, "BCDE5", 1);
    });
    part(() => {
      ell(28, 6, 4, 3, "CDE5");
    });
    fx(() => {
      line(11, 29, 11, 43, "5");
      line(12, 27, 12, 30, "5");
      for (let a = 3.45; a < 4.3; a += 0.05) dot(28 + Math.cos(a) * 17, 29 + Math.sin(a) * 17, "5");
      line(45, 34, 45, 45, "E");
      // 吸い出される空気
      if (Math.cos(ph * 4) > 0) {
        const p = (f % 6) / 6;
        dot(37 + p * 6, 47, "D"); dot(39 + p * 6, 46, "E");
        dot(14 + p * 5, 47, "D");
      }
    });
    if (k > 0.85) {
      fx(() => {
        line(3, 18, 6, 21, "o"); line(3, 30, 6, 30, "o");
        line(53, 18, 50, 21, "o");
      });
    }
  };

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "K";
        if (top[i]) c = top[i];
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    top.fill("");
    g = base;
    xf(0, 0, 0, 0, 0);
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bell_jar_vacuum_16bit;
}
]);
