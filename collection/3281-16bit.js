window.pixelBatch("3281-16bit",[
function(){
const elfspiritist_16bit = (() => {
  // エルフの精霊術師
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#1b5a3a", 6: "#2f8c58", 7: "#5bc47e",
    8: "#a2eeb0", 9: "#d8ffd2", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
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
    const hs = sway1(f, 0);
    const oy = Math.round(1.5 * sway1(f, 0.5));
    const pulse = (f % 24) < 12 ? 0 : 1;
    // 長い銀髪（背面、ゆれる）
    const hl = Math.round(2 * hs);
    polyS([[26, 10 + b], [42, 10 + b], [38, 34 + b], [27 + hl, 52 + b], [18 + hl, 50 + b], [22, 30 + b]], "hijk");
    for (let i = 0; i < 4; i++) ln(24 + i * 2, 20, 21 + i * 2 + hl, 48, "h");
    // 衣の裾
    polyS([[27, 38 + b], [42, 38 + b], [46, 61], [22 - hl, 61]], "5667");
    rect(22 - hl, 58, 25 + hl, 3, "D");
    for (let i = 0; i < 4; i++) ln(30 + i * 3, 42, 28 + i * 4 - hl, 56, "5");
    rect(23 - hl, 59, 23, 1, "E");
    ell(31, 60, 3.4, 2.4, "dcb"); ell(40, 60, 4, 2.4, "dcb");
    // 胴
    torso(26, 26 + b, 42, 42, "5678");
    rect(26, 38 + b, 17, 2, "C");
    rect(26, 36 + b, 17, 2, "D");
    poly([[30, 26 + b], [38, 26 + b], [34, 36 + b]], "D");
    ell(34, 29 + b, 1.6, 1.6, "9");
    // 前腕と精霊光
    tube(38, 32 + b, 44, 37 + b, 2.6, 2.2, "5678");
    ell(44, 37 + b, 2.2, 2.2, "234");
    const ox = 47, oyy = 31 + oy + b;
    ell(ox, oyy, 3.5 + pulse, 3.5 + pulse, "8999");
    ell(ox, oyy, 1.5, 1.5, "W");
    glint(ox + 5 + pulse, oyy - 4, "8"); glint(ox - 4, oyy + 5, "9"); glint(ox + 4, oyy - 7 + pulse * 2, "9");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    // 尖った耳
    poly([[26, 14 + b], [17, 10 + b], [27, 20 + b]], "3");
    ln(18, 10 + b, 26, 15 + b, "1");
    face(34, 17 + b, blinkAt(f, 33));
    // 前髪（銀）
    ell(33, 10 + b, 11, 7.5, "hijk", "234");
    rect(25, 14 + b, 4, 6, "i", "234");
    poly([[38, 12 + b], [43, 14 + b], [40, 17 + b]], "j", "234");
    // 額飾り
    rect(26, 11 + b, 18, 1, "D");
    ell(35, 11 + b, 1.5, 1.5, "8999");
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
return elfspiritist_16bit;
},
function(){
const dwarfwarrior_16bit = (() => {
  // ドワーフの戦斧使い
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#8a2a10", K: "#251728", W: "#ffffff",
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
  const DROP = [54];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const glow = (f % 24) < 4 ? 1 : 0;
    // 両手斧（肩に担ぐ）
    tube(38, 46 + b, 50, 12, 1.6, 1.5, "bcd");
    rect(48, 10, 4, 3, "C");
    poly([[48, 5], [60, 2], [62, 14], [60, 24], [49, 18]], (lx, ly) => lx > 58 ? "j" : lx > 55 ? "i" : lx > 52 ? "h" : "g");
    ln(60, 3, 62, 14, "k"); ln(62, 14, 60, 23, "k");
    poly([[48, 7], [52, 6], [52, 16], [48, 15]], "g");
    rect(54, 8, 2, 7, "i");
    if (glow) { glint(63, 8, "W"); glint(62, 7, "k"); glint(64, 8, "k"); glint(63, 9, "k"); glint(63, 6, "k"); }
    // 脚と長靴
    tube(29, 52, 29, 57, 3.6, 3.4, "abc");
    tube(39, 52, 39, 57, 3.6, 3.4, "abc");
    ell(29, 59, 4.4, 3.2, "QRST");
    ell(40, 59, 5, 3.2, "QRST");
    rect(24, 61, 8, 1, "Q"); rect(35, 61, 10, 1, "Q");
    // 胴（ずんぐり）
    polyS([[22, 34 + b], [46, 34 + b], [47, 52], [21, 52]], "abcd");
    torso(21, 31 + b, 47, 46, "ghij");
    rect(21, 41 + b, 27, 2, "g");
    for (let i = 0; i < 4; i++) { dot(26 + i * 6, 35 + b, "k"); dot(26 + i * 6, 36 + b, "h"); }
    // ベルトと金のバックル
    rect(21, 47, 27, 4, "a");
    rect(21, 47, 27, 1, "c");
    rr(31, 46, 38, 52, 1, "D");
    rect(33, 48, 3, 3, "C");
    // 前腕
    tube(40, 36 + b, 42, 42 + b, 3.2, 3, "abcd");
    ell(43, 43 + b, 2.6, 2.6, "234");
    // 頭
    ell(34, 24 + b, 11, 9, "234");
    // 赤い編みひげ
    const bs = Math.round(0.8 * sway1(f, 1));
    ell(36, 33 + b, 11, 7, "5GHI");
    ell(36, 29 + b, 8, 3, "GHI", "234");
    for (let i = 0; i < 4; i++) { ell(27 + i * 3, 38 + b, 2, 3.4, "5GH"); }
    ell(31 + bs, 45 + b, 2.4, 3, "5GH");
    rect(30 + bs, 48 + b, 4, 1, "D");
    face(34, 22 + b, blinkAt(f, 27), false);
    rect(37, 21 + b, 6, 1, "5");
    // 鼻
    ell(41, 26 + b, 2.2, 2, "234");
    // 鉄兜
    ell(34, 17 + b, 12, 8, "ghij");
    rect(22, 20 + b, 25, 2, "g");
    rect(32, 12 + b, 4, 8, "i");
    rect(30, 12 + b, 1, 7, "h");
    rect(40, 19 + b, 2, 6, "g");
    dot(25, 17 + b, "k"); dot(43, 17 + b, "k");
    dot(32, 11 + b, "k"); dot(33, 11 + b, "W");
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
return dwarfwarrior_16bit;
},
function(){
const beastkin_16bit = (() => {
  // 狼耳の獣人戦士
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#6b6f7e", 6: "#9298a8", 7: "#c4c9d6",
    8: "#e6e9f0", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c",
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
    const bn = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    const b = bn;
    const fist = Math.round(1.5 * Math.sin(ph * 2));
    const tw = sway1(f, 0);
    // ふさふさの尾
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const tx = 26 - i * 2.4, ty = 42 + b - i * 2 + 3 * Math.sin(ph - i * 0.55) * t;
      ell(Math.round(tx), Math.round(ty), 3.6 - t * 1.4, 3.6 - t * 1.4, i > 6 ? "mno" : "5678");
    }
    // 脚（膝を曲げて構える）
    tube(30, 46 + b, 28, 56, 3.2, 2.8, "abcd");
    tube(38, 46 + b, 41, 56, 3.2, 2.8, "abcd");
    ell(28, 59, 4, 3, "bcd"); ell(43, 59, 4.4, 3, "bcd");
    rect(24, 61, 8, 1, "a"); rect(39, 61, 8, 1, "a");
    rect(25, 57, 7, 2, "m"); rect(40, 57, 7, 2, "m");
    // 胴
    torso(26, 27 + b, 42, 47 + b, "abcd");
    rect(26, 42 + b, 17, 3, "a");
    rect(33, 43 + b, 3, 2, "D");
    polyS([[28, 27 + b], [33, 27 + b], [41, 42 + b], [36, 42 + b]], "bcde");
    rect(26, 29 + b, 17, 1, "e");
    // 奥の腕（拳）
    tube(30, 31 + b, 39, 38 + b, 2.6, 2.4, "123");
    ell(41, 38 + b, 3, 3, "mno");
    // 前腕
    tube(38, 30 + b, 45 + fist, 33 + b, 2.8, 2.6, "234");
    rect(41 + fist, 30 + b, 3, 5, "n");
    ell(47 + fist, 33 + b, 3.6, 3.6, "mno");
    rect(45 + fist, 31 + b, 1, 5, "l");
    // 頭
    ell(34, 16 + b, 10, 10, "234");
    face(34, 16 + b, blinkAt(f, 29), false);
    rect(37, 14 + b, 4, 1, "5");
    rect(40, 22 + b, 3, 1, "K"); dot(41, 23 + b, "W");
    // 灰色の髪と耳
    ell(33, 10 + b, 11, 7, "5678", "234");
    rect(25, 14 + b, 4, 6, "6", "234");
    poly([[27, 8 + b], [29, -1 + 3 + b], [35, 8 + b]], "6");
    poly([[36, 8 + b], [42, 2 + b], [43, 10 + b]], "6");
    poly([[28, 8 + b], [29, 3 + b], [33, 8 + b]], "M");
    poly([[38, 8 + b], [41, 5 + b], [41, 9 + b]], "M");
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
return beastkin_16bit;
},
function(){
const dragonknight_16bit = (() => {
  // 深紅の竜騎士
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#3a0a14", 6: "#6b1020", 7: "#992030",
    8: "#c63040", 9: "#ee5a58", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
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
  const DROP = [51,54];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const gl = (f % 24) < 5;
    // 黒いマント
    streamer(27, 30 + b, -1, 16, 12, 18, 4, ph, "QRST", true);
    // 竜槍
    tube(49, 61, 49, 14, 1.3, 1.2, "abcd");
    rect(47, 29 + b, 5, 3, "D");
    poly([[49, 3], [53, 14], [49, 16], [46, 14]], (lx, ly) => lx > 49 ? "h" : "j");
    ln(49, 4, 49, 15, "W");
    rect(46, 14, 7, 2, "C");
    if (gl) { glint(49, 1, "W"); glint(48, 2, "k"); glint(50, 2, "k"); }
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "56 7".replace(" ", ""));
    tube(38, 46, 38, 56, 3, 2.8, "5677");
    ell(30, 59, 3.8, 3, "5677"); ell(40, 59, 4.6, 3, "5677");
    rect(26, 61, 7, 1, "5"); rect(36, 61, 9, 1, "5");
    rect(28, 56, 5, 1, "D"); rect(37, 56, 5, 1, "D");
    // 鱗模様の重鎧
    torso(25, 26 + b, 43, 46, "56789");
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const x = 27 + i * 3 + (j & 1) * 1.5, y = 31 + b + j * 3;
      dot(Math.round(x), y, "9"); dot(Math.round(x), y + 1, "6");
    }
    rect(25, 43 + b, 19, 3, "6");
    rect(25, 43 + b, 19, 1, "D");
    rr(32, 41 + b, 37, 46, 1, "C");
    // 肩当て
    ell(26, 28 + b, 4.4, 4, "6789");
    ell(42, 28 + b, 4.4, 4, "6789");
    rect(23, 27 + b, 6, 1, "D"); 
    // 腕と手
    tube(40, 31 + b, 46, 38 + b, 2.8, 2.5, "5678");
    ell(47, 38 + b, 2.6, 2.6, "bcd");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    // 深紅の兜（下半分に顔を出す）
    ell(34, 12 + b, 11.5, 9, "56789");
    rect(24, 17 + b, 5, 9, "7", "234");
    rect(23, 15 + b, 6, 9, "6");
    rect(25, 18 + b, 20, 1, "D");
    rect(30, 3 + b, 3, 6, "9");
    dot(31, 3 + b, "W");
    // 竜翼飾り
    poly([[24, 11 + b], [14, 2 + b], [17, 9 + b], [12, 8 + b], [19, 13 + b], [24, 15 + b]], "8");
    poly([[44, 11 + b], [52, 3 + b], [49, 10 + b], [54, 9 + b], [48, 14 + b], [44, 15 + b]], "9");
    ln(15, 3 + b, 22, 12 + b, "D"); ln(51, 4 + b, 45, 12 + b, "D");
    // 目と顔
    eye(39, 20 + b, blinkAt(f, 30));
    dot(41, 23 + b, "1"); dot(42, 24 + b, "1");
    rect(35, 19 + b, 3, 1, "5");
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
return dragonknight_16bit;
},
function(){
const darkknight_16bit = (() => {
  // 漆黒の暗黒騎士
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#241a40", 6: "#5a3a9a", 7: "#8a62d0",
    8: "#b898f0", 9: "#e0d0ff", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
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
    const pl = (f % 12) < 6;
    // 短いマント
    streamer(27, 30 + b, -1, 8, 12, 16, 2, ph, "QRS", true);
    // 大剣（肩に担ぐ）
    tube(41, 40 + b, 49, 26, 1.4, 1.3, "abc");
    rect(47, 25 + b, 5, 2, "5");
    tube(48, 25, 59, 4, 2.6, 1.8, "ghij");
    ln(48, 24, 58, 4, "k");
    ln(50, 26, 60, 6, "7");
    rect(43, 25 + b, 10, 2, "5");
    rect(46, 24 + b, 4, 4, "6");
    // 魔気（粒）
    const ox = 52 + Math.round(5 * Math.sin(ph)), oy = 12 + Math.round(4 * Math.cos(ph));
    glint(ox, oy, pl ? "8" : "7"); glint(ox + 1, oy, "7");
    glint(64 - ox + 40, 24 - oy + 6 > 4 ? 24 - oy + 6 : 5, pl ? "7" : "8");
    // 脚
    tube(30, 46, 30, 56, 3.2, 3, "QRST");
    tube(38, 46, 38, 56, 3.2, 3, "QRST");
    ell(30, 59, 4, 3, "QRST"); ell(40, 59, 4.6, 3, "QRST");
    rect(26, 61, 7, 1, "Q"); rect(36, 61, 9, 1, "Q");
    rect(27, 55, 5, 1, "6"); rect(37, 55, 5, 1, "6");
    poly([[44, 59], [48, 59], [44, 56]], "T");
    // 胴
    torso(24, 26 + b, 44, 46, "QRST");
    polyS([[27, 29 + b], [41, 29 + b], [38, 42 + b], [30, 42 + b]], "RSTi");
    rect(24, 43 + b, 21, 3, "5");
    rect(24, 43 + b, 21, 1, "7");
    ell(34, 33 + b, 1.8, 1.8, "6789");
    // 肩当ての棘
    ell(26, 28 + b, 5, 4, "QRST");
    ell(42, 28 + b, 5, 4, "QRST");
    poly([[22, 26 + b], [19, 19 + b], [26, 25 + b]], "T");
    poly([[44, 25 + b], [47, 17 + b], [46, 27 + b]], "T");
    poly([[25, 24 + b], [24, 18 + b], [29, 24 + b]], "S");
    // 腕
    tube(40, 31 + b, 44, 39 + b, 3, 2.8, "QRST");
    ell(44, 40 + b, 2.8, 2.8, "QRS");
    // 頭（フルヘルム）
    ell(34, 15 + b, 10.5, 11, "QRST");
    rect(24, 18 + b, 22, 8, "R", "QRST");
    rect(35, 17 + b, 10, 2, "Q");
    rect(37, 17 + b, 6, 1, pl ? "9" : "8");
    rect(37, 18 + b, 6, 1, "7");
    rect(36, 21 + b, 8, 1, "Q"); rect(36, 23 + b, 8, 1, "Q");
    rect(28, 11 + b, 12, 1, "T");
    poly([[27, 8 + b], [22, -2 + 6 + b], [24, 8 + b]], "S");
    poly([[41, 8 + b], [46, 2 + b], [44, 10 + b]], "T");
    poly([[28, 6 + b], [26, 0 + 3 + b], [32, 5 + b]], "T");
    rect(33, 4 + b, 2, 8, "6");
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
return darkknight_16bit;
},
function(){
const valkyrie_16bit = (() => {
  // 戦乙女ヴァルキリー
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#2a4f8a", 6: "#4f82c8", 7: "#8cb8f0",
    8: "#c8e0ff", 9: "#ffffff", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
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
  const DROP = [53,55];
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const gl = (f % 16) < 5;
    const bd = Math.round(1.5 * sway1(f, 0));
    // 純白のマント
    streamer(27, 28 + b, -1, 17, 14, 20, 4, ph, "jklo", true);
    // 長槍
    tube(50, 61, 50, 12, 1.3, 1.2, "ghij");
    poly([[50, 2], [53, 12], [50, 14], [47, 12]], (lx, ly) => lx > 50 ? "k" : "W");
    rect(47, 13, 7, 2, "C");
    glint(50, 0 + 1, gl ? "W" : "k"); if (gl) { glint(49, 2, "W"); glint(51, 2, "W"); }
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "ghi");
    tube(38, 46, 38, 56, 3, 2.8, "ghi");
    ell(30, 59, 3.8, 3, "5677"); ell(40, 59, 4.6, 3, "5677");
    rect(26, 61, 7, 1, "5"); rect(36, 61, 9, 1, "5");
    // スカート
    polyS([[26, 40 + b], [42, 40 + b], [46, 51], [22, 51]], "g556");
    for (let i = 0; i < 5; i++) ln(27 + i * 3, 42, 25 + i * 4, 50, "5");
    rect(22, 50, 25, 1, "D");
    // 胴（蒼銀の鎧）
    torso(25, 26 + b, 43, 42, "hij8");
    polyS([[29, 28 + b], [39, 28 + b], [37, 38 + b], [31, 38 + b]], "6788");
    ell(34, 31 + b, 1.6, 1.6, "CDEF");
    rect(25, 40 + b, 19, 2, "D");
    // 丸盾（前）
    ell(41, 40 + b, 7.5, 7.5, "ghij");
    ell(41, 40 + b, 5, 5, "5678");
    ell(41, 40 + b, 2.4, 2.4, "CDEF");
    
    for (let i = 0; i < 8; i++) dot(Math.round(41 + 6 * Math.cos(i * 0.785)), Math.round(40 + b + 6 * Math.sin(i * 0.785)), "D");
    // 腕
    tube(38, 31 + b, 47, 35 + b, 2.6, 2.3, "hij8");
    ell(49, 35 + b, 2.2, 2.2, "234");
    // 金の三つ編み
    const wv = sway1(f, 0.3);
    for (let i = 0; i < 6; i++) ell(26 - i * 0.8 + Math.round(wv * i * 0.3), 18 + b + i * 3, 2.8, 2.4, "CDE");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 31));
    ell(33, 10 + b, 11, 7, "CDEF", "234");
    rect(25, 14 + b, 4, 7, "D", "234");
    // 翼飾りの銀兜
    ell(33, 9 + b, 11, 6.5, "hij8");
    rect(23, 11 + b, 24, 2, "g");
    rect(23, 11 + b, 24, 1, "j");
    const wf = Math.round(sway1(f, 0));
    poly([[24, 10 + b], [13 - wf, 3 + b], [18, 8 + b], [11 - wf, 8 + b], [19, 12 + b], [24, 13 + b]], "W");
    poly([[43, 10 + b], [52 + wf, 3 + b], [48, 9 + b], [53 + wf, 9 + b], [47, 13 + b], [43, 13 + b]], "o");
    ln(14, 5 + b, 22, 10 + b, "j"); ln(51, 5 + b, 44, 10 + b, "l");
    ell(33, 11 + b, 1.5, 1.5, "rsM");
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
return valkyrie_16bit;
},
function(){
const spellblade_16bit = (() => {
  // 蒼の魔法剣士
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#14224a", 6: "#233c7a", 7: "#3a62b8",
    8: "#6a9cf0", 9: "#bcd8ff", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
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
    const fl = sway1(f, 0);
    // 片マント（背面で翻る）
    streamer(27, 28 + b, -1, 16, 10, 18, 4, ph, "5677", true);
    // 脚（踏み込み）
    tube(29, 46, 24, 57, 3, 2.8, "5667");
    tube(37, 46, 43, 54, 3, 2.8, "5667");
    ell(24, 59, 3.8, 3, "ghij"); ell(46, 57, 4.6, 3, "ghij");
    rect(20, 61, 7, 1, "g"); rect(42, 59, 9, 1, "g");
    // 胴
    torso(26, 27 + b, 43, 46, "5667");
    polyS([[27, 28 + b], [41, 28 + b], [39, 41 + b], [30, 41 + b]], "ghij");
    rect(27, 36 + b, 15, 1, "g");
    ell(34, 33 + b, 1.6, 1.6, "8999");
    rect(26, 43 + b, 18, 3, "g");
    rect(26, 43 + b, 18, 1, "j");
    ell(28, 29 + b, 4, 3.4, "ghij");
    // 細剣（前へ突き出す）
    const ty = 32 + b;
    tube(44, ty, 63, ty - 2, 1.1, 0.6, "hijk");
    rect(44, ty - 3, 2, 7, "D");
    ell(44, ty + 1, 2.4, 2.4, "CDEF");
    for (let k = 0; k < 4; k++) {
      const px = 47 + ((f * 2 + k * 5) % 16);
      glint(px, ty - 1 - Math.round((px - 47) * 0.1), k & 1 ? "9" : "8");
    }
    glint(61 + (f % 6 < 3 ? 1 : 0), ty - 4, "9");
    // 前腕
    tube(38, 31 + b, 43, ty, 2.7, 2.4, "5677");
    ell(44, ty, 2.4, 2.4, "ghij");
    // 頭
    ell(35, 17 + b, 10, 10, "234");
    face(35, 17 + b, blinkAt(f, 30));
    rect(38, 14 + b, 4, 1, "5");
    // 髪
    ell(34, 10 + b, 11, 7.5, "5677", "234");
    rect(26, 14 + b, 4, 6, "6", "234");
    poly([[38, 9 + b], [45, 12 + b], [41, 14 + b]], "6", "234");
    streamer(26, 12 + b, -1, 7, 3, 2, 2, ph + 0.5, "5677");
    rect(26, 9 + b, 19, 2, "ghij".charAt(1));
    rect(26, 9 + b, 19, 1, "j");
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
return spellblade_16bit;
},
function(){
const chronomancer_16bit = (() => {
  // 時空の魔導士
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#0e1a44", 6: "#1a2c6a", 7: "#2c4a9a",
    8: "#5278d0", 9: "#a8c4ff", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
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
    const hv = Math.round(2 * Math.sin(ph));
    const hem = Math.round(1.5 * sway1(f, 0.5));
    // ローブ
    polyS([[26, 38 + b], [42, 38 + b], [47, 61], [21 + hem, 61]], "5677");
    rect(21 + hem, 58, 26 - hem, 3, "6");
    rect(21 + hem, 58, 26 - hem, 1, "D");
    for (let i = 0; i < 4; i++) ln(29 + i * 3, 42, 26 + i * 4 + hem, 57, "5");
    const stars = [[30, 46], [37, 50], [27, 54], [41, 44], [34, 56], [44, 56], [33, 42]];
    stars.forEach((s, i) => { dot(s[0], s[1], (f + i * 5) % 12 < 8 ? "E" : "F"); });
    ell(31, 60, 3.4, 2.4, "abc"); ell(41, 60, 4, 2.4, "abc");
    torso(25, 26 + b, 43, 44, "5677");
    rect(25, 41 + b, 19, 3, "6");
    rect(25, 41 + b, 19, 1, "D");
    [[29, 31], [37, 33], [32, 37], [40, 29]].forEach((s, i) => dot(s[0], s[1] + b, (f + i * 7) % 12 < 8 ? "E" : "F"));
    rect(33, 27 + b, 2, 14, "7");
    // 砂時計（宙に浮かぶ）
    const hx = 49, hy = 26 + hv;
    rect(hx - 4, hy - 8, 9, 2, "D"); rect(hx - 4, hy + 7, 9, 2, "D");
    rect(hx - 4, hy - 8, 9, 1, "F");
    poly([[hx - 3, hy - 6], [hx + 3, hy - 6], [hx + 1, hy], [hx - 1, hy]], "x");
    poly([[hx - 1, hy], [hx + 1, hy], [hx + 3, hy + 7], [hx - 3, hy + 7]], "x");
    const sand = f % 24;
    poly([[hx - 2, hy - 6 + Math.floor(sand / 5)], [hx + 2, hy - 6 + Math.floor(sand / 5)], [hx + 1, hy - 1], [hx - 1, hy - 1]], "E");
    poly([[hx - 2, hy + 7], [hx + 2, hy + 7], [hx + 1, hy + 4 - Math.floor(sand / 6)], [hx - 1, hy + 4 - Math.floor(sand / 6)]], "E");
    rect(hx, hy - 1, 1, 6, "F");
    rect(hx - 3, hy - 6, 1, 3, "W");
    glint(hx + 7, hy - 8, "F"); glint(hx - 7, hy + 5, "E"); glint(hx + 6, hy + 8, (f % 16) < 8 ? "W" : "E");
    // 前手
    tube(38, 31 + b, 43, 37 + b, 2.7, 2.4, "5677");
    ell(45, 38 + b, 2.2, 2.2, "234");
    // 頭
    ell(34, 17 + b, 10, 10, "234");
    face(34, 17 + b, blinkAt(f, 31), false);
    rect(37, 15 + b, 4, 1, "i");
    // 金の片眼鏡
    ell(40, 19 + b, 3.4, 3.4, "D");
    ell(40, 19 + b, 2, 2, "!");
    eye(39, 18 + b, blinkAt(f, 31));
    ln(43, 22 + b, 44, 30 + b, "E");
    rect(38, 22 + b, 3, 1, "c");
    // 髪（銀）
    ell(33, 11 + b, 11, 8, "hijk", "234");
    rect(25, 14 + b, 4, 8, "i", "234");
    rect(24, 20 + b, 4, 4, "j");
    poly([[37, 8 + b], [44, 12 + b], [38, 13 + b]], "k", "234");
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
return chronomancer_16bit;
},
function(){
const beasttamer_16bit = (() => {
  // 幼竜連れの魔獣使い
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#2a5a2a", 6: "#3f8a3a", 7: "#6cc060",
    8: "#a8ec90", 9: "#4a92d0", K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a",
    d: "#b87a3c", e: "#d9a05a", f: "#f0c585", g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8",
    k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6", p: "#7a1626", q: "#b3223a",
    r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff", y: "#1f6b45",
    z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a",
    O: "#8a62d0", P: "#b898f0", Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a",
    V: "#2f9e96", X: "#6fd2c6", w: "#2a62b0", Y: "#8cc8ff"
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
    const fw = Math.round(3 * Math.sin(f * Math.PI * 2 / 12));
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "abcd");
    tube(38, 46, 38, 56, 3, 2.8, "abcd");
    ell(30, 59, 3.6, 3, "abc"); ell(40, 59, 4.4, 3, "abc");
    rect(26, 61, 7, 1, "a"); rect(36, 61, 9, 1, "a");
    rect(27, 56, 6, 2, "c"); rect(37, 56, 6, 2, "c");
    // 胴
    torso(25, 26 + b, 43, 46, "5667");
    polyS([[28, 28 + b], [40, 28 + b], [40, 40 + b], [28, 40 + b]], "6778");
    rect(25, 41 + b, 19, 3, "b");
    rect(25, 41 + b, 19, 1, "d");
    rect(33, 41 + b, 3, 3, "D");
    // 腰の革鞭（輪）
    ell(41, 47, 3.4, 3.4, "bcd"); ell(41, 47, 1.6, 1.6, "!");
    // 前腕（鞭を持つ）
    tube(40, 32 + b, 44, 40 + b, 2.6, 2.3, "5667");
    ell(44, 41 + b, 2.2, 2.2, "234");
    ln(44, 42 + b, 43, 46, "c");
    // 頭
    ell(34, 18 + b, 10, 10, "234");
    rect(37, 15 + b, 4, 1, "b");
    // 髪とバンダナ
    ell(33, 11 + b, 11, 6.5, "abcd", "234");
    rect(25, 15 + b, 4, 6, "b", "234");
    poly([[40, 10 + b], [45, 15 + b], [40, 14 + b]], "c", "234");
    rect(24, 10 + b, 22, 3, "6");
    rect(24, 10 + b, 22, 1, "8");
    face(34, 18 + b, blinkAt(f, 33));
    // 赤いスカーフ
    streamer(26, 27 + b, -1, 9, 3, 3, 2, ph + 0.4, "pqrs");
    rect(27, 26 + b, 15, 2, "q");
    // 肩の幼竜（翼ぱたぱた）
    const wf = fw;
    poly([[25, 28 + b], [15, 17 + b + wf], [20, 19 + b + wf], [17, 24 + b + wf], [27, 29 + b]], "Y");
    poly([[25, 28 + b], [18, 19 + b + wf], [27, 29 + b]], "9");
    ell(26, 31 + b, 5.5, 4.5, "w9Y");
    rect(24, 32 + b, 6, 2, "Y");
    poly([[22, 34 + b], [16, 38 + b], [22, 32 + b]], "9");
    ell(32, 29 + b, 3.4, 3, "w9Y");
    rect(34, 30 + b, 2, 1, "Y");
    eye(32, 27 + b, (f % 48) === 40);
    dot(30, 25 + b, "E"); dot(31, 24 + b, "E");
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
return beasttamer_16bit;
},
function(){
const artificer_16bit = (() => {
  // 魔導具の技師
  const S = 68;
  const PAL = {
    1: "#9a5a3e", 2: "#c98160", 3: "#eba87e", 4: "#ffd2a6", 5: "#3a5a8a", 6: "#2f8cf0", 7: "#7ac4ff",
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
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const b = Math.sin(ph) > 0.2 ? 1 : 0;
    const pu = [0, 1, 2, 3, 2, 1][Math.floor(f / 4) % 6];
    const gl = f % 24;
    // 脚
    tube(30, 46, 30, 56, 3, 2.8, "abcd");
    tube(38, 46, 38, 56, 3, 2.8, "abcd");
    ell(30, 59, 3.8, 3, "QRST"); ell(40, 59, 4.6, 3, "QRST");
    rect(26, 61, 7, 1, "Q"); rect(36, 61, 9, 1, "Q");
    rect(27, 55, 6, 1, "D"); rect(37, 55, 6, 1, "D");
    // 胴と茶のエプロン
    torso(25, 26 + b, 43, 44, "5gh6".replace("5", "g").replace("6", "i"));
    polyS([[27, 29 + b], [41, 29 + b], [43, 53], [25, 53]], "abcd");
    rect(25, 41 + b, 19, 2, "a");
    rect(28, 33 + b, 6, 4, "b"); rect(28, 33 + b, 6, 1, "d");
    dot(30, 35 + b, "k"); dot(32, 36 + b, "D");
    rect(36, 38 + b, 2, 7, "j"); rect(39, 38 + b, 2, 6, "D");
    ln(26, 26 + b, 33, 40 + b, "b");
    // 大きなスパナ（魔石）
    tube(44, 52, 47, 26 + b, 1.8, 1.8, "ghij");
    rect(42, 50, 5, 2, "h");
    ell(47, 23 + b, 4.6, 4.6, "ghij");
    ell(47, 23 + b, 2.6, 2.6, pu > 1 ? "7" : "6");
    ell(47, 23 + b, pu, pu, "x");
    rect(44, 18 + b, 7, 1, "j");
    poly([[44, 20 + b], [46, 18 + b], [46, 22 + b]], "!");
    poly([[48, 28 + b], [50, 27 + b], [50, 32 + b], [48, 33 + b]], "i");
    ell(47, 23 + b, 2.2 + pu * 0.3, 2.2 + pu * 0.3, "67x");
    glint(52 + (pu > 2 ? 1 : 0), 18 + b, pu > 1 ? "x" : "v");
    glint(42, 17 + b, pu > 2 ? "x" : "v");
    // 前腕
    tube(38, 32 + b, 45, 36 + b, 2.7, 2.4, "g h i".replace(/ /g, ""));
    ell(46, 38 + b, 2.4, 2.4, "bcd");
    // 頭
    ell(34, 18 + b, 10, 10, "234");
    face(34, 18 + b, blinkAt(f, 31));
    dot(37, 23 + b, "a"); dot(38, 23 + b, "a");
    ell(33, 11 + b, 11, 6, "abcd", "234");
    rect(25, 15 + b, 4, 5, "b", "234");
    // 革帽とゴーグル
    ell(33, 9 + b, 11, 6.5, "abcd");
    rect(23, 12 + b, 24, 3, "b");
    rect(23, 12 + b, 24, 1, "d");
    ell(37, 11 + b, 4.6, 4, "CDEF");
    ell(37, 11 + b, 2.8, 2.8, "ghij");
    ell(37, 11 + b, 2.6, 2.6, "!");
    rect(35, 9 + b, 2, 2, "x");
    const rf = (gl % 12) < 3;
    ell(37, 11 + b, 2.4, 2.4, "5u");
    dot(36, 10 + b, rf ? "W" : "x"); dot(37, 10 + b, rf ? "W" : "v");
    rect(23, 11 + b, 11, 1, "D");
    ell(28, 11 + b, 3, 3, "CDEF"); ell(28, 11 + b, 1.6, 1.6, "ghij");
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
return artificer_16bit;
}
]);
