window.pixelBatch("5541-16bit",[
function(){
const fufu_soup_16bit = (() => {
  const S = 70, O = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#4a2014", b: "#74341c", c: "#9c4c26", d: "#c46c36", e: "#e8985a",
    r: "#8c1c10", s: "#c23a18", t: "#e8601e", u: "#ff9436",
    m: "#c9b896", n: "#e8dcbc", o: "#fbf3da", W: "#ffffff",
    h: "#8a4a30", i: "#b06a44", j: "#d08c60", g: "#3f8a3a", v: "#c8d4e8", w: "#eef2fa"
  };
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      area(4, 40, 64, 63, (x, y) => {
        const nx = (x - 34) / 29, ny = (y - 41) / 21;
        const d = nx * nx + ny * ny;
        if (d > 1 || y < 41) return null;
        const v = -0.5 * nx - 0.3 * ny + 0.75 * Math.sqrt(1 - d);
        return v > 0.82 ? "e" : v > 0.55 ? "d" : v > 0.28 ? "c" : v > 0 ? "b" : "a";
      });
      for (let x = 10; x < 60; x += 6) {
        const y = 53 + Math.round(3 * Math.sin((x - 4) / 60 * Math.PI));
        line(x, y, x + 3, y + 2, "a"); line(x + 3, y + 2, x + 6, y, "e");
      }
    });
    part(() => ell(34, 41, 29, 11, "d"));
    ell(34, 40, 29, 10.4, "e");
    ell(34, 41, 26, 8.6, "a");
    ell(34, 42, 25, 7.4, "s");
    area(10, 35, 58, 50, (x, y) => {
      const nx = (x - 34) / 24, ny = (y - 42) / 6.8;
      if (nx * nx + ny * ny > 1) return null;
      const w = Math.sin(x * 0.45 + ph * 2) + Math.sin(y * 0.9 - ph);
      return w > 1.2 ? "u" : w > 0.3 ? "t" : w < -1.3 ? "r" : null;
    });
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const ball = (x, y, rx, ry) => {
      part(() => ell(x, y, rx, ry, "mnnooW"));
      line(x - rx + 1, y + ry - 1, x + rx - 1, y + ry - 1, "u");
    };
    ball(22, 37 + bob, 10, 8.5);
    ball(34, 42 - bob, 8.5, 6.5);
    for (const [x, y] of [[47, 45], [50, 42], [15, 45], [28, 47]]) { put(x, y, "g"); put(x + 1, y, "g"); put(x, y - 1, "u"); }
    const t = f % 48;
    const dip = t < 12 ? 0 : t < 22 ? (t - 12) / 10 : t < 30 ? 1 : t < 40 ? 1 - (t - 30) / 10 : 0;
    const hx = 47 - dip * 1, hy = 21 + dip * 19;
    part(() => {
      ell(hx, hy + 1, 4, 3.4, "mnooW");
      if (dip > 0.95 || (t >= 30 && t < 40)) rect(hx - 3, hy + 2, 7, 2, "t");
    });
    part(() => {
      seg(hx + 6, hy - 7, hx + 13, hy - 14, 4.4, 4, "i");
      seg(hx + 2, hy - 8, hx - 3, hy - 2, 2.2, 1.6, "j");
      seg(hx + 7, hy - 4, hx + 4, hy + 1, 2.2, 1.6, "i");
      seg(hx + 2, hy - 8, hx + 8, hy - 8, 2.6, 2.6, "j");
      line(hx + 8, hy - 3, hx + 10, hy - 7, "h");
    });
    if (dip > 0.9) {
      const q = (f % 6);
      line(hx - 6 - q, hy + 4, hx - 4 - q, hy + 3, "u");
      line(hx + 5 + q, hy + 4, hx + 3 + q, hy + 3, "u");
    }
    for (const [x, off] of [[14, 0], [26, 16], [36, 32]]) {
      const k = ((f + off) % 48) / 48;
      const len = 4 + Math.sin(k * Math.PI) * 9;
      for (let i = 0; i < len; i++) {
        const y = 28 - k * 14 - i;
        const sx = x + Math.sin(y * 0.4 + ph * 2) * 2.4;
        if (y > 3) { dot(sx, y, i < len * 0.6 ? "w" : "v"); if (i > 1 && i < len * 0.6) dot(sx + 1, y, "v"); }
      }
    }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fufu_soup_16bit;
},
function(){
const knife_sharpener_electric_16bit = (() => {
  const S = 70, O = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#22283c", b: "#3a4462", c: "#586488", d: "#8894b4",
    m: "#7e88a2", n: "#b4bed0", o: "#dce4f0", W: "#ffffff",
    r: "#c4222f", s: "#ff5a48", y: "#ffc22c", z: "#fff08a", g: "#3fe070",
    t: "#8a7a6a", u: "#b8a894", v: "#3a86e0"
  };
  function scene(f) {
    const ph = f * TAU / N;
    const slide = Math.sin(ph * 2);
    const bx = Math.round(slide * 8);
    part(() => {
      poly([[10, 39], [13, 35], [55, 35], [58, 39]], "d");
    });
    part(() => {
      box(10, 39, 49, 21, "bcd");
      rect(11, 54, 47, 5, "b");
      rect(11, 53, 47, 1, "a");
    });
    part(() => { rect(13, 60, 8, 2, "a"); rect(48, 60, 8, 2, "a"); });
    rect(16, 36, 16, 2, "a"); rect(38, 36, 14, 2, "a");
    part(() => {
      const x = 18 + bx;
      poly([[x - 4, 33], [x + 1, 22], [x + 30, 22], [x + 30, 37], [x + 6, 37]], (px, py) => py < 25 ? "n" : py > 32 ? "W" : "o");
      line(x, 26, x + 28, 26, "n");
      line(x - 1, 33, x + 29, 33, "m");
    });
    part(() => {
      const x = 48 + bx;
      seg(x, 26, x + 12 - Math.max(0, bx - 2), 26, 3.6, 3.4, "a");
      line(x, 23, x + 8, 23, "c");
      put(x + 2, 26, "o"); put(x + 7, 26, "o");
      rect(x - 2, 22, 3, 9, "m");
    });
    part(() => { box(14, 37, 21, 3, "cdo"); box(37, 37, 17, 3, "cdo"); });
    part(() => { ell(27, 49, 8.6, 8.6, "mnno"); ell(27, 49, 6.8, 6.8, "a"); });
    part(() => {
      ell(27, 49, 5.6, 5.6, "tuu");
      for (let i = 0; i < 4; i++) {
        const a = ph * 6 * (slide > -2 ? 1 : -1) + i * TAU / 4;
        line(27 + Math.cos(a) * 2, 49 + Math.sin(a) * 2, 27 + Math.cos(a) * 5, 49 + Math.sin(a) * 5, "t");
      }
      ell(27, 49, 1.8, 1.8, "mnW");
    });
    put(23, 45, "W"); put(24, 44, "W");
    part(() => { rect(42, 43, 12, 5, "a"); rect(43, 44, 10, 3, "v"); rect(44, 44, 2 + (f % 24) / 3, 1, "W"); });
    part(() => { ell(45, 52, 2.2, 2.2, f % 16 < 10 ? "ggW" : "bb"); ell(52, 52, 2.2, 2.2, "rrs"); });
    for (let i = 0; i < 9; i++) {
      const k = ((f * 2 + i * 5) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const x = 24 + dir * (2 + k * (9 + (i % 3) * 4));
      const y = 36 - Math.sin(k * 2.4) * (6 + (i % 4) * 4) + k * 4;
      dot(x, y, k < 0.35 ? "z" : k < 0.7 ? "y" : "s");
      if (k < 0.5) dot(x - dir, y + 1, "y");
    }
    const gx = 17 + bx + (f % 12) * 2.4;
    if (gx < 47 + bx) { spark(gx, 33, 1, "z", "W"); }
    if (f % 6 < 3) spark(24, 36, 2, "y", "W");
    for (let i = 0; i < 3; i++) dot(7 - (i === 1 ? 2 : 0), 44 + i * 5 + (f % 4 < 2 ? 0 : 1), "d");
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[1]);
    rect(x, y, w, 1, r[2]);
    rect(x, y, 1, h, r[2]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return knife_sharpener_electric_16bit;
},
function(){
const tape_glue_roller_16bit = (() => {
  const S = 72, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#3f7fb0", b: "#5cc4ec", c: "#98e2fa", d: "#d4f4ff", e: "#f2fcff", W: "#ffffff",
    m: "#1d4a8c", n: "#2e6cc4", o: "#56a0ee",
    p: "#d8d0c0", q: "#f2ede2", r: "#fffdf6", s: "#e0567a", t: "#ff90a8", u: "#c4c9d8", v: "#8890a8"
  };
  function gear(x, y, r, a, c1, c2) {
    part(() => {
      ell(x, y, r, r, c1);
      for (let i = 0; i < 3; i++) {
        const k = a + i * TAU / 3;
        seg(x, y, x + Math.cos(k) * (r - 1.6), y + Math.sin(k) * (r - 1.6), 0.9, 0.9, c2);
      }
      ell(x, y, 2, 2, "uW");
    });
  }
  function scene(f) {
    const pull = f < 32 ? (1 - Math.cos(f / 31 * Math.PI)) / 2 : f < 38 ? 1 : (1 - Math.cos((48 - f) / 10 * Math.PI)) / 2;
    const lift = f < 34 ? 0 : Math.round(Math.sin((f - 34) / 14 * Math.PI) * 7);
    const dx = Math.round(pull * 13);
    part(() => {
      poly([[6, 50], [62, 50], [65, 62], [3, 62]], "q");
      line(7, 51, 61, 51, "r");
      line(4, 61, 64, 61, "p");
      for (let x = 10; x < 58; x += 2) put(x, 59, "u");
    });
    const tail = f < 34 ? 0 : Math.round((f - 34) / 14 * dx * 0 + (1 - pull) * 0);
    const start = 12 + tail;
    const end = f < 34 ? 17 + dx : 34;
    if (end > start) {
      part(() => {
        rect(start, 53, end - start, 4, "b");
        rect(start, 53, end - start, 1, "d");
        rect(start, 56, end - start, 1, "a");
        for (let x = start + 2; x < end - 1; x += 3) { put(x, 54, "c"); put(x + 1, 55, "c"); }
      });
    }
    const X = dx, Y = -lift;
    part(() => {
      poly([[13 + X, 53 + Y], [18 + X, 45 + Y], [25 + X, 50 + Y], [18 + X, 55 + Y]], "v");
      ell(17 + X, 53 + Y, 3, 3, "vuW");
    });
    part(() => {
      poly([[16 + X, 44 + Y], [15 + X, 33 + Y], [20 + X, 22 + Y], [30 + X, 15 + Y], [40 + X, 15 + Y], [46 + X, 22 + Y], [47 + X, 33 + Y], [42 + X, 41 + Y], [28 + X, 47 + Y], [21 + X, 50 + Y]], (x, y) => {
        const v = (x - X) + (y - Y);
        return v < 52 ? "e" : v > 80 ? "c" : "d";
      });
    });
    const spin = pull * TAU * 2.5;
    line(24 + X, 24 + Y, 37 + X, 18 + Y, "a");
    gear(33 + X, 27 + Y, 10, spin, "n", "o");
    gear(25 + X, 39 + Y, 6.6, spin * 1.6, "a", "c");
    part(() => { seg(27 + X, 36 + Y, 20 + X, 46 + Y, 1.2, 1.2, "b"); });
    line(39 + X, 33 + Y, 28 + X, 42 + Y, "b");
    part(() => {
      seg(40 + X, 15 + Y, 47 + X, 22 + Y, 2.4, 2.4, "s");
      seg(47 + X, 22 + Y, 48 + X, 33 + Y, 2.4, 2.4, "s");
      line(41 + X, 14 + Y, 47 + X, 20 + Y, "t");
    });
    line(19 + X, 31 + Y, 23 + X, 23 + Y, "W"); line(20 + X, 31 + Y, 24 + X, 23 + Y, "W");
    line(19 + X, 35 + Y, 19 + X, 37 + Y, "W");
    line(31 + X, 17 + Y, 37 + X, 17 + Y, "W");
    if (f < 32 && f % 8 < 4) spark(12, 49, 1, "b", "W");
    if (f >= 30 && f < 40) spark(17 + dx, 46, f % 4 < 2 ? 2 : 1, "o", "W");
    if (f < 32 && pull > 0.1) { line(5 + dx, 27, 10 + dx, 27, "o"); line(7 + dx, 34, 11 + dx, 34, "c"); }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tape_glue_roller_16bit;
},
function(){
const speed_bump_16bit = (() => {
  const S = 72, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#3a4054", b: "#545c72", c: "#6e788e", d: "#8e98ac", e: "#b8c2d2",
    m: "#b47a10", n: "#eaa818", o: "#ffd42c", p: "#fff08a",
    s: "#1c1824", t: "#34303e", u: "#565264", W: "#ffffff", r: "#c4222f", q: "#ff6a4a", v: "#dce4f0"
  };
  const bumpH = (x) => {
    const u = (x - 34) / 13;
    return Math.abs(u) < 1 ? Math.sqrt(1 - u * u) * 6 : 0;
  };
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      poly([[8, 41], [60, 41], [65, 55], [3, 55]], "c");
      rect(3, 55, 63, 6, "a");
      line(9, 42, 59, 42, "d");
      line(4, 55, 64, 55, "e");
      for (let i = 0; i < 40; i++) put(8 + (i * 23) % 53, 43 + (i * 7) % 11, i % 2 ? "b" : "d");
      for (let x = 6; x < 62; x += 12) rect(x, 49, 5, 1, "v");
    });
    const top = (x) => Math.round(49 - bumpH(x));
    part(() => {
      for (let y = 0; y <= 14; y++) {
        const sk = (y - 7) * 0.35;
        for (let x = 21; x <= 47; x++) {
          const h = bumpH(x);
          if (h <= 0) continue;
          const py = 42 + y - h, px = x + sk;
          const stripe = Math.floor((x - 20 + 1) / 4.8) % 2;
          const lit = x < 27 ? 0 : x < 38 ? 1 : 2;
          const c = stripe ? ["u", "t", "s"][lit] : ["p", "o", "n"][lit];
          rect(px, py, 2, 1, c);
        }
      }
    });
    part(() => {
      for (let x = 21; x <= 47; x++) {
        const h = Math.round(bumpH(x));
        if (h <= 0) continue;
        const stripe = Math.floor((x - 19) / 4.8) % 2;
        rect(x + 2, 55 - h, 1, h + 1, stripe ? "s" : "m");
      }
    });
    const wx = 34 - 18 * Math.cos(ph);
    const dir = Math.sin(ph) >= 0 ? 1 : -1;
    const past = (wx - 34) * dir;
    const hop = past > 7 && past < 21 ? Math.sin((past - 7) / 14 * Math.PI) * 7 : 0;
    let ground = 51;
    for (let dx = -8; dx <= 8; dx++) {
      const y = top(wx + dx - 1) + 2 - Math.sqrt(Math.max(0, 81 - dx * dx)) + 9;
      ground = Math.min(ground, y);
    }
    const cy = Math.round(ground - 9 - hop);
    const cx = Math.round(wx);
    const rot = wx / 9;
    const squash = past >= 21 ? Math.max(0, 1 - (past - 21) / 4) : 0;
    part(() => ell(cx, cy, 9.4 + squash, 9.4 - squash, "stu"));
    part(() => {
      ell(cx, cy, 5.4, 5.4, "cdevW");
      for (let i = 0; i < 4; i++) {
        const a = rot + i * TAU / 4;
        seg(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.6, cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, 0.9, 0.9, "a");
      }
      ell(cx, cy, 1.6, 1.6, "rq");
    });
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8;
      put(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, "u");
    }
    const sy = cy - Math.round(squash * 2);
    part(() => {
      area(cx - 13, sy - 14, cx + 13, sy - 2, (x, y) => {
        const d = Math.hypot(x - cx, y - sy);
        if (d < 10.6 || d > 13.4 || y > sy - 4) return null;
        return d > 12.4 ? "q" : x > cx + 6 ? "r" : "q";
      });
      line(cx - 6, sy - 11, cx - 1, sy - 13, "v");
    });
    part(() => { seg(cx, cy, cx, sy - 12, 1.2, 1.2, "e"); ell(cx, cy, 1.8, 1.8, "rq"); ell(cx, sy - 16, 2.6, 2.6, "mnop"); });
    if (Math.abs(Math.sin(ph)) > 0.4) {
      for (let i = 0; i < 3; i++) {
        const x = cx - dir * 11, y = cy - 6 + i * 5;
        line(Math.max(3, Math.min(65, x)), y, Math.max(3, Math.min(65, x - dir * (2 + (i === 1 ? 2 : 0)))), y, "d");
      }
    }
    if (hop > 3) { spark(cx - dir * 6, 52, 1, "p", "W"); }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speed_bump_16bit;
},
function(){
const roc_bird_16bit = (() => {
  const S = 72, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#3a1c14", b: "#5e2e1a", c: "#854422", d: "#ac622e", e: "#d28c46", h: "#f0bc70",
    t: "#e8d4b0", u: "#fff2d8", W: "#ffffff",
    m: "#c4700e", n: "#f2a51c", o: "#ffd956",
    r: "#565a68", s: "#80869a", q: "#aab0c0", v: "#9cc4e8", w: "#d8ecfc", x: "#d02420"
  };
  function wing(sign, flap) {
    const X = (x) => 34 + sign * Math.round(x * 0.95);
    const tipY = 22 - flap * 17, elbY = 22 - flap * 10;
    part(() => {
      const p = [[X(6), 27], [X(17), elbY - 3], [X(30), tipY]];
      p.push([X(29), tipY + 6], [X(30), tipY + 9], [X(25), tipY + 11 - flap], [X(26), tipY + 15 - flap * 2], [X(20), elbY + 13], [X(20), elbY + 18 - flap * 2], [X(13), elbY + 15], [X(12), 40], [X(6), 37]);
      poly(p, sign < 0 ? "c" : "b");
      for (let i = 0; i < 5; i++) {
        const k = i / 4;
        const ex = 10 + k * 18, ey = (1 - k) * 35 + k * (tipY + 8);
        line(X(8 + k * 12), 29 + (elbY - 24) * k, X(ex), ey + 1, "a");
      }
    });
    part(() => {
      seg(X(5), 27, X(17), elbY, 3.6, 3, sign < 0 ? "e" : "d");
      seg(X(17), elbY, X(29), tipY + 1, 3, 1, sign < 0 ? "e" : "d");
      line(X(6), 25, X(17), elbY - 2, "h");
      line(X(17), elbY - 2, X(28), tipY, "h");
      for (let i = 1; i < 6; i++) {
        const x = 6 + i * 3.4;
        const y = x < 17 ? 27 + (elbY - 27) * (x - 5) / 12 : elbY + (tipY - elbY) * (x - 17) / 12;
        put(X(x), y + 4, "h"); put(X(x + 1), y + 5, "d");
      }
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const flap = Math.sin(ph * 2);
    const bob = Math.round(-Math.cos(ph * 2) * 1.5);
    wing(-1, flap);
    wing(1, flap);
    part(() => {
      poly([[29, 38 + bob], [39, 38 + bob], [43, 50 + bob], [37, 47 + bob], [34, 52 + bob], [31, 47 + bob], [25, 50 + bob]], "c");
      line(34, 40 + bob, 34, 50 + bob, "a"); line(31, 40 + bob, 28, 48 + bob, "a"); line(37, 40 + bob, 40, 48 + bob, "a");
    });
    part(() => {
      ell(34, 31 + bob, 9.5, 12, "bcdee");
      for (let r = 0; r < 4; r++) {
        for (let i = -2; i <= 2; i++) {
          const x = 34 + i * 4 + (r % 2) * 2, y = 29 + r * 3 + bob;
          if (Math.abs(x - 34) < 8 - r * 0.7) { put(x - 1, y, "h"); put(x, y + 1, "h"); put(x + 1, y, "h"); }
        }
      }
    });
    part(() => {
      ell(34, 18 + bob, 9, 8.4, "cdeeh");
      poly([[27, 14 + bob], [24, 8 + bob], [31, 11 + bob], [34, 6 + bob], [37, 11 + bob], [44, 8 + bob], [41, 14 + bob], [34, 12 + bob]], "d");
    });
    for (const sx of [-1, 1]) {
      const ex = 34 + sx * 5;
      part(() => { rect(ex - 1, 15 + bob, 3, 4, "o"); });
      rect(ex - (sx > 0 ? 1 : 0), 16 + bob, 2, 2, "K");
      put(ex - (sx > 0 ? 1 : 0), 16 + bob, "W");
      line(34 + sx * 2, 15 + bob, 34 + sx * 8, 12 + bob, "a");
      line(34 + sx * 2, 14 + bob, 34 + sx * 8, 11 + bob, "a");
    }
    part(() => {
      poly([[31, 18 + bob], [37, 18 + bob], [37, 23 + bob], [34, 28 + bob], [32, 23 + bob]], "n");
      line(32, 19 + bob, 34, 19 + bob, "o");
      line(33, 25 + bob, 34, 27 + bob, "m");
      line(32, 22 + bob, 36, 22 + bob, "m");
    });
    part(() => {
      poly([[26, 52 + bob], [30, 47 + bob], [37, 48 + bob], [42, 52 + bob], [40, 58 + bob], [33, 61 + bob], [27, 58 + bob]], (x, y) => x + y - bob < 84 ? "q" : x + y - bob > 94 ? "r" : "s");
      line(30, 51 + bob, 34, 54 + bob, "r"); line(34, 54 + bob, 33, 58 + bob, "r");
    });
    for (const sx of [-1, 1]) {
      part(() => {
        const x = 34 + sx * 6;
        seg(34 + sx * 4, 41 + bob, x, 46 + bob, 2.4, 1.8, "n");
        seg(x, 46 + bob, x + sx * 3, 52 + bob, 1.6, 1, "n");
        seg(x, 46 + bob, x - sx * 1, 52 + bob, 1.6, 1, "o");
        put(x + sx * 3, 54 + bob, "u"); put(x - sx, 54 + bob, "u");
      });
    }
    for (const [cx, cy, sg] of [[13, 53, 1], [55, 53, -1]]) {
      for (let i = 0; i < 26; i++) {
        const a = sg * (i * 0.24 + ph * 4);
        const r = 2 + i * 0.3;
        const x = cx + Math.cos(a) * r * 1.3, y = cy + Math.sin(a) * r * 0.7;
        if (i % 13 < 9) dot(x, y, i < 12 ? "w" : "v");
      }
    }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return roc_bird_16bit;
},
function(){
const yodeler_16bit = (() => {
  const S = 72, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#a8603c", b: "#d8885c", c: "#f4b080", d: "#ffd4a8",
    h: "#8a4a20", i: "#b86c28", j: "#e09a40",
    g: "#1f4f2c", l: "#2f7a40", m: "#54a854",
    r: "#8e1424", s: "#d02432", t: "#ff6a58",
    u: "#c9c2b0", v: "#f2ede0", W: "#ffffff",
    n: "#4a2a1c", o: "#73452a", p: "#a0663c",
    y: "#ffcc3c", q: "#ff8aa0", w: "#3a86e0", z: "#8cd0ff"
  };
  function scene(f) {
    const ph = f * TAU / N;
    const sing = Math.floor(f / 6) % 4;
    const open = [3, 5, 2, 4][sing];
    const bob = sing % 2 ? -1 : 0;
    part(() => { seg(19, 51, 17, 59, 3.2, 3, "b"); seg(30, 51, 32, 59, 3.2, 3, "a"); });
    part(() => { rect(15, 57, 5, 3, "v"); rect(29, 57, 5, 3, "v"); seg(14, 61, 19, 61, 2, 2, "n"); seg(30, 61, 35, 61, 2, 2, "n"); });
    part(() => { poly([[15, 46], [34, 46], [35, 53], [27, 54], [24, 50], [22, 54], [14, 53]], "o"); line(16, 47, 33, 47, "p"); });
    part(() => {
      poly([[15, 31 + bob], [21, 28 + bob], [30, 28 + bob], [36, 33 + bob], [34, 46], [15, 46]], "v");
      line(33, 36, 33, 45, "u"); line(16, 36, 16, 45, "W");
    });
    part(() => {
      rect(18, 34 + bob, 3, 12 - bob, "l"); rect(29, 34 + bob, 3, 12 - bob, "l");
      poly([[19, 36 + bob], [31, 36 + bob], [32, 44 + bob], [18, 44 + bob]], "l");
      line(20, 37 + bob, 30, 37 + bob, "y");
      line(19, 43 + bob, 31, 43 + bob, "y");
      put(25, 40 + bob, "y"); put(25, 39 + bob, "W"); put(24, 40 + bob, "W"); put(26, 40 + bob, "W"); put(25, 41 + bob, "W");
      put(21, 40 + bob, "s"); put(29, 40 + bob, "s"); put(22, 41 + bob, "t"); put(28, 41 + bob, "t");
    });
    part(() => { rect(14, 45, 22, 3, "n"); rect(23, 45, 4, 3, "y"); });
    part(() => {
      seg(17, 32 + bob, 11, 39, 3.2, 2.8, "v");
      seg(11, 39, 17, 45, 2.6, 2, "c");
      ell(18, 45, 2.6, 2.6, "bcd");
    });
    part(() => {
      ell(26, 20 + bob, 10, 10, "abccd");
      ell(17, 21 + bob, 2.4, 3, "bcd");
    });
    part(() => { poly([[16, 15 + bob], [21, 13 + bob], [23, 17 + bob], [19, 19 + bob], [18, 25 + bob], [15, 22 + bob]], "i"); line(17, 16 + bob, 21, 14 + bob, "j"); });
    if (f % 48 > 20 && f % 48 < 34) { line(24, 19 + bob, 26, 18 + bob, "K"); line(26, 18 + bob, 27, 19 + bob, "K"); line(31, 19 + bob, 32, 18 + bob, "K"); line(32, 18 + bob, 34, 19 + bob, "K"); }
    else { rect(25, 18 + bob, 2, 3, "K"); rect(32, 18 + bob, 2, 3, "K"); put(25, 18 + bob, "W"); put(32, 18 + bob, "W"); }
    rect(22, 22 + bob, 3, 2, "q"); rect(34, 22 + bob, 2, 2, "q");
    put(30, 21 + bob, "b"); put(30, 22 + bob, "b"); put(31, 22 + bob, "b");
    part(() => { ell(30, 26 + bob, 2.8, open * 0.55 + 0.6, "r"); });
    if (open > 2) { line(29, 27 + bob + (open > 3 ? 1 : 0), 31, 27 + bob + (open > 3 ? 1 : 0), "t"); }
    part(() => {
      poly([[17, 13 + bob], [20, 6 + bob], [27, 4 + bob], [33, 6 + bob], [35, 12 + bob]], "l");
      line(21, 7 + bob, 27, 5 + bob, "m");
      seg(13, 13 + bob, 39, 12 + bob, 1.8, 1.4, "g");
      line(18, 11 + bob, 34, 10 + bob, "y");
      line(18, 12 + bob, 34, 11 + bob, "s");
    });
    const sw = Math.round(Math.sin(ph * 4));
    part(() => {
      seg(18, 10 + bob, 11 + sw, 4 + bob, 2, 1, "v");
      line(18, 10 + bob, 11 + sw, 4 + bob, "s");
      put(11 + sw, 4 + bob, "s");
    });
    part(() => {
      seg(32, 32 + bob, 40, 37 + bob, 3, 2.6, "v");
      seg(40, 37 + bob, 38, 29 + bob, 2.4, 2, "c");
      seg(38, 29 + bob, 37, 23 + bob, 2.2, 1.4, "d");
      put(39, 27 + bob, "b"); put(39, 25 + bob, "b");
    });
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 8) % 24) / 24;
      const r = 5 + k * 17;
      for (let a = -0.75; a <= 0.75; a += 0.05) {
        const x = 37 + Math.cos(a) * r, y = 26 + Math.sin(a) * r;
        if (x > 42 && x < 63) { dot(x, y, k < 0.5 ? "y" : "j"); if (k < 0.6) dot(x + 1, y, "j"); }
      }
      const r2 = 20 - k * 15;
      for (let a = -0.6; a <= 0.6; a += 0.06) {
        const x = 63 - Math.cos(a) * r2, y = 49 + Math.sin(a) * r2 * 0.8;
        if (x > 40 && x < 63 && (Math.round(a * 16) & 1)) { dot(x, y, k > 0.5 ? "z" : "w"); }
      }
    }
    const ny = 45 - (f % 24) / 2;
    const nx = 49 + Math.round(Math.sin(ph * 2) * 2);
    part(() => { ell(nx, ny + 12, 2.4, 1.8, "w"); rect(nx + 1, ny + 4, 2, 8, "w"); seg(nx + 2, ny + 4, nx + 5, ny + 7, 0.9, 0.9, "w"); });
    part(() => { const my = 8 + Math.round(Math.sin(ph * 2 + 1) * 2); ell(46, my + 7, 2.4, 1.8, "s"); rect(47, my, 2, 7, "s"); rect(47, my, 6, 2, "s"); });
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yodeler_16bit;
},
function(){
const payment_terminal_16bit = (() => {
  const S = 70, O = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#22283c", b: "#3a4462", c: "#545f84", d: "#7c88ac", e: "#b4c0dc",
    s: "#10303c", t: "#1d5060",
    g: "#149a50", h: "#3fe070", i: "#b6ffc8", W: "#ffffff",
    m: "#b47a10", n: "#eaa818", o: "#ffd956", p: "#fff2a8",
    u: "#1f55a8", v: "#3a86e0", w: "#8cc8ff", r: "#e8413a", y: "#ffc22c"
  };
  function scene(f) {
    const near = f < 14 ? f / 14 : f < 34 ? 1 : f < 44 ? 1 - (f - 34) / 10 : 0;
    const ease = near * near * (3 - 2 * near);
    const ok = f >= 20 && f < 40;
    part(() => {
      poly([[10, 11], [13, 7], [36, 7], [39, 11], [38, 58], [34, 62], [15, 62], [11, 58]], (x) => x < 14 ? "d" : x > 34 ? "b" : "c");
      line(13, 8, 35, 8, "e");
    });
    part(() => {
      rect(14, 12, 21, 19, "a");
      rect(15, 13, 19, 17, ok ? "i" : "s");
    });
    if (ok) {
      const r = f < 22 ? 4 : f < 24 ? 8.4 : 7.2;
      part(() => ell(24, 21.5, r, r, "gghh"));
      line(20, 22, 23, 25, "W"); line(20, 21, 23, 24, "W");
      line(23, 25, 29, 18, "W"); line(23, 24, 29, 17, "W");
    } else {
      rect(17, 15, 9, 2, "w"); rect(17, 19, 15, 1, "t"); rect(17, 21, 11, 1, "t");
      for (let i = 0; i < 3; i++) rect(19 + i * 4, 25, 2, 2, Math.floor(f / 4) % 3 === i ? "h" : "t");
      put(31, 15, "w");
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 16 + c * 7, y = 36 + r * 6;
        const col = r === 3 ? [["r", "r"], ["y", "o"], ["g", "h"]][c] : ["d", "e"];
        const press = !ok && near === 0 && r === 1 && c === (f % 4 > 1 ? 1 : 0);
        part(() => { rect(x, y, 4, 3, press ? col[0] : col[1]); rect(x, y + 3, 4, 1, col[0] === "d" ? "a" : col[0]); put(x, y, "W"); });
      }
    }
    const cx = Math.round(56 - ease * 8), cy = Math.round(32 - ease * 14);
    part(() => {
      poly([[cx - 9, cy - 4], [cx + 6, cy - 9], [cx + 11, cy + 14], [cx - 4, cy + 19]], (x, y) => (x - cx) + (y - cy) < -4 ? "w" : (x - cx) + (y - cy) > 14 ? "u" : "v");
      poly([[cx - 8, cy + 2], [cx + 7, cy - 3], [cx + 8, cy + 1], [cx - 7, cy + 6]], "a");
    });
    part(() => { rect(cx - 2, cy + 9, 7, 5, "o"); rect(cx - 2, cy + 9, 7, 1, "p"); line(cx - 2, cy + 11, cx + 4, cy + 11, "m"); line(cx + 1, cy + 9, cx + 1, cy + 13, "m"); });
    if (f >= 12 && f < 36) {
      for (let k = 0; k < 3; k++) {
        const t = ((f - 12 + k * 4) % 12) / 12;
        const r = 4 + t * 16;
        for (let a = -1.5; a <= 0.2; a += 0.04) {
          const x = 40 + Math.cos(a) * r, y = 16 + Math.sin(a) * r;
          if (y > 3 && x < 63) { dot(x, y, t < 0.5 ? (ok ? "h" : "v") : (ok ? "g" : "w")); if (t < 0.4) dot(x, y + 1, ok ? "i" : "w"); }
        }
      }
    }
    if (ok && f < 30) {
      for (const [x, y, o] of [[8, 8, 0], [43, 46, 3], [8, 40, 5]]) {
        if ((f + o) % 8 < 5) spark(x, y, (f + o) % 8 < 2 ? 1 : 2, "h", "W");
      }
    }
    part(() => { ell(24, 9.5, 1.2, 1.2, ok ? "hh" : "tt"); });
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return payment_terminal_16bit;
},
function(){
const subway_platform_16bit = (() => {
  const S = 70, O = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#8c96ac", b: "#b8c4d8", c: "#dce6f2", d: "#f6faff", W: "#ffffff",
    n: "#0e0a18", m: "#221c34", l: "#3c3454",
    s: "#4e586e", t: "#737e96", u: "#9ea8bc", v: "#d4dcea",
    y: "#e8a812", z: "#ffd83c", p: "#fff6b0",
    r: "#c4222f", g: "#1f8a62", h: "#38b888", q: "#1d3a68", w: "#4a86c8", x: "#a8dcff"
  };
  function scene(f) {
    const tiles = (x, y) => {
      const row = Math.floor((y - 7) / 5);
      const gx = (x + (row % 2) * 4) % 8;
      if ((y - 7) % 5 === 4 || gx === 7) return "b";
      return (y - 7) % 5 === 0 ? "d" : "c";
    };
    part(() => { area(4, 7, 63, 47, (x, y) => tiles(x, y)); });
    rect(4, 7, 60, 3, "s"); rect(4, 10, 60, 1, "a");
    part(() => { rect(4, 17, 26, 8, "g"); rect(5, 18, 24, 2, "h"); ell(10, 21, 2.6, 2.6, "W"); rect(15, 20, 11, 1, "d"); rect(15, 22, 8, 1, "d"); });
    part(() => {
      area(30, 14, 63, 47, (x, y) => {
        if (y < 30 && Math.hypot((x - 47) / 17, (y - 30) / 16) > 1) return null;
        const d = Math.hypot((x - 50) / 13, (y - 36) / 13);
        return d < 0.6 ? "n" : d < 1.05 ? "m" : "l";
      });
    });
    const t = (f + 32) % 48;
    let tx = 99, scale = 0;
    if (t >= 12 && t < 28) { const k = (t - 12) / 16; tx = 60 - (1 - (1 - k) * (1 - k)) * 46; }
    else if (t >= 28 && t < 38) tx = 14;
    else if (t >= 38) { const k = (t - 38) / 10; tx = 14 - k * k * 50; }
    if (t < 16) {
      const r = 0.8 + t / 15 * 2.6;
      const lx = 52 - t * 0.3;
      ell(lx - r - 1, 37, r, r, "p"); ell(lx + r + 1, 37, r, r, "p");
      if (t > 7) { spark(lx - r - 1, 37, Math.floor((t - 6) / 3) + 1, "z", "W"); spark(lx + r + 1, 37, Math.floor((t - 6) / 3), "z", "W"); }
    }
    if (tx < 61) {
      const X = Math.round(tx);
      const clip = (x0, y0, x1, y1, fn) => area(Math.max(4, x0), y0, Math.min(63, x1), y1, fn);
      part(() => {
        clip(X, 20, X + 70, 47, (x, y) => {
          const u = x - X;
          if (u < 0) return null;
          if (u < 8 && y < 20 + (8 - u) * 1.3) return null;
          if (y < 23) return "u";
          if (y < 25) return "W";
          if (y >= 39 && y < 42) return "r";
          if (y > 44) return "s";
          return y > 41 ? "u" : "v";
        });
        clip(X + 3, 27, X + 10, 35, (x, y) => (x - X) + (y - 27) * 0.7 < 5 ? null : (x - X) - (y - 27) < 4 ? "x" : "q");
        const open = t >= 28 && t < 38 ? Math.min(3, Math.min(t - 27, 38 - t)) : 0;
        for (let i = 0; i < 3; i++) {
          const d = X + 14 + i * 19;
          clip(d, 27, d + 8, 45, (x, y) => {
            const u = x - d;
            if (open && u > 4 - open - 1 && u < 4 + open) return "p";
            if (u === 0 || u === 8 || u === 4) return "t";
            return y < 37 ? (u - (y - 27) * 0.5 < 0 ? "x" : "w") : "u";
          });
          clip(d + 11, 27, d + 16, 36, (x, y) => (x - d - 11) + (y - 27) < 4 ? "x" : "q");
        }
      });
      if (X + 2 >= 4) rect(X + 2, 39, 3, 2, "p");
    }
    part(() => {
      rect(4, 47, 60, 3, "v");
      rect(4, 50, 60, 4, "z");
      for (let x = 5; x < 63; x += 3) { put(x, 51, "y"); put(x, 53, "y"); put(x + 1, 52, "p"); }
      rect(4, 54, 60, 5, "u");
      rect(4, 59, 60, 3, "t");
      for (let x = 10; x < 63; x += 12) line(x, 54, x - 3, 58, "a");
    });
    part(() => { box(12, 9, 4, 41, "abd"); });
    part(() => { box(11, 46, 6, 5, "stu"); });
    if (t >= 28 && t < 38 && t % 4 < 2) spark(57, 13, 1, "r", "p");
    else dot(57, 13, "r");
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[1]);
    rect(x, y, w, 1, r[2]);
    rect(x, y, 1, h, r[2]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return subway_platform_16bit;
},
function(){
const braided_river_16bit = (() => {
  const S = 70, O = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#4a3a34", b: "#6e5848", c: "#8c7460",
    r: "#6c7080", s: "#8c909e", t: "#a8acb8", u: "#c8ccd4", v: "#e4e8ee", W: "#ffffff",
    m: "#2a78b4", n: "#46a8dc", o: "#78d0f4", p: "#baf0ff",
    g: "#3f6b34", h: "#649a44", i: "#9cc85c"
  };
  const inside = (x, y) => {
    const nx = (x - 34) / 30, ny = (y - 33) / 23;
    return Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) + Math.sin(x * 0.5 + y * 0.3) * 0.02 <= 1;
  };
  const chans = [
    [(y) => 34 + Math.sin(y * 0.17 + 0.3) * 17, 2.3],
    [(y) => 33 - Math.sin(y * 0.17 + 0.6) * 15, 2],
    [(y) => 34 + Math.sin(y * 0.29 + 2.6) * 9, 1.5],
    [(y) => 36 + Math.sin(y * 0.11 + 3.6) * 22, 1.1]
  ];
  const wet = new Set();
  for (let y = 8; y <= 63; y++) {
    for (let x = 2; x <= 66; x++) {
      if (inside(x, y) && chans.some(([fn, w]) => {
        const slope = (fn(y + 1) - fn(y - 1)) / 2;
        return Math.abs(x - fn(y)) <= w * Math.sqrt(1 + slope * slope);
      })) wet.add(y * 100 + x);
    }
  }
  const water = (x, y) => wet.has(y * 100 + x);
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      area(3, 10, 65, 63, (x, y) => {
        let d = -1;
        for (let k = 0; k <= 7; k++) if (inside(x, y - k)) { d = k; break; }
        if (d < 0) return null;
        if (d === 0) return null;
        return d < 3 ? "c" : (x * 3 + y * 5) % 11 < 2 ? "a" : "b";
      });
      area(3, 10, 65, 57, (x, y) => {
        if (!inside(x, y)) return null;
        const h = (x * 37 + y * 91 + x * y * 7) % 17;
        return h < 2 ? "r" : h < 5 ? "s" : h === 16 ? "u" : "t";
      });
    });
    for (const [x, y, rx] of [[18, 22, 2.4], [45, 17, 2], [53, 38, 2.6], [15, 40, 2], [37, 47, 2.4], [28, 30, 1.8], [46, 29, 1.6], [26, 51, 1.6]]) {
      part(() => ell(x, y, rx, rx * 0.8, "stuv"));
    }
    for (let y = 9; y <= 57; y++) {
      for (let x = 3; x <= 65; x++) {
        if (!water(x, y)) {
          if (inside(x, y) && (water(x - 1, y) || water(x + 1, y))) put(x, y, "r");
          continue;
        }
        const edge = !water(x - 1, y) || !water(x, y - 1);
        const k = (((y - f + Math.floor(x / 3) * 5) % 12) + 12) % 12;
        put(x, y, edge ? "m" : k < 2 ? "p" : k < 5 ? "o" : "n");
      }
    }
    for (let y = 10; y <= 62; y++) {
      for (let x = 3; x <= 65; x++) {
        if (!inside(x, y) && inside(x, y - 1) && water(x, y - 1)) {
          for (let k = 0; k < 6; k++) put(x, y + k, (y + k - f * 2 + x) % 6 < 2 ? "p" : "o");
        }
      }
    }
    for (const [x, y] of [[9, 30], [58, 26], [44, 52], [21, 14]]) {
      part(() => { ell(x, y, 3.2, 2.6, "ghhi"); ell(x + 3, y + 1, 2, 1.8, "ghi"); });
    }
    chans.forEach(([fn], i) => {
      const y = 12 + ((f + i * 13) % 48) * 0.9;
      const x = fn(y);
      if (inside(x, y)) spark(x, y, (f + i * 13) % 6 < 3 ? 1 : 0, "p", "W");
    });
    for (let i = 0; i < 6; i++) {
      const k = ((f * 2 + i * 8) % 24) / 24;
      dot(12 + i * 9 + Math.sin(ph + i), 57 + k * 7, i % 2 ? "o" : "p");
    }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return braided_river_16bit;
},
function(){
const honeycomb_pom_16bit = (() => {
  const S = 72, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#8c1c5c", b: "#c02c78", c: "#ec4c94", d: "#ff7cb0", e: "#ffaccc", h: "#ffdcea",
    m: "#b47a10", n: "#eaa818", o: "#ffd956", p: "#fff2a8", W: "#ffffff",
    u: "#d8c8b0", v: "#fff4e0", w: "#3a86e0", g: "#38b888"
  };
  function scene(f) {
    let o = 1;
    if (f >= 24 && f < 30) o = 1 - (f - 23) / 6;
    else if (f >= 30 && f < 34) o = 0;
    else if (f >= 34 && f < 44) {
      const k = (f - 33) / 10;
      o = 1 - Math.pow(1 - k, 2) + Math.sin(k * Math.PI) * 0.12;
    }
    const sway = Math.sin(f * TAU / 24) * 2.5;
    const cx = 34 + sway, cy = 36;
    const R = 25, rx = Math.max(2.6, R * Math.min(1.06, o)), ry = R - (1 - Math.min(1, o)) * 2;
    line(34, 2, cx, cy - ry, "n");
    line(35, 2, cx + 1, cy - ry, "o");
    part(() => { ell(34, 3.6, 2.2, 2.2, "mno"); });
    if (o > 0.08) {
      part(() => {
        area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
          const scal = 1 + Math.cos(Math.atan2(ny, nx) * 18) * 0.035;
          if (d > scal) return null;
          const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
          const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)))));
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
          let tone = v > 0.85 ? 4 : v > 0.55 ? 3 : v > 0.2 ? 2 : v > -0.15 ? 1 : 0;
          const rowf = lat / 0.3 + 10;
          const row = Math.floor(rowf);
          const colf = lon / 0.44 + 10 + (row % 2) * 0.5;
          const qx = colf - Math.floor(colf) - 0.5, qy = rowf - row - 0.5;
          const hole = Math.abs(qx) * 1.35 + Math.abs(qy) * 1.15;
          if (hole < 0.36) tone = Math.max(0, tone - 2);
          else if (hole < 0.56) tone = Math.min(5, tone + (qy > 0 ? 1 : 0));
          else if (hole > 0.85) tone = Math.max(0, tone - 1);
          return "abcdeh"[tone];
        });
      });
    }
    if (o < 0.95) {
      const w = 2.6 * (1 - o) + 0.6;
      part(() => {
        for (const s of [-1, 1]) {
          const x = cx + s * (o < 0.1 ? 4 : rx);
          if (o < 0.5) {
            seg(x, cy - ry, x, cy + ry, w, w, s < 0 ? "o" : "n");
            line(x - 1, cy - ry + 1, x - 1, cy + ry - 1, s < 0 ? "p" : "o");
          }
        }
        if (o < 0.1) for (let y = Math.round(cy - ry) + 1; y < cy + ry; y++) rect(cx - 2, y, 5, 1, ["d", "c", "b"][y % 3]);
      });
    }
    part(() => { ell(cx, cy - ry, 4, 2, "mnop"); });
    part(() => { ell(cx, cy + ry, 3, 1.6, "mno"); });
    part(() => {
      const tl = Math.sin(f * TAU / 24 - 1) * 2;
      seg(cx, cy + ry + 1, cx + tl * 0.5, cy + ry + 3, 0.8, 0.8, "n");
    });
    if (f >= 40 || f < 3) {
      const r = f >= 40 ? f - 39 : f + 9;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.4;
        const x = cx + Math.cos(a) * (27 + r * 0.4), y = cy + Math.sin(a) * (26 + r * 0.3);
        if (x > 3 && x < 64 && y > 5 && y < 63) spark(x, y, r < 4 || r > 9 ? 1 : 0, ["o", "w", "g", "d"][i % 4], "W");
      }
    } else {
      for (const [x, y, off] of [[8, 14, 0], [60, 20, 8], [9, 56, 14], [59, 55, 4]]) {
        if ((f + off) % 20 < 6) spark(x, y, (f + off) % 20 < 3 ? 1 : 2, "o", "W");
      }
    }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return honeycomb_pom_16bit;
}
]);
