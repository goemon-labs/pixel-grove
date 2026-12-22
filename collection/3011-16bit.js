window.pixelBatch("3011-16bit",[
function(){
const chozuya_basin_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#394050", b: "#586072", c: "#7a8497", d: "#a0abbb", e: "#c8d1de", f: "#e8edf4",
    g: "#2a5a2a", h: "#3d8a36", i: "#66b846", j: "#9bd95e",
    p: "#256fa6", q: "#3f9fd0", r: "#7fd6ea", s: "#d8faff",
    t: "#2d7430", u: "#4ba043", v: "#7fcb58", w: "#b9ee82", G: "#1d4a22",
    l: "#5c3016", m: "#8f4f22", n: "#c28040", o: "#eab36c"
  };
  const N = 48;
  const STONE = "abcdef", MOSS = "ghij";
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 石の胴体
    shape(10, 38, 58, 64, (lx, ly, x, y) => {
      const inR = ly <= 54 && lx >= 11 && lx <= 57;
      const nx = (lx - 34) / 23, ny = (ly - 54) / 8;
      if (!inR && !(ly > 54 && nx * nx + ny * ny < 1)) return null;
      const t = (lx - 11) / 46;
      let v = 1 - Math.abs(t - 0.3) * 1.5;
      v += (hs(x, y) - 0.5) * 0.22;
      const k = Math.floor(v * 5.4);
      return STONE[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    // 石の継ぎ目と欠け
    seg(14, 49, 55, 49, 0.4, 0.4, "a", STONE);
    seg(24, 49, 23, 53, 0.4, 0.4, "a", STONE);
    seg(42, 40, 41, 48, 0.4, 0.4, "a", STONE);
    // 縁の石の輪
    ell(34, 39, 24, 9.5, "abcdef");
    ell(34, 39, 24, 9.5, "bcdef", "");
    // 水面（縁の内側）
    ellf(34, 40, 19.5, 6.6, (nx, ny) => ny < -0.45 ? "p" : ny < 0.1 ? "q" : "r");
    // 縁の上面のつや
    seg(14, 35, 26, 31, 0.5, 0.5, "f", "bcde");
    seg(44, 31, 52, 34, 0.4, 0.4, "f", "bcde");
    // 苔
    shape(8, 30, 60, 64, (lx, ly, x, y) => {
      const p = Math.max(0, (ly - 49) / 14) * 0.85 + (lx < 22 ? 0.2 : 0) + (ly < 36 && lx < 20 ? 0.3 : 0);
      const r = hs(x + 7, y * 3 + 1);
      if (r > p) return null;
      return MOSS[Math.min(3, Math.floor(hs(x, y) * 4 * (0.4 + (1 - ly / 70))))];
    }, STONE);
    // 竹の支柱
    cyl(49, 9, 8, 30, "tuvw");
    for (const ny of [15, 25, 33]) {
      rect(49, ny, 8, 1, "G");
      rect(49, ny + 1, 8, 1, "u");
    }
    ell(53, 9, 4, 1.6, "G");
    // 竹の水落とし（左へ伸びる横竹）
    shape(32, 8, 55, 17, (lx, ly) => {
      const u0 = 10 + (55 - lx) * 0.12;
      const cy = u0;
      const d = ly - cy;
      if (d < -3 || d > 3.2) return null;
      return d < -1.8 ? "w" : d < -0.2 ? "v" : d < 1.6 ? "u" : "t";
    });
    for (const nx of [40, 48]) rect(nx, 8, 1, 8, "G");
    ell(32.5, 14, 1.6, 3, "G");
    // 水（竹の先から鉢へ）
    const wy = 17;
    for (let y = wy; y < 40; y++) {
      const wob = Math.round(Math.sin(ph * 2 + y * 0.5) * 0.4);
      rect(32 + wob, y, 2, 1, y % 5 === 0 ? "r" : "q");
      dot(32 + wob, y, "s");
      if (y > 31) rect(34 + wob, y, 1, 1, "p");
    }
    // 流れる光の筋
    for (let k = 0; k < 3; k++) {
      const yy = wy + ((f * 1 + k * 8) % 24);
      if (yy < 39) { dot(32, yy, "s"); dot(32, yy + 1, "s"); }
    }
    // 波紋
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const r = 1.5 + t * 13;
      ellf(33, 41, r * 1.35, r * 0.5, (nx, ny, d) => d > 0.72 ? "s" : null, "pqr");
    }
    // 着水の水しぶき
    if (f % 24 < 12) {
      const up = Math.abs(((f % 24) - 6)) < 4 ? 1 : 0;
      glint(30, 37 - up, "s"); glint(36, 38 - up, "s"); glint(34, 36, "r");
    }
    // 木のひしゃく（縁に置く）
    seg(12, 44, 30, 33, 1.3, 1.1, (lx, ly, x, y, t) => t < 0.4 ? "n" : "m");
    seg(12, 43, 30, 32, 0.4, 0.4, "o");
    ell(11, 45, 4.4, 3.2, "lmno");
    ellf(11, 45, 3.2, 2.1, () => "l");
    ellf(10.5, 44.6, 2.2, 1.2, () => "p");
    // 竹の切り口のきらり
    if (f % 24 > 18) sparkle(46, 11, 2, "s", "w");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chozuya_basin_16bit;
},
function(){
const hamaya_arrow_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#7a4a10", b: "#c98a1c", c: "#ffd23f", d: "#fff3a0",
    e: "#a8742f", f: "#d09a4a", g: "#efc271", h: "#fbe3a0",
    i: "#6e0f1e", j: "#b01c2c", k: "#e03a3a", l: "#ff7a66",
    m: "#9aa6c4", n: "#c9d3e8", o: "#eef2fb", p: "#ffffff", q: "#fff6b8", r: "#4a3a52"
  };
  const N = 48;
  const A = 0.62;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph);
    const sweep = f >= 6 ? 64 - (f - 6) * 1.1 : -10;
    xf(A, 34, 34, 0, -1);
    // 矢柄
    cyl(32, 12, 4, 51, "efgh");
    rect(31, 61, 6, 2, "r");
    // 矢尻（金の鏃）
    poly([[34, 0], [39, 9], [34, 14], [29, 9]], (lx, ly) => lx < 33 ? "d" : lx < 35 ? "c" : lx < 37 ? "b" : "a");
    seg(34, 1, 34, 13, 0.3, 0.3, "d");
    // 矢羽根（白）
    const fe = (side) => (lx, ly, x, y) => {
      const u = Math.abs(lx - 34);
      const hit = Math.abs(ly - sweep) < 2.6;
      let c = u < 2.2 ? "m" : u < 4 ? "n" : ((Math.round(ly + u * 0.9) % 4) === 0 ? "n" : "o");
      if (side && u > 6) c = ((Math.round(ly - u * 0.9) % 4) === 0 ? "n" : "p");
      if (hit && c !== "m") c = "q";
      return c;
    };
    poly([[33, 43], [27, 46], [24, 54], [25, 64], [30, 62], [33, 57]], fe(false));
    poly([[35, 43], [41, 46], [44, 54], [43, 64], [38, 62], [35, 57]], fe(true));
    // 赤と金の巻き糸
    rect(31, 15, 6, 2, "j");
    rect(31, 17, 6, 1, "c");
    rect(31, 40, 6, 2, "k");
    rect(31, 40, 6, 1, "l");
    rect(31, 42, 6, 1, "c");
    // 金の鈴と赤い房（重力方向に揺れる）
    const px = 34 + 10 * Math.sin(A), py = 34 - 10 * Math.cos(A);
    xf(0, 0, 0, 0, 0);
    const bx = Math.round(px + 5), by = Math.round(py + 4);
    seg(px, py, bx, by - 3, 0.8, 0.8, "j");
    const sx = Math.round(sw * 1.6);
    ell(bx, by, 4.2, 4.2, "abcd");
    seg(bx - 3, by + 0.5, bx + 3, by + 0.5, 0.45, 0.45, "a");
    dot(bx, by + 1, "a"); dot(bx, by + 2, "a");
    dot(bx - 2, by - 2, "d");
    for (let k = -1; k <= 1; k++) {
      const x0 = bx + k * 1.5, x1 = bx + k * 2.2 + sx;
      seg(x0, by + 4, x1, by + 15, 0.9, 0.8, (lx, ly, x, y, t) => k < 0 ? "k" : k === 0 ? "j" : "i");
    }
    seg(bx - 1, by + 5, bx - 2 + sx, by + 13, 0.4, 0.4, "l");
    rect(bx - 3 + Math.round(sx * 0.1), by + 4, 6, 2, "c");
    // 鏃のきらめき
    if (f > 28 && f < 38) sparkle(Math.round(34 + Math.sin(A) * -33), Math.round(34 - Math.cos(A) * 33), 2, "p", "q");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hamaya_arrow_16bit;
},
function(){
const bonsho_bell_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#10302f", b: "#1c5256", c: "#2c7a74", d: "#49a08e", e: "#82caae", f: "#c2efd4",
    g: "#5a3a14", h: "#8a5a20", i: "#c08a30", j: "#f0c860",
    w: "#5a3016", x: "#8a5028", y: "#bd7c40", z: "#e5a868", t: "#c9a96a", u: "#8a6a38",
    q: "#fff2a8", r: "#ffd75a"
  };
  const N = 48;
  const CX = 23;
  const HIT = 26;
  function halfW(y) {
    if (y < 14) return 6.5;
    if (y < 17) return 6.5 + (y - 14) * 1.2;
    const t = (y - 17) / 38;
    return 10 + 5.2 * Math.pow(t, 1.7);
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 鐘の余韻の揺れ
    const vib = f >= HIT && f < HIT + 10 ? (f % 2 ? 1 : 0) : 0;
    // 上の梁
    rect(8, 3, 52, 3, (lx, ly) => ly < 4 ? "z" : ly < 5 ? "y" : "x");
    rect(8, 5, 52, 1, "w");
    xf(0, 0, 0, vib, 0);
    // 吊り環
    ellf(CX, 9, 6, 4.4, (nx, ny, d) => d > 0.42 ? (nx < -0.2 ? "j" : nx < 0.3 ? "i" : "h") : null);
    rect(CX - 2, 12, 5, 2, "h");
    // 鐘の本体
    shape(CX - 17, 12, CX + 17, 58, (lx, ly, x, y) => {
      if (ly < 13 || ly > 54.5) return null;
      const w = halfW(ly);
      const dx = lx - CX;
      if (Math.abs(dx) > w) return null;
      const t = (dx + w) / (2 * w);
      let v = 1 - Math.abs(t - 0.3) * 1.5 + (hs(x, y) - 0.5) * 0.16;
      const k = Math.floor(v * 6);
      return "abcdef"[k < 0 ? 0 : k > 5 ? 5 : k];
    });
    // 帯（青銅色）
    const band = (y0, h) => shape(CX - 17, y0, CX + 17, y0 + h - 1, (lx, ly) => {
      const w = halfW(ly);
      const dx = lx - CX;
      if (Math.abs(dx) > w) return null;
      const t = (dx + w) / (2 * w);
      const v = 1 - Math.abs(t - 0.3) * 1.5;
      const k = Math.floor(v * 4);
      return "ghij"[k < 0 ? 0 : k > 3 ? 3 : k];
    });
    band(18, 2); band(36, 1); band(46, 2); band(53, 3);
    // 乳（突起）
    for (const yy of [22, 28]) {
      for (let c = -1; c <= 1; c++) {
        const xx = CX + c * 5;
        const w = halfW(yy);
        if (Math.abs(xx - CX) > w - 1.5) continue;
        ell(xx, yy, 1.9, 1.9, "bcde");
        dot(xx - 1, yy - 1, "f");
      }
    }
    // 撞座（蓮の文様）
    ell(CX, 42, 4.6, 4.6, "hijj");
    ell(CX, 42, 2.4, 2.4, "gh");
    dot(CX - 1, 41, "j");
    // 縦の継ぎ目
    seg(CX + 7, 20, CX + 10, 52, 0.4, 0.4, "a", "abcdef");
    // 緑青の斑点
    shape(CX - 17, 14, CX + 17, 56, (lx, ly, x, y) => {
      const n = Math.sin(x * 0.7 + 2) * Math.sin(y * 0.55) + Math.sin(x * 0.3 - y * 0.4);
      return n > 1.3 ? "e" : null;
    }, "bcd");
    // 笠形のつや
    seg(CX - 4, 14, CX - 5, 22, 0.5, 0.5, "f", "cdef");
    xf(0, 0, 0, 0, 0);
    // 撞木（縄で吊られた丸太）
    const swing = (() => {
      let a;
      if (f < 12) a = 0.17 * Math.sin(f / 12 * Math.PI / 2);
      else if (f < 18) a = 0.17;
      else if (f < HIT) { const t = (f - 18) / (HIT - 18); a = 0.17 - 0.17 * t * t; }
      else if (f < HIT + 6) { const t = (f - HIT) / 6; a = -0.03 * Math.sin(t * Math.PI); }
      else { const t = (f - HIT - 6) / (N - HIT - 6); a = 0.17 * t * (f > 40 ? 0.5 : 0.5 + 0); }
      return a;
    })();
    const a2 = f < HIT + 6 ? swing : 0;
    const back = f >= HIT + 6 && f < 40 ? 0.05 * Math.sin((f - HIT - 6) / (40 - HIT - 6) * Math.PI) : 0;
    xf(-(a2 + back), 45, 6, 0, 0);
    seg(41, 6, 39, 38, 0.7, 0.7, "t");
    seg(49, 6, 51, 38, 0.7, 0.7, "t");
    seg(41, 6, 39, 38, 0.2, 0.2, "u");
    rrect(36, 38, 20, 8, 3, "wxyz");
    rect(38, 35, 3, 4, "t"); rect(50, 35, 3, 4, "t");
    rect(37, 42, 18, 1, "w");
    xf(0, 0, 0, 0, 0);
    // 響きの輪
    if (f >= HIT && f < 47) {
      for (let k = 0; k < 3; k++) {
        const t = (f - HIT - k * 5) / 18;
        if (t < 0 || t > 1) continue;
        const rx = 9 + t * 11, ry = 2 + t * 4;
        for (let s = 0; s < 70; s++) {
          const an = s / 70 * Math.PI * 2;
          const x = Math.round(CX + Math.cos(an) * rx), y = Math.round(54 + Math.sin(an) * ry);
          if (Math.sin(an) < -0.2 && Math.abs(x - CX) < 12) continue;
          if (hs(x, y + k * 3) < t * 0.8) continue;
          glint(x, y, t < 0.5 ? "q" : "r");
        }
      }
    }
    if (f >= HIT - 1 && f <= HIT + 2) sparkle(37, 41, 2, "q", "r");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bonsho_bell_16bit;
},
function(){
const mokugyo_drum_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#3d1410", b: "#6e2318", c: "#a13a22", d: "#c95a2e", e: "#e8864a", f: "#ffc08a",
    g: "#2e1646", h: "#52307c", i: "#7d52ad", j: "#ad84d9",
    k: "#b8761a", l: "#ffd84a", m: "#8f5a2a", n: "#c58a4a", o: "#f0c382", p: "#fff0c0",
    s: "#1a0a0a"
  };
  const N = 48;
  function ease(t) { return t * t * (3 - 2 * t); }
  function scene(f) {
    let a;
    if (f < 14) a = 0.5;
    else if (f < 22) a = 0.5 * (1 - ease((f - 14) / 8));
    else if (f < 24) a = 0;
    else if (f < 38) a = 0.5 * ease((f - 24) / 14);
    else a = 0.5;
    const sink = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 1, 0][f] || 0;
    // 座布団
    ell(34, 53, 27, 7.5, "ghij");
    ellf(34, 51.5, 26, 5.6, (nx, ny, d, x, y) => d > 0.8 ? "l" : (nx + ny < -0.5 ? "i" : "h"));
    ellf(34, 52, 21, 3.8, (nx, ny, d) => d > 0.9 ? "k" : "h");
    // 座布団の房
    for (const tx of [10, 58]) {
      seg(tx, 55, tx + (tx < 30 ? -1 : 1), 60, 0.9, 0.6, "l");
    }
    // 木魚の本体
    xf(0, 0, 0, 0, sink);
    shape(8, 12, 60, 52, (lx, ly, x, y) => {
      const nx = (lx - 34) / 24, ny = (ly - 32) / 19, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const v = -0.5 * nx - 0.6 * ny + 0.75 * Math.sqrt(1 - d) + (hs(x, y) - 0.5) * 0.08;
      const k = Math.floor(v * 6.2);
      return "abcdef"[k < 0 ? 0 : k > 5 ? 5 : k];
    });
    // 後ろの持ち手のこぶ
    ellf(11.5, 22, 5.2, 5.2, (nx, ny, d) => d > 0.36 ? (nx + ny < -0.3 ? "e" : nx + ny < 0.5 ? "c" : "b") : null);
    rect(13, 24, 5, 2, "c");
    // 鱗の彫り模様
    shape(10, 14, 58, 40, (lx, ly, x, y) => {
      const nx = (lx - 34) / 24, ny = (ly - 32) / 19;
      if (nx * nx + ny * ny > 0.8 || ly > 34) return null;
      const r0 = Math.floor((ly - 14) / 4.6);
      for (let r = r0 + 1; r >= r0 - 1; r--) {
        const cy = 14 + r * 4.6 + 1, off = (r & 1) * 3.2;
        const cx = Math.round((lx - off - 1.6) / 6.4) * 6.4 + off + 1.6;
        const dx = lx - cx, dy = ly - cy;
        if (dy < -0.3) continue;
        const dd = Math.sqrt(dx * dx + dy * dy);
        if (dd > 3.2 && dd < 4.1) return "b";
      }
      return null;
    }, "cdef");
    // 口（下の長い切れ込み）
    ellf(34, 41.5, 19.5, 5, (nx, ny, d) => ny < -0.45 ? "e" : ny < 0.5 ? "d" : "b");
    ellf(34, 42, 17.6, 3.5, (nx, ny, d) => ny < -0.2 ? "s" : ny < 0.45 ? "a" : "b");
    seg(20, 43.5, 48, 43.5, 0.5, 0.5, "b");
    // つや
    ell(23, 21, 3.4, 2, "f", "cdef");
    ell(20, 26, 1.4, 2.4, "f", "cdef");
    xf(0, 0, 0, 0, 0);
    // ばち
    const hx0 = 59, hy0 = 3;
    const ca = Math.cos(a), sa = Math.sin(a);
    const vx = -13 * ca - 10.5 * sa, vy = -13 * sa + 10.5 * ca;
    const hx = hx0 + vx, hy = hy0 + vy + (a < 0.05 ? sink : 0);
    seg(hx0, hy0, hx, hy, 1.7, 1.3, (lx, ly, x, y, t) => t < 0.3 ? "m" : "n");
    seg(hx0 - 0.6, hy0 - 0.2, hx - 0.6, hy - 0.2, 0.5, 0.5, "o");
    ell(hx, hy, 4.6, 4.6, "mnop");
    if (a < 0.05) sparkle(Math.round(hx - 5), Math.round(hy - 4), 2, "p", "o");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mokugyo_drum_16bit;
},
function(){
const orin_bell_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e4410", b: "#a8691a", c: "#e0a030", d: "#ffd24a", e: "#ffee90", f: "#fffbd0",
    g: "#7a0f1e", h: "#b81c30", i: "#e63a46", j: "#ff7a74",
    m: "#b9b0c8", n: "#ece6f2", o: "#ffffff", p: "#fff7c8",
    t: "#6b3a18", u: "#9b5e2c", v: "#c98a48", w: "#f0c07a",
    x: "#3a2210", y: "#fffdf0"
  };
  const N = 48;
  const HIT = 10;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 座布団の側面（紅白の縦縞）
    shape(9, 44, 59, 60, (lx, ly, x, y) => {
      const nx = (lx - 34) / 24.5, ny = (ly - 52) / 7.5;
      if (ly < 50.5 || nx * nx + ny * ny >= 1) return null;
      const stripe = Math.floor((lx + 40) / 4) % 2 === 0;
      const t = (lx - 9) / 50;
      const v = 1 - Math.abs(t - 0.3) * 1.4;
      const k = Math.max(0, Math.min(3, Math.floor(v * 4.2)));
      return stripe ? "ghij"[k] : "mnoo"[k];
    });
    // 座布団の上面
    ellf(34, 50, 24.5, 6, (nx, ny, d) => d > 0.82 ? "i" : d > 0.62 ? "n" : ((Math.floor((nx * 12 + 20)) % 2) ? "o" : "n"));
    ellf(34, 50, 24.5, 6, (nx, ny, d) => d > 0.9 ? "h" : null);
    // 房（座布団のふち飾り）
    for (const tx of [9, 59]) seg(tx, 52, tx, 57, 1.2, 0.8, "d");
    // 脚の台
    ell(34, 48, 8, 2.6, "abcd");
    // おりん本体（半球状の鉢）
    const wob = f >= HIT && f < HIT + 8 ? (f % 2 ? 1 : 0) : 0;
    shape(14, 24, 54, 50, (lx, ly, x, y) => {
      if (ly < 29) return null;
      const nx = (lx - 34) / 17, ny = (ly - 29) / 18;
      const d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const v = -0.5 * nx - 0.45 * ny + 0.75 * Math.sqrt(1 - d);
      const k = Math.floor(v * 6.2) + (wob && hs(x, y) > 0.9 ? 1 : 0);
      return "abcdef"[k < 0 ? 0 : k > 5 ? 5 : k];
    });
    // 口の縁（開口部）
    const glow = f >= HIT && f < HIT + 10 ? 1 : 0;
    ellf(34, 29.5, 17.4, 5.2, (nx, ny, d) => d > 0.7 ? (nx < 0 ? "e" : glow ? "e" : "d") : (ny < 0 ? "a" : ny < 0.4 ? "b" : "c"));
    ellf(34, 30, 15, 3.6, (nx, ny, d) => ny < -0.2 ? "a" : ny < 0.5 ? "b" : "c");
    // 胴のつや
    seg(21, 36, 24, 42, 0.8, 0.5, "f", "cdef");
    seg(20, 33, 20, 34, 0.5, 0.5, "f", "cdef");
    // 縁の帯模様
    seg(19, 36, 49, 36, 0.4, 0.4, "a", "bcde");
    // りん棒
    const pull = f < HIT - 6 ? 0 : f < HIT ? (f - (HIT - 6)) / 6 : f < HIT + 6 ? 1 - (f - HIT) / 6 * 1 : 0;
    const hitT = f < HIT - 6 ? 0 : f < HIT ? (f - (HIT - 6)) / 6 : f < HIT + 6 ? 1 - (f - HIT) / 6 : 0;
    const tx = Math.round(56 - 7 * hitT), ty = Math.round(20 + 9 * hitT);
    seg(62, 9, tx, ty, 1.7, 1.2, (lx, ly, x, y, t) => t < 0.35 ? "u" : "v");
    seg(61, 8.4, tx - 0.5, ty - 0.6, 0.5, 0.5, "w");
    ell(tx, ty, 2.2, 2.2, "tuvw");
    // 音の輪（ふわりと昇って消える）
    if (f >= HIT) {
      for (let k = 0; k < 3; k++) {
        const t = (f - HIT - k * 7) / 26;
        if (t < 0 || t > 1) continue;
        const cy = 28 - t * 21, rx = 8 + t * 6, ry = 2.2 + t * 1.6;
        for (let s = 0; s < 64; s++) {
          const an = s / 64 * Math.PI * 2;
          const x = Math.round(34 + Math.cos(an) * rx), y = Math.round(cy + Math.sin(an) * ry);
          if (hs(x, y + k * 5) < t * 0.95) continue;
          glint(x, y, t < 0.5 ? "y" : "p");
        }
      }
    }
    if (f >= HIT && f < HIT + 3) sparkle(tx - 2, ty - 3, 2, "y", "p");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return orin_bell_16bit;
},
function(){
const koro_censer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#14262b", b: "#244249", c: "#38646a", d: "#5a8e8c", e: "#8fbfb0", f: "#cdeee0",
    g: "#6e4a14", h: "#a8741f", i: "#e0a838", j: "#ffe27a",
    p: "#6a6670", q: "#8e8a96", r: "#b4b0be", s: "#dcd8e4",
    t: "#e8d6b0", u: "#c9a678", v: "#ff7a2a", w: "#ffd24a",
    y: "#f4f8ff", z: "#b8c6e0"
  };
  const N = 48;
  const STICKS = [[20, 1], [25, 2], [30, 0], [35, 3], [40, 1], [45, 2], [49, 0]];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 三本脚
    for (const [lx0, w] of [[17, 7], [44, 7]]) {
      shape(lx0, 48, lx0 + w, 61, (lx, ly) => {
        const t = (lx - lx0) / w;
        const k = Math.floor((1 - Math.abs(t - 0.3) * 1.5) * 5);
        const taper = (ly - 48) / 13;
        if (lx < lx0 + taper * 1.5 || lx > lx0 + w - taper * 1.5) return null;
        return "abcde"[k < 0 ? 0 : k > 4 ? 4 : k];
      });
      ell(lx0 + w / 2, 60, w / 2 + 0.5, 1.6, "bcd");
    }
    shape(31, 50, 38, 61, (lx, ly) => {
      const t = (lx - 31) / 7;
      const k = Math.floor((1 - Math.abs(t - 0.3) * 1.5) * 4);
      return "abcd"[k < 0 ? 0 : k > 3 ? 3 : k];
    });
    // 丸い胴
    shape(10, 32, 58, 56, (lx, ly, x, y) => {
      const nx = (lx - 34) / 23, ny = (ly - 38) / 17;
      const d = nx * nx + ny * ny;
      if (ly < 33 || d >= 1) return null;
      const v = -0.5 * nx - 0.45 * ny + 0.75 * Math.sqrt(1 - d) + (hs(x, y) - 0.5) * 0.08;
      const k = Math.floor(v * 6.4);
      return "abcdef"[k < 0 ? 0 : k > 5 ? 5 : k];
    });
    // 金の帯と模様
    seg(13, 44, 55, 44, 0.5, 0.5, "g", "abcdef");
    for (let k = 0; k < 9; k++) {
      const x = 17 + k * 4.5;
      const ny = (x - 34) / 23;
      const yy = 38 + 17 * Math.sqrt(Math.max(0, 1 - ny * ny)) * 0.0;
      ell(x, 40.5, 1.5, 2, "hiij", "abcdef");
    }
    seg(13, 46, 55, 46, 0.4, 0.4, "g", "abcdef");
    // 縁の鍔
    ell(34, 33, 25, 6.2, "bcdefef");
    // 灰
    ellf(34, 33, 21.4, 4.6, (nx, ny, d, x, y) => {
      const k = ny < -0.2 ? 0 : ny < 0.5 ? 1 : 2;
      const sp = hs(x, y) > 0.9 ? 1 : 0;
      return "pqr"[Math.min(3, k + sp)] || "r";
    });
    // 左右の耳（輪）
    for (const sx of [-1, 1]) {
      const cx = 34 + sx * 25.5;
      ellf(cx, 37, 3.4, 4.6, (nx, ny, d) => d > 0.36 ? (nx * sx > 0 ? "b" : "d") : null);
    }
    // 線香
    for (const [x, o] of STICKS) {
      const top = 27 + (o % 2 ? 1 : 0);
      rect(x, top, 1, 8, "t");
      rect(x + 1, top, 1, 8, "u");
      dot(x, top - 1, "v");
      dot(x + 1, top - 1, f % 6 < 3 ? "w" : "v");
    }
    // 縁のほのかな光（光点が縁をなぞる）
    for (let k = 0; k < 2; k++) {
      const an = ((f + k * 24) % 48) / 48 * Math.PI * 2 + Math.PI * 0.0;
      const x = Math.round(34 + Math.cos(an) * 24.4), y = Math.round(33 + Math.sin(an) * 5.9);
      if (Math.sin(an) > 0) { glint(x, y, "f"); glint(x + 1, y, "e"); glint(x - 1, y, "e"); }
    }
    // 立ち昇る煙
    for (const [x, o] of STICKS) {
      const top = 25 + (o % 2 ? 1 : 0);
      const sh = o * 7;
      for (let k = 0; k < 20; k++) {
        const y = top - k;
        const amp = 0.7 + k * 0.12;
        const xx = Math.round(x + 0.5 + Math.sin(k * 0.3 - ph * 2 + sh) * amp);
        if (y < 4) break;
        if (hs(xx + o, y + f) > 1 - (1 - k / 20) * 1.1 + 0.15 && k > 11) continue;
        glint(xx, y, k < 10 ? "y" : "z");
        if (k > 3 && k < 12 && hs(xx, y) > 0.55) glint(xx + 1, y, "z");
      }
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return koro_censer_16bit;
},
function(){
const shinto_gohei_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#b8a88a", b: "#dccdb0", c: "#f4ead2", d: "#fffaf0",
    m: "#8e9bbc", n: "#b9c4dc", o: "#e2e8f5", p: "#ffffff", q: "#7080a4",
    g: "#8a5a20", h: "#e0a838", i: "#ffe27a"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.18 * Math.sin(ph);
    const om = 0.18 * Math.cos(ph);
    const PX = 34, PY = 59;
    const C = Math.cos(th), Sn = Math.sin(th);
    const T = (x, y) => [PX + (x - PX) * C - (y - PY) * Sn, PY + (x - PX) * Sn + (y - PY) * C];
    // 棒（白木）
    const bt = T(34, 6), bb = T(34, 59);
    const sx = (t) => bt[0] + (bb[0] - bt[0]) * t;
    seg(bb[0], bb[1], bt[0], bt[1], 2.4, 1.9, (lx, ly, x, y, t) => lx < sx(t) - 0.6 ? "d" : lx < sx(t) + 0.8 ? "c" : "b");
    ell(bt[0], bt[1] + 1, 2.6, 1.9, "bcd");
    // 折り紙（ジグザグに折られて垂れる和紙）
    const strip = (side, y0, n, flip) => {
      const cx = 34 + side * 11;
      const pts = [];
      for (let k = 0; k <= n; k++) {
        const lag = om * (k * 6.4 + 6) * 0.5 * side;
        pts.push(T(cx + (k % 2 ? 5.2 : -5.2) + lag, y0 + 3 + k * 6.4));
      }
      const top = T(34, y0), tp = T(cx - 5.2, y0 + 3);
      seg(top[0], top[1], tp[0], tp[1], 1.6, 1.6, (lx, ly, x, y, t) => "o");
      seg(top[0], top[1] - 1, tp[0], tp[1] - 1, 0.4, 0.4, "p");
      let prev = tp;
      for (let k = 1; k <= n; k++) {
        const cur = pts[k];
        const lite = (k + flip) % 2 === 0;
        seg(prev[0], prev[1], cur[0], cur[1], 2.3, 2.3, (lx, ly, x, y, t) => lite ? (t < 0.5 ? "p" : "o") : (t < 0.5 ? "n" : "m"));
        prev = cur;
      }
    };
    for (const side of [-1, 1]) {
      strip(side, 10, 4, side < 0 ? 0 : 1);
      strip(side, 41, 2, side < 0 ? 1 : 0);
    }
    // 棒の中央を手前に
    const cb = T(34, 10), cc = T(34, 59);
    seg(cc[0], cc[1], cb[0], cb[1], 1.1, 0.9, "c");
    seg(cc[0] - 0.8, cc[1], cb[0] - 0.8, cb[1], 0.4, 0.4, "d");
    // 結びの金の紐
    for (const yy of [9, 40]) {
      const e = T(34, yy);
      rect(Math.round(e[0] - 3), Math.round(e[1]), 7, 2, "h");
      rect(Math.round(e[0] - 3), Math.round(e[1]), 7, 1, "i");
    }
    // 和紙のきらめき
    if (f % 8 < 2) {
      const gl = T(34 + (f % 16 < 8 ? -9 : 9), 20 + (f % 24));
      sparkle(Math.round(gl[0]), Math.round(gl[1]), 1, "p", "p");
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shinto_gohei_16bit;
},
function(){
const lucky_mallet_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5e0a14", b: "#8e1222", c: "#c01c2c", d: "#e8303a", e: "#ff6a5a", f: "#ffb09a",
    g: "#8a5412", h: "#cf8d1e", i: "#ffcb3d", j: "#fff09a",
    m: "#5c3016", n: "#8a5028", o: "#bd7c40", p: "#e5a868",
    r: "#d02432", s: "#ff9a8a", w: "#fffbd0"
  };
  const N = 48;
  function ease(t) { return t * t * (3 - 2 * t); }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    let a, dy = 0;
    if (f < 6) { a = 0.6; }
    else if (f < 12) { const t = ease((f - 6) / 6); a = 0.6 + 0.28 * t; dy = -2 * t; }
    else if (f < 16) { const t = (f - 12) / 4; a = 0.88 - 0.58 * t * t; dy = -2 + 2 * t; }
    else if (f < 18) { a = 0.3; dy = 1; }
    else if (f < 26) { const t = ease((f - 18) / 8); a = 0.3 + 0.34 * t; dy = 1 - t; }
    else if (f < 32) { const t = (f - 26) / 6; a = 0.64 - 0.04 * Math.sin(t * Math.PI * 2); }
    else a = 0.6;
    const OXc = 32, OYc = 36;
    dy -= 2;
    xf(a, OXc, OYc, 0, dy);
    // 柄
    shape(30, 29, 38, 53, (lx, ly) => {
      const w = 3.2 - (ly - 29) * 0.02;
      const dx = lx - 34;
      if (Math.abs(dx) > w + 0.5) return null;
      const t = (dx + w) / (2 * w);
      const k = Math.floor((1 - Math.abs(t - 0.3) * 1.5) * 4);
      return "mnop"[k < 0 ? 0 : k > 3 ? 3 : k];
    });
    for (const yy of [38, 46]) rect(30, yy, 8, 1, "m");
    // 柄尻の金の飾り
    rect(30, 50, 8, 3, "h");
    rect(30, 50, 8, 1, "j");
    rect(32, 52, 5, 1, "g");
    // 槌頭（胴）
    rrect(16, 10, 36, 20, 6, "abcdef");
    // 金の輪
    for (const bx of [21, 45]) {
      shape(bx, 10, bx + 2, 29, (lx, ly) => {
        const nx = (lx - bx) / 2;
        const v = ly < 14 ? 3 : ly < 20 ? 2 : 1;
        return "ghij"[Math.max(0, Math.min(3, v + (nx < 0.5 ? 0 : -1)))];
      }, "abcdef");
    }
    // 端面（左右の丸い面）
    ellf(17.5, 20, 3.2, 8.4, (nx, ny, d) => d < 0.8 ? (ny < 0 ? "d" : "c") : "b");
    ellf(50.5, 20, 3.2, 8.4, (nx, ny, d) => d < 0.8 ? (ny < 0 ? "b" : "a") : "a");
    // 上面のつや
    seg(25, 13, 41, 13, 0.7, 0.7, "f", "bcdef");
    seg(25, 15, 36, 15, 0.4, 0.4, "e", "bcdef");
    // 金の巴模様
    ell(34, 20.5, 6.2, 6.2, "ghij");
    ellf(34, 21, 3.4, 3.4, (nx, ny, d) => d > 0.4 ? "b" : "r");
    shape(26, 12, 42, 30, (lx, ly) => {
      const dx = lx - 36.5, dy = ly - 17;
      const dd = Math.sqrt(dx * dx + dy * dy);
      return dd < 3.4 && dd > 1.4 && (dx - dy) > -1 ? "i" : null;
    }, "ghijbr");
    dot(31, 17, "j");
    // 房ひも（重力方向に揺れる）
    xf(0, 0, 0, 0, 0);
    const ex = 32 + (34 - 32) * Math.cos(a) - (53 - 36) * Math.sin(a);
    const ey = 36 + (34 - 32) * Math.sin(a) + (53 - 36) * Math.cos(a) + dy;
    const sx = Math.round(Math.sin(ph * 2) * 1.4 + Math.sin(a) * -2);
    seg(ex, ey, ex + sx * 0.5, ey + 4, 0.6, 0.6, "c");
    seg(ex + sx * 0.5, ey + 3, ex + sx, ey + 8, 1.9, 1.5, (lx, ly, x, y, t) => lx < ex + sx * (0.5 + t * 0.5) ? "e" : lx < ex + sx * (0.5 + t * 0.5) + 1 ? "d" : "c");
    rect(Math.round(ex + sx * 0.5 - 2), Math.round(ey + 3), 4, 2, "i");
    // きらめく金の星粒（三つ）
    if (f >= 14 && f < 34) {
      const t = f - 14;
      const rev = [[0, -4], [-6, 3], [5, 5]];
      const cxp = ex * 0 + 32 + (53 - 32) * Math.cos(0.3) - (20 - 36) * Math.sin(0.3);
      const cyp = 36 + (53 - 32) * Math.sin(0.3) + (20 - 36) * Math.cos(0.3);
      for (let k = 0; k < 3; k++) {
        const tk = t - k * 3;
        if (tk < 0 || tk > 12) continue;
        const rise = Math.sin(tk / 12 * Math.PI) * 5;
        const x = Math.round(cxp + 1 + rev[k][0] * 0.8), y = Math.round(cyp - 3 + rev[k][1] * 0.9 - rise);
        sparkle(x, y, tk > 3 && tk < 9 ? 2 : 1, "w", "j");
      }
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lucky_mallet_16bit;
},
function(){
const kadomatsu_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    e: "#1e5a2a", f: "#2f8a3e", g: "#58bb55", h: "#a6e87a", G: "#123a1c", I: "#e8f8c8",
    i: "#123a24", j: "#1e6a34", k: "#3a9a44", l: "#76cf5c",
    a: "#7a5416", b: "#a87a22", c: "#d4a640", d: "#f2d278", r: "#4a3310", s: "#8a6a30",
    t: "#6a3a1c", u: "#8a5230", v: "#d02a3a", w: "#ff6a78", x: "#fff0f0", y: "#ffd24a", W: "#ffffff"
  };
  const N = 48;
  function needles(cx, cy, angs, len, ph, id) {
    angs.forEach((an, n) => {
      const L = len + (n % 3) * 1.6;
      const sw = Math.sin(ph + n * 0.7 + id) * 1.1;
      const ex = cx + Math.cos(an) * L + sw, ey = cy + Math.sin(an) * L + sw * 0.3;
      seg(cx, cy, ex, ey, 1.2, 0.55, (lx, ly, x, y, t) => t < 0.3 ? "i" : t < 0.6 ? "j" : t < 0.85 ? "k" : "l");
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 松葉（竹の後ろ）
    const D = Math.PI / 180;
    needles(34, 17, [200, 222, 244, 266, 288, 310, 332, 352, 180].map(a => a * D), 9.5, ph, 0);
    needles(19, 36, [160, 185, 210, 235, 262, 285].map(a => a * D), 11, ph, 2);
    needles(49, 36, [255, 280, 305, 330, 355, 20].map(a => a * D), 11, ph, 4);
    // 竹三本（斜め切り）
    const bam = (x0, w, top, slope) => {
      cyl(x0, top + slope, w, 50 - top - slope, "efgh");
      const mid = x0 + (w - 1) / 2;
      for (let ny = top + slope + 11; ny < 46; ny += 12) {
        rect(x0, ny, w, 1, "G");
        rect(x0, ny + 1, w, 1, "f");
      }
      // 斜めの切り口
      poly([[x0, top + slope], [x0 + w - 1, top], [x0 + w - 1, top + 2], [x0, top + slope + 2]], (lx) => lx < mid ? "h" : "g");
      ellf(mid, top + slope / 2 + 0.5, w / 2 - 0.2, 1.9 + slope * 0.15, (nx, ny, d) => d > 0.55 ? "I" : "e");
    };
    bam(21, 8, 24, 5);
    bam(30, 9, 7, 5);
    bam(40, 8, 17, 5);
    // 切り口のきらり
    const sp = [[34, 9], [25, 26], [43, 19]];
    const so = [4, 18, 32];
    sp.forEach((p, i) => {
      const t = (f - so[i] + 48) % 48;
      if (t < 5) sparkle(p[0], p[1] - 1, t < 3 ? 2 : 1, "W", "I");
    });
    // 赤い梅の枝
    const sw = Math.round(Math.sin(ph) * 1.0);
    seg(45, 45, 54 + sw, 34, 1.3, 0.8, (lx, ly, x, y, t) => t < 0.5 ? "t" : "u");
    seg(51, 38, 59 + sw, 33, 0.8, 0.5, "u");
    seg(52, 36, 53 + sw, 26, 0.8, 0.5, "u");
    const flower = (x, y) => {
      ell(x, y, 3.1, 3.1, "vvwx");
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dot(x + dx, y + dy, "v");
      dot(x - 1, y - 1, "w"); dot(x + 1, y - 1, "w");
      dot(x, y, "y");
    };
    flower(59 + sw, 32); flower(53 + sw, 25); flower(48 + sw, 31);
    ell(57 + sw, 39, 1.5, 1.5, "v");
    // わら菰
    shape(14, 41, 54, 62, (lx, ly, x, y) => {
      const nx = (lx - 34) / 20;
      if (ly < 44.5 && Math.abs(nx) > 0.96) return null;
      const bot = ly > 56 ? (ly - 56) / 5 : 0;
      if (ly > 60.5 || Math.abs(nx) > 1 - bot * bot * 0.35) return null;
      if (ly < 42) return null;
      const t = (lx - 14) / 40;
      let v = 1 - Math.abs(t - 0.32) * 1.4;
      v += (hs(x * 2, y) - 0.5) * 0.1 + (((x % 4) < 1) ? -0.14 : 0);
      const k = Math.floor(v * 4);
      return "abcd"[k < 0 ? 0 : k > 3 ? 3 : k];
    });
    ell(34, 42, 20, 3, "bcdd");
    // 縄の帯
    for (const yy of [46, 51, 56]) {
      shape(14, yy, 54, yy + 2, (lx, ly, x, y) => {
        const nx = (lx - 34) / 20;
        if (Math.abs(nx) > 1 - Math.max(0, (ly - 56) / 5) * 0.2) return null;
        const tw = ((x + (ly > yy + 0.5 ? 1 : 0)) % 3 === 0) ? "r" : "s";
        return ly < yy + 0.5 ? tw : (tw === "r" ? "s" : "r");
      });
    }
    // 藁の端のほつれ
    for (let k = 0; k < 9; k++) {
      const x = 17 + k * 4;
      seg(x, 60, x + (k % 2 ? 1 : -1), 62, 0.6, 0.4, "b");
    }
    // 赤い飾り紐と結び
    seg(24, 49, 44, 49, 0.4, 0.4, "v", "abcdrs");
    ell(34, 49, 3, 2.4, "vvwx");
    seg(32, 51, 29, 58, 0.8, 0.6, "v");
    seg(36, 51, 39 + Math.round(Math.sin(ph) * 0.8), 58, 0.8, 0.6, "v");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kadomatsu_16bit;
},
function(){
const kagamimochi_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    s: "#9fa9c8", t: "#c8d1e8", u: "#e8eef9", v: "#fbfdff", W: "#ffffff",
    m: "#a8783a", n: "#d4a468", o: "#efcb90", p: "#fbe6bd", q: "#7a5224",
    a: "#b84a08", b: "#ee7a14", c: "#ffa82e", d: "#ffd982",
    e: "#1e5a2a", f: "#2f8a3e", g: "#58bb55", h: "#a6e87a",
    y: "#e8e4ee", z: "#c4c8dc", x: "#8e94b4"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const e = Math.sin(ph);
    const up = e > 0 ? Math.round(e * 1.6) : 0;
    const sq = e < 0 ? -e : 0;
    // 三方（白木の台）
    shape(12, 50, 56, 63, (lx, ly) => {
      if (ly < 51.5) return null;
      const t = (lx - 12) / 44;
      if (ly > 58.5 && (lx < 14.5 || lx > 53.5)) return null;
      if (ly > 60.5) return null;
      const dark = ly > 56 ? 1 : 0;
      const k = Math.floor((1 - Math.abs(t - 0.3) * 1.2) * 3.6) - dark;
      return "mnop"[k < 0 ? 0 : k > 3 ? 3 : k];
    });
    rect(12, 51, 45, 2, "p");
    rect(12, 53, 45, 1, "o");
    ellf(34, 58, 8, 2.8, (nx, ny, d) => ny < -0.1 ? "q" : "m");
    rect(26, 58, 16, 1, "q", "");
    // 白い紙（四方に垂れる）
    poly([[10, 47], [15, 44], [53, 44], [58, 47], [56, 51], [12, 51]], (lx, ly) => ly < 46 ? "W" : ((Math.round(lx) % 9 === 0) ? "t" : ly > 49 ? "u" : "v"));
    poly([[10, 47], [12, 51], [14, 51], [13, 46]], "u");
    seg(14, 50, 54, 50, 0.4, 0.4, "t", "uv");
    // 大きい餅
    const bw = 22 + sq * 1.4, bh = 10.5 - sq * 1.0;
    ellf(34, 43, bw, bh, (nx, ny, d, x, y) => {
      const v = -0.5 * nx - 0.65 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * 5);
      return "stuvW"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    // 小さい餅
    const cy2 = 29 - up + Math.round(sq * 0.8), sw2 = 15 + sq * 1.0, sh2 = 9 - sq * 0.8;
    ellf(34, cy2 + 3, sw2 + 1.5, 4.6, (nx, ny, d) => ny > 0 ? "s" : "t");
    ellf(34, cy2, sw2, sh2, (nx, ny, d, x, y) => {
      const v = -0.5 * nx - 0.65 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * 5);
      return "stuvW"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    // 大餅のつや
    ell(22, 38, 4.5, 1.6, "W", "tuv");
    ell(24, cy2 - 4, 3.5, 1.4, "W", "tuv");
    // みかん（橙）
    const my = cy2 - 11;
    ell(34, my, 8, 6.8, "abcd");
    ell(31.5, my - 2.5, 2.2, 1.6, "d", "bcd");
    shape(24, my - 4, 44, my + 8, (lx, ly, x, y) => hs(x, y) > 0.86 ? "a" : null, "bc");
    // 葉とヘタ
    ellf(34, my - 6.5, 1.8, 1.2, () => "e");
    poly([[34, my - 6], [41, my - 11], [43, my - 7], [37, my - 5]], (lx, ly) => lx < 39 ? "g" : "f");
    poly([[34, my - 6], [28, my - 11], [26, my - 8], [31, my - 5]], (lx, ly) => lx < 29 ? "h" : "g");
    seg(34, my - 6, 40, my - 9, 0.3, 0.3, "e");
    // みかんの光
    const gl = (f % 48);
    if (gl > 8 && gl < 15) sparkle(30, my - 3, gl < 12 ? 2 : 1, "W", "d");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function hs(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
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
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 関数で色を決める楕円（fn(nx, ny, d, x, y)）
  function ellf(cx, cy, rx, ry, fn, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : fn(nx, ny, d, x, y);
    }, over);
  }
  // 横方向に陰影をつけた円柱（左から光）
  function cyl(x, y, w, h, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const t = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(t - 0.32) * 1.45;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 角丸の陰影つき四角
  function rrect(x, y, w, h, r, ramp, over) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => {
      const cx = lx < x + r ? x + r : lx > x + w - 1 - r ? x + w - 1 - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - 1 - r ? y + h - 1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > (r + 0.4) * (r + 0.4)) return null;
      const nx = (lx - x) / (w - 1) * 2 - 1, ny = (ly - y) / (h - 1) * 2 - 1;
      const v = 0.62 - 0.3 * nx - 0.36 * ny;
      const k = Math.floor(v * n);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kagamimochi_16bit;
}
]);
