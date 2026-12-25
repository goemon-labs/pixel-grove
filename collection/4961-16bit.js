window.pixelBatch("4961-16bit",[
function(){
const liebig_condenser_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const ORG = ["#8a3210","#c2521a","#ee7a22","#ff9c32","#ffc56a"];
  const SKY = ["#4a7fa8","#6fa9cc","#96cce6","#bee6f6","#e8faff"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];

  function scene(f, ph) {
    const WATER = "#6cbcf0";
    // スタンド
    part(() => { rect(29, 29, 3, 31, GRY[2]); rect(29, 29, 1, 31, GRY[4]); rect(21, 60, 20, 3, DRK[2]); });
    // 加熱器と炎
    part(() => { rect(6, 58, 16, 4, GRY[1]); rect(11, 52, 6, 6, GRY[3]); rect(9, 51, 10, 2, GRY[2]); });
    const fl = [0, 1, 2, 1][Math.floor(f / 2) % 4];
    poly([[10, 51], [12, 45 - fl], [14, 47], [16, 44 + fl], [18, 51]], "#3670cc");
    poly([[12, 51], [14, 46 - fl], [16, 51]], "#9ad4ff");
    // 加熱フラスコ
    part(() => {
      rect(11, 16, 6, 16, "#bee6f6");
      ell(14, 36, 10.5, 10.5, "#bee6f6");
    });
    ell(14, 36, 9, 9, ORG, ["#bee6f6"]);
    rect(4, 26, 21, 9, "#bee6f6", ORG);
    rect(6, 35, 17, 1, ORG[4], ORG);
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 16;
      const bx = 8 + (k * 7) % 13, by = 43 - t * 0.6;
      if (by > 35) { dot(bx, by, "#fff6a8"); dot(bx + 1, by, ORG[4]); }
    }
    seg(8, 32, 6, 38, 0.6, 0.6, "#ffffff");
    part(() => rect(10, 12, 8, 5, WOOD));
    // 蒸気
    for (let k = 0; k < 4; k++) {
      const y = 34 - ((f + k * 6) % 24);
      if (y > 17) glint(13 + Math.round(Math.sin(y * 0.8 + k)), y, "#ffffff");
    }
    // 冷却水の口
    part(() => { seg(27, 25, 32, 15, 1.8, 1.8, SKY); seg(43, 31, 39, 40, 1.8, 1.8, SKY); });
    // 二重管
    part(() => seg(14, 14, 22, 17, 2.6, 2.6, "#bee6f6"));
    part(() => {
      seg(22, 17, 49, 35, 6.4, 6.4, ["#2c5c9c", "#3670cc", "#4f9eea", WATER, "#bee6f6"]);
    });
    seg(21, 17, 51, 36, 2.2, 2.2, "#e8faff");
    seg(23, 17.5, 50, 35.5, 0.8, 0.8, "#96cce6");
    seg(25, 14, 45, 27, 0.5, 0.5, "#ffffff");
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 48 / 7) % 24) / 24;
      const x = 47 - 23 * t, y = 34 - 15.5 * t;
      glint(x + 2, y - 3, "#ffffff"); glint(x - 3, y + 2, "#bee6f6");
    }
    for (const t0 of [0, 12]) {
      const t = ((f + t0) % 24) / 24;
      dot(22 + 28 * t, 17 + 18.6 * t, "#3670cc"); dot(23 + 28 * t, 18 + 18.6 * t, "#4f9eea");
    }
    part(() => seg(49, 35, 54, 39, 2.4, 1.8, "#bee6f6"));
    // 受け瓶
    part(() => {
      rect(51, 44, 8, 4, "#bee6f6");
      poly([[51, 47], [59, 47], [63, 54], [63, 62], [47, 62], [47, 54]], "#bee6f6");
    });
    rect(49, 55 - (f % 24 > 12 ? 1 : 0), 13, 7, (x, y) => x < 52 ? "#9ad4ff" : "#4f9eea", ["#bee6f6"]);
    rect(49, 55 - (f % 24 > 12 ? 1 : 0), 13, 1, "#e8faff");
    seg(49, 52, 49, 58, 0.5, 0.5, "#ffffff");
    const d = f % 12;
    const y = d < 5 ? 40 + (d > 2 ? 1 : 0) : 41 + (d - 5) * 2.2;
    glint(54, y, "#4f9eea"); glint(54, y + 1, "#4f9eea"); glint(53, y + 1, "#9ad4ff"); glint(54, y - 1, "#9ad4ff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return liebig_condenser_16bit;
},
function(){
const eye_patch_medical_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
    const t = f % 48;
    const lift = t < 10 ? Math.round((10 - t) * 0.8) : t > 40 ? Math.round((t - 40) * 1.0) : 0;
    const sq = t >= 10 && t < 16 ? [3, 2, 1, -1, -1, 0][t - 10] : 0;
    const cx = 29, cy = 35 - lift;
    // テープ
    function tape(x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), nx = -dy / d * 3.4, ny = dx / d * 3.4;
      part(() => {
        poly([[cx + x0 + nx, cy + y0 + ny], [cx + x1 + nx, cy + y1 + ny], [cx + x1 - nx, cy + y1 - ny], [cx + x0 - nx, cy + y0 - ny]], "#f4ecd8");
        seg(cx + x0 - nx * 0.6, cy + y0 - ny * 0.6, cx + x1 - nx * 0.6, cy + y1 - ny * 0.6, 0.5, 0.5, "#d8c8a8");
        for (let k = 0.12; k < 1; k += 0.16) {
          const x = cx + x0 + dx * k, y = cy + y0 + dy * k;
          dot(x, y, "#c8b898"); dot(x + 1, y + 1, "#ffffff");
        }
      });
    }
    tape(-22, -15, -8, -7); tape(22, -15, 8, -7); tape(-20, 17, -8, 9); tape(20, 17, 8, 9);
    // 眼当て本体
    part(() => ell(cx, cy, 22 + sq, 17 - sq, ["#a86448", "#d08c68", "#eeb28a", "#fccca6", "#ffe6cc"]));
    // 縫い目
    for (let a = 0; a < 44; a++) {
      if (a % 2) continue;
      dot(cx + (18.5 + sq) * Math.cos(a * TAU / 44), cy + (13.5 - sq) * Math.sin(a * TAU / 44), "#a86448");
    }
    // 白いガーゼ
    part(() => ell(cx, cy, 14 + sq, 10 - sq, WHT));
    for (let y = -8; y <= 8; y += 3) for (let x = -12; x <= 12; x += 3) if (at(cx + x, cy + y) === WHT[3] || at(cx + x, cy + y) === WHT[2]) dot(cx + x, cy + y, WHT[1]);
    seg(cx - 8, cy - 4, cx - 3, cy - 7, 0.8, 0.8, "#ffffff");
    // 星のシール
    const tw = t >= 16 && t < 40 ? Math.sin((t - 16) / 24 * Math.PI * 3) : 0;
    const sx = 53, sy = 49;
    function star(r, c) {
      const p = [];
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 - Math.PI / 2, rr = k % 2 ? r * 0.48 : r;
        p.push([sx + rr * Math.cos(a), sy + rr * Math.sin(a)]);
      }
      poly(p, c);
    }
    part(() => star(13.5, "#ffffff"));
    part(() => { star(10, YEL); });
    seg(sx - 2, sy - 4, sx - 1, sy - 6, 0.5, 0.5, "#ffffff");
    rect(sx - 3, sy, 1, 2, K); rect(sx + 3, sy, 1, 2, K);
    dot(sx - 1, sy + 3, K); dot(sx, sy + 4, K); dot(sx + 1, sy + 3, K);
    if (tw > 0.2) sparkle(61, 37, Math.round(1 + tw * 3), "#f8c530", "#fff6a8");
    if (tw < -0.2) sparkle(43, 59, Math.round(1 - tw * 3), "#f8c530", "#fff6a8");
    // 貼り付けた瞬間
    if (t >= 10 && t < 16) {
      const d = t - 10;
      for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1], [-1, 0]]) for (let k = 0; k < 3; k++) {
        glint(cx + dx * (20 + d + k) + (dx ? 0 : 0), cy + dy * (15 + d + k), "#d08c68");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return eye_patch_medical_16bit;
},
function(){
const counting_fingers_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];

  function scene(f, ph) {
    const step = Math.floor(f / 4.8);
    const HAND = ["#a45a48", "#cc7c60", "#eaa078", "#fac49a", "#ffe0c0"];
    // 指の曲がり具合（折る順と開く順は親指から）
    function bend(i) {
      const s = f / 4.8;
      return clamp(s - i, 0, 1) - clamp(s - 5 - i, 0, 1);
    }
    // 手首と袖
    part(() => seg(34, 49, 34, 58, 10, 9.5, HAND));
    part(() => { rect(22, 57, 25, 8, BLU); rect(22, 57, 25, 2, WHT[3]); });
    // 手のひら
    part(() => {
      poly([[19, 35], [50, 35], [50, 46], [44, 55], [25, 55], [19, 47]], HAND[2]);
      ell(34, 44, 15, 12, HAND);
    });
    seg(24, 43, 33, 46, 0.5, 0.5, HAND[1]);
    seg(26, 40, 42, 40, 0.5, 0.5, HAND[1]);
    // 四本の指
    const tips = [];
    const F = [[23.5, 37, 17, 11], [31.5, 36, 31, 6], [39.5, 36, 42, 8], [47, 38, 53, 16]];
    F.forEach(([bx, by, tx, ty], j) => {
      const b = bend(j + 1);
      const w = j === 3 ? 3.2 : 3.9;
      const ex = bx + (tx - bx) * (1 - b * 0.9), ey = by + (ty - by) * (1 - b) + 7 * b;
      part(() => {
        if (b < 0.5) {
          seg(bx, by, ex, ey, w + 0.2, w - 0.3, HAND);
          const mx = bx + (ex - bx) * 0.55, my = by + (ey - by) * 0.55;
          seg(mx - 2, my, mx + 1, my, 0.4, 0.4, HAND[1]);
          ell(ex, ey + 1, 1.6, 2.2, "#ffd8cc");
        } else {
          ell(bx, 37, w + 0.5, 4.5 + (1 - b) * 4, HAND);
          ell(bx, 41, w - 0.2, 3.4, HAND);
          seg(bx - 1.5, 39, bx + 1.5, 39, 0.4, 0.4, HAND[1]);
        }
      });
      tips[j + 1] = [ex, ey - 4];
      if (b >= 0.5) tips[j + 1] = [bx, 33];
    });
    // 親指
    const b0 = bend(0);
    const ex = 9 + 23 * b0, ey = 31 + 13 * b0;
    part(() => {
      seg(22, 49, 18 + 6 * b0, 43 + 3 * b0, 5.6, 4.6, HAND);
      seg(18 + 6 * b0, 43 + 3 * b0, ex, ey, 4.4, 3.5, HAND);
      ell(ex, ey, 1.8, 2, "#ffd8cc");
    });
    tips[0] = b0 < 0.5 ? [ex - 1, ey - 6] : [ex, ey - 1];
    // 折った指先の光
    for (let i = 0; i < 5; i++) {
      if (bend(i) < 0.6) continue;
      const fresh = step === i + 1;
      const [x, y] = tips[i];
      sparkle(x, y, fresh ? 3 : (f + i * 3) % 12 < 6 ? 2 : 1, "#f8c530", "#fff6a8");
    }
    // 数え終わりのきらめき
    if (f >= 26 && f < 34) { sparkle(8, 14, f < 29 ? 2 : 1, "#f8c530", "#ffffff"); sparkle(61, 27, f > 29 ? 2 : 1, "#f8c530", "#ffffff"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return counting_fingers_16bit;
},
function(){
const rodeo_machine_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const CRM = ["#b08c68","#d6b890","#ecd9b4","#faf0d4","#fffdf0"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  function scene(f, ph) {
    const a = 0.3 * Math.sin(ph * 2), lift = Math.round(2 * Math.cos(ph * 4));
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [34 + (x - 34) * c - (y - 33) * s, 33 + (x - 34) * s + (y - 33) * c + lift];
    const P = pts => pts.map(p => R(p[0], p[1]));
    const sg = (x0, y0, x1, y1, r0, r1, col) => { const p = R(x0, y0), q = R(x1, y1); seg(p[0], p[1], q[0], q[1], r0, r1, col); };
    const el = (x, y, rx, ry, col) => { const p = R(x, y); ell(p[0], p[1], rx, ry, col); };
    // 柔らかいマット
    part(() => { ell(34, 58, 30, 7, BLU); rect(4, 58, 61, 3, BLU[1], BLU); ell(34, 56, 27, 5, ["#3670cc", "#4f9eea", "#6cb4f4", "#8cccff", "#b4e0ff"]); });
    for (const x of [15, 34, 53]) seg(x, 52, x + (x - 34) * 0.15, 60, 0.4, 0.4, "#2d5cb0");
    // 柱
    part(() => ell(34, 55, 9, 3, DRK));
    part(() => {
      const p = R(34, 40);
      seg(34, 54, p[0], p[1], 4.5, 4, GRY);
      for (let k = 0.25; k < 0.8; k += 0.25) {
        const x = 34 + (p[0] - 34) * k, y = 54 + (p[1] - 54) * k;
        seg(x - 4, y, x + 4, y, 0.8, 0.8, GRY[1]);
      }
    });
    // 尾
    const tw = 4 * Math.sin(ph * 4);
    part(() => { sg(15, 27, 8, 29 + tw / 2, 1.4, 1.2, BRN[2]); sg(8, 29 + tw / 2, 7, 38 + tw, 1.2, 1, BRN[2]); el(7, 40 + tw, 2.8, 3.6, DRK); });
    // 胴体
    part(() => {
      sg(22, 32, 45, 32, 11.5, 10.5, BRN);
      el(23, 30, 9, 9, BRN);
    });
    el(27, 37, 5, 3.6, CRM);
    el(21, 29, 3, 2.6, CRM);
    // 頭と角
    const HORN = CRM;
    part(() => { sg(53, 27, 57, 21, 2.2, 1.6, HORN[1]); sg(57, 21, 55, 15, 1.6, 0.5, HORN[1]); });
    part(() => {
      poly(P([[44, 27], [52, 23], [60, 27], [63, 37], [61, 43], [54, 43], [47, 37]]), BRN);
      el(59, 40, 5.6, 4.6, TAN);
    });
    part(() => { sg(47, 27, 43, 20, 2.4, 1.8, HORN[3]); sg(43, 20, 46, 13, 1.8, 0.5, HORN[3]); });
    part(() => { poly(P([[46, 28], [40, 29], [37, 34], [43, 35], [48, 32]]), BRN[2]); el(42, 32, 2.6, 1.4, PNK[2]); });
    { const e = R(53, 31), e2 = R(61, 31), n = R(57, 40), n2 = R(62, 40);
      for (const q of [e, e2]) { rect(q[0] - 1, q[1] - 1, 3, 4, K); dot(q[0] - 1, q[1] - 1, "#ffffff"); }
      for (const q of [n, n2]) rect(q[0], q[1], 2, 2, BRN[1]);
      sg(50, 28, 55, 29, 0.7, 0.7, BRN[0]); }
    // 鞍と握り手
    part(() => {
      poly(P([[24, 19], [29, 22], [38, 22], [42, 18], [44, 27], [40, 33], [27, 33], [23, 26]]), RED);
      sg(26, 31, 40, 31, 0.8, 0.8, GLD[3]);
      sg(30, 33, 30, 42, 1, 1, DRK[2]);
    });
    part(() => { sg(39, 20, 40, 14, 1.2, 1.2, WOOD[3]); sg(37, 14, 43, 13, 1.6, 1.6, WOOD[2]); });
    // 揺れの線
    if (Math.abs(a) > 0.2) {
      const sx = a > 0 ? 1 : -1;
      const x = a > 0 ? 8 : 61, y = a > 0 ? 14 : 45;
      for (let k = 0; k < 6; k++) { glint(x + k * sx * 0.5 - sx * 2, y - k, "#80859a"); glint(x + k * sx * 0.5 + sx * 2, y - k - 3, "#80859a"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rodeo_machine_16bit;
},
function(){
const bottle_warmer_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const PNK = ["#a8426a","#d86488","#f48ca4","#ffb4c0","#ffe0e2"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];

  function scene(f, ph) {
    const ready = f >= 24;
    const BODY = ["#b89444", "#d8b85c", "#f2d97c", "#fdeea4", "#fffbd8"];
    // 哺乳瓶
    const jig = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      ell(33 + jig, 9, 4.6, 6, ["#a8690f", "#cf8d1e", "#eaa838", "#f8c868", "#ffe2a0"]);
    });
    part(() => cyl(25 + jig, 13, 17, 6, PNK));
    part(() => {
      cyl(23 + jig, 18, 21, 24, ["#8ab4d0", "#a8d0e6", "#c8e6f4", "#e8f8ff", "#ffffff"]);
      rect(24 + jig, 25, 19, 17, (x) => x < 27 + jig ? "#fffdf0" : x > 39 + jig ? "#d6b890" : "#faf0d4");
      rect(24 + jig, 25, 19, 1, "#ffffff");
      for (let y = 22; y < 36; y += 3) rect(37 + jig, y, y % 2 ? 3 : 5, 1, "#3670cc");
      seg(26 + jig, 20, 26 + jig, 34, 0.6, 0.6, "#ffffff");
    });
    // 本体
    part(() => {
      cyl(14, 34, 39, 25, BODY);
      ell(33, 58, 19.4, 4, BODY);
      rect(15, 53, 37, 2, BODY[1], BODY);
    });
    part(() => ell(33, 34, 20, 5, BODY));
    ell(33, 34, 15, 3.4, BODY[0]);
    // 瓶の手前
    part(() => {
      rect(23 + jig, 26, 21, 9, (x) => x < 27 + jig ? "#fffdf0" : x > 39 + jig ? "#d6b890" : "#faf0d4");
      for (let y = 28; y < 35; y += 3) rect(37 + jig, y, y % 2 ? 3 : 5, 1, "#3670cc");
      seg(26 + jig, 26, 26 + jig, 33, 0.6, 0.6, "#ffffff");
    });
    for (let x = 14; x <= 52; x++) {
      const y = Math.round(34 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 20, 2))));
      dot(x, y, BODY[4]); dot(x, y + 1, BODY[1]);
    }
    // 灯と目盛りつまみ
    const lamp = ready ? ["#1f6b38", "#2f9444", "#58bb4c", "#a4e270", "#e4ffc0"] : ["#8a3210", "#c2521a", "#ee7a22", "#ff9c32", "#ffd88a"];
    part(() => ell(33, 48, 6, 6, GRY));
    part(() => ell(33, 48, 4, 4, lamp));
    dot(31, 46, "#ffffff"); dot(32, 46, "#ffffff");
    const glow = (f % 24) % 12 < 6;
    if (glow) for (const [dx, dy] of [[-9, 0], [9, 0], [-7, -5], [7, -5], [-7, 5], [7, 5]]) { glint(33 + dx, 48 + dy, lamp[2]); glint(33 + dx * 1.15, 48 + dy * 1.15, lamp[3]); }
    part(() => { rect(10, 45, 5, 8, BODY[2]); rect(52, 45, 5, 8, BODY[1]); });
    part(() => { rect(18, 61, 7, 3, DRK[3]); rect(42, 61, 7, 3, DRK[3]); });
    // 湯気
    for (const [sx, p] of [[15, 0], [20, 9], [47, 4], [53, 13]]) {
      const t = (f + p) % 16;
      const y = 29 - t;
      for (let k = 0; k < 7; k++) {
        const yy = y - k;
        if (yy < 5) continue;
        const x = sx + Math.round(2 * Math.sin(yy * 0.5 + p));
        glint(x, yy, "#96cce6"); if (k > 1 && k < 5) glint(x + 1, yy, "#bee6f6");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bottle_warmer_16bit;
},
function(){
const ayran_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }


  function scene(f, ph) {
    const COP = ["#5e2418", "#92411f", "#c4662c", "#e89048", "#ffc488"];
    const FOAM = ["#b4bcd2", "#d4dbea", "#eef2f8", "#ffffff", "#ffffff"];
    // 取っ手
    part(() => { bez(46, 30, 63, 29, 58, 43, 3, 3, COP); bez(58, 43, 54, 52, 44, 50, 3, 2.6, COP); });
    // 杯
    part(() => {
      cyl(14, 25, 35, 27, COP);
      ell(31, 51, 17.3, 6, COP);
    });
    part(() => { cyl(22, 56, 19, 4, COP); ell(31, 60, 13, 3, COP); });
    // 打ち出し模様
    rect(15, 32, 33, 1, COP[4]); rect(15, 33, 33, 1, COP[0]);
    rect(15, 49, 33, 1, COP[4]); rect(15, 50, 33, 1, COP[0]);
    for (let j = 0; j < 3; j++) for (let x = 17 + (j % 2) * 3; x < 47; x += 6) {
      const y = 37 + j * 4;
      const lit = Math.abs(x - 14 - ((f * 1.2) % 48)) < 4;
      dot(x, y - 1, lit ? "#fff4d8" : COP[4]); dot(x - 1, y, lit ? "#ffffff" : COP[4]); dot(x + 1, y, COP[1]); dot(x, y + 1, COP[0]); dot(x, y, COP[3]);
    }
    // 縁
    part(() => ell(31, 25, 19, 4.5, COP));
    // 泡
    const s = Math.sin(ph * 2);
    part(() => {
      ell(31, 23, 16.5, 4.5, FOAM);
      ell(22, 19 - s, 8, 7, FOAM);
      ell(33, 15 + s, 10, 8.5, FOAM);
      ell(42, 20 - s * 0.5, 7, 6, FOAM);
      ell(16, 23, 5, 3.5, FOAM);
    });
    // あふれる泡
    part(() => {
      const d = Math.round(3 + 3 * Math.sin(ph));
      seg(17, 24, 16, 34 + d, 3.2, 2.6, FOAM);
      ell(16, 34 + d, 3.2, 3.6, FOAM);
      seg(40, 26, 40, 33 - d / 2, 2.4, 2, FOAM);
    });
    // ぷくぷく泡
    for (const [x, y, p] of [[20, 20, 0], [28, 15, 9], [38, 13, 17], [44, 20, 25], [31, 22, 33], [24, 24, 41]]) {
      const t = (f + p) % 24;
      if (t < 9) { const r = 1 + t / 5; ell(x, y, r + 0.3, r + 0.3, "#b4bcd2"); ell(x, y, r - 0.7, r - 0.7, "#ffffff"); }
      else if (t < 12) { glint(x - 3, y - 2, "#d4dbea"); glint(x + 3, y - 2, "#d4dbea"); glint(x, y - 4, "#d4dbea"); }
    }
    // 青い葉
    const LEAF = ["#0f4a40", "#1a6e52", "#2a9664", "#4cbc78", "#98e4a4"];
    const w = Math.round(Math.sin(ph));
    for (const [x0, y0, x1, y1] of [[40, 13, 53 + w, 6], [41, 14, 55, 17 + w], [39, 12, 41 + w, 4]]) part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = (x1 - x0) * 0.32, dy = (y1 - y0) * 0.32;
      poly([[x0, y0], [mx + dy, my - dx], [x1, y1], [mx - dy, my + dx]], LEAF);
      seg(x0, y0, mx + dx, my + dy, 0.5, 0.5, LEAF[4]);
    });
    // 水滴
    const d = f % 24;
    glint(47, 36 + d * 0.8, "#e8faff"); glint(47, 37 + d * 0.8, "#96cce6");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ayran_16bit;
},
function(){
const shell_necklace_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const TAN = ["#7e5638","#a87a50","#cca06c","#e6c592","#faeac2"];
  const GLD = ["#7a4c10","#b07a18","#dca628","#f8d24c","#fff4a4"];

  function scene(f, ph) {
    const sway = Math.sin(ph * 2);
    const P = t => {
      const a = Math.PI * (1 - t);
      return [34 + 25 * Math.cos(a) + sway * 1.5 * Math.sin(t * Math.PI), 13 + 40 * Math.pow(Math.sin(a), 0.85)];
    };
    // 紐
    let q = P(0);
    for (let k = 1; k <= 30; k++) { const p = P(k / 30); seg(q[0], q[1], p[0], p[1], 0.7, 0.7, TAN[2]); q = p; }
    // 留め具
    part(() => { ell(9, 11, 3, 3, GLD); ell(59, 11, 3, 3, GLD); });
    dot(9, 11, K); dot(59, 11, K);
    // 青い玉
    for (const t of [0.07, 0.19, 0.31, 0.43, 0.57, 0.69, 0.81, 0.93]) {
      const [x, y] = P(t);
      part(() => { ell(x, y, 3.3, 3.3, BLU); dot(x - 1, y - 1, "#ffffff"); });
    }
    // 貝殻
    const PINK = ["#b85a78", "#e2849c", "#f8acb8", "#ffced2", "#fff0ee"];
    const WHITE = ["#b09a90", "#d8c6b8", "#f0e4d6", "#fcf6ea", "#ffffff"];
    function fan(x, y, r, tilt, ramp) {
      part(() => {
        const p = [[x - 2, y - 3]];
        for (let k = 0; k <= 8; k++) {
          const a = Math.PI * (0.12 + 0.76 * k / 8) + tilt, rr = r + (k % 2 ? 0 : 1.2);
          p.push([x + rr * Math.cos(a) * 1.15, y - 2 + rr * Math.sin(a)]);
        }
        p.splice(1, 0, [x + 2, y - 3]);
        poly(p, ramp);
        for (const k of [-1, 0, 1]) {
          const a = Math.PI / 2 + tilt + k * 0.55;
          seg(x, y - 2, x + (r - 1) * Math.cos(a), y - 2 + (r - 1) * Math.sin(a), 0.4, 0.4, ramp[1]);
        }
        ell(x, y - 2, 3, 2, ramp[3]);
      });
    }
    const list = [[0.13, 6, WHITE], [0.25, 7.5, PINK], [0.37, 8, WHITE], [0.63, 8, WHITE], [0.75, 7.5, PINK], [0.87, 6, WHITE], [0.5, 10, PINK]];
    list.forEach(([t, r, ramp], i) => {
      const [x, y] = P(t);
      const clack = Math.sin(ph * 4 + (i % 2 ? Math.PI : 0)) * 0.16 + (0.5 - t) * 0.9;
      fan(x, y + 2, r, clack, ramp);
    });
    // かちかちの火花
    if (f % 12 < 3) {
      const [x, y] = P(f % 24 < 12 ? 0.31 : 0.69);
      for (const [dx, dy] of [[-1, 1], [0, 1], [1, 1]]) for (let k = 6; k < 9; k++) glint(x + dx * k, y + dy * k, "#f8c530");
    }
    // 巡る艶
    const i = Math.floor(f / 6) % 7;
    const [gx, gy] = P([0.13, 0.25, 0.37, 0.5, 0.63, 0.75, 0.87][i]);
    sparkle(gx - 2, gy + 3, [1, 2, 3, 3, 2, 1][f % 6], "#f8c530", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return shell_necklace_16bit;
},
function(){
const roll_paper_dispenser_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const BRN = ["#3e1f1c","#60301f","#874a27","#ad6c34","#d2964e"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];

  function scene(f, ph) {
    const PAPER = ["#a8aec4", "#cbd1e0", "#e6eaf4", "#f8f9fd", "#ffffff"];
    // 木の台の側板
    part(() => { poly([[5, 16], [13, 14], [16, 52], [4, 52]], WOOD); });
    part(() => { poly([[50, 14], [58, 16], [59, 52], [47, 52]], WOOD); });
    // ロール
    part(() => {
      rect(12, 11, 40, 20, (x, y) => PAPER[y < 14 ? 3 : y < 19 ? 4 : y < 23 ? 3 : y < 27 ? 2 : 1]);
      ell(52, 20.5, 5, 10, PAPER);
      for (let x = 18; x < 48; x += 11) seg(x, 13, x, 14, 0.4, 0.4, PAPER[1]);
    });
    ell(52, 20.5, 3.2, 7, "#cbd1e0"); ell(52, 20.5, 2.2, 4.8, "#f8f9fd"); ell(52, 20.5, 1.2, 2.4, BRN[2]);
    const a = f * TAU / 24;
    dot(52 + 3 * Math.cos(a), 20 + 6 * Math.sin(a), "#80859a");
    part(() => { ell(10, 20, 3.4, 3.4, GRY); ell(59, 20, 3.4, 3.4, GRY); });
    // 台
    part(() => {
      rect(4, 52, 57, 5, WOOD[3]);
      rect(4, 57, 57, 6, WOOD[1]);
      rect(6, 59, 53, 1, WOOD[0]);
      for (let x = 9; x < 56; x += 13) rect(x, 54, 7, 1, WOOD[2]);
    });
    // 引き出される紙
    const len = f < 30 ? 2 + Math.round(f / 30 * 22) : 2;
    part(() => {
      rect(15, 29, 34, 6 + len, (x, y) => x < 18 ? PAPER[4] : x > 45 ? PAPER[1] : (y - 29) % 9 === 8 ? PAPER[2] : PAPER[3]);
    });
    // 刃の付いた縁
    part(() => {
      rect(9, 32, 47, 5, WOOD[2]); rect(9, 32, 47, 1, WOOD[4]);
    });
    part(() => {
      rect(12, 37, 41, 3, GRY[3]); rect(12, 37, 41, 1, GRY[4]);
      for (let x = 13; x < 52; x += 3) poly([[x, 39], [x + 3, 39], [x + 1.5, 43]], GRY[2]);
    });
    // 切り取られた一枚
    if (f >= 30) {
      const t = f - 30, y = 42 + Math.min(t * 1.1, 7), dx = -Math.min(t, 6), tilt = Math.min(t * 0.5, 4);
      part(() => {
        const p = [[15 + dx, y + tilt], [18 + dx, y - 2 + tilt]];
        for (let k = 1; k <= 8; k++) p.push([18 + dx + k * 3.8, y + tilt - k + (k % 2 ? 1.5 : -1)]);
        p.push([49 + dx, y + 13 - tilt], [15 + dx, y + 15 + tilt]);
        poly(p, PAPER[3]);
        seg(18 + dx, y + 6 + tilt, 45 + dx, y + 4 - tilt, 0.4, 0.4, PAPER[1]);
      });
    }
    // 切れ味の光
    if (f >= 28 && f < 36) {
      sparkle(16 + (f - 28) * 5, 41, f % 2 ? 3 : 2, "#f8c530", "#ffffff");
    }
    if (f < 30 && f % 8 < 4) for (const x of [8, 60]) { glint(x, 42, "#80859a"); glint(x, 43, "#80859a"); glint(x, 45, "#80859a"); glint(x, 46, "#80859a"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return roll_paper_dispenser_16bit;
},
function(){
const squash_ball_racket_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const YEL = ["#a8690f","#d99a1c","#f8c530","#ffe25a","#fff6a8"];
  const BLU = ["#1c2766","#27479c","#3670cc","#4f9eea","#9ad4ff"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const WHT = ["#8e93ad","#b9c0d4","#dce2ee","#f4f6fb","#ffffff"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];
  const DRK = ["#1b1426","#2c2438","#42384f","#5c526a","#857a92"];

  function scene(f, ph) {
    // 白い壁
    part(() => {
      poly([[37, 5], [63, 10], [63, 58], [37, 50]], (x, y) => x < 40 ? WHT[4] : y > 30 + (x - 37) * 0.2 && y > 45 ? WHT[1] : WHT[3]);
      poly([[37, 34], [63, 40], [63, 44], [37, 38]], RED[2]);
      poly([[37, 34], [63, 40], [63, 41], [37, 35]], RED[4]);
      seg(37, 13, 63, 18, 0.6, 0.6, RED[2]);
    });
    part(() => poly([[37, 50], [63, 58], [52, 64], [26, 55]], WOOD));
    seg(33, 54, 56, 61, 0.4, 0.4, WOOD[1]);
    // 球の軌道
    const t = f % 24;
    const hit = [48, 24], racket = [26, 27];
    const ballAt = s => {
      if (s < 12) { const u = s / 12; return [racket[0] + (hit[0] - racket[0]) * u, racket[1] + (hit[1] - racket[1]) * u - 12 * Math.sin(u * Math.PI)]; }
      const u = (s - 12) / 12;
      return [hit[0] + (racket[0] - hit[0]) * u, hit[1] + (racket[1] - hit[1]) * u + 18 * Math.sin(u * Math.PI)];
    };
    // 打具
    const swing = t < 4 ? 0.3 - t * 0.075 : t > 18 ? (t - 18) * 0.05 : 0;
    const hx = 7, hy = 60, ang = -1.02 + swing;
    const R = (u, v) => [hx + u * Math.cos(ang) - v * Math.sin(ang), hy + u * Math.sin(ang) + v * Math.cos(ang)];
    part(() => {
      const p0 = R(0, 0), p1 = R(14, 0);
      seg(p0[0], p0[1], p1[0], p1[1], 2.8, 2.4, DRK);
      for (let k = 2; k < 13; k += 3) { const a = R(k, -2), b = R(k + 2, 2); seg(a[0], a[1], b[0], b[1], 0.5, 0.5, GRY[3]); }
    });
    const head = [];
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24, u = Math.cos(a), w = Math.sin(a);
      head.push([u, w * (11 + 2.5 * u) / 1.0]);
    }
    const loop = s => head.map(([u, v]) => R(31 + u * 14 * s, v * s));
    part(() => {
      const a = R(12, 0), b = R(19, -5), c = R(19, 5);
      seg(a[0], a[1], b[0], b[1], 1.3, 1.3, BLU); seg(a[0], a[1], c[0], c[1], 1.3, 1.3, BLU);
      const p = loop(1);
      for (let k = 0; k < 24; k++) { const q = p[k], r = p[(k + 1) % 24]; seg(q[0], q[1], r[0], r[1], 1.7, 1.7, BLU); }
    });
    for (let v = -9; v <= 9; v += 4) { const a = R(20, v), b = R(42, v); for (let k = 0; k <= 30; k++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / 30), y = Math.round(a[1] + (b[1] - a[1]) * k / 30); if (!at(x, y)) dot(x, y, "#80859a"); } }
    for (let u = 22; u <= 42; u += 4) { const a = R(u, -9), b = R(u, 9); for (let k = 0; k <= 26; k++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / 26), y = Math.round(a[1] + (b[1] - a[1]) * k / 26); if (!at(x, y)) dot(x, y, "#a9aebf"); } }
    // 球
    for (const [d, c] of [[3, "#a9aebf"], [2, "#80859a"], [1, "#5c6076"]]) { const p = ballAt((t - d + 24) % 24); glint(p[0], p[1], c); glint(p[0] + 1, p[1], c); }
    const b = ballAt(t);
    part(() => ell(b[0], b[1], 3.6, 3.6, DRK));
    dot(b[0] - 1, b[1] - 1, YEL[3]); dot(b[0], b[1] - 1, YEL[3]);
    // 当たった瞬間
    if (t >= 11 && t <= 14) {
      const r = 5 + (t - 11);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.3; glint(hit[0] + r * Math.cos(a), hit[1] + r * Math.sin(a), "#f8c530"); glint(hit[0] + (r + 1) * Math.cos(a), hit[1] + (r + 1) * Math.sin(a), "#ee7a22"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return squash_ball_racket_16bit;
},
function(){
const cement_bags_16bit = (() => {
  const S = 74, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pick = (ramp, v) => ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1 - O, Math.floor(x0)), xb = Math.min(S - 2 - O, Math.ceil(x1));
    const ya = Math.max(1 - O, Math.floor(y0)), yb = Math.min(S - 2 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = (y + O) * S + x + O;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, (px, py) => px < x || py < y || px > x + w - 1 || py > y + h - 1 ? null : typeof c === "string" ? c : typeof c === "function" ? c(px, py) : pick(c, 0.95 - 0.45 * (px - x) / w - 0.55 * (py - y) / h), over);
  }
  function cyl(x, y, w, h, ramp, over) {
    x = Math.round(x);
    rect(x, y, w, h, px => ramp[Math.round([2, 3, 4, 4, 3, 3, 2, 2, 1, 0][clamp(Math.floor((px - x + 0.5) / w * 10), 0, 9)] * (ramp.length - 1) / 4)], over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const lx = x + 0.01, ly = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(x, y);
      return pick(c, 0.95 - 0.45 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.6 - (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.55);
    }, over);
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, c, over) {
    let px = x0, py = y0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 8, r0 + (r1 - r0) * t, c, over);
      px = x; py = y;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const at = (x, y) => g[(y + O) * S + x + O];
  // 重なる部品に内側の輪郭線を付けて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない粒子・きらめき
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function put(x, y, c) {
    let p = cache[c];
    if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    const o = (y * S + x) * 4, d = img.data;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, K);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }
  const RED = ["#6e0f1e","#a3162a","#d02432","#ec3d3c","#ff7a64"];
  const WOOD = ["#7a4420","#a9672e","#cf8f44","#e8b466","#fbd994"];
  const GRY = ["#3f4155","#5c6076","#80859a","#a9aebf","#d5d9e4"];

  function scene(f, ph) {
    const BAG = ["#7a6450", "#9c8468", "#bca484", "#d6c2a0", "#ecdcbc"];
    const DUST = ["#565a6e", "#75798e", "#979cae", "#babfcc", "#dde0e8"];
    function bag(x, y, w, h) {
      part(() => {
        poly([[x + 2, y], [x + w - 3, y + 1], [x + w, y + 3], [x + w - 2, y + h / 2], [x + w, y + h - 1], [x + w - 4, y + h], [x + 3, y + h - 1], [x, y + h - 2], [x + 1, y + h / 2], [x, y + 1]], BAG);
        seg(x + 4, y + 2, x + w - 5, y + 3, 0.6, 0.6, BAG[4]);
        seg(x + 5, y + 1, x + 5, y + h - 2, 0.5, 0.5, BAG[1]);
        seg(x + w - 6, y + 2, x + w - 6, y + h - 1, 0.5, 0.5, BAG[1]);
        rect(x + 10, y + 5, w - 21, h - 9, GRY[2]);
        rect(x + 10, y + 5, w - 21, 1, GRY[3]);
        for (let k = x + 7; k < x + w - 6; k += 3) dot(k, y + h - 2, BAG[0]);
      });
    }
    bag(4, 46, 27, 14);
    bag(22, 48, 27, 14);
    bag(9, 32, 31, 15);
    // 破れた角と粉
    part(() => {
      poly([[34, 32], [41, 34], [39, 41], [36, 37], [33, 38]], DUST[1]);
      seg(38, 37, 45, 50, 1.6, 2.4, DUST);
    });
    part(() => { ell(53, 59, 11, 5, DUST); ell(52, 55, 7, 4.5, DUST); ell(51, 52, 3.6, 3, DUST); });
    for (let k = 0; k < 6; k++) { const t = (f + k * 4) % 24; const y = 37 + t * 0.55; glint(38 + (y - 37) * 0.55 + (k % 3) - 1, y, DUST[k % 2 ? 3 : 4]); }
    for (let k = 0; k < 34; k++) { const x = 43 + (k * 13) % 21, y = 50 + (k * 7) % 13; if (at(x, y) === DUST[2] || at(x, y) === DUST[3]) dot(x, y, k % 2 ? DUST[4] : DUST[1]); }
    // 移植ごて
    const s = Math.max(0, Math.sin(ph * 2)), lift = Math.round(s * 13), tx = 50 + Math.round(2 * s), ty = 50 - lift;
    part(() => {
      seg(tx + 1, ty - 5, tx + 3, ty - 11, 1.3, 1.3, GRY[3]);
      seg(tx + 4, ty - 13, tx + 8, ty - 21, 2.8, 2.8, WOOD);
      ell(tx + 8, ty - 21, 2.4, 2.4, RED);
    });
    part(() => {
      poly([[tx - 5, ty + 9], [tx - 6, ty - 2], [tx - 2, ty - 6], [tx + 5, ty - 4], [tx + 6, ty + 1]], ["#4a5570", "#6c7894", "#96a4bc", "#c0ccde", "#eef4ff"]);
      seg(tx - 4, ty - 2, tx - 4, ty + 6, 0.5, 0.5, "#ffffff");
      seg(tx + 1, ty - 4, tx - 3, ty + 5, 0.5, 0.5, "#6c7894");
    });
    if (s > 0.25) {
      part(() => { ell(tx, ty - 2, 4.6, 3.2, DUST); ell(tx + 1, ty - 4, 2.8, 2.4, DUST); });
      for (let k = 0; k < 5; k++) { const t = (f * 2 + k * 5) % 14; if (ty + 8 + t < 56) glint(tx - 6 + k, ty + 8 + t, DUST[3]); }
    }
    // 舞う粉
    for (const [cx, cy, p] of [[10, 27, 0], [55, 17, 16], [21, 20, 32]]) {
      const t = ((f + p) % 48) / 48, r = 2 + 6 * t;
      if (t < 0.6) for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7 + p;
        const x = cx + r * Math.cos(a), y = cy + r * 0.6 * Math.sin(a) - 6 * t;
        glint(x, y, "#979cae"); if (t < 0.3) { glint(x + 1, y, "#babfcc"); glint(x, y + 1, "#babfcc"); }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cement_bags_16bit;
}
]);
