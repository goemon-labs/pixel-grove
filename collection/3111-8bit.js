window.pixelBatch("3111-8bit",[
function(){
const clear_folder_8bit = (() => {
  // クリアファイル　12fps・48コマ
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
    const s = Math.round(5 * env(p, .1, .35, .55, .8));
    shape(6, 3, 18, 21, (lx, ly) => {
      const u = 18 - lx, v = ly - 3;
      const inP = lx >= 8 && lx < 16 && ly >= 5 && ly < 19;
      if (s > 0 && u + v < s) return inP ? "X" : null;
      if (s > 0 && u < s && v < s) return (u + v - s) < 1.2 ? "i" : "j";
      if (inP) return (lx > 14 || ly > 17) ? "V" : "X";
      if (lx < 8) return lx < 7 ? "i" : "j";
      if (ly >= 19 || lx >= 16) return "j";
      return (Math.floor(lx - ly) + 64) % 6 < 1 ? "l" : "k";
    });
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
return clear_folder_8bit;
},
function(){
const daily_planner_8bit = (() => {
  // 手帳　12fps・48コマ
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
    const op = env(p, .1, .3, .5, .7), wd = 12 - Math.round(4 * op), dx = Math.round(1.2 * Math.sin(p * Math.PI * 2));
    rect(6, 4, 11, 13, (lx, ly) => (lx >= 15 && (Math.floor(ly) & 1) ? "U" : "V"));
    ln(11, 17, 11 + dx, 20, "c");
    dot(11 + dx, 20, "b");
    const R = 5 + wd;
    shape(5, 3, R, 18, (lx, ly) => {
      if (lx < 7) return lx < 6 ? "G" : "H";
      if (lx >= R - 1) return "H";
      const xi = Math.floor(lx), yi = Math.floor(ly);
      if (((xi === 8 || xi === R - 3) && yi > 4 && yi < 16 && yi % 2 === 0) || ((yi === 4 || yi === 16) && xi % 2 === 0 && xi > 8 && xi < R - 3)) return "J";
      return ly < 9 && lx < 10 ? "J" : "I";
    });
    rect(R - 5, 9, 6, 3, "H");
    rect(R - 4, 10, 2, 1, "s");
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
return daily_planner_8bit;
},
function(){
const memo_pad_8bit = (() => {
  // メモ帳　12fps・48コマ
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
    const s = Math.round(7 * env(p, .1, .4, .55, .8));
    rect(3, 18, 16, 2, (lx, ly) => ((Math.floor(ly) & 1) ? "t" : "s"));
    shape(3, 6, 19, 18, (lx, ly) => {
      const u = 19 - lx, v = 18 - ly;
      if (s > 0 && u + v < s) return "r";
      if (s > 0 && u <= s && v <= s && u + v >= s) return (u + v - s) < 1.2 ? "q" : "X";
      const d = (lx - 3) / 15 + (ly - 6) / 11;
      return d < 0.7 ? "t" : "s";
    });
    rect(3, 3, 16, 3, sy(3, 6, "fgh"));
    rect(5, 4, 12, 1, "h", "fg");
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
return memo_pad_8bit;
},
function(){
const vocab_cards_8bit = (() => {
  // 単語帳　12fps・48コマ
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
    const e = env(p, .1, .35, .5, .75), e2 = env(p, .16, .4, .52, .78);
    const card = (x, y, c) => {
      rect(x, y, 12, 8, c || "X");
      rect(x, y + 7, 12, 1, "U");
      rect(x + 11, y, 1, 8, "U");
      rect(x + 3, y + 2, 7, 1, "k");
      rect(x + 3, y + 5, 7, 1, "k");
    };
    rect(5, 11, 14, 8, sy(11, 19, "mno"));
    rect(5, 18, 14, 1, "m");
    card(7, 9, "V");
    card(6, 8);
    xf(-0.1 * e2, 8, 13, 0, 0);
    card(6, 7);
    xf(-0.3 * e, 8, 13, 0, 0);
    card(6, 6);
    xf(0, 0, 0, 0, 0);
    shape(3, 8, 13, 18, (lx, ly) => {
      const dx = lx - 8, dy = ly - 12.5, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 4.3 || d < 3.2) return null;
      const v = (-dx - dy) / (d * 1.414 + 0.001);
      return v > 0.5 ? "W" : v > 0 ? "O" : v > -0.5 ? "M" : "L";
    });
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
return vocab_cards_8bit;
},
function(){
const letter_set_8bit = (() => {
  // レターセット　12fps・48コマ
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
    const ru = Math.round(3 * env(p, .12, .3, .55, .78));
    rect(3, 9, 17, 11, "U");
    poly([[3, 9], [20, 9], [11.5, 3]], "V");
    ln(3, 9, 11, 3, "X");
    ln(19, 9, 12, 3, "X");
    rect(6, 7 - ru, 12, 12, (lx, ly) => (lx < 7.9 ? "A" : "B"));
    dot(11, 9 - ru, "z"); dot(12, 9 - ru, "z"); dot(11, 10 - ru, "z"); dot(12, 10 - ru, "z");
    poly([[3, 9], [11.5, 14.5], [20, 9], [20, 20], [3, 20]], sy(9, 20, "UVX"));
    ln(3, 19, 10, 14, "T");
    ln(19, 19, 12, 14, "T");
    ln(3, 9, 10, 14, "U");
    ln(19, 9, 12, 14, "U");
    rect(4, 19, 15, 1, "T");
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
return letter_set_8bit;
},
function(){
const wax_seal_8bit = (() => {
  // シーリングスタンプ　12fps・48コマ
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
    const d = Math.round(2 * env(p, .08, .22, .34, .5)), q = env(p, .56, .66, .72, .9);
    ell(12, 17, 8, 2.6, "b");
    ell(12, 16.5, 7, 1.8, "c");
    ell(12, 16.7, 4, 1.2, "b");
    rect(11, 16, 2, 1, "d");
    dot(6, 16, "d");
    if (q > 0.3) { dot(7, 15, "B"); dot(8, 15, "d"); dot(6, 16, "B"); }
    ell(12, 5.5 + d, 4, 2.5, "GHIJ");
    rect(11, 8 + d, 2, 2, sx(11, 13, "HI"));
    rect(9, 10 + d, 6, 3, sx(9, 15, "qrs"));
    rect(8, 13 + d, 8, 1, sx(8, 16, "qrs"));
    rect(8, 14 + d, 8, 1, "q");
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
return wax_seal_8bit;
},
function(){
const paper_knife_8bit = (() => {
  // ペーパーナイフ　12fps・48コマ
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
    const sl = Math.round(1.5 * env(p, .1, .35, .55, .8)), gp = (p - 0.3) / 0.45, a = -0.62;
    xf(a, 11.5, 12.5, 0.5 + sl * Math.cos(a), -0.5 + sl * Math.sin(a));
    shape(3, 10, 9, 15, (lx, ly) => ((lx < 4 && (ly < 11 || ly >= 14)) ? null : sy(10, 15, "HIJ")(lx, ly)));
    rect(9, 9, 1, 7, "s");
    poly([[10, 10], [16, 10], [20, 12.5], [16, 15], [10, 15]], (lx, ly) => (ly < 11 ? "O" : ly < 12 ? "W" : ly < 14 ? "N" : "M"));
    if (gp > 0 && gp < 1) rect(Math.round(10 + 9 * gp), 10, 2, 5, "W", "ONM");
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
return paper_knife_8bit;
},
function(){
const hanko_seal_8bit = (() => {
  // 印鑑　12fps・48コマ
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
    const d = Math.round(2 * env(p, .1, .2, .3, .45)), y0 = 3 + d;
    ell(12, y0 + 1.5, 4, 1.6, "wx");
    rect(8, y0 + 1, 8, 13, sx(8, 16, "uvwx"));
    rect(8, y0 + 4, 8, 1, "u");
    rect(8, y0 + 8, 8, 1, "u");
    rect(9, y0 + 5, 1, 2, "x");
    shape(8, y0 + 10, 16, y0 + 15, (lx, ly) => {
      const nx = (lx - 12) / 4, bot = y0 + 13 + 1.4 * Math.sqrt(Math.max(0, 1 - nx * nx));
      if (ly > bot) return null;
      if (ly < y0 + 11 + (Math.floor(lx) % 3 === 0 ? 0 : 1)) return sx(8, 16, "uvwx")(lx);
      return ly < y0 + 12.6 ? "c" : "b";
    });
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
return hanko_seal_8bit;
},
function(){
const book_clip_8bit = (() => {
  // ブッククリップ　12fps・48コマ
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
    const op = env(p, .1, .25, .5, .65), d = Math.round(2 * op), ph = 0.17 * op;
    rect(8, 7, 8, 9, "$");
    ln(9, 8 + d, 14, 10 + d, "M");
    ln(14, 10 + d, 9, 12 + d, "M");
    ln(9, 12 + d, 14, 14 + d, "M");
    xf(ph, 7, 7, 0, 0);
    rect(5, 6, 3, 13, sx(5, 8, "!#$"));
    rect(5, 16, 7, 3, sy(16, 19, "!#$"));
    rect(6, 8, 1, 6, "%");
    xf(-ph, 17, 7, 0, 0);
    rect(16, 6, 3, 13, sx(16, 19, "!#$"));
    rect(12, 16, 7, 3, sy(16, 19, "!#$"));
    rect(17, 8, 1, 6, "%");
    xf(0, 0, 0, 0, 0);
    rect(7, 3 + d, 10, 4, sy(3 + d, 7 + d, "!#$"));
    rect(8, 4 + d, 8, 1, "%");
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
return book_clip_8bit;
},
function(){
const pen_stand_8bit = (() => {
  // ペン立て　12fps・48コマ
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
    const th = p * Math.PI * 2, s = 0.5 + 0.5 * Math.sin(th), hx = 4 + 15 * p;
    const pen = (px, ang, body, lead) => {
      xf(ang, px + 1.5, 13, 0, 0);
      rect(px, 6, 3, 8, sx(px, px + 3, body));
      poly([[px + 1.5, 3], [px, 6], [px + 3, 6]], (lx, ly) => (ly < 4.6 ? lead : "J"));
    };
    ell(12, 12, 6.5, 2, "NOW");
    ell(12, 12, 5.5, 1.2, "M");
    pen(5, -0.22 + 0.12 * s, "bcd", "b");
    pen(11, 0.04 * Math.sin(th + 1), "fgh", "f");
    pen(16, 0.22 - 0.12 * s, "rst", "9");
    xf(0, 0, 0, 0, 0);
    shape(5, 12, 19, 21, (lx, ly) => {
      const nx = (lx - 12) / 6.5;
      if (Math.abs(nx) > 1) return null;
      if (ly < 12 + 2 * Math.sqrt(1 - nx * nx) - 0.5) return null;
      if (ly >= 20 && Math.abs(nx) > 0.8) return null;
      if (ly < 14 && Math.abs(nx) > 0.97) return null;
      if (Math.abs(lx - hx) < 1 && ly > 14.5) return "W";
      if (ly >= 16 && ly < 18) return nx < -0.2 ? "g" : "f";
      return sx(5, 19, "MNOW")(lx);
    });
    rect(6, 12, 12, 1, "W", "NO");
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
return pen_stand_8bit;
}
]);
