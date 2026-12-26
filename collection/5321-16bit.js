window.pixelBatch("5321-16bit",[
function(){
const chigaidana_16bit = (() => {
  // 床の間の違い棚
  const S = 72, N = 48, PAD = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "1": "#6b6a86", "2": "#9b9cb8", "3": "#c8cbe0", "4": "#e9ecf7", "5": "#ffffff",
    g: "#3a3a4e", h: "#57586e", i: "#7c7f96", j: "#a9adc0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#9c3d14", F: "#d96318", G: "#ff8f24", H: "#ffb347", I: "#ffd58a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#16432f", r: "#22703f", s: "#39a34a", t: "#6fcf55", u: "#bdf08a",
    v: "#1b2f6e", w: "#2a56b0", x: "#3d8be0", y: "#74c4f5", z: "#c8efff",
    A: "#3b1f66", B: "#6334a0", C: "#9254d0", D: "#c08bf0",
    E: "#3e2019", J: "#6b3720", L: "#9a5a2c", M: "#c5833f", N: "#e6b473",
    O: "#a85a48", P: "#d98a68", Q: "#f5b88c", R: "#ffdcb8",
    k: "#b83a6a", l: "#ee6f98", U: "#ffb0c4",
    V: "#c9a878", W: "#e8d2a4", X: "#fff0cc",
    Y: "#16101f", Z: "#33264a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 8 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function box(x, y, w, h, c, over) {
    if (w <= 0 || h <= 0) return;
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の面取り箱（ramp は 暗・中・明・最明 の4文字）
  function rbox(x, y, w, h, r, ramp) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const cx = clamp(lx, x + r, x1 - r), cy = clamp(ly, y + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.6) return null;
      if (ly > y1 - 2 || lx > x1 - 2) return ramp[0];
      if (ly < y + 1.5 || lx < x + 1.5) return (lx < x + w * 0.4 && ly < y + h * 0.4) ? ramp[3] : ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : c;
    }, over);
  }
  // 円筒状の陰影つき棒（ramp は暗→明）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const q = (px * nx + py * ny) / (r || 1);
      return ramp[clamp(Math.floor((q * 0.55 + 0.52) * n), 0, n - 1)];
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
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ink) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = ink || "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の後に載せる光や粒
  function pp(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    pp(x, y, c2 || "5");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "5";
      pp(x - k, y, col); pp(x + k, y, col); pp(x, y - k, col); pp(x, y + k, col);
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

  function scene(f, t) {
    part(() => {
      box(8, 6, 52, 58, (lx, ly) => (Math.round(lx) % 9 === 0 ? "V" : ly < 10 ? "V" : "W"));
      box(8, 40, 52, 2, "V");
    });
    for (const x of [4, 59]) part(() => { box(x, 3, 5, 62, lx => lx < x + 1.5 ? "M" : lx > x + 2.5 ? "J" : "L"); line(x + 2, 8, x + 2, 30, "J"); });
    part(() => { rbox(3, 2, 62, 6, 1, "JLMN"); line(8, 5, 30, 5, "J"); });
    part(() => {
      rbox(8, 49, 52, 14, 1, "EJLM");
      box(11, 52, 22, 9, "W"); box(35, 52, 22, 9, "X");
      box(11, 52, 22, 1, "V"); box(35, 52, 22, 1, "V");
      ell(30, 57, 1.5, 1.5, "g"); ell(38, 57, 1.5, 1.5, "g");
      for (const q of [[17, 58], [20, 55], [23, 59], [48, 55], [51, 58]]) { dot(q[0], q[1], "s"); dot(q[0] + 1, q[1] - 1, "s"); }
      rbox(8, 46, 52, 4, 1, "JLMN");
    });
    const board = (x, y, w) => part(() => { rbox(x, y, w, 5, 1, "EJLM"); line(x + 3, y + 2, x + w - 8, y + 2, "M"); });
    part(() => { box(32, 28, 5, 11, lx => lx < 33.5 ? "M" : lx > 34.5 ? "E" : "J"); });
    board(9, 24, 29);
    board(31, 38, 28);
    part(() => { rbox(8, 21, 3, 4, 0, "EJLM"); rbox(56, 35, 3, 4, 0, "EJLM"); });
    part(() => {
      ell(20, 18, 7.5, 6.5, "vwwxyz");
      box(18, 10, 5, 3, "w"); box(16, 9, 9, 2, "x"); box(17, 23, 7, 1, "v");
      line(14, 18, 16, 20, "4"); line(16, 20, 18, 18, "4"); line(18, 18, 20, 20, "4"); line(20, 20, 22, 18, "4"); line(22, 18, 24, 20, "4"); line(24, 20, 26, 18, "4");
    });
    line(21, 8, 24, 5, "J"); dot(25, 6, "l"); dot(25, 5, "U"); dot(22, 6, "l"); dot(21, 6, "U");
    part(() => {
      tube(37, 34, 53, 34, 3.6, 3.6, "VWXX5");
      for (const x of [36, 54]) ell(x, 34, 2, 4.6, "LMN");
      box(43, 31, 4, 8, lx => lx < 44.5 ? "d" : "b"); line(44, 31, 48, 37, "o");
    });
    const gx = f < 24 ? 20 : 45, gy = f < 24 ? 18 : 34;
    const k = (f % 24) / 24;
    if (k > 0.15) {
      spark(gx - 4 + Math.round(k * 7), gy - 2, k < 0.4 || k > 0.8 ? 1 : 3, "p");
      spark(gx + 6, gy - 6, k > 0.4 && k < 0.7 ? 2 : 1, "p", "p");
    }
    if (f >= 20 && f < 28) { const u = (f - 20) / 8; spark(Math.round(lerp(26, 40, u)), Math.round(lerp(20, 31, u)), 2, "o", "p"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return chigaidana_16bit;
},
function(){
const key_hook_rack_16bit = (() => {
  // 壁掛けの鍵フック
  const S = 76, N = 48, PAD = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "1": "#6b6a86", "2": "#9b9cb8", "3": "#c8cbe0", "4": "#e9ecf7", "5": "#ffffff",
    g: "#3a3a4e", h: "#57586e", i: "#7c7f96", j: "#a9adc0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#9c3d14", F: "#d96318", G: "#ff8f24", H: "#ffb347", I: "#ffd58a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#16432f", r: "#22703f", s: "#39a34a", t: "#6fcf55", u: "#bdf08a",
    v: "#1b2f6e", w: "#2a56b0", x: "#3d8be0", y: "#74c4f5", z: "#c8efff",
    A: "#3b1f66", B: "#6334a0", C: "#9254d0", D: "#c08bf0",
    E: "#3e2019", J: "#6b3720", L: "#9a5a2c", M: "#c5833f", N: "#e6b473",
    O: "#a85a48", P: "#d98a68", Q: "#f5b88c", R: "#ffdcb8",
    k: "#b83a6a", l: "#ee6f98", U: "#ffb0c4",
    V: "#c9a878", W: "#e8d2a4", X: "#fff0cc",
    Y: "#16101f", Z: "#33264a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 8 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function box(x, y, w, h, c, over) {
    if (w <= 0 || h <= 0) return;
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の面取り箱（ramp は 暗・中・明・最明 の4文字）
  function rbox(x, y, w, h, r, ramp) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const cx = clamp(lx, x + r, x1 - r), cy = clamp(ly, y + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.6) return null;
      if (ly > y1 - 2 || lx > x1 - 2) return ramp[0];
      if (ly < y + 1.5 || lx < x + 1.5) return (lx < x + w * 0.4 && ly < y + h * 0.4) ? ramp[3] : ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : c;
    }, over);
  }
  // 円筒状の陰影つき棒（ramp は暗→明）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const q = (px * nx + py * ny) / (r || 1);
      return ramp[clamp(Math.floor((q * 0.55 + 0.52) * n), 0, n - 1)];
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
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ink) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = ink || "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の後に載せる光や粒
  function pp(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    pp(x, y, c2 || "5");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "5";
      pp(x - k, y, col); pp(x + k, y, col); pp(x, y - k, col); pp(x, y + k, col);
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

  function key(x, y, a, ramp, kind) {
    xf(a, x, y, 0, 0);
    part(() => {
      ell(x, y + 5, 4.5, 4.5, ramp);
      shape(x - 2, y + 3, x + 2, y + 7, (lx, ly) => (Math.hypot(lx - x, ly - y - 5) < 1.8 ? "E" : null));
      box(x - 1, y + 9, 3, 12, lx => lx < x ? ramp[ramp.length - 1] : ramp[1]);
      box(x + 2, y + 15, 2, 2, ramp[1]); box(x + 2, y + 19, 3, 2, ramp[1]);
    });
    if (kind) {
      part(() => { line(x - 1, y + 8, x - 5, y + 13, "j"); });
      part(() => { rbox(x - 8, y + 12, 6, 9, 2, kind); dot(x - 5, y + 15, "5"); });
    }
    xf(0, 0, 0, 0, 0);
  }
  function scene(f, t) {
    let fly = 0, shake = 0;
    if (f < 12) { fly = 1 - ease(f / 12); }
    else if (f < 36) { const k = (f - 12) / 24; shake = Math.sin(k * TAU * 2.5) * (1 - k); }
    else if (f >= 40) fly = ease((f - 40) / 8);
    const jolt = f >= 12 && f < 18 ? (f % 2 ? 1 : -1) : 0;
    xf(0, 0, 0, jolt, 0);
    part(() => {
      poly([[34, 3], [63, 24], [63, 30], [5, 30], [5, 24]], "M");
      box(7, 24, 55, 17, "M");
      box(7, 39, 55, 2, "L");
      for (const y of [20, 28, 35]) line(y < 24 ? 18 : 9, y, y < 24 ? 50 : 59, y, "L");
      for (const x of [15, 33, 52]) dot(x, 32, "L");
    });
    part(() => {
      tube(5, 25, 34, 4, 3, 3, "abcde");
      tube(34, 4, 63, 25, 3, 3, "abcde");
    });
    part(() => { ell(34, 17, 5, 5, "vwxyz"); line(34, 13, 34, 21, "5"); line(30, 17, 38, 17, "5"); });
    for (const x of [16, 34, 52]) part(() => { rbox(x - 3, 29, 7, 5, 1, "mnop"); box(x - 1, 34, 3, 3, "o"); box(x, 37, 4, 2, "n"); });
    xf(0, 0, 0, 0, 0);
    const sw = shake * 0.28 + Math.sin(t * TAU) * 0.05;
    key(16 + jolt, 35, sw, "1234" + "5", "wxyz");
    key(34 + jolt, 35, -sw * 0.8, "mnnop", null);
    if (fly < 0.98) key(Math.round(52 + jolt - fly * 4), Math.round(35 + fly * 7), -shake * 0.5 - fly * 0.7, "mnnop", "rstu");
    if (f >= 12 && f < 24) {
      const k = f % 4 < 2 ? 2 : 1;
      spark(61, 37, k, "o", "p"); spark(43, 49, 3 - k, "o", "p"); spark(7, 45, k, "o", "p");
      line(62, 45, 64, 43, "o"); line(62, 50, 65, 50, "o"); line(4, 55, 6, 53, "o");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return key_hook_rack_16bit;
},
function(){
const iko_rack_16bit = (() => {
  // 着物を掛ける衣桁
  const S = 76, N = 48, PAD = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "1": "#6b6a86", "2": "#9b9cb8", "3": "#c8cbe0", "4": "#e9ecf7", "5": "#ffffff",
    g: "#3a3a4e", h: "#57586e", i: "#7c7f96", j: "#a9adc0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#9c3d14", F: "#d96318", G: "#ff8f24", H: "#ffb347", I: "#ffd58a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#16432f", r: "#22703f", s: "#39a34a", t: "#6fcf55", u: "#bdf08a",
    v: "#1b2f6e", w: "#2a56b0", x: "#3d8be0", y: "#74c4f5", z: "#c8efff",
    A: "#3b1f66", B: "#6334a0", C: "#9254d0", D: "#c08bf0",
    E: "#3e2019", J: "#6b3720", L: "#9a5a2c", M: "#c5833f", N: "#e6b473",
    O: "#a85a48", P: "#d98a68", Q: "#f5b88c", R: "#ffdcb8",
    k: "#b83a6a", l: "#ee6f98", U: "#ffb0c4",
    V: "#c9a878", W: "#e8d2a4", X: "#fff0cc",
    Y: "#16101f", Z: "#33264a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 8 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function box(x, y, w, h, c, over) {
    if (w <= 0 || h <= 0) return;
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の面取り箱（ramp は 暗・中・明・最明 の4文字）
  function rbox(x, y, w, h, r, ramp) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const cx = clamp(lx, x + r, x1 - r), cy = clamp(ly, y + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.6) return null;
      if (ly > y1 - 2 || lx > x1 - 2) return ramp[0];
      if (ly < y + 1.5 || lx < x + 1.5) return (lx < x + w * 0.4 && ly < y + h * 0.4) ? ramp[3] : ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : c;
    }, over);
  }
  // 円筒状の陰影つき棒（ramp は暗→明）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const q = (px * nx + py * ny) / (r || 1);
      return ramp[clamp(Math.floor((q * 0.55 + 0.52) * n), 0, n - 1)];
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
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ink) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = ink || "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の後に載せる光や粒
  function pp(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    pp(x, y, c2 || "5");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "5";
      pp(x - k, y, col); pp(x + k, y, col); pp(x, y - k, col); pp(x, y + k, col);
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

  function crane(x, y, d) {
    const W = (a, b, c) => line(x + a[0] * d, y + a[1], x + b[0] * d, y + b[1], c);
    W([-4, -3], [-1, 0], "5"); W([-4, -2], [-1, 1], "4"); W([-2, -3], [0, 0], "5");
    W([4, -3], [1, 0], "5"); W([4, -2], [1, 1], "4"); W([2, -3], [0, 0], "5");
    W([-1, 1], [2, 1], "5"); W([0, 0], [1, 0], "5"); W([2, 0], [3, -1], "5"); W([-1, 2], [-3, 3], "3");
    dot(x + 4 * d, y - 1, "d"); dot(x, y + 2, "4");
  }
  function scene(f) {
    for (const x of [13, 55]) part(() => {
      box(x - 2, 6, 5, 56, lx => lx < x - 0.5 ? "2" : lx < x + 1.5 ? "Z" : "Y");
      rbox(x - 7, 60, 15, 5, 1, "YZZ1");
      box(x - 2, 56, 5, 3, "o"); box(x - 2, 58, 5, 1, "n");
    });
    part(() => {
      rbox(2, 5, 65, 6, 2, "YZZ2");
      for (const x of [2, 61]) { box(x, 5, 6, 6, "o"); box(x, 5, 6, 1, "p"); box(x, 9, 6, 2, "n"); }
      for (const x of [12, 33, 54]) { box(x, 6, 3, 4, "o"); dot(x, 6, "p"); }
    });
    part(() => {
      poly([[24, 8], [44, 8], [46, 30], [51, 52], [57, 60], [11, 60], [17, 52], [22, 30]], (lx) => lx < 27 ? "d" : lx > 43 ? "b" : "c");
      line(27, 30, 21, 54, "b"); line(41, 30, 47, 54, "a"); line(31, 40, 30, 54, "b");
    });
    for (const s of [-1, 1]) part(() => {
      const X = v => 34 + s * v;
      poly([[X(9), 8], [X(30), 10], [X(30), 36], [X(25), 39], [X(14), 37], [X(10), 26]], s < 0 ? "d" : "c");
      line(X(29), 12, X(29), 35, "o"); line(X(15), 36, X(25), 38, "o");
      for (const q of [[18, 18], [24, 28], [15, 28]]) { ell(X(q[0]), q[1], 2, 2, "U"); dot(X(q[0]), q[1], "o"); }
    });
    part(() => {
      poly([[28, 8], [31, 8], [36, 20], [34, 22]], "o");
      poly([[40, 8], [37, 8], [32, 18], [34, 22]], "5");
      line(34, 21, 34, 57, "o"); line(33, 22, 33, 56, "n");
    });
    part(() => {
      poly([[17, 52], [33, 52], [33, 61], [10, 61], [11, 58]], "v");
      poly([[35, 52], [51, 52], [57, 58], [58, 61], [35, 61]], "v");
      line(11, 60, 32, 60, "d"); line(36, 60, 57, 60, "d"); line(11, 61, 32, 61, "o"); line(36, 61, 57, 61, "o");
      for (let x = 14; x < 56; x += 7) { dot(x, 57, "y"); dot(x + 1, 56, "y"); dot(x + 2, 57, "y"); }
    });
    crane(21, 49, 1); crane(46, 45, -1); crane(27, 37, 1); crane(42, 29, -1);
    const at = [[21, 49], [46, 45], [27, 37], [42, 29]];
    const k = Math.floor(f / 12), j = f % 12;
    const q = at[k % 4];
    spark(q[0] + 3, q[1] - 3, j < 3 ? 1 : j < 8 ? 3 : 2, "p");
    if (j > 4) spark(q[0] - 4, q[1] + 2, 1, "o", "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return iko_rack_16bit;
},
function(){
const choba_lattice_16bit = (() => {
  // 帳場格子と銭箱
  const S = 76, N = 48, PAD = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "1": "#6b6a86", "2": "#9b9cb8", "3": "#c8cbe0", "4": "#e9ecf7", "5": "#ffffff",
    g: "#3a3a4e", h: "#57586e", i: "#7c7f96", j: "#a9adc0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#9c3d14", F: "#d96318", G: "#ff8f24", H: "#ffb347", I: "#ffd58a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#16432f", r: "#22703f", s: "#39a34a", t: "#6fcf55", u: "#bdf08a",
    v: "#1b2f6e", w: "#2a56b0", x: "#3d8be0", y: "#74c4f5", z: "#c8efff",
    A: "#3b1f66", B: "#6334a0", C: "#9254d0", D: "#c08bf0",
    E: "#3e2019", J: "#6b3720", L: "#9a5a2c", M: "#c5833f", N: "#e6b473",
    O: "#a85a48", P: "#d98a68", Q: "#f5b88c", R: "#ffdcb8",
    k: "#b83a6a", l: "#ee6f98", U: "#ffb0c4",
    V: "#c9a878", W: "#e8d2a4", X: "#fff0cc",
    Y: "#16101f", Z: "#33264a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 8 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function box(x, y, w, h, c, over) {
    if (w <= 0 || h <= 0) return;
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の面取り箱（ramp は 暗・中・明・最明 の4文字）
  function rbox(x, y, w, h, r, ramp) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const cx = clamp(lx, x + r, x1 - r), cy = clamp(ly, y + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.6) return null;
      if (ly > y1 - 2 || lx > x1 - 2) return ramp[0];
      if (ly < y + 1.5 || lx < x + 1.5) return (lx < x + w * 0.4 && ly < y + h * 0.4) ? ramp[3] : ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : c;
    }, over);
  }
  // 円筒状の陰影つき棒（ramp は暗→明）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const q = (px * nx + py * ny) / (r || 1);
      return ramp[clamp(Math.floor((q * 0.55 + 0.52) * n), 0, n - 1)];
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
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ink) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = ink || "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の後に載せる光や粒
  function pp(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    pp(x, y, c2 || "5");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "5";
      pp(x - k, y, col); pp(x + k, y, col); pp(x, y - k, col); pp(x, y + k, col);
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
    const lattice = (p, top, h, xs, ink) => {
      part(() => { for (const x of xs) box(x, top(x), 3, h, lx => lx < x + 0.5 ? "M" : lx > x + 1.5 ? "J" : "L"); });
      part(() => { p(); });
    };
    part(() => {
      for (let x = 17; x <= 50; x += 6) box(x, 13, 3, 27, lx => lx < x + 0.5 ? "M" : lx > x + 1.5 ? "J" : "L");
    });
    part(() => { rbox(13, 10, 43, 5, 1, "JLMN"); });
    part(() => { rbox(13, 30, 43, 3, 0, "JLMN"); });
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      part(() => {
        for (const v of [25, 29]) { const y = 13 + (v - 21) * 0.9; tube(X(v), y, X(v), y + 34, 1.5, 1.5, "JLM"); }
      });
      part(() => {
        tube(X(21), 11, X(31), 21, 2.4, 2.4, "JLMN");
        tube(X(21), 33, X(31), 44, 1.8, 1.8, "JLM");
        tube(X(31), 19, X(31), 58, 2.4, 2.4, "JLMN");
        tube(X(21), 9, X(21), 40, 2.4, 2.4, "JLMN");
      });
    }
    part(() => {
      poly([[14, 40], [54, 40], [58, 49], [10, 49]], "M");
      line(15, 41, 53, 41, "N");
    });
    part(() => {
      box(10, 49, 49, 4, "L"); box(10, 49, 49, 1, "N");
      box(13, 53, 4, 10, "J"); box(52, 53, 4, 10, "J");
      box(17, 53, 35, 5, "L"); box(31, 55, 7, 1, "o");
    });
    part(() => {
      poly([[14, 40], [26, 38], [26, 47], [13, 48]], "X");
      poly([[26, 38], [38, 40], [39, 48], [26, 47]], "4");
      for (let k = 0; k < 4; k++) { line(16 + k * 3, 41, 15 + k * 3, 45 - (k % 2), "g"); line(29 + k * 3, 42, 29 + k * 3, 45 - (k % 2), "g"); }
      line(26, 38, 26, 47, "V");
    }, "J");
    const flip = (f % 24) / 12;
    if (flip < 1) {
      const a = Math.PI * ease(flip);
      part(() => {
        const ex = 26 + Math.cos(a) * 12, ey = 40 - Math.sin(a) * 9;
        poly([[26, 38], [ex, ey], [ex, ey + 7 - Math.sin(a) * 2], [26, 47]], Math.cos(a) > 0 ? "5" : "X");
      }, "h");
    }
    part(() => {
      rbox(42, 36, 15, 12, 1, "EJLM");
      box(44, 38, 11, 3, "E"); box(46, 39, 7, 1, "Y");
      box(48, 43, 3, 3, "o"); dot(48, 43, "p");
    });
    const c = f % 16;
    if (c < 11) {
      const y = Math.round(lerp(13, 36, Math.pow(c / 10, 1.6)));
      const w = [3.2, 2, 0.8, 2][Math.floor(f / 2) % 4];
      part(() => { ell(49, y, w, 3.2, "nopp"); if (w > 2.5) dot(49, y, "E"); });
    } else {
      spark(45, 35, c < 13 ? 2 : 1, "o", "p"); spark(55, 34, c < 13 ? 1 : 2, "o", "p");
      line(49, 30, 49, 32, "o");
    }
    for (const q of [[23, 57], [45, 57]]) { dot(q[0], q[1] - 2, "N"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return choba_lattice_16bit;
},
function(){
const drafting_brush_16bit = (() => {
  // 製図用の羽根ぼうき
  const S = 76, N = 48, PAD = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "1": "#6b6a86", "2": "#9b9cb8", "3": "#c8cbe0", "4": "#e9ecf7", "5": "#ffffff",
    g: "#3a3a4e", h: "#57586e", i: "#7c7f96", j: "#a9adc0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#9c3d14", F: "#d96318", G: "#ff8f24", H: "#ffb347", I: "#ffd58a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#16432f", r: "#22703f", s: "#39a34a", t: "#6fcf55", u: "#bdf08a",
    v: "#1b2f6e", w: "#2a56b0", x: "#3d8be0", y: "#74c4f5", z: "#c8efff",
    A: "#3b1f66", B: "#6334a0", C: "#9254d0", D: "#c08bf0",
    E: "#3e2019", J: "#6b3720", L: "#9a5a2c", M: "#c5833f", N: "#e6b473",
    O: "#a85a48", P: "#d98a68", Q: "#f5b88c", R: "#ffdcb8",
    k: "#b83a6a", l: "#ee6f98", U: "#ffb0c4",
    V: "#c9a878", W: "#e8d2a4", X: "#fff0cc",
    Y: "#16101f", Z: "#33264a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 8 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function box(x, y, w, h, c, over) {
    if (w <= 0 || h <= 0) return;
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の面取り箱（ramp は 暗・中・明・最明 の4文字）
  function rbox(x, y, w, h, r, ramp) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const cx = clamp(lx, x + r, x1 - r), cy = clamp(ly, y + r, y1 - r);
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.6) return null;
      if (ly > y1 - 2 || lx > x1 - 2) return ramp[0];
      if (ly < y + 1.5 || lx < x + 1.5) return (lx < x + w * 0.4 && ly < y + h * 0.4) ? ramp[3] : ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor(v * n), 0, n - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : c;
    }, over);
  }
  // 円筒状の陰影つき棒（ramp は暗→明）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const q = (px * nx + py * ny) / (r || 1);
      return ramp[clamp(Math.floor((q * 0.55 + 0.52) * n), 0, n - 1)];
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
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ink) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = ink || "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の後に載せる光や粒
  function pp(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    pp(x, y, c2 || "5");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "5";
      pp(x - k, y, col); pp(x + k, y, col); pp(x, y - k, col); pp(x, y + k, col);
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
    part(() => {
      poly([[9, 37], [62, 37], [66, 64], [3, 64]], "5");
      line(9, 38, 61, 38, "4");
      for (let y = 44; y < 63; y += 6) line(9 - (y - 38) / 6, y, 60 + (y - 38) / 8, y, "z");
      for (let x = 14; x < 60; x += 8) line(x, 39, 34 + (x - 34) * 1.14, 62, "z");
    }, "1");
    line(13, 58, 28, 45, "x"); line(28, 45, 44, 58, "x"); line(13, 58, 56, 58, "x"); line(44, 45, 56, 45, "x"); line(56, 45, 56, 58, "x"); line(44, 45, 44, 58, "x");
    for (let a = 0; a < 24; a++) dot(28 + Math.cos(a * TAU / 24) * 5, 53 + Math.sin(a * TAU / 24) * 4, "w");
    let bx, lift;
    if (f < 6) { bx = 18; lift = 1 - ease(f / 6); }
    else if (f < 28) { bx = lerp(18, 47, ease((f - 6) / 22)); lift = 0; }
    else { bx = lerp(47, 18, ease((f - 28) / 18)); lift = ease((f - 28) / 6); }
    for (let k = 0; k < 22; k++) {
      const x = 11 + (k * 17) % 47, y = 46 + (k * 7) % 14;
      const hit = 6 + Math.max(0, (x - 16) / 40) * 19;
      const ramp = k % 3 === 0 ? "U" : k % 3 === 1 ? "i" : "h";
      if (f < hit) { box(x, y, k % 2 ? 3 : 2, 2, ramp); dot(x, y - 1, ramp); }
      else if (f < hit + 10) {
        const v = (f - hit) / 10;
        const X = Math.min(63, x + v * (8 + k % 7)), Y = y - Math.sin(v * Math.PI * 0.8) * (10 + k % 9);
        pp(X, Y, ramp); pp(X + 1, Y, ramp); pp(X, Y + 1, "g");
      } else if (f >= 38) {
        const v = (f - 38) / 10;
        if (v * 22 > k) { box(x, y, k % 2 ? 3 : 2, 2, ramp); dot(x, y - 1, ramp); }
      }
    }
    const hop = Math.round(lift * 5);
    const ang = f >= 6 && f < 28 ? -0.18 + Math.sin((f - 6) / 22 * Math.PI) * 0.36 : -0.18 * (lift < 1 ? 1 - lift : 0);
    xf(ang, bx + 2, 26, 0, -hop);
    const cx = bx + 2;
    part(() => {
      for (let k = -4; k <= 4; k++) {
        const tipX = cx + k * 3.1 - 3, tipY = 51 - Math.abs(k) * 1.6 - (k % 2 ? 2 : 0);
        tube(cx + k * 1.6, 25, tipX, tipY - 7, 2.6, 3, k % 2 ? "VWXX" : "NWXX5");
        tube(tipX + 1, tipY - 8, tipX, tipY, 3, 1, k % 2 ? "LMNW" : "JLMN");
      }
    });
    for (let k = -4; k <= 4; k += 2) line(cx + k * 1.6, 28, cx + k * 2.6 - 2, 42, "V");
    part(() => { rbox(cx - 9, 20, 19, 8, 2, "EJLM"); line(cx - 7, 24, cx + 7, 24, "o"); line(cx - 7, 25, cx + 7, 25, "n"); });
    part(() => { tube(cx, 20, cx + 3, 10, 3.5, 4, "JLMN"); ell(cx + 3, 10, 4.5, 4.5, "JLMMN"); ell(cx + 3, 10, 1.3, 1.3, "E"); });
    xf(0, 0, 0, 0, 0);
    if (f >= 30 && f < 40) { spark(12, 50, f % 4 < 2 ? 3 : 2, "y"); spark(50, 46, f % 4 < 2 ? 2 : 3, "y"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return drafting_brush_16bit;
},
function(){
const suiteki_16bit = (() => {
  // 硯の水滴
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "W": "#ffffff" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
  // 硯
  poly([[10, 38], [58, 38], [63, 55], [5, 55]], "7");
  poly([[5, 55], [63, 55], [63, 61], [5, 61]], "6");
  rect(6, 55, 57, 1, "S");
  rect(11, 39, 46, 1, "T");
  poly([[13, 42], [55, 42], [58, 52], [10, 52]], "6");
  // 墨の池
  ell(42, 48, 14, 4.5, "5");
  ell(42, 49, 12, 3, "6");
  rect(33, 46, 8, 1, "T");
  rect(46, 51, 6, 1, "S");
  if (t >= 20 && t < 44) {
    const k = t - 20;
    for (const d of [0, 8]) {
      const r = (k - d) * 0.8 + 2;
      if (k < d || r > 13) continue;
      for (let i = 0; i < 48; i++) {
        const a = i * Math.PI / 24;
        px(42 + Math.cos(a) * r, 48 + Math.sin(a) * r * 0.34, r < 8 ? "T" : "S");
      }
    }
  }
  // 蛙形の銅の水差し
  const br = t % 24 < 12 ? 0 : 1;
  layer(() => {
    ell(12, 39, 6, 4, "abcd");
    ell(29, 41, 4, 2.5, "abcd");
  });
  layer(() => {
    ell(19, 30 + br, 13, 11 - br * 0.5, "abccde");
    ell(13, 31 + br, 1.5, 1.2, "b");
    ell(18, 27 + br, 1, 1, "b");
    ell(12, 26 + br, 0.6, 0.6, "b");
  });
  layer(() => {
    ell(26, 20 + br, 10, 8, "abccde");
    ell(21, 13 + br, 4.5, 4.5, "bcde");
    ell(31, 13 + br, 4.5, 4.5, "bcde");
  });
  layer(() => {
    // 口から出た注ぎ口
    poly([[32, 22 + br], [40, 24 + br], [40, 29 + br], [32, 28 + br]], "d");
    ell(40, 26.5 + br, 2, 3, "cde");
    px(40, 26 + br, "a"); px(40, 27 + br, "a");
  });
  line(19, 22 + br, 24, 25 + br, "a");
  line(24, 25 + br, 32, 25 + br, "a");
  const blink = t > 40 && t < 43;
  for (const ex of [21, 31]) {
    if (blink) rect(ex - 2, 13 + br, 5, 1, "K");
    else {
      ell(ex, 13 + br, 2, 2, "K");
      px(ex - 1, 12 + br, "W");
    }
  }
  ell(26, 34 + br, 3, 2, "cde");
  layer(() => ell(27, 39, 3.5, 2, "bcde"));
  // 雫
  if (t < 12) {
    ell(41, 29 + br + (t > 6 ? 1 : 0), t > 6 ? 1.5 : 1, t > 6 ? 2 : 1, "P");
    fx(40, 28 + br, "W");
  } else if (t < 20) {
    const y = 30 + (t - 12) * (t - 12) * 0.36;
    ell(42, y, 1.5, 2.2, "P");
    fx(41, y - 1, "W");
    fx(42, y - 4, "Q");
  } else if (t < 25) {
    const k = t - 20;
    fx(42 - 2 - k, 47 - k, "Q");
    fx(42 + 2 + k, 47 - k, "Q");
    fx(42, 45 - k, "P");
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return suiteki_16bit;
},
function(){
const mimeograph_16bit = (() => {
  // 謄写版の印刷器
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "4": "#a6ecd8", "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "s": "#d02432", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "o": "#ffcb3d", "p": "#fff09a", "H": "#23703f", "I": "#3a9c47", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "w": "#ecd2b8", "x": "#fff0de", "z": "#c4527f" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 縦向きの円筒陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, i => {
      const u = (i - Math.round(x)) / Math.max(1, w - 1);
      const k = Math.round((1 - Math.abs(u - 0.3) / 0.7) * (n - 1));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  let lift = 0;
  if (t >= 24 && t < 30) lift = (t - 23) / 6;
  else if (t >= 30 && t < 42) lift = 1;
  else if (t >= 42) lift = (48 - t) / 7;
  // 台板
  poly([[12, 33], [56, 33], [63, 56], [5, 56]], "c");
  poly([[5, 56], [63, 56], [63, 62], [5, 62]], "b");
  rect(6, 56, 56, 1, "e");
  rect(13, 34, 42, 1, "d");
  // 刷り紙と花柄
  poly([[16, 35], [52, 35], [57, 53], [11, 53]], "x");
  rect(12, 52, 44, 1, "w");
  const flower = (cx, cy, c, sq) => {
    for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) ell(cx + dx, cy + dy * sq, 1.4, 1, c);
    px(cx, cy, "o");
  };
  flower(23, 40, "s", 0.8);
  flower(44, 40, "z", 0.8);
  flower(33, 46, "s", 0.9);
  flower(20, 49, "z", 0.8);
  flower(47, 49, "s", 0.8);
  for (const [x, y] of [[28, 41], [39, 45], [26, 47], [40, 50], [34, 38]]) {
    px(x, y, "I"); px(x + 1, y - 1, "I"); px(x + 1, y, "H");
  }
  // 木枠の網（奥の蝶番を軸に持ち上がる）
  const fy = Math.round(55 - 47 * lift);
  const lx = Math.round(7 + 6 * lift), rx = 68 - lx;
  const frameShape = () => {
    const top = Math.min(fy, 32), bot = Math.max(fy, 32);
    const quad = fy > 32 ? [[15, 31], [53, 31], [rx, fy], [lx, fy]] : [[lx, fy], [rx, fy], [53, 32], [15, 32]];
    if (bot - top < 3) {
      rect(10, 30, 48, 4, "d");
      return;
    }
    layer(() => {
      poly(quad, "d");
      const inner = fy > 32
        ? [[18, 34], [50, 34], [rx - 5, fy - 3], [lx + 5, fy - 3]]
        : [[lx + 4, fy + 3], [rx - 4, fy + 3], [50, 29], [18, 29]];
      poly(inner, (x, y) => ((x + y) & 1) ? "U" : "T");
      const stencil = fy > 32
        ? [[22, 37], [46, 37], [rx - 11, fy - 6], [lx + 11, fy - 6]]
        : [[lx + 11, fy + 6], [rx - 11, fy + 6], [45, 26], [23, 26]];
      if (bot - top > 14) {
        poly(stencil, "4");
        const mid = (fy + 32) / 2;
        for (const [dx, dy, c] of [[-7, -0.2, "R"], [7, -0.2, "R"], [0, 0.05, "R"], [-9, 0.22, "R"], [9, 0.22, "R"]]) {
          const cy = Math.round(mid + dy * (bot - top));
          px(34 + dx, cy, c); px(33 + dx, cy, c); px(35 + dx, cy, c); px(34 + dx, cy - 1, c); px(34 + dx, cy + 1, c);
        }
      }
      line(quad[0][0], quad[0][1] + 1, quad[1][0] - 1, quad[1][1] + 1, "e");
    });
  };
  frameShape();
  rect(16, 29, 4, 4, "S");
  rect(48, 29, 4, 4, "S");
  px(17, 30, "V"); px(49, 30, "V");
  // ローラー
  if (lift === 0) {
    const ry = Math.round(42 + 5 * Math.cos(t / 24 * Math.PI * 2));
    layer(() => {
      for (let j = 0; j < 9; j++) rect(19, ry + j, 30, 1, "77SR76655"[j]);
      for (let i = 21; i < 47; i += 7) rect(i + (ry % 3), ry + 2, 3, 1, "T");
      rect(17, ry + 2, 2, 5, "U");
      rect(49, ry + 2, 2, 5, "T");
    });
    layer(() => {
      line(17, ry + 4, 17, ry - 5, "U", 2);
      line(50, ry + 4, 50, ry - 5, "T", 2);
      line(17, ry - 5, 50, ry - 5, "U", 2);
      line(34, ry - 6, 40, ry - 13, "T", 3);
    });
    layer(() => {
      line(41, ry - 15, 49, ry - 23, "c", 5);
      line(40, ry - 16, 48, ry - 24, "e", 1);
    });
  } else {
    layer(() => {
      cyl(52, 14, 8, 12, "56R7R6");
      line(56, 14, 56, 9, "T", 2);
    });
    if (t >= 30 && t < 40) {
      spark(17, 39, t % 4 < 2 ? 2 : 1, "W", "p");
      spark(51, 45, t % 4 < 2 ? 1 : 2, "W", "p");
    }
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mimeograph_16bit;
},
function(){
const pointer_stick_16bit = (() => {
  // 伸縮する指示棒
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "6": "#2b2a3e", "7": "#474662", "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  let e;
  if (t < 4) e = 0;
  else if (t < 12) e = (t - 3) / 8;
  else if (t < 38) e = 1;
  else if (t < 43) e = 1 - (t - 37) / 5;
  else e = 0;
  const circ = t >= 14 && t < 36 ? (t - 14) / 22 * Math.PI * 2 : null;
  let ox = 0, oy = 0;
  if (circ !== null) {
    ox = Math.cos(circ - 2.36) * 5 + 3.5;
    oy = Math.sin(circ - 2.36) * 5 + 3.5;
  }
  const bx = 9, by = 58;
  const gx = 20, gy = 47;
  const tx = 34 + 17 * e + ox, ty = 33 - 17 * e + oy;
  const at = k => [gx + (tx - gx) * k, gy + (ty - gy) * k];
  const seg = (k0, k1, w, ramp) => {
    const [ax, ay] = at(k0), [cx, cy] = at(k1);
    layer(() => {
      line(ax, ay, cx, cy, ramp[1], w);
      line(ax - 1, ay - 1, cx - 1, cy - 1, ramp[2], 1);
      if (w > 2) line(ax + 1, ay + 1, cx + 1, cy + 1, ramp[0], 1);
    });
    layer(() => ell(cx, cy, w / 2 + 0.3, w / 2 + 0.3, "STUV"));
  };
  seg(0.55, 1, 2, "TUW");
  seg(0.3, 0.6, 3, "STV");
  seg(0, 0.35, 5, "STV");
  // 握り
  layer(() => {
    line(bx, by, gx, gy, "6", 7);
    line(bx - 2, by - 2, gx - 2, gy - 2, "S", 2);
    for (let k = 0; k < 4; k++) line(bx + 1 + k * 3, by - 3 - k * 3, bx + 4 + k * 3, by - k * 3, "7", 1);
  });
  layer(() => ell(gx + 1, gy - 1, 3.5, 3.5, "STUVW"));
  layer(() => ell(bx - 1, by + 1, 2.5, 2.5, "STU"));
  layer(() => ell(tx, ty, 5, 5, "qrsstu"));
  fx(tx - 2, ty - 2, "W");
  fx(tx - 1, ty - 2, "W");
  fx(tx - 2, ty - 1, "u");
  // 円を描く軌跡
  if (circ !== null) {
    for (let k = 3; k < 16; k += 2) {
      const a = circ - k * 0.22;
      if (a < 0) break;
      const x = tx - ox + Math.cos(a - 2.36) * 5 + 3.5, y = ty - oy + Math.sin(a - 2.36) * 5 + 3.5;
      const dx = Math.cos(a - 2.36), dy = Math.sin(a - 2.36);
      fx(x + dx * 5, y + dy * 5, k < 9 ? "o" : "n");
      fx(x + dx * 5 + 1, y + dy * 5, k < 9 ? "p" : "n");
    }
  }
  if (t >= 43 && t < 47) {
    for (const [dx, dy] of [[-9, -2], [-2, -9], [8, 5], [6, -7]]) {
      line(tx + dx * 0.9, ty + dy * 0.9, tx + dx * 1.3, ty + dy * 1.3, "o");
    }
  }
  if (t >= 12 && t < 16) spark(tx + 8, ty - 6, 2, "W", "p");
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pointer_stick_16bit;
},
function(){
const water_level_post_16bit = (() => {
  // 川の水位観測柱
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "6": "#2b2a3e", "7": "#474662", "K": "#251728", "q": "#6e0f1e", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "u": "#ff8a6a", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "M": "#1d2f5e", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "w": "#ecd2b8", "x": "#fff0de" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 縦向きの円筒陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, i => {
      const u = (i - Math.round(x)) / Math.max(1, w - 1);
      const k = Math.round((1 - Math.abs(u - 0.3) / 0.7) * (n - 1));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
  const rise = (1 - Math.cos(ph)) / 2;
  const level = Math.round(49 - 21 * rise);
  const danger = level <= 35;
  // 柱
  cyl(27, 17, 14, 44, "STUVU");
  for (let k = 0; k < 5; k++) {
    const y = 19 + k * 8;
    cyl(27, y, 14, 7, k < 3 ? "qrsts" : "MNOPO");
    rect(35, y + 1, 6, 1, "V");
    rect(37, y + 4, 4, 1, "V");
  }
  // 灯
  layer(() => {
    cyl(24, 14, 20, 4, "RSTUT");
    cyl(29, 12, 10, 3, "67S76");
  });
  const rot = (t % 12) / 12 * Math.PI * 2;
  layer(() => {
    ell(34, 11, 7, 6, danger ? "qrstu" : "mnop");
    rect(26, 13, 17, 4, "");
    cyl(27, 13, 15, 2, "RSTUT");
  });
  if (danger) {
    const off = Math.round(Math.cos(rot) * 4);
    rect(33 + off, 7, 2, 5, "p");
    px(33 + off, 8, "W");
    const dir = Math.sin(rot) >= 0 ? 1 : -1;
    const len = Math.round(6 + 10 * Math.abs(Math.sin(rot)));
    for (let k = 9; k < 9 + len; k++) {
      const x = 34 + dir * k;
      if (x < 4 || x > 63) break;
      if (k % 3) { fx(x, 9 - (k - 9) / 4, "t"); fx(x, 10, "o"); fx(x, 11 + (k - 9) / 4, "t"); }
    }
  } else {
    px(31, 8, "W"); px(32, 7, "W");
  }
  // 濁流
  const wave = x => level + Math.round(1.4 * Math.sin(x * 0.4 - ph * 4));
  for (let x = 6; x <= 61; x++) {
    const top = wave(x);
    for (let y = top; y <= 61; y++) {
      if ((x < 8 || x > 59) && y > 59) continue;
      let c = y < top + 4 ? "v" : y < top + 9 ? "c" : y < 56 ? "b" : "a";
      if (y === top) c = (x + t) % 11 < 4 ? "W" : "x";
      const flow = (x + t + y * 7) % 24;
      if (y === top + 2 && flow < 7) c = "w";
      if (y > top + 5 && y % 4 === 1 && flow < 7) c = y < top + 9 ? "v" : y < 56 ? "c" : "b";
      px(x, y, c);
    }
  }
  // 柱の根元の水しぶき
  for (let k = 0; k < 4; k++) {
    const y = wave(27);
    px(25 - k, y, "x"); px(41 + k, wave(41), k < 2 ? "x" : "w");
    if (k === (t >> 1) % 4) { fx(25 - k, y - 3, "w"); fx(43 + k, y - 4, "w"); }
  }
  // 流れる小枝
  const sx = 9 + ((t * 1) % 48);
  line(sx, wave(sx) + 4, sx + 5, wave(sx) + 3, "a");
  px(sx + 3, wave(sx) + 2, "a");
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return water_level_post_16bit;
},
function(){
const portable_toilet_16bit = (() => {
  // 工事現場の仮設トイレ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "K": "#251728", "s": "#d02432", "u": "#ff8a6a", "J": "#72c64f", "L": "#bfe877", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const spare = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 左上から光が当たる楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const k = Math.floor(v * n);
        px(x, y, n === 1 ? ramp : ramp[k < 0 ? 0 : k >= n ? n - 1 : k]);
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, f = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n - o), y = Math.round(y0 + (y1 - y0) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    }
  }
  // 縦向きの円筒陰影
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, i => {
      const u = (i - Math.round(x)) / Math.max(1, w - 1);
      const k = Math.round((1 - Math.abs(u - 0.3) / 0.7) * (n - 1));
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const base = g;
    g = spare.fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "W", c2 = c) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = (t, ph) => {
  let open = 0;
  if (t >= 10 && t < 15) open = (t - 9) / 5;
  else if (t >= 15 && t < 24) open = 1;
  else if (t >= 24 && t < 29) open = 1 - (t - 23) / 5;
  const busy = t >= 29;
  // 換気筒
  layer(() => cyl(43, 6, 6, 10, "RSTUT"));
  layer(() => ell(46, 7, 5, 2.5, "STUV"));
  // 本体
  rect(17, 15, 32, 43, "P");
  rect(17, 15, 3, 43, "Q");
  poly([[49, 15], [56, 18], [56, 57], [49, 59]], "O");
  for (let y = 22; y < 52; y += 4) line(51, y, 54, y + 1, "N");
  // 屋根
  layer(() => {
    poly([[14, 12], [50, 12], [59, 16], [59, 19], [49, 17], [14, 17]], "Q");
    rect(15, 15, 34, 2, "P");
    rect(17, 12, 30, 1, "V");
  });
  layer(() => {
    rect(15, 58, 35, 3, "S");
    poly([[50, 58], [57, 56], [57, 59], [50, 61]], "R");
    rect(16, 58, 33, 1, "U");
  });
  // 入口の内部
  rect(21, 20, 25, 38, "6");
  rect(21, 20, 25, 3, "5");
  if (open > 0) {
    ell(37, 45, 7, 3.5, "TUVW");
    ell(37, 45, 4, 1.8, "R");
    cyl(33, 47, 9, 8, "STUVU");
    cyl(32, 33, 11, 9, "STUVU");
    ell(27, 30, 2.5, 3.5, "UVW");
    px(27, 30, "T");
  }
  // 扉（左の蝶番で手前に開く）
  const w = Math.round(25 - 33 * open);
  const x1 = 21 + w;
  const out = Math.round(3 * open);
  layer(() => {
    if (open === 0) {
      rect(21, 20, 25, 38, "P");
      rect(21, 20, 25, 1, "Q");
      rect(21, 20, 2, 38, "Q");
      rect(44, 20, 2, 38, "O");
      rect(25, 26, 15, 2, "O");
      for (let y = 30; y < 36; y += 2) rect(27, y, 12, 1, "N");
      rect(25, 50, 16, 3, "O");
      rect(25, 50, 16, 1, "Q");
    } else if (w >= 0) {
      poly([[21, 20], [x1 + 1, 20 - out], [x1 + 1, 59 + out * 0.5], [21, 58]], "O");
    } else {
      poly([[x1, 20 - out], [22, 20], [22, 58], [x1, 59 + out * 0.5]], "Q");
      line(x1 + 2, 27, 19, 29, "P", 2);
      line(x1 + 2, 49, 19, 48, "P", 2);
    }
  });
  if (open === 0) {
    // 表示窓と取っ手
    layer(() => {
      rect(36, 39, 7, 5, "U");
      rect(37, 40, 5, 3, busy ? "s" : "J");
      px(37, 40, busy ? "u" : "L");
      px(38, 40, "W");
    });
    layer(() => rect(40, 46, 3, 5, "V"));
    if (busy && t < 34) spark(44, 38, 2, "W", "u");
    if (!busy && t < 6) spark(44, 38, 1, "W", "L");
  } else {
    layer(() => rect(x1 - 1, 40, 3, 4, "J"));
  }
};

  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      if (g[i]) put(i, g[i]);
      else if ((i % S > 0 && g[i - 1]) || (i % S < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) put(i, "K");
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) put(y * S + x, c);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return portable_toilet_16bit;
}
]);
