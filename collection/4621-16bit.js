window.pixelBatch("4621-16bit",[
function(){
const tamahagane_16bit = (() => {
  const S = 68, N = 48, PAD = 0;

  function scene(f, ph) {
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    const outline = [[7, 45], [8, 33], [15, 28], [17, 17], [27, 18], [33, 9], [42, 15], [51, 13], [55, 24], [62, 31], [58, 40], [61, 49], [51, 58], [38, 56], [27, 61], [16, 55]];
    part(() => poly(outline, "AABB"));
    const facets = [
      [[[17, 17], [27, 18], [30, 30], [15, 28]], "GHII"],
      [[[27, 18], [33, 9], [42, 15], [40, 28], [30, 30]], "HIJW"],
      [[[42, 15], [51, 13], [55, 24], [40, 28]], "GHIJ"],
      [[[55, 24], [62, 31], [58, 40], [46, 37], [40, 28]], "FGGH"],
      [[[8, 33], [15, 28], [30, 30], [24, 42], [7, 45]], "GGHI"],
      [[[30, 30], [40, 28], [46, 37], [38, 45], [24, 42]], "HHIJ"],
      [[[7, 45], [24, 42], [27, 61], [16, 55]], "FFGG"],
      [[[24, 42], [38, 45], [38, 56], [27, 61]], "FBGH"],
      [[[46, 37], [58, 40], [61, 49], [51, 58], [44, 48]], "AFFG"]
    ];
    facets.forEach(q => part(() => poly(q[0], q[1]), "F"));
    // 焼け色(細い虹色の帯)
    const band = (cx, cy, rx, ry, cols) => area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2);
      const c = get(x, y);
      if (d > 1 || !c || c === "F" || c === "K") return null;
      if (d > 0.6 && (x + y) % 2) return null;
      const k = Math.floor((x + y * 2 + Math.sin(x * 0.6) * 2 - cx - cy * 2 + 40) / 4);
      return d > 0.3 && (x + y) % 2 ? null : cols[k % cols.length];
    });
    band(22, 24, 9, 7, ["N", "D", "O"]);
    band(48, 20, 9, 7, ["n", "X", "x", "N"]);
    band(15, 41, 7, 8, ["M", "C", "2"]);
    band(52, 33, 7, 6, ["2", "N", "3"]);
    // 折れた断面
    part(() => poly([[38, 45], [46, 37], [44, 48], [51, 58], [38, 56]], "GHI"), "5");
    [[41, 45, "J"], [43, 43, "F"], [40, 50, "F"], [44, 52, "J"], [42, 54, "G"], [46, 55, "F"], [40, 53, "W"], [42, 48, "W"], [45, 40, "J"], [47, 54, "I"], [41, 52, "I"]].forEach(q => px(q[0], q[1], q[2]));
    // 赤熱の割れ目
    const cracks = [[[15, 29], [22, 31], [27, 36], [24, 42], [29, 46], [27, 54]], [[24, 42], [16, 45], [10, 44]], [[40, 28], [44, 33], [46, 37], [53, 38], [57, 40]], [[30, 30], [34, 27], [40, 28]]];
    cracks.forEach((c, i) => {
      for (let k = 0; k < c.length - 1; k++) {
        const hot = heat + 0.25 * Math.sin(ph * 4 + k + i);
        const glow = pick("abUV", hot), core = pick("cdVYop", hot);
        line(c[k][0] + 1, c[k][1], c[k + 1][0] + 1, c[k + 1][1], glow);
        line(c[k][0], c[k][1] + 1, c[k + 1][0], c[k + 1][1] + 1, glow);
        line(c[k][0], c[k][1], c[k + 1][0], c[k + 1][1], core);
      }
    });
    // ざらつきと光
    for (let k = 0; k < 34; k++) {
      const x = 10 + (k * 31) % 48, y = 14 + (k * 17) % 42;
      const c = get(x, y);
      if ("BCHG".indexOf(c) >= 0 && c) { px(x, y, "A"); px(x, y - 1, "E"); }
    }
    [[31, 16, 0], [19, 22, 16], [52, 45, 32]].forEach(q => {
      const t = (f + q[2]) % 48;
      if (t < 12) sparkle(q[0], q[1], t < 3 || t > 8 ? 1 : 3, "E", "W");
    });
    if (heat > 0.6) for (let k = 0; k < 5; k++) {
      const t = (f + k * 9) % 24;
      glint(13 + k * 10 + Math.round(Math.sin(t * 0.5)), 12 - Math.floor(t / 3) + (k % 2) * 3, t < 12 ? "Y" : "V");
    }
  }

  const canvas = document.createElement("canvas");
  const D = S + PAD * 2;
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.75 * Math.sqrt(1 - q));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, ramp) {
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 1 - 0.55 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1) + 0.05);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = x - x0 - t * dx, ny = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (nx * nx + ny * ny > r * r) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 0.55 - 0.3 * nx / r - 0.42 * ny / r);
    });
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
        r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + rx * Math.cos(a), cy + ry * Math.sin(a), c);
    }
  }
  function box(x, y, w, h, ramp, round) {
    const n = ramp.length, cut = round === undefined ? 1 : round;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const l = i - x, r = x + w - 1 - i, t = j - y, b = y + h - 1 - j;
      if (Math.min(l, r) + Math.min(t, b) < cut) return null;
      if (n === 1) return ramp;
      let k = n - 2;
      if (t === 0 || l === 1) k = n - 1;
      if (r <= 2 || b <= 1) k = n - 3;
      if (r === 0 || b === 0) k = 0;
      return ramp[k < 0 ? 0 : k];
    });
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に濃い線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    const col = edge || "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) ||
          (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = col;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (x, y, c) => {
      const o = (y * D + x) * 4, col = rgb[c];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    };
    for (let Y = 1; Y < D - 1; Y++) {
      for (let X = 1; X < D - 1; X++) {
        const x = X - PAD, y = Y - PAD;
        let c = get(x, y);
        if (!c && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) c = "K";
        if (c) put(X, Y, c);
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) put(x, y, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tamahagane_16bit;
},
function(){
const glass_shatter_16bit = (() => {
  const S = 68, N = 48, PAD = 3;

  function scene(f, ph) {
    const t = f / N;
    let d = 0;
    if (t > 0.1 && t <= 0.5) d = 1 - Math.pow(1 - (t - 0.1) / 0.4, 3);
    else if (t > 0.5 && t <= 0.65) d = 1;
    else if (t > 0.65 && t < 0.95) d = (1 + Math.cos((t - 0.65) / 0.3 * Math.PI)) / 2;
    const cx = 34, cy = 34;
    const angs = [0, 0.55, 1.35, 1.95, 2.7, 3.45, 4.0, 4.85, 5.45, TAU];
    const radii = [28, 25, 29, 24, 28, 26, 29, 25, 27, 28];
    const P = (k, r) => [cx + Math.cos(angs[k]) * r, cy + Math.sin(angs[k]) * r];
    for (let k = 0; k < 9; k++) {
      const mid = (angs[k] + angs[k + 1]) / 2;
      const m0 = 11 + (k * 5) % 6, m1 = 11 + ((k + 1) % 9 * 5) % 6;
      const pieces = [
        [[[cx, cy], P(k, m0), P(k + 1, m1)], m0 * 0.6, 1],
        [[P(k, m0), P(k, radii[k]), [cx + Math.cos(mid) * (radii[k] + 2), cy + Math.sin(mid) * (radii[k] + 2)], P(k + 1, radii[(k + 1) % 9]), P(k + 1, m1)], 20, -1]
      ];
      pieces.forEach((q, j) => {
        const dist = d * (j ? 4 + (k % 3) : 6 + (k % 2) * 3);
        const gx = cx + Math.cos(mid) * q[1], gy = cy + Math.sin(mid) * q[1];
        const spin = d * q[2] * (0.35 + (k % 3) * 0.2);
        const pts = q[0].map(p => {
          const s = 1 - d * (j ? 0.3 : 0.15);
          const r = rot(gx + (p[0] - gx) * s, gy + (p[1] - gy) * s, gx, gy, spin);
          return [r[0] + Math.cos(mid) * dist, r[1] + Math.sin(mid) * dist];
        });
        const ramp = ["DDEEJ", "CDDEE", "DEEJW"][(k + j) % 3];
        part(() => poly(pts, ramp), d > 0.05 ? "B" : "W");
        const a = pts[0], b = pts[1], c = pts[2];
        const mx = (a[0] + b[0] + c[0]) / 3, my = (a[1] + b[1] + c[1]) / 3;
        if ((k + j + Math.floor(f / 3)) % 4 === 0) { line(mx - 2, my + 2, mx + 2, my - 2, "W"); px(mx - 1, my + 3, "W"); }
        else line(mx - 1, my + 1, mx + 1, my - 1, "J");
      });
    }
    // 放射状のひび
    for (let k = 0; k < 9; k++) {
      const r = radii[k] * (1 - d * 0.75);
      const mid = P(k, r * 0.55);
      const x = mid[0] + Math.sin(angs[k]) * 2, y = mid[1] - Math.cos(angs[k]) * 2;
      line(cx, cy, x, y, "W");
      line(x, y, P(k, r)[0], P(k, r)[1], "W");
    }
    const flash = f % 24;
    ell(cx, cy, 3.2, 3.2, "W");
    sparkle(cx, cy, d < 0.3 ? 7 : flash < 12 ? 4 : 3, "J", "W");
    if (d > 0.3) for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.3, r = 6 + d * (8 + (k * 7) % 17);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if ((k + f) % 5 === 0) sparkle(x, y, 1, "E", "W");
      else glint(x, y, "J");
    }
  }

  const canvas = document.createElement("canvas");
  const D = S + PAD * 2;
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.75 * Math.sqrt(1 - q));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, ramp) {
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 1 - 0.55 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1) + 0.05);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = x - x0 - t * dx, ny = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (nx * nx + ny * ny > r * r) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 0.55 - 0.3 * nx / r - 0.42 * ny / r);
    });
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
        r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + rx * Math.cos(a), cy + ry * Math.sin(a), c);
    }
  }
  function box(x, y, w, h, ramp, round) {
    const n = ramp.length, cut = round === undefined ? 1 : round;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const l = i - x, r = x + w - 1 - i, t = j - y, b = y + h - 1 - j;
      if (Math.min(l, r) + Math.min(t, b) < cut) return null;
      if (n === 1) return ramp;
      let k = n - 2;
      if (t === 0 || l === 1) k = n - 1;
      if (r <= 2 || b <= 1) k = n - 3;
      if (r === 0 || b === 0) k = 0;
      return ramp[k < 0 ? 0 : k];
    });
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に濃い線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    const col = edge || "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) ||
          (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = col;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (x, y, c) => {
      const o = (y * D + x) * 4, col = rgb[c];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    };
    for (let Y = 1; Y < D - 1; Y++) {
      for (let X = 1; X < D - 1; X++) {
        const x = X - PAD, y = Y - PAD;
        let c = get(x, y);
        if (!c && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) c = "K";
        if (c) put(X, Y, c);
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) put(x, y, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return glass_shatter_16bit;
},
function(){
const vintage_classic_car_16bit = (() => {
  const S = 72, N = 48, PAD = 2;

  function wheel(x, y, spin) {
    part(() => ell(x, y, 9.5, 9.5, "5567"));
    part(() => ell(x, y, 6, 6, "uvW"), "5");
    ell(x, y, 4.6, 4.6, "F");
    for (let k = 0; k < 6; k++) {
      const a = spin + k * TAU / 6;
      line(x, y, x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, "I");
    }
    ell(x, y, 2, 2, "HJW");
  }
  function scene(f, ph) {
    const j = f % 4 < 2 ? 0 : 1;
    // 排気
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const x = 61 + t * 0.2, y = 51 - t * 0.55, r = 1.4 + t / 9;
      if (t < 20) part(() => ell(x, y, r, r, "HIJv"), "G");
      else glint(x, y, "I");
    }
    // 幌
    part(() => poly([[33, 17 + j], [37, 13 + j], [56, 13 + j], [61, 18 + j], [62, 36 + j], [52, 36 + j], [50, 20 + j], [34, 20 + j]], "QRXT"));
    [42, 49].forEach(x => line(x, 14 + j, x + 1, 19 + j, "Q"));
    line(55, 16 + j, 60, 33 + j, "Q");
    // 風防
    part(() => { box(31, 19 + j, 3, 15, "mnop", 0); box(46, 19 + j, 2, 15, "mno", 0); });
    line(36, 30 + j, 41, 21 + j, "E"); line(40, 31 + j, 44, 24 + j, "D");
    // 座席
    part(() => box(48, 27 + j, 8, 9, "PQR", 3));
    // 車体
    part(() => poly([[11, 34 + j], [16, 31 + j], [32, 30 + j], [34, 33 + j], [62, 33 + j], [65, 38 + j], [64, 47 + j], [14, 47 + j]], "fgghh"));
    part(() => box(12, 31 + j, 21, 14, "fghij", 4));
    for (let x = 20; x < 30; x += 3) line(x, 35 + j, x, 40 + j, "f");
    line(34, 37 + j, 63, 37 + j, "o");
    part(() => box(35, 39 + j, 15, 8, "fgh", 1));
    box(45, 41 + j, 3, 2, "p", 0);
    // ラジエーター
    part(() => box(8, 31 + j, 6, 16, "GHIJW", 2));
    for (let y = 34; y < 45; y += 2) line(9, y + j, 12, y + j, "G");
    part(() => ell(11, 29 + j, 1.8, 1.8, "nop"));
    wheel(19, 53, -ph * 4);
    wheel(53, 53, -ph * 4);
    // 泥除けと踏み板
    [19, 53].forEach(x => {
      part(() => {
        area(x - 14, 38, x + 14, 55, (i, k) => {
          const q = Math.hypot(i - x, k - 53 - j);
          if (k > 52 + j || q > 13.6 || q < 10) return null;
          return pick("fghij", 0.62 - (i - x) / 40 - (k - 43) / 22 + (q > 12.6 ? 0.2 : 0));
        });
      });
    });
    part(() => box(29, 50 + j, 15, 4, "567H", 0));
    // 前照灯
    part(() => seg(10, 39 + j, 13, 39 + j, 1.5, 1.5, "GH"));
    part(() => ell(9, 37 + j, 4.6, 4.6, "mnop"));
    ell(8.5, 37 + j, 2.8, 2.8, "pvW");
    if (f % 24 < 12) { glint(3, 37 + j, "p"); glint(3, 33 + j, "p"); glint(3, 41 + j, "p"); glint(2, 37 + j, "p"); }
    const t = f % 48;
    if (t < 9) sparkle(16 + t * 4, 34 + j, t < 3 || t > 5 ? 1 : 2, "j", "W");
  }

  const canvas = document.createElement("canvas");
  const D = S + PAD * 2;
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.75 * Math.sqrt(1 - q));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, ramp) {
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 1 - 0.55 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1) + 0.05);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = x - x0 - t * dx, ny = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (nx * nx + ny * ny > r * r) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 0.55 - 0.3 * nx / r - 0.42 * ny / r);
    });
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
        r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + rx * Math.cos(a), cy + ry * Math.sin(a), c);
    }
  }
  function box(x, y, w, h, ramp, round) {
    const n = ramp.length, cut = round === undefined ? 1 : round;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const l = i - x, r = x + w - 1 - i, t = j - y, b = y + h - 1 - j;
      if (Math.min(l, r) + Math.min(t, b) < cut) return null;
      if (n === 1) return ramp;
      let k = n - 2;
      if (t === 0 || l === 1) k = n - 1;
      if (r <= 2 || b <= 1) k = n - 3;
      if (r === 0 || b === 0) k = 0;
      return ramp[k < 0 ? 0 : k];
    });
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に濃い線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    const col = edge || "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) ||
          (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = col;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (x, y, c) => {
      const o = (y * D + x) * 4, col = rgb[c];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    };
    for (let Y = 1; Y < D - 1; Y++) {
      for (let X = 1; X < D - 1; X++) {
        const x = X - PAD, y = Y - PAD;
        let c = get(x, y);
        if (!c && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) c = "K";
        if (c) put(X, Y, c);
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) put(x, y, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return vintage_classic_car_16bit;
},
function(){
const evolution_button_16bit = (() => {
  const S = 68, N = 48, PAD = 3;

  function scene(f, ph) {
    const pulse = Math.sin(ph * 4);
    const cx = 34, cy = 34;
    const rainbow = ["d", "Y", "o", "i", "3", "D", "C", "N", "x"];
    const light = ["e", "Z", "p", "j", "4", "E", "D", "O", "y"];
    const R = 27 + (pulse > 0.5 ? 1 : 0);
    part(() => area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const q = Math.hypot(x - cx, y - cy);
      if (q > R) return null;
      const a = (Math.atan2(y - cy, x - cx) / TAU + 1 - f / N * 2) % 1;
      const k = Math.floor(a * 9) % 9;
      return q > R - 2.5 && x + y < cx + cy ? light[k] : rainbow[k];
    }));
    part(() => ell(cx, cy, 22, 22, "mnoop"));
    part(() => ell(cx, cy, 19, 19, "LLMMNNO"), "m");
    // 螺旋
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 0; i < 60; i++) {
        const q = 3 + i * 0.27;
        const a = arm * TAU / 3 + i * 0.075 - ph * 2;
        const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q;
        px(x, y, i > 40 ? "x" : i > 20 ? "O" : "E");
        if (i < 40) px(x + 1, y, i > 20 ? "N" : "D");
      }
    }
    if (pulse > 0) ell(cx, cy, 5 + pulse * 4, 5 + pulse * 4, "OzW");
    // 上向き三重矢印
    const lift = f % 12;
    [0, 1, 2].forEach(k => {
      const y = 19 + k * 9 - (lift < 6 ? Math.floor(lift / 2) : 0) + 2;
      const w = 7 + k * 2;
      const lit = Math.floor(f / 4) % 3 === 2 - k;
      part(() => poly([[cx, y], [cx + w + 1, y + 7], [cx + w - 2, y + 10], [cx, y + 5], [cx - w + 2, y + 10], [cx - w - 1, y + 7]], lit ? "pvWW" : "noppv"), "U");
    });
    arc(cx, cy, 17, 17, 3.5, 4.3, "z");
    arc(cx, cy, 16, 16, 3.7, 4.1, "W");
    // 弾ける光
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 5) % 16) / 16;
      const a = k * TAU / 8 + 0.4;
      const q = 27 + t * 9;
      const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q;
      if (x > 2 && x < 65 && y > 2 && y < 65) sparkle(x, y, t < 0.5 ? 2 : 0, light[k], "W");
    }
  }

  const canvas = document.createElement("canvas");
  const D = S + PAD * 2;
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.75 * Math.sqrt(1 - q));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, ramp) {
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 1 - 0.55 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1) + 0.05);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = x - x0 - t * dx, ny = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (nx * nx + ny * ny > r * r) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 0.55 - 0.3 * nx / r - 0.42 * ny / r);
    });
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
        r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + rx * Math.cos(a), cy + ry * Math.sin(a), c);
    }
  }
  function box(x, y, w, h, ramp, round) {
    const n = ramp.length, cut = round === undefined ? 1 : round;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const l = i - x, r = x + w - 1 - i, t = j - y, b = y + h - 1 - j;
      if (Math.min(l, r) + Math.min(t, b) < cut) return null;
      if (n === 1) return ramp;
      let k = n - 2;
      if (t === 0 || l === 1) k = n - 1;
      if (r <= 2 || b <= 1) k = n - 3;
      if (r === 0 || b === 0) k = 0;
      return ramp[k < 0 ? 0 : k];
    });
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に濃い線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    const col = edge || "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) ||
          (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = col;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (x, y, c) => {
      const o = (y * D + x) * 4, col = rgb[c];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    };
    for (let Y = 1; Y < D - 1; Y++) {
      for (let X = 1; X < D - 1; X++) {
        const x = X - PAD, y = Y - PAD;
        let c = get(x, y);
        if (!c && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) c = "K";
        if (c) put(X, Y, c);
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) put(x, y, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return evolution_button_16bit;
},
function(){
const white_mausoleum_16bit = (() => {
  const S = 72, N = 48, PAD = 2;

  function scene(f, ph) {
    const marble = "HIJWW";
    function tower(x, top) {
      part(() => box(x - 2, top + 6, 5, 40 - top - 6, marble, 0));
      [top + 16, top + 26].forEach(y => { if (y < 36) part(() => box(x - 3, y, 7, 2, "HIJ", 0)); });
      part(() => box(x - 3, top + 5, 7, 2, "HIJ", 0));
      part(() => ell(x, top + 3, 2.6, 3, marble));
      px(x, top - 1, "o"); px(x, top, "n");
    }
    tower(15, 16); tower(57, 16);
    // 丸屋根
    part(() => {
      const w = [0.5, 1, 1.5, 3, 5.5, 8, 10, 11.5, 12.5, 13, 13, 12.5, 11.5, 10, 8.5, 8];
      area(22, 5, 50, 21, (x, y) => {
        const h = w[y - 5];
        if (h === undefined || Math.abs(x - 36) > h) return null;
        const n = (x - 36) / h;
        return pick("HIIJJWW", 0.68 - n * 0.42 - Math.max(0, y - 17) * 0.07);
      });
    });
    part(() => box(28, 20, 17, 5, "HIJW", 0));
    line(36, 1, 36, 5, "n"); ell(36, 3, 1.4, 1.4, "op");
    arc(36, 15, 8, 8, 3.4, 4.2, "W");
    [[23, 21], [49, 21]].forEach(q => {
      part(() => ell(q[0], q[1], 4, 4.4, marble));
      part(() => box(q[0] - 3, q[1] + 2, 7, 3, "HIJ", 0));
      px(q[0], q[1] - 6, "o"); px(q[0], q[1] - 5, "n");
    });
    // 本堂
    part(() => box(20, 24, 33, 16, "HIJW", 0));
    part(() => box(28, 23, 17, 17, "IJWW", 0));
    const arch = (x, y, w, h) => {
      part(() => { ell(x, y + w, w, w, "F"); box(x - w, y + w, w * 2 + 1, h - w, "F", 0); }, "H");
      ell(x, y + w + 1, w - 1, w - 1, "A");
      box(x - w + 1, y + w + 1, w * 2 - 1, h - w - 1, "A", 0);
      px(x, y - 1, "H");
    };
    arch(36, 26, 5, 14);
    px(36, 34, "o"); px(36, 35, "n"); line(35, 39, 37, 39, "n");
    [24, 48].forEach(x => { arch(x, 26, 2, 6); arch(x, 33, 2, 6); });
    line(29, 24, 43, 24, "o");
    tower(7, 11); tower(65, 11);
    // 基壇
    part(() => box(4, 40, 65, 5, "HIJW", 0));
    for (let x = 8; x < 66; x += 6) box(x, 42, 2, 2, "H", 0);
    // 水路と揺れる映り込み
    const src = g.slice();
    const tint = { H: "B", I: "C", J: "D", W: "E", F: "A", A: "A", K: "A", o: "3", p: "4", n: "2" };
    part(() => box(4, 46, 65, 22, "B", 2), "1");
    area(5, 47, 67, 66, (x, y) => {
      if (get(x, y) !== "B") return null;
      const sy = 45 - (y - 46) * 2 + (y > 62 ? 3 : 0);
      const off = Math.round(Math.sin(y * 0.85 + ph * 3) * (0.5 + (y - 46) / 14));
      const sx = x + off;
      const c = sy >= 0 && sx >= 0 && sx < S ? src[sy * S + sx] : "";
      if ((y + Math.floor(f / 4)) % 5 === 0 && c) return "B";
      return c ? tint[c] || "B" : y > 61 ? "A" : "B";
    });
    [[10, 50], [55, 54], [24, 59], [47, 64], [62, 61]].forEach((q, k) => {
      const x = q[0] + Math.round(2.5 * Math.sin(ph * 2 + k));
      line(x - 2, q[1], x + 2, q[1], "D"); px(x, q[1], "E");
    });
    [[20, 8], [53, 6]].forEach((q, k) => {
      const t = (f + k * 24) % 48;
      if (t < 12) sparkle(q[0], q[1], t < 3 || t > 8 ? 1 : 2, "p", "W");
    });
  }

  const canvas = document.createElement("canvas");
  const D = S + PAD * 2;
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.75 * Math.sqrt(1 - q));
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, ramp) {
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), f = Math.max(...ys);
    area(a, b, e, f, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 1 - 0.55 * (x - a) / (e - a + 1) - 0.55 * (y - b) / (f - b + 1) + 0.05);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = x - x0 - t * dx, ny = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (nx * nx + ny * ny > r * r) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, 0.55 - 0.3 * nx / r - 0.42 * ny / r);
    });
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
        r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + rx * Math.cos(a), cy + ry * Math.sin(a), c);
    }
  }
  function box(x, y, w, h, ramp, round) {
    const n = ramp.length, cut = round === undefined ? 1 : round;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const l = i - x, r = x + w - 1 - i, t = j - y, b = y + h - 1 - j;
      if (Math.min(l, r) + Math.min(t, b) < cut) return null;
      if (n === 1) return ramp;
      let k = n - 2;
      if (t === 0 || l === 1) k = n - 1;
      if (r <= 2 || b <= 1) k = n - 3;
      if (r === 0 || b === 0) k = 0;
      return ramp[k < 0 ? 0 : k];
    });
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 重なる部品の境目に濃い線を入れて描く
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    const col = edge || "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (g[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) ||
          (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) g[i] = col;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (x, y, c) => {
      const o = (y * D + x) * 4, col = rgb[c];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    };
    for (let Y = 1; Y < D - 1; Y++) {
      for (let X = 1; X < D - 1; X++) {
        const x = X - PAD, y = Y - PAD;
        let c = get(x, y);
        if (!c && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) c = "K";
        if (c) put(X, Y, c);
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) put(x, y, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return white_mausoleum_16bit;
},
function(){
const peony_botan_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph);
    const cx = 33, cy = 31;
    function leaf(x, y, a, len) {
      part(() => {
        const c = Math.cos(a), s = Math.sin(a), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v];
        poly([pt(0, 0), pt(len * 0.25, -6), pt(len * 0.4, -4), pt(len * 0.55, -8), pt(len * 0.68, -4), pt(len, 0),
          pt(len * 0.68, 4), pt(len * 0.55, 8), pt(len * 0.4, 4), pt(len * 0.25, 6)],
          (lx, ly) => (lx - x) * -s + (ly - y) * c < 0 ? "F" : "E");
        seg(x, y, x + c * len * 0.85, y + s * len * 0.85, 0.6, 0.4, "D");
        seg(x + c * len * 0.4, y + s * len * 0.4, pt(len * 0.55, -5)[0], pt(len * 0.55, -5)[1], 0.4, 0.3, "D");
        seg(x + c * len * 0.4, y + s * len * 0.4, pt(len * 0.55, 5)[0], pt(len * 0.55, 5)[1], 0.4, 0.3, "D");
      });
    }
    leaf(28, 46, 2.55, 24);
    leaf(40, 46, 0.6, 24);
    leaf(34, 46, 1.6, 17);
    function petal(a, len, wid, ramp, base) {
      part(() => {
        const c = Math.cos(a), s = Math.sin(a);
        const pts = [[cx - s * 3, cy + c * 3 * 0.86]];
        const tip = [-1, -0.75, -0.45, -0.15, 0.15, 0.45, 0.75, 1];
        tip.forEach((v, i) => {
          const u = len * (1 - 0.24 * v * v) - (i % 2 ? 1.8 : 0);
          pts.push([cx + c * u - s * wid * v, cy + (s * u + c * wid * v) * 0.86]);
        });
        pts.push([cx + s * 3, cy - c * 3 * 0.86]);
        poly(pts, (lx, ly) => {
          const d = Math.hypot(lx - cx, (ly - cy) / 0.86) / len;
          const side = (-(lx - cx) * s + (ly - cy) / 0.86 * c) / wid;
          const k = (d - base) * 1.7 - (ly - cy) / 110 - Math.abs(side) * 0.1;
          return pick(ramp, k);
        });
        seg(cx + c * len * 0.45, cy + s * len * 0.4, cx + c * len * 0.72, cy + s * len * 0.62, 0.5, 0.4, ramp[1]);
      }, "N");
    }
    const o = open * 2;
    for (let i = 0; i < 7; i++) petal(i * TAU / 7 - 1.57, 23 + o, 12.5, "OPPQRR", 0.35);
    for (let i = 0; i < 6; i++) petal(i * TAU / 6 - 1.1, 15.5 + o, 9.5, "NOPPQR", 0.3);
    for (let i = 0; i < 5; i++) petal(i * TAU / 5 - 1.57, 9 + o * 0.8, 6.5, "NOPQQ", 0.2);
    ell(cx, cy, 5.5 + open, 4.5 + open * 0.6, "NNOO");
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + 0.3, rr = 3 + open * 1.5;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.8;
      seg(cx, cy, x, y, 0.4, 0.4, "o");
      rect(Math.round(x), Math.round(y), 2, 2, i % 2 ? "p" : "q");
    }
    rect(cx - 1, cy - 1, 3, 3, "p");
    dot(cx, cy - 1, "q");
    const near = Math.max(0, Math.sin(ph));
    const bx = Math.round(56 - near * 8), by = Math.round(10 + near * 6 + Math.sin(ph * 4));
    const w = t % 6 < 3 ? 1 : 0.5;
    part(() => {
      ell(bx - 4 * w, by - 2, 4 * w, 3.6, "TTU");
      ell(bx + 4 * w, by - 2, 4 * w, 3.6, "TTU");
      ell(bx - 3 * w, by + 2.5, 2.8 * w, 2.6, "STT");
      ell(bx + 3 * w, by + 2.5, 2.8 * w, 2.6, "STT");
      seg(bx, by - 3, bx, by + 4, 0.8, 0.8, "S");
    });
    for (const sx of [-1, 1]) { glint(bx + sx * Math.round(4 * w), by - 3, "X"); glint(bx + sx * Math.round(3 * w), by + 2, "V"); }
    glint(bx - 1, by - 5, "S"); glint(bx + 1, by - 5, "S"); glint(bx - 2, by - 6, "S"); glint(bx + 2, by - 6, "S");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return peony_botan_16bit;
},
function(){
const katar_dagger_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const thrust = t < 8 ? t / 8 : t < 16 ? 1 : t < 26 ? 1 - (t - 16) / 10 : t < 30 ? -0.4 : t < 40 ? -0.4 + (t - 30) * 0.04 : 0;
    const d = Math.round(thrust * 2);
    xf(Math.PI / 4, 34, 34, d, -d);
    part(() => {
      for (const x of [23, 43]) {
        rect(x, 36, 3, 25, x < 34 ? "4" : "3");
        rect(x + 1, 36, 1, 25, x < 34 ? "5" : "4");
        ell(x + 1, 60, 2.6, 2.6, "mnopq");
        for (let y = 40; y < 60; y += 6) rect(x, y, 3, 2, "o");
      }
    });
    part(() => {
      for (const y of [46, 54]) {
        rect(26, y, 17, 4, "c");
        rect(26, y, 17, 1, "e");
        rect(26, y + 3, 17, 1, "a");
        for (let x = 28; x < 42; x += 4) seg(x, y, x + 2, y + 3, 0.5, 0.5, "b");
        rect(26, y, 2, 4, "o"); rect(41, y, 2, 4, "n");
      }
    });
    part(() => {
      poly([[34, 3], [38, 10], [42, 20], [46, 33], [22, 33], [26, 20], [30, 10]], lx => lx < 34 ? "5" : "4");
      poly([[34, 4], [37, 13], [41, 30], [34, 28], [27, 30], [31, 13]], lx => lx < 34 ? "4" : "3");
      seg(34, 3, 34, 28, 0.6, 0.6, "W");
      seg(35, 6, 35, 28, 0.4, 0.4, "2");
      curve([34, 29], [27, 24], [31, 17], 0.7, 0.6, "o");
      curve([34, 29], [41, 24], [37, 17], 0.7, 0.6, "n");
      ell(34, 22, 2, 3, "nopq");
      dot(31, 17, "q"); dot(37, 17, "p");
    });
    part(() => {
      poly([[21, 32], [47, 32], [46, 39], [22, 39]], (lx, ly) => ly < 34 ? "q" : ly < 37 ? "o" : "n");
      for (const x of [26, 30, 38, 42]) { dot(x, 35, "m"); dot(x, 34, "q"); dot(x + 1, 36, "p"); }
      ell(34, 35.5, 3, 3, "abcde");
    });
    xf();
    const tx = 34 + Math.round(31 * 0.707) + d, ty = 34 - Math.round(31 * 0.707) - d;
    if (t >= 7 && t < 17) sparkle(tx - 1, ty + 2, t < 9 || t > 14 ? 3 : 6, "p");
    if (t >= 6 && t < 12) {
      for (let k = 0; k < 6; k++) { glint(tx - 14 - k, ty + 1 + k, "M"); glint(tx - 4 - k, ty + 17 + k, "M"); }
    }
    if (t >= 30 && t < 36) sparkle(30 + d, 30 - d, 2, "q");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return katar_dagger_16bit;
},
function(){
const tomi_winnower_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    part(() => {
      for (const x of [13, 29, 44]) {
        rect(x, 44, 4, 17, "t"); rect(x, 44, 1, 17, "u"); rect(x + 3, 44, 1, 17, "s");
      }
      rect(15, 56, 31, 3, "s"); rect(15, 56, 31, 1, "t");
    });
    part(() => {
      rect(20, 26, 30, 22, "u");
      for (let x = 26; x < 50; x += 6) rect(x, 26, 1, 22, "t");
      rect(20, 26, 30, 2, "v"); rect(20, 45, 30, 3, "s");
      rect(46, 30, 4, 13, "r");
    });
    part(() => {
      poly([[19, 6], [49, 6], [42, 25], [30, 25]], (lx, ly) => lx < 27 + (ly - 6) * 0.3 ? "v" : lx > 43 - (ly - 6) * 0.3 ? "t" : "u");
      rect(19, 6, 31, 3, "v"); rect(21, 8, 27, 2, "r");
      for (let i = 0; i < 16; i++) dot(23 + i * 1.5, 8 + (i % 2), i % 3 ? "o" : "p");
      seg(31, 12, 33, 23, 0.4, 0.4, "t"); seg(39, 11, 37, 23, 0.4, 0.4, "t");
    });
    part(() => {
      ell(20, 36, 15, 15, "stuv");
      ell(20, 36, 12, 12, "sttu");
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.39;
        seg(20, 36, 20 + Math.cos(a) * 11.5, 36 + Math.sin(a) * 11.5, 0.5, 0.5, "s");
      }
      ell(20, 36, 4, 4, "12345");
    });
    const a = ph * 2 - 1.2;
    const hx = 20 + Math.cos(a) * 8, hy = 36 + Math.sin(a) * 8;
    part(() => {
      seg(20, 36, hx, hy, 1.4, 1.4, "2");
      ell(hx, hy, 2.8, 2.8, "abcde");
    });
    ell(20, 36, 1.5, 1.5, "5");
    part(() => {
      poly([[32, 47], [40, 47], [39, 52], [34, 53]], (lx, ly) => ly < 49 ? "t" : "s");
    });
    part(() => {
      ell(37, 60, 8, 3.5, "nopqw");
    });
    for (let i = 0; i < 5; i++) {
      const u = (t + i * 10 / 5 * 1) % 12 / 12;
      const y = 53 + u * 5, x = 36 + (i % 3) - 1 + u * 1.5;
      glint(x, y, "w"); glint(x, y + 1, "p");
    }
    for (let i = 0; i < 16; i++) {
      const u = ((t * 2 + i * 6) % 48) / 48;
      const x = 51 + u * 11, y = 31 + (i * 5) % 11 + Math.sin(u * 6 + i) * 2 - u * 8 + u * u * 14;
      glint(x, y, i % 3 ? "p" : "v");
      if (i % 2) glint(x + 1, y, "n");
      if (i % 4 === 0) glint(x, y - 1, "q");
    }
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return tomi_winnower_16bit;
},
function(){
const seat_selection_map_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    part(() => {
      rect(9, 5, 50, 56, "5");
      rect(8, 6, 52, 54, "5");
      rect(8, 56, 52, 4, "4");
    });
    for (let x = 13; x <= 55; x++) {
      const k = (x - 34) / 21;
      const y = Math.round(9 + k * k * 6);
      rect(x, y, 1, 4, "U"); dot(x, y, "X"); dot(x, y + 3, "T");
    }
    const sel = t < 24 ? [3, 1] : [1, 2];
    const u = t % 24;
    const pos = (c, r) => [10 + c * 8 + (c > 2 ? 3 : 0), 18 + r * 9 + (c === 0 || c === 5 ? -2 : 0)];
    function seat(x, y, fill, hi, lo) {
      part(() => {
        rect(x + 1, y, 4, 1, hi); rect(x, y + 1, 6, 4, fill); rect(x, y + 1, 6, 1, hi); rect(x, y + 5, 6, 2, lo);
      }, "1");
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const [x, y] = pos(c, r);
        const taken = (c * 7 + r * 5) % 11 === 0 || (c === 4 && r === 3);
        if (taken && !(c === sel[0] && r === sel[1])) seat(x, y, "3", "4", "2");
        else seat(x, y, "L", "M", "J");
      }
    }
    const [sx, sy] = pos(sel[0], sel[1]);
    if (u >= 9) {
      const hop = u < 17 ? Math.round(Math.sin((u - 9) / 8 * Math.PI) * 4) : 0;
      part(() => {
        rect(sx, sy - hop - 1, 8, 9, "F"); rect(sx + 1, sy - hop - 2, 6, 1, "G");
        rect(sx, sy - hop - 1, 8, 1, "G"); rect(sx, sy - hop + 6, 8, 2, "E");
      });
      const y = sy - hop + 2;
      seg(sx + 1, y, sx + 3, y + 2, 0.7, 0.7, "W");
      seg(sx + 3, y + 2, sx + 6, y - 1, 0.7, 0.7, "W");
      if (u < 15) for (const [dx, dy] of [[-2, -4], [10, -3], [-3, 5], [4, -6]]) sparkle(sx + dx, sy + dy, 1, "p", "q");
    }
    const press = u < 6 ? Math.ceil((6 - u) / 2) : u < 14 ? 0 : Math.min(3, u - 13);
    const fx = sx + 4 + press, fy = sy + 5 + press;
    part(() => {
      seg(fx, fy, fx + 3, fy + 6, 2.2, 2.6, "A");
      ell(fx + 6, fy + 9, 5.5, 5, "xyzAB");
      seg(fx + 2, fy + 8, fx, fy + 6, 1.8, 1.8, "z");
      seg(fx + 6, fy + 5, fx + 7, fy + 8, 1.8, 1.8, "A");
      seg(fx + 9, fy + 7, fx + 9, fy + 9, 1.6, 1.6, "z");
      rect(fx, fy - 1, 2, 2, "B");
    });
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return seat_selection_map_16bit;
},
function(){
const jijimi_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const lift = Math.round((0.5 - 0.5 * Math.cos(ph + 2)) * 13);
    const cx = 33, cy = 41;
    part(() => {
      ell(cx, cy + 4, 28, 19, "3455");
      ell(cx, cy + 3, 25, 17, "4455W");
    });
    const A0 = -1.3, A1 = -0.3;
    function ang(lx, ly) { return Math.atan2((ly - cy) / 17, (lx - cx) / 24); }
    function cake(dy, inSlice) {
      const keep = (lx, ly) => { const a = ang(lx, ly); return (a > A0 && a < A1) === inSlice; };
      const rad = (lx, ly) => Math.hypot((lx - cx) / 24, (ly - cy + dy) / 16.5);
      part(() => {
        shape(cx - 26, cy - 20 - dy, cx + 26, cy + 22 - dy, (lx, ly) => {
          const a = Math.atan2((ly - cy + dy) / 17, (lx - cx) / 24);
          const wob = 1 + 0.035 * Math.sin(a * 11);
          const top = rad(lx, ly) <= wob && keep(lx, ly + dy);
          if (top) {
            const r = rad(lx, ly);
            if (r > 0.86) return (lx - cx + (ly - cy + dy) * 2) < 0 ? "h" : "g";
            const n = Math.sin(lx * 0.9) * Math.sin(ly * 1.1 + lx * 0.3);
            return n > 0.55 ? "h" : n < -0.6 ? "q" : lx - cx + ly - cy + dy < -8 ? "p" : "o";
          }
          for (let k = 1; k <= 3; k++) {
            if (rad(lx, ly - k) <= wob && keep(lx, ly - k + dy)) return k < 3 ? "g" : "f";
          }
          return null;
        });
        const bit = (x, y, x2, y2, r, col) => {
          if (keep((x + x2) / 2, (y + y2) / 2)) seg(x, y - dy, x2, y2 - dy, r, r, col);
        };
        bit(14, 37, 23, 33, 1.1, "E"); bit(17, 47, 25, 51, 1.1, "D"); bit(36, 49, 45, 46, 1.1, "E");
        bit(27, 28, 31, 36, 1.1, "F"); bit(45, 40, 52, 44, 1.1, "D"); bit(38, 28, 45, 31, 1.1, "E");
        bit(41, 34, 47, 29, 0.9, "F"); bit(22, 44, 30, 43, 0.9, "F");
        const chili = (x, y) => {
          if (!keep(x, y)) return;
          ell(x, y - dy, 2.6, 2, "bcde"); dot(x, y - dy, "q");
        };
        chili(19, 41); chili(34, 53); chili(47, 37); chili(39, 33);
        const shrimp = (x, y, f) => {
          if (!keep(x, y)) return;
          curve([x - 4 * f, y - dy + 2], [x - f, y - dy - 5], [x + 4 * f, y - dy], 2.4, 1.6, "e");
          curve([x - 3 * f, y - dy], [x - f, y - dy - 4], [x + 3 * f, y - dy - 1], 0.6, 0.6, "R");
          dot(x, y - dy - 3, "d"); dot(x - 2 * f, y - dy - 1, "d");
          seg(x + 4 * f, y - dy, x + 5 * f, y - dy + 3, 1.2, 0.6, "c");
        };
        shrimp(24, 39, 1); shrimp(37, 44, -1); shrimp(42, 32, 1);
        for (const a of [A1, 0.55, 1.5, 2.45, 3.45, A0]) {
          const ex = cx + Math.cos(a) * 22, ey = cy + Math.sin(a) * 15;
          if (!inSlice) seg(cx, cy - dy, ex, ey - dy, 0.5, 0.5, "g", "opqh");
        }
      });
    }
    cake(0, false);
    cake(lift, true);
    if (lift > 5) {
      for (let k = 0; k < 3; k++) {
        const x = 46 + k * 4, y = 20 - lift + (t + k * 3) % 8 + k * 2;
        glint(x, y, "4"); glint(x + 1, y - 1, "4"); glint(x, y - 2, "5");
      }
    }
    if (t % 24 < 8) sparkle(15, 34, t % 24 < 4 ? 1 : 2, "q");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return jijimi_16bit;
}
]);
