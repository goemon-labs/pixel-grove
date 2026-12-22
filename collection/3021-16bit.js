window.pixelBatch("3021-16bit",[
function(){
const otoshidama_pouch_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#4a0810", b: "#8e1222", c: "#c01c2c", d: "#e8303a", e: "#ff6a5a", f: "#ffb09a",
    g: "#7a0f1e",
    h: "#cf8d1e", i: "#ffcb3d", j: "#fff09a",
    w: "#c9cfe0", x: "#eef2fb", y: "#ffffff", z: "#9aa4c0"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 開閉（ふたの先端の高さ）
    let o;
    if (f < 14) o = 0; else if (f < 22) o = Math.sin((f - 14) / 8 * Math.PI / 2); else if (f < 28) o = 1; else if (f < 38) o = Math.cos((f - 28) / 10 * Math.PI / 2); else o = 0;
    const tipY = 27 - Math.round(7 * o);
    // 袋の本体
    const X0 = 18, X1 = 50;
    shape(X0, 7, X1, 61, (lx, ly, x, y) => {
      const t = (lx - X0) / (X1 - X0);
      const v = 0.78 - 0.45 * t - (ly - 7) / 54 * 0.25;
      let k = Math.floor(v * 5.2);
      // 和柄の金の小点（青海波風）
      const r = Math.floor((ly - 10) / 5), off = (r & 1) * 3;
      if ((lx - off - 3) % 6 === 0 && (ly - 10) % 5 === 0 && ly > 24 && ly < 56) return "i";
      return "gbcde"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    // 下の折り返し線
    poly([[X0, 61], [34, 50], [X1, 61]], (lx, ly) => lx < 34 ? "c" : "b");
    seg(X0, 61, 34, 50, 0.4, 0.4, "e");
    seg(X1, 61, 34, 50, 0.4, 0.4, "a");
    // ふた裏（開いたときに見える内側）
    poly([[X0, 7], [X1, 7], [34, 27]], "a");
    // ふた（三角）
    const flap = [[X0, 7], [X1, 7], [34, tipY]];
    poly(flap, (lx, ly, x, y) => {
      const t = (lx - X0) / (X1 - X0);
      const v = 0.95 - 0.45 * t;
      const k = Math.floor(v * 5.2);
      return "gbcdef"[Math.max(1, Math.min(5, k + 1))];
    });
    seg(X0 + 1, 8, 34, tipY - 1, 0.4, 0.4, "f", "cdef");
    seg(X1 - 1, 8, 34, tipY - 1, 0.4, 0.4, "b", "bcde");
    rect(X0, 7, X1 - X0 + 1, 1, "f", "");
    // 水引の蝶結び（紅白）
    const by = tipY + 1;
    const loop = (cx, sg) => {
      ellf(cx, by, 6.6, 4.6, (nx, ny, d) => d > 0.5 ? (d > 0.76 ? "y" : (nx * sg > 0 ? "d" : "c")) : null);
      ellf(cx, by, 6.6, 4.6, (nx, ny, d) => d > 0.76 ? "x" : null, "");
    };
    loop(28, -1); loop(40, 1);
    seg(34, by, 28, by - 3, 0.4, 0.4, "c", "");
    // 垂れる水引
    seg(33, by + 1, 28, by + 9, 1.0, 0.8, "d");
    seg(35, by + 1, 40 + Math.round(Math.sin(ph) * 0.8), by + 9, 1.0, 0.8, "y");
    seg(32, by + 1, 26, by + 8, 0.5, 0.5, "y");
    // 結び目
    ell(34, by, 2.6, 2.6, "bcde");
    dot(33, by - 1, "f");
    // 結び目のきらり
    const t = (f - 6 + 48) % 48;
    if (t < 6) sparkle(33, by - 2, t < 3 ? 2 : 1, "j", "i");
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
return otoshidama_pouch_16bit;
},
function(){
const hagoita_paddle_16bit = (() => {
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
    h: "#8a5412", i: "#cf8d1e", j: "#ffcb3d", k: "#fff09a",
    l: "#c43a7a", m: "#ee6aa4", n: "#ffa2c8", o: "#ffe0ee",
    p: "#1f5a2e", q: "#2f8a3e", r: "#58bb55",
    s: "#5c3016", t: "#8a5028", u: "#bd7c40", v: "#e5a868",
    W: "#fffbd0", Y: "#f08aa8", Z: "#fbc0d4", B: "#2a1a2e", C: "#4a3a52"
  };
  const N = 48;
  function ease(t) { return t * t * (3 - 2 * t); }
  function scene(f) {
    // 羽子板の動き
    let lift = 0;
    if (f >= 4 && f < 8) lift = ease((f - 4) / 4) * 4;
    else if (f >= 8 && f < 16) lift = 4 * (1 - ease((f - 8) / 8));
    // 羽根の位置
    let sy, sx = 52, rot = 0;
    if (f < 8) { sy = 30; }
    else if (f < 26) { const t = (f - 8) / 18; sy = 30 - 15 * Math.sin(t * Math.PI / 2); }
    else if (f < 44) { const t = (f - 26) / 18; sy = 15 + 15 * t * t; }
    else sy = 30;
    sx = 56 + Math.round(Math.sin((f - 8) / 36 * Math.PI) * 2);
    xf(0.2, 28, 58, 0, 2 - lift * 0.7);
    // 柄
    cyl(25, 46, 7, 14, "stuv");
    rect(25, 58, 7, 2, "s");
    // 羽子板の面
    shape(9, 4, 47, 50, (lx, ly, x, y) => {
      const qx = Math.abs(lx - 28) - (19 - 5), qy = Math.abs(ly - 27) - (21 - 5);
      const d = Math.sqrt(Math.max(qx, 0) * Math.max(qx, 0) + Math.max(qy, 0) * Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 5;
      if (d > 0.3) return null;
      if (d > -2.2) return (lx + ly) % 9 < 3 ? "k" : lx + ly < 40 ? "j" : "i";
      if (d > -3.2) return "a";
      const v = 0.6 - 0.012 * (lx - 28) - 0.01 * (ly - 27);
      return v > 0.78 ? "d" : v > 0.45 ? "c" : "b";
    });
    // 地模様（金の小花）
    shape(13, 8, 43, 46, (lx, ly, x, y) => {
      if ((x + (Math.floor(y / 5) % 2) * 3) % 6 === 0 && y % 5 === 0) return "i";
      return null;
    }, "bcd");
    // 牡丹の押し絵（ふくらんだ花）
    const cx = 28, cy = 24;
    for (const [dx, dy, rr, ramp] of [[-5, 3, 6, "lmno"], [5, 3, 6, "lmno"], [0, -4, 6.4, "lmno"], [-4, -1, 5, "mnoo"], [4, -1, 5, "mnoo"], [0, 3, 5, "lmno"]]) {
      ell(cx + dx, cy + dy, rr, rr * 0.85, ramp);
      ellf(cx + dx, cy + dy, rr + 0.8, rr * 0.85 + 0.8, (nx, ny, d) => d > 0.82 ? "l" : null, "mno");
    }
    ell(cx, cy, 3.6, 3.1, "mnoo");
    seg(cx - 3, cy - 1, cx + 3, cy - 1, 0.35, 0.35, "l", "mno");
    seg(cx - 6, cy + 3, cx - 2, cy + 6, 0.4, 0.4, "l", "mno");
    seg(cx + 6, cy + 3, cx + 2, cy + 6, 0.4, 0.4, "l", "mno");
    ell(cx, cy, 2.2, 2, "ijkW");
    // 葉
    poly([[15, 37], [22, 31], [25, 36], [18, 41]], (lx, ly) => lx < 20 ? "r" : "q");
    poly([[41, 37], [34, 31], [31, 36], [38, 41]], (lx, ly) => lx > 36 ? "p" : "q");
    seg(17, 39, 23, 33, 0.3, 0.3, "p");
    seg(39, 39, 33, 33, 0.3, 0.3, "p");
    // 面のつや
    seg(14, 12, 14, 30, 0.7, 0.7, "f", "bcd");
    seg(17, 9, 24, 8, 0.6, 0.6, "f", "bcd");
    xf(0, 0, 0, 0, 0);
    // 追い羽根（黒い玉 + 桃色の羽根）
    const bx = sx, by = Math.round(sy);
    for (const [dx, dy, c] of [[-4, -5, "Z"], [-1, -8, "Y"], [2, -5, "Z"], [4, -7, "Y"], [-2, -6, "Y"]]) {
      seg(bx, by - 1, bx + dx, by + dy - 2, 1.1, 0.6, (lx, ly, x, y, t) => t > 0.7 ? "n" : c);
    }
    seg(bx - 2, by - 3, bx - 3, by - 7, 0.4, 0.4, "o");
    ell(bx, by, 3.6, 3.4, "BCCC");
    dot(bx - 1, by - 1, "n");
    if (f >= 8 && f < 12) sparkle(bx - 6, by + 6, 2, "W", "k");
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
return hagoita_paddle_16bit;
},
function(){
const setsubun_masu_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#7a5018", b: "#a87a2e", c: "#d6a95a", d: "#efca84", e: "#fbe6b8", f: "#8a5e22", g: "#5a3a12",
    h: "#6a3d0e", i: "#a8691a", j: "#d99a30", k: "#f4c860", l: "#fff0a8"
  };
  const N = 48;
  // 豆の山（固定配置）
  const BEANS = [];
  (function () {
    for (let gy = 0; gy < 8; gy++) {
      for (let gx = 0; gx < 11; gx++) {
        const x = 17 + gx * 3.9 + (gy % 2) * 2 + (hs(gx, gy) - 0.5) * 1.2;
        const y = 12 + gy * 2.9 + (hs(gy, gx + 5) - 0.5) * 1.0;
        const nx = (x - 37) / 21, ny = (y - 30) / 19;
        if (ny > 0.3 || nx * nx + ny * ny * 1.0 > 0.92) continue;
        BEANS.push([x, y]);
      }
    }
  })();
  function bean(x, y, big) {
    ell(x, y, 2.9, 2.4, "h");
    ell(x - 0.3, y - 0.3, 2.3, 1.8, "ijkl");
    dot(Math.round(x - 1), Math.round(y - 1), "l");
  }
  function scene(f) {
    // 升の内側（奥の壁）
    poly([[13, 35], [55, 35], [64, 27], [22, 27]], "d");
    poly([[16, 34], [53, 34], [60, 28.5], [24, 28.5]], "g");
    poly([[16, 34], [24, 28.5], [24, 31], [17, 35]], "f");
    // 豆の山
    for (const [x, y] of BEANS) bean(x, y);
    // 跳ねる豆
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 15) % 45) / 45;
      if (t > 0.55) continue;
      const u = t / 0.55;
      const h = Math.sin(u * Math.PI) * [13, 11, 14][k];
      const x = [27, 38, 48][k] + Math.round(Math.sin(u * 3 + k) * 1);
      bean(x, [21, 17, 20][k] - h, true);
    }
    // 正面と右側面
    shape(12, 33, 66, 62, (lx, ly, x, y) => {
      const front = lx <= 54.5 && ly >= 34.5 && ly <= 58.5;
      const side = lx > 54.5 && lx <= 61 && ly >= 27 + (lx - 54.5) * -1.1 + 7.5 - 0 && ly <= 58.5 - (lx - 54.5) * 1.1 + 0.2;
      if (front) {
        if (ly < 38) return ly < 36 ? "e" : "d";
        const t = (lx - 12) / 43;
        const grain = ((Math.floor(ly / 3) + Math.floor(lx / 9)) % 3 === 0 && hs(x, y) > 0.7) ? 1 : 0;
        const k = ly < 45 ? 2 : ly < 52 ? 1 : 0;
        const kk = Math.max(0, Math.min(3, k - grain + (t < 0.12 ? 1 : 0)));
        return "bcdd"[kk];
      }
      return null;
    });
    shape(54, 26, 64, 62, (lx, ly) => {
      if (lx < 54.5) return null;
      const top = 36 - (lx - 54.5) * 1.0;
      const bot = 58.5 - (lx - 54.5) * 1.0;
      if (ly < top || ly > bot) return null;
      return ly < top + 3 ? "c" : "a";
    });
    // 上の縁（手前）
    rect(12, 34, 43, 2, "e");
    rect(12, 36, 43, 1, "c");
    rect(12, 58, 43, 1, "a");
    // 板の継ぎ目と角の補強
    seg(33, 40, 33, 58, 0.4, 0.4, "a", "bcde");
    seg(13, 46, 54, 46, 0.3, 0.3, "a", "bcde");
    rect(12, 34, 1, 25, "d");
    rect(54, 34, 1, 25, "a");
    // 右側面の上縁（ほんのり明るく）
    seg(55, 35, 63, 27, 0.6, 0.6, "d");
    // 豆のきらり
    if (f % 24 > 18) sparkle(29, 15, 1, "l", "l");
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
return setsubun_masu_16bit;
},
function(){
const hina_doll_pair_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5e0a14", b: "#8e1222", c: "#c01c2c", d: "#e8303a", e: "#ff6a5a",
    h: "#8a5412", i: "#cf8d1e", j: "#ffcb3d", k: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    x: "#ff9a8a", B: "#14101c", C: "#2c2440", D: "#4a3e66", E: "#6e6290",
    w: "#ffffff", y: "#e8e4f2", z: "#b8b0d0",
    p: "#d85a8a", q: "#ff9ac0", r: "#ffd0e2", g: "#2f7a4a", G: "#7ac68a", Z: "#fff6a8"
  };
  const N = 48;
  function body(cx, ramp, hw, wid) {
    // 衣の本体（座った人形の台形）
    const n = ramp.length;
    poly([[cx - 5, 21], [cx + 5, 21], [cx + hw, 40], [cx + hw + 1, 52], [cx - hw - 1, 52], [cx - hw, 40]], (lx, ly) => {
      const t = (lx - (cx - hw)) / (2 * hw);
      const k = Math.floor((1 - Math.abs(t - 0.3) * 1.5) * n + (ly < 30 ? 0.3 : 0));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function fan(x, y, a, sp) {
    // 小さな扇（手元）
    const pts = [[x, y]];
    for (let k = 0; k <= 4; k++) pts.push([x + Math.cos(a - sp + sp * 2 * k / 4) * 8, y + Math.sin(a - sp + sp * 2 * k / 4) * 8]);
    poly(pts, (lx, ly, xx, yy) => {
      const dx = lx - x, dy = ly - y, d = Math.sqrt(dx * dx + dy * dy);
      return d > 6.3 ? "j" : ((Math.round(Math.atan2(dy, dx) * 6) % 2) ? "d" : "c");
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph);
    // 赤い毛氈の台
    shape(4, 49, 64, 64, (lx, ly, x, y) => {
      if (ly > 60.5 || lx < 4.5 || lx > 63.5) return null;
      if (ly < 51.5) return ly < 50.5 ? "j" : "i";
      const k = ly < 54 ? "e" : ly < 58 ? "d" : "c";
      if (ly > 58.5) return "b";
      return k;
    });
    seg(5, 56, 63, 56, 0.35, 0.35, "i");
    // お雛様（右）
    const Rx = 47, Ex = 21;
    body(Rx, "abcde", 11, 0);
    // 十二単の襟
    for (let k = 0; k < 5; k++) {
      const cols = ["w", "r", "p", "j", "e"];
      seg(Rx - 4, 22 + k * 1.4, Rx, 26 + k * 1.4, 0.55, 0.55, cols[k]);
      seg(Rx + 4, 22 + k * 1.4, Rx, 26 + k * 1.4, 0.55, 0.55, cols[k]);
    }
    // 袖
    poly([[Rx - 10, 28], [Rx - 15, 36], [Rx - 17, 50], [Rx - 8, 50], [Rx - 7, 36]], (lx, ly) => ly > 46 ? "w" : (lx < Rx - 13 ? "e" : "d"));
    poly([[Rx + 10, 28], [Rx + 15, 36], [Rx + 17, 50], [Rx + 8, 50], [Rx + 7, 36]], (lx, ly) => ly > 46 ? "y" : (lx < Rx + 13 ? "c" : "b"));
    seg(Rx - 16, 49, Rx - 9, 49, 0.4, 0.4, "j");
    seg(Rx + 9, 49, Rx + 16, 49, 0.4, 0.4, "j");
    // 裾の金模様
    for (let k = 0; k < 4; k++) rect(Rx - 8 + k * 5, 44, 2, 2, "j", "abcde");
    // 頭
    ell(Rx, 14, 8.6, 9.2, "BBCC");
    ell(Rx, 15, 5.7, 6, "stuuv");
    ell(Rx - 3, 17, 1.4, 1, "x"); ell(Rx + 3, 17, 1.4, 1, "x");
    dot(Rx - 2, 15, "K"); dot(Rx + 2, 15, "K"); dot(Rx, 18, "p");
    seg(Rx - 5, 11, Rx - 2, 10, 0.5, 0.4, "B"); seg(Rx + 5, 11, Rx + 2, 10, 0.5, 0.4, "B");
    // 髪の垂れ
    seg(Rx - 9, 14, Rx - 10, 28, 1.6, 1.0, "B");
    seg(Rx + 9, 14, Rx + 10, 28, 1.6, 1.0, "B");
    // 冠（金）と飾り
    poly([[Rx - 6, 8], [Rx + 6, 8], [Rx + 7, 6], [Rx + 3, 5], [Rx, 6], [Rx - 3, 5], [Rx - 7, 6]], (lx, ly) => ly < 6 ? "k" : "j");
    rect(Rx - 6, 8, 13, 1, "i");
    for (const s of [-1, 1]) {
      const bx = Rx + s * 8;
      seg(bx, 8, bx + s * 1 + Math.round(sw * 1.0 * s), 17, 0.5, 0.5, "i");
      ell(bx + s * 1 + Math.round(sw * 1.0 * s), 18, 1.6, 1.6, "ijkk");
    }
    dot(Rx, 5, "q");
    // お内裏様（左）
    body(Ex, "BCDE", 10, 0);
    // 白い下襟
    poly([[Ex - 4, 22], [Ex, 28], [Ex + 4, 22], [Ex + 2, 22], [Ex, 25], [Ex - 2, 22]], (lx, ly) => ly < 24 ? "w" : "y");
    seg(Ex - 4, 22, Ex, 28, 0.4, 0.4, "z", "wy");
    // 袖
    poly([[Ex - 9, 28], [Ex - 15, 36], [Ex - 17, 50], [Ex - 8, 50], [Ex - 6, 36]], (lx, ly) => ly > 47 ? "y" : (lx < Ex - 12 ? "D" : "C"));
    poly([[Ex + 9, 28], [Ex + 15, 36], [Ex + 17, 50], [Ex + 8, 50], [Ex + 6, 36]], (lx, ly) => ly > 47 ? "z" : (lx < Ex + 12 ? "C" : "B"));
    seg(Ex - 16, 49, Ex - 9, 49, 0.4, 0.4, "j");
    seg(Ex + 9, 49, Ex + 16, 49, 0.4, 0.4, "j");
    for (let k = 0; k < 4; k++) rect(Ex - 7 + k * 5, 44, 2, 2, "i", "BCDE");
    // 頭と烏帽子
    ell(Ex, 15, 6.2, 6.4, "stuuv");
    ell(Ex - 3, 18, 1.4, 1, "x"); ell(Ex + 3, 18, 1.4, 1, "x");
    dot(Ex - 2, 16, "K"); dot(Ex + 2, 16, "K"); dot(Ex, 19, "p");
    seg(Ex - 5, 12, Ex - 2, 11, 0.5, 0.4, "B"); seg(Ex + 5, 12, Ex + 2, 11, 0.5, 0.4, "B");
    poly([[Ex - 7, 12], [Ex - 6, 7], [Ex - 2, 4], [Ex + 6, 5], [Ex + 8, 12], [Ex + 6, 12], [Ex, 10], [Ex - 6, 12]], (lx, ly) => lx < Ex - 2 ? "D" : lx < Ex + 3 ? "C" : "B");
    seg(Ex - 5, 7, Ex + 4, 6, 0.4, 0.4, "E");
    rect(Ex - 7, 12, 14, 1, "j");
    // 手元の小さな扇
    const fa = -Math.PI / 2 + sw * 0.12;
    fan(Rx - 1, 40, fa, 0.75);
    fan(Ex + 1, 41, fa, 0.75);
    // 金の縁取りの光
    const gx = 6 + (f * 58 / 48);
    glint(Math.round(gx), 50, "k"); glint(Math.round(gx) + 1, 50, "k");
    if (f % 24 < 3) sparkle(Rx, 4, 1, "k", "k");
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
return hina_doll_pair_16bit;
},
function(){
const hina_bonbori_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#3a1a10", b: "#c8481c", c: "#f27a22", d: "#ffa83a", e: "#ffd466", f: "#fff0a8", g: "#fffbe6",
    l: "#5a1a10", m: "#a8281c", n: "#e03a34", o: "#ff7a66",
    p: "#1c1620", q: "#3a3040", r: "#5c4e70",
    y: "#fff6c8", z: "#ffc860", Y: "#e8c890", W: "#f6ead2", U: "#ffffff"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 光の強さ（ぽわんと強まり、やさしく戻る）
    const pulse = 0.5 + 0.5 * Math.sin(ph - Math.PI / 2);
    const amp = pulse * 0.28;
    // 脚（黒い細脚）
    seg(24, 47, 15, 61, 1.5, 1.1, "q");
    seg(44, 47, 53, 61, 1.5, 1.1, "q");
    seg(34, 47, 34, 61, 1.6, 1.2, "q");
    seg(23, 48, 14, 61, 0.4, 0.4, "r"); seg(33, 48, 33, 61, 0.4, 0.4, "r");
    ell(14, 61, 2.4, 1.2, "pqr"); ell(53, 61, 2.4, 1.2, "pqr"); ell(34, 61, 2.4, 1.2, "pqr");
    seg(21, 55, 47, 55, 0.7, 0.7, "q");
    // 台座の皿
    ell(34, 46, 19, 3.6, "pqrr");
    rect(15, 45, 38, 1, "r", "");
    // 火袋（六角）
    const LX = 18, RX = 50, TY = 16, BY = 44;
    shape(LX, TY, RX, BY, (lx, ly, x, y) => {
      const u = (lx - 34) / 16;
      const w = Math.abs(u);
      const dy = (ly - 30) / 14;
      // 外側が暗く、中心が明るい橙の光
      let v = 1 - Math.sqrt(u * u * 0.9 + dy * dy * 0.55) + amp;
      // 柱（面の境目）
      const k = Math.floor(v * 6.2);
      const cols = "bcdefg";
      return cols[k < 0 ? 0 : k > 5 ? 5 : k];
    });
    // 面の境の骨組み
    for (const bx of [26, 42]) rect(bx, TY, 1, BY - TY + 1, "a");
    for (const bx of [18, 50]) rect(bx, TY, 1, BY - TY + 1, "l");
    // 和紙の細かな繊維
    shape(LX, TY, RX, BY, (lx, ly, x, y) => hs(x, y) > 0.93 ? "g" : null, "cdef");
    // 炎のシルエット
    const fl = 1 + Math.round(pulse * 1.4);
    ellf(34, 33, 2.4 + pulse * 0.6, 5.5 + fl, (nx, ny, d) => d < 0.4 ? "U" : "g");
    // 上の赤い帯と笠
    rect(LX - 1, 14, 34, 3, "m");
    rect(LX - 1, 14, 34, 1, "o");
    rect(LX - 1, 16, 34, 1, "l");
    rect(LX - 1, 42, 34, 3, "m");
    rect(LX - 1, 42, 34, 1, "n");
    rect(LX - 1, 44, 34, 1, "l");
    poly([[LX - 2, 14], [RX + 2, 14], [RX - 3, 9], [LX + 3, 9]], (lx, ly) => lx < 30 ? "n" : lx < 44 ? "m" : "l");
    poly([[LX + 3, 9], [RX - 3, 9], [RX - 8, 6], [LX + 8, 6]], (lx, ly) => lx < 34 ? "m" : "l");
    seg(LX + 5, 10, 30, 7, 0.4, 0.4, "o");
    ell(34, 5, 1.8, 1.8, "mno");
    // 火袋の外光（強まったとき周囲にきらめき）
    if (pulse > 0.8) {
      sparkle(14, 28, 1, "f", "f");
      sparkle(54, 24, 1, "f", "f");
    }
    if (pulse > 0.9) sparkle(34, 21, 1, "U", "U");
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
return hina_bonbori_16bit;
},
function(){
const koinobori_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const swing = (t, off) => 3.4 * Math.pow(t, 1.15) * Math.sin(t * 7.0 - ph + off);
    const carp = (x0, yc, L, hw, ramp, belly, off, fin) => {
      const n = ramp.length;
      const cyAt = (t) => yc + swing(t, off);
      const hwAt = (t) => hw * (t < 0.06 ? 0.84 + t * 2.6 : 1 - 0.8 * sm(0.2, 0.9, t));
      // ひれ（体の後ろ）
      const bt = 0.9, bx = x0 + L * bt, by = cyAt(bt), ty = cyAt(1.02);
      poly([[bx - 2, by - 1.4], [bx + 7, ty - 6], [bx + 4.5, ty], [bx + 7, ty + 6], [bx - 2, by + 1.4]], gradX(fin, bx - 2, bx + 8));
      seg(bx, by, bx + 6, ty - 4.6, 0.4, 0.4, fin[0]);
      seg(bx, by, bx + 6, ty + 4.6, 0.4, 0.4, fin[0]);
      // 背びれ
      const dx0 = x0 + L * 0.32, dy0 = cyAt(0.32) - hwAt(0.32);
      poly([[dx0, dy0 + 1], [dx0 + 3, dy0 - 3.5 + swing(0.4, off) * 0.3], [dx0 + 11, dy0 - 1 + swing(0.5, off) * 0.4], [dx0 + 10, cyAt(0.55) - hwAt(0.55) + 1]], fin[1]);
      // 胴体
      for (let u = 0; u < L - 3; u++) {
        const t = u / L, t2 = (u + 1.5) / L, cy = cyAt(t), cy2 = cyAt(t2), h = hwAt(t), h2 = hwAt(t2);
        seg(x0 + u, cy, x0 + u + 1.5, cy2, h, h2, (lx, ly) => {
          const rel = (ly - cy) / h;
          if (rel > 0.42) return belly[rel > 0.8 ? 0 : rel > 0.62 ? 1 : 2];
          let v = 0.62 - rel * 0.52;
          if (t > 0.2 && t < 0.88) {
            const q = (Math.floor(lx - x0) + 2 * Math.floor((ly - yc + 40) / 2)) & 3;
            if (q === 0) v -= 0.22; else if (q === 1) v += 0.12;
          }
          const k = Math.floor(v * n);
          return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
        });
      }
      // えらと胸びれ
      const gx = x0 + 10, gy = cyAt(10 / L), gh = hwAt(10 / L);
      seg(gx + 0.8, gy - gh * 0.7, gx - 0.6, gy + gh * 0.5, 0.5, 0.5, ramp[0], ramp);
      const px = x0 + 12, py = cyAt(12 / L) + hwAt(12 / L) * 0.35;
      poly([[px, py], [px + 6, py + 2.5 + swing(0.3, off) * 0.3], [px + 1, py + 4]], fin[1]);
      // 目
      const ex = x0 + 5, ey = cyAt(5 / L) - hwAt(5 / L) * 0.25;
      ell(ex, ey, 2.3, 2.3, "W");
      ell(ex + 0.4, ey + 0.2, 1.3, 1.4, "K");
      dot(Math.round(ex - 0.2), Math.round(ey - 0.8), "W");
      // 口の輪
      ell(x0 - 0.4, yc, 1.7, hw * 0.98, "mnop");
      rect(Math.round(x0 - 0.4), Math.round(yc - hw * 0.55), 1, Math.round(hw * 1.1), "K", "mnop");
    };
    carp(14, 24, 46, 5.6, "GHIJL", "LM9", 0, "IJL");
    carp(14, 37, 44, 5.0, "abcde", "tuv", 0.35, "cde");
    carp(14, 50, 42, 4.4, "fkhij", "j49", 0.7, "hij");
    // 竿
    rect(9, 13, 3, 49, cylx("IJLM9", 9, 11));
    rect(8, 61, 5, 2, "J");
    seg(10, 15, 10, 15, 0.1, 0.1, "L");
    // 矢車
    ell(10, 13, 2.6, 2.1, "mnop");
    for (let k = 0; k < 8; k++) {
      const a = ph + k * Math.PI / 4, b = a + 0.62;
      const c = k & 1 ? "mnop" : "JLM9";
      const tx = 10 + 6.6 * Math.cos(a), ty = 10 + 6.6 * Math.sin(a);
      const ux = 10 + 6.6 * Math.cos(b), uy = 10 + 6.6 * Math.sin(b);
      poly([[10, 10], [tx, ty], [ux, uy]], k & 1 ? gradY("nop", 3, 17) : gradY("LM9", 3, 17));
    }
    ell(10, 10, 2.2, 2.2, "mnop");
    dot(9, 9, "p");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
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
return koinobori_16bit;
},
function(){
const origami_kabuto_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sw = 0.05 * Math.sin(ph), by = Math.round(0.7 * Math.sin(ph * 2));
    xf(sw, 34, 57, 0, by);
    // 左右の角（折り紙の角）
    poly([[7, 47], [12, 9], [27, 40]], (lx, ly) => (lx - 12) * 21 < (ly - 9) * 8 ? (ly < 30 ? "j" : "i") : (ly < 26 ? "i" : "h"));
    poly([[61, 47], [56, 9], [41, 40]], (lx, ly) => (lx - 56) * 21 > -(ly - 9) * 8 ? (ly < 26 ? "k" : "f") : (ly < 30 ? "h" : "k"));
    seg(12, 9, 7, 47, 0.5, 0.5, "o");
    seg(56, 9, 61, 47, 0.5, 0.5, "n");
    seg(12, 9, 14, 20, 0.5, 0.5, "p");
    // 兜の鉢（三角のドーム）
    poly([[11, 47], [34, 15], [57, 47]], (lx, ly) => {
      if (lx < 34) return ly < 28 ? "j" : ly < 37 ? "i" : "h";
      return ly < 28 ? "h" : ly < 37 ? "k" : "f";
    });
    // 折り目
    seg(34, 15, 34, 46, 0.5, 0.5, "f");
    seg(34, 15, 20, 46, 0.5, 0.5, "h");
    seg(34, 15, 48, 46, 0.5, 0.5, "f");
    seg(34, 15, 11, 47, 0.6, 0.6, "o");
    seg(34, 15, 57, 47, 0.6, 0.6, "n");
    // 金の前立て
    poly([[34, 26], [38.5, 33], [34, 41], [29.5, 33]], (lx, ly) => lx < 34 ? (ly < 33 ? "p" : "o") : (ly < 33 ? "o" : "n"));
    // 下の折り返し（金の帯）
    poly([[5, 50], [10, 44], [58, 44], [63, 50], [57, 57], [11, 57]], (lx, ly) => ly < 46 ? "p" : ly < 51 ? "o" : ly < 55 ? "n" : "m");
    seg(10, 44, 58, 44, 0.5, 0.5, "8");
    seg(34, 44, 34, 57, 0.5, 0.5, "m");
    seg(5, 50, 63, 50, 0.4, 0.4, "n", "ponm");
    // 中央の折り目に沿って走る光
    const t = (f % 40) / 40;
    const gy = 43 - t * 26;
    if (gy > 16) {
      for (let k = 0; k < 4; k++) {
        const yy = Math.round(gy + k);
        const half = Math.max(0, (yy - 15) / 31 * 1.2);
        rect(34 - Math.floor(half), yy, Math.max(1, 1 + Math.floor(half) * 2), 1, k === 0 ? "W" : k < 3 ? "8" : "p", "pnoomfkhij8");
      }
    }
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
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
return origami_kabuto_16bit;
},
function(){
const teruteru_bozu_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const ang = 0.13 * Math.sin(ph);
    xf(ang, 34, 5, 0, 0);
    // 吊りひも
    seg(34, 6, 34, 15, 0.5, 0.5, "D");
    ell(34, 5, 1.9, 1.9, "D");
    ell(34, 5, 0.9, 0.9, "A", "D");
    // すそ（ひらひら）
    const pts = [[28, 34]];
    const swayL = 1.3 * Math.sin(ph * 2 + 1.0), swayR = 1.3 * Math.sin(ph * 2 + 3.2);
    pts.push([22 + swayL * 0.5, 44], [15 + swayL, 56]);
    for (let k = 0; k <= 38; k++) {
      const x = 15.5 + k * 1.0;
      const scallop = Math.abs(Math.sin(k * 0.5 + 0.4)) * 2.8;
      const wave = 1.5 * Math.sin(k * 0.42 - ph * 2);
      pts.push([x + (k < 19 ? swayL : swayR) * 0.4, 57.5 + wave - scallop * 0.0 + (Math.abs(Math.sin(k * 0.5 + 0.4)) < 0.35 ? 1.5 : 0)]);
    }
    pts.push([53 + swayR, 56], [46 + swayR * 0.5, 44], [40, 34]);
    poly(pts, (lx, ly) => {
      const fold = Math.cos((lx - 34) * 0.62);
      let v = 0.55 + 0.35 * fold - (ly - 34) * 0.004;
      if (lx > 40) v -= 0.14; if (lx < 26) v += 0.04;
      if (ly < 40) v -= 0.18 * (40 - ly) / 6;
      const k = Math.floor(v * 6);
      return "ssttuvW"[k < 0 ? 0 : k > 6 ? 6 : k];
    });
    // ひだの線
    for (const fx of [-11, -4, 4, 11]) {
      seg(34 + fx * 0.35, 40, 34 + fx * 1.55 + (fx < 0 ? swayL : swayR) * 0.5, 55, 0.4, 0.4, "s");
    }
    // 赤いリボン
    ell(34, 35, 8.6, 2.8, "abcde");
    rect(26, 35, 17, 1, "d", "abcde");
    // 蝶結び
    poly([[34, 36], [24, 32 + 1.5 * Math.sin(ph * 2)], [24.5, 41], [33, 38]], gradX("abcd", 24, 34));
    poly([[34, 36], [44, 32 + 1.5 * Math.sin(ph * 2 + 1)], [43.5, 41], [35, 38]], gradX("edcb", 34, 44));
    seg(33, 38, 29, 48 + 1.2 * Math.sin(ph * 2 + 0.5), 1.1, 0.7, "c");
    seg(35, 38, 40, 47 + 1.2 * Math.sin(ph * 2 + 2), 1.1, 0.7, "b");
    ell(34, 36.5, 2.2, 2.2, "bcde");
    // 頭
    ell(34, 24, 11, 10.5, "sstuuvW");
    // ほっぺ・目・口
    ell(25.5, 28, 2.4, 1.5, "x");
    ell(42.5, 28, 2.4, 1.5, "x");
    rect(28, 24, 3, 4, "K");
    rect(38, 24, 3, 4, "K");
    dot(28, 24, "W"); dot(38, 24, "W");
    dot(29, 25, "W"); dot(39, 25, "W");
    bmp(32, 30, ["K...K", ".KKK."]);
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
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
return teruteru_bozu_16bit;
},
function(){
const tanabata_bamboo_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const leaf = (x, y, a, len, wid, wob) => {
      a += wob * Math.sin(ph + x * 0.3);
      const ca = Math.cos(a), sa = Math.sin(a);
      const mx = x + ca * len * 0.42, my = y + sa * len * 0.42;
      const nx = -sa * wid, ny = ca * wid;
      const tx = x + ca * len, ty = y + sa * len + Math.sin(a) * 0.0;
      poly([[x, y], [mx + nx, my + ny], [tx, ty], [mx - nx, my - ny]], (lx, ly) => {
        const side = (lx - x) * sa - (ly - y) * ca;
        const along = ((lx - x) * ca + (ly - y) * sa) / len;
        if (Math.abs(side) < 0.55) return "z";
        return side > 0 ? (along < 0.5 ? "q" : "r") : (along < 0.5 ? "r" : "y");
      });
    };
    const strip = (ax, ay, len, ramp, sw) => {
      const a = 0.17 * Math.sin(ph + sw);
      xf(a, ax, ay, 0, 0);
      seg(ax, ay, ax, ay + 4, 0.5, 0.5, "F");
      rect(ax - 3, ay + 4, 7, len, "K");
      rect(ax - 2, ay + 5, 5, len - 2, (lx) => lx < ax - 0.5 ? ramp[3] : lx < ax + 1.5 ? ramp[2] : ramp[1]);
      rect(ax - 2, ay + 5, 5, 1, ramp[3]);
      rect(ax - 2, ay + len + 2, 5, 1, ramp[0]);
      // 飾りの細い線
      rect(ax - 1, ay + 8, 3, 1, ramp[0]);
      rect(ax - 1, ay + 11, 3, 1, ramp[0]);
      ell(ax, ay + 5, 1.1, 0.9, "F");
      xf(0, 0, 0, 0, 0);
    };
    // 竹の幹
    const stalk = (x0, y0, x1, y1, r) => {
      seg(x0, y0, x1, y1, r, r, (lx, ly) => {
        const cx = x0 + (ly - y0) / (y1 - y0) * (x1 - x0);
        const d = (lx - cx) / r;
        const v = 0.85 - Math.abs(d + 0.3) * 0.95;
        return "lqryz"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
      });
    };
    stalk(15, 60, 25, 14, 2.5);
    for (let k = 0; k < 4; k++) {
      const ny = 56 - k * 11, nx = 15 + (60 - ny) / 46 * 10;
      seg(nx - 2.9, ny, nx + 2.9, ny, 0.7, 0.7, "l");
      seg(nx - 2.2, ny - 1, nx + 1.4, ny - 1, 0.45, 0.45, "z");
    }
    // 枝
    seg(23, 27, 48, 21, 1.2, 0.8, (lx, ly, x, y, t) => t < 0.5 ? "r" : "q");
    seg(20, 44, 50, 40, 1.2, 0.8, (lx, ly, x, y, t) => t < 0.5 ? "r" : "q");
    // 葉
    leaf(48, 21, -0.5, 11, 2.1, 0.12); leaf(48, 21, 0.2, 11, 2.1, 0.1); leaf(48, 21, -1.1, 9, 1.9, 0.1);
    leaf(50, 40, -0.4, 10, 2.1, 0.12); leaf(50, 40, 0.3, 10, 2.1, 0.1); leaf(50, 40, 1.0, 9, 1.9, 0.1);
    leaf(25, 14, -2.2, 11, 2.1, 0.1); leaf(25, 14, -0.9, 12, 2.1, 0.1); leaf(25, 14, -1.6, 10, 1.9, 0.08);
    leaf(22, 30, -2.7, 10, 1.9, 0.1); leaf(18, 52, -2.7, 11, 2, 0.1); leaf(17, 56, 2.8, 10, 2, 0.1);
    // 短冊
    strip(32, 25, 16, "abcd", 0);
    strip(43, 22, 16, "5677", 1.6);
    strip(28, 43, 15, "1233", 3.2);
    strip(40, 41, 15, "UVXY", 4.7);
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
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
return tanabata_bamboo_16bit;
},
function(){
const kayaributa_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // しっぽ（くるん）
    seg(55, 45, 60, 42, 1.2, 1.2, "t"); seg(60, 42, 60, 36, 1.2, 1.2, "t"); seg(60, 36, 56, 35, 1.2, 1.2, "s"); seg(56, 35, 56, 39, 1.1, 1.1, "s");
    // 足
    ell(48, 58, 5.5, 4.6, "sstuv");
    ell(38, 60, 5.2, 3.8, "sttuu");
    ell(26, 59, 6, 4.4, "sstuv");
    ell(15, 58, 5.5, 4.2, "sstuv");
    // 胴
    ell(38, 43, 21.5, 16.5, "sstttuuvvW");
    // ふたの合わせ目
    rect(20, 42, 36, 2, (lx) => lx < 28 ? "t" : "s", "sstuvW");
    rect(22, 41, 28, 1, "v", "sstuvW");
    // 青い絵付け（花）
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.2;
      ell(45 + Math.cos(a) * 3.1, 51 + Math.sin(a) * 3.1, 1.7, 1.7, "21", "sstuvW");
    }
    ell(45, 51, 1.3, 1.3, "o", "sstuvW");
    // 耳
    poly([[15, 30], [18, 20], [28, 26]], (lx, ly) => lx < 21 ? "t" : "s");
    poly([[18, 27.5], [19.5, 22.5], [24.5, 26]], "x");
    poly([[31, 26], [38, 19], [41, 29]], (lx, ly) => lx < 35 ? "u" : "t");
    poly([[33.5, 26], [37.5, 21.5], [38.5, 27]], "x");
    // 頭
    ell(22, 39, 13.5, 12.5, "sstttuuvvW");
    // 鼻づら
    ell(11, 44, 7.4, 7.4, "sttuuv");
    ell(10, 44.5, 4.6, 4.8, "K");
    ell(10.2, 44.6, 3.5, 3.7, "l");
    ell(10.2, 44.6, 2.1, 2.2, "q");
    dot(10, 44, "r"); dot(11, 43, "y"); dot(9, 46, "r");
    seg(7, 44.5, 13, 44.5, 0.4, 0.4, "l", "lqry");
    // 熱で光る火の先
    const em = Math.sin(ph * 3) > 0;
    rect(8, 40, 4, 1, em ? "T" : "Q");
    dot(9, 39, "Q"); dot(10, 39, em ? "T" : "P");
    // 目・ほっぺ
    ell(23, 35.5, 2.5, 3, "K");
    dot(22, 33, "W"); dot(23, 34, "W");
    ell(18, 43, 2.6, 1.7, "x");
    ell(31, 41, 2.4, 1.6, "x");
    seg(19, 30, 27, 29.5, 0.6, 0.6, "s");
    // 耳のきらり
    const tw = Math.max(0, Math.round(1.5 + 1.9 * Math.sin(ph * 2)));
    if (tw >= 1) sparkle(38, 20, tw, "W", "8");
    // 煙（口の上から細くたなびく）
    for (let i = 0; i < 7; i++) {
      const p = (((f / N * 2 + i / 3.5) % 1) + 1) % 1;
      const y = 37 - p * 31;
      const x = 9 + 3.4 * Math.sin(p * 9 + i * 0.4) * (0.4 + p);
      const r = 1.1 + p * 1.7;
      if (p < 0.92) ell(x, y, r, r, p < 0.6 ? "9W" : "W");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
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
return kayaributa_16bit;
}
]);
