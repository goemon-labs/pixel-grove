window.pixelBatch("5881-16bit",[
function(){
const sfogliatella_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const open = f < 12 ? 0 : f < 18 ? ease(f, 12, 18) : f < 38 ? 1 : 1 - ease(f, 38, 46);
    const gap = Math.round(5 * open);
    const squash = f >= 6 && f < 12 ? 1 : 0;
    const ax = 34, ay = 62;
    const shell = side => {
      const ox = side * gap;
      const edge = s => [[ax + s * 5 + ox, 59], [ax + s * 13 + ox, 51], [ax + s * 24 + ox, 40], [ax + s * 27 + ox, 29], [ax + s * 23 + ox, 20 + squash], [ax + s * 13 + ox, 13 + squash], [ax + ox, 11 + squash]];
      const pts = [[ax + ox, ay], ...edge(side || -1)];
      if (!side) pts.push(...edge(1).reverse().slice(1));
      else if (gap) pts.push([ax + side * 2 + ox, 22], [ax - side + ox, 30], [ax + side * 2 + ox, 39], [ax - side + ox, 48]);
      part(() => {
        poly(pts, (x, y) => {
          const u = x - ox - ax, v = ay + 3 - y;
          const r = Math.sqrt(u * u + v * v), a = Math.atan2(u, v);
          const rr = r + Math.sin(a * 16) * 1.2;
          const band = ((rr % 6) + 6) % 6;
          let lv = u * 0.6 - v * 0.55 < -28 ? 1 : u * 0.6 - v * 0.2 > 7 ? -1 : 0;
          if (r < 17) lv--;
          if (band < 1) return lv > 0 ? "h" : "g";
          if (band < 2) return "jJJ"[lv < 0 ? 0 : lv > 0 ? 2 : 1];
          return "hij"[1 + (lv < -1 ? -1 : lv > 0 ? 1 : lv < 0 ? -1 : 0)];
        });
      });
    };
    if (gap) {
      part(() => {
        poly([[34, 58], [34 - gap - 3, 48], [34 - gap - 2, 28], [34, 15], [34 + gap + 2, 28], [34 + gap + 3, 48]], "u");
        for (const [x, y, r] of [[34, 22, 3], [33, 32, 4], [36, 41, 4], [33, 50, 3]]) ell(x, y, r, r, "tuvW");
      });
    }
    if (gap) { shell(-1); shell(1); } else shell(0);
    for (let y = 16; y < 34; y++) {
      for (let x = 12; x < 57; x++) {
        const i = (y + O) * S + x + O, side = x < 34 ? -1 : 1;
        if (gap && Math.abs(x - 34) < gap + 2) continue;
        const n = hash(x - side * gap, y);
        if (g[i] && g[i] !== "K" && n < (y < 23 ? 34 : y < 28 ? 16 : 6)) g[i] = n < 12 ? "W" : "v";
      }
    }
    if (f >= 14 && f < 28) {
      const t = f - 14;
      for (let k = 0; k < 6; k++) {
        const s = k % 2 ? 1 : -1;
        const x = 34 + s * (5 + t * (0.6 + k * 0.2)), y = 18 - t * (1.4 - k * 0.15) + t * t * 0.14;
        dot(x, y, "j"); dot(x + 1, y, "h");
      }
    }
    if (f >= 18 && f < 36) spark(34, 26, f % 6 < 3 ? 3 : 1, "p");
    if (f < 12 || f >= 46) { spark(12, 18, f % 8 < 4 ? 2 : 1, "p"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sfogliatella_16bit;
},
function(){
const mitochondrion_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bean = (cx, cy, rx, ry, x, y) => {
      const u = x - cx, v = y - cy + u * 0.18;
      const nx = u / rx, ny = (v - 6 * Math.max(0, 1 - nx * nx * 2.2) * (v > 0 ? 0.8 : 0.35)) / ry;
      return nx * nx + ny * ny;
    };
    part(() => {
      area(2, 6, 65, 62, (x, y) => {
        const d = bean(34, 35, 28, 19, x, y);
        if (d > 1) return null;
        const l = (x - 34) * 0.4 + (y - 35);
        return d > 0.8 ? (l < -8 ? "w" : l > 8 ? "q" : "r") : l < -10 ? "w" : "r";
      });
    });
    part(() => {
      area(2, 6, 65, 62, (x, y) => bean(34, 35, 23, 14, x, y) < 1 ? "J" : null);
    });
    for (let k = 0; k < 6; k++) {
      const x = 17 + k * 7, top = k % 2 === 0;
      const base = 35 - (x - 34) * 0.18;
      const y0 = base + (top ? -15 : 17), y1 = base + (top ? 3 : -3);
      const pts = [];
      for (let s = 0; s <= 6; s++) {
        const t = s / 6;
        pts.push([x + Math.sin(t * 5 + ph * 3 + k) * 2.4 * t, y0 + (y1 - y0) * t]);
      }
      const inside = (xx, yy) => bean(34, 35, 24, 15, xx, yy) < 1;
      for (let s = 1; s < pts.length; s++) {
        seg(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], 2.3, 2.3, (xx, yy) => inside(xx, yy) ? "r" : null);
      }
      for (let s = 1; s < pts.length; s++) {
        seg(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], 0.7, 0.7, (xx, yy) => inside(xx, yy) ? "q" : null);
      }
    }
    for (const [x, y] of [[13, 33], [20, 27], [13, 41], [53, 28]]) { px(x, y, "w"); px(x + 1, y, "w"); }
    const src = [[18, 22, -0.6, -1], [34, 18, 0, -1], [50, 18, 0.6, -0.8], [22, 50, -0.6, 0.7], [44, 45, 0.3, 1], [56, 32, 1, -0.1]];
    src.forEach(([x, y, vx, vy], k) => {
      const t = (f + k * 8) % 24;
      if (t > 17) return;
      const d = 14 * Math.sin(Math.min(1, t / 17) * Math.PI / 2);
      const X = x + vx * d * 0.6, Y = y + vy * d * 0.7;
      const r = t < 4 ? 1.5 : t < 13 ? 2.3 : 1;
      part(() => { ell(X, Y, r, r, "op"); });
      if (t >= 4 && t < 9) { dot(X - 4, Y, "o"); dot(X + 4, Y, "o"); dot(X, Y - 4, "o"); }
    });
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mitochondrion_16bit;
},
function(){
const judge_wig_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / 24;
    const b = k => Math.round(1.4 * Math.sin(ph - k * 0.9));
    part(() => {
      ell(34, 60, 17, 3.5, "fghij");
      rect(30, 46, 9, 13, (x) => x < 33 ? "j" : x < 36 ? "i" : "h");
    });
    const curl = (x, y, r) => part(() => {
      ell(x, y, r, r, "stuvW");
      px(x, y, "s"); px(x + 1, y, "s"); px(x + 1, y - 1, "s"); px(x, y - 2, "s"); px(x - 1, y - 1, "t");
    });
    part(() => {
      ell(34, 25 + b(0), 17, 16, "stuv");
      poly([[17, 25], [51, 25], [55, 45], [13, 45]], "t");
    });
    part(() => { ell(34, 36, 9.5, 12, "ghij"); });
    line(31, 30, 30, 40, "J");
    for (let k = 0; k < 3; k++) {
      curl(17 - k, 29 + k * 8 + b(k + 1), 5);
      curl(51 + k, 29 + k * 8 + b(k + 1), 5);
    }
    for (let k = 0; k < 3; k++) {
      curl(22 - k, 34 + k * 8 + b(k + 2), 4);
      curl(46 + k, 34 + k * 8 + b(k + 2), 4);
    }
    part(() => {
      ell(34, 19 + b(0), 15, 11, "stuvv");
      for (let x = 24; x <= 44; x += 5) line(x, 11 + b(0), x - 2 + (x > 34 ? 4 : 0), 22 + b(0), "t");
    });
    for (let k = 0; k < 5; k++) curl(22 + k * 6, 24 + Math.round(Math.abs(k - 2) * 0.8) + b(1 + (k % 2)), 3.8);
    for (let k = 0; k < 4; k++) curl(25 + k * 6, 13 + b(k % 2) + (k === 0 || k === 3 ? 2 : 0), 3.6);
    line(34, 9 + b(0), 34, 11 + b(0), "s");
    if (f % 24 < 8) { spark(9, 14, f % 4 < 2 ? 3 : 1, "p"); }
    else if (f % 24 >= 12 && f % 24 < 20) { spark(59, 18, f % 4 < 2 ? 3 : 1, "p"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return judge_wig_16bit;
},
function(){
const agarwood_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      poly([[8, 50], [12, 42], [19, 43], [23, 36], [33, 39], [40, 34], [47, 40], [56, 41], [60, 50], [53, 53], [55, 59], [44, 62], [33, 59], [22, 62], [17, 56]], (x, y) => {
        const top = y < 46 + Math.sin(x * 0.4) * 2;
        const gr = (y + Math.sin(x * 0.25) * 3 + hash(x >> 2, 3) % 3) % 5;
        if (top) return gr < 1 ? "h" : x < 34 ? "j" : "i";
        if (gr < 1) return "f";
        return x < 22 ? "i" : x < 44 ? "h" : "g";
      });
      curve([[11, 51], [20, 49], [27, 52], [37, 49], [47, 53], [57, 49]], 1.3, "U");
      curve([[24, 38], [28, 43], [36, 44], [41, 39]], 0.8, "V");
      curve([[16, 56], [25, 57], [32, 55]], 0.7, "U");
      curve([[39, 57], [46, 56], [52, 58]], 0.7, "V");
      curve([[45, 45], [51, 45], [55, 47]], 0, "f");
      curve([[29, 49], [32, 46], [39, 46]], 0, "U");
      line(13, 45, 18, 45, "J");
      line(24, 40, 30, 41, "J");
    });
    for (const [x, y] of [[18, 49], [34, 51], [48, 52], [30, 43]]) px(x, y, "M");
    const wisp = (x0, y0, h, k, amp) => {
      for (let s = 0; s <= h; s++) {
        const t = s / h;
        const x = x0 + Math.sin(s * 0.28 - ph * 2 + k) * amp * t + t * 2;
        const y = y0 - s;
        const gapv = (s - f + 48 + k * 7) % 24;
        if (gapv < 3 && s > 8) continue;
        dot(x, y, t < 0.35 ? "Y" : "Z");
        if (t < 0.75) dot(x + 1, y, t < 0.35 ? "R" : "Y");
        if (s > 4 && t < 0.4) dot(x - 1, y, "Z");
      }
    };
    wisp(22, 36, 24, 0, 4);
    wisp(35, 33, 27, 2.2, 5);
    wisp(48, 36, 22, 4.1, 4);
    if (f % 16 < 8) spark(20, 49, 1 + (f % 4 < 2), "Z");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return agarwood_16bit;
},
function(){
const squid_boat_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / 24;
    const bob = Math.round(Math.sin(ph));
    part(() => {
      rect(5, 54, 58, 8, (x, y) => {
        const w = Math.sin(x * 0.5 - ph * 2 + y * 1.7);
        if (y < 57 && w > 0.7) return "C";
        return w > 0.8 ? "B" : "A";
      });
    });
    for (let k = 0; k < 7; k++) {
      const x = 10 + k * 8;
      const y = 58 + (k % 2) * 2;
      const l = 2 + ((f + k * 5) % 8 < 4);
      line(x, y, x + l, y, (f + k * 3) % 12 < 6 ? "o" : "p");
    }
    part(() => {
      rect(13, 13 + bob, 2, 32, "M");
      rect(52, 13 + bob, 2, 32, "M");
      rect(32, 7 + bob, 3, 36, "N");
    });
    part(() => {
      rect(36, 33 + bob, 14, 12, (x) => x < 39 ? "v" : x < 46 ? "u" : "t");
      rect(35, 31 + bob, 16, 3, "c");
      rect(39, 36 + bob, 3, 4, "D"); rect(44, 36 + bob, 3, 4, "C");
      px(39, 36 + bob, "E"); px(44, 36 + bob, "E");
    });
    part(() => {
      poly([[5, 43 + bob], [15, 45 + bob], [58, 44 + bob], [63, 42 + bob], [56, 55 + bob], [15, 55 + bob]], (x, y) => {
        const v = y - bob;
        if (v < 46) return "v";
        if (v < 48) return "t";
        if (v < 51) return x < 24 ? "D" : "C";
        if (v < 52) return "W";
        return x < 24 ? "c" : "b";
      });
    });
    const a = f * TAU / 12;
    part(() => {
      ell(23, 39 + bob, 6, 6, "MNOP");
      ell(23, 39 + bob, 3.5, 3.5, "L");
      for (let k = 0; k < 3; k++) {
        const t = a + k * TAU / 3;
        line(23, 39 + bob, 23 + Math.cos(t) * 5, 39 + bob + Math.sin(t) * 5, "P");
      }
      px(23, 39 + bob, "o");
    });
    line(29, 39 + bob, 31, 54, "O");
    for (const [y0, n, x0, step] of [[15, 6, 10, 9.5], [25, 5, 14, 9.8]]) {
      line(x0 - 1, y0 + bob - 2, x0 + (n - 1) * step + 1, y0 + bob - 2, "L");
      for (let k = 0; k < n; k++) {
        const x = Math.round(x0 + k * step), y = y0 + bob + 1;
        const on = (k + Math.floor(f / 4) + (y0 > 20)) % 3;
        px(x, y - 2, "M");
        part(() => { ell(x, y + 1, 3, 3.4, on ? "nopp" : "nnop"); px(x - 1, y, "W"); });
        if (!on) {
          dot(x - 5, y + 1, "p"); dot(x + 5, y + 1, "p"); dot(x, y + 6, "p");
          dot(x - 4, y + 5, "o"); dot(x + 4, y + 5, "o");
        }
      }
    }
    part(() => { poly([[35, 7 + bob], [44 + (f % 8 < 4 ? 0 : -1), 9 + bob], [35, 11 + bob]], "d"); });
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return squid_boat_16bit;
},
function(){
const drive_in_theater_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const reel = Math.floor(f / 12) % 4;
    part(() => {
      rect(12, 32, 4, 13, "g"); rect(52, 32, 4, 13, "g");
      line(13, 33, 13, 44, "i"); line(53, 33, 53, 44, "i");
    });
    part(() => {
      ell(34, 51, 30, 11, (x, y) => hash(x, y) < 9 ? "M" : y < 46 ? "X" : "L");
    });
    part(() => {
      rect(6, 6, 56, 30, "t");
      rect(8, 8, 52, 26, "v");
    });
    const flick = f % 6 === 0;
    rect(10, 10, 48, 22, (x, y) => {
      if (reel === 0) {
        if ((x - 34) * (x - 34) + (y - 23) * (y - 23) < 52) return "p";
        if (y > 26 + Math.sin(x * 0.2) * 2) return "R";
        return y < 16 ? "k" === "k" && "e" : y < 21 ? "r" : "w";
      }
      if (reel === 1) {
        if (y > 25 - Math.abs(((x + 4) % 20) - 10) * 0.8) return y > 28 ? "G" : "H";
        if ((x - 46) * (x - 46) + (y - 16) * (y - 16) < 16) return "W";
        return y < 16 ? "C" : y < 22 ? "D" : "E";
      }
      if (reel === 2) {
        const u = x - 34, v = y - 21;
        if (u * u / 90 + v * v / 16 < 1) return v < 0 ? "O" : "N";
        if (u * u / 20 + (v + 4) * (v + 4) / 12 < 1) return "E";
        return hash(x, y) < 6 ? "W" : y < 18 ? "A" : "Q";
      }
      if (y > 26) return "C";
      if (Math.abs(x - 34) < (y - 12) * 0.9 && y > 13) return x < 34 ? "j" : "h";
      return y < 18 ? "D" : "E";
    });
    if (flick) for (let y = 11; y < 32; y += 4) for (let x = 11 + (y % 3); x < 58; x += 5) px(x, y, "v");
    for (let y = 37; y < 56; y++) {
      const t = (y - 36) / 20;
      const x0 = Math.round(10 + 22 * t), x1 = Math.round(57 - 21 * t);
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1;
        if (edge || (x + y + Math.floor(f / 2)) % 4 === 0 && (y + x * 3) % 3) px(x, y, edge ? "p" : reel === 1 ? "E" : reel === 2 ? "Z" : "p");
      }
    }
    const car = (x, y, body) => part(() => {
      ell(x, y - 4, 6.5, 5, body);
      rect(x - 4, y - 7, 9, 4, "A");
      line(x - 3, y - 6, x - 1, y - 6, "D");
      rect(x - 9, y - 2, 19, 7, (xx, yy) => yy < y ? body[3] : xx < x ? body[2] : body[1]);
      rect(x - 8, y + 5, 4, 3, "U"); rect(x + 5, y + 5, 4, 3, "U");
      rect(x - 8, y + 1, 3, 2, f % 24 < 12 ? "e" : "d"); rect(x + 6, y + 1, 3, 2, f % 24 < 12 ? "e" : "d");
      rect(x - 2, y + 1, 5, 3, "P");
    });
    car(16, 49, "bcde");
    car(52, 49, "ABCD");
    part(() => {
      rect(31, 52, 7, 4, "M");
      px(34, 52, "p"); px(33, 52, "W"); px(35, 52, "W");
    });
    car(34, 56, "mnop");
    spark(8, 4, f % 16 < 8 ? 2 : 1, "p");
    spark(60, 41, (f + 8) % 16 < 8 ? 2 : 1, "p");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return drive_in_theater_16bit;
},
function(){
const plaster_saw_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const cut = f < 26 ? ease(f, 2, 26) : 1;
    const split = f < 28 ? 0 : f < 42 ? ease(f, 28, 34) : 1 - ease(f, 42, 47);
    const gap = Math.round(5 * split);
    const half = side => part(() => {
      const ox = side * gap, oy = Math.round(split * 2);
      const x0 = side < 0 ? 10 : 34, x1 = side < 0 ? 33 : 57;
      rect(x0 + ox, 40 + oy, x1 - x0 + 1, 18, (x, y) => {
        const v = y - 40 - oy;
        if ((x - ox + y) % 6 === 0 && v > 3 && v < 15) return "t";
        return v < 3 ? "v" : v < 6 ? "W" : v < 11 ? "u" : v < 15 ? "t" : "s";
      });
      const ex = side < 0 ? 10 + ox : 57 + ox;
      ell(ex, 49 + oy, 4.5, 9, "stuv");
      ell(ex, 49 + oy, 2.6, 6, "zlk");
      if (gap) {
        const cx = side < 0 ? 33 + ox : 34 + ox;
        ell(cx, 49 + oy, 3.5, 9, "u");
        ell(cx, 49 + oy, 2, 6.5, "z");
        ell(cx, 49 + oy, 1, 4, "l");
      }
    });
    half(-1);
    half(1);
    const depth = Math.round(17 * cut);
    if (!gap) {
      for (let y = 40; y < 40 + depth; y++) {
        px(33 + (y % 4 < 2 ? 0 : 1), y, "K");
        px(34 + (y % 4 < 2 ? 0 : 1), y, "M");
      }
    }
    const sawing = f < 26;
    const vib = sawing ? (f % 2 ? 1 : -1) : 0;
    const lift = f < 26 ? Math.round(6 * cut) : Math.round(6 - 9 * ease(f, 26, 30) + 3 * ease(f, 44, 47)) - (f >= 44 ? Math.round(3 * ease(f, 44, 47)) : 0);
    const by = 31 + (f < 26 ? lift : f < 44 ? lift : Math.round(-3 * (1 - ease(f, 44, 47))));
    const bx = 33 + vib;
    part(() => {
      seg(bx + 17, by - 17, bx + 26, by - 23, 5.5, 5.5, "ABCD");
      seg(bx + 8, by - 10, bx + 18, by - 18, 5, 5.5, "LMNOP");
    });
    part(() => {
      for (let k = 0; k < 3; k++) line(bx + 18 + k * 3, by - 22 - k * 2, bx + 21 + k * 3, by - 16 - k * 2, "A");
      seg(bx + 2, by - 5, bx + 8, by - 10, 2.6, 4, "MNOP");
    });
    part(() => {
      ell(bx, by - 1, 8, 8, (x, y) => y < by - 1 ? null : (x - bx) * (x - bx) + (y - by) * (y - by) < 14 ? "N" : x < bx ? "P" : "O");
      for (let x = -8; x <= 8; x += 3) px(bx + x + (sawing && f % 2), by - 1, "O");
      for (let a = 0.3; a < 3; a += 0.5) px(bx + Math.cos(a) * 8.6, by - 1 + Math.sin(a) * 8.6, "M");
    });
    part(() => { ell(bx, by - 2, 2.5, 2.5, "LMNO"); });
    if (sawing) {
      for (let k = 0; k < 6; k++) {
        const t = (f + k * 3) % 8, s = k % 2 ? 1 : -1;
        dot(33 + s * (3 + t * 1.6), 39 - t * 0.9 + t * t * 0.12, k % 3 ? "v" : "o");
      }
      for (const s of [-1, 1]) {
        line(bx + s * 12, by + 1 + vib, bx + s * 12, by + 4 + vib, "D");
        line(bx + s * 15, by + 2 - vib, bx + s * 15, by + 4 - vib, "E");
      }
    }
    if (f >= 30 && f < 40) { spark(34, 36, f % 4 < 2 ? 3 : 2, "p"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return plaster_saw_16bit;
},
function(){
const haptic_glove_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const grip = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const fingers = [[24, 37, 17, 17], [30, 34, 27, 10], [37, 34, 38, 9], [43, 36, 48, 13]];
    const tips = [];
    part(() => {
      seg(34, 52, 34, 60, 9, 9, "UVXM");
    });
    fingers.forEach(([bx, by, tx, ty]) => {
      const x = bx + (tx - bx) * (1 - 0.3 * grip), y = by + (ty - by) * (1 - 0.42 * grip);
      tips.push([x, y]);
    });
    const thx = 11 + 7 * grip, thy = 38 - 3 * grip;
    part(() => { seg(27, 47, thx, thy, 6, 4.3, "UVXXM"); });
    fingers.forEach(([bx, by], k) => {
      part(() => { seg(bx, by + 4, tips[k][0], tips[k][1], 3.8, 3.6, "UVXXM"); });
    });
    part(() => {
      poly([[20, 36], [27, 32], [42, 32], [48, 36], [46, 50], [42, 55], [26, 55], [21, 49]], (x, y) => x + y < 66 ? "M" : x + y < 90 ? "X" : "V");
    });
    fingers.forEach(([bx, by], k) => {
      const [tx, ty] = tips[k];
      curve([[tx, ty + 3], [(tx + bx) / 2 + 1, (ty + by) / 2 + 2], [bx, by + 3], [30 + k * 3, 48]], 0, "D");
      px((tx + bx) / 2, (ty + by) / 2 + 5, "M");
    });
    curve([[thx + 2, thy + 1], [20, 45], [28, 50]], 0, "D");
    part(() => {
      rect(24, 54, 21, 7, (x, y) => y < 56 ? "N" : x < 33 ? "M" : "L");
      rect(27, 48, 14, 5, "L");
      for (let k = 0; k < 4; k++) px(29 + k * 3, 50, Math.floor(f / 3) % 4 === k ? "E" : "B");
    });
    line(29, 58, 39, 58, f % 12 < 6 ? "D" : "C");
    const all = [[thx, thy], ...tips];
    const lit = f < 40 ? Math.floor(f / 4) % 5 : -1;
    all.forEach(([x, y], k) => {
      const on = k === lit || (f >= 22 && f < 38 && f % 4 < 2);
      part(() => {
        ell(x, y, 3, 3, on ? "DEW" : "LMNO");
        px(x, y, on ? "W" : "B");
      });
      if (on) {
        const r = 6 + (f % 4);
        const base = k === 0 ? Math.PI : -Math.PI / 2 + (k - 2.5) * 0.3;
        for (let a = base - 0.7; a <= base + 0.7; a += 0.14) dot(x + Math.cos(a) * r, y + Math.sin(a) * r, f % 4 < 2 ? "D" : "E");
      }
    });
    if (f >= 22 && f < 38) {
      const o = f % 4 < 2 ? 0 : 1;
      for (const s of [-1, 1]) {
        curve([[34 + s * (20 + o), 40], [34 + s * (23 + o), 44], [34 + s * (20 + o), 48], [34 + s * (23 + o), 52]], 0, "C");
        for (let y = 40; y <= 52; y += 4) dot(34 + s * (20 + o), y, "E");
      }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return haptic_glove_16bit;
},
function(){
const western_town_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    part(() => {
      rect(5, 9, 58, 52, (x, y) => y < 16 ? "R" : y < 22 ? "b" : y < 28 ? "d" : y < 33 ? "r" : y < 38 ? "w" : "o");
    });
    ell(34, 35, 9, 9, "p");
    line(24, 34, 44, 34, "o"); line(24, 37, 44, 37, "w");
    part(() => { poly([[18, 41], [22, 35], [27, 35], [30, 41], [38, 41], [41, 37], [45, 37], [49, 41]], "a"); });
    rect(5, 41, 58, 20, (x, y) => {
      const d = Math.abs(x - 34) - (y - 41) * 1.1;
      if (hash(x, y) < 7) return "h";
      return d < 3 ? (y < 46 ? "j" : "J") : y < 46 ? "i" : "j";
    });
    line(31, 44, 22, 60, "i"); line(37, 44, 46, 60, "i");
    const house = (x, w, top, main, dark, lite, stepL) => {
      part(() => {
        rect(x, top, w, 50 - top, (xx, yy) => (yy - top) % 4 === 3 ? dark : main);
        rect(x + (stepL ? 0 : 4), top - 5, w - 4, 5, main);
        rect(x + (stepL ? 0 : 4), top - 5, w - 4, 1, lite);
        rect(x, top, w, 2, lite);
      });
      rect(x + 3, top - 3, w - 10 + (stepL ? 0 : 2), 2, dark);
      for (const wx of [x + 2, x + w - 6]) {
        rect(wx, top + 4, 5, 6, "f");
        rect(wx + 1, top + 5, 3, 4, f % 24 < 12 ? "o" : "p");
        line(wx + 2, top + 5, wx + 2, top + 8, "f");
      }
      part(() => { rect(x - 1, top + 12, w + 2, 3, (xx) => xx % 3 ? "g" : "f"); });
      line(x + 1, top + 15, x + 1, 50, "f"); line(x + w - 2, top + 15, x + w - 2, 50, "f");
      rect(x + 5, 40, w - 10, 10, "U");
      const sw = f % 24 < 12 ? Math.round(Math.abs(Math.sin(f * Math.PI / 6)) * 2) : 0;
      const half = Math.floor((w - 10) / 2);
      rect(x + 5, 43, half - sw, 5, (xx, yy) => yy % 2 ? "j" : "h");
      rect(x + 5 + half + sw + 1, 43, half - sw, 5, (xx, yy) => yy % 2 ? "i" : "g");
    };
    house(7, 17, 24, "h", "g", "j", true);
    house(45, 17, 21, "z", "y", "k", false);
    part(() => { rect(6, 50, 20, 2, "g"); rect(43, 50, 20, 2, "g"); });
    const t = f / N;
    const tx = 17 + Math.round(34 * t), hop = Math.round(Math.abs(Math.sin(t * Math.PI * 3)) * 5);
    const ty = 53 - hop;
    line(tx - 4, 59, tx + 4, 59, "h");
    part(() => {
      ell(tx, ty, 6, 6, (x, y) => hash(x - tx, y - ty) < 40 ? "g" : "h");
      const a = f * TAU / 12;
      for (let k = 0; k < 5; k++) {
        const u = a + k * TAU / 5;
        curve([[tx + Math.cos(u) * 5, ty + Math.sin(u) * 5], [tx + Math.cos(u + 1.6) * 3, ty + Math.sin(u + 1.6) * 3], [tx + Math.cos(u + 3) * 5, ty + Math.sin(u + 3) * 5]], 0, k % 2 ? "i" : "f");
      }
    });
    for (let k = 0; k < 9; k++) {
      const x = 7 + (k * 13 + f * 55 / N * (1 + (k % 2))) % 54;
      const y = 47 + (k * 5) % 12 + Math.round(Math.sin(f * TAU / 16 + k));
      dot(x, y, "J"); dot(x + 1, y, "v");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return western_town_16bit;
},
function(){
const honey_floor_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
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
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const hex = [[6, 33], [19, 19], [49, 19], [62, 33], [49, 49], [19, 49]];
    part(() => {
      poly([[6, 33], [19, 49], [49, 49], [62, 33], [62, 41], [49, 57], [19, 57], [6, 41]], (x) => x < 19 ? "h" : x < 49 ? "g" : "f");
      line(19, 50, 19, 56, "f"); line(49, 50, 49, 56, "f");
    });
    part(() => {
      poly(hex, (x, y) => {
        const cy = Math.floor(y / 6), ox = (cy % 2) * 5;
        const u = ((x + ox) % 10 + 10) % 10, v = y % 6;
        if ((u === 0 && v > 0 && v < 5) || ((v === 0 || v === 5) && (u < 2 || u > 8))) return "h";
        return (v === 1 && u < 5) ? "J" : "j";
      });
    });
    const wob = k => Math.sin(ph + k) * 1.2;
    const pool = [[13, 32], [18, 25 + wob(0)], [28, 24], [35, 21 + wob(1)], [47, 23], [52, 29 + wob(2)], [58, 33], [50, 38], [52, 46], [43, 49], [33, 45 + wob(3)], [23, 48], [19, 41], [11, 37]];
    part(() => {
      poly(pool, (x, y) => {
        const l = (x - 34) * 0.5 + (y - 34) * 1.2;
        return l < -10 ? "w" : l > 12 ? "n" : "o";
      });
    });
    curve([[17, 31], [22, 27], [30, 26]], 0, "p");
    curve([[37, 24], [45, 25], [49, 29]], 0, "p");
    curve([[40, 45], [47, 43], [48, 39]], 0, "n");
    curve([[18, 37], [23, 43]], 0, "w");
    px(21, 29, "W"); px(22, 29, "W"); px(44, 27, "W");
    [[25, 34, 0, 5], [43, 32, 16, 4], [35, 40, 32, 4.5], [50, 34, 8, 2.5]].forEach(([x, y, o, R]) => {
      const t = (f + o) % N;
      if (t < 36) {
        const r = 1.5 + R * ease(t, 0, 34);
        part(() => { ell(x, y - r * 0.35, r, r * 0.75, "nnoop"); });
        dot(x - r * 0.4, y - r * 0.7, "W");
      } else if (t < 42) {
        const d = 2 + (t - 36);
        for (let a = 0; a < 6; a++) dot(x + Math.cos(a) * d * 1.3, y - 2 + Math.sin(a) * d * 0.7, "p");
      }
    });
    [[28, 47, 0], [44, 48, 20], [14, 39, 34]].forEach(([x, y, o]) => {
      const t = (f + o) % N;
      const len = 3 + 9 * ease(t, 0, 30);
      const fall = t > 30 ? (t - 30) * 1.1 : 0;
      part(() => {
        if (t <= 30) {
          seg(x, y - 1, x, y + len, 2.4, 0.8, "nop");
          ell(x, y + len, 2.3, 2.8, "nnop");
        } else {
          seg(x, y - 1, x, y + Math.max(2, 9 - fall), 2, 0.6, "nop");
          ell(x, Math.min(61, y + 12 + fall * 0.7), 2, 2.4, "nop");
        }
      });
      dot(x - 1, y + (t <= 30 ? len - 1 : 1), "p");
    });
    if (f % 24 < 10) spark(31, 29, f % 4 < 2 ? 3 : 2, "p");
    else spark(52, 22, f % 6 < 3 ? 2 : 1, "p");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return honey_floor_16bit;
}
]);
