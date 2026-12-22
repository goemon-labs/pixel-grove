window.pixelBatch("3191-16bit",[
function(){
const kyudo_bow_16bit = (() => {
  // 弓道の和弓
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

// 弦と矢摺り
let d = 0;
if (T < 0.42) d = 5 * ramp01(0.05, 0.38);
else if (T < 0.92) { const u = (T - 0.42) / 0.5; d = 5 * Math.cos(TAU * 4 * u) * (1 - u) * (1 - u); }
xf(0.1, 34, 34, 0, 0);
const top = 8, bot = 58;
const bx = (y) => {
  const u = (y - top) / (bot - top);
  return 47 - 19 * Math.sin(Math.PI * Math.pow(u, 1.73));
};
const rad = (y) => {
  const u = (y - top) / (bot - top);
  return 1.5 + 1.5 * Math.sin(Math.PI * Math.pow(u, 1.0));
};
// 弦
const nk = 37;
seg(47, top, 47 + d, nk, 0.55, 0.55, "Q");
seg(47 + d, nk, 47, bot, 0.55, 0.55, "Q");
ln(47, top, 47 + d, nk, "P");
// 弓本体
for (let y = top; y <= bot; y += 0.5) {
  const r = rad(y), x = bx(y);
  seg(x, y, x, y, r + 0.9, r + 0.9, "K");
}
for (let y = top; y <= bot; y += 0.5) {
  const r = rad(y), x = bx(y);
  seg(x, y, x, y, r, r, "R");
}
for (let y = top + 1; y <= bot - 1; y += 0.5) {
  const r = rad(y), x = bx(y);
  dot(R(x - r * 0.45), R(y), "S");
}
for (let y = top + 6; y <= bot - 6; y += 1) {
  const r = rad(y), x = bx(y);
  if (y % 4 < 2.5) dot(R(x - r * 0.65), R(y), "T");
}
// 握り革
for (let y = 38; y <= 46; y++) {
  const x = bx(y), r = rad(y);
  rect(R(x - r - 0.5), y, R(r * 2 + 1), 1, ((y + R(x)) & 1) ? "P" : "Q");
}
for (let y = 38; y <= 46; y += 3) rect(R(bx(y) - 2), y, 5, 1, "N");
rect(R(bx(37)) - 2, 37, 5, 1, "n");
rect(R(bx(47)) - 2, 47, 5, 1, "n");
// 弓の両端の金具
for (const y of [top, bot]) { ellO(47, y, 1.3, 1.3, "mnop"); }
// 弦の光沢
xf(0, 0, 0, 0, 0);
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
return kyudo_bow_16bit;
},
function(){
const line_marker_16bit = (() => {
  // ライン引き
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

const bob = R(1 * Math.sin(TAU * 4 * T));
const rot = TAU * T / 3;
const out = bump(0.08, 0.92);
xf(0, 0, 0, 3, -3);
segO(15, 34, 7, 15, 1.4, 1.4, "S");
seg(14, 33, 7, 16, 0.5, 0.5, "T");
segO(5, 14, 12, 11, 1.7, 1.7, "R");
// ホッパー
xf(0, 0, 0, 3, bob - 3);
rrO(14, 29, 38, 19, 3, "fghi");
rect(16, 31, 34, 1, "j");
rect(16, 43, 34, 2, "f");
rrO(18, 24, 28, 7, 2, "ghij");
rrO(21, 26, 8, 3, 1, "ij");
rect(26, 33, 14, 7, "f");
rect(27, 34, 12, 5, "g");
rect(27, 34, 12, 1, "h");
rect(28, 36, 10, 1, "i");
// 排出口
rect(33, 46, 6, 4, "R");
xf(0, 0, 0, 3, -3);
// 車輪
for (const cx of [20, 46]) {
  const cy = 54;
  ellO(cx, cy, 8, 8, "RSTS");
  ell(cx, cy, 4.5, 4.5, "T");
  for (let k = 0; k < 3; k++) {
    const a = rot + k * TAU / 3;
    seg(cx, cy, cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, 0.7, 0.7, "3");
  }
  ellO(cx, cy, 1.8, 1.8, "123");
}
// 石灰の粉
const len = R(7 * out);
const gc = [34 + 0.5, 55];
for (let k = 0; k < len; k++) {
  const y = 56 + k;
  const xo = R(1.2 * Math.sin(k * 1.4 + T * 10));
  glint(37 + xo, y - 3, k % 2 ? "P" : "W");
  glint(38 + xo, y - 3, "W");
}
if (out > 0.3) {
  ellO(35, 60, 2 + out * 1.6, 1.2 + out * 0.8, "OPQW");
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
return line_marker_16bit;
},
function(){
const gym_mat_16bit = (() => {
  // 体操マット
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

const s = 3.2 * bump(0.1, 0.55) - 0.9 * bump(0.55, 0.8);
const cx = 31, cy = 27;
function dent(lx, ly) {
  const dx = (lx - cx) / 13, dy = (ly - cy) / 6.5;
  return s * Math.exp(-(dx * dx + dy * dy));
}
// 右側面
polyO([[52, 39], [59, 15], [59, 31], [52, 55]], "s");
poly([[52, 39], [59, 15], [59, 31], [52, 55]], (lx) => lx < 54 ? "t" : "s");
// 前面
rrO(6, 39, 47, 16, 2, "stuu");
rect(8, 40, 43, 1, "v");
rect(8, 52, 43, 2, "s");
for (let x = 11; x < 50; x += 6) rect(x, 42, 1, 11, "s");
// 持ち手（緑のループ）
for (const x0 of [12, 33]) {
  ellO(x0 + 5, 47, 6, 3.6, "ABCD");
  rect(x0 + 1, 45, 8, 4, "t");
  rect(x0 + 1, 45, 8, 1, "u");
  ell(x0 + 5, 46.5, 4, 2, "s");
}
// 上面（へこみあり）
const top = [[6, 39], [13, 15], [59, 15], [52, 39]];
polyO(top, "u");
poly(top, (lx, ly, x, y) => {
  const dd = dent(lx, ly);
  let v = 0.75 - (ly - 15) * 0.006 - dd * 0.06;
  v += (dent(lx + 1.5, ly) - dent(lx - 1.5, ly)) * 0.05;
  const k = v > 0.82 ? 3 : v > 0.66 ? 2 : v > 0.52 ? 1 : 0;
  if ((Math.round(lx) + Math.round(ly)) % 7 === 0 && k >= 2) return "u";
  return "stuv"[k];
});
// ステッチ
seg(11, 36, 16, 18, 0.35, 0.35, "s", "tuv"); seg(49, 36, 55, 18, 0.35, 0.35, "s", "tuv");
seg(11, 36, 49, 36, 0.35, 0.35, "s", "tuv"); seg(16, 18, 55, 18, 0.35, 0.35, "s", "tuv");
// へこみ
ell(cx, cy, 10, 3.8, "s", "tuv");
ell(cx, cy - 0.4, 8, 2.8, "ttu", "stuv");
if (s > 0.5) sparkle(cx + 14, cy - 4, 1, "W", "v");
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
return gym_mat_16bit;
},
function(){
const ball_cart_16bit = (() => {
  // ボールかご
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

const bulge = 1.2 * Math.sin(TAU * T);
const bnc = (i) => -Math.round(2.2 * Math.max(0, Math.sin(TAU * (T * 2 + i * 0.37))));
// 脚とキャスター
segO(16, 46, 52, 56, 1.1, 1.1, "3");
segO(52, 46, 16, 56, 1.1, 1.1, "3");
segO(14, 42, 13, 55, 1.5, 1.5, "3");
segO(54, 42, 55, 55, 1.5, 1.5, "3");
rect(12, 54, 3, 2, "1"); rect(54, 54, 3, 2, "1");
for (const cx of [13, 55]) ellO(cx, 58, 2.4, 2.4, "RSTS");
// かごの奥
polyO([[8, 21], [60, 21], [57, 46], [11, 46]], "f");
poly([[8, 21], [60, 21], [57, 46], [11, 46]], "f");
// ボール
function ball(cx, cy, r, v) {
  ellO(cx, cy, r, r, "OPQW");
  shape(cx - r, cy - r, cx + r, cy + r, (lx, ly) => {
    const nx = (lx - cx) / r, ny = (ly - cy) / r;
    if (nx * nx + ny * ny >= 1) return null;
    const u = (nx * 0.8 + ny * 0.6) * (v ? 1 : -1);
    if (Math.abs(u - 0.0) < 0.2) return "o";
    if (u > 0.5 && u < 0.78) return "h";
    if (u < -0.5 && u > -0.78) return "g";
    return null;
  });
  dot(R(cx - r * 0.45), R(cy - r * 0.5), "W");
  dot(R(cx - r * 0.45) + 1, R(cy - r * 0.5), "W");
}
ball(16, 17 + bnc(0), 6.5, 1);
ball(34, 14 + bnc(1), 7, 0);
ball(52, 17 + bnc(2), 6.5, 1);
ball(23, 31 + bnc(3), 6.5, 0);
ball(44, 31 + bnc(4), 6.5, 1);
// 網（かごの前面）
shape(8, 22, 60, 46, (lx, ly) => {
  const edgeL = 8 + (ly - 21) * 0.12 + Math.sin((ly - 21) / 25 * Math.PI) * bulge, edgeR = 60 - (ly - 21) * 0.12 - Math.sin((ly - 21) / 25 * Math.PI) * bulge;
  if (lx < edgeL || lx > edgeR) return null;
  const xr = Math.round(lx), yr = Math.round(ly);
  if ((xr + yr) % 4 === 0 || (xr - yr + 400) % 4 === 0) return "g";
  return null;
});
// ふちの銀パイプ
segO(8, 21, 60, 21, 1.6, 1.6, "3");
seg(8, 20, 60, 20, 0.6, 0.6, "5");
segO(9, 21, 12, 46, 1.2, 1.2, "3");
segO(59, 21, 56, 46, 1.2, 1.2, "3");
segO(11, 46, 57, 46, 1.5, 1.5, "3");
seg(11, 45.4, 57, 45.4, 0.5, 0.5, "5");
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
return ball_cart_16bit;
},
function(){
const starter_pistol_16bit = (() => {
  // 競技用ピストル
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

const rec = bump(0.12, 0.4);
const trig = T > 0.08 && T < 0.3 ? 1 : 0;
const ang = -0.5 - 0.1 * rec;
xf(ang, 32, 42, -2 * rec, 2 * rec, 0.8);
// 銃把（グリップ）
polyO([[16, 34], [30, 34], [27, 54], [14, 54]], "RSTS");
poly([[16, 34], [30, 34], [27, 54], [14, 54]], (lx, ly) => lx < 19 + (ly - 34) * -0.1 ? "T" : lx < 25 ? "S" : "R");
for (let y = 38; y < 53; y += 3) seg(17 - (y - 34) * 0.1, y, 26 - (y - 34) * 0.1, y, 0.4, 0.4, "R");
ellO(21, 53, 3.2, 1.8, "mnop");
// トリガーガード
for (let a = 0; a <= Math.PI; a += 0.18) {
  seg(37 + 4.5 * Math.cos(a), 36 + 4.5 * Math.sin(a), 37 + 4.5 * Math.cos(a), 36 + 4.5 * Math.sin(a), 0.9, 0.9, "3");
}
// トリガー
segO(36, 37, 35 - trig * 1.2, 41, 0.7, 0.7, "R");
// 本体（スライド）
rrO(14, 22, 44, 13, 3, "12345");
rect(16, 23, 40, 1, "5");
rect(16, 33, 40, 1, "1");
rect(32, 25, 14, 1, "1"); rect(32, 28, 14, 1, "1");
for (let x = 18; x < 29; x += 2) rect(x, 25, 1, 7, "1");
// 銃口のキャップ
rrO(56, 24, 7, 9, 2, "UVXp");
ell(60, 28.5, 1.8, 2.6, "R");
// 照準
rect(52, 20, 3, 3, "3"); dot(53, 20, "5");
rect(16, 20, 5, 3, "3");
// ハンマー
polyO([[10, 23], [15, 21], [15, 28], [11, 27]], "2");
// ハイライト
seg(20, 24, 52, 24, 0.4, 0.4, "W");
xf(0, 0, 0, 0, 0);
// 銃口の位置から煙
xf(ang, 32, 42, -2 * rec, 2 * rec, 0.8);
const mz = pt(64, 28);
xf(0, 0, 0, 0, 0);
const t = (T - 0.14) / 0.62;
if (t > 0 && t < 1) {
  const up = 4 + 12 * t;
  const r = t < 0.5 ? 2 + 8 * t : 6 - 5 * (t - 0.5) * 2 + 0.01;
  const px = mz[0] + 2 + 2 * t, py = mz[1] - up;
  const rr2 = Math.max(0.6, r);
  if (rr2 > 1.8) {
    ellO(px, py, rr2, rr2, "OPQW");
    ellO(px - rr2 * 0.7, py + rr2 * 0.5, rr2 * 0.6, rr2 * 0.6, "PQW");
    ellO(px + rr2 * 0.7, py + rr2 * 0.4, rr2 * 0.55, rr2 * 0.55, "PQW");
  } else dot(R(px), R(py), "W");
}
if (T > 0.1 && T < 0.2) { sparkle(R(mz[0] + 2), R(mz[1]), 2, "p", "o"); }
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
return starter_pistol_16bit;
},
function(){
const tamaire_basket_16bit = (() => {
  // 玉入れのかご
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

const shear = T > 0.46 ? 3.2 * Math.exp(-(T - 0.46) * 5) * Math.sin(TAU * 3 * (T - 0.46)) : 0;
const rimY = 20, topw = 17, botw = 7, y1 = 42;
// 土台と棒
ellO(34, 57, 12, 2.8, "NOPQ");
hg(32, 40, 5, 17, "OPQW");
rect(32, 40, 1, 17, "W");
rect(36, 40, 1, 17, "N");
// 飛んでいる玉
const tEnd = 0.44;
let bx = 0, by = 0;
const fly = T < tEnd;
if (fly) {
  const t = T / tEnd;
  bx = 9 + 25 * t;
  by = 55 - 43 * t - 18 * 4 * t * (1 - t);
}
// かご本体（網）
polyO([[34 - topw, rimY], [34 + topw, rimY], [34 + botw + shear, y1], [34 - botw + shear, y1]], "P");
ellO(34, rimY, topw, 5, "K");
ell(34, rimY, topw - 1, 4, "R");
// かごの中へ沈む玉
if (!fly && T < 0.62) {
  const u = (T - tEnd) / (0.62 - tEnd);
  const yy = rimY - 8 + 18 * u * u * (3 - 2 * u);
  ellO(34, yy, 4.4, 4.4, "abcde");
  dot(33, R(yy) - 2, "W");
}
// 手前の網
shape(14, rimY, 56, y1, (lx, ly) => {
  const u = (ly - rimY) / (y1 - rimY);
  const cx2 = 34 + shear * u;
  const hw = topw + (botw - topw) * u;
  if (Math.abs(lx - cx2) > hw) return null;
  if (ly < rimY + 4) return null;
  const xr = Math.round(lx - cx2 + 100), yr = Math.round(ly);
  if (((xr + yr) % 4 === 0) || ((xr - yr + 400) % 4 === 0)) return "Q";
  const nx = (lx - cx2) / hw;
  return nx < -0.2 ? "O" : nx < 0.4 ? "N" : "T";
});
// 赤いふち（手前）
for (let a = 0; a <= Math.PI; a += 0.06) {
  const x = 34 + (topw - 0.2) * Math.cos(a), y = rimY + 4.4 * Math.sin(a);
  seg(x, y, x, y, 1.3, 1.3, a < 1.2 ? "d" : "c");
}
for (let a = Math.PI; a <= TAU; a += 0.06) {
  const x = 34 + (topw - 0.2) * Math.cos(a), y = rimY + 4.4 * Math.sin(a);
  seg(x, y, x, y, 1.3, 1.3, "e");
}
if (fly) {
  ellO(bx, by, 4.4, 4.4, "abcde");
  dot(R(bx - 1.5), R(by - 1.5), "W");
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
return tamaire_basket_16bit;
},
function(){
const cheering_megaphone_16bit = (() => {
  // 応援メガホン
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

const c = Math.max(bump(0.05, 0.3), bump(0.4, 0.65));
const ang = 0.34 - 0.18 * c;
const L = 50, wide = 8;
function mega(px, py, a, ramp, band) {
  xf(a, px, py, 0, 0);
  const n = ramp.length;
  // 本体
  shape(px - wide - 1, py - L - 3, px + wide + 1, py + 2, (lx, ly) => {
    const u = (py - ly) / L;
    if (u < 0 || u > 1.02) return null;
    const hw = 2.6 + (wide - 2.6) * Math.pow(Math.min(1, u), 1.15);
    const dx = lx - px;
    if (Math.abs(dx) > hw) return null;
    if (u > 0.76 && u < 0.83) return "W";
    if (u > 0.86 && u < 0.89) return band;
    const nx = dx / hw;
    const v = 0.95 - Math.abs(nx + 0.4) * 0.9;
    const k = Math.floor(v * n);
    return ramp[Math.max(0, Math.min(n - 1, k))];
  });
  // 口もと
  ellO(px, py - L, wide, 2.6, "K");
  ell(px, py - L, wide - 0.5, 2.2, band);
  ell(px, py - L + 0.3, wide - 2, 1.4, "K");
  // 吹き口
  rrO(px - 3.5, py - 1, 7, 4, 1.5, "RSTS");
  xf(0, 0, 0, 0, 0);
}
mega(31, 60, -ang, "abcde", "a");
mega(37, 60, ang, "fghij", "f");
// 表面を走る光
if (T > 0.7) {
  const yb = 60 - 52 * ramp01(0.7, 0.98);
  remap({ a: "b", b: "c", c: "d", d: "e", e: "W", f: "g", g: "h", h: "i", i: "j", j: "W" }, (x, y) => Math.abs(y - yb) < 2.2);
}
if (c > 0.9) sparkle(34, 13, 2, "W", "p");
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
return cheering_megaphone_16bit;
},
function(){
const euphonium_horn_16bit = (() => {
  // ユーフォニアム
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
k:"#5e340c"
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

const GOLD = "kmnop";
const p = [0, 1, 2].map(i => 2.4 * bump(0.05 + i * 0.25, 0.28 + i * 0.25));
// 口金とリードパイプ
segO(14, 45, 9, 31, 1.6, 1.6, "n");
seg(13, 44, 8.5, 31, 0.5, 0.5, "p");
rrO(5, 24, 7, 6, 2, "1234");
ellO(8, 24, 4.2, 1.6, "2345");
// ベル（朝顔）
shape(26, 10, 60, 36, (lx, ly) => {
  const u = (ly - 12) / 24;
  if (u < 0 || u > 1) return null;
  const hw = 3.6 + 12 * Math.pow(1 - u, 2.2);
  const dx = lx - 43;
  if (Math.abs(dx) > hw) return null;
  const v = 1 - Math.abs(dx / hw + 0.3) * 0.85;
  return GOLD[Math.max(0, Math.min(4, Math.floor(v * 5)))];
});
// ベルの下の管
segO(43, 34, 45, 44, 3.4, 3.4, "n");
seg(42, 34, 44, 44, 1.2, 1.2, "o");
// 巻き管
for (let a = 0; a < TAU; a += 0.03) {
  const x = 31 + 14.5 * Math.cos(a), y = 45 + 14 * Math.sin(a);
  seg(x, y, x, y, 4.2, 4.2, "K");
}
for (let a = 0; a < TAU; a += 0.03) {
  const x = 31 + 14.5 * Math.cos(a), y = 45 + 14 * Math.sin(a);
  seg(x, y, x, y, 3.2, 3.2, "n");
}
for (let a = 0; a < TAU; a += 0.04) {
  const x = 31 + 14.5 * Math.cos(a), y = 45 + 14 * Math.sin(a);
  // 内側（左上）の明るい面と外側の暗い面
  const nxa = Math.cos(a - Math.PI * 1.25);
  const ox = Math.cos(a) * 2.1, oy = Math.sin(a) * 2.1;
  seg(x - ox * 0.0, y, x, y, 0.5, 0.5, "n");
  dot(R(x - Math.cos(a) * 1.2 * 0.0 + ox * -0.5 * (nxa > 0 ? 1 : -1)), R(y + oy * -0.5 * (nxa > 0 ? 1 : -1)), nxa > 0.3 ? "p" : nxa < -0.5 ? "m" : "o");
}
for (let a = 0; a < TAU; a += 0.05) {
  const x = 31 + 8 * Math.cos(a), y = 45 + 7.5 * Math.sin(a);
  seg(x, y, x, y, 2.6, 2.6, "K");
}
for (let a = 0; a < TAU; a += 0.05) {
  const x = 31 + 8 * Math.cos(a), y = 45 + 7.5 * Math.sin(a);
  const nxa = Math.cos(a - Math.PI * 1.25);
  seg(x, y, x, y, 1.7, 1.7, nxa > 0.3 ? "o" : nxa < -0.5 ? "m" : "n");
  if (nxa > 0.6) dot(R(x), R(y), "p");
}
ell(31, 45, 3.4, 3.2, "K");
// ピストン
for (let i = 0; i < 3; i++) {
  const x = 17 + i * 7.5;
  rrO(x - 3, 25, 6, 14, 2, "1234");
  rect(R(x) - 1, 26, 1, 11, "5");
  segO(x, 17 + p[i], x, 25, 1, 1, "3");
  rrO(x - 3, 13 + p[i], 6, 5, 2, "2345");
  rect(R(x) - 1, 14 + p[i], 1, 1, "W");
}
// 管の継ぎ目
rect(14, 38, 26, 2, "m", "mno");
// ベルの縁
ellO(43, 12, 15.5, 4, "mnop");
ell(43, 12.5, 13.5, 3, "m");
ell(43, 13, 12, 2.4, "a");
ell(43, 13.4, 9.5, 1.5, "K");
rect(30, 11, 4, 1, "p", "mnop");
// ベルの光沢
const bx = 28 + 32 * ramp01(0.55, 0.95);
if (T > 0.5 && T < 0.98) remap({ k: "n", m: "o", n: "p", o: "W", p: "W" }, (x, y) => y < 36 && Math.abs(x - bx + (y - 12) * 0.3) < 2);
sparkle(36, 21, 1, "W", "p");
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
return euphonium_horn_16bit;
},
function(){
const shogi_clock_16bit = (() => {
  // 対局時計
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

const s = ramp01(0.1, 0.18) - ramp01(0.78, 0.88);
const yl = 16 + 3 * (1 - s) * 0 + 3 * (1 - s) - 3 * s * 0;
const lOff = 3 * (1 - s) ;   // 左ボタン：押されている → 上がる
const rOff = 3 * s;
// ボタン（本体の奥に沈む）
function btn(cx, off) {
  rrO(cx - 7, 15 + off, 14, 10, 3, "abcde");
  rect(cx - 5, 16 + off, 8, 1, "e");
  ellO(cx, 24, 8, 2, "RST");
}
btn(21, lOff);
btn(47, rOff);
// 本体
rrO(7, 24, 54, 34, 5, "FHIJ");
rect(10, 25, 48, 1, "L");
rect(9, 54, 50, 3, "F");
rect(34, 28, 1, 26, "F");
// 文字盤
function face(cx, cy, hour, min) {
  ellO(cx, cy, 11.5, 11.5, "mnop");
  ell(cx, cy, 9.5, 9.5, "K");
  ell(cx, cy, 8.8, 8.8, "uvvW");
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    const r0 = k % 3 === 0 ? 6.2 : 7.2;
    seg(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0, cx + Math.sin(a) * 8.2, cy - Math.cos(a) * 8.2, 0.4, 0.4, "K");
  }
  seg(cx, cy, cx + Math.sin(min) * 7, cy - Math.cos(min) * 7, 0.5, 0.5, "K");
  seg(cx, cy, cx + Math.sin(hour) * 4.5, cy - Math.cos(hour) * 4.5, 0.8, 0.8, "a");
  dot(cx, cy, "K");
  dot(cx - 5, cy - 6, "W"); dot(cx - 6, cy - 5, "W");
}
const prog = ramp01(0.18, 0.6) - ramp01(0.8, 0.95);
face(21, 41, 0.6 + 0.9 * prog, 3.4);
face(47, 41, 4.0, 1.2 + 0.4 * prog);
// 台座のスジ
rect(12, 56, 6, 1, "H"); rect(50, 56, 6, 1, "H");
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
return shogi_clock_16bit;
},
function(){
const championship_flag_16bit = (() => {
  // 優勝旗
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

const wv = (x) => Math.sin(TAU * (x / 24 - T)) ;
const dyf = (x) => 2.4 * wv(x) * (0.5 + (x - 12) / 90);
// 竿先と横棒
polyO([[34, 5], [37, 12], [31, 12]], "n");
poly([[34, 6], [35, 11], [32, 11]], "p");
rrO(32, 11, 4, 5, 1, "mnop");
rrO(9, 15, 50, 3, 1, "mnop");
rect(10, 15, 48, 1, "p");
ellO(9, 16.5, 2, 2, "mnop"); ellO(59, 16.5, 2, 2, "mnop");
// 旗
const fx0 = 13, fx1 = 55, fy0 = 23, fy1 = 48;
shape(fx0, fy0 - 5, fx1, fy1 + 12, (lx, ly) => {
  if (lx < fx0 || lx > fx1) return null;
  const dy = dyf(lx);
  const v = ly - dy;
  if (v < fy0 || v > fy1 + 8) return null;
  const sh = Math.cos(TAU * (lx / 24 - T));
  const idx = sh > 0.55 ? 4 : sh > 0.15 ? 3 : sh > -0.3 ? 2 : sh > -0.7 ? 1 : 0;
  // 房
  if (v > fy1) {
    const th = Math.round(lx) % 2 === 0 ? fy1 + 7 : fy1 + 5;
    if (v > th) return null;
    return (Math.round(lx) % 4 < 2) ? "n" : "o";
  }
  // 金縁
  if (v < fy0 + 2 || lx < fx0 + 2 || lx > fx1 - 2 || v > fy1 - 2) return idx > 2 ? "p" : "o";
  if (v < fy0 + 3 || lx < fx0 + 3 || lx > fx1 - 3 || v > fy1 - 3) return "m";
  // 星
  const ex = lx - 34, ey = v - 35.5;
  const rr0 = Math.hypot(ex, ey);
  const th = Math.atan2(ey, ex) + Math.PI / 2;
  const q = ((th % (TAU / 5)) + TAU / 5) % (TAU / 5);
  const ta = Math.abs(q - TAU / 10) / (TAU / 10);
  const rs = 4 + 5.5 * (1 - ta);
  if (rr0 < rs) return idx > 3 ? "p" : idx > 1 ? "o" : "n";
  if (rr0 < 11.5 && rr0 > 10.3) return idx > 2 ? "o" : "n";
  return "abcde"[idx];
});
// 吊り紐
for (const [x0, x1b] of [[18, 17], [34, 34], [50, 51]]) {
  const yb = fy0 + dyf(x1b) + 1;
  seg(x0, 17, x1b, yb, 0.6, 0.6, "n");
}
// 横棒の房
for (const x of [9, 59]) {
  seg(x, 18, x, 22, 0.8, 0.8, "n");
  ellO(x, 25, 2.2, 2.4, "mnop");
  rect(x - 1, 27, 3, 4, "n");
  rect(x - 1, 30, 3, 1, "o");
}
sparkle(19, 29 + R(dyf(19)), 1, "W", "p");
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
return championship_flag_16bit;
}
]);
