window.pixelBatch("3121-8bit",[
function(){
const cutting_mat_8bit = (() => {
  // カッティングマット　12fps・48コマ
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
    const c = 4 + 32 * p;
    rect(2, 17, 13, 2, "m");
    shape(2, 5, 21, 17, (lx, ly) => {
      const xl = 8 - (ly - 5) * 0.5, u = lx - xl, v = ly - 5;
      if (u < 0 || u >= 13) return null;
      const gu = Math.floor(u), gv = Math.floor(v);
      const line = gu === 0 || gu === 12 || gv === 0 || gv === 11 || gu === 4 || gu === 8 || gv === 4 || gv === 8;
      const sh = Math.abs(lx + ly * 0.55 - c) < 2.5;
      if (line) return sh ? "W" : "O";
      return sh ? "o" : "n";
    });
    dot(8, 5, "W");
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
return cutting_mat_8bit;
},
function(){
const paper_trimmer_8bit = (() => {
  // 裁断機　12fps・48コマ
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
    const up = env(p, .08, .26, .38, .55);
    const ov = p > 0.55 && p < 0.7 ? -0.03 * Math.sin(Math.PI * (p - 0.55) / 0.15) : 0;
    const a = -0.24 + 0.24 * up + ov;
    rect(2, 16, 18, 3, sy(16, 19, "MNO"));
    poly([[5, 11], [17, 11], [19, 16], [3, 16]], (lx, ly) => {
      const xl = 5 - (ly - 11) * 0.4, u = lx - xl;
      if (Math.floor(ly) === 13 || Math.floor(u) % 4 === 3) return "U";
      return "X";
    });
    xf(a, 5, 10, 0, 0);
    rect(5, 9, 13, 2, sy(9, 11, "MNO"));
    rect(5, 11, 13, 1, "W");
    rect(17, 7, 3, 5, sx(17, 20, "bcd"));
    rect(18, 8, 1, 2, "d");
    ell(5, 10, 2, 2, "MNOW");
    dot(4, 9, "L");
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
return paper_trimmer_8bit;
},
function(){
const correction_fluid_8bit = (() => {
  // 修正液　12fps・48コマ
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
    const e = env(p, .12, .3, .6, .78), up = Math.round(2 * e);
    xf(0.18, 12, 14, 0, 0);
    shape(8, 12, 16, 20, (lx, ly) => ((ly >= 19 && (lx < 9 || lx >= 15)) ? null : sx(8, 16, "MNOW")(lx)));
    rect(8, 15, 8, 2, sx(8, 16, "fgh"));
    rect(10, 10, 4, 2, sx(10, 14, "MNO"));
    if (e > 0.2) {
      rect(11, 8, 2, 2, "O");
      dot(11, 8, "W"); dot(12, 8, "X");
    }
    poly([[8, 10 - up], [16, 10 - up], [13.5, 4 - up], [10.5, 4 - up]], sx(8, 16, "efgh"));
    rect(8, 9 - up, 8, 1, "e");
    rect(10, 5 - up, 1, 3, "h");
    if (e > 0.5) dot(15, 6 - up, "h");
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
return correction_fluid_8bit;
},
function(){
const kneaded_eraser_8bit = (() => {
  // 練り消しゴム　12fps・48コマ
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
    const s = env(p, .1, .35, .55, .8), hw = 7 + 2.2 * s;
    const hh = u => 7 - s * 2.6 * (1 - u * u) + s * 0.6 * u * u;
    shape(2, 4, 22, 20, (lx, ly) => {
      const u = (lx - 12) / hw;
      if (Math.abs(u) > 1) return null;
      const v = (ly - 12) / hh(u);
      const d = Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4);
      if (d >= 1) return null;
      const w = -0.4 * u - 0.5 * v + 0.75 * Math.sqrt(1 - d);
      return "MNOW"[clamp(Math.floor(w * 4), 0, 3)];
    });
    const DM = [[-.5, -.3], [.35, .4], [.1, -.5], [-.25, .45], [.6, -.1]];
    for (const q of DM) {
      const x = Math.round(12 + q[0] * hw), y = Math.round(12 + q[1] * hh(q[0]));
      dot(x, y, "M"); dot(x - 1, y - 1, "W");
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
return kneaded_eraser_8bit;
},
function(){
const crank_sharpener_8bit = (() => {
  // 卓上鉛筆削り　12fps・48コマ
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
    const th = p * Math.PI * 2, jy = Math.sin(th * 2) > 0.6 ? 1 : 0;
    xf(0, 0, 0, 0, jy);
    rect(4, 15, 15, 5, sy(15, 20, "jkl"));
    rect(3, 20, 17, 1, "M");
    rect(6, 18, 3, 1, "J"); rect(9, 17, 2, 1, "I"); rect(11, 19, 3, 1, "J"); rect(14, 18, 3, 1, "I");
    shape(3, 4, 21, 15, (lx, ly) => (((lx < 4 || lx >= 20) && (ly < 5 || ly >= 14)) ? null : (ly < 5 ? "d" : ly >= 13 ? "a" : ly < 7 ? "c" : "b")));
    rect(3, 7, 1, 6, "c");
    ell(8, 9.5, 3, 3, "0");
    rect(6, 7, 3, 1, "M"); rect(5, 8, 1, 2, "M");
    const kx = Math.round(15 + 3.4 * Math.cos(th)), ky = Math.round(9.5 + 3.4 * Math.sin(th));
    seg(15, 9.5, kx + 0.5, ky, 1, 1, "MNO");
    ell(15, 9.5, 1.7, 1.7, "MNO");
    ell(kx + 0.5, ky, 1.7, 1.7, "LMNO");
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
return crank_sharpener_8bit;
},
function(){
const wooden_clipboard_8bit = (() => {
  // 木製バインダー　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;

    const a = Math.max(0, Math.sin(ph));
    const op = a > 0.4 ? 1 : 0, fl = a > 0.75 ? 1 : 0;
    // 温かみのある木のボード
    rect(4, 6, 14, 14, (x, y) => (x === 4 ? "e" : x === 17 || y === 19 ? "b" : x === 5 ? "f" : (x * 3 + y * 2) % 7 === 0 ? "c" : "d"));
    rect(5, 18, 12, 1, "c");
    // 白い紙
    rect(6, 8 - op, 10 + fl, 10 + op, (x) => (x === 15 + fl ? "n" : "o"));
    rect(6, 17, 10 + fl, 1, "m");
    // 銀の大きなクリップ
    rect(7, 5, 8, 4, (x, y) => (y === 5 ? "k" : y === 8 ? "g" : "i"));
    const ly = 4 - op;
    rect(8, ly, 6, 3, (x, y) => (y === ly ? "k" : "j"));
    rect(10, ly + 1, 2, 1, "g");
    if (a > 0.75) star(16, 5, 1, "W");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_clipboard_8bit;
},
function(){
const staple_remover_8bit = (() => {
  // ホチキス針外し　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;

    const u = f / N;
    const o = u < 0.35 ? 1 : u < 0.47 ? 1 - ease((u - 0.35) / 0.12) : u < 0.58 ? 0 : ease((u - 0.58) / 0.3);
    const o2 = Math.round(o * 2);
    const yu = 7 - o2, yl = 12 + o2;
    // 下あご（手前の爪は上向き）
    rect(7, yl, 11, 2, (x, y) => (y === yl ? "k" : "i"));
    for (const x of [11, 15]) { rect(x, yl - 3, 1, 3, "j"); put(x, yl - 3, "k"); }
    // 上あご（爪は下向き）
    rect(7, yu, 11, 2, (x, y) => (y === yu ? "k" : "i"));
    for (const x of [13, 17]) { rect(x, yu + 2, 1, 3, "j"); put(x, yu + 4, "k"); }
    // 黒い丸い指当て
    ell(5.5, 10, 3.9, 5.6, ball("QRSTT"));
    put(4, 7, "T"); put(4, 8, "T");
    put(8, 10, "h");
    if (o2 === 0) star(18, 10, 1, "W");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return staple_remover_8bit;
},
function(){
const mini_whiteboard_8bit = (() => {
  // 卓上ホワイトボード　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;

    // 赤と黒のペン
    rect(5, 14, 5, 2, (x, y) => (y === 14 ? "s" : "r"));
    rect(10, 14, 2, 2, "i");
    rect(12, 14, 5, 2, (x, y) => (y === 14 ? "T" : "S"));
    rect(17, 14, 2, 2, "h");
    // 受け皿
    rect(3, 16, 16, 2, (x, y) => (y === 16 ? "k" : "h"));
    // 銀の細枠と白い板面
    rect(3, 4, 16, 10, (x, y) => (x === 3 || y === 4 ? "k" : x === 18 || y === 13 ? "h" : "j"));
    rect(4, 5, 14, 8, (x, y) => (y === 12 ? "j" : "k"));
    hl(5 + f / N * 28, 2, "W", "kj");
    hl(10 + f / N * 28, 1, "W", "kj");
    // ずれて戻る青い丸磁石
    const mx = 14 + Math.round(Math.sin(ph)), my = 8 + Math.round(Math.sin(ph + 1.2));
    ell(mx, my, 2.2, 2.2, ball("tuvx"));
    put(mx - 1, my - 1, "W");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mini_whiteboard_8bit;
},
function(){
const origami_paper_8bit = (() => {
  // 折り紙セット　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;

    const cols = [["t", "u", "v"], ["y", "z", "A"], ["C", "D", "E"], ["J", "L", "M"], ["q", "r", "s"]];
    const ang = [-0.5, -0.25, 0, 0.25, 0.5];
    for (let i = 0; i < 5; i++) {
      const a = ang[i] + 0.05 * Math.sin(ph + i * 0.9);
      const c = cols[i];
      rot(11, 18, a, 7, 9.5, 15, 17.5, (lx, ly) => (lx >= 14 || ly >= 16.5 ? c[0] : lx < 8 || ly < 10.5 ? c[2] : c[1]));
    }
    // 一番上の紙の角がそよ風で反り返る
    const s = Math.sin(ph);
    const k = 1 + (s > 0.3 ? 1 : 0);
    const a4 = ang[4] + 0.05 * Math.sin(ph + 3.6);
    const dx = 4, dy = -8.5 + 0;
    const cx = Math.floor(11 + dx * Math.cos(a4) - dy * Math.sin(a4));
    const cy = Math.floor(18 + dx * Math.sin(a4) + dy * Math.cos(a4));
    for (let j = 0; j < k; j++) for (let i = 0; i < k - j; i++) put(cx - i, cy + j, i + j === k - 1 ? "m" : "o");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return origami_paper_8bit;
},
function(){
const pastel_box_8bit = (() => {
  // パステルセット　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;

    const cs = ["r", "H", "I", "E", "B", "A", "X", "x", "v", "O", "P", "L"];
    // 木箱の本体と奥のふち
    rect(3, 6, 16, 12, "d");
    rect(3, 6, 16, 2, "e");
    rect(4, 7, 14, 8, "a");
    // 虹色のパステル12本
    for (let i = 0; i < 12; i++) rect(5 + i, 5, 1, 9, cs[i]);
    // 手前のふち
    rect(3, 13, 16, 5, (x, y) => (y === 13 ? "f" : y === 17 ? "c" : "d"));
    rect(4, 14, 14, 1, "e");
    // 光沢が左の赤から右の紫へ順に渡る
    const idx = Math.floor(f / N * 16) - 2;
    if (idx >= 0 && idx < 12) { put(5 + idx, 5, "W"); put(5 + idx, 6, "k"); }
    if (idx >= 1 && idx < 13) put(4 + idx, 5, "k");

  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pastel_box_8bit;
}
]);
