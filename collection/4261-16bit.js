window.pixelBatch("4261-16bit",[
function(){
const yerba_mate_16bit = (() => {
  // マテ茶
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    // 銀のストロー（奥側）
    part(() => {
      seg(36, 30, 49, 9, 1.8, 1.8, "Y");
      seg(49, 9, 57, 8, 1.8, 2.2, "Y");
      line(35, 29, 48, 9, "z"); line(49, 8, 56, 7, "z");
    });
    // ひょうたん形の器
    part(() => {
      ell(31, 46, 21, 16, "fghij");
      ell(31, 29, 14, 9, "fghij");
      poly([[18, 28], [44, 28], [46, 40], [16, 40]], lx => tone((lx - 16) / 30, "fghij"));
    });
    // 革の縫い目と帯
    part(() => {
      shape(8, 40, 54, 52, (lx, ly) => {
        const nx = (lx - 31) / 21;
        if (Math.abs(nx) > 0.985) return null;
        const cy = 44 + 4 * Math.sqrt(1 - nx * nx);
        if (Math.abs(ly - cy) > 3.2) return null;
        if (Math.abs(ly - cy) > 1.8) return (Math.round(lx) % 4 < 2) ? "u" : "f";
        return tone((lx - 10) / 42, "fgghh");
      });
      poly([[31, 45], [35, 48.5], [31, 52], [27, 48.5]], (lx, ly) => ly < 48 ? "q" : "o");
    });
    for (let y = 33; y < 62; y += 4) { dot(31, y < 43 || y > 53 ? y : 32, "u"); }
    part(() => { rect(21, 59, 21, 3, lx => tone((lx - 21) / 20, "VXYZz")); });
    // 金属の口縁
    part(() => {
      ell(31, 25, 16, 6, "Y");
      ell(31, 24, 15, 4.8, "Z");
      ell(31, 25, 12.5, 3.8, "f");
    });
    // 刻んだ茶葉
    part(() => {
      ell(31, 24, 12, 4, "ABCD");
      const leaf = [[21, 23], [25, 21], [29, 24], [33, 20], [37, 23], [41, 24], [27, 26], [34, 26], [31, 22], [23, 25], [39, 21]];
      leaf.forEach(([x, y], i) => {
        dot(x, y, "BCDE"[i % 4]);
        dot(x + 1, y, "ABCD"[(i + 1) % 4]);
        dot(x, y - 1, i % 3 ? "D" : "E");
      });
    });
    part(() => { seg(36, 26, 40, 18, 1.8, 1.8, "Y"); line(35, 25, 39, 18, "z"); });
    // ストローを走る光
    const t = f % 24;
    if (t < 14) {
      const u = t / 13;
      const x = 36 + 13 * u, y = 25 - 16 * u + (u < 0.3 ? -6 : 0) * 0;
      sparkle(Math.round(x), Math.round(Math.max(y, 9)), t % 4 < 2 ? 2 : 1, "I", "W");
    }
    steam(20, 17, 13, f, "Z", "z");
    steam(29, 16, 11, f + 20, "Z", "z");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return yerba_mate_16bit;
},
function(){
const chicha_morada_16bit = (() => {
  // チチャ・モラーダ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    // 水差し
    const bob = Math.round(Math.sin(ph * 2));
    part(() => {
      seg(51, 17, 61, 22, 2.4, 2.4, "I");
      seg(61, 22, 60, 40, 2.4, 2.4, "I");
      seg(60, 40, 52, 46, 2.4, 2.4, "I");
      line(60, 24, 59, 38, "J");
    });
    part(() => {
      poly([[20, 10], [27, 13], [53, 13], [52, 20], [56, 34], [57, 50], [53, 61], [31, 61], [27, 50], [28, 34], [31, 21]], lx => tone((lx - 27) / 30, "IIJJz"));
    });
    const surf = x => 23 + Math.sin(x * 0.4 + ph * 4) * 1.1;
    shape(29, 20, 55, 58, (lx, ly) => {
      if (!inside([[32, 21], [51, 21], [54, 34], [55, 50], [51, 58], [33, 58], [29, 50], [30, 34]], lx, ly)) return null;
      if (ly < surf(lx)) return null;
      if (ly < surf(lx) + 2) return "O";
      return tone((lx - 29) / 26, "LLMNM");
    });
    // 果実と氷
    const cube = (x, y, r) => part(() => {
      poly([[x - 4, y - 2 + r], [x + 1, y - 4], [x + 5, y - r], [x + 4, y + 4 - r], [x - 2, y + 5], [x - 4 - r, y + 3]], (lx, ly) => ly < y - 1 ? "W" : lx > x + 2 ? "P" : "J");
      line(x - 2, y, x + 2, y - 1, "W");
    });
    cube(37, 28 + bob, 1);
    cube(48, 29 - bob, 0);
    cube(43, 37 + bob, 2);
    for (const [x, y, ramp, k] of [[35, 45, "nopq", 1], [49, 43, "bcde", -1], [41, 52, "BCDE", 1], [49, 53, "nopq", -1]]) {
      const yy = y + Math.round(Math.sin(ph * 2 + x) * 0.8);
      part(() => { box(x - 3, yy - 3, 6, 6, ramp[0] + ramp[0] + ramp[1] + ramp[2] + ramp[3]); });
    }
    line(32, 27, 31, 44, "P"); line(33, 27, 32, 36, "W"); line(53, 45, 52, 54, "O");
    part(() => { seg(20, 10, 28, 13, 1, 1, "z"); line(27, 13, 53, 13, "W"); });
    // 受けのグラス
    part(() => {
      poly([[6, 40], [28, 40], [25, 62], [9, 62]], lx => tone((lx - 6) / 22, "IIJJz"));
    });
    const lv = 49 + Math.round(Math.sin(ph * 6) * 0.6);
    shape(8, lv - 1, 27, 59, (lx, ly) => {
      const e = (ly - 40) * 0.13;
      if (lx < 8.5 + e || lx > 25.5 - e) return null;
      if (ly < lv + Math.sin(lx * 0.8 + ph * 8) * 0.8) return null;
      if (ly < lv + 1.5) return "O";
      return tone((lx - 8) / 18, "LLMNM");
    });
    line(9, 42, 11, 57, "W");
    ell(17, 40.5, 11, 1.6, "z");
    // 注がれる流れ
    part(() => {
      let px = 21, py = 11;
      for (let k = 1; k <= 12; k++) {
        const u = k / 12;
        const nx = 22 - 7 * Math.sin(u * Math.PI / 2) + Math.sin(k * 0.9 - ph * 8) * 0.5;
        const ny = 11 + u * u * 20 + u * (lv - 31);
        seg(px, py, nx, ny, 2.5 - u, 2.4 - u, (k - f + 48) % 4 < 2 ? "N" : "O");
        px = nx; py = ny;
      }
    });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 4) % 12;
      const s = i === 1 ? -1 : 1;
      glint(17 + s * (2 + t * 0.5) + (i === 2 ? 2 : 0), lv - 3 - Math.sin(t * Math.PI / 12) * 4, "O");
    }
    if (f % 24 < 8) sparkle(51, 18, 2, "I", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return chicha_morada_16bit;
},
function(){
const eggnog_cup_16bit = (() => {
  // エッグノッグ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    const puff = Math.sin(ph * 2);
    // 取っ手
    part(() => {
      seg(47, 33, 57, 35, 3, 3, "c");
      seg(57, 35, 58, 46, 3, 3, "c");
      seg(58, 46, 47, 53, 3, 3, "b");
      line(49, 32, 56, 33, "e");
    });
    // 本体
    part(() => {
      poly([[10, 29], [50, 29], [49, 53], [44, 60], [16, 60], [11, 53]], lx => tone((lx - 10) / 40, "abcde"));
    });
    const band = ramp => lx => tone((lx - 10) / 40, ramp);
    rect(11, 40, 39, 10, band("ABCDE"));
    rect(11, 38, 39, 1, band("tuvWW"));
    rect(11, 51, 39, 1, band("tuvWW"));
    for (let x = 15; x <= 45; x += 10) {
      line(x, 42, x, 48, "v"); line(x - 3, 45, x + 3, 45, "v");
      line(x - 2, 43, x + 2, 47, "v"); line(x - 2, 47, x + 2, 43, "v");
      dot(x, 45, "d");
      dot(x + 5, 42, "d"); dot(x + 5, 48, "d");
    }
    for (let x = 14; x <= 46; x += 4) dot(x, 55, "q");
    part(() => { ell(30, 29, 21, 5.5, "u"); ell(30, 29, 18.5, 4, "p"); });
    // 肉桂の棒
    part(() => {
      seg(36, 27, 50, 8, 2.8, 2.8, "h");
      line(35, 25, 48, 8, "i");
      line(38, 28, 51, 10, "g");
      ell(50, 8, 2.8, 2.8, "i");
      dot(50, 8, "f"); dot(49, 8, "g"); dot(51, 9, "g");
    });
    // 泡
    part(() => {
      ell(20, 27, 7 + puff * 0.8, 4.5 + puff, "uvvWW");
      ell(29, 24 - puff, 9 - puff * 0.6, 6.5 + puff * 0.8, "uvvWW");
      ell(39, 27, 7 - puff * 0.8, 4.5 - puff * 0.8, "uvvWW");
      ell(24, 29, 6, 3, "uvvW");
      ell(35, 29, 6, 3, "uvvW");
    });
    for (const [x, y] of [[22, 25], [26, 22], [30, 20], [33, 24], [28, 26], [19, 28], [38, 27], [31, 28]]) {
      dot(x, y - Math.round(puff * 0.7), (x % 3) ? "g" : "h");
    }
    const t = f % 16;
    if (t < 10) { glint(15 + (f < 24 ? 0 : 29), 21 - t * 0.6, "v"); }
    steam(17, 18, 12, f, "Z", "z");
    steam(29, 14, 9, f + 18, "Z", "z");
    steam(41, 19, 9, f + 34, "Z", "z");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eggnog_cup_16bit;
},
function(){
const treasure_ship_16bit = (() => {
  // 七福の宝船
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    const bob = Math.round(1.5 * Math.sin(ph * 2));
    const tilt = 0.05 * Math.sin(ph * 2 + 1.2);
    const billow = 2.5 + 1.8 * Math.sin(ph * 4);
    xf(tilt, 34, 48, 0, bob);
    // 帆柱と帆
    part(() => { rect(33, 7, 3, 36, "g"); rect(33, 7, 1, 36, "i"); });
    part(() => {
      shape(15, 10, 58, 34, (lx, ly) => {
        const v = (ly - 10) / 24;
        const push = Math.sin(v * Math.PI) * billow;
        const l = 18 + push * 0.6, r = 51 + push;
        if (lx < l || lx > r) return null;
        const u = (lx - l) / (r - l);
        const stripe = Math.round(ly) % 6 === 0;
        if (stripe) return u > 0.75 ? "m" : "n";
        return u < 0.12 ? "o" : u < 0.5 ? "p" : u < 0.62 ? "q" : u < 0.85 ? "p" : "o";
      });
      ell(35 + billow * 0.8, 22, 6, 6, "bcde");
    });
    part(() => { rect(16, 8, 37, 3, "h"); rect(16, 8, 37, 1, "j"); });
    part(() => { poly([[36, 4], [46 + Math.round(billow), 5], [36, 8]], "d"); });
    // 米俵
    const bale = (x, y) => part(() => {
      ell(x, y, 6.5, 4.6, "hij5");
      for (const d of [-3, 3]) line(x + d, y - 3, x + d, y + 3, "g");
      ell(x - 6, y, 1.6, 3.6, "n");
    });
    bale(18, 40); bale(29, 41); bale(23, 35);
    // 珊瑚
    part(() => {
      seg(49, 44, 50, 31, 1.6, 1.2, "c");
      seg(50, 38, 57, 33, 1.2, 0.9, "d");
      seg(50, 35, 45, 30, 1.1, 0.8, "d");
      seg(54, 36, 54, 30, 0.9, 0.7, "e");
    });
    // 小判
    const koban = (x, y) => part(() => {
      ell(x, y, 3.8, 5, "nopq");
      line(x - 2, y - 1, x + 2, y - 1, "n"); line(x - 2, y + 2, x + 2, y + 2, "n");
    });
    koban(38, 37); koban(44, 41); koban(33, 42);
    // 船体
    part(() => {
      poly([[7, 39], [12, 43], [55, 43], [61, 37], [57, 51], [50, 57], [18, 57], [10, 50]], (lx, ly) => {
        if (ly < 46) return "i";
        if (ly > 53) return "f";
        return Math.round(ly) % 4 === 0 ? "g" : "h";
      });
      line(10, 46, 57, 46, "p"); line(10, 47, 57, 47, "n");
      for (let x = 16; x <= 52; x += 9) ell(x, 51, 1.8, 1.8, "opq");
    });
    xf();
    // 波
    part(() => {
      shape(7, 49, 61, 61, (lx, ly) => {
        const w = 54.5 + 2 * Math.sin(lx * 0.35 + ph * 4);
        if (ly < w) return null;
        if (ly > 60 && (lx < 11 || lx > 57)) return null;
        if (ly < w + 1.3) return "J";
        if (ly < w + 3) return "I";
        return Math.sin(lx * 0.35 + ph * 4 + 2) > 0.7 && ly < 60 ? "I" : "H";
      });
    });
    const spots = [[18, 33], [38, 36], [57, 32], [29, 39], [44, 40], [22, 14]];
    const t = f % 48, k = t / 8 | 0, u = t % 8;
    if (u < 6) sparkle(spots[k][0], spots[k][1] + bob, u > 1 && u < 4 ? 3 : 1, "q", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return treasure_ship_16bit;
},
function(){
const ship_in_bottle_16bit = (() => {
  // ボトルシップ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    const rock = Math.sin(ph * 2);
    // 木の台
    part(() => {
      poly([[10, 56], [54, 56], [57, 62], [7, 62]], (lx, ly) => ly < 58 ? "i" : ly > 60 ? "g" : "h");
      for (const x of [17, 43]) poly([[x - 4, 48], [x + 4, 56], [x - 6, 56]], "g");
      poly([[13, 49], [19, 54], [24, 55], [24, 57], [13, 57]], "h");
      poly([[49, 49], [43, 54], [38, 55], [38, 57], [49, 57]], "h");
    });
    // 瓶
    part(() => {
      ell(16, 34, 11, 19, "J");
      rect(16, 15, 28, 39, "J");
      ell(43, 34, 8, 19, "J");
      poly([[44, 17], [52, 28], [55, 28], [55, 40], [52, 40], [44, 51]], "J");
      rect(52, 28, 5, 13, "J");
    });
    // 海
    const sea = x => 42 + 1.6 * Math.sin(x * 0.45 - ph * 4) + rock * (x - 30) * 0.06;
    shape(7, 38, 49, 52, (lx, ly) => {
      const s = sea(lx);
      if (ly < s) return null;
      if (lx < 16 && Math.pow((lx - 16) / 9, 2) + Math.pow((ly - 34) / 17.5, 2) > 1) return null;
      if (lx > 43 && Math.pow((lx - 43) / 6.5, 2) + Math.pow((ly - 34) / 17.5, 2) > 1) return null;
      if (ly < s + 1.2) return "W";
      if (ly < s + 3.5) return "H";
      return ly > 49 ? "F" : "G";
    });
    // 帆船
    const sy = Math.round(sea(28) - 42);
    xf(0.13 * Math.sin(ph * 2 + 0.8), 28, 42, 0, sy);
    part(() => {
      rect(22, 20, 2, 19, "g");
      rect(34, 23, 2, 16, "g");
    });
    part(() => {
      poly([[15, 23], [29, 23], [31, 29], [29, 30], [15, 30], [17, 27]], lx => lx < 25 ? "W" : "u");
      poly([[14, 32], [30, 32], [32, 37], [14, 37], [16, 35]], lx => lx < 25 ? "W" : "u");
      poly([[30, 25], [40, 25], [42, 31], [40, 32], [30, 32]], lx => lx < 37 ? "v" : "t");
      poly([[38, 33], [46, 38], [37, 38]], "v");
    });
    part(() => { poly([[23, 17], [30, 18], [23, 21]], "d"); });
    part(() => {
      poly([[13, 38], [45, 39], [40, 45], [18, 45]], (lx, ly) => ly < 41 ? "i" : ly < 43 ? "c" : "g");
      for (let x = 20; x <= 38; x += 5) dot(x, 41, "p");
    });
    xf();
    shape(11, 43, 47, 50, (lx, ly) => {
      const s = sea(lx) + 2.5;
      if (ly < s) return null;
      if (ly < s + 1) return "J";
      return ly > 49 ? "F" : "G";
    });
    // 瓶の光沢
    const gx = Math.round(3 * Math.sin(ph));
    line(16 + gx, 18, 30 + gx, 18, "W"); line(33 + gx, 18, 35 + gx, 18, "W");
    line(10, 27 + gx, 10, 37 + gx, "W"); line(11, 24 + gx, 13, 21 + gx, "W");
    line(22 - gx, 51, 36 - gx, 51, "I");
    line(46, 22, 49, 30 + gx, "W");
    // 口とコルク
    part(() => { rect(55, 26, 3, 17, "I"); rect(55, 27, 1, 14, "z"); });
    part(() => { box(58, 29, 5, 11, "ghijj"); dot(60, 32, "g"); dot(59, 36, "g"); });
    if (f % 24 < 6) sparkle(13 + (f < 24 ? 0 : 32), 20, 2, "I", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ship_in_bottle_16bit;
},
function(){
const shisa_statue_16bit = (() => {
  // シーサー
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    // 台座
    part(() => {
      box(9, 54, 50, 8, "XYZzz");
      rect(9, 54, 50, 2, "z");
      for (let x = 14; x < 56; x += 7) rect(x, 58, 3, 2, "Y");
    });
    // しっぽ
    const tw = Math.sin(ph * 2);
    part(() => {
      seg(50, 49, 57, 42, 3, 3.5, "2");
      ell(56 + tw, 38, 5, 6, "1234");
      ell(56 + tw, 37, 2.2, 2.4, "12"); dot(Math.round(56 + tw), 37, "5");
    });
    // 胴と足
    part(() => { ell(34, 45, 17, 11, "1234"); });
    for (const x of [21, 47]) part(() => {
      seg(x, 43, x, 51, 4.5, 4.5, "3");
      ell(x, 52, 6.5, 3.8, "1234");
      for (let k = -1; k <= 1; k++) { dot(x + k * 3, 53, "1"); dot(x + k * 3, 54, "1"); }
    });
    // 巻き毛のたてがみ
    const curl = (x, y, r, s) => part(() => {
      ell(x, y, r, r, "1234");
      let px = x, py = y;
      for (let k = 1; k <= 12; k++) {
        const an = s * k * 0.62 + 1.6, rr = k * r * 0.062;
        const nx = x + Math.cos(an) * rr, ny = y + Math.sin(an) * rr;
        line(px, py, nx, ny, k > 8 ? "5" : "1");
        px = nx; py = ny;
      }
    });
    [[16, 17, 6, 1], [52, 17, 6, -1], [13, 27, 6, 1], [55, 27, 6, -1], [15, 37, 6, 1], [53, 37, 6, -1], [23, 11, 6, 1], [45, 11, 6, -1], [34, 10, 6.5, 1]]
      .forEach(a => curl(a[0], a[1], a[2], a[3]));
    for (const [x, s] of [[20, -1], [48, 1]]) part(() => {
      poly([[x - 4, 16], [x + s * 4, 6], [x + 4, 16]], "2");
      poly([[x - 1, 15], [x + s * 2, 10], [x + 1, 15]], "a");
    });
    // 顔
    const open = Math.round(3.5 + 3.5 * Math.max(-0.7, Math.sin(ph * 4)));
    part(() => { ell(34, 26, 18, 15, "12344"); });
    // 口
    part(() => {
      poly([[20, 32], [48, 32], [46, 35 + open], [40, 38 + open], [28, 38 + open], [22, 35 + open]], "a");
      ell(34, 36 + open, 7, 2.6, "cde");
    });
    for (let x = 24; x <= 44; x += 4) { rect(x - 1, 33, 2, 2, "v"); }
    for (const x of [22, 45]) poly([[x - 1, 33], [x + 2, 33], [x + 0.5, 37]], "W");
    part(() => {
      poly([[21, 35 + open], [27, 39 + open], [41, 39 + open], [47, 35 + open], [44, 43 + open], [34, 45 + open], [24, 43 + open]], (lx, ly) => ly < 40 + open ? "3" : "2");
    });
    for (let x = 28; x <= 40; x += 4) rect(x, 37 + open, 2, 2, "v");
    for (const x of [24, 43]) poly([[x - 1, 38 + open], [x + 2, 38 + open], [x + 0.5, 34 + open]], "W");
    part(() => { ell(29, 30, 5.5, 3.5, "2344"); ell(39, 30, 5.5, 3.5, "2344"); });
    part(() => { ell(34, 27, 5, 3.6, "1234"); dot(32, 28, "6"); dot(36, 28, "6"); dot(33, 25, "5"); });
    // 目と眉
    const glow = f % 24 >= 16 && f % 24 < 22;
    for (const [x, s] of [[25, -1], [43, 1]]) {
      part(() => {
        ell(x, 21, 5, 4.4, "W");
        ell(x, 21.5, 3, 3, glow ? "opqq" : "mnop");
        rect(x - 1, 20, 2, 4, "6"); dot(x - 1, 20, "W");
      });
      part(() => { seg(x - s * 6, 17, x + s * 5, 14, 1.8, 1.4, "5"); });
      if (glow) sparkle(x + s * 3, 20, f % 24 > 17 && f % 24 < 21 ? 3 : 2, "p", "W");
    }
    dot(34, 17, "1"); dot(33, 16, "1"); dot(35, 16, "1"); dot(34, 15, "5");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shisa_statue_16bit;
},
function(){
const turkish_mosaic_lamp_16bit = (() => {
  // モザイクランプ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    // 真鍮の台
    part(() => {
      poly([[29, 45], [39, 45], [37, 51], [42, 55], [50, 58], [50, 62], [18, 62], [18, 58], [26, 55], [31, 51]], lx => tone((lx - 18) / 32, "mnopq"));
      rect(19, 59, 31, 1, "m");
      ell(34, 51, 6, 2.2, "mnopq");
      for (let x = 22; x <= 46; x += 4) dot(x, 61, "q");
    });
    // 色硝子の傘
    const seeds = [];
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 8; i++) {
        seeds.push([12 + i * 6.4 + (j % 2) * 3.2 + Math.sin(i * 3 + j * 5) * 1.2, 11 + j * 6 + Math.cos(i * 7 + j * 2) * 1.2, (i * 3 + j * 5) % 4, (i + j * 2) % 3]);
      }
    }
    const COL = [["G", "H", "I", "J"], ["2", "3", "4", "5"], ["B", "C", "D", "E"], ["b", "c", "d", "e"]];
    const active = (f / 6 | 0) % 3;
    const flick = Math.sin(ph * 6) * 1.6 + Math.sin(ph * 10);
    part(() => {
      shape(13, 10, 55, 48, (lx, ly) => {
        const nx = (lx - 34) / 21, ny = (ly - 29) / 19, d = nx * nx + ny * ny;
        if (d > 1) return null;
        // 球面に沿うように座標を膨らませる
        const k = 0.82 + 0.3 * d;
        const sx = 34 + (lx - 34) * k, sy = 29 + (ly - 29) * k;
        let d1 = 1e9, d2 = 1e9, s = null;
        for (const q of seeds) {
          const v = Math.hypot(sx - q[0], sy - q[1]);
          if (v < d1) { d2 = d1; d1 = v; s = q; } else if (v < d2) d2 = v;
        }
        if (d2 - d1 < 0.9) return d > 0.7 ? "m" : "n";
        let t = 1;
        if (Math.hypot(lx - 34, ly - 32) < 9 + flick) t = 2;
        if (s[3] === active) t++;
        if (d > 0.74) t--;
        return COL[s[2]][t < 0 ? 0 : t > 3 ? 3 : t];
      });
      line(20, 20, 24, 15, "W"); dot(19, 23, "W"); dot(19, 24, "W");
    });
    // 上下の金具
    part(() => {
      ell(34, 47, 10, 2.8, "mnopq");
      ell(34, 11, 11, 3.6, "mnopq");
      poly([[28, 10], [31, 6], [37, 6], [40, 10]], lx => tone((lx - 28) / 12, "mnopq"));
      ell(34, 5.5, 2.2, 2, "opq");
    });
    for (let x = 27; x <= 41; x += 3) dot(x, 12, "m");
    // 漏れる色の光
    const C = ["I", "4", "D", "e"];
    for (let k = 0; k < 8; k++) {
      const an = k * Math.PI / 4 + 0.39;
      const on = (k + (f / 6 | 0)) % 4;
      const r = 25 + (f % 6 < 3 ? 0 : 1);
      const x = 34 + Math.cos(an) * r * 1.08, y = 29 + Math.sin(an) * r * 0.92;
      if (on === 0) sparkle(Math.round(x), Math.round(y), 2, C[k % 4], "W");
      else if (on === 1) sparkle(Math.round(x), Math.round(y), 1, C[k % 4]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return turkish_mosaic_lamp_16bit;
},
function(){
const canopy_bed_16bit = (() => {
  // 天蓋付きベッド
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    // 奥の天蓋布
    part(() => { rect(12, 14, 44, 27, lx => ["L", "M", "M", "L"][((Math.round(lx) + 40) / 3 | 0) % 4]); });
    // 頭板
    part(() => {
      poly([[14, 40], [14, 31], [22, 26], [34, 23], [46, 26], [54, 31], [54, 40]], (lx, ly) => ly < 29 ? "i" : "h");
      ell(34, 31, 6, 4, "mnopq");
    });
    // 寝具
    part(() => { box(10, 37, 48, 14, "tuvWW"); });
    part(() => { ell(24, 37, 10, 5, "tuvWW"); ell(44, 37, 10, 5, "tuvWW"); });
    part(() => {
      shape(8, 43, 60, 55, (lx, ly) => {
        const top = 44 + Math.sin(lx * 0.3) * 1.2;
        if (ly < top) return null;
        if (ly < top + 3) return "W";
        if (ly > 52) return "M";
        const d = (Math.round(lx) + Math.round(ly)) % 8 === 0 && (Math.round(lx) - Math.round(ly) + 80) % 8 === 0;
        return d ? "q" : ly > 50 ? "N" : "O";
      });
    });
    part(() => { box(8, 54, 52, 5, "fghij"); });
    // 柱
    for (const x of [10, 58]) {
      part(() => {
        cyl(x - 2, 9, 5, 50, "fghij");
        for (const y of [18, 34, 46, 55]) ell(x, y, 3.6, 2, "nopq");
        ell(x, 59, 3.4, 2, "fghi");
      });
      part(() => { ell(x, 7, 3, 3, "mnopq"); });
    }
    // 束ねた幕
    for (const [x, s] of [[13, 1], [55, -1]]) {
      const hem = Math.round(sw * 1.8 * s);
      part(() => {
        poly([[x - s * 3, 14], [x + s * 11, 14], [x + s * 5, 25], [x + s * 1, 33], [x + s * 5 + hem, 49], [x + s * 1 + hem, 47], [x - s * 2 + hem, 50], [x - s * 3, 33]], (lx, ly) => {
          const k = ((Math.round(lx * s + ly * 0.25 * (ly < 33 ? 1 : -1)) + 90) % 5);
          return ["N", "O", "N", "M", "M"][k];
        });
      });
      part(() => { rect(x - 3, 32, 7, 3, "p"); rect(x - 3, 34, 7, 1, "n"); });
      const t = Math.round(2 * Math.sin(ph * 3 + s));
      seg(x + s * 2, 35, x + s * 2 + t, 41, 0.6, 0.6, "o");
      part(() => { poly([[x + s * 2 + t - 1, 40], [x + s * 2 + t + 1, 40], [x + s * 2 + t + 2, 46], [x + s * 2 + t - 2, 46]], lx => lx < x + s * 2 + t ? "q" : "o"); });
    }
    // 上の天蓋と波形の飾り布
    part(() => {
      poly([[8, 14], [14, 8], [34, 5], [54, 8], [60, 14]], (lx, ly) => ly < 9 ? "O" : "N");
      line(20, 9, 34, 7, "P");
    });
    part(() => {
      shape(7, 13, 61, 23, (lx, ly) => {
        const k = (lx - 7) / 9;
        const bottom = 16 + 4.5 * Math.sin((k - Math.floor(k)) * Math.PI) + 0.6 * Math.sin(ph * 2 + Math.floor(k));
        if (ly > bottom) return null;
        if (ly > bottom - 1.4) return "p";
        if (ly < 14.5) return "q";
        return (k - Math.floor(k)) < 0.35 ? "O" : (k - Math.floor(k)) > 0.75 ? "M" : "N";
      });
    });
    for (let k = 1; k < 6; k++) {
      const x = 7 + k * 9, t = Math.round(Math.sin(ph * 3 + k));
      line(x, 17, x + t, 20, "n");
      part(() => { ell(x + t, 21, 1.6, 2, "nopq"); });
    }
    part(() => { ell(34, 6, 2.6, 2.4, "mnopq"); });
    const t = f % 48;
    if (t % 16 < 6) sparkle([34, 9, 59][t / 16 | 0], 5 + (t / 16 | 0 ? 1 : 0), 2, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return canopy_bed_16bit;
},
function(){
const apothecary_chest_16bit = (() => {
  // 百味箪笥
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f) {
    for (const x of [11, 50]) part(() => { poly([[x, 54], [x + 7, 54], [x + (x < 34 ? 3 : 6), 62], [x + (x < 34 ? 1 : 4), 62]], "g"); });
    part(() => { box(8, 10, 52, 47, "fghij"); });
    part(() => {
      box(6, 6, 56, 5, "ghij5");
      rect(7, 55, 54, 3, "g"); rect(7, 55, 54, 1, "i");
    });
    const front = (x, y, hi) => {
      box(x, y, 9, 8, hi ? "ghij5" : "ghhij");
      rect(x + 3, y + 1, 3, 2, "u");
      rect(x + 3, y + 5, 3, 1, "p"); dot(x + 4, y + 6, "n"); dot(x + 3, y + 4, "q");
    };
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        const x = 10 + c * 10, y = 12 + r * 11;
        rect(x - 1, y - 1, 11, 10, "f");
        front(x, y, false);
      }
    }
    const order = [[1, 0], [3, 2], [0, 1], [4, 0], [2, 1], [1, 3], [4, 2], [2, 3]];
    const k = f / 6 | 0, u = f % 6;
    const amt = [1, 3, 5, 5, 3, 1][u];
    const [c, r] = order[k];
    const x = 10 + c * 10, y = 12 + r * 11;
    part(() => {
      rect(x, y, 9, 8, "f");
      poly([[x, y], [x + 8, y], [x + 9, y + amt], [x - 1, y + amt]], "i");
      if (amt > 2) {
        rect(x + 1, y + 1, 7, amt - 1, "g");
        for (let i = 0; i < 6; i++) dot(x + 1 + (i * 3) % 7, y + 1 + i % (amt - 1), ["C", "D", "c", "p"][(k + i) % 4]);
      }
    });
    part(() => { front(x, y + amt, true); });
    if (u === 2 || u === 3) sparkle(x + 7, y + amt, u - 1, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return apothecary_chest_16bit;
},
function(){
const pet_dog_bed_16bit = (() => {
  // ペットベッド
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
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
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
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
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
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
  function scene(f, ph) {
    const br = Math.sin(ph * 2);
    const grow = 1.2 * br;
    // 奥のふち
    part(() => { ell(34, 36, 28 + grow * 0.6, 19 + grow, "VXYZ"); });
    part(() => {
      ell(34, 33, 22 + grow * 0.3, 12 + grow * 0.5, "8");
      ell(34, 35, 21, 10, "X");
      ell(34, 37, 19, 8, "Y");
    });
    // 骨の枕
    part(() => {
      seg(26, 28, 42, 28 - 0.5, 3.6, 3.6, "u");
      for (const [x, y] of [[24, 25], [23, 31], [44, 24.5], [45, 30.5]]) ell(x, y, 4.2, 4, "tuvWW");
      seg(27, 27, 41, 26.5, 2.4, 2.4, "v");
      line(28, 26, 39, 25, "W");
    });
    // 毛布
    part(() => {
      const d = Math.sin(ph * 2 - 0.7) * 1.5;
      poly([[17, 37 - d], [25, 34 - d], [34, 36 - d * 1.4], [44, 33 - d], [52, 37 - d], [55, 48], [46, 53], [38, 51 + d * 0.5], [28, 54], [14, 47]], (lx, ly) => {
        const wave = ly + Math.sin(lx * 0.25 + 1) * 2 + d * Math.sin(lx * 0.2);
        const a = ((Math.round(lx) + 2) % 10) < 3, b = (Math.round(wave) % 8) < 3;
        if (ly < 38 - d) return "T";
        return a && b ? "a" : a || b ? "c" : "d";
      });
      line(19, 39 - d, 25, 36 - d, "U"); line(25, 36 - d, 34, 38 - d * 1.4, "U");
      line(34, 38 - d * 1.4, 44, 35 - d, "U"); line(44, 35 - d, 51, 38 - d, "U");
    });
    // 手前のふち
    part(() => {
      shape(4, 36, 64, 60, (lx, ly) => {
        const ox = (lx - 34) / (28 + grow * 0.6), oy = (ly - 39) / (19 + grow);
        const ix = (lx - 34) / 22, iy = (ly - 37) / (11 - grow * 0.4);
        if (ox * ox + oy * oy > 1 || ix * ix + iy * iy < 1 || ly < 40) return null;
        const inner = Math.sqrt(ix * ix + iy * iy) - 1, outer = 1 - Math.sqrt(ox * ox + oy * oy);
        const t = inner / (inner + outer + 0.001);
        const seam = (Math.round(lx) + 100) % 9 === 0 && t > 0.2 && t < 0.8;
        if (seam) return "X";
        if (t < 0.18) return "Z";
        if (t < 0.45) return lx < 40 ? "z" : "Z";
        if (t < 0.7) return "Z";
        return t < 0.87 ? "Y" : "X";
      });
    });
    part(() => {
      const x = 34, y = 53 + Math.round(grow * 0.5);
      ell(x, y, 3.4, 2.6, "bcde");
      for (const [dx, dy] of [[-4, -2], [-1.5, -3.8], [1.5, -3.8], [4, -2]]) ell(x + dx, y + dy, 1.3, 1.3, "d");
    });
    // ふわふわの光
    const t = f % 24;
    if (t < 8) sparkle(f < 24 ? 10 : 58, 16, t > 2 && t < 6 ? 2 : 1, "I", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pet_dog_bed_16bit;
}
]);
