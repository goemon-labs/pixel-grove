window.pixelBatch("3041-16bit",[
function(){
const cotton_candy_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wob = (i) => 0.9 * Math.sin(ph + i * 1.3);
    // 割り箸
    rect(32, 44, 4, 16, cylx("CDEF", 32, 35));
    rect(32, 58, 4, 2, "B");
    seg(34, 44, 34, 58, 0.35, 0.35, "B", "CDEF");
    // ふわふわの雲
    const blobs = [[34, 33, 12.5], [20.5, 31, 9.5], [47.5, 31, 9.5], [26, 21, 10], [42, 21, 10], [34, 14.5, 10], [14.5, 21, 6.5], [53.5, 21, 6.5], [22, 40, 7], [46, 40, 7], [34, 42, 7.5], [34, 24, 12]];
    blobs.forEach((b, i) => ell(b[0] + wob(i) * 0.8, b[1] + wob(i + 4) * 0.7, b[2], b[2], "UVVXXYYWW"));
    // 綿の糸のすじ
    for (const q of [[22, 20, 12], [38, 14, 9], [30, 32, 13], [46, 26, 9], [18, 32, 7], [40, 38, 9]]) {
      const a0 = q[2] * 0.12 + ph * 0.0;
      seg(q[0], q[1], q[0] + q[2] * 0.7, q[1] + q[2] * 0.25 + wob(q[2]) * 0.4, 0.5, 0.5, "W", "VXXYYWW");
      seg(q[0] + 1, q[1] + 3, q[0] + q[2] * 0.6, q[1] + 3 + q[2] * 0.3, 0.45, 0.45, "V", "XXYYWW");
    }
    // ふちの綿毛
    for (const q of [[9, 24], [59, 25], [14, 12], [54, 12], [26, 5], [42, 5], [10, 38], [58, 38]]) {
      const w = wob(q[0]);
      ell(q[0] + w * 0.5, q[1], 2.2, 2.2, "XYW");
    }
    // 甘い光沢
    for (let k = 0; k < 3; k++) {
      const p = [[24, 12], [44, 20], [32, 34]][k];
      if (Math.sin(ph * 2 + k * 2.1) > 0.35) { glint(p[0], p[1], "W"); glint(p[0] - 1, p[1], "8"); glint(p[0] + 1, p[1], "8"); glint(p[0], p[1] - 1, "8"); glint(p[0], p[1] + 1, "8"); }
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cotton_candy_16bit;
},
function(){
const chocolate_banana_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const tilt = 0.46 + 0.04 * Math.sin(ph);
    xf(tilt, 34, 34, 0, 0);
    // 割り箸
    rect(31, 42, 6, 24, cylx("CDEF", 31, 36));
    seg(34, 43, 34, 66, 0.4, 0.4, "B", "CDEF");
    rect(31, 63, 6, 2, "B");
    // バナナ（チョコの下）
    seg(34, 14, 34, 45, 6.4, 8.8, (lx, ly) => {
      const d = (lx - 34) / 8.8;
      const v = 0.8 - Math.abs(d + 0.3) * 0.9;
      return "5677p"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
    });
    // チョコレートのコーティング
    const edge = (lx) => 33 + 3.5 * Math.sin(lx * 0.9) + (Math.floor(lx / 4) % 2 ? 2.5 : 0);
    seg(34, 14, 34, 45, 6.8, 9.4, (lx, ly) => {
      if (ly > edge(lx)) return null;
      const d = (lx - 34) / 9.4;
      let v = 0.75 - Math.abs(d + 0.35) * 1.15 - (ly - 8) * 0.004;
      if (ly > edge(lx) - 1.6) v -= 0.12;
      return "ABBCCDE"[Math.max(0, Math.min(6, Math.floor(v * 7)))];
    });
    // 艶
    seg(29, 14, 28.5, 30, 0.9, 0.9, "E", "BCCDE");
    seg(29, 11, 29, 13, 0.6, 0.6, "F", "BCCDE");
    // カラフルな粒チョコ
    const sp = [[31, 16, "X", 0], [37, 18, "3", 1], [33, 22, "7", 2], [39, 25, "X", 3], [28, 27, "y", 4], [35, 29, "W", 5], [41, 20, "y", 6], [30, 20, "3", 7], [38, 30, "7", 8], [33, 12, "7", 9]];
    sp.forEach((q) => {
      const on = Math.floor((f / N * 8 + q[3] * 0.8) % 8) === 0;
      const c = on ? "W" : q[2];
      dot(q[0], q[1], c); dot(q[0] + (q[3] & 1 ? 1 : 0), q[1] + (q[3] & 1 ? 0 : 1), c);
    });
    // 流れ出るチョコのしずく
    seg(31, 34, 31, 38 + Math.sin(ph * 2), 1, 1, "B", "ABBCCDE5677p");
    ell(38, 36 + 0.5 * Math.sin(ph * 2 + 2), 1.6, 2.4, "BCC", "5677p");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chocolate_banana_16bit;
},
function(){
const baby_castella_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const hop = -2.4 * Math.max(0, Math.sin(ph * 2)) + 0.8 * Math.min(0, Math.sin(ph * 2));
    const ball = (x, y, r) => {
      ell(x, y, r, r, "CCDnoTT");
      for (const q of [[-0.4, -0.5], [0.5, -0.1], [-0.2, 0.45], [0.35, 0.6]]) dot(Math.round(x + q[0] * r), Math.round(y + q[1] * r), "C");
      dot(Math.round(x - r * 0.45), Math.round(y - r * 0.5), "p");
    };
    ball(21, 32, 7.5); ball(47, 32, 7.5); ball(34, 33, 7.5);
    ball(27.5, 23, 7.3); ball(40.5, 23, 7.3);
    // 湯気
    for (let w = 0; w < 3; w++) {
      const base = 23 + w * 11, top = ((f / N * 2 + w / 3) % 1 + 1) % 1;
      for (let y = 9; y > 3; y--) {
        const s = (9 - y) / 6, vis = top * 1.2 - s;
        if (vis < 0 || vis > 0.7) continue;
        const x = base + 2.2 * Math.sin(y * 0.6 + ph * 2 + w * 2);
        glint(Math.round(x), y, "W"); glint(Math.round(x) + 1, y, "9");
      }
    }
    ball(34, 12.5 + hop, 7.3);
    // 紙袋
    poly([[11, 37], [57, 37], [53, 62], [15, 62]], (lx, ly) => {
      if (ly < 40) return lx < 34 ? "F" : "E";
      const v = 0.72 - (lx - 11) / 46 * 0.5;
      return "CDEF"[Math.max(0, Math.min(3, Math.floor(v * 4.4)))];
    });
    rect(11, 36, 47, 4, (lx, ly) => ly === 36 ? "F" : ly === 39 ? "D" : "E");
    seg(34, 40, 34, 62, 0.4, 0.4, "C", "CDEF");
    // 袋の模様（赤い帯と白い点）
    rect(14, 48, 40, 4, (lx, ly) => ly === 48 ? "d" : ly === 51 ? "a" : "c", "CDEF");
    for (let k = 0; k < 9; k++) dot(17 + k * 4.4, 50, k & 1 ? "W" : "p");
    for (let k = 0; k < 4; k++) { dot(21 + k * 8, 57, "C"); dot(25 + k * 8, 44, "D"); }
    rect(15, 61, 38, 1, "C", "CDEF");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baby_castella_16bit;
},
function(){
const candied_strawberry_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 竹串
    rect(32, 6, 4, 57, cylx("BCDEF", 32, 35));
    poly([[32, 62], [36, 62], [34, 65]], "C");
    const berry = (cy, lit) => {
      const body = (lx, ly) => {
        const dy = ly - cy;
        let hw;
        if (dy < 1) { const t = (dy + 8) / 9; hw = 9.4 * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))); }
        else hw = 9.4 * (1 - (dy - 1) / 9.5);
        return hw;
      };
      // 飴の衣
      shape(22, cy - 9, 46, cy + 11, (lx, ly) => Math.abs(lx - 34) <= body(lx, ly) + 1.1 && ly < cy + 10.8 - Math.abs(lx - 34) * 0.15 ? "xY" [ly < cy ? 1 : 0] : null);
      shape(22, cy - 9, 46, cy + 11, (lx, ly) => {
        const hw = body(lx, ly);
        if (Math.abs(lx - 34) > hw || ly < cy - 8.5 || ly > cy + 10) return null;
        const nx = (lx - 34) / 9.4;
        const v = 0.7 - nx * 0.55 - (ly - cy) * 0.02;
        const k = Math.max(0, Math.min(4, Math.floor(v * 5)));
        // 種
        const sx = Math.floor(lx - 22), sy = Math.floor(ly - cy + 9);
        if (sx % 4 === (sy % 2 ? 1 : 3) && sy % 3 === 1 && Math.abs(lx - 34) < hw - 1.5) return "p";
        return "abcde"[k];
      });
      // ヘタ
      for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2, 0.9]) {
        seg(34, cy - 7, 34 + Math.cos(a - 0.6) * 5.6, cy - 7.5 + Math.sin(a - 0.6) * 3.2, 0.9, 0.5, "rq"[Math.abs(a) > 1.5 ? 0 : 1]);
      }
      ell(34, cy - 7, 1.6, 1.3, "y");
      // 艶
      ell(28.5, cy - 2.5, 1.5, 3, "W");
      dot(31, cy - 5, "W");
    };
    berry(47, 0); berry(33, 0); berry(19, 0);
    rect(32, 6, 4, 2, "E");
    // 光沢が下から上へ走る
    const t = (f % 40) / 40;
    const P = 66 - t * 70;
    shape(0, 0, 67, 67, (lx, ly) => {
      const u = ly + (lx - 34) * 0.7;
      const d = Math.abs(u - P);
      if (d < 1.5) return "W";
      if (d < 2.8) return "x";
      return null;
    }, "abcdexYp");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return candied_strawberry_16bit;
},
function(){
const superball_toy_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const p = (f % 24) / 24;
    const h = 4 * p * (1 - p);
    const near = Math.min(p, 1 - p);
    const sq = near < 0.08 ? 0.14 * (1 - near / 0.08) : 0;
    const R = 15;
    const rx = R * (1 + sq * 0.9), ry = R * (1 - sq);
    const bottom = 61 - 25 * h;
    const yc = bottom - ry;
    const spin = ph * 2;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    shape(34 - rx - 1, yc - ry - 1, 34 + rx + 1, yc + ry + 1, (lx, ly) => {
      const nx = (lx - 34) / rx, ny = (ly - yc) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const nz = Math.sqrt(1 - d);
      // 回転する球面上の座標
      const X = nx * cs - nz * sn, Z = nx * sn + nz * cs, Y = ny;
      const pv = Math.sin(3.2 * X + 2.1 * Math.sin(2.6 * Y + 1.0)) + 0.7 * Math.sin(4.1 * Y + 1.9 * Math.sin(2.2 * Z + 0.7 * X) + 0.6);
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      const k = Math.max(0, Math.min(4, Math.floor(lit * 5)));
      if (pv > 0.62) return "abcde"[k];
      if (pv < -0.55) return "9Wv9W"[k] === "v" ? "W" : (k < 2 ? "j" : k < 3 ? "9" : "W");
      return "fkhij"[k];
    });
    // つや
    ell(34 - rx * 0.4, yc - ry * 0.52, rx * 0.2, ry * 0.13, "W");
    dot(Math.round(34 - rx * 0.62), Math.round(yc - ry * 0.18), "W");
    if (sq > 0.05) { rect(Math.round(34 - rx * 0.6), Math.round(bottom) - 1, Math.round(rx * 1.2), 1, "j", "fkhijabcde9W"); }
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return superball_toy_16bit;
},
function(){
const cork_rifle_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    xf(-0.33 + 0.01 * Math.sin(ph * 2), 36, 40, -2, -1, 0.88);
    const q = (f % 24) / 24;
    const pop = q < 0.3 ? 4.2 * Math.sin(Math.PI * q / 0.3) : 0;
    const pull = q < 0.15 ? 1.4 * Math.sin(Math.PI * q / 0.15) : 0;
    // 銃床
    poly([[4, 31], [22, 34], [38, 37], [38, 45], [28, 46], [21, 55], [8, 57], [3.5, 49]], (lx, ly) => {
      let v = 0.8 - (ly - 31) * 0.026 - (lx - 4) * 0.004;
      if (((Math.floor(lx * 0.5 + ly * 0.35)) % 5) === 0) v -= 0.18;
      return "ABCDE"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
    });
    seg(4, 32, 3.5, 49, 1.2, 1.2, "A");
    seg(8, 56, 20, 54, 0.5, 0.5, "A", "ABCDE");
    seg(12, 36, 34, 40, 0.5, 0.5, "E", "ABCDE");
    // 下の木部（先台）
    rect(38, 40, 15, 5, cyly("BCDEF", 40, 44));
    // 機関部
    rect(32, 33, 13, 12, (lx, ly) => ly < 35 ? "M" : ly < 40 ? "L" : ly < 43 ? "J" : "I");
    rect(32, 33, 13, 1, "9");
    for (const bx of [34, 39]) dot(bx, 39, "G");
    rect(36, 29.5, 4, 3, "J"); dot(37, 29, "L");
    // 銃身
    rect(44, 34, 15, 5, cyly("IJLM9", 34, 38));
    rect(44, 34, 15, 1, "W");
    for (const bx of [49, 55]) rect(bx, 33, 2, 7, "J");
    rect(57, 32.5, 2, 3, "J");
    // 引き金と用心金
    seg(37, 45, 38 + 1 - pull * 0.0, 49.5, 0.6, 0.6, "M");
    seg(36.5 + pull * 0.6, 44.5, 38.5 + pull, 49, 0.7, 0.6, "M");
    seg(34, 45, 41, 51, 0.5, 0.5, "J", "");
    seg(34, 44, 36, 50.5, 0.5, 0.5, "J"); seg(36, 50.5, 44, 50.5, 0.5, 0.5, "J"); seg(44, 50.5, 45, 44, 0.5, 0.5, "J");
    // コルク栓と赤いひも
    const cx0 = 59 + pop;
    seg(50, 37, 53, 43, 0.5, 0.5, "c"); seg(53, 43, 57 + pop * 0.5, 42, 0.5, 0.5, "c"); seg(57 + pop * 0.5, 42, cx0 + 2, 38.5, 0.5, 0.5, "b");
    rect(Math.round(cx0), 33, 6, 6, (lx, ly) => ly < 35 ? "F" : ly < 37 ? "T" : "D");
    rect(Math.round(cx0), 33, 1, 6, "E");
    dot(Math.round(cx0) + 3, 35, "D"); dot(Math.round(cx0) + 2, 37, "C");
    rect(Math.round(cx0) + 5, 34, 1, 4, "C");
    xf(0, 0, 0, 0, 0, 1);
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cork_rifle_16bit;
},
function(){
const naruko_clapper_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const shake = 0.04 * Math.sin(ph * 3);
    xf(0.55 + shake, 34, 36, 0, 0);
    // 持ち手
    rect(31, 41, 7, 22, cylx("abcde", 31, 37));
    rect(30, 58, 9, 4, cylx("mnop", 30, 38));
    rect(30, 40, 9, 2, "n");
    // 枠
    rect(14, 14, 40, 5, cyly("abcde", 14, 18));
    rect(14, 14, 5, 29, cylx("abcde", 14, 18));
    rect(49, 14, 5, 29, cylx("abcde", 49, 53));
    rect(14, 39, 40, 5, cyly("abcde", 39, 43));
    // 三枚のバチ
    const cols = [["5677", "yellow"], ["GHIJ", "black"], ["5677", "yellow"]];
    for (let k = 0; k < 3; k++) {
      const px = 24.5 + k * 9.5, py = 20;
      const a = 0.5 * Math.sin(ph * 2 + k * 1.1);
      xf(0.55 + shake + a, px, py, 0, 0);
      const c = cols[k][0];
      rect(px - 4, py - 1, 9, 20, (lx, ly) => lx < px - 2 ? c[3] : lx < px + 1 ? c[2] : c[1]);
      rect(px - 4, py - 1, 9, 2, c[0]);
      rect(px - 4, py + 16, 9, 2, c[0]);
      rect(px - 1, py + 4, 3, 8, k === 1 ? "o" : "G");
      ell(px, py, 1.4, 1.4, "mnop");
      xf(0.55 + shake, 34, 36, 0, 0);
    }
    ell(16.5, 16.5, 1, 1, "o"); ell(51.5, 16.5, 1, 1, "o");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return naruko_clapper_16bit;
},
function(){
const hyoshigi_clappers_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const q = Math.abs(((f % 24) / 24) * 2 - 1);
    const gap = 12 * q * q;
    const hit = q < 0.16;
    const lx0 = 34 - gap / 2 - 11, rx0 = 34 + gap / 2;
    const stick = (x0, side) => {
      // 前面
      rect(x0, 11, 11, 49, (lx, ly) => {
        const t = (lx - x0) / 11;
        let k = side < 0 ? (t < 0.3 ? 4 : t < 0.75 ? 3 : 2) : (t < 0.25 ? 4 : t < 0.7 ? 3 : 2);
        if (ly > 56) k -= 1;
        return "BCDEF"[Math.max(0, k)];
      });
      // 木目
      for (const gy of [18, 27, 37, 46, 54]) rect(x0 + 2, gy, 6, 1, "C");
      rect(x0 + 6, 22, 1, 6, "C"); rect(x0 + 3, 41, 1, 7, "C");
      // 上の端面
      poly([[x0, 11], [x0 + 3, 8], [x0 + 13, 8], [x0 + 11, 11]].map((p) => [p[0] - 1.5 * 0, p[1]]), "F");
      rect(x0, 59, 11, 1, "B");
      // 赤い巻きひも
      rect(x0, 15, 11, 3, (lx, ly) => (ly === 15 ? "d" : ly === 17 ? "a" : "c"));
      for (let k = 0; k < 5; k++) dot(x0 + 1 + k * 2 + (side < 0 ? 0 : 1), 16, "e");
    };
    stick(lx0, -1); stick(rx0, 1);
    // ひも（弛みが変わる）
    const sl = 3 + 8 * (1 - q);
    const ax = lx0 + 10, bx = rx0 + 1;
    let prev = [ax, 15];
    for (let i = 1; i <= 12; i++) {
      const t = i / 12, x = ax + (bx - ax) * t;
      const y = 15 - Math.sin(t * Math.PI) * sl;
      seg(prev[0], prev[1], x, y, 0.75, 0.75, t < 0.5 ? "d" : "c");
      prev = [x, y];
    }
    // 打ち合う音の閃き
    if (hit) {
      const R = 8 + 5 * (1 - q / 0.16), r = R * 0.42;
      const pts = [];
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8 - Math.PI / 2, rr = k & 1 ? r : R;
        pts.push([34 + Math.cos(a) * rr * (k % 4 === 0 ? 1.15 : 1), 33 + Math.sin(a) * rr * (k % 4 === 0 ? 1.15 : 1)]);
      }
      poly(pts, (lx, ly) => Math.abs(lx - 34) + Math.abs(ly - 33) < r * 1.2 ? "W" : "8");
    } else if (q < 0.32) {
      sparkle(34, 33, 2, "8", "W");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hyoshigi_clappers_16bit;
},
function(){
const tsuzumi_drum_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const pulse = Math.max(0, Math.sin(ph * 2));
    const tight = 1 - 0.05 * pulse;
    const hw = (y) => 7 + 13 * Math.pow((y - 34) / 20, 2);
    // 下の革面と環
    ell(34, 54, 22, 7.5, "GHI");
    ell(34, 54, 19.2, 5.8, "tuvv");
    // 胴
    const pts = [];
    for (let y = 14; y <= 54; y += 1) pts.push([34 - hw(y), y]);
    for (let y = 54; y >= 14; y -= 1) pts.push([34 + hw(y), y]);
    poly(pts, (lx, ly) => {
      const w = hw(ly);
      const nx = (lx - 34) / w;
      const v = 0.78 - Math.abs(nx + 0.3) * 0.9;
      let k = Math.floor(v * 4);
      k = Math.max(0, Math.min(3, k));
      // 金の帯
      const front = (ly - 20) + 3 * Math.sqrt(Math.max(0, 1 - nx * nx));
      if (Math.abs(ly - 21 - 3 * Math.sqrt(Math.max(0, 1 - nx * nx))) < 1.1 || Math.abs(ly - 47 - 3 * Math.sqrt(Math.max(0, 1 - nx * nx))) < 1.1) return nx < -0.2 ? "o" : "n";
      return "GHIJ"[k];
    });
    // 蒔絵の小さな花
    for (const fy of [27, 41]) {
      const w = hw(fy);
      for (const o of [-0.55, 0.55]) { dot(Math.round(34 + o * w), fy, "o"); dot(Math.round(34 + o * w) + 1, fy, "n"); dot(Math.round(34 + o * w), fy + 1, "n"); }
    }
    // 調べ緒（朱色のひも）
    for (let i = -3; i <= 3; i++) {
      let prev = null;
      for (let y = 17; y <= 52; y += 2) {
        const w = hw(y) * tight;
        const sx = 34 + i * 0.84 * w * 0.78 + (y < 34 ? i * 0.0 : 0) * 0;
        const x = 34 + (i / 3) * (w - 1.8) * 0.97;
        if (prev) seg(prev[0], prev[1], x, y, 0.75, 0.75, i < 0 ? "d" : i === 0 ? "c" : "b");
        prev = [x, y];
      }
    }
    // 中央の締め（握り）
    rect(Math.round(34 - 8.4 * tight), 31, Math.round(16.8 * tight), 6, (lx, ly) => ly < 33 ? "e" : ly < 35 ? "d" : ly < 36 ? "c" : "a");
    for (let k = 0; k < 5; k++) dot(Math.round(34 - 7 * tight + k * 3.5 * tight), 34, "b");
    // 上の革面と環
    ell(34, 14, 22, 7.5, "GHI");
    rect(10, 14, 48, 1, "I", "GHI");
    ell(34, 14, 19.2, 5.8, "ssttuuvvW");
    // 波打ち（ぽん）
    if (pulse > 0.05) {
      const rr = 3 + 15 * (1 - pulse * 0.8) * 0.75;
      shape(10, 6, 58, 22, (lx, ly) => {
        const nx = (lx - 34) / rr, ny = (ly - 14) / (rr * 0.3), d = Math.sqrt(nx * nx + ny * ny);
        return d < 1 && d > 0.62 ? "W" : d < 0.62 && d > 0.38 ? "s" : null;
      }, "ssttuuvvW");
    }
    // 環のリベット
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      dot(Math.round(34 + Math.cos(a) * 20.8), Math.round(14 + Math.sin(a) * 6.7), "L");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tsuzumi_drum_16bit;
},
function(){
const shinobue_flute_16bit = (() => {
  const S = 68;
  const N = 48;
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
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SC = 1, SH = null;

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
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (dy * CA - dx * SA) / SC;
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
  // 暗→明のランプ文字列を縦または横の筒状陰影として返す（左上光源）
  function cylx(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const t = (lx - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function cyly(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const t = (ly - a) / (b - a);
      const v = 1 - Math.abs(t - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 縦（上が明）・横（左が明）の単純グラデーション
  function gradY(ramp, a, b) {
    const n = ramp.length;
    return (lx, ly) => {
      const k = Math.floor((1 - (ly - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function gradX(ramp, a, b) {
    const n = ramp.length;
    return (lx) => {
      const k = Math.floor((1 - (lx - a) / (b - a)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  // 文字列の絵（'.' は透明）をそのまま置く
  function bmp(x, y, rows) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++)
        if (rows[j][i] !== ".") dot(x + i, y + j, rows[j][i]);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
    }
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    xf(-0.5 + 0.035 * Math.sin(ph), 34, 36, 0, 0);
    const y0 = 31, y1 = 41;
    // 管体
    rect(4, y0, 60, 11, (lx, ly) => {
      const v = 1 - Math.abs((ly - y0) / 10 - 0.28) * 1.7;
      let k = Math.floor(v * 5);
      k = Math.max(0, Math.min(4, k));
      return "mnQTp"[k];
    });
    rect(4, y0, 60, 1, "m", "mnQTp");
    // 竹の節（わずかな線）
    for (const nx of [27, 46]) { seg(nx, y0 + 1, nx + 0.6, y1 - 1, 0.4, 0.4, "n", "QTp"); }
    // 歌口と指孔
    ell(14, 36, 2.4, 2.9, "K");
    ell(14, 36, 1.4, 2, "A");
    for (let k = 0; k < 7; k++) {
      const hx = 24 + k * 5.1 + (k > 2 ? 0.4 : 0);
      ell(hx, 36, 1.55, 2.1, "K");
      dot(Math.round(hx), 36, "A");
      dot(Math.round(hx - 1), 34, "p");
    }
    // 藤巻き（赤い帯）
    const wrap = (x0, w) => {
      rect(x0, y0 - 1, w, 13, (lx, ly) => ((Math.floor(lx - x0) + Math.floor(ly - y0)) & 1) ? "c" : "b", "mnQTp");
      rect(x0, y0 - 1, w, 13, (lx, ly) => ly < y0 + 2 ? "d" : ly > y1 - 1 ? "a" : (((Math.floor(lx - x0) + Math.floor(ly - y0)) & 1) ? "c" : "b"));
      rect(x0, y0 - 1, 1, 13, "a"); rect(x0 + w - 1, y0 - 1, 1, 13, "a");
    };
    wrap(5, 5); wrap(18, 3); wrap(57, 6);
    rect(4, y0 - 1, 1, 13, "A");
    // 左右の端
    rect(62, y0, 2, 11, "m");
    // 流れる白い光沢
    const t = (f % 40) / 40;
    const gx = 6 + t * 56;
    rect(Math.round(gx), y0 + 1, 3, 2, "W", "mnQTpbcd");
    rect(Math.round(gx) - 2, y0 + 1, 2, 1, "8", "mnQTp");
    rect(Math.round(gx) + 3, y0 + 1, 2, 1, "8", "mnQTp");
    rect(Math.round(gx) + 1, y0 + 3, 2, 1, "p", "mnQTp");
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
      const o = (Math.round(q[1]) * S + Math.round(q[0])) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shinobue_flute_16bit;
}
]);
