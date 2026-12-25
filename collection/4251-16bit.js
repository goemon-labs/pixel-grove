window.pixelBatch("4251-16bit",[
function(){
const cowboy_hat_16bit = (() => {
  // カウボーイハット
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
    const th = 0.13 * Math.sin(ph);
    const sw = Math.round(4 * Math.sin(ph * 2 - 0.9));
    // あご紐
    xf();
    for (const [x0, y0, s] of [[21, 45, -1], [47, 45, 1]]) {
      seg(x0, y0, x0 - s * 3 + sw * 0.5, 53, 0.7, 0.7, "m");
      seg(x0 - s * 3 + sw * 0.5, 53, 34 + sw, 57, 0.7, 0.7, "n");
    }
    part(() => { ell(34 + sw, 57, 2.6, 2.6, "mnopq"); });
    seg(33 + sw, 59, 31 + sw * 1.4, 62, 1, 0.8, "g");
    seg(35 + sw, 59, 37 + sw * 1.4, 62, 1, 0.8, "h");
    xf(th, 34, 36);
    // 奥のつば
    poly([[8,25],[12,24],[17,30],[24,32],[44,32],[51,30],[56,24],[60,25],[58,36],[46,40],[22,40],[10,36]], (lx, ly) => ly < 31 ? "i" : "g");
    // 山
    part(() => {
      poly([[19,40],[20,24],[22,15],[26,11],[30,12],[34,16],[38,12],[42,11],[46,15],[48,24],[49,40],[34,43]], lx => tone((lx - 19) / 30, "fghij"));
      seg(34, 16, 34, 26, 1.6, 0.6, "g");
      seg(36, 17, 36, 23, 0.6, 0.6, "i");
      seg(25, 16, 23, 26, 1.2, 0.6, "j");
    });
    // 帯と金具（帽子の回転に合わせて移動）
    poly([[19,31],[34,34],[49,31],[49,37],[34,40],[19,37]], (lx, ly) => (lx + Math.floor(f / 2)) % 6 < 1 ? "5" : ly > 36.5 - Math.abs(lx - 34) * 0.2 ? "a" : "b");
    const bx = 34 + Math.round(12 * Math.sin(ph));
    if (Math.cos(ph) > -0.2) {
      part(() => { box(bx - 3, 33, 7, 7, "mnopq"); rect(bx - 1, 35, 3, 3, "g"); rect(bx, 35, 1, 3, "q"); });
    }
    // 手前の反り上がったつば
    part(() => {
      poly([[7,27],[11,26],[15,33],[22,39],[34,41],[46,39],[53,33],[57,26],[61,27],[60,35],[54,44],[45,49],[34,50],[23,49],[14,44],[8,35]], (lx, ly) => {
        const top = ly < 36 + 8 * (1 - Math.pow((lx - 34) / 29, 2)) - 2;
        if (ly > 46.5 - Math.abs(lx - 34) * 0.37) return "g";
        return top ? (lx < 30 ? "j" : "i") : "h";
      });
      for (let x = 12; x <= 56; x += 4) dot(x, Math.round(46 - Math.pow((x - 34) / 25, 2) * 9), "j");
    });
    if (f % 24 < 6) sparkle(bx + 4, 30, 2, "p", "W");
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
return cowboy_hat_16bit;
},
function(){
const mexican_poncho_16bit = (() => {
  // ポンチョ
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
    const wind = ly => 2.6 * Math.sin(ph * 2 - ly * 0.13) * Math.max(0, (ly - 14) / 34);
    const hem = x => 45 + 7 * (1 - Math.abs(x - 34) / 27);
    // 房
    let k = 0;
    for (let x = 9; x <= 59; x += 4, k++) {
      const y = hem(x) - 1;
      const bx = x + wind(y);
      const sx = Math.round(1.8 * Math.sin(ph * 3 + k * 1.7));
      const len = 8 + Math.round(1.4 * Math.sin(ph * 4 + k * 2.3));
      const col = ["p", "d", "D", "4"][k % 4];
      seg(bx, y, bx + sx, y + len, 0.9, 0.9, col);
      dot(Math.round(bx), Math.round(y + 2), "K");
    }
    part(() => {
      shape(4, 9, 64, 53, (lx0, ly) => {
        const lx = lx0 - wind(ly);
        const half = 11 + (ly - 10) * 0.62;
        const w = Math.min(27, half);
        if (ly < 10 || Math.abs(lx - 34) > w || ly > hem(lx)) return null;
        const band = Math.floor((ly - 10 + Math.abs(lx - 34) * 0.12) / 4.5);
        const fold = Math.sin((lx - 34) * 0.42 * (1 - (ly - 10) / 110) + Math.sin(ph * 2 - ly * 0.1) * 0.8);
        const ramps = [["b", "c", "d"], ["2", "3", "4"], ["n", "p", "q"], ["B", "C", "D"]];
        const r = ramps[((band % 4) + 4) % 4];
        let c = r[fold < -0.45 ? 0 : fold > 0.55 ? 2 : 1];
        const m = (ly - 10 + Math.abs(lx - 34) * 0.12) % 18;
        if (m > 7.6 && m < 9 && (Math.round(lx) & 3) < 2) c = "v";
        if (Math.abs(lx - 34) > w - 1.2 && c !== "v") c = r[0];
        return c;
      });
    });
    part(() => {
      ell(34, 13, 9, 5, "u");
      ell(34, 13, 6.6, 3.4, "f");
      ell(34, 14, 4, 1.6, "6");
    });
    seg(34, 17, 30 + wind(26), 27, 0.6, 0.6, "v");
    seg(34, 17, 38 + wind(26), 27, 0.6, 0.6, "v");
    ell(30 + wind(27), 28, 1.6, 1.6, "c");
    ell(38 + wind(27), 28, 1.6, 1.6, "c");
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
return mexican_poncho_16bit;
},
function(){
const ballet_tutu_shoes_16bit = (() => {
  // バレエの衣装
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
    const sway = Math.sin(ph * 2);
    // トウシューズ
    for (const [cx, s, o] of [[23, -1, 0], [45, 1, 2.4]]) {
      const lift = Math.round(Math.sin(ph * 2 + o));
      part(() => {
        poly([[cx - 5, 41 + lift], [cx + 5, 41 + lift], [cx + 4.5, 52 + lift], [cx + 3, 60 + lift], [cx - 3, 60 + lift], [cx - 4.5, 52 + lift]], lx => tone((lx - cx + 5) / 10, "QRrTU"));
        ell(cx, 45 + lift, 2.6, 5, "Q");
        ell(cx, 46 + lift, 1.6, 3.6, "s");
        rect(cx - 3, 59 + lift, 7, 2, "s");
        rect(cx - 2, 59 + lift, 3, 1, "u");
      });
      seg(cx - 4, 52 + lift, cx + 4, 47 + lift, 0.9, 0.9, "U");
      seg(cx + 4, 52 + lift, cx - 4, 47 + lift, 0.9, 0.9, "T");
      let px = cx + s * 4, py = 48 + lift;
      for (let k = 1; k <= 8; k++) {
        const nx = cx + s * (4 + k * 1.3 + 2 * Math.sin(ph * 2 - k * 0.8 + o));
        const ny = 48 + lift + k * 1.1 + 2.5 * Math.sin(ph * 2 - k * 0.6 + o);
        seg(px, py, nx, ny, 1.1, 1.1, k % 4 < 2 ? "r" : "T");
        px = nx; py = ny;
      }
    }
    // チュチュ（下の層から）
    const layers = [[36, 28, 7.5, "sstuv"], [32, 27, 7, "stuvv"], [28, 24, 6.5, "tuvvW"]];
    layers.forEach(([cy, rx, ry, ramp], i) => {
      part(() => {
        shape(34 - rx - 2, cy - ry - 3, 34 + rx + 2, cy + ry + 3, (lx, ly) => {
          const nx = (lx - 34) / rx;
          const flare = Math.sin(ph * 2 - i * 0.9) * 1.6 * nx * nx;
          const ny = (ly - cy + flare - sway * nx * 1.2) / ry;
          const a = Math.atan2(ny, nx);
          const wave = Math.sin(a * 16 + ph * 4 + i * 2);
          const d = Math.sqrt(nx * nx + ny * ny);
          if (d > 1 + 0.07 * wave) return null;
          const pleat = Math.sin(a * 16 + ph * 4 + i * 2 + 1.4);
          if (d > 0.45 && pleat > 0.7) return ramp[1];
          if (d > 0.45 && pleat < -0.6) return ramp[4];
          return ny > 0.55 ? ramp[2] : ramp[3];
        });
      });
    });
    // 身ごろ
    part(() => {
      poly([[26, 8], [30, 6], [34, 10], [38, 6], [42, 8], [39, 17], [40, 27], [34, 30], [28, 27], [29, 17]], lx => tone((lx - 26) / 16, "stuvW"));
      seg(29, 8, 27, 4.5, 0.6, 0.6, "u");
      seg(39, 8, 41, 4.5, 0.6, 0.6, "u");
      seg(32, 13, 36, 22, 0.5, 0.5, "t");
      seg(36, 13, 32, 22, 0.5, 0.5, "t");
    });
    part(() => {
      rect(28, 24, 13, 3, "r");
      rect(28, 24, 13, 1, "T");
      ell(31, 25, 3, 2, "QRrT");
      ell(37, 25, 3, 2, "QRrT");
      ell(34, 25, 1.5, 1.5, "U");
    });
    seg(33, 27, 30 + sway * 2, 34, 0.8, 1, "r");
    seg(35, 27, 38 + sway * 2, 34, 0.8, 1, "T");
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 8) sparkle([11, 56, 52][k], [16, 12, 40][k], t > 2 && t < 6 ? 2 : 1, "T", "W");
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
return ballet_tutu_shoes_16bit;
},
function(){
const cup_and_dice_chohan_16bit = (() => {
  // 壺振りのサイコロ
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
    // 座布団
    xf();
    part(() => {
      poly([[7, 44], [16, 39], [34, 40], [52, 39], [61, 44], [59, 52], [61, 59], [52, 61], [34, 59], [16, 61], [7, 59], [9, 52]], (lx, ly) => {
        if (ly > 56) return "a";
        if (ly > 54.5) return "b";
        if (lx < 20 && ly < 48) return "d";
        return (Math.round(lx) * 3 + Math.round(ly) * 5) % 17 === 0 ? "d" : "c";
      });
      line(10, 45, 17, 42, "e"); line(17, 42, 34, 43, "e");
    });
    for (const [x, y] of [[9, 45], [59, 45], [9, 58], [59, 58]]) part(() => { ell(x, y, 2, 2, "nopq"); });
    function die(cx, cy, pips, red) {
      part(() => {
        box(cx - 6, cy - 4, 12, 11, "stuvW");
        poly([[cx - 6, cy - 4], [cx - 3, cy - 7], [cx + 8, cy - 7], [cx + 5, cy - 4]], "W");
        poly([[cx + 5, cy - 4], [cx + 8, cy - 7], [cx + 8, cy + 3], [cx + 5, cy + 7]], "t");
      });
      const P = { a: [-3, -2], b: [2, -2], c: [-3, 1], d: [2, 1], e: [-3, 4], f: [2, 4], m: [-1, 1] };
      for (const k of pips) {
        const [dx, dy] = P[k];
        if (red) { rect(cx - 2, cy, 4, 4, "c"); dot(cx - 1, cy + 1, "e"); }
        else rect(cx + dx, cy + dy, 2, 2, "7");
      }
    }
    // 壺の位置
    let x = 34, y = 24, a = 0;
    if (f < 16) {
      x = 34 + Math.round(8 * Math.sin(f * Math.PI / 4));
      y = 22 + Math.round(3 * Math.cos(f * Math.PI / 4));
      a = 0.35 * Math.sin(f * Math.PI / 4);
    } else if (f < 20) y = 22 + (f - 15) * 6;
    else if (f < 28) y = 46;
    else if (f < 34) { const u = (f - 27) / 6; y = 46 - Math.round(29 * u); x = 34 + Math.round(8 * u); a = 0.5 * u; }
    else if (f < 43) { y = 17; x = 42; a = 0.5; }
    else { const u = (f - 42) / 6; y = 17 + Math.round(5 * u); x = Math.round(42 - 8 * u); a = 0.5 * (1 - u); }
    if (f >= 27 && f < 45) {
      die(22, 49, "abcdef", false);
      die(42, 50, "m", true);
    }
    xf(a, x, y);
    part(() => {
      poly([[x - 10, y - 12], [x - 7, y - 14], [x + 7, y - 14], [x + 10, y - 12], [x + 15, y + 9], [x - 15, y + 9]], (lx, ly) => {
        const u = (lx - x + 15) / 30, i = Math.round(lx - x + 40), j = Math.round(ly - y + 40);
        const weave = ((i >> 1) + (j >> 1)) & 1;
        const r = u < 0.2 ? "ij" : u < 0.45 ? "ju" : u < 0.75 ? "ij" : "hi";
        return (i + j) % 6 === 0 ? "h" : r[weave];
      });
      ell(x, y - 13, 7.5, 2, "ghij");
      rect(x - 15, y + 7, 31, 4, lx => tone((lx - x + 15) / 30, "fghij"));
      rect(x - 13, y - 5, 27, 2, lx => tone((lx - x + 13) / 26, "fghij"));
    });
    xf();
    if (f < 16) {
      for (const s of [-1, 1]) {
        const ex = x + s * 18;
        line(ex, 14 + (f % 4), ex + s, 20 + (f % 4), "o");
        line(ex, 28 - (f % 4), ex - s, 32 - (f % 4), "o");
      }
    }
    if (f >= 20 && f < 24) {
      for (const s of [-1, 1]) { sparkle(34 + s * (20 + f - 20), 49, 2, "p", "q"); }
    }
    if (f >= 34 && f < 42) { sparkle(13, 33, f % 4 < 2 ? 2 : 3, "p", "W"); sparkle(55, 38, 2, "p", "W"); }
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
return cup_and_dice_chohan_16bit;
},
function(){
const shadow_puppet_theater_16bit = (() => {
  // 影絵芝居の舞台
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
    // 脚と台
    part(() => { box(11, 53, 7, 8, "fghij"); box(50, 53, 7, 8, "fghij"); });
    part(() => { box(8, 8, 52, 48, "fghij"); });
    const fl = 1.5 * Math.sin(ph * 6) + Math.sin(ph * 10);
    part(() => {
      rect(12, 13, 44, 38, (lx, ly) => {
        const d = Math.hypot(lx - 34, (ly - 34) * 1.2);
        const fold = (Math.round(lx) % 11 === 3) ? 1 : 0;
        const z = d + fl + fold * 3;
        if (z < 9) return "v";
        if (z < 17) return "q";
        if (z < 24) return "5";
        if (z < 29) return "4";
        return "3";
      });
    });
    // 竜
    const dx = 5 * Math.sin(ph);
    const body = k => [25 + dx + k * 3, 23 + 3.2 * Math.sin(ph * 2 - k * 0.95)];
    for (let k = 0; k < 8; k++) {
      const [ax, ay] = body(k), [bx, by] = body(k + 1);
      seg(ax, ay, bx, by, 3.2 - k * 0.3, 3 - k * 0.3, "6");
      line(ax + 1, ay - 3.8 + k * 0.3, ax + 2, ay - 5 + k * 0.35, "6");
    }
    const [hx, hy] = body(0);
    const jaw = 1.5 + 1.5 * Math.sin(ph * 4);
    ell(hx - 1, hy - 1, 4, 3.4, "6");
    seg(hx - 2, hy - 2, hx - 9, hy - 2, 2, 1.1, "6");
    seg(hx - 1, hy + 1, hx - 8, hy + 1 + jaw, 1.2, 0.7, "6");
    seg(hx, hy - 3, hx + 4, hy - 8, 1, 0.5, "6");
    seg(hx - 2, hy - 3, hx, hy - 8, 0.8, 0.5, "6");
    line(hx - 8, hy - 3, hx - 9, hy - 7, "6");
    dot(Math.round(hx - 2), Math.round(hy - 2), "p");
    for (const k of [2, 6]) {
      const [lx, ly] = body(k);
      const m = 2.5 * Math.sin(ph * 4 + k);
      seg(lx, ly + 1, lx - 2 + m, ly + 6, 1.1, 0.7, "6");
      line(lx - 2 + m, ly + 6, lx - 4 + m, ly + 7, "6");
    }
    // 人形
    const px = 34 - 9 * Math.sin(ph);
    const sw = Math.sin(ph * 3);
    seg(px, 45, px, 51, 0.5, 0.5, "g");
    poly([[px - 2, 36], [px + 2, 36], [px + 5, 45], [px - 5, 45]], "6");
    ell(px, 33.5, 2.8, 2.8, "6");
    ell(px, 30.5, 1.4, 1.4, "6");
    seg(px - 1, 37, px - 7, 37 - 4 * sw, 1, 0.8, "6");
    seg(px + 1, 37, px + 7, 37 + 4 * sw, 1, 0.8, "6");
    seg(px - 7, 37 - 4 * sw, px - 9, 48, 0.4, 0.4, "g");
    seg(px + 7, 37 + 4 * sw, px + 9, 48, 0.4, 0.4, "g");
    seg(px - 2, 45, px - 3 - 2 * sw, 49, 0.9, 0.9, "6");
    seg(px + 2, 45, px + 3 - 2 * sw, 49, 0.9, 0.9, "6");
    // 飾り
    part(() => { box(6, 6, 56, 6, "fghij"); });
    for (const x of [11, 34, 57]) part(() => { ell(x, 8.5, 2, 2, "nopq"); });
    for (let x = 12; x <= 56; x += 8) dot(x, 53, "j");
    // 灯
    part(() => {
      ell(34, 55, 6, 3.2, "1234");
      ell(34, 54, 3, 2 + (f % 8 < 4 ? 0 : 1), "45q");
    });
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
return shadow_puppet_theater_16bit;
},
function(){
const crocodile_teeth_game_16bit = (() => {
  // ワニの歯押しゲーム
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
    const shut = f >= 34 && f < 42;
    let a = 0.5;
    if (f === 34 || f === 41) a = 0.25;
    else if (shut) a = 0;
    else a = 0.5 + 0.03 * Math.sin(ph * 4);
    const pressed = k => !shut && f < 42 && f >= 5 * k + 3;
    // しっぽと胴
    part(() => {
      seg(51, 46, 57, 40, 5, 3, "B");
      seg(57, 40, 56 + Math.round(Math.sin(ph * 2)), 32, 3, 1, "B");
      for (const [x, y] of [[55, 40], [57, 36]]) poly([[x - 1, y - 3], [x + 3, y - 1], [x, y + 1]], "D");
    });
    part(() => { ell(49, 46, 10, 10, "ABCD"); });
    // 口の中
    if (!shut) {
      part(() => {
        poly([[48, 45], [48 - 40 * Math.cos(a), 45 - 40 * Math.sin(a)], [8, 46], [20, 49]], (lx, ly) => lx > 36 ? "a" : "b");
      });
    }
    // 下あご
    part(() => {
      poly([[6, 45], [9, 43], [48, 43], [52, 47], [48, 55], [30, 57], [13, 55], [7, 51]], (lx, ly) => ly < 45 ? "D" : ly > 53 ? "p" : ly > 50 ? "B" : "C");
      for (let x = 14; x < 46; x += 6) { rect(x, 54, 4, 1, "o"); dot(x + 2, 49, "D"); dot(x + 3, 49, "D"); }
    });
    if (!shut) {
      part(() => { seg(20, 43, 40, 43, 1.8, 2.4, "r"); line(24, 42, 38, 42, "T"); });
    }
    // 下の歯
    for (let k = 0; k < 6; k++) {
      const x = 9 + k * 6;
      const h = shut ? 0 : pressed(k) ? 2 : 6;
      if (h) part(() => {
        poly([[x - 0.4, 44], [x + 1, 44 - h], [x + 3, 44 - h], [x + 4.4, 44]], lx => lx < x + 2 ? "W" : "u");
      });
    }
    // 足
    for (const x of [18, 44]) part(() => {
      ell(x, 57, 6, 4, "ABCD");
      for (let k = -1; k <= 1; k++) dot(x + k * 3, 60, "v");
    });
    // 上あご（蝶番を中心に開閉）
    xf(a, 49, 42);
    part(() => {
      poly([[5, 41], [6, 34], [10, 32], [16, 33], [22, 35], [32, 33], [44, 32], [52, 36], [52, 43], [8, 43]], (lx, ly) => ly > 40.5 ? "p" : ly < 35 ? "D" : ly > 38 ? "B" : "C");
      for (let x = 18; x <= 34; x += 5) { dot(x, 37, "D"); dot(x + 1, 36, "D"); }
      ell(10, 33, 3, 2.5, "BCDE");
      dot(9, 33, "A"); dot(10, 33, "A");
    });
    for (let k = 0; k < 6; k++) {
      const x = 9 + k * 6;
      part(() => { poly([[x, 43], [x + 1.5, 47.5], [x + 2.5, 47.5], [x + 4, 43]], "v"); });
    }
    // 目
    part(() => {
      ell(42, 31, 7, 7, "BCCD");
      ell(41, 30, 4.6, 4.6, "W");
      if (shut) { rect(37, 28, 9, 5, "C"); line(37, 31, 45, 31, "K"); }
      else { ell(39.5, 30.5, 2.4, 2.8, "6"); dot(39, 29, "W"); }
      seg(36, 24, 47, 26, 1.2, 1.2, "B");
    });
    xf();
    if (f === 35 || f === 36 || f === 37 || f === 38) {
      for (const [x, y, dx, dy] of [[10, 31, -1, -1], [9, 39, -1, 0], [15, 28, 0, -1]]) {
        const d = (f - 35) * 0.5;
        line(x + dx * d, y + dy * d, x + dx * (d + 3), y + dy * (d + 3), "p");
      }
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
return crocodile_teeth_game_16bit;
},
function(){
const food_dehydrator_16bit = (() => {
  // 食品乾燥機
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
    // 土台
    part(() => {
      cyl(10, 47, 48, 12, "VXYZz");
      ell(34, 47, 24, 4, "Z");
      rect(14, 59, 6, 3, "V");
      rect(48, 59, 6, 3, "V");
    });
    const hot = f % 12 < 8;
    part(() => {
      rect(24, 50, 20, 7, "7");
      rect(26, 51, 16, 5, hot ? "4" : "3");
      rect(29, 52, 10, 3, hot ? "p" : "4");
      if (hot) rect(32, 53, 4, 1, "q");
    });
    part(() => { ell(16, 53, 2, 2, hot ? "34q" : "123"); });
    part(() => { ell(52, 53, 2.4, 2.4, "XYZz"); dot(52, 52, "V"); });
    // 透明な棚と果物
    const fruit = (cx, cy, kind) => {
      const col = [["3", "5", "v"], ["C", "E", "v"], ["c", "e", "U"], ["o", "q", "v"]][kind];
      part(() => {
        ell(cx, cy, 6, 3.4, col[0]);
        ell(cx, cy, 4.6, 2.5, col[1]);
        for (let k = 0; k < 6; k++) {
          const an = k * Math.PI / 3 + kind;
          line(cx, cy, cx + 3.8 * Math.cos(an), cy + 1.9 * Math.sin(an), col[2]);
        }
        dot(cx, cy, kind === 1 ? "v" : col[0]);
        if (kind === 1) for (const d of [-2, 2]) { dot(cx + d, cy, "6"); dot(cx, cy + d / 2, "6"); }
      });
    };
    for (let i = 0; i < 3; i++) {
      const y = 40 - i * 10;
      part(() => {
        cyl(11, y - 2, 46, 8, "HIJJz");
        ell(34, y - 2, 23, 3.6, "J");
        ell(34, y - 2, 20, 2.6, "I");
        for (const x of [14, 24, 44, 54]) rect(x, y + 2, 1, 4, "z");
      });
      fruit(21, y + 1, (i + 0) % 4);
      fruit(34, y + 2, (i + 1) % 4);
      fruit(47, y + 1, (i + 2) % 4);
      rect(11, y + 5, 46, 2, lx => tone((lx - 11) / 45, "XYZzz"));
    }
    // ふた
    part(() => {
      ell(34, 17, 23, 5, "HIJz");
      rect(12, 18, 45, 2, lx => tone((lx - 12) / 44, "XYZzz"));
      line(20, 15, 28, 13, "W");
      cyl(29, 10, 11, 4, "VXYZz");
      rect(31, 9, 7, 1, "Z");
    });
    for (let i = 0; i < 3; i++) {
      const x = [20, 34, 48][i];
      const y0 = i === 1 ? 7 : 13;
      for (let k = 0; k < (i === 1 ? 4 : 9); k++) {
        const y = y0 - k;
        if ((k + 24 - (f % 24) / 2 * 1 + i * 2 | 0) % 6 > 3) continue;
        const sx = x + Math.round(1.8 * Math.sin(k * 0.9 - ph * 4 + i));
        glint(sx, y, "4");
        glint(sx + 1, y, "5");
      }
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
return food_dehydrator_16bit;
},
function(){
const ultrasonic_cleaner_16bit = (() => {
  // 超音波洗浄機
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
    // 開いた透明なふた
    part(() => {
      poly([[12, 24], [16, 8], [52, 8], [56, 24]], (lx, ly) => (Math.round(lx + ly) % 17 < 3) ? "z" : "J");
      poly([[16, 22], [19, 11], [49, 11], [52, 22]], (lx, ly) => (Math.round(lx + ly) % 19 < 4) ? "W" : "I");
    });
    // 本体
    part(() => {
      poly([[8, 24], [11, 21], [57, 21], [60, 24], [60, 54], [56, 58], [12, 58], [8, 54]], lx => tone((lx - 8) / 52, "XYZZz"));
      rect(9, 24, 51, 2, "z");
      rect(9, 47, 51, 1, "X");
      rect(9, 48, 51, 1, "z");
      rect(12, 59, 7, 3, "8");
      rect(49, 59, 7, 3, "8");
    });
    const surf = x => 29 + Math.sin(x * 0.7 + ph * 8) * 0.9 + Math.sin(x * 0.31 - ph * 4) * 0.7;
    part(() => {
      rect(12, 25, 45, 20, (lx, ly) => {
        const s = surf(lx);
        if (ly < s) return "7";
        if (ly < s + 1.4) return "J";
        if (ly < 35) return "I";
        return ly < 41 ? "H" : "G";
      });
    });
    // めがね
    part(() => {
      for (const cx of [21, 35]) {
        ell(cx, 38, 6.4, 5.4, "n");
        ell(cx, 38, 4.6, 3.6, "J");
        line(cx - 3, 39, cx - 1, 36, "W");
        line(cx - 5, 34, cx - 2, 33, "p");
      }
      seg(26.5, 36, 29.5, 36, 0.8, 0.8, "o");
      seg(15, 36, 13, 32, 0.8, 0.8, "o");
      seg(41, 36, 43, 32, 0.8, 0.8, "o");
    });
    // 指輪
    part(() => {
      ell(49, 40, 5, 4, "nopq");
      ell(49, 40, 3, 2.2, "H");
    });
    part(() => { poly([[46, 35], [48, 32], [51, 32], [53, 35], [49.5, 38]], (lx, ly) => ly < 34 ? "W" : lx < 49 ? "J" : "I"); });
    // 泡
    [[15, 0], [28, 9], [43, 18], [53, 5], [24, 27], [39, 33], [47, 41], [18, 37]].forEach(([x, o], i) => {
      const t = (f * 2 + o * 1) % 16;
      const y = 44 - t;
      if (y < surf(x) + 2) return;
      const bx = x + Math.round(Math.sin(t * 0.8 + i));
      if (i % 3 === 0) { dot(bx, y, "W"); dot(bx + 1, y, "J"); dot(bx, y + 1, "J"); }
      else dot(bx, y, "z");
    });
    // 操作部
    const on = f % 12 < 7;
    part(() => { ell(18, 53, 2.6, 2.6, on ? "GHIJ" : "FFGG"); });
    if (on) sparkle(18, 53, 1, "I", "W");
    part(() => { rect(26, 51, 16, 5, "7"); });
    for (let k = 0; k < 4; k++) rect(28 + k * 3, 52, 2, 3, k <= (f / 6 | 0) % 4 ? "I" : "F");
    part(() => { ell(51, 53, 2.6, 2.6, "VXYZ"); });
    // 振動の線
    const d = (f % 6) < 3 ? 0 : 1;
    for (const [x, s] of [[5 - d, 1], [62 + d, -1]]) {
      for (let k = 0; k < 3; k++) {
        const y = 30 + k * 6;
        glint(x, y, "H"); glint(x, y + 1, "H"); glint(x + s, y + 2, "I"); glint(x + s, y - 1, "I");
      }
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
return ultrasonic_cleaner_16bit;
},
function(){
const kerosene_fan_heater_16bit = (() => {
  // 石油ファンヒーター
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
    // 本体
    part(() => {
      rect(11, 49, 7, 4, "8");
      rect(50, 49, 7, 4, "8");
    });
    part(() => {
      poly([[8, 12], [11, 9], [57, 9], [60, 12], [60, 50], [8, 50]], (lx, ly) => ly < 12 ? "v" : lx < 11 ? "v" : lx > 55 ? "t" : ly > 47 ? "s" : "u");
      rect(9, 22, 51, 1, "t");
      rect(9, 23, 51, 1, "v");
    });
    // 操作パネル
    part(() => {
      rect(13, 13, 42, 7, "7");
      rect(16, 15, 14, 3, "A");
    });
    for (let k = 0; k < 5; k++) rect(17 + k * 3, 16, 1, 1, "E");
    for (const [x, c] of [[37, f % 16 < 10 ? "d" : "a"], [43, "D"], [49, "p"]]) {
      ell(x, 16.5, 2, 2, c);
      dot(x - 1, 16, "W");
    }
    for (let k = 0; k < 4; k++) rect(14, 26 + k * 2, 40, 1, "t");
    // 吹出口の炎
    part(() => { rect(12, 34, 44, 13, "7"); });
    rect(14, 36, 40, 9, "1");
    const hi = lx => 4.5 + 2.6 * Math.sin(lx * 0.8 + ph * 6) + 1.6 * Math.sin(lx * 0.37 - ph * 10);
    rect(14, 36, 40, 9, (lx, ly) => {
      const h = hi(lx);
      const u = 45 - ly;
      if (u > h + 2) return null;
      if (u > h) return "2";
      if (u > h - 2) return "3";
      if (u > h - 4) return "4";
      return u < 2 ? "q" : "p";
    });
    for (let x = 18; x < 52; x += 6) rect(x, 35, 1, 11, "8");
    rect(13, 46, 42, 1, "Y");
    // 温風の流れ
    [[18, -5], [28, -2], [40, 2], [50, 5]].forEach(([x, dx], i) => {
      for (let k = 0; k < 11; k++) {
        const flow = (k - f + 48 + i * 3) % 8;
        if (flow > 4) continue;
        const sx = Math.round(x + dx * k / 10 + 1.4 * Math.sin(k * 0.7 - ph * 6 + i));
        const c = k < 4 ? "3" : k < 8 ? "4" : "5";
        glint(sx, 53 + k, c);
        glint(sx + 1, 53 + k, c);
      }
    });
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
return kerosene_fan_heater_16bit;
},
function(){
const sakura_tea_16bit = (() => {
  // 桜湯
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
    // 茶托
    part(() => {
      ell(34, 55, 28, 7, "f");
      ell(34, 53, 28, 6.5, "ghi");
      ell(34, 53, 21, 4, "g");
    });
    // 茶碗
    part(() => {
      poly([[26, 50], [42, 50], [43, 56], [25, 56]], lx => tone((lx - 25) / 18, "stuvW"));
    });
    part(() => {
      shape(8, 33, 60, 52, (lx, ly) => {
        const nx = (lx - 34) / 26, ny = (ly - 33) / 19;
        if (nx * nx + ny * ny > 1 || ly < 33) return null;
        return tone((lx - 8) / 52, "tuvWW");
      });
      for (let k = 0; k < 3; k++) {
        const x = [18, 26, 20][k], y = [43, 47, 49][k];
        ell(x, y, 1.5, 1.5, "T"); dot(x, y, "R");
      }
      line(27, 45, 33, 46, "D");
    });
    part(() => {
      ell(34, 33, 26, 11, "W");
      ell(34, 33.5, 23, 8.8, "t");
      ell(34, 34.5, 22.6, 7.8, "q");
      ell(34, 35.5, 19, 6, "v");
    });
    // 花びら
    const rot = 0.5 * Math.sin(ph);
    const cx = 34 + Math.round(2 * Math.sin(ph)), cy = 34 + Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      for (let k = 0; k < 5; k++) {
        const an = rot - Math.PI / 2 + k * Math.PI * 2 / 5;
        const x = cx + 9 * Math.cos(an), y = cy + 4.4 * Math.sin(an);
        ell(x, y, 5.6, 3.5, "T");
        ell(x + 2 * Math.cos(an), y + Math.sin(an), 2.6, 1.6, "U");
        dot(Math.round(x + 5.2 * Math.cos(an)), Math.round(y + 3 * Math.sin(an)), "q");
      }
    });
    part(() => {
      for (let k = 0; k < 5; k++) {
        const an = rot + Math.PI / 2 + k * Math.PI * 2 / 5;
        ell(cx + 4.4 * Math.cos(an), cy + 2.2 * Math.sin(an) - 1, 3.6, 2.2, "r");
        dot(Math.round(cx + 4 * Math.cos(an)), Math.round(cy + 2 * Math.sin(an) - 2), "T");
      }
    });
    ell(cx, cy - 1, 2.4, 1.6, "R");
    for (const [x, y] of [[-1, -2], [1, -1], [-2, 0], [2, -2]]) dot(cx + x, cy + y, "p");
    part(() => {
      ell(49 + Math.round(Math.sin(ph + 2)), 33, 2.6, 1.5, "T");
      ell(19, 36 + Math.round(Math.sin(ph)), 3, 1.6, "C");
    });
    steam(24, 19, 13, f, "Z", "z");
    steam(36, 20, 15, f + 16, "Z", "z");
    steam(47, 19, 12, f + 32, "Z", "z");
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
return sakura_tea_16bit;
}
]);
