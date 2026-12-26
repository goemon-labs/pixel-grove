window.pixelBatch("5111-16bit",[
function(){
const bernoulli_ball_16bit = (() => {
  const S = 70;
  const MX = 1, MY = 0;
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
    const bx = 34 + 5 * Math.sin(ph), by = 21 + 2.5 * Math.sin(ph * 3);
    // 送風口
    part(() => {
      box(12, 57, 45, 7, "VWXYZ", 2);
    });
    part(() => {
      poly([[24, 46], [44, 46], [50, 58], [18, 58]], (x) => x < 25 ? "D" : x < 31 ? "C" : x > 42 ? "A" : "B");
      for (let k = 0; k < 3; k++) rect(30, 51 + k * 2, 9, 1, "A");
    });
    part(() => {
      ell(34, 46, 12, 4, "12345");
      ell(34, 46, 9, 2.4, "V");
      line(27, 46, 41, 46, "1");
    });
    ell(52, 61, 2, 1.6, f % 24 < 18 ? "I" : "G");
    // 風の筋（球を包んで上へ流れる）
    fx(() => {
      for (const s of [-1, 1]) {
        for (let lane = 0; lane < 2; lane++) {
          for (let y = 42; y >= 5 + lane * 6; y--) {
            const near = Math.max(0, 1 - Math.abs(y - by) / 18);
            const x = 34 + (bx - 34) * near + s * (5 + lane * 5 + near * (10 + lane * 1.5) + Math.max(0, 14 - y) * 0.35);
            const u = ((y + f * 2 + lane * 6) % 16 + 16) % 16;
            if (u < 10) {
              dot(x, y, u < 3 ? "E" : lane ? "C" : "D");
              if (!lane && u < 6) dot(x + s, y, "C");
            }
          }
        }
      }
      for (const dx of [-4, 3]) {
        for (let y = by + 15; y < 43; y++) {
          if ((((y + f * 2 + dx) % 8) + 8) % 8 < 4) dot(34 + dx + (bx - 34) * (43 - y) / 20, y, "D");
        }
      }
    });
    // 黄色い球
    part(() => {
      ell(bx, by, 13, 13, "mnoopppq");
      const a = ph * 2;
      shape(bx - 13, by - 13, bx + 13, by + 13, (x, y) => {
        const dx = x - bx, dy = y - by;
        if (dx * dx + dy * dy > 169) return null;
        const v = dy * Math.cos(a) - dx * Math.sin(a);
        const w = dx * Math.cos(a) + dy * Math.sin(a);
        const c = 5 * Math.sqrt(Math.max(0, 1 - w * w / 169));
        return Math.abs(v - c) < 1.3 ? (dx + dy > 6 ? "m" : "n") : null;
      });
      ell(bx - 5, by - 6, 3, 2.4, "5");
      dot(bx - 8, by - 2, "q");
    });
    spark(8, 12 + Math.round(2 * Math.sin(ph * 2)), f % 16 < 8 ? 2 : 1, "p", "5");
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
return bernoulli_ball_16bit;
},
function(){
const micropipette_16bit = (() => {
  const S = 74;
  const MX = -4, MY = 5;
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
    const t = f % 48;
    const press = t < 6 ? t / 6 : t < 26 ? 1 : t < 34 ? 1 - (t - 26) / 8 : 0;
    const py = Math.round(5 * press);
    // 小管
    part(() => {
      poly([[13, 47], [30, 47], [28, 57], [23, 63], [20, 63], [15, 57]], (x, y) => y > 54 ? (x < 19 ? "D" : "C") : x < 17 ? "5" : x > 26 ? "D" : "E");
      rect(14, 54, 15, 1, "B", "CDE5");
      seg(17, 49, 17, 58, 0.6, 0.6, "5");
    });
    part(() => {
      box(11, 45, 21, 4, "23455", 1);
      seg(31, 46, 36, 42, 1, 1, "4");
      box(34, 37, 10, 5, "23455", 2);
    });
    if (t > 26 && press > 0) {
      dot(21, 62, "P");
    }
    const ang = 0.78;
    xf(ang, 22, 44, 0, -2);
    // 使い捨ての先端
    part(() => {
      poly([[18, 30], [26, 30], [23, 44], [21, 44]], (x) => x < 21 ? "q" : x > 23 ? "o" : "p");
      if (press < 0.5 || t < 8) poly([[20, 37], [24, 37], [23, 43], [21, 43]], "P");
      line(20, 31, 21, 41, "5");
    });
    // 本体
    part(() => {
      cyl(19, 24, 7, 8, "12345");
      poly([[15, 6], [29, 6], [27, 25], [17, 25]], (x) => x < 19 ? "4" : x < 22 ? "5" : x > 25 ? "3" : "4");
    });
    part(() => {
      cyl(14, 2, 17, 6, "ABCDE");
      box(18, 11, 8, 8, "VWXYZ", 1);
      rect(19, 13, 6, 1, "I"); rect(19, 16, 4, 1, "I");
    });
    // 指かけ
    part(() => {
      seg(28, 7, 33, 10, 1.8, 1.8, "ABC");
      seg(33, 10, 32, 14, 1.8, 1.4, "ABC");
    });
    // 押しボタン
    part(() => {
      cyl(20, -7 + py, 5, 9 - py, "12345");
      cyl(17, -10 + py, 11, 5, "BCDE5");
    });
    // 親指
    part(() => {
      seg(35, -3 + py, 25, -12 + py, 4.6, 3.8, "tuv");
      ell(23.5, -12.5 + py, 2.4, 1.8, "STw");
    });
    part(() => {
      seg(35, -3 + py, 36, 9, 5, 4.2, "tuv");
    });
    xf(0, 0, 0, 0, 0);
    // 落ちる雫
    if (t >= 8 && t < 22) {
      const y = 43 + Math.min(16, (t - 8) * (t - 8) * 0.12);
      part(() => {
        poly([[21.5, y - 3], [24, y + 1], [19, y + 1]], "P");
        ell(21.5, y + 1, 2.3, 2.1, "OPQ5");
      });
    }
    if (t >= 22 && t <= 40) {
      part(() => {
        poly([[17, 57], [26, 57], [23, 61], [20, 61]], "P");
        rect(18, 57, 8, 1, "Q");
      });
      if (t < 28) spark(21, 53, 3, "Q", "5");
    } else {
      rect(19, 59, 5, 3, "P");
      rect(19, 59, 5, 1, "Q");
    }
    // 予備の色つき小管
    for (const [x, c, hi] of [[45, "H", "J"], [55, "C", "E"]]) {
      part(() => {
        poly([[x, 48], [x + 8, 48], [x + 7, 58], [x + 4, 62], [x + 1, 58]], (u, v) => v > 53 ? c : u < x + 3 ? "5" : "E");
        line(x + 1, 54, x + 7, 54, hi);
        box(x - 1, 45, 11, 4, "23455", 1);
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
return micropipette_16bit;
},
function(){
const diatom_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 1;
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
    const rot = f / 48 * Math.PI / 3;
    // 視野の枠
    part(() => {
      ell(34, 34, 30.5, 30.5, "VWXYZ3");
    });
    part(() => {
      ell(34, 34, 26.5, 26.5, "A");
      ell(32, 32, 23, 23, "x", "A");
    });
    // 殻
    const sweep = ph * 2;
    part(() => {
      shape(12, 12, 56, 56, (x, y) => {
        const dx = x - 34, dy = y - 34, d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) - rot;
        const sec = Math.PI / 6;
        const u = ((a / sec) % 1 + 1) % 1;
        const edge = 20 + 1.2 * Math.cos(a * 12);
        if (d > edge) return null;
        const glint = Math.cos(Math.atan2(dy, dx) - sweep) > 0.82;
        if (d > edge - 2.2) return glint ? "5" : "z";
        if (d > 16) return u < 0.5 ? (glint ? "J" : "I") : "G";
        if (d > 14.5) return glint ? "5" : "J";
        if (d > 7.5) {
          if (u < 0.14 || u > 0.86) return glint ? "5" : "q";
          const ring = Math.floor((d - 7.5) / 2.4);
          const pore = (d - 7.5) % 2.4 < 1.3 && Math.abs(u - 0.5) < (ring === 0 ? 0.16 : 0.22);
          if (pore) return glint ? "z" : "x";
          return glint ? "J" : "H";
        }
        if (d > 6) return glint ? "5" : "q";
        const v = ((a / (Math.PI / 3)) % 1 + 1) % 1;
        const petal = d < 5.5 * Math.sin(v * Math.PI);
        return petal ? (d < 2.5 ? "o" : "p") : "H";
      });
    });
    ell(34, 34, 1.6, 1.6, "q");
    // 小さな舟形の仲間
    part(() => {
      xf(-0.7, 51, 52, 0, Math.sin(ph) * 1.5);
      ell(51, 52, 9, 3.6, "yzzE");
      line(44, 52, 58, 52, "5");
      for (let x = 46; x <= 56; x += 2) { dot(x, 50, "x"); dot(x, 54, "x"); }
    });
    xf(0, 0, 0, 0, 0);
    fx(() => {
      for (let a = 3.5; a < 4.4; a += 0.04) dot(34 + Math.cos(a) * 24, 34 + Math.sin(a) * 24, "D");
      dot(13 + Math.sin(ph) * 2, 42, "z"); dot(52, 17 + Math.cos(ph) * 2, "z");
      dot(20, 53, "D");
    });
    spark(21, 17, f % 24 < 10 ? 3 : 1, "E", "5");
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
return diatom_16bit;
},
function(){
const limbo_dance_16bit = (() => {
  const S = 76;
  const MX = 4, MY = 2;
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
    const dip = Math.round(1.5 + 1.5 * Math.sin(ph * 2));
    const bar = 17 + dip;
    // 支柱
    for (const x of [4, 59]) {
      part(() => {
        cyl(x, 11, 5, 49, "klwwl");
        for (let y = 15; y < 56; y += 9) cyl(x, y, 5, 4, "abcde");
        ell(x + 2, 10, 3.6, 3.6, "mnopq");
        box(x - 2, 59, 9, 5, "fghij", 1);
      });
    }
    // 横棒と花飾り
    part(() => {
      seg(7, bar, 34, bar + 1.2, 2, 2, "ghj");
      seg(34, bar + 1.2, 60, bar, 2, 2, "ghj");
    });
    const flowers = [[14, "P"], [24, "p"], [34, "d"], [44, "D"], [54, "P"]];
    flowers.forEach(([x, c], i) => {
      const sw = Math.round(1.5 * Math.sin(ph * 3 + i));
      const y = bar + 6 + (i % 2);
      line(x, bar + 2, x + sw, y - 2, "G");
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * Math.PI * 2 + sw * 0.25;
          ell(x + sw + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.6, 1.6, c);
        }
        ell(x + sw, y, 1.2, 1.2, c === "p" ? "n" : "q");
      });
    });
    // 反り返ってくぐる人
    const mx = Math.round(4 * Math.sin(ph));
    const b = Math.round(Math.abs(Math.sin(ph * 4)));
    xf(0, 0, 0, mx, 0);
    part(() => {
      seg(34, 46, 45, 46, 3.4, 2.8, "stu");
      seg(45, 46, 43 + b, 59, 2.6, 2, "stu");
      box(40 + b, 59, 8, 4, "VWXYZ", 1);
    });
    part(() => {
      seg(31, 42, 16, 52, 2.2, 1.6, "tuv");
    });
    // 胴
    part(() => {
      seg(22, 40, 34, 46, 5.4, 4.6, "ABC");
      seg(22, 39, 31, 43, 1.2, 1.2, "D");
    });
    part(() => {
      seg(33, 45, 37, 46, 4.8, 4.4, "mno");
    });
    // 手前の脚
    part(() => {
      seg(37, 47, 50, 42 - b, 3.6, 3, "tuv");
      seg(50, 42 - b, 51, 58, 2.8, 2.1, "tuv");
      box(48, 58, 9, 5, "abcde", 2);
    });
    part(() => {
      seg(34, 46, 42, 45, 4, 3.6, "mop");
    });
    // 頭
    part(() => {
      ell(14, 37, 7.5, 7, "stuuv");
      ell(11, 39.5, 6, 6, "ffgh");
      ell(16, 34.5, 6, 3.6, "ffgh");
    });
    part(() => {
      ell(14.5, 37, 5.2, 5, "tuuvv");
      dot(14, 34, "K"); dot(15, 34, "K"); dot(17, 36, "K"); dot(18, 37, "K");
      dot(15, 39, "a"); dot(16, 40, "a");
      dot(12, 37, "S"); dot(13, 37, "S");
    });
    part(() => {
      seg(23, 39, 30, 32, 2.4, 1.8, "tuv");
      seg(30, 32, 39, 33, 1.8, 1.5, "tuv");
    });
    xf(0, 0, 0, 0, 0);
    fx(() => {
      line(10 + mx, 55, 15 + mx, 55, "3");
      line(7 + mx + 3, 59, 13 + mx + 3, 59, "3");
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
return limbo_dance_16bit;
},
function(){
const three_legged_race_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 1;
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
    const ph = f / 48 * Math.PI * 8;
    const s = Math.sin(ph);
    const bob = -Math.round(Math.abs(Math.cos(ph)) * 2);
    const out = Math.round(Math.max(0, s) * 5);
    const inn = Math.round(Math.max(0, -s) * 5);
    const leg = (hx, fx0, lift, shoe) => {
      part(() => {
        const ky = 49 + bob - lift * 0.3;
        seg(hx, 44 + bob, fx0, ky + 2, 3.2, 2.7, "tuv");
        seg(fx0, ky + 2, fx0, 57 - lift, 2.7, 2.2, "tuv");
        box(fx0 - 4, 57 - lift, 9, 6, shoe, 2);
      });
    };
    leg(18, 15, out, "VWXYZ");
    leg(50, 53, out, "VWXYZ");
    leg(27, 30, inn, "VWXYZ");
    leg(41, 38, inn, "VWXYZ");
    // 結んだ鉢巻
    const ty = 49 - inn;
    part(() => {
      box(27, ty, 15, 4, "abcde", 1);
    });
    part(() => {
      ell(34, ty + 1.5, 2.4, 2.4, "bcde");
      seg(34, ty + 2, 32 - (f % 8 < 4 ? 1 : 0), ty + 6, 1, 0.6, "c");
      seg(34, ty + 2, 36, ty + 6, 1, 0.6, "b");
    });
    const kid = (cx, shirt, hair, side) => {
      // 胴と短パン
      part(() => {
        box(cx - 10, 40 + bob, 20, 8, "AABBC", 2);
      });
      part(() => {
        poly([[cx - 8, 28 + bob], [cx + 8, 28 + bob], [cx + 10, 43 + bob], [cx - 10, 43 + bob]], (x) => x < cx - 5 ? shirt[2] : x > cx + 5 ? shirt[0] : shirt[1]);
        rect(cx - 4, 33 + bob, 9, 6, "5");
        rect(cx - 1, 34 + bob, 3, 4, shirt[0]);
      });
      // 外側の腕
      part(() => {
        const swing = Math.round(s * 4) * side;
        seg(cx + side * 8, 31 + bob, cx + side * 14, 36 + bob, 2.8, 2.4, shirt);
        seg(cx + side * 14, 36 + bob, cx + side * 14, 31 + bob - swing, 2.2, 2.2, "tuv");
        ell(cx + side * 14, 30 + bob - swing, 2.8, 2.8, "tuv");
      });
      // 頭
      part(() => {
        ell(cx, 18 + bob, 12, 11.5, "stuuv");
        shape(cx - 13, 5 + bob, cx + 13, 22 + bob, (x, y) => {
          const nx = (x - cx) / 12.8, ny = (y - 17 - bob) / 11.8;
          if (nx * nx + ny * ny > 1) return null;
          if (y > 14 + bob + (Math.abs(x - cx) > 9 ? 6 : 0) + (((x | 0) % 4) < 2 ? 1 : -1)) return null;
          return nx + ny < -0.75 ? hair[2] : nx > 0.5 ? hair[0] : hair[1];
        });
        rect(cx - 12, 13 + bob, 25, 3, "d", hair);
        rect(cx - 12, 13 + bob, 14, 1, "e", "d");
      });
      for (const ex of [cx - 5, cx + 4]) {
        rect(ex, 19 + bob, 2, 3, "V");
        dot(ex, 19 + bob, "5");
      }
      ell(cx - 7.5, 24 + bob, 1.8, 1.1, "S");
      ell(cx + 7.5, 24 + bob, 1.8, 1.1, "S");
      poly([[cx - 2.5, 24.5 + bob], [cx + 3, 24.5 + bob], [cx + 0.5, 28 + bob]], "a");
    };
    kid(21, "ABC", "ffgh", -1);
    kid(47, "FGH", "VWXY", 1);
    // 肩を組む腕
    part(() => {
      seg(27, 31 + bob, 41, 32 + bob, 2.4, 2.4, "BCD");
      ell(42, 32 + bob, 2.6, 2.4, "tuv");
    });
    // 土煙
    const p = (f % 6) / 6;
    for (const sd of [-1, 1]) {
      const x = 34 + sd * (23 + p * 4);
      part(() => {
        ell(x, 60 - p * 3, 3.6 - p * 1.6, 3 - p * 1.4, "rkll");
        ell(x - sd * 5, 62 - p, 2.2 - p, 2 - p, "rkll");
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
return three_legged_race_16bit;
},
function(){
const checkers_board_16bit = (() => {
  const S = 74;
  const MX = 3, MY = -2;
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
    const t = (f + 14) % 48;
    const P = (u, v) => [34 + (u - 4) * (5.8 + v * 0.2), 17 + v * 4.8];
    // 盤の厚み
    part(() => {
      poly([[8, 56], [60, 56], [65, 58], [63, 63], [5, 63], [3, 58]], "g");
      rect(5, 61, 59, 2, "f");
    });
    part(() => {
      poly([[10, 15], [58, 15], [65, 57], [3, 57]], "h");
      line(10, 15, 58, 15, "j");
      line(10, 15, 3, 57, "i");
      shape(0, 17, 67, 55, (x, y) => {
        const v = (y - 17) / 4.8, u = (x - 34) / (5.8 + v * 0.2) + 4;
        if (u < 0 || u >= 8 || v < 0 || v >= 8) return null;
        return (Math.floor(u) + Math.floor(v)) % 2 ? (u % 1 < 0.25 ? "h" : "g") : (u % 1 < 0.25 ? "w" : "l");
      });
    });
    const piece = (x, y, ramp, crown) => {
      part(() => {
        ell(x, y + 1, 4.6, 2.8, ramp[0]);
        ell(x, y - 1, 4.6, 2.8, ramp[2]);
        ell(x, y - 1, 2.8, 1.5, ramp[1]);
        line(x - 2, y - 3, x, y - 3, ramp[3]);
      });
      if (crown) {
        part(() => {
          poly([[x - 4.5, y - 5], [x - 4.5, y - 11], [x - 2, y - 8], [x, y - 12], [x + 2, y - 8], [x + 4.5, y - 11], [x + 4.5, y - 5]], "p");
          rect(x - 4, y - 6, 9, 2, "n");
          dot(x, y - 7, "d");
        });
      }
    };
    const black = "VWXZ", red = "abde";
    const at = (i, j, ramp) => {
      const p = P(i + 0.5, j + 0.5);
      piece(p[0], p[1], ramp);
    };
    at(1, 0, black); at(5, 0, black); at(7, 0, black); at(0, 1, black); at(6, 1, black);
    // 取られる駒
    const mid = P(3.5, 4.5);
    if (t < 20 || t >= 42) piece(mid[0], mid[1], black);
    at(0, 7, red); at(4, 7, red); at(6, 7, red); at(7, 6, red);
    // 跳ぶ駒
    const a = P(2.5, 5.5), b = P(4.5, 3.5);
    let k = 0, crown = false;
    if (t >= 8 && t < 20) k = (t - 8) / 12;
    else if (t >= 20 && t < 42) { k = 1; crown = true; }
    const x = a[0] + (b[0] - a[0]) * k;
    const y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 14;
    if (k > 0 && k < 1) {
      fx(() => {
        for (let j = 1; j <= 5; j++) {
          const q = k - j * 0.09;
          if (q > 0) dot(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * 14, "e");
        }
      });
    }
    piece(x, y, red, crown);
    if (crown) {
      const r = (t >> 2) % 2;
      spark(b[0] - 8, b[1] - 12, 2 + r, "o", "5");
      spark(b[0] + 9, b[1] - 8, 3 - r, "o", "5");
      spark(b[0], b[1] - 17, 1 + r, "p", "5");
    }
    if (t >= 20 && t < 27) {
      const d = (t - 19) * 1.2;
      for (const q of [[-1, -1], [1, -1], [-1, 0.4], [1, 0.4]]) spark(mid[0] + q[0] * d, mid[1] + q[1] * d - 1, 1, "3", "5");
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
return checkers_board_16bit;
},
function(){
const smartball_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 1;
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
    // 脚
    part(() => {
      box(9, 58, 7, 6, "fghij", 1);
      box(52, 58, 7, 6, "fghij", 1);
    });
    // 外枠と盤面
    part(() => {
      poly([[15, 4], [53, 4], [64, 59], [4, 59]], (x, y) => y < 6 ? "j" : x < 34 - (y - 4) * 0.34 - 17 ? "i" : x > 34 + (y - 4) * 0.34 + 16 ? "g" : "h");
      rect(4, 57, 61, 3, "g");
    });
    part(() => {
      poly([[18, 8], [50, 8], [59, 54], [9, 54]], (x, y) => y < 11 ? "F" : (x + y * 2) % 9 < 1 ? "H" : "G");
    });
    // 上部の飾り灯
    const hit = f % 16 >= 11;
    for (let k = 0; k < 5; k++) {
      part(() => {
        ell(22 + k * 6, 13, 2.2, 2.2, (hit || (k + (f >> 2)) % 3 === 0) ? "opq5" : "mmnn");
      });
    }
    // 打ち出しの仕切り
    line(48, 17, 55, 52, "3");
    line(49, 17, 56, 52, "1");
    // 釘
    const pins = [[24, 20], [31, 19], [38, 20], [44, 19], [20, 27], [28, 26], [35, 27], [42, 26], [48, 28], [17, 36], [25, 35], [33, 36], [41, 35], [49, 37], [14, 45], [30, 45], [46, 44]];
    for (const p of pins) {
      dot(p[0], p[1], "5"); dot(p[0] + 1, p[1], "3"); dot(p[0], p[1] + 1, "2"); dot(p[0] + 1, p[1] + 1, "K");
    }
    // 穴
    const holes = [[22, 47], [37, 49], [50, 47]];
    const active = Math.floor(f / 16) % 3;
    holes.forEach((h, i) => {
      part(() => {
        ell(h[0], h[1], 5.2, 3.8, hit && i === active ? "opq5" : "nop");
        ell(h[0], h[1], 3.6, 2.5, "V");
      });
    });
    // 転がる大玉
    const paths = [
      [[41, 16], [36, 23], [39, 31], [29, 32], [29, 40], [22, 46]],
      [[27, 16], [32, 23], [24, 31], [37, 31], [33, 41], [37, 48]],
      [[35, 16], [45, 23], [38, 31], [46, 32], [52, 39], [50, 46]]
    ];
    const ball = (p, t) => {
      const n = p.length - 1, q = Math.min(n - 0.001, t * n), i = Math.floor(q), u = q - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u;
      const y = p[i][1] + (p[i + 1][1] - p[i][1]) * u - Math.sin(u * Math.PI) * 1.5;
      const r = t > 0.9 ? 3.6 - (t - 0.9) * 18 : 3.6;
      part(() => {
        ell(x, y, r, r, "23455");
        if (r > 3) dot(x - 1, y - 1, "5");
      });
    };
    const local = f % 16;
    if (local < 13) ball(paths[active], local / 12.5);
    ball(paths[(active + 1) % 3], 0.1 + local / 80);
    if (hit) {
      const h = holes[active];
      spark(h[0], h[1] - 7, 3, "p", "5");
      spark(h[0] - 8, h[1] - 3, 1, "p", "5");
      spark(h[0] + 8, h[1] - 3, 1, "p", "5");
    }
    // 打ち出し棒
    part(() => {
      const pull = f % 16 < 4 ? 2 : 0;
      cyl(54, 55 + pull, 4, 5, "12345");
      ell(56, 60 + pull, 3.5, 2.8, "abcde");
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
return smartball_16bit;
},
function(){
const deep_fryer_16bit = (() => {
  const S = 72;
  const MX = 0, MY = 2;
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
    let up = 0;
    if (t >= 10 && t < 18) up = (t - 10) / 8;
    else if (t >= 18 && t < 40) up = 1;
    else if (t >= 40) up = 1 - (t - 40) / 8;
    const dy = Math.round(-19 * up);
    // 本体
    part(() => {
      box(6, 40, 50, 21, "12345", 3);
      box(9, 60, 8, 4, "VWXYZ", 1);
      box(45, 60, 8, 4, "VWXYZ", 1);
    });
    part(() => {
      box(12, 46, 38, 11, "VWXXY", 2);
    });
    part(() => {
      ell(22, 51.5, 4.2, 4.2, "abcde");
      line(22, 48, 22, 51, "5");
    });
    ell(34, 51, 2, 2, f % 16 < 8 ? "de" : "aab");
    ell(42, 51, 2, 2, "HIJ");
    // 油槽の口
    part(() => {
      poly([[10, 32], [52, 32], [57, 42], [5, 42]], (x, y) => y < 34 ? "3" : "4");
      line(6, 41, 56, 41, "5");
    });
    part(() => {
      poly([[13, 34], [49, 34], [52, 40], [10, 40]], (x, y) => y < 36 ? "n" : x > 42 ? "o" : "p");
      line(14, 38, 22, 38, "q");
    });
    // 泡
    for (let k = 0; k < 9; k++) {
      const ph = (f * 3 + k * 17) % 24;
      const x = 13 + (k * 13) % 36, y = 36 + (k * 7) % 4;
      if (ph < 16) {
        const r = 0.6 + ph / 10;
        fx(() => {
          ell(x, y, r, r, "q");
          if (r > 1.2) dot(x, y, "o");
          dot(x - 1, y - 1, "5");
        });
      }
    }
    // 網かご
    const top = 29 + dy, bot = 41 + dy;
    const clip = up < 0.3 ? 37 : 99;
    // 揚がった具
    const food = [[22, 29, 6, 4.5], [33, 27, 6.5, 5], [42, 30, 5, 4], [28, 31, 5.5, 4]];
    for (const q of food) {
      if (q[1] + dy - q[3] > clip) continue;
      part(() => {
        ell(q[0], q[1] + dy, q[2], q[3], "ghiiopp");
        dot(q[0] - 2, q[1] + dy - 2, "q");
        dot(q[0] + 2, q[1] + dy - 1, "h");
        dot(q[0], q[1] + dy + 1, "g");
      });
    }
    part(() => {
      shape(14, top, 48, Math.min(bot, clip), (x, y) => {
        if (y < top + 2) return "4";
        const taper = (y - top) * 0.2;
        if (x < 14 + taper || x > 48 - taper) return null;
        if (y > bot - 2 || x < 15.5 + taper || x > 46.5 - taper) return "3";
        const a = ((Math.round(x) + Math.round(y - top)) % 5) === 0;
        const b = ((Math.round(x) - Math.round(y - top) + 100) % 5) === 0;
        return a || b ? "2" : null;
      });
    });
    part(() => {
      seg(47, top + 1, 54, top - 2, 1.2, 1.2, "123");
      seg(54, top - 2, 63, top - 3, 2.6, 2.6, "VWY");
    });
    // 油のしずくと湯気
    if (up > 0.5) {
      const d = (f % 8);
      fx(() => {
        dot(20, bot + 1 + d * 0.8, "o"); dot(20, bot + d * 0.8, "p");
        dot(37, bot + 1 + ((d + 4) % 8) * 0.8, "o");
        for (const x0 of [20, 33, 44]) {
          for (let k = 0; k < 7; k++) {
            const y = 17 - k + 3 - ((f % 6) / 2) + (x0 === 33 ? -3 : 0);
            dot(x0 + Math.sin((k + f * 0.5) * 0.9) * 1.6, y, k < 4 ? "4" : "3");
          }
        }
      });
      spark(55, 14, 1 + (f >> 2) % 2, "p", "5");
    } else {
      fx(() => {
        for (const x0 of [17, 31, 45]) {
          for (let k = 0; k < 8; k++) dot(x0 + Math.sin((k + f * 0.8) * 0.8) * 2, 20 - k + (x0 % 3) * 2, k < 4 ? "4" : "3");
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
return deep_fryer_16bit;
},
function(){
const chest_freezer_16bit = (() => {
  const S = 72;
  const MX = 1, MY = 0;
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
    let o = 1;
    if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
    else if (f >= 28 && f < 36) o = 0;
    else if (f >= 36 && f < 44) o = (f - 35) / 8;
    // 開いたふたの裏側
    const lift = Math.round(22 * o);
    if (o > 0) {
      part(() => {
        poly([[9, 31 - lift], [59, 31 - lift], [61, 32], [7, 32]], "4");
        poly([[12, 34 - lift], [56, 34 - lift], [57, 30], [11, 30]], (x, y) => y < 36 - lift ? "2" : x > 45 ? "3" : "E");
        line(16, 28, 16 + 6 * o, 34 - lift + 3, "5");
        line(20, 29, 20 + 6 * o, 34 - lift + 3, "5");
      });
      part(() => {
        box(25, 29 - lift, 18, 4, "12345", 1);
      });
    }
    // 庫内
    part(() => {
      poly([[7, 32], [61, 32], [64, 42], [4, 42]], "4");
      poly([[10, 34], [58, 34], [60, 41], [8, 41]], (x, y) => y < 36 ? "A" : "B");
    });
    // 氷菓子
    if (o > 0.15) {
      const pops = [[14, "abcde", "j"], [23, "mnopq", "j"], [33, "NOPQT", "j"], [42, "FGHIJ", "j"], [50, "BCDE5", "j"]];
      pops.forEach(([x, r], i) => {
        const y = 31 + (i % 2) * 2 + (o < 0.7 ? 3 : 0);
        part(() => {
          box(x, y, 7, 40 - y, r, 3);
          dot(x + 2, y + 2, "5");
        });
      });
    }
    // 本体
    part(() => {
      box(4, 40, 61, 21, "23455", 2);
      box(8, 60, 8, 4, "VWXYZ", 1);
      box(52, 60, 8, 4, "VWXYZ", 1);
    });
    rect(6, 43, 57, 2, "C");
    rect(6, 45, 57, 1, "A");
    for (let k = 0; k < 5; k++) rect(46, 49 + k * 2, 14, 1, "2");
    part(() => {
      box(9, 49, 16, 8, "12345", 1);
    });
    ell(13, 53, 1.8, 1.8, "HIJ");
    ell(20, 53, 1.8, 1.8, f % 12 < 6 ? "DE5" : "BBC");
    // 閉じたふた
    if (o === 0) {
      part(() => {
        poly([[8, 33], [60, 33], [64, 40], [4, 40]], (x, y) => y < 35 ? "5" : x > 48 ? "3" : "4");
        rect(4, 40, 61, 3, "3");
        box(26, 39, 16, 4, "12345", 1);
      });
    }
    // 冷気
    const puff = (x, y, r) => {
      part(() => {
        ell(x, y, r, r * 0.75, "DE55");
        ell(x + r * 0.9, y + 1, r * 0.65, r * 0.55, "DE55");
      });
    };
    if (o > 0.4) {
      const p = (f % 12) / 12;
      puff(9 - p * 2, 41 + p * 9, 4 - p * 1.5);
      puff(54 + p * 3, 40 + p * 10, 4.2 - p * 1.5);
      puff(29 - p * 3, 40 + p * 5, 3.2 - p * 1.5);
      fx(() => {
        dot(12, 24 - p * 8, "E"); dot(56, 22 - p * 9, "E"); dot(34, 20 - p * 8, "D");
      });
      spark(55, 14, 2, "D", "5");
      spark(13, 19, 1 + (f >> 3) % 2, "D", "5");
    } else {
      puff(7 + (o === 0 ? (f - 28) * 0.2 : 0), 34, 2.4);
      puff(58, 33 - (f % 8) * 0.4, 2.4);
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
return chest_freezer_16bit;
},
function(){
const mosquito_racket_16bit = (() => {
  const S = 72;
  const MX = -2, MY = 2;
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
    const t = (f + 24) % 48;
    const zap = t >= 24 && t < 34;
    const kick = zap && t % 2 === 0 ? 1 : 0;
    const a = -0.72;
    xf(a, 27, 26, kick, 0);
    // 持ち手
    part(() => {
      poly([[23, 43], [31, 43], [30, 52], [24, 52]], (x) => x < 26 ? "p" : x > 28 ? "n" : "o");
      cyl(22, 50, 11, 19, "mnopq");
      for (let y = 57; y < 66; y += 3) rect(23, y, 9, 1, "n");
      box(21, 67, 13, 3, "VWXYZ", 1);
    });
    part(() => {
      box(25, 52, 5, 5, "abcde", 2);
    });
    // 網の枠
    part(() => {
      ell(27, 25, 19, 21, "mnoopq");
      ell(27, 25, 15.5, 17.5, ".");
    });
    // 網
    shape(11, 7, 43, 43, (x, y) => {
      const nx = (x - 27) / 16, ny = (y - 25) / 18;
      if (nx * nx + ny * ny > 1) return null;
      const u = Math.round(x - 27), v = Math.round(y - 25);
      if (((u % 5) + 5) % 5 === 0) return "3";
      if (((v % 5) + 5) % 5 === 0) return "2";
      return "W";
    });
    xf(0, 0, 0, 0, 0);
    // 蚊
    const mosquito = (x, y, wing) => {
      fx(() => {
        ell(x - 3, y - 4 + wing, 3.2, 1.8, "E");
        ell(x + 3, y - 4 + wing, 3.2, 1.8, "4");
        line(x - 2, y + 2, x - 5, y + 5, "V");
        line(x, y + 2, x - 1, y + 6, "V");
        line(x + 2, y + 2, x + 4, y + 5, "V");
        line(x - 3, y, x - 7, y + 2, "V");
      });
      part(() => {
        ell(x + 2, y + 1, 3.6, 2, "VWXY");
        ell(x - 2, y - 1, 2.2, 2.2, "VWXY");
        line(x + 1, y, x + 1, y + 2, "3");
        line(x + 4, y, x + 4, y + 2, "3");
        dot(x - 3, y - 2, "d");
      });
    };
    if (t < 24) {
      const k = t / 24;
      mosquito(57 - 25 * k + Math.sin(k * 14) * 2, 9 + 14 * k + Math.cos(k * 17) * 2, t % 2);
    } else if (zap) {
      const x = 30, y = 23, n = (t - 24);
      fx(() => {
        const R = 10 + (n % 3) * 2;
        const pts = [];
        for (let i = 0; i < 16; i++) {
          const an = i / 16 * Math.PI * 2 + (n % 2) * 0.2;
          const r = i % 2 ? R * 0.4 : R + (i % 4 ? 3 : 0);
          pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
        }
        poly(pts, "D");
        ell(x, y, R * 0.5, R * 0.5, "E");
        ell(x, y, R * 0.3, R * 0.3, "5");
        line(x + 9, y - 6, x + 15, y - 8, "E");
        line(x + 15, y - 8, x + 14, y - 13, "E");
        line(x + 14, y - 13, x + 21, y - 15, "D");
        line(x - 8, y + 6, x - 15, y + 7, "E");
        line(x - 15, y + 7, x - 17, y + 13, "D");
      });
      spark(x - 14, y - 12, 2, "D", "5");
    } else {
      const k = (t - 34) / 14;
      part(() => {
        ell(30 + k * 3, 21 - k * 9, 3.4 * (1 - k) + 1, 3 * (1 - k) + 1, "XYZ3");
      });
      mosquito(62 - (t - 34) * 0.35, 10 - k, t % 2);
    }
    spark(57, 24, f % 16 < 8 ? 2 : 1, "p", "5");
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
return mosquito_racket_16bit;
}
]);
