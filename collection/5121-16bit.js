window.pixelBatch("5121-16bit",[
function(){
const deck_chair_16bit = (() => {
  const S = 76;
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
    const puff = 2.5 + 2.5 * Math.sin(ph * 2);
    // 奥の木枠
    part(() => {
      seg(41, 9, 52, 61, 1.8, 1.8, "fgh");
      seg(44, 27, 20, 61, 1.8, 1.8, "fgh");
      seg(35, 43, 50, 49, 1.3, 1.3, "fgh");
    });
    // 帆布
    part(() => {
      const L = [], R = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const bulge = Math.sin(u * Math.PI) * puff;
        const sag = u * u * 9;
        L.push([9 + u * 9 - bulge + sag * 0.2, 10 + u * 40 + sag * 0.3]);
        R.push([39 + u * 9 - bulge * 0.7 + sag * 0.2, 10 + u * 37 + sag * 0.3]);
      }
      poly(L.concat(R.slice().reverse()), (x, y) => {
        const u = Math.max(0, Math.min(1, (y - 11) / 41));
        const left = 9 + u * 9 - Math.sin(u * Math.PI) * puff * 0.85 + u * u * 1.8;
        const w = (x - left) / 30;
        const stripe = Math.floor(w * 7);
        const shade = u > 0.82 || w > 0.88;
        const hi = Math.abs(u - 0.45) < 0.1 + puff * 0.02 && w < 0.7;
        if (((stripe % 2) + 2) % 2) return shade ? "3" : hi ? "5" : "4";
        return shade ? "B" : hi ? "D" : "C";
      });
    });
    // 上下の横棒
    part(() => {
      seg(6, 10, 42, 10, 2.4, 2.4, "hij");
      seg(18, 54, 52, 51, 2.4, 2.4, "hij");
    });
    // 手前の木枠
    part(() => {
      seg(7, 11, 22, 62, 2.2, 2.2, "ghj");
    });
    part(() => {
      seg(20, 37, 5, 62, 2.2, 2.2, "ghj");
      seg(17, 39, 38, 36, 2, 2, "hij");
      seg(38, 36, 40, 44, 1.5, 1.5, "ghj");
    });
    for (const p of [[14, 36], [20, 38], [38, 36]]) {
      ell(p[0], p[1], 1.6, 1.6, "3");
      dot(p[0], p[1], "5");
    }
    // 麦わら帽
    const th = 0.22 * Math.sin(ph * 2 + 0.6);
    line(42, 10, 54, 18, "r");
    xf(th, 54, 17, 2, 2);
    part(() => {
      ell(52, 29, 12, 12, "nopp");
      for (let r = 8; r <= 11; r += 3) {
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * Math.PI * 2;
          dot(52 + Math.cos(a) * r, 29 + Math.sin(a) * r, "n");
        }
      }
    });
    part(() => {
      ell(52, 29, 6.5, 6.5, "nopqq");
      shape(45, 22, 59, 36, (x, y) => {
        const d = Math.hypot(x - 52, y - 29);
        return d < 6.8 && d > 4.6 && y > 28 ? "c" : null;
      });
    });
    part(() => {
      seg(55, 34, 57, 42, 1.5, 1.8, "abc");
      seg(54, 34, 52, 40, 1.5, 1.2, "bcd");
    });
    xf(0, 0, 0, 0, 0);
    // 風
    fx(() => {
      const p = (f % 16);
      for (const [x, y] of [[44, 4], [52, 55]]) {
        line(x + p * 0.4, y, x + 7 + p * 0.4, y, "D");
        dot(x + 8 + p * 0.4, y - 1, "D"); dot(x + 7 + p * 0.4, y - 2, "E");
      }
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
return deck_chair_16bit;
},
function(){
const barrel_table_16bit = (() => {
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
    // 樽
    part(() => {
      shape(13, 35, 55, 63, (x, y) => {
        const u = (y - 35) / 28;
        const half = 16 + Math.sin(u * Math.PI) * 5;
        const dx = x - 34;
        if (Math.abs(dx) > half) return null;
        const w = dx / half;
        const seam = Math.abs(((w * 3.6 + 10) % 1) - 0.5) < 0.07;
        if (seam) return "f";
        return w < -0.75 ? "g" : w < -0.35 ? "i" : w < 0.2 ? "h" : w < 0.65 ? "g" : "f";
      });
      for (const y0 of [41, 55]) {
        shape(12, y0, 56, y0 + 3, (x, y) => {
          const u = (y - 35) / 28;
          const half = 16.5 + Math.sin(u * Math.PI) * 5;
          if (Math.abs(x - 34) > half) return null;
          return y < y0 + 1 ? "3" : x > 45 ? "1" : "2";
        });
        for (const x of [18, 30, 42, 50]) dot(x, y0 + 2, "4");
      }
    });
    // 天板
    part(() => {
      ell(34, 36, 30, 6.5, "g");
      ell(34, 33, 30, 6.5, "j");
      ell(34, 33.5, 28, 5.2, "i");
      line(14, 32, 30, 32, "h");
      line(36, 36, 52, 36, "h");
    });
    // ランタン
    const fl = Math.round(Math.sin(ph * 6) + Math.sin(ph * 4) * 0.6);
    part(() => {
      ell(18, 9, 4.5, 4.5, "12345");
      ell(18, 9, 2.6, 2.6, ".");
    });
    part(() => {
      box(11, 30, 15, 4, "VWXYZ", 1);
      poly([[13, 15], [23, 15], [25, 24], [23, 30], [13, 30], [11, 24]], (x, y) => Math.hypot(x - 18, (y - 24) * 0.8) < 4.5 ? "p" : "o");
      poly([[13, 15], [23, 15], [20, 11], [16, 11]], "X");
      box(10, 13, 17, 4, "VWXYZ", 1);
    });
    part(() => {
      poly([[18, 18 - fl], [21, 24], [18, 28], [15, 24]], "d");
      ell(18, 25, 2.2, 2.8, "opq5");
      dot(18 + (fl > 0 ? 1 : 0), 20 - fl, "o");
    });
    line(13, 17, 13, 29, "V");
    line(23, 17, 23, 29, "V");
    line(15, 17, 15, 21, "5");
    fx(() => {
      const r = 11 + (fl > 0 ? 1 : 0);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2 + 0.4;
        if (Math.sin(a) < 0.7) dot(18 + Math.cos(a) * r, 22 + Math.sin(a) * r, "p");
      }
    });
    // 杯
    part(() => {
      ell(55, 24, 5, 6, "3455");
      ell(55, 24, 2.4, 3.2, ".");
    });
    part(() => {
      box(40, 15, 15, 19, "mnopp", 2);
      for (const x of [44, 49]) line(x, 20, x, 30, "q");
      rect(40, 31, 15, 2, "3");
    });
    part(() => {
      ell(44, 15, 5, 3.8, "4555");
      ell(50, 14, 5.5, 4.4, "4555");
      ell(54, 16, 3, 3, "4455");
      ell(41, 19, 2, 3, "455");
    });
    // はじける泡
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 24;
      const x = 42 + (k * 11) % 15, y = 11 - (k % 2) * 2 - p * 0.2;
      if (p < 16) {
        part(() => {
          ell(x, y, 1.8, 1.8, "E");
          dot(x, y, "5");
        });
      } else if (p < 20) {
        spark(x, y, 2, "4", "5");
      }
    }
    for (let k = 0; k < 3; k++) {
      const y = 29 - ((f + k * 8) % 16) * 0.6;
      dot(42 + k * 5, y, "q");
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
return barrel_table_16bit;
},
function(){
const murphy_bed_16bit = (() => {
  const S = 76;
  const MX = 3, MY = 2;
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
    let o = 1;
    const ease = (u) => u * u * (3 - 2 * u);
    if (f >= 14 && f < 24) o = 1 - ease((f - 13) / 11);
    else if (f >= 24 && f < 32) o = 0;
    else if (f >= 32 && f < 42) o = ease((f - 31) / 11);
    // 戸棚
    part(() => {
      box(3, 8, 24, 52, "fghij", 1);
      rect(9, 13, 18, 43, "f");
      rect(11, 14, 1, 41, "g");
      box(2, 4, 28, 6, "fghij", 1);
      box(2, 59, 27, 5, "fghij", 1);
    });
    // 棚の小さな灯り
    part(() => {
      line(11, 20, 24, 20, "h");
      box(13, 15, 4, 5, "abcde", 0);
      box(18, 16, 3, 4, "BCDE5", 0);
    });
    const a = -(1 - o) * Math.PI / 2;
    xf(a, 23, 52, 0, 0);
    // ベッド枠
    part(() => {
      box(20, 49, 43, 6, "fghij", 1);
    });
    // 敷き布団
    part(() => {
      box(23, 42, 39, 8, "rkllw", 3);
    });
    // 枕
    part(() => {
      ell(29.5, 39, 7, 4.2, "RSTTw");
    });
    // 毛布
    part(() => {
      poly([[36, 40], [44, 38.5], [52, 39.5], [62, 40], [63, 50], [36, 49]], (x, y) => y < 41.5 ? "D" : ((x - 36) % 9 < 2 || (y > 45 && y < 47)) ? "D" : y > 47 ? "B" : "C");
      box(35, 40, 4, 10, "34555", 1);
    });
    xf(0, 0, 0, 0, 0);
    // 脚
    if (o > 0.92) {
      part(() => {
        cyl(56, 55, 4, 8, "12345");
        box(54, 61, 8, 3, "VWXYZ", 1);
      });
    }
    // 回転軸と側板の手前
    part(() => {
      box(20, 50, 8, 10, "fghij", 2);
      ell(23, 52, 2.2, 2.2, "mnopq");
    });
    // 動きの線と眠りの合図
    if (o > 0 && o < 1) {
      fx(() => {
        const r = 46;
        for (let k = 0; k < 9; k++) {
          const an = a - 0.1 - k * 0.04;
          if (f < 24) {
            dot(23 + Math.cos(an + 0.5) * r * 0.95, 52 + Math.sin(an + 0.5) * r * 0.95, "3");
          } else {
            dot(23 + Math.cos(an - 0.1) * r * 0.95, 52 + Math.sin(an - 0.1) * r * 0.95, "3");
          }
        }
      });
    }
    if (o === 1) {
      const p = f % 8;
      spark(43, 31 - (p > 3 ? 1 : 0), 2, "p", "5");
      spark(55, 24 + (p > 3 ? 1 : 0), 1, "p", "5");
      // 三日月の飾り
      part(() => {
        ell(52, 14, 7, 7, "nopq");
        ell(55, 12, 5.8, 5.8, ".");
      });
    } else {
      part(() => {
        ell(52, 14, 7, 7, "BCDE");
        ell(55, 12, 5.8, 5.8, ".");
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
return murphy_bed_16bit;
},
function(){
const vampire_coffin_16bit = (() => {
  const S = 74;
  const MX = 4, MY = 3;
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
    let o = 1;
    if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
    else if (f >= 28 && f < 36) o = 0;
    else if (f >= 36 && f < 44) o = (f - 35) / 8;
    const hex = [[18, 3], [38, 3], [50, 20], [40, 63], [16, 63], [6, 20]];
    // 棺の本体
    part(() => {
      poly(hex, (x, y) => x > 28 ? "W" : "X");
    });
    // 赤い内張りと闇
    part(() => {
      poly([[20, 6], [36, 6], [46, 21], [37, 60], [19, 60], [10, 21]], (x) => x > 40 ? "b" : "c");
      poly([[24, 12], [33, 12], [40, 22], [34, 53], [23, 53], [17, 22]], (x) => x > 36 ? "a" : "V");
      for (let y = 27; y < 52; y += 6) dot(42 - (y - 22) * 0.21, y, "e");
    });
    // 赤い目
    if (o > 0.55) {
      const blink = f >= 9 && f <= 10;
      for (const x of [31, 38]) {
        if (blink) {
          line(x - 2, 29, x + 2, 29, "c");
        } else {
          poly([[x - 3, 26], [x + 3, 28], [x + 2, 31], [x - 2, 31]], "d");
          rect(x - 1, 28, 2, 2, "p");
          dot(x + 1, 29, "e");
        }
      }
      if (o > 0.9 && !blink) {
        fx(() => {
          for (const x of [31, 38]) { dot(x - 2, 25, "b"); dot(x - 1, 25, "b"); dot(x + 1, 32, "b"); }
        });
      }
    }
    // ふた（左を軸に開く）
    const sq = 1 - 0.5 * o;
    const X = (x) => 6 + (x - 6) * sq;
    const skew = (x) => (x - 6) / 44 * o * 2;
    const M = (p) => p.map((q) => [X(q[0]), q[1] + (q[1] > 30 ? -skew(q[0]) : skew(q[0]))]);
    part(() => {
      poly(M(hex), (x, y) => y < 7 ? "Y" : x < X(20) ? "X" : x > X(36) ? "V" : "W");
    });
    part(() => {
      poly(M([[20, 7], [36, 7], [46, 21], [37, 59], [19, 59], [10, 21]]), (x) => x > X(34) ? "W" : "X");
    });
    part(() => {
      poly(M([[22, 9], [34, 9], [43, 21], [35, 56], [21, 56], [13, 21]]), (x) => x < X(19) ? "X" : "V");
      line(X(18), 20, X(23), 46, "Y");
      line(X(22), 14, X(18), 20, "Y");
    });
    // 銀の十字飾りと留め具
    part(() => {
      poly(M([[26, 16], [30, 16], [30, 23], [36, 23], [36, 27], [30, 27], [30, 46], [26, 46], [26, 27], [20, 27], [20, 23], [26, 23]]), (x, y) => x < X(28) ? "5" : y > 40 ? "2" : "3");
    });
    for (const q of [[18, 5], [37, 5], [8, 20], [47, 20], [18, 60], [38, 60]]) {
      const m = M([q])[0];
      part(() => {
        ell(m[0], m[1], 2, 2, "2345");
      });
    }
    // こうもり
    const flap = (f % 8 < 4) ? -3 : 2;
    const bx = 56, by = 36 + Math.round(3 * Math.sin(f / 48 * Math.PI * 4));
    part(() => {
      poly([[bx, by - 1], [bx - 5, by + flap - 2], [bx - 8, by + flap + 2], [bx - 5, by + 1], [bx - 3, by + 3], [bx, by + 2]], "N");
      poly([[bx, by - 1], [bx + 5, by + flap - 2], [bx + 8, by + flap + 2], [bx + 5, by + 1], [bx + 3, by + 3], [bx, by + 2]], "N");
      ell(bx, by + 1, 2.6, 3, "MNNO");
      dot(bx - 2, by - 3, "N"); dot(bx + 2, by - 3, "N");
      dot(bx - 1, by, "p"); dot(bx + 1, by, "p");
    });
    // 三日月
    part(() => {
      ell(56, 12, 6.5, 6.5, "nopq");
      ell(59, 10, 5.4, 5.4, ".");
    });
    // 足元の霧
    const d = Math.round(2 * Math.sin(f / 48 * Math.PI * 2));
    fx(() => {
      for (const [x, y, w] of [[5, 59, 10], [2, 63, 15], [38, 61, 12], [44, 65, 14], [52, 57, 8]]) {
        const s = y % 2 ? d : -d;
        line(x + s + 2, y - 1, x + s + w - 3, y - 1, "3");
        line(x + s, y, x + s + w, y, "Z");
      }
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
return vampire_coffin_16bit;
},
function(){
const erasing_shield_16bit = (() => {
  const S = 76;
  const MX = 1, MY = 8;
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
    const t = (f + 20) % 48;
    // 紙
    part(() => {
      poly([[5, 6], [56, 4], [62, 10], [63, 60], [6, 62]], (x, y) => x > 60 || y > 59 ? "4" : "5");
      poly([[56, 4], [55, 11], [62, 10]], "3");
      for (let y = 14; y < 60; y += 8) line(8, y, 60, y, "E");
      line(10, 13, 52, 12, "2"); line(10, 57, 30, 58, "2"); line(34, 56, 58, 57, "2");
    });
    // 消した範囲
    const L = 14, R = 46;
    let cut = L - 1;
    if (t >= 8 && t < 32) cut = L + (R - L) * Math.min(1, (t - 8) / 20);
    else if (t >= 32 && t < 44) cut = R + 1;
    const hole = (x, y) => y >= 31 && y <= 37 && x >= L && x <= R;
    const holes = (x, y) => {
      if (hole(x, y)) return true;
      if (Math.hypot(x - 17, y - 23) < 3.4) return true;
      if (y >= 20 && y <= 26 && Math.abs(x - 28) <= (y - 20) * 0.62) return true;
      if (x >= 36 && x <= 48 && y >= 21 && y <= 24) return true;
      if (x >= 14 && x <= 24 && Math.abs(y - (44 + Math.sin(x * 0.9) * 2)) < 1.8) return true;
      if (x >= 29 && x <= 34 && y >= 41 && y <= 48) return true;
      if (Math.abs(x - 42) + Math.abs(y - 45) <= 4.5) return true;
      return false;
    };
    // 字消し板
    part(() => {
      shape(8, 16, 54, 52, (x, y) => {
        const ex = Math.max(12 - x, x - 50, 0), ey = Math.max(20 - y, y - 48, 0);
        if (ex * ex + ey * ey > 17) return null;
        if (holes(x, y)) return ".";
        if (y < 18 || x < 10) return "5";
        if (y > 50 || x > 52) return "2";
        const d = (x + y - f * 0) % 30;
        return d > 8 && d < 13 ? "4" : d >= 13 && d < 15 ? "5" : "3";
      });
    });
    // 穴から見える紙と線
    shape(8, 16, 54, 52, (x, y) => {
      if (!holes(x, y)) return null;
      const py = Math.round(y);
      if (py === 34 || py === 35) {
        if (!hole(x, y) || x > cut) return "1";
      }
      if ((py === 23 && x < 34) || (py === 45 && x > 27)) return "1";
      if (holes(x, y - 1.2) && holes(x - 1.2, y)) return "5";
      return "4";
    });
    // 消しゴムと削りかす
    let ex = 52, ey = 18;
    if (t >= 8 && t < 32) {
      ex = Math.min(cut, R) + Math.round(3 * Math.sin(t * 1.6));
      ey = 34;
    } else if (t < 8) {
      ex = 52 + (L - 52) * (t / 8);
      ey = 18 + 16 * (t / 8);
    } else if (t < 44) {
      const k = Math.min(1, (t - 32) / 6);
      ex = R + 6 * k;
      ey = 34 - 16 * k;
    }
    part(() => {
      xf(0.55, ex, ey, 2, -2);
      box(ex - 5, ey - 19, 12, 20, "3455w", 2);
      box(ex - 6, ey - 16, 14, 12, "ABCDE", 1);
      rect(ex - 5, ey - 11, 12, 2, "5");
    });
    xf(0, 0, 0, 0, 0);
    if (t >= 12 && t < 44) {
      for (const q of [[18, 54], [23, 55], [33, 54], [40, 55]]) {
        if (q[0] < cut + 2) {
          rect(q[0], q[1], 3, 2, "3");
          dot(q[0], q[1], "4");
        }
      }
    }
    if (t >= 32 && t < 44) {
      spark(16, 34, 3, "o", "p");
      spark(30, 30, 2, "o", "p");
      spark(42, 39, (t >> 1) % 2 + 1, "o", "p");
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
return erasing_shield_16bit;
},
function(){
const eraser_stamp_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  poly([[5, 45], [50, 42], [55, 61], [9, 63]], (x, y) => y > 60 ? "G" : x + y > 100 ? "H" : "I");
  if (t >= 18 || t < 9) {
    const ink = (x, y) => t < 9 && t > 2 && (x + y) % 2 ? null : (x * 7 + y * 3) % 17 === 0 ? "e" : y > 55 ? "b" : "c";
    poly([[18, 52], [19, 45], [25, 49]], ink);
    poly([[34, 52], [33, 45], [27, 49]], ink);
    ell(26, 53.5, 9.5, 6.5, ink);
    if (!(t < 9 && t > 2)) {
      rect(22, 52, 2, 2, "I"); rect(29, 52, 2, 2, "I"); rect(25, 55, 3, 1, "I");
      line(17, 55, 20, 56, "I"); line(32, 56, 35, 55, "I");
    }
  }
  const down = t < 9 ? 0 : t < 17 ? Math.round((t - 8) / 8 * 22) : t < 22 ? 22 : t < 31 ? Math.round((31 - t) / 9 * 22) : 0;
  const squash = t >= 17 && t < 21 ? 1 : 0;
  obj(() => {
    const y = 8 + down + squash;
    poly([[13, y + 6], [19, y], [43, y], [37, y + 6]], (x, yy) => yy < y + 2 ? "5" : "J");
    poly([[37, y + 6], [43, y], [43, y + 18 - squash], [37, y + 24 - squash]], (x, yy) => x > 40 ? "3" : "4");
    rect(13, y + 6, 25, 18 - squash, (x, yy) => x < 15 ? "J" : yy > y + 20 - squash ? "4" : "5");
    rect(13, y + 22 - squash, 25, 2, "d");
    const cx = 25, cy = y + 15;
    poly([[cx - 8, cy - 1], [cx - 7, cy - 8], [cx - 2, cy - 4]], "F");
    poly([[cx + 8, cy - 1], [cx + 7, cy - 8], [cx + 2, cy - 4]], "F");
    ell(cx, cy, 8.5, 6, "GGHH");
    px(cx - 6, cy - 5, "N"); px(cx + 6, cy - 5, "N");
    rect(cx - 4, cy - 2, 2, 2, "8"); rect(cx + 3, cy - 2, 2, 2, "8");
    px(cx, cy + 1, "M"); line(cx - 2, cy + 3, cx, cy + 2, "F"); line(cx, cy + 2, cx + 2, cy + 3, "F");
  });
  obj(() => {
    seg(58, 25, 53, 44, 2.6, (x, y) => x + y * 0.25 < 62.5 ? "E" : x + y * 0.25 > 65 ? "B" : "D");
    seg(53.4, 42.5, 52.6, 45.5, 2.4, "3");
    poly([[50.5, 46], [55, 47], [49, 57]], (x, y) => x < 52 ? "5" : "3");
    line(56, 31, 60, 32, "c"); line(56, 32, 60, 33, "a");
  });
  if (t >= 17 && t < 22) {
    const k = t - 17;
    line(10 - k, 50, 7 - k, 49 - k, "n"); line(43 + k, 49, 46 + k, 47 - k, "n"); line(10 - k, 57, 6 - k, 59, "n");
  }
  if (t > 30 && t < 40) spark(52, 51, t % 4 < 2 ? 2 : 1, "v");
  if (t > 22 && t < 34) spark(39, 46, t < 28 ? 2 : 1, "p");
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return eraser_stamp_16bit;
},
function(){
const type_sorts_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(frame) {
  const t = (frame + 44) % 48;
  const sort = (x, y, mark) => {
    rect(x, y, 7, 3, (i, j) => j === y ? "5" : "4");
    rect(x, y + 3, 7, 8, i => i < x + 2 ? "4" : i > x + 4 ? "2" : "3");
    rect(x, y + 8, 7, 1, "1");
    const m = [[[2, 0], [3, 1], [4, 2]], [[2, 1], [3, 1], [4, 1], [3, 0], [3, 2]], [[2, 0], [2, 2], [4, 0], [4, 2]], [[2, 0], [3, 0], [4, 0], [4, 1], [2, 2], [3, 2]]][mark % 4];
    for (const q of m) px(x + q[0], y + q[1], "1");
  };
  const n = Math.floor(t / 16), k = t % 16;
  obj(() => {
    rect(7, 34, 54, 27, (x, y) => y < 36 ? "E" : x < 9 ? "D" : "C");
    rect(10, 37, 48, 21, "A");
    rect(7, 57, 54, 1, "D");
    rect(7, 58, 54, 3, (x, y) => (x + y * 3) % 11 < 2 ? "A" : "B");
  });
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      if (row === 0 && col === 1 + n * 2 && k >= 2) continue;
      obj(() => sort(11 + col * 8, 36 + row * 11 + (col % 2), col + row * 3));
    }
  }
  obj(() => {
    rect(8, 25, 46, 4, (x, y) => y === 25 ? "5" : y === 28 ? "2" : "4");
    rect(8, 13, 4, 12, x => x === 8 ? "5" : "3");
    rect(52, 17, 4, 12, x => x === 52 ? "4" : "2");
    rect(52, 14, 4, 3, "D");
  });
  for (let s = 0; s < n; s++) obj(() => sort(14 + s * 12, 14, 1 + s * 2));
  const sx = 11 + (1 + n * 2) * 8, sy = 37;
  const tx = 14 + n * 12, ty = 14;
  if (k >= 2) {
    const u = Math.min(1, (k - 2) / 9);
    const x = Math.round(sx + (tx - sx) * u);
    const y = Math.round(sy + (ty - sy) * u - Math.sin(u * Math.PI) * 7);
    obj(() => sort(x, y, 1 + n * 2));
    if (k >= 11) spark(tx + 6, ty - 2, k < 14 ? 3 : 1, "p");
  } else {
    spark(sx + 3, sy - 2, 2, "p");
  }
  for (let s = 0; s < n; s++) if ((t + s * 5) % 12 < 3) spark(15 + s * 12, 15, 1, "v");
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return type_sorts_16bit;
},
function(){
const lightning_rod_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  const flash = t >= 7 && t < 15;
  obj(() => {
    rect(21, 43, 26, 14, (x, y) => {
      const off = Math.floor((y - 43) / 4) % 2 * 4;
      return (y - 43) % 4 === 3 || (x + off) % 8 === 0 ? "F" : x > 39 ? "G" : x < 25 ? "I" : "H";
    });
    rect(30, 47, 8, 9, "A"); rect(31, 48, 6, 8, t >= 24 && t < 40 ? "o" : "s");
    rect(33, 47, 2, 9, "A"); rect(30, 51, 8, 1, "A");
  });
  obj(() => {
    rect(9, 56, 50, 5, (x, y) => y === 56 ? "i" : y === 57 ? "h" : (x * 5 + y * 7) % 13 < 3 ? "A" : "B");
  });
  obj(() => {
    poly([[34, 20], [52, 44], [16, 44]], (x, y) => {
      const shade = x < 27 + (y - 20) * 0.0 ? "!" : x > 39 ? "g" : "0";
      return (y % 5 === 0) || ((x + (Math.floor(y / 5) % 2) * 3) % 6 === 0) ? (x > 39 ? "f" : "g") : shade;
    });
    rect(14, 43, 41, 3, (x, y) => y === 43 ? "E" : x > 40 ? "B" : "C");
  });
  obj(() => {
    rect(33, 15, 3, 7, x => x === 33 ? "&" : x === 34 ? "%" : "$");
    ell(34, 22, 3, 2, "#$%&*");
  });
  line(34, 7, 34, 15, "&"); px(34, 6, "*"); px(35, 14, "$");
  const wire = [[35, 16], [38, 23], [54, 44], [49, 46], [49, 57]];
  const lens = [];
  let total = 0;
  for (let i = 1; i < wire.length; i++) {
    const d = Math.hypot(wire[i][0] - wire[i - 1][0], wire[i][1] - wire[i - 1][1]);
    lens.push(d); total += d;
    line(wire[i - 1][0], wire[i - 1][1], wire[i][0], wire[i][1], "%");
    line(wire[i - 1][0] + 1, wire[i - 1][1], wire[i][0] + 1, wire[i][1], "#");
  }
  const at = d => {
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i]) {
        const u = d / lens[i];
        return [wire[i][0] + (wire[i + 1][0] - wire[i][0]) * u, wire[i][1] + (wire[i + 1][1] - wire[i][1]) * u];
      }
      d -= lens[i];
    }
    return wire[wire.length - 1];
  };
  if (t >= 10 && t < 34) {
    const head = (t - 10) * 3.6;
    for (let d = Math.max(0, head - 16); d < Math.min(total, head); d += 0.7) {
      const q = at(d), tip = head - d < 5;
      glint(q[0], q[1], tip ? "J" : "@");
      glint(q[0] + 1, q[1], tip ? "@" : "t");
      if (tip) { glint(q[0] - 1, q[1], "u"); glint(q[0], q[1] - 1, "u"); }
    }
  }
  obj(() => {
    const c = flash ? (x, y) => y < 7 ? "5" : "4" : (x, y) => y < 7 ? "9" : "8";
    ell(13, 11, 8, 5, c); ell(19, 8, 7, 5, c); ell(10, 9, 5, 4, c); ell(22, 12, 6, 4, c);
  });
  if (flash && t !== 11) {
    const pts = [[23, 11], [29, 9], [27, 6], [34, 6]];
    for (let i = 1; i < pts.length; i++) {
      for (let o = -1; o <= 1; o++) {
        const a = pts[i - 1], b = pts[i], n = 8;
        for (let k = 0; k <= n; k++) glint(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n + o, o === 0 ? "J" : "u");
      }
    }
    spark(34, 6, 3, "@");
    line(42, 9, 46, 6, "u"); line(42, 14, 48, 16, "u"); line(26, 15, 23, 18, "u");
  } else if (t < 7 && t % 3 === 0) {
    spark(20, 10, 1, "@"); spark(34, 6, 1, "v");
  } else if (t % 8 < 4) {
    glint(34, 5, "J");
  }
  if (t >= 28 && t < 40) {
    const k = t - 28;
    spark(49, 57, k < 6 ? 2 : 1, "@");
    glint(49 - k, 56 - (k % 4), "u"); glint(49 + k, 56 - ((k + 2) % 4), "u");
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return lightning_rod_16bit;
},
function(){
const suikinkutsu_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function cyl(ramp, x0, x1) {
    const n = ramp.length;
    return x => {
      const k = Math.floor((1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "J");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c);
      glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t) {
  obj(() => {
    rect(7, 27, 54, 35, (x, y) => (x * 7 + y * 11) % 29 === 0 ? "D" : (x * 5 + y * 3) % 17 === 0 ? "A" : y > 55 ? "A" : "B");
    for (let x = 9; x < 60; x += 5) ell(x, 58 + (x % 3), 2.3, 1.8, "12344");
  });
  obj(() => {
    ell(34, 45, 18, 15, "VWXY");
    rect(16, 45, 37, 12, cyl("VWXY", 16, 52));
  });
  ell(34, 45, 15, 12, "6");
  rect(19, 45, 31, 11, "6");
  rect(32, 29, 5, 6, "6");
  ell(34, 46, 12, 9, "7");
  rect(19, 51, 31, 6, (x, y) => y === 51 ? "t" : y < 54 ? "s" : "r");
  const hit = (t % 24);
  for (let k = 0; k < 3; k++) {
    const u = (hit - 8 - k * 4 + 24) % 24;
    if (u > 13) continue;
    const r = 3 + u;
    for (let a = 0; a < 64; a++) {
      const an = a / 64 * Math.PI * 2;
      const x = 34 + Math.cos(an) * r, y = 51 + Math.sin(an) * r * 0.75;
      if (Math.sin(an) < 0.15 && x > 20 && x < 49 && y > 35) glint(x, y, u < 5 ? "@" : u < 9 ? "!" : "0");
    }
    const w = Math.min(14, 2 + u);
    glint(34 - w, 53, "v"); glint(34 + w, 53, "v");
    glint(34 - w + 1, 53, "u"); glint(34 + w - 1, 53, "u");
  }
  obj(() => {
    rect(7, 26, 23, 4, (x, y) => y === 26 ? "j" : y === 27 ? "i" : "h");
    rect(39, 26, 22, 4, (x, y) => y === 26 ? "j" : y === 27 ? "i" : "h");
  });
  obj(() => ell(16, 22, 9, 6, "12334"));
  obj(() => ell(53, 23, 8, 5, "12334"));
  obj(() => { ell(14, 17, 5, 2.5, "ghij"); ell(20, 19, 3, 2, "ghij"); ell(55, 19, 4, 2, "ghij"); });
  obj(() => { ell(26, 26, 4, 2.5, "2345"); ell(43, 26, 3.5, 2.5, "2345"); });
  obj(() => {
    seg(38, 10, 58, 7, 1.4, (x, y) => (x % 7 === 0) ? "m" : y < 9 - (x - 38) * 0.15 ? "q" : "o");
    rect(27, 7, 13, 9, cyl("mnopq", 27, 39));
    ell(33, 7, 6.5, 2, "n");
    ell(33, 7.4, 4.5, 1, "t");
    rect(27, 13, 13, 1, "m");
  });
  const u = hit;
  if (u < 5) {
    px(33, 17, "u"); px(33, 16 + (u > 2 ? 1 : 0), "v");
    if (u > 2) { glint(33, 18, "u"); glint(33, 19, "t"); }
  } else if (u < 9) {
    const y = [23, 30, 39, 47][u - 5];
    glint(34, y, "u"); glint(34, y - 1, "v"); glint(33, y, "t"); glint(35, y, "t"); glint(34, y - 3, "t"); glint(34, y + 1, "s");
  } else if (u < 12) {
    const k = u - 9;
    glint(31 - k, 49 - k, "v"); glint(37 + k, 49 - k, "v"); glint(34, 48 - k * 2, "J");
  }
  if (t % 16 < 4) spark(57, 7, 1, "q");
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return suikinkutsu_16bit;
},
function(){
const crosswalk_button_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    "0": "#1f7c86", "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "7": "#2e2a3e",
    "8": "#4a4560", "9": "#6b6684", "K": "#251728", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62",
    "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466", "q": "#fff7bd", "f": "#14432f", "g": "#1f6b3c", "h": "#359a45",
    "i": "#6cc74e", "j": "#b4e86a", "r": "#1c2a5e", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0", "v": "#bdeaff", "A": "#4a2418",
    "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "H": "#ecdcc4", "I": "#fbf2e2",
    "J": "#ffffff", "L": "#8e2a5a", "M": "#c8487e", "N": "#ee74a0", "O": "#ffa6c0", "P": "#ffd8e0", "Q": "#3a1f5c", "R": "#5e3390",
    "S": "#8a52c4", "T": "#b884e6", "U": "#e2c4fa", "V": "#8a2e10", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "Z": "#ffc46a",
    "x": "#c07a5a", "y": "#eaa97c", "z": "#ffd2a8", "#": "#6e2e1e", "$": "#a34b2a", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994",
    "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const v = typeof c === "function" ? c(i, j) : c;
        if (v) px(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      const n = ramp.length;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01, lx = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (top[k]) continue;
        const near = (x > 0 && top[k - 1]) || (x < S - 1 && top[k + 1]) || (y > 0 && top[k - S]) || (y < S - 1 && top[k + S]);
        g[k] = near && under[k] ? "K" : under[k];
      }
    }
  }
  function cyl(ramp, x0, x1) {
    const n = ramp.length;
    return x => {
      const k = Math.floor((1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(frame) {
  const t = (frame + 13) % 48;
  obj(() => rect(18, 5, 12, 58, cyl("12345", 18, 29)));
  const press = t >= 8 && t < 18;
  obj(() => {
    rect(12, 12, 28, 43, (x, y) => y < 14 ? "q" : x < 15 ? "p" : x > 36 ? "n" : y > 51 ? "n" : "o");
    rect(14, 10, 24, 3, x => x > 33 ? "n" : "p");
  });
  rect(16, 16, 20, 11, "1");
  rect(17, 17, 18, 9, "6");
  const lit = t >= 12 ? Math.floor((t - 12) / 4) % 4 : -1;
  for (let i = 0; i < 3; i++) {
    const on = lit === i || lit === 3;
    ell(20 + i * 6, 21, 2.4, 2.4, on ? "WXYZ" : "A");
    if (on) { px(19 + i * 6, 20, "q"); glint(20 + i * 6, 17, "Y"); glint(20 + i * 6, 25, "Y"); }
  }
  ell(26, 39, 10, 10, "12344");
  ell(26, 39, 8, 8, "K");
  if (press) ell(26.5, 39.5, 6, 6, "abbc");
  else { ell(26, 39, 7, 7, "abcde"); px(23, 36, "J"); px(24, 35, "O"); px(23, 37, "O"); }
  rect(17, 51, 18, 2, "m");
  for (const q of [[14, 15], [37, 15], [14, 52], [37, 52]]) px(q[0], q[1], "m");
  const d = t < 4 ? 9 : t < 8 ? 9 - (t - 3) * 2 : press ? 0 : t < 24 ? Math.round((t - 17) * 1.5) : 9;
  const x = 29 + d, y = 40 + Math.round(d * 0.3);
  obj(() => {
    seg(x + 1, y, x + 13, y + 3, 2.8, (i, j) => j < y + (i - x) * 0.2 - 0.5 ? "z" : "y");
    ell(x + 16, y + 8, 7, 7, "xyyz");
    seg(x + 11, y + 6, x + 6, y + 9, 2.4, "y");
    seg(x + 13, y + 11, x + 8, y + 13, 2.3, "x");
    line(x + 8, y + 7, x + 13, y + 5, "x");
    line(x + 10, y + 11, x + 15, y + 9, "x");
    px(x, y - 1, "P"); px(x + 1, y - 1, "P");
  });
  obj(() => {
    poly([[x + 17, y + 1], [x + 24, y + 6], [x + 19, y + 18], [x + 12, y + 14]], "s");
    seg(x + 17, y + 2, x + 13, y + 13, 1, "v");
  });
  if (t >= 8 && t < 12) {
    line(16, 33, 13, 30, "J"); line(15, 39, 11, 39, "J"); line(16, 45, 13, 48, "J");
  }
}

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (k, c) => {
      const o = k * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        if (g[k]) put(k, g[k]);
        else if ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S])) put(k, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return crosswalk_button_16bit;
}
]);
