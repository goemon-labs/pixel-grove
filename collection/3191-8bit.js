window.pixelBatch("3191-8bit",[
function(){
const kyudo_bow_8bit = (() => {
  // 弓道の和弓　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", P: "#e2e6f4", Q: "#f8f9fd", N: "#9aa0c0", n: "#cf8d1e", o: "#ffcb3d", W: "#ffffff" };
  function scene() {
    let d = 0;
    if (T < 0.42) d = 2.3 * ramp01(0.05, 0.38);
    else if (T < 0.92) { const u = (T - 0.42) / 0.5; d = 2.3 * Math.cos(TAU * 3 * u) * (1 - u) * (1 - u); }
    d = Math.round(d);
    const top = 2, bot = 19;
    const bx = (y) => 15 - 6.5 * Math.sin(Math.PI * Math.pow((y - top) / (bot - top), 1.5));
    const rad = (y) => 0.7 + 1.0 * Math.sin(Math.PI * (y - top) / (bot - top));
    // 弓本体
    for (let y = top; y <= bot; y++) {
      const x = bx(y), r = rad(y);
      for (let xx = Math.round(x - r); xx <= Math.round(x + r); xx++) dot(xx, y, "R");
      dot(Math.round(x - r), y, "S");
      if (y % 4 < 2 && y > 4 && y < 17) dot(Math.round(x - r), y, "T");
    }
    // 握り革
    for (let y = 11; y <= 14; y++) {
      const x = bx(y), r = rad(y);
      for (let xx = Math.round(x - r); xx <= Math.round(x + r); xx++) dot(xx, y, (xx + y) % 2 ? "P" : "Q");
    }
    dot(Math.round(bx(10)), 10, "n"); dot(Math.round(bx(15)), 15, "n");
    // 弦
    const nk = 11;
    line(15, top, 15 + d, nk, "Q");
    line(15 + d, nk, 15, bot, "Q");
    // 金具
    dot(15, top, "o"); dot(15, bot, "o");
  }

  return function(frame = 0) { return render(frame); };

})();
return kyudo_bow_8bit;
},
function(){
const line_marker_8bit = (() => {
  // ライン引き　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff", "3": "#aeb9d8", W: "#ffffff", P: "#e2e6f4" };
  function scene() {
    const bob = Math.round(Math.sin(TAU * 4 * T));
    const rot = TAU * T / 3;
    const out = bump(0.08, 0.92);
    // 押手
    line(7, 9, 2, 3, "S"); line(8, 9, 3, 3, "T");
    line(2, 3, 4, 2, "R"); line(3, 2, 4, 2, "T");
    // ホッパー
    const y0 = 7 + bob;
    rect(5, y0 + 1, 13, 6, (x, y) => y === y0 + 1 ? "j" : y > y0 + 4 ? "f" : x < 9 ? "h" : "g");
    rect(7, y0 - 1, 9, 2, "i"); rect(8, y0 - 1, 4, 1, "j");
    rect(9, y0 + 3, 6, 2, "f"); rect(9, y0 + 3, 6, 1, "g");
    rect(10, y0 + 7, 3, 2, "R");
    // 車輪
    for (const cx of [6, 16]) {
      const cy = 16;
      ell(cx, cy, 3.2, 3.2, "RSTS");
      ell(cx, cy, 1.6, 1.6, "T");
      for (let k = 0; k < 3; k++) {
        const a = rot + k * TAU / 3;
        dot(cx + Math.cos(a) * 2.3, cy + Math.sin(a) * 2.3, "3");
      }
      dot(cx, cy, "P");
    }
    // 石灰の粉
    const len = Math.round(3 * out);
    for (let k = 0; k < len; k++) glint(11 + (k % 2), 17 + k, k % 2 ? "P" : "W");
    if (out > 0.4) { glint(10, 19, "W"); glint(13, 19, "P"); }
  }

  return function(frame = 0) { return render(frame); };

})();
return line_marker_8bit;
},
function(){
const gym_mat_8bit = (() => {
  // 体操マット　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", A: "#1f5a34", B: "#3a9a52", C: "#7bd478", W: "#ffffff" };
  function scene() {
    const s = 3.2 * bump(0.1, 0.55) - 0.9 * bump(0.55, 0.8);
    const ty = s > 1.6 ? 4 : 3;
    // 右側面
    poly([[15, 12], [19, ty], [19, ty + 6], [15, 18]], (x) => x < 17 ? "t" : "s");
    // 前面
    rect(2, 12, 13, 6, "t");
    rect(2, 12, 13, 1, "v");
    rect(2, 17, 13, 1, "s");
    for (const x of [5, 9, 13]) rect(x, 13, 1, 4, "s");
    // 持ち手ループ
    for (const x of [5, 11]) {
      ell(x, 15, 2.6, 1.8, "ABC");
      rect(x - 1, 14, 3, 2, "t");
    }
    // 上面（へこみあり）
    poly([[2, 12], [6, ty], [19, ty], [15, 12]], (x, y) => {
      const dd = s * Math.exp(-(Math.pow((x - 11) / 5.5, 2) + Math.pow((y - 8) / 2.5, 2)));
      return dd > 1.6 ? "s" : dd > 0.5 ? "t" : (y < ty + 3 ? "v" : "u");
    });
    line(2, 12, 15, 12, "u");
    line(4, 11, 7, 5, "t"); line(7, 5, 17, 5, "t"); line(17, 5, 14, 11, "t");
    if (s > 0.5) glint(16, ty + 1, "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return gym_mat_8bit;
},
function(){
const ball_cart_8bit = (() => {
  // ボールかご　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff", O: "#bcc2dc", P: "#e2e6f4", W: "#ffffff", o: "#ffcb3d", b: "#3f86e0" };
  function scene() {
    const bulge = Math.round(1.2 * Math.sin(TAU * T));
    const bnc = (i, a) => -Math.round(a * Math.max(0, Math.sin(TAU * (T * 2 + i * 0.37))));
    // 脚とキャスター
    line(4, 14, 3, 18, "3"); line(18, 14, 19, 18, "3");
    line(5, 14, 17, 18, "3"); line(17, 14, 5, 18, "3");
    dot(3, 19, "R"); dot(19, 19, "R");
    // かごの奥
    poly([[3, 8], [19, 8], [18, 14], [4, 14]], "f");
    // ボール
    const ball = (cx, cy, v) => ell(cx, cy, 2.8, 2.8, (x, y, nx, ny) => {
      const u = (nx * 0.8 + ny * 0.6) * (v ? 1 : -1);
      if (Math.abs(u) < 0.25) return "o";
      if (u > 0.55) return "b";
      return nx + ny < -0.4 ? "W" : "P";
    });
    ball(6, 6 + bnc(0, 1.2), 1);
    ball(11, 5 + bnc(1, 1.2), 0);
    ball(16, 6 + bnc(2, 1.2), 1);
    ball(8, 10 + bnc(3, 2), 0);
    ball(14, 10 + bnc(4, 2), 1);
    // 網
    for (let y = 9; y <= 14; y++) {
      const eL = Math.round(3 + (y - 8) * 0.15 + bulge * Math.sin((y - 8) / 6 * Math.PI) * 0.8);
      const eR = Math.round(19 - (y - 8) * 0.15 - bulge * Math.sin((y - 8) / 6 * Math.PI) * 0.8);
      for (let x = eL; x <= eR; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) dot(x, y, "g");
      dot(eL, y, "h"); dot(eR, y, "f");
    }
    // ふちの銀パイプ
    rect(3, 8, 17, 1, "3"); rect(3, 8, 17, 1, "4"); rect(3, 8, 3, 1, "5");
    rect(3, 14, 16, 1, "3");
  }

  return function(frame = 0) { return render(frame); };

})();
return ball_cart_8bit;
},
function(){
const starter_pistol_8bit = (() => {
  // 競技用ピストル　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff", U: "#b8401a", V: "#f27a22", X: "#ffa94a", W: "#ffffff", P: "#e2e6f4", O: "#bcc2dc", n: "#cf8d1e" };
  function scene() {
    const rec = bump(0.12, 0.4);
    const trig = T > 0.08 && T < 0.3 ? 1 : 0;
    const dx = 1 - Math.round(rec * 1.3);
    // 銃把
    rect(3 + dx, 15, 4, 5, (x) => x < 5 + dx ? "T" : "S");
    rect(3 + dx, 19, 4, 1, "n");
    for (const y of [16, 18]) rect(3 + dx, y, 4, 1, "R");
    // トリガー
    dot(9, 15, "3"); dot(10, 16, "3"); dot(11, 16, "3");
    dot(9 - trig, 16, "R");
    // スライド
    rect(2 + dx, 11, 13, 4, (x, y) => y === 11 ? "5" : y === 14 ? "2" : y === 12 ? "4" : "3");
    for (const x of [4, 6, 8]) rect(x + dx, 12, 1, 3, "2");
    // 銃口キャップ
    rect(15 + dx, 11, 3, 4, (x, y) => y === 11 ? "X" : y > 13 ? "U" : "V");
    rect(17 + dx, 12, 1, 2, "R");
    // 照準とハンマー
    rect(14 + dx, 10, 1, 1, "3"); rect(3 + dx, 10, 2, 1, "S");
    // 斜め上向きに傾ける
    const keep = g.slice();
    g.fill("");
    for (let x = 0; x < S; x++) {
      const sh = -Math.round((x - 3) * 0.25);
      for (let y = 0; y < S; y++) {
        const c = keep[y * S + x];
        if (c && y + sh >= 0) g[(y + sh) * S + x] = c;
      }
    }
    // 白い煙玉
    const t = (T - 0.14) / 0.62;
    if (t > 0 && t < 1) {
      const r = t < 0.5 ? 0.8 + 1.6 * t : 1.6 * (1 - t) * 2 + 0.2;
      const py = 7 - 3.5 * t;
      ell(17, py, Math.max(0.6, r), Math.max(0.6, r), "OPWW");
      if (r > 1.4) { dot(15, py + 1, "P"); dot(19, py + 1, "P"); }
    }
  }

  return function(frame = 0) { return render(frame); };

})();
return starter_pistol_8bit;
},
function(){
const tamaire_basket_8bit = (() => {
  // 玉入れのかご　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", W: "#ffffff", P: "#e2e6f4", Q: "#f8f9fd", O: "#bcc2dc", N: "#8e94b8" };
  function scene() {
    const dt = T - 0.46;
    const shear = dt > 0 ? Math.round(1.6 * Math.exp(-dt * 5) * Math.sin(TAU * 3 * dt) * 1.6) : 0;
    // 土台と棒
    rect(7, 19, 8, 1, "O"); rect(8, 18, 6, 1, "P");
    rect(10, 14, 3, 4, (x) => x < 11 ? "Q" : x < 12 ? "P" : "N");
    // 玉
    const tEnd = 0.44;
    let ball = null;
    if (T < tEnd) {
      const t = T / tEnd;
      ball = [4 + 7 * t, 17 - 10 * t - 8.5 * 4 * t * (1 - t)];
    } else if (T < 0.62) {
      const u = (T - tEnd) / (0.62 - tEnd);
      ball = [11, 7 + 4 * u * u];
    }
    // かごの内側
    ell(11, 7, 7.3, 2.1, "R");
    if (ball) ell(ball[0], ball[1], 1.7, 1.7, "bcce");
    // 網
    for (let y = 8; y <= 14; y++) {
      const u = (y - 8) / 6;
      const hw = 7 - 4 * u;
      const cx = 11 + shear * u;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        dot(x, y, ((x + y) % 3 === 0 || (x - y + 30) % 3 === 0) ? "N" : (x < cx - 1 ? "Q" : "P"));
      }
    }
    // 赤いふち
    for (let a = 0; a < TAU; a += 0.15) {
      const x = 11 + 7.2 * Math.cos(a), y = 7 + 2.2 * Math.sin(a);
      dot(x, y, Math.sin(a) > 0 ? (Math.cos(a) < -0.3 ? "d" : "c") : "b");
    }
    if (ball && T > tEnd && ball[1] < 8) dot(10, 5, "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return tamaire_basket_8bit;
},
function(){
const cheering_megaphone_8bit = (() => {
  // 応援メガホン　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff", W: "#ffffff", p: "#fff09a" };
  function scene() {
    const c = Math.max(bump(0.05, 0.3), bump(0.4, 0.65));
    const ang = 0.28 - 0.12 * c;
    const L = 15;
    const hi = T > 0.7 ? 19 - 16 * ramp01(0.7, 0.98) : -99;
    function mega(px, py, a, ramp, band) {
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dx = x - px, dy = y - py;
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const u = -ly / L;
        if (u < 0 || u > 1.03) continue;
        const hw = 1.3 + 2.0 * Math.pow(Math.min(1, u), 1.1);
        if (Math.abs(lx) > hw) continue;
        let col;
        if (u > 0.94) col = (Math.abs(lx) < hw - 1) ? "R" : band;
        else if (u < 0.1) col = "R";
        else if (u > 0.7 && u < 0.78) col = "W";
        else {
          const v = 0.95 - Math.abs(lx / hw + 0.4) * 0.9;
          const k = Math.max(0, Math.min(3, Math.floor(v * 4)));
          col = ramp[k];
          if (Math.abs(y - hi) < 1.2) col = ramp[Math.min(3, k + 1)];
        }
        g[y * S + x] = col;
      }
    }
    mega(10, 19, -ang, "bcde", "b");
    mega(12, 19, ang, "ghij", "g");
    if (c > 0.9) { glint(11, 3, "W"); glint(10, 3, "p"); glint(12, 3, "p"); glint(11, 2, "p"); }
  }

  return function(frame = 0) { return render(frame); };

})();
return cheering_megaphone_8bit;
},
function(){
const euphonium_horn_8bit = (() => {
  // ユーフォニアム　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff", W: "#ffffff" };
  function scene() {
    const p = [0, 1, 2].map(i => Math.round(2 * bump(0.05 + i * 0.25, 0.28 + i * 0.25)));
    // 口金とリードパイプ
    rect(2, 10, 2, 2, "3"); dot(2, 10, "5"); dot(2, 9, "4"); dot(3, 9, "2");
    // ベル
    for (let y = 2; y <= 10; y++) {
      const hw = 1.8 + 3.2 * Math.pow((10 - y) / 8, 1.8);
      for (let x = Math.ceil(14 - hw); x <= Math.floor(14 + hw); x++) {
        const v = 1 - Math.abs((x - 14) / hw + 0.3) * 0.85;
        dot(x, y, "mnop"[Math.max(0, Math.min(3, Math.floor(v * 4)))]);
      }
    }
    ell(14, 3, 3.6, 1.1, "R");
    rect(9, 2, 11, 1, "p"); dot(9, 2, "o"); dot(19, 2, "n");
    rect(13, 10, 3, 4, (x) => x < 14 ? "o" : "n");
    // 巻き管
    for (let a = 0; a < TAU; a += 0.1) {
      const x = 9 + 5 * Math.cos(a), y = 13 + 5 * Math.sin(a);
      const nxa = Math.cos(a - Math.PI * 1.25);
      ell(x, y, 1.3, 1.3, nxa > 0.3 ? "o" : nxa < -0.5 ? "m" : "n");
      if (nxa > 0.7) dot(x, y, "p");
    }
    // ピストン
    for (let i = 0; i < 3; i++) {
      const x = 3 + i * 3;
      rect(x, 7, 2, 4, "3"); rect(x, 7, 1, 4, "5");
      dot(x, 6 + p[i], "2");
      rect(x - 1, 4 + p[i], 3, 2, "4"); dot(x - 1, 4 + p[i], "5"); dot(x - 1, 5 + p[i], "2");
    }
    // ベルの光沢
    const sx = 9 + 10 * ramp01(0.3, 0.9);
    if (T > 0.3 && T < 0.9) { glint(sx, 5, "W"); glint(sx - 1, 6, "W"); }
  }

  return function(frame = 0) { return render(frame); };

})();
return euphonium_horn_8bit;
},
function(){
const shogi_clock_8bit = (() => {
  // 対局時計　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80", n: "#cf8d1e", o: "#ffcb3d", v: "#fffaf2", W: "#ffffff" };
  function scene() {
    const s = ramp01(0.1, 0.18) - ramp01(0.78, 0.88);
    const lOff = Math.round(2 * (1 - s)), rOff = Math.round(2 * s);
    const btn = (x, off) => {
      rect(x, 3 + off, 5, 4, (px, py) => py === 3 + off ? "e" : (py > 5 + off ? "b" : "d"));
      dot(x, 3 + off, "L"); dot(x + 4, 3 + off, "c");
      rect(x - 1, 7, 7, 1, "R");
    };
    btn(4, lOff);
    btn(14, rOff);
    // 本体
    rect(2, 8, 18, 11, (x, y) => y === 8 ? "L" : y > 17 ? "F" : y > 15 ? "H" : "I");
    rect(2, 8, 18, 1, "L");
    rect(10, 10, 1, 7, "H");
    rect(11, 10, 1, 7, "J");
    // 文字盤
    const prog = ramp01(0.18, 0.6) - ramp01(0.8, 0.95);
    const face = (cx, cy, hour, min) => {
      ell(cx, cy, 3.9, 3.9, "n");
      ell(cx, cy, 3.1, 3.1, "v");
      for (const [dx, dy] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) dot(cx + dx, cy + dy, "K");
      line(cx, cy, cx + Math.sin(min) * 2.8, cy - Math.cos(min) * 2.8, "K");
      line(cx, cy, cx + Math.sin(hour) * 1.8, cy - Math.cos(hour) * 1.8, "c");
      dot(cx, cy, "K");
      dot(cx - 2, cy - 2, "W");
    };
    face(6, 13, 0.6 + 0.9 * prog, 3.4 + 0.5 * prog);
    face(16, 13, 4.0, 1.2 + 0.9 * prog);
  }

  return function(frame = 0) { return render(frame); };

})();
return shogi_clock_8bit;
},
function(){
const championship_flag_8bit = (() => {
  // 優勝旗　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", W: "#ffffff" };
  function scene() {
    const dy = (x) => Math.round(1.4 * Math.sin(TAU * ((x - 4) / 10 - T)) * (0.3 + (x - 4) / 20));
    // 竿先と横棒
    rect(11, 2, 1, 1, "p"); rect(10, 3, 3, 1, "o"); dot(11, 3, "p");
    rect(2, 4, 18, 2, "o"); rect(2, 4, 18, 1, "p"); rect(2, 5, 18, 1, "n");
    dot(2, 4, "o"); dot(19, 4, "o");
    // 房
    for (const x of [2, 19]) { rect(x, 6, 1, 3, "n"); dot(x, 9, "o"); dot(x, 10, "m"); }
    // 旗
    const star = [".....", "..o..", "ooooo", ".ooo.", "oo.oo"];
    for (let x = 4; x <= 18; x++) {
      const d = dy(x);
      const sh = Math.cos(TAU * ((x - 4) / 10 - T));
      const idx = sh > 0.55 ? 3 : sh > 0.1 ? 2 : sh > -0.4 ? 1 : 0;
      for (let v = 0; v <= 8; v++) {
        let col = "bcde"[idx];
        if (v === 0 || x === 4 || x === 18 || v === 8) col = idx > 2 ? "p" : "o";
        else {
          const sx = x - 9, sv = v - 2;
          if (sx >= 0 && sx < 5 && sv >= 0 && sv < 5 && star[sv][sx] === "o") col = idx > 2 ? "p" : "o";
        }
        dot(x, 7 + v + d, col);
      }
      dot(x, 16 + d, x % 2 ? "n" : "o");
      if (x % 2 === 0) dot(x, 17 + d, "n");
    }
    glint(6, 9 + dy(6), "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return championship_flag_8bit;
}
]);
