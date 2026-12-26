window.pixelBatch("5961-16bit",[
function(){
const leapfrog_16bit = (() => {
  // ぴょんと馬跳び
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ff = (f + 10) % 48, half = ff < 24 ? 0 : 1, t = ff % 24;
  const colA = half ? ["a", "c", "d", "g", "h"] : ["A", "B", "C", "f", "g"];
  const colB = half ? ["A", "B", "C", "f", "g"] : ["a", "c", "d", "g", "h"];
  let scroll = 0;
  if (t > 18) { const v = (t - 18) / 6; scroll = v * v * (3 - 2 * v) * 18; }
  if (t > 23) scroll = 18;
  // 地面
  rect(5, 61, 58, 2, "s"); rect(7, 63, 54, 1, "r");
  for (let k = 0; k < 6; k++) {
    const x = 8 + ((k * 11 - Math.round(scroll + half * 18) + 660) % 52);
    dot(x, 60, "t"); dot(x + 2, 60, "s"); dot(x + 1, 59, "t");
  }
  function head(x, y, hair, lookx) {
    part(() => ell(x, y, 8, 7.5, "MNNOO"));
    part(() => {
      shape(x - 9, y - 9, x + 9, y + 2, (px, py) => {
        const u = (px - x) / 8.6, v = (py - y + 1) / 8.4;
        if (u * u + v * v > 1) return null;
        return (py < y - 3 || (px - x) * lookx < -3) ? (py < y - 5 && px < x ? hair[1] : hair[0]) : null;
      });
      dot(x - lookx, y - 9, hair[0]); dot(x - lookx * 2, y - 10, hair[0]);
    });
    const ex = x + lookx * 3;
    rect(ex - 2, y - 1, 2, 3, "K"); rect(ex + 2, y - 1, 2, 3, "K"); dot(ex - 2, y - 1, "W"); dot(ex + 2, y - 1, "W");
    dot(ex - 3, y + 3, "Y"); dot(ex + 4, y + 3, "Y"); rect(ex, y + 4, 2, 1, "a");
  }
  // 前かがみの子
  function bent(x, c) {
    part(() => { seg(x - 7, 47, x - 9, 58, 3, 2.6, c[0]); ell(x - 8, 59, 4, 2.4, "1"); });
    part(() => { seg(x - 2, 47, x + 1, 58, 3, 2.6, c[1]); ell(x + 2, 59, 4, 2.4, "2"); });
    part(() => { seg(x - 6, 45, x + 5, 44, 6, 5.5, c[1]); line(x - 7, 40, x + 4, 39, c[2]); line(x - 6, 41, x + 3, 40, c[2]); rect(x - 10, 45, 5, 6, c[0]); });
    head(x + 10, 48, [c[3], c[4]], 1);
    part(() => { seg(x + 3, 46, x + 1, 54, 2.4, 2, "N"); ell(x + 1, 54, 2.4, 2.4, "NO"); });
  }
  // 跳ぶ子
  function jumper(x, y, c, pose) {
    x = Math.round(x); y = Math.round(y);
    if (pose === 1) {
      for (const d of [-1, 1]) {
        part(() => {
          seg(x + d * 3, y + 8, x + d * 13, y + 4, 3.2, 2.6, c[1]);
          seg(x + d * 13, y + 4, x + d * 17, y + 2, 2.2, 2.2, "N");
          ell(x + d * 18, y + 1, 2.8, 3.2, "112");
        });
      }
    } else {
      for (const d of [-1, 1]) {
        part(() => {
          seg(x + d * 3, y + 8, x + d * 6, y + 12, 3, 2.8, c[1]);
          seg(x + d * 6, y + 12, x + d * 4, y + 16, 2.2, 2.2, "N");
          ell(x + d * 4, y + 17, 3.6, 2.4, "112");
        });
      }
    }
    part(() => { ell(x, y + 3, 6, 7, [c[0], c[1], c[1], c[2], c[2]].join("")); rect(x - 5, y + 6, 11, 4, c[0]); });
    head(x + 1, y - 7, [c[3], c[4]], 1);
    for (const d of [-1, 1]) {
      part(() => {
        const ex = pose === 1 ? x + d * 6 : x + d * 9, ey = pose === 1 ? y + 12 : y + 4;
        seg(x + d * 5, y + 1, ex, ey, 2.2, 1.8, "N");
        ell(ex, ey, 2.2, 2.2, "NO");
      });
    }
  }
  const bx = 34 - scroll;
  let jx, jy, pose;
  if (t < 4) { jx = 16; jy = 43 + (t > 1 ? 2 : 0); pose = 0; }
  else if (t < 18) {
    const u = (t - 3) / 15;
    jx = 16 + 36 * u;
    jy = 43 - Math.sin(u * Math.PI) * 24;
    pose = u > 0.15 && u < 0.85 ? 1 : 0;
  } else { jx = 52 - scroll; jy = 43 + (t < 21 ? 2 : 0); pose = 0; }
  bent(bx, colA);
  if (t < 18) jumper(jx, jy, colB, pose);
  else if (t < 21) jumper(jx, jy, colB, pose);
  else bent(jx - 0, colB);
  if (t >= 18 && t < 21) { for (const d of [-1, 1]) { gl(jx + d * 11, 59, "3"); gl(jx + d * 13, 57, "3"); gl(jx + d * 10, 56, "4"); } }
  if (t >= 6 && t < 12) { gl(jx - 15, jy + 10, "3"); gl(jx - 16, jy + 11, "3"); gl(jx - 13, jy + 13, "3"); gl(jx - 14, jy + 14, "3"); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leapfrog_16bit;
},
function(){
const speech_lectern_16bit = (() => {
  // 表彰式の演台
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  // 台座と胴
  part(() => { rect(13, 56, 44, 4, (x, y) => y === 56 ? "i" : "h"); rect(10, 60, 50, 4, (x, y) => y === 60 ? "h" : "g"); });
  part(() => {
    poly([[16, 32], [54, 32], [50, 56], [20, 56]], (x, y) => {
      if (x < 22) return "i";
      if (x > 47) return "g";
      return (x * 7 + (y >> 2)) % 13 === 0 ? "g" : "h";
    });
    line(22, 36, 24, 52, "g"); line(48, 36, 46, 52, "i"); line(23, 36, 47, 36, "g"); line(25, 52, 45, 52, "i");
  });
  // 金の飾り
  part(() => {
    ell(35, 44, 6, 6, "mnnoop");
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * 0.15 + k * Math.PI * 0.117;
      for (const d of [-1, 1]) ell(35 + d * Math.sin(a) * 9.5, 44 + Math.cos(a) * 8, 1.7, 1.7, "nop");
    }
  });
  poly([[35, 39], [36.5, 43], [40, 43], [37.5, 46], [39, 50], [35, 47], [31, 50], [32.5, 46], [30, 43], [33.5, 43]], "p");
  line(35, 40, 35, 44, "W");
  // 天板
  part(() => {
    poly([[13, 25], [57, 25], [60, 33], [10, 33]], (x, y) => y < 27 ? "j" : y < 31 ? "i" : "h");
    rect(10, 31, 51, 2, "o"); rect(10, 33, 51, 1, "n");
  });
  // マイク
  part(() => {
    rect(39, 23, 8, 4, "1");
    seg(43, 24, 43, 16, 0.8, 0.8, "3"); seg(43, 16, 39, 11, 0.8, 0.8, "3"); seg(39, 11, 33, 10, 0.8, 0.8, "3");
  });
  part(() => { ell(30, 10, 4.5, 3.8, "1123"); dot(29, 9, "4"); dot(31, 11, "K"); dot(29, 12, "K"); rect(34, 8, 2, 5, "o"); });
  // 花
  part(() => {
    for (const [x, y, dx, dy] of [[17, 22, -10, -5], [18, 19, -7, -11], [20, 20, 1, -12], [21, 22, 9, -7]]) {
      seg(x, y, x + dx * 0.9, y + dy * 0.9, 2.6, 0.6, (px, py) => px + py > x + y + dx ? "r" : "s");
    }
  });
  function flower(x, y, c1, c2) {
    x += Math.round(Math.sin(ph * 2 + y) * 0.6);
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 0.4 - Math.PI / 2;
        ell(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.4, 2.4, c1);
      }
      ell(x, y, 1.8, 1.8, c2);
    });
  }
  flower(14, 18, "bcde", "o"); flower(22, 14, "vxWW", "o"); flower(24, 21, "XYZ", "p"); flower(17, 24, "XYZ", "o");
  part(() => { poly([[12, 24], [27, 24], [25, 29], [14, 29]], (x, y) => y < 26 ? "D" : x < 18 ? "C" : "B"); dot(15, 26, "W"); });
  // 照明の光
  for (let k = 0; k < 22; k++) {
    const u = ((k * 3 + f / 2) % 22) / 22;
    for (const [x, y] of [[57 - u * 30, 2 + u * 4], [63 - u * 7, 2 + u * 21]]) {
      if (!get(Math.round(x), Math.round(y)) && k % 2 === 0) gl(x, y, u < 0.5 ? "o" : "p");
    }
  }
  part(() => { poly([[53, 1], [62, 0], [66, 7], [58, 10]], (x, y) => x + y < 64 ? "2" : "1"); });
  poly([[55, 7], [60, 4], [64, 9], [59, 11]], Math.sin(ph * 4) > 0 ? "p" : "o");
  for (let k = 0; k < 9; k++) {
    const x = 36 + (k * 7) % 25, y = 4 + (k * 11 + f) % 22;
    if (!get(x, y) && (k + (f >> 2)) % 3 === 0) gl(x, y, "o");
  }
  // 天板の照り返しとマイクの輝き
  const s = 4 + (f * 2) % 100;
  tint((x, y, c) => {
    if (y >= 25 && y < 31 && x - y * 0.5 > s - 14 && x - y * 0.5 < s - 9) return { i: "j", j: "x", h: "i" }[c];
  });
  const u = f % 24;
  if (u < 10) spark(27, 7, u < 2 || u > 7 ? 2 : u < 4 || u > 5 ? 3 : 4, "o", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speech_lectern_16bit;
},
function(){
const frozen_daiquiri_16bit = (() => {
  // 凍らせダイキリ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const slump = Math.pow(Math.max(0, Math.sin(ph - 0.6)), 2);
  // 脚と台座
  part(() => ell(33, 60, 15, 4.2, "BCDEEW"));
  part(() => { rect(30, 44, 7, 16, (x) => x < 32 ? "E" : x < 34 ? "W" : x < 35 ? "D" : "C"); });
  ell(33, 59, 6, 1.6, "E");
  // ストロー
  part(() => seg(20, 5, 28, 24, 2, 2, (x, y) => ((y + (x >> 1)) % 6 < 3) ? "c" : "W"));
  // グラス
  part(() => {
    shape(8, 31, 58, 47, (x, y) => {
      const u = (x - 33) / 25, v = (y - 31) / 16;
      if (u * u + v * v > 1) return null;
      if (u < -0.62) return "E";
      if (u > 0.66) return "C";
      return v > 0.68 ? "D" : ((x + y) % 7 === 0 ? "T" : "S");
    });
  });
  // 氷の山
  const top = 12 + Math.round(slump * 6), wide = slump * 2;
  part(() => {
    ell(33, 31, 23 + wide, 6, "RSTTUW");
    ell(25, 27, 12 + wide, 8 - slump * 2, "RSTTUW");
    ell(42, 27, 12 + wide, 8 - slump * 2, "RSTTUW");
    ell(32, top + 11, 13 + wide, 11 - slump * 3, "RSTTUW");
    ell(34 - slump * 2, top + 5, 7 + wide, 6 - slump, "STTUWW");
  });
  for (let k = 0; k < 40; k++) {
    const x = 14 + (k * 17) % 39, y = top + 3 + (k * 11) % (31 - top);
    dot(x, y, ["W", "S", "u", "W"][k % 4], "RSTUW");
  }
  // 縁
  for (let x = 9; x <= 57; x++) {
    const u = (x - 33) / 25, y = 31 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 4);
    rect(x, y, 1, 2, x < 20 ? "W" : x < 44 ? "E" : "D");
    dot(x, y + 2, "C", "ESTD");
  }
  line(12, 38, 17, 43, "W"); line(13, 37, 15, 39, "W"); dot(20, 45, "W");
  // とろり
  const drip = Math.round(slump * 11);
  if (drip > 1) {
    part(() => {
      seg(14, 33, 13, 33 + drip, 2.8, 2, "T");
      ell(13, 34 + drip, 2.8, 3, "STUW");
    }, "Q");
  }
  // ライム輪
  part(() => {
    ell(52, 27, 11, 11, "qrrs");
    ell(52, 27, 8.8, 8.8, "z");
    ell(52, 27, 7.5, 7.5, "ttu");
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.3;
      line(52, 27, 52 + Math.cos(a) * 7, 27 + Math.sin(a) * 7, "z");
    }
    ell(52, 27, 1.6, 1.6, "z");
  });
  // 霜のきらめき
  for (const [x, y, lag] of [[22, 22, 0], [40, 19, 16], [46, 43, 32], [18, 40, 8]]) {
    const u = (f + lag) % 48;
    if (u < 10) spark(x, y, u < 3 || u > 6 ? 2 : 3, x === 46 ? "E" : "D", "W");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return frozen_daiquiri_16bit;
},
function(){
const squeeze_acrobat_16bit = (() => {
  // 握ると回る体操人形
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  let squeeze = 0, ang;
  const smooth = v => v * v * (3 - 2 * v);
  if (f < 6) { squeeze = f / 6; ang = 0; }
  else if (f < 30) { squeeze = 1; ang = smooth((f - 6) / 24) * Math.PI * 2; }
  else {
    squeeze = f < 36 ? 1 - (f - 30) / 6 : 0;
    const u = f - 30;
    ang = 0.55 * Math.sin(u * Math.PI / 6) * (1 - u / 18);
  }
  const d = Math.round(squeeze * 4);
  const topL = 12 - d, topR = 56 + d, botL = 9 + d, botR = 59 - d;
  const xl = y => botL + (topL - botL) * (64 - y) / 56;
  const xr = y => botR + (topR - botR) * (64 - y) / 56;
  const py = 30;
  // 横棒
  part(() => seg(xl(57), 57, xr(57), 57, 2.2, 2.2, (x, y) => y < 57 ? "j" : "h"));
  // ねじれ糸
  const lx = xl(py), rx = xr(py);
  for (let x = Math.round(lx); x <= rx; x++) {
    const near = Math.abs(x - 34) < 9;
    const o = near ? Math.round(Math.sin((x - 34) * 0.9 + f * (f >= 6 && f < 30 ? 1 : 0)) * 1.6) : 0;
    dot(x, py + o, "1"); dot(x, py - o, "2");
  }
  // 棒
  for (const [a, b] of [[topL, botL], [topR, botR]]) {
    part(() => {
      seg(a, 8, b, 64, 2.6, 2.6, "i");
      seg(a - 1, 8, b - 1, 64, 0.6, 0.6, "j");
      seg(a + 1.4, 8, b + 1.4, 64, 0.8, 0.8, "h");
      ell(a, 8, 3.4, 3.4, "bcde");
    });
  }
  // 木の人形（手を支点に回る）
  const cs = Math.cos(ang), sn = Math.sin(ang);
  const P = (u, v) => [34 + (u * cs - v * sn) * 0.88, py + (u * sn + v * cs) * 0.88];
  const limb = (a, b, r, c) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r, r, c); };
  const flop = f >= 6 && f < 30 ? Math.sin((f - 6) * Math.PI / 12) * 4 : Math.sin(ang) * -4;
  for (const s of [-1, 1]) {
    part(() => limb([s * 3, 16], [s * 6 + flop * 0.5, 22], 2.4, "B"));
    part(() => {
      limb([s * 6 + flop * 0.5, 22], [s * 6 + flop, 27], 1.9, "j");
      const p = P(s * 6 + flop, 28); ell(p[0], p[1], 2.7, 2.7, "abcd");
    });
  }
  part(() => {
    limb([0, 11], [0, 16], 5, "c");
    limb([-2, 10], [-2, 14], 1.4, "d");
    const p = P(0, 16); ell(p[0], p[1], 5, 3.6, "ABCD");
    const q = P(1, 12); ell(q[0], q[1], 1.3, 1.3, "o");
  });
  part(() => {
    const p = P(0, 4.5); ell(p[0], p[1], 6.5, 6.5, "iijjOO");
    const h = P(0, 0.5); ell(h[0], h[1], 5, 2.8, "fgh");
    for (const s of [-1, 1]) {
      const e = P(s * 2.4, 4.5); rect(e[0] - 0.5, e[1] - 0.5, 2, 2, "K");
      const c = P(s * 4, 7); dot(c[0], c[1], "Y");
    }
    const m = P(0, 8); rect(m[0] - 1, m[1], 3, 1, "a");
  });
  for (const s of [-1, 1]) {
    part(() => limb([s * 4, 10], [s * 7, 4], 1.9, "c"));
    part(() => { limb([s * 7, 4], [s * 6, 0], 1.7, "j"); const p = P(s * 6, 0); ell(p[0], p[1], 2.4, 2.4, "hij"); });
  }
  if (f >= 12 && f < 27) {
    for (let k = 3; k < 12; k++) {
      const a = ang + Math.PI / 2 - k * 0.14;
      gl(34 + Math.cos(a) * 24, py + Math.sin(a) * 24, k < 7 ? "n" : "o");
    }
  }
  // 握る力の印
  if (squeeze >= 0.99 && f < 30 && f % 6 < 4) {
    for (const [x, s] of [[botL, -1], [botR, 1]]) {
      line(x + s * 4, 52, x + s * 6, 50, "n"); line(x + s * 4, 61, x + s * 6, 63, "n"); line(x + s * 4, 56, x + s * 6, 56, "n");
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return squeeze_acrobat_16bit;
},
function(){
const dog_agility_16bit = (() => {
  // 犬の障害くぐり競技
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(frame) {
  const f = (frame + 14) % 48;
  const ph = f * Math.PI * 2 / N;
  // 芝
  rect(3, 59, 62, 3, (x, y) => y === 59 ? "t" : "s"); rect(5, 62, 58, 2, "r");
  for (let x = 6; x < 62; x += 7) { dot(x, 58, "t"); dot(x + 2, 58, "s"); }
  function hurdlePost(x, top) {
    part(() => {
      rect(x, top, 3, 60 - top, (px) => px === x ? "W" : "3");
      rect(x - 3, 59, 9, 3, "2");
      ell(x + 1, top, 2.2, 2.2, "nop");
    });
  }
  hurdlePost(40, 42);
  // トンネル
  part(() => {
    shape(2, 36, 20, 59, (x, y) => {
      const lift = y < 41 ? (41 - y) : y > 56 ? (y - 56) : 0;
      if (x < 2 + lift) return null;
      const band = Math.floor((x + lift * 0.5) / 5) % 2;
      const v = y < 41 ? 2 : y < 49 ? 1 : 0;
      return (band ? ["A", "B", "C"] : ["a", "c", "d"])[v];
    });
    for (let x = 6; x < 20; x += 5) line(x, 37, x, 58, "K");
  });
  part(() => { ell(20, 47.5, 6, 11.5, "4"); ell(20, 47.5, 4.5, 10, "1"); ell(21, 48, 3, 8.5, "K"); });
  // 犬
  function dog(x, y, dir, tilt, legs, clipX) {
    if (clipX !== undefined) clip(clipX, 0, 67, 67);
    const P = (u, v) => [x + dir * (u * Math.cos(tilt) - v * Math.sin(tilt)), y + u * Math.sin(tilt) + v * Math.cos(tilt)];
    const sg = (a, b, r0, r1, c) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r0, r1, c); };
    const el = (u, v, rx, ry, c) => { const p = P(u, v); ell(p[0], p[1], rx, ry, c); };
    const flap = Math.sin(ph * 6);
    const L = legs === 0 ? [[[7, 2], [13, 6], [17, 5]], [[-7, 2], [-13, 6], [-17, 8]]] :
      legs === 1 ? [[[7, 2], [9, 7], [9, 11]], [[-7, 2], [-9, 7], [-8, 11]]] :
        [[[7, 2], [12, 6], [10, 10]], [[-7, 2], [-4, 7], [-9, 10]]];
    for (const [a, b, c] of L) part(() => { sg([a[0] - 3, a[1]], [b[0] - 3, b[1] - 1], 2.4, 2, "1"); sg([b[0] - 3, b[1] - 1], [c[0] - 3, c[1] - 1], 1.8, 1.8, "1"); });
    // 尾
    part(() => { sg([-9, -2], [-15, -7 + flap * 2], 3, 2.6, "1"); sg([-15, -7 + flap * 2], [-18, -11 - flap * 2], 2.6, 1.4, "W"); });
    part(() => { el(0, 0, 11, 7, "K11122"); el(6, 2, 5.5, 5.5, "344WW"); });
    for (const [a, b, c] of L) part(() => { sg(a, b, 2.6, 2.2, "1"); sg(b, c, 1.9, 1.9, "W"); el(c[0] + 1, c[1], 2.4, 1.8, "4"); });
    part(() => { el(10, -6, 7, 6.5, "1122"); });
    part(() => { el(15, -3.5, 5, 3.3, "34WW"); el(11.5, -2.5, 3.5, 3, "W"); sg([11, -11], [13, -5], 1, 1.4, "W"); });
    part(() => el(19.3, -4.5, 1.6, 1.5, "K"));
    const e = P(12.5, -7); rect(e[0] - 0.5, e[1] - 1, 2, 2, "K"); dot(e[0] + (dir > 0 ? 0 : 1), e[1] - 1, "W");
    const t = P(15, -0.5); rect(t[0] - 1, t[1], 2, 2, "Y");
    part(() => {
      const a = P(5, -10), b = P(10, -12), c = P(1 - flap, -15 + flap * 2);
      poly([a, b, c], "1");
      const d = P(6, -10.5), g = P(3 - flap, -13 + flap * 1.5), h = P(8, -11);
      poly([d, g, h], "2");
    });
    part(() => sg([7, -3], [9, 2], 1.6, 1.6, "c"));
    clip();
  }
  if (f < 30) {
    const u = f / 30;
    const x = 17 + 33 * u, y = 46 - Math.sin(u * Math.PI) * 23 + u * 2;
    const tilt = -0.45 * Math.cos(u * Math.PI);
    hurdlePost(52, 45);
    part(() => seg(41, 45, 53, 47, 1.7, 1.7, (px) => (px % 6 < 3) ? "c" : "W"));
    dog(x, y, 1, tilt, u < 0.8 ? 0 : 1, u < 0.3 ? 21 : undefined);
  } else {
    hurdlePost(52, 45);
    part(() => seg(41, 45, 53, 47, 1.7, 1.7, (px) => (px % 6 < 3) ? "c" : "W"));
    if (f < 36) {
      dog(48, 48 + (f < 33 ? 1 : 0), 1, 0, 1);
      if (f < 34) for (const s of [-1, 1]) { gl(48 + s * 14, 58, "3"); gl(48 + s * 16, 56, "4"); }
    } else {
      const u = (f - 36) / 12;
      const x = 46 - 34 * u, y = 48 - Math.abs(Math.sin(u * Math.PI * 2)) * 4;
      dog(x, y, -1, 0, ((f >> 1) & 1) ? 2 : 1, x < 34 ? 20 : undefined);
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dog_agility_16bit;
},
function(){
const khinkali_16bit = (() => {
  // つまんで食べるヒンカリ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const t = f % 48;
  let st = 0, pinch = 0;
  if (t >= 6 && t < 14) pinch = (t - 6) / 8;
  else if (t >= 14 && t < 26) { pinch = 1; st = Math.min(1, (t - 14) / 6); }
  else if (t >= 26 && t < 30) pinch = 1 - (t - 26) / 4;
  if (t >= 26) st = Math.cos((t - 26) * 0.7) * Math.exp(-(t - 26) / 7);
  const lift = Math.round(st * 4);
  const bw = 27 - st * 3;
  const top = 26 - lift;
  // 皿
  part(() => { ell(34, 58, 31, 7, "344W"); ell(34, 57, 26, 4.5, "4"); });
  // 袋の胴
  function body() {
    shape(3, top, 65, 61, (x, y) => {
      const v = (y - top) / (59 - top);
      if (v > 1) return null;
      const w = v < 0.68 ? 6 + (bw - 6) * Math.pow(Math.sin(v / 0.68 * Math.PI / 2), 1.35) : bw * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.68) / 0.34, 2)));
      const u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      const l = -0.4 * u - 0.3 * (v - 0.55) * 2 + 0.55 * Math.sqrt(1 - u * u);
      return l > 0.72 ? "W" : l > 0.42 ? "x" : l > 0.12 ? "w" : l > -0.18 ? "v" : "i";
    });
  }
  part(body);
  // ひだ
  for (let k = -3; k <= 3; k++) {
    const ex = 34 + k * (bw / 3.6), ey = top + 20 - Math.abs(k) * 0.6;
    const mx = 34 + k * (bw / 7), my = top + 9;
    line(34 + k * 1.5, top + 1, mx, my, "i"); line(mx, my, ex, ey, "i"); line(34 + k * 1.5 + 1, top + 2, mx + 1, my, "v"); line(mx + 1, my, ex + 1, ey - 1, "v");
    line(34 + k * 1.5 - 1, top + 1, mx - 1, my, "W"); line(mx - 1, my, ex - 1, ey - 1, "W");
    dot(34 + k * 2, top + 3, "h");
  }
  for (const [x, y] of [[18, 49], [23, 53], [46, 47], [51, 51], [40, 54]]) dot(x, y, "j");
  // ねじった持ち手
  part(() => {
    ell(34, top, 8, 3.4, "vwxxW");
    rect(30, top - 9, 9, 9, (x, y) => ((x + y) % 4 === 0) ? "v" : x < 33 ? "x" : x > 36 ? "v" : "w");
    ell(34, top - 9, 5.8, 3.8, "vwxxW");
  });
  line(31, top - 10, 34, top - 9, "v"); line(34, top - 9, 37, top - 11, "v"); dot(34, top - 11, "i");
  // つまむ指
  const gap = Math.round((1 - pinch) * 7);
  const hy = top - 6 - Math.round((1 - pinch) * 3);
  if (t >= 3 && t < 34) {
    const away = t >= 28 ? (t - 28) : 0;
    part(() => {
      seg(58 + away * 0.3, hy - 12, 42 + gap, hy - 6, 3.6, 3, "M");
      seg(42 + gap, hy - 6, 39 + gap, hy, 3, 2.4, "N");
      line(42 + gap, hy - 8, 54, hy - 13, "O");
    });
    part(() => {
      seg(58 + away * 0.3, hy + 4, 44 + gap, hy + 5, 3.8, 3, "M");
      seg(44 + gap, hy + 5, 39 + gap, hy + 2, 3, 2.4, "N");
      line(44 + gap, hy + 3, 54, hy + 2, "O");
    });
    part(() => ell(61, hy - 3, 5.5, 10, "LMMN"));
  }
  // 湯気
  for (const [x0, lag] of [[14, 0], [20, 24], [52, 12]]) {
    const u = ((f + lag) % 48) / 48;
    const y = 32 - u * 24, len = u < 0.8 ? 9 : 5;
    for (let k = 0; k < len; k++) {
      const x = x0 + Math.round(Math.sin((y + k) * 0.55) * 2);
      if (!get(x, Math.round(y + k))) { gl(x, y + k, "3"); gl(x + 1, y + k, "4"); }
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return khinkali_16bit;
},
function(){
const earth_cutaway_16bit = (() => {
  // 地球内部の断面模型
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const cx = 34, cy = 31, R = 29;
  // 台
  part(() => { rect(31, 58, 7, 4, "n"); ell(34, 63, 16, 3.4, "mnnop"); });
  // 地球の表面
  part(() => ell(cx, cy, R, R, "ABBCCD"));
  const lands = [[4, -0.35, 9, 6], [12, 0.25, 6, 9], [30, 0.5, 10, 6], [40, -0.15, 8, 10], [52, 0.3, 7, 5], [22, -0.65, 7, 4]];
  const sc = f * 60 / N;
  shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = (x - cx) / R, v = (y - cy) / R;
    if (u * u + v * v > 0.97) return null;
    const half = Math.sqrt(1 - v * v);
    const lon = (Math.asin(Math.max(-1, Math.min(1, u / half))) / Math.PI * 30 + sc + 600) % 60;
    for (const [lx, ly, rx, ry] of lands) {
      let dx = Math.abs(lon - lx); if (dx > 30) dx = 60 - dx;
      const dy = (v - ly) * R;
      const n = Math.sin(lon * 1.3 + y * 0.9) * 0.25;
      if ((dx / rx) ** 2 + (dy / ry) ** 2 < 1 + n) {
        const l = -0.45 * u - 0.55 * v + 0.6 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return l > 0.6 ? "t" : l > 0.2 ? "s" : l > -0.15 ? "r" : "q";
      }
    }
    return null;
  });
  // 切り欠いた断面
  part(() => {
    shape(cx, cy - R - 1, cx + R + 1, cy, (x, y) => {
      const dx = x - cx, dy = cy - y, r = Math.hypot(dx, dy);
      if (r > R) return null;
      const a = Math.atan2(dy, dx);
      if (r > R - 2) return "g";
      if (r > R - 3.5) return "i";
      if (r > 16) {
        const w = Math.sin(a * 9 + Math.sin(r * 0.6 - ph * 2) * 2.2 - ph);
        return w > 0.55 ? "e" : w > -0.2 ? "d" : "c";
      }
      if (r > 9) {
        const w = Math.sin(a * 6 - r * 0.7 + ph * 2);
        return w > 0.5 ? "p" : w > -0.4 ? "o" : "n";
      }
      const pulse = Math.sin(ph * 4) * 0.8;
      return r < 3.5 + pulse ? "W" : r < 7 + pulse ? "p" : "o";
    });
  });
  for (const r of [16, 9]) {
    for (let a = 0; a <= 90; a += 2) dot(cx + Math.cos(a * Math.PI / 180) * r, cy - Math.sin(a * Math.PI / 180) * r, r === 16 ? "a" : "m");
  }
  line(cx, cy - R + 1, cx, cy, "K"); line(cx, cy, cx + R - 1, cy, "K");
  line(cx + 1, cy + 1, cx + R - 2, cy + 1, "E");
  // 対流の矢印
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 16) % 48) / 48;
    const a = 0.2 + u * 1.15, r = 21;
    const x = cx + Math.cos(a) * r, y = cy - Math.sin(a) * r;
    rect(x - 1, y - 1, 3, 2, "p"); dot(x, y - 2, "W");
  }
  ell(15, 15, 3, 2, "E"); dot(14, 14, "W"); dot(19, 11, "W");
  if (f % 24 < 8) spark(cx + 4, cy - 5, f % 24 < 3 ? 2 : 3, "p", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return earth_cutaway_16bit;
},
function(){
const ruff_collar_16bit = (() => {
  // 中世のひだ襟
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const PL = 16;
  const rot = f / N * (Math.PI * 2 / PL) * 3;
  const cx = 34, cy = 29, RX = 31, RY = 21, H = 11;
  const rim = a => 1 + 0.07 * Math.abs(Math.cos((a - rot) * PL / 2)) - 0.04;
  const wave = a => Math.round(Math.sin(a * 3 - ph * 2) * 2);
  // 手前のひだの厚み
  part(() => {
    for (let x = 1; x <= 67; x++) {
      for (let pass = 0; pass < 1; pass++) {
        const u = (x - cx) / (RX * 1.03);
        if (Math.abs(u) > 1) continue;
        const a = Math.acos(u);
        const r = rim(a);
        const y0 = Math.round(cy + Math.sin(a) * RY * r) - 1;
        const fold = Math.sin((a - rot) * PL);
        const y1 = y0 + H + wave(a);
        rect(x, y0, 1, y1 - y0, (px, y) => fold > 0.45 ? "W" : fold > -0.2 ? "4" : fold > -0.75 ? "3" : "2");
        dot(x, y1 - 1, fold > 0 ? "x" : "3");
      }
    }
  });
  // 八の字の穴
  for (let k = 0; k < PL * 2; k++) {
    const a = ((k * Math.PI / PL + rot + Math.PI / PL / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    if (a > 0.12 && a < Math.PI - 0.12) {
      const x = cx + Math.cos(a) * RX * 1.01, y = cy + Math.sin(a) * RY + 5 + wave(a) / 2;
      const w = Math.max(1, Math.sin(a) * 2.6);
      ell(x, y, w, 3.2, "2");
      ell(x, y + 0.5, Math.max(0.5, w - 1), 1.6, "1");
    }
  }
  // 上面の白いレース
  part(() => {
    shape(1, cy - RY - 3, 67, cy + RY + 3, (x, y) => {
      const u = (x - cx) / RX, v = (y - cy) / RY;
      const a = Math.atan2(v, u), r = Math.hypot(u, v);
      if (r > rim(a)) return null;
      const fold = Math.sin((a - rot) * PL);
      const lift = Math.sin(a * 3 - ph * 2);
      if (r > rim(a) - 0.075) return fold > 0 ? "W" : "4";
      if (r > 0.74 && r < 0.86 && Math.abs(fold) > 0.8 && ((x + y) & 1)) return "2";
      let s = fold * 0.9 + lift * 0.35 - v * 0.3 - u * 0.2;
      if (r < 0.5) s -= 0.5;
      return s > 0.4 ? "W" : s > -0.25 ? "x" : s > -0.75 ? "4" : "3";
    });
  });
  for (let k = 0; k < PL; k++) {
    const a = k * Math.PI * 2 / PL + rot + Math.PI / PL * 1.5;
    for (let r = 0.46; r < 0.9; r += 0.05) dot(cx + Math.cos(a) * RX * r, cy + Math.sin(a) * RY * r, "3");
    const x = cx + Math.cos(a) * RX * 0.66, y = cy + Math.sin(a) * RY * 0.66;
    rect(x - 1, y, 2, 1, "2");
  }
  // 首穴
  part(() => ell(cx, cy - 2, 13, 8, "34WW"));
  ell(cx, cy - 2, 11, 6.2, "2"); ell(cx, cy - 1, 9.5, 5, "1"); ell(cx, cy, 8, 3.6, "K");
  // 前で結ぶ細いひも
  part(() => { ell(cx - 2, cy + 7, 2, 1.6, "bcd"); ell(cx + 2, cy + 7, 2, 1.6, "bcd"); line(cx - 1, cy + 9, cx - 3, cy + 13, "c"); line(cx + 1, cy + 9, cx + 3, cy + 13, "b"); });
  if (f % 24 < 7) spark(16, 18, f % 24 < 3 ? 2 : 3, "D", "W");
  if ((f + 12) % 24 < 7) spark(52, 36, 2, "D", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ruff_collar_16bit;
},
function(){
const eye_wash_cup_16bit = (() => {
  // 目を洗う洗眼カップ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  // 底
  part(() => { ell(34, 58, 18, 6, "ABBCDE"); });
  ell(34, 57, 11, 2.6, "C"); line(22, 57, 27, 55, "E");
  part(() => {
    shape(24, 44, 44, 57, (x, y) => {
      const w = 6 + Math.pow((y - 50) / 6, 2) * 3;
      const u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      return u < -0.6 ? "D" : u < -0.35 ? "E" : u < 0.35 ? "C" : u < 0.7 ? "B" : "A";
    });
  });
  // 椀
  part(() => {
    shape(8, 26, 60, 47, (x, y) => {
      const u = (x - 34) / 26, v = (y - 27) / 20;
      if (u * u + v * v > 1 || v < 0) return null;
      const l = -0.6 * u - 0.3 * v + 0.45 * Math.sqrt(1 - u * u - v * v);
      return l > 0.62 ? "E" : l > 0.25 ? "D" : l > -0.15 ? "C" : l > -0.45 ? "B" : "A";
    });
  });
  // 中の泡
  for (let k = 0; k < 5; k++) {
    const u = ((f + k * 10) % 48) / 48;
    const x = 20 + k * 7 + Math.round(Math.sin(u * 9 + k)), y = 45 - u * 9 - Math.abs(k - 2) * -0.5;
    ell(x, y, k % 2 ? 1.6 : 1.1, k % 2 ? 1.6 : 1.1, "E"); dot(x - 1, y - 1, "W");
  }
  line(12, 34, 15, 40, "W"); line(13, 34, 16, 39, "W"); dot(18, 43, "W"); line(52, 36, 50, 40, "D");
  // 楕円の縁と液面
  part(() => ell(34, 27, 27, 11, "DEEW"));
  ell(34, 27, 23, 8, "B");
  shape(11, 20, 57, 36, (x, y) => {
    const u = (x - 34) / 22, v = (y - 28.5) / 7;
    if (u * u + v * v > 1 || ((x - 34) / 23) ** 2 + ((y - 27) / 8) ** 2 > 1) return null;
    const r = Math.hypot(x - 34, (y - 28) * 2.6);
    const w = Math.sin(r * 0.65 - ph * 3);
    return w > 0.82 ? "W" : w > 0.35 ? "U" : w > -0.55 ? "E" : "D";
  });
  line(10, 25, 17, 19, "W"); line(19, 18, 23, 17, "W"); line(48, 36, 54, 33, "W");
  // はねる雫
  const u = (f % 24) / 24;
  if (u < 0.85) {
    const h = Math.sin(u / 0.85 * Math.PI) * 20;
    const drops = [[34, 1, 2.8], [25, 0.62, 1.9], [44, 0.75, 1.9]];
    for (const [x, k, r] of drops) {
      const y = 26 - h * k;
      part(() => {
        ell(x + (x - 34) * u * 0.6, y, r, r + 0.3, "CDEW");
        if (r > 2) poly([[x - 2, y - 1], [x + 0.5, y - 6], [x + 2.5, y - 1]], "D");
      }, "B");
    }
  } else {
    for (const x of [27, 30, 38, 41]) { gl(x, 24, "W"); gl(x + (x < 34 ? -1 : 1), 23, "E"); }
  }
  for (const [x, y, lag] of [[12, 13, 0], [55, 11, 16], [59, 46, 32]]) {
    const t = (f + lag) % 48;
    if (t < 14) {
      const r = t < 4 || t > 9 ? 1.6 : 2.6;
      part(() => { ell(x, y, r, r, "DEEW"); dot(x - 1, y - 1, "W"); }, "C");
    }
  }
  if ((f + 6) % 24 < 8) spark(15, 36, (f + 6) % 24 < 4 ? 2 : 3, "E", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return eye_wash_cup_16bit;
},
function(){
const glasswing_butterfly_16bit = (() => {
  // 透きとおる翅の蝶
  const S = 76;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const flap = Math.abs(Math.sin(ph));
  const sx = 1 - flap * 0.55;
  // 葉
  function leaf() {
    poly([[3, 56], [12, 47], [26, 43], [44, 41], [56, 36], [66, 30], [62, 43], [52, 54], [36, 60], [18, 61]], (x, y) => {
      const mid = 57 - (x - 3) * 0.38 - Math.sin((x - 3) / 63 * Math.PI) * 6;
      return y < mid ? (y < mid - 5 ? "t" : "s") : (y < mid + 6 ? "r" : "q");
    });
    seg(3, 57, 20, 50, 1, 0.8, "u"); seg(20, 50, 44, 46, 0.8, 0.7, "u"); seg(44, 46, 65, 31, 0.7, 0.4, "u");
    for (const x of [16, 27, 38, 49]) {
      const y = 57 - (x - 3) * 0.38 - Math.sin((x - 3) / 63 * Math.PI) * 6;
      line(x, y, x + 7, y - 7, "t", "rs"); line(x, y, x + 5, y + 8, "s", "qr");
    }
  }
  part(leaf);
  line(2, 58, 6, 56, "h"); line(2, 59, 5, 58, "g");
  const lift = Math.round(Math.sin(ph) * 1.4);
  const bx = 34, by = 33 + lift;
  const thru = { q: "R", r: "S", s: "u", t: "T", u: "W" };
  function wing(pts, d, veins) {
    const p = pts.map(([u, v]) => [bx + d * u * sx, by + v - flap * Math.max(0, u) * 0.22]);
    const inside = (x, y) => {
      let min = 99;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        const vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy || 1;
        let t = ((x - a[0]) * vx + (y - a[1]) * vy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        min = Math.min(min, Math.hypot(a[0] + vx * t - x, a[1] + vy * t - y));
      }
      return min;
    };
    const under = g.slice();
    part(() => {
      poly(p, (x, y) => {
        const e = inside(x, y);
        if (e < 1.5) return "f";
        if (e < 2.8) return "h";
        const below = under[y * G + x];
        const shine = (x + y + f * 3) % 26;
        if (below && thru[below]) return shine < 3 ? "W" : thru[below];
        return shine < 4 ? "W" : shine < 14 ? "U" : "E";
      });
      for (const [u, v] of veins) {
        line(bx + d * 2 * sx, by, bx + d * u * sx, by + v - flap * u * 0.22, "g", "EUWRSuT");
      }
    });
    for (let i = 1; i < p.length - 2; i++) {
      const a = p[i], b = p[i + 1];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      dot(mx - d, my + (i < 3 ? 1 : 0), "W", "fh");
    }
  }
  const fore = [[1, -3], [9, -17], [19, -27], [29, -28], [32, -22], [27, -11], [15, -3], [3, 1]];
  const hind = [[1, 1], [14, 0], [24, 5], [25, 14], [18, 20], [9, 17], [3, 9]];
  for (const d of [-1, 1]) {
    wing(hind, d, [[21, 7], [20, 15], [11, 14]]);
    wing(fore, d, [[27, -23], [27, -15], [19, -7]]);
    line(bx + d * 17 * sx, by - 22 - flap * 4, bx + d * 23 * sx, by - 13 - flap * 5, "4", "EUWRSuT");
  }
  // 体
  part(() => {
    ell(bx, by + 9, 2.4, 9, "fghi");
    ell(bx, by - 1, 3.2, 5, "fghh");
    ell(bx, by - 8, 3.6, 3.4, "fghi");
  });
  for (let k = 0; k < 4; k++) rect(bx - 1, by + 6 + k * 3, 3, 1, "K");
  rect(bx - 3, by - 9, 2, 2, "d"); rect(bx + 2, by - 9, 2, 2, "d");
  for (const d of [-1, 1]) {
    line(bx + d, by - 11, bx + d * 4, by - 18, "f"); line(bx + d * 4, by - 18, bx + d * 7, by - 22, "f");
    rect(bx + d * 7 - (d < 0 ? 1 : 0), by - 23, 2, 2, "f");
  }
  if (f % 12 < 5) spark(10, 17, f % 12 < 2 ? 1 : 2, "D", "W");
  if ((f + 6) % 12 < 5) spark(58, 22, 2, "D", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glasswing_butterfly_16bit;
}
]);
