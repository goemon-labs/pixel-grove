window.pixelBatch("5841-16bit",[
function(){
const gravity_press_16bit = (() => {
  // 押し潰す重力の柱
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const q = f % 24;
    const press = q < 8 ? ease(q / 8) : q < 16 ? 1 : 1 - ease((q - 16) / 8);
    // stone floor that dents
    ell(34, 50, 28, 11, "ABCD");
    rect(8, 52, 53, 4, (x, y) => Math.pow((x - 34) / 28, 2) + Math.pow((y - 52) / 11, 2) < 1 ? "B" : null);
    const d = Math.round(press * 3);
    ell(34, 49 + d * 0.5, 20, 7 + d * 0.3, "A");
    ell(34, 50 + d, 18, 5.5, "BBC");
    ring(34, 49 + d * 0.5, 20, 7 + d * 0.3, 1.4, (x, y) => y > 49 ? "O" : "M");
    const rr = 1 - (f % 12) / 12;
    ring(34, 50 + d, 6 + rr * 12, 2 + rr * 4, 1.1, "N");
    for (const [x1, y1] of [[9, 47], [13, 56], [57, 46], [53, 57]]) line(x1, y1, x1 + (x1 < 34 ? 5 : -5), y1 + (y1 < 50 ? 2 : -2), "A");
    // pebbles squashed flat
    const stones = [[23, 49, 5], [36, 53, 6], [45, 47, 4.5], [32, 45, 3.5]];
    for (const [x, y, r] of stones) {
      const h = lerp(r * 0.95, 1.4, press);
      const w = lerp(r, r * 1.5, press);
      layer(() => {
        ell(x, y + d - h + 1, w, h, "mnoQ");
        px(x - w * 0.4, y + d - h * 1.4 + 1, "R");
      });
    }
    // falling purple force
    const streaks = [[13, 7, 16], [21, 13, 20], [29, 5, 18], [37, 10, 22], [45, 6, 19], [54, 12, 15]];
    streaks.forEach(([x, top, len], k) => {
      const y = top + mod(f * 3 + k * 11, 24) - 3;
      const end = Math.min(y + len, k === 0 || k === 5 ? 40 : 40);
      layer(() => {
        seg(x, y, x, end, 0.9, 1.4, (a, b, u) => u < 0.3 ? "M" : u < 0.7 ? "N" : "O");
        poly([[x - 4, end - 2], [x + 5, end - 2], [x + 0.5, end + 4]], (a, b) => a < x ? "O" : "N");
      }, { oc: "L" });
    });
    // dust thrown sideways
    if (q >= 5 && q < 20) {
      const p = (q - 5) / 15;
      for (const s of [-1, 1]) {
        const x = 34 + s * (17 + p * 9), y = 53 - p * 4;
        const r = Math.max(1.2, 4.2 * (1 - p * 0.7));
        layer(() => { ell(x, y, r, r * 0.8, "PQRS"); ell(x - s * 5, y + 3, r * 0.7, r * 0.6, "PQR"); });
        dot(x + s * 3, y - 6, "C"); dot(x - s * 2, y - 8, "B");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return gravity_press_16bit;
},
function(){
const snow_roller_16bit = (() => {
  // 風が巻いた雪まくり
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = ease(span(f, 0, 40));
    const burst = span(f, 40, 47);
    // snow field
    ell(34, 52, 29, 10, "DDEEF");
    const x = lerp(43, 24, p), r = lerp(10, 17, p);
    // rolled track behind
    const x0 = x + 3, x1 = 61;
    for (let k = 0; k < 4; k++) {
      for (let qx = Math.round(x0); qx < x1; qx++) {
        const y = 49 + k * 2.6 + (qx - x0) * -0.08;
        px(qx, y, mod(qx + k * 2, 9) < 7 ? (k % 2 ? "C" : "D") : "E");
        px(qx, y + 1, "F");
      }
    }
    for (let qx = 8; qx < 61; qx += 11) { px(qx, 57, "C"); px(qx + 1, 57, "C"); }
    const roller = (cx, rr, turn) => {
      const cy = 54 - rr, depth = rr * 0.75;
      layer(() => {
        // barrel
        seg(cx, cy, cx + depth, cy - 3, rr, rr, (a, b, t, side) => {
          const v = (b - cy) / rr;
          const band = mod(Math.atan2(b - cy + 3 * t, a - cx - depth * t) * 3 - turn, TAU) < 0.7;
          const base = v < -0.45 ? 3 : v < 0.2 ? 2 : v < 0.65 ? 1 : 0;
          return "CDEF"[Math.max(0, base - (band ? 1 : 0))];
        });
      });
      layer(() => {
        ell(cx, cy, rr, rr, "DEF");
        ell(cx, cy, rr - 1.5, rr - 1.5, "EEF");
        // spiral
        for (let a = 0; a < TAU * 2.4; a += 0.08) {
          const sr = 1 + a / (TAU * 2.4) * (rr - 2.5);
          const qx = cx + Math.cos(a + turn) * sr, qy = cy + Math.sin(a + turn) * sr;
          px(qx, qy, "t"); px(qx + 1, qy, "D");
        }
        ell(cx, cy, 1.4, 1.4, "s");
      });
    };
    if (f < 41) {
      roller(x, r, -p * TAU * 3);
    } else {
      // crumbles while the next one is born
      layer(() => {
        for (let k = 0; k < 9; k++) {
          const a = -Math.PI + k * Math.PI / 8;
          const d = 6 + burst * 7;
          const s = 6.5 * (1 - burst * 0.8);
          ell(24 + Math.cos(a) * d, 45 + Math.sin(a) * d * 0.8 + burst * 7, s, s * 0.85, "CDEF");
        }
      });
      roller(lerp(50, 43, burst), lerp(4, 10, burst), burst * TAU);
    }
    // powder snow
    for (let k = 0; k < 16; k++) {
      const u = mod(f + k * 7, 24) / 24;
      const qx = 11 + mod(k * 29, 50) - u * 5, qy = 10 + mod(k * 13, 30) + u * 16;
      dot(qx, qy, "u");
      if (k % 3 === 0) { dot(qx + 1, qy, "F"); dot(qx, qy + 1, "t"); }
    }
    for (let k = 0; k < 5; k++) {
      const u = mod(f + k * 3, 12) / 12;
      dot(x + r * 0.8 + u * 10, 51 - u * 9 + (k % 2) * 2, "F");
      dot(x + r * 0.8 + u * 10, 52 - u * 9 + (k % 2) * 2, "t");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return snow_roller_16bit;
},
function(){
const wolverine_16bit = (() => {
  // たくましいクズリ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const digging = f < 24;
    const dig = digging ? Math.sin(f / 8 * TAU) : 0;
    const snarl = ease(span(f, 25, 30)) - ease(span(f, 42, 47));
    const hy = Math.round(digging ? 3 + Math.abs(dig) : 3 - snarl * 9);
    const hx = 47;
    // snow bank
    ell(33, 55, 28, 6, "CDEEF");
    const fur = (x, y) => mod(x * 3 + y * 5, 11) === 0;
    // bushy tail
    const tw = Math.round(Math.sin(f / N * TAU * 2) * 1.5);
    layer(() => {
      seg(18, 34, 8, 27 + tw, 6, 5, "llmmn");
      for (const [a, b] of [[5, 24], [4, 29], [9, 22]]) seg(10, 28 + tw, a + 1, b + tw, 2.5, 0.8, "lm");
    });
    // far legs
    layer(() => {
      seg(21, 40, 19, 50, 4.5, 3.8, "Klll");
      seg(38, 40, 40, 50, 4.5, 3.8, "Klll");
    });
    // body
    layer(() => {
      ell(28, 36, 18, 13, "llmmn");
      ell(37, 34, 12, 13, "llmmno");
      for (let x = 10; x < 50; x += 3) {
        const top = 36 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 28) / 18, 2))) * 13;
        if (x < 38) { px(x, top - 1, "m"); px(x + 1, top, "n"); }
      }
      area(10, 24, 50, 48, (x, y) => (g[y * S + x] && fur(x, y) && y > 30 && x < 34) ? "l" : null);
      // pale side band
      seg(39, 30, 27, 39, 2, 3, "opQ");
      seg(27, 39, 13, 34, 3, 2, "opQ");
      for (let x = 14; x < 36; x += 3) px(x, 41 - Math.abs(x - 27) * 0.3, "n");
    });
    // near legs with claws
    const paw = (x, y) => {
      layer(() => {
        ell(x + 1, y, 6, 3.8, "lmmn");
        for (let k = 0; k < 3; k++) { px(x + 3 + k * 2, y + 2, "S"); px(x + 4 + k * 2, y + 3, "E"); }
      });
    };
    layer(() => seg(17, 40, 16, 49, 5.5, 4.2, "llmmn"));
    paw(15, 51);
    const fx = 43 + (digging ? Math.round(dig * 5) : 0);
    const fy = 51 - (digging ? Math.round(Math.max(0, Math.cos(f / 8 * TAU)) * 5) : 0);
    layer(() => seg(36, 39, fx, fy - 3, 5.5, 4.2, "llmmn"));
    paw(fx, fy);
    // head
    layer(() => {
      ell(hx - 8, 23 + hy, 3.5, 4, "lmn"); ell(hx - 8, 23 + hy, 1.6, 2, "o");
      ell(hx + 3, 22 + hy, 3.5, 4, "lmn"); ell(hx + 3, 22 + hy, 1.6, 2, "o");
    });
    const jaw = Math.round(snarl * 4);
    if (jaw > 0) {
      layer(() => {
        poly([[hx + 1, 33 + hy], [hx + 13, 33 + hy + (jaw >> 1)], [hx + 10, 36 + hy + jaw], [hx + 1, 37 + hy]], "m");
        poly([[hx + 3, 33 + hy], [hx + 12, 33 + hy + (jaw >> 1)], [hx + 9, 33 + hy + jaw]], "a");
        px(hx + 5, 33 + hy + jaw - 1, "X"); px(hx + 6, 33 + hy + jaw - 1, "X");
        px(hx + 10, 32 + hy + (jaw >> 1) + 1, "F");
      });
    }
    layer(() => {
      ell(hx - 2, 30 + hy, 10, 9, "lmmnno");
      ell(hx - 4, 27 + hy, 6, 4, "nop");
      seg(hx + 2, 31 + hy, hx + 10, 31 + hy, 3.8, 2.8, "nopQ");
    });
    // face
    const ex = hx - 1, ey = 28 + hy;
    ell(ex, ey + 1, 3.5, 2.5, "l");
    px(ex, ey + 1, "K"); px(ex + 1, ey + 1, "K"); px(ex, ey, "F");
    line(ex - 2, ey - 2 - Math.round(snarl), ex + 3, ey - 1 + Math.round(snarl * 0.5), "K");
    layer(() => { ell(hx + 11, 30 + hy, 2.3, 2, "K"); }, { oc: null });
    px(hx + 10, 29 + hy, "C");
    if (jaw > 0) { px(hx + 6, 33 + hy, "F"); px(hx + 9, 33 + hy, "F"); px(hx + 6, 34 + hy, "F"); }
    // snow spray from digging
    if (digging) {
      for (let k = 0; k < 9; k++) {
        const u = mod(f + k * 3, 8) / 8;
        const x = 46 - u * 6 + (k % 3) * 5, y = 53 - Math.sin(u * Math.PI) * (6 + (k % 4) * 2);
        dot(x, y, "F"); dot(x, y + 1, "u"); if (k % 3 === 0) { dot(x + 1, y, "u"); dot(x + 1, y + 1, "t"); }
      }
    } else if (snarl > 0.6) {
      const r = f % 6;
      for (let k = 0; k < 3; k++) {
        const x = 58 + Math.min(3, r), y = 26 + k * 4 + hy - (k === 0 ? r : 0) + (k === 2 ? r : 0);
        dot(x, y, "d"); dot(x + 1, y, "d");
      }
    }
    ell(50, 57, 9, 2.5, "EF");
    ell(16, 57, 9, 2.5, "EF");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return wolverine_16bit;
},
function(){
const fish_gills_16bit = (() => {
  // 赤いえらのえら呼吸
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / 24 * TAU);
    const wag = Math.round(Math.sin(f / 24 * TAU) * 2);
    // tail and fins
    layer(() => {
      poly([[47, 34], [59, 19 + wag], [55, 34 + wag], [59, 50 + wag], [47, 40]], (x, y) => mod(y - x, 4) === 0 ? "r" : x > 55 ? "t" : "s");
    });
    layer(() => poly([[18, 21], [27, 9], [33, 13], [38, 12], [44, 24]], (x) => mod(x, 4) === 0 ? "r" : "s"));
    layer(() => poly([[30, 49], [40, 61], [46, 49]], (x) => mod(x, 3) === 0 ? "r" : "s"));
    // body
    layer(() => {
      area(5, 17, 54, 54, (x, y) => {
        const nx = (x - 29) / (x < 29 ? 24 : 25), ny = (y - 36) / (x < 29 ? 19 : 19 - Math.max(0, x - 38) * 0.6);
        if (nx * nx + ny * ny > 1) return null;
        if (ny < -0.62) return "r";
        if (ny < -0.35) return "s";
        if (ny < -0.1) return x % 2 && ny < -0.22 ? "s" : "t";
        if (ny < 0.2) return "D";
        if (ny < 0.6) return "E";
        return "D";
      });
      // scales
      for (let y = 26; y <= 48; y += 5) {
        for (let x = 42 + (y % 2) * 3; x <= 52; x += 6) {
          if (g[y * S + x]) { px(x, y, "C"); px(x + 1, y + 1, "C"); px(x, y + 2, "C"); px(x - 1, y + 1, "F"); }
        }
      }
    });
    // gill chamber with red combs
    const gap = Math.round(open * 9);
    area(28, 22, 48, 51, (x, y) => {
      const front = 30 + Math.pow((y - 36) / 13, 2) * -7 + 6;
      const back = front + 2 + gap * Math.max(0, 1 - Math.pow((y - 37) / 14, 2));
      if (y < 23 || y > 50 || x < front - 1 || x > back) return null;
      if (x < front + 1) return "a";
      if (mod(y, 3) === 0) return "a";
      return mod(y, 3) === 1 ? "e" : "c";
    });
    // gill cover swinging open
    layer(() => {
      const flare = open * 9;
      area(14, 21, 48, 52, (x, y) => {
        const k = Math.max(0, 1 - Math.pow((y - 37) / 14, 2));
        const back = 30 - Math.pow((y - 36) / 13, 2) * 7 + 6 + flare * k + 1 - (gap < 2 ? 0 : 0);
        const front = 24 - Math.pow((y - 36) / 14, 2) * 4;
        const edge = back - flare * k * 0.35 - (flare * k < 1 ? 0 : 1);
        const lim = gap < 2 ? back : 30 - Math.pow((y - 36) / 13, 2) * 7 + 5 + flare * k * 0.3;
        if (y < 23 || y > 50 || x < front || x > lim) return null;
        if (x > lim - 1.5) return "u";
        if (x > lim - 3) return "C";
        return y < 30 ? "t" : y < 37 ? "D" : y < 45 ? "E" : "D";
      });
      line(27, 31, 31, 37, "C"); line(31, 37, 28, 44, "C");
    }, { oc: "r" });
    // pectoral fin
    layer(() => poly([[34, 43], [46 + wag, 45], [44 + wag, 50], [36, 49]], (x, y) => mod(x + y, 3) === 0 ? "s" : "t"));
    // eye and mouth
    layer(() => {
      ell(17, 30, 6.5, 6.5, "ghij");
      ell(17, 30, 4, 4, "K");
      rect(15, 28, 2, 2, "F"); px(19, 32, "C");
    });
    const m = Math.round(open * 3);
    poly([[5, 37], [13, 39], [5, 40 + m + 1]], m > 0 ? "a" : "r");
    line(5, 37, 13, 39, "q"); line(13, 39, 6, 40 + m, "q");
    line(11, 25, 15, 22, "u");
    px(22, 22, "u"); px(23, 21, "u"); px(24, 21, "F");
    // bubbles drifting backwards
    for (let k = 0; k < 6; k++) {
      const u = mod(f + k * 8, 48) / 48;
      const x = 40 + u * 18, y = 28 - u * 16 + (k % 3) * 3 + Math.sin(u * TAU * 2 + k) * 2 - (k % 2) * 6;
      const r = 1 + (k % 3);
      if (r === 1) { dot(x, y, "t"); dot(x + 1, y, "u"); }
      else {
        for (let a = 0; a < TAU; a += 0.35) dot(x + Math.cos(a) * r, y + Math.sin(a) * r, "t");
        dot(x - r + 2, y - r + 2, "F");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return fish_gills_16bit;
},
function(){
const pillow_fight_16bit = (() => {
  // わいわい枕投げ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function pillow(cx, cy, squash, angle, tint) {
    layer(() => {
      const w = 10 - squash * 3, h = 10 + squash * 2.5;
      const pts = [[cx - w, cy - h], [cx - w * 0.4, cy - h + 2.5], [cx + w * 0.4, cy - h + 2.5], [cx + w, cy - h],
        [cx + w - 2.5, cy - h * 0.35], [cx + w - 2.5, cy + h * 0.35], [cx + w, cy + h], [cx + w * 0.4, cy + h - 2.5],
        [cx - w * 0.4, cy + h - 2.5], [cx - w, cy + h], [cx - w + 2.5, cy + h * 0.35], [cx - w + 2.5, cy - h * 0.35]];
      poly(pts, (x, y) => {
        const u = (x - cx) / w * 0.6 + (y - cy) / h;
        return u < -0.55 ? "F" : u < 0.25 ? "E" : u < 0.8 ? "D" : "C";
      });
      ell(cx - 2, cy - 2, w * 0.45, h * 0.35, "EFF");
      path([[cx - w + 4, cy + 3], [cx - 2, cy + 5], [cx + 3, cy + 4]], tint);
      path([[cx + w - 5, cy - 4], [cx + w - 6, cy + 1]], "D");
      px(cx - w + 1, cy - h + 1, tint); px(cx + w - 1, cy - h + 1, tint);
      px(cx - w + 1, cy + h - 1, tint); px(cx + w - 1, cy + h - 1, tint);
    }, { a: angle, ox: cx, oy: cy });
  }
  function feather(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    layer(() => {
      seg(x - c * 3, y - s * 3, x + c * 3, y + s * 3, 1.4, 0.6, "EF");
      line(x - c * 4, y - s * 4, x + c * 1.5, y + s * 1.5, "C");
    });
  }
  function scene(f) {
    const inward = f < 14 ? span(f, 0, 14) : f < 19 ? 1 : 1 - ease(span(f, 19, 40));
    const k = f < 14 ? inward * inward : inward;
    const squash = f >= 14 && f < 19 ? (f < 17 ? 1 : 0.5) : 0;
    const hop = f < 14 ? Math.sin(inward * Math.PI) * 6 : f >= 19 ? Math.sin(span(f, 19, 40) * Math.PI) * 4 : 0;
    const gap = lerp(17, 11, k) - squash;
    const spin = f < 14 ? inward * 0.5 : f < 19 ? 0.15 : inward * 0.5;
    pillow(Math.round(34 - gap), Math.round(34 - hop), squash, spin - 0.2, "t");
    pillow(Math.round(34 + gap), Math.round(35 - hop), squash, 0.2 - spin, "X");
    // impact star
    if (f >= 14 && f < 20) {
      const r = 6 + (f - 14) * 2.5;
      for (let j = 0; j < 8; j++) {
        const a = j * TAU / 8 + 0.4;
        for (let q = 0; q < 4; q++) dot(34 + Math.cos(a) * (r + q), 34 + Math.sin(a) * (r + q), q < 2 ? "i" : "h");
      }
    }
    // feathers burst and flutter down
    const t = mod(f - 15, N);
    if (t < 34) {
      for (let j = 0; j < 9; j++) {
        const ang = -Math.PI / 2 + (j - 4) * 0.55;
        const u = Math.min(1, t / 9);
        const reach = 1 - (1 - u) * (1 - u);
        const x = 34 + Math.cos(ang) * reach * (20 + (j % 3) * 4) + Math.sin(t * 0.35 + j) * 3 * u;
        const y = 32 + Math.sin(ang) * reach * (19 + (j % 2) * 4) + Math.max(0, t - 8) * (0.6 + (j % 3) * 0.15);
        if (y < 59) feather(clamp(x, 11, 57), Math.max(9, y), t * 0.3 * (j % 2 ? 1 : -1) + j);
      }
    } else {
      feather(20 + (t - 34) * 0.4, 52 + (t - 34) * 0.4, t * 0.2);
      feather(47 - (t - 34) * 0.3, 54 + (t - 34) * 0.3, -t * 0.2 + 2);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return pillow_fight_16bit;
},
function(){
const car_bed_16bit = (() => {
  // 車の形の子ども寝台
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    // headboard spoiler
    layer(() => { rect(9, 22, 4, 16, "b"); rect(17, 22, 3, 14, "a"); });
    layer(() => {
      poly([[5, 16], [20, 16], [23, 23], [8, 23]], (x, y) => y < 18 ? "e" : y < 21 ? "d" : "c");
      rect(10, 19, 8, 2, "S");
    });
    // pillow
    layer(() => { ell(18, 31, 9, 5.5, "CDEFF"); px(13, 29, "F"); });
    // blue futon
    layer(() => {
      poly([[22, 30], [28, 27], [44, 29], [50, 33], [51, 40], [21, 40]], (x, y) => y < 30 ? "u" : y < 33 ? "t" : y < 37 ? "s" : "r");
      for (let x = 27; x < 50; x += 8) { px(x, 34, "F"); px(x - 1, 35, "u"); px(x + 1, 35, "u"); px(x, 36, "u"); px(x, 35, "F"); }
      poly([[22, 30], [28, 27], [30, 39], [23, 39]], "E");
      line(29, 29, 31, 39, "C");
    });
    // car body
    layer(() => {
      poly([[5, 34], [15, 36], [23, 38], [46, 38], [52, 31], [58, 33], [63, 41], [63, 50], [60, 53], [6, 53], [5, 50]], (x, y) => {
        if (y < 39) return x > 45 ? "e" : "d";
        if (y < 42) return "d";
        if (y < 49) return "c";
        return "b";
      });
      line(8, 40, 45, 40, "e");
      line(53, 33, 57, 34, "Y");
      rect(6, 46, 56, 2, "S");
    });
    // racing emblem star
    layer(() => {
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.2 : 5;
        pts.push([34 + Math.cos(a) * r, 44 + Math.sin(a) * r]);
      }
      poly(pts, (x, y) => y < 44 ? "j" : "i");
    });
    // wheels with spinning hubs
    for (const wx of [17, 49]) {
      layer(() => {
        ell(wx, 52, 9, 9, "AAAB");
        ell(wx, 52, 5.8, 5.8, "BCDE");
        for (let k = 0; k < 4; k++) {
          const a = t * TAU + k * TAU / 4;
          seg(wx, 52, wx + Math.cos(a) * 5, 52 + Math.sin(a) * 5, 0.8, 0.8, k ? "B" : "c");
        }
        ell(wx, 52, 2, 2, "hij");
      });
    }
    // blinking round lamps
    const on = f % 12 < 6;
    layer(() => { ell(60, 41, 3.6, 3.6, on ? "ijjF" : "ghhi"); });
    layer(() => { ell(8, 43, 2.6, 3, !on ? "deVj" : "abbc"); });
    if (on) {
      dot(62, 35, "i"); dot(63, 34, "h"); dot(64, 46, "h"); dot(63, 45, "i");
      spark(59, 40, 2, "j");
    } else {
      dot(4, 38, "d"); dot(5, 39, "d"); dot(4, 48, "d");
    }
    // sleepy twinkles
    for (let k = 0; k < 3; k++) {
      const u = mod(f + k * 16, 48);
      if (u < 24) spark(30 + k * 11, 20 - k * 4 - (u >> 3), u < 6 || u > 17 ? 1 : 2, "i", "j");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return car_bed_16bit;
},
function(){
const caramel_macchiato_16bit = (() => {
  // 層のキャラメルマキアート
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    const side = (y) => 17 - (y - 19) * 0.09;
    // glass contents
    area(14, 19, 54, 57, (x, y) => {
      const hw = side(y);
      const u = (x - 34) / hw;
      if (Math.abs(u) > 1) return null;
      const wave = Math.sin(x * 0.3 + t * TAU) * 1.6;
      const lit = u < -0.62 ? 2 : u < 0.3 ? 1 : 0;
      if (y < 23 + wave * 0.4) return "PRS"[lit];
      if (y < 29 + wave) return "onp"[lit === 2 ? 2 : lit === 1 ? 0 : 1];
      if (y < 39 + wave) return "mno"[lit];
      if (y < 43 - wave * 0.6) return "PQR"[lit];
      return "DSF"[lit];
    });
    // glass rim and thick base
    layer(() => poly([[17.5, 55], [51, 55], [49, 61], [20, 61]], (x, y) => y < 57 ? "u" : x < 28 ? "E" : x < 40 ? "D" : "C"), { oc: "C" });
    for (let y = 21; y < 55; y++) {
      const hw = side(y);
      px(34 - hw, y, "u"); px(34 + hw, y, "C");
      if (y < 50 && y % 9 !== 0) { px(34 - hw + 3, y, y > 40 ? "F" : "S"); }
      if (y > 26 && y < 44) px(34 + hw - 3, y, "p");
    }
    // caramel sinking down the inside
    for (const [x, ph, len] of [[23, 0, 9], [31, 20, 13], [39, 34, 8], [45, 10, 11]]) {
      const u = mod(f + ph, 48) / 48;
      const y = 23 + u * 24;
      for (let j = 0; j < len; j++) {
        const qy = y - j;
        if (qy >= 22) { px(x + Math.round(Math.sin(qy * 0.35)), qy, j < 3 ? "i" : "h"); if (j < 3) px(x + 1 + Math.round(Math.sin(qy * 0.35)), qy, "h"); }
      }
      ell(x + Math.round(Math.sin(y * 0.35)), y, 1.6, 1.6, "hij");
    }
    // foam dome with caramel lattice
    layer(() => {
      ell(34, 19, 17, 8, "QRSSF");
      for (let y = 12; y <= 24; y++) {
        for (let x = 18; x <= 50; x++) {
          if (Math.pow((x - 34) / 14.5, 2) + Math.pow((y - 18) / 5.8, 2) > 1) continue;
          if (mod(x + y * 2, 9) < 1.5 || mod(x - y * 2, 9) < 1.5) px(x, y, y < 17 ? "i" : "h");
        }
      }
      ring(34, 18, 15, 6.4, 1.1, (x, y) => y > 18 ? "g" : null);
    });
    // drizzle from above
    const pour = f < 32;
    if (pour) {
      const sx = 34 + Math.round(Math.sin(f / 16 * TAU) * 9);
      layer(() => {
        for (let y = 6; y <= 16; y++) {
          const x = lerp(36, sx, (y - 6) / 10) + Math.sin(y * 0.9 - f) * 0.8;
          px(x, y, "i"); px(x + 1, y, "h");
        }
        ell(sx, 17, 2.5, 1.5, "ij");
      });
      layer(() => {
        ell(38, 6, 3.5, 2.8, "ghij");
        seg(40, 5, 49, 4, 2.2, 2.6, "BCDE");
      });
    }
    for (let k = 0; k < 4; k++) {
      const u = mod(f + k * 12, 48) / 48;
      dot(26 + k * 5 + Math.sin(u * TAU * 2), 52 - u * 8, u < 0.5 ? "F" : "E");
    }
    if (f % 24 < 8) spark(21, 27, f % 24 < 4 ? 2 : 3, "u");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return caramel_macchiato_16bit;
},
function(){
const tumbling_doll_16bit = (() => {
  // 段返りのからくり人形
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const q = f % 24;
    const p = ease(span(q, 4, 18));
    const ox = p * 16, oy = p * 9;
    // staircase slides up as the doll goes down
    layer(() => {
      for (let k = -1; k <= 4; k++) {
        const x0 = Math.round(14 + 16 * k - ox), y0 = Math.round(44 + 9 * k - oy);
        for (let x = x0; x < x0 + 16; x++) {
          if (x < 6 || x > 61) continue;
          for (let y = y0; y <= 61; y++) {
            const c = y === y0 ? "p" : y < y0 + 3 ? "o" : y === y0 + 3 ? "l" : x > x0 + 13 ? "m" : mod(y * 3 + (x >> 2), 11) === 0 ? "m" : "n";
            px(x, y, c);
          }
        }
        if (x0 + 1 >= 6 && x0 + 1 <= 61 && y0 + 1 <= 61) px(x0 + 1, y0 + 1, "R");
      }
    });
    const air = p > 0 && p < 1;
    const hop = Math.round(Math.sin(p * Math.PI) * 9);
    const squat = !air && (q < 4 || (q >= 18 && q < 21)) ? 2 : 0;
    const flutter = air ? Math.sin(p * Math.PI) * 6 : Math.sin(f / 6 * Math.PI) * 1.2;
    const cx = 27, cy = 29;
    layer(() => {
      const d = squat;
      // long sleeves
      layer(() => {
        poly([[cx - 4, cy - 2 + d], [cx - 13, cy + 1 + d - flutter], [cx - 15, cy + 10 + d - flutter], [cx - 7, cy + 8 + d]], (x, y) => y > cy + 7 - flutter + d ? "i" : x < cx - 10 ? "d" : "U");
        poly([[cx + 4, cy - 2 + d], [cx + 13, cy + 1 + d - flutter], [cx + 15, cy + 10 + d - flutter], [cx + 7, cy + 8 + d]], (x, y) => y > cy + 7 - flutter + d ? "h" : x > cx + 10 ? "b" : "c");
      });
      layer(() => {
        poly([[cx - 5, cy - 2 + d], [cx + 6, cy - 2 + d], [cx + 9, cy + 12], [cx - 8, cy + 12]], (x) => x < cx - 3 ? "U" : x < cx + 3 ? "d" : "c");
        rect(cx - 6, cy + 4 + d, 14, 3, "w"); rect(cx - 6, cy + 4 + d, 14, 1, "y");
        line(cx - 3, cy - 2 + d, cx, cy + 3 + d, "S"); line(cx + 4, cy - 2 + d, cx + 1, cy + 3 + d, "S");
        px(cx - 3, cy + 9, "j"); px(cx + 4, cy + 10, "j"); px(cx + 1, cy + 8, "j");
      });
      layer(() => { rect(cx - 7, cy + 12, 6, 3, "S"); rect(cx + 2, cy + 12, 6, 3, "R"); });
      // head
      layer(() => ell(cx + 1, cy - 9 + d, 9, 8.5, "AAAB"));
      layer(() => ell(cx - 1, cy - 8 + d, 7, 6.5, "JSSF"));
      layer(() => {
        poly([[cx - 8, cy - 9 + d], [cx - 5, cy - 16 + d], [cx + 4, cy - 16 + d], [cx + 8, cy - 11 + d], [cx + 2, cy - 11 + d], [cx - 2, cy - 13 + d], [cx - 5, cy - 11 + d]], "A");
        px(cx - 3, cy - 14 + d, "C"); px(cx - 2, cy - 14 + d, "C");
      }, { oc: null });
      rect(cx - 5, cy - 8 + d, 2, 2, "K"); rect(cx, cy - 8 + d, 2, 2, "K");
      px(cx - 6, cy - 5 + d, "Y"); px(cx + 2, cy - 5 + d, "Y");
      px(cx - 3, cy - 4 + d, "c"); px(cx - 2, cy - 4 + d, "c");
      layer(() => { ell(cx + 6, cy - 15 + d, 3, 3, "bcde"); px(cx + 6, cy - 15 + d, "j"); });
    }, { a: air ? p * TAU : 0, ox: cx, oy: cy, ty: -hop });
    if (q >= 18 && q < 23) {
      const r = q - 17;
      for (const s of [-1, 1]) {
        dot(cx + s * (9 + r), 43, "R"); dot(cx + s * (10 + r), 42 - (r >> 1), "R"); dot(cx + s * (8 + r), 43, "Q");
      }
    }
    if (air) {
      for (let a = 0; a < 1.6; a += 0.14) {
        const an = p * TAU - 2.2 - a;
        dot(cx + Math.cos(an) * 18, cy - hop + Math.sin(an) * 18, a < 0.7 ? "i" : "h");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return tumbling_doll_16bit;
},
function(){
const caber_toss_16bit = (() => {
  // 丸太を立て投げる競技
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // ground
    ell(34, 58, 28, 4, "wxy");
    for (let x = 8; x < 62; x += 5) { px(x, 55 + (x % 3), "z"); px(x + 1, 54 + (x % 3), "y"); }
    const run = f < 16;
    const crouch = ease(span(f, 14, 19)) - ease(span(f, 19, 22));
    const lift = ease(span(f, 19, 23)) - ease(span(f, 36, 44));
    const step = run ? Math.sin(f / 8 * TAU) : 0;
    const bob = run ? Math.round(Math.abs(Math.cos(f / 8 * TAU)) * 1.5) : 0;
    const mx = run ? Math.round(lerp(14, 18, f / 16)) : Math.round(lerp(18, 14, ease(span(f, 36, 47))));
    const by = Math.round(crouch * 4) - bob;
    // legs
    layer(() => {
      seg(mx - 1, 44 + by, mx - 3 - step * 3 - crouch * 3, 55 - Math.max(0, step) * 3, 3, 2.4, "GHI");
      seg(mx + 5, 44 + by, mx + 7 + step * 3 + crouch * 3, 55 - Math.max(0, -step) * 3, 3, 2.4, "HIJ");
    });
    layer(() => {
      ell(mx - 3 - step * 3 - crouch * 3, 55.5 - Math.max(0, step) * 3, 4, 2.6, "lmn");
      ell(mx + 8 + step * 3 + crouch * 3, 55.5 - Math.max(0, -step) * 3, 4, 2.6, "lmn");
      rect(mx - 5 - step * 3 - crouch * 3, 50 - Math.max(0, step) * 3, 5, 3, "S");
      rect(mx + 5 + step * 3 + crouch * 3, 50 - Math.max(0, -step) * 3, 5, 3, "S");
    });
    // torso
    layer(() => poly([[mx - 7, 27 + by], [mx + 10, 27 + by], [mx + 8, 39 + by], [mx - 5, 39 + by]], (x) => x < mx - 2 ? "F" : x < mx + 5 ? "E" : "D"));
    layer(() => {
      poly([[mx - 6, 38 + by], [mx + 9, 38 + by], [mx + 12, 48 + by], [mx - 9, 48 + by]], (x, y) => {
        const v = mod(x - mx, 6) < 2, h = mod(y - by, 5) < 2;
        if (mod(x - mx, 6) === 4 || mod(y - by, 5) === 3) return "j";
        return v && h ? "w" : v || h ? "a" : "c";
      });
      rect(mx - 6, 38 + by, 16, 2, "l"); rect(mx + 1, 38 + by, 3, 2, "i");
    });
    // head
    layer(() => {
      ell(mx + 1, 20 + by, 7, 7.5, "HIJ");
      ell(mx + 1, 15 + by, 7, 3.5, "TUV");
      ell(mx - 5, 19 + by, 2.5, 4, "TU");
      poly([[mx - 2, 23 + by], [mx + 9, 23 + by], [mx + 6, 29 + by], [mx + 1, 29 + by]], (x) => x < mx + 4 ? "U" : "T");
    });
    px(mx + 3, 19 + by, "K"); px(mx + 3, 20 + by, "K"); px(mx + 6, 19 + by, "K"); px(mx + 6, 20 + by, "K");
    line(mx + 2, 17 + by, mx + 4, 18 + by, "f"); line(mx + 7, 17 + by, mx + 6, 18 + by, "f");
    if (f >= 19 && f < 27) rect(mx + 3, 24 + by, 3, 2, "a");
    // log
    const hx = mx + 13;
    const caber = (cx, cy, a) => {
      layer(() => {
        cyl(cx - 3, cy - 14, 7, 29, "lmnop");
        for (let y = cy - 10; y < cy + 12; y += 6) { px(cx - 1, y, "l"); px(cx - 1, y + 1, "l"); px(cx + 1, y + 3, "m"); }
        ell(cx, cy - 14, 3.2, 1.8, "pQR"); px(cx, cy - 14, "n");
        rect(cx - 3, cy + 12, 7, 2, "m");
      }, { a: a, ox: cx, oy: cy });
    };
    let held = true;
    if (f < 19) {
      caber(hx, Math.round(24 + by), run ? Math.sin(f / 8 * TAU) * 0.09 : 0.03);
    } else if (f < 31) {
      const u = span(f, 19, 31);
      held = false;
      caber(Math.round(lerp(31, 34, u)), Math.round(lerp(28, 42, u) - Math.sin(u * Math.PI) * 17), u * Math.PI);
      if (u > 0.2 && u < 0.85) {
        for (let a = -2.6; a < -0.7; a += 0.16) dot(34 + Math.cos(a) * 24, 36 + Math.sin(a) * 24, "u");
      }
    } else if (f < 43) {
      held = false;
      const a = Math.PI + ease(span(f, 33, 39)) * (Math.PI / 2 - 0.04);
      // tips forward around the grounded end
      const bx = 34, gy = 55;
      const dir = a - Math.PI;
      const ux = Math.sin(dir), uy = -Math.cos(dir);
      caber(Math.round(bx + ux * 14), Math.round(gy + uy * 14 - (f >= 39 ? 1 : 0)), a);
      if (f >= 39) {
        const r = f - 38;
        for (let k = 0; k < 3; k++) {
          layer(() => ell(42 + k * 8 + r, 57 - r * 0.8, 3 - r * 0.45, 2.4 - r * 0.35, "PQR"));
        }
      }
      if (f >= 31 && f < 35) { spark(29, 54, 3, "i"); spark(40, 54, 2, "i"); }
    } else {
      held = false;
      const u = ease(span(f, 42, 47));
      caber(Math.round(lerp(48, mx + 13, u)), Math.round(lerp(54, 23, u)), lerp(Math.PI * 1.5, Math.PI * 2, u));
      if (f < 46) spark(hx + 6, 30, 2, "j");
    }
    // arms
    layer(() => {
      const tx = held ? hx - 1 : mx + 13, ty = held ? 37 + by : Math.round(lerp(34, 16, lift));
      seg(mx - 4, 30 + by, mx + 3, 39 + by, 3, 2.6, "HIJ");
      seg(mx + 3, 39 + by, tx - 2, ty + 1, 2.6, 2.4, "HIJ");
      seg(mx + 8, 30 + by, tx + 1, ty - 3, 3, 2.4, "HIJ");
      ell(tx - 1, ty, 3.2, 3, "HIJ");
      ell(mx - 4, 30 + by, 3.4, 3.4, "DEF");
    });
    if (run) { dot(mx - 7 - (f % 4), 54, "Q"); dot(mx - 8 - (f % 4), 51, "R"); dot(mx - 9, 30, "D"); dot(mx - 10, 30, "D"); dot(mx - 9, 35, "D"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return caber_toss_16bit;
},
function(){
const dragon_beard_candy_16bit = (() => {
  // 龍のひげ飴
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c",
    f: "#6e3a12", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a",
    l: "#3e2018", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a",
    q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff",
    v: "#123826", w: "#1e5c34", x: "#33883c", y: "#5fb84a", z: "#a8e26a",
    A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff",
    G: "#9c5438", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4",
    L: "#37185c", M: "#5c2c96", N: "#8e4ed0", O: "#c490ff",
    P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8",
    T: "#c85418", U: "#f5841f", V: "#ffb452",
    X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff"
  };
  const RGB = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    RGB[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c);
  }
  // shaded ellipse; ramp goes dark to light, a single letter paints flat
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return ramp[clamp(Math.floor((v * 0.85 + 0.12) * n), 0, n - 1)];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      const mx = (x - cx) / Math.max(0.5, rx - th), my = (y - cy) / Math.max(0.5, ry - th);
      return mx * mx + my * my >= 1 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // thick segment; a ramp string is shaded like a rod, a callback gets (x, y, t, side)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.15) return null;
      const side = (ex * ux + ey * uy) / (r || 1);
      if (typeof c === "function") return c(x, y, t, side);
      if (c.length === 1) return c;
      return c[clamp(Math.floor((0.55 + 0.5 * side) * c.length), 0, c.length - 1)];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function path(pts, c) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c);
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    area(a, b, e, h, (x, y) => {
      const lx = x + 0.01, ly = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // upright cylinder shading
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length, x0 = Math.round(x);
    rect(x, y, w, h, (px0) => {
      const u = (px0 - x0 + 0.5) / Math.round(w);
      return ramp[clamp(Math.floor(Math.max(0, Math.cos((u - 0.32) * 2.2)) * n), 0, n - 1)];
    });
  }
  // separate part with its own outline, optionally rotated and moved
  function layer(fn, o) {
    o = o || {};
    const base = g, tmp = new Array(S * S).fill("");
    g = tmp; fn(); g = base;
    const a = o.a || 0, tx = o.tx || 0, ty = o.ty || 0;
    let out = tmp;
    if (a || tx || ty) {
      out = new Array(S * S).fill("");
      const ca = Math.cos(a), sa = Math.sin(a), ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - ox - tx, dy = y - oy - ty;
          const sx = Math.round(ox + dx * ca + dy * sa), sy = Math.round(oy - dx * sa + dy * ca);
          if (sx >= 0 && sy >= 0 && sx < S && sy < S) out[y * S + x] = tmp[sy * S + sx];
        }
      }
    }
    const oc = o.oc === undefined ? "K" : o.oc;
    if (oc) {
      for (let i = 0; i < S * S; i++) {
        if (!out[i] && base[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) base[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (out[i]) base[i] = out[i];
  }
  // pixels laid over the finished outline (particles and glints)
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    dot(x, y, core || "F");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core || "F";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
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
          const p = RGB[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = RGB[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    const pull = 0.5 - 0.5 * Math.cos(t * TAU);
    // red paper tray
    poly([[9, 45], [52, 43], [62, 53], [17, 61]], (x, y) => y > 56 ? "b" : x < 30 ? "d" : "c");
    poly([[14, 47], [50, 45], [57, 52], [20, 58]], (x, y) => mod(x + y, 9) < 1 ? "i" : "d");
    path([[9, 45], [52, 43], [62, 53]], "i");
    // threads stretched to the upper right
    const hx = Math.round(48 + pull * 10), hy = Math.round(19 - pull * 9);
    for (let k = 0; k < 9; k++) {
      const sx = 24 + k * 3.2, sy = 31 + k * 1.3;
      const mx = (sx + hx) / 2 + (k - 4) * 1.6 * (1 - pull), my = (sy + hy) / 2 + (8 - k) * 1.1 * (1 - pull);
      let lx = sx, ly = sy;
      for (let j = 1; j <= 14; j++) {
        const u = j / 14, v = 1 - u;
        const x = v * v * sx + 2 * v * u * mx + u * u * (hx + (k - 4) * 0.7);
        const y = v * v * sy + 2 * v * u * my + u * u * (hy + (k - 4) * 0.5);
        line(lx, ly, x, y, k % 3 === 0 ? "D" : k % 3 === 1 ? "F" : "E");
        lx = x; ly = y;
      }
    }
    layer(() => { ell(hx, hy, 6.5, 5.5, "DEEFF"); path([[hx - 4, hy], [hx - 1, hy - 3], [hx + 3, hy - 2]], "F"); path([[hx - 3, hy + 3], [hx + 2, hy + 2], [hx + 4, hy - 1]], "D"); });
    // silk cocoon
    layer(() => {
      area(9, 25, 53, 53, (x, y) => {
        const dx = x - 31, dy = y - 39 - dx * 0.04;
        const nx = dx / 21, ny = dy / 13;
        const d = nx * nx + ny * ny;
        if (d > 1) return null;
        const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
        const strand = mod(dy * 1.15 + Math.sin(dx * 0.22) * 3.2 + dx * 0.12 - f * 4 / N * 2, 4);
        let k = v > 0.6 ? 3 : v > 0.25 ? 2 : v > -0.05 ? 1 : 0;
        if (strand < 1) k = Math.max(0, k - 1);
        else if (strand > 3 && v > 0) k = Math.min(3, k + 1);
        return "CDEF"[k];
      });
    });
    // loose wisps
    path([[12, 33], [8, 30], [7, 26]], "E");
    path([[49, 45], [56, 46], [59, 43 + Math.round(pull * 2)]], "E");
    // cut end with peanut filling
    layer(() => {
      ell(19, 40, 9.5, 10.5, "DEF");
      ring(19, 40, 8, 9, 1, "D");
      ring(19, 40, 6, 7, 1, "F");
      ell(19, 40, 5, 5.8, "ghQ");
      for (const [x, y, c] of [[17, 37, "R"], [21, 39, "f"], [18, 42, "i"], [20, 44, "g"], [16, 40, "n"], [21, 36, "i"]]) rect(x, y, 2, 2, c);
    });
    // peanut beside it
    layer(() => { ell(46, 53, 5, 4, "nopQ"); ell(51, 51, 4, 3.5, "nopQ"); px(45, 52, "R"); px(48, 53, "n"); });
    const sp = [[hx - 7, hy - 5, 0], [34, 30, 12], [44, 36, 24], [13, 28, 36]];
    for (const [x, y, ph] of sp) {
      const u = mod(f - ph, 48);
      if (u < 12) spark(x, y, u < 3 || u > 8 ? 1 : 3, "t", "F");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return dragon_beard_candy_16bit;
}
]);
