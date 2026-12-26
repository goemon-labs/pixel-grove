window.pixelBatch("5831-16bit",[
function(){
const thunder_tube_16bit = (() => {
  // 雷鳴の筒太鼓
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
    const beat = f % 16;
    const shake = beat < 10 ? (1 - beat / 10) : 0;
    const jit = Math.round(shake * (f % 2 ? 1 : -1));
    // long spring hanging from the skin head
    const pts = [];
    for (let k = 0; k <= 60; k++) {
      const u = k / 60;
      const wave = Math.sin(u * Math.PI * 3 - f * 1.3) * shake * 4 * u;
      const coil = Math.sin(u * TAU * 8.5) * 3.2;
      pts.push([17 + u * 8 + wave + coil, 37 + u * 21 + Math.cos(u * TAU * 8.5) * 1.3]);
    }
    for (let k = 1; k < pts.length; k++) seg(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 0.9, 0.9, k % 7 < 3 ? "E" : "C");
    layer(() => ell(25 + Math.sin(-f * 1.3) * shake * 3, 58, 2.6, 2.6, "BCDE"));
    // tube
    layer(() => {
      rect(17, 17, 27, 23, (x, y) => {
        const v = (y - 28) / 11.5;
        const k = v < -0.7 ? 2 : v < -0.25 ? 3 : v < 0.25 ? 2 : v < 0.65 ? 1 : 0;
        return "qrstu"[k];
      });
      // painted lightning band
      for (let x = 22; x <= 38; x++) {
        const y = 28 + Math.abs(mod(x, 8) - 4) * 2 - 4;
        rect(x, y - 1, 1, 3, "i"); px(x, y - 1, "j"); px(x, y + 2, "g");
      }
      rect(19, 17, 3, 23, (x, y) => y < 24 ? "j" : y < 33 ? "i" : "g");
      rect(39, 17, 3, 23, (x, y) => y < 24 ? "j" : y < 33 ? "i" : "g");
      ell(17, 28, 5, 11.5, "nop");
      ell(17 - jit, 28, 3.8, 10, "PQRS");
      ell(17 - jit, 28, 1.6, 2.5, "P");
      ell(44, 28, 5.5, 11.5, "ghij");
      ell(44, 28, 3.6, 9, "l");
      ell(45, 29, 2, 6, "K");
    }, { a: -0.45, ox: 30, oy: 28, tx: jit, oc: "K" });
    // thunder-shaped sound
    const bolt = (p, ang, len) => {
      if (p <= 0 || p >= 1) return;
      const d = 6 + p * len * 0.7;
      const cx = 43 + Math.cos(ang) * d, cy = 24 + Math.sin(ang) * d;
      const s = p < 0.25 ? 0.7 : 1;
      layer(() => {
        poly([[cx - 1 * s, cy - 7 * s], [cx + 5 * s, cy - 7 * s], [cx + 1 * s, cy - 2 * s], [cx + 5 * s, cy - 2 * s],
          [cx - 4 * s, cy + 8 * s], [cx - 1 * s, cy + 1 * s], [cx - 5 * s, cy + 1 * s]], (x, y) => x + y < cx + cy - 2 ? "j" : "i");
      }, { a: ang + 0.9, ox: cx, oy: cy });
    };
    bolt(beat / 12, -1.0, 9);
    bolt((beat - 2) / 12, 0.02, 9);
    if (beat >= 1 && beat < 9) {
      const r = 6 + beat;
      for (let a = -1.35; a <= 0.45; a += 0.09) dot(43 + Math.cos(a) * r, 22 + Math.sin(a) * r, beat < 5 ? "Z" : "t");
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
return thunder_tube_16bit;
},
function(){
const tesseract_16bit = (() => {
  // 回転する四次元立方体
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

  const verts = [];
  for (let i = 0; i < 16; i++) verts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  function project(v, th) {
    const x = v[0] * Math.cos(th) - v[3] * Math.sin(th);
    const w = v[0] * Math.sin(th) + v[3] * Math.cos(th);
    const k4 = 2.3 / (3.3 - w);
    let X = x * k4, Y = v[1] * k4, Z = v[2] * k4;
    const ya = 0.42, xa = 0.34;
    const X2 = X * Math.cos(ya) + Z * Math.sin(ya);
    let Z2 = -X * Math.sin(ya) + Z * Math.cos(ya);
    const Y2 = Y * Math.cos(xa) - Z2 * Math.sin(xa);
    Z2 = Y * Math.sin(xa) + Z2 * Math.cos(xa);
    const k3 = 5 / (5 - Z2);
    return [X2 * k3, Y2 * k3, w, Z2];
  }
  let reachX = 0, reachY = 0;
  for (let k = 0; k < N; k++) {
    for (const v of verts) {
      const p = project(v, k / N * Math.PI / 2);
      reachX = Math.max(reachX, Math.abs(p[0]));
      reachY = Math.max(reachY, Math.abs(p[1]));
    }
  }
  const scale = 27 / Math.max(reachX, reachY);
  function scene(f) {
    const th = f / N * Math.PI / 2;
    const P = verts.map((v) => {
      const p = project(v, th);
      return [34 + p[0] * scale, 34 + p[1] * scale, p[2], p[3]];
    });
    const edges = [];
    for (let i = 0; i < 16; i++) {
      for (let b = 1; b < 16; b <<= 1) {
        if (!(i & b)) edges.push([i, i | b, (P[i][3] + P[i | b][3]) / 2, b]);
      }
    }
    edges.sort((a, b) => a[2] - b[2]);
    edges.forEach((e) => {
      const a = P[e[0]], b = P[e[1]];
      const w = (a[2] + b[2]) / 2;
      const ramp = w > 0.5 ? "stuZ" : w < -0.5 ? "LMNO" : "rsstu";
      const flow = mod(f + e[0] * 3, 24) / 24;
      layer(() => {
        seg(a[0], a[1], b[0], b[1], w > 0.5 ? 1.2 : 1, w > 0.5 ? 1.2 : 1, ramp);
      }, { oc: "K" });
      px(lerp(a[0], b[0], flow), lerp(a[1], b[1], flow), "F");
    });
    P.slice().sort((a, b) => a[3] - b[3]).forEach((p) => {
      layer(() => {
        ell(p[0], p[1], 2.4, 2.4, p[2] > 0 ? "tZEF" : "MNOF");
      });
      px(p[0] - 1, p[1] - 1, "F");
    });
    const s = f % 24;
    if (s < 12) {
      const q = P[(f < 24 ? 3 : 12)];
      spark(Math.round(q[0]), Math.round(q[1]), s > 3 && s < 9 ? 4 : 2, "Z");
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
return tesseract_16bit;
},
function(){
const turnout_gear_16bit = (() => {
  // 消防の防火衣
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
    const heat = 66 - mod(f * 2, 96);
    const navy = (x, y, base) => {
      const d = y + Math.abs(x - 34) * 0.4 - heat;
      if (d >= 0 && d < 9) {
        const edge = base === "q" || base === "A" || d < 2 || d > 6;
        return edge ? "a" : base === "s" ? "d" : "b";
      }
      return base;
    };
    const shade = (x0, x1) => (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return navy(x, y, u < 0.18 ? "r" : u < 0.42 ? "s" : u < 0.75 ? "r" : "q");
    };
    const glint = 8 + mod(f * 3, 144);
    const stripe = (x, y, w, h) => {
      rect(x, y, w, h, (qx, qy) => {
        const g2 = qx + qy - glint;
        if (g2 >= 0 && g2 < 5) return "F";
        if (qy === y || qy === y + h - 1) return "i";
        return qy === y + 1 ? "j" : "E";
      });
    };
    // trousers
    layer(() => {
      poly([[23, 35], [45, 35], [47, 58], [37, 58], [34, 43], [31, 58], [21, 58]], (x, y) => shade(21, 47)(x, y));
      stripe(21, 51, 11, 4);
      stripe(37, 51, 11, 4);
      line(34, 36, 34, 43, "q");
    });
    layer(() => { rect(20, 57, 13, 4, (x, y) => y === 57 ? "B" : "A"); rect(36, 57, 13, 4, (x, y) => y === 57 ? "B" : "A"); });
    // sleeves
    layer(() => {
      poly([[24, 11], [17, 15], [9, 36], [18, 39], [24, 25]], shade(9, 24));
      poly([[44, 11], [51, 15], [59, 36], [50, 39], [44, 25]], shade(44, 59));
      poly([[12, 29], [21, 32], [19, 36], [10, 33]], "i");
      poly([[13, 30], [20, 33], [19, 34], [12, 31]], "E");
      poly([[56, 29], [47, 32], [49, 36], [58, 33]], "i");
      poly([[55, 30], [48, 33], [49, 34], [56, 31]], "E");
    });
    // gloves
    layer(() => {
      ell(13, 43, 5, 6, "lmno"); ell(17, 41, 2, 3, "no");
      ell(55, 43, 5, 6, "lmno"); ell(51, 41, 2, 3, "no");
      rect(9, 38, 9, 3, "h"); rect(50, 38, 9, 3, "h");
    });
    // coat body
    layer(() => {
      poly([[23, 10], [29, 8], [39, 8], [45, 10], [47, 39], [21, 39]], shade(21, 47));
      stripe(22, 24, 25, 4);
      stripe(21, 34, 27, 4);
      rect(33, 12, 2, 27, "q");
      for (let y = 14; y < 34; y += 5) { rect(32, y, 4, 2, "C"); px(32, y, "E"); }
      rect(24, 29, 7, 4, (x, y) => y === 29 ? "t" : "r");
      rect(37, 29, 7, 4, (x, y) => y === 29 ? "s" : "q");
      rect(25, 15, 5, 7, "A"); rect(26, 13, 1, 3, "B"); px(27, 17, f % 12 < 6 ? "d" : "a");
    });
    layer(() => {
      poly([[26, 7], [34, 12], [42, 7], [40, 5], [34, 8], [28, 5]], (x) => x < 34 ? "s" : "r");
      rect(29, 5, 10, 2, "A");
    });
    // embers rising
    for (let k = 0; k < 8; k++) {
      const p = mod(f + k * 6, 24) / 24;
      const x = (k % 2 ? 59 : 8) + Math.sin(p * TAU + k) * 2 + (k % 4 < 2 ? 0 : (k % 2 ? -4 : 4));
      const y = 61 - p * 44 - (k % 3) * 2;
      if (Math.abs(x - 34) > 17 && (y > 50 || y < 18)) { dot(x, y, p < 0.5 ? "V" : "d"); dot(x, y + 1, "c"); }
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
return turnout_gear_16bit;
},
function(){
const rehab_bars_16bit = (() => {
  // 歩行訓練の平行棒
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
    // blue floor board
    poly([[5, 49], [46, 33], [63, 42], [22, 61]], (x, y) => {
      const k = (x - 5) * 0.4 + (y - 49);
      return mod(Math.floor((x * 0.5 - y) / 7), 2) ? "s" : k < 2 ? "t" : "t";
    });
    poly([[5, 49], [22, 58], [22, 62], [5, 53]], "r");
    poly([[22, 58], [63, 39], [63, 43], [22, 62]], "q");
    line(5, 49, 46, 33, "u");
    const post3 = (x, top, bottom) => layer(() => cyl(x - 1, top, 3, bottom - top, "BCDE"));
    // back rail
    post3(10, 30, 50); post3(44, 17, 37);
    layer(() => seg(7, 31, 49, 15, 2.4, 2.4, "lmnop"));
    // footprints light one after another
    const step = Math.floor(f / 7);
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 8.6 + (k % 2 ? -1 : 1), y = 52 - k * 3.7 + (k % 2 ? -2 : 2);
      const on = k === step;
      const done = k < step && step < 6;
      const col = on ? "ij" : done ? "Zu" : "rr";
      layer(() => {
        ell(x, y, 3.6, 2.4, col[0]);
        ell(x - 0.6, y - 0.5, 2, 1.2, col[1]);
        ell(x + 4.3, y - 1.8, 1.2, 1.1, col[0]);
      }, { oc: "r" });
      if (on && f % 7 < 5) {
        const r = 3 + f % 7;
        for (let a = 0; a < TAU; a += 0.5) dot(x + Math.cos(a) * (r + 2), y + Math.sin(a) * r * 0.55, "j");
      }
    }
    // front rail
    post3(22, 40, 60); post3(58, 25, 43);
    layer(() => seg(19, 41, 61, 23, 2.6, 2.6, "lmnop"));
    layer(() => { ell(19, 41, 2.8, 2.8, "opp"); ell(61, 23, 2.8, 2.8, "opp"); ell(7, 31, 2.6, 2.6, "opp"); ell(49, 15, 2.6, 2.6, "opp"); });
    // goal star
    if (f >= 33) {
      const s = f - 33;
      const cx = 54, cy = 13;
      const r = s < 4 ? 3 + s : s < 11 ? 8 - (s % 2) : Math.max(2, 8 - (s - 10) * 1.5);
      layer(() => {
        const pts = [];
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
        }
        poly(pts, (x, y) => x + y < cx + cy ? "j" : "i");
      });
      spark(cx - 10, cy - 5, s % 4 < 2 ? 2 : 1, "i");
      spark(cx + 7, cy + 7, s % 4 < 2 ? 1 : 2, "i");
    } else {
      const q = f % 16;
      if (q < 8) spark(54, 13, q > 2 && q < 6 ? 2 : 1, "i", "j");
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
return rehab_bars_16bit;
},
function(){
const laundry_folder_16bit = (() => {
  // 衣類たたみロボット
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
    // machine body
    poly([[8, 45], [60, 45], [60, 61], [8, 61]], (x, y) => x < 12 ? "F" : x > 55 ? "C" : y > 58 ? "C" : y < 48 ? "D" : "E");
    rect(14, 52, 27, 3, "A"); rect(15, 52, 25, 1, "K");
    ell(48, 53, 2.6, 2.6, f % 8 < 4 ? "xyz" : "vwx");
    ell(54, 53, 2.6, 2.6, "qst");
    // top table
    poly([[13, 12], [55, 12], [61, 45], [7, 45]], "D");
    poly([[15, 14], [53, 14], [58, 43], [10, 43]], (x, y) => y < 17 ? "E" : "F");
    line(27, 14, 25, 43, "C"); line(41, 14, 43, 43, "C"); line(25, 33, 43, 33, "C");
    const red = (x, y) => x < 30 ? "e" : x < 39 ? "d" : "c";
    const left = ease(span(f, 7, 13)), right = ease(span(f, 15, 21)), bottom = ease(span(f, 23, 29));
    const slide = ease(span(f, 33, 40));
    const fresh = ease(span(f, 42, 47));
    // hinged board that swings over and back
    const flap = (hx, dir, p, back) => {
      if (p <= 0 || (p >= 1 && back >= 1)) return;
      const q = p < 1 ? p : 1 - back;
      const c = Math.cos(q * Math.PI), lift = Math.sin(q * Math.PI) * 7;
      const w = 15 * c * dir;
      layer(() => poly([[hx, 15], [hx + w, 15 - lift], [hx + w * 1.15, 33 - lift], [hx, 33]], c > 0 ? "E" : "D"));
    };
    const shirtCore = () => {
      poly([[27, 17], [31, 16], [34, 19], [37, 16], [41, 17], [42, 34], [26, 34]], red);
      poly([[31, 16], [34, 19], [37, 16], [36, 15], [34, 17], [32, 15]], "S");
    };
    const lowerPart = () => poly([[26, 33], [42, 33], [42, 42], [26, 42]], red);
    flap(27, -1, left, span(f, 13, 16));
    flap(41, 1, right, span(f, 21, 24));
    if (f < 30) {
      layer(() => {
        shirtCore();
        if (bottom <= 0) lowerPart();
        const sleeve = (hx, dir, p) => {
          const c = Math.cos(p * Math.PI);
          const lift = Math.sin(p * Math.PI) * 7;
          poly([[hx, 17], [hx + 13 * c * dir, 21 - lift], [hx + 11 * c * dir, 28 - lift], [hx, 26]], p > 0.5 ? "c" : dir < 0 ? "e" : "d");
          if (p > 0.5) line(hx + 11 * c * dir, 22, hx + 11 * c * dir, 28, "b");
        };
        sleeve(27, -1, left);
        sleeve(41, 1, right);
      });
      if (bottom > 0) {
        const c = Math.cos(bottom * Math.PI), lift = Math.sin(bottom * Math.PI) * 6;
        layer(() => poly([[26, 33], [42, 33], [42, 33 + 10 * c - lift], [26, 33 + 10 * c - lift]], c > 0 ? "d" : "c"));
      }
    } else if (f < 42) {
      const y = slide * 18;
      layer(() => {
        poly([[26, 18], [42, 18], [43, 34], [25, 34]], red);
        line(26, 32, 41, 32, "b");
        poly([[30, 18], [34, 23], [38, 18], [36, 17], [34, 20], [32, 17]], "S");
        px(34, 25, "S"); px(34, 29, "S");
      }, { ty: Math.round(y) });
      if (f >= 33 && f < 40) { spark(21, 30 + Math.round(y), 2, "i"); spark(48, 24 + Math.round(y), 3, "i"); }
    } else {
      layer(() => {
        shirtCore();
        lowerPart();
        poly([[27, 17], [14, 21], [16, 28], [27, 26]], "e");
        poly([[41, 17], [54, 21], [52, 28], [41, 26]], "c");
      }, { ty: Math.round((fresh - 1) * 9) });
    }
    // arms of the board mechanism
    layer(() => { rect(5, 40, 5, 9, "C"); rect(58, 40, 5, 9, "B"); rect(5, 40, 5, 2, "E"); rect(58, 40, 5, 2, "D"); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return laundry_folder_16bit;
},
function(){
const embosser_16bit = (() => {
  // 浮き出し印のエンボッサー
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
    const lift = Math.round(-17 * (ease(span(f, 14, 21)) - ease(span(f, 36, 42))));
    const sq = ease(span(f, 3, 8)) - ease(span(f, 11, 15));
    const sq2 = ease(span(f, 43, 45)) - ease(span(f, 46, 48));
    const squeeze = Math.max(sq, sq2);
    // sheet of paper
    poly([[5, 36], [43, 31], [49, 57], [11, 61]], (x, y) => {
      if (y - x * 0.13 > 56) return "D";
      return x + y > 82 ? "E" : "F";
    });
    const fx = 25, fy = 47;
    // embossed flower rises after pressing
    const raise = f < 14 ? 2 : ease(span(f, 16, 24)) * 2;
    const r = Math.round(raise);
    const petals = (dx, dy, c) => {
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        ell(fx + dx + Math.cos(a) * 5.5, fy + dy + Math.sin(a) * 3.8, 3.2, 2.4, c);
      }
    };
    ring(fx, fy, 12, 8.5, 1.2, r ? "C" : "D");
    if (r) petals(r - 1, r, "C");
    petals(0, 0, r ? "E" : "D");
    if (r) petals(-1, -1, "F");
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      line(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 2.4, fx + Math.cos(a) * 6, fy + Math.sin(a) * 4, "D");
    }
    ell(fx + r - 1, fy + r, 2.8, 2.2, "C");
    ell(fx, fy, 2.5, 2, "DEF");
    if (f >= 23 && f < 33) spark(fx - 11, fy - 7, f % 4 < 2 ? 3 : 2, "t", "u");
    if (f >= 26 && f < 35) spark(fx + 11, fy + 4, f % 4 < 2 ? 2 : 3, "t", "u");
    // cast shadow of the lifted head
    if (lift < -6) ell(46, 52, 7, 2.5, "D");
    const y = lift;
    const sqz = Math.round(squeeze * 6);
    // lower handle and jaw
    layer(() => {
      seg(47, 43 + y, 60, 46 + y, 3.2, 2.8, "ABC");
      ell(60, 46 + y, 3.5, 3.2, "AABC");
    });
    // neck
    layer(() => seg(32, 39 + y, 47, 38 + y, 4, 5, "ABBCD"));
    // round die head
    const dy = Math.round(squeeze * 2);
    layer(() => {
      ell(fx, fy + y - 1, 11, 5.5, "AABC");
      rect(fx - 10, fy - 7 + y + dy, 21, 6, (x) => x < 19 ? "B" : x < 26 ? "C" : "A");
      ell(fx, fy - 7 + y + dy, 11, 5.5, "ABCD");
      ell(fx, fy - 7 + y + dy, 6, 3, "BCDE");
      px(fx - 6, fy - 10 + y + dy, "F"); px(fx - 5, fy - 10 + y + dy, "F");
    });
    // upper handle
    layer(() => {
      seg(34, 37 + y + dy, 48, 34 + y, 3.4, 3.4, "ABCD");
      seg(48, 34 + y, 60, 24 + y + sqz * 2, 3.2, 3.2, "AABC");
      ell(59, 24 + y + sqz * 2, 4, 3.8, "AABCD");
    });
    layer(() => { ell(48, 37 + y, 3.5, 3.5, "hij"); px(48, 37 + y, "f"); });
    if (squeeze > 0.8) {
      for (const [a, b, ux, uy] of [[11, 37, -1, -1], [10, 46, -1, 0], [30, 29, 0, -1]]) {
        for (let k = 0; k < 3; k++) dot(a + ux * k, b + uy * k, "r");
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
return embosser_16bit;
},
function(){
const tower_viewer_16bit = (() => {
  // 展望台の硬貨式双眼鏡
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
    const sway = f < 12 ? 0 : Math.sin((f - 12) / 36 * TAU);
    const dx = Math.round(sway * 4);
    // base and column
    ell(32, 57, 17, 4.5, "ABCD");
    for (const bx of [20, 44]) { ell(bx, 57, 1.5, 1.2, "A"); px(bx, 56, "E"); }
    layer(() => cyl(28, 36, 9, 21, "ABCDE"));
    layer(() => { cyl(24, 40, 17, 12, "BCDDE"); rect(24, 40, 17, 2, "E"); });
    const clicked = f >= 10 && f < 16;
    layer(() => {
      rect(33, 43, 5, 6, "i");
      rect(35, 44, 1, 4, "K");
      px(33, 43, "j");
    });
    px(28, 45, clicked || f >= 16 ? "y" : "c"); px(29, 45, clicked || f >= 16 ? "z" : "d");
    // yoke
    layer(() => { ell(32 + (dx >> 1), 36, 8, 3.5, "ABCD"); });
    // binocular head
    layer(() => {
      ell(32 + (dx >> 1), 22, 23, 15, "qrsstu");
      ell(32 + (dx >> 1), 10, 8, 3, "stu");
    });
    layer(() => {
      for (const side of [-1, 1]) {
        const lx = 32 + side * 10 + dx;
        const rx = 8.5 - Math.max(0, side * sway) * 2.2;
        layer(() => {
          ell(lx, 23, rx, 9, "BCDE");
          ell(lx, 23, rx - 2.3, 6.5, "A");
          ell(lx + Math.round(sway), 23, Math.max(2, rx - 3.8), 4.8, "qrst");
          px(lx - 2 + Math.round(sway), 20, "F"); px(lx - 1 + Math.round(sway), 20, "F"); px(lx - 2 + Math.round(sway), 21, "u");
          px(lx + 2 + Math.round(sway), 26, "t");
        });
      }
    });
    layer(() => { rect(29 + dx, 12, 6, 4, "i"); rect(29 + dx, 12, 6, 1, "j"); });
    // side grips
    layer(() => {
      seg(9 + (dx >> 1), 27, 8 + (dx >> 1), 33, 2.4, 2.4, "ABC");
      seg(55 + (dx >> 1), 27, 56 + (dx >> 1), 33, 2.4, 2.4, "ABC");
    });
    // coin drops into the slot
    if (f < 11) {
      const p = f / 10;
      const cx = lerp(56, 37, ease(p)), cy = lerp(38, 43, p) - Math.sin(p * Math.PI) * 4;
      const wide = [4, 3, 1.5, 3][f % 4] * (f > 8 ? 0.5 : 1);
      layer(() => { ell(cx, cy, wide, 4, "ghij"); rect(cx, cy - 1, 1, 3, "g"); });
    }
    if (clicked) {
      const r = f - 9;
      for (const [ux, uy] of [[1, -1], [1, 1], [1, 0]]) {
        dot(41 + ux * r, 45 + uy * r, "i"); dot(40 + ux * r, 45 + uy * (r - 1), "h");
      }
      spark(36, 43, r < 4 ? 3 : 2, "i");
    }
    if (f >= 16 && Math.abs(sway) > 0.5) {
      const s = sway > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        for (let q = 0; q < 4; q++) dot(32 + s * (27 + q) + (dx >> 1), 16 + k * 6, "t");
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
return tower_viewer_16bit;
},
function(){
const leprechaun_16bit = (() => {
  // 金壺を守るレプラコーン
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
    // rainbow grows out from behind
    const grow = f < 30 ? ease(span(f, 2, 29)) : 1;
    const fade = span(f, 41, 47);
    const cols = "dUiytsN";
    if (grow > 0 && fade < 1) {
      area(30, 8, 64, 50, (x, y) => {
        const ex = x - 34, ey = y - 36;
        const d = Math.sqrt(ex * ex + ey * ey);
        if (d < 16 || d >= 28.5) return null;
        const a = Math.atan2(-ey, ex);
        const u = (1.75 - a) / 1.95;
        if (u < fade || u > grow || a < -0.25) return null;
        return cols[clamp(Math.floor((28.5 - d) / 1.8), 0, 6)];
      });
      if (grow < 1) {
        const a = 1.75 - grow * 1.95;
        spark(Math.round(34 + Math.cos(a) * 22), Math.round(36 - Math.sin(a) * 22), 3, "j");
      }
    }
    const bob = f % 12 < 6 ? 0 : 1;
    // pot of gold
    layer(() => {
      ell(27, 52, 19, 10, "AAABC");
      rect(19, 59, 4, 3, "A"); rect(32, 59, 4, 3, "A");
      ell(16, 50, 2, 4, "BCD");
    });
    layer(() => { ell(27, 44, 19, 3.5, "ABCD"); });
    layer(() => {
      for (const [x, y] of [[12, 42], [17, 40], [23, 41], [31, 40], [38, 41], [43, 43], [14, 44], [35, 43]]) {
        layer(() => { ell(x, y, 3.5, 2.5, "ghij"); px(x, y, "g"); }, { oc: "f" });
      }
    });
    // body
    layer(() => {
      poly([[21, 25 + bob], [35, 25 + bob], [38, 41], [18, 41]], (x) => x < 24 ? "y" : x < 31 ? "x" : "w");
      rect(19, 36, 18, 3, "l"); rect(25, 35, 6, 5, "i"); rect(27, 37, 2, 1, "f");
    });
    layer(() => { seg(22, 28 + bob, 15, 35, 3, 2.6, "wxy"); seg(34, 28 + bob, 41, 33 + bob, 3, 2.6, "wxy"); });
    layer(() => { ell(14, 36, 2.6, 2.6, "HIJ"); ell(42, 34 + bob, 2.6, 2.6, "HIJ"); });
    // head with red beard
    layer(() => {
      layer(() => ell(28, 19 + bob, 9, 7.5, "HIJ"));
      layer(() => {
        poly([[18, 18 + bob], [22, 23 + bob], [28, 22 + bob], [34, 23 + bob], [38, 18 + bob], [37, 28 + bob], [32, 32 + bob], [28, 30 + bob], [24, 32 + bob], [19, 28 + bob]],
          (x, y) => mod(x + y, 5) === 0 ? "T" : x < 27 ? "V" : x < 33 ? "U" : "T");
      });
      rect(25, 24 + bob, 7, 2, "a"); rect(26, 24 + bob, 5, 1, "F");
      layer(() => ell(28, 21 + bob, 2.4, 2, "HXY"));
      for (const ex of [23, 31]) {
        if (f % 24 === 20) rect(ex, 18 + bob, 3, 1, "K");
        else { rect(ex, 16 + bob, 2, 3, "K"); px(ex, 16 + bob, "F"); }
        rect(ex - 1, 14 + bob, 4, 1, "T");
      }
    });
    layer(() => {
      poly([[21, 4 + bob], [36, 4 + bob], [35, 12 + bob], [22, 12 + bob]], (x) => x < 25 ? "y" : x < 31 ? "x" : "w");
      rect(21, 9 + bob, 16, 3, "K"); rect(26, 8 + bob, 5, 5, "i"); rect(28, 10 + bob, 1, 1, "f");
      ell(28.5, 13 + bob, 13, 2.4, "wxyz");
    });
    // legs dangle and shoes click together
    const k = f % 12;
    const gap = k < 3 ? 6 - k : k < 5 ? 0 : k < 8 ? (k - 4) * 2 : 7;
    layer(() => {
      seg(23, 40, 25 - gap, 49, 3, 2.4, "wxy");
      seg(33, 40, 31 + gap, 49, 3, 2.4, "wxy");
    });
    layer(() => {
      ell(23 - gap, 52, 4.8, 3.4, "lmno"); ell(33 + gap, 52, 4.8, 3.4, "lmno");
      rect(22 - gap, 50, 3, 2, "i"); rect(32 + gap, 50, 3, 2, "i");
    });
    if (gap === 0) spark(28, 56, k === 3 ? 4 : 3, "i");
    if (f % 16 < 6) spark(10, 37, f % 16 < 3 ? 2 : 3, "i");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(mod(Math.floor(frame), N));
    flush();
    return canvas;
  };
})();
return leprechaun_16bit;
},
function(){
const sign_interpreter_16bit = (() => {
  // 手話通訳士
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

  function hands(f) {
    const a = f / N * TAU * 2;
    return [
      [21 + Math.sin(a) * 7, 43 + Math.cos(a * 1) * 5 + Math.sin(a * 2) * 2],
      [47 + Math.sin(a + 2.2) * 7, 41 - Math.cos(a + 1.1) * 7]
    ];
  }
  function hand(x, y, dir, open) {
    layer(() => {
      ell(x, y, 3.8, 3.8, "HIIJ");
      for (let k = 0; k < 4; k++) {
        const a = -Math.PI / 2 + dir * ((k - 1.2) * (open ? 0.38 : 0.2));
        const len = open ? 7.5 : (k < 2 ? 7.5 : 4);
        seg(x + Math.cos(a) * 2, y + Math.sin(a) * 2, x + Math.cos(a) * len, y + Math.sin(a) * len, 0.9, 0.9, k % 2 ? "I" : "J");
      }
      seg(x + dir * 2, y + 1, x + dir * 6, y - 1, 1.3, 1, "I");
    });
  }
  function scene(f) {
    const nod = Math.round(1.4 * Math.max(0, Math.sin(f / N * TAU * 3)) * 1.4);
    const h = hands(f);
    // back hair and torso
    layer(() => ell(34, 19 + nod, 13, 13, "lmn"));
    layer(() => {
      poly([[28, 29], [40, 29], [52, 36], [55, 61], [13, 61], [16, 36]], (x, y) => x < 20 ? "B" : x > 47 ? "K" : y < 34 ? "B" : "A");
      poly([[29, 29], [39, 29], [34, 36]], "I");
      line(29, 29, 34, 36, "B"); line(39, 29, 34, 36, "B");
    });
    layer(() => { rect(31, 27 + nod, 7, 4 - nod + 1, "H"); });
    // face
    layer(() => {
      ell(34, 19 + nod, 10, 11, "HIIJJ");
      ell(23.5, 20 + nod, 1.8, 2.5, "HI"); ell(44.5, 20 + nod, 1.8, 2.5, "HI");
    });
    layer(() => {
      poly([[23, 20 + nod], [22, 11 + nod], [28, 6 + nod], [39, 6 + nod], [45, 11 + nod], [45, 20 + nod], [43, 15 + nod], [40, 12 + nod], [33, 14 + nod], [28, 13 + nod], [25, 16 + nod]],
        (x, y) => y < 9 + nod && x > 27 && x < 36 ? "o" : x < 34 ? "n" : "m");
    });
    const up = f % 16 < 8 ? 1 : 0;
    const happy = f % 24 >= 16;
    for (const ex of [29, 38]) {
      line(ex - 1, 16 + nod - up, ex + 2, 16 + nod - up, "m");
      if (happy) { px(ex - 1, 20 + nod, "K"); px(ex, 19 + nod, "K"); px(ex + 1, 19 + nod, "K"); px(ex + 2, 20 + nod, "K"); }
      else { rect(ex, 18 + nod, 2, 3, "K"); px(ex, 18 + nod, "F"); }
    }
    px(34, 22 + nod, "H"); px(34, 23 + nod, "H");
    px(27, 23 + nod, "X"); px(28, 23 + nod, "X"); px(40, 23 + nod, "X"); px(41, 23 + nod, "X");
    if (up) { rect(31, 25 + nod, 7, 3, "a"); rect(32, 25 + nod, 5, 1, "F"); px(34, 27 + nod, "X"); }
    else { line(32, 26 + nod, 36, 26 + nod, "b"); px(31, 25 + nod, "b"); px(37, 25 + nod, "b"); }
    // arms
    const elbows = [[13, 50], [55, 50]];
    const shoulders = [[20, 37], [48, 37]];
    for (let k = 0; k < 2; k++) {
      layer(() => {
        seg(shoulders[k][0], shoulders[k][1], elbows[k][0], elbows[k][1], 4.5, 4, "AABBC");
        seg(elbows[k][0], elbows[k][1], h[k][0], h[k][1] + 4, 4, 3, "AABBC");
      }, { oc: "K" });
      layer(() => ell(h[k][0], h[k][1] + 4, 3, 1.8, "F"));
      const open = mod(f + k * 8, 24) < 14;
      hand(h[k][0], h[k][1], k ? -1 : 1, open);
    }
    // glowing trails
    for (let k = 0; k < 2; k++) {
      for (let j = 2; j <= 9; j++) {
        const p = hands(f - j * 1.3)[k];
        const x = p[0] + (k ? 7 : -7), y = p[1] - 2;
        dot(x, y, j < 4 ? "F" : j < 7 ? "Z" : "t");
        if (j < 7) { dot(x + 1, y, "Z"); dot(x, y + 1, "t"); }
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
return sign_interpreter_16bit;
},
function(){
const egg_cup_16bit = (() => {
  // 半熟卵のエッグスタンド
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
    const taps = [6, 13, 20];
    let hit = 0;
    for (const h of taps) if (f >= h) hit++;
    if (f >= 44) hit = 0;
    const off = ease(span(f, 24, 30)) - ease(span(f, 40, 46));
    const cx = 29, cy = 29;
    const shellFill = (x, y) => {
      const nx = (x - cx) / 13, ny = (y - cy) / 17, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return v > 0.78 ? "S" : v > 0.45 ? "R" : v > 0.12 ? "Q" : "P";
    };
    const rim = (x) => 23 + (mod(x, 6) < 3 ? mod(x, 6) : 6 - mod(x, 6));
    const open = off > 0.02;
    // egg
    layer(() => area(16, 12, 42, 46, (x, y) => (!open || y > rim(x)) ? shellFill(x, y) : null));
    if (open) {
      layer(() => {
        ell(cx, 25, 11.5, 4.5, "DEFF");
        ell(cx, 24, 7, 4.5, "TUViij");
        px(cx - 3, 22, "F"); px(cx - 2, 21, "F");
      });
      if (off > 0.8 && f % 8 < 6) spark(14, 18, f % 8 < 3 ? 3 : 2, "i");
      // steam
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 7; j++) {
          const y = 17 - j - mod(f, 4);
          if (off > 0.8) dot(cx - 5 + k * 5 + Math.round(Math.sin((j + f * 0.6) * 0.9 + k)), y, j < 4 ? "D" : "E");
        }
      }
    }
    // cracks
    if (hit >= 1 && !open) path([[29, 13], [30, 16], [27, 18], [29, 20]], "m");
    if (hit >= 2 && !open) { path([[30, 16], [34, 18], [33, 21], [37, 23]], "m"); path([[27, 18], [23, 19], [22, 22]], "m"); }
    if (hit >= 3 && !open) { for (let x = 18; x <= 40; x++) px(x, rim(x), "m"); }
    // lid flies aside
    if (open) {
      layer(() => area(16, 12, 42, 28, (x, y) => y <= rim(x) ? (y === rim(x) ? "F" : shellFill(x, y)) : null),
        { a: -off * 1.0, ox: 20, oy: 24, tx: Math.round(-off * 6), ty: Math.round(-off * 2) });
    }
    // cup
    layer(() => {
      area(12, 37, 46, 50, (x, y) => {
        const nx = (x - cx) / 16, ny = (y - 37) / 13;
        if (nx * nx + ny * ny > 1) return null;
        return nx < -0.6 ? "t" : nx < -0.25 ? "u" : nx < 0.35 ? "t" : nx < 0.7 ? "s" : "r";
      });
      for (const [a, b] of [[18, 42], [27, 41], [36, 42], [22, 46], [33, 47], [41, 39]]) { rect(a, b, 2, 2, "F"); }
      rect(13, 37, 33, 2, (x) => x < 34 ? "F" : "E");
    });
    layer(() => cyl(24, 49, 11, 6, "qrstu"));
    layer(() => { ell(cx, 57, 14, 4.5, "rstu"); px(22, 56, "F"); px(31, 58, "F"); px(38, 56, "F"); });
    // spoon tapping
    let ang = 0;
    for (const h of taps) {
      if (f >= h - 4 && f < h) ang = -0.3 * ((h - f) / 4);
      if (f === h - 4) ang = -0.15;
    }
    let lifted = -0.28;
    for (const h of taps) {
      if (f >= h - 1 && f <= h) lifted = 0;
      else if (f === h - 2 || f === h + 1) lifted = -0.14;
    }
    const rest = ease(span(f, 22, 26)) - ease(span(f, 42, 47));
    const a = lerp(lifted, -0.25, rest);
    layer(() => {
      seg(41, 13, 57, 29, 1.6, 2.4, "BCDE");
      ell(57.5, 29.5, 3, 3, "BCDE");
      ell(38, 11, 6, 4.2, "BCDEF");
      px(35, 9, "F"); px(36, 9, "F");
    }, { a: -a, ox: 56, oy: 28 });
    if (taps.some((h) => f >= h && f < h + 3)) {
      for (const [ux, uy, bx, by] of [[-1, -1, 25, 12], [-1, 0, 20, 17], [0, -1, 30, 9]]) {
        for (let k = 0; k < 4; k++) dot(bx + ux * k, by + uy * k, "U");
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
return egg_cup_16bit;
}
]);
