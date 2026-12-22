window.pixelBatch("3101-8bit",[
function(){
const mechanical_pencil_8bit = (() => {
  // シャープペンシル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const pr = Math.round(1.4 * env(p, .08, .16, .28, .38)), ld = Math.round(2 * env(p, .14, .24, .6, .75));
    xf(-0.785, 14, 12.5, -2, -0.5);
    if (ld > 0) rect(4 - ld, 12, ld, 1, "9");
    poly([[4, 11.7], [8, 10], [8, 15], [4, 13.3]], sy(10, 15, "MNOW"));
    rect(8, 10, 4, 5, sy(10, 15, "LMNO"));
    rect(9, 10, 1, 5, "M", "NO");
    rect(11, 10, 1, 5, "M", "NO");
    rect(12, 10, 1, 5, "M");
    rect(13, 10, 8, 5, sy(10, 15, "jkl"));
    rect(14, 10, 7, 1, "l");
    rect(13, 14, 8, 1, "i");
    rect(15, 8, 6, 2, "O");
    rect(15, 8, 6, 1, "W");
    rect(21 - pr, 10, 1, 5, "M");
    rect(22 - pr, 11, 2, 3, sy(11, 14, "MNO"));
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return mechanical_pencil_8bit;
},
function(){
const pencil_lead_case_8bit = (() => {
  // シャー芯ケース　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const dx = Math.round(4 * env(p, .1, .3, .6, .8)), ld = Math.round(3 * env(p, .28, .4, .5, .6));
    rect(7, 7, 10, 13, sx(7, 17, "efgh"));
    rect(7, 19, 10, 1, "e");
    rect(9, 10, 6, 8, "k");
    rect(9, 10, 6, 1, "j");
    rect(10, 11, 1, 7, "9");
    rect(12, 13, 1, 5, "9");
    rect(14, 12, 1, 6, "9");
    rect(9, 11, 1, 3, "l");
    rect(7, 7, 10, 1, "e");
    if (ld > 0) rect(10, 7 - ld, 1, ld, "9");
    rect(7 + dx, 3, 10, 4, sx(7 + dx, 17 + dx, "efgh"));
    rect(9 + dx, 4, 1, 2, "e");
    rect(11 + dx, 4, 1, 2, "e");
    rect(13 + dx, 4, 1, 2, "e");
    rect(7 + dx, 6, 10, 1, "e");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return pencil_lead_case_8bit;
},
function(){
const multicolor_pen_8bit = (() => {
  // 多色ボールペン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const sl = env(p, .1, .25, .55, .7), d = Math.round(2 * sl), act = sl > 0.3;
    rect(10, 3, 4, 2, sx(10, 14, "MNO"));
    rect(16, 5, 1, 8, "O");
    rect(15, 5, 1, 1, "O");
    rect(16, 12, 1, 2, "N");
    rect(8, 5, 8, 5, sx(8, 16, "MNO"));
    rect(9, 8, 2, 2, "M");
    rect(9, 6 + d, 2, 2, "c");
    rect(11, 6, 2, 2, "g");
    rect(13, 6, 2, 2, "L");
    rect(8, 10, 8, 6, sx(8, 16, "jkl"));
    rect(8, 10, 8, 1, "N");
    rect(10, 11, 1, 5, "c");
    rect(12, 11, 1, 5, "g");
    rect(14, 11, 1, 5, "9");
    poly([[8, 16], [16, 16], [13.5, 19], [10.5, 19]], sx(8, 16, "MNO"));
    rect(12, 19, 1, act ? 2 : 1, act ? "c" : "M");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return multicolor_pen_8bit;
},
function(){
const colored_pencils_8bit = (() => {
  // 色鉛筆セット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const cols = [["c", "b"], ["w", "v"], ["s", "r"], ["o", "n"], ["j", "i"], ["g", "f"], ["E", "D"]];
    for (let i = 0; i < 7; i++) {
      const q = ((p - i * 0.08) % 1 + 1) % 1;
      const dy = -Math.round(3 * env(q, 0, .06, .1, .2));
      const x0 = 5 + 2 * i, c = cols[i];
      rect(x0, 9 + dy, 1, 11, c[0]);
      rect(x0 + 1, 9 + dy, 1, 11, c[1]);
      rect(x0, 19 + dy, 2, 1, c[1]);
      rect(x0, 7 + dy, 1, 2, "J");
      rect(x0 + 1, 7 + dy, 1, 2, "I");
      rect(x0, 6 + dy, 2, 1, c[1]);
      rect(x0, 5 + dy, 1, 1, c[1]);
    }
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return colored_pencils_8bit;
},
function(){
const red_blue_pencil_8bit = (() => {
  // 赤青鉛筆　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const a = 0.26 + 0.09 * Math.sin(p * Math.PI * 2);
    const fa = env(p, .06, .14, .2, .3), fb = env(p, .56, .64, .7, .8);
    xf(a, 12, 12, 0, 0);
    const rd = sx(9, 15, "bcd"), bl = sx(9, 15, "fgh"), wd = sx(9, 15, "IJ");
    poly([[12, 3], [9, 8], [15, 8]], (lx, ly) => (ly < 5.5 ? (fa > 0.4 ? "d" : rd(lx)) : wd(lx)));
    rect(9, 8, 6, 5, rd);
    rect(9, 13, 6, 1, sx(9, 15, "MNO"));
    rect(9, 14, 6, 5, bl);
    poly([[9, 19], [15, 19], [12, 22]], (lx, ly) => (ly > 20.4 ? (fb > 0.4 ? "h" : bl(lx)) : wd(lx)));
    if (fa > 0.4) dot(11, 3, "W");
    if (fb > 0.4) dot(11, 21, "W");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return red_blue_pencil_8bit;
},
function(){
const glass_dip_pen_8bit = (() => {
  // ガラスペン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const a = -0.785 + 0.05 * Math.sin(p * Math.PI * 2), sw = 5 + 18 * p;
    xf(a, 12, 12.5, 0, -0.5);
    shape(8, 10, 20, 15, (lx, ly) => {
      const t = Math.floor((lx + (ly - 12.5) * 1.7) / 2.5) & 1;
      const d = Math.abs((lx - sw) + (ly - 12.5) * 0.8);
      if (d < 1.1) return "W";
      if (ly < 10.9) return "%";
      if (ly >= 14) return "!";
      return t ? "#" : "$";
    });
    ell(20, 12.5, 1.8, 2.5, "!#$%");
    rect(7, 10, 1, 5, "$");
    poly([[2.5, 12.5], [7, 10], [7, 15]], (lx, ly) => (lx < 5.6 ? (ly < 12.5 ? "g" : "f") : (ly < 12.5 ? "$" : "#")));
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return glass_dip_pen_8bit;
},
function(){
const brush_pen_8bit = (() => {
  // 筆ペン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const bend = Math.round(1.6 * env(p, .1, .3, .5, .7)), fl = env(p, .55, .6, .64, .72);
    xf(-0.7, 12.5, 12.5, -0.5, -0.5);
    seg(9.5, 12.5, 6, 12.5 + bend * 0.5, 2.3, 1.7, "09L");
    seg(6, 12.5 + bend * 0.5, 3, 12.5 + bend, 1.7, 0.5, "09L");
    rect(9, 10, 12, 5, sy(10, 15, "09L"));
    rect(11, 11, 9, 1, "M");
    ell(21, 12.5, 1.5, 2.5, "09L");
    const gold = fl > 0.4 ? "rst" : "qrs";
    rect(10, 9, 2, 7, sy(9, 16, gold));
    rect(17, 9, 2, 7, sy(9, 16, gold));
    if (fl > 0.4) { dot(10, 9, "W"); dot(17, 9, "W"); }
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return brush_pen_8bit;
},
function(){
const liquid_glue_8bit = (() => {
  // 液体のり　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const sq = env(p, .1, .35, .55, .8);
    rect(10, 8, 4, 2, sx(10, 14, "uvw"));
    ell(12, 5.5, 4.5, 2.5, "uvwx");
    dot(10, 5, "u"); dot(13, 4, "u"); dot(14, 6, "u"); dot(11, 6, "u");
    shape(4, 10, 20, 21, (lx, ly) => {
      const ny = (ly - 15.5) / 5.5;
      if (Math.abs(ny) > 1) return null;
      const hw = 6.5 - 1.6 * sq * (1 - ny * ny);
      const nx = (lx - 12) / hw;
      const d = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
      if (d >= 1) return null;
      const e = (1 - Math.pow(d, 1 / 3)) * hw;
      if (e < 1.2) return nx + ny > 0.1 ? "j" : "k";
      if (ly < 11.9) return "l";
      if (nx < -0.45 && ny > -0.5 && ny < 0.3) return "W";
      return ny > 0.4 || nx > 0.5 ? "s" : "t";
    });
    const bb = [[-2.5, 0], [2.5, 0.5]];
    for (let i = 0; i < 2; i++) {
      const ph = (p + bb[i][1]) % 1;
      const bx = Math.round(12 + bb[i][0] + Math.sin((ph + i) * 6.283));
      const by = Math.round(19 - ph * 6);
      dot(bx, by, "W");
      dot(bx, by + 1, "r");
    }
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return liquid_glue_8bit;
},
function(){
const masking_tape_8bit = (() => {
  // マスキングテープ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const e = env(p, .1, .35, .55, .8), L = 2 + Math.round(3 * e);
    ell(9, 14.5, 7, 4, "yz");
    rect(2, 9, 14, 6, sx(2, 16, "yzA"));
    ell(9, 9.5, 7, 4, "AB");
    ell(9, 9.5, 3.6, 2.1, "U");
    ell(9, 10, 2.4, 1.2, "T");
    for (const q of [[3, 12], [6, 14], [10, 14], [14, 12], [4, 8], [14, 8], [9, 6]]) dot(q[0], q[1], "W");
    rect(16, 10, L, 5, sy(10, 15, "zAB"));
    rect(16 + L - 1, 10, 1, 5, "z");
    dot(17, 12, "W");
    if (L > 3) dot(19, 13, "W");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return masking_tape_8bit;
},
function(){
const tape_dispenser_8bit = (() => {
  // テープカッター　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", "0": "#14101e", "9": "#2f2a3d",
    a: "#7a0e22", b: "#b8202e", c: "#e8453f", d: "#ff8a74",
    e: "#1b2a6b", f: "#2a58b8", g: "#4a8ef0", h: "#a9d4ff",
    i: "#4a8fb0", j: "#7cc0dc", k: "#b5e6f4", l: "#eafcff",
    m: "#14502e", n: "#208048", o: "#42b868", p: "#a8efb0",
    q: "#a8741a", r: "#e0a820", s: "#ffd84a", t: "#fff2a0",
    u: "#a8480f", v: "#d8691a", w: "#f59030", x: "#ffc27a",
    y: "#a8325c", z: "#e0609a", A: "#f89cc0", B: "#ffd6e6",
    C: "#4a2a7a", D: "#7a4ec0", E: "#a888ea", F: "#dcc8ff",
    G: "#4a2a18", H: "#7a4526", I: "#b07a44", J: "#e8be88",
    L: "#3f4457", M: "#646b82", N: "#9aa3ba", O: "#d2d9e8", W: "#ffffff",
    T: "#b9ab8e", U: "#d9cdb0", V: "#eee4c8", X: "#fffdf4",
    "!": "#2f8f8c", "#": "#5cc2b4", "$": "#9fe6da", "%": "#e0fff9"
  };
  const g = new Array(S * S).fill("");
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(S - 1, Math.ceil(f)); y++) {
      for (let x = Math.max(0, Math.floor(a)); x <= Math.min(S - 1, Math.ceil(e)); x++) {
        const dx = x + 0.5 - OX - TX, dy = y + 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) { shape(x, y, x + w, y + h, typeof c === "function" ? c : () => c, over); }
  // 暗→明の文字列を、左(上)が明るい筒の陰影として引く
  function prof(a, b, r) {
    const n = r.length;
    return t => {
      const v = 1 - Math.abs((t - a) / Math.max(1, b - a) - 0.3) * 1.4;
      return r[clamp(Math.floor(v * n), 0, n - 1)];
    };
  }
  function sx(a, b, r) { const f = prof(a, b, r); return lx => f(lx); }
  function sy(a, b, r) { const f = prof(a, b, r); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(nx, ny, lx, ly);
      if (c.length === 1) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px + py < 0) { px = -px; py = -py; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / (L * L), 0, 1);
      const cx = x0 + t * dx - lx, cy = y0 + t * dy - ly, r = r0 + (r1 - r0) * t;
      if (cx * cx + cy * cy > r * r) return null;
      if (typeof c === "function") return c(t, -(cx * px + cy * py) / r, lx, ly);
      if (c.length === 1) return c;
      const o = -(cx * px + cy * py) / r;
      return c[clamp(Math.floor((1 - o) * 0.5 * c.length), 0, c.length - 1)];
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, 0.55, 0.55, c, over); }
  function poly(p, c, over) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  function dot(x, y, c) {
    const q = tp(x + 0.5, y + 0.5);
    const X = Math.floor(q[0]), Y = Math.floor(q[1]);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  const scene = function (p) {
    const th = p * Math.PI * 2, pull = Math.round(env(p, .1, .3, .5, .7)), sp = env(p, .62, .68, .72, .8);
    const bf = (lx, ly) => "efgh"[clamp(Math.floor((0.95 - (ly - 4) / 16 - lx / 90) * 4), 0, 3)];
    poly([[9, 4], [17, 12], [17, 14], [9, 14]], bf);
    ell(8.5, 10.5, 6.5, 6.5, (nx, ny, lx, ly) => bf(lx, ly));
    rect(2, 13, 15, 6, bf);
    rect(3, 18, 14, 1, "e");
    ell(8.5, 10.5, 4.6, 4.6, "jkl");
    ell(8.5, 10.5, 2, 2, "V");
    dot(8, 10, "M");
    for (let k = 0; k < 3; k++) {
      const a = th + k * 2.094;
      dot(Math.round(8 + 3.2 * Math.cos(a)), Math.round(10 + 3.2 * Math.sin(a)), "i");
    }
    ln(9, 5, 17, 11, "k");
    rect(17, 11, 2, 8, sx(17, 19, "MNO"));
    for (let j = 0; j < 4; j++) dot(19, 12 + j * 2, "O");
    rect(18, 10, 1 + pull, 1, "k");
    if (sp > 0.4) { dot(18, 14, "W"); dot(19, 13, "W"); }
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    xf(0, 0, 0, 0, 0);
    scene(f / N);
    flush();
    return canvas;
  };
})();
return tape_dispenser_8bit;
}
]);
