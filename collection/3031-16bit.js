window.pixelBatch("3031-16bit",[
function(){
const senko_sparkler_16bit = (() => {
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
    // こより（ねじった赤い紙）
    const tipY = 36;
    for (let y = 12; y < tipY; y++) {
      const tw = Math.floor((y + 0) / 2) & 1;
      const w = y < 20 ? 3 : 2;
      rect(34 - 1, y, w, 1, tw ? "c" : "b");
      if (y % 4 === 0) dot(33, y, "e");
    }
    rect(33, 12, 4, 1, "d");
    // 上のひらひら（持ち手の紙）
    poly([[32, 5], [38, 5], [37, 14], [33, 14]], (lx, ly) => lx < 34.5 ? "d" : "c");
    poly([[31, 6], [33, 12], [31, 15]], "b");
    poly([[39, 6], [37, 12], [39, 15]], "a");
    seg(34, 6, 36, 13, 0.4, 0.4, "e");
    seg(35, 14, 35, 36, 0.3, 0.3, "a", "bc");
    // 火玉
    const rr = 5.6 + 0.9 * Math.sin(ph * 3);
    ell(34, 38, rr + 2, rr + 2, "OPQ");
    ell(34, 38, rr, rr, "PQTop");
    ell(33, 37, rr * 0.55, rr * 0.55, "p8W");
    // 火花（放射状に弾ける）
    for (let j = 0; j < 22; j++) {
      const a = j * Math.PI * 2 / 22 + (j % 3) * 0.07;
      const u = (((f / N * 3 + (j * 7 % 22) / 22) % 1) + 1) % 1;
      if (u > 0.9) continue;
      const r0 = rr + 3 + u * (j % 2 ? 14 : 17);
      const ca = Math.cos(a), sa = Math.sin(a);
      const gr = u * u * 5;
      for (let k = 0; k < 5; k++) {
        const rk = r0 - k * 1.5;
        if (rk < rr + 2) continue;
        const gx = 34 + ca * rk, gy = 38 + sa * rk + gr;
        glint(Math.round(gx), Math.round(gy), k === 0 ? "W" : k === 1 ? "8" : k < 4 ? "o" : "Q");
        if (k === 0 && u < 0.5) glint(Math.round(gx + 1), Math.round(gy), "8");
      }
      if (u > 0.2 && u < 0.65) {
        const bx = 34 + ca * r0, by = 38 + sa * r0 + gr;
        glint(Math.round(bx - sa * 2.2), Math.round(by + ca * 2.2), "o");
        glint(Math.round(bx + sa * 2.2), Math.round(by - ca * 2.2), "o");
        glint(Math.round(bx - sa * 3.4 - ca), Math.round(by + ca * 3.4 - sa), "Q");
        glint(Math.round(bx + sa * 3.4 - ca), Math.round(by - ca * 3.4 - sa), "Q");
      }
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
return senko_sparkler_16bit;
},
function(){
const tsukimi_dango_16bit = (() => {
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
    // 三方（白木）
    rect(10, 59, 44, 3, gradY("ABC", 59, 62));
    rect(13, 50, 38, 10, (lx, ly) => (lx < 16 ? "E" : lx > 47 ? "C" : ly < 53 ? "F" : "D"));
    rect(15, 52, 34, 1, "E");
    ell(32, 61, 6.5, 8, "A", "CDEF");
    ell(32, 61, 4.8, 6.3, "K", "A");
    rect(8, 46, 47, 5, gradY("EFD", 46, 51));
    rect(8, 46, 47, 2, "F");
    rect(8, 50, 47, 1, "C");
    // 団子のピラミッド
    const sp = [];
    [4, 3, 2, 1].forEach((n, ri) => {
      const cy = 41.4 - ri * 8.6;
      for (let k = 0; k < n; k++) sp.push([31 + (k - (n - 1) / 2) * 10.1, cy]);
    });
    sp.forEach((p) => {
      ell(p[0], p[1], 5.4, 5.4, "sttuvvW");
      dot(Math.round(p[0] - 2), Math.round(p[1] - 2), "W");
    });
    // 月の光（一番上の団子）
    const tw = Math.max(0, Math.round(1.3 + 2.6 * Math.sin(ph)));
    if (tw >= 1) sparkle(27, 12, tw, "8", "p");
    // すすき
    const sx = 1.6 * Math.sin(ph), sx2 = 1.2 * Math.sin(ph - 0.9);
    const bx = 51, by = 49, mx = 53.5 + sx * 0.4, my = 31, hx = 55 + sx, hy = 20;
    seg(bx, by, mx, my, 0.95, 0.75, (lx) => lx < mx - 0.2 ? "F" : "D");
    seg(mx, my, hx, hy, 0.75, 0.6, "E");
    for (let k = 0; k < 9; k++) {
      const t = (k - 4) / 4;
      const a = -Math.PI / 2 + t * 0.34;
      const len = 14 - Math.abs(t) * 3 + (k % 2);
      const ex = hx + Math.cos(a) * len + sx2 * 1.0 + t * 1.5, ey = hy + 1 + Math.sin(a) * len + Math.abs(t) * 1.5;
      const mxx = hx + Math.cos(a) * len * 0.5 + sx2 * 0.2, myy = hy + Math.sin(a) * len * 0.5;
      seg(hx, hy + 2, mxx, myy, 0.7, 0.8, k % 3 === 0 ? "8" : k % 3 === 1 ? "F" : "E");
      seg(mxx, myy, ex, ey, 0.8, 0.5, k % 3 === 0 ? "8" : k % 3 === 1 ? "F" : "E");
    }
    seg(hx, hy + 2, hx + sx2 * 0.4, hy - 11, 0.8, 0.5, "8");
    // 葉
    seg(bx, by, 46, 39, 0.8, 0.4, "r");
    seg(bx, by, 58, 41 + 0.6 * Math.sin(ph), 0.8, 0.4, "q");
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
return tsukimi_dango_16bit;
},
function(){
const snow_rabbit_16bit = (() => {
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
    const sq = Math.sin(ph * 2);
    const ry = 18.5 * (1 - 0.045 * sq), rx = 23 * (1 + 0.04 * sq), cy = 60 - ry;
    // 笹の葉の耳（先が上下）
    const ear = (bx, by, dir, w) => {
      const a = -Math.PI / 2 + dir + 0.1 * Math.sin(ph * 2 + w);
      const len = 24;
      const ca = Math.cos(a), sa = Math.sin(a);
      const mx = bx + ca * len * 0.45, my = by + sa * len * 0.45, nx = -sa * 4.0, ny = ca * 4.0;
      const tx = bx + ca * len, ty = by + sa * len;
      poly([[bx, by], [mx + nx, my + ny], [tx, ty], [mx - nx, my - ny]], (lx, ly) => {
        const side = (lx - bx) * sa - (ly - by) * ca;
        const al = ((lx - bx) * ca + (ly - by) * sa) / len;
        if (Math.abs(side) < 0.6) return "z";
        return side > 0 ? (al < 0.6 ? "q" : "r") : (al < 0.6 ? "r" : "y");
      });
    };
    ear(26, cy - 10, -0.4, 0);
    ear(42, cy - 10, 0.4, 1.6);
    // 雪の体
    ell(34, cy, rx, ry, "j4999WWW");
    // 雪のざらざら
    for (const p of [[22, 0.1, "W"], [29, -0.4, "4"], [41, 0.35, "W"], [47, 0.0, "4"], [36, -0.6, "W"], [25, 0.55, "4"], [44, 0.62, "j"]]) {
      dot(p[0], Math.round(cy + p[1] * ry), p[2]);
    }
    // 底の影
    rect(Math.round(34 - rx + 3), Math.round(cy + ry - 2), Math.round(rx * 2 - 6), 2, "j", "j4999WW");
    // 南天の赤い目
    for (const ex of [24.5, 43.5]) {
      ell(ex, cy + 2, 3.5, 3.8, "abcdd");
      dot(Math.round(ex - 1), Math.round(cy + 0.5), "W");
      dot(Math.round(ex - 1.5), Math.round(cy + 1.5), "e");
    }
    // 口
    seg(31, cy + 8, 34, cy + 10, 0.55, 0.55, "b"); seg(34, cy + 10, 37, cy + 8, 0.55, 0.55, "b");
    // きらり
    const tw = Math.max(0, Math.round(1.3 + 1.5 * Math.sin(ph + 2)));
    if (tw >= 1) sparkle(13, cy - 6, tw, "W", "4");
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
return snow_rabbit_16bit;
},
function(){
const yuzu_bath_bucket_16bit = (() => {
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
    const cx = 34, ty0 = 29, by0 = 54, trx = 27, brx = 24, tr = 8, br = 6.5;
    const topY = (x) => ty0 + tr * Math.sqrt(Math.max(0, 1 - ((x - cx) / trx) * ((x - cx) / trx)));
    const botY = (x) => by0 + br * Math.sqrt(Math.max(0, 1 - ((x - cx) / brx) * ((x - cx) / brx)));
    const pts = [];
    for (let x = cx - trx; x <= cx + trx; x += 1) pts.push([x, topY(x)]);
    for (let x = cx + brx; x >= cx - brx; x -= 1) pts.push([x, botY(x)]);
    // 木桶の胴
    poly(pts, (lx, ly) => {
      const d = (lx - cx) / trx;
      const stave = ((lx - 7) % 6.0 + 6.0) % 6.0;
      const rt = ly - topY(lx);
      const band = (rt > 3.2 && rt < 6.2) || (rt > 17.5 && rt < 20.5);
      if (band) {
        const bb = (rt > 3.2 && rt < 6.2) ? rt - 3.2 : rt - 17.5;
        const kk = Math.floor((1 - bb / 3) * 3.2 - d * 1.4 + 0.4);
        return "mnoop"[Math.max(0, Math.min(4, kk + 1))];
      }
      let v = 0.78 - Math.abs(d + 0.28) * 0.9;
      if (stave < 0.9) v -= 0.3;
      else if (stave < 1.8) v += 0.08;
      const k = Math.floor(v * 5);
      return "BCDEF"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    // 縁と湯面
    ell(cx, ty0, trx + 0.5, tr + 0.5, "D");
    ell(cx, ty0 + 0.3, trx - 2.6, tr - 2.6, "1");
    shape(0, 0, 67, 67, (lx, ly) => {
      const nx = (lx - cx) / (trx - 3), ny = (ly - ty0 - 0.3) / (tr - 2.8);
      const d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const v = 0.6 - ny * 0.35 + (nx < -0.4 ? 0.1 : 0);
      return "123"[Math.max(0, Math.min(2, Math.floor(v * 3)))];
    }, "1");
    // 縁のつや
    seg(10, ty0 - 2, 22, ty0 - 7, 0.5, 0.5, "F", "D");
    // ゆず
    const yz = [[26, 30, 0], [41.5, 31, Math.PI]];
    yz.forEach((p) => {
      const bob = 1.0 * Math.sin(ph * 2 + p[2]), x = p[0], y = p[1] + bob;
      shape(0, 0, 67, 67, (lx, ly) => {
        const nx = (lx - x) / 9.2, ny = (ly - y - 2.2) / 4.4, d = nx * nx + ny * ny;
        return d < 1 && d > 0.55 ? "4" : null;
      }, "123");
      ell(x, y, 5.9, 5.6, "56778");
      for (const q of [[-2, -1], [1, 2], [2.5, -2], [-1, 2.5], [0, -3.5]]) dot(Math.round(x + q[0]), Math.round(y + q[1]), "5");
      dot(Math.round(x - 2.5), Math.round(y - 2.5), "W");
      seg(x, y - 5.4, x + 2, y - 7, 0.6, 0.6, "r");
    });
    // 湯気
    for (let w = 0; w < 3; w++) {
      const base = 24 + w * 10, top = ((f / N * 2 + w / 3) % 1 + 1) % 1;
      for (let y = 21; y > 6; y--) {
        const s = (21 - y) / 15;
        const vis = top * 1.2 - s;
        if (vis < 0 || vis > 0.6) continue;
        const x = base + 3 * Math.sin(y * 0.42 + ph * 2 + w * 2) * (0.4 + s);
        glint(Math.round(x) - 1, y, "9");
        glint(Math.round(x), y, "W");
        glint(Math.round(x) + 1, y, "W");
        glint(Math.round(x) + 2, y, vis < 0.3 ? "W" : "9");
      }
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
return yuzu_bath_bucket_16bit;
},
function(){
const mikoshi_shrine_16bit = (() => {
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
    const up = Math.round(3 * Math.abs(Math.sin(ph * 2)));
    const sw1 = 1.6 * Math.sin(ph * 2 - 0.6);
    xf(0, 34, 32, 0, 1 - up, 0.93);
    // 担ぎ棒
    for (const py of [54, 58]) {
      rect(5, py, 58, 3, cyly("ABCDE", py, py + 2));
      rect(5, py, 3, 3, "o"); rect(60, py, 3, 3, "n");
    }
    // 土台
    rect(13, 47, 42, 7, (lx, ly) => ly < 49 ? "I" : ly < 52 ? "H" : "G");
    rect(13, 47, 42, 1, "o"); rect(13, 53, 42, 1, "n");
    for (const bx of [16, 33, 50]) rect(bx, 48, 3, 5, "n");
    // 胴（黒漆の社）
    rect(18, 29, 32, 18, (lx, ly) => lx < 22 ? "I" : lx > 46 ? "G" : ly < 33 ? "H" : "G");
    rect(18, 29, 3, 18, cylx("mnop", 18, 20));
    rect(47, 29, 3, 18, cylx("mnop", 47, 49));
    rect(18, 29, 32, 3, "n"); rect(18, 29, 32, 1, "p");
    // 観音扉と金具
    rect(23, 34, 10, 12, (lx, ly) => (ly < 36 || ly > 44 || lx < 24 || lx > 31) ? "b" : lx < 28 ? "d" : "c");
    rect(35, 34, 10, 12, (lx, ly) => (ly < 36 || ly > 44 || lx < 36 || lx > 43) ? "b" : lx < 40 ? "d" : "c");
    rect(23, 34, 22, 1, "o"); rect(33, 34, 2, 12, "n");
    dot(31, 40, "p"); dot(36, 40, "p");
    for (const ox of [26, 28, 38, 40]) { dot(ox, 38, "o"); dot(ox, 42, "o"); }
    // 屋根
    poly([[5, 24], [10, 30], [58, 30], [63, 24], [55, 22], [47, 14], [21, 14], [13, 22]], (lx, ly) => {
      const sd = lx < 34 ? 0 : 1;
      return ly < 20 ? (sd ? "H" : "I") : ly < 26 ? (sd ? "G" : "H") : "G";
    });
    seg(10, 30, 58, 30, 0.8, 0.8, "n");
    seg(10, 29, 58, 29, 0.4, 0.4, "o");
    seg(5, 24, 10, 30, 0.7, 0.7, "o"); seg(63, 24, 58, 30, 0.7, 0.7, "n");
    seg(21, 14, 13, 22, 0.8, 0.8, "o"); seg(47, 14, 55, 22, 0.8, 0.8, "n");
    seg(13, 22, 5, 24, 0.7, 0.7, "o"); seg(55, 22, 63, 24, 0.7, 0.7, "n");
    seg(21, 14, 47, 14, 0.9, 0.9, "o");
    for (let k = 0; k < 7; k++) {
      const dx = 17 + k * 6;
      poly([[dx, 21], [dx + 2.2, 24], [dx, 27], [dx - 2.2, 24]], k < 3 ? "o" : "n");
    }
    // 宝珠と鳳凰
    ell(34, 11.5, 2.8, 2.6, "mnop");
    ell(34, 8.4, 4.3, 3.0, "mnoop");
    ell(30.2, 5.4, 2.2, 2.2, "mnop");
    dot(28, 5, "Q"); dot(28, 6, "Q");
    dot(30, 4, "K");
    poly([[33, 8], [38, 1.4 + 0], [41, 3], [39, 8]], "o");
    seg(37, 8, 44, 4.5 + Math.sin(ph * 2) * 0.8, 1.2, 0.5, "n");
    seg(37, 9, 45, 8 + Math.sin(ph * 2 + 1) * 0.8, 1.1, 0.4, "o");
    seg(36, 10, 43, 11.5 + Math.sin(ph * 2 + 2) * 0.8, 1, 0.4, "n");
    // 房飾り
    for (const tx of [7, 61]) {
      const s = tx < 30 ? sw1 : -sw1;
      seg(tx, 25, tx + s * 0.5, 31, 0.6, 0.6, "n");
      ell(tx + s * 0.5, 32, 1.8, 1.8, "bcdd");
      seg(tx + s * 0.5, 33, tx + s, 40, 1.3, 0.8, "c");
      seg(tx + s * 0.5 - 0.5, 34, tx + s - 0.5, 40, 0.4, 0.4, "e");
    }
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
return mikoshi_shrine_16bit;
},
function(){
const festival_float_16bit = (() => {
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
    xf(0, 34, 33, 0, 1, 0.92);
    const sway = 1.6 * Math.sin(ph);
    // 下段（赤い幕）
    rect(8, 33, 52, 21, (lx, ly) => ly < 36 ? "d" : lx < 12 ? "c" : lx > 56 ? "a" : ly > 50 ? "a" : "b");
    for (let k = 0; k < 9; k++) rect(10 + k * 5.5, 36, 1, 17, "a", "bc");
    rect(8, 33, 52, 2, "o");
    rect(8, 52, 52, 2, "n");
    for (let k = 0; k < 13; k++) { rect(8 + k * 4, 54, 2, 2, "o"); rect(10 + k * 4, 54, 2, 2, "n"); }
    // 家紋
    ell(34, 43, 5.5, 5.5, "pnoop");
    ell(34, 43, 3.4, 3.4, "bcc");
    ell(34, 43, 1.4, 1.4, "pooo");
    // 上段（彫り物の層）
    rect(16, 19, 36, 15, (lx, ly) => (lx < 20 || lx > 48) ? (lx < 34 ? "C" : "A") : ly < 22 ? "E" : "B");
    rect(16, 19, 4, 15, cylx("ABCDE", 16, 19)); rect(48, 19, 4, 15, cylx("ABCDE", 48, 51));
    for (let k = 0; k < 4; k++) {
      const px = 22 + k * 7.4;
      ell(px, 27, 3.2, 3.8, "mnoop");
      ell(px, 27, 1.6, 2, "bcd");
    }
    rect(20, 22, 28, 1, "o"); rect(20, 31, 28, 1, "n");
    // 下の屋根（庇）
    poly([[3, 34], [10, 30], [58, 30], [65, 34], [60, 36], [8, 36]], (lx, ly) => ly < 32 ? "I" : ly < 34 ? "H" : "G");
    seg(10, 30, 58, 30, 0.7, 0.7, "o");
    seg(3, 34, 65, 34, 0.5, 0.5, "n");
    // 上の屋根
    poly([[10, 20], [18, 12], [50, 12], [58, 20], [52, 21], [16, 21]], (lx, ly) => ly < 15 ? "I" : ly < 18 ? "H" : "G");
    seg(10, 20, 58, 20, 0.7, 0.7, "o");
    seg(18, 12, 50, 12, 0.7, 0.7, "o");
    seg(18, 12, 10, 20, 0.5, 0.5, "n"); seg(50, 12, 58, 20, 0.5, 0.5, "n");
    // 頂の飾り
    seg(34, 12, 34, 8, 0.8, 0.8, "n");
    ell(34, 7.5, 2.6, 2.6, "mnop");
    // 提灯
    [8, 21, 34, 47, 60].forEach((lx0, k) => {
      const s = 1.5 * Math.sin(ph + k * 1.1) * 0.9 + sway * 0.1;
      const x = lx0 + s;
      seg(lx0, 36, x, 39, 0.5, 0.5, "A");
      const glow = Math.sin(ph * 2 + k * 1.7) > 0;
      ell(x, 43, 4.2, 5.2, "abcdd");
      rect(Math.round(x - 1.5), 40, 3, 6, glow ? "Q" : "P", "abcdd");
      rect(Math.round(x - 1), 42, 2, 3, glow ? "8" : "T", "QP");
      rect(Math.round(x - 2), 38, 5, 1, "G"); rect(Math.round(x - 2), 47, 5, 1, "G");
    });
    // 車輪（黒い木製・2輪）
    for (const wx of [18, 50]) {
      ell(wx, 53, 9, 9, "GHIJ");
      ell(wx, 53, 6.4, 6.4, "HGH");
      for (let k = 0; k < 8; k++) {
        const a = ph / 8 + k * Math.PI / 4;
        seg(wx, 53, wx + Math.cos(a) * 6.2, 53 + Math.sin(a) * 6.2, 0.75, 0.75, k & 1 ? "J" : "I");
      }
      ell(wx, 53, 2.4, 2.4, "mnop");
    }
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
return festival_float_16bit;
},
function(){
const fox_mask_16bit = (() => {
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
    const ang = 0.1 * Math.sin(ph);
    const cord = 2.2 * Math.sin(ph - 1.1);
    xf(ang, 34, 56, 0, -4, 0.82);
    // ひも
    seg(8, 40, 4 + cord * 0.3, 46, 1.5, 1.4, "c");
    seg(4 + cord * 0.3, 46, 3 + cord, 57, 1.4, 1.0, "b");
    seg(60, 40, 64 - cord * 0.3, 46, 1.5, 1.4, "c");
    seg(64 - cord * 0.3, 46, 65 - cord, 57, 1.4, 1.0, "b");

    const faceShade = (lx, ly) => {
      const nx = (lx - 34) / 28, ny = (ly - 34) / 28;
      const v = 0.85 - nx * 0.5 - ny * 0.12 - nx * nx * 0.55;
      return "stuuvvW"[Math.max(0, Math.min(6, Math.floor(v * 7)))];
    };
    // 耳
    poly([[9, 27], [8, 4], [26, 17]], (lx, ly) => lx < 15 ? "v" : "u");
    poly([[59, 27], [60, 4], [42, 17]], (lx, ly) => lx > 54 ? "t" : "s");
    poly([[11.5, 22], [11, 10], [20, 17]], "c");
    poly([[56.5, 22], [57, 10], [48, 17]], "b");
    poly([[13, 21], [12.5, 14], [17, 18]], "d");
    // 顔
    poly([[8, 24], [34, 14], [60, 24], [62, 38], [51, 49], [41, 57], [34, 60], [27, 57], [17, 49], [6, 38]], faceShade);
    // 鼻筋の影
    poly([[30, 36], [38, 36], [36, 50], [32, 50]], (lx) => lx < 34 ? "v" : "u");
    // 目の隈取り
    poly([[12, 26], [30, 32], [29, 36], [14, 31.5]], (lx, ly) => ly < 31 ? "d" : "c");
    poly([[56, 26], [38, 32], [39, 36], [54, 31.5]], (lx, ly) => ly < 31 ? "c" : "b");
    poly([[16.5, 29.5], [28, 33], [27, 34.2], [17, 31.6]], "K");
    poly([[51.5, 29.5], [40, 33], [41, 34.2], [51, 31.6]], "K");
    dot(20, 30, "W"); dot(48, 30, "W");
    // 眉と額の模様
    seg(14, 22, 29, 27, 0.9, 0.6, "c");
    seg(54, 22, 39, 27, 0.9, 0.6, "b");
    poly([[30, 20], [38, 20], [34, 29]], (lx) => lx < 34 ? "d" : "c");
    // 頬のひげ模様
    for (let k = 0; k < 3; k++) {
      const yy = 40 + k * 4.2;
      seg(9 + k * 1.8, yy - 1, 21 + k * 2.2, yy + 3.2 - k * 0.4, 0.6, 1.0, "c");
      seg(59 - k * 1.8, yy - 1, 47 - k * 2.2, yy + 3.2 - k * 0.4, 0.6, 1.0, "b");
    }
    // 鼻と口
    ell(34, 57, 3.6, 2.6, "abcd");
    seg(34, 50, 34, 54, 0.6, 0.6, "c");
    seg(30, 53, 34, 55.5, 0.5, 0.5, "c"); seg(38, 53, 34, 55.5, 0.5, 0.5, "b");
    dot(33, 56, "e");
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
return fox_mask_16bit;
},
function(){
const hyottoko_mask_16bit = (() => {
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
    const ang = 0.1 * Math.sin(ph);
    xf(ang, 34, 60, 0, 0);
    const kn = 2.2 * Math.sin(ph * 2 - 0.8);
    // 手ぬぐいの結び目
    poly([[44, 14], [50 + kn, 4], [54 + kn, 11], [47, 17]], (lx, ly) => (Math.floor(lx / 3) + Math.floor(ly / 3)) % 2 ? "k" : "h");
    poly([[46, 13], [58 + kn * 1.3, 11 - kn * 0.5], [57 + kn, 18], [48, 18]], (lx, ly) => (Math.floor(lx / 3) + Math.floor(ly / 3)) % 2 ? "f" : "k");
    ell(47, 16, 3.2, 3.2, "fkhh");
    dot(55 + Math.round(kn), 13, "W"); dot(51 + Math.round(kn * 0.8), 7, "W");
    // 顔
    ell(34, 39, 22.5, 22, "DEEFFTTT");
    ell(12.5, 42, 3.5, 5.5, "CDE");
    ell(55.5, 42, 3.5, 5.5, "BCD");
    // 手ぬぐいの頭巾（豆絞り）
    shape(8, 8, 60, 34, (lx, ly) => {
      const nx = (lx - 34) / 24, ny = (ly - 24) / 17, d = nx * nx + ny * ny;
      const edge = 27.5 + 2.6 * Math.cos((lx - 34) / 24 * 1.4) - 3 * Math.abs((lx - 34) / 24);
      if (d >= 1 || ly > edge) return null;
      const dotp = ((Math.floor(lx) + Math.floor(ly / 1) * 2) % 5 === 0) && (Math.floor(ly) % 2 === 0);
      if (dotp) return "W";
      const v = 0.7 - nx * 0.45 - ny * 0.35;
      return "fkhhi"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
    });
    seg(11, 28, 56, 26, 0.5, 0.5, "f", "fkhhiW");
    // まゆ
    seg(17, 30, 27, 27, 1.5, 0.9, "A"); seg(41, 27, 52, 31, 0.9, 1.5, "A");
    // 目（左右非対称）
    ell(24, 35.5, 3.8, 4, "K");
    ell(24, 35.5, 2.9, 3.1, "W");
    ell(24.3, 36, 1.6, 1.8, "K");
    dot(23, 34, "W");
    seg(41, 36.5, 49, 33.5, 0.9, 0.9, "K");
    seg(41, 37.5, 49, 34.5, 0.5, 0.5, "K");
    // ほっぺ
    ell(15, 47, 4, 2.7, "x"); ell(53, 45, 4, 2.7, "x");
    // 鼻
    ell(34, 43, 3.2, 2.7, "DEFF");
    // おどけた口（突き出し）
    const pu = Math.sin(ph * 2) * 0.3;
    ell(37.5, 54.5, 7, 6.4 + pu, "UVXYY");
    ell(37.5, 54.5, 4, 3.8 + pu, "K");
    ell(37.5, 55.5, 2.3, 2.1, "U");
    dot(34, 51, "e"); dot(35, 50, "e");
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
return hyottoko_mask_16bit;
},
function(){
const water_yoyo_16bit = (() => {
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
    const yc = 40 + 5.2 * Math.sin(ph * 2);
    const stretch = 1 + 0.06 * Math.cos(ph * 2);
    const rx = 17 / Math.sqrt(stretch), ry = 16 * stretch;
    const topY = yc - ry;
    // 輪ゴム
    const ax = 34, ay = 9;
    seg(ax, ay + 3, 34, topY + 1.5, 0.95 - 0.12 * (yc - 40) / 5.2, 1.3, (lx, ly, x, y, t) => t < 0.5 ? "W" : "9");
    // 上の輪っか
    shape(0, 0, 67, 67, (lx, ly) => {
      const nx = (lx - ax) / 4.4, ny = (ly - ay) / 4.4, d = nx * nx + ny * ny;
      return d < 1 && d > 0.38 ? "W" : null;
    });
    // 水風船
    shape(34 - rx - 1, yc - ry - 1, 34 + rx + 1, yc + ry + 1, (lx, ly) => {
      const nx = (lx - 34) / rx, ny = (ly - yc) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const ang = Math.atan2(ly - yc, lx - 34), rad = Math.sqrt(d);
      let sp = (ang / (Math.PI * 2) * 3 + rad * 2.2 + 8) % 1;
      if (sp < 0.15) return lit > 0.25 ? "W" : "4";
      if (sp < 0.3) return lit > 0.55 ? "8" : lit > 0.2 ? "7" : "6";
      if (sp < 0.42 && rad > 0.15) return lit > 0.55 ? "3" : "2";
      const k = Math.floor(lit * 5);
      return "kh12i"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    // 口の結び
    ell(34, topY + 1.2, 3, 2.2, "mnop");
    poly([[33, topY], [30.5, topY - 3], [34, topY - 1.5], [37.5, topY - 3], [35, topY]], "W");
    // 水滴のきらめき
    ell(25.5, yc - 8, 3.6, 2.4, "W");
    dot(21, Math.round(yc - 3), "W");
    const dr = [[42, -5, 0], [28, 7, 1.5], [41, 6, 3.1], [35, -9, 4.6]];
    for (const d of dr) {
      if (Math.sin(ph * 2 + d[2]) > 0.2) { dot(d[0], Math.round(yc + d[1]), "W"); dot(d[0], Math.round(yc + d[1]) + 1, "4"); }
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
return water_yoyo_16bit;
},
function(){
const goldfish_bag_16bit = (() => {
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
    const facing = Math.max(-1, Math.min(1, -3.2 * Math.sin(ph)));
    const fx = 34 + 7 * Math.cos(ph), fy = 42 + 2.5 * Math.sin(ph * 2);
    const surf = (x) => 27 + 0.9 * Math.sin(x * 0.45 - ph * 2);
    const inBag = (lx, ly) => {
      const nx = (lx - 34) / 25, ny = (ly - 42) / 19.5;
      const d = nx * nx + ny * ny;
      if (d < 1) return d;
      return -1;
    };
    // 口のひらひら
    poly([[30, 14], [24, 5], [29, 8], [34, 3.5], [39, 8], [44, 5], [38, 14]], (lx, ly) => lx < 33 ? "W" : "9");
    seg(34, 5, 34, 13, 0.4, 0.4, "4");
    // 袋の首
    poly([[28, 24], [30.5, 15], [37.5, 15], [40, 24]], (lx, ly) => lx < 33 ? "4" : "9");
    // 袋本体
    shape(8, 20, 60, 66, (lx, ly) => {
      const d = inBag(lx, ly);
      if (d < 0) return null;
      const lit = 0.55 - (lx - 34) * 0.012 - (ly - 43) * 0.008;
      if (ly < surf(lx)) return d > 0.82 ? "9" : lit > 0.5 ? "W" : "4";
      if (ly < surf(lx) + 1.2) return "4";
      const v = 0.55 - (ly - surf(lx)) * 0.012 - (lx - 34) * 0.01 + (d > 0.85 ? -0.2 : 0);
      return "12233"[Math.max(0, Math.min(4, Math.floor((1 - v) * 4.5)))];
    });
    seg(18, 34, 15, 48, 0.9, 0.9, "W", "123");
    // 赤い輪ゴム
    rect(29, 14, 10, 3, (lx, ly) => ly < 15 ? "e" : ly < 16 ? "d" : "b");
    rect(28, 17, 12, 1, "a");
    // 金魚
    const SC = 1.3;
    const fl = (u, v) => [fx + facing * u * SC, fy + v * SC];
    const wag = Math.sin(ph * 3) * 2.2;
    const wat = "123W4";
    const fish = () => {
      // 尾びれ
      const tail = [[-8, 0], [-17, -7 + wag], [-14, -1 + wag * 0.6], [-18, 5 + wag], [-8, 1.2]];
      poly(tail.map((p) => fl(p[0], p[1])), (lx, ly) => (lx + ly) % 4 < 2 ? "Q" : "T", wat);
      // 背びれ
      poly([[-2, -4.6], [2, -9.5], [6, -4.8]].map((p) => fl(p[0], p[1])), "Q", wat);
      // 胴
      shape(fx - 14, fy - 10, fx + 14, fy + 10, (lx, ly) => {
        const u = (lx - fx) * (facing === 0 ? 1 : 1), nx = (lx - fx) / Math.max(5.2, 10 * SC * Math.abs(facing)), ny = (ly - fy) / (5.8 * SC);
        const d = nx * nx + ny * ny;
        if (d >= 1) return null;
        const lit = 0.6 - ny * 0.55 + (-nx * facing) * 0.15;
        return "bcdeQ"[Math.max(0, Math.min(4, Math.floor(lit * 5)))];
      }, wat);
      // 目
      const ex = fx + facing * 5.4 * SC;
      if (Math.abs(facing) > 0.35) { ell(ex, fy - 1.6, 1.9, 1.9, "W", wat); dot(Math.round(ex + facing * 0.5), Math.round(fy - 1.4), "K"); }
      // 胸びれ
      poly([[2, 1.5], [-3 + wag * 0.3, 4.5], [-1, 6]].map((p) => fl(p[0], p[1])), "T", wat);
    };
    fish();
    // 泡
    for (let i = 0; i < 3; i++) {
      const p = (((f / N * 2 + i / 3) % 1) + 1) % 1;
      const by = 58 - p * 28, bx = 22 + i * 12 + 2 * Math.sin(p * 6 + i);
      if (by > surf(bx) + 2) { dot(Math.round(bx), Math.round(by), "W"); dot(Math.round(bx) + 1, Math.round(by), "4"); }
    }
    // 水面のきらめきと袋のつや
    seg(14, 32, 17, 28, 0.5, 0.5, "W", "49W");
    for (let k = 0; k < 3; k++) { const wx = 25 + k * 9 + 3 * Math.sin(ph * 2 + k); dot(Math.round(wx), Math.round(surf(wx)), "W"); }
    seg(50, 58, 47, 61, 0.5, 0.5, "4", "123");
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
return goldfish_bag_16bit;
}
]);
