window.pixelBatch("5311-16bit",[
function(){
const pollen_grain_16bit = (() => {
  // とげとげの花粉粒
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
    ell(34, 34, 29.5, 29.5, "1");
    ell(34, 34, 27.5, 27.5, "i");
    ell(34, 34, 26, 26, "z");
    shape(8, 8, 60, 60, (lx, ly) => (Math.hypot(lx - 31, ly - 31) < 21 ? "4" : null), "z");
    for (const q of [[15, 24], [20, 50], [48, 17], [52, 26], [24, 15]]) { dot(q[0], q[1] + Math.round(Math.sin(t * TAU + q[0])), "y"); }
    const grow = f < 8 ? 0 : f < 30 ? ease((f - 8) / 22) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const gx = 31, gy = 31;
    if (grow > 0.02) part(() => {
      let px = gx + 9, py = gy + 9;
      const L = grow * 18;
      for (let k = 1; k <= 8; k++) {
        const v = k / 8 * L;
        const x = gx + 9 + v * 0.8, y = gy + 9 + v * 0.55 + Math.sin(v * 0.35) * 2.5 * grow;
        tube(px, py, x, y, 3.4, 3, "nopX");
        px = x; py = y;
      }
      ell(px, py, 3.6, 3.6, "nopXX");
    });
    const rot = t * TAU / 4;
    part(() => {
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16 + rot;
        const x = gx + Math.cos(a) * 14, y = gy + Math.sin(a) * 14;
        poly([[x - Math.sin(a) * 2.6, y + Math.cos(a) * 2.6], [gx + Math.cos(a) * 18.5, gy + Math.sin(a) * 18.5], [x + Math.sin(a) * 2.6, y - Math.cos(a) * 2.6]], Math.sin(a) + Math.cos(a) < 0 ? "o" : "n");
      }
    });
    part(() => {
      ell(gx, gy, 15, 15, "mnnooop");
      for (let k = 0; k < 40; k++) {
        const lat = Math.asin(-0.9 + 1.8 * ((k * 0.618) % 1)), lon = k * 2.4 + t * TAU;
        const z = Math.cos(lat) * Math.cos(lon);
        if (z < 0.3) continue;
        const x = Math.round(gx + Math.cos(lat) * Math.sin(lon) * 14), y = Math.round(gy + Math.sin(lat) * 14);
        const lit = x + y < gx + gy - 6;
        dot(x, y, lit ? "X" : "p"); dot(x + 1, y, lit ? "p" : "o"); dot(x, y + 1, "n"); dot(x + 1, y + 1, "m");
      }
      ell(gx - 6, gy - 7, 2.5, 2, "5");
    }, "m");
    if (f % 24 < 8) spark(48, 14, f % 24 < 4 ? 2 : 1, "y");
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
return pollen_grain_16bit;
},
function(){
const planaria_16bit = (() => {
  // 再生するプラナリア
  const S = 72, N = 72, PAD = 2;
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

  function worm(hx, hy, len, ph, head, amp) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, x = hx - u * len;
      const y = hy + Math.sin(u * 5.5 - ph) * amp * (0.25 + u);
      const r = u < 0.08 ? 6 : u < 0.2 ? 5 : u < 0.7 ? 5.8 : Math.max(1.2, 5.8 - (u - 0.7) * 17);
      pts.push([x, y, r * clamp(len / 30, 0.75, 1)]);
    }
    part(() => {
      const y0 = pts[1][1], x0 = hx;
      if (head > 0.05) {
        const s = head;
        poly([[x0 + 10 * s, y0], [x0 + 3 * s, y0 - 7 * s], [x0 + 1 * s, y0 - 11 * s], [x0 - 3 * s, y0 - 5 * s], [x0 - 6, y0 - 3],
          [x0 - 6, y0 + 3], [x0 - 3 * s, y0 + 5 * s], [x0 + 1 * s, y0 + 11 * s], [x0 + 3 * s, y0 + 7 * s]], "M");
      }
      for (let i = 20; i > 0; i--) seg(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1], pts[i][2], pts[i - 1][2], "M");
      for (let i = 20; i > 1; i--) seg(pts[i][0], pts[i][1] - 2, pts[i - 1][0], pts[i - 1][1] - 2, pts[i][2] * 0.4, pts[i - 1][2] * 0.4, "N");
      for (let i = 19; i > 2; i--) dot(pts[i][0], pts[i][1] + pts[i][2] - 1.5, "L");
      for (let i = 3; i < 18; i += 2) { dot(pts[i][0], pts[i][1], "L"); dot(pts[i][0] - 1, pts[i][1] + 2, "L"); }
      if (head > 0.6) {
        for (const s of [-1, 1]) {
          ell(x0 + 1, y0 + s * 3.2, 2.8, 2.8, "5");
          box(Math.round(x0 + 1), Math.round(y0 + s * 3.2) - (s < 0 ? 0 : 1), 2, 2, "K");
        }
        dot(x0 + 7, y0 - 1, "X"); dot(x0 + 6, y0 - 2, "X");
      }
    });
  }
  function scene(f) {
    const ph = f / 72 * TAU * 4;
    let split;
    if (f < 18) split = 0;
    else if (f < 36) split = ease((f - 18) / 18);
    else if (f < 58) split = 1;
    else split = 1 - ease((f - 58) / 14);
    const sx = Math.sin(f / 72 * TAU) * 2;
    if (split < 0.04) worm(46 + sx, 34, 40, ph, 1, 3);
    else {
      const g1 = ease((split - 0.35) / 0.65);
      const frontY = 34 - g1 * 15, backY = 34 + g1 * 15;
      const L = lerp(21, 32, g1);
      worm(lerp(46, 48, g1) + sx, frontY, L, ph, 1, 2.6);
      worm(lerp(46 - 21 - split * 2, 46, g1) + sx, backY, L, ph + 2, ease((split - 0.3) / 0.6), 2.6);
      if (f >= 40 && f < 52) { spark(58, 49, f % 6 < 3 ? 2 : 1, "p"); spark(12, 19, f % 6 < 3 ? 1 : 2, "p"); }
    }
    for (let k = 0; k < 4; k++) {
      const x = 6 + ((k * 17 - f * 56 / 72) % 56 + 56) % 56, y = k % 2 ? 56 + (k % 3) : 9 - (k % 3);
      pp(x, y, "y"); pp(x + 1, y, "z");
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
return planaria_16bit;
},
function(){
const giant_ball_roll_16bit = (() => {
  // 大玉転がし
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

  function kid(x, y, ph, shirt, lean) {
    const s = Math.sin(ph), bob = Math.round(Math.abs(Math.cos(ph)) * 1.5);
    const hipX = x, hipY = y - 9 - bob, shX = x + lean, shY = hipY - 9;
    part(() => {
      tube(hipX, hipY, hipX - 3 - s * 5, y - 2 - Math.max(0, -s) * 4, 2.4, 2.2, "OPQR");
      box(Math.round(hipX - 5 - s * 5), Math.round(y - 2 - Math.max(0, -s) * 4), 5, 3, "4");
    });
    part(() => {
      tube(hipX, hipY, hipX - 1 + s * 5, y - 2 - Math.max(0, s) * 4, 2.4, 2.2, "OPQR");
      box(Math.round(hipX - 2 + s * 5), Math.round(y - 2 - Math.max(0, s) * 4), 5, 3, "4");
    });
    part(() => {
      tube(hipX, hipY, shX, shY, 4.2, 4.6, shirt);
      seg(hipX - 1, hipY + 1, hipX + 1, hipY, 3.2, 3.2, "v");
    });
    const hx = shX + 2, hy = shY - 7;
    part(() => {
      ell(hx, hy, 6.5, 6.5, "PQQRR");
      shape(hx - 7, hy - 7, hx + 7, hy + 7, (lx, ly) => (Math.hypot(lx - hx, ly - hy) <= 7 && (ly < hy - 3 || lx < hx - 3) ? "E" : null));
      box(Math.round(hx - 7), Math.round(hy - 3), 14, 2, "5");
      box(Math.round(hx + 3), Math.round(hy), 1, 2, "K"); dot(hx + 2, hy + 3, "U"); dot(hx + 5, hy + 3, "O");
    });
    line(hx - 7, hy - 2, hx - 11, hy - 3 + s * 2, "5"); line(hx - 7, hy - 1, hx - 10, hy + 1 - s * 2, "4");
    part(() => { tube(shX + 1, shY + 1, shX + 9, shY + 2 + s, 2.3, 2, "OPQR"); });
  }
  function scene(f, t) {
    const bx = 45, by = 38, R = 21, rot = t * TAU;
    part(() => {
      ell(bx, by, R, R, "abbccdde");
      shape(bx - R, by - R, bx + R, by + R, (lx, ly) => {
        const dx = lx - bx, dy = ly - by, d = Math.hypot(dx, dy);
        if (d > R) return null;
        const u = dx * Math.cos(rot) + dy * Math.sin(rot), v = -dx * Math.sin(rot) + dy * Math.cos(rot);
        const shade = dx + dy > R * 0.55;
        if (Math.abs(u) < 3.5 && d > 7) return shade ? "3" : "5";
        if (Math.hypot(Math.abs(v) - 12.5, u) < 4.6) return shade ? "n" : "o";
        if (d < 4.5) return shade ? "3" : "5";
        return null;
      });
      ell(bx - 10, by - 12, 4, 2.5, "5"); ell(bx - 15, by - 5, 1.5, 1.5, "e");
    });
    kid(10, 49, t * TAU * 4 + 2.2, "rstu", 2);
    kid(19, 60, t * TAU * 4, "vwxy", 4);
    line(6, 62, 63, 62, "V"); line(10, 63, 58, 63, "M");
    for (let k = 0; k < 5; k++) {
      const q = (t * 4 + k / 5) % 1;
      const x = 44 - q * 14 + (k % 3) * 8, y = 60 - q * 5 - (k % 2) * 2;
      const r = q < 0.25 ? 1 : q < 0.7 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) pp(x + dx, y + dy, dy > 0 ? "V" : dx < 0 ? "X" : "W");
      }
    }
    for (let k = 0; k < 3; k++) {
      const x = 61 - Math.round(((t * 4 + k / 3) % 1) * 3), y = 10 + k * 5;
      for (let i = 0; i < 5; i++) { pp(x + i, y, "2"); pp(x + i, y + 1, "1"); }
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
return giant_ball_roll_16bit;
},
function(){
const crossword_puzzle_16bit = (() => {
  // クロスワードの升目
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

  const MAP = ["..#....", ".....#.", "#..#...", ".......", "...#..#", ".#.....", "....#.."];
  const ORDER = [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [4, 0], [4, 1], [4, 2], [4, 4], [4, 5]];
  function scene(f) {
    part(() => { rbox(4, 9, 48, 48, 2, "JLMN"); });
    part(() => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const x = 7 + c * 6, y = 12 + r * 6;
        box(x, y, 6, 6, "g");
        if (MAP[r][c] === "#") { box(x, y, 5, 5, "K"); box(x + 1, y + 1, 3, 1, "g"); }
        else { box(x, y, 5, 5, "5"); box(x, y + 4, 5, 1, "3"); box(x + 4, y, 1, 5, "4"); }
      }
    });
    const n = Math.min(ORDER.length, Math.floor(f / 3));
    const done = f >= 36 && f < 46;
    for (let k = 0; k < n; k++) {
      const c = ORDER[k][0], r = ORDER[k][1], x = 7 + c * 6, y = 12 + r * 6;
      const gold = done && c === 4;
      box(x, y, 5, 5, gold ? "p" : "5");
      if (gold) box(x, y + 4, 5, 1, "o");
      box(x + 1, y + 1, 3, 3, gold ? "n" : "w"); dot(x + 1, y + 1, gold ? "o" : "y"); dot(x + 2, y + 1, gold ? "o" : "x");
    }
    if (done) {
      const k = (f - 36) % 5;
      spark(29, 9, k < 3 ? 3 : 2, "o", "p"); spark(29 + 8, 54, k < 3 ? 2 : 3, "o", "p"); spark(29 - 7, 30, 2, "o", "p");
    }
    const writing = f < 36;
    const dy = writing ? [0, 2, 3, 1][f % 4] : Math.round(Math.sin(f * 0.5));
    const dx = writing ? (f % 4 < 2 ? 0 : -1) : 0;
    xf(0.16, 61, 34, dx, dy);
    part(() => { rbox(57, 9, 9, 7, 2, "kllU"); });
    part(() => { box(57, 16, 9, 4, lx => lx < 59 ? "4" : lx > 63 ? "1" : "3"); line(57, 18, 65, 18, "i"); });
    part(() => {
      box(57, 20, 9, 30, lx => lx < 60 ? "p" : lx > 62 ? "n" : "o");
      line(59, 20, 59, 49, "X");
    });
    part(() => {
      poly([[56.5, 50], [65.5, 50], [61, 61]], (lx, ly) => ly > 56.5 ? "w" : lx < 60 ? "X" : lx > 62 ? "V" : "W");
    });
    xf(0, 0, 0, 0, 0);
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
return crossword_puzzle_16bit;
},
function(){
const kibasen_16bit = (() => {
  // 騎馬戦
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

  function mini(x, y, skin) {
    part(() => {
      ell(x, y, 5.5, 5.5, "PQQRR");
      shape(x - 6, y - 6, x + 6, y + 6, (lx, ly) => (Math.hypot(lx - x, ly - y) <= 6 && ly < y - 2 ? skin : null));
    });
  }
  function team(x, d, sway, cap, shirt, hasCap, f) {
    const step = Math.sin(f / 48 * TAU * 4) * 1.5;
    const X = v => x + d * v;
    for (const k of [-10, 9]) {
      part(() => {
        tube(X(k), 49, X(k - 2 + step), 60, 2.4, 2, "OPQR");
        tube(X(k + 1), 49, X(k + 3 - step), 60, 2.4, 2, "OPQR");
        box(Math.round(X(k - 2 + step)) - 2, 60, 5, 2, "h"); box(Math.round(X(k + 3 - step)) - 2, 60, 5, 2, "h");
      });
      part(() => { tube(X(k), 44, X(k), 50, 4.5, 4.5, "2345"); box(Math.round(X(k)) - 4, 49, 9, 3, "v"); });
      mini(X(k + (k > 0 ? 2 : 0)), 39, "E");
      box(Math.round(X(k + (k > 0 ? 4 : 2))), 40, 1, 2, "K");
    }
    part(() => { tube(X(-10), 46, X(10), 46, 2, 2, "OPQR"); });
    const rx = X(sway), ry = 31;
    part(() => {
      tube(rx - d * 2, 40, X(sway + 6), 45, 2.6, 2.4, "OPQR");
      tube(rx - d, 27, rx - d * 2, 38, 4.8, 5, shirt);
      box(Math.round(rx - d * 2) - 4, 36, 9, 4, "v");
    });
    const hx = rx + d, hy = 18;
    mini(hx, hy, "E");
    box(Math.round(hx + d * 2), hy, 1, 2, "K"); dot(hx + d * 3, hy + 3, "O"); dot(hx + d, hy + 3, "U");
    if (hasCap) part(() => {
      shape(hx - 7, hy - 8, hx + 7, hy - 1, (lx, ly) => (((lx - hx) / 6.5) ** 2 + ((ly - hy + 1) / 6.5) ** 2 <= 1 && ly <= hy - 2 ? (lx < hx - 1 ? cap[2] : lx > hx + 2 ? cap[0] : cap[1]) : null));
      box(Math.round(hx + d * 5) - 2, hy - 3, 5, 2, cap[0]);
    });
  }
  function scene(f, t) {
    const sway = Math.sin(t * TAU * 2) * 2.5;
    const lost = f >= 14 && f < 42;
    const reach = f < 6 ? 0 : f < 14 ? ease((f - 6) / 8) : f < 24 ? 1 - ease((f - 14) / 10) : 0;
    team(17, 1, sway, "345", "2345", true, f);
    team(50, -1, sway * 0.7, "bde", "bcde", !lost, f);
    const ax = 17 + sway, tx = lerp(ax + 7, 50 + sway * 0.7 - 7, reach), ty = lerp(30, 15, reach);
    part(() => { tube(ax + 1, 27, tx, ty, 2.6, 2, "OPQR"); ell(tx, ty, 2.5, 2.5, "PQR"); });
    const bx = 50 - sway * 0.7;
    part(() => { tube(bx - 2, 28, bx - 9 - Math.sin(t * TAU * 4) * 2, 32 + Math.sin(t * TAU * 4) * 3, 2.6, 2, "OPQR"); });
    if (lost) {
      const q = (f - 14) / 28;
      const x = 50 + Math.sin(q * Math.PI) * 9, y = 14 - Math.sin(q * Math.PI) * 6;
      xf(q * TAU, x, y, 0, 0);
      part(() => {
        shape(x - 7, y - 4, x + 7, y + 3, (lx, ly) => (((lx - x) / 6.5) ** 2 + ((ly - y - 2) / 6) ** 2 <= 1 && ly <= y + 2 ? (lx < x - 1 ? "e" : lx > x + 2 ? "b" : "d") : null));
      });
      xf(0, 0, 0, 0, 0);
      if (q < 0.3) spark(48, 8, 2, "o", "p");
    }
    if (f % 16 < 8) { spark(33, 55, 1, "o"); spark(34, 8, f % 16 < 4 ? 2 : 1, "o", "p"); }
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
return kibasen_16bit;
},
function(){
const xiangqi_16bit = (() => {
  // 中国象棋の盤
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

  const PCS = [];
  for (const red of [false, true]) {
    const row = v => red ? 9 - v : v;
    [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [1, 2], [7, 2], [0, 3], [4, 3], [8, 3]].forEach(p => PCS.push({ c: p[0], r: row(p[1]), red }));
  }
  const GX = c => 10 + c * 6;
  const GY = r => r < 5 ? 8 + r * 5 : 37 + (r - 5) * 5;
  function piece(x, y, red, lift) {
    if (lift > 0) box(x - 2, y + 4, 6, 1, "M");
    part(() => {
      ell(x, y - lift + 1, 3.4, 3.4, "V");
      ell(x, y - lift, 3.4, 3.4, "VWXX");
      const c = red ? "c" : "g";
      box(x - 1, y - lift - 1, 3, 3, c); dot(x, y - lift, "X");
      dot(x, y - lift - 2, c); dot(x, y - lift + 2, c);
    });
  }
  function scene(f) {
    part(() => { rbox(4, 3, 60, 62, 2, "LMNI"); });
    part(() => { box(7, 6, 54, 56, "N"); box(7, 6, 54, 1, "I"); });
    for (let c = 0; c < 9; c++) { line(GX(c), 8, GX(c), 28, "L"); line(GX(c), 37, GX(c), 57, "L"); }
    for (let r = 0; r < 10; r++) line(GX(0), GY(r), GX(8), GY(r), "L");
    line(GX(0), 29, GX(0), 36, "L"); line(GX(8), 29, GX(8), 36, "L");
    for (const q of [[0, 2], [7, 9]]) { line(GX(3), GY(q[0]), GX(5), GY(q[1] === 2 ? 2 : 0), "L"); }
    line(GX(3), GY(0), GX(5), GY(2), "L"); line(GX(5), GY(0), GX(3), GY(2), "L");
    line(GX(3), GY(7), GX(5), GY(9), "L"); line(GX(5), GY(7), GX(3), GY(9), "L");
    box(11, 30, 46, 6, "y");
    for (let x = 12; x < 55; x += 7) { const o = Math.floor(f / 4) % 3; line(x + o, 33, x + 2 + o, 32, "5"); line(x + 2 + o, 32, x + 4 + o, 33, "x"); }
    let go;
    if (f < 8) go = 0; else if (f < 20) go = ease((f - 8) / 12); else if (f < 34) go = 1; else go = 1 - ease((f - 34) / 12);
    const moving = PCS.find(p => p.red && p.c === 1 && p.r === 7);
    const target = PCS.find(p => !p.red && p.c === 1 && p.r === 2);
    const captured = f >= 20 && f < 40;
    for (const p of PCS) {
      if (p === moving || (p === target && captured)) continue;
      const back = p === target && f >= 40;
      piece(GX(p.c), GY(p.r), p.red, back ? 8 - (f - 40) : 0);
    }
    const mx = GX(1), my = Math.round(lerp(GY(7), GY(2), go));
    piece(mx, my, true, go > 0 && go < 1 ? 2 : 0);
    if (f >= 20 && f < 34) {
      const k = (f - 20) / 14, R = 5 + k * 9;
      for (let a = 0; a < 48; a++) {
        const x = mx + Math.cos(a * TAU / 48) * R, y = GY(2) + Math.sin(a * TAU / 48) * R;
        pp(x, y, k < 0.5 ? "5" : "o");
        if (k < 0.6) pp(mx + Math.cos(a * TAU / 48) * (R - 1), GY(2) + Math.sin(a * TAU / 48) * (R - 1), "o");
      }
      if (f < 26) spark(mx + 7, GY(2) - 6, 3, "o", "p");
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
return xiangqi_16bit;
},
function(){
const epilator_16bit = (() => {
  // 光美容器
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
    const c = f % 24;
    const down = c < 6 ? ease(c / 6) : c < 16 ? 1 : 1 - ease((c - 16) / 8);
    const dy = Math.round((down - 1) * 5);
    part(() => {
      shape(2, 52, 56, 65, (lx, ly) => {
        const top = 53 + Math.pow((lx - 28) / 26, 2) * 5 + (lx > 14 && lx < 32 && down > 0.9 ? 1 : 0);
        if (ly < top || ly > top + 9 || lx < 4 || lx > 54) return null;
        return ly < top + 1.5 ? "R" : ly < top + 5 ? "Q" : "P";
      });
    });
    xf(0, 0, 0, 0, dy);
    part(() => { tube(32, 29, 52, 14, 9, 7, "23455"); ell(52, 14, 7, 7, "234455"); });
    part(() => { tube(36, 26, 47, 18, 3.5, 3, "kllU"); });
    part(() => { ell(45, 19.5, 2.5, 2.5, "wxyz"); dot(45, 19, "5"); });
    for (let k = 0; k < 3; k++) dot(50 + k * 2, 16 - Math.round(k * 1.5), "j");
    part(() => {
      poly([[14, 30], [28, 19], [40, 31], [31, 44], [31, 53], [13, 53], [13, 44]], (lx, ly) => lx + ly < 55 ? "5" : lx > 30 ? "3" : "4");
    });
    part(() => {
      box(13, 47, 19, 6, "h"); box(13, 47, 19, 1, "i");
      const lit = c >= 7 && c < 13;
      box(15, 49, 15, 4, lit ? "D" : "B");
      box(16, 50, 4, 1, lit ? "5" : "C");
    });
    line(17, 33, 24, 27, "5"); line(16, 36, 17, 35, "5");
    line(30, 43, 38, 32, "3"); line(34, 21, 44, 13, "5");
    xf(0, 0, 0, 0, 0);
    if (c >= 7 && c < 16) {
      const k = (c - 7) / 9, R = 8 + k * 16;
      for (let a = 0; a <= 16; a++) {
        const th = -0.25 + a * (Math.PI + 0.5) / 16, len = a % 2 ? 3 : 5;
        for (let s = 0; s < len; s++) {
          const x = 22 - Math.cos(th) * (R + s - 2), y = 52 - Math.sin(th) * (R * 0.55 + s * 0.6 - 2);
          if (k < 0.75 || s % 2 === 0) pp(x, y, s < 2 ? (k < 0.4 ? "5" : "D") : "C");
        }
      }
      if (c < 11) { spark(8, 45, 3, "C", "D"); spark(39, 47, 2, "C", "D"); line(12, 54, 34, 54, "D"); line(16, 55, 30, 55, "D"); }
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
return epilator_16bit;
},
function(){
const donut_maker_16bit = (() => {
  // ドーナツメーカー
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

  function scene(f) {
    const T = (f + 30) % 48;
    const lid = T < 6 ? ease(T / 6) : T < 40 ? 1 : 1 - ease((T - 40) / 8);
    const bake = T < 8 ? 0 : T < 30 ? (T - 8) / 22 : 1;
    const cy = lerp(34, 21, lid), ry = lerp(8, 16, lid);
    if (lid > 0.3) {
      part(() => {
        ell(34, cy, 27, ry, "abccd");
        ell(34, cy + 1, 23, ry - 4, "ghhi");
        const sy = (ry - 4) / 12;
        for (const q of [[21, -5], [34, -6], [47, -5], [21, 4], [34, 5], [47, 4]]) {
          ell(q[0], cy + 1 + q[1] * sy, 5, 3.6 * sy, "g");
          ell(q[0], cy + 1 + q[1] * sy, 2, 1.4 * sy, "i");
        }
      });
      part(() => { rbox(29, Math.round(cy - ry - 2), 11, 4, 1, "ghij"); });
    }
    part(() => {
      ell(34, 52, 30, 13, "aabbc");
      box(4, 43, 61, 10, lx => lx < 11 ? "d" : lx > 53 ? "b" : "c");
      ell(34, 43, 30, 14, "bccdde");
      box(17, 63, 8, 2, "g"); box(44, 63, 8, 2, "g");
    });
    part(() => ell(34, 43, 27.5, 11.5, "hhij"));
    const pos = [[19, 39], [34, 36], [49, 39], [19, 49], [34, 51], [49, 49]];
    pos.forEach((q, i) => {
      const x = q[0], y = q[1];
      ell(x, y, 7.5, 5, "g");
      const k = clamp(bake * 1.3 - i * 0.04, 0, 1);
      const puff = Math.round(k * 2);
      const ramp = k < 0.35 ? "VWXX" : k < 0.65 ? "NIpp" : "LMnHo";
      part(() => {
        shape(x - 8, y - 8, x + 8, y + 6, (lx, ly) => {
          const ox = (lx - x) / (5.8 + k * 1.2), oy = (ly - y + puff * 0.5) / (3.6 + k * 1.1);
          const d = ox * ox + oy * oy;
          const ix = (lx - x) / 2.2, iy = (ly - y + puff * 0.5 + 0.5) / 1.3;
          if (d > 1 || ix * ix + iy * iy < 1) return null;
          const v = -ox * 0.5 - oy * 0.8 + (d > 0.75 ? -0.35 : 0.25);
          return ramp[clamp(Math.floor((v + 0.8) * ramp.length / 1.7), 0, ramp.length - 1)];
        });
      });
      if (k > 0.75) { dot(x - 4, y - puff - 1, "I"); dot(x - 3, y - puff - 1, "p"); }
    });
    part(() => { rbox(27, 57, 15, 5, 1, "ghij"); box(31, 59, 2, 1, bake < 1 ? "d" : "t"); box(36, 59, 2, 1, "o"); });
    if (lid < 0.3) {
      part(() => { ell(34, 40, 30, 17, "abccdde"); });
      part(() => { rbox(27, 53, 15, 4, 1, "ghij"); });
      ell(21, 32, 6, 2.5, "e"); dot(17, 32, "5"); dot(18, 31, "5");
    }
    if (bake > 0.5) for (let k = 0; k < 3; k++) {
      const q = (f / 24 + k / 3) % 1;
      const x = 18 + k * 16, y = 36 - q * 24;
      for (let j = 0; j < 6; j++) {
        const sx = x + Math.sin((j + q * 12) * 0.9) * 2;
        pp(sx, y - j, "5"); pp(sx + 1, y - j, "3");
      }
    }
    if (T >= 30 && T < 40) { spark(9, 27, T % 4 < 2 ? 2 : 1, "o", "p"); spark(59, 28, T % 4 < 2 ? 1 : 2, "o", "p"); }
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
return donut_maker_16bit;
},
function(){
const hot_carpet_16bit = (() => {
  // ホットカーペット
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
    const A = [3, 45], B = [42, 29], D = [26, 62];
    const C = [B[0] + D[0] - A[0], B[1] + D[1] - A[1]];
    const ux = B[0] - A[0], uy = B[1] - A[1], vx = D[0] - A[0], vy = D[1] - A[1], det = ux * vy - uy * vx;
    part(() => {
      poly([A, D, C, B, [C[0], C[1] + 4], [D[0], D[1] + 4], [A[0], A[1] + 4]].slice(0, 0).concat([[A[0], A[1]], [B[0], B[1]], [C[0], C[1]], [C[0], C[1] + 3], [D[0], D[1] + 3], [A[0], A[1] + 3]]), "J");
    });
    poly([A, B, C, D], (lx, ly) => {
      const px = lx - A[0], py = ly - A[1];
      const u = (px * vy - py * vx) / det, v = (ux * py - uy * px) / det;
      if (u < 0.05 || u > 0.95 || v < 0.08 || v > 0.92) return "X";
      const a = Math.floor(u * 8) % 2, b = Math.floor(v * 5) % 2;
      const heat = Math.abs(Math.hypot((u - 0.5) * 1.3, v - 0.5) - ((t * 2) % 1) * 0.75) < 0.07;
      if (heat) return a && b ? "F" : a || b ? "G" : "H";
      return a && b ? "b" : a || b ? "d" : "I";
    });
    part(() => {
      rbox(51, 47, 13, 9, 2, "1234");
      box(54, 49, 4, 3, f % 24 < 14 ? "G" : "F"); box(60, 49, 2, 2, "d");
    });
    const s = ease(f < 12 ? 0 : f < 24 ? (f - 12) / 10 : f < 36 ? 1 : 1 - (f - 36) / 10);
    const br = Math.sin(t * TAU * 2) * 0.6;
    part(() => {
      tube(44, 42, 52, 39 - s * 2, 3.5, 2, "FGHI");
      tube(52, 39 - s * 2, 47 - s * 3, 32 - s * 6, 2.4, 1.8, "FGHI");
    });
    part(() => {
      ell(35 + s, 42 - br - s * 2, 13 + s * 2, 8.5 + br - s, "FGGHHI");
      for (const q of [31, 37, 43]) line(q + s, 34 - br - s, q + 2 + s, 39 - s, "F");
    });
    const px = 24 - s * 9;
    part(() => {
      tube(30, 46, px, 48 + s * 2, 3, 2.6, "HIXX");
      tube(34, 48, px + 6, 51 + s * 2, 3, 2.6, "HIXX");
    });
    const hx = 25 - s * 2, hy = 38 - s * 5;
    part(() => {
      poly([[hx - 8, hy - 2], [hx - 8, hy - 12], [hx - 1, hy - 7]], "G");
      poly([[hx + 8, hy - 2], [hx + 8, hy - 12], [hx + 1, hy - 7]], "F");
      ell(hx, hy, 9, 8, "FGHHI");
      ell(hx, hy + 3, 5, 3.5, "IXX5");
    });
    dot(hx - 6, hy - 8, "U"); dot(hx - 6, hy - 7, "U"); dot(hx + 6, hy - 8, "U"); dot(hx + 6, hy - 7, "U");
    for (const e of [-4, 4]) {
      if (s > 0.5) { line(hx + e - 2, hy - 1, hx + e, hy + 0, "K"); line(hx + e, hy, hx + e + 2, hy - 1, "K"); }
      else line(hx + e - 2, hy - 1, hx + e + 2, hy - 1, "K");
    }
    dot(hx, hy + 2, "k"); dot(hx - 1, hy + 4, "J"); dot(hx + 1, hy + 4, "J");
    if (s > 0.8) { box(hx - 1, hy + 4, 3, 3, "b"); dot(hx, hy + 5, "l"); }
    line(hx - 2, hy - 7, hx - 2, hy - 5, "f"); line(hx + 1, hy - 7, hx + 1, hy - 5, "f");
    [[8, 40], [17, 26], [45, 22], [59, 38], [36, 20]].forEach((q, k) => {
      const v = (t * 2 + k * 0.2) % 1;
      for (let j = 0; j < 7; j++) {
        const x = q[0] + Math.sin((j + v * 10) * 0.9) * 1.6, y = q[1] - v * 10 - j;
        pp(x, y, v < 0.6 ? "G" : "H"); pp(x + 1, y, "H");
      }
    });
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
return hot_carpet_16bit;
},
function(){
const evaporative_cooler_16bit = (() => {
  // 冷風扇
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
      poly([[29, 8], [38, 5], [38, 56], [29, 61]], lx => lx > 34 ? "1" : "2");
      poly([[5, 8], [15, 5], [38, 5], [29, 8]], "5");
    });
    part(() => {
      rbox(5, 8, 25, 54, 3, "2345");
      box(8, 11, 18, 4, "h"); box(10, 12, 3, 2, "y"); box(15, 12, 2, 2, "t"); box(19, 12, 2, 2, "j"); box(23, 12, 2, 2, "j");
    });
    part(() => {
      box(8, 18, 19, 25, "g");
      const tilt = Math.round(Math.sin(t * TAU) * 2);
      for (let k = 0; k < 6; k++) {
        const y = 19 + k * 4;
        poly([[8, y], [26, y + tilt * 0.4], [26, y + 2 + tilt * 0.4], [8, y + 2]], "3");
        line(8, y, 26, y + Math.round(tilt * 0.4), "5");
      }
      line(17, 18, 17, 42, "j");
    });
    part(() => {
      box(8, 47, 19, 12, (lx, ly) => {
        const w = 51 + Math.sin(lx * 0.6 + t * TAU * 3) * 1.2;
        return ly < w ? "z" : ly < w + 1.5 ? "5" : lx > 22 ? "w" : "x";
      });
      line(10, 49, 10, 56, "5");
    });
    for (let k = 0; k < 3; k++) { const v = (t * 3 + k / 3) % 1; dot(14 + k * 4, 56 - v * 6, "z"); }
    for (const x of [8, 22, 33]) part(() => { ell(x + 1, 63, 2.6, 2.6, "ghi"); });
    for (let k = 0; k < 4; k++) {
      const y0 = 21 + k * 6.5, x0 = 32;
      for (let j = 0; j < 30; j++) {
        const ph = ((j - f * 30 / 16 - k * 7) % 30 + 30) % 30;
        if (ph > 19) continue;
        const y = y0 + (k - 1.5) * j * 0.22 + Math.sin(j * 0.32 + k) * 2;
        pp(x0 + j, y, ph < 6 ? "y" : "x"); pp(x0 + j, y + 1, ph < 12 ? "y" : "z");
      }
    }
    for (let k = 0; k < 5; k++) {
      const v = (t * 2 + k / 5) % 1;
      const x = 40 + v * 21, y = 28 + (k - 2) * (4 + v * 6) + Math.sin(v * TAU + k) * 2;
      const r = k % 2 ? 2 : 3;
      part(() => { poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], (lx, ly) => (lx + ly < x + y - 1 ? "5" : lx + ly > x + y + 1 ? "y" : "z")); }, "x");
    }
    if (f % 16 < 8) spark(58, 10, f % 16 < 4 ? 2 : 1, "y");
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
return evaporative_cooler_16bit;
}
]);
