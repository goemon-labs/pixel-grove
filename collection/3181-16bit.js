window.pixelBatch("3181-16bit",[
function(){
const analog_ammeter_16bit = (() => {
  // 電流計
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const s = ramp01(0.08, 0.3) * 1.08 - ramp01(0.3, 0.42) * 0.1 - ramp01(0.55, 0.95) * 0.98;
const ang = (-1.05 + s * 2.1);
// 本体（斜めの台座つき）
polyO([[12, 48], [56, 48], [60, 58], [8, 58]], "S");
poly([[12, 48], [56, 48], [60, 58], [8, 58]], (lx, ly) => ly < 50 ? "T" : "S");
rrO(9, 6, 50, 44, 6, "RSTS");
rr(13, 10, 42, 33, 4, "R");
rr(14, 11, 40, 31, 3, "vuvv");
rr(14, 11, 40, 3, 2, "WWW");
// 目盛り
const px = 34, py = 38;
for (let a = -1.05; a <= 1.051; a += 0.0175) {
  const r = 20;
  const x = px + Math.sin(a) * r, y = py - Math.cos(a) * r;
  glint(0, 0, "K");
  dot(Math.round(x), Math.round(y), a > 0.72 ? "c" : "K");
}
for (let i = 0; i <= 10; i++) {
  const a = -1.05 + i * 0.21;
  const big = i % 5 === 0;
  const r0 = big ? 14 : 17, r1 = 20;
  seg(px + Math.sin(a) * r0, py - Math.cos(a) * r0, px + Math.sin(a) * r1, py - Math.cos(a) * r1, 0.5, 0.5, a > 0.72 ? "c" : "K");
}
// 針
const nx = px + Math.sin(ang) * 19, ny = py - Math.cos(ang) * 19;
seg(px - Math.sin(ang) * 4, py + Math.cos(ang) * 4, nx, ny, 0.9, 0.5, "d");
seg(px, py, nx, ny, 0.4, 0.4, "e");
ellO(px, py + 1, 2.4, 2.4, "RST");
// ガラスの反射
for (let k = 0; k < 6; k++) dot(18 + k, 33 - k, "W");
for (let k = 0; k < 3; k++) dot(22 + k, 36 - k, "W");
// 端子
for (const [cx, c] of [[19, "abcde"], [49, "RSTS"]]) {
  ellO(cx, 54, 3.2, 2.8, c);
  rect(cx - 1, 52, 2, 1, "n");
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return analog_ammeter_16bit;
},
function(){
const school_globe_16bit = (() => {
  // 学習用地球儀
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const cx = 34, cy = 28, rad = 19, tilt = 0.4;
const ct = Math.cos(tilt), st = Math.sin(tilt);
const phi = TAU * T;
// 台座
rect(30, 52, 8, 6, "H");
rect(30, 52, 3, 6, "J");
rrO(18, 56, 32, 6, 3, "FHIJ");
rect(22, 57, 24, 1, "L");
// 支柱
segO(24, 50, 29, 57, 1.8, 1.8, "n");
// 地球
function land(lon, lat) {
  const a = Math.sin(lon * 2 + 1.2) * Math.cos(lat * 1.7) + 0.7 * Math.sin(lon * 3 - lat * 2.5 + 2) + 0.5 * Math.cos(lon * 5 + lat * 3);
  return a > 0.55;
}
function cloud(lon, lat) {
  return Math.sin(lon * 3 + lat * 5 + 1) + Math.sin(lon * 5 - lat * 2) > 1.55;
}
ell(cx, cy, rad + 1.2, rad + 1.2, "K");
shape(cx - rad, cy - rad, cx + rad, cy + rad, (lx, ly) => {
  const nx = (lx - cx) / rad, ny = (ly - cy) / rad, d = nx * nx + ny * ny;
  if (d >= 1.02) return null;
  const nz = Math.sqrt(Math.max(0, 1 - d));
  const xp = nx * ct + ny * st, yp = -nx * st + ny * ct;
  const lat = Math.asin(Math.max(-1, Math.min(1, -yp)));
  const lon = Math.atan2(xp, nz) + phi;
  const l = -0.5 * nx - 0.55 * ny + 0.65 * nz;
  const li = l > 0.62 ? 3 : l > 0.3 ? 2 : l > -0.05 ? 1 : 0;
  const cl = cloud(lon + phi * 1, lat);
  if (cl && nz > 0.15) return "PQQW"[li];
  if (Math.abs(lat) > 1.18) return "PQQW"[li];
  if (land(lon, lat)) return "ABCD"[li];
  return "fghi"[li];
});
// 金のメリディアン（半円弧）
for (let a = 113; a <= 293; a += 1.5) {
  const r = a * Math.PI / 180;
  const x = cx + 23 * Math.cos(r), y = cy + 23 * Math.sin(r);
  seg(x, y, x, y, 1.5, 1.5, "n");
}
for (let a = 113; a <= 293; a += 3) {
  const r = a * Math.PI / 180;
  seg(cx + 22.4 * Math.cos(r), cy + 22.4 * Math.sin(r), cx + 22.4 * Math.cos(r), cy + 22.4 * Math.sin(r), 0.6, 0.6, a % 12 < 6 ? "o" : "p");
}
ellO(42, 7, 1.8, 1.8, "mop");
// 地軸の金具
sparkle(cx - 7, cy - 9, 1, "W", "W");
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return school_globe_16bit;
},
function(){
const pocket_loupe_16bit = (() => {
  // 観察用ルーペ
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const op = ramp01(0.08, 0.4) - ramp01(0.62, 0.94);
const phi = op * 1.57;
const px = 16, py = 22, L = 26, rl = 10;
const lx = px + L * Math.sin(phi), ly = py + L * Math.cos(phi);
// ケース
rrO(11, 8, 10, 30, 4, "RSTS");
ellO(16, 47, 11, 14, "RSTS");
rect(12, 11, 2, 22, "T");
ell(11, 45, 2.5, 7, "T");
rect(14, 10, 4, 3, "S");
ell(16, 47, 8.5, 11.5, "R");
// 腕
const ax = px + (L - rl - 1) * Math.sin(phi), ay = py + (L - rl - 1) * Math.cos(phi);
segO(px, py, ax, ay, 1.8, 1.8, "3");
seg(px, py - 0.5, ax, ay - 0.5, 0.6, 0.6, "5");
ellO(px, py, 2.6, 2.6, "123");
// レンズ枠
ellO(lx, ly, rl, rl, "1234");
ell(lx, ly, rl - 2.5, rl - 2.5, "K");
ell(lx, ly, rl - 3.3, rl - 3.3, "wywyW");
// ガラスの白い弧
for (let a = 200; a <= 260; a += 6) {
  const r = a * Math.PI / 180;
  dot(R(lx + (rl - 5.5) * Math.cos(r)), R(ly + (rl - 5.5) * Math.sin(r)), "W");
}
sparkle(R(lx - rl + 4), R(ly - rl + 4), 1, "W", "W");
// 光がガラスを横切る
if (op > 0.95) {
  const sp = -1 + 2.4 * ramp01(0.45, 0.62);
  remap({ w: "W", y: "W", z: "y" }, (x, y) => Math.hypot(x - lx, y - ly) < rl - 3 && Math.abs((x - lx) + (y - ly) * 0.5 - sp * rl) < 1.8);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return pocket_loupe_16bit;
},
function(){
const paint_bucket_16bit = (() => {
  // 筆洗いバケツ
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

// 持ち手（白いワイヤー）
const sw = 0.07 * Math.sin(TAU * T) + 0.03 * Math.sin(TAU * 2 * T);
xf(sw, 36, 27, 0, 0);
for (let a = Math.PI; a <= Math.PI * 2 + 0.001; a += 0.04) {
  const x = 36 + 21 * Math.cos(a), y = 27 + 20 * Math.sin(a);
  seg(x, y, x, y, 2, 2, "K");
}
for (let a = Math.PI; a <= Math.PI * 2 + 0.001; a += 0.04) {
  const x = 36 + 21 * Math.cos(a), y = 27 + 20 * Math.sin(a);
  seg(x, y, x, y, 1.1, 1.1, a < 4.4 ? "P" : "O");
}
for (let a = 3.3; a < 4.1; a += 0.06) dot(R(36 + 21 * Math.cos(a)), R(27 + 20 * Math.sin(a)), "W");
xf(0, 0, 0, 0, 0);
// 側面
poly([[52, 34], [60, 25], [60, 52], [52, 60]], (lx, ly) => lx < 54 ? "g" : "f");
polyO([[52, 34], [60, 25], [60, 52], [52, 60]], "f");
poly([[52, 34], [60, 25], [60, 52], [52, 60]], (lx) => lx < 54.5 ? "g" : "f");
// 正面
rrO(9, 34, 44, 26, 3, "fghi");
rect(11, 38, 40, 1, "i");
rect(11, 50, 40, 1, "f");
rect(11, 52, 40, 1, "g");
// 上面（水の槽）
polyO([[9, 34], [17, 25], [60, 25], [52, 34]], "i");
poly([[9, 34], [17, 25], [60, 25], [52, 34]], (lx, ly) => ly < 26.5 ? "j" : "i");
poly([[13, 33], [19, 27], [57, 27], [49, 33]], (lx, ly) => "zwzw"[Math.min(3, Math.floor((ly - 27) / 1.6))]);
poly([[13, 33], [19, 27], [57, 27], [49, 33]], (lx, ly) => (lx + ly * 2) % 9 < 1 ? "y" : null);
// 仕切り
seg(32, 33.3, 40, 26.8, 0.9, 0.9, "i");
seg(31.5, 33.3, 39.5, 26.8, 0.4, 0.4, "j");
// 波紋
const r1 = 1 + 5 * ((T * 2) % 1), r2 = 1 + 4 * (((T * 2) + 0.5) % 1);
shape(10, 24, 60, 34, (lx, ly) => {
  const d1 = Math.hypot((lx - 25) / 1.9, ly - 30), d2 = Math.hypot((lx - 47) / 1.9, ly - 30);
  if (Math.abs(d1 - r1) < 0.7 && r1 < 5.5) return "W";
  if (Math.abs(d2 - r2) < 0.7 && r2 < 4.8) return "y";
  return null;
}, "zwy");
// ハイライト
sparkle(44 + R(2 * Math.sin(TAU * T)), 29, 1, "W", "y");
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return paint_bucket_16bit;
},
function(){
const plaster_bust_16bit = (() => {
  // 石膏像
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

// 台座
rrO(14, 53, 40, 6, 2, "OPQQ");
rect(15, 54, 38, 1, "W");
rect(14, 58, 40, 1, "N", "OPQ");
xf(0, 0, 0, 0, 3);
rrO(18, 45, 32, 6, 2, "NOPQ");
// 肩・胸
polyO([[10, 48], [14, 42], [24, 38], [44, 38], [54, 42], [58, 48]], "P");
poly([[10, 48], [14, 42], [24, 38], [44, 38], [54, 42], [58, 48]], (lx, ly) => {
  const v = (lx - 10) / 48 + (ly - 38) / 40;
  return v < 0.35 ? "Q" : v < 0.75 ? "P" : v < 1.0 ? "O" : "N";
});
// 布の襞
seg(18, 46, 28, 41, 0.5, 0.5, "N"); seg(50, 46, 40, 41, 0.5, 0.5, "N");
seg(34, 44, 34, 47, 0.5, 0.5, "N");
// 首
rect(28, 30, 12, 10, (lx) => lx < 31 ? "P" : lx < 37 ? "O" : "N");
// 髪（後ろ側）
for (const [x, y, r] of [[22, 20, 4.5], [46, 20, 4.5], [20, 14, 4.2], [48, 14, 4.2], [24, 9, 4.2], [44, 9, 4.2], [34, 6, 4.5], [29, 6, 4], [39, 6, 4], [21, 26, 3.6], [47, 26, 3.6]])
  ellO(x, y, r, r, "NOPQ");
// 顔
ellO(34, 22, 9.5, 12, "NOPQ");
ell(33, 21, 7.5, 10, "OPQQ");
// 前髪の巻き毛
for (const [x, y, r] of [[27, 11, 3.6], [33, 9.5, 3.8], [39, 10.5, 3.6], [44, 13, 3.2], [24, 14, 3.2]])
  ellO(x, y, r, r, "NOPQ");
for (const [x, y] of [[27, 11], [33, 9], [39, 10]]) { dot(x - 1, y - 1, "W"); dot(x, y + 1, "N"); }
// 顔立ち
rect(25, 17, 6, 1, "N"); rect(37, 17, 6, 1, "N");
ell(28.5, 19.5, 2.6, 1.6, "1"); ell(39.5, 19.5, 2.6, 1.6, "1");
ell(28.5, 19.3, 2, 1.1, "N"); ell(39.5, 19.3, 2, 1.1, "N");
rect(33, 18, 2, 6, "O");
rect(34, 18, 1, 5, "Q");
rect(32, 25, 4, 1, "N");
rect(31, 28, 6, 1, "N"); rect(32, 29, 4, 1, "O");
rect(32, 31, 4, 1, "N");
// 柔らかいアトリエ光が左から右へ
const sx = -12 + 92 * T;
xf(0, 0, 0, 0, 0);
remap({ N: "O", O: "P", P: "Q", "1": "N" }, (x, y) => Math.abs(x + y * 0.35 - sx) < 5);
remap({ Q: "W" }, (x, y) => Math.abs(x + y * 0.35 - sx) < 2);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return plaster_bust_16bit;
},
function(){
const wooden_mannequin_16bit = (() => {
  // デッサン人形
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const up = ramp01(0.1, 0.4) - ramp01(0.62, 0.92);
const u = 0.2 + 2.0 * up;
const v = u + 0.25 + 0.55 * up;
const W5 = "HIJL";
// 台座
ellO(34, 57, 15, 3.5, "FHIJ");
rect(22, 56, 24, 1, "L");
// 脚
for (const sx of [-1, 1]) {
  const hx = 34 + sx * 4;
  segO(hx, 41, hx + sx * 0.5, 47, 2.4, 2.1, "I");
  seg(hx - 0.8, 41, hx - 0.3, 47, 0.8, 0.8, "J");
  ellO(hx + sx * 0.5, 48, 2.3, 2.3, W5);
  segO(hx + sx * 0.5, 49, hx + sx * 0.5, 54, 2, 1.7, "I");
  seg(hx + sx * 0.5 - 0.7, 49, hx + sx * 0.5 - 0.7, 54, 0.7, 0.7, "J");
  rrO(hx + sx * 0.5 - 3, 53, 7, 3, 1.5, W5);
}
// 骨盤
rrO(27, 35, 14, 8, 3, W5);
// 腹
ellO(34, 34, 3, 3, W5);
// 胸
rrO(26, 18, 16, 14, 4, W5);
rect(30, 22, 8, 1, "H"); rect(30, 27, 8, 1, "H");
// 首と頭
rect(32, 14, 4, 5, "I");
ellO(34, 10, 5.5, 6.6, "HIJL");
ell(32, 9, 2, 3, "LLJ");
// 右腕（鑑賞者の左側）：上へ上がる
const sx0 = 25, sy0 = 23;
const ex = sx0 - 9 * Math.sin(u), ey = sy0 + 9 * Math.cos(u);
const hx2 = ex - 9 * Math.sin(v), hy2 = ey + 9 * Math.cos(v);
segO(sx0, sy0, ex, ey, 2.2, 2, "I");
ellO(ex, ey, 2.2, 2.2, W5);
segO(ex, ey, hx2, hy2, 1.9, 1.7, "I");
ellO(hx2, hy2, 2.6, 2.6, W5);
ellO(sx0, sy0, 2.8, 2.8, W5);
// 左腕（下ろしたまま）
ellO(43, 23, 2.8, 2.8, W5);
segO(43, 23, 46, 32, 2.2, 2, "I");
ellO(46, 33, 2.2, 2.2, W5);
segO(46, 33, 46, 42, 1.9, 1.7, "I");
ellO(46, 43, 2.6, 2.6, W5);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return wooden_mannequin_16bit;
},
function(){
const glockenspiel_16bit = (() => {
  // 鉄琴
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const pA = (T % 1), pB = ((T + 0.5) % 1);
const liftA = 7 * Math.pow(0.5 - 0.5 * Math.cos(TAU * pA), 0.8);
const liftB = 7 * Math.pow(0.5 - 0.5 * Math.cos(TAU * pB), 0.8);
const flA = pA < 0.14 ? 1 - pA / 0.14 : 0, flB = pB < 0.14 ? 1 - pB / 0.14 : 0;
const bars = [];
for (let k = 0; k < 8; k++) bars.push({ x: R(11 + k * 6.2), h: 33 - k * 3.2 });
const cyb = 41;
// 木枠
polyO([[7, 15], [60, 27], [60, 58], [7, 58]], "I");
poly([[7, 15], [60, 27], [60, 58], [7, 58]], (lx, ly) => ly > 54 ? "F" : ly > 50 ? "H" : lx < 9 ? "J" : "I");
poly([[7, 15], [60, 27], [60, 30], [7, 18]], "J");
// 音板
bars.forEach((b, k) => {
  const y0 = R(cyb - b.h / 2 + k * 0.6 - 1), y1 = R(cyb + b.h / 2 + k * 0.6 - 1);
  const hit = (k === 2 ? flA : k === 5 ? flB : 0);
  rect(b.x - 1, y0 - 1, 7, y1 - y0 + 3, "K");
  rect(b.x, y0, 5, y1 - y0 + 1, (lx, ly) => {
    if (hit > 0.5) return lx < b.x + 2.5 ? "W" : "5";
    if (hit > 0) return lx < b.x + 2 ? "5" : "4";
    if (ly - y0 < 1) return "5";
    return lx < b.x + 2 ? "4" : lx < b.x + 4 ? "3" : "2";
  });
  dot(b.x + 2, y0 + 3, "1"); dot(b.x + 2, y1 - 3, "1");
  dot(b.x + 3, y0 + 3, "1"); dot(b.x + 3, y1 - 3, "1");
});
// マレット
function mallet(hx, hy, tx, ty) {
  segO(hx + (tx - hx) * 0.15, hy + (ty - hy) * 0.15, tx, ty, 0.9, 0.9, "S");
  ellO(hx, hy, 3.2, 3.2, "RSTS");
  dot(hx - 1, hy - 1, "3");
}
mallet(25, 28 - liftA - 1, 14, 6 + liftA * 0.4);
mallet(50, 36 - liftB - 1, 59, 11 + liftB * 0.4);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return glockenspiel_16bit;
},
function(){
const school_handbell_16bit = (() => {
  // ハンドベル
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    ,
k:"#6a3a10"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const swing = 0.3 * Math.sin(TAU * 2 * T);
xf(swing, 34, 20, 0, 0);
// 持ち手
rrO(31, 8, 6, 16, 2, "RSTS");
rect(32, 10, 1, 11, "T");
ellO(34, 6, 3, 2.6, "RSTS");
rrO(30, 22, 8, 3, 1, "mnop");
// 鐘
const top = 25, bot = 51;
shape(20, top, 48, bot + 3, (lx, ly) => {
  const u = (ly - top) / (bot - top);
  if (u < 0 || u > 1.08) return null;
  const hw = 4.5 + 14 * Math.pow(Math.min(1, u), 2.6) + (u > 0.9 ? 1.3 : 0);
  const dx = lx - 34;
  if (Math.abs(dx) > hw) return null;
  const nx = dx / hw;
  const v = 0.95 - Math.abs(nx + 0.35) * 0.95 - (u > 0.9 ? 0.15 : 0);
  if (u > 0.88 && u < 0.94) return "p";
  const k = Math.floor(v * 5);
  return "kmnop"[Math.max(0, Math.min(4, k))];
});
shape(20, top, 48, bot + 3, (lx, ly) => ly < bot + 1.5 && ly > bot - 1 && Math.abs(lx - 34) < 19 ? "m" : null, "kmnop");
// 口の影とクラッパー
ell(34, bot + 2, 16, 2.2, "a");
ell(34, bot + 2.3, 13, 1.4, "K");
ellO(34, bot + 3, 2.4, 2.4, "mnop");
// つや
seg(27, 33, 24, 44, 1, 0.5, "W", "nop");
seg(28.5, 30, 27, 34, 0.6, 0.6, "W", "nop");
xf(0, 0, 0, 0, 0);
// 縁のきらめき（振りの端で）
const e = Math.sin(TAU * 2 * T);
if (Math.abs(e) > 0.9) {
  const side = e > 0 ? 1 : -1;
  const q = [];
  xf(swing, 34, 20, 0, 0);
  const p = pt(34 + side * 19, 53);
  xf(0, 0, 0, 0, 0);
  sparkle(R(p[0] + side * 2), R(p[1] - 2), 2, "W", "p");
  glint(R(p[0] + side * 5), R(p[1] + 1), "p");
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return school_handbell_16bit;
},
function(){
const sewing_kit_16bit = (() => {
  // 裁縫セット
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const L = 15 + 7 * ramp01(0.1, 0.6) - 7 * ramp01(0.62, 0.7);
const snap = T > 0.62 && T < 0.72;
// 開いたふた（奥）
const lid = [[10, 30], [58, 30], [56, 30 - L], [12, 30 - L]];
polyO(lid, "w");
poly(lid, (lx, ly) => ly < 30 - L + 3 ? "z" : ly > 28 ? "w" : "y");
poly([[14, 29], [56, 29], [54, 31 - L + 3], [14, 31 - L + 3]], (lx, ly) => (Math.round(lx) % 6 === 0) ? "w" : "y");
rect(12, 30 - L, 44, 1, "W");
rr(20, 31 - L, 28, 4, 2, "zzz");
// 箱の内部
poly([[8, 38], [60, 38], [56, 28], [12, 28]], "f");
poly([[10, 37], [58, 37], [55, 29], [13, 29]], (lx, ly) => ly < 31 ? "f" : "g");
// 糸巻き
const rise = Math.round(bump(0.15, 0.6) * 1.5);
rrO(32, 26 - rise, 7, 11, 2, "abcde");
rect(32, 28 - rise, 7, 1, "Q"); rect(32, 33 - rise, 7, 1, "Q");
rect(34, 30 - rise, 1, 2, "W");
rrO(41, 27 - rise, 7, 10, 2, "mnop");
rect(41, 29 - rise, 7, 1, "Q"); rect(41, 33 - rise, 7, 1, "Q");
rect(43, 30 - rise, 1, 2, "W");
seg(39, 27 - rise, 47, 24 - rise, 0.5, 0.5, "d");
dot(47, 24 - rise, "e");
// 針山
ellO(22, 33, 8, 5, "abcde");
rect(14, 31, 17, 1, "a", "abcde");
seg(17, 32, 27, 32, 0.4, 0.4, "x", "abcde");
dot(21, 28, "W"); dot(24, 27, "o");
seg(26, 33, 33, 25, 0.35, 0.35, "5");
dot(33, 25, "W");
ellO(20, 36, 2, 1.2, "nop");
// 箱本体
rrO(8, 37, 52, 22, 3, "zwyw");
rect(10, 39, 48, 1, "y");
rect(10, 55, 48, 2, "z");
rect(10, 57, 48, 1, "h", "zwy");
// 留め金
rrO(30, 36, 8, 7, 2, "mnop");
dot(34, 40, "m");
// ふち
rect(8, 37, 52, 1, "W", "zwyw");
if (snap) { sparkle(14, 30 - L, 2, "W", "p"); sparkle(54, 30 - L, 2, "W", "p"); }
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return sewing_kit_16bit;
},
function(){
const kendo_men_16bit = (() => {
  // 剣道の面
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    ,
k:"#141c4a",l:"#1f2d70",q:"#2f43a0",r:"#5a72d0"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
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
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const sw = 1.6 * Math.sin(TAU * 2 * T);
const sw2 = 1.2 * Math.sin(TAU * 2 * T + 1.2);
// 面垂れ（左右・下）
function flap(x0, x1, y0, y1, sign) {
  poly([[x0, y0], [x1, y0], [x1 + sw * sign * 0.5, (y0 + y1) / 2], [x1 + sw * sign, y1], [x0 + sw * sign, y1 - 2]], (lx, ly, x, y) => {
    const t = (ly - y0) / (y1 - y0);
    if (Math.abs(((ly - y0) % 6)) < 1) return "r";
    if (Math.abs(((ly - y0 + 3) % 6)) < 0.9) return "c";
    return lx < (x0 + x1) / 2 ? "q" : "l";
  });
}
polyO([[6, 31], [18, 28], [19, 52], [10, 56]], "l");
flap(6, 18, 29, 55, 1);
polyO([[62, 31], [50, 28], [49, 52], [58, 56]], "l");
flap(50, 62, 29, 55, -1);
polyO([[18, 49], [50, 49], [48, 58 + 0], [20, 58]], "l");
poly([[18, 49], [50, 49], [48, 58], [20, 58]], (lx, ly) => (Math.abs((ly - 49) % 5 - 2) < 0.7 ? "r" : "q"));
for (let y = 51; y < 58; y += 3) rect(20 + (y - 51) / 3, y, 28 - (y - 51) / 1.5, 1, "c");
// 面の頭部（紺の布団）
ellO(34, 21, 22, 15, "klqq");
ell(34, 21, 22, 15, "klq");
poly([[12, 20], [56, 20], [56, 24], [12, 24]], "c", "kl q");
// 赤いステッチ
for (let k = 0; k < 5; k++) {
  const y = 12 + k * 3;
  const hw = Math.sqrt(Math.max(0, 1 - Math.pow((y - 21) / 15, 2))) * 21;
  rect(R(34 - hw + 1), y, R(hw * 2 - 2), 1, k === 2 ? "d" : "r", "klq");
}
ell(26, 12, 6, 3, "r", "klq");
// 面金（格子）
ellO(34, 37, 18, 14, "K");
shape(15, 22, 53, 53, (lx, ly) => {
  const nx = (lx - 34) / 17.5, ny = (ly - 37) / 13.5;
  const d = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
  if (d > 1) return null;
  if (d > 0.74) return lx < 34 ? "5" : "2";
  const vx = Math.round(lx - 34);
  const bar = (Math.abs(vx) % 4) === 0 && Math.abs(vx) < 15;
  const hbar = (Math.round(ly) - 23) % 5 === 0;
  if (hbar) return "4";
  if (bar) return vx < 0 ? "3" : "2";
  return "R";
});
// 顔の影
rect(24, 34, 20, 4, "S", "R");
// 銀面金の光沢が斜めに走る
const sp = 10 + 52 * ramp01(0.15, 0.7);
if (T > 0.1 && T < 0.78) remap({ "2": "5", "3": "W", "4": "W", "5": "W" }, (x, y) => y > 22 && y < 52 && Math.abs(x + y * 0.7 - sp) < 2.2);
// あご当ての赤
rrO(24, 51, 20, 5, 2, "bcde");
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return kendo_men_16bit;
}
]);
