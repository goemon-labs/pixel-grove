window.pixelBatch("5091-16bit",[
function(){
const cheesemaker_16bit = (() => {
  const S = 76, OFF = 4, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const flip = f >= 40;
    const s = flip ? (f - 40) / 24 : 0;
    const lift = flip ? rd(sin(s * PI) * 8) : 0;
    const ang = s * PI;
    const rub = flip ? 0 : rd(6 * sin(f * PI / 5));
    part(() => {
      poly([[17, 27], [42, 27], [47, 50], [12, 50]], (x, y) => x < 22 ? "s" : x > 38 ? "q" : "r");
      poly([[22, 30], [37, 30], [42, 50], [17, 50]], (x, y) => x < 26 ? "W" : "B");
    });
    line(22, 30, 25, 26, "A");
    line(37, 30, 34, 26, "A");
    part(() => { seg(29, 23, 29, 27, 3.4, 3.4, "G"); ell(29, 18, 9, 9, "GHHI"); });
    part(() => { ell(20.5, 20, 2, 2.4, "GH"); ell(37.5, 20, 2, 2.4, "GH"); });
    rect(25, 18, 2, 2, "K"); rect(32, 18, 2, 2, "K");
    line(24, 16, 27, 16, "V"); line(31, 16, 34, 16, "V");
    px(23, 22, "D"); px(24, 22, "D"); px(34, 22, "D"); px(35, 22, "D");
    part(() => {
      seg(29, 22, 24, 24, 1.8, 0.8, "UVg");
      seg(29, 22, 34, 24, 1.8, 0.8, "UVg");
    });
    part(() => { ell(29, 21, 2, 1.6, "GH"); }, "F");
    part(() => {
      ell(24, 8, 6, 5, "ABWW");
      ell(34, 8, 6, 5, "ABBW");
      ell(29, 6, 7, 4.5, "ABWW");
      rect(21, 10, 17, 5, "B");
      rect(21, 10, 6, 5, "W");
    });
    line(21, 12, 37, 12, "A");
    part(() => {
      rect(3, 50, 61, 5, "h");
      rect(3, 50, 61, 1, "L");
      rect(3, 54, 61, 1, "g");
      rect(7, 55, 5, 9, "f");
      rect(55, 55, 5, 9, "f");
      rect(12, 56, 43, 3, "V");
    });
    const cx = 27, cy = 43 - lift;
    const half = Math.abs(cos(ang)) * 7 + Math.abs(sin(ang)) * 2;
    const tall = 5 + Math.abs(sin(ang)) * 8;
    part(() => {
      if (!flip) {
        ell(cx, cy + 3, 18, 6, "ij");
        rect(cx - 18, cy - 2, 37, 6, "j");
        rect(cx - 18, cy - 2, 6, 6, "k");
        rect(cx + 12, cy - 2, 7, 6, "i");
      } else {
        const rr = Math.abs(sin(ang));
        ell(cx, cy, 18, Math.max(5, 16 * rr), "ijjk");
      }
    });
    if (!flip) {
      part(() => { ell(cx, cy - 3, 18, 6, "jkkl"); }, "i");
      ell(cx, cy - 3, 12, 3.4, "k");
      line(cx - 12, cy - 4, cx - 5, cy - 6, "l");
      line(cx - 15, cy + 4, cx + 15, cy + 4, "i");
    } else {
      const rr = Math.max(5, 16 * Math.abs(sin(ang)));
      part(() => { ell(cx, cy, 14, Math.max(2.5, rr - 3), "jkkl"); }, "i");
      line(cx - 8, cy - rr * 0.4, cx - 3, cy - rr * 0.55, "M");
    }
    part(() => {
      poly([[47, 43], [62, 40], [62, 50], [47, 50]], "k");
      poly([[47, 43], [55, 36], [62, 40]], "l");
      line(47, 43, 62, 40, "j");
    });
    ell(51, 46, 1.6, 1.6, "i"); ell(57, 44, 2, 2, "i"); ell(58, 48, 1.2, 1.2, "i"); px(54, 39, "j"); px(55, 39, "j");
    const lx = flip ? cx - 17 : 14 + rub * 0.5, ly = flip ? cy + 1 : 41;
    const rx = flip ? cx + 17 : 31 + rub, ry = flip ? cy + 1 : 36 + Math.abs(rub) * 0.2;
    part(() => {
      curve([[18, 30], [8, 36], [lx, ly]], 4, 2.6, "rst");
      curve([[41, 30], [48, 33], [rx, ry]], 4, 2.6, "qrs");
    });
    if (!flip) part(() => { ell(rx - 1, ry + 2, 6, 3, "ABW"); });
    part(() => {
      ell(lx, ly, 3.4, 3, "GHI");
      ell(rx, ry, 3.4, 3, "GHI");
    });
    const g2 = f % 20;
    if (g2 < 10) spark(55, 38, g2 < 2 || g2 > 7 ? 1 : g2 < 4 || g2 > 5 ? 2 : 4, "l", "W");
    if (!flip && f % 10 < 5) spark(12, 37, 2, "l", "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return cheesemaker_16bit;
},
function(){
const airplane_mode_16bit = (() => {
  const S = 76, OFF = 4, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const bx = 30, by = 37;
    part(() => { ell(bx, by + 2, 25, 25, "q"); });
    part(() => { ell(bx, by, 25, 25, "qqrrrs"); });
    part(() => { ell(bx, by, 21, 21, "qrrsss"); }, "q");
    for (let a = 3.5; a < 4.7; a += 0.04) {
      px(bx + cos(a) * 23, by + sin(a) * 23, "t");
    }
    px(bx - 20, by + 1, "W");
    let d = 0, sc = 1;
    if (f >= 10 && f < 28) d = Math.pow((f - 10) / 18, 2) * 46;
    else if (f >= 28 && f < 36) sc = 0;
    else if (f >= 36 && f < 48) d = -Math.pow(1 - (f - 36) / 12, 2) * 22;
    if (f >= 36 && f < 40) sc = 0.45 + (f - 36) * 0.1;
    if (f >= 20 && f < 28) sc = 1 - (f - 20) * 0.09;
    if (f < 10) d = (f % 10 < 5 ? 0 : 0.8) * (f > 3 ? 1 : 0);
    const cx = bx + d * 0.7071, cy = by - d * 0.7071;
    const P = list => list.map(([x, y]) => [cx + (x - y) * 0.7071 * sc, cy + (x + y) * 0.7071 * sc]);
    if (sc > 0) {
      if (f >= 12 && f < 28) {
        for (let k = 0; k < 3; k++) {
          const o = k * 5 - 5;
          line(cx - 13 + o, cy + 13 + o, cx - 19 + o, cy + 19 + o, k === 1 ? "W" : "t");
        }
      }
      part(() => {
        poly(P([[0, -17], [2.6, -14], [3, -6], [17, 3], [17, 7], [3, 3], [2.4, 10], [7, 14], [7, 16.5], [0, 14.5], [-7, 16.5], [-7, 14], [-2.4, 10], [-3, 3], [-17, 7], [-17, 3], [-3, -6], [-2.6, -14]]), "W");
        poly(P([[0.5, -15], [2.6, -13], [3, -6], [16, 3.5], [16, 6], [3, 2.5], [2.4, 10], [6, 14], [6, 15], [0.5, 13]]), "B");
      }, "q");
    }
    let arcs = 3;
    if (f >= 13 && f < 17) arcs = 2;
    else if (f >= 17 && f < 21) arcs = 1;
    else if (f >= 21 && f < 46) arcs = 0;
    else if (f >= 46 && f < 50) arcs = 1;
    else if (f >= 50 && f < 54) arcs = 2;
    const ax = 47, ay = 20;
    if (arcs > 0) {
      part(() => { ell(ax + 1, ay - 1, 2, 2, "rsstW"); });
    } else {
      part(() => { ell(ax + 1, ay - 1, 2, 2, "zAB"); });
    }
    for (let n = 1; n <= arcs; n++) {
      const r = 1 + n * 5;
      part(() => {
        for (let a = -1.48; a <= -0.08; a += 0.04) {
          const x = ax + cos(a) * r, y = ay + sin(a) * r;
          rect(x, y, 2, 2, a < -0.8 ? "t" : "s");
        }
      });
    }
    if (f >= 21 && f < 26) {
      front(() => {
        const k = f - 21;
        for (let i = 0; i < 4; i++) {
          const a = -1.45 + i * 0.45;
          px(ax + cos(a) * (9 + k * 2), ay + sin(a) * (9 + k * 2), "s");
        }
      });
    }
    if (f >= 26 && f < 36) spark(56, 33, f < 29 || f > 32 ? 1 : 3, "t", "W");
    if (f < 10 || f >= 54) spark(15, 26, f % 6 < 3 ? 2 : 1, "t", "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return airplane_mode_16bit;
},
function(){
const star_nosed_mole_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const bob = sin(t * 4) > 0.5 ? 1 : 0;
    part(() => {
      ell(34, 33 + bob, 23, 27, "TTUVVg");
    });
    for (let i = 0; i < 90; i++) {
      const x = 13 + hash(i, 1) % 43, y = 8 + hash(i, 2) % 48 + bob;
      clipTo("UVg", () => { px(x, y, y < 24 ? "g" : "V"); px(x, y + 1, "U"); });
    }
    for (let i = 0; i < 5; i++) seg(28 + i * 3, 9 + bob, 26 + i * 4, 4 + bob + Math.abs(i - 2), 1.4, 0.6, "UVg");
    part(() => { ell(34, 30 + bob, 14, 13, "UVVgg"); }, "U");
    for (const x of [23, 45]) {
      const blink = f > 30 && f < 34;
      if (blink) line(x - 2, 21 + bob, x + 2, 21 + bob, "K");
      else {
        part(() => { ell(x, 21 + bob, 2.2, 2.2, "Q"); }, "T");
        px(x - 1, 20 + bob, "W");
      }
    }
    const cx = 34, cy = 33 + bob;
    for (let i = 0; i < 14; i++) {
      const a = i * PI * 2 / 14 + PI / 14;
      const w = sin(t * 6 + i * 2.3);
      const len = 11 + (i % 2) * 1 + w * 1.3;
      const a2 = a + w * 0.12;
      part(() => {
        seg(cx + cos(a) * 4, cy + sin(a) * 4, cx + cos(a2) * len, cy + sin(a2) * len, 2.1, 1.4, "CDDE");
      }, "a");
    }
    part(() => { ell(cx, cy, 5.6, 5.2, "CDEE"); }, "C");
    rect(cx - 3, cy - 1, 2, 3, "a"); rect(cx + 2, cy - 1, 2, 3, "a");
    px(cx - 2, cy - 3, "W");
    const dig = sin(t * 4);
    function paw(x, d, lift) {
      const y = 44 - lift;
      part(() => { seg(34 + d * 15, 34 + bob, x, y - 2, 6.5, 5.5, "TUVg"); });
      part(() => {
        for (let i = 0; i < 5; i++) {
          const a = PI / 2 - d * (i - 1.4) * 0.42;
          const bx = x + cos(a) * 9, by = y + sin(a) * 8;
          seg(bx, by, x + cos(a) * 14, y + sin(a) * 13, 1.8, 0.7, "LMW");
        }
      });
      part(() => {
        ell(x, y, 8.5, 7, "CDDEE", d * 0.35);
        for (let i = 0; i < 5; i++) {
          const a = PI / 2 - d * (i - 1.4) * 0.42;
          seg(x, y, x + cos(a) * 9.5, y + sin(a) * 8.5, 2.2, 1.9, "CDDE");
        }
      });
      for (let i = 0; i < 4; i++) {
        const a = PI / 2 - d * (i - 0.9) * 0.42;
        line(x + cos(a) * 5, y + sin(a) * 4, x + cos(a) * 9, y + sin(a) * 8, "C");
      }
      px(x - 4, y - 4, "E"); px(x - 3, y - 5, "E"); px(x - 2, y - 5, "W");
    }
    paw(16, -1, rd(Math.max(0, dig) * 5));
    paw(52, 1, rd(Math.max(0, -dig) * 5));
    part(() => {
      ell(34, 63, 27, 5, "efgh");
      ell(12, 61, 7, 3.6, "efgh");
      ell(56, 61, 7, 3.6, "efgh");
    });
    for (let i = 0; i < 22; i++) clipTo("efgh", () => px(9 + hash(i, 4) % 50, 59 + hash(i, 6) % 6, i % 2 ? "e" : "J"));
    for (let i = 0; i < 6; i++) {
      const d = i % 2 ? 1 : -1;
      const s = (f / 12 + (d > 0 ? 0.5 : 0) + (i >> 1) * 0.13) % 1;
      const x = 34 + d * (22 + s * (6 + (i >> 1) * 2)), y = 58 - sin(s * PI) * (8 + (i >> 1) * 3);
      part(() => { ell(x, y, 1.6, 1.4, "fgh"); });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return star_nosed_mole_16bit;
},
function(){
const tree_kangaroo_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const sw = sin(t);
    const breathe = sin(t * 2) > 0.4 ? 1 : 0;
    part(() => {
      curve([[6, 46], [18, 43], [38, 45], [54, 42], [61, 39]], 4, 3, "TTUV");
      seg(50, 42, 57, 33, 2, 1.2, "TUV");
    });
    line(6, 45, 12, 44, "n"); line(30, 44, 37, 45, "n"); line(48, 43, 56, 41, "n");
    px(32, 43, "o"); px(33, 43, "o"); px(52, 41, "o"); px(44, 46, "T"); px(45, 45, "T");
    part(() => {
      const pts = bez([21, 39], [9 + sw * 2, 42], [13 + sw * 7, 60], 10);
      curve(pts, 4.4, 3.4, "fFFgh");
      ell(13 + sw * 7, 60, 3.4, 3.8, "JLM");
    });
    for (let k = 0; k < 5; k++) {
      const q = bez([21, 39], [9 + sw * 2, 42], [13 + sw * 7, 60], 10)[k + 3];
      px(q[0] - 2, q[1], "h"); px(q[0] - 1, q[1] + 1, "g"); px(q[0] + 2, q[1] + 1, "f");
    }
    for (const [x, y, a] of [[58, 30, -0.8], [53, 31, -2.2], [60, 36, 0.3], [9, 39, -2.4], [10, 51, 2.4], [56, 46, 1]]) {
      const w = sin(t * 2 + x) * 0.12;
      part(() => {
        ell(x, y, 5, 2.8, "mnop", a + w);
      });
      line(x - cos(a) * 3, y - sin(a) * 3, x + cos(a) * 3, y + sin(a) * 3, "n");
    }
    part(() => {
      ell(30, 31, 13 + breathe * 0.5, 13, "fFFggh", -0.3);
    });
    part(() => { ell(34, 33, 7, 9, "JLM", -0.2); }, "g");
    part(() => {
      ell(24, 39, 9, 7, "fFFgg");
      seg(27, 43, 38, 45, 3.4, 3, "eFg");
    });
    for (const x of [36, 39]) px(x, 48, "L");
    const tw = f % 24;
    const twitch = tw === 3 || tw === 4 || tw === 9 ? 0.35 : 0;
    part(() => {
      ell(31, 9, 3.6, 5.5, "fFgg", -0.45);
      ell(49, 9 + twitch * 4, 3.6, 5.5, "fFgg", 0.45 + twitch);
    });
    ell(31, 10, 1.6, 3, "CD", -0.45);
    ell(49, 10 + twitch * 4, 1.6, 3, "CD", 0.45 + twitch);
    const hy = breathe * 0.6;
    part(() => {
      ell(40, 19 + hy, 12, 11, "fFFgg");
    });
    part(() => {
      ell(41, 23 + hy, 8, 6, "JLMM");
    }, "g");
    line(40, 9 + hy, 41, 15 + hy, "f");
    const blink = f > 36 && f < 40;
    for (const x of [35, 45]) {
      if (blink) line(x - 1, 18 + hy, x + 2, 18 + hy, "K");
      else { rect(x - 1, 16 + hy, 3, 4, "K"); px(x - 1, 16 + hy, "W"); px(x + 1, 19 + hy, "R"); }
    }
    part(() => { ell(41, 22 + hy, 2.8, 2, "eFD"); });
    line(41, 24 + hy, 41, 26 + hy, "f");
    px(39, 26 + hy, "f"); px(40, 27 + hy, "f"); px(42, 27 + hy, "f"); px(43, 26 + hy, "f");
    px(33, 23 + hy, "D"); px(34, 23 + hy, "D"); px(48, 23 + hy, "D"); px(49, 23 + hy, "D");
    part(() => {
      curve([[25, 30], [30, 39], [38, 40]], 3.8, 3, "fFgg");
      curve([[40, 30], [49, 36], [47, 42]], 3.6, 3, "fFgg");
    });
    part(() => {
      ell(40, 41, 3.8, 3.2, "eUV");
      ell(48, 43, 3.6, 3.2, "eUV");
    });
    for (const x of [38, 40, 42]) { px(x, 45, "M"); px(x + 8, 46, "M"); }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return tree_kangaroo_16bit;
},
function(){
const victoria_pigeon_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const s = sin(t * 2);
    const hx = rd(s * 2), hy = rd(Math.max(0, s) * 5 - Math.max(0, -s) * 1);
    part(() => {
      seg(34, 52, 33, 61, 1.8, 1.6, "CD");
      seg(43, 52, 44, 61, 1.8, 1.6, "CD");
    });
    for (const x of [33, 44]) {
      part(() => {
        line(x - 5, 63, x + 2, 62, "D");
        line(x - 3, 61, x, 62, "D");
        line(x, 62, x + 3, 64, "C");
      });
    }
    part(() => {
      poly([[48, 37], [65, 46], [64, 53], [58, 55], [46, 50]], (x, y) => x > 59 ? "B" : y < 45 ? "r" : "q");
    });
    part(() => {
      ell(37, 43, 18, 13, "qqrzAA", 0.18);
    });
    part(() => { ell(27, 43, 9, 10, "aabbC", 0.3); }, "q");
    part(() => {
      curve([[29, 43], [24 + hx * 0.5, 36 + hy * 0.5], [22 + hx, 29 + hy]], 8, 6.2, "qrrzA");
    }, "q");
    part(() => {
      poly([[33, 36], [46, 36], [58, 46], [59, 50], [46, 51], [36, 47]], "r");
      poly([[35, 37], [45, 37], [52, 42], [38, 42]], "s");
    }, "q");
    poly([[36, 42], [42, 41], [50, 43], [55, 46], [47, 46], [40, 45]], (x, y) => y < 43 ? "W" : "t");
    poly([[40, 45], [47, 46], [55, 46], [58, 49], [50, 49], [44, 48]], (x, y) => y < 47 ? "b" : "a");
    line(46, 49, 59, 50, "q");
    line(42, 50, 52, 52, "q");
    for (let i = 0; i < 4; i++) { px(35 + i * 4, 40, "t"); px(37 + i * 4, 38, "t"); }
    const cx = 24 + hx, cy = 23 + hy;
    for (let i = 0; i < 11; i++) {
      const a = -PI + 0.28 + i * (PI - 0.3) / 10 + sin(t * 2 - i * 0.3) * 0.07;
      const len = 17 + (i % 2) * 0.6 - Math.abs(i - 5) * 0.4;
      const x = cx + 2 + cos(a) * len, y = cy - 1 + sin(a) * len;
      part(() => {
        line(cx + 1, cy - 4, x, y, "A");
        const mx = cx + 2 + cos(a + 0.05) * len * 0.66, my = cy - 2 + sin(a + 0.05) * len * 0.66;
        px(mx, my, "B");
        px(mx + 1, my, "s");
        ell(x, y, 2.2, 2.2, "sttWW");
      }, "q");
      px(x, y, "r");
    }
    part(() => {
      ell(cx, cy + 4, 8.5, 8, "qrrsA");
    }, "q");
    part(() => {
      poly([[cx - 6, cy + 3], [cx - 1, cy + 1], [cx + 6, cy + 2], [cx + 4, cy + 6], [cx - 2, cy + 7], [cx - 7, cy + 7]], "Q");
    }, "q");
    const blink = f > 40 && f < 43;
    if (blink) line(cx - 3, cy + 4, cx, cy + 4, "z");
    else {
      ell(cx - 1.5, cy + 4, 2.2, 2.2, "c");
      px(cx - 2, cy + 4, "K"); px(cx - 1, cy + 4, "K"); px(cx - 2, cy + 3, "W");
    }
    part(() => {
      poly([[cx - 6, cy + 5], [cx - 14, cy + 9], [cx - 13, cy + 11], [cx - 5, cy + 10]], "y");
      line(cx - 13, cy + 9, cx - 6, cy + 6, "A");
      px(cx - 14, cy + 10, "c");
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return victoria_pigeon_16bit;
},
function(){
const christmas_tree_worm_16bit = (() => {
  const S = 76, OFF = 4, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    function ext(k) {
      if (k < 30) return 1;
      if (k < 34) return 1 - (k - 29) / 4;
      if (k < 44) return 0;
      const s = Math.min(1, (k - 43) / 14);
      return 1 - (1 - s) * (1 - s);
    }
    part(() => {
      ell(34, 57, 30, 10, "yRzzA");
      ell(15, 56, 11, 8, "yRzzA");
      ell(52, 55, 12, 9, "yRzzA");
      ell(35, 53, 9, 6, "yRzA");
    });
    for (let i = 0; i < 60; i++) {
      const x = 6 + hash(i, 2) % 57, y = 49 + hash(i, 8) % 15;
      clipTo("yRzA", () => { px(x, y, "Q"); px(x, y + 1, "A"); });
    }
    part(() => { ell(10, 61, 7, 3, "CDE"); ell(36, 62, 6, 2.6, "mnop"); ell(59, 61, 5, 3, "ijk"); });
    function crown(cx, base, h, w, ramp, hi, e, phase) {
      part(() => { ell(cx, base, 6, 4, "UVJL"); });
      ell(cx, base - 1, 3.5, 2, "Q");
      if (e <= 0.02) return;
      const H = h * e;
      part(() => { seg(cx, base - 1, cx, base - 4 - H * 0.2, 2.6, 2, "JLM"); });
      const tiers = 6;
      for (let n = 0; n < tiers; n++) {
        const u = n / tiers;
        const y = base - 5 - H * u * 0.92;
        const r = w * (1 - u * 0.82) * (0.45 + 0.55 * e);
        const sway = sin(t * 2 + phase + u * 2) * 1.6 * u;
        const tw = sin(t * 3 + n * 1.9 + phase);
        const x = cx + sway + tw * 1.2;
        part(() => {
          ell(x, y, r, r * 0.34 + 0.6, ramp, -0.24 + tw * 0.08);
          for (let k = 0; k < 12; k++) {
            const a = k * PI / 6 + (t * 2 + n * 0.5) % (PI / 6);
            const ex = x + cos(a) * r, ey = y + sin(a) * r * 0.34 - cos(a) * r * 0.24;
            seg(ex, ey, ex + cos(a) * 2.4, ey + sin(a) * 1.4 + 1.8 * e, 1, 0.6, ramp);
            if (k % 2 === 0) px(ex + cos(a) * 2.4, ey + sin(a) * 1.4 + 1.8 * e, hi);
          }
        }, ramp[0]);
        line(x - r * 0.7, y - 1, x - r * 0.15, y - r * 0.25 - 0.5, hi);
        line(x, y, x + r * 0.6, y + 1, "W");
      }
      const tx = cx + sin(t * 2 + phase + 2) * 1.6, ty = base - 6 - H;
      part(() => { seg(tx, ty + 4, tx, ty, 2, 0.8, ramp); px(tx, ty - 1, hi); }, ramp[0]);
    }
    crown(21, 50, 40, 14, "abccd", "E", ext(f), 0);
    crown(48, 48, 34, 13, "qrrst", "t", ext((f + 58) % 60), 2.4);
    if (f >= 33 && f < 45) {
      for (const [x, y] of [[21, 45], [48, 43]]) {
        const s = f - 33;
        back(() => {
          ell(x - 4 + sin(s) * 2, y - s, 1.4, 1.4, "t");
          ell(x + 4 - sin(s) * 2, y - s * 1.6 - 2, 1, 1, "s");
        });
      }
    }
    for (let i = 0; i < 5; i++) {
      const s = (f / 60 + i / 5) % 1;
      const x = [4, 35, 62, 33, 60][i] + rd(sin(s * 8 + i)), y = 46 - s * 40;
      back(() => { px(x, y, "s"); px(x + 1, y, "t"); px(x, y + 1, "t"); px(x + 1, y + 1, "s"); });
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return christmas_tree_worm_16bit;
},
function(){
const lahmacun_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const curl = 0.5 - 0.5 * cos(t);
    part(() => { ell(34, 45, 30, 18, "g"); });
    part(() => {
      ell(34, 43, 30, 18, "hJLLM");
    });
    part(() => {
      ell(34, 43, 25.5, 14.5, "abbcc");
    }, "g");
    for (let y = 29; y < 58; y++) {
      for (let x = 9; x < 60; x++) {
        const h = hash(x >> 1, y >> 1) % 13;
        clipTo("abc", () => {
          if (h === 0) px(x, y, "d");
          else if (h === 1) px(x, y, "a");
          else if (h === 2) px(x, y, "f");
          else if (h === 3 && (x + y) % 2) px(x, y, "Z");
        });
      }
    }
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 26);
      const x = 34 + cos(a) * r * 22, y = 43 + sin(a) * r * 11.5;
      part(() => {
        ell(x, y, 1.9, 1.3, "nop", a);
        px(x + 1, y + 1, "n");
      }, "a");
    }
    for (const [x, y] of [[23, 37], [31, 50], [42, 36]]) {
      part(() => { ell(x, y, 2.6, 2, "BMW"); px(x, y, "x"); }, "b");
    }
    part(() => {
      for (let y = 34; y <= 47; y++) {
        for (let x = 36; x <= 56; x++) {
          const dx = x - 46, dy = y - 46, r = Math.sqrt(dx * dx + dy * dy);
          if (dy > 1 || r > 10.3) continue;
          const a = Math.atan2(dy, dx);
          let c = dx < 0 ? "l" : "Y";
          if (r > 8.6) c = dx < 3 ? "k" : "j";
          else if (r > 7 || dy >= 0 || r < 1.6 || Math.abs((((a + PI) / (PI / 5)) % 1) - 0.5) > 0.38) c = "M";
          px(x, y, c);
        }
      }
      rect(36, 47, 21, 2, "j");
    }, "i");
    px(40, 42, "W"); px(41, 40, "W");
    const rw = 4 + curl * 4;
    const ex = 5 + curl * 5;
    part(() => {
      poly([[ex, 34], [ex + rw, 32], [ex + rw + 2, 55], [ex + 1, 52]], (x, y) => x < ex + rw * 0.4 ? "M" : x < ex + rw * 0.75 ? "L" : "h");
      ell(ex + rw * 0.55, 33, rw * 0.62 + 1, 3, "JLM", -0.25);
      ell(ex + rw * 0.75, 53, rw * 0.62 + 1, 3, "hJL", 0.2);
    });
    ell(ex + rw * 0.55, 33, rw * 0.35, 1.4, "c", -0.25);
    px(ex + 2, 40, "g"); px(ex + 3, 41, "g"); px(ex + 2, 47, "h"); px(ex + 3, 46, "g");
    for (const [x, y] of [[13, 55], [33, 59], [52, 56], [60, 44], [29, 27]]) {
      clipTo("hJLM", () => { px(x, y, "f"); px(x + 1, y, "g"); px(x, y - 1, "g"); });
    }
    steam(20, 24, 17, t, 0);
    steam(34, 22, 18, t, 5);
    steam(49, 25, 16, t, 9);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return lahmacun_16bit;
},
function(){
const banh_xeo_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    part(() => {
      poly([[2, 52], [12, 43], [52, 41], [66, 49], [56, 61], [16, 63]], (x, y) => {
        if (Math.abs(y - 53 - (x - 34) * 0.05) < 1) return "p";
        return (x + y * 2) % 7 === 0 ? "m" : y < 52 ? "o" : "n";
      });
    });
    part(() => {
      poly([[8, 46], [16, 52], [30, 56], [46, 55], [58, 48], [60, 52], [50, 59], [30, 61], [14, 57], [7, 50]], (x, y) => y > 57 ? "i" : "X");
    });
    part(() => {
      poly([[9, 45], [58, 45], [57, 51], [46, 56], [30, 56], [16, 53], [9, 49]], "f");
    });
    for (let i = 0; i < 17; i++) {
      const x = 12 + i * 2.7, y = 47 + hash(i, 1) % 4 + sin(i / 16 * PI) * 3;
      part(() => {
        curve([[x, y - 3], [x + (i % 2 ? 3 : -2), y + 1], [x + (i % 3) * 2, y + 4]], 1, 0.9, "BMW");
      }, "J");
      px(x, y - 4, "Y");
    }
    for (const [x, y, d] of [[19, 52, 1], [34, 55, -1], [49, 51, 1]]) {
      part(() => {
        const pts = [];
        for (let k = 0; k <= 7; k++) {
          const a = PI * 0.1 + k * PI * 0.2;
          pts.push([x + cos(a * d) * 4.6, y + sin(a) * 4]);
        }
        curve(pts, 2.6, 1.2, "cZZH");
      }, "a");
      px(x - d * 1, y + 3, "M"); px(x + d * 2, y + 2, "M"); px(x - d * 4, y, "M");
    }
    const lift = sin(t) > 0.5 ? 1 : 0;
    part(() => {
      const top = [];
      for (let k = 0; k <= 16; k++) {
        const a = PI + k * PI / 16;
        top.push([34 + cos(a) * 28, 45 - lift + sin(a) * 23]);
      }
      for (const q of [[57, 49], [50, 46], [43, 49], [35, 46], [27, 49], [19, 46], [11, 49]]) top.push([q[0], q[1] - lift]);
      poly(top, (x, y) => {
        const nx = (x - 34) / 28, ny = (y - 45) / 23, r = nx * nx + ny * ny;
        const h = hash(x >> 1, y >> 1) % 11;
        if (r > 0.82) return h < 4 ? "f" : h < 7 ? "g" : "j";
        if (h === 0) return "j";
        if (r > 0.6 && h < 4) return "X";
        const v = -0.5 * nx - 0.7 * ny;
        return v > 0.6 ? "l" : v > 0.3 ? "Y" : "k";
      });
    });
    for (const [x, y, rx] of [[25, 33, 3.4], [43, 37, 3], [37, 28, 2.2]]) {
      ell(x, y - lift, rx, rx * 0.6, "X", 0.4);
      ell(x, y - lift, rx * 0.5, rx * 0.3, "g", 0.4);
    }
    line(17, 33, 23, 27, "M"); line(24, 26, 28, 25, "M"); px(17, 34, "W");
    for (const [x, y, a] of [[6, 56, 2.4], [11, 60, 3], [8, 51, 3.6], [61, 55, 0.6], [56, 59, 0.2], [61, 50, -0.4]]) {
      const w = sin(t * 2 + x) * 0.08;
      part(() => { ell(x, y, 5, 3, "mnopp", a + w); });
      line(x - cos(a) * 3, y - sin(a) * 3, x + cos(a) * 3, y + sin(a) * 3, "p");
    }
    part(() => {
      ell(51, 58, 3.6, 3.2, "cd");
      ell(51, 58, 2, 1.6, "H");
    }, "a");
    px(50, 57, "W");
    steam(22, 19, 14, t, 0);
    steam(35, 18, 15, t, 5);
    steam(49, 21, 14, t, 9);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return banh_xeo_16bit;
},
function(){
const kunafa_16bit = (() => {
  const S = 76, OFF = 4, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const up = 0.5 - 0.5 * cos(t);
    const dy = rd(up * 9);
    part(() => {
      ell(33, 55, 31, 10, "zABBW");
    });
    ell(33, 54, 27, 7.5, "A");
    const noodle = (x, y) => {
      const h = hash((x + (y >> 1)) >> 2, y) % 8;
      return h < 1 ? "l" : h < 3 ? "k" : h < 6 ? "X" : h < 7 ? "Z" : "i";
    };
    const side = (x, y) => {
      const h = hash(x >> 2, y) % 6;
      return h < 2 ? "i" : h < 4 ? "j" : h < 5 ? "g" : "X";
    };
    part(() => {
      ell(33, 50, 26, 11, "i");
      poly([[7, 42], [59, 42], [59, 50], [7, 50]], side);
      for (let x = 8; x < 59; x++) {
        const b = rd(50 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 26, 2))) * 8);
        for (let y = 46; y <= b; y++) px(x, y, y > b - 2 ? "g" : side(x, y));
      }
    });
    for (let x = 9; x < 58; x++) {
      const b = rd(45 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 26, 2))) * 8);
      clipTo("ijgX", () => { px(x, b + 2, hash(x, 1) % 3 ? "M" : "W"); });
    }
    part(() => {
      for (let y = 31; y <= 53; y++) {
        for (let x = 7; x <= 59; x++) {
          const nx = (x - 33) / 26, ny = (y - 42) / 11;
          if (nx * nx + ny * ny <= 1) px(x, y, nx * nx + ny * ny > 0.78 ? (hash(x, y) % 2 ? "j" : "Z") : noodle(x, y));
        }
      }
    }, "i");
    poly([[36, 43], [59, 40], [57, 49], [50, 52]], "e");
    poly([[36, 43], [50, 52], [50, 56], [36, 48]], "M");
    poly([[37, 44], [58, 41], [55, 45], [41, 46]], "V");
    line(36, 46, 50, 54, "j");
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 46);
      const x = 25 + cos(a) * r * 13, y = 40 + sin(a) * r * 6;
      clipTo("lkXZij", () => {
        px(x, y, i % 3 ? "o" : "p");
        if (i % 2) px(x + 1, y, "n");
        if (i % 5 === 0) px(x, y - 1, "p");
      });
    }
    const wx = 47, wy = 26 - dy;
    const strands = [[41, 46, wx - 7, wy + 7, 0], [46, 50, wx - 1, wy + 11, 1.6], [53, 46, wx + 8, wy + 8, 3.1]];
    for (const [ax, ay, bx, by, o] of strands) {
      part(() => {
        const mx = (ax + bx) / 2 + sin(t * 2 + o) * 1.5, my = (ay + by) / 2 + 2;
        curve(bez([ax, ay], [mx, my], [bx, by], 8), 1.4, 1.4, "MMW");
        ell(ax, ay, 3, 2, "LMW");
        ell(bx, by - 1, 2.6, 2.4, "LMW");
      }, "J");
    }
    part(() => {
      poly([[wx - 11, wy + 1], [wx + 12, wy - 3], [wx + 11, wy + 5], [wx + 1, wy + 11], [wx - 11, wy + 7]], side);
      poly([[wx - 11, wy + 4], [wx + 1, wy + 7], [wx + 11, wy + 1], [wx + 11, wy + 3], [wx + 1, wy + 9], [wx - 11, wy + 6]], "M");
    });
    part(() => {
      poly([[wx - 11, wy + 1], [wx - 2, wy - 6], [wx + 12, wy - 3], [wx + 1, wy + 6]], noodle);
    }, "i");
    for (let i = 0; i < 14; i++) {
      const x = wx - 5 + hash(i, 4) % 12, y = wy - 3 + hash(i, 9) % 6;
      clipTo("lkXZi", () => { px(x, y, i % 2 ? "o" : "p"); px(x + 1, y, "n"); });
    }
    steam(15, 27, 16, t, 0);
    steam(27, 24, 17, t, 6);
    const s = f % 32;
    if (s < 12) spark(16, 40, s < 3 || s > 8 ? 1 : 3, "l", "W");
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return kunafa_16bit;
},
function(){
const gohei_mochi_16bit = (() => {
  const S = 76, OFF = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", Q: "#2c2234", R: "#4a3a50", W: "#ffffff",
    a: "#6e1423", b: "#a8202c", c: "#dc3a36", d: "#ff7058",
    e: "#4a2420", f: "#7a4028", g: "#ab6434", h: "#d89452",
    i: "#a5600f", j: "#e0961f", k: "#ffcb3d", l: "#fff09a",
    m: "#1f4f3a", n: "#34793f", o: "#62ac45", p: "#aedb5c",
    q: "#23386e", r: "#2f64b4", s: "#4fa4e4", t: "#a6dcff",
    u: "#3b2466", v: "#6a3ea8", w: "#9a68dc", x: "#cfa6ff",
    y: "#3d3a52", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8",
    C: "#b8446c", D: "#f07a9c", E: "#ffc0cc",
    F: "#9a5540", G: "#d58a62", H: "#f6b88a", I: "#ffdcb8",
    J: "#c9a46e", L: "#ecd09a", M: "#fff2cc",
    N: "#1e5a66", O: "#2f9a9a", P: "#8ce0d0",
    T: "#34201e", U: "#553228", V: "#7c4c34",
    X: "#f2a81d", Y: "#ffe94a", Z: "#ff8a2a"
  };
  const RGB = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const base = new Array(S * S), under = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  let g = base, only = null;

  function px(x, y, c) {
    x = rd(x) + OFF; y = rd(y) + OFF;
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (only && (!g[i] || only.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c) {
    x = rd(x); y = rd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function tone(c, nx, ny, d) {
    const n = c.length;
    if (n === 1) return c;
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy) - m; y <= cy + m; y++) {
      for (let x = Math.floor(cx) - m; x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
        if (d <= 1) px(x, y, tone(c, a * ca - b * sa, a * sa + b * ca, d));
      }
    }
  }
  function poly(pts, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (!inside) continue;
        if (typeof c === "function") { px(x, y, c(x, y)); continue; }
        if (c.length === 1) { px(x, y, c); continue; }
        const nx = (2 * x - x0 - x1) / (x1 - x0 || 1), ny = (2 * y - y0 - y1) / (y1 - y0 || 1);
        px(x, y, tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - x0 - ux * t, dy = y - y0 - uy * t, r = r0 + (r1 - r0) * t;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d <= 1) px(x, y, tone(c, dx / r, dy / r, d));
      }
    }
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    const e = edge || "K";
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function clipTo(keys, fn) { only = keys; fn(); only = null; }
  function spark(x, y, r, c, c2) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        const col = k === r && r > 1 ? c : c2 || c;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
      px(x, y, "W");
    });
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function steam(x0, yb, h, t, off) {
    back(() => {
      for (let k = 0; k < h; k++) {
        const s = (((k - rd(t * 24 / (2 * PI)) + off) % 12) + 12) % 12;
        if (s >= 8) continue;
        const x = x0 + rd(2 * sin(k * 0.42 - 2 * t + off));
        px(x, yb - k, "B"); px(x + 1, yb - k, "A");
        if (s > 1 && s < 6) px(x - 1, yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    part(() => {
      seg(8, 63, 31, 40, 3.2, 4.2, "gJLM");
      seg(30, 41, 40, 31, 4.2, 4.2, "gJL");
    });
    line(8, 62, 22, 48, "M");
    line(12, 62, 17, 57, "g");
    const cx = 39, cy = 31, ang = -PI / 4;
    part(() => {
      ell(cx, cy, 27, 18.5, "JLMMW", ang);
    });
    for (let i = 0; i < 70; i++) {
      const x = 17 + hash(i, 3) % 45, y = 8 + hash(i, 5) % 46;
      clipTo("LMW", () => { px(x, y, "J"); px(x - 1, y - 1, "W"); });
    }
    part(() => {
      ell(cx + 0.5, cy - 0.5, 23.5, 15, "fggXh", ang);
      for (let i = 0; i < 9; i++) {
        const u = -18 + i * 4.5, side = i % 2 ? 1 : -1;
        const v = side * 13 * Math.sqrt(Math.max(0, 1 - (u / 23.5) * (u / 23.5)));
        ell(cx + u * 0.707 + v * 0.707, cy - u * 0.707 + v * 0.707, 2.4, 2.4, side < 0 ? "Xh" : "fg");
      }
    }, "f");
    const chars = [[47, 20, 4.5, 2.4], [36, 26, 3.6, 2], [44, 33, 4, 2.2], [31, 38, 3.4, 2], [53, 24, 2.4, 3], [39, 43, 2.6, 1.6], [37, 17, 2.2, 1.4]];
    for (const [x, y, rx, ry] of chars) {
      clipTo("fgXh", () => {
        ell(x, y, rx, ry, "f", ang);
        ell(x + 0.5, y + 0.5, rx * 0.55, ry * 0.55, "e", ang);
        px(x - rx * 0.6, y - 1, "Z");
      });
    }
    line(28, 33, 33, 24, "L"); line(36, 21, 42, 16, "L"); line(29, 34, 32, 29, "M");
    px(45, 14, "M"); px(46, 14, "L"); px(47, 13, "M");
    for (let i = 0; i < 24; i++) {
      const x = 22 + hash(i, 13) % 36, y = 14 + hash(i, 17) % 34;
      clipTo("gXh", () => px(x, y, i % 3 ? "M" : "e"));
    }
    const p = (f % 48) / 48;
    const sx = 27 + p * 30, sy = 40 - p * 28;
    if (p < 0.85) spark(sx, sy, p < 0.1 || p > 0.75 ? 1 : 3, "l", "W");
    if (f % 16 < 8) spark(48, 34, f % 16 < 2 || f % 16 > 5 ? 1 : 2, "l", "W");
    steam(13, 33, 26, t, 0);
    steam(23, 20, 16, t, 6);
    steam(58, 58, 17, t, 3);
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) c = "K";
        }
        if (!c) c = under[i];
        if (c) {
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(""); under.fill(""); over.fill("");
    g = base; only = null;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return gohei_mochi_16bit;
}
]);
