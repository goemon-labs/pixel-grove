window.pixelBatch("5081-16bit",[
function(){
const crocus_bloom_16bit = (() => {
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
    const open = 0.5 - 0.5 * cos(t);
    back(() => {
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 6.5;
        line(x, 56, x + (i % 2 ? 3 : -3), 40 + (i * 7) % 9, "n");
        line(x + 1, 56, x + 1 + (i % 2 ? 3 : -3), 41 + (i * 7) % 9, "o");
      }
    });
    function flower(cx, cy, s, o) {
      const sp = o * 5 * s;
      part(() => {
        poly([[cx - 3 * s, cy + 6 * s], [cx - 8 * s - sp * 0.5, cy - 4 * s], [cx - 5 * s - sp * 0.4, cy - 12 * s + sp * 0.4], [cx - s, cy - 5 * s]], "v");
        poly([[cx + 3 * s, cy + 6 * s], [cx + 8 * s + sp * 0.5, cy - 4 * s], [cx + 5 * s + sp * 0.4, cy - 12 * s + sp * 0.4], [cx + s, cy - 5 * s]], "u");
        ell(cx, cy - 6 * s, 4.5 * s, 8 * s, "uvvw");
      });
      if (o > 0.15) {
        part(() => {
          const h = (4 + o * 6) * s;
          seg(cx, cy, cx, cy - h, 1.2, 1.2, "Z");
          seg(cx - 1, cy - 1, cx - 3 * s, cy - h + 2, 0.8, 1.3, "Xk");
          seg(cx + 1, cy - 1, cx + 3 * s, cy - h + 2, 0.8, 1.3, "cZ");
          px(cx, cy - h - 1, "Y");
        }, "u");
      }
      const front2 = 1 - o * 0.45;
      part(() => {
        poly([[cx, cy + 8 * s], [cx - 6 * s - sp * 0.6, cy + 2 * s], [cx - 7 * s - sp, cy - 8 * s * front2], [cx - 3 * s - sp * 0.5, cy - 5 * s * front2], [cx, cy + 2 * s]], (x, y) => x < cx - 4 * s - sp * 0.5 ? "x" : "w");
      }, "u");
      part(() => {
        poly([[cx, cy + 8 * s], [cx + 6 * s + sp * 0.6, cy + 2 * s], [cx + 7 * s + sp, cy - 8 * s * front2], [cx + 3 * s + sp * 0.5, cy - 5 * s * front2], [cx, cy + 2 * s]], (x, y) => x > cx + 4 * s + sp * 0.5 ? "w" : "v");
      }, "u");
      part(() => {
        ell(cx, cy + 3 * s + o * s, 3.6 * s, 6 * s - o * 2 * s, "vwwx");
      }, "u");
      line(cx, cy + 1 * s + o * 2, cx, cy + 6 * s, "v");
    }
    part(() => {
      seg(34, 36, 34, 55, 1.6, 2, "Jp");
      seg(17, 42, 20, 56, 1.4, 1.8, "Jp");
      seg(52, 41, 48, 56, 1.4, 1.8, "Jp");
    });
    flower(34, 27, 1.25, open);
    flower(15, 39, 0.95, 0.5 - 0.5 * cos(t - 0.9));
    flower(53, 38, 0.95, 0.5 - 0.5 * cos(t - 1.8));
    part(() => {
      ell(34, 58, 30, 7, "AABBWW");
      ell(19, 56, 11, 5, "ABBWW");
      ell(47, 56, 13, 5, "ABBWW");
    });
    for (const x of [20, 34, 48]) {
      line(x - 3, 54, x + 3, 54, "A");
      part(() => {
        seg(x - 2, 55, x - 5, 49, 1, 0.6, "o");
        seg(x + 2, 55, x + 5, 50, 1, 0.6, "n");
      });
    }
    px(12, 57, "t"); px(27, 60, "t"); px(42, 58, "t"); px(55, 60, "t");
    const s = (f % 32) / 32;
    if (s < 0.4) {
      part(() => { ell(44, 29 + s * 3, 1.5, 2, "st"); }, "q");
    } else if (s < 0.82) {
      const y = 30 + Math.pow((s - 0.4) / 0.42, 2) * 24;
      part(() => { ell(44, y, 1.5, 2.4, "st"); px(44, y - 3, "t"); }, "q");
    } else {
      front(() => {
        const r = rd((s - 0.82) * 22) + 2;
        px(44 - r, 53, "s"); px(44 + r, 53, "s"); px(44 - r + 1, 51, "t"); px(44 + r - 1, 51, "t");
      });
    }
    spark(9, 52 + 0, f % 16 < 8 ? 2 : 1, "t", "W");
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
return crocus_bloom_16bit;
},
function(){
const jacaranda_tree_16bit = (() => {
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
    part(() => {
      ell(34, 59, 30, 4.5, "uvwx");
    });
    for (let i = 0; i < 46; i++) {
      const x = 8 + hash(i, 11) % 53, y = 56 + hash(i, 5) % 7;
      clipTo("uvwx", () => px(x, y, ["x", "w", "v", "o"][i % 4]));
    }
    part(() => {
      curve([[34, 59], [33, 48], [35, 40], [34, 34]], 4.4, 2.6, "eUVg");
      curve(bez([34, 46], [24, 40], [14, 26], 8), 2.6, 1.2, "eUVg");
      curve(bez([35, 42], [46, 38], [54, 26], 8), 2.6, 1.2, "eUVg");
      curve(bez([34, 36], [28, 28], [30, 16], 6), 2, 1, "eUVg");
      curve(bez([35, 36], [40, 30], [43, 18], 6), 1.8, 1, "eUVg");
      seg(32, 59, 27, 61, 1.8, 1, "UV");
      seg(36, 59, 42, 61, 1.8, 1, "UV");
    });
    line(34, 46, 34, 57, "h");
    const blobs = [
      [33, 13, 11, 8], [19, 17, 10, 7], [48, 16, 11, 8], [11, 26, 8, 7], [57, 26, 8, 7],
      [27, 23, 11, 7], [42, 25, 11, 7], [18, 31, 9, 5.5], [52, 32, 9, 5.5]
    ];
    blobs.forEach(([cx, cy, rx, ry], n) => {
      const dx = rd(sin(t * 2 + n * 1.3) * 0.7);
      part(() => {
        ell(cx + dx, cy, rx, ry, "uvvwwx");
        for (let a = 0; a < 12; a++) {
          const an = a * PI / 6 + n;
          ell(cx + dx + cos(an) * (rx - 1), cy + sin(an) * (ry - 1), 2.2, 2.2, sin(an) < -0.2 ? "vwx" : "uvw");
        }
      }, "u");
      for (let i = 0; i < 16; i++) {
        const x = cx + dx + hash(i, n) % (rx * 2 - 3) - rx + 2;
        const y = cy + hash(n, i) % rd(ry * 2 - 3) - rd(ry) + 2;
        const c = y < cy - 1 ? "x" : y < cy + 2 ? "w" : "v";
        clipTo("uvwx", () => { px(x, y, c); px(x, y + 1, "u"); px(x + 1, y, c); });
      }
    });
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 12;
      part(() => {
        seg(x, 35, x + sin(t + i), 39 + i % 2 * 2, 1.6, 0.7, "vwx");
      }, "u");
    }
    for (let i = 0; i < 11; i++) {
      const s = ((f / 64) + (hash(i, 9) % 100) / 100) % 1;
      const x = 7 + (i * 17) % 55 + rd(3 * sin(s * 9 + i));
      const y = 30 + s * 30;
      const flip = Math.floor(s * 14) % 2;
      front(() => {
        px(x, y, "x");
        px(x + 1, y + (flip ? 0 : 1), "w");
        px(x + (flip ? 0 : 1), y + (flip ? 1 : 0), "v");
      });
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
return jacaranda_tree_16bit;
},
function(){
const slime_mold_16bit = (() => {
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
      poly([[9, 39], [56, 36], [59, 58], [9, 60]], (x, y) => {
        const w = y + rd(sin(x * 0.25) * 1.5);
        if (w % 6 === 0) return "T";
        return y < 43 ? "V" : y < 53 ? (hash(x, y) % 9 === 0 ? "e" : "f") : "U";
      });
      ell(10, 49.5, 5, 10.5, "Uf");
      seg(20, 58, 14, 63, 2.4, 1.4, "eUf");
    });
    part(() => {
      ell(56, 47, 7, 11, "f");
      ell(56, 47, 5.5, 9.5, "h");
      ell(56, 47, 4, 7, "J");
      ell(56, 47, 2.6, 4.6, "h");
      ell(56, 47, 1.2, 2.2, "f");
    });
    part(() => { ell(46, 58, 7, 3, "mno"); ell(28, 61, 8, 2.6, "mno"); });
    const veins = [
      [[10, 46], [17, 43], [24, 47], [31, 42], [39, 45], [45, 40], [52, 39]],
      [[17, 43], [21, 38], [28, 36], [35, 38], [39, 45]],
      [[24, 47], [22, 53], [28, 56], [33, 52], [31, 42]],
      [[33, 52], [41, 54], [46, 50], [39, 45]],
      [[46, 50], [50, 53], [52, 49]],
      [[22, 53], [15, 55], [13, 51], [17, 43]],
      [[28, 36], [29, 33], [36, 33]],
      [[45, 40], [46, 35], [52, 37]]
    ];
    const grow = 0.75 + 0.25 * sin(t);
    part(() => {
      veins.forEach((v, n) => {
        curve(v, n < 1 ? 1.9 : 1.3, n < 1 ? 1.5 : 1, "Xk");
      });
      for (let i = 0; i < 7; i++) {
        const a = 2.2 + i * 0.36;
        const len = (7 + (i % 3) * 2) * grow;
        const x = 13 + cos(a) * len, y = 47 + sin(a) * len * 1.15;
        seg(13, 47, x, y, 1.6, 0.8, "Xk");
        ell(x, y, 1.6, 1.6, "XkY");
      }
      ell(14, 47, 4, 5, "XkkY");
      for (const [x, y] of [[24, 47], [39, 45], [33, 52], [28, 36], [45, 40]]) ell(x, y, 2.6, 2.2, "XkYl");
    }, "i");
    veins.forEach((v, n) => {
      for (let i = 0; i < v.length - 1; i++) {
        const s = ((f / 12 - i - n * 0.5) % 4 + 4) % 4;
        if (s < 1) {
          const x = v[i][0] + (v[i + 1][0] - v[i][0]) * s, y = v[i][1] + (v[i + 1][1] - v[i][1]) * s;
          ell(x, y, 1.3, 1.3, "l");
          px(x, y, "W");
        }
      }
    });
    const spor = [[22, 38, 17, 0], [31, 37, 23, 1.7], [41, 43, 20, 3.4], [50, 40, 14, 5]];
    for (const [x, y, h, off] of spor) {
      const k = 0.72 + 0.28 * sin(t + off);
      const tx = x + rd(sin(t * 2 + off)), ty = y - h * k;
      part(() => {
        curve(bez([x, y], [x + 2, y - h * k * 0.5], [tx, ty], 5), 1.2, 0.9, "jk");
      }, "i");
      part(() => {
        ell(tx, ty, 2.6 + 1.6 * k, 2.6 + 1.6 * k, "ijkYl");
      });
      px(tx - 2, ty - 2, "W");
      px(tx + 1, ty + 1, "j"); px(tx - 1, ty + 2, "j");
    }
    for (let i = 0; i < 6; i++) {
      const s = (f / 48 + i / 6) % 1;
      front(() => px(14 + i * 8 + rd(2 * sin(s * 7 + i)), 24 - s * 16 + (i % 2) * 4, s < 0.5 ? "k" : "j"));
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
return slime_mold_16bit;
},
function(){
const kukri_knife_16bit = (() => {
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
      curve([[34, 52], [44, 54], [53, 58], [61, 63]], 4.6, 2, "QQyR");
    });
    part(() => {
      seg(38, 49, 36, 56, 1.6, 1.6, "ijk");
      seg(58, 61, 62, 64, 2.4, 1.2, "ijkl");
    });
    line(40, 51, 56, 59, "z");
    const sw = 3.5 * sin(t * 2);
    part(() => {
      curve(bez([37, 55], [36 + sw * 0.3, 58], [31 + sw * 0.6, 58], 5), 0.8, 0.8, "bc");
    });
    part(() => {
      poly([[30 + sw * 0.6, 59], [33 + sw * 0.6, 59], [36 + sw * 1.3, 66], [27 + sw * 1.3, 66]], (x, y) => (x - rd(sw)) % 2 === 0 ? "b" : y < 62 ? "d" : "c");
    });
    part(() => { ell(31 + sw * 0.6, 58, 2.4, 2.2, "ijkl"); });
    const spine = [[17, 36], [22, 26], [28, 18], [33, 17], [39, 19], [50, 26], [59, 33], [65, 41]];
    const edge = [[65, 40], [57, 45], [48, 46], [41, 43], [35, 35], [30, 32], [28, 35], [24, 43]];
    part(() => {
      poly(spine.concat(edge.slice(1)), "A");
      poly(edge.concat([[22, 40], [27, 30], [32, 27], [38, 30], [44, 37], [53, 39]]), "B");
    });
    for (let i = 0; i < spine.length - 1; i++) {
      line(spine[i][0] + 1, spine[i][1] + 1, spine[i + 1][0], spine[i + 1][1] + 1, "z");
    }
    for (let i = 0; i < edge.length - 1; i++) {
      line(edge[i][0] - 1, edge[i][1] - 1, edge[i + 1][0], edge[i + 1][1] - 1, "W");
    }
    line(26, 27, 33, 23, "y"); line(33, 23, 43, 26, "y"); line(43, 26, 53, 30, "y");
    px(25, 39, "K"); px(24, 40, "K"); px(26, 39, "K");
    const s = -6 + (f % 48) * 2.2;
    clipTo("ABWzy", () => {
      for (let y = 8; y < 49; y++) {
        for (let x = 14; x < 68; x++) {
          const v = (x - 16) * 0.75 + (40 - y) * 0.45 - s;
          if (v >= 0 && v < 3) px(x, y, "W");
          else if ((v >= -2 && v < 0) || (v >= 4 && v < 5)) px(x, y, "t");
        }
      }
    });
    if (s > 36 && s < 56) spark(63, 39, s < 42 || s > 50 ? 2 : 4, "t", "W");
    part(() => { seg(14, 41, 25, 47, 2.6, 2.6, "ijkl"); });
    part(() => { curve([[18, 46], [12, 53], [7, 59]], 3.8, 3.4, "QQyRz"); });
    part(() => { seg(4, 58, 10, 63, 3, 3, "ijk"); });
    line(15, 47, 19, 51, "j");
    line(11, 52, 15, 56, "j");
    px(6, 59, "l");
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
return kukri_knife_16bit;
},
function(){
const horo_cape_16bit = (() => {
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
    const s = f / 48;
    const puff = s < 0.12 ? s / 0.12 : s < 0.2 ? 1 + 0.18 * sin((s - 0.12) / 0.08 * PI) : Math.max(0, 1 - (s - 0.2) / 0.8);
    const rx = 21 + puff * 5, ry = 20 + puff * 3.5, cx = 34, cy = 28;
    part(() => {
      seg(34, 46, 34, 62, 2, 2, "iJL");
      rect(32, 52, 5, 1, "f");
    });
    part(() => {
      for (const d of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          pts.push([34 + d * (4 + k * 2.7), 49 + k * 1.1 + sin(k * 0.8 - t * 3 + d) * (0.4 + k * 0.28) - puff * k * 0.3]);
        }
        curve(pts, 1.4, 1, "Lk");
      }
    });
    part(() => {
      ell(cx, cy, rx, ry, "aabbccd");
    });
    for (const k of [-0.72, -0.38, 0.38, 0.72]) {
      for (let y = -ry + 1; y < ry; y++) {
        const w = Math.sqrt(1 - (y / ry) * (y / ry));
        clipTo("abcd", () => {
          px(cx + k * rx * w, cy + y, "a");
          px(cx + k * rx * w - 1, cy + y, k < 0 ? "d" : "c");
        });
      }
    }
    for (const k of [-0.5, 0.55]) {
      for (let x = -rx; x <= rx; x++) {
        const y = cy + k * ry + (1 - (x / rx) * (x / rx)) * 4 - 2;
        clipTo("abcd", () => px(cx + x, y, x < 0 ? "a" : "a"));
      }
    }
    part(() => { ell(cx, cy, 9 + puff, 9 + puff, "BMWW"); }, "i");
    part(() => {
      for (const d of [-4, 2]) rect(cx - 6, cy + d, 13, 3, "Q");
    }, "W");
    part(() => {
      ell(34, cy - ry, 4, 2.5, "ijkl");
      seg(34, cy - ry - 1, 34, cy - ry - 3, 1.2, 1.2, "ijk");
    });
    part(() => {
      poly([[22, cy + ry - 4], [46, cy + ry - 4], [40, cy + ry + 2], [28, cy + ry + 2]], "R");
      rect(23, cy + ry - 4, 22, 2, "k");
    });
    part(() => {
      ell(34, 49, 4, 3, "ijkl");
      seg(31, 51, 28 + sin(t * 3), 58, 1.2, 1, "bcd");
      seg(37, 51, 40 + sin(t * 3 + 1), 57, 1.2, 1, "bcd");
    });
    if (s > 0.1 && s < 0.34) {
      const o = rd((s - 0.1) * 20);
      front(() => {
        for (const d of [-1, 1]) {
          const x = cx + d * (rx + 2 + o * 0.6);
          line(x, 18, x + d * 2, 22, "A");
          line(x, 30, x + d * 2.5, 30, "A");
          line(x, 41, x + d * 2, 38, "A");
        }
      });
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
return horo_cape_16bit;
},
function(){
const plumb_bob_16bit = (() => {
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
    let th;
    if (f < 40) th = 0.4 * cos(f * PI / 8) * Math.pow(1 - f / 40, 1.4);
    else if (f < 48) th = 0;
    else th = 0.4 * (0.5 - 0.5 * cos((f - 48) / 16 * PI));
    const px0 = 34, py0 = 7;
    const P = (x, y) => [px0 + x * cos(th) + y * sin(th), py0 - x * sin(th) + y * cos(th)];
    const Q = list => list.map(q => P(q[0], q[1]));
    part(() => {
      rect(17, 3, 35, 6, "g");
      rect(17, 3, 35, 2, "h");
      rect(17, 8, 35, 1, "f");
      for (let x = 20; x < 50; x += 7) rect(x, 6, 4, 1, "V");
    });
    part(() => { ell(34, 7, 2.6, 2.6, "yzAB"); });
    const a = P(0, 2), b = P(0, 23);
    line(a[0], a[1], b[0], b[1], "e");
    line(a[0] + 1, a[1], b[0] + 1, b[1], "h");
    part(() => {
      const c = P(0, 24), d = P(0, 28);
      seg(c[0], c[1], d[0], d[1], 3, 3, "ijkl");
    });
    part(() => {
      poly(Q([[-5, 27], [5, 27], [10, 31], [10, 35], [1.4, 53], [0, 55], [-1.4, 53], [-10, 35], [-10, 31]]), "j");
      poly(Q([[-9, 31], [-2, 29], [-3, 36], [-0.5, 52], [-9, 35]]), "k");
      poly(Q([[-6, 31], [-3, 30], [-4, 36], [-2, 46], [-6, 37]]), "l");
      poly(Q([[5, 29], [10, 32], [10, 35], [1, 53], [4, 36]]), "i");
    });
    for (const [y, w, c] of [[31, 9, "i"], [33, 10, "l"], [36, 9, "i"]]) {
      const l = P(-w, y), m = P(0, y + 1), r = P(w, y);
      line(l[0], l[1], m[0], m[1], c);
      line(m[0], m[1], r[0], r[1], c);
    }
    const h = P(-5, 33);
    px(h[0], h[1], "W"); px(h[0], h[1] + 1, "W");
    part(() => {
      const c = P(0, 52), d = P(0, 56);
      seg(c[0], c[1], d[0], d[1], 1.8, 0.7, "yABW");
    });
    if (f >= 40 && f < 48) {
      const r = [2, 4, 5, 6, 5, 4, 3, 2][f - 40];
      spark(29, 40, r, "Y", "l");
      front(() => {
        for (let y = 63; y >= 62; y--) px(34, y, "k");
        px(30, 62, "k"); px(38, 62, "k"); px(27, 61, "l"); px(41, 61, "l");
      });
    }
    if (f < 24) {
      const d = sin(f * PI / 8);
      if (Math.abs(d) > 0.6) {
        const x = d > 0 ? 1 : -1;
        front(() => {
          for (let k = 0; k < 3; k++) {
            const q = P(x * (15 + k * 0), 32 + k * 5);
            line(q[0], q[1], q[0] + x * 3, q[1] - 1, "A");
          }
        });
      }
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
return plumb_bob_16bit;
},
function(){
const crampons_16bit = (() => {
  const S = 76, OFF = 4, N = 40;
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
    const lifts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 2, -1, -1, 0, 0];
    const L = lifts[f];
    const y = -L;
    part(() => {
      poly([[5, 55], [14, 52], [30, 54], [48, 52], [63, 55], [64, 64], [4, 64]], (x, j) => j < 56 ? "W" : (x + j * 2) % 13 < 2 ? "t" : j < 60 ? "t" : "s");
    });
    line(10, 60, 16, 57, "W");
    line(40, 62, 47, 57, "W");
    part(() => {
      poly([[12, 9 + y], [31, 8 + y], [32, 21 + y], [38, 28 + y], [52, 32 + y], [58, 36 + y], [59, 43 + y], [12, 43 + y], [10, 34 + y], [13, 24 + y]], (x, j) => {
        const v = (x - 34) * 0.5 + (j - y - 26);
        return v < -18 ? "g" : v < 8 ? "f" : "U";
      });
    });
    part(() => {
      poly([[11, 6 + y], [32, 5 + y], [32, 11 + y], [11, 12 + y]], "R");
      rect(13, 7 + y, 17, 2, "z");
    });
    line(15, 14 + y, 14, 30 + y, "h");
    part(() => {
      poly([[46, 33 + y], [57, 36 + y], [59, 42 + y], [48, 42 + y], [44, 38 + y]], "U");
    });
    line(48, 35 + y, 55, 37 + y, "g");
    for (let k = 0; k < 4; k++) {
      const x = 29 + k * 4, yy = 17 + k * 4 + y;
      line(x - 4, yy, x + 1, yy + 2, "L");
      px(x - 4, yy, "A"); px(x + 1, yy + 2, "A");
    }
    part(() => {
      rect(10, 42 + y, 50, 4, "y");
      for (let x = 12; x < 58; x += 4) rect(x, 45 + y, 2, 1, "Q");
      rect(10, 42 + y, 50, 1, "z");
    });
    part(() => {
      poly([[11, 14 + y], [33, 18 + y], [33, 23 + y], [11, 19 + y]], "c");
      line(12, 15 + y, 32, 19 + y, "d");
      poly([[37, 28 + y], [44, 30 + y], [40, 43 + y], [33, 43 + y]], "c");
      line(37, 29 + y, 34, 42 + y, "d");
      seg(13, 33 + y, 34, 41 + y, 1.6, 1.6, "bcd");
    });
    part(() => { rect(22, 15 + y, 6, 5, "A"); rect(23, 16 + y, 4, 3, "y"); rect(23, 17 + y, 4, 1, "B"); });
    part(() => {
      for (const x of [13, 22, 31, 40, 48]) {
        poly([[x - 3, 49 + y], [x + 4, 49 + y], [x + 1, 58 + y], [x - 1, 55 + y]], "A");
        line(x - 2, 50 + y, x, 55 + y, "W");
        line(x + 2, 50 + y, x + 1, 56 + y, "z");
      }
      poly([[54, 46 + y], [64, 49 + y], [65, 52 + y], [57, 50 + y], [54, 50 + y]], "B");
      poly([[50, 49 + y], [58, 50 + y], [61, 56 + y], [53, 52 + y]], "A");
      rect(10, 46 + y, 47, 4, "A");
      rect(10, 46 + y, 47, 1, "W");
      rect(10, 49 + y, 47, 1, "z");
      seg(11, 47 + y, 9, 38 + y, 1.4, 1.4, "zAB");
      seg(55, 47 + y, 60, 40 + y, 1.4, 1.4, "zAB");
    });
    for (let x = 15; x < 52; x += 9) px(x, 47 + y, "y");
    if (L <= 0) {
      part(() => {
        for (const x of [13, 22, 31, 40, 48]) poly([[x - 4, 55], [x + 5, 55], [x + 3, 58], [x - 2, 58]], "t");
      }, "s");
      for (const x of [13, 22, 31, 40, 48]) { px(x - 4, 55, "W"); px(x + 4, 55, "W"); }
    }
    const s = (f - 36 + 40) % 40;
    if (s < 12) {
      const chips = [[8, 55, -0.2, -2.2], [16, 56, -0.7, -1.6], [56, 55, 0.5, -2.2], [50, 56, 0.9, -1.5], [27, 56, -0.4, -1.1], [44, 56, 0.4, -1.2], [60, 55, 0.3, -1.4]];
      for (const [x0, y0, vx, vy] of chips) {
        const x = Math.max(5, Math.min(62, x0 + vx * s * 0.6)), yy = y0 + vy * s + 0.19 * s * s;
        front(() => {
          px(x, yy, "W"); px(x + 1, yy, "t"); px(x, yy + 1, "t"); px(x + 1, yy + 1, "s");
          if (s < 6) px(x - 1, yy, "t");
        });
      }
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
return crampons_16bit;
},
function(){
const shoe_shiner_16bit = (() => {
  const S = 76, OFF = 4, N = 32;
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
    const sw = rd(5 * sin(t * 2));
    const bob = sin(t * 2) > 0.3 ? 1 : 0;
    part(() => {
      seg(20, 39, 11, 47, 5.5, 5, "qqrs");
      seg(48, 39, 56, 47, 5.5, 5, "qqr");
      seg(11, 47, 16, 58, 4.4, 3.6, "qqr");
      seg(56, 47, 52, 58, 4.4, 3.6, "qqr");
    });
    part(() => {
      poly([[22, 25 + bob], [46, 25 + bob], [50, 44], [18, 44]], (x, y) => x < 27 ? "M" : x > 42 ? "J" : "L");
      poly([[22, 25 + bob], [29, 25 + bob], [31, 44], [18, 44]], "V");
      poly([[39, 25 + bob], [46, 25 + bob], [50, 44], [37, 44]], "f");
    });
    line(23, 27 + bob, 20, 42, "g");
    part(() => {
      seg(34, 22 + bob, 34, 26 + bob, 3, 3, "G");
      ell(34, 17 + bob, 9, 9, "GHHI");
    });
    part(() => {
      ell(25, 19 + bob, 2, 2.4, "GH");
      ell(43, 19 + bob, 2, 2.4, "GH");
    });
    px(30, 18 + bob, "K"); px(31, 18 + bob, "K"); px(37, 18 + bob, "K"); px(38, 18 + bob, "K");
    px(30, 19 + bob, "K"); px(38, 19 + bob, "K");
    px(27, 21 + bob, "D"); px(28, 21 + bob, "D"); px(40, 21 + bob, "D"); px(41, 21 + bob, "D");
    px(34, 20 + bob, "G");
    part(() => {
      seg(31, 22 + bob, 37, 22 + bob, 1.2, 1.2, "zA");
    }, "F");
    px(33, 24 + bob, "a"); px(34, 24 + bob, "a"); px(35, 24 + bob, "a");
    part(() => {
      ell(33, 10 + bob, 12, 6, "eUVg");
      rect(22, 11 + bob, 23, 3, "U");
      poly([[34, 12 + bob], [49, 13 + bob], [48, 15 + bob], [36, 15 + bob]], "V");
    });
    line(25, 12 + bob, 43, 12 + bob, "e");
    px(33, 5 + bob, "h"); px(34, 5 + bob, "h");
    line(27, 7 + bob, 32, 6 + bob, "h");
    part(() => {
      poly([[14, 51], [54, 51], [52, 65], [16, 65]], (x, y) => (y - 51) % 5 === 4 ? "f" : x < 22 ? "h" : "g");
      rect(12, 49, 45, 3, "h");
      rect(12, 49, 45, 1, "L");
    });
    part(() => { rect(30, 55, 9, 7, "j"); rect(32, 57, 5, 3, "k"); }, "f");
    px(17, 54, "K"); px(51, 54, "K"); px(18, 63, "K"); px(50, 63, "K");
    part(() => {
      poly([[21, 48], [20, 33], [22, 29], [30, 29], [33, 37], [40, 39], [48, 40], [54, 43], [55, 48]], "Q");
      ell(27, 42, 5, 4, "QQyz");
      ell(47, 44, 7, 4, "QyzA");
    });
    ell(26, 30, 4, 1.8, "e");
    line(22, 33, 22, 44, "z");
    line(32, 38, 36, 41, "A"); line(36, 39, 40, 42, "A"); px(34, 37, "A"); px(31, 35, "A");
    px(47, 41, "W"); px(48, 41, "W"); px(46, 42, "B"); px(49, 42, "A");
    part(() => {
      rect(20, 47, 36, 2, "f");
      rect(20, 47, 36, 1, "J");
    });
    part(() => {
      seg(14 + sw, 43, 29 + sw, 46, 1.6, 1.6, "cd");
      seg(29 + sw, 46, 42 + sw, 45, 1.6, 1.6, "cd");
      seg(42 + sw, 45, 55 + sw, 43, 1.6, 1.6, "bcd");
    });
    part(() => {
      seg(23, 29 + bob, 11, 36, 3.6, 3, "JLM");
      seg(11, 36, 13 + sw, 43, 3, 2.4, "JLM");
      seg(45, 29 + bob, 58, 36, 3.6, 3, "JLM");
      seg(58, 36, 56 + sw, 43, 3, 2.4, "JL");
    });
    part(() => {
      ell(14 + sw, 43, 3.4, 3, "GHI");
      ell(55 + sw, 43, 3.4, 3, "GHI");
    });
    part(() => {
      rect(56, 58, 8, 7, "A");
      rect(56, 58, 8, 2, "B");
      rect(56, 61, 8, 2, "c");
    });
    part(() => {
      rect(3, 60, 11, 3, "g");
      rect(3, 63, 11, 3, "R");
      for (let x = 4; x < 14; x += 2) px(x, 64, "z");
    });
    const s = f % 16;
    if (s < 10) spark(47, 41, s < 2 || s > 7 ? 2 : s < 4 || s > 5 ? 3 : 4, "l", "W");
    else spark(25, 39, s < 12 || s > 13 ? 1 : 2, "l", "W");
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
return shoe_shiner_16bit;
},
function(){
const tightrope_walker_16bit = (() => {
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
    const th = 0.15 * sin(t) + 0.05 * sin(3 * t);
    const ox = 34, oy = 55;
    const P = (x, y) => [ox + (x - ox) * cos(th) - (y - oy) * sin(th), oy + (x - ox) * sin(th) + (y - oy) * cos(th)];
    const limb = (a, b, r0, r1, c) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r0, r1, c); };
    part(() => {
      rect(3, 52, 4, 12, "V");
      rect(61, 52, 4, 12, "V");
      rect(3, 52, 1, 12, "h");
      rect(61, 52, 1, 12, "h");
      rect(2, 51, 6, 2, "k");
      rect(60, 51, 6, 2, "k");
    });
    const sag = x => rd(56 + 1.5 * (1 - Math.abs(x - 34) / 28));
    for (let x = 7; x < 61; x++) {
      px(x, sag(x), x % 3 === 0 ? "h" : "J");
      px(x, sag(x) + 1, "f");
    }
    const step = sin(t * 2);
    const la = Math.max(0, step) * 4, lb = Math.max(0, -step) * 4;
    part(() => {
      const knee = [38 + lb * 0.7, 47 - lb];
      limb([36, 40], knee, 2.8, 2.4, "bcd");
      limb(knee, [36 + lb * 0.3, 55 - lb * 1.4], 2.2, 1.8, "ABW");
      limb([36 + lb * 0.3, 55 - lb * 1.4], [39 + lb * 0.3, 55 - lb * 1.4], 1.6, 1.4, "ab");
    });
    part(() => {
      const knee = [30 - la * 0.7, 47 - la];
      limb([32, 40], knee, 2.8, 2.4, "bcd");
      limb(knee, [33 - la * 0.3, 55 - la * 1.4], 2.2, 1.8, "ABW");
      limb([33 - la * 0.3, 55 - la * 1.4], [29 - la * 0.3, 55 - la * 1.4], 1.6, 1.4, "bc");
    });
    part(() => {
      poly([P(27, 24), P(41, 24), P(39, 37), P(40, 42), P(28, 42), P(29, 37)], (x, y) => {
        const u = (x - ox) * cos(th) + (y - oy) * sin(th);
        const stripe = ((Math.floor((u + 1.5) / 3) % 2) + 2) % 2;
        return stripe ? (u < -2 ? "W" : "B") : (u < -2 ? "d" : u > 3 ? "b" : "c");
      });
    });
    part(() => { limb([29, 39], [39, 39], 1.4, 1.4, "ijk"); });
    part(() => {
      const h = P(34, 17);
      ell(h[0], h[1], 7, 7, "GHHI");
    });
    part(() => {
      const a = P(34, 13), b = P(28, 15), c = P(40, 15), d = P(41, 12);
      ell(a[0], a[1], 7.5, 4, "TUV", th);
      ell(b[0], b[1], 2, 3, "TU");
      ell(c[0], c[1], 2, 3, "TU");
      ell(d[0], d[1], 3, 3, "TUV");
    });
    part(() => {
      const a = P(32, 9);
      ell(a[0], a[1], 4, 2.6, "bcd", th - 0.25);
      ell(a[0] - 1, a[1] - 3, 1.6, 1.6, "kl");
    });
    const e1 = P(31, 18), e2 = P(37, 18), m = P(34, 22), c1 = P(29, 21), c2 = P(39, 21);
    rect(e1[0], e1[1], 2, 2, "K"); rect(e2[0] - 1, e2[1], 2, 2, "K");
    px(e1[0], e1[1], "W"); px(e2[0] - 1, e2[1], "W");
    px(c1[0], c1[1], "D"); px(c2[0], c2[1], "D");
    px(m[0], m[1], "b"); px(m[0] + 1, m[1], "b");
    const tilt = -th * 1.1;
    const pc = P(34, 32);
    const E = k => [pc[0] + k * cos(tilt), pc[1] + k * sin(tilt) + k * k * 0.0035];
    part(() => {
      const pts = [];
      for (let k = -29; k <= 29; k += 6) pts.push(E(Math.min(29, k)));
      pts.push(E(29));
      curve(pts, 1.3, 1.3, "gJL");
    });
    for (const d of [-1, 1]) {
      part(() => {
        for (let k = 25; k <= 29; k++) { const q = E(k * d); ell(q[0], q[1], 1.8, 1.8, k % 4 < 2 ? "c" : "W"); }
      });
    }
    part(() => {
      const s1 = P(29, 26), h1 = E(-13), s2 = P(39, 26), h2 = E(13);
      const e3 = [(s1[0] + h1[0]) / 2 - 1, (s1[1] + h1[1]) / 2 + 3], e4 = [(s2[0] + h2[0]) / 2 + 1, (s2[1] + h2[1]) / 2 + 3];
      curve([s1, e3, h1], 2.6, 1.8, "bcd");
      curve([s2, e4, h2], 2.6, 1.8, "bcd");
    });
    part(() => {
      for (const k of [-13, 13]) { const q = E(k); ell(q[0], q[1], 2.4, 2.4, "GHI"); }
    });
    if (Math.abs(th) > 0.1) {
      const d = th > 0 ? 1 : -1;
      front(() => {
        const q = P(34 + d * 13, 14);
        line(q[0], q[1], q[0] + d * 3, q[1] - 2, "s");
        line(q[0] + d, q[1] + 4, q[0] + d * 4, q[1] + 3, "s");
      });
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
return tightrope_walker_16bit;
},
function(){
const awa_dancer_16bit = (() => {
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
    const beat = sin(t * 4);
    const up = beat > 0 ? 1 : 0;
    const bob = up ? -1 : 0;
    const sw = 3 * sin(t * 2);
    const liftA = Math.max(0, sin(t * 2)) * 3, liftB = Math.max(0, -sin(t * 2)) * 3;
    function geta(x, lift, dir) {
      const y = 58 - lift;
      part(() => {
        seg(x, 50, x, y, 2.4, 2, "GHI");
        poly([[x - 2, y - 2], [x + 3, y - 2], [x + 3 + (dir > 0 ? 2 : 0), y + 2], [x - 2 - (dir < 0 ? 2 : 0), y + 2]], "B");
        rect(x - 1, y - 2, 3, 2, "W");
      });
      part(() => {
        const tip = lift > 0 ? 2 : 0;
        poly([[x - 5, y + 2 - (dir > 0 ? tip : 0)], [x + 6, y + 2 - (dir < 0 ? tip : 0)], [x + 6, y + 4 - (dir < 0 ? tip : 0)], [x - 5, y + 4 - (dir > 0 ? tip : 0)]], "g");
        rect(x - 2, y + 4, 2, 2, "f");
        rect(x + 2, y + 4, 2, 2, "f");
      });
      line(x, y - 1, x + dir * 2, y + 1, "c");
    }
    geta(28, liftA, -1);
    geta(40, liftB, 1);
    part(() => {
      poly([[26, 26 + bob], [43, 26 + bob], [45, 40], [48, 54 - liftB], [35, 55], [20, 54 - liftA], [23, 40]], (x, y) => x < 28 ? "E" : x > 41 ? "C" : "D");
    });
    for (const [x, y] of [[26, 48], [34, 50], [42, 47], [30, 43], [39, 42]]) {
      px(x, y, "W"); px(x - 1, y, "E"); px(x + 1, y, "E"); px(x, y - 1, "E"); px(x, y + 1, "E");
    }
    line(34, 38, 37, 54, "C");
    line(22, 52 - liftA, 33, 54, "c");
    line(36, 54, 46, 52 - liftB, "c");
    part(() => {
      poly([[24, 34 + bob], [45, 34 + bob], [45, 41 + bob], [24, 41 + bob]], (x, y) => y < 36 + bob ? "R" : "Q");
      rect(24, 37 + bob, 21, 2, "k");
    });
    line(30, 27 + bob, 34, 33 + bob, "W");
    line(39, 27 + bob, 34, 33 + bob, "W");
    for (const d of [-1, 1]) {
      const sx = 34 + d * 8, sy = 28 + bob;
      const ex = 34 + d * 18 + sw * 0.4, ey = 22 + bob + d * sw * 0.5;
      const hx = 34 + d * 19 + sw, hy = 8 + bob + d * sw * 0.8;
      part(() => {
        poly([[sx, sy - 2], [ex, ey - 2], [ex + d * 2, ey + 3], [ex - d * 1 - sw * 0.3, ey + 14], [sx + d * 3, sy + 9], [sx, sy + 4]], d < 0 ? "E" : "D");
        seg(sx, sy, ex, ey, 3, 3, "CDE");
      });
      line(ex + d, ey + 4, ex - d - sw * 0.3, ey + 13, "c");
      part(() => {
        seg(ex, ey - 1, hx, hy + 2, 2.4, 1.7, "GHI");
        ell(hx, hy, 2.4, 3.2, "GHI");
        seg(hx - d, hy - 2, hx - d * 3, hy - 4, 1, 0.8, "HI");
      });
    }
    part(() => {
      ell(34, 23 + bob, 6.5, 6, "GHHI");
    });
    rect(33, 25 + bob, 3, 2, "c");
    px(34, 25 + bob, "d");
    px(30, 24 + bob, "D"); px(38, 24 + bob, "D");
    part(() => {
      ell(27, 20 + bob, 2.6, 5, "TUV");
      ell(41, 20 + bob, 2.6, 5, "TUV");
    });
    part(() => {
      poly([[20, 24 + bob], [22, 17 + bob], [27, 11 + bob], [34, 8 + bob], [41, 11 + bob], [46, 17 + bob], [48, 24 + bob], [42, 21 + bob], [34, 19 + bob], [26, 21 + bob]], (x, y) => {
        if ((x + y) % 4 === 0) return "i";
        if ((x - y + 80) % 4 === 0) return "J";
        return x < 33 ? "L" : "J";
      });
      line(34, 9 + bob, 34, 18 + bob, "i");
    });
    line(21, 23 + bob, 34, 18 + bob, "M");
    line(34, 18 + bob, 47, 23 + bob, "h");
    line(27, 22 + bob, 30, 28 + bob, "c");
    line(41, 22 + bob, 38, 28 + bob, "c");
    if (up) {
      front(() => {
        const n = f % 24 < 12;
        const x = n ? 10 : 58;
        px(x, 47, "u"); px(x, 46, "u"); px(x, 45, "u"); px(x + 1, 45, "v"); px(x + 2, 46, "v"); px(x - 1, 47, "u"); px(x - 1, 48, "u");
      });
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
return awa_dancer_16bit;
}
]);
