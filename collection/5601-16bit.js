window.pixelBatch("5601-16bit",[
function(){
const mole_poblano_16bit = (() => {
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
    // 彩色皿
    ell(34, 47, 29, 15, "stuvv");
    ell(34, 47, 26, 13, "ABCD");
    ell(34, 46.5, 22.5, 10.8, "tuvv");
    for (let k = 0; k < 18; k++) {
      const a = k * TAU / 18;
      const x = 34 + Math.cos(a) * 24.4, y = 46.8 + Math.sin(a) * 12;
      rect(Math.round(x), Math.round(y), 2, 1, k % 2 ? "o" : "i");
    }
    // ソース溜まり
    ell(31, 47, 19, 8.5, "112");
    // 鶏の骨
    part(() => {
      seg(19, 43, 11, 37, 2.2, 1.8, "u");
      ell(9.5, 37.5, 2.6, 2.6, "tuv");
      ell(12, 34.5, 2.6, 2.6, "tuvW");
    });
    // 鶏肉
    part(() => {
      ell(27, 42, 12, 9, "11233");
      ell(39, 44, 10, 7.5, "11233");
      seg(19, 42, 14, 39, 4.5, 2.5, "2");
      seg(22, 37, 28, 35, 1, 1, "4");
      rect(24, 35, 3, 1, "5");
      seg(36, 40, 41, 39, 0.8, 0.8, "4");
      dot(20, 40, "3"); dot(21, 39, "4");
      seg(30, 47, 37, 49, 0.7, 0.7, "x");
    }, "x");
    // 白ごま
    [[23, 39], [29, 41], [34, 37], [32, 46], [39, 43], [44, 46], [26, 46], [41, 40], [18, 45], [47, 44]].forEach((q, i) => {
      rect(q[0], q[1], i % 3 ? 2 : 1, 1, i % 4 ? "v" : "p");
    });
    // 彩り（香草と唐辛子）
    part(() => { ell(50, 46, 4, 2.4, "789"); ell(52, 49, 3, 2, "678"); });
    part(() => { seg(46, 52, 54, 52.5, 1.6, 0.6, "c"); dot(48, 51, "e"); dot(45, 51, "7"); });
    // 匙
    const bob = Math.round(Math.sin(t));
    part(() => {
      seg(46, 20 + bob, 58, 9 + bob, 1.5, 2.2, cyl(48, 58, "345"));
      ell(43, 22 + bob, 7, 4.8, "2345");
      ell(42.5, 21.5 + bob, 5, 2.8, "1123");
      rect(39, 20 + bob, 2, 1, "4");
    });
    // 垂れるソース
    const k = f % 24;
    const len = Math.min(9, k);
    seg(39, 25 + bob, 39, 25 + bob + len * 0.7, 1.4, 0.9, "2");
    if (k > 8) {
      const y = 31 + (k - 8) * (k - 8) * 0.07;
      if (y < 37) { ell(39, y + 1, 1.6, 2, "223"); glint(38, y, "5"); }
      else { glint(36, 36, "4"); glint(42, 36, "4"); glint(39, 34, "3"); }
    }
    // 湯気
    for (let s = 0; s < 2; s++) {
      for (let j = 0; j < 9; j++) {
        if ((j + Math.floor(f / 3) + s * 2) % 6 > 3) continue;
        glint(17 + s * 11 + Math.sin(j * 0.8 - t * 2 + s * 2) * 2, 30 - j - s * 3, j > 5 ? "N" : "M");
      }
    }
    sparkle(14, 49, f % 24 < 6 ? 1 : 0, "W");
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
return mole_poblano_16bit;
},
function(){
const hot_rollers_16bit = (() => {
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
    const hot = Math.floor(f / 8);
    // 台座
    part(() => {
      poly([[10, 42], [57, 42], [61, 50], [6, 50]], vg(42, 50, "tuv"));
      rect(6, 50, 56, 10, vg(50, 60, "RRSS"));
      rect(8, 60, 52, 2, "Q");
      rect(6, 50, 56, 1, "v");
      rect(6, 57, 56, 1, "Q");
      rect(10, 62, 6, 2, "J"); rect(52, 62, 6, 2, "J");
    });
    part(() => { ell(52, 54, 3, 3, "nop"); dot(52, 54, f % 12 < 6 ? "e" : "a"); });
    rect(12, 53, 14, 2, "J");
    for (let i = 0; i < 6; i++) rect(30 + i * 3, 53, 2, 2, i <= hot ? (i === hot ? "p" : "i") : "L");

    function roller(x, y, h, on) {
      const body = on ? "abcde" : "PQRRS";
      part(() => {
        // 金の芯
        rect(x - 2, y + h, 5, 3, cyl(x - 2, x + 2, "mnop"));
        rect(x - 5, y, 11, h, cyl(x - 5, x + 5, body));
        ell(x, y + h - 0.5, 5.4, 1.8, cyl(x - 5, x + 5, body));
        for (let yy = y + 2; yy < y + h - 1; yy += 3) {
          for (let xx = x - 4; xx <= x + 4; xx += 3) dot(xx, yy + ((xx - x) % 2 ? 1 : 0), on ? "k" : "v");
        }
        ell(x, y, 5.4, 2.6, on ? "cde" : "RSS");
        ell(x, y, 3, 1.4, "mn");
        rect(x - 1, y - 3, 3, 3, cyl(x - 1, x + 1, "nop"));
        ell(x, y - 3, 1.7, 1.2, "pv");
      });
    }
    const xs = [[14, 24, 17], [27, 21, 18], [41, 21, 18], [54, 24, 17], [20, 34, 15], [34, 33, 16]];
    const order = [0, 1, 2, 3, 4, 5];
    order.forEach(i => roller(xs[i][0], xs[i][1], xs[i][2], i === hot));
    // 空いた金の芯
    part(() => {
      ell(48, 47, 5, 2, "mno");
      rect(46, 34, 4, 13, cyl(46, 49, "mnopv"));
      ell(48, 34, 2, 1.5, "pv");
    });
    // 湯気
    const q = xs[hot], k = f % 8;
    for (let s = -1; s <= 1; s++) {
      for (let j = 0; j < 8; j++) {
        const y = q[1] - 6 - j - (s ? 0 : 2) - Math.floor(k / 3);
        if ((j + k) % 7 === 6) continue;
        glint(q[0] + s * 4 + Math.round(Math.sin(j * 0.9 - f * 0.8 + s) * 1.3), y, j < 3 ? "M" : "N");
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
return hot_rollers_16bit;
},
function(){
const brush_rest_16bit = (() => {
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
    const k = f % 24;
    const flip = k >= 16 ? Math.round(Math.sin((k - 16) * Math.PI / 8) * 5) : 0;
    // 敷板
    part(() => {
      rect(8, 55, 52, 4, vg(55, 59, "234"));
      rect(8, 55, 52, 1, "5");
      rect(11, 59, 5, 2, "1"); rect(52, 59, 5, 2, "1");
    });
    // 尾びれ
    part(() => {
      poly([[20, 46], [6, 32 - flip], [9, 43 - flip], [6, 52 - flip], [20, 52]], vg(32 - flip, 52 - flip, "lqr"));
      line(10, 36 - flip, 18, 47, "l");
      line(10, 49 - flip, 18, 50, "l");
    });
    // 魚形の胴
    part(() => {
      ell(37, 47, 21, 9, "llqqrw");
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const x = 25 + i * 6 + j * 3, y = 47 + j * 4;
          line(x, y - 2, x + 2, y, "l"); line(x + 2, y, x, y + 2, "l");
        }
      }
      line(45, 41, 43, 46, "l"); line(43, 46, 45, 52, "l");
      rect(28, 41, 8, 1, "w"); rect(30, 40, 4, 1, "W");
    });
    part(() => { poly([[30, 52], [38, 53], [34, 58]], "q"); });
    // 目と口
    ell(51, 45, 2.6, 2.6, "v");
    ell(51.5, 45, 1.4, 1.6, "x");
    dot(51, 44, "W");
    line(54, 49, 57, 48, "6");
    // 背の窪み
    ell(34, 39.5, 6, 2, "ll");
    // 筆の軸
    part(() => {
      seg(12, 20, 41, 37, 2.4, 2.4, (lx, ly) => (ly - (20 + (lx - 12) * 0.586)) < -0.4 ? "5" : (ly - (20 + (lx - 12) * 0.586)) > 1.2 ? "3" : "4");
      seg(20, 24, 21, 25, 2.6, 2.6, "3");
      seg(32, 31, 33, 32, 2.6, 2.6, "3");
      seg(10, 19, 12, 20, 2.6, 2.6, "a");
      line(9, 18, 7, 14, "c"); line(7, 14, 10, 11, "c"); line(10, 11, 12, 15, "c"); line(12, 15, 11, 18, "c");
    });
    // 口金と穂先
    part(() => { seg(40, 36.5, 45, 39.5, 3.2, 3.2, "v"); seg(41, 39, 45, 41.5, 0.8, 0.8, "s"); });
    part(() => {
      seg(46, 40, 50, 42, 3.6, 3, "y");
      seg(50, 42, 59, 45, 3, 0.4, "y");
      line(47, 39, 54, 42, "z"); line(48, 38, 51, 39, "L");
    });
    // 墨の滴
    if (k < 15) {
      const r = 0.8 + k * 0.14;
      ell(58, 46 + r, r, r * 1.2, "y");
      glint(57, 46 + r - 1, "M");
    } else if (k < 20) {
      const y = 49 + (k - 15) * (k - 15) * 0.6;
      part(() => ell(59, Math.min(y, 60), 2, 2.5, "xy"));
    } else {
      const w = k - 19;
      ell(59, 58, 2 + w, 1.4, "xy");
      glint(56 - w, 55 - w, "y"); glint(62 + Math.min(w, 2), 55 - w, "y");
    }
    if (k >= 17) { glint(5, 27 - flip, "D"); glint(8, 25 - flip, "D"); glint(4, 30 - flip, "C"); }
    sparkle(24, 43, f % 48 < 8 ? 2 : 0, "W", "w");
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
return brush_rest_16bit;
},
function(){
const kilometer_post_16bit = (() => {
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
    // 地面
    part(() => {
      ell(34, 59, 27, 6, "1234");
      ell(34, 57, 26, 4, "6789");
    });
    // 白い角柱
    part(() => {
      rect(23, 29, 16, 28, vg(20, 80, "tuvv"));
      rect(39, 29, 7, 25, "s");
      poly([[39, 54], [46, 54], [39, 57]], "s");
      poly([[23, 29], [30, 25], [46, 25], [39, 29]], "v");
      poly([[39, 29], [46, 25], [46, 29], [39, 33]], "t");
      rect(23, 33, 16, 6, vg(33, 39, "bcd"));
      rect(39, 33, 7, 6, "a");
      rect(23, 33, 16, 1, "e");
      rect(39, 29, 1, 28, "s");
      rect(24, 30, 2, 2, "W"); rect(24, 40, 2, 15, "v");
    });
    // 矢印の印
    poly([[26, 46], [31, 46], [31, 43], [37, 48], [31, 53], [31, 50], [26, 50]], "c");
    line(27, 46, 31, 46, "e"); line(32, 44, 36, 48, "e");
    dot(29, 56, "s"); dot(36, 42, "s");
    // 草
    const sw = Math.round(Math.sin(t * 2));
    [[13, 57, 8], [18, 60, 6], [21, 57, 5], [45, 58, 7], [51, 56, 10], [56, 59, 6]].forEach((q, i) => {
      part(() => {
        seg(q[0], q[1], q[0] - 3 + sw, q[1] - q[2] + 2, 1.5, 0.3, "8");
        seg(q[0], q[1], q[0] + sw, q[1] - q[2], 1.5, 0.3, "9");
        seg(q[0], q[1], q[0] + 3 + sw, q[1] - q[2] + 3, 1.5, 0.3, "7");
      }, "6");
    });
    part(() => { ell(52 + sw, 46, 2.5, 2.5, "opv"); dot(52 + sw, 46, "i"); });
    // 小鳥
    const flap = f >= 30 && f < 46;
    const hop = flap ? -Math.round(Math.sin((f - 30) * Math.PI / 16) * 4) : 0;
    const tilt = f >= 8 && f < 22 ? 0.35 : 0;
    line(31, 24 + hop, 31, 27 + hop, "h"); line(37, 24 + hop, 37, 27 + hop, "h");
    dot(32, 27 + hop, "h"); dot(38, 27 + hop, "h");
    part(() => { poly([[26, 18 + hop], [17, 13 + hop], [18, 19 + hop], [27, 23 + hop]], vg(13 + hop, 23 + hop, "ABC")); });
    part(() => {
      ell(32, 20 + hop, 9, 6, "ABCD");
      ell(35, 22 + hop, 6, 3.8, "tuv");
    });
    part(() => {
      xf(tilt, 38, 18 + hop);
      ell(39, 14 + hop, 6, 5.6, "BCDE");
      ell(41, 16 + hop, 3.6, 2.6, "uvW");
      poly([[44, 12 + hop], [51, 15 + hop], [44, 17 + hop]], "j");
      line(45, 15 + hop, 49, 15 + hop, "h");
      rect(40, 12 + hop, 2, 3, "x"); dot(40, 12 + hop, "W");
      dot(43, 16 + hop, "R");
      xf();
    });
    const wy = flap ? (Math.floor(f / 2) % 2 ? -9 : 4) : 2;
    part(() => {
      poly([[34, 18 + hop], [24, 18 + hop + wy], [22, 22 + hop + wy * 0.6], [33, 24 + hop]], "B");
      line(25, 20 + hop + wy, 32, 20 + hop, "D");
      line(26, 22 + hop + Math.round(wy * 0.5), 32, 22 + hop, "A");
    });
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
return kilometer_post_16bit;
},
function(){
const nurarihyon_16bit = (() => {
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
    const sip = f >= 6 && f < 20;
    const lift = f >= 4 && f < 22 ? Math.min(6, Math.min(f - 3, 22 - f) * 2) : 0;
    const br = Math.sin(t) > 0.3 ? 1 : 0;
    // 座布団
    part(() => { ell(36, 58, 24, 5, "PQR"); rect(13, 58, 3, 3, "o"); rect(56, 58, 3, 3, "o"); });
    // 羽織と着物
    part(() => {
      poly([[29, 33 + br], [46, 33 + br], [56, 44], [59, 58], [15, 58], [19, 44]], cyl(15, 59, "AABBC"));
      poly([[33, 34], [43, 34], [40, 52], [37, 52]], "t");
      poly([[35, 34], [41, 34], [38, 46]], "u");
      line(33, 34, 37, 56, "o"); line(43, 34, 40, 56, "o");
      rect(31, 51, 14, 3, "3"); rect(31, 51, 14, 1, "4");
      for (const q of [[22, 48], [52, 49], [25, 54]]) { ell(q[0], q[1], 2.4, 2.4, "u"); dot(q[0], q[1], "A"); }
      line(27, 40, 22, 55, "A"); line(50, 40, 54, 55, "A");
    });
    // 後ろに突き出た長い頭
    part(() => {
      ell(20, 17, 14, 9.5, "TUVVX");
      seg(22, 17, 37, 22, 9.5, 9, "V");
      ell(19, 14, 9, 4.5, "VXX");
      line(24, 12, 30, 15, "U"); line(14, 22, 22, 24, "U");
      dot(14, 13, "v"); dot(15, 12, "v"); dot(17, 11, "v");
    });
    // 顔
    part(() => {
      ell(40, 24, 10, 10.5, "UVVXX");
    });
    seg(24, 25, 31, 29, 1.5, 1.5, "O");
    seg(29, 27, 31, 34, 2, 0.8, "N");
    part(() => { ell(31.5, 26, 2.6, 3.4, "UVX"); dot(32, 26, "T"); dot(32, 27, "T"); });
    // 眉と目（にやり）
    seg(36, 19, 41, 20, 1.2, 0.8, "O"); seg(46, 20, 50, 18, 0.8, 1.2, "O");
    line(37, 23, 39, 22, "x"); line(39, 22, 41, 23, "x");
    line(46, 23, 48, 22, "x"); line(48, 22, 49, 23, "x");
    line(36, 16, 42, 15, "U"); line(38, 13, 43, 13, "U");
    seg(44, 23, 45, 26, 0.8, 1.3, "U");
    line(38, 29, 41, 31, "1"); line(41, 31, 45, 30, "1"); line(45, 30, 47, 28, "1");
    line(41, 30, 44, 30, "v");
    dot(37, 27, "R"); dot(38, 27, "R"); dot(48, 27, "R");
    // 袖と湯呑み
    const cy = 46 - lift * 2.4, cx = 45;
    part(() => {
      seg(22, 43, cx - 6, cy + 5, 5, 4, "B");
      seg(54, 43, cx + 7, cy + 5, 5, 4, "A");
    });
    part(() => {
      rect(cx - 5, cy, 11, 10, cyl(cx - 5, cx + 5, "Glqrw"));
      ell(cx, cy, 5.3, 1.8, "w");
      ell(cx, cy, 3.6, 1, "7");
      rect(cx - 5, cy + 6, 11, 1, "A");
      rect(cx - 4, cy + 10, 9, 1, "l");
    });
    part(() => { ell(cx - 5.5, cy + 7, 3, 2.6, "UVX"); });
    part(() => { ell(cx + 6, cy + 7, 3, 2.6, "UVX"); });
    if (!sip) {
      for (let s = 0; s < 2; s++) {
        for (let j = 0; j < 7; j++) {
          if ((j + Math.floor(f / 3)) % 5 === 4) continue;
          glint(52 + s * 4 + Math.sin(j + t * 3 + s * 2) * 1.2, cy - 2 - j, "N");
        }
      }
    }
    // 姿が薄れる
    if (f >= 30 && f < 46) FADE = Math.sin((f - 30) * Math.PI / 16) * 0.62;
    if (f >= 28) { sparkle(57, 16, f % 8 < 4 ? 2 : 1, "g", "f"); sparkle(10, 38, f % 8 < 4 ? 1 : 2, "g", "f"); }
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
return nurarihyon_16bit;
},
function(){
const engine_driver_16bit = (() => {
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
    const pull = f % 24 >= 8 && f % 24 < 19;
    const d = pull ? 3 : 0;
    // 運転台の外板
    part(() => {
      rect(6, 14, 42, 49, cyl(6, 47, "xyzz"));
      rect(4, 10, 46, 5, vg(10, 15, "abc"));
      rect(11, 19, 32, 29, "1");
      rect(13, 21, 28, 27, "x");
    });
    for (let x = 9; x <= 45; x += 6) { dot(x, 17, "M"); dot(x, 60, "M"); }
    for (let y = 22; y <= 58; y += 7) { dot(8, y, "M"); dot(45, y, "M"); }
    rect(10, 55, 34, 2, "n"); rect(10, 55, 34, 1, "p");
    // 汽笛
    part(() => {
      rect(55, 18, 6, 9, cyl(55, 60, "mnopv"));
      rect(54, 16, 8, 3, cyl(54, 61, "nop"));
      ell(58, 15, 2, 1.8, "nop");
      rect(56, 27, 4, 4, "n");
      rect(46, 30, 15, 3, vg(30, 33, "LMN"));
    });
    // 身を乗り出す機関士
    const lean = Math.round(Math.sin(t));
    part(() => {
      poly([[17 + lean, 40], [35 + lean, 39], [42, 50], [39, 53], [13, 53], [15, 45]], cyl(14, 42, "ABCC"));
      line(22, 44, 22, 52, "A"); line(34, 44, 35, 52, "A");
      dot(24, 47, "o"); dot(24, 50, "o");
    });
    part(() => {
      poly([[19 + lean, 39], [36 + lean, 38], [31 + lean, 47], [27 + lean, 43]], "c");
      line(20 + lean, 39, 35 + lean, 39, "e");
      dot(26 + lean, 40, "v"); dot(31 + lean, 41, "v");
      poly([[20 + lean, 39], [13 + lean, 43], [19 + lean, 44]], "b");
    });
    part(() => {
      ell(29 + lean, 31, 10, 9.5, "TUVVX");
      ell(20 + lean, 32, 2.5, 3, "UV");
    });
    rect(33 + lean, 29, 2, 3, "x"); rect(39 + lean, 29, 1, 3, "x");
    dot(33 + lean, 29, "W");
    line(32 + lean, 27, 35 + lean, 26, "2"); line(38 + lean, 26, 40 + lean, 27, "2");
    ell(38 + lean, 33, 1.8, 1.6, "U");
    seg(31 + lean, 36, 37 + lean, 35, 1.8, 1.2, "2"); seg(37 + lean, 35, 41 + lean, 36, 1.2, 1, "2");
    if (pull) rect(35 + lean, 37, 3, 2, "a"); else line(34 + lean, 38, 37 + lean, 38, "T");
    dot(31 + lean, 33, "R"); dot(30 + lean, 33, "R");
    // 縞の帽子
    part(() => {
      const stripe = (lx) => Math.floor((lx - lean) / 3) % 2 ? "B" : "O";
      ell(28 + lean, 20, 11, 6.5, stripe);
      rect(19 + lean, 22, 20, 3, stripe);
      rect(19 + lean, 24, 20, 2, "A");
      poly([[35 + lean, 24], [45 + lean, 25], [45 + lean, 27], [36 + lean, 27]], "y");
      ell(33 + lean, 22, 2, 2, "nop");
    });
    // 紐を引く腕
    const hx = 51, hy = 39 + d;
    line(56, 31, hx + 2, hy - 2 , "u");
    line(hx + 2, hy - 2, hx + 1, hy + 6, "u");
    rect(hx, hy + 6, 3, 4, "c");
    part(() => {
      seg(33 + lean, 43, 42, 49 + d * 0.5, 3.8, 3.4, "C");
      seg(42, 49 + d * 0.5, hx, hy + 2, 3.4, 2.6, "B");
    });
    part(() => { ell(hx + 1, hy + 1, 3.2, 3.2, "UVX"); line(hx, hy + 1, hx + 3, hy + 1, "T"); });
    // 白い蒸気
    if (pull) {
      const k = f % 24 - 8;
      part(() => {
        ell(57, 11 - k * 0.3, 2.5 + Math.min(k, 4) * 0.5, 2.5 + Math.min(k, 3) * 0.4, "NOvW");
        if (k > 2) ell(51 - k * 0.6, 8 - Math.min(k, 6) * 0.2, 2 + k * 0.25, 2 + k * 0.2, "NOvW");
        if (k > 5) ell(43 - k * 0.8, 6, 3, 2.4, "NOvW");
      }, "M");
      glint(62, 9, "p"); glint(63, 13, "p");
    } else {
      const k = (f + 5) % 24;
      if (k < 12) part(() => ell(56 - k * 0.8, 10 - k * 0.3, 2.8 - k * 0.15, 2.4 - k * 0.12, "NOv"), "M");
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
return engine_driver_16bit;
},
function(){
const shepherd_crook_16bit = (() => {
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
    const tilt = 0.09 * Math.sin(t * 2);
    const swing = 0.55 * Math.sin(t * 2 - 1.2) + 0.15 * Math.sin(t * 4);
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const world = (x, y) => [28 + (x - 28) * co - (y - 58) * si, 58 + (x - 28) * si + (y - 58) * co];
    const wood = (lx, ly, x, y) => "4";
    xf(tilt, 28, 58);
    part(() => {
      const pts = [[28, 60], [28, 44], [27, 30], [28, 19], [30, 12], [35, 8], [42, 8], [48, 11], [51, 17], [50, 23], [46, 26], [42, 24], [41, 20], [43, 18]];
      for (let i = 0; i < pts.length - 1; i++) {
        const r = i < 9 ? 3 : 3 - (i - 8) * 0.3;
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, i < 8 ? 3 : r - 0.3, "3");
      }
      for (let i = 0; i < pts.length - 2; i++) {
        line(pts[i][0] - 1, pts[i][1] - (i > 3 && i < 9 ? 1 : 0), pts[i + 1][0] - 1, pts[i + 1][1] - (i > 3 && i < 9 ? 1 : 0), "5");
        if (i < 9) line(pts[i][0] + 1, pts[i][1] + (i > 3 ? 1 : 0), pts[i + 1][0] + 1, pts[i + 1][1] + (i > 3 ? 1 : 0), "2");
      }
      dot(28, 49, "1"); dot(29, 50, "1"); dot(27, 36, "1");
      ell(28, 60, 3.4, 1.8, "12");
    });
    // 握りの革紐
    part(() => {
      rect(24, 27, 8, 10, cyl(24, 31, "12233"));
      for (let y = 28; y < 36; y += 3) line(24, y + 2, 31, y, "4");
    });
    part(() => { rect(24, 20, 8, 3, cyl(24, 31, "abcd")); });
    xf();
    // 鈴と革紐
    const a = world(31, 22);
    const bx = a[0] + 12 + Math.sin(swing) * 7, by = a[1] + 6 + Math.cos(swing) * 8;
    part(() => {
      seg(a[0], a[1], a[0] + 6, a[1] + 3, 1.2, 1.2, "c");
      seg(a[0] + 6, a[1] + 3, bx, by, 0.9, 0.9, "c");
      seg(a[0], a[1] + 1, a[0] + 4 + Math.sin(swing) * 6, a[1] + 14, 0.9, 0.5, "b");
    });
    xf(-swing * 0.7, bx, by);
    part(() => {
      ell(bx, by + 2, 2.4, 2.2, "nop");
      poly([[bx - 3, by + 3], [bx + 3, by + 3], [bx + 5, by + 11], [bx - 5, by + 11]], cyl(bx - 5, bx + 5, "mnoopv"));
      rect(Math.round(bx) - 6, Math.round(by) + 10, 13, 3, cyl(bx - 6, bx + 6, "mnop"));
      rect(Math.round(bx) - 3, Math.round(by) + 7, 7, 1, "m");
    });
    part(() => { ell(bx - swing * 3, by + 15, 2, 2, "mno"); });
    xf();
    // ちりんの波紋
    if (Math.abs(Math.sin(t * 2 - 1.2)) > 0.75) {
      const s = Math.sin(t * 2 - 1.2) > 0 ? 1 : -1;
      for (let r = 9; r <= 12; r += 3) {
        for (let j = -3; j <= 3; j++) glint(bx + s * (r - Math.abs(j) * 0.5), by + 9 + j, r > 9 ? "C" : "o");
      }
    }
    sparkle(bx - 2, by + 5, f % 24 < 6 ? 2 : 0, "W", "p");
    // 足元の草
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 14 + i * 3.5;
        seg(x, 63, x + (i % 3 - 1) * 2 + Math.sin(t + i) * 0.8, 57 + (i % 2) * 2 + Math.abs(i - 4) * 0.4, 1.6, 0.3, i % 2 ? "8" : "9");
      }
      rect(13, 62, 31, 2, "7");
    }, "6");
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
return shepherd_crook_16bit;
},
function(){
const manakin_16bit = (() => {
  const S = 76, N = 48, TAU = Math.PI * 2, PX = 4, PY = 4;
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
    // 後ろ向きに滑り、戻るときは小さく跳ねる
    const slide = f < 36;
    const x = slide ? Math.round(8 - f * 16 / 35) : Math.round(-8 + (f - 35) * 16 / 13);
    const hop = slide ? 0 : -Math.round(Math.sin((f - 35) * Math.PI / 13) * 7);
    const step = slide ? Math.floor(f / 4) % 2 : 0;
    const snap = (f >= 14 && f < 18) || (f >= 30 && f < 34);
    const bob = slide && step ? 1 : 0;
    // 枝
    part(() => {
      seg(6, 54, 62, 52, 4, 3, vg(49, 58, "12345"));
      seg(16, 56, 11, 62, 2, 1, "2");
      line(12, 53, 24, 53, "2"); line(34, 55, 50, 53, "2"); line(10, 51, 20, 51, "5");
      ell(44, 54, 2, 1.4, "12");
    });
    part(() => { ell(57, 46, 5, 3, "6789"); line(53, 48, 61, 45, "6"); });
    part(() => { ell(10, 47, 4, 2.6, "6789"); seg(9, 52, 9, 49, 0.6, 0.6, "7"); });
    // 足
    const y = hop;
    const f1 = step ? -3 : 0, f2 = step ? 0 : -3;
    seg(30 + x, 43 + y, 28 + x + f1, 49 + y - (step ? 1 : 0), 1.2, 0.9, "j");
    seg(38 + x, 43 + y, 37 + x + f2, 49 + y - (step ? 0 : 1), 1.2, 0.9, "j");
    line(26 + x + f1, 50 + y - (step ? 1 : 0), 32 + x + f1, 50 + y - (step ? 1 : 0), "i");
    line(35 + x + f2, 50 + y - (step ? 0 : 1), 41 + x + f2, 50 + y - (step ? 0 : 1), "i");
    // 尾
    part(() => {
      poly([[25 + x, 34 + y], [11 + x, 36 + y], [10 + x, 42 + y], [26 + x, 42 + y]], "y");
      line(12 + x, 38 + y, 25 + x, 37 + y, "z");
    });
    if (snap) part(() => {
      poly([[30 + x, 30 + y], [19 + x, 9 + y], [26 + x, 13 + y], [33 + x, 16 + y], [36 + x, 31 + y]], "y");
      line(21 + x, 12 + y, 32 + x, 28 + y, "L"); line(27 + x, 15 + y, 34 + x, 27 + y, "z");
    });
    // 胴
    part(() => {
      ell(34 + x, 35 + y + bob, 13, 10.5, "xyyzL");
      ell(37 + x, 41 + y + bob, 7, 3.5, "yz");
    });
    // 頭
    part(() => {
      ell(43 + x, 24 + y + bob, 10, 9.5, "abcde");
      ell(45 + x, 29 + y + bob, 6, 3.6, "xyz");
      poly([[35 + x, 27 + y + bob], [40 + x, 32 + y + bob], [47 + x, 32 + y + bob], [36 + x, 34 + y + bob]], "y");
    });
    part(() => {
      poly([[51 + x, 23 + y + bob], [59 + x, 26 + y + bob], [52 + x, 29 + y + bob]], "o");
      line(52 + x, 26 + y + bob, 57 + x, 26 + y + bob, "n");
      dot(53 + x, 24 + y + bob, "p");
    });
    ell(47 + x, 23 + y + bob, 3.2, 3.2, "v");
    ell(47.5 + x, 23 + y + bob, 1.8, 2, "x");
    dot(47 + x, 22 + y + bob, "W");
    // 翼
    if (snap) {
      part(() => {
        poly([[33 + x, 33 + y], [14 + x, 16 + y], [15 + x, 25 + y], [22 + x, 33 + y], [34 + x, 40 + y]], "z");
        line(16 + x, 18 + y, 32 + x, 34 + y, "M"); line(17 + x, 25 + y, 29 + x, 36 + y, "L");
      });
      const sx = 25 + x, sy = 6 + y;
      sparkle(sx, sy + 1, f % 2 ? 2 : 3, "p", "o");
      glint(sx + 8, sy + 2, "o"); glint(sx - 8, sy + 5, "o"); glint(sx + 10, sy + 5, "o");
    } else {
      part(() => {
        poly([[28 + x, 30 + y + bob], [40 + x, 32 + y + bob], [36 + x, 40 + y + bob], [20 + x, 42 + y + bob]], "z");
        line(29 + x, 32 + y + bob, 37 + x, 33 + y + bob, "M");
        line(24 + x, 40 + y + bob, 34 + x, 37 + y + bob, "y");
      });
    }
    if (slide) {
      for (let k = 0; k < 3; k++) {
        const len = 3 + (f + k * 3) % 4;
        for (let j = 0; j < len; j++) glint(50 + x + 5 + j, 35 + k * 4, "M");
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
return manakin_16bit;
},
function(){
const punch_card_reader_16bit = (() => {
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
    const k = f % 16;
    const holes = (ox, oy, rows, seed, limit) => {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 6; c++) {
          if ((c * 5 + r * 3 + seed) % 7 < 3 && oy + r * 3 < limit) rect(ox + c * 3, oy + r * 3, 1, 2, "2");
        }
      }
    };
    // 本体
    part(() => {
      poly([[11, 31], [57, 31], [61, 37], [7, 37]], vg(31, 37, "NOO"));
      rect(7, 37, 55, 22, vg(37, 59, "LMMN"));
      rect(7, 37, 55, 1, "O");
      rect(10, 59, 6, 4, "J"); rect(53, 59, 6, 4, "J");
    });
    // 吸い込み口
    rect(15, 32, 30, 3, "x");
    // 吸い込まれるカード
    const cy = 10 + Math.round(k * 23 / 15);
    part(() => {
      poly([[18, cy], [39, cy], [42, cy + 3], [42, 33], [18, 33]].map(q => [q[0], Math.min(q[1], 33)]), vg(cy, cy + 22, "5kpuu"));
      holes(21, cy + 3, 6, Math.floor(f / 16), 32);
    });
    rect(14, 34, 32, 1, "J");
    // 給紙のカード束
    part(() => {
      for (let i = 0; i < 4; i++) {
        rect(48, 28 - i * 3, 14, 3, i % 2 ? "k" : "p");
        rect(48, 30 - i * 3, 14, 1, "4");
      }
      poly([[48, 19], [51, 15], [62, 15], [62, 19]], "u");
      rect(52, 16, 2, 2, "2"); rect(57, 17, 2, 1, "2"); rect(55, 16, 1, 1, "2");
    });
    part(() => { rect(46, 24, 3, 10, "M"); rect(60, 24, 3, 10, "L"); rect(46, 30, 17, 3, vg(30, 33, "MNO")); });
    // 操作パネル
    part(() => { rect(11, 41, 32, 9, "J"); rect(12, 42, 30, 7, "y"); });
    const lit = Math.floor(f / 4) % 4;
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 8;
      const on = i === lit;
      const col = ["abde", "mnop", "6789", "BCDE"][i];
      ell(x, 45, 2.6, 2.6, on ? col[3] : col[0]);
      ell(x, 45, 1.4, 1.4, on ? "W" : col[1]);
      if (on) { glint(x - 3, 45, col[2]); glint(x + 3, 45, col[2]); glint(x, 42, col[2]); glint(x, 48, col[2]); }
    }
    // 通風口とスイッチ
    for (let i = 0; i < 5; i++) rect(12, 52 + i * 2 - 1, 18, 1, "J");
    part(() => { ell(52, 46, 5, 5, "JLMNO"); seg(52, 46, 52 + Math.round(Math.cos(t) * 3), 46 + Math.round(Math.sin(t) * 3), 0.7, 0.7, "x"); });
    part(() => { rect(34, 52, 8, 4, k < 8 ? "c" : "a"); rect(34, 52, 8, 1, "e"); });
    part(() => { rect(45, 53, 13, 3, "y"); rect(46, 54, 4 + Math.round(k / 2), 1, "9"); });
    if (k > 12) sparkle(30, 30, 1, "p");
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
return punch_card_reader_16bit;
},
function(){
const barn_loft_16bit = (() => {
  const S = 74, N = 48, TAU = Math.PI * 2, PX = 1, PY = 1;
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
    // 板壁
    part(() => { poly([[5, 20], [36, 5], [66, 20], [66, 66], [5, 66]], (lx, ly) => Math.floor(lx / 6) % 2 ? "2" : "1"); });
    for (let x = 11; x < 66; x += 6) line(x, 20, x, 62, "x");
    // 窓
    part(() => { rect(43, 20, 16, 17, "4"); rect(45, 22, 12, 13, vg(22, 35, "DDEEv")); });
    rect(50, 22, 2, 13, "3"); rect(45, 28, 12, 1, "3");
    ell(54, 25, 1.8, 1.8, "p");
    // 光の帯
    poly([[45, 36], [57, 36], [38, 62], [12, 62]], (lx, ly, x, y) => (x + y) % 2 ? null : "n");
    poly([[48, 36], [54, 36], [31, 62], [19, 62]], (lx, ly, x, y) => (x + y) % 2 ? null : "o");
    // 梁と柱
    part(() => {
      seg(7, 21, 36, 7, 2.6, 2.6, "3"); seg(36, 7, 64, 21, 2.6, 2.6, "3");
      line(8, 19, 36, 6, "4"); line(36, 6, 64, 19, "4");
    });
    part(() => { rect(5, 39, 62, 4, vg(39, 43, "345")); });
    part(() => { rect(9, 19, 5, 47, cyl(9, 13, "2345")); rect(60, 19, 5, 47, cyl(60, 64, "2345")); });
    part(() => { rect(34, 10, 4, 12, cyl(34, 37, "234")); seg(36, 21, 28, 13, 1.3, 1.3, "3"); seg(36, 21, 44, 13, 1.3, 1.3, "3"); });
    dot(11, 41, "1"); dot(62, 41, "1"); dot(36, 11, "1");
    // 床
    part(() => { rect(5, 61, 62, 6, vg(61, 67, "234")); });
    for (let x = 12; x < 64; x += 11) rect(x, 62, 1, 5, "1");
    // 干し草
    part(() => {
      ell(24, 56, 15, 11, "mnoop");
      ell(42, 58, 17, 10, "mnoop");
      ell(33, 52, 10, 8, "mnopp");
      rect(15, 57, 43, 8, "n");
      rect(18, 59, 36, 4, "o");
    });
    for (let i = 0; i < 40; i++) {
      const x = 13 + (i * 17) % 44, y = 49 + (i * 11) % 15;
      line(x, y, x + (i % 2 ? 3 : -3), y + (i % 3) - 1, ["p", "m", "o", "p"][i % 4]);
    }
    // 梁の上の猫と、垂れて揺れる尾
    const s = Math.sin(t);
    part(() => {
      let px = 18, py = 37;
      for (let i = 1; i <= 8; i++) {
        const nx = 18 - Math.min(i, 3) * 1.2 + Math.sin(t - i * 0.35) * i * 0.6;
        const ny = 37 + i * 1.9;
        seg(px, py, nx, ny, 1.9, 1.8, i > 6 ? "v" : i % 3 === 0 ? "h" : "j");
        px = nx; py = ny;
      }
    });
    part(() => { ell(23, 35, 7.5, 4.5, "hijk"); line(21, 31, 20, 34, "h"); line(25, 31, 24, 33, "h"); });
    part(() => { ell(30, 32, 5, 4.4, "hijk"); poly([[26, 30], [26, 25], [30, 28]], "j"); poly([[31, 28], [35, 25], [34, 31]], "i"); });
    if (f > 38 && f < 42) { line(27, 32, 29, 32, "1"); line(32, 32, 33, 32, "1"); }
    else { rect(28, 31, 1, 2, "x"); rect(32, 31, 1, 2, "x"); }
    dot(30, 34, "R");
    ell(27, 39, 1.8, 1.2, "v"); ell(31, 39, 1.8, 1.2, "v");
    // 舞う藁くず
    for (let i = 0; i < 9; i++) {
      // 窓の光の中をゆっくり落ちる
      const p = ((f + i * 16) % 48) / 48;
      const x = 47 - p * 24 + (i * 7) % 11 - 5 + Math.sin(t * 2 + i) * 2;
      const y = 30 + p * 22 + (i % 3) * 2;
      glint(x, y, i % 2 ? "p" : "v");
      if (i % 3 === 0) glint(x + 1, y - (s > 0 ? 1 : 0), "p");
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
return barn_loft_16bit;
}
]);
