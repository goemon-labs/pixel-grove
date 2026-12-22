window.pixelBatch("3291-16bit",[
function(){
const bishop_16bit = (() => {
  // 高位の司教
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#5a0f20", 6: "#8a1a30", 7: "#b82a40",
    8: "#e04a5c", 9: "#fff4e0", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
    d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8",
    k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a",
    r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45",
    z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a",
    O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a",
    V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  const DROP = [50];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const t = f % 48;
    const open = t >= 14 && t <= 34;
    const gl = Math.round(1.5 + 1.5 * Math.sin(ph));
    // 牧杖（曲がった黄金の杖）
    tube(49, 61, 49, 9, 1.4, 1.3, "CDEF");
    for (let i = 0; i < 11; i++) {
      const a = i * 0.32;
      ell(Math.round(44.5 + 4.5 * Math.cos(a)), Math.round(9 - 4.5 * Math.sin(a)), 1.5, 1.5, "CDE");
    }
    ell(40, 11, 2.2, 2.2, gl > 2 ? "EFWW" : "CDEF");
    rect(46, 14, 7, 2, "D");
    if (gl > 2) { glint(40, 7, "F"); glint(37, 11, "F"); glint(40, 15, "F"); }
    // 赤の礼服（正面）
    polyS([[24, 38 + b], [44, 38 + b], [48, 61], [20, 61]], "5678");
    for (let i = 0; i < 5; i++) ln(26 + i * 4, 42, 24 + i * 5, 59, "5");
    rect(20, 58, 29, 3, "9");
    rect(20, 57, 29, 1, "D");
    ell(28, 60, 3.4, 2.4, "abc"); ell(40, 60, 3.4, 2.4, "abc");
    torso(23, 26 + b, 45, 44, "5678");
    // 白いストールと金の縁
    rect(32, 27 + b, 5, 33, "9");
    rect(31, 27 + b, 1, 33, "D"); rect(37, 27 + b, 1, 33, "D");
    rect(32, 30 + b, 5, 1, "D"); rect(32, 40 + b, 5, 1, "D");
    rect(34, 31 + b, 1, 5, "D"); rect(33, 33 + b, 3, 1, "D");
    rect(23, 41 + b, 23, 2, "D");
    // 腕
    tube(26, 31 + b, 31, 38 + b, 3, 2.6, "5678");
    tube(42, 31 + b, 40, 38 + b, 3, 2.6, "5678");
    ell(33, 38 + b, 2.4, 2.4, "234"); ell(37, 38 + b, 2.4, 2.4, "234");
    tube(45, 33 + b, 49, 37 + b, 2.6, 2.4, "5678");
    ell(49, 38 + b, 2.3, 2.3, "234");
    // 頭（正面）
    ell(34, 19 + b, 10, 9.5, "234");
    ell(34, 27 + b, 6, 3.4, "mno", "234");
    rect(28, 25 + b, 13, 3, "n");
    if (open) { eye(29, 19 + b, false); eye(38, 19 + b, false); }
    else { rect(29, 20 + b, 3, 1, "K"); rect(38, 20 + b, 3, 1, "K"); }
    dot(27, 23 + b, "M"); dot(28, 23 + b, "M"); dot(40, 23 + b, "M"); dot(41, 23 + b, "M");
    rect(33, 23 + b, 3, 1, "2");
    rect(26, 12 + b, 3, 8, "n", "234"); rect(40, 12 + b, 3, 8, "n", "234");
    // ミトラ
    poly([[24, 13 + b], [27, 4 + b], [34, 2 + b], [41, 4 + b], [44, 13 + b]], (lx, ly) => lx < 30 ? "n" : lx < 36 ? "o" : "n");
    poly([[34, 2 + b], [41, 4 + b], [44, 13 + b], [38, 13 + b]], "m");
    rect(24, 11 + b, 21, 3, "D");
    rect(24, 11 + b, 21, 1, "F");
    rect(32, 3 + b, 3, 8, "D"); rect(30, 5 + b, 7, 3, "D");
    rect(33, 4 + b, 1, 6, "F");
    dot(34, 12 + b, "r");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return bishop_16bit;
},
function(){
const vampirehunter_16bit = (() => {
  // 魔物ハンター
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#3a0a10", K: "#251728", W: "#ffffff",
    a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470",
    h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8",
    o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0",
    v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a",
    D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a",
    L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26",
    S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hs = sway1(f, 0);
    const fl = Math.round(3 * hs), fl2 = Math.round(3 * sway1(f, 1.2));
    const gl = (f % 24) < 4;
    // 裏地が真紅のコートの裾（翻る）
    polyS([[26, 36 + b], [42, 36 + b], [44, 58], [36, 60], [28 + fl2, 61], [14 + fl, 56]], "5pqr");
    polyS([[26, 36 + b], [33, 36 + b], [29 + fl2, 59], [17 + fl, 55]], "QRST");
    poly([[27, 40 + b], [31, 40 + b], [24 + fl, 56], [21 + fl, 54]], "r");
    // 脚
    tube(33, 50, 31, 56, 3, 2.8, "QRST");
    tube(38, 50, 40, 56, 3, 2.8, "QRST");
    ell(31, 59, 3.8, 3, "QRST"); ell(41, 59, 4.6, 3, "QRST");
    rect(27, 61, 7, 1, "Q"); rect(37, 61, 9, 1, "Q");
    // 胴（黒いコート）
    torso(25, 26 + b, 43, 44, "QRST");
    rect(25, 41 + b, 19, 3, "Q");
    rect(25, 41 + b, 19, 1, "T");
    rect(33, 41 + b, 3, 3, "i");
    rect(33, 26 + b, 3, 15, "S");
    for (let i = 0; i < 3; i++) dot(35, 30 + b + i * 3, "j");
    // 腰の銀の杭と聖水
    poly([[27, 44 + b], [29, 44 + b], [28, 51]], "j");
    rect(36, 44 + b, 4, 5, "x");
    rect(37, 43 + b, 2, 1, "c");
    rect(36, 44 + b, 1, 4, "W");
    // 銀の十字弩
    rect(36, 33 + b, 20, 3, "b");
    rect(36, 33 + b, 20, 1, "d");
    rect(40, 34 + b, 11, 1, "j");
    poly([[54, 25 + b], [57, 24 + b], [57, 44 + b], [54, 43 + b], [56, 34 + b]], "i");
    ln(56, 25 + b, 56, 43 + b, "j");
    ln(55, 26 + b, 44, 34 + b, "h"); ln(55, 42 + b, 44, 34 + b, "h");
    poly([[52, 34 + b], [58, 33 + b], [58, 35 + b]], "k");
    // 腕
    tube(38, 31 + b, 44, 36 + b, 2.7, 2.4, "QRST");
    ell(45, 36 + b, 2.2, 2.2, "234");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    
    rect(37, 22 + b, 3, 1, "2");
    rect(25, 16 + b, 3, 6, "Q", "234");
    // 帽子の影と瞳の光
    rect(24, 14 + b, 22, 3, "R", "234");
    rect(38, 16 + b, 6, 1, "Q", "234");
    eye(39, 17 + b, blinkAt(f, 31));
    dot(41, 18 + b, gl ? "W" : "s"); dot(42, 18 + b, gl ? "s" : "q");
    // 黒い広つば帽
    ell(34, 8 + b, 8.5, 6, "QRST");
    rect(18, 13 + b, 32, 2, "Q");
    rect(19, 12 + b, 30, 1, "R");
    poly([[18, 13 + b], [14, 10 + b], [22, 13 + b]], "Q");
    poly([[50, 13 + b], [53, 11 + b], [46, 13 + b]], "Q");
    rect(26, 9 + b, 17, 2, "5");
    rect(33, 9 + b, 3, 2, "i");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return vampirehunter_16bit;
},
function(){
const geomancer_16bit = (() => {
  // 大地の風水士
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#1f5a28", 6: "#3a8a3a", 7: "#6cc058",
    8: "#9cd870", 9: "#b8f07a", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
    d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8",
    k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a",
    r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45",
    z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a",
    O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a",
    V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hem = Math.round(1.5 * sway1(f, 0));
    const bell = Math.round(sway1(f, 1));
    // 鈴杖と回る緑の結晶
    tube(49, 61, 49, 18, 1.4, 1.3, "abcd");
    const cw = Math.abs(Math.cos(ph)) * 4.5 + 1;
    const cy = 12;
    poly([[49, cy - 8], [49 + cw, cy], [49, cy + 7], [49 - cw, cy]], (lx, ly) => lx < 49 ? "7" : "5");
    poly([[49, cy - 8], [49 + cw, cy], [49, cy]], "9");
    poly([[49, cy - 8], [49 - cw, cy], [49, cy]], "8");
    poly([[49, cy], [49 + cw, cy], [49, cy + 7]], "6");
    glint(49 - 4, cy - 7, "9"); glint(49 + 5, cy + 4, (f % 12) < 6 ? "9" : "8");
    rect(47, 17, 5, 2, "D");
    ell(47, 21 + Math.round(1.2 * bell), 1.6, 1.6, "CDEF");
    ell(51, 21 - Math.round(1.2 * bell), 1.6, 1.6, "CDEF");
    // 外套の裾
    polyS([[26, 36 + b], [42, 36 + b], [47, 61], [21 + hem, 61]], "5667");
    rect(21 + hem, 57, 26 - hem, 4, "D");
    rect(21 + hem, 57, 26 - hem, 1, "F");
    for (let i = 0; i < 6; i++) { rect(22 + hem + i * 4, 59, 2, 1, "C"); ell(23 + hem + i * 4 + Math.round(0.8 * bell), 62 - 0, 1.2, 0.8, "CDEF"); }
    for (let i = 0; i < 4; i++) ln(29 + i * 3, 40, 26 + i * 4 + hem, 56, "5");
    // 胴
    torso(25, 26 + b, 43, 44, "5677");
    rect(33, 27 + b, 4, 17, "D");
    rect(33, 27 + b, 1, 17, "F");
    for (let i = 0; i < 4; i++) rect(34, 30 + b + i * 3, 2, 1, "C");
    rect(25, 41 + b, 19, 3, "C");
    // 腕
    tube(38, 31 + b, 46, 35 + b, 2.8, 2.5, "5677");
    ell(48, 36 + b, 2.4, 2.4, "234");
    // 頭（フード）
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 32));
    ell(32, 11 + b, 13, 10, "5677", "234");
    poly([[22, 12 + b], [20, 26 + b], [30, 28 + b], [28, 14 + b]], "6");
    rect(22, 18 + b, 8, 9, "5");
    ln(36, 5 + b, 44, 11 + b, "9");
    rect(24, 8 + b, 20, 2, "D");
    rect(24, 8 + b, 20, 1, "F");
    ell(27, 12 + b, 1.5, 1.5, "CDEF");
    ell(44, 12 + b, 1.5, 1.5, "CDEF");
    ell(34, 6 + b + 1, 2, 2, "CDEF");
    rect(23, 25 + b, 4, 2, "D");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return geomancer_16bit;
},
function(){
const phantomthief_16bit = (() => {
  // シルクハットの怪盗
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#4a0f1c", K: "#251728", W: "#ffffff",
    a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470",
    h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8",
    o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0",
    v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a",
    D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a",
    L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26",
    S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  const DROP = [50,53];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hs = sway1(f, 0);
    const rs = Math.round(1.2 * sway1(f, 1));
    // 翻る黒いマント（真紅の裏地）
    streamer(27, 27 + b, -1, 18, 16, 28, 5, ph, "5pqr", true);
    streamer(27, 27 + b, -1, 15, 11, 20, 4, ph + 0.35, "QRST", true);
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "QRST");
    tube(38, 46, 38, 56, 3, 2.8, "QRST");
    ell(30, 59, 3.8, 3, "QRST"); ell(40, 59, 4.6, 3, "QRST");
    rect(26, 61, 7, 1, "Q"); rect(36, 61, 9, 1, "Q");
    rect(27, 58, 4, 1, "W"); rect(38, 58, 4, 1, "W");
    // 燕尾服
    torso(25, 26 + b, 43, 46, "QRST");
    poly([[25, 44], [43, 44], [41, 54], [37, 48], [32, 55], [27, 49]], "R");
    poly([[30, 27 + b], [38, 27 + b], [34, 40 + b]], "n");
    poly([[34, 28 + b], [38, 27 + b], [34, 40 + b]], "m");
    rect(33, 28 + b, 3, 3, "q");
    rect(34, 30 + b, 1, 3, "q");
    dot(34, 38 + b, "D"); dot(34, 41 + b, "D");
    // 薔薇を持つ手
    tube(38, 32 + b, 45, 35 + b, 2.7, 2.4, "QRST");
    ell(46, 36 + b, 2.2, 2.2, "mno");
    ln(46, 36 + b, 49, 26 + b, "y");
    ell(49, 24 + b, 3.2, 3.2, "pqrs");
    ell(49, 24 + b, 1.4, 1.4, "5p");
    dot(47, 28 + b, "z"); dot(48, 29 + b, "z"); dot(50, 28 + b, "A");
    const pt = f % 48;
    if (pt < 30) glint(52 + Math.round(2 * Math.sin(ph * 2)), 30 + Math.floor(pt / 2), "r");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    // 白い仮面
    rect(24, 13 + b, 22, 6, "n", "234");
    rect(24, 18 + b, 22, 1, "l", "234");
    rect(24, 13 + b, 22, 1, "o", "234");
    rect(37, 14 + b, 6, 4, "3", "234");
    rect(37, 17 + b, 6, 1, "2", "234");
    eye(39, 14 + b, blinkAt(f, 30));
    rect(44, 15 + b, 1, 3, "l", "234");
    rect(37, 22 + b, 4, 1, "2");
    dot(41, 22 + b, "q");
    rect(25, 18 + b, 3, 5, "R", "234");
    // シルクハット
    rect(23, 8 + b, 22, 3, "Q");
    rect(23, 8 + b, 22, 1, "T");
    ell(34, 5 + b, 8, 4.5, "QRS");
    rect(26, -4 + 9 + b, 16, 0, "Q");
    rect(26, 1 + b, 16, 7, (lx, ly) => lx < 31 ? "S" : lx > 38 ? "Q" : "R");
    rect(26, 6 + b, 16, 2, "5");
    rect(26, 6 + b, 16, 1, "q");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return phantomthief_16bit;
},
function(){
const astrologer_16bit = (() => {
  // 宮廷の占星術師
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#10205a", 6: "#1c3a8a", 7: "#2f58b8",
    8: "#6a90e0", 9: "#b8d0ff", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
    d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8",
    k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a",
    r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45",
    z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a",
    O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a",
    V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  const DROP = [52];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hem = Math.round(1.5 * sway1(f, 0));
    const oy = Math.round(1.2 * sway1(f, 0.8));
    // 星図柄のマント（背面）
    polyS([[26, 28 + b], [42, 28 + b], [46, 60], [20 + hem, 60]], "5677");
    // 衣
    polyS([[27, 38 + b], [41, 38 + b], [45, 61], [22 + hem, 61]], "5677");
    rect(22 + hem, 58, 24 - hem, 3, "D");
    rect(22 + hem, 58, 24 - hem, 1, "F");
    const stars = [[27, 46], [34, 50], [40, 44], [30, 56], [38, 56], [25, 52], [43, 52], [33, 42]];
    stars.forEach((s, i) => dot(s[0], s[1], (f + i * 5) % 12 < 8 ? "E" : "F"));
    ell(31, 60, 3.4, 2.4, "abc"); ell(40, 60, 4, 2.4, "abc");
    torso(25, 26 + b, 43, 44, "5677");
    rect(25, 41 + b, 19, 3, "C"); rect(25, 41 + b, 19, 1, "E");
    rect(33, 26 + b, 4, 17, "D"); rect(33, 26 + b, 1, 17, "F");
    [[28, 32], [39, 34], [29, 37]].forEach((s, i) => dot(s[0], s[1] + b, (f + i * 7) % 12 < 8 ? "E" : "F"));
    // 黄金の天球儀
    const cx = 49, cy = 26 + oy + b;
    ell(cx, cy, 2.4, 2.4, "CDEF");
    for (let k = 0; k < 3; k++) {
      const rot = ph + k * 1.05;
      const rw = Math.abs(Math.cos(rot)) * 8 + 0.6;
      for (let a = 0; a < 40; a++) {
        const th = a / 40 * Math.PI * 2;
        const px = Math.round(cx + rw * Math.cos(th)), py = Math.round(cy + 8.5 * Math.sin(th));
        dot(px, py, k === 0 ? "E" : k === 1 ? "D" : "F");
      }
    }
    for (let a = 0; a < 30; a++) {
      const th = a / 30 * Math.PI * 2;
      dot(Math.round(cx + 9 * Math.cos(th)), Math.round(cy + 2.2 * Math.sin(th)), "C");
    }
    glint(cx - 6, cy - 9, (f % 12) < 6 ? "W" : "F");
    // 手
    tube(38, 31 + b, 44, 38 + b, 2.8, 2.5, "5677");
    ell(45, 38 + b, 2.4, 2.4, "234");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    // 白いひげ
    ell(36, 27 + b, 7, 3.5, "lmno", "234");
    rect(30, 24 + b, 11, 3, "n", "234");
    rect(25, 18 + b, 3, 6, "m", "234");
    face(34, 17 + b, blinkAt(f, 31), false);
    rect(37, 14 + b, 4, 1, "l");
    rect(36, 22 + b, 5, 1, "o");
    // 金の飾り冠
    rect(26, 7 + b, 18, 4, "D");
    rect(26, 7 + b, 18, 1, "F");
    for (let i = 0; i < 4; i++) poly([[27 + i * 5, 7 + b], [29 + i * 5, 2 + b], [31 + i * 5, 7 + b]], "E");
    ell(34, 9 + b, 1.6, 1.6, "uvx");
    ell(33, 12 + b, 11, 4, "lmno", "234");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return astrologer_16bit;
},
function(){
const cardgambler_16bit = (() => {
  // トランプの勝負師
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#1f5a30", 6: "#2f8a48", 7: "#5cc878",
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  const DROP = [50,53];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const t = f % 24;
    const flip = t >= 10 && t < 14;
    const tilt = (f % 48) >= 26 && (f % 48) < 40 ? 1 : 0;
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "QRST");
    tube(38, 46, 38, 56, 3, 2.8, "QRST");
    ell(30, 59, 3.8, 3, "QRS"); ell(40, 59, 4.6, 3, "QRS");
    rect(26, 61, 7, 1, "Q"); rect(36, 61, 9, 1, "Q");
    // 白いシャツ・緑のベスト・赤いネクタイ
    torso(25, 26 + b, 43, 46, "mno");
    rect(25, 41 + b, 19, 5, "Q");
    polyS([[26, 28 + b], [31, 28 + b], [33, 44 + b], [26, 44 + b]], "5667");
    polyS([[37, 28 + b], [43, 28 + b], [43, 44 + b], [36, 44 + b]], "5667");
    for (let i = 0; i < 3; i++) dot(28, 32 + b + i * 4, "E");
    poly([[33, 27 + b], [36, 27 + b], [35, 32 + b], [34, 32 + b]], "q");
    poly([[34, 32 + b], [36, 32 + b], [35, 40 + b], [34, 40 + b]], "p");
    rect(25, 43 + b, 19, 2, "R");
    // 前手とカード
    tube(38, 32 + b, 43, 35 + b, 2.6, 2.3, "lmn");
    const cx = 47, cy = 36 + b;
    const cards = [[-0.5, "r"], [0, "Q"], [0.5, "r"]];
    const order = [0, 2, 1];
    for (const i of order) {
      const a = cards[i][0] * 0.9 + 0.0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = [[-3, -9], [3, -9], [3, 0], [-3, 0]].map(p => [Math.round(cx + p[0] * ca - p[1] * sa), Math.round(cy + p[0] * sa + p[1] * ca)]);
      poly(pts, flip ? (i === 1 ? "x" : "D") : "o");
      const mx = Math.round(cx + (0 * ca + 5.5 * sa)), my = Math.round(cy + (-5.5 * ca));
      dot(mx, my, flip ? "u" : (i === 1 ? "Q" : "r"));
      dot(mx - 1, my - 1, flip ? "v" : (i === 1 ? "Q" : "r")); dot(mx + 1, my - 1, flip ? "v" : (i === 1 ? "Q" : "r"));
      dot(mx, my + 1, flip ? "u" : (i === 1 ? "Q" : "r"));
    }
    if (flip) { glint(cx + 6, cy - 12, "W"); glint(cx + 5, cy - 11, "x"); glint(cx + 7, cy - 11, "x"); }
    ell(cx, cy + 1, 2.4, 2.4, "234");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 31));
    rect(38, 22 + b, 4, 1, "b");
    rect(37, 23 + b, 1, 1, "c");
    rect(25, 16 + b, 3, 6, "a", "234");
    rect(25, 14 + b, 20, 2, "b", "234");
    // 山高帽
    const hy = b - tilt;
    ell(34, 8 + hy, 8.5, 6.5, "QRST");
    rect(23, 12 + hy, 24, 2, "Q");
    rect(25, 11 + hy, 20, 1, "R");
    rect(26, 9 + hy, 16, 2, "q");
    dot(30, 5 + hy, "T"); dot(31, 5 + hy, "T");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return cardgambler_16bit;
},
function(){
const exorcist_16bit = (() => {
  // 退魔のエクソシスト
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#8aa0c8", K: "#251728", W: "#ffffff",
    a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470",
    h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8",
    o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0",
    v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a",
    D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a",
    L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26",
    S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hem = Math.round(1.5 * sway1(f, 0));
    const cx = 49, cy = 16 + b;
    // 光輪（一度広がる）
    const t = f % 48;
    if (t < 24) {
      const r = 3 + t * 0.32;
      const n = Math.round(r * 5);
      for (let i = 0; i < n; i++) {
        const th = i / n * Math.PI * 2;
        glint(Math.round(cx + r * Math.cos(th)), Math.round(cy + r * Math.sin(th)), t < 12 ? "W" : "k");
      }
    }
    // 銀の十字架
    rect(cx - 1, cy - 6, 3, 14, "j");
    rect(cx - 4, cy - 3, 9, 3, "j");
    rect(cx, cy - 6, 1, 14, "W");
    rect(cx - 4, cy - 3, 9, 1, "W");
    rect(cx + 1, cy - 5, 1, 12, "h");
    ell(cx, cy - 2, 1.2, 1.2, "rsM");
    // 脚
    tube(30, 50, 30, 56, 3, 2.8, "QRST");
    tube(38, 50, 38, 56, 3, 2.8, "QRST");
    ell(30, 59, 3.8, 3, "QRS"); ell(40, 59, 4.6, 3, "QRS");
    rect(26, 61, 7, 1, "Q"); rect(36, 61, 9, 1, "Q");
    // 黒いロングコート
    polyS([[26, 38 + b], [42, 38 + b], [44, 58], [24 + hem, 58]], "QRST");
    ln(34, 46, 34, 58, "Q");
    rect(24 + hem, 56, 20 - hem, 2, "g");
    rect(24 + hem, 57, 20 - hem, 1, "j");
    torso(25, 26 + b, 43, 42, "QRST");
    // 銀の飾り
    for (let i = 0; i < 4; i++) { dot(34, 30 + b + i * 3, "j"); dot(33, 30 + b + i * 3, "i"); }
    rect(25, 40 + b, 19, 2, "g"); rect(33, 40 + b, 3, 2, "j");
    rect(26, 27 + b, 17, 1, "j");
    poly([[28, 27 + b], [33, 27 + b], [30, 36 + b]], "g");
    poly([[36, 27 + b], [41, 27 + b], [38, 36 + b]], "g");
    // 左手の聖書
    tube(30, 31 + b, 36, 35 + b, 2.7, 2.4, "QRST");
    poly([[34, 31 + b], [45, 30 + b], [46, 41 + b], [35, 42 + b]], "m");
    poly([[34, 31 + b], [40, 31 + b], [40, 42 + b], [35, 42 + b]], "o");
    ln(40, 31 + b, 40, 42 + b, "l");
    for (let i = 0; i < 4; i++) { rect(36, 33 + b + i * 2, 3, 1, "5"); rect(42, 33 + b + i * 2, 3, 1, "5"); }
    rect(34, 42 + b, 13, 1, "b");
    ell(36, 36 + b, 1.8, 1.8, "234");
    // 右腕（十字架を掲げる）
    tube(40, 30 + b, 46, 22 + b, 2.7, 2.3, "QRST");
    ell(47, 21 + b, 2.2, 2.2, "234");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 30), false);
    rect(37, 22 + b, 4, 1, "2");
    ell(33, 10 + b, 11, 7, "QRST", "234");
    rect(25, 14 + b, 4, 8, "R", "234");
    poly([[37, 8 + b], [44, 12 + b], [38, 13 + b]], "S", "234");
    // 白いカラー
    rect(29, 26 + b, 11, 2, "o");
    rect(29, 27 + b, 11, 1, "l");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return exorcist_16bit;
},
function(){
const royalguard_16bit = (() => {
  // 王宮の近衛兵
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#8aa0c8", K: "#251728", W: "#ffffff",
    a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470",
    h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8",
    o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0",
    v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a",
    D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a",
    L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26",
    S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  const DROP = [45,47,49,51];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = 0;
    const gl = (f % 24) < 4;
    // ハルバード
    tube(49, 61, 49, 14, 1.4, 1.3, "abcd");
    poly([[49, 5], [51, 10], [49, 16], [47, 10]], "j");
    poly([[50, 10], [57, 8], [58, 15], [50, 17]], (lx, ly) => lx > 55 ? "k" : "i");
    ln(57, 9, 58, 15, "W");
    rect(47, 15, 5, 2, "D");
    if (gl) { glint(49, 3, "W"); glint(48, 4, "k"); glint(50, 4, "k"); glint(59, 12, "W"); }
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "ijk".replace("k", "j"));
    tube(38, 46, 38, 56, 3, 2.8, "hij");
    ell(30, 59, 3.8, 3, "ghi"); ell(40, 59, 4.6, 3, "ghi");
    rect(26, 61, 7, 1, "g"); rect(36, 61, 9, 1, "g");
    rect(28, 55, 5, 1, "D"); rect(37, 55, 5, 1, "D");
    // 赤いタバード（腰布）
    polyS([[28, 40], [40, 40], [41, 54], [27, 54]], "5pqr");
    rect(27, 52, 15, 2, "D");
    // 礼装鎧
    torso(24, 26, 44, 44, "ghijk");
    polyS([[27, 28], [41, 28], [40, 40], [28, 40]], "5pqr");
    rect(27, 28, 15, 1, "D");
    ell(34, 33, 2, 2, "CDEF");
    rect(33, 36, 3, 4, "D");
    rect(24, 41, 21, 3, "C"); rect(24, 41, 21, 1, "F");
    ell(26, 28, 4.4, 4, "ghij"); ell(42, 28, 4.4, 4, "ghij");
    rect(22, 28, 6, 1, "D"); rect(40, 28, 6, 1, "D");
    // 腕
    tube(40, 31, 46, 35, 2.8, 2.5, "ghij");
    ell(47, 36, 2.5, 2.5, "mno");
    // 頭
    ell(34, 17, 10, 10, "234");
    // 白銀の兜
    ell(34, 9, 12, 8.5, "ghijk");
    rect(22, 13, 24, 2, "g"); rect(22, 12, 24, 1, "D");
    rect(22, 13, 5, 13, "h");
    rect(23, 22, 3, 4, "i");
    rect(33, 3, 3, 10, "D");
    rect(33, 3, 1, 10, "F");
    face(34, 17, blinkAt(f, 30), false);
    rect(37, 22, 3, 1, "2");
    // 長い赤い羽根飾り（風になびく）
    ell(34, 3, 2.6, 2.6, "pqrs");
    streamer(32, 2, -1, 26, 6, 9, 6, ph, "5pqr", false);
    streamer(32, 3, -1, 20, 4, 6, 5, ph + 0.5, "pqrs", false);
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return royalguard_16bit;
},
function(){
const herbalist_16bit = (() => {
  // 森の薬草師
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#1a4a2c", 6: "#2c7040", 7: "#4a9a58",
    8: "#7ac878", 9: "#c4ff9a", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
    d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8",
    k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a",
    r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45",
    z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a",
    O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a",
    V: "#2f9e96", X: "#6fd2c6", w: "#d8ffb8"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const hem = Math.round(1.5 * sway1(f, 0));
    // 背の編みかご
    ell(21, 40 + b, 7, 9, "abcd");
    for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2 === 0) dot(17 + i * 2 - (j & 1), 33 + j * 2 + b, "a");
    rect(14, 31 + b, 14, 2, "c");
    poly([[15, 32 + b], [13, 24 + b], [18, 30 + b]], "z");
    poly([[19, 32 + b], [20, 22 + b], [24, 31 + b]], "A");
    poly([[24, 32 + b], [28, 25 + b], [27, 32 + b]], "y");
    ln(15, 30 + b, 12, 27 + b, "B");
    // 外套の裾
    polyS([[26, 38 + b], [42, 38 + b], [46, 61], [21 + hem, 61]], "5667");
    rect(21 + hem, 58, 26 - hem, 3, "5");
    rect(21 + hem, 58, 26 - hem, 1, "8");
    for (let i = 0; i < 4; i++) ln(29 + i * 3, 42, 27 + i * 4 + hem, 56, "5");
    ell(31, 60, 3.4, 2.4, "abc"); ell(41, 60, 4, 2.4, "abc");
    torso(25, 26 + b, 43, 44, "5667");
    rect(25, 41 + b, 19, 2, "c");
    rect(33, 41 + b, 3, 2, "D");
    ln(26, 27 + b, 32, 40 + b, "c");
    // 薬草の束と淡い光
    const gy = Math.round(1 * sway1(f, 0));
    tube(39, 32 + b, 44, 38 + b, 2.7, 2.4, "5667");
    ell(45, 39 + b, 2.2, 2.2, "234");
    for (let k = 0; k < 4; k++) {
      const a = -0.9 + k * 0.5;
      ln(45, 38 + b, Math.round(45 + 8 * Math.sin(a)), Math.round(38 + b - 9 * Math.cos(a)), "y");
      ell(Math.round(45 + 8 * Math.sin(a)), Math.round(38 + b - 9 * Math.cos(a)), 2.2, 1.8, k & 1 ? "zA" : "yzA");
    }
    ell(45, 29 + b, 2.2, 2.2, "wB");
    // 緑の小瓶
    rect(38, 43 + b, 4, 5, "z"); rect(38, 43 + b, 1, 4, "B");
    rect(39, 41 + b, 2, 2, "c");
    rect(38, 47 + b, 4, 1, "y");
    // 光の粉
    for (let k = 0; k < 4; k++) {
      const tt = (f * 1 + k * 12) % 48;
      const yy = 27 + b - Math.floor(tt / 3);
      if (yy > 3) glint(46 + Math.round(2.5 * Math.sin(tt * 0.3 + k)), yy, tt < 36 ? (k & 1 ? "w" : "9") : "8");
    }
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 28));
    // フード
    ell(32, 12 + b, 13, 10, "5667", "234");
    rect(22, 12 + b, 7, 16, "6");
    rect(22, 20 + b, 6, 8, "5");
    ln(34, 4 + b, 42, 9 + b, "8");
    ln(30, 5 + b, 24, 10 + b, "7");
    rect(24, 25 + b, 4, 2, "8");
    poly([[40, 9 + b], [46, 14 + b], [43, 17 + b]], "7", "234");
    rect(33, 13 + b, 9, 1, "5", "234");
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return herbalist_16bit;
},
function(){
const skycaptain_16bit = (() => {
  // 飛空艇の船長
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#4a2a14", 6: "#6e4020", 7: "#92582a",
    8: "#b87a3c", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c",
    e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc",
    l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a", r: "#de3a45",
    s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45", z: "#2f9a5c",
    A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0", G: "#c25a14",
    H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0",
    P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96",
    X: "#6fd2c6"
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

  // 手足など丸みのある棒（ramp は暗→明、右下が暗くなる）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    for (let k = 0; k < ramp.length; k++) {
      seg(x0 - 0.5 * k, y0 - 0.4 * k, x1 - 0.5 * k, y1 - 0.4 * k, Math.max(0.6, r0 - 0.55 * k), Math.max(0.6, r1 - 0.55 * k), ramp[k]);
    }
  }
  // 斜めグラデーション付き多角形（左上が明るい）
  function polyS(p, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const n = ramp.length;
    poly(p, (lx, ly) => {
      const t = 0.6 * (lx - a) / (e - a || 1) + 0.4 * (ly - b) / (f - b || 1);
      const k = Math.floor((1 - t) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 肩を丸めた胴体
  function torso(x0, y0, x1, y1, ramp, over) {
    polyS([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y0 + 2]], ramp, over);
  }
  // 目（瞬き時は細い線）
  function eye(x, y, blink) {
    if (blink) { rect(x, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    dot(x, y, "W");
  }
  // たなびく布。dir=+1 右 / -1 左。ramp は暗→明
  function streamer(x0, y0, dir, len, h0, h1, amp, ph, ramp, stripe) {
    const n = ramp.length;
    for (let i = 0; i < len; i++) {
      const t = i / len, h = Math.max(1, Math.round(h0 + (h1 - h0) * t));
      const yy = Math.round(y0 + amp * t * Math.sin(ph - i * 0.45));
      const fold = stripe ? (Math.floor((i + 2 * Math.sin(ph)) / 3) & 1) : 0;
      rect(x0 + dir * i, yy, 1, h, (lx, ly) => {
        let k = n - 1 - Math.floor((ly - yy) / h * n) - fold;
        return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      });
    }
  }
  // 標準の脚（x0 は中心、b は上下動）。靴は右向き
  function legs(cx, y0, y1, legRamp, bootRamp, spread) {
    const s = spread || 3;
    tube(cx - s, y0, cx - s, y1 - 3, 2.8, 2.6, legRamp);
    tube(cx + s, y0, cx + s, y1 - 3, 2.8, 2.6, legRamp);
    ell(cx - s + 1, y1 - 1, 3.4, 3, bootRamp);
    ell(cx + s + 2, y1 - 1, 4, 3, bootRamp);
    rect(cx - s - 2, y1 + 1, 6, 1, bootRamp[0]);
    rect(cx + s - 2, y1 + 1, 8, 1, bootRamp[0]);
  }
  // 人物の顔（頭は呼び出し側で描く）。cx,cy は頭の中心
  function face(cx, cy, blink, blush) {
    eye(cx + 5, cy + 1, blink);
    if (blush !== false) { dot(cx + 4, cy + 5, "M"); dot(cx + 5, cy + 5, "M"); }
    dot(cx + 8, cy + 5, "1");
    dot(cx + 7, cy + 6, "1");
  }
  const blinkAt = (f, t) => (f % 48) >= t && (f % 48) <= t + 1;
  const wave2 = (f, p, a) => Math.round(a * Math.sin(f * Math.PI * 2 / N + p));
  const sway1 = (f, p) => Math.sin(f * Math.PI * 2 / N + p);

  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const ns = ph * 2;
    // 勢いよくなびく赤いマフラー
    streamer(28, 28 + b, -1, 22, 4, 5, 4, ph * 2, "pqrs", true);
    streamer(28, 31 + b, -1, 17, 3, 4, 4, ph * 2 + 1, "pqrs", true);
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "5667");
    tube(38, 46, 38, 56, 3, 2.8, "5667");
    ell(30, 59, 3.8, 3, "QRST"); ell(40, 59, 4.6, 3, "QRST");
    rect(26, 61, 7, 1, "Q"); rect(36, 61, 9, 1, "Q");
    rect(27, 54, 6, 2, "C"); rect(37, 54, 6, 2, "C");
    // 茶色の長革コート
    const fl = Math.round(1.5 * sway1(f, 0));
    polyS([[26, 38 + b], [43, 38 + b], [46, 57], [21 + fl, 57]], "5678");
    ln(34, 44, 34, 57, "5");
    rect(21 + fl, 55, 25 - fl, 2, "6");
    torso(25, 26 + b, 44, 44, "5678");
    rect(25, 41 + b, 20, 3, "b");
    rect(25, 41 + b, 20, 1, "e");
    rect(33, 41 + b, 4, 3, "D");
    ln(27, 28 + b, 41, 40 + b, "5");
    for (let i = 0; i < 3; i++) dot(37, 31 + b + i * 3, "E");
    poly([[26, 26 + b], [34, 26 + b], [31, 33 + b]], "7");
    poly([[36, 26 + b], [43, 26 + b], [40, 33 + b]], "8");
    // 羅針盤
    tube(38, 32 + b, 44, 36 + b, 2.7, 2.4, "5678");
    ell(47, 37 + b, 4.6, 4.6, "CDEF");
    ell(47, 37 + b, 3.4, 3.4, "x");
    const na = ph * 2;
    ln(47, 37 + b, Math.round(47 + 3 * Math.cos(na)), Math.round(37 + b + 3 * Math.sin(na)), "r");
    ln(47, 37 + b, Math.round(47 - 3 * Math.cos(na)), Math.round(37 + b - 3 * Math.sin(na)), "t");
    dot(47, 37 + b, "W");
    dot(45, 35 + b, "W");
    ell(45, 39 + b, 2.4, 2.4, "234");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 31));
    rect(38, 22 + b, 4, 1, "2");
    // 革帽
    ell(33, 9 + b, 11.5, 7, "5678");
    rect(22, 12 + b, 24, 3, "6");
    rect(22, 12 + b, 24, 1, "8");
    rect(22, 15 + b, 4, 8, "6");
    rect(23, 20 + b, 3, 4, "5");
    // 額の真鍮ゴーグル
    ell(30, 9 + b, 4.2, 4, "CDEF"); ell(30, 9 + b, 2.6, 2.6, "uvx");
    ell(39, 9 + b, 4.2, 4, "CDEF"); ell(39, 9 + b, 2.6, 2.6, "uvx");
    dot(29, 8 + b, "W"); dot(38, 8 + b, "W");
    rect(33, 9 + b, 3, 1, "D");
    rect(24, 9 + b, 4, 1, "C"); rect(41, 9 + b, 5, 1, "C");
    if ((f % 24) < 3) { dot(30, 8 + b, "W"); dot(31, 9 + b, "W"); }
  }

  // 指定した行を1行ずつ削って縦を詰める（上側が下へずれる）
  function applyDrop() {
    const D = (typeof DROP === "undefined" ? [] : DROP.slice()).sort((a, b) => a - b);
    for (const d of D) {
      for (let y = d; y >= 1; y--) for (let x = 0; x < S; x++) g[y * S + x] = g[(y - 1) * S + x];
      for (let x = 0; x < S; x++) g[x] = "";
    }
    for (const q of post) q[1] += D.filter(d => d > q[1]).length;
  }
  function flush() {
    applyDrop();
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
return skycaptain_16bit;
}
]);
