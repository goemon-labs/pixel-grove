window.pixelBatch("5791-16bit",[
function(){
const trunk_table_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const gap = R(3 + Math.sin(ph) * 1.5);
    // legs
    for (const [x, y] of [[15, 46], [49, 46]]) part(() => { poly([[x, y], [x + 4, y], [x + 3, 56], [x + 1, 56]], "2"); });
    for (const [x, s] of [[7, -1], [56, 1]]) {
      part(() => { poly([[x, 49], [x + 5, 49], [x + 4 + s, 62], [x + 1 + s, 62]], (X) => X < x + 2 ? "4" : "2"); });
      part(() => { rect(x + s, 60, 5, 3, "n"); });
    }
    // trunk body
    part(() => {
      box(6, 34, 56, 19, "1233");
      for (let y = 39; y < 52; y += 5) for (let x = 8; x < 60; x += 2) if ((x * 3 + y) % 7 < 4) px(x, y, "2");
    });
    // glowing inside
    part(() => { rect(8, 34 - gap, 52, gap, "o"); rect(10, 34 - gap, 48, 1, "p"); if (gap > 2) rect(14, 33, 40, 1, "n"); });
    // lid
    const ly = 34 - gap;
    part(() => {
      poly([[10, ly - 12], [58, ly - 12], [62, ly - 8], [62, ly], [6, ly], [6, ly - 8]], (x, y) => {
        if (y < ly - 10) return "5";
        if (y > ly - 3) return "2";
        return (x * 3 + y * 5) % 13 < 2 ? "4" : "3";
      });
    });
    // leather straps and rivets
    for (const x of [16, 47]) {
      part(() => { box(x, ly - 12, 5, 12, "12a22"); });
      part(() => { box(x, 34, 5, 19, "11222"); });
      part(() => { box(x - 1, 36, 7, 5, GOLD); rect(x + 1, 38, 3, 1, "1"); });
    }
    for (let x = 9; x < 61; x += 5) { px(x, ly - 2, "p"); px(x + 1, ly - 2, "m"); px(x, 50, "o"); px(x + 1, 50, "1"); }
    // metal corners
    for (const [x, y] of [[6, 34], [57, 34], [6, 48], [57, 48], [6, ly - 8], [57, ly - 5]]) part(() => { box(x, y, 5, 5, GOLD); px(x + 2, y + 2, "1"); });
    // latch
    part(() => { box(30, ly - 3, 8, 6, GOLD); });
    part(() => { box(31, 34, 6, 6, GOLD); ell(34, 36, 1, 1.5, "K"); });
    // travel stickers
    part(() => { ell(27, 44, 4.5, 4.5, "NOPQ"); poly([[24, 46], [27, 41], [30, 46]], "v"); });
    part(() => { rect(36, 41, 9, 7, "c"); rect(37, 43, 7, 1, "v"); ell(40, 46, 1.2, 1.2, "o"); });
    // stars spilling out
    const star = (x, y, r, c) => {
      part(() => {
        const p = [];
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? r * 0.35 : r;
          p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
        }
        poly(p, c); px(x, y, "W"); px(x, y - 1, c); px(x, y + 1, c); px(x - 1, y, c); px(x + 1, y, c);
      });
    };
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 48 / 5) % N) / N;
      const s = k % 2 ? 1 : -1;
      const x = 34 + s * (4 + u * (14 + k * 2.5));
      const y = ly - 8 - Math.sin(u * Math.PI * 0.75) * 15 + (k % 3) * 2;
      const r = u < 0.15 ? 2.5 : u > 0.8 ? 2.5 : 4;
      star(R(x), R(y), r, ["o", "p", "P", "r", "J"][k]);
    }
    spark(12, 30 - gap, f % 16 < 8 ? 2 : 1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return trunk_table_16bit;
},
function(){
const basil_seed_drink_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    // bottle outline
    const bottle = [[28, 11], [40, 11], [40, 19], [49, 28], [50, 32], [50, 59], [47, 63], [21, 63], [18, 59], [18, 32], [19, 28], [28, 19]];
    part(() => { poly(bottle, (x, y) => x < 22 ? "W" : x > 46 ? "9" : "0"); });
    // juice
    shape(20, 22, 48, 61, (x, y) => {
      if (!g[y * S + x] || x < 20 || x > 48 || y > 61) return null;
      if (y < 24 + R(Math.sin(x * 0.35 + ph * 2) * 0.8)) return null;
      if (y < 26) return "p";
      if (x < 23) return "p";
      if (x > 44) return y > 50 ? "A" : "B";
      if (y > 54) return "B";
      return (x + y) % 2 && y > 48 ? "B" : "o";
    });
    // floating seeds with jelly coat
    for (let k = 0; k < 30; k++) {
      const h = 32;
      const base = (k * 23) % h;
      const y = 27 + ((base - f * h / N * (k % 4 === 0 ? 2 : 1)) % h + h) % h;
      const x = R(23 + (k * 11) % 23 + Math.sin(ph * 2 + k) * 1.5);
      px(x - 1, y, "v"); px(x + 2, y, "u"); px(x, y - 1, "v"); px(x + 1, y - 1, "v");
      px(x - 1, y + 1, "u"); px(x + 2, y + 1, "t"); px(x, y + 2, "t"); px(x + 1, y + 2, "t");
      rect(x, y, 2, 2, "K"); px(x, y, "L");
    }
    // glass highlights
    for (let y = 31; y < 56; y++) { px(21, y, "W"); if (y > 33 && y < 46) px(22, y, "W"); }
    line(24, 26, 29, 21, "W");
    // neck label band
    part(() => { rect(27, 14, 15, 4, "H"); rect(28, 15, 13, 1, "J"); });
    // cap
    part(() => {
      cyl(26, 5, 17, 7, "FGHIJ");
      for (let x = 28; x < 42; x += 3) rect(x, 7, 1, 5, "G");
    });
    // label
    part(() => {
      poly([[18, 46], [34, 49], [50, 46], [50, 55], [34, 58], [18, 55]], (x) => x < 23 ? "W" : x > 44 ? "t" : "v");
    });
    // basil leaves on the label
    part(() => { ell(29, 53, 5, 2.6, "FGHIJ"); ell(39, 53, 5, 2.6, "FGHIJ"); ell(34, 51, 2.6, 3.4, "GHIJ"); });
    line(26, 53, 32, 53, "J"); line(36, 53, 42, 53, "J");
    if (f % 24 < 12) spark(45, 34, f % 24 < 6 ? 2 : 3, "p");
    // small fizz above bottle
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      spark(k ? 52 : 14, R(30 - u * 16), u < 0.5 ? 2 : 1, "o");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return basil_seed_drink_16bit;
},
function(){
const finger_trap_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const half = 8 + pull * 4;
    const rad = 10 - pull * 4;
    const cy = 33;
    // hands with index fingers reaching into the tube
    for (const s of [-1, 1]) {
      const fist = 34 + s * (half + 11);
      const end = 34 + s * (half - 2);
      part(() => { cyl(fist + s * 2 - 3, 46, 8, 14, s < 0 ? BLUE : GREEN); rect(fist + s * 2 - 3, 46, 8, 2, s < 0 ? "Q" : "J"); });
      part(() => { ell(fist + s * 1, 40, 5.5, 8.5, SKIN); });
      part(() => {
        seg(end, cy, fist, cy + 1, 3.4, 4, "i");
        line(end, cy - 2, fist - s * 2, cy - 2, "j");
        line(end, cy + 2, fist - s * 3, cy + 3, "h");
      });
      for (let k = 0; k < 3; k++) {
        part(() => { seg(fist + s * 1, 40 + k * 3.6, fist - s * 3, 40 + k * 3.6, 2, 2, "i"); px(fist - s * 3, 40 + k * 3.6, "j"); });
      }
      line(fist - s * 1, cy - 2, fist - s * 1, cy + 2, "g");
    }
    // woven tube
    const L = R(34 - half), Rr = R(34 + half);
    part(() => {
      shape(L, cy - rad - 1, Rr, cy + rad + 1, (x, y) => {
        const v = (y - cy) / rad;
        if (Math.abs(v) > 1) return null;
        const wrap = Math.asin(v) / (Math.PI / 2) * rad * (1.25 - pull * 0.5);
        const stretch = 0.85 + pull * 0.4;
        const a = (x - 34) / stretch + wrap, b = (x - 34) / stretch - wrap;
        const ia = Math.floor(a / 5), ib = Math.floor(b / 5);
        const redTop = ((ia + ib) % 2 + 2) % 2 === 0;
        const across = redTop ? ((b % 5) + 5) % 5 : ((a % 5) + 5) % 5;
        const light = v < -0.45 ? 2 : v > 0.55 ? 0 : 1;
        if (across < 1) return redTop ? "a" : "m";
        const shine = across > 3.6 ? 1 : 0;
        return redTop ? "bcde"[Math.min(3, light + shine)] : "mnop"[Math.min(3, light + shine)];
      });
    });
    // end rims
    for (const x of [L - 1, Rr - 1]) part(() => { cyl(x, R(cy - rad), 3, R(rad * 2 + 1), "mnnop"); });
    // motion arrows
    const pulling = Math.sin(ph * 2) > 0;
    for (const s of [-1, 1]) {
      const x = 34 + s * 12, d = pulling ? s : -s;
      for (let k = 0; k < 4; k++) { gl(x + d * (3 - k), 14 - k, "z"); gl(x + d * (3 - k), 14 + k, "z"); }
      for (let k = -4; k <= 3; k++) { gl(x + d * k, 14, "A"); gl(x + d * k, 15, "z"); }
    }
    if (pull > 0.85) spark(34, R(cy - rad - 6), 3, "o");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return finger_trap_16bit;
},
function(){
const hurling_stick_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const t = f % N;
    let ang = -0.3, bx, by;
    const bounce = (u) => Math.abs(Math.sin(u * Math.PI));
    if (t < 24) {
      const h = bounce(t / 8);
      ang = -0.3 + (1 - h) * 0.07;
      bx = 49; by = 25 - h * 13;
    } else if (t < 32) {
      const u = (t - 24) / 8;
      ang = -0.3 - 0.75 * u;
      bx = 49; by = 25 - Math.sin(u * Math.PI / 2) * 15;
    } else if (t < 36) {
      const u = (t - 32) / 4;
      ang = -1.05 + 1.0 * u;
      bx = 49 + u * 2; by = 10 + u * 22;
    } else if (t < 42) {
      const u = (t - 36) / 6;
      ang = -0.05 - 0.55 * Math.sin(u * Math.PI / 2);
      bx = 51 + u * 6; by = 32 - u * 22;
    } else {
      const u = (t - 42) / 6;
      ang = -0.6 + 0.3 * u;
      bx = 49; by = 10 + u * u * 15;
    }
    const gx = 9, gy = 50;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (d, w) => [gx + ca * d - sa * w, gy + sa * d + ca * w];
    // grass tufts
    part(() => { ell(34, 60, 25, 2.5, "FGHI"); });
    for (let x = 12; x < 58; x += 5) part(() => { line(x, 60, x + R(Math.sin(f * TAU / N * 2 + x)), 56 - (x % 3), "I"); line(x + 2, 61, x + 3, 58, "H"); });
    // shaft and wide blade
    part(() => {
      poly([P(0, -2.4), P(20, -2.2), P(29, -4), P(37, -8), P(45, -8.5), P(49, -5), P(49, 2), P(45, 6), P(38, 6), P(30, 3), P(20, 2.2), P(0, 2.4)], (x, y) => {
        const w = -(x - gx) * sa + (y - gy) * ca;
        const d = (x - gx) * ca + (y - gy) * sa;
        if (w < -5.5) return "5";
        if (w > 3) return "3";
        return (R(w) + 20) % 4 === 0 && R(d) % 9 > 2 ? "3" : "4";
      });
    });
    // metal band on the blade
    part(() => { const a = P(43, -8), b = P(43, 5.5); seg(a[0], a[1], b[0], b[1], 1.4, 1.4, "9"); line(a[0], a[1], b[0], b[1], "0"); });
    // grip tape
    part(() => {
      const a = P(0, 0), b = P(13, 0);
      seg(a[0], a[1], b[0], b[1], 3.2, 3, "6");
      for (let d = 1; d < 13; d += 3) { const p = P(d, -3), q = P(d + 2, 3); line(p[0], p[1], q[0], q[1], "8"); }
    });
    part(() => { const a = P(-0.5, 0); ell(a[0], a[1], 3.6, 3.6, RED); });
    // hand
    const h = P(7, 0);
    part(() => { seg(h[0] - 1, h[1] + 2, h[0] - 2, h[1] + 8, 2.8, 3.4, "N"); });
    part(() => { ell(h[0], h[1], 3.8, 3.8, SKIN); });
    line(h[0] - 2, h[1], h[0] + 2, h[1] - 1, "g"); line(h[0] - 1, h[1] + 2, h[0] + 3, h[1] + 1, "g");
    // ball
    part(() => {
      ell(bx, by, 5, 5, "stuvW");
      const r = t * 0.8;
      for (let a = -1.2; a <= 1.2; a += 0.25) px(bx + Math.cos(r) * Math.cos(a) * 2.5 - Math.sin(r) * Math.sin(a) * 4, by + Math.sin(r) * Math.cos(a) * 2.5 + Math.cos(r) * Math.sin(a) * 4, "c");
    });
    if (t >= 34 && t < 38) spark(56, 34, 4, "o");
    if (t >= 36 && t < 42) for (let k = 1; k < 5; k++) gl(bx - k * 2, by + k * 4 + 2, k < 3 ? "W" : "Q");
    if (t >= 32 && t < 38) for (let a = -1.2; a < -0.1; a += 0.07) gl(gx + Math.cos(a) * 47, gy + Math.sin(a) * 47, "0");
    if (t < 24 && t % 8 < 2) { gl(40, 24, "p"); gl(38, 22, "p"); gl(55, 20, "p"); gl(57, 18, "p"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hurling_stick_16bit;
},
function(){
const tortilla_espanola_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    const cx = 31, cy = 31, rx = 23, ry = 12, H = 12;
    const a0 = 0.35, a1 = 1.35, am = (a0 + a1) / 2;
    const pt = (a, ox, oy, dz) => [cx + ox + Math.cos(a) * rx, cy + oy + Math.sin(a) * ry + (dz || 0)];
    // plate
    part(() => { ell(34, 48, 29, 14, "89000"); });
    part(() => { ell(34, 47, 25, 11.5, "90vvW"); });
    for (let a = 0; a < TAU; a += 0.21) px(34 + Math.cos(a) * 27, 48 + Math.sin(a) * 12.6, "O");
    const inWedge = (x, y, ox, oy) => {
      const a = Math.atan2((y - cy - oy) / ry, (x - cx - ox) / rx);
      return a > a0 && a < a1;
    };
    const face = (ox, oy, a) => {
      const c = [cx + ox, cy + oy], e = pt(a, ox, oy);
      part(() => {
        poly([c, e, [e[0], e[1] + H], [c[0], c[1] + H]], (x, y) => {
          const u = (x - c[0]) / (e[0] - c[0] || 1);
          const d = y - (c[1] + (e[1] - c[1]) * u);
          if (d < 1.5) return "n";
          if (d > H - 1.5) return "m";
          const layer = (d > 3 && d < 5) || (d > 7 && d < 9);
          if (layer && (x + Math.floor(d / 4) * 3) % 7 < 5) return d % 4 < 1 ? "v" : "u";
          if ((x * 5 + y * 3) % 19 === 0) return "H";
          return "o";
        });
      });
    };
    const body = (ox, oy, wedge) => {
      part(() => {
        shape(cx + ox - rx, cy + oy - ry, cx + ox + rx, cy + oy + ry + H, (x, y) => {
          const nx = (x - cx - ox) / rx;
          if (nx * nx > 1) return null;
          const top = cy + oy + Math.sqrt(1 - nx * nx) * ry;
          let hit = false;
          for (let d = 0; d <= H && !hit; d++) {
            const ny = (y - d - cy - oy) / ry;
            if (nx * nx + ny * ny <= 1 && inWedge(x, y - d, ox, oy) === wedge) hit = true;
          }
          const ny = (y - cy - oy) / ry;
          if (nx * nx + ny * ny <= 1 && inWedge(x, y, ox, oy) === wedge) return null;
          if (!hit || y < cy + oy) return null;
          if (y > top + H - 2) return "m";
          return nx < -0.5 ? "o" : nx > 0.5 ? "m" : "n";
        });
        shape(cx + ox - rx, cy + oy - ry, cx + ox + rx, cy + oy + ry, (x, y) => {
          const nx = (x - cx - ox) / rx, ny = (y - cy - oy) / ry, d = nx * nx + ny * ny;
          if (d > 1 || inWedge(x, y, ox, oy) !== wedge) return null;
          if (d > 0.8) return ny < 0 ? "o" : "n";
          const u = x - ox, v = y - oy;
          const spot = Math.sin(u * 0.55 + v * 0.3) + Math.sin(u * 0.21 - v * 0.8);
          if (spot > 1.3) return "n";
          if (spot > 1.6) return "3";
          return nx + ny < -0.3 ? "p" : "o";
        });
      });
    };
    // main omelette
    body(0, 0, false);
    face(0, 0, a0);
    face(0, 0, a1);
    // slice
    const d = 3 + pull * 7;
    const ox = R(Math.cos(am) * d), oy = R(Math.sin(am) * d * 0.75);
    body(ox, oy, true);
    face(ox, oy, a1);
    // parsley
    for (const [x, y] of [[22, 27], [33, 24], [18, 33]]) part(() => { ell(x, y, 2, 1.4, "HIJ"); px(x + 2, y - 1, "H"); });
    // steam
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const bx = 19 + k * 12, y0 = 22 - u * 12;
      const len = u < 0.2 ? u * 40 : u > 0.75 ? (1 - u) * 32 : 8;
      for (let j = 0; j < len; j++) {
        const x = bx + Math.sin((j + f) * 0.5 + k) * 1.8;
        gl(x, y0 - j, "0"); gl(x + 1, y0 - j, "9");
      }
    }
    // fork
    part(() => { seg(57, 55, 62, 40, 1.2, 1.8, "9"); });
    for (let k = -1; k <= 1; k++) part(() => { line(56 + k * 2, 61 + k, 57 + k * 2, 56 + k, "0"); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tortilla_espanola_16bit;
},
function(){
const andon_light_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const stage = Math.floor(f / 16);
    const t = f % 16;
    const on = [stage === 2 && t % 8 < 5, stage === 1, stage === 0 && t % 8 < 5];
    // base and pole
    part(() => { hcyl(18, 57, 33, 6, DARK); rect(21, 59, 2, 2, "9"); rect(46, 59, 2, 2, "9"); });
    part(() => { cyl(28, 52, 13, 5, METAL); });
    part(() => { cyl(31, 45, 7, 7, "67890"); });
    part(() => { cyl(22, 41, 25, 5, DARK); });
    const lamps = [[9, "abcde", "1aab2", "bdeeW"], [20, "mnnop", "112mm", "nopWW"], [31, "FGHIJ", "FFFGG", "HIJJW"]];
    lamps.forEach(([y, ramp, off, lit], k) => {
      part(() => {
        cyl(23, y, 23, 10, on[k] ? lit : off);
        for (let x = 25; x < 45; x += 3) rect(x, y + 1, 1, 8, on[k] ? ramp[3] : off[1]);
        rect(27, y + 1, 2, 8, on[k] ? "W" : ramp[3]);
      });
      if (k === 1 && on[1]) {
        const x = 23 + ((t * 3) % 23);
        for (let j = -2; j <= 2; j++) if (x + j >= 23 && x + j <= 45) rect(x + j, y, 1, 10, Math.abs(j) === 2 ? "o" : "W");
      }
      part(() => { cyl(22, y + 10, 25, 1, DARK); });
    });
    // cap
    part(() => { cyl(22, 7, 25, 3, DARK); });
    part(() => { ell(34, 7, 9, 3, METAL); });
    // glow rays
    lamps.forEach(([y, ramp], k) => {
      if (!on[k]) return;
      const cy = y + 4;
      if (k === 1) {
        const a = t * TAU / 16;
        const len = R(Math.abs(Math.cos(a)) * 8) + 5;
        const s = Math.cos(a) >= 0 ? 1 : -1;
        for (let j = 0; j < len; j++) {
          const x = 34 + s * (15 + j), w = 1 + Math.floor(j / 4);
          gl(x, cy, "p");
          gl(x, cy - w, "o"); gl(x, cy + w, "o");
        }
        for (let j = 0; j < 4; j++) gl(34 - s * (15 + j), cy, "o");
      } else {
        const c = ramp[3], e = 14 + (t % 4 < 2 ? 1 : 0);
        for (const s of [-1, 1]) {
          for (let j = 0; j < 6; j++) { gl(34 + s * (e + j), cy, c); }
          for (let j = 0; j < 4; j++) { gl(34 + s * (e + j), cy - 4 - R(j * 0.7), c); gl(34 + s * (e + j), cy + 4 + R(j * 0.7), c); }
        }
      }
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return andon_light_16bit;
},
function(){
const night_funfair_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    // night sky
    part(() => {
      shape(5, 5, 62, 62, (x, y) => {
        const dx = Math.max(0, 15 - x, x - 52), dy = Math.max(0, 15 - y, y - 52);
        if (dx * dx + dy * dy > 101) return null;
        if (y < 24) return "M";
        if (y < 26) return (x + y) % 2 ? "M" : "R";
        if (y < 44) return "R";
        if (y < 46) return (x + y) % 2 ? "R" : "T";
        return "T";
      });
    });
    for (const [x, y, k] of [[10, 13, 0], [18, 7, 3], [30, 9, 1], [55, 11, 2], [58, 27, 4], [8, 28, 5], [46, 6, 6], [28, 19, 7]]) {
      const v = (Math.floor(f / 4) + k) % 6;
      px(x, y, v < 2 ? "W" : "9");
      if (v === 0) { px(x - 1, y, "8"); px(x + 1, y, "8"); px(x, y - 1, "8"); px(x, y + 1, "8"); }
    }
    ell(52, 14, 4.5, 4.5, "p"); ell(50, 12, 4, 4, "M");
    // ferris wheel silhouette
    const wx = 20, wy = 28, wr = 13;
    line(wx, wy, wx - 9, 53, "L"); line(wx, wy, wx + 9, 53, "L"); line(wx + 1, wy, wx - 8, 53, "L"); line(wx - 1, wy, wx + 8, 53, "L");
    for (let a = 0; a < TAU; a += 0.04) px(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, "l");
    for (let k = 0; k < 8; k++) {
      const a = ph / 4 * 1 + k * TAU / 8;
      const x = R(wx + Math.cos(a) * wr), y = R(wy + Math.sin(a) * wr);
      line(wx, wy, x, y, "L");
      rect(x - 2, y, 5, 3, "k"); rect(x - 1, y - 1, 3, 1, "k");
      px(x, y + 1, (k + Math.floor(f / 4)) % 2 === 0 ? "p" : "n");
    }
    ell(wx, wy, 2, 2, "o");
    // tent
    part(() => {
      shape(25, 41, 59, 55, (x, y) => {
        if (x < 28 || x > 56) return null;
        const s = Math.floor((x - 28) / 4) % 2;
        return s ? (x > 48 ? "t" : "u") : (x > 48 ? "a" : "c");
      });
      poly([[38, 55], [42, 45], [46, 55]], "K");
      poly([[40, 55], [42, 49], [44, 55]], "n");
    });
    part(() => {
      poly([[42, 23], [59, 41], [25, 41]], (x, y) => {
        const u = (x - 42) / (y - 22);
        const s = Math.floor((u + 1.2) * 3.2) % 2;
        return s ? (u > 0.35 ? "t" : "v") : (u > 0.35 ? "b" : "d");
      });
      for (let x = 25; x <= 58; x += 4) poly([[x, 41], [x + 4, 41], [x + 2, 44]], (x % 8) === 1 ? "d" : "o");
    });
    part(() => { rect(42, 17, 1, 6, "9"); });
    part(() => { const w = R(Math.sin(ph * 4)); poly([[43, 17], [50, 19 + w], [43, 22]], "o"); });
    // bulbs light in sequence
    const bulbs = [];
    for (let k = 0; k <= 8; k++) { bulbs.push([42 - k * 2.1, 23 + k * 2.25]); bulbs.push([42 + k * 2.1, 23 + k * 2.25]); }
    for (let x = 7; x <= 27; x += 5) bulbs.push([x, 46 + R(Math.sin((x - 7) / 20 * Math.PI) * 4)]);
    for (let x = 7; x <= 27; x++) px(x, 45 + R(Math.sin((x - 7) / 20 * Math.PI) * 4), "K");
    bulbs.forEach((b, k) => {
      const on = (Math.floor(b[1] / 3) + Math.floor(f / 3)) % 4;
      const c = ["p", "o", "r", "P"][k % 4];
      px(b[0], b[1], on === 0 ? "W" : on === 1 ? c : "m");
      if (on === 0) { px(b[0] + 1, b[1], c); px(b[0], b[1] + 1, c); }
    });
    // ground and fence
    part(() => {
      shape(6, 55, 61, 61, (x, y) => y > 58 && (x < 10 || x > 57) ? null : y === 55 ? "L" : (x * 3 + y) % 9 === 0 ? "L" : "k");
    });
    for (let x = 8; x < 36; x += 4) { rect(x, 53, 1, 5, "s"); }
    rect(8, 54, 25, 1, "s");
    // red balloon rising
    const u = f / N;
    const bx = R(12 + Math.sin(ph * 2) * 3 + u * 6), by = R(50 - u * 40);
    for (let j = 0; j < 8; j++) px(bx + R(Math.sin(j * 0.9 + ph * 4)), by + 5 + j, "9");
    part(() => { ell(bx, by, 4, 5, "abcde"); px(bx, by + 5, "c"); });
    px(bx - 2, by - 2, "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return night_funfair_16bit;
},
function(){
const swing_axe_hall_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const th = 0.6 * Math.sin(ph + 0.5);
    const ox = 34, oy = 8;
    const P = (d, w) => [ox + Math.sin(th) * d + Math.cos(th) * w, oy + Math.cos(th) * d - Math.sin(th) * w];
    // side pillars and beam
    for (const x of [5, 55]) {
      part(() => { box(x, 8, 8, 47, "66788"); for (let y = 16; y < 52; y += 8) { rect(x + 1, y, 6, 1, "6"); rect(x + (y % 16 ? 3 : 5), y - 7, 1, 7, "6"); } });
    }
    part(() => { box(5, 4, 58, 7, "66788"); for (let x = 14; x < 60; x += 10) rect(x, 5, 1, 5, "6"); });
    // torches on pillars
    for (const x of [9, 59]) {
      part(() => { rect(x - 2, 27, 4, 5, "2"); });
      const h = 5 + ((Math.floor(f / 3) + x) % 3);
      part(() => { poly([[x - 3, 26], [x, 26 - h], [x + 3, 26]], "z"); ell(x, 25, 2.5, 2.5, "Ao"); px(x, 24, "p"); });
    }
    // stone walkway
    part(() => {
      poly([[10, 49], [58, 49], [62, 56], [6, 56]], (x, y) => y < 50 ? "9" : (y === 53 || (x + (y > 53 ? 5 : 0)) % 11 === 0) ? "7" : "8");
    });
    part(() => {
      shape(6, 56, 62, 62, (x, y) => (y === 59 || (x + (y > 59 ? 6 : 0)) % 12 === 0) ? "6" : y > 60 ? "6" : "7");
    });
    line(30, 50, 33, 52, "6"); line(33, 52, 32, 55, "6");
    // moving shadow
    ell(R(34 + Math.sin(th) * 22), 52, R(11 - Math.abs(th) * 3), 2, "6");
    // shaft
    const a = P(0, 0), b = P(25, 0);
    part(() => {
      seg(a[0], a[1], b[0], b[1], 1.6, 1.6, "3");
      for (let d = 6; d < 24; d += 7) { const p = P(d, -1.5), q = P(d, 1.5); line(p[0], p[1], q[0], q[1], "8"); }
    });
    // half moon blade
    const outline = [];
    for (let k = 0; k <= 16; k++) {
      const s = -1 + k / 8;
      outline.push(P(25 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85)), s * 13));
    }
    for (let k = 16; k >= 0; k--) {
      const s = -1 + k / 8;
      outline.push(P(23 + 4 * s * s, s * 13));
    }
    part(() => {
      poly(outline, (x, y) => {
        const d = (x - ox) * Math.sin(th) + (y - oy) * Math.cos(th);
        const w = (x - ox) * Math.cos(th) - (y - oy) * Math.sin(th);
        const s = w / 13, edge = 25 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85));
        if (edge - d < 2) return "0";
        if (edge - d < 4) return "9";
        return w < -4 ? "8" : w > 5 ? "6" : "7";
      });
    });
    part(() => { const c = P(25, 0); ell(c[0], c[1], 3.4, 3.4, GOLD); });
    part(() => { ell(ox, oy, 4, 4, METAL); px(ox, oy, "K"); });
    // edge glint
    const s = ((f % 16) / 16) * 1.8 - 0.9;
    const gp = P(24 + 11 * Math.sqrt(1 - s * s * 0.85), s * 13);
    if (f % 16 < 11) spark(R(gp[0]), R(gp[1]), f % 16 > 3 && f % 16 < 8 ? 3 : 1, "Q");
    // swoosh
    const v = Math.cos(ph + 0.5);
    if (Math.abs(v) > 0.6) {
      const dir = v > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const r = 27 + k * 3;
        for (let j = 0.3; j < 0.62; j += 0.025) {
          const q = th + dir * j;
          const x = ox + Math.sin(q) * r, y = oy + Math.cos(q) * r;
          if (x > 13 && x < 55 && y < 48) gl(x, y, k === 1 ? "0" : "9");
        }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return swing_axe_hall_16bit;
},
function(){
const tabletop_fountain_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const bowl = (cx, cy, rx, ry, h) => {
      part(() => {
        poly([[cx - rx, cy], [cx + rx, cy], [cx + rx * 0.7, cy + h], [cx - rx * 0.7, cy + h]], (x) => x < cx - rx * 0.4 ? "8" : x > cx + rx * 0.45 ? "6" : "7");
        ell(cx, cy, rx, ry, "89900");
      });
      part(() => { ell(cx, cy + 0.5, rx - 3, ry - 1.5, "O"); ell(cx + 2, cy + 1, rx - 7, Math.max(1, ry - 3), "N"); });
      for (let k = 0; k < 2; k++) {
        const u = ((f + k * 12) % 24) / 24;
        const a = 2 + u * (rx - 6), b = 0.5 + u * (ry - 2.5);
        for (let q = 0; q < TAU; q += 0.12) if (Math.sin(q * 3 + k) > -0.4) px(cx + Math.cos(q) * a, cy + 0.5 + Math.sin(q) * b, u < 0.5 ? "Q" : "P");
      }
    };
    const fall = (x, y0, y1, w) => {
      part(() => {
        for (let y = y0; y <= y1; y++) for (let k = 0; k < w; k++) {
          const s = ((y - f * 2 + k * 5) % 8 + 8) % 8;
          px(x + k, y, s < 3 ? "W" : s < 5 ? "Q" : "P");
        }
      });
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 4) % 12) / 12;
        gl(x + 1 + (k - 1.5) * (1 + u * 4), y1 - Math.sin(u * Math.PI) * 3, "W");
      }
    };
    // wooden tray
    part(() => { hcyl(8, 58, 52, 5, WOOD); });
    bowl(34, 49, 29, 8, 9);
    // stone column
    part(() => { cyl(30, 34, 9, 14, "678"); });
    fall(17, 36, 49, 3);
    bowl(25, 34, 17, 5, 6);
    part(() => { cyl(38, 19, 7, 12, "678"); });
    fall(31, 20, 33, 3);
    bowl(39, 18, 13, 4, 5);
    // top pebble with spring
    part(() => { ell(43, 13, 6, 5, "67899"); });
    const jet = R(Math.sin(ph * 4));
    part(() => { rect(36, 10 - jet, 3, 8 + jet, "P"); rect(36, 10 - jet, 1, 7, "W"); ell(37, 10 - jet, 2.5, 1.6, "Q"); });
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24, s = k % 2 ? 1 : -1;
      gl(37 + s * u * 6, 9 - Math.sin(u * Math.PI) * 4 + u * 5, u < 0.5 ? "W" : "Q");
    }
    // moss
    const moss = (x, y, rx) => part(() => {
      ell(x, y, rx, 2.6, "FGHI");
      for (let k = -rx + 1; k < rx; k += 2) { px(x + k, y - 2 - (k & 2 ? 1 : 0), "I"); px(x + k, y, "J"); }
    });
    moss(11, 34, 4);
    moss(52, 18, 3);
    moss(11, 53, 6);
    moss(55, 55, 4);
    part(() => { ell(52, 51, 3.5, 2.5, METAL); });
    part(() => { ell(18, 56, 4, 2.6, "stuv"); });
    // little lantern light
    part(() => { box(50, 33, 9, 3, "66788"); });
    part(() => { box(51, 36, 7, 7, DARK); rect(52, 37, 5, 5, f % 16 < 10 ? "o" : "n"); rect(53, 38, 3, 3, "p"); rect(54, 37, 1, 5, "k"); });
    part(() => { box(53, 43, 3, 6, "66788"); });
    part(() => { poly([[48, 33], [54, 27], [61, 33]], (x) => x < 54 ? "8" : "6"); });
    if (f % 16 < 10) { gl(48, 39, "p"); gl(47, 39, "o"); gl(61, 39, "p"); gl(62, 39, "o"); gl(48, 44, "o"); gl(61, 44, "o"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tabletop_fountain_16bit;
},
function(){
const lap_steel_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const bar = R(32 + Math.sin(ph) * 9);
    const T = (x) => R(-(x - 34) * 0.22);
    // body
    part(() => {
      const top = [[20, 32], [28, 34], [40, 32], [47, 27], [55, 26], [61, 29], [63, 37], [61, 47], [54, 51], [45, 49], [36, 45], [20, 45]];
      poly(top.map(([x, y]) => [x, y + T(x) + 3]), "1");
      poly(top.map(([x, y]) => [x, y + T(x)]), (x, y) => {
        const v = y - T(x);
        if (v < 35 && x < 46) return "5";
        if (v < 30) return "e";
        const d = Math.hypot((x - 46) / 18, (v - 39) / 11);
        if (d > 1) return "a";
        if (d > 0.75) return "c";
        if (d > 0.5) return "z";
        return "A";
      });
    });
    // head
    part(() => {
      const hd = [[5, 31], [10, 29], [21, 33], [21, 44], [10, 48], [5, 46]];
      poly(hd.map(([x, y]) => [x, y + T(x)]), (x, y) => y - T(x) < 34 ? "5" : y - T(x) > 44 ? "2" : "3");
    });
    for (const x of [8, 13, 18]) {
      part(() => { ell(x, 27 + T(x), 2.2, 2.2, METAL); });
      part(() => { ell(x, 50 + T(x), 2.2, 2.2, METAL); });
    }
    // neck fretboard
    part(() => {
      poly([[20, 34 + T(20)], [46, 34 + T(46)], [46, 44 + T(46)], [20, 44 + T(20)]], "k");
      for (let x = 23; x < 46; x += 4) line(x, 34 + T(x), x, 43 + T(x), "8");
      for (const x of [29, 37]) ell(x, 39 + T(x), 1, 1, "v");
    });
    // pickup and bridge
    part(() => { poly([[47, 32 + T(47)], [52, 32 + T(52)], [52, 46 + T(52)], [47, 46 + T(47)]], (x) => x < 49 ? "0" : "8"); });
    part(() => { poly([[55, 34 + T(55)], [58, 34 + T(58)], [58, 44 + T(58)], [55, 44 + T(55)]], (x) => x < 56 ? "p" : "n"); });
    // strings
    for (let s = 0; s < 4; s++) {
      const y = 35 + s * 3;
      for (let x = 8; x <= 56; x++) {
        const amp = x > bar + 2 && x < 55 ? Math.sin((x - bar - 2) / (53 - bar) * Math.PI) : 0;
        const w = R(amp * Math.sin(f * Math.PI / 2 + s * 1.7) * 1.3);
        px(x, y + T(x) + w, x % 5 === 0 ? "W" : "9");
      }
    }
    // knobs
    part(() => { ell(53, 49 + T(53), 2.6, 2.6, GOLD); });
    part(() => { ell(59, 46 + T(59), 2.2, 2.2, GOLD); });
    // steel bar
    part(() => {
      seg(bar - 1, 31 + T(bar - 1), bar + 2, 47 + T(bar + 2), 2.6, 2.6, "8");
      seg(bar - 2, 31 + T(bar - 2), bar + 1, 46 + T(bar + 1), 1.1, 1.1, "0");
      px(bar - 2, 31 + T(bar), "W");
    });
    // fingers holding the bar
    part(() => { seg(bar - 4, 25 + T(bar), bar - 1, 31 + T(bar), 1.9, 1.6, "i"); });
    part(() => { seg(bar + 2, 25 + T(bar), bar + 1, 33 + T(bar), 1.9, 1.5, "h"); });
    part(() => { ell(bar - 1, 23 + T(bar), 5, 3.4, SKIN); });
    // sound waves
    for (let k = 0; k < 2; k++) {
      for (let x = 6; x <= 61; x++) {
        const env = Math.sin((x - 6) / 55 * Math.PI);
        const y = (k ? 56 : 12) + Math.sin(x * 0.45 - ph * 4 * (k ? -1 : 1)) * 3.5 * env + (k ? T(x) * 0.3 : T(x) * 0.3);
        if (Math.abs(x - bar) > 9 || k) { gl(x, y, k ? "P" : "o"); gl(x, y + 1, k ? "O" : "A"); }
      }
    }
    // music notes
    const note = (x, y, c) => {
      part(() => { ell(x, y, 2.2, 1.7, c); rect(x + 1, y - 7, 1, 7, c); rect(x + 2, y - 7, 2, 2, c); px(x + 3, y - 5, c); });
    };
    note(10, 17 - R(Math.sin(ph * 2) * 2), "U");
    note(52, 61 + R(Math.sin(ph * 2)), "J");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lap_steel_16bit;
}
]);
