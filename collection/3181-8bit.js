window.pixelBatch("3181-8bit",[
function(){
const analog_ammeter_8bit = (() => {
  // 電流計　12fps・24コマ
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


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", u: "#fff0de", v: "#fffaf2", W: "#ffffff", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", b: "#a3162a" };
  function scene() {
    const s = ramp01(0.08, 0.3) * 1.08 - ramp01(0.3, 0.42) * 0.1 - ramp01(0.55, 0.95) * 0.98;
    const ang = -1.05 + s * 2.1;
    const px = 11, py = 13;
    // 台座
    poly([[5, 16], [17, 16], [19, 19], [3, 19]], (x, y) => y < 17 ? "T" : "S");
    rect(5, 16, 12, 1, "T");
    // 本体
    rect(3, 3, 16, 13, "S");
    rect(3, 3, 16, 1, "T");
    dot(3, 3, ""); dot(18, 3, ""); dot(3, 15, ""); dot(18, 15, "");
    rect(5, 5, 12, 9, "R");
    rect(5, 5, 12, 9, (x, y) => y === 5 ? "W" : (y === 6 ? "v" : "u"));
    dot(5, 5, "R"); dot(16, 5, "R");
    // 目盛り
    for (let i = 0; i <= 6; i++) {
      const a = -1.05 + i * 0.35;
      dot(px + Math.sin(a) * 7.2, py - Math.cos(a) * 7.2, a > 0.5 ? "c" : "K");
      if (i % 3 === 0) dot(px + Math.sin(a) * 6, py - Math.cos(a) * 6, a > 0.5 ? "c" : "K");
    }
    // 針
    line(px - Math.sin(ang) * 1, py + Math.cos(ang) * 1, px + Math.sin(ang) * 6.5, py - Math.cos(ang) * 6.5, "d");
    dot(px, py, "R"); dot(px, py + 1, "T");
    // 端子
    rect(5, 17, 3, 2, "b"); dot(5, 17, "e"); dot(6, 17, "e");
    rect(14, 17, 3, 2, "R"); dot(14, 17, "T"); dot(15, 17, "T");
    // ガラスの反射
    glint(6, 8, "W"); glint(7, 7, "W"); glint(6, 9, "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return analog_ammeter_8bit;
},
function(){
const school_globe_8bit = (() => {
  // 学習用地球儀　12fps・24コマ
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


  const pal = { K: "#251728", f: "#1b3a7a", g: "#2c5fb8", h: "#4a98f0", A: "#1f5a34", B: "#3a9a52", C: "#7bd478", P: "#d8e6f8", Q: "#ffffff", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", F: "#5a2f14", H: "#8a4a22", J: "#d99552", W: "#ffffff" };
  function scene() {
    const cx = 11.5, cy = 10.5, rad = 6.6, tilt = 0.4;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const phi = TAU * T;
    // 台座
    rect(7, 18, 8, 2, "H"); rect(7, 18, 8, 1, "J");
    rect(10, 16, 3, 2, "H");
    // 金の半円弧
    for (let a = 108; a <= 290; a += 6) {
      const r = a * Math.PI / 180;
      dot(cx + 8.6 * Math.cos(r), cy + 8.6 * Math.sin(r), "n");
    }
    line(4, 15, 8, 19, "n");
    // 地球
    ell(cx, cy, rad, rad, (x, y) => {
      const nx = (x - cx) / rad, ny = (y - cy) / rad, d = nx * nx + ny * ny;
      const nz = Math.sqrt(Math.max(0, 1 - d));
      const xp = nx * ct + ny * st, yp = -nx * st + ny * ct;
      const lat = Math.asin(Math.max(-1, Math.min(1, -yp)));
      const lon = Math.atan2(xp, nz) + phi;
      const l = -0.5 * nx - 0.55 * ny + 0.65 * nz;
      const li = l > 0.45 ? 2 : l > 0.0 ? 1 : 0;
      if (Math.abs(lat) > 1.2) return "PQQ"[li];
      if (Math.sin(lon * 3 + lat * 5 + 1) + Math.sin(lon * 5 - lat * 2) > 1.65 && nz > 0.3) return "PQQ"[li];
      const a = Math.sin(lon * 2 + 1.2) * Math.cos(lat * 1.7) + 0.7 * Math.sin(lon * 3 - lat * 2.5 + 2) + 0.5 * Math.cos(lon * 5 + lat * 3);
      if (a > 0.55) return "ABC"[li];
      return "fgh"[li];
    });
    ell(14, 3, 1, 1, "o");
    glint(9, 7, "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return school_globe_8bit;
},
function(){
const pocket_loupe_8bit = (() => {
  // 観察用ルーペ　12fps・24コマ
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


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", a: "#8e94b8", b: "#d8e2f5", c: "#f6faff", w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee", W: "#ffffff" };
  function scene() {
    const op = ramp01(0.08, 0.4) - ramp01(0.62, 0.94);
    const phi = op * Math.PI / 2;
    const px = 6, py = 6, L = 9, rl = 4;
    const lx = Math.round(px + L * Math.sin(phi)), ly = Math.round(py + L * Math.cos(phi));
    // ケース
    rect(4, 3, 5, 7, "S");
    ell(6.5, 13, 4.5, 6, "RSST");
    rect(4, 3, 1, 6, "T");
    // 腕
    line(px, py, lx, ly, "b");
    ell(px, py, 1.6, 1.6, "aba");
    // レンズ
    ell(lx, ly, rl + 0.4, rl + 0.4, "abcc");
    ell(lx, ly, rl - 1, rl - 1, "zwyy");
    glint(lx - 1, ly - 2, "W"); glint(lx - 2, ly - 1, "W");
    if (op > 0.95) {
      const sp = -2 + 5 * ramp01(0.45, 0.62);
      for (let k = -2; k <= 2; k++) {
        const x = Math.round(lx + sp + k * 0.5), y = ly + k;
        if (Math.hypot(x - lx, y - ly) < rl - 0.6) glint(x, y, "W");
      }
    }
  }

  return function(frame = 0) { return render(frame); };

})();
return pocket_loupe_8bit;
},
function(){
const paint_bucket_8bit = (() => {
  // 筆洗いバケツ　12fps・24コマ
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


  const pal = { K: "#251728", f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#8cc4ff", j: "#d0e8ff", z: "#4fb0ee", w: "#8fd8ff", y: "#d4f4ff", W: "#ffffff", P: "#e2e6f4", O: "#a8aecc" };
  function scene() {
    const sw = Math.round(Math.sin(TAU * T) * 1.1);
    // 持ち手
    let prev = null;
    for (let a = Math.PI; a <= Math.PI * 2 + 0.01; a += 0.2) {
      const k = Math.sin(a - Math.PI);
      const p = [Math.round(11 + 8 * Math.cos(a) + sw * k), Math.round(10 + 7.5 * Math.sin(a))];
      if (prev) line(prev[0], prev[1], p[0], p[1], a < 4.4 ? "P" : "O");
      prev = p;
    }
    // 側面
    poly([[16, 11], [19, 8], [19, 16], [16, 19]], "f");
    // 正面
    rect(3, 11, 13, 9, "h");
    rect(3, 11, 13, 1, "i");
    rect(3, 12, 1, 7, "i");
    rect(3, 17, 13, 1, "g"); rect(3, 19, 13, 1, "g");
    rect(3, 19, 13, 1, "f");
    // 水槽
    poly([[3, 11], [6, 8], [19, 8], [16, 11]], "i");
    poly([[5, 11], [7, 9], [18, 9], [16, 11]], (x, y) => y === 9 ? "w" : (y === 10 ? "z" : "w"));
    line(11, 11, 14, 9, "j");
    // 波紋
    const r1 = 0.5 + 3.5 * ((T * 2) % 1);
    for (let a = 0; a < TAU; a += 0.5) {
      const x = 9 + r1 * Math.cos(a), y = 10 + r1 * 0.45 * Math.sin(a);
      if (y >= 9 && y < 11 && r1 < 3.8) glint(x, y, "W");
    }
    glint(14 + Math.round(Math.sin(TAU * T)), 9, "y");
  }

  return function(frame = 0) { return render(frame); };

})();
return paint_bucket_8bit;
},
function(){
const plaster_bust_8bit = (() => {
  // 石膏像　12fps・24コマ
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


  const pal = { K: "#251728", W: "#ffffff", Q: "#f8f9fd", P: "#e2e6f4", O: "#bcc2dc", N: "#8e94b8" };
  function scene() {
    // 台座
    rect(5, 18, 12, 2, "P"); rect(5, 18, 12, 1, "W"); rect(5, 19, 12, 1, "O");
    rect(6, 16, 10, 2, "O"); rect(6, 16, 10, 1, "Q");
    // 肩と胸
    poly([[3, 16], [4, 13], [8, 11], [14, 11], [18, 13], [19, 16]], (x, y) => x < 8 ? "Q" : x < 14 ? "P" : "O");
    line(6, 15, 8, 13, "O"); line(16, 15, 14, 13, "N"); dot(11, 14, "O"); dot(11, 15, "O");
    // 首
    rect(9, 10, 4, 3, (x) => x < 11 ? "P" : "O");
    // 髪の巻き毛（後ろ）
    for (const [x, y, r] of [[6.5, 6, 1.7], [15.5, 6, 1.7], [7, 3.5, 1.8], [15, 3.5, 1.8]]) ell(x, y, r, r, "OPQQ");
    // 顔
    ell(11, 7, 4.2, 4.6, "OPQQ");
    // 前髪の巻き毛
    for (const [x, y] of [[8.5, 3.4], [11, 3], [13.5, 3.4]]) { ell(x, y, 1.7, 1.4, "PQQW"); dot(x, y + 2, "N"); }
    // 顔立ち
    rect(8, 6, 2, 1, "N"); rect(12, 6, 2, 1, "N");
    dot(11, 7, "O"); dot(11, 8, "N");
    rect(10, 10, 2, 1, "N");
    // アトリエ光
    const sx = -6 + 34 * T;
    const up = { N: "O", O: "P", P: "Q", Q: "W" };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = g[y * S + x];
      if (up[c] && Math.abs(x + y * 0.4 - sx) < 2.5) g[y * S + x] = up[c];
    }
  }

  return function(frame = 0) { return render(frame); };

})();
return plaster_bust_8bit;
},
function(){
const wooden_mannequin_8bit = (() => {
  // デッサン人形　12fps・24コマ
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


  const pal = { K: "#251728", F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80" };
  function scene() {
    const up = ramp01(0.1, 0.4) - ramp01(0.62, 0.92);
    // 台座
    rect(5, 19, 13, 1, "F"); rect(6, 18, 11, 1, "H");
    // 脚
    for (const lx of [9, 13]) {
      rect(lx, 15, 2, 4, "I"); dot(lx, 15, "J"); dot(lx, 16, "J");
      ell(lx + 1, 17, 1.2, 1.2, "HIJL");
    }
    rect(12, 18, 2, 1, "J");
    // 骨盤・腹・胸
    rect(9, 13, 6, 2, "J"); rect(9, 14, 6, 1, "H");
    rect(10, 12, 4, 1, "I");
    rect(8, 7, 8, 5, "J"); rect(8, 7, 2, 5, "L"); rect(14, 7, 2, 5, "I");
    rect(9, 9, 6, 1, "H");
    // 首と頭
    rect(11, 6, 2, 2, "I");
    ell(12, 4.5, 2.7, 2.6, "HIJL");
    dot(11, 3, "L");
    // 左腕（下ろしたまま）
    ell(17, 8, 1.3, 1.3, "HIJL");
    line(17, 9, 17, 12, "I"); line(18, 9, 18, 12, "I");
    ell(17.5, 13, 1.3, 1.3, "HIJL");
    line(17, 14, 17, 16, "I");
    // 右腕（上がる）
    const L = (a, b) => a + (b - a) * up;
    const sx0 = 8, sy0 = 8;
    const ex = L(7.5, 4.5), ey = L(11.5, 8);
    const hx = L(8, 3.5), hy = L(14.5, 3.5);
    line(sx0, sy0, ex, ey, "I");
    line(ex, ey, hx, hy, "I");
    ell(ex, ey, 1.3, 1.3, "HIJL");
    ell(hx, hy, 1.4, 1.4, "HIJL");
    ell(sx0, sy0, 1.3, 1.3, "HIJL");
  }

  return function(frame = 0) { return render(frame); };

})();
return wooden_mannequin_8bit;
},
function(){
const glockenspiel_8bit = (() => {
  // 鉄琴　12fps・24コマ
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


  const pal = { K: "#251728", F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", a: "#6e7ba0", b: "#aeb9d8", c: "#d8e2f5", d: "#f6faff", W: "#ffffff" };
  function scene() {
    const pA = T, pB = (T + 0.5) % 1;
    const liftA = Math.round(3 * Math.pow(0.5 - 0.5 * Math.cos(TAU * pA), 0.8));
    const liftB = Math.round(3 * Math.pow(0.5 - 0.5 * Math.cos(TAU * pB), 0.8));
    const flA = pA < 0.14, flB = pB < 0.14;
    // 木枠
    poly([[2, 13], [19, 16], [19, 19], [2, 19]], (x, y) => y > 18 ? "F" : y > 17 ? "H" : x < 4 ? "J" : "I");
    rect(2, 13, 2, 6, "I"); rect(18, 16, 2, 3, "H"); rect(2, 19, 17, 1, "F");
    // 音板
    for (let k = 0; k < 6; k++) {
      const x = 3 + k * 3, h = 10 - k * 1.2, y0 = Math.round(18 - h);
      const hit = (k === 1 && flA) || (k === 4 && flB);
      rect(x, y0, 2, 18 - y0, (px, py) => hit ? (px === x ? "W" : "d") : (py === y0 ? "d" : px === x ? "c" : "b"));
      dot(x + 1, y0 + 2, "a"); dot(x + 1, 16, "a");
    }
    // マレット
    const mallet = (hx, hy) => {
      line(hx - 1, hy - 1, hx - 2, hy - 2, "S");
      ell(hx, hy, 1.7, 1.7, "RSTT");
    };
    mallet(7, 7 - liftA);
    mallet(16, 11 - liftB);
  }

  return function(frame = 0) { return render(frame); };

})();
return glockenspiel_8bit;
},
function(){
const school_handbell_8bit = (() => {
  // ハンドベル　12fps・24コマ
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


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", a: "#8a5412", b: "#cf8d1e", c: "#ffcb3d", d: "#fff09a", W: "#ffffff" };
  function scene() {
    const sw = Math.sin(TAU * 2 * T);
    // 持ち手
    rect(10, 2, 3, 7, "S"); rect(10, 2, 1, 7, "T"); rect(12, 3, 1, 6, "R");
    rect(9, 9, 5, 1, "b"); rect(9, 9, 5, 1, "c");
    // 鐘
    for (let y = 10; y <= 17; y++) {
      const u = (y - 10) / 7;
      const hw = 2.5 + 3.3 * Math.pow(u, 2.2);
      for (let x = Math.ceil(11.5 - hw); x <= Math.floor(10.5 + hw); x++) {
        const nx = (x - 11) / hw;
        const v = 0.95 - Math.abs(nx + 0.35) * 0.95;
        g[y * S + x] = "abcd"[Math.max(0, Math.min(3, Math.floor(v * 4)))];
      }
    }
    rect(5, 18, 13, 1, "c"); rect(5, 18, 3, 1, "d"); rect(15, 18, 3, 1, "b");
    rect(10, 19, 2, 1, "b");
    dot(8, 12, "W"); dot(8, 13, "W"); dot(7, 15, "d"); dot(7, 14, "d");
    // 左右に振る（持ち手の付け根が支点）
    const k = 0.13 * sw;
    const keep = g.slice();
    g.fill("");
    for (let y = 0; y < S; y++) {
      const sh = Math.round(k * (y - 4));
      for (let x = 0; x < S; x++) {
        const c = keep[y * S + x];
        if (c && x + sh >= 0 && x + sh < S) g[y * S + x + sh] = c;
      }
    }
    if (Math.abs(sw) > 0.9) {
      const side = sw > 0 ? 1 : -1;
      const bx = 11 + side * 9 + Math.round(k * 14);
      glint(bx, 17, "W"); glint(bx + side, 16, "d"); glint(bx, 15, "d");
    }
  }

  return function(frame = 0) { return render(frame); };

})();
return school_handbell_8bit;
},
function(){
const sewing_kit_8bit = (() => {
  // 裁縫セット　12fps・24コマ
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


  const pal = { K: "#251728", W: "#ffffff", z: "#4fb0ee", w: "#8fd8ff", y: "#d4f4ff", h: "#3f86e0", f: "#1b3a7a", g: "#2c5fb8", b: "#a3162a", c: "#d02432", e: "#ff6a58", o: "#ffcb3d", p: "#fff09a", n: "#cf8d1e" };
  function scene() {
    const L = Math.round(5 + 4 * ramp01(0.1, 0.6) - 4 * ramp01(0.62, 0.7));
    const snap = T > 0.62 && T < 0.72;
    const rise = Math.round(bump(0.15, 0.6) * 1.4);
    // ふた（奥）
    poly([[3, 12], [19, 12], [18, 12 - L], [4, 12 - L]], (x, y) => y === 12 - L ? "W" : y > 10 ? "w" : "y");
    // 内部
    poly([[3, 15], [19, 15], [18, 11], [4, 11]], (x, y) => y < 13 ? "f" : "g");
    // 糸巻き
    rect(9, 9 - rise, 3, 6, "c"); rect(9, 9 - rise, 3, 1, "e"); rect(9, 14 - rise, 3, 1, "b"); dot(10, 11 - rise, "W");
    rect(13, 10 - rise, 3, 5, "o"); rect(13, 10 - rise, 3, 1, "p"); rect(13, 14 - rise, 3, 1, "n"); dot(14, 12 - rise, "W");
    // 針山
    ell(7, 13, 3.4, 2.3, "bcce");
    dot(8, 10, "W"); dot(5, 11, "o"); dot(9, 11, "W");
    // 箱本体
    rect(3, 15, 16, 5, (x, y) => y === 15 ? "W" : y < 18 ? "y" : y < 19 ? "w" : "z");
    rect(3, 15, 16, 1, "W");
    rect(3, 19, 16, 1, "h");
    // 留め金
    rect(10, 14, 3, 3, "o"); rect(10, 14, 3, 1, "p"); dot(11, 16, "n");
    if (snap) { glint(4, 12 - L, "p"); glint(5, 11 - L, "W"); glint(18, 12 - L, "p"); glint(17, 11 - L, "W"); }
  }

  return function(frame = 0) { return render(frame); };

})();
return sewing_kit_8bit;
},
function(){
const kendo_men_8bit = (() => {
  // 剣道の面　12fps・24コマ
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


  const pal = { K: "#251728", k: "#16224a", l: "#233a7a", q: "#3558a8", r: "#a3162a", c: "#d92a35", d: "#ff6a58", R: "#2e2a3a", S: "#4a4558", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff", W: "#ffffff" };
  function scene() {
    const sw = 1.3 * Math.sin(TAU * 2 * T);
    // 面垂れ（左右）
    for (let y = 9; y <= 17; y++) {
      const sh = Math.round(sw * (y - 9) / 8);
      for (let x = 0; x < 3; x++) {
        dot(4 + x + sh, y, (y % 3 === 0) ? "c" : (x === 0 ? "q" : "l"));
        dot(16 + x - sh, y, (y % 3 === 0) ? "c" : (x === 2 ? "k" : "l"));
      }
    }
    // 顎の垂れ
    rect(6, 17, 10, 3, (x, y) => y === 18 ? "c" : (x < 11 ? "q" : "l"));
    // 頭部の布団
    ell(11, 6.5, 8, 4.4, "klqq");
    rect(3, 8, 16, 3, (x, y) => y === 9 ? "c" : (x < 11 ? "q" : "l"));
    for (const x of [6, 9, 12, 15]) dot(x, 5 + (x === 9 || x === 12 ? -1 : 0), "r");
    line(5, 6, 17, 6, "r");
    dot(8, 3, "q");
    // 面金
    rect(5, 10, 12, 8, "R");
    for (const x of [6, 8, 10, 12, 14, 16]) rect(x, 10, 1, 8, x < 11 ? "3" : "2");
    for (const y of [11, 14, 17]) rect(5, y, 12, 1, "4");
    dot(5, 10, "k"); dot(16, 10, "k"); dot(5, 17, ""); dot(16, 17, "");
    rect(8, 15, 6, 1, "S");
    // 光沢
    const sp = 2 + 22 * ramp01(0.15, 0.7);
    if (T > 0.1 && T < 0.78) for (let y = 10; y < 18; y++) for (let x = 5; x < 17; x++) {
      if (g[y * S + x] && g[y * S + x] !== "R" && Math.abs(x + y * 0.7 - sp) < 1.4) glint(x, y, "W");
    }
  }

  return function(frame = 0) { return render(frame); };

})();
return kendo_men_8bit;
}
]);
