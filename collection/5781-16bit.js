window.pixelBatch("5781-16bit",[
function(){
const bunyip_16bit = (() => {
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
    const roar = Math.max(0, Math.sin(ph * 2 - 0.5));
    const bob = R(Math.sin(ph * 2) * 1.6);
    // swamp water
    part(() => { ell(34, 52, 28, 10, "F"); ell(34, 52, 26, 8.5, "G"); ell(34, 51, 20, 5.5, "F"); });
    // reeds
    for (const [x, y, h] of [[9, 50, 22], [13, 49, 15], [58, 50, 19]]) {
      part(() => { line(x, y, x + R(Math.sin(ph * 2 + x)), y - h, "H"); line(x + 1, y, x + 1 + R(Math.sin(ph * 2 + x)), y - h + 3, "G"); });
      part(() => { cyl(x - 1 + R(Math.sin(ph * 2 + x)), y - h - 1, 3, 6, WOOD); });
    }
    const y0 = bob;
    // furry body with tufts
    part(() => {
      for (let k = 0; k < 13; k++) {
        const a = Math.PI * (0.95 + k / 12 * 1.1);
        const x = 34 + Math.cos(a) * 18, y = 35 + y0 + Math.sin(a) * 18;
        poly([[34 + Math.cos(a - 0.16) * 16, 35 + y0 + Math.sin(a - 0.16) * 16], [x + Math.cos(a) * 3, y + Math.sin(a) * 3], [34 + Math.cos(a + 0.16) * 16, 35 + y0 + Math.sin(a + 0.16) * 16]], k < 7 ? "3" : "2");
      }
      ell(34, 35 + y0, 18.5, 18.5, "12334");
      rect(17, 35 + y0, 35, 16 - y0, "2");
      ell(34, 37 + y0, 17, 16, "12234");
      for (let k = 0; k < 26; k++) {
        const x = 20 + (k * 17) % 29, y = 21 + y0 + (k * 11) % 28;
        line(x, y, x - 1, y + 2, k % 3 ? "4" : "1");
      }
    });
    // ears
    for (const s of [-1, 1]) {
      part(() => { poly([[34 + s * 9, 21 + y0], [34 + s * 17, 11 + y0], [34 + s * 17, 25 + y0]], "3"); poly([[34 + s * 12, 20 + y0], [34 + s * 16, 15 + y0], [34 + s * 15, 22 + y0]], "r"); });
    }
    // eyes
    for (const s of [-1, 1]) {
      const x = 34 + s * 7;
      part(() => { ell(x, 27 + y0, 4, 4, "nop"); });
      rect(x - 1, 26 + y0, 2, 4, "K"); px(x - 1, 26 + y0, "W");
      seg(x - s * 5, 23 + y0, x + s * 4, 20 + y0 + R(roar * -1), 1.3, 1, "1");
    }
    // muzzle and mouth
    const open = 2 + roar * 8;
    part(() => { ell(34, 36 + y0, 11, 6, "3455"); });
    rect(31, 31 + y0, 7, 3, "K"); px(32, 31 + y0, "l"); px(33, 31 + y0, "l");
    part(() => {
      ell(34, 39 + y0 + open / 2, 9, 1 + open / 2, "a");
      if (open > 4) ell(34, 40 + y0 + open - 3, 5, 2, "abcd");
    });
    // tusks
    for (const s of [-1, 1]) {
      part(() => { poly([[34 + s * 9, 38 + y0], [34 + s * 4, 38 + y0], [34 + s * 7, 47 + y0]], "v"); });
      px(34 + s * 2, 39 + y0, "W"); px(34 + s * 2, 40 + y0, "v");
    }
    // flippers
    for (const s of [-1, 1]) {
      const lift = R(roar * 5);
      part(() => {
        seg(34 + s * 15, 41 + y0, 34 + s * 23, 46 - lift, 4, 4, "2");
        ell(34 + s * 23, 46 - lift, 5.5, 4.5, "1234");
        for (let k = -1; k <= 1; k++) line(34 + s * 24, 46 - lift + k * 2, 34 + s * 28, 46 - lift + k * 3, "1");
      });
    }
    // water surface in front
    part(() => {
      shape(8, 49, 60, 61, (x, y) => {
        const nx = (x - 34) / 27, ny = (y - 52) / 9.5;
        if (nx * nx + ny * ny > 1 || y < 50 + Math.round(Math.sin(x * 0.45 + ph * 3))) return null;
        return y < 53 ? "H" : (x + y) % 2 && y < 56 ? "H" : y > 58 ? "F" : "G";
      });
    });
    // ripples
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24, rx = 17 + u * 12, ry = 3 + u * 6.5;
      for (let a = 0; a < TAU; a += 0.045) {
        const x = 34 + Math.cos(a) * rx, y = 52 + Math.sin(a) * ry;
        if (Math.sin(a) > -0.15) gl(x, y, u < 0.5 ? "J" : "I");
      }
    }
    if (roar > 0.5) {
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const x = 34 + s * (22 + k * 4);
        for (let d = -3; d <= 3; d++) gl(x - s * R(d * d / 4), 33 + d, k ? "Q" : "W");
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
return bunyip_16bit;
},
function(){
const portrait_artist_16bit = (() => {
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
    // easel legs
    for (const [a, b] of [[41, 37], [57, 62], [49, 49]]) part(() => { seg(a, 40, b, 61, 1.2, 1.2, "3"); });
    // drawing board and paper
    part(() => { box(35, 9, 28, 37, WOOD); });
    const flap = R(Math.sin(ph * 4));
    part(() => {
      poly([[37, 12], [61, 12], [61, 41 + flap], [58 - flap, 43], [37, 43]], (x, y) => x > 58 ? "u" : "v");
    });
    part(() => { box(46, 7, 6, 5, METAL); });
    part(() => { hcyl(34, 45, 30, 3, WOOD); });
    // portrait strokes appear in order
    const strokes = [];
    const arc = (cx, cy, rx, ry, a0, a1, c) => {
      for (let a = a0; a <= a1; a += 0.09) strokes.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c]);
    };
    arc(49, 27, 8, 9, 0, TAU, "k");
    arc(49, 25, 9, 9, Math.PI, TAU, "2");
    arc(49, 24, 7, 6, Math.PI, TAU, "2");
    arc(45.5, 26, 1.6, 1.4, Math.PI, TAU, "K");
    arc(52.5, 26, 1.6, 1.4, Math.PI, TAU, "K");
    arc(49, 29, 4.5, 4, 0.25, Math.PI - 0.25, "c");
    arc(49, 29, 4.5, 1, 0.3, Math.PI - 0.3, "c");
    arc(49, 41, 10, 4, Math.PI * 1.1, Math.PI * 1.9, "N");
    const t = (f + 36) % N;
    const count = Math.min(strokes.length, Math.floor(strokes.length * t / 30));
    for (let k = 0; k < count; k++) px(strokes[k][0], strokes[k][1], strokes[k][2]);
    if (t >= 30) {
      px(43, 30, "r"); px(44, 30, "r"); px(54, 30, "r"); px(55, 30, "r");
      spark(60, 15, t % 6 < 3 ? 3 : 2, "o"); spark(39, 37, t % 6 < 3 ? 1 : 2, "o");
    }
    // folding stool
    part(() => { seg(7, 50, 22, 62, 1.2, 1.2, "7"); seg(22, 50, 7, 62, 1.2, 1.2, "8"); });
    part(() => { hcyl(5, 48, 20, 4, RED); });
    // legs
    part(() => { seg(16, 47, 27, 47, 3.5, 3, "M"); seg(27, 47, 27, 58, 3, 2.5, "M"); });
    part(() => { seg(13, 48, 23, 50, 3.5, 3, "N"); seg(23, 50, 22, 59, 3, 2.5, "N"); });
    part(() => { ell(24, 60, 4.5, 2.5, WOOD); });
    part(() => { ell(30, 59, 4, 2.3, "123"); });
    // torso
    part(() => {
      poly([[9, 33], [16, 29], [23, 32], [23, 48], [9, 48]], (x, y) => x < 12 ? "I" : x > 19 ? "G" : "H");
      rect(10, 46, 14, 2, "F");
    });
    // head
    const nod = f % 16 < 8 ? 0 : 1;
    part(() => { ell(17, 21 + nod, 9, 9, SKIN); });
    part(() => { ell(11, 21 + nod, 5, 8, "1234"); });
    part(() => { ell(16, 13 + nod, 11, 5, RED); rect(15, 6 + nod, 2, 3, "b"); });
    rect(20, 19 + nod, 2, 3, "K"); px(20, 19 + nod, "W"); rect(24, 19 + nod, 1, 3, "K");
    px(19, 24 + nod, "r"); px(20, 24 + nod, "r"); line(21, 26 + nod, 23, 26 + nod, "f");
    part(() => { poly([[13, 30], [23, 30], [18, 36]], "c"); });
    // drawing arm
    const hx = t < 30 ? R(38 + Math.sin(f * 1.9) * 2.5) : 31;
    const hy = t < 30 ? R(32 + Math.cos(f * 1.3) * 4) : 40;
    part(() => { seg(19, 35, 26, 40, 3, 2.6, "I"); seg(26, 40, hx - 3, hy + 2, 2.6, 2, "H"); });
    part(() => { seg(hx - 1, hy + 2, hx + 2, hy - 4, 0.8, 0.8, "o"); px(hx + 3, hy - 5, "k"); });
    part(() => { ell(hx - 1, hy + 1, 2.6, 2.4, SKIN); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return portrait_artist_16bit;
},
function(){
const natural_sponge_16bit = (() => {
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
    let sx = 1, sy = 1, sq = 0;
    if (t < 22) { const u = t / 22; sx = 0.9 + 0.12 * u; sy = 0.9 + 0.12 * u; }
    else if (t < 28) sx = sy = 1.02;
    else if (t < 40) { sq = Math.sin((t - 28) / 12 * Math.PI); sx = 1.02 - 0.2 * sq - 0.12 * (t - 28) / 12; sy = 1.02 + 0.04 * sq - 0.12 * (t - 28) / 12; }
    else { sx = sy = 0.9; }
    const cx = 34, cy = 31;
    const X = (x) => cx + x * sx, Y = (y) => cy + y * sy;
    part(() => {
      const lumps = [[0, 0, 20, 17], [-15, 3, 10, 10], [14, -3, 11, 11], [-8, -11, 11, 9], [7, -12, 9, 8], [11, 9, 12, 9], [-10, 11, 11, 8], [1, 13, 10, 7], [19, 6, 7, 7]];
      for (const l of lumps) ell(X(l[0]), Y(l[1]), l[2] * sx, l[3] * sy, "mnnooop");
      shape(8, 6, 60, 55, (x, y) => {
        const i = y * S + x;
        if (!g[i]) return null;
        const u = R((x - cx) / sx), v = R((y - cy) / sy);
        const h = ((u * 73 + v * 151 + u * v * 13) % 17 + 17) % 17;
        return h === 0 ? "n" : h === 1 ? "p" : h === 2 && v > 4 ? "m" : null;
      });
    });
    const holes = [[-10, -7, 3.6, 3], [3, -13, 2.4, 2], [8, -3, 4.4, 3.8], [-3, 4, 3, 2.6], [-16, 5, 2.6, 3], [15, 6, 2.6, 2.4], [6, 11, 3, 2.2], [-9, 13, 2, 1.6], [16, -7, 2, 2], [-2, -5, 1.4, 1.2], [-13, -1, 1.2, 1.2], [1, 16, 1.4, 1], [12, -12, 1.2, 1], [19, 0, 1.2, 1.4]];
    for (const h of holes) {
      const rx = h[2] * sx, ry = h[3] * sy;
      ell(X(h[0]), Y(h[1]), rx + 1, ry + 1, "n");
      ell(X(h[0]), Y(h[1]) + 0.5, rx + 0.3, ry + 0.3, "p");
      ell(X(h[0]), Y(h[1]) - 0.3, rx, ry, "m");
      ell(X(h[0]), Y(h[1]) - 0.8, rx * 0.6, ry * 0.6, "1");
    }
    const drop = (x, y, big) => {
      part(() => {
        if (big) { px(x, y - 3, "Q"); rect(x - 1, y - 2, 3, 2, "P"); rect(x - 2, y, 5, 2, "P"); rect(x - 1, y + 2, 3, 1, "O"); px(x - 1, y, "W"); px(x - 1, y - 1, "Q"); }
        else { px(x, y - 1, "Q"); rect(x - 1, y, 3, 2, "P"); px(x - 1, y, "W"); }
      });
    };
    // water soaking in
    if (t < 20) {
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 7) % 20) / 20;
        drop(R(22 + k * 12), R(8 + u * 8), false);
      }
    }
    // squeezed drips
    if (t >= 30) {
      const list = [[20, 0, true], [34, 3, true], [47, 1, true], [27, 6, false], [42, 7, false]];
      for (const d of list) {
        const u = t - 30 - d[1];
        if (u >= 0 && u < 9) drop(d[0], R(Y(18) + u * u * 0.18 + u * 0.3), d[2]);
      }
    }
    // puddle
    const wet = t >= 36 ? Math.min(1, (t - 36) / 6) : t < 14 ? 1 - t / 14 : 0.05;
    part(() => { ell(34, 59, 6 + wet * 18, 1.2 + wet * 1.4, "NOPQ"); });
    if (sq > 0.5) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(34 + s * (24 + 0), 24 + k * 8, 34 + s * 28, 23 + k * 8, "8");
    if (t >= 16 && t < 30) { spark(17, 17, t % 4 < 2 ? 3 : 2, "Q"); spark(50, 16, 1, "Q"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return natural_sponge_16bit;
},
function(){
const tunnel_borer_16bit = (() => {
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
    const shake = f % 4 < 2 ? 0 : 1;
    // crawler base
    part(() => {
      hcyl(24, 49, 38, 9, DARK);
      for (let k = 0; k < 6; k++) { ell(28 + k * 6, 54, 2.5, 2.5, METAL); px(28 + k * 6 + R(Math.cos(ph * 6)), 54 + R(Math.sin(ph * 6)), "K"); }
      for (let x = 25; x < 61; x += 3) px(x + (f % 3), 57, "l");
    });
    // shield body
    part(() => {
      hcyl(21, 15 + shake, 37, 35, "yzzABo");
      for (const x of [34, 46]) { rect(x, 15 + shake, 2, 35, "y"); for (let y = 19; y < 48; y += 5) px(x + 3, y + shake, "1"); }
    });
    part(() => { box(37, 24 + shake, 8, 8, METAL); rect(39, 26 + shake, 4, 4, "M"); px(39, 26 + shake, "P"); px(40, 26 + shake, "Q"); });
    for (let x = 23; x < 56; x++) { const s = Math.floor((x + 1) / 3) % 2 ? "o" : "K"; px(x, 41 + shake, s); px(x + 1, 42 + shake, s); px(x + 2, 43 + shake, s); }
    // rear section and lamps
    part(() => { hcyl(56, 19 + shake, 7, 27, METAL); });
    const lamps = [[50, 12, 0], [57, 16, 1]];
    for (const l of lamps) {
      const on = Math.floor(f / 6) % 2 === l[2];
      part(() => { ell(l[0], l[1] + shake, 3, 3, on ? "nopW" : "1223"); rect(l[0] - 3, l[1] + 2 + shake, 7, 2, "7"); });
      if (on) spark(l[0], l[1] - 4 + shake, 2, "p");
    }
    // cutter head
    const cx = 20, cy = 33 + shake;
    part(() => { ell(cx + 4, cy, 13, 25, "67789"); });
    part(() => { ell(cx, cy, 13, 25, "678"); });
    part(() => { ell(cx, cy, 11, 22, "7890"); });
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * TAU / 6;
      seg(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 21, 2, 1.6, "6");
      for (let j = 1; j <= 3; j++) {
        const x = cx + Math.cos(a) * 3.2 * j, y = cy + Math.sin(a) * 6.6 * j;
        rect(x - 1, y - 1, 3, 2, "o"); px(x - 1, y - 1, "p"); px(x + 1, y, "m");
      }
      const b = a + TAU / 12;
      ell(cx + Math.cos(b) * 7, cy + Math.sin(b) * 14, 1.6, 3, "K");
    }
    for (let k = 0; k < 14; k++) {
      const a = ph + k * TAU / 14;
      px(cx + Math.cos(a) * 12, cy + Math.sin(a) * 23.5, "0");
    }
    part(() => { ell(cx, cy, 4, 6, METAL); ell(cx, cy, 1.5, 2.5, "c"); });
    // flying rock chips
    for (let k = 0; k < 9; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 12 - u * 8 + (k % 3) * 1.5, y = 16 + (k * 13) % 36 + u * u * 12 - u * 6;
      if (u > 0.05 && y < 60) {
        const big = k % 3 === 0;
        part(() => { rect(x, y, big ? 3 : 2, big ? 3 : 2, k % 2 ? "3" : "8"); px(x, y, k % 2 ? "5" : "0"); });
      }
    }
    // ground rubble
    for (let k = 0; k < 6; k++) part(() => { ell(7 + k * 3.6, 60 - (k % 2), 3, 2.3, k % 2 ? "1234" : METAL); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tunnel_borer_16bit;
},
function(){
const beach_huts_16bit = (() => {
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
    // sand
    part(() => {
      ell(34, 57, 29, 6, "stu");
      shape(5, 51, 63, 63, (x, y) => g[y * S + x] && (x * 7 + y * 3) % 11 === 0 ? "s" : null);
    });
    const huts = [[6, "abcde", 0], [25, "mnnop", 1], [44, "MNOPQ", 2]];
    for (const [x, ramp, idx] of huts) {
      const top = idx === 1 ? 22 : 25;
      // flag
      const fy = top - 15;
      part(() => { rect(x + 9, fy, 1, 16, "9"); });
      part(() => {
        for (let k = 0; k < 8; k++) {
          const wy = R(Math.sin(ph * 4 - k * 0.8 + idx) * (k / 5));
          const h = 6 - Math.floor(k / 2);
          rect(x + 10 + k, fy + Math.floor(k / 4) + wy, 1, h, k % 4 < 2 ? ramp[3] : ramp[2]);
        }
      });
      // wall with stripes
      part(() => {
        shape(x + 1, top + 10, x + 17, 56, (X, Y) => {
          const stripe = Math.floor((X - x - 1) / 3) % 2;
          const side = X > x + 14;
          if (stripe) return side ? "t" : "v";
          return side ? ramp[1] : ramp[2];
        });
        rect(x + 1, top + 10, 17, 2, "s");
      });
      // door
      const t = (f + 48 - idx * 12) % N;
      const open = t > 6 && t < 30 ? Math.min(1, (t - 6) / 5, (30 - t) / 5) : 0;
      const dt = top + 17;
      part(() => {
        rect(x + 4, dt, 11, 56 - dt + 1, "K");
        if (open > 0.5) { rect(x + 5, dt + 2, 9, 1, "3"); rect(x + 9, dt + 3, 1, 5, "9"); rect(x + 7, dt + 7, 5, 8, "r"); }
        const w = R(11 - open * 7);
        box(x + 4, dt, w, 56 - dt + 1, "23455");
        if (w > 6) { rect(x + 6, dt + 3, w - 4, 4, "Q"); px(x + 6, dt + 3, "W"); }
        px(x + 2 + w, dt + 10, "o"); px(x + 2 + w, dt + 11, "n");
      });
      // gable roof
      part(() => {
        poly([[x - 1, top + 11], [x + 9, top], [x + 19, top + 11], [x + 19, top + 12], [x - 1, top + 12]], (X, Y) => {
          if (Y >= top + 10) return "v";
          return X < x + 9 ? ((Y % 3) ? ramp[3] : ramp[2]) : ((Y % 3) ? ramp[1] : ramp[0]);
        });
        line(x, top + 9, x + 9, top, "W"); line(x + 9, top, x + 18, top + 9, "u");
      });
      ell(x + 9, top + 7, 1.6, 1.6, "v");
      part(() => { hcyl(x, 56, 19, 3, WOOD); });
    }
    // shell and starfish
    part(() => { ell(16, 61, 3, 2, "qrx"); });
    part(() => { poly([[50, 58], [51, 61], [55, 61], [52, 62], [53, 64], [50, 62], [47, 64], [48, 62], [45, 61], [49, 61]], "A"); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beach_huts_16bit;
},
function(){
const leech_jar_16bit = (() => {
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
    const lift = R(2 + Math.sin(ph));
    // foot and body
    part(() => { hcyl(21, 57, 28, 5, "stuvW"); });
    part(() => {
      ell(35, 42, 21, 17, "89u0vvWW");
    });
    // blue painted bands
    shape(12, 26, 58, 60, (x, y) => {
      if (!g[y * S + x]) return null;
      const c = R(Math.pow((x - 35) / 21, 2) * -3);
      if (y === 32 + c + 3 || y === 52 + c + 3) return "N";
      if (y === 34 + c + 3) return "O";
      return null;
    });
    // floral medallion
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ell(34 + Math.cos(a) * 4.5, 45 + Math.sin(a) * 4.5, 2, 2, "NOP"); }
    ell(34, 45, 2, 2, "nop");
    for (const s of [-1, 1]) { line(34 + s * 8, 45, 34 + s * 14, 43, "N"); ell(34 + s * 11, 47, 2, 1, "O"); ell(34 + s * 15, 42, 1.5, 1.5, "N"); }
    rect(19, 36, 2, 6, "W"); px(20, 44, "W");
    // neck
    part(() => { cyl(22, 22, 27, 7, "89uvW"); });
    part(() => { ell(35, 22, 16, 4, "tuvW"); ell(35, 22, 13, 2.6, "K"); ell(35, 23, 11, 1.4, "F"); });
    // lifted lid, tilted up on the right
    const ly = 20 - lift;
    part(() => {
      ell(28, ly - 4, 12, 6, "9uvWW");
      poly([[15, ly + 1], [42, ly - 7], [44, ly - 4], [17, ly + 5]], (x, y) => y > ly - 0.3 * (x - 28) ? "9" : "v");
      line(17, ly + 2, 42, ly - 6, "N");
      for (const [a, b] of [[21, -3], [26, -6], [32, -7], [30, -3], [37, -8]]) { rect(a, ly + b, 2, 2, "6"); px(a + 1, ly + b + 1, "8"); }
    });
    part(() => { ell(26, ly - 11, 3.5, 2.8, "NOPQ"); });
    // leech neck stretching out
    const reach = (Math.sin(ph - 1) + 1) / 2;
    const tipx = 51 + reach * 7, tipy = 11 + Math.sin(ph * 2) * 3 - reach * 2;
    const pts = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20, v = 1 - u;
      const x = v * v * 37 + 2 * v * u * 56 + u * u * tipx;
      const y = v * v * 23 + 2 * v * u * 24 + u * u * tipy;
      pts.push([x + Math.sin(u * 6 - ph * 3) * u * 1.2, y]);
    }
    part(() => {
      pts.forEach((p, k) => ell(p[0], p[1], 4.6 - k * 0.06, 4.6 - k * 0.06, "F"));
      pts.forEach((p, k) => ell(p[0] - 0.8, p[1] - 0.8, 3, 3, k % 4 < 1 ? "F" : "G"));
      pts.forEach((p, k) => { if (k % 4 > 1) { px(p[0] - 2, p[1] - 2, "H"); px(p[0] - 1, p[1] - 2, "H"); } });
      pts.forEach((p, k) => { if (k % 3 === 0) px(p[0] + 1, p[1] + 2, "n"); });
    });
    const tip = pts[20];
    part(() => { ell(tip[0], tip[1], 4, 4, "FFGH"); });
    ell(tip[0] + 0.5, tip[1] - 0.5, 2, 2.2, "r");
    px(tip[0], tip[1], "a"); px(tip[0] + 1, tip[1], "a");
    px(tip[0] - 2, tip[1] - 2, "J");
    // front rim of jar over the leech root
    part(() => { poly([[36, 24], [49, 23], [48, 26], [37, 27]], "v"); });
    if (f % 24 < 12) spark(17, 33, f % 24 < 6 ? 2 : 3, "Q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leech_jar_16bit;
},
function(){
const pity_counter_16bit = (() => {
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

  const N = 60;

  function scene(f) {
    const t = (f + 33) % N;
    const lit = Math.min(10, Math.floor(t / 4));
    const burst = t >= 42 ? t - 42 : -1;
    const star = (x, y, r, c) => {
      const p = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.48 : r;
        p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
      }
      poly(p, c);
    };
    const hue = ["cde", "zAB", "nop", "HIJ", "OPQ", "TUV"];
    // pedestal
    part(() => { hcyl(20, 55, 29, 6, GOLD); });
    part(() => { poly([[26, 49], [42, 49], [46, 55], [22, 55]], (x) => x < 30 ? "o" : x > 39 ? "m" : "n"); ell(34, 52, 2.5, 2.5, "OPQ"); });
    // orb
    const grow = burst >= 0 && burst < 9 ? Math.sin(burst / 9 * Math.PI) * 2.5 : 0;
    part(() => {
      const r = 13 + grow;
      ell(34, 37, r, r, "MNNOPQ");
      shape(34 - r, 37 - r, 34 + r, 37 + r, (x, y) => {
        const dx = x - 34, dy = y - 37, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r - 1.5) return null;
        const a = Math.atan2(dy, dx) + d * 0.28 - f * TAU / 60 * 2;
        const h = ((Math.floor(a / TAU * 6) % 6) + 6) % 6;
        if (d < 3) return "W";
        const light = (-dx - dy) / r;
        return hue[h][light > 0.4 ? 2 : light < -0.5 ? 0 : 1];
      });
      rect(27, 30, 4, 2, "W"); rect(26, 32, 2, 3, "W");
    });
    part(() => { poly([[23, 45], [28, 48], [40, 48], [45, 45], [43, 51], [25, 51]], (x, y) => y < 48 ? "p" : "n"); });
    // ten stars on an arc
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * (0.89 + k * 1.22 / 9);
      const x = R(34 + Math.cos(a) * 24.5), y = R(37 + Math.sin(a) * 24.5);
      const on = k < lit;
      const fresh = on && t - (k + 1) * 4 < 3;
      part(() => {
        star(x, y, fresh ? 5.2 : 4.6, on ? "o" : "7");
        if (on) { px(x, y, "W"); px(x - 1, y - 1, "p"); px(x, y - 2, "p"); px(x + 1, y + 1, "n"); px(x - 2, y, "p"); }
        else { px(x, y, "8"); px(x, y - 2, "9"); }
      });
    }
    if (burst >= 0) {
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 + 0.13, r = 16 + burst * 0.65;
        const c = hue[k % 6];
        const x = 34 + Math.cos(a) * r, y = 37 + Math.sin(a) * r * 0.9;
        if (burst < 8) for (let j = 0; j < 4; j++) gl(34 + Math.cos(a) * (r - j), 37 + Math.sin(a) * (r - j) * 0.9, c[j < 2 ? 2 : 1]);
        else if (y < 62) spark(x, y, burst < 13 ? 2 : 1, c[1], c[2]);
      }
    } else {
      spark(55, 50, f % 20 < 10 ? 2 : 1, "p"); spark(13, 49, f % 20 < 10 ? 1 : 2, "Q");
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
return pity_counter_16bit;
},
function(){
const leather_holster_16bit = (() => {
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
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    // belt
    part(() => {
      poly([[6, 14], [62, 10], [62, 23], [6, 27]], (x, y) => {
        const yy = y + (x - 5) * 4 / 58;
        if (yy < 16) return "4";
        if (yy > 24) return "1";
        return "2";
      });
      for (let x = 8; x < 61; x += 3) { px(x, 17 - R((x - 5) * 4 / 58), "5"); px(x, 25 - R((x - 5) * 4 / 58), "4"); }
      for (let x = 8; x < 20; x += 4) ell(x, 21 - R((x - 5) * 4 / 58), 1.2, 1.2, "K");
    });
    // buckle
    part(() => { box(49, 9, 10, 16, GOLD); rect(52, 12, 4, 10, "2"); hcyl(50, 16, 8, 2, METAL); });
    // silver grip
    part(() => {
      poly([[23, 24], [20, 15], [11, 10], [13, 4], [24, 3], [32, 8], [38, 24]], (x, y) => y < 6 ? "0" : x + y < 30 ? "0" : x < 28 ? "9" : x > 32 ? "7" : "8");
    });
    part(() => {
      poly([[24, 19], [20, 11], [24, 8], [30, 13], [32, 20]], "9");
      line(21, 11, 27, 19, "0"); line(24, 10, 30, 18, "7"); line(27, 11, 31, 16, "7");
      ell(19, 8, 2.2, 2.2, "nop");
    });
    part(() => { poly([[35, 17], [40, 15], [41, 19], [37, 22]], "8"); });
    // holster body
    part(() => {
      poly([[17, 23], [44, 20], [46, 33], [41, 40], [39, 58], [34, 62], [25, 61], [22, 52], [16, 36]], (x, y) => {
        const e = x - (16 + Math.max(0, y - 36) * 0.34);
        if (e < 3) return "5";
        if (x > 40 - Math.max(0, y - 38) * 0.2) return "2";
        if (x < 26) return "4";
        return "3";
      });
    });
    // stitches
    const stitch = [[19, 27], [19, 36], [24, 51], [27, 59], [33, 59], [36, 54], [38, 40], [43, 32], [42, 24]];
    for (let k = 0; k + 1 < stitch.length; k++) {
      const [a, b] = stitch[k], [c, d] = stitch[k + 1];
      const n = Math.max(Math.abs(c - a), Math.abs(d - b));
      for (let j = 0; j < n; j += 3) px(a + (c - a) * j / n, b + (d - b) * j / n, "p");
    }
    // stamped flowers
    const flower = (x, y, r) => {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.65 + 0.6, r * 0.65 + 0.6, "1");
      }
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.65, r * 0.65, "345");
      }
      ell(x, y, 1.2, 1.2, "n");
    };
    flower(31, 39, 4);
    flower(29, 52, 2.4);
    for (const [a, b, c, d] of [[25, 33, 22, 39], [22, 39, 24, 46], [36, 43, 36, 50], [36, 50, 32, 46], [37, 34, 40, 31]]) line(a, b, c, d, "2");
    ell(22, 44, 2, 1.2, "2"); ell(36, 34, 2, 1.2, "2");
    // mouth band
    part(() => { poly([[16, 23], [45, 20], [45, 25], [17, 28]], (x, y) => y < 24 - (x - 16) / 10 ? "5" : "3"); });
    // retention strap with snap
    const sx = R(43 + open * 13), sy = R(27 + open * 14);
    part(() => {
      seg(34, 9 + R(open * 4), 41 + open * 9, 13 + open * 8, 2.6, 2.6, "2");
      seg(41 + open * 9, 13 + open * 8, sx, sy, 2.6, 2.8, "2");
      line(35, 8 + R(open * 4), 41 + open * 9, 11 + open * 8, "4");
    });
    part(() => { ell(sx, sy, 3, 3, GOLD); });
    if (open > 0.5) part(() => { ell(42, 29, 2, 2, METAL); });
    if (t >= 16 && t < 34) {
      const u = (t - 16) / 18;
      spark(R(17 + u * 17), R(6 + u * 9), t % 6 < 3 ? 3 : 2, "Q");
    }
    if (t >= 14 && t < 18) spark(sx + 6, sy - 5, 2, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leather_holster_16bit;
},
function(){
const uvula_16bit = (() => {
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
    const t = f % N;
    const voice = t >= 16 && t < 40;
    const sw = voice ? Math.sin(t * Math.PI / 2) * 2.2 : Math.sin(ph * 2) * 1.4;
    // lips
    part(() => {
      ell(34, 35, 29, 26, "abccde");
      ell(21, 14, 7, 3, "e"); ell(16, 19, 3, 3, "e");
    });
    // mouth interior
    part(() => { ell(34, 35, 24, 21, "a"); });
    ell(34, 33, 17, 15, "1");
    ell(34, 31, 11, 11, "K");
    // soft palate arches
    for (const s of [-1, 1]) {
      seg(34 + s * 2, 21, 34 + s * 11, 24, 2.5, 2.5, "c");
      seg(34 + s * 11, 24, 34 + s * 15, 41, 2.5, 3, "c");
      line(34 + s * 3, 20, 34 + s * 11, 22, "d");
    }
    // tongue
    const wob = voice ? f % 4 < 2 ? 1 : 0 : 0;
    part(() => {
      ell(34, 51 + wob, 18, 9, "bcdde");
      line(34, 45 + wob, 34, 54 + wob, "b"); line(33, 46 + wob, 33, 52 + wob, "c");
      for (const [a, b] of [[24, 48], [29, 46], [39, 46], [44, 49], [27, 52], [41, 53]]) px(a, b + wob, "e");
    });
    // uvula
    const tipx = 34 + sw, tipy = 35 + (voice && f % 4 < 2 ? 1 : 0);
    part(() => {
      seg(34, 18, 34 + sw * 0.4, 28, 3.4, 2, "d");
      seg(34 + sw * 0.4, 28, tipx, tipy, 2, 2, "d");
      ell(tipx, tipy, 4, 4.8, "cddxr");
      px(tipx - 2, tipy - 2, "x"); px(tipx - 2, tipy - 1, "x"); px(33, 23, "e"); px(33, 24, "e");
    });
    // teeth
    const tooth = (x, y, w, h, up) => {
      part(() => {
        poly(up ? [[x, y], [x + w, y], [x + w, y + h - 2], [x + w - 1, y + h], [x + 1, y + h], [x, y + h - 2]]
          : [[x, y + 2], [x + 1, y], [x + w - 1, y], [x + w, y + 2], [x + w, y + h], [x, y + h]],
          (X) => X > x + w - 2 ? "9" : X < x + 2 ? "W" : "v");
      });
    };
    for (const [x, y, h] of [[14, 21, 6], [20, 17, 7], [27, 14, 8], [34, 14, 8], [41, 17, 7], [47, 21, 6]]) tooth(x, y, 6, h, true);
    for (const [x, y, h] of [[18, 49, 5], [24, 52, 5], [30, 54, 5], [36, 52, 5], [42, 49, 5]]) tooth(x, y + wob, 5, h, false);
    // voice waves
    if (voice) {
      for (let k = 0; k < 2; k++) {
        const u = ((t - 16 + k * 6) % 12) / 12;
        const r = 7 + u * 11;
        for (const s of [-1, 1]) {
          for (let a = -0.6; a <= 0.6; a += 0.05) {
            gl(34 + s * Math.cos(a) * r, 34 + Math.sin(a) * r, "W");
            gl(34 + s * Math.cos(a) * (r + 1), 34 + Math.sin(a) * (r + 1), "Q");
          }
        }
      }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) gl(tipx + s * (6 + (k === 1 ? 1 : 0)), tipy - 2 + k * 2, "x");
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
return uvula_16bit;
},
function(){
const water_balloon_fight_16bit = (() => {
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
    const red = "abcde", blue = "MNOOPQ";
    const balloon = (x, y, rx, ry, ramp) => {
      part(() => {
        ell(x, y, rx, ry, ramp);
        rect(x - 4, y - ry * 0.55, 3, 2, "W"); px(x - 5, y - ry * 0.55 + 3, "W");
      });
    };
    const knot = (x, y, dx, dy, ramp) => {
      part(() => { poly([[x, y], [x + dx * 4 - dy * 3, y + dy * 4 + dx * 3], [x + dx * 4 + dy * 3, y + dy * 4 - dx * 3]], ramp[1]); });
    };
    const splash = (x, y, u, ramp) => {
      const r = 6 + u * 8;
      if (u < 0.75) {
        part(() => {
          const c1 = ramp[ramp.length - 2], c2 = ramp[ramp.length - 1];
          for (let k = 0; k < 8; k++) {
            const a = k * TAU / 8 + 0.2, len = r * (k % 2 ? 0.75 : 1);
            seg(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 3, 0.8, c1);
            ell(x + Math.cos(a) * len, y + Math.sin(a) * len, 2.4 - u * 1.5, 2.4 - u * 1.5, c1);
          }
          ell(x, y, r * 0.55, r * 0.55, c1);
          ell(x, y, r * 0.38 * (1 - u * 0.5), r * 0.38 * (1 - u * 0.5), c2);
          ell(x, y, r * 0.2, r * 0.2, "W");
        });
      }
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10, d = 7 + u * 10;
        const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + u * u * 5;
        if (X > 6 && X < 60 && Y > 5 && Y < 61) part(() => { rect(X, Y, u > 0.7 ? 1 : 2, u > 0.7 ? 1 : 2, ramp[ramp.length - 2]); px(X, Y, "W"); });
      }
    };
    const throwOne = (offset, dir, ramp) => {
      const t = (f + offset) % N;
      const x0 = 34 - dir * 19, x1 = 34 + dir * 13;
      if (t < 30) {
        const u = t / 30;
        const x = x0 + (x1 - x0) * u;
        const y = 36 - Math.sin(u * Math.PI) * 22 + u * 6;
        const w = Math.sin(t * 1.3) * 1.3;
        const vx = dir, vy = -Math.cos(u * Math.PI) * 1.6 + 0.2, len = Math.sqrt(vx * vx + vy * vy);
        balloon(x, y, 8.5 + w, 8.5 - w, ramp);
        knot(x - vx / len * 7.5, y - vy / len * 7.5, -vx / len, -vy / len, ramp);
        for (let k = 1; k < 4; k++) if (x - dir * (10 + k * 3) > 5 && x - dir * (10 + k * 3) < 62) gl(x - dir * (10 + k * 3), y + k + (k % 2), ramp[ramp.length - 2]);
      } else {
        splash(x1, 42, (t - 30) / 18, ramp);
      }
    };
    // puddle
    part(() => { ell(34, 58, 28, 5, "NOOP"); ell(27, 57, 9, 1.5, "P"); ell(46, 59, 5, 1, "Q"); });
    // spare balloons on the ground
    balloon(21, 54, 6.5, 6, red);
    knot(21, 48, 0, -1, red);
    balloon(48, 54, 6, 6.5, blue);
    knot(48, 48, 0, -1, blue);
    balloon(34, 56, 6, 5.5, "mnop");
    throwOne(12, 1, red);
    throwOne(36, -1, blue);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_balloon_fight_16bit;
}
]);
