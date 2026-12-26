window.pixelBatch("5531-16bit",[
function(){
const quoll_16bit = (() => {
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
    K: "#251728", a: "#3a2220", b: "#5c3628", c: "#80502f", d: "#a8713f", e: "#cf9a5e",
    s: "#c9a889", t: "#f0dcc0", u: "#fff8ea", W: "#ffffff",
    p: "#d8637a", q: "#ff9aac",
    w: "#4a3024", x: "#74503a", y: "#9c7250", g: "#2f6b3a", h: "#53a04c", i: "#8fd06a"
  };
  function spot(x, y, big) {
    if (big) { rect(x, y, 2, 2, "u"); put(x + 2, y + 1, "t"); put(x, y + 2, "t"); }
    else { put(x, y, "u"); put(x + 1, y, "t"); }
  }
  function leaf(x, y, dx, dy) {
    part(() => {
      seg(x, y, x + dx * 0.5, y + dy * 0.5, 0.8, 2.4, "h");
      seg(x + dx * 0.5, y + dy * 0.5, x + dx, y + dy, 2.4, 0.4, "h");
      line(x, y, x + dx * 0.8, y + dy * 0.8, "i");
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const wag = Math.sin(ph * 2);
    part(() => {
      let px = 22, py = 40;
      for (let i = 1; i <= 16; i++) {
        const k = i / 16;
        const x = 22 - Math.sin(k * 2.2) * 14 + wag * k * k * 2, y = 40 - k * 27 + wag * k * 1.5;
        seg(px, py, x, y, 3.2 + Math.sin(k * 3) * 1.6, 3.2 + Math.sin(k * 3 + 0.3) * 1.2, "b");
        px = x; py = y;
      }
      for (let i = 1; i <= 14; i++) {
        const k = i / 16;
        const x = 22 - Math.sin(k * 2.2) * 14 + wag * k * k * 2, y = 40 - k * 27 + wag * k * 1.5;
        put(x - 2, y - 1, "c"); put(x - 2, y, "d"); put(x + 2, y + 1, "a");
      }
    });
    part(() => { seg(21, 44, 19, 51, 3, 2.2, "a"); seg(41, 45, 45, 51, 2.6, 2, "a"); });
    part(() => {
      const br = Math.sin(ph) * 0.6;
      ell(33, 40, 16, 10.5 + br, "abccd");
      seg(26, 46, 40, 46, 2.5, 2.5, "s");
      spot(22, 36, true); spot(30, 33, true); spot(38, 36, false); spot(27, 41, false);
      spot(35, 41, true); spot(19, 41, false); spot(42, 42, false);
    });
    part(() => { seg(27, 45, 29, 52, 3.6, 2.4, "c"); seg(29, 52, 33, 52, 1.6, 1.4, "q"); });
    part(() => { seg(44, 42, 50, 51, 3, 2.2, "c"); seg(50, 52, 53, 52, 1.6, 1.4, "q"); });
    const tw = f % 12 < 6 ? 0 : -1;
    const ear = f % 24 >= 20 ? 1 : 0;
    part(() => { ell(41, 19 + ear, 4, 6, "abc"); ell(41.5, 20 + ear, 2, 4, "pq"); });
    part(() => {
      ell(47, 30, 10.5, 10, "abcde");
      poly([[50, 24], [62, 32 + tw], [61, 35 + tw], [50, 39]], "d");
      poly([[48, 34], [60, 35 + tw], [52, 40], [46, 39]], "t");
      line(48, 39, 52, 39, "s");
      spot(41, 27, false); spot(45, 23, true); spot(39, 33, false);
    });
    part(() => { ell(52, 20 - ear, 4, 6, "bcd"); ell(52, 21 - ear, 2, 4, "pq"); });
    part(() => { ell(61, 32.5 + tw, 2.6, 2.4, "ppq"); });
    const bl = f % 48;
    if (bl === 30 || bl === 31) line(49, 29, 53, 29, "K");
    else { ell(51, 28.5, 2.8, 3, "K"); rect(50, 27, 2, 2, "W"); put(52, 30, "s"); }
    line(55, 37 + tw, 59, 36 + tw, "a");
    dot(58, 39, "a"); dot(59, 40, "a"); dot(60, 29 + tw * 2, "a"); dot(62, 28 + tw * 2, "a");
    part(() => {
      seg(5, 56, 62, 55, 3, 2.6, "x");
      line(6, 54, 60, 53, "y");
      line(6, 58, 60, 57, "w");
      line(14, 56, 22, 56, "w"); line(36, 55, 46, 55, "w");
      seg(16, 57, 11, 62, 1.6, 1, "x");
    });
    leaf(57, 56, 5, 7);
    leaf(55, 57, -3, 7);
    leaf(11, 61, -5, 2);
    put(30, 53, "q"); put(32, 53, "q"); put(51, 53, "q");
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
return quoll_16bit;
},
function(){
const dialysis_machine_16bit = (() => {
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
    K: "#251728", a: "#6c7492", b: "#98a2bc", c: "#c3cbdc", d: "#e6ebf4", e: "#ffffff",
    n: "#123040", g: "#2fd06a", h: "#b6ffc8", i: "#1d6a40",
    r: "#8c1226", s: "#d22a3a", t: "#ff6a62", u: "#ffc0b8",
    v: "#4d9fd0", w: "#bfe8ff", y: "#ffc83c"
  };
  function tube(p, f) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let k = 0; k < n; k++) pts.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    pts.push(p[p.length - 1]);
    part(() => { for (const [x, y] of pts) seg(x, y, x, y, 1.6, 1.6, "s"); });
    pts.forEach(([x, y], i) => {
      const m = (((i - f) % 8) + 8) % 8;
      if (m < 3) put(x, y, "t");
      if (m === 0) put(x, y, "u");
      if (m === 5 || m === 6) put(x, y, "r");
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    part(() => { ell(20, 60, 3, 3, "aab"); ell(44, 60, 3, 3, "aab"); });
    part(() => { box(15, 54, 35, 4, "abc"); });
    part(() => {
      rect(15, 7, 34, 46, "d");
      rect(15, 7, 34, 2, "e"); rect(15, 7, 2, 46, "e");
      rect(45, 9, 4, 44, "c"); rect(15, 51, 34, 2, "b");
      rect(18, 27, 28, 1, "b");
    });
    part(() => {
      rect(19, 10, 26, 14, "n");
      let last = 17;
      for (let x = 21; x <= 42; x++) {
        const m = (x + f) % 12;
        const y = m === 4 ? 13 : m === 5 ? 20 : m === 6 ? 15 : 17;
        line(x - 1, last, x, y, "g");
        last = y;
      }
      rect(21, 22, 6, 1, "v"); rect(30, 22, 4 + (f % 24) / 4, 1, "y");
      put(21, 11, "w"); put(22, 11, "w"); put(20, 12, "w");
    });
    part(() => {
      ell(28, 39, 10, 10, "bccde");
      ell(28, 39, 7.4, 7.4, "a");
    });
    for (let i = 0; i <= 36; i++) {
      const a = Math.PI * 0.75 + i / 36 * Math.PI * 1.5;
      seg(28 + Math.cos(a) * 6, 39 + Math.sin(a) * 6, 28 + Math.cos(a) * 6, 39 + Math.sin(a) * 6, 1.1, 1.1, (((i - f) % 8) + 8) % 8 < 3 ? "t" : "s");
    }
    part(() => {
      const a = ph * 3;
      seg(28 - Math.cos(a) * 4.5, 39 - Math.sin(a) * 4.5, 28 + Math.cos(a) * 4.5, 39 + Math.sin(a) * 4.5, 1.4, 1.4, "d");
      ell(28 + Math.cos(a) * 4.5, 39 + Math.sin(a) * 4.5, 2.2, 2.2, "bde");
      ell(28 - Math.cos(a) * 4.5, 39 - Math.sin(a) * 4.5, 2.2, 2.2, "bde");
      ell(28, 39, 1.8, 1.8, "ab");
    });
    tube([[22, 44], [20, 49], [13, 49], [10, 44], [10, 32], [13, 29]], f);
    tube([[34, 44], [37, 49], [50, 49], [55, 45]], f);
    tube([[55, 20], [55, 9], [52, 4], [45, 4], [42, 7]], f);
    part(() => {
      cyl(52, 22, 8, 22, "abcde");
      rect(54, 25, 4, 16, "s");
      for (let y = 25; y < 41; y++) {
        put(55 + (y % 2), y, ((y + f) % 6) < 2 ? "u" : "t");
      }
      box(51, 18, 10, 5, "rst");
      box(51, 43, 10, 5, "rst");
    });
    const on = f % 12 < 6;
    part(() => { ell(42, 33, 2.6, 2.6, on ? "ggh" : "i"); });
    if (on) { dot(42, 29, "g"); dot(46, 33, "g"); dot(45, 30, "g"); }
    part(() => { rect(40, 39, 4, 3, "y"); rect(40, 44, 4, 3, f % 24 < 12 ? "v" : "w"); });
    rect(19, 29, 6, 1, "b");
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
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const v = Math.max(0, 1 - Math.abs(u - 0.32) * 1.5);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < Math.round(h); j++) put(x + i, y + j, c);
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
return dialysis_machine_16bit;
},
function(){
const siphon_demo_16bit = (() => {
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
    K: "#251728", a: "#1f5aa8", b: "#2f86d8", c: "#57b4f4", d: "#a6e2ff", e: "#e6f8ff", W: "#ffffff",
    g: "#8ea4c4", h: "#c6d6ec", w: "#6b3b22", x: "#9c5c30", y: "#c98945",
    m: "#6c7492", n: "#c3cbdc"
  };
  function scene(f) {
    const refill = f >= 36;
    const k = refill ? 1 - (f - 36) / 12 : f / 36;
    const hi = Math.round(17 + k * 13);
    const lo = Math.round(55 - k * 8);
    part(() => { box(4, 37, 29, 4, "wxy"); box(7, 41, 4, 20, "wxy"); box(26, 41, 4, 20, "wxy"); rect(11, 50, 15, 2, "w"); });
    part(() => {
      rect(6, 11, 25, 26, "h");
      rect(8, 13, 21, 22, "e");
      rect(8, hi, 21, 35 - hi, "b");
      rect(8, hi, 21, 1, "d");
      rect(8, hi + 1, 21, 1, "c");
      rect(23, hi + 2, 6, 33 - hi, "a");
      rect(9, 14, 2, 18, "W");
      rect(5, 11, 27, 2, "g");
      for (let y = 17; y < 34; y += 5) rect(25, y, 4, 1, "m");
    });
    part(() => {
      area(38, 42, 64, 62, (x, y) => {
        const nx = (x - 51) / 12.5, ny = (y - 44) / 17;
        if (nx * nx + ny * ny > 1 || y < 44) return null;
        if (y < lo) return nx < -0.6 ? "W" : "e";
        if (y === lo) return "d";
        if (y === lo + 1) return "c";
        return nx > 0.35 ? "a" : "b";
      });
      rect(37, 43, 29 - 1, 2, "g");
      rect(37, 43, 27, 1, "h");
    });
    part(() => { rect(45, 60, 13, 3, "g"); });
    const pts = [];
    const add = (x, y) => pts.push([x, y]);
    for (let y = 32; y > 10; y--) add(20, y);
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + i / 40 * Math.PI;
      add(33 + Math.cos(a) * 13, 11 + Math.sin(a) * 6);
    }
    for (let y = 11; y <= 52; y++) add(46 + Math.max(0, Math.min(2, (y - 30) / 4)), y);
    part(() => { for (const [x, y] of pts) seg(x, y, x, y, 2.3, 2.3, "d"); });
    for (const [x, y] of pts) seg(x, y, x, y, 1.1, 1.1, "c");
    for (let i = 0; i < pts.length; i++) {
      const m = (((i - f * 2) % 16) + 16) % 16;
      const [x, y] = pts[i];
      if (m === 0) { rect(x - 1, y - 1, 2, 2, "W"); }
      if (m === 6) put(x + 1, y, "e");
      if (m === 11 || m === 12) put(x, y, "b");
    }
    const q = (f % 8) / 8;
    dot(44 - q * 3, lo - 1 - q * 3, "c"); dot(52 + q * 3, lo - 1 - q * 3, "c");
    put(45 + (f % 3), lo, "W"); put(50 - (f % 3), lo, "W");
    part(() => { rect(3, 3, 8, 3, "m"); rect(9, 3, 3, 5, "n"); rect(5, 1 + 1, 3, 2, "m"); });
    if (refill) {
      for (let y = 9; y < hi; y++) {
        put(10, y, (y - f * 2) % 4 === 0 ? "d" : "c");
        put(11, y, "b");
      }
      dot(8, hi - 1 - (f % 2), "d"); dot(14, hi - 2 + (f % 2), "d");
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
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[1]);
    rect(x, y, w, 1, r[2]);
    rect(x, y, 1, h, r[2]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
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
return siphon_demo_16bit;
},
function(){
const shuka_cloth_16bit = (() => {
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
    K: "#251728", r: "#8e1220", s: "#c41c28", t: "#e8332f", u: "#ff6a50",
    n: "#141c4a", m: "#26307a",
    a: "#4a2418", b: "#6e3a22", c: "#96542e", d: "#b87444",
    y: "#ffd23c", g: "#2fa860", v: "#2f7ad8", W: "#ffffff", o: "#ff8a24"
  };
  function plaid(x, y, sx, sy, light) {
    const gx = (((x - sx) % 9) + 9) % 9, gy = (((y - sy) % 9) + 9) % 9;
    const vx = gx < 2, hy = gy < 2;
    if (vx && hy) return "n";
    if (vx || hy) return light < -0.4 ? "n" : "m";
    if (gx === 5 || gy === 5) return light > 0.3 ? "u" : "t";
    return light > 0.4 ? "t" : light < -0.3 ? "r" : "s";
  }
  function scene(f) {
    const ph = f * TAU / N;
    const wave = (x) => Math.sin(x * 0.28 - ph * 3);
    part(() => {
      area(36, 25, 64, 58, (x, y) => {
        const k = Math.max(0, (x - 38) / 24);
        if (k > 1) return null;
        const top = 27 + k * 2 + wave(x) * 3.5 * k;
        const bot = 56 - k * 12 + wave(x + 4) * 4 * k;
        if (y < top || y > bot) return null;
        const l = Math.cos(x * 0.28 - ph * 3) * (0.3 + k);
        return plaid(x, y - Math.round(wave(x) * 3 * k), 40, 30, l);
      });
    });
    part(() => { seg(27, 53, 25, 62, 3, 2.2, "b"); seg(39, 53, 41, 62, 3, 2.2, "b"); });
    part(() => { rect(21, 61, 8, 3, "o"); rect(38, 61, 8, 3, "o"); });
    part(() => {
      const sw = Math.round(Math.sin(ph * 2));
      poly([[24, 25], [42, 25], [48, 34], [50 + sw, 56], [40, 58], [32, 56], [22, 58], [16 + sw, 55], [18, 35]], (x, y) => {
        const l = (x < 25 ? 0.6 : x > 42 ? -0.5 : 0) + Math.sin(x * 0.55 + y * 0.12) * 0.4;
        return plaid(x, y, 20, 29, l);
      });
    });
    part(() => {
      poly([[20, 28], [28, 25], [47, 46], [43, 52]], (x, y) => plaid(x + y, y - x, 2, 3, x + y < 68 ? 0.5 : 0));
      line(20, 28, 43, 52, "u");
    });
    part(() => { seg(21, 30, 13, 43, 3, 2.2, "c"); ell(13, 44, 2.6, 2.6, "bcd"); });
    part(() => { seg(12, 6, 10, 62, 1.1, 1.1, "b"); line(12, 6, 10, 62, "d"); });
    part(() => { ell(12.5, 44, 2.6, 2.4, "bcd"); });
    part(() => { rect(30, 21, 8, 6, "b"); });
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      ell(34, 14 + bob, 9, 10, "abccd");
      ell(34, 9 + bob, 8.5, 5, "a");
      ell(25, 15 + bob, 1.6, 2.4, "bc");
      ell(43, 15 + bob, 1.6, 2.4, "bc");
    });
    for (const x of [30, 37]) {
      if (f % 48 === 25 || f % 48 === 26) line(x, 15 + bob, x + 1, 15 + bob, "K");
      else { rect(x, 14 + bob, 2, 3, "K"); put(x, 14 + bob, "W"); }
    }
    line(32, 20 + bob, 36, 20 + bob, "a"); put(31, 19 + bob, "a"); put(37, 19 + bob, "a");
    line(33, 19 + bob, 35, 19 + bob, "W");
    for (let i = 0; i < 9; i++) line(29 + i, 8 + bob, 29 + i, 8 + bob, i % 2 ? "y" : "s");
    put(25, 18 + bob, "y"); put(43, 18 + bob, "y"); put(25, 19 + bob, "v"); put(43, 19 + bob, "v");
    part(() => {
      const cols = ["W", "y", "v", "g"];
      cols.forEach((c, r) => {
        const rx = 6 + r * 2.6, ry = 2 + r * 2.4;
        for (let i = 0; i <= 30; i++) {
          const a = i / 30 * Math.PI;
          const x = 34 + Math.cos(a) * rx, y = 24 + Math.sin(a) * ry;
          rect(x, y, 2, 2, i % 5 === 0 ? "o" : c);
        }
      });
    });
    if (f % 16 < 4) spark(29 + Math.floor(f / 16) * 4, 31, 1, "y", "W");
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
return shuka_cloth_16bit;
},
function(){
const tooth_section_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#9fb4d0", b: "#d5e2f0", c: "#f2f7fc", W: "#ffffff",
    m: "#b9812c", n: "#e3ab45", o: "#f7cd68", p: "#ffe59a",
    r: "#8c1226", s: "#d8303e", t: "#ff6a64", u: "#ffb4a8",
    g: "#b84e66", h: "#e4788a", i: "#ffa6ae",
    y: "#fff36a", v: "#4a78d8"
  };
  function scene(f) {
    const t = f % 24;
    const beat = t < 3 ? 1 : t >= 6 && t < 9 ? 1 : 0;
    const outer = [[15, 11], [19, 6], [25, 5], [30, 9], [34, 11], [38, 9], [43, 5], [49, 6], [53, 11], [55, 20], [52, 29], [49, 36], [50, 46], [48, 57], [45, 62], [42, 59], [40, 49], [37, 41], [34, 39], [31, 41], [28, 49], [26, 59], [23, 62], [20, 57], [18, 46], [19, 36], [16, 29], [13, 20]];
    part(() => {
      poly(outer, (x, y) => y > 33 ? (x < 23 ? "p" : x > 45 ? "n" : "o") : x < 19 ? "W" : x > 48 ? "a" : x > 43 ? "b" : "c");
    });
    const dentin = [[20, 15], [24, 11], [29, 14], [34, 17], [39, 14], [44, 11], [48, 15], [49, 23], [46, 31], [46, 44], [45, 56], [43, 55], [41, 46], [37, 37], [34, 35], [31, 37], [27, 46], [25, 55], [23, 56], [22, 44], [22, 31], [19, 23]];
    poly(dentin, (x, y) => x < 24 ? "p" : x > 43 ? "n" : "o");
    for (let i = 0; i < 6; i++) {
      line(21 + i, 17 + i * 2, 24 + i, 19 + i * 2, "p");
      line(47 - i, 17 + i * 2, 44 - i, 19 + i * 2, "n");
    }
    const pulp = beat ? "t" : "s";
    part(() => {
      poly([[26, 20], [29, 22], [34, 25], [39, 22], [42, 20], [43, 27], [40, 33], [37, 35], [34, 33], [31, 35], [28, 33], [25, 27]], pulp);
      seg(28, 31, 26, 38, 2.6, 2, pulp); seg(26, 38, 25, 46, 2, 1.6, pulp); seg(25, 46, 24, 55, 1.6, 1, pulp);
      seg(40, 31, 42, 38, 2.6, 2, pulp); seg(42, 38, 43, 46, 2, 1.6, pulp); seg(43, 46, 44, 55, 1.6, 1, pulp);
    });
    line(27, 23, 28, 29, "u"); put(29, 24, "u");
    const paths = [
      [[24, 56], [25, 46], [27, 37], [30, 31], [34, 29]],
      [[44, 56], [43, 46], [41, 37], [38, 31], [34, 29]],
      [[34, 29], [31, 25], [28, 22]],
      [[34, 29], [37, 25], [40, 22]]
    ];
    paths.forEach((p) => {
      for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], beat ? "y" : "u");
    });
    paths.forEach((p, n) => {
      const k = (t / 24) * (p.length - 1);
      const i = Math.floor(k), q = k - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * q, y = p[i][1] + (p[i + 1][1] - p[i][1]) * q;
      rect(x, y, 2, 2, "y"); put(x, y, "W");
    });
    part(() => {
      poly([[5, 36], [10, 32], [18, 33], [20, 38], [19, 46], [21, 56], [5, 56]], "h");
      poly([[63, 36], [58, 32], [50, 33], [48, 38], [49, 46], [47, 56], [63, 56]], "h");
    });
    for (const [x, y] of [[8, 35], [9, 34], [10, 34], [11, 34], [54, 34], [55, 34], [56, 34], [57, 35]]) put(x, y, "i");
    rect(6, 52, 13, 4, "g"); rect(50, 52, 13, 4, "g");
    for (const [x, y] of [[9, 42], [13, 47], [58, 43], [54, 49]]) rect(x, y, 2, 2, "i");
    part(() => { rect(19, 11, 3, 6, "W"); put(23, 9, "W"); put(24, 9, "W"); });
    if (beat) {
      const r = t % 6 + 1;
      spark(34, 29, r, "y", "W");
      for (const [x, y] of [[21, 26], [47, 26], [34, 20]]) spark(x, y, 1, "y", "W");
    }
    if (t >= 12 && t < 18) spark(52, 8, t < 15 ? 2 : 1, "b", "W");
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
return tooth_section_16bit;
},
function(){
const senet_board_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#14306a", b: "#1f4c9c", c: "#3370c4", d: "#58a0e0", e: "#a8d8f8",
    w: "#6b3b22", x: "#9c5c30", y: "#c98945", z: "#e9b56a",
    m: "#a87c1c", n: "#dcae2e", o: "#ffd956", p: "#fff2a8",
    s: "#bda98c", t: "#e8dcc0", u: "#fffaea", W: "#ffffff"
  };
  const CX = (i) => 9 + i * 5.6;
  function cone(x, y) {
    part(() => {
      poly([[x - 3.4, y + 1], [x - 0.5, y - 8], [x + 1, y - 8], [x + 3.6, y + 1]], (px) => px < x - 1 ? "u" : px > x + 1 ? "s" : "t");
      rect(x - 3, y, 7, 2, "s");
      ell(x, y - 8, 1.6, 1.6, "tuW");
    });
  }
  function spool(x, y) {
    part(() => {
      poly([[x - 3.5, y - 7], [x + 3.5, y - 7], [x + 1.2, y - 3], [x + 3.5, y + 1], [x - 3.5, y + 1], [x - 1.2, y - 3]], (px) => px < x - 1 ? "o" : px > x + 1 ? "m" : "n");
      line(x - 3, y - 7, x + 2, y - 7, "p");
      line(x - 1, y - 3, x + 1, y - 3, "m");
    });
  }
  function scene(f) {
    part(() => {
      rect(5, 24, 58, 21, "b");
      rect(5, 24, 58, 1, "d");
      rect(5, 45, 58, 5, "a");
      rect(5, 45, 58, 1, "c");
      for (let x = 9; x < 60; x += 7) { put(x, 47, "o"); put(x + 1, 48, "n"); }
    });
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 10; i++) {
        const x = Math.round(CX(i) - 2.5), y = 26 + r * 6;
        rect(x, y, 5, 5, (i + r) % 2 ? "c" : "d");
        rect(x, y, 5, 1, "e");
        rect(x + 4, y + 1, 1, 4, "b");
        if ((r === 0 && i === 7) || (r === 2 && i === 4)) { put(x + 2, y + 1, "o"); put(x + 1, y + 2, "o"); put(x + 3, y + 2, "o"); put(x + 2, y + 3, "o"); }
        if (r === 1 && i === 1) { rect(x + 1, y + 2, 3, 1, "a"); rect(x + 2, y + 1, 1, 3, "a"); }
      }
    }
    part(() => { box(7, 50, 5, 5, "wxy"); box(56, 50, 5, 5, "wxy"); });
    spool(CX(8), 30);
    cone(CX(1), 30);
    spool(CX(3), 42);
    cone(CX(9), 42);
    const step = Math.floor(f / 8), q = (f % 8) / 8;
    const stops = [2, 3, 4, 5, 6, 7, 2];
    const from = stops[step], to = stops[step + 1];
    const hx = CX(from) + (CX(to) - CX(from)) * q;
    const hy = 36 - Math.sin(q * Math.PI) * (step === 5 ? 15 : 8);
    rect(hx - 2, 37, 5, 1, "a");
    cone(hx, hy);
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 12;
      const ph = (f + i * 5) * TAU / 16;
      const rolling = f < 24;
      const hop = rolling ? Math.round(Math.abs(Math.sin(ph)) * 3) : 0;
      const tilt = rolling ? Math.sin(ph + i) * 2.5 : (i % 2 ? 1 : -1);
      const face = rolling ? Math.floor((f + i * 3) / 3) % 2 : i % 2;
      part(() => {
        seg(x, 58 - hop - tilt, x + 8, 58 - hop + tilt, 2.2, 2.2, face ? "z" : "x");
        line(x, 57 - hop - tilt, x + 8, 57 - hop + tilt, face ? "u" : "y");
        if (!face) { put(x + 2, 58 - hop - tilt / 2, "o"); put(x + 6, 58 - hop + tilt / 2, "o"); }
      });
    }
    if (step === 5 && q > 0.5) spark(CX(7), 23, 2, "o", "W");
    if (f >= 40) spark(CX(2), 24, f % 4 < 2 ? 1 : 2, "p", "W");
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
return senet_board_16bit;
},
function(){
const church_pew_16bit = (() => {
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
    K: "#251728", a: "#2c1612", b: "#4a2418", c: "#6b3620", d: "#8c4c2a", e: "#b06c3a", h: "#d89a58",
    r: "#a8324a", s: "#e8607a", y: "#d99c2c", z: "#ffd75a", u: "#2c7c9c", v: "#62c4d8", W: "#ffffff", q: "#fff4c4",
    m: "#8a2038", n: "#c4344a"
  };
  function side(x) {
    part(() => {
      poly([[x, 24], [x + 1, 19], [x + 3, 15], [x + 5, 13], [x + 7, 15], [x + 9, 19], [x + 10, 24], [x + 10, 60], [x, 60]], "c");
      rect(x, 23, 2, 37, "e");
      rect(x + 8, 23, 3, 37, "b");
      ell(x + 5, 21, 2.4, 2.4, "a");
      ell(x + 2.8, 24, 2, 2, "a");
      ell(x + 7.2, 24, 2, 2, "a");
      put(x + 5, 21, "h");
      rect(x + 3, 30, 5, 22, "b");
      rect(x + 3, 30, 1, 22, "a");
      rect(x + 7, 31, 1, 21, "e");
      poly([[x + 3, 30], [x + 5, 27], [x + 8, 30]], "b");
      line(x + 5, 33, x + 5, 49, "d");
      line(x + 3, 41, x + 7, 41, "d");
      rect(x, 56, 11, 4, "d");
      rect(x, 56, 11, 1, "h");
    });
    part(() => ell(x + 5, 11, 2.8, 2.8, "bcdeh"));
  }
  function scene(f) {
    part(() => {
      rect(12, 19, 44, 24, "c");
      for (let y = 19; y < 43; y += 8) { rect(12, y, 44, 1, "e"); rect(12, y + 6, 44, 1, "b"); rect(12, y + 7, 44, 1, "a"); }
      for (let i = 0; i < 4; i++) { line(16 + i * 11, 22, 22 + i * 11, 22, "d"); line(19 + i * 9, 30, 24 + i * 9, 30, "b"); }
    });
    part(() => { rect(12, 16, 44, 4, "d"); rect(12, 16, 44, 1, "h"); rect(12, 19, 44, 1, "b"); });
    part(() => {
      poly([[11, 40], [57, 40], [60, 48], [8, 48]], "e");
      line(12, 41, 56, 41, "h");
      line(11, 45, 57, 45, "d");
    });
    part(() => { rect(8, 49, 52, 5, "c"); rect(8, 49, 52, 1, "h"); rect(8, 53, 52, 1, "a"); });
    part(() => { rect(17, 54, 34, 3, "b"); });
    part(() => { rect(33, 39, 11, 6, "m"); rect(33, 39, 11, 2, "n"); line(36, 42, 40, 42, "z"); line(38, 40, 38, 44, "z"); });
    side(3);
    side(54);
    const pos = -18 + ((f + 22) % 48) * 2.2;
    const map = [{ b: "m", c: "r", d: "r", e: "s", h: "q", a: "m" }, { b: "y", c: "y", d: "z", e: "z", h: "q", a: "d" }, { b: "u", c: "u", d: "v", e: "v", h: "q", a: "u" }];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const k = x + y * 0.6 - pos;
        if (k < 0 || k >= 18) continue;
        const band = map[Math.floor(k / 6)];
        if (band[g[i]] && !(k % 6 < 1 && (x + y) % 2)) g[i] = band[g[i]];
      }
    }
    const sp = [[20, 42, 0], [44, 44, 16], [28, 17, 32], [50, 27, 8], [16, 50, 24], [8, 11, 40]];
    for (const [x, y, off] of sp) {
      const k = (f + off) % 48;
      if (k < 9) spark(x, y, k < 3 ? 1 : k < 6 ? 2 : 1, "z", "W");
    }
    for (let i = 0; i < 6; i++) {
      const x = 16 + i * 8 + Math.sin(f * TAU / N + i) * 2, y = 5 + ((i * 7 + f / 4) % 12);
      if (i % 2 === 0) dot(x, y, "z");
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
return church_pew_16bit;
},
function(){
const teh_tarik_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#545c74", b: "#7e88a2", c: "#aeb8cc", d: "#d8e0ec", e: "#ffffff",
    m: "#6e3618", n: "#a85c28", o: "#d0864a", p: "#e8b47a", q: "#f8dcb0", u: "#fff6e6", W: "#ffffff"
  };
  function cup(cx, cy, tilt, foam, f) {
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const at = (u, v) => [cx + u * co - v * si, cy + u * si + v * co];
    part(() => {
      const [h0, h1] = at(tilt > 0 ? -11 : -11, -2);
      const sideSign = cx > 34 ? 1 : -1;
      const [a0, a1] = at(sideSign * 8, -4), [b0, b1] = at(sideSign * 12, -2), [c0, c1] = at(sideSign * 12, 3), [d0, d1] = at(sideSign * 7, 5);
      line(a0, a1, b0, b1, "c"); line(b0, b1, c0, c1, "b"); line(c0, c1, d0, d1, "a");
      seg(a0, a1, b0, b1, 1.2, 1.2, "c"); seg(b0, b1, c0, c1, 1.2, 1.2, "b"); seg(c0, c1, d0, d1, 1.2, 1.2, "a");
    });
    part(() => {
      const p = [at(-9, -8), at(9, -8), at(7, 9), at(-7, 9)];
      poly(p, (x, y) => {
        const u = (x - cx) * co + (y - cy) * si;
        return u < -6 ? "c" : u < -3 ? "e" : u < 1 ? "d" : u < 5 ? "c" : u < 7 ? "b" : "a";
      });
      const [a0, a1] = at(-8, -5), [b0, b1] = at(8, -5);
      line(a0, a1, b0, b1, "a");
      const [c0, c1] = at(-7, 6), [d0, d1] = at(7, 6);
      line(c0, c1, d0, d1, "b");
    });
    part(() => {
      const p = [];
      for (let i = 0; i < 20; i++) p.push(at(Math.cos(i * TAU / 20) * 9.5, -8 + Math.sin(i * TAU / 20) * 2.8));
      poly(p, "e");
      const q = [];
      for (let i = 0; i < 20; i++) q.push(at(Math.cos(i * TAU / 20) * 7.4, -7.6 + Math.sin(i * TAU / 20) * 1.6));
      poly(q, "n");
    });
    if (foam > 0) {
      const b = Math.floor(f / 3) % 2;
      const [fx, fy] = at(0, -9);
      part(() => {
        ell(fx - 4, fy, 3.6 + (b ? 0.6 : 0), 2.8 * foam + 0.5, "pquu");
        ell(fx + 4, fy, 3.6 + (b ? 0 : 0.6), 2.8 * foam + 0.5, "pquu");
        ell(fx, fy - 2 * foam, 4.4, 3.4 * foam + 0.5, "pquuW");
      });
      put(fx - 3, fy - 1, "p"); put(fx + 3, fy + (b ? 0 : -1), "o"); put(fx + 1, fy - 3 * foam, "W");
    }
  }
  function scene(f) {
    const ph = f * TAU / N;
    const c = Math.cos(ph);
    const yr = 34 - 19 * c, yl = 34 + 19 * c;
    const rightHigh = c > 0;
    const amt = Math.max(0, Math.min(1, (Math.abs(c) - 0.25) / 0.4));
    const tr = rightHigh ? -0.95 * amt : 0, tl = rightHigh ? 0 : 0.95 * amt;
    const lowX = rightHigh ? 20 : 48, lowY = rightHigh ? yl : yr;
    const hiX = rightHigh ? 48 : 20, hiY = rightHigh ? yr : yl;
    const dir = rightHigh ? -1 : 1;
    const flow = amt > 0;
    cup(20, yl, tl, rightHigh ? amt : 0, f);
    cup(48, yr, tr, rightHigh ? 0 : amt, f);
    if (flow) {
      const sx = hiX + dir * 10, sy = hiY - 1;
      const ex = lowX - dir * 1, ey = lowY - 11;
      const pts = [];
      for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        const mx = sx + dir * 8, my = sy + 1;
        const x = (1 - t) * (1 - t) * sx + 2 * t * (1 - t) * mx + t * t * ex + Math.sin(t * 9 - ph * 8) * t * 0.9;
        const y = (1 - t) * (1 - t) * sy + 2 * t * (1 - t) * my + t * t * ey;
        pts.push([x, y]);
      }
      const r = 1.1 + amt * 1.1;
      part(() => { for (let i = 0; i < 30; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, "n"); });
      for (let i = 0; i < 30; i++) {
        line(pts[i][0] - 1, pts[i][1], pts[i + 1][0] - 1, pts[i + 1][1], (((i - f * 2) % 8) + 8) % 8 < 3 ? "q" : "o");
      }
      for (let i = 0; i < 4; i++) {
        const k = ((f + i * 3) % 12) / 12;
        const side = i % 2 ? 1 : -1;
        dot(ex + side * (3 + k * 7), ey - Math.sin(k * Math.PI) * 6, i < 2 ? "p" : "q");
      }
    }
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 16) % 48) / 48;
      const x = 34 + (i - 1) * 4 + Math.sin(k * TAU) * 2, y = 62 - k * 6;
      if (k < 0.7) dot(x, y, "d");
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
return teh_tarik_16bit;
},
function(){
const hammer_bench_16bit = (() => {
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
    K: "#251728", a: "#6b3b22", b: "#9c5c30", c: "#c98945", d: "#e9b56a", e: "#fbd998",
    r: "#a3162a", s: "#e8413a", t: "#ff8a70",
    m: "#b47a10", n: "#ffc22c", o: "#ffe880",
    u: "#1f55a8", v: "#3a86e0", w: "#8cc8ff",
    g: "#1f7a44", h: "#38b45c", i: "#9ce88c", W: "#ffffff"
  };
  function scene(f) {
    const cols = [["r", "s", "t"], ["m", "n", "o"], ["u", "v", "w"], ["g", "h", "i"]];
    const xs = [14, 27, 41, 54];
    const t = f % 12, cur = Math.floor(f / 12) % 4;
    const depth = (i) => {
      const since = (((f - i * 12 - 4) % 48) + 48) % 48;
      if (since < 2) return since === 0 ? 0.6 : 1;
      if (since < 30) return 1;
      if (since < 34) return 1 - (since - 29) / 4;
      return 0;
    };
    xs.forEach((x, i) => {
      const dp = depth(i);
      const [lo, mid, hi] = cols[i];
      part(() => {
        const bot = 48 + Math.round(dp * 9);
        cyl(x - 4, 46, 9, bot - 46, [lo, mid, hi]);
        ell(x, bot, 4.4, 2, lo + mid);
      });
    });
    part(() => {
      box(6, 41, 57, 7, "bcd");
      line(10, 44, 24, 44, "b"); line(30, 45, 50, 45, "b"); line(52, 43, 59, 43, "d");
    });
    part(() => {
      poly([[10, 35], [58, 35], [63, 41], [5, 41]], "d");
      line(11, 36, 57, 36, "e");
    });
    part(() => { box(6, 48, 5, 14, "abc"); box(58, 48, 5, 14, "abc"); });
    xs.forEach((x, i) => {
      const dp = depth(i);
      const [lo, mid, hi] = cols[i];
      const h = Math.round(11 - dp * 9);
      part(() => ell(x, 38, 5.6, 2.2, "aa"));
      part(() => {
        cyl(x - 4, 38 - h, 9, h + 1, [lo, mid, hi]);
        ell(x, 38 - h, 4.4, 2.2, mid + hi + hi);
        put(x - 2, 37 - h, "W");
      });
    });
    let mx, lift;
    if (t < 4) { mx = xs[cur]; lift = [0.6, 1, 0.45, 0][t]; }
    else if (t < 6) { mx = xs[cur]; lift = 0; }
    else {
      const k = (t - 5) / 7;
      mx = xs[cur] + (xs[(cur + 1) % 4] - xs[cur]) * k;
      lift = Math.sin(k * Math.PI) * 0.4 + k * 0.6;
    }
    const press = t >= 4 && t < 6;
    const headY = (press ? 38 - 11 + 9 - 6 : 21) - Math.round(lift * 11) + (press ? 0 : 0);
    part(() => {
      const hx = mx + 3, hy = headY + 1;
      seg(hx, hy, mx + 9, hy - 9 + Math.round(lift * 2), 1.8, 1.8, "c");
      line(hx, hy - 1, mx + 8, hy - 9 + Math.round(lift * 2), "e");
    });
    part(() => {
      cyl(mx - 6, headY - 5, 13, 11, "abcde");
      rect(mx - 6, headY - 5, 13, 1, "e");
      rect(mx - 6, headY - 2, 13, 2, "s");
      rect(mx - 6, headY + 4, 13, 2, "a");
    });
    if (t >= 4 && t < 8) {
      const r = t - 3;
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7]]) {
        dot(xs[cur] + dx * (8 + r), 33 + dy * (r + 2), "n");
        dot(xs[cur] + dx * (7 + r), 33 + dy * (r + 1), "o");
      }
    }
    if (t >= 4 && t < 9) spark(xs[(cur + 2) % 4], 61, 0, "o", "W");
    if (t >= 5 && t < 9) { dot(xs[cur] - 7, 56 + (t - 5), cols[cur][1]); dot(xs[cur] + 7, 56 + (t - 5), cols[cur][1]); }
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
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const v = Math.max(0, 1 - Math.abs(u - 0.32) * 1.5);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < Math.round(h); j++) put(x + i, y + j, c);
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
return hammer_bench_16bit;
},
function(){
const biathlon_target_16bit = (() => {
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
    K: "#251728", a: "#2a3050", b: "#48527a", c: "#6f7ca8", d: "#a8b4d8",
    s: "#8fa8d0", t: "#c4d8f4", u: "#eaf4ff", W: "#ffffff",
    r: "#c4222f", q: "#ff6a4a", y: "#ffc22c", z: "#fff08a", g: "#1f6a4a", h: "#2f9a62", n: "#140c1c"
  };
  function scene(f) {
    part(() => { box(13, 41, 5, 16, "abc"); box(50, 41, 5, 16, "abc"); });
    part(() => {
      area(3, 50, 65, 64, (x, y) => {
        const top = 55 - Math.sin((x - 3) / 62 * Math.PI) * 3 - Math.sin(x * 0.33) * 1.2;
        const bot = 58 + Math.sin((x - 3) / 62 * Math.PI) * 5;
        if (y < top || y > bot) return null;
        if (y < top + 2) return "W";
        return y > bot - 2 ? "s" : y > top + 5 ? "t" : "u";
      });
    });
    part(() => {
      box(4, 23, 60, 20, "abc");
      rect(6, 25, 56, 16, "d");
      rect(6, 25, 56, 1, "b");
      for (const x of [6, 61]) { put(x, 26, "a"); put(x, 39, "a"); }
    });
    part(() => {
      rect(4, 20, 60, 3, "W");
      for (let x = 7; x < 62; x += 7) ell(x, 21, 4, 2.6, "tuW");
    });
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 11, y = 33;
      const hit = 4 + i * 7;
      const since = f - hit;
      let closed = 0;
      if (since >= 0 && f < 44) closed = since === 0 ? 0.4 : since === 1 ? 0.75 : 1;
      if (f >= 44) closed = 1 - (f - 43) / 4;
      ell(x, y, 5.3, 5.3, "a");
      ell(x, y, 4.4, 4.4, "W");
      ell(x, y, 3.3, 3.3, "n");
      put(x - 1, y - 2, "b");
      if (closed > 0) {
        const top = y + 4 - closed * 9;
        area(x - 5, y - 5, x + 5, y + 5, (px, py) => {
          if (Math.hypot(px - x, py - y) > 4.5 || py < top) return null;
          if (py < top + 1) return "t";
          return px + py > x + y + 3 ? "t" : "W";
        });
        if (closed === 1) { line(x - 2, y, x + 2, y, "d"); }
      }
      if (since >= 0 && since < 5) {
        if (since < 2) spark(x, y, since + 2, "y", "z");
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + i;
          dot(x + Math.cos(a) * (3 + since * 1.8), y + Math.sin(a) * (3 + since * 1.8), k % 2 ? "q" : "y");
        }
      }
      part(() => { ell(x, 27, 1.2, 1.2, since >= 0 && f < 44 ? "h" : "r"); });
    }
    part(() => { seg(8, 20, 8, 8, 0.8, 0.8, "c"); });
    const w = Math.floor(f / 4) % 2;
    part(() => { poly([[9, 8], [19, 9 + w], [16, 12], [19, 15 - w], [9, 15]], "r"); line(10, 9, 16, 10 + w, "q"); });
    for (let i = 0; i < 12; i++) {
      const x = 5 + (i * 17) % 58 + Math.sin(f * TAU / N + i) * 2;
      const y = 3 + ((i * 11 + f * (i % 2 ? 1 : 2) / 2) % 24);
      if (y < 18) dot(x, y, i % 3 ? "t" : "s");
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
return biathlon_target_16bit;
}
]);
