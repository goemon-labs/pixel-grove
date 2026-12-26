window.pixelBatch("5621-16bit",[
function(){
const morris_board_16bit = (() => {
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
    // 木の盤
    part(() => {
      rect(6, 6, 56, 52, "4");
      rect(6, 6, 56, 2, "5"); rect(6, 6, 2, 52, "5");
      rect(60, 8, 2, 50, "3");
      rect(9, 9, 50, 46, (lx, ly) => Math.sin(ly * 0.7 + Math.sin(lx * 0.12) * 3) > 0.7 ? "4" : "5");
    });
    part(() => { rect(6, 58, 56, 5, vg(58, 63, "123")); });
    const X = [13, 20, 27, 34, 41, 48, 55], Y = [13, 19, 25, 32, 39, 45, 51];
    for (let i = 0; i < 3; i++) {
      const x0 = X[i], x1 = X[6 - i], y0 = Y[i], y1 = Y[6 - i];
      line(x0, y0, x1, y0, "2"); line(x0, y1, x1, y1, "2"); line(x0, y0, x0, y1, "2"); line(x1, y0, x1, y1, "2");
      line(x0 + 1, y0 + 1, x1 - 1, y0 + 1, "k"); line(x0 + 1, y1 + 1, x1 - 1, y1 + 1, "k");
    }
    line(34, 13, 34, 25, "2"); line(34, 39, 34, 51, "2"); line(13, 32, 27, 32, "2"); line(41, 32, 55, 32, "2");
    for (let i = 0; i < 3; i++) {
      for (const q of [[i, i], [3, i], [6 - i, i], [i, 3], [6 - i, 3], [i, 6 - i], [3, 6 - i], [6 - i, 6 - i]]) rect(X[q[0]] - 1, Y[q[1]] - 1, 3, 3, "2");
    }
    const stone = (x, y, white, glow) => {
      part(() => {
        ell(x, y + 1, 4.2, 3.8, white ? "s" : "x");
        ell(x, y, 4.2, 3.6, glow ? (white ? "nopvW" : "BCDEv") : (white ? "stuvW" : "xyyzM"));
      });
      dot(x - 2, y - 2, white ? "W" : "N");
    };
    // 白が上辺の一列を完成させる
    const slide = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : 1;
    const back = f >= 42 ? (f - 42) / 6 : 0;
    const mill = f >= 14 && f < 34;
    const glow = mill && Math.floor(f / 3) % 2 === 0;
    stone(X[0], Y[0], true, glow);
    stone(X[6], Y[0], true, glow);
    stone(X[3], Math.round(Y[1] + (Y[0] - Y[1]) * (slide - back)), true, glow);
    stone(X[1], Y[5], true, false);
    stone(X[5], Y[3], true, false);
    stone(X[1], Y[3], false, false);
    stone(X[3], Y[6], false, false);
    stone(X[4], Y[4], false, false);
    stone(X[6], Y[6], false, false);
    // 取られる黒石
    if (f < 24) stone(X[2], Y[2], false, false);
    else if (f < 32) {
      const k = (f - 24) / 8;
      stone(Math.round(X[2] - k * 8), Math.round(Y[2] + k * 6 - Math.sin(k * Math.PI) * 14), false, false);
    } else if (f >= 42) {
      const k = (f - 42) / 6;
      stone(X[2], Math.round(Y[2] - (1 - k) * 6), false, false);
    }
    if (mill) {
      line(X[0] + 5, Y[0], X[3] - 5, Y[0], "p"); line(X[3] + 5, Y[0], X[6] - 5, Y[0], "p");
      const r = Math.floor(f / 2) % 2 + 1;
      sparkle(X[0] - 3, Y[0] - 5, r, "W", "p");
      sparkle(X[3] + 3, Y[0] - 6, 3 - r, "W", "p");
      sparkle(X[6] + 3, Y[0] - 4, r, "W", "p");
    }
    if (f >= 24 && f < 30) sparkle(X[2], Y[2], 2 + (f % 2), "p", "o");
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
return morris_board_16bit;
},
function(){
const director_chair_16bit = (() => {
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
    const sway = Math.sin(t);
    const clap = f >= 20 && f < 28;
    // 奥の脚と背の支柱
    part(() => {
      rect(11, 8, 4, 34, cyl(11, 14, "2345"));
      rect(42, 8, 4, 34, cyl(42, 45, "2345"));
      ell(13, 7, 2.6, 2.4, "345"); ell(44, 7, 2.6, 2.4, "345");
    });
    // 背の帆布
    part(() => {
      const pts = [[14, 11], [22, 11 + sway], [30, 11 + sway * 1.5], [42, 11], [42, 24], [30, 24 + sway * 2], [20, 24 + sway], [14, 24]];
      poly(pts, vg(11, 25, "xyz"));
    });
    line(15, 13, 41, 13, "L"); line(15, 22, 41, 22, "z");
    line(21 + Math.round(sway), 14, 23 + Math.round(sway * 2), 21, "L");
    // 交差した脚
    part(() => {
      seg(13, 39, 43, 61, 2, 2, "3"); seg(43, 39, 13, 61, 2, 2, "4");
      line(42, 39, 13, 60, "5");
    });
    part(() => { ell(28, 50, 2.2, 2.2, "nop"); });
    part(() => { rect(9, 60, 8, 3, "2"); rect(39, 60, 8, 3, "2"); });
    // 座面
    const sag = Math.round(sway);
    part(() => {
      poly([[12, 36], [44, 36], [45, 42], [28, 43 + sag], [11, 42]], vg(36, 44, "xyzz"));
    });
    line(13, 37, 43, 37, "M");
    // 肘掛け
    part(() => {
      rect(7, 29, 14, 3, vg(29, 32, "345")); rect(35, 29, 15, 3, vg(29, 32, "345"));
      rect(8, 32, 3, 9, cyl(8, 10, "234")); rect(46, 32, 3, 9, cyl(46, 48, "234"));
    });
    // 拍子板
    const lift = f < 12 ? 0 : f < 20 ? Math.min(1, (f - 12) / 5) : f < 22 ? (22 - f) / 3 : 0;
    const open = f >= 12 && f < 20 ? lift : f >= 20 && f < 22 ? (21 - f > 0 ? 0.35 : 0) : f >= 36 && f < 44 ? 0.18 * Math.sin((f - 36) * Math.PI / 8) : 0;
    part(() => {
      rect(41, 49, 22, 14, "y");
      rect(41, 49, 22, 1, "M");
      line(43, 54, 60, 54, "N"); line(43, 58, 60, 58, "N"); line(51, 54, 51, 61, "N");
      rect(44, 56, 5, 1, "O"); rect(54, 60, 6, 1, "O");
    });
    const stripe = (lx) => Math.floor((lx + 1) / 4) % 2 ? "v" : "y";
    part(() => { rect(41, 45, 22, 4, stripe); });
    xf(-open * 0.85, 42, 44);
    part(() => { rect(41, 40, 22, 4, (lx) => Math.floor((lx + 3) / 4) % 2 ? "v" : "y"); });
    xf();
    part(() => { ell(42.5, 44.5, 2, 2, "LMNO"); });
    if (clap) {
      const k = f - 20;
      sparkle(59, 39, k < 4 ? 3 : 1, "p", "o");
      for (let j = 0; j < 3; j++) {
        glint(50 + j * 4, 36 - k * 0.5 - (j === 1 ? 2 : 0), "o");
        glint(50 + j * 4, 35 - k * 0.5 - (j === 1 ? 2 : 0), "o");
      }
    }
    // 風
    for (let i = 0; i < 2; i++) {
      const x = 47 + ((f + i * 24) % 48) * 0.3;
      for (let j = 0; j < 5; j++) glint(x + j, 14 + i * 9 + (j === 4 ? -1 : 0), "N");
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
return director_chair_16bit;
},
function(){
const sikhye_16bit = (() => {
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
    // 敷物
    part(() => { ell(34, 58, 28, 6, "GHI"); ell(34, 57, 22, 3.5, "HI"); });
    // 白磁の椀
    part(() => { rect(23, 56, 23, 5, cyl(23, 45, "stuvv")); });
    part(() => {
      poly([[7, 33], [61, 33], [59, 42], [53, 51], [44, 57], [24, 57], [15, 51], [9, 42]], cyl(7, 61, "sttuvWvu"));
    });
    line(14, 47, 19, 52, "W"); line(11, 40, 13, 45, "W");
    for (let x = 14; x <= 54; x += 8) {
      const y = 45 + Math.round(3 * (1 - Math.pow((x - 34) / 22, 2)));
      ell(x, y, 1.6, 1.6, "BC"); dot(x - 3, y - 1, "C"); dot(x + 3, y - 1, "C");
    }
    part(() => { ell(34, 33, 28, 10, "tuvW"); }, "L");
    ell(34, 33.5, 24.5, 7.8, "n");
    ell(34, 34, 23.5, 7, "o");
    ell(34, 34.5, 21, 6, "p");
    // 波紋
    const r = (f % 16) / 16;
    for (let k = 0; k < 36; k++) {
      const a = k * TAU / 36;
      if (k % 3 === 0) continue;
      dot(27 + Math.cos(a) * (3 + r * 8), 33 + Math.sin(a) * (1 + r * 2.4), "v");
    }
    // 漂う米粒
    for (let i = 0; i < 12; i++) {
      const a = t + i * TAU / 12, rr = 0.55 + (i % 3) * 0.17;
      const x = 34 + Math.cos(a) * 21 * rr, y = 34.5 + Math.sin(a) * 5.5 * rr;
      rect(Math.round(x), Math.round(y), i % 2 ? 2 : 1, 1, "W");
      dot(x, y + 1, "n");
    }
    // 松の実
    for (let i = 0; i < 4; i++) {
      const a = -t + i * TAU / 4 + 0.5;
      const x = 34 + Math.cos(a) * 14, y = 34 + Math.sin(a) * 4;
      ell(x, y, 2.2, 1.4, "345"); dot(x - 1, y - 1, "k");
    }
    // 氷
    const bob = Math.round(Math.sin(t * 2));
    part(() => {
      poly([[41, 29 + bob], [48, 27 + bob], [52, 31 + bob], [50, 36 + bob], [43, 36 + bob]], "E");
      poly([[41, 29 + bob], [48, 27 + bob], [52, 31 + bob], [45, 32 + bob]], "W");
      line(45, 32 + bob, 45, 35 + bob, "D"); line(50, 33 + bob, 49, 35 + bob, "D");
    }, "n");
    // 柄杓から注ぐ
    seg(13, 14, 13.5, 14, 0.1, 0.1, "4");
    for (let y = 17; y < 33; y++) {
      const x = 26 + Math.round((y - 17) * 0.12 + Math.sin(y * 0.7 - f * TAU / 8) * 0.6);
      rect(x - 1, y, 3, 1, "o");
      dot(x - 1, y, (y - f) % 5 === 0 ? "W" : "p");
    }
    glint(23, 31 - (f % 4), "p"); glint(31, 30 - ((f + 2) % 4), "p");
    part(() => {
      seg(16, 13, 6, 6, 1.8, 1.8, vg(5, 14, "345"));
      ell(21, 15, 8, 5.5, "2345");
      ell(22, 13.5, 6.4, 2.6, "no");
    });
    rect(20, 13, 2, 1, "W"); dot(24, 14, "v");
    // 香り立つ光
    sparkle(55, 18, f % 24 < 12 ? 2 : 1, "p", "o");
    sparkle(45, 10, f % 24 < 12 ? 1 : 2, "p", "o");
    sparkle(16, 46, f % 16 < 4 ? 1 : 0, "W");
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
return sikhye_16bit;
},
function(){
const chattering_teeth_16bit = (() => {
  const S = 76, N = 48, TAU = Math.PI * 2, PX = 5, PY = 6;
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
    const k = f % 8;
    const open = [2, 6, 10, 12, 10, 6, 2, 0][k];
    const hop = [0, -2, -4, -5, -4, -2, 0, 0][k];
    // 前へ進んで戻る
    const x = Math.round(Math.sin(t) * 5);
    const y = hop;
    // 地面の影
    part(() => { ell(34 + x, 61, 20 + hop, 2, "LM"); }, "L");
    // ねじ
    const turn = Math.abs(Math.cos(f * TAU / 12));
    part(() => {
      seg(16 + x, 40 + y, 9 + x, 40 + y, 1.6, 1.6, "n");
      ell(8 + x, 34 + y + (1 - turn) * 3, 3, 2 + turn * 4, "mnop");
      ell(8 + x, 46 + y - (1 - turn) * 3, 3, 2 + turn * 4, "mnop");
    });
    // 足
    const step = Math.floor(f / 4) % 2;
    [[22, step ? -3 : 0], [42, step ? 0 : -3]].forEach(q => {
      part(() => {
        seg(q[0] + 3 + x, 49 + y, q[0] + 3 + x, 55 + q[1], 2.4, 2.4, "o");
        ell(q[0] + 6 + x, 57 + q[1], 8, 4, "BCD");
        rect(q[0] - 1 + x, 58 + q[1], 15, 2, "A");
      });
    });
    // 口の奥
    if (open > 1) part(() => { rect(17 + x, 38 + y - open, 36, open + 3, "a"); ell(32 + x, 41 + y, 12, Math.min(3, open / 3), "bc"); });
    // 下あご
    part(() => {
      poly([[14 + x, 41 + y], [55 + x, 41 + y], [56 + x, 45 + y], [50 + x, 52 + y], [22 + x, 52 + y], [14 + x, 46 + y]], vg(41 + y, 52 + y, "abccd"));
    });
    const tooth = (tx, ty, h, down) => {
      part(() => {
        rect(tx, ty, 6, h, cyl(tx, tx + 5, "tuvWv"));
        if (down) { dot(tx, ty + h - 1, ""); dot(tx + 5, ty + h - 1, ""); }
      }, "s");
    };
    for (let i = 0; i < 6; i++) tooth(18 + i * 6 + x, 39 + y, i === 0 || i === 5 ? 5 : 6, false);
    // 上あご
    const uy = y - open;
    part(() => {
      poly([[14 + x, 37 + uy], [15 + x, 28 + uy], [23 + x, 21 + uy], [46 + x, 21 + uy], [55 + x, 29 + uy], [56 + x, 37 + uy]], vg(21 + uy, 37 + uy, "bccde"));
    });
    line(21 + x, 25 + uy, 30 + x, 23 + uy, "e"); line(21 + x, 24 + uy, 26 + x, 23 + uy, "S");
    for (let i = 1; i < 6; i++) line(18 + i * 6 + x, 29 + uy, 18 + i * 6 + x, 32 + uy, "b");
    for (let i = 0; i < 6; i++) tooth(18 + i * 6 + x, 33 + uy, i === 0 || i === 5 ? 5 : 6, true);
    // ばねの蝶番
    part(() => { ell(15 + x, 40 + y - open / 2, 3.2, 3.2, "mnop"); });
    dot(15 + x, 40 + y - open / 2, "m");
    // かちかちの音
    if (k >= 7 || k === 0) {
      for (let j = 0; j < 4; j++) {
        glint(58 + x + j, 34 + y - j, "o");
        glint(59 + x + j, 39 + y, "o");
        glint(58 + x + j, 44 + y + j, "o");
      }
    }
    if (x < 4) for (let j = 0; j < 4; j++) { glint(5 + x + j, 54, "M"); if (k < 4) glint(4 + x + j, 58, "N"); }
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
return chattering_teeth_16bit;
},
function(){
const bmx_jump_16bit = (() => {
  const S = 72, N = 48, TAU = Math.PI * 2, PX = 2, PY = 4;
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
    const air = Math.sin(t / 2);
    const y = Math.round(3 - air * 8);
    const x = Math.round(-Math.cos(t / 2) * 2 * air);
    const twist = Math.sin(t) * air;
    const sq = 1 - Math.abs(twist) * 0.3;
    const ang = -0.12 - 0.22 * Math.sin(t);
    // 土の坂
    part(() => {
      poly([[5, 63], [5, 60], [14, 58], [21, 52], [24, 63]], vg(50, 63, "2344"));
      poly([[40, 63], [47, 59], [63, 56], [63, 63]], vg(54, 63, "234"));
      rect(5, 61, 58, 3, "2");
    });
    line(6, 60, 14, 58, "5"); line(14, 58, 21, 52, "5"); line(47, 59, 62, 56, "5");
    dot(12, 61, "5"); dot(18, 60, "1"); dot(52, 61, "5"); dot(58, 60, "1"); dot(33, 62, "4");
    const X = v => 34 + x + (v - 34) * sq;
    xf(ang, 34 + x, 38 + y);
    // 車輪
    const wheel = wx => {
      part(() => {
        for (let k = 0; k < 40; k++) {
          const a = k * TAU / 40;
          ell(wx + Math.cos(a) * 9 * sq, 45 + y + Math.sin(a) * 9, 1.6, 1.6, "y");
        }
      });
      for (let k = 0; k < 4; k++) {
        const a = f * TAU / 16 + k * Math.PI / 4;
        line(wx - Math.cos(a) * 7 * sq, 45 + y - Math.sin(a) * 7, wx + Math.cos(a) * 7 * sq, 45 + y + Math.sin(a) * 7, k % 2 ? "M" : "O");
      }
      for (let k = 0; k < 5; k++) {
        const a = f * TAU / 16 + k * 0.18;
        dot(wx + Math.cos(a) * 9 * sq, 45 + y + Math.sin(a) * 9, "L");
      }
      ell(wx, 45 + y, 2, 2, "LMN");
    };
    wheel(X(19));
    wheel(X(50));
    // 車体
    part(() => {
      const s = (x0, y0, x1, y1, c) => seg(X(x0), y0 + y, X(x1), y1 + y, 1.5, 1.5, c);
      s(19, 45, 33, 46, "c"); s(19, 45, 28, 36, "c"); s(28, 36, 33, 46, "d");
      s(28, 36, 43, 34, "d"); s(33, 46, 43, 35, "c"); s(43, 33, 50, 45, "b");
      s(43, 34, 41, 27, "M"); s(41, 27, 46, 26, "M");
      s(28, 36, 27, 32, "M");
    });
    part(() => { seg(X(23), 31.5 + y, X(30), 31.5 + y, 1.6, 1.4, "y"); seg(X(45), 26 + y, X(48), 26 + y, 1.5, 1.5, "y"); });
    part(() => { ell(X(33), 46 + y, 3, 3, "mnop"); });
    // 選手（脚・胴・腕・頭）
    part(() => {
      seg(X(28), 30 + y, X(40), 34 + y, 3.6, 3, "B");
      seg(X(40), 34 + y, X(34), 44 + y, 3, 2.4, "A");
    });
    part(() => { ell(X(35), 46 + y, 4, 2.4, "uvW"); });
    part(() => {
      seg(X(28), 28 + y, X(37), 18 + y, 4.6, 4.8, cyl(X(24), X(42), "noop"));
      line(X(28), 27 + y, X(35), 19 + y, "i");
    });
    part(() => {
      seg(X(37), 19 + y, X(43), 24 + y, 2.6, 2.2, "n");
      seg(X(43), 24 + y, X(45), 25 + y, 2, 2, "V");
    });
    part(() => {
      ell(X(41), 12 + y, 6.5, 6, "abcde");
      ell(X(45), 14 + y, 3, 2.8, "UVX");
      rect(Math.round(X(43)), 11 + y, 6, 3, "y");
      line(X(44), 11 + y, X(47), 11 + y, "D");
      rect(Math.round(X(43)), 17 + y, 5, 2, "c");
      line(X(36), 9 + y, X(42), 7 + y, "v");
    });
    xf();
    // 散る土
    for (let i = 0; i < 12; i++) {
      const age = (f + i * 4) % 24;
      const px = 20 - age * (0.35 + (i % 3) * 0.2) + (i % 4) * 2;
      const py = 54 - age * (0.7 - (i % 4) * 0.1) + age * age * 0.035 - (i % 2) * 2;
      if (px < 3 || py > 58) continue;
      const c = i % 3 === 0 ? "5" : i % 3 === 1 ? "4" : "3";
      glint(px, py, c);
      if (age < 12 && i % 2 === 0) { glint(px + 1, py, c); glint(px, py + 1, "2"); }
    }
    // 速度線
    if (air > 0.5) {
      for (let k = 0; k < 2; k++) {
        for (let j = 0; j < 5 - k; j++) glint(4 + j + k * 3 + ((f + k) % 3), 22 + k * 9 + y, "D");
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
return bmx_jump_16bit;
},
function(){
const door_stopper_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 3, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 扉の下へ楔形ゴムがすべり込み、扉を受け止めてぷるんと震える
    const WOOD = ["#4a2418", "#6b3420", "#8c4a2a", "#b36a3a"];
    const slide = t < 12 ? Math.round(6 * Math.pow(1 - t / 12, 2)) : t > 38 ? Math.round(6 * Math.pow((t - 38) / 10, 2)) : 0;
    const push = t < 13 ? 0 : t < 20 ? Math.round((t - 13) * 4 / 6) : t < 36 ? 4 : t < 44 ? Math.round((44 - t) / 2) : 0;
    const hit = t >= 20 && t < 34;
    const wob = hit ? Math.round(2.4 * Math.sin((t - 20) * 1.9) * (1 - (t - 20) / 14)) : 0;
    // 床板
    part(() => {
      box(4, 58, 60, 6, ["#5a4048", "#8a6a62", "#b0907c", "#d8bca0"]);
      for (let x = 14; x < 62; x += 15) rect(x, 59, 1, 4, "#7a5a56");
    });
    // 扉
    part(() => {
      box(6 + push, 5, 29, 47, WOOD);
      for (const py of [9, 31]) {
        box(10 + push, py, 21, 17, ["#b36a3a", "#8c4a2a", "#7a3c24", "#4a2418"]);
        box(13 + push, py + 3, 15, 11, WOOD);
      }
      for (let y = 7; y < 50; y += 5) put(8 + push, y, "#c98050");
      rect(6 + push, 50, 29, 1, "#4a2418");
    });
    part(() => {
      ell(31 + push, 29, 2.6, 2.6, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    });
    // 楔
    const tipX = 23 + slide, endX = 57 + slide;
    part(() => {
      poly([[tipX, 58], [tipX, 57], [endX + wob, 43 - Math.abs(wob)], [endX + 3 + wob, 45], [endX + 2, 58]], ["#b06a10", "#e59a18", "#ffc62c", "#ffe877"]);
      poly([[tipX + 14, 56], [endX - 5 + wob, 49 - Math.abs(wob)], [endX - 4, 56]], "#f2ad1c");
      for (let k = 0; k < 4; k++) seg(endX - 2 - k * 4, 54, endX - k * 4, 57, 1, "#b06a10");
      seg(tipX + 4, 55, endX + wob - 2, 44 - Math.abs(wob), 1, "#fff6b8");
    });
    if (hit && t < 30) {
      for (const [dx, dy, ex, ey] of [[2, -3, 6, -7], [4, 1, 10, -1], [0, -5, 1, -10]]) {
        seg(39 + dx, 46 + dy, 39 + ex, 46 + ey, 1, "#ff8a3a");
      }
    }
    if (t < 12 && slide > 0) for (let y = 48; y <= 56; y += 4) seg(60, y, 63, y, 1, "#8893b6");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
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
return door_stopper_16bit;
},
function(){
const giant_wave_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 0, OY = 0;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 橙の輪が何重にも広がり、矢じりが外へ伸びて中心の光が大きくなる
    const c = 36;
    for (let k = 2; k >= 0; k--) {
      const p = ((t + k * 8) % 24) / 24;
      const r = 9 + p * 17;
      const th = 4.6 - p * 2.6;
      part(() => {
        ring(c, c, r, r, th, p < 0.55 ? "#ff8a1e" : "#f26a18");
        ring(c, c, r - 1, r - 1, Math.max(1, th - 2), p < 0.55 ? "#ffc23c" : "#ff9a28");
        for (let a = 0; a < 40; a++) {
          const q = a / 40 * TAU;
          if (Math.cos(q + 2.3) > 0.55) put(c + Math.cos(q) * (r - 1), c + Math.sin(q) * (r - 1), "#fff0a0");
        }
      }, "#7a2408");
    }
    const push = Math.round(2.5 - 2.5 * Math.cos((t % 24) / 24 * TAU));
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      const big = i % 2 === 0;
      const tip = (big ? 26 : 23) + Math.min(4, push);
      const base = tip - (big ? 8 : 6);
      const half = big ? 5 : 3.6;
      const ux = Math.cos(a), uy = Math.sin(a);
      part(() => {
        poly([
          [c + ux * tip, c + uy * tip],
          [c + ux * base - uy * half, c + uy * base + ux * half],
          [c + ux * (base + 2), c + uy * (base + 2)],
          [c + ux * base + uy * half, c + uy * base - ux * half]
        ], "#ffb020");
        seg(c + ux * (base + 3), c + uy * (base + 3), c + ux * (tip - 2), c + uy * (tip - 2), 1.4, "#fff2a8");
      }, "#7a2408");
    }
    const s = (t % 24) / 24;
    const core = 5 + 7 * (s < 0.75 ? Math.pow(s / 0.75, 2) : 1 - (s - 0.75) / 0.25);
    part(() => {
      ell(c, c, core, core, "#ff9a20");
      ell(c, c, core * 0.78, core * 0.78, "#ffd23c");
      ell(c - 0.5, c - 0.5, core * 0.55, core * 0.55, "#fff29a");
      ell(c - 1, c - 1, core * 0.3, core * 0.3, "#ffffff");
    }, "#c8500c");
    if (s > 0.55 && s < 0.85) spark(c, c, Math.round(core + 2), "#fff7c8");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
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
return giant_wave_16bit;
},
function(){
const indian_pipe_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 2, OY = 2;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // うつむく白い花の茎が落ち葉から立ち、淡い光が脈打つ
    const sway = Math.round(Math.sin(t / 48 * TAU) * 1.2);
    const pulse = (Math.sin(t / 24 * TAU) + 1) / 2;
    const WHITE = ["#8fa6c4", "#bfd4e6", "#e4f2f6", "#ffffff"];
    function stem(bx, by, top, dir, sw, scale) {
      part(() => {
        const p = [[bx, by], [bx - dir, (by + top) / 2 + 4], [bx + sw, top + 4], [bx + sw + dir * 2, top], [bx + sw + dir * 5, top], [bx + sw + dir * 7, top + 3]];
        trail(p, 4.4, "#bcd2e4");
        trail(p.map(q => [q[0] - 0.8, q[1] - 0.4]), 2, "#eef8fa");
        trail(p.map(q => [q[0] + 1.3, q[1]]), 1, "#92a9c8");
      }, "#3c4668");
      for (let y = by - 5; y > top + 11; y -= 7) {
        const side = (y & 1) ? 1 : -1;
        part(() => {
          poly([[bx - 1, y + 3], [bx + side * 6, y - 3], [bx + 1, y - 2]], WHITE);
        }, "#3c4668");
      }
      const hx = bx + sw + dir * 7, hy = top + 4;
      const w = 5.5 * scale, h = 10 * scale;
      part(() => {
        poly([[hx - 2, hy - 2], [hx + 3, hy - 2], [hx + w, hy + h * 0.55], [hx + w + 1, hy + h], [hx + w * 0.4, hy + h - 2], [hx, hy + h + 1], [hx - w * 0.5, hy + h - 2], [hx - w - 1, hy + h], [hx - w + 1, hy + h * 0.45]], WHITE);
        seg(hx - 1, hy + 2, hx - w * 0.45, hy + h - 3, 1, "#9db4d0");
        seg(hx + 2, hy + 2, hx + w * 0.45, hy + h - 3, 1, "#9db4d0");
      }, "#3c4668");
      part(() => {
        ell(hx, hy + h + 1, 1.8, 1.6, pulse > 0.5 ? "#ffe9a0" : "#f0c868");
      }, "#3c4668");
    }
    stem(20, 56, 22, -1, sway, 0.95);
    stem(48, 57, 27, 1, -sway, 0.9);
    stem(33, 58, 9, 1, sway, 1.15);
    const leaf = (x, y, a, len, col) => {
      part(() => {
        const ux = Math.cos(a), uy = Math.sin(a) * 0.5;
        poly([[x - ux * len, y - uy * len], [x - uy * len * 0.6, y - 3.5], [x + ux * len, y + uy * len], [x + uy * len * 0.6, y + 3.5]], col);
        seg(x - ux * len * 0.8, y - uy * len * 0.8, x + ux * len * 0.8, y + uy * len * 0.8, 1, col[0]);
      });
    };
    const BR = ["#5a2c1c", "#80442a", "#a3603a", "#c8884c"];
    const OR = ["#8a3c14", "#b85a1c", "#d8802c", "#f4ac4c"];
    const OL = ["#4c4420", "#706428", "#948634", "#bcae4c"];
    leaf(13, 57, 0.3, 9, OL);
    leaf(55, 57, -0.4, 9, BR);
    leaf(24, 59, -0.3, 11, OR);
    leaf(44, 59, 0.35, 11, BR);
    leaf(34, 61, 0.05, 10, OL);
    leaf(12, 61, -0.1, 7, BR);
    leaf(55, 61, 0.2, 7, OR);
    const dots = [[9, 24], [12, 40], [26, 14], [56, 18], [60, 36], [29, 40], [50, 8], [8, 12], [58, 50], [41, 46]];
    dots.forEach(([x, y], i) => {
      const v = Math.sin(t / 24 * TAU + i * 1.7);
      const yy = y - Math.round(2 * Math.sin(t / 48 * TAU + i));
      if (v > 0.6) spark(x, yy, 2, "#9fe8e0");
      else if (v > -0.2) spark(x, yy, 1, "#7cc8d8", "#e8ffff");
      else fx(x, yy, "#7cc8d8");
    });
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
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
return indian_pipe_16bit;
},
function(){
const pozole_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 3, OY = 3;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 赤い汁に大粒コーンと肉、赤かぶ・葉・ライム。湯気がゆれる
    const bob = (i) => Math.round(Math.sin(t / 24 * TAU + i * 2.1) * 0.6);
    part(() => {
      ell(34, 57, 13, 5, ["#5a2a1a", "#8a4424", "#b06030", "#d8884c"]);
    });
    part(() => {
      poly([[5, 36], [63, 36], [59, 47], [51, 55], [42, 59], [26, 59], [17, 55], [9, 47]], ["#7a3018", "#a8461e", "#cc622a", "#ee8a42"]);
      seg(9, 45, 59, 45, 1, "#f8d8a0");
      seg(13, 50, 55, 50, 1, "#f8d8a0");
      for (let x = 13; x < 57; x += 6) {
        put(x, 47, "#2e8a8a"); put(x + 1, 48, "#2e8a8a"); put(x - 1, 48, "#2e8a8a"); put(x, 49, "#2e8a8a");
      }
    });
    part(() => {
      ell(34, 35, 30, 13, "#e8a058");
      ell(34, 35, 28, 11.5, "#7a1810");
      ell(34, 36, 27, 10, "#c02818");
      ell(30, 37, 18, 6, "#d83c1e");
    });
    const corn = [[17, 34], [24, 30], [29, 39], [40, 41], [47, 33], [53, 37], [21, 40], [35, 29], [44, 27], [13, 37], [37, 36], [49, 41]];
    corn.forEach(([x, y], i) => {
      part(() => {
        ell(x, y + bob(i), 3.4, 2.8, ["#c89048", "#f0cc80", "#fff0c0", "#fffdf0"]);
        put(x + 1, y + 1 + bob(i), "#d8a050");
      }, "#6a1a10");
    });
    for (const [x, y, i] of [[30, 33, 1], [46, 37, 3], [20, 35, 5]]) {
      part(() => {
        poly([[x - 4, y - 2 + bob(i)], [x + 2, y - 3 + bob(i)], [x + 5, y + 1 + bob(i)], [x + 1, y + 4 + bob(i)], [x - 4, y + 2 + bob(i)]], ["#5a2814", "#8a4422", "#b06838", "#d89460"]);
        seg(x - 2, y + bob(i), x + 2, y + 1 + bob(i), 1, "#e8b888");
      });
    }
    for (const [x, y, i] of [[39, 31, 2], [33, 41, 4]]) {
      part(() => {
        ell(x, y + bob(i), 5.4, 3.6, "#d8285a");
        ell(x, y + bob(i), 4, 2.4, "#fff4f4");
        seg(x - 2, y + bob(i), x + 2, y + bob(i), 1, "#f8c0d0");
      });
    }
    for (const [x, y, a, i] of [[25, 35, -0.6, 0], [41, 37, 0.5, 2], [27, 27, 0.2, 4], [52, 31, -0.3, 1]]) {
      const ux = Math.cos(a) * 4.5, uy = Math.sin(a) * 4.5;
      part(() => {
        poly([[x - ux, y - uy + bob(i)], [x - uy * 0.6, y + ux * 0.5 + bob(i) - 0.5], [x + ux, y + uy + bob(i)], [x + uy * 0.6, y - ux * 0.5 + bob(i)]], ["#1c5a28", "#2e8a34", "#48b040", "#8ce060"]);
      }, "#123a1c");
    }
    part(() => {
      poly([[50, 22], [62, 27], [60, 33], [54, 35], [49, 31]], ["#2c6a18", "#4a9a24", "#72c434", "#b0e860"]);
      poly([[50, 24], [59, 28], [56, 32], [51, 30]], "#e4f8a0");
      seg(51, 25, 55, 31, 1, "#a8d850");
      seg(51, 27, 58, 29, 1, "#a8d850");
    });
    for (let k = 0; k < 3; k++) {
      const bx = 17 + k * 14 + (k === 2 ? -1 : 0);
      for (let j = 0; j < 16; j++) {
        const rise = (j + t / 2 + k * 3) % 24;
        const y = 24 - j;
        if (y < 5 || (rise > 17 && rise < 22)) continue;
        const x = bx + Math.round(2.6 * Math.sin((j / 3.2) - t / 48 * TAU * 2 + k * 2));
        fx(x, y, "#c4d0e8");
        if (j < 11) fx(x + 1, y, "#eef4ff");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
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
return pozole_16bit;
},
function(){
const bowerbird_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 2, OY = 2;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 青い小物を並べるニワシドリ。一つくわえて首を振る
    const nod = Math.round(Math.sin(t / 24 * TAU) * 1.5);
    const turn = Math.round(Math.sin(t / 12 * TAU) * (t >= 24 ? 1.6 : 0));
    const TW = ["#6a3c1c", "#9a6030", "#c48a4a"];
    // あずまや
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 6 + i * 1.6;
        trail([[x, 56], [x - 2 + i * 0.5, 34], [x + 2 + i * 0.9, 18 - (i % 3) * 3]], 1, TW[i % 3]);
        trail([[x + 1, 56], [x - 1 + i * 0.5, 34], [x + 3 + i * 0.9, 18 - (i % 3) * 3]], 1, TW[(i + 1) % 3]);
      }
    }, "#3a1c14");
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 61 - i * 1.5;
        trail([[x, 55], [x + 1, 30], [x - 5 - i, 14 + (i % 3) * 3]], 1.4, TW[(i + 1) % 3]);
      }
    }, "#3a1c14");
    part(() => {
      box(4, 56, 60, 7, ["#5a3a20", "#8a6030", "#b08440", "#d8b060"]);
      for (let x = 6; x < 62; x += 4) seg(x, 58 + (x % 3), x + 3, 57 + (x % 5), 1, "#e8c878");
    });
    // 尾
    part(() => {
      poly([[24, 40], [30, 45], [15, 55], [11, 52]], ["#0c1038", "#161e58", "#22307c", "#4860b8"]);
    });
    // 脚
    part(() => {
      for (const x of [31, 39]) {
        seg(x, 49, x, 56, 2, "#c89048");
        seg(x - 2, 56, x + 3, 56, 1.4, "#c89048");
      }
    });
    // 胴
    part(() => {
      ell(34, 41, 13, 10.5, ["#0c1038", "#161e5c", "#223484", "#3854b4", "#7ca4f0"]);
    });
    part(() => {
      poly([[24, 36], [35, 37], [40, 43], [30, 49], [20, 50]], ["#0c1038", "#182462", "#28408e", "#5878d0"]);
      seg(27, 40, 34, 43, 1, "#7ca4f0");
      seg(25, 44, 30, 46, 1, "#5878d0");
    });
    const hx = 43 + turn, hy = 27 + nod;
    part(() => {
      seg(39, 37, hx, hy + 2, 10, "#1c2a70");
      ell(hx, hy, 8.5, 8, ["#0c1038", "#1a2464", "#283c8e", "#4664c4", "#a0c4ff"]);
    });
    seg(hx - 4, hy - 5, hx, hy - 6, 1, "#b8d8ff");
    part(() => {
      poly([[hx + 6, hy - 2], [hx + 15, hy + 2], [hx + 6, hy + 4]], ["#8890a8", "#b8bcd0", "#dce0ec", "#ffffff"]);
    });
    part(() => {
      ell(hx + 2, hy - 1, 2.6, 2.6, "#c070f0");
      rect(hx + 2, hy - 2, 2, 3, "#180c30");
      put(hx + 2, hy - 2, "#ffffff");
    });
    const BL = ["#0c5a9c", "#1888d8", "#30b4f8", "#b0f0ff"];
    // くわえた青いふた
    part(() => {
      ell(hx + 14, hy + 5, 3.4, 3.4, BL);
      ell(hx + 14, hy + 5, 1.4, 1.4, "#0c5a9c");
    });
    // 地面の青い小物
    part(() => ell(10, 57, 3.2, 3, BL));
    part(() => { poly([[16, 60], [22, 54], [26, 54], [23, 58]], BL); seg(16, 60, 24, 55, 1, "#e0f8ff"); });
    part(() => box(29, 58, 7, 4, BL));
    part(() => { ell(43, 59, 3.8, 2.6, BL); ell(43, 59, 1.6, 1, "#084070"); });
    part(() => seg(49, 60, 55, 56, 2.4, "#30b4f8"));
    part(() => ell(59, 59, 2.8, 2.8, BL));
    if (t % 24 < 8) spark(9, 55, 1, "#90e0ff");
    if ((t + 12) % 24 < 8) spark(58, 57, 1, "#90e0ff");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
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
return bowerbird_16bit;
}
]);
