window.pixelBatch("5301-16bit",[
function(){
const color_vision_plate_16bit = (() => {
  // 色覚検査の点描図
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

  // 蝶の形（点の升目で指定）
  const FLY = [
    "....#...#....",
    ".....#.#.....",
    "..##..#..##..",
    ".####.#.####.",
    ".###########.",
    "..#########..",
    "....#####....",
    "..###.#.###..",
    "..###.#.###..",
    "...#.....#..."
  ];
  const isFly = (i, j) => !!FLY[j] && FLY[j][i] === "#";
  const DOTS = [];
  for (let j = -3; j <= 13; j++) for (let i = -3; i <= 15; i++) {
    const x = 10 + i * 4, y = 16 + j * 4, k = (j + 5) * 23 + i + 5;
    if (Math.hypot(x - 34, y - 34) <= 27) DOTS.push({ x, y, fly: isFly(i, j), a: rnd(k), b: rnd(k + 500), big: rnd(k + 900) > 0.4 });
  }
  function scene(f, t) {
    ell(34, 34, 30, 30, "VWXXX");
    const reveal = 0.5 + 0.5 * Math.cos(t * TAU);
    for (const d of DOTS) {
      const orange = d.fly && d.a * 0.8 < reveal + 0.15;
      const ramp = orange ? (d.b < 0.5 ? "fFG" : "FGH") : (d.b < 0.34 ? "qrs" : d.b < 0.7 ? "rst" : "stu");
      const x = d.x - 1, y = d.y - 1, n = d.big || d.fly ? 4 : 3;
      box(x, y, n, n, (lx, ly) => {
        const u = Math.round(lx) - x, v = Math.round(ly) - y;
        if ((u === 0 || u === n - 1) && (v === 0 || v === n - 1) && n === 4) return null;
        return u + v <= 2 ? ramp[2] : u + v >= n + 1 ? ramp[0] : ramp[1];
      });
    }
    DOTS.forEach((d, i) => {
      const k = (f + Math.floor(d.a * 48)) % 48;
      if (i % 9 === 0 && k < 6) spark(Math.round(d.x), Math.round(d.y), k < 2 || k > 3 ? 1 : 2, d.fly ? "p" : "u");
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
return color_vision_plate_16bit;
},
function(){
const organ_cooler_16bit = (() => {
  // 臓器搬送の保冷箱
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

  function scene(f, t) {
    part(() => {
      tube(21, 24, 23, 12, 3, 3, "bcde");
      tube(23, 12, 45, 12, 3, 3, "bcde");
      tube(45, 12, 47, 24, 3, 3, "bcde");
      box(28, 10, 12, 5, "a");
      box(29, 11, 10, 1, "c");
    });
    part(() => {
      rbox(9, 30, 50, 29, 4, "2345");
      box(11, 53, 46, 1, "2");
      box(13, 59, 8, 2, "h");
      box(47, 59, 8, 2, "h");
    });
    part(() => {
      rbox(7, 21, 54, 11, 4, "2345");
      box(10, 29, 48, 1, "j");
    });
    for (const lx of [13, 49]) part(() => { rbox(lx, 27, 6, 9, 1, "hij3"); box(lx + 2, 31, 2, 3, "g"); });
    part(() => {
      box(22, 36, 9, 19, "s"); box(17, 41, 19, 9, "s");
      box(22, 36, 9, 2, "t"); box(17, 41, 5, 2, "t"); box(22, 38, 2, 4, "t");
      box(29, 50, 2, 5, "r"); box(31, 48, 5, 2, "r"); box(23, 53, 6, 2, "r");
    }, "q");
    const on = (f % 16) < 9;
    part(() => {
      rbox(41, 37, 14, 17, 2, "ghij");
      box(43, 39, 10, 6, "v");
      box(44, 41, 3, 2, on ? "z" : "w"); box(48, 41, 4, 2, "x");
      ell(48, 49, 3, 3, on ? "xyz5" : "vvwx");
    });
    if (on) { pp(48, 45, "y"); pp(43, 49, "y"); pp(53, 49, "y"); }
    for (let k = 0; k < 10; k++) {
      const q = (t * 2 + k / 10) % 1, side = k % 2 ? 1 : -1;
      const x = 34 + side * (22 + q * 7 + (k % 3)), y = 33 + q * 20 + Math.sin(q * TAU + k) * 2 - (k % 4);
      const r = q < 0.2 ? 1 : q < 0.7 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.5 <= r + 1) pp(x + dx, y + dy, dy > 0 ? "y" : dx < 0 ? "5" : "z");
      }
    }
    if (f % 24 < 8) spark(14, 24, f % 24 < 4 ? 2 : 1, "z");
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
return organ_cooler_16bit;
},
function(){
const pill_packer_16bit = (() => {
  // 薬の自動分包機
  const S = 68, N = 48, PAD = 0;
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
    const k = f % 24;
    part(() => {
      rbox(9, 5, 50, 38, 4, "2345");
      box(12, 8, 44, 1, "4");
      box(12, 39, 44, 1, "j");
    });
    const COL = ["bde", "nop", "wxy", "rst", "kUU", "FGH", "BCD", "455"];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = 13 + c * 11, y = 10 + r * 11;
      part(() => {
        box(x, y, 9, 9, "z");
        box(x, y, 9, 1, "y"); box(x + 8, y, 1, 9, "y");
        const col = COL[r * 4 + c];
        for (const q of [[2, 6], [6, 7], [5, 5]]) ell(x + q[0], y + q[1], 1.6, 1.6, col);
        line(x + 1, y + 3, x + 3, y + 1, "5");
      });
    }
    box(14, 33, 8, 3, "g"); box(15, 34, 3, 1, f % 12 < 6 ? "t" : "r"); box(19, 34, 2, 1, "o");
    box(46, 33, 8, 3, "g"); box(47, 34, 6, 1, "y");
    part(() => { poly([[26, 32], [42, 32], [37, 43], [31, 43]], lx => lx < 31 ? "3" : lx > 36 ? "1" : "2"); });
    const move = ease(k / 8) * 14;
    part(() => {
      box(7, 46, 54, 15, "4");
      box(7, 46, 54, 1, "5"); box(7, 59, 54, 2, "3");
      for (let s = -1; s < 5; s++) {
        const x = Math.round(3 + s * 14 + move);
        const put = (dx, y, w, h, c) => box(Math.max(8, x + dx), y, Math.min(60, x + dx + w - 1) - Math.max(8, x + dx) + 1, h, c);
        put(0, 46, 2, 15, "j");
        put(3, 49, 10, 9, "z");
        put(3, 49, 10, 1, "5");
        const filled = x + 6 > 34 || (x + 6 > 22 && k >= 15);
        if (filled) [["d", 4, 53], ["o", 8, 54], ["x", 7, 51]].forEach(q => put(q[1], q[2], 3, 2, q[0]));
      }
    });
    if (k >= 9 && k < 16) {
      const q = (k - 9) / 7;
      [["cde", 32, 0], ["nop", 36, 0.25], ["wxy", 34, 0.45]].forEach(p => {
        const v = q - p[2];
        if (v >= 0) part(() => ell(p[1], 43 + v * 16, 1.6, 1.6, p[0]));
      });
    }
    const press = k >= 17 && k < 21;
    for (const y of [press ? 45 : 43, press ? 59 : 62]) {
      part(() => { box(27, y, 15, 2, "i"); box(27, y, 15, 1, "j"); });
    }
    if (press) { spark(24, 47, 2, "o"); spark(45, 47, 2, "o"); }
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
return pill_packer_16bit;
},
function(){
const lumbar_corset_16bit = (() => {
  // 腰痛用コルセット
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
    let c;
    if (f < 10) c = 1;
    else if (f < 18) c = 1 - ease((f - 10) / 8);
    else if (f < 24) c = 0;
    else if (f < 36) c = ease((f - 24) / 12);
    else c = 1;
    const snap = f >= 36 && f < 40 ? 1 : 0;
    const hw = lerp(29, 23, c) - snap;
    const arc = u => Math.sqrt(Math.max(0, 1 - u * u)) * 6 * c;
    const X = 33.5;
    if (c > 0.05) part(() => {
      box(X - hw, 16, hw * 2 + 1, 30, (lx, ly) => {
        const u = (lx - X) / hw, a = arc(u);
        if (ly < 26 - a || ly > 26 + a + 2) return null;
        return ly < 27.5 - a ? "y" : Math.abs(u) > 0.7 ? "v" : "w";
      });
    });
    part(() => {
      box(X - hw, 22, hw * 2 + 1, 34, (lx, ly) => {
        const u = (lx - X) / hw, top = 26 + arc(u), h = 22;
        if (ly < top || ly > top + h) return null;
        const d = ly - top;
        if (d < 2 || d > h - 2) return d < 1 ? "4" : "2";
        const s = Math.asin(clamp(u, -1, 1)) / (Math.PI / 2);
        const stay = ((s * 3.5 + 10.5) % 1);
        const side = Math.abs(u) * c + (u > 0 ? 0.1 : 0);
        if (stay < 0.14) return side > 0.75 ? "h" : "j";
        if (stay < 0.24) return "v";
        if ((Math.round(lx) + Math.round(ly)) % 4 === 0) return side > 0.75 ? "v" : "w";
        return side > 0.85 ? "v" : side > 0.55 ? "w" : u < -0.2 ? "y" : "x";
      });
    });
    const fx = lerp(X + 16, X - 9, c);
    part(() => {
      box(fx, 29, 19, 26, (lx, ly) => {
        const u = (lx - X) / hw, top = 28 + arc(u), d = ly - top;
        if (d < 0 || d > 20 || lx > X + hw + 4) return null;
        if (d < 2) return "3";
        if (d > 18) return "h";
        return (Math.round(lx) + 2 * Math.round(ly)) % 5 === 0 ? "j" : lx < fx + 3 ? "4" : "i";
      });
    });
    const pull = f >= 30 && f < 44 ? (f < 36 ? ease((f - 30) / 6) : 1 - ease((f - 38) / 6)) : 0;
    for (const s of [-1, 1]) {
      const x0 = X + s * (hw - 3), x1 = X + s * (hw + 1 + pull * 2), y1 = 52 - pull * 7;
      part(() => {
        line(x0, 34, x1, y1, "o"); line(x0, 35, x1, y1 + 1, "n");
        line(x0, 46, x1, y1, "o"); line(x0, 47, x1, y1 + 1, "n");
        rbox(Math.round(x1) - 2, Math.round(y1), 5, 7, 1, "bcde");
      });
    }
    if (f >= 36 && f < 46) {
      const r = f < 40 ? 3 : 2;
      spark(12, 20, r, "p"); spark(55, 17, r - 1, "p"); spark(34, 59, r - 1, "p");
    }
    if (f < 10 && f % 10 < 5) spark(22, 36, 2, "z");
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
return lumbar_corset_16bit;
},
function(){
const urinary_bladder_16bit = (() => {
  // 膀胱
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
    const b = 0.5 - 0.5 * Math.cos(t * TAU);
    const rx = lerp(17, 22, b), ry = lerp(15, 19, b), cy = 39;
    const paths = [[[13, 7], [18, 16], [15, 27], [22, 36]], [[54, 7], [49, 16], [52, 27], [45, 36]]];
    for (const p of paths) part(() => {
      for (let k = 0; k < 3; k++) tube(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], 3, 3, "OPQR");
    });
    part(() => { tube(34, cy + ry - 3, 34, 62, 4.5, 3, "OPQR"); });
    part(() => {
      ell(34, cy, rx, ry, "PPQQRX");
      const lv = cy + ry - lerp(9, 2 * ry - 9, b);
      ell(34, cy + 1, rx - 4, ry - 4, "Q");
      shape(34 - rx + 4, cy - ry + 5, 34 + rx - 4, cy + ry - 3, (lx, ly) => {
        const nx = (lx - 34) / (rx - 4), ny = (ly - cy - 1) / (ry - 4);
        if (nx * nx + ny * ny > 1) return null;
        const w = lv + Math.sin(lx * 0.45 + t * TAU * 3) * 1.2;
        if (ly < w) return null;
        return ly < w + 1.5 ? "p" : nx + ny > 0.6 ? "n" : "o";
      });
      line(34 - rx * 0.66, cy - ry * 0.3, 34 - rx * 0.4, cy - ry * 0.65, "5");
      line(34 - rx * 0.66 + 1, cy - ry * 0.3, 34 - rx * 0.4 + 1, cy - ry * 0.65, "X");
      dot(34 - rx * 0.7, cy - ry * 0.1, "5");
      line(34 - rx * 0.3, cy + ry - 2, 34 + rx * 0.3, cy + ry - 2, "O");
    });
    paths.forEach((p, s) => {
      for (let k = 0; k < 2; k++) {
        const q = ((t * 3 + k / 2 + s * 0.25) % 1) * 3, i = Math.min(2, Math.floor(q)), v = q - i;
        const x = lerp(p[i][0], p[i + 1][0], v), y = lerp(p[i][1], p[i + 1][1], v);
        if (Math.hypot((x - 34) / rx, (y - cy) / ry) < 1.05) continue;
        pp(x, y - 2, "o"); pp(x, y - 1, "o"); pp(x - 1, y, "o"); pp(x, y, "p"); pp(x + 1, y, "n"); pp(x, y + 1, "n");
      }
    });
    const d = (t * 4) % 1;
    if (d > 0.3) { pp(34, 56 + d * 7, "p"); pp(34, 55 + d * 7, "o"); }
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
return urinary_bladder_16bit;
},
function(){
const shoulder_joint_16bit = (() => {
  // 肩の球関節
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
    const th = lerp(0.1, 1.55, 0.5 - 0.5 * Math.cos(t * TAU));
    const hx = 31, hy = 31, ex = hx + Math.sin(th) * 26, ey = hy + Math.cos(th) * 26;
    part(() => {
      poly([[5, 14], [15, 17], [21, 23], [21, 40], [15, 50], [11, 60], [6, 46]], (lx, ly) => lx < 9 ? "W" : lx > 16 ? "V" : ly < 24 ? "X" : "W");
      seg(9, 26, 12, 44, 1, 1, "V");
    });
    part(() => {
      tube(10, 17, 22, 9, 4, 4, "MVWX");
      tube(22, 9, 36, 12, 4, 3, "MVWX");
    });
    part(() => {
      shape(12, 15, 31, 47, (lx, ly) => {
        const d = Math.hypot(lx - 31, ly - 31);
        if (d < 11 || d > 17.5 || lx > 27 || Math.abs(ly - 31) > 14) return null;
        return d < 13 ? "y" : d < 14 ? "x" : d < 15.5 ? "X" : d < 16.5 ? "W" : "V";
      });
    });
    part(() => {
      tube(hx + Math.sin(th) * 6, hy + Math.cos(th) * 6, ex, ey, 6, 4.2, "MVWXX");
      ell(ex, ey, 6, 6, "MVWXX");
      ell(hx, hy, 11, 11, "MVWWXX5");
      shape(hx - 11, hy - 11, hx + 11, hy + 11, (lx, ly) => {
        const dx = lx - hx, dy = ly - hy, d = Math.hypot(dx, dy);
        return d > 8.6 && d <= 11 && dx < 1 ? (dy > 4 ? "x" : "y") : null;
      });
      seg(hx + Math.sin(th) * 14 - 1, hy + Math.cos(th) * 14 - 1, ex - Math.sin(th) * 7 - 1, ey - Math.cos(th) * 7 - 1, 0.7, 0.7, "5");
    });
    const g2 = f % 12;
    spark(20, 31, g2 < 4 ? 2 : g2 < 8 ? 4 : 3, "o", "p");
    pp(20, 31, "5");
    for (let k = 0; k < 5; k++) {
      const a = th - 0.15 - k * 0.14;
      if (a > 0.1) pp(hx + Math.sin(a) * 31, hy + Math.cos(a) * 31, k < 2 ? "x" : "y");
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
return shoulder_joint_16bit;
},
function(){
const bob_haircut_16bit = (() => {
  // 内巻きボブの髪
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

  function scene(f, t) {
    const sw = Math.sin(t * TAU * 2);
    const tilt = Math.round(sw * 1.6);
    const bend = (y) => Math.round(sw * 4.5 * Math.pow(clamp((y - 26) / 30, 0, 1), 1.6));
    xf(0, 0, 0, tilt, 0);
    WARP = bend;
    part(() => {
      ell(34, 33, 26, 27, "EEJJ");
      box(8, 33, 53, 21, (lx) => lx < 16 ? "J" : lx > 52 ? "E" : "E");
      ell(17, 51, 10, 8, "EJJL"); ell(51, 51, 10, 8, "EEJJ");
    });
    WARP = null;
    part(() => { box(29, 52, 11, 10, "P"); box(29, 52, 11, 3, "O"); });
    part(() => { ell(34, 40, 18, 18, "PQQRR"); });
    const blink = f % 48 > 20 && f % 48 < 23;
    for (const ex of [26, 42]) {
      if (blink) { line(ex - 3, 43, ex + 3, 43, "K"); }
      else {
        ell(ex, 42, 3, 4, "K"); box(ex - 2, 40, 2, 2, "5"); box(ex, 44, 2, 1, "L");
        line(ex - 3, 37, ex + 3, 37, "J");
      }
    }
    ell(22, 48, 3, 1.6, "U"); ell(46, 48, 3, 1.6, "U");
    line(31, 51, 33, 53, "b"); line(33, 53, 35, 53, "b"); line(35, 53, 37, 51, "b");
    WARP = bend;
    for (const s of [-1, 1]) part(() => {
      const X = 34 + s * 20;
      poly([[X - 5, 24], [X + 5, 24], [X + 6, 46], [X + 4, 54], [X - s * 3, 57], [X - s * 7, 54], [X - s * 2, 50], [X - 4 * s - 0, 40]], (lx, ly) => {
        const u = (lx - X) * -1;
        return u > 3 ? "L" : u > 0 ? "J" : u > -3 ? "J" : "E";
      });
      line(X - 1, 32, X - s, 48, s < 0 ? "M" : "L");
    });
    WARP = null;
    part(() => {
      shape(10, 6, 58, 36, (lx, ly) => {
        const d = ((lx - 34) / 24) ** 2 + ((ly - 29) / 23) ** 2;
        if (d > 1) return null;
        const edge = 34 - ((lx - 34) / 22) ** 4 * 3;
        if (ly > edge) return null;
        const st = (Math.round(lx) * 7 + 3) % 11;
        const ring = Math.abs(d - 0.45) < 0.11 && lx < 44;
        if (ring) return st < 4 ? "M" : "N";
        if (ly > edge - 3 && st < 3) return "E";
        if (st === 5 && ly > 18) return "L";
        return lx + ly < 52 ? "L" : lx > 46 ? "E" : "J";
      });
      line(30, 24, 27, 33, "E"); line(42, 26, 43, 33, "E");
    });
    part(() => { seg(44, 22, 55, 28, 2.2, 2.2, "c"); line(44, 21, 54, 26, "e"); ell(44, 22, 2.5, 2.5, "bcde"); });
    if (f % 16 < 8) spark(23 + tilt, 16, f % 16 < 4 ? 2 : 1, "p");
    if (f % 24 >= 12 && f % 24 < 18) spark(47 + tilt, 15, 1, "p");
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
return bob_haircut_16bit;
},
function(){
const six_pack_16bit = (() => {
  // 割れた腹筋
  const S = 74, N = 48, PAD = 3;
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
    const act = Math.floor(f / 6) % 8;
    for (const s of [-1, 1]) {
      const X = x => 34 + s * x;
      part(() => {
        tube(X(22), 13, X(27), 30, 6, 4.5, "OPQR");
        tube(X(27), 30, X(26), 48, 4.5, 3, "OPQR");
        ell(X(26), 52, 3.5, 4, "OPQQ");
      });
    }
    part(() => {
      poly([[27, 4], [41, 4], [42, 9], [55, 12], [55, 22], [49, 30], [47, 42], [49, 54], [19, 54], [21, 42], [19, 30], [13, 22], [13, 12], [26, 9]],
        (lx) => lx > 45 ? "P" : lx < 23 ? "R" : "Q");
      line(30, 5, 32, 10, "P"); line(38, 5, 36, 10, "P");
    });
    for (const s of [-1, 1]) part(() => {
      const flex = act >= 6 ? 1 : 0;
      ell(34 + s * 9.5, 16, 10 + flex * 0.5, 7 + flex, "PPQQRR");
    }, "O");
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const on = act === r * 2 + c || act === 7;
      const cx = c ? 39 : 29, cy = 28 + r * 7;
      part(() => {
        rbox(cx - 4 - (on ? 1 : 0), cy - 2 - (on ? 1 : 0), 9 + (on ? 2 : 0), 6 + (on ? 1 : 0), 2, on ? "PRXX" : "PQRR");
        if (on) box(cx - 2, cy - 1, 3, 2, "5");
      }, "O");
      if (on && act !== 7) spark(c ? 46 : 22, cy, f % 6 < 3 ? 2 : 1, "o", "p");
    }
    line(34, 24, 34, 48, "O");
    line(21, 30, 24, 45, "P"); line(47, 30, 44, 45, "O");
    line(23, 31, 25, 33, "O"); line(23, 36, 25, 38, "O");
    line(45, 31, 43, 33, "O"); line(45, 36, 43, 38, "O");
    dot(34, 48, "O"); dot(34, 49, "O"); dot(33, 48, "P");
    part(() => {
      poly([[20, 51], [48, 51], [52, 64], [38, 64], [34, 58], [30, 64], [16, 64]], (lx) => lx > 42 ? "v" : lx < 26 ? "x" : "w");
      box(20, 51, 29, 4, "h"); box(20, 51, 29, 1, "j");
      for (let x = 22; x < 47; x += 4) box(x, 53, 2, 1, "4");
    });
    if (act === 7) { spark(10, 8, 3, "o", "p"); spark(58, 8, 3, "o", "p"); spark(34, 37, 2, "p"); }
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
return six_pack_16bit;
},
function(){
const tornado_bottle_16bit = (() => {
  // 瓶の中の渦巻き実験
  const S = 76, N = 60, PAD = 4;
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
    const rot = f < 46 ? 0 : ease((f - 46) / 14) * Math.PI;
    const q = f < 46 ? ease(f / 46) : 1;
    const cx = 33.5, cy = 33;
    const co = Math.cos(rot), si = Math.sin(rot);
    const world = (lx, ly) => [cx + (lx - cx) * co - (ly - cy) * si, cy + (lx - cx) * si + (ly - cy) * co];
    xf(rot, cx, cy, 0, 0);
    const half = (ly) => {
      const d = Math.abs(ly - cy);
      if (d < 3) return 4;
      if (d > 31) return 0;
      if (d < 6) return 5;
      if (d < 14) return 5 + (d - 6) * 1.1;
      return d > 29 ? 13 - (d - 29) * 1.5 : 14;
    };
    const uy = cy - 17 * co, ly2 = cy + 17 * co;
    const topHigh = uy <= ly2;
    const levUp = lerp(-6, 9, q), levDn = lerp(12, -4, q);
    part(() => {
      shape(cx - 15, cy - 31, cx + 15, cy + 31, (lx, ly) => {
        const h = half(ly), u = lx - cx;
        if (Math.abs(u) > h) return null;
        const upperLocal = ly < cy;
        const w = world(lx, ly);
        const bc = upperLocal ? uy : ly2;
        const isTop = upperLocal ? topHigh : !topHigh;
        const lev = bc + (isTop ? levUp : levDn) + Math.sin(w[0] * 0.5 + t * TAU * 6) * 0.8;
        const water = w[1] >= lev;
        if (Math.abs(u) > h - 1.2) return water ? "v" : "y";
        if (water) {
          if (w[1] < lev + 1.5) return "z";
          const sw = Math.sin(w[1] * 0.75 + u * 0.45 - t * TAU * 8);
          return u > h - 4 ? "w" : sw > 0.6 ? "y" : u < -h + 4 ? "x" : sw < -0.5 ? "w" : "x";
        }
        return u < -h + 3 ? "5" : u > h - 3 ? "3" : "z";
      });
    });
    if (f < 46 && q < 0.96) {
      const top = uy + levUp;
      for (let y = Math.round(top); y < cy + 3; y++) {
        const k = (y - top) / (cy + 3 - top);
        const r = Math.round(lerp(6, 1, Math.sqrt(k)) * Math.min(1, (1 - q) * 4));
        const wob = Math.round(Math.sin(y * 0.6 - t * TAU * 8) * 1.4 * (1 - k * 0.3));
        for (let x = -r; x <= r; x++) dot(cx + x + wob, y, x === -r ? "w" : x === r ? "z" : (x + y + f) % 4 === 0 ? "y" : "z");
      }
      const bot = ly2 + levDn;
      for (let y = Math.ceil(cy + 3); y < bot; y++) {
        const wob = Math.round(Math.sin(y * 0.8 - t * TAU * 10) * 0.8);
        dot(cx + wob, y, "y"); dot(cx + wob + 1, y, "x");
      }
      for (let k = 0; k < 7; k++) {
        const v = (t * 8 + k / 7) % 1;
        const y = bot + 1 + (1 - v) * Math.max(0, 62 - bot - 3);
        dot(cx + Math.round(Math.sin(k * 2.3 + v * 7) * (2 + k % 3)), y, k % 2 ? "z" : "5");
      }
    }
    part(() => {
      rbox(27, 29, 14, 9, 1, "bcde");
      box(29, 30, 1, 6, "b"); box(32, 30, 1, 6, "b"); box(35, 30, 1, 6, "b"); box(38, 30, 1, 6, "b");
    });
    line(cx - 11, 8, cx - 11, 17, "5"); line(cx - 10, 8, cx - 10, 13, "5");
    line(cx - 11, 46, cx - 11, 56, "5"); dot(cx - 11, 59, "5");
    box(24, 2, 20, 2, "y"); box(24, 63, 20, 2, "y");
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
return tornado_bottle_16bit;
},
function(){
const red_cabbage_dye_16bit = (() => {
  // 紫キャベツの指示薬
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

  function scene(f) {
    const T = (f + 46) % 72;
    const cups = [13, 34, 55], tone = [["b", "d", "e"], ["v", "x", "y"], ["r", "s", "t"]];
    const base = ["B", "C", "D"], hit = [10, 26, 42];
    cups.forEach((x, i) => {
      let col = base, mix = -1;
      const d = T - hit[i];
      if (d >= 0 && T < 60) { if (d < 6) mix = d / 6; else col = tone[i]; }
      else if (T >= 60 && T < 66) { mix = 1 - (T - 60) / 6; }
      const top = 40;
      part(() => {
        box(x - 9, 33, 19, 29, (lx, ly) => {
          const u = lx - x, h = ly > 57 ? 9 - (ly - 57) * 0.5 : ly < 35 ? 9 : 8;
          if (Math.abs(u) > h) return null;
          if (ly < 35) return u > 5 ? "3" : "5";
          if (ly >= top && ly < 60 && Math.abs(u) < h - 0.8) {
            let c = col;
            if (mix >= 0 && (ly - top) < mix * 21 + Math.sin(u * 0.9 + f) * 2) c = tone[i];
            if (ly < top + 2) return c[2];
            return u > 4 ? c[0] : u < -5 ? c[2] : c[1];
          }
          return u < -5 ? "5" : u > 5 ? "3" : "z";
        });
        line(x - 6, 43, x - 6, 53, "5"); dot(x - 6, 56, "5");
        line(x + 2, 46, x + 5, 46, "3"); line(x + 3, 50, x + 5, 50, "3"); line(x + 2, 54, x + 5, 54, "3");
        dot(x - 9, 32, "5"); dot(x - 10, 32, "5");
      });
      if (d >= 0 && d < 10 && T < 60) {
        spark(x - 8 - (d > 4 ? 1 : 0), 30 - (d >> 2), 1, tone[i][2]);
        spark(x + 8 + (d > 4 ? 1 : 0), 29 - (d >> 2), 1, tone[i][2]);
      }
    });
    const keys = [[0, 13], [12, 13], [18, 34], [28, 34], [34, 55], [44, 55], [56, 34], [68, 13], [72, 13]];
    let px = 13;
    for (let k = 0; k < keys.length - 1; k++) {
      const a = keys[k], b = keys[k + 1];
      if (T >= a[0] && T <= b[0]) px = Math.round(lerp(a[1], b[1], ease((T - a[0]) / (b[0] - a[0]))));
    }
    const sq = hit.some(h => T >= h - 7 && T < h);
    part(() => {
      ell(px, 8, sq ? 6 : 5, sq ? 5 : 6, "bcde");
      box(px - 4, 13, 9, 3, "h"); box(px - 4, 13, 9, 1, "j");
      poly([[px - 2.5, 16], [px + 2.5, 16], [px + 1, 27], [px - 1, 27]], (lx, ly) => ly < 19 ? "z" : lx < px ? "D" : "C");
    });
    hit.forEach(h => {
      const d = T - (h - 5);
      if (d >= 0 && d < 5) {
        const y = 29 + d * 2.6;
        pp(px, y - 1, "D"); pp(px - 1, y, "C"); pp(px, y, "D"); pp(px + 1, y, "B"); pp(px, y + 1, "C");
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
return red_cabbage_dye_16bit;
}
]);
