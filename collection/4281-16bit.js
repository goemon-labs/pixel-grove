window.pixelBatch("4281-16bit",[
function(){
const solar_bobble_doll_16bit = (() => {
  // ソーラー首振り人形
  const S = 68;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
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
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    const ang = [0, 0.09, 0.15, 0.18, 0.15, 0.09, 0, -0.09, -0.15, -0.18, -0.15, -0.09][f % 12];
    // 台
    grp(() => {
      poly([[16, 46], [52, 46], [57, 52], [11, 52]], (x, y) => y < 48 ? "6" : "5");
      rect(11, 52, 47, 12, (x, y) => y < 53 ? "4" : y > 61 ? "2" : "3");
    });
    // 電池面
    rect(15, 54, 39, 8, (x, y) => {
      const cx = (x - 15) % 8, cy = (y - 54) % 4;
      if (cx === 7 || cy === 3) return "5";
      const s = ((x + y * 2 - f * 2) % 48 + 48) % 48;
      if (s < 4) return "z";
      if (s < 8) return "y";
      return cx + cy < 3 ? "x" : "w";
    });
    // 脚
    for (const s of [-1, 1]) {
      grp(() => { rod(34 + s * 4, 45, 34 + s * 9, 48, 3, 3, "vwxy"); });
      grp(() => { ell(34 + s * 11, 48, 3.8, 3, "LMNO"); });
    }
    // 胴
    grp(() => {
      ell(34, 41, 9, 8, "rsttu");
      rect(31, 42, 7, 6, "x"); rect(31, 42, 7, 1, "y");
      line(30, 36, 31, 42, "x"); line(38, 36, 37, 42, "x");
      dot(31, 43, "o"); dot(37, 43, "o");
    });
    for (const s of [-1, 1]) {
      grp(() => { rod(34 + s * 7, 38, 34 + s * 13, 43, 2.4, 2.2, "rst"); ell(34 + s * 13.5, 43.5, 2.6, 2.6, "STU"); });
    }
    // 首のばね
    rect(32, 35, 5, 1, "5"); rect(32, 36, 5, 1, "3");
    // 頭
    xf(ang, 34, 36, 0, 0);
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.26;
      grp(() => {
        rod(34 + Math.cos(a) * 9, 21 + Math.sin(a) * 9, 34 + Math.cos(a) * 15.5, 21 + Math.sin(a) * 15.5, 3.8, 1.3, k > 5 ? "oopp" : "noop");
      });
    }
    grp(() => { ell(34, 21.5, 11, 11, "LMMNN"); });
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      dot(34 + Math.round(Math.cos(a) * 10), 22 + Math.round(Math.sin(a) * 10), "O");
    }
    grp(() => { ell(34, 23, 9.5, 9, "STTUU"); });
    ell(34, 15, 8, 4, "M", "STU");
    poly([[30, 15], [34, 19], [35, 15]], "M", "STU");
    if (f % 24 === 20 || f % 24 === 21) {
      rect(28, 23, 3, 1, "K"); rect(38, 23, 3, 1, "K");
    } else {
      for (const ex of [29, 38]) { rect(ex, 21, 2, 4, "K"); dot(ex, 21, "W"); }
    }
    ell(27.5, 27, 2, 1.4, "X"); ell(40.5, 27, 2, 1.4, "X");
    line(32, 27, 33, 28, "a"); line(33, 28, 35, 28, "a"); line(35, 28, 36, 27, "a");
    xf(0, 0, 0, 0, 0);
    if (f % 24 < 8) sparkle(55, 45, 2 + (f % 8 > 3 ? 1 : 0), "o", "W");
    if (f % 24 >= 12 && f % 24 < 20) sparkle(12, 43, 2, "o", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return solar_bobble_doll_16bit;
},
function(){
const snowy_japanese_garden_16bit = (() => {
  // 雪見の日本庭園
  const S = 72;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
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
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function mask(pred) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!pred(x - P, y - P)) g[y * S + x] = "";
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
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
    // 夜空と雪原
    rect(5, 5, 62, 62, (x, y) => y < 18 ? "v" : y < 22 ? ((x + y) % 2 ? "v" : "w") : "w");
    ell(16, 34, 20, 9, "45"); ell(52, 32, 24, 9, "45");
    rect(5, 35, 62, 32, (x, y) => y > 60 ? "5" : "6");
    ell(54, 14, 4.5, 4.5, "jppW");
    // 松
    grp(() => {
      rod(19, 50, 17, 34, 3, 2, "LMNO");
      rod(17, 36, 20, 20, 2, 1.2, "LMNO");
      rod(17, 34, 27, 30, 1.2, 1, "LMN");
    });
    [[19, 17, 10, 4.5], [12, 27, 9, 4.5], [27, 29, 10, 4.5], [15, 39, 9, 4]].forEach((p) => {
      grp(() => {
        ell(p[0], p[1], p[2], p[3], "qqrrs");
        for (let k = -p[2] + 2; k < p[2] - 1; k += 3) line(p[0] + k, p[1] + 2, p[0] + k + 1, p[1] + 4, "q");
        ell(p[0] - 1, p[1] - 2, p[2] - 2, p[3] - 1.8, "56WW");
      });
    });
    // 池
    grp(() => { ell(39, 55, 24, 9.5, "344"); });
    ell(39, 55.5, 21.5, 7.5, "0");
    ell(39, 57, 17, 5, "1", "0");
    for (let i = 0; i < 6; i++) {
      const x = 23 + i * 6 + Math.round(Math.sin(f * TAU / 24 + i * 2) * 2);
      rect(x, 55 + (i * 3) % 7, 4, 1, i % 2 ? "w" : "3", "01");
    }
    rect(33, 60, 10, 1, (x) => (x + Math.floor(f / 4)) % 3 ? "b" : null, "01");
    // 赤い橋
    const deck = (x) => Math.round(41 + Math.pow((x - 37) / 21, 2) * 13);
    grp(() => {
      for (let x = 16; x <= 58; x++) {
        const y = deck(x);
        rect(x, y, 1, 4, (lx, ly) => ly < y + 1 ? "e" : ly < y + 3 ? "c" : "a");
      }
    });
    grp(() => {
      for (let x = 19; x <= 55; x += 9) {
        const y = deck(x);
        rect(x, y - 6, 2, 6, "c");
        rect(x, y - 7, 2, 1, "o");
      }
      for (let x = 19; x <= 56; x++) { dot(x, deck(x) - 4, "d"); dot(x, deck(x) - 5, "e"); }
    });
    // 石灯籠
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 3) % 8];
    ell(54, 31, 10 + (fl > 1 ? 1 : 0), 9, (f % 2) ? "H" : "H", "w45");
    grp(() => {
      box(52, 36, 5, 6, "23445");
      box(48, 40, 13, 4, "23456");
      box(49, 26, 11, 11, "23445");
      rect(51, 28, 7, 7, fl === 0 ? "i" : "o");
      rect(52, 29 + (fl === 2 ? 0 : 1), 5, 5, "p");
      rect(54, 28, 1, 7, "2");
    });
    grp(() => {
      poly([[44, 27], [54, 19], [65, 27]], "3");
      poly([[46, 25], [54, 18], [63, 25], [59, 23], [56, 25], [52, 23], [49, 25]], "6");
      ell(54.5, 18, 2.5, 2, "56W");
    });
    ell(55, 44, 9, 2.5, "56W");
    // 手前の雪と石
    ell(12, 58, 10, 5, "4566W"); ell(24, 63, 14, 4, "566W");
    // 降る雪
    for (let i = 0; i < 26; i++) {
      const y = 6 + ((i * 29 + f) % 60 + 60) % 60;
      const x = 7 + (i * 23) % 58 + Math.round(Math.sin(f * TAU / 24 + i));
      const yy = 6 + ((i * 29 + Math.floor(f * 60 / 48)) % 60);
      glint(x, yy, "W");
      if (i % 4 === 0 && y) { glint(x + 1, yy, "W"); glint(x, yy + 1, "5"); }
    }
    mask((x, y) => {
      const dx = Math.max(13 - x, 0, x - 58), dy = Math.max(13 - y, 0, y - 58);
      return x >= 5 && x <= 66 && y >= 5 && y <= 66 && dx * dx + dy * dy <= 72;
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snowy_japanese_garden_16bit;
},
function(){
const skyscraper_dusk_16bit = (() => {
  // 摩天楼の夕暮れ
  const S = 72;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function mask(pred) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!pred(x - P, y - P)) g[y * S + x] = "";
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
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
    const sky = ["F", "G", "H", "I", "e", "h", "i", "j"];
    rect(5, 5, 62, 42, (x, y) => {
      const v = (y - 5) / 42 * 7.6, k = Math.floor(v);
      return sky[Math.min(7, k + (v - k > 0.66 && (x + y) % 2 ? 1 : 0))];
    });
    ell(47, 40, 10, 10, "iijjp");
    for (let i = 0; i < 7; i++) {
      if ((f + i * 7) % 16 < 11) glint(9 + (i * 17) % 56, 8 + (i * 5) % 9, i % 2 ? "J" : "W");
    }
    for (const c of [[12, 17, 10], [40, 12, 14]]) {
      const x = c[0] + Math.round(2 * Math.sin(f * TAU / 48 + c[1]));
      rect(x, c[1], c[2], 1, "I"); rect(x + 3, c[1] + 1, c[2], 1, "J");
    }
    // 遠景
    [[5, 33, 8], [17, 29, 7], [36, 31, 6], [56, 28, 11]].forEach((b) => rect(b[0], b[1], b[2], 47 - b[1], "G"));
    const towers = [[7, 27, 9], [15, 15, 10], [26, 25, 8], [33, 10, 11], [45, 24, 8], [52, 18, 10], [62, 30, 5]];
    towers.forEach((t, n) => {
      const x = t[0], y = t[1], w = t[2];
      rect(x, y, w, 47 - y, (lx) => lx < x + 1 ? "G" : lx > x + w - 3 ? "0" : "F");
      for (let wy = y + 3, r = 0; wy < 44; wy += 3, r++) {
        for (let wx = x + 2, c = 0; wx < x + w - 1; wx += 2, c++) {
          const h = (n * 31 + r * 17 + c * 11 + r * c * 5) % 48;
          const on = (f + h) % 48 < 27;
          rect(wx, wy, 1, 2, on ? (h % 5 === 0 ? "z" : h % 3 ? "o" : "p") : (wx > x + w - 3 ? "1" : "G"));
        }
      }
    });
    rect(20, 10, 1, 5, "F"); rect(38, 6, 1, 4, "F"); rect(57, 13, 1, 5, "F");
    if (f % 12 < 6) { glint(38, 6, "d"); glint(20, 10, "d"); }
    // 川面
    rect(5, 47, 62, 1, "0");
    rect(5, 48, 62, 19, (x, y) => y < 52 ? "G" : y < 58 ? "F" : "v");
    towers.forEach((t, n) => {
      for (let y = 48; y < 63; y++) {
        const off = Math.round(Math.sin(f * TAU / 12 + y * 1.3) * (y - 46) / 9);
        rect(t[0] + off, y, t[2] - 1, 1, (y % 3) ? "0" : null);
        const h = (n * 13 + y * 7) % 48;
        if (y % 2 && (f + h) % 48 < 27) rect(t[0] + off + 2 + h % Math.max(1, t[2] - 4), y, 2, 1, y < 56 ? "o" : "n");
      }
    });
    for (let y = 49; y < 66; y += 2) {
      const w = 8 - Math.floor((y - 49) / 3) + Math.round(2 * Math.sin(f * TAU / 16 + y));
      rect(47 - Math.floor(w / 2), y, Math.max(2, w), 1, y < 55 ? "j" : "h");
    }
    for (let i = 0; i < 7; i++) {
      const x = 8 + (i * 19 + Math.floor(f / 2)) % 55;
      rect(x, 50 + (i * 7) % 14, 3, 1, "H");
    }
    mask((x, y) => {
      const dx = Math.max(13 - x, 0, x - 58), dy = Math.max(13 - y, 0, y - 58);
      return x >= 5 && x <= 66 && y >= 5 && y <= 66 && dx * dx + dy * dy <= 72;
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skyscraper_dusk_16bit;
},
function(){
const underground_lake_16bit = (() => {
  // 地底湖の鍾乳洞
  const S = 72;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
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
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function mask(pred) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!pred(x - P, y - P)) g[y * S + x] = "";
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    // 洞窟の奥
    rect(4, 5, 64, 62, "1");
    ell(36, 34, 28, 24, "v"); ell(36, 38, 21, 17, "A"); ell(36, 42, 14, 11, "B");
    // 湖面
    rect(4, 45, 64, 22, (x, y) => y < 47 ? "E" : y < 50 ? "D" : y < 55 ? "C" : y < 61 ? "B" : "A");
    // 反射
    const cols = [[14, 13], [25, 8], [47, 11], [58, 15]];
    cols.forEach((c, n) => {
      for (let y = 49; y < 49 + c[1]; y++) {
        const off = Math.round(Math.sin(f * TAU / 16 + y * 1.1 + n) * 1.2);
        const w = Math.max(1, Math.round(4 * (1 - (y - 49) / c[1])));
        if (y % 3) rect(c[0] - Math.floor(w / 2) + off, y, w, 1, y < 55 ? "E" : "D");
      }
    });
    for (let i = 0; i < 9; i++) {
      const x = 9 + (i * 23) % 52 + Math.round(2 * Math.sin(f * TAU / 24 + i));
      rect(x, 48 + (i * 7) % 16, 4, 1, i % 3 ? "C" : "D");
    }
    // 石筍
    const spike = (x, y, w, len, ramp) => {
      grp(() => {
        poly([[x - w, y], [x + w, y], [x + 1, y + len], [x - 1, y + len]], (lx) => {
          const u = (lx - x + w) / (w * 2);
          return ramp[u < 0.25 ? 2 : u < 0.45 ? 3 : u < 0.7 ? 1 : 0];
        });
      });
    };
    spike(14, 7, 7, 27, "45U6"); spike(25, 6, 4, 17, "45UW"); spike(34, 6, 3, 10, "34U5");
    spike(47, 6, 5, 22, "45UW"); spike(58, 7, 7, 31, "45U6"); spike(40, 6, 2, 6, "34U5");
    spike(8, 50, 6, -18, "34U5"); spike(62, 49, 6, -14, "34U5"); spike(53, 48, 3, -9, "45UW");
    // 天井の岩
    for (let x = 4; x <= 67; x += 6) ell(x, 6, 5, 3.5 + (x * 7) % 3, "0122");
    for (let y = 8; y < 64; y += 7) { ell(4, y, 4.5, 4.5, "0122"); ell(67, y, 4.5, 4.5, "0122"); }
    // 水滴と波紋
    const t = f % 48;
    if (t < 16) {
      const y = 28 + Math.round(t * t * 24 / 225);
      glint(36, y, "W"); glint(36, y + 1, "z"); glint(36, y - 1, "E"); glint(35, y, "D"); glint(37, y, "D");
    } else {
      for (let k = 0; k < 3; k++) {
        const r = (t - 16 - k * 7) * 0.75 + 2;
        if (r < 2 || r > 21) continue;
        for (let a = 0; a < 80; a++) {
          const an = a * TAU / 80;
          glint(36 + Math.cos(an) * r, 54 + Math.sin(an) * r * 0.36, r < 9 ? "W" : r < 15 ? "E" : "D");
        }
      }
      if (t < 20) { glint(34, 51, "W"); glint(38, 50, "W"); glint(36, 49, "E"); }
    }
    spike(36, 6, 3, 19, "45UW");
    for (let i = 0; i < 6; i++) {
      if ((f + i * 8) % 48 < 10) sparkle(16 + (i * 29) % 42, 34 + (i * 11) % 13, 1, "D", "W");
    }
    mask((x, y) => {
      const dx = (x - 35.5) / 31.5, dy = (y - 35.5) / 31;
      return dx * dx * dx * dx + dy * dy * dy * dy <= 1;
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return underground_lake_16bit;
},
function(){
const rotating_gear_floor_16bit = (() => {
  // 回る歯車の足場
  const S = 72;
  const P = 2;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w;
      const k = Math.floor((1 - Math.abs(u - 0.34) * 1.45) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    const K2 = 0.5;
    function gear(cx, cy, R, teeth, rot, depth, holes) {
      const inside = (x, y) => {
        const u = x - cx, v = (y - cy) / K2, r = Math.hypot(u, v);
        let p = ((Math.atan2(v, u) - rot) * teeth / TAU) % 1;
        if (p < 0) p += 1;
        return r <= (p < 0.5 ? R : R - 3.5);
      };
      grp(() => {
        for (let d = depth; d >= 1; d--) {
          rect(cx - R - 1, Math.floor(cy - R * K2) + d, R * 2 + 3, Math.ceil(R) + 2, (x, y) => {
            if (!inside(x, y - d)) return null;
            if (d === depth) return "L";
            const s = (x - cx) / R;
            return s < -0.5 ? "n" : s < 0 ? "n" : s < 0.5 ? "m" : "M";
          });
        }
        rect(cx - R - 1, Math.floor(cy - R * K2), R * 2 + 3, Math.ceil(R) + 2, (x, y) => {
          if (!inside(x, y)) return null;
          if (!inside(x, y - 1) || !inside(x - 1, y)) return "p";
          const u = x - cx, v = (y - cy) / K2, r = Math.hypot(u, v);
          let a = ((Math.atan2(v, u) - rot) * holes / TAU) % 1;
          if (a < 0) a += 1;
          if (r > R * 0.34 && r < R * 0.66 && a > 0.22 && a < 0.78) return r > R * 0.56 && v < 0 ? "L" : "M";
          if (Math.abs(r - R * 0.74) < 0.8) return "n";
          const l = (u + v * 0.6) / R;
          return l < -0.45 ? "p" : l < 0.15 ? "o" : l < 0.6 ? "n" : "n";
        });
      });
    }
    // 軸の台
    grp(() => { ell(27, 58, 17, 5.5, "01234"); });
    grp(() => { cyl(21, 32, 13, 26, "12345"); rect(21, 49, 13, 2, "2"); });
    grp(() => { ell(27, 52, 9, 3, "3456"); cyl(19, 52, 17, 4, "2345"); });
    const a = f / 48 * TAU;
    gear(27, 29, 23, 12, a / 6, 6, 6);
    // 中央の軸受け
    grp(() => { ell(27, 30, 6, 3.5, "1234"); cyl(24, 24, 7, 6, "23456"); ell(27, 24, 3.5, 2, "456W"); });
    const ra = a / 6;
    dot(27 + Math.round(Math.cos(ra * 6) * 2), 24 + Math.round(Math.sin(ra * 6)), "1");
    // 小歯車の軸
    grp(() => { cyl(48, 46, 7, 14, "12345"); ell(51, 59, 8, 3, "1234"); });
    gear(51, 44, 13, 8, -a / 4 + 0.35, 5, 4);
    grp(() => { cyl(49, 40, 5, 4, "3456"); ell(51, 40, 2.8, 1.6, "56W"); });
    if (f % 24 < 6) sparkle(10, 23, 2 + (f % 24 > 2 ? 1 : 0), "p", "W");
    if (f % 24 >= 12 && f % 24 < 18) sparkle(58, 40, 2, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotating_gear_floor_16bit;
},
function(){
const terraced_earth_strata_16bit = (() => {
  // 地層の断面
  const S = 72;
  const P = 2;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    const wav = (x, b) => b + Math.round(Math.sin(x * 0.23 + b) * 1.6 + Math.sin(x * 0.11 + b * 2) * 1.2);
    const layer = (x, y) => y < wav(x, 28) ? 0 : y < wav(x, 38) ? 1 : y < wav(x, 47) ? 2 : 3;
    const ramps = [["L", "M", "N", "O"], ["m", "n", "P", "Q"], ["1", "2", "3", "4"], ["a", "b", "c", "e"]];
    // 正面
    poly([[6, 19], [49, 19], [49, 62], [42, 60], [34, 63], [24, 60], [15, 62], [6, 59]], (x, y) => {
      const k = layer(x, y), r = ramps[k];
      if (y === wav(x, 28) || y === wav(x, 38) || y === wav(x, 47)) return "L";
      if (y - 1 === wav(x, 28) || y - 1 === wav(x, 38) || y - 1 === wav(x, 47)) return r[3];
      const h = (Math.round(x) * 13 + Math.round(y) * 29) % 23;
      return h === 0 ? r[3] : h < 3 ? r[1] : x < 9 ? r[3] : r[2];
    });
    // 側面
    poly([[49, 19], [59, 12], [59, 53], [49, 62]], (x, y) => {
      const yy = y + (x - 49) * 0.7;
      const k = layer(x, yy), r = ramps[k];
      return (Math.round(x) * 7 + Math.round(y) * 11) % 19 < 2 ? r[0] : r[1];
    });
    line(49, 19, 49, 61, "K");
    // 上面の草
    grp(() => {
      poly([[5, 19], [17, 10], [61, 10], [50, 19]], (x, y) => y < 12 ? "u" : (x * 3 + y * 7) % 11 < 2 ? "s" : "t");
      for (let x = 6; x <= 49; x++) rect(x, 19, 1, 2 + ((x * 7) % 5 < 2 ? 2 : (x % 3 === 0 ? 1 : 0)), (lx, ly) => ly < 20 ? "t" : "s");
      for (let i = 0; i <= 11; i++) rect(49 + i, Math.round(19 - i * 0.75), 1, 3 + (i % 3 === 0 ? 1 : 0), "r");
    });
    [[13, 16], [25, 14], [42, 15], [52, 12], [33, 17], [20, 12]].forEach((p, i) => {
      const s = Math.round(Math.sin(f * TAU / 24 + i));
      line(p[0], p[1], p[0] - 2 + s, p[1] - 4, "s");
      line(p[0], p[1], p[0] + s, p[1] - 5, "t");
      line(p[0] + 1, p[1], p[0] + 2 + s, p[1] - 3, "r");
    });
    ell(37, 10, 2, 2, "XY"); dot(37, 10, "o");
    // 埋まった石
    ell(13, 33, 3, 2.2, "MOPQ"); ell(43, 43, 3.5, 2.5, "2345"); ell(31, 56, 3, 2, "3456");
    // 貝の化石
    grp(() => {
      ell(22, 43, 7, 6.5, "STUUW");
      poly([[18, 47], [26, 47], [24, 51], [20, 51]], "T");
    });
    for (let k = -2; k <= 2; k++) line(22, 49, 22 + k * 2.8, 38 + Math.abs(k), "R");
    const t = f % 24;
    if (t < 9) sparkle(18, 39, t < 3 ? 2 : t < 6 ? 4 : 2, "p", "W");
    // こぼれる小石
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 59 + Math.round(u * (3 - i));
      const y = 24 + i * 5 + Math.round(u * u * (38 - i * 5));
      grp(() => { rect(x, y, i === 1 ? 3 : 2, 2, ["P", "4", "O"][i]); });
    }
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      grp(() => { rect(4 - i + Math.round(u), 30 + Math.round(u * u * 28) + i * 3, 2, 2, "O"); });
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return terraced_earth_strata_16bit;
},
function(){
const lotus_leaf_platform_16bit = (() => {
  // 蓮の葉の足場
  const S = 72;
  const P = 2;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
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
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    const ph = f * TAU / 48;
    const dy = Math.round(2 * Math.sin(ph));
    // 水面
    ell(34, 46, 30, 13, "wxxy");
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      for (let a = 0; a < 100; a++) {
        const an = a * TAU / 100;
        const x = Math.round(34 + Math.cos(an) * (26 + u * 4)), y = Math.round(46 + Math.sin(an) * (10 + u * 3));
        if (y > 44) dot(x, y, u < 0.5 ? "z" : "y");
      }
    }
    // 葉の厚みと本体
    const cy = 35 + dy;
    const cut = (x, y) => {
      const a = Math.atan2((y - cy) * 2, x - 34);
      return Math.abs(a + 0.75) < 0.16;
    };
    const leaf = (ox, oy, rx, ry, fn) => rect(ox - rx, oy - ry, rx * 2 + 1, ry * 2 + 1, (x, y) => {
      const nx = (x - ox) / rx, ny = (y - oy) / ry, d = nx * nx + ny * ny;
      if (d > 1 || (cut(x, y) && d > 0.12)) return null;
      return fn(nx, ny, d);
    });
    grp(() => {
      leaf(34, cy + 4, 27, 13, () => "q");
      leaf(34, cy + 2, 27, 13, (nx) => nx < -0.3 ? "s" : "r");
      leaf(34, cy, 27, 13, (nx, ny, d) => {
        if (d > 0.82) return ny < -0.2 ? "u" : nx < 0 ? "u" : "t";
        if (d > 0.68) return ny < 0 ? "r" : "s";
        return nx + ny < -0.6 ? "u" : nx + ny < 0.5 ? "t" : "s";
      });
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.2;
        line(34, cy, 34 + Math.cos(a) * 21, cy + Math.sin(a) * 10, "s");
        line(34 + Math.cos(a) * 12, cy + Math.sin(a) * 6, 34 + Math.cos(a + 0.2) * 19, cy + Math.sin(a + 0.2) * 9, "s");
      }
      ell(34, cy, 2.5, 1.5, "u");
    });
    // 転がる水玉
    const x = 33 + Math.round(9 * Math.sin(ph + 1));
    const by = cy - 3 + Math.round(Math.abs(Math.cos(ph + 1)) * -1 + 1);
    ell(x + 1, by + 4, 5, 2, "r");
    grp(() => { ell(x, by, 5.5, 5, "xyzzW"); });
    rect(x - 3, by - 3, 2, 2, "W"); dot(x + 2, by + 2, "W");
    ell(19, cy + 3, 1.8, 1.4, "yzW"); ell(47, cy + 5, 1.4, 1.2, "zW");
    // 蓮のつぼみ
    grp(() => { rod(56, 45, 57, 27, 1.1, 1.1, "rst"); });
    grp(() => {
      ell(57, 22, 4.5, 7, "IXJY");
      poly([[52, 23], [57, 28], [55, 18]], "X"); poly([[62, 23], [57, 28], [59, 18]], "I");
    });
    if (f % 24 < 6) sparkle(12, 52, 2, "z", "W");
    if (f % 24 >= 12 && f % 24 < 18) sparkle(52, 53, 2, "z", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lotus_leaf_platform_16bit;
},
function(){
const red_ink_pad_16bit = (() => {
  // 朱肉
  const S = 72;
  const P = 2;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 丸い棒（左上が明るい）
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    let a;
    if (f < 28) a = 1;
    else if (f < 34) a = 1 - (f - 27) / 6;
    else if (f < 40) a = 0;
    else a = (f - 39) / 8;
    const ang = a * 1.75;
    const d = 22 * (0.46 * Math.cos(ang) - 0.62 * Math.sin(ang));
    const hy = 34;
    const lid = () => {
      const cy = hy + d, ry = Math.max(2, Math.abs(d));
      const open = d < 0;
      grp(() => {
        ell(34, cy + (open ? -1 : -4), 22.5, ry + 0.5, "0112");
        if (!open) rect(12, cy - 4, 45, 4, (x) => Math.abs(x - 34) < 22 ? "1" : null);
        ell(34, cy + (open ? 0 : -4), 22.5, ry, "mnop");
        ell(34, cy + (open ? 0 : -4), 20.5, Math.max(1, ry - 1.5), "0112");
        if (ry > 6) {
          const yy = cy + (open ? 0 : -4);
          if (open) {
            ell(34, yy, 16, ry - 4, "1223");
            for (let k = 0; k < 8; k++) glint(22 + k, yy - ry * 0.3 - k * 0.6, k > 1 && k < 6 ? "4" : "3");
          } else {
            for (let k = 0; k < 5; k++) {
              const t = k * TAU / 5 - 1.57;
              ell(34 + Math.cos(t) * 6, yy + Math.sin(t) * 2.8, 3.6, 2, "nop");
            }
            ell(34, yy, 3, 1.5, "mn");
            line(18, yy - 2, 24, yy - 6, "5");
          }
        }
      });
    };
    if (d < 0) lid();
    // 容器
    grp(() => {
      ell(34, 54, 22.5, 10, "0112");
      rect(12, 44, 45, 11, (x) => {
        const u = (x - 34) / 22.5;
        return Math.abs(u) > 0.99 ? null : u < -0.75 ? "1" : u < -0.45 ? "3" : u < 0.4 ? "1" : "0";
      });
      for (let x = 13; x <= 55; x++) {
        const u = (x - 34) / 22.5, y = Math.round(54 + Math.sqrt(Math.max(0, 1 - u * u)) * 8);
        rect(x, y, 1, 2, x < 26 ? "p" : x < 44 ? "o" : "n");
      }
    });
    grp(() => {
      ell(34, 44, 22.5, 10.5, "mnopp");
      ell(34, 44, 19.5, 8.5, "0");
    });
    ell(34, 44, 18, 7.5, "abccd");
    ell(34, 42.5, 15, 5.5, "bcdde");
    for (let i = 0; i < 22; i++) dot(22 + (i * 17) % 25, 40 + (i * 7) % 8, i % 2 ? "c" : "e");
    const gx = 22 + Math.round((Math.sin(f * TAU / 48) + 1) * 6);
    rect(gx, 40, 6, 1, "e"); rect(gx + 1, 39, 4, 1, "Y"); dot(gx + 8, 41, "Y");
    if (d >= 0) lid();
    else { grp(() => { rect(25, 33, 5, 3, "o"); rect(39, 33, 5, 3, "n"); }); }
    if (f < 8) sparkle(47, 41, f < 3 ? 2 : 3, "e", "W");
    if (f >= 34 && f < 38) { line(8, 40, 4, 37, "n"); line(60, 40, 64, 37, "n"); line(8, 48, 4, 49, "n"); line(60, 48, 64, 49, "n"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_ink_pad_16bit;
},
function(){
const t_square_ruler_16bit = (() => {
  // T定規
  const S = 76;
  const P = 4;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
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
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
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
    const t = (f + 16) % 48;
    let y, p1 = 0, p2 = 0, px = -1, py = 0;
    if (t < 20) { y = 22; p1 = t / 19; px = 1; }
    else if (t < 28) { p1 = 1; y = 22 + Math.round((t - 19) * 18 / 8); }
    else if (t < 44) { p1 = 1; y = 40; p2 = (t - 28) / 15; px = 2; }
    else { p1 = 1; p2 = 1; y = 40 - Math.round((t - 43) * 18 / 4); }
    // 製図用紙
    poly([[11, 6], [62, 6], [62, 62], [11, 62]], (x, yy) => x > 60 || yy > 60 ? "5" : (x % 7 === 0 || yy % 7 === 0) ? "z" : "U");
    ell(15, 10, 2, 2, "bcde"); ell(58, 10, 2, 2, "bcde"); ell(58, 58, 2, 2, "bcde"); ell(15, 58, 2, 2, "bcde");
    if (p1 > 0) rect(16, 20, Math.max(1, Math.round(p1 * 40)), 2, "2");
    if (p2 > 0) rect(16, 38, Math.max(1, Math.round(p2 * 40)), 2, "2");
    // 透明な目盛り板
    grp(() => {
      rect(11, y, 53, 10, (x, yy) => {
        if (yy < y + 1) return "W";
        if (yy > y + 8) return "x";
        const s = ((x - yy * 1 - f) % 48 + 48) % 48;
        if (s < 3) return "W";
        if (Math.round(x) % 7 === 0) return "y";
        return (Math.round(x) + Math.round(yy)) % 2 ? "z" : "E";
      });
      for (let x = 16; x <= 60; x += 2) rect(x, y + 1, 1, (x - 16) % 10 === 0 ? 4 : 2, "w");
    });
    // 木の頭
    grp(() => {
      box(4, y - 8, 10, 27, "MNOPQ");
      for (let k = 0; k < 3; k++) line(7 + k * 2, y - 5 + k * 3, 7 + k * 2, y + 12 - k * 2, "N");
    });
    for (const s of [y + 1, y + 7]) { grp(() => { ell(10, s, 1.8, 1.8, "mnop"); }); }
    // 鉛筆
    if (px > 0) {
      const p = px === 1 ? p1 : p2;
      const x = 16 + Math.round(p * 40), yy = px === 1 ? 20 : 38;
      grp(() => {
        rod(x + 3, yy - 5, x + 8, yy - 14, 2.6, 2.6, "mnopp");
        poly([[x, yy], [x + 1, yy - 6], [x + 6, yy - 4]], "T");
        poly([[x, yy], [x, yy - 3], [x + 3, yy - 2]], "1");
        rod(x + 7, yy - 13, x + 8, yy - 15, 2.6, 2.6, "IXY");
      });
    } else {
      const k = t < 28 ? 1 : -1;
      line(34, y - 3 * k - (k < 0 ? -9 : 0), 34, y - 6 * k - (k < 0 ? -9 : 0), "3");
      line(44, y - 3 * k - (k < 0 ? -9 : 0), 44, y - 5 * k - (k < 0 ? -9 : 0), "3");
      grp(() => {
        rod(49, 57, 58, 49, 2.6, 2.6, "mnopp");
        poly([[44, 61], [47, 55], [51, 59]], "T");
        rod(57, 50, 59, 48, 2.6, 2.6, "IXY");
      });
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return t_square_ruler_16bit;
},
function(){
const alphorn_16bit = (() => {
  // アルプホルン
  const S = 76;
  const P = 4;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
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
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
    const pts = [];
    const bz = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    for (let i = 0; i <= 16; i++) pts.push([6 + i * 1.7, 24 + i * 1.95]);
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      pts.push([bz(33.2, 46, 43, t), bz(55.2, 70, 36, t)]);
    }
    // 音の輪
    for (let k = 0; k < 4; k++) {
      const u = (f + k * 12) % 48;
      const r = 8 + u * 0.33;
      const col = u < 16 ? "n" : u < 32 ? "i" : "o";
      for (let a = -112; a <= -8; a += 3) {
        const an = a * Math.PI / 180;
        const x = 43 + Math.cos(an) * r, y = 33 + Math.sin(an) * r;
        glint(x, y, col);
        if (u < 30) glint(x, y + 1, "m");
      }
    }
    // 台の支え
    grp(() => { rod(22, 46, 18, 62, 1.2, 1.2, "LMNO"); rod(22, 46, 28, 62, 1.2, 1.2, "LMNO"); });
    grp(() => {
      const n = pts.length;
      for (let i = 0; i < n - 1; i++) {
        const r = 1.7 + Math.pow(i / (n - 2), 2.3) * 6.3;
        rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r + 0.15, "MNOPQ");
      }
      for (const i of [5, 11, 18, 24, 30]) {
        const r = 2 + Math.pow(i / (n - 2), 2.3) * 6.3;
        const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], l = Math.hypot(dx, dy);
        rod(pts[i][0] - dy / l * r, pts[i][1] + dx / l * r, pts[i][0] + dy / l * r, pts[i][1] - dx / l * r, 1.1, 1.1, i % 2 ? "LMN" : "abd");
      }
    });
    // 開いた口
    grp(() => {
      ell(43.3, 34, 9.5, 4.5, "NOPQQ");
      ell(43.3, 34, 7, 3, "L");
      ell(43.3, 35, 4.5, 1.8, "0");
    });
    // 花飾り
    for (const p of [[44, 47], [47, 50], [44, 52]]) { ell(p[0], p[1], 2, 2, "6W"); dot(p[0], p[1], "o"); }
    // 吹き口
    grp(() => { rod(5, 23, 8, 26, 2, 2, "mnop"); ell(5, 22, 2.6, 2.6, "1234"); });
    if (f % 24 < 8) sparkle(36, 44, 2, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return alphorn_16bit;
}
]);
