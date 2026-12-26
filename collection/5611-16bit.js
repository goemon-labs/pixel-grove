window.pixelBatch("5611-16bit",[
function(){
const cirque_bowl_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, PX = 0, PY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const DARK = { O: "M", v: "N", W: "N", N: "L", M: "L", L: "J", J: "y", 9: "8", 8: "7", 7: "6", H: "G", I: "H", G: "F", E: "D", D: "C", s: "L", t: "s" };
    // すり鉢の地盤
    part(() => { ell(36, 49, 31, 17, "JJLLM"); });
    // 奥の岩壁
    part(() => {
      poly([[7, 46], [10, 24], [16, 28], [22, 12], [28, 24], [36, 6], [43, 22], [50, 13], [56, 27], [62, 21], [66, 46], [52, 40], [36, 37], [20, 40]], (lx, ly) => (lx * 0.9 + ly * 0.35) % 11 < 4 ? "L" : "M");
      poly([[36, 6], [43, 22], [40, 38], [37, 24]], "L");
      poly([[22, 12], [28, 24], [27, 38], [23, 26]], "L");
      poly([[50, 13], [56, 27], [54, 40], [50, 28]], "L");
      // 雪
      poly([[36, 6], [41, 17], [38, 15], [36, 20], [34, 15], [31, 17]], "v");
      poly([[22, 12], [26, 20], [23, 19], [21, 23], [18, 21]], "v");
      poly([[50, 13], [55, 24], [51, 21], [49, 25], [46, 20]], "v");
      line(36, 24, 34, 34, "J"); line(22, 28, 20, 36, "J"); line(50, 29, 47, 36, "J"); line(14, 32, 13, 40, "J");
      line(58, 30, 60, 40, "J"); line(30, 26, 29, 32, "O"); line(44, 27, 45, 33, "O");
    });
    // 左右の壁
    part(() => {
      poly([[5, 52], [6, 22], [10, 16], [14, 29], [19, 34], [23, 46], [20, 58], [10, 58]], (lx, ly) => (lx - ly * 0.5 + 60) % 9 < 4 ? "M" : "N");
      poly([[10, 16], [14, 29], [12, 30], [10, 26], [7, 28]], "W");
      line(11, 32, 16, 44, "L"); line(8, 40, 11, 50, "L"); line(17, 40, 19, 50, "J");
    });
    part(() => {
      poly([[67, 52], [66, 24], [61, 14], [56, 30], [52, 36], [49, 47], [52, 58], [62, 58]], (lx, ly) => (lx + ly * 0.5) % 9 < 4 ? "J" : "L");
      poly([[61, 14], [65, 24], [62, 23], [60, 28], [57, 26]], "v");
      line(58, 34, 54, 46, "y"); line(64, 34, 60, 50, "M");
    });
    // 残雪
    part(() => { ell(22, 46, 8, 3.5, "NOvW"); ell(17, 50, 4, 2.5, "NOv"); }, "L");
    part(() => { ell(50, 45, 6, 2.6, "NOv"); ell(46, 58, 5, 2, "NOv"); }, "L");
    // 碧い池
    part(() => {
      ell(35, 52, 15, 7, "t");
      ell(35, 52, 13.5, 5.8, "FGGHHI");
      ell(35, 53, 8, 3, "GH");
    }, "J");
    const r = f % 24;
    rect(26 + Math.floor(r / 6), 50, 5, 1, "I"); rect(38 - Math.floor(r / 8), 55, 6, 1, "I"); rect(33, 48, 3, 1, "w");
    // 手前の岩と草
    part(() => { ell(12, 58, 6, 4, "JLMN"); ell(59, 59, 7, 4, "JLMN"); ell(29, 63, 5, 2.5, "LMN"); });
    [[18, 60], [23, 62], [39, 63], [52, 62], [16, 55], [55, 54]].forEach(q => { line(q[0], q[1], q[0] - 1, q[1] - 2, "8"); line(q[0] + 1, q[1], q[0] + 2, q[1] - 3, "9"); line(q[0], q[1], q[0] + 2, q[1], "7"); });
    // 雲の影
    const cx = -14 + f * 100 / 48;
    for (const q of [[cx, 34, 12, 8], [cx + 9, 38, 10, 7], [cx - 8, 39, 8, 5]]) {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const nx = (x - q[0]) / q[2], ny = (y - q[1]) / q[3], c = g[y * S + x];
          if (nx * nx + ny * ny < 1 && DARK[c]) g[y * S + x] = DARK[c];
        }
      }
    }
    // 雲
    const wx = 8 + ((f * 56 / 48) % 56);
    if (wx > 12 && wx < 58) part(() => { ell(wx, 9, 5, 2.5, "OvW"); ell(wx + 4, 10, 4, 2, "Ov"); ell(wx - 4, 10, 3.5, 2, "Ov"); }, "M");
    else part(() => { ell(wx > 40 ? 58 : 13, 9, 3, 1.8, "Ov"); }, "M");
    sparkle(30, 51, f % 16 < 4 ? 1 : 0, "W");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cirque_bowl_16bit;
},
function(){
const hamsa_charm_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, PX = 2, PY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const silver = "LMNOv";
    // 吊り輪
    part(() => { ell(34, 7.5, 4.5, 4, "MNO"); ell(34, 7.5, 2.2, 1.8, "y"); });
    // 手のひら
    part(() => {
      seg(34, 15, 34, 35, 4.8, 4.8, cyl(29, 39, silver));
      seg(25, 20, 25.5, 36, 4.4, 4.4, cyl(21, 30, silver));
      seg(43, 20, 42.5, 36, 4.4, 4.4, cyl(39, 48, silver));
      seg(21, 36, 14, 33, 6, 3.5, "N");
      seg(14, 33, 11, 27, 3.5, 2.6, "N");
      seg(47, 36, 54, 33, 6, 3.5, "M");
      seg(54, 33, 57, 27, 3.5, 2.6, "M");
      poly([[20, 27], [48, 27], [50, 40], [46, 48], [34, 52], [22, 48], [18, 40]], cyl(16, 52, silver));
    });
    // 指の分かれ目と彫り
    line(29, 17, 29, 30, "L"); line(30, 17, 30, 30, "v"); line(38, 17, 38, 30, "L"); line(39, 17, 39, 30, "M");
    line(11, 28, 15, 34, "v"); line(56, 28, 53, 33, "O");
    // 青い象嵌
    for (const q of [[25, 21], [34, 17], [43, 21], [25, 27], [34, 23], [43, 27]]) {
      ell(q[0], q[1], 2.2, 2.6, "ABCD");
      dot(q[0] - 1, q[1] - 1, "E");
    }
    ell(16, 34, 2, 2, "BCD"); ell(52, 34, 2, 2, "ABC");
    for (let k = 0; k < 9; k++) {
      const a = 0.25 + k * (Math.PI - 0.5) / 8;
      dot(34 + Math.cos(a) * 13, 39 + Math.sin(a) * 10, k % 2 ? "B" : "L");
    }
    // 中央の目
    const blink = f >= 36 && f < 40;
    part(() => {
      poly([[22, 39], [27, 34], [34, 32], [41, 34], [46, 39], [41, 44], [34, 46], [27, 44]], "B");
    }, "L");
    if (!blink) {
      poly([[25, 39], [29, 36], [34, 34.5], [39, 36], [43, 39], [39, 42], [34, 43.5], [29, 42]], "v");
      ell(34, 39, 4.6, 4.6, "ABCCD");
      ell(34, 39, 2.1, 2.1, "x");
      rect(32, 37, 2, 2, "W");
    } else {
      seg(26, 39, 34, 42, 1.2, 1.2, "E"); seg(34, 42, 42, 39, 1.2, 1.2, "E");
      line(30, 43, 29, 45, "A"); line(34, 44, 34, 46, "A"); line(38, 43, 39, 45, "A");
    }
    // 小鈴の房
    [[24, 48, 9], [34, 52, 7], [44, 48, 9]].forEach((q, i) => {
      const a = 0.22 * Math.sin(t * 2 + i * 1.1);
      const x = q[0] + Math.sin(a) * q[2], y = q[1] + Math.cos(a) * q[2];
      line(q[0], q[1], x, y, "M");
      for (let j = 2; j < q[2] - 2; j += 3) ell(q[0] + (x - q[0]) * j / q[2], q[1] + (y - q[1]) * j / q[2], 1.3, 1.3, "BD");
      part(() => {
        poly([[x - 2, y - 1], [x + 2, y - 1], [x + 3.5, y + 4], [x - 3.5, y + 4]], cyl(x - 3, x + 3, "LMNOv"));
        dot(x, y + 5, "n"); dot(x, y - 1, "v");
      });
    });
    // またたき
    const k = f % 24;
    if (k < 8) sparkle(38, 36, k < 3 ? 2 : k < 6 ? 4 : 2, "W", "E");
    if (k >= 12 && k < 20) sparkle(13, 16, k < 16 ? 2 : 1, "v", "D");
    if (k >= 6 && k < 14) sparkle(56, 17, k < 10 ? 2 : 1, "v", "D");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hamsa_charm_16bit;
},
function(){
const khaen_pipes_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, PX = 0, PY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const xs = [17, 23, 29, 35, 41, 47];
    // 奥の列
    part(() => {
      xs.forEach((x, i) => {
        const top = 14 + Math.abs(i - 2.5) * 2;
        rect(x + 2, top, 4, 56 - top, cyl(x + 2, x + 5, "2344"));
        rect(x + 2, top, 4, 1, "5");
        for (let y = top + 8; y < 56; y += 11) rect(x + 2, y, 4, 1, "1");
      });
    });
    // 手前の列
    const lit = Math.floor(f / 4) % 6;
    xs.forEach((x, i) => {
      const top = 18 + i * 1.5 + (i % 2);
      part(() => {
        rect(x - 1, top, 5, 61 - top - (i % 2), cyl(x - 1, x + 3, "45kpk"));
        for (let y = Math.round(top) + 6; y < 58; y += 13) { rect(x - 1, y + (i % 3), 5, 1, "3"); }
        ell(x + 1, top, 2.2, 1.2, "3");
      });
    });
    // 吹き口の木胴
    part(() => {
      ell(32, 42, 20, 6.5, "11233");
      ell(32, 40, 19, 3, "3345");
    });
    part(() => {
      seg(50, 42, 57, 40, 4, 3, vg(36, 46, "1234"));
      ell(57.5, 40, 2.4, 3.2, "2345");
      ell(58, 40, 1, 1.6, "x");
    });
    rect(16, 43, 32, 1, "x");
    for (const x of [20, 30, 40]) { rect(x, 37, 2, 11, "o"); rect(x, 37, 1, 11, "p"); }
    // 指穴の光
    xs.forEach((x, i) => {
      const on = i === lit;
      rect(x, 51, 2, 2, on ? "v" : "1");
      if (on) {
        glint(x - 1, 51, "D"); glint(x + 2, 51, "D"); glint(x, 50, "D"); glint(x + 1, 53, "D");
        glint(x, 49, "E"); glint(x + 1, 54, "C");
      }
    });
    // 音の粒
    for (let i = 0; i < 6; i++) {
      const age = (f - i * 4 + 48) % 24;
      if (age > 17) continue;
      const x = xs[i] + 2 + Math.round(Math.sin(age * 0.45 + i) * 2);
      const y = Math.round(18 + i * 1.5 - 4 - age * 0.75);
      const col = ["D", "R", "o", "9", "g", "j"][i];
      if (age < 12) {
        glint(x, y, col); glint(x + 1, y, col); glint(x, y + 1, col); glint(x + 1, y + 1, col);
        glint(x + 2, y - 1, col); glint(x + 2, y - 2, col); glint(x + 2, y - 3, col); glint(x + 3, y - 3, col);
      } else {
        glint(x, y, col); glint(x + 1, y - 1, "W");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return khaen_pipes_16bit;
},
function(){
const radiation_apron_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, PX = 0, PY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const a = 0.055 * Math.sin(t);
    // フック（固定）
    part(() => {
      seg(34, 11, 34, 7, 1.3, 1.3, "N");
      seg(34, 7, 37, 5, 1.3, 1.3, "N");
      seg(37, 5, 40, 7, 1.3, 1.3, "M");
      seg(40, 7, 39, 9, 1.3, 1.3, "M");
    });
    xf(a, 34, 11);
    // ハンガー
    part(() => {
      seg(34, 11, 16, 20, 1.8, 1.8, "4"); seg(34, 11, 52, 20, 1.8, 1.8, "3");
      seg(16, 20, 52, 20, 1.1, 1.1, "M");
      line(18, 18, 33, 11, "5");
    });
    // 肩ひもと本体
    part(() => {
      poly([[16, 17], [25, 16], [27, 24], [34, 28], [41, 24], [43, 16], [52, 17], [50, 29], [55, 33], [52, 61], [34, 63], [16, 61], [13, 33], [18, 29]],
        cyl(13, 55, "FGGHHI"));
    });
    // 縫い目
    const stitch = (x0, y0, x1, y1) => {
      const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
      for (let i = 0; i <= n; i++) {
        if (i % 3 === 2) continue;
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        const d = Math.abs(x + y * 0.6 - (10 + f * 2.2));
        dot(x, y, d < 4 ? "v" : d < 7 ? "w" : "I");
      }
    };
    stitch(17, 34, 19, 58); stitch(51, 34, 49, 58); stitch(19, 58, 34, 60); stitch(34, 60, 49, 58);
    stitch(21, 19, 22, 30); stitch(47, 19, 46, 30);
    line(34, 30, 34, 61, "F"); line(35, 30, 35, 61, "H");
    // 腰ベルト
    part(() => {
      rect(14, 41, 40, 6, vg(41, 47, "FGH"));
      rect(14, 41, 40, 1, "I");
    }, "F");
    part(() => { rect(29, 40, 10, 8, cyl(29, 38, "LMNOv")); rect(31, 42, 6, 4, "J"); rect(33, 42, 2, 4, "N"); });
    // ポケット
    line(20, 50, 30, 50, "F"); line(20, 50, 20, 56, "F"); line(20, 51, 30, 51, "I");
    // 首当て
    part(() => {
      poly([[24, 22], [29, 19], [34, 24], [39, 19], [44, 22], [42, 30], [34, 34], [26, 30]], cyl(24, 44, "GHHI"));
    });
    line(27, 24, 34, 29, "w"); line(34, 29, 41, 24, "I"); line(34, 29, 34, 33, "G");
    // 重みを示す光
    if (f % 24 < 8) sparkle(20, 36, f % 24 < 4 ? 2 : 1, "W", "w");
    xf();
    if (Math.abs(Math.sin(t)) > 0.8) {
      const s = Math.sin(t) > 0 ? 1 : -1;
      for (let j = 0; j < 8; j++) { glint(34 + s * 27, 40 + j, "M"); if (j > 1 && j < 6) glint(34 + s * 29, 40 + j, "N"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return radiation_apron_16bit;
},
function(){
const parchment_roll_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, PX = 0, PY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 0:巻いた状態 1:広がった状態
    let u = 0;
    if (f >= 8 && f < 20) u = (f - 8) / 12;
    else if (f >= 20 && f < 32) u = 1;
    else if (f >= 32 && f < 44) u = 1 - (f - 32) / 12;
    u = u * u * (3 - 2 * u);
    const top = 16;
    // 広がる紙端
    const h = Math.round(u * 20);
    if (h > 0) {
      part(() => {
        const edge = [];
        for (let x = 12; x <= 50; x += 3) edge.push([x, top + 20 + h + Math.round(Math.sin(x * 0.55 + t) * 1.5)]);
        poly([[12, top + 14], [50, top + 14], ...edge.reverse()], (lx, ly) => ly > top + 20 + h - 4 ? "k" : lx < 16 || lx > 46 ? "5" : "p");
        for (let y = top + 26; y < top + 17 + h; y += 5) line(18, y, 42, y, "k");
      });
      // くるりと巻く端
      part(() => {
        const y = top + 20 + h;
        seg(13, y, 49, y, 2.8, 2.8, vg(y - 3, y + 3, "45kp"));
        ell(50, y, 2.6, 2.8, "45k"); dot(50, y, "2");
      });
    }
    // 巻きの本体
    part(() => {
      rect(12, top, 39, 22, vg(top, top + 21, "34455kkppk"));
      ell(12, top + 10.5, 3.5, 11, vg(top, top + 21, "34455kkpk"));
    });
    for (let x = 16; x < 48; x += 7) { dot(x, top + 5 + (x % 3), "4"); dot(x + 3, top + 15, "4"); dot(x + 1, top + 10, "5"); }
    line(14, top + 18, 46, top + 18, "3");
    line(13, top + 3, 47, top + 3, "v");
    // 右端の渦
    part(() => {
      ell(51, top + 10.5, 7.5, 11.2, "45kk");
      let px = 51, py = top + 10.5;
      for (let i = 1; i <= 40; i++) {
        const a = i * 0.36, r = i / 40;
        const x = 51 + Math.cos(a) * r * 5.6, y = top + 10.5 + Math.sin(a) * r * 8.8;
        line(px, py, x, y, "2");
        px = x; py = y;
      }
    });
    // 波打つ端
    for (let y = top + 1; y < top + 21; y += 4) { dot(9, y, "3"); dot(10, y + 1, "3"); }
    // 革紐
    const loose = u;
    if (loose < 0.15) {
      part(() => { rect(27, top - 1, 6, 24, cyl(27, 32, "1233")); rect(27, top + 3, 6, 1, "4"); });
      part(() => {
        seg(30, top + 10, 24, top + 5, 2, 1, "3"); seg(30, top + 10, 36, top + 6, 2, 1, "3");
        seg(30, top + 11, 26, top + 27, 1.4, 1, "2"); seg(30, top + 11, 35, top + 28, 1.4, 1, "3");
        ell(30, top + 10.5, 3, 2.6, "1234");
      });
    } else {
      part(() => {
        const drop = Math.round(loose * 20);
        seg(29, top - 2, 24 - loose * 6, top - 6 + drop * 0.1, 1.6, 1.4, "3");
        seg(24 - loose * 6, top - 6 + drop * 0.1, 10, top - 4 + drop * 1.6, 1.4, 0.9, "3");
        seg(31, top - 1, 40 + loose * 8, top - 6 + drop * 0.2, 1.6, 1.2, "2");
        seg(40 + loose * 8, top - 6 + drop * 0.2, 59, top - 2 + drop * 1.7, 1.2, 0.9, "2");
      });
    }
    // 飴色のつや
    if (f < 8) sparkle(20, top + 5, f < 4 ? 2 : 1, "W", "v");
    if (f >= 22 && f < 30) sparkle(44, top + 30, f < 26 ? 2 : 1, "W", "v");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return parchment_roll_16bit;
},
function(){
const ice_resurfacer_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, PX = 2, PY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const x = Math.round(Math.sin(t) * 3);
    const bob = f % 12 < 6 ? 0 : 1;
    // 氷面
    part(() => { poly([[8, 48], [60, 48], [65, 62], [3, 62]], vg(48, 62, "vEEOv")); }, "K");
    line(10, 59, 24, 59, "D"); line(46, 61, 60, 61, "D");
    // 濡れた帯
    poly([[2, 52], [22 + x, 50], [22 + x, 59], [2, 59]], vg(50, 59, "BCD"));
    line(2, 52, 16 + x, 51, "E");
    for (let i = 0; i < 4; i++) {
      const px = 2 + ((i * 5 - f * 0.5) % 12 + 12) % 12;
      rect(Math.round(px), 53 + (i % 3) * 2, 3, 1, "W");
    }
    // 整氷装置
    part(() => {
      rect(14 + x, 46, 8, 9, cyl(14 + x, 21 + x, "JLMN"));
      rect(13 + x, 54, 10, 3, "y");
    });
    line(14 + x, 57, 14 + x, 58, "v"); line(18 + x, 57, 18 + x, 58, "E"); line(22 + x, 57, 22 + x, 58, "v");
    // 車体
    part(() => {
      poly([[17 + x, 29 + bob], [38 + x, 29 + bob], [41 + x, 23 + bob], [56 + x, 23 + bob], [61 + x, 32 + bob], [61 + x, 51], [17 + x, 51]], vg(23, 51, "NOvvv"));
      rect(17 + x, 39 + bob, 45, 6, vg(39, 45, "BCD"));
      rect(17 + x, 45 + bob, 45, 1, "o");
      rect(17 + x, 48, 45, 4, "L");
    });
    // 氷を受けるタンク
    part(() => { rect(42 + x, 25 + bob, 13, 12, "O"); rect(43 + x, 26 + bob, 11, 2, "W"); });
    line(45 + x, 31 + bob, 52 + x, 31 + bob, "M"); line(45 + x, 34 + bob, 52 + x, 34 + bob, "M");
    dot(58 + x, 36 + bob, "p"); rect(59 + x, 40 + bob, 2, 3, "p");
    line(20 + x, 33 + bob, 34 + x, 33 + bob, "M"); line(20 + x, 36 + bob, 34 + x, 36 + bob, "M");
    // 運転手
    part(() => {
      rect(22 + x, 20 + bob, 9, 10, cyl(22 + x, 30 + x, "abcd"));
      ell(27 + x, 16 + bob, 5, 5, "UVX");
      ell(26 + x, 13 + bob, 5.5, 3.5, "ABC");
      rect(28 + x, 13 + bob, 6, 2, "A");
    });
    dot(29 + x, 16 + bob, "x"); dot(29 + x, 17 + bob, "x"); dot(30 + x, 19 + bob, "T");
    part(() => { rect(18 + x, 22 + bob, 4, 8, "z"); seg(29 + x, 24 + bob, 35 + x, 25 + bob, 1.6, 1.4, "c"); seg(36 + x, 24 + bob, 36 + x, 28 + bob, 1, 1, "J"); ell(36 + x, 24 + bob, 2, 2, "yz"); });
    // 車輪
    for (const wx of [28, 51]) {
      part(() => { ell(wx + x, 51, 7, 7, "xyz"); ell(wx + x, 51, 3.6, 3.6, "LMNO"); });
      const a = f * TAU / 12;
      dot(wx + x + Math.cos(a) * 2, 51 + Math.sin(a) * 2, "J");
      dot(wx + x - Math.cos(a) * 2, 51 - Math.sin(a) * 2, "J");
    }
    // 回る黄色い灯
    const k = Math.floor(f / 3) % 4;
    part(() => {
      rect(46 + x, 21 + bob, 7, 2, "J");
      ell(49 + x, 19 + bob, 3, 3.4, "nop");
    });
    rect(47 + x + [0, 2, 4, 2][k], 18 + bob, 1, 3, k === 2 ? "n" : "v");
    if (k === 0) for (let i = 0; i < 4; i++) glint(43 + x - i, 19 + bob - (i > 1 ? 1 : 0), "o");
    if (k === 2) for (let i = 0; i < 4; i++) glint(55 + x + i, 19 + bob - (i > 1 ? 1 : 0), "o");
    if (k === 1 || k === 3) { glint(49 + x, 13 + bob, "o"); glint(49 + x, 12 + bob, "p"); glint(44 + x, 14 + bob, "o"); glint(54 + x, 14 + bob, "o"); }
    sparkle(6, 55, f % 16 < 4 ? 1 : 0, "W");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ice_resurfacer_16bit;
},
function(){
const hanging_temple_16bit = (() => {
  const S = 76, N = 48, TAU = Math.PI * 2, PX = 2, PY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 切り立つ岩壁
    part(() => {
      poly([[5, 9], [14, 5], [22, 8], [34, 5], [39, 12], [33, 19], [37, 30], [31, 40], [35, 50], [29, 58], [33, 66], [5, 66]],
        (lx, ly) => (lx * 1.3 + Math.sin(ly * 0.25) * 4 + 40) % 10 < 4 ? "3" : lx < 14 ? "3" : "4");
    });
    line(12, 8, 10, 30, "2"); line(10, 30, 13, 46, "2"); line(22, 12, 19, 24, "2"); line(24, 46, 20, 64, "2");
    line(8, 40, 8, 58, "2"); line(30, 9, 27, 18, "5"); line(29, 42, 27, 52, "5"); line(16, 50, 15, 62, "5");
    part(() => { ell(11, 7, 6, 3, "678"); ell(30, 6, 5, 2.5, "789"); ell(34, 39, 3.5, 2.5, "678"); });
    // 支える細い柱
    part(() => {
      for (const x of [38, 48, 58]) { rect(x, 43, 2, 20 - (x - 38) * 0.3, cyl(x, x + 1, "bd")); }
      seg(48, 50, 30, 58, 0.8, 0.8, "b"); seg(58, 49, 35, 49, 0.8, 0.8, "a");
    });
    // 回廊と楼閣
    const floor = (x0, x1, y) => {
      part(() => {
        rect(x0, y, x1 - x0, 9, "c");
        for (let x = x0 + 2; x < x1 - 3; x += 6) { rect(x, y + 1, 4, 6, "1"); rect(x + 1, y + 2, 2, 5, "o"); }
        for (let x = x0 + 1; x < x1; x += 6) rect(x, y, 1, 9, "e");
        rect(x0 - 2, y + 7, x1 - x0 + 4, 1, "d");
        rect(x0 - 2, y + 9, x1 - x0 + 4, 2, "a");
        for (let x = x0 - 2; x < x1 + 2; x += 3) dot(x, y + 8, "d");
      });
    };
    const roof = (x0, x1, y) => {
      part(() => {
        poly([[x0 - 6, y + 6], [x0 - 4, y + 4], [x0 + 3, y], [x1 - 3, y], [x1 + 4, y + 4], [x1 + 6, y + 6], [x1, y + 7], [x0, y + 7]],
          (lx) => Math.round(lx) % 3 ? "G" : "F");
        rect(x0 + 2, y, x1 - x0 - 4, 1, "o");
        line(x0 - 6, y + 4, x0 - 4, y + 3, "o"); line(x1 + 4, y + 3, x1 + 6, y + 4, "o");
        rect(x0 - 1, y + 6, x1 - x0 + 2, 1, "n");
      });
    };
    floor(30, 62, 35);
    floor(35, 55, 18);
    roof(31, 61, 27);
    roof(37, 53, 11);
    part(() => { rect(44, 8, 2, 3, "o"); ell(45, 7, 2, 2, "nop"); });
    part(() => { rect(29, 45, 35, 2, "4"); rect(29, 45, 35, 1, "5"); });
    // 軒の鈴
    [[25, 34], [66, 34], [31, 18], [59, 18]].forEach((q, i) => {
      const s = Math.round(Math.sin(t * 2 + i * 1.6) * 1.6);
      line(q[0], q[1], q[0] + s, q[1] + 3, "n");
      part(() => { rect(q[0] + s - 1, q[1] + 3, 3, 3, cyl(q[0] + s - 1, q[0] + s + 1, "nop")); });
      if (Math.abs(s) === 2) glint(q[0] + s * 2, q[1] + 5, "p");
    });
    // 下を流れる雲
    const cloud = (x, y, w) => {
      part(() => {
        ell(x, y, w, 3, "NOvW");
        ell(x + w * 0.5, y - 1.5, w * 0.55, 3, "OvW");
        ell(x - w * 0.6, y + 1, w * 0.6, 2.4, "NOv");
      }, "M");
    };
    const a = (f / 48) * 64;
    for (const q of [[0, 56, 8], [32, 58, 9], [16, 63, 7], [48, 64, 6]]) {
      const x = ((q[0] + a) % 64) + 4;
      const w = q[2] * Math.min(1, Math.min(x - 4, 68 - x) / 11);
      if (w > 1.5) cloud(x, q[1], w);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hanging_temple_16bit;
},
function(){
const water_displacement_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, PX = 2, PY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 水槽の下半分
    part(() => {
      rect(12, 32, 49, 28, "E");
      rect(14, 36, 45, 22, vg(36, 58, "BCCDD"));
      rect(10, 29, 53, 3, "O");
      rect(10, 29, 53, 1, "W");
      rect(12, 58, 49, 3, "N");
    });
    for (let x = 14; x < 59; x++) {
      const y = 36 + Math.round(Math.sin(x * 0.5 + t * 2) * 0.7);
      dot(x, y, "E"); dot(x, y - 1, x % 7 < 3 ? "W" : "E");
    }
    // 気体の量
    const u = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const level = Math.round(14 + u * 26);
    // 伏せた瓶
    part(() => {
      ell(38, 14, 11, 7, "D");
      rect(27, 14, 23, 31, "D");
      poly([[27, 45], [50, 45], [43, 50], [34, 50]], "D");
      rect(34, 49, 9, 5, "D");
    }, "A");
    // 瓶の中（水と気体）
    const inside = (lx, ly) => ly <= level ? (lx < 32 ? "v" : "E") : lx < 32 ? "D" : lx > 45 ? "B" : "C";
    ell(38, 14.5, 9.5, 5.8, inside);
    rect(29, 14, 19, 31, inside);
    poly([[29, 45], [48, 45], [42, 49], [35, 49]], inside);
    rect(36, 49, 5, 5, inside);
    // 水面
    for (let x = 29; x <= 47; x++) {
      const y = level + (Math.sin(x * 0.7 + t * 4) > 0.5 ? 1 : 0);
      dot(x, y, "W"); dot(x, y + 1, "D");
    }
    line(30, 16, 30, 40, "W"); line(31, 13, 33, 11, "W"); line(46, 18, 46, 30, "v");
    rect(35, 52, 7, 2, "E");
    // ゴム管
    part(() => {
      const pts = [[6, 14], [8, 24], [13, 45], [18, 53], [27, 56], [35, 56], [38, 54], [38, 50]];
      for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 2, "j");
      for (let i = 0; i < pts.length - 2; i++) line(pts[i][0] - 1, pts[i][1] - 1, pts[i + 1][0] - 1, pts[i + 1][1] - 1, "k");
    });
    part(() => { rect(4, 9, 6, 6, cyl(4, 9, "234")); });
    // 泡
    if (f < 42) {
      for (let i = 0; i < 4; i++) {
        const age = (f + i * 3) % 12;
        const y = 49 - age * (49 - level) / 12;
        const x = 38 + Math.round(Math.sin(age * 0.9 + i * 2) * 3.5);
        const r = 1.3 + (i % 2) * 0.6;
        ell(x, y, r + 0.6, r + 0.6, "W");
        ell(x + 0.3, y + 0.3, r - 0.4, r - 0.4, "D");
      }
    }
    // 台と水槽の反射
    line(16, 40, 16, 54, "E"); line(18, 40, 18, 46, "E"); line(56, 42, 56, 55, "D");
    part(() => { rect(8, 61, 57, 3, vg(61, 64, "234")); });
    if (level > 20) sparkle(42, 16, f % 16 < 4 ? 2 : 0, "W", "v");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return water_displacement_16bit;
},
function(){
const bingata_dress_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, PX = 2, PY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const s = Math.sin(t) * 2.5;
    const yellow = (lx) => {
      const v = Math.sin((lx + s * 0.4) * 0.55);
      return v > 0.75 ? "p" : v < -0.8 ? "n" : "o";
    };
    const flower = (x, y) => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 1.7, 1.7, "c");
      }
      ell(x, y, 1.3, 1.3, "p"); dot(x - 1, y - 3, "e");
    };
    const water = (x, y) => {
      line(x - 4, y, x - 2, y - 2, "B"); line(x - 2, y - 2, x + 1, y - 2, "B"); line(x + 1, y - 2, x + 3, y, "B");
      line(x - 2, y, x, y - 1, "C"); line(x - 1, y + 2, x + 4, y + 2, "C"); dot(x + 4, y + 1, "D");
    };
    // 身頃
    part(() => {
      poly([[24, 26], [44, 26], [48 + s * 0.5, 62], [34 + s * 0.4, 64], [20 + s * 0.5, 62]], yellow);
    });
    flower(28, 45); flower(41 + Math.round(s * 0.3), 56); water(39, 40); water(28 + Math.round(s * 0.3), 57);
    // 袖
    const up = Math.round(s);
    part(() => {
      poly([[26, 26], [6, 28 - up], [5, 45 - up + Math.round(s * 0.5)], [17, 47 - up], [23, 38]], yellow);
    });
    part(() => {
      poly([[42, 26], [62, 28 + up], [63, 45 + up - Math.round(s * 0.5)], [51, 47 + up], [45, 38]], yellow);
    });
    flower(14, 35 - up); water(13, 43 - up); flower(54, 37 + up); water(53, 30 + up);
    line(6, 44 - up, 16, 46 - up, "c"); line(52, 46 + up, 62, 44 + up, "c");
    // 襟と帯
    part(() => {
      poly([[28, 25], [32, 25], [38, 40], [35, 43]], "c");
      poly([[36, 25], [40, 25], [34, 37], [32, 33]], "d");
    });
    line(29, 26, 35, 41, "v");
    part(() => { rect(23, 48, 23, 4, vg(48, 52, "ABC")); line(24, 50, 44, 50, "o"); });
    // 花笠
    const hb = Math.sin(t * 2) > 0.5 ? 1 : 0;
    part(() => {
      for (let k = -3; k <= 3; k++) {
        poly([[34 + k * 4 - 4, 19 + hb], [34 + k * 6.6, 9 + Math.abs(k) * 2.4 + hb], [34 + k * 4 + 4, 19 + hb]], k % 2 ? "c" : "d");
      }
      ell(34, 18 + hb, 17, 6, "bcde");
    });
    for (let k = -3; k <= 3; k++) dot(34 + k * 5.6, 12 + Math.abs(k) * 2.2 + hb, "p");
    part(() => {
      ell(34, 14 + hb, 9, 6, "cde");
      ell(34, 12 + hb, 5, 3.6, "SRS");
    }, "a");
    ell(34, 12 + hb, 1.8, 1.4, "p");
    line(23, 20 + hb, 28, 18 + hb, "D"); line(28, 18 + hb, 33, 21 + hb, "D"); line(33, 21 + hb, 39, 18 + hb, "D"); line(39, 18 + hb, 45, 20 + hb, "D");
    line(27, 22 + hb, 25, 29 + hb, "c"); line(41, 22 + hb, 43, 29 + hb, "c");
    // 舞い散る花びら
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 12) % 48;
      const x = [7, 61, 11, 57][i] + Math.sin(p * 0.3 + i) * 3;
      const y = [8, 6, 50, 52][i] + p * 0.25;
      glint(x, y, "R"); glint(x + 1, y, "S"); glint(x, y + 1, "Q");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bingata_dress_16bit;
},
function(){
const achilles_tendon_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, PX = 0, PY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 回転（原点 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(PX + OX + TX + dx * CA - dy * SA), Y = Math.round(PY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, paint(c));
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const fn = paint(c);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return fn(lx, ly, x, y, t);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : null;
    });
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 横方向の円柱陰影
  const cyl = (x0, x1, ramp) => lx => pick(ramp, 1.02 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  // 縦方向のグラデーション（上が明るい）
  const vg = (y0, y1, ramp) => (lx, ly) => pick(ramp, 1 - (ly - y0) / (y1 - y0 || 1));
  // 重なる部品は内側にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = edge || "K";
      }
    }
  }
  // 輪郭の外側にも置ける光の粒
  function glint(x, y, c) { post.push([Math.round(x) + PX, Math.round(y) + PY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c && FADE && BAYER[(y & 3) * 4 + (x & 3)] < FADE * 16) c = "";
        const q = c ? rgb[c] : null;
        data[o] = q ? q[0] : 0; data[o + 1] = q ? q[1] : 0; data[o + 2] = q ? q[2] : 0; data[o + 3] = q ? 255 : 0;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // かかとの上がり具合
    const u = (1 - Math.cos(t * 2)) / 2;
    const a = u * 0.36;
    const tense = u > 0.6;
    // 床
    part(() => { rect(7, 60, 55, 3, vg(60, 63, "LMN")); });
    // つま先（接地点 49,57）を軸に足を回す
    const R = (x, y) => [49 + (x - 49) * Math.cos(a) - (y - 57) * Math.sin(a), 57 + (x - 49) * Math.sin(a) + (y - 57) * Math.cos(a)];
    const heel = R(20, 50), ankle = R(30, 42);
    part(() => {
      // すね
      poly([[ankle[0] - 9, 6], [ankle[0] + 12, 6], [ankle[0] + 7, ankle[1] - 12], [ankle[0] + 6, ankle[1]], [ankle[0] - 6, ankle[1] + 2], [ankle[0] - 8, ankle[1] - 8], [ankle[0] - 13, 18]],
        cyl(ankle[0] - 13, ankle[0] + 12, "TUVXVU"));
      // 足
      xf(a, 49, 57);
      ell(24, 49, 9, 8, "TUVVX");
      poly([[20, 42], [36, 39], [46, 49], [49, 58], [22, 57]], "V");
      seg(26, 52, 47, 54, 5, 4, "V");
      xf();
      seg(R(46, 55)[0], R(46, 55)[1], 56, 56.5, 3.6, 2.8, "V");
      ell(ankle[0] + 1, ankle[1], 6, 6, "UVVX");
    });
    // 指
    part(() => { ell(57, 56.5, 3, 2.8, "UVX"); });
    dot(58, 55, "v"); dot(59, 55, "v");
    line(52, 54, 53, 59, "U");
    xf(a, 49, 57);
    line(24, 56, 38, 56, "U"); line(30, 53, 40, 54, "U");
    xf();
    line(ankle[0] + 2, ankle[1] - 2, ankle[0] + 4, ankle[1], "U"); line(ankle[0] + 4, ankle[1], ankle[0] + 3, ankle[1] + 2, "U");
    // ふくらはぎの筋肉
    const cx = ankle[0] - 7, cy = 17 - u * 3;
    part(() => { ell(cx, cy, 6 + u * 1.5, 11 - u * 1.5, "abcde"); }, "a");
    line(cx - 2, cy - 7 + u, cx - 1, cy + 7, "e"); line(cx + 2, cy - 7 + u, cx + 1, cy + 6, "b");
    // 腱
    const sx = cx + 0.5, sy = cy + 9, ex = heel[0] + 1, ey = heel[1] - 1;
    const bend = (1 - u) * 2.5;
    const mx = (sx + ex) / 2 + bend, my = (sy + ey) / 2;
    part(() => {
      const col = tense ? "v" : "t";
      seg(sx, sy - 2, mx, my, 3.6 - u * 0.6, 2.8 - u * 0.6, col);
      seg(mx, my, ex, ey, 2.8 - u * 0.6, 3.2, col);
    }, tense ? "n" : "s");
    line(sx - 1, sy, mx - 1, my, tense ? "W" : "u"); line(mx - 1, my, ex - 1, ey, tense ? "W" : "u");
    line(sx + 1, sy, mx + 1, my, tense ? "O" : "s"); line(mx + 1, my, ex + 1, ey, tense ? "O" : "s");
    if (tense) {
      const k = Math.floor(f / 2) % 2;
      for (let j = 0; j < 3; j++) {
        glint(mx - 7 - j - k, my - 5 - j, "o");
        glint(mx - 8 - j - k, my, "p");
        glint(mx - 7 - j - k, my + 5 + j, "o");
      }
    }
    if (u > 0.85) sparkle(ex - 7, ey + 4, 1, "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    post.length = 0;
    xf();
    FADE = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return achilles_tendon_16bit;
}
]);
