window.pixelBatch("4611-16bit",[
function(){
const pina_colada_16bit = (() => {
  const S = 68, N = 48, PAD = 2;

  function scene(f, ph) {
    // 台座と脚
    part(() => ell(31, 60, 14, 3.6, "HIJW"));
    part(() => box(29, 50, 5, 10, "HIJW", 0));
    part(() => ell(31, 51, 4, 2.4, "HIJ"));
    const half = y => {
      const k = [[20, 14], [25, 13], [30, 9.5], [34, 9], [39, 12], [44, 11], [49, 5]];
      for (let i = 0; i < k.length - 1; i++) {
        if (y <= k[i + 1][0]) {
          const t = (y - k[i][0]) / (k[i + 1][0] - k[i][0]);
          return k[i][1] + (k[i + 1][1] - k[i][1]) * (1 - Math.cos(t * Math.PI)) / 2;
        }
      }
      return 5;
    };
    // ストロー
    part(() => seg(33, 30, 36, 5, 1.8, 1.8, "abde"));
    for (let y = 8; y < 19; y += 4) line(35 - (y - 8) / 8, y, 37 - (y - 8) / 8, y - 1, "W");
    part(() => area(16, 20, 46, 49, (x, y) => {
      const h = half(y);
      if (y < 20 || y > 49 || Math.abs(x - 31) > h) return null;
      const n = (x - 31) / h;
      if (y < 23) return n > 0.8 ? "I" : "J";
      let v = 0.65 - n * 0.4;
      let c = pick("noZpv", v);
      if (y < 27) c = pick("tuvW", v + 0.2);
      return c;
    }));
    for (let x = 19; x <= 43; x++) {
      const y = 26 + Math.round(Math.sin(x * 0.8 + ph * 2));
      px(x, y, "v");
    }
    for (let y = 22; y < 47; y++) {
      const x = Math.round(31 - half(y) + 2);
      if (y % 17 < 13) px(x, y, "W");
    }
    [[36, 42, 0], [27, 45, 13], [33, 36, 25], [39, 38, 37]].forEach(b => {
      const t = (f + b[2]) % 48;
      px(b[0] + Math.round(Math.sin(t * 0.4)), b[1] - Math.floor(t / 4), "v");
    });
    part(() => ell(31, 20, 14.5, 2.4, "IJW"), "H");
    ell(31, 20, 12, 1.4, "v");
    // パイン
    part(() => poly([[7, 9], [25, 19], [15, 30]], "mnn"));
    part(() => poly([[9, 11], [25, 19], [15, 27]], "oopp"));
    [[13, 16], [16, 20], [19, 19], [14, 22], [12, 13]].forEach(q => px(q[0], q[1], "n"));
    part(() => { seg(8, 9, 6, 4, 1.6, 0.6, "ghij"); seg(8, 9, 12, 4, 1.6, 0.6, "ghij"); seg(8, 9, 4, 10, 1.4, 0.6, "ghij"); });
    // さくらんぼ
    part(() => ell(25, 17, 4, 4, "abcde"));
    px(23, 15, "W");
    line(26, 13, 28, 9, "g"); line(28, 9, 31, 8, "g");
    // 回る傘
    part(() => seg(42, 22, 51, 17, 0.8, 0.8, "XT"));
    const cx = 51, cy = 16;
    part(() => area(38, 6, 64, 20, (x, y) => {
      const nx = (x - cx) / 13, ny = (y - cy) / 10;
      if (ny > 0 && y > cy + 1 + Math.abs(Math.sin((x - cx) * 0.75 + ph * 3))) return null;
      if (nx * nx + ny * ny > 1) return null;
      const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.05, 1 - ny * ny)))));
      const s = Math.floor((lon + ph * 2) / (Math.PI / 4));
      const col = ["wxy", "noo", "234"][((s % 3) + 3) % 3];
      return pick(col, 0.6 - nx * 0.35 - ny * 0.5);
    }));
    part(() => ell(cx, 5.8, 1.6, 1.6, "abd"));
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
return pina_colada_16bit;
},
function(){
const pedestrian_overpass_16bit = (() => {
  const S = 68, N = 48, PAD = 4;

  function car(x, y, dir, ramp) {
    if (x < 8 || x > 59) return;
    part(() => {
      box(x - 7, y, 15, 6, ramp, 2);
      box(x - 4, y - 4, 9, 5, ramp, 2);
    });
    box(x - 2, y - 3, 5, 3, "E", 0);
    part(() => { ell(x - 4, y + 6, 2.2, 2.2, "567"); ell(x + 4, y + 6, 2.2, 2.2, "567"); });
    px(x + dir * 7, y + 2, "p"); px(x - dir * 7, y + 2, "d");
  }
  function scene(f, ph) {
    // 道路
    part(() => box(4, 52, 60, 11, "567", 2));
    for (let x = 7; x < 61; x += 1) if ((x + f) % 12 < 6) px(x, 57, "J");
    line(5, 53, 62, 53, "8");
    // 橋脚
    part(() => { box(21, 30, 5, 29, "12344", 0); box(42, 30, 5, 29, "12344", 0); });
    part(() => { box(19, 58, 9, 4, "GHIJ", 0); box(40, 58, 9, 4, "GHIJ", 0); });
    // 階段
    [-1, 1].forEach(s => {
      const X = x => s < 0 ? x : 67 - x;
      part(() => poly([[X(17), 24], [X(17), 32], [X(9), 60], [X(3), 60], [X(3), 54]], "2334"));
      for (let k = 0; k < 8; k++) {
        const x = 15 - k * 1.55, y = 29 + k * 3.8;
        line(X(x - 2), y, X(x + 1), y, "E");
        line(X(x - 2), y + 1, X(x + 1), y + 1, "1");
      }
      line(X(4), 45, X(16), 14, "E"); line(X(4), 46, X(16), 15, "2");
      for (let k = 0; k <= 4; k++) {
        const x = 4 + k * 3, y = 45 - k * 7.75;
        line(X(x), y, X(x), y + 10, k % 2 ? "3" : "4");
      }
    });
    // 車と光の尾
    const a = 70 - ((f * 2) % 96), b = -4 + ((f * 2 + 40) % 96);
    [[a, 46, -1, "abcde", "o", "p"], [b, 51, 1, "noZpp", "d", "e"]].forEach(q => {
      car(q[0], q[1], q[2], q[3].slice(0, 4));
      for (let k = 0; k < 20; k++) {
        const x = q[0] - q[2] * (9 + k);
        if (x > 4 && x < 63) {
          if (k < 14) { glint(x, q[1] + 2, k < 6 ? q[5] : q[4]); if (k < 8) glint(x, q[1] + 1, "W"); }
          if (k % 2 === 0) glint(x, q[1] + 4, q[4]);
        }
      }
    });
    // 橋げた
    part(() => box(15, 24, 38, 8, "12344", 0));
    line(16, 27, 51, 27, "E");
    for (let x = 19; x < 51; x += 6) { px(x, 29, "1"); px(x + 1, 29, "4"); }
    part(() => {
      box(15, 14, 38, 3, "234E", 0);
      for (let x = 17; x <= 51; x += 4) box(x, 16, 2, 8, "34", 0);
    });
    part(() => box(28, 18, 12, 6, "ABCD", 1));
    line(30, 21, 37, 21, "W"); px(36, 20, "W"); px(36, 22, "W");
    // 街灯
    [15, 52].forEach(x => {
      part(() => box(x, 8, 2, 7, "GH", 0));
      part(() => ell(x + 0.5, 7, 2.6, 2.6, "nop"));
      if (f % 24 < 12) { glint(x - 4, 7, "p"); glint(x + 5, 7, "p"); glint(x, 2, "p"); }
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
return pedestrian_overpass_16bit;
},
function(){
const hawaiian_lei_16bit = (() => {
  const S = 68, N = 48, PAD = 3;

  function flower(x, y, r, spin, yellow) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = spin + k * TAU / 5;
        ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.55, yellow ? "noopp" : "IJvWW");
      }
    }, yellow ? "m" : "H");
    for (let k = 0; k < 5; k++) {
      const a = spin + k * TAU / 5 + TAU / 10;
      line(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, yellow ? "n" : "I");
    }
    ell(x, y, r * 0.34, r * 0.34, yellow ? "UVY" : "nop");
    px(x, y, yellow ? "p" : "V");
  }
  function scene(f, ph) {
    const sway = Math.sin(ph);
    const items = [];
    for (let k = 0; k < 13; k++) {
      const a = k * TAU / 13 - Math.PI / 2;
      const low = (1 + Math.sin(a)) / 2;
      const x = 34 + Math.cos(a) * 22 + sway * 2.4 * low;
      const y = 33 + Math.sin(a) * 23 + Math.sin(ph * 2 + k) * 0.6;
      items.push([x, y, a, k, low]);
    }
    // 葉
    items.forEach(q => {
      const a = q[2] + TAU / 26;
      const x = 34 + Math.cos(a) * 22 + sway * 2.4 * (1 + Math.sin(a)) / 2;
      const y = 33 + Math.sin(a) * 23;
      [-1, 1].forEach(s => {
        const ex = x + Math.cos(a) * s * 7 - Math.sin(a) * 2, ey = y + Math.sin(a) * s * 7 + Math.cos(a) * 2;
        part(() => seg(x, y, ex, ey, 3, 1, "fghij"), "f");
        line(x, y, ex, ey, "g");
      });
    });
    items.sort((p, q) => p[1] - q[1]);
    items.forEach(q => flower(q[0], q[1], 6.2 + q[4] * 1.2, q[2] + q[3] + sway * 0.25, q[3] % 2 === 1));
    // こぼれる花びら
    [[24, 30, 0, "W"], [42, 26, 17, "p"], [34, 38, 32, "z"]].forEach(q => {
      const t = (f + q[2]) % 48;
      const x = Math.round(q[0] + 4 * Math.sin(t * 0.25)), y = Math.round(q[1] + t * 0.55);
      if (y > 50) return;
      part(() => ell(x, y, t % 12 < 6 ? 2.4 : 1.4, t % 12 < 6 ? 1.4 : 2.4, q[3] === "p" ? "opp" : "yzW"), "m");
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
return hawaiian_lei_16bit;
},
function(){
const learning_clock_16bit = (() => {
  const S = 68, N = 48, PAD = 2;

  function scene(f, ph) {
    const day = f < 24;
    part(() => { seg(18, 55, 11, 63, 3, 3, "BCDE"); seg(46, 55, 53, 63, 3, 3, "BCDE"); });
    // つまみ
    const ka = ph * 4;
    part(() => box(55, 29, 6, 9, "GHIJ", 0));
    part(() => ell(60, 33, 3.6, 8, "abcde"));
    for (let k = 0; k < 6; k++) {
      const a = ka + k * TAU / 6;
      if (Math.cos(a) > 0) line(58, 33 + Math.round(Math.sin(a) * 6), 62, 33 + Math.round(Math.sin(a) * 6), "a");
    }
    part(() => ell(32, 33, 27, 27, "mnooop"));
    part(() => ell(32, 33, 22, 22, "v"), "n");
    area(10, 11, 54, 55, (x, y) => {
      const d = Math.hypot(x - 32, y - 33);
      if (d > 22) return null;
      if (d > 20) return x + y > 68 ? "t" : "u";
      return day ? "E" : "B";
    });
    ell(32, 33, 14, 14, "v");
    // 太陽と月
    if (day) {
      const sx = 32, sy = 41;
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + ph;
        line(sx + Math.cos(a) * 4.5, sy + Math.sin(a) * 4.5, sx + Math.cos(a) * 5.8, sy + Math.sin(a) * 5.8, "V");
      }
      ell(sx, sy, 3.6, 3.6, "VYop");
    } else {
      ell(32, 41, 5.6, 5.6, "A");
      ell(32, 41, 4.4, 4.4, "nop");
      ell(34, 39.5, 3.6, 3.6, "A");
      [[25, 40], [39, 38], [38, 45], [27, 46]].forEach((q, k) => px(q[0], q[1], (f + k * 3) % 8 < 4 ? "p" : "A"));
    }
    // 時刻の目盛り
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12;
      const x = 32 + Math.sin(a) * 17, y = 33 - Math.cos(a) * 17;
      const col = ["d", "V", "n", "h", "2", "C", "B", "N", "w"][k % 9];
      if (k % 3 === 0) box(Math.round(x) - 1, Math.round(y) - 1, 3, 3, day ? col : "p", 0);
      else box(Math.round(x), Math.round(y), 2, 2, day ? col : "o", 0);
    }
    const ha = ph + 5.3, ma = ph * 2 + 1.1;
    part(() => {
      seg(32, 33, 32 + Math.sin(ha) * 10, 33 - Math.cos(ha) * 10, 2.4, 1.4, "bcde");
    });
    part(() => {
      seg(32, 33, 32 + Math.sin(ma) * 16, 33 - Math.cos(ma) * 16, 1.9, 0.9, "BCD");
    });
    part(() => ell(32, 33, 3, 3, "mnop"));
    px(31, 32, "W");
    // 枠のつや
    arc(32, 33, 25, 25, 3.5, 4.4, "p");
    [[11, 20], [50, 52]].forEach((q, k) => {
      const t = (f + k * 12) % 24;
      if (t < 9) sparkle(q[0], q[1], t < 3 || t > 5 ? 1 : 2, "p", "W");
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
return learning_clock_16bit;
},
function(){
const moon_earthrise_16bit = (() => {
  const S = 72, N = 48, PAD = 1;

  const ROCK = [];
  function scene(f, ph) {
    const inFrame = (x, y) => x >= 4 && x <= 67 && y >= 4 && y <= 67 &&
      Math.min(x - 4, 67 - x) + Math.min(y - 4, 67 - y) >= 4;
    area(4, 4, 67, 67, (x, y) => inFrame(x, y) ? (y < 22 ? "5" : y < 38 ? ((x + y) % 2 ? "5" : "6") : y < 48 ? "6" : "A") : null);
    // 星
    for (let k = 0; k < 42; k++) {
      const x = 6 + (k * 37 + 11) % 60, y = 6 + (k * 23 + 7) % 44;
      const t = (f + k * 7) % 24;
      if (t < 5) continue;
      px(x, y, k % 7 === 0 ? "p" : k % 3 === 0 ? "H" : "J");
      if (k % 9 === 0 && t > 10 && t < 18) { px(x - 1, y, "H"); px(x + 1, y, "H"); px(x, y - 1, "H"); px(x, y + 1, "H"); }
    }
    // 地球
    const cx = 39, cy = 31, R = 18;
    area(cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > R + 1.6) return null;
      if (d > R) return x + y < cx + cy + 4 ? "D" : "B";
      const nx = (x - cx) / R, ny = (y - cy) / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lit = -0.5 * nx - 0.45 * ny + 0.72 * nz;
      const lon = Math.atan2(nx, nz), lat = Math.asin(Math.max(-1, Math.min(1, ny)));
      const land = Math.sin(lon * 3.1 + 1) * Math.sin(lat * 4.2 + lon) + 0.5 * Math.sin(lon * 6 + lat * 7);
      const q = lon + ph;
      const cloud = Math.sin(q * 2 + lat * 7) + Math.sin(q * 5 - lat * 11) * 0.6 + Math.sin(q * 3 + lat * 3) * 0.3;
      if (cloud > 0.95) return pick("BHIJW", lit + 0.15);
      if (land > 0.45) return pick("fghij", lit);
      return pick("AABCCD", lit + 0.1);
    });
    // 月面
    const top = x => 50 + Math.round(3 * Math.sin(x * 0.11 + 0.6) + 1.3 * Math.sin(x * 0.37));
    area(4, 40, 67, 67, (x, y) => {
      if (!inFrame(x, y) || y < top(x)) return null;
      const d = y - top(x);
      if (d === 0) return "J";
      if (d < 3) return "I";
      const n = (x * 7 + y * 13) % 17;
      if (d < 8) return n === 0 ? "I" : n === 5 ? "G" : "H";
      return n === 0 ? "H" : n === 5 ? "F" : "G";
    });
    [[15, 58, 6, 2.6], [47, 61, 9, 3.4], [33, 55, 3, 1.4], [60, 55, 3.5, 1.6], [28, 64, 3, 1.4]].forEach(q => {
      ell(q[0], q[1] + 0.8, q[2] + 0.5, q[3] + 0.5, "J");
      ell(q[0], q[1], q[2], q[3], "F");
      ell(q[0] + 0.5, q[1] + 0.9, q[2] - 1.2, q[3] - 0.9, "G");
    });
    [[10, 52], [56, 62], [40, 58], [22, 62]].forEach(q => {
      px(q[0], q[1], "J"); px(q[0] + 1, q[1], "I"); px(q[0], q[1] + 1, "F"); px(q[0] + 1, q[1] + 1, "F");
    });
    const t = f % 48;
    if (t < 10) for (let k = 0; k < 6; k++) {
      const x = 14 + t * 2 - k, y = 8 + t - Math.floor(k / 2);
      glint(x, y, k === 0 ? "W" : k < 3 ? "E" : "C");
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
return moon_earthrise_16bit;
},
function(){
const diving_board_16bit = (() => {
  const S = 72, N = 48, PAD = 2;


  function diver(cx, cy, a, tuck, up) {
    const P = (x, y) => rot(cx + x * 1.2, cy + y * 1.2, cx, cy, a);
    const hd = P(0.6, -7.5), sh = P(0, -3.5), hip = P(0, 2);
    const knee = P(tuck * 5, 6 - tuck * 4), foot = P(tuck * 1, 10 - tuck * 5);
    const elb = P(up ? -3 : -2 + tuck * 5, up ? -8 : 0 + tuck * 1);
    const hand = P(up ? -2 : -1 + tuck * 6, up ? -12.5 : 4);
    part(() => chain([hip, knee, foot], 3, 1.8, "klqr"));
    part(() => seg(sh[0], sh[1], hip[0], hip[1], 4.2, 3.4, "abcde"));
    part(() => ell(hd[0], hd[1], 4.4, 4.4, "lqqr"));
    const cap = P(0.2, -9.6);
    part(() => ell(cap[0], cap[1], 4, 2.6, "BCDE"));
    const eye = P(2.4, -7);
    px(eye[0], eye[1], "K"); px(eye[0], eye[1] - 1, "K");
    part(() => chain([sh, elb, hand], 2.1, 1.5, "klqr"), "k");
  }
  function scene(f, ph) {
    // プール
    part(() => box(4, 56, 63, 10, "BCCD", 3));
    for (let x = 6; x < 65; x++) {
      const y = 57 + Math.round(Math.sin(x * 0.5 + ph * 3));
      px(x, y, "E");
      if ((x + Math.floor(f / 3)) % 11 < 4) px(x, 61, "D");
      if ((x + 5 - Math.floor(f / 4) + 48) % 13 < 3) px(x, 63, "B");
    }
    // 台
    part(() => { box(6, 32, 4, 25, "HIJW", 0); box(17, 32, 4, 25, "HIJW", 0); });
    for (let y = 37; y < 56; y += 6) { line(10, y, 16, y, "I"); line(10, y + 1, 16, y + 1, "G"); }
    part(() => box(4, 29, 23, 5, "HIJW", 1));
    part(() => { box(5, 20, 2, 10, "HI", 0); box(14, 20, 2, 10, "HI", 0); box(4, 19, 14, 2, "DE", 0); });
    let bend = 0;
    if (f < 12) bend = [0, 1, 2, 3, 1, -1, -2, 0, 2, 4, 2, -1][f];
    else if (f < 20) bend = Math.round(2 * Math.cos((f - 12) * 1.6) * (20 - f) / 8);
    part(() => chain([[18, 28], [31, 28 + bend * 0.4], [45, 28 + bend]], 1.8, 1.6, "UVYZ"));
    // 選手
    if (f < 12) {
      diver(39, 15 + Math.max(0, bend), 0, bend > 1 ? 0.3 : 0, f >= 7);
    } else if (f < 32) {
      const t = (f - 12) / 20;
      const x = 39 + 15 * Math.min(1, t * 2.2), y = 15 - 24 * t + 64 * t * t;
      const tuck = t > 0.18 && t < 0.72 ? 1 : t > 0.1 && t < 0.82 ? 0.5 : 0;
      diver(x, Math.max(15, y), t * Math.PI * 3, tuck, true);
    } else if (f >= 40) {
      const rise = Math.min(6, f - 39);
      part(() => ell(56, 60 - rise, 4.4, 4.4, "lqqr"));
      part(() => ell(56, 57.5 - rise, 4, 2.6, "BCDE"));
      px(54, 60 - rise, "K"); px(58, 60 - rise, "K");
      line(50, 61, 62, 61, "E");
    }
    if (f >= 31 && f < 44) {
      const t = f - 31;
      if (t < 6) part(() => ell(56, 56, 7 - t * 0.5, 5 - t * 0.7, "DEW"), "C");
      for (let k = 0; k < 16; k++) {
        const vx = (k - 7.5) * 0.14, vy = -2.8 + (k * 5 % 7) * 0.24;
        const x = 56 + vx * t * 0.8, y = 55 + vy * t + 0.24 * t * t;
        if (y < 57 && x < 65) { glint(x, y, k % 2 ? "W" : "E"); glint(x, y + 1, "D"); }
      }
      arc(56, 58, 4 + t * 0.4, 1 + t * 0.25, 0, TAU, t < 8 ? "W" : "E");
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
return diving_board_16bit;
},
function(){
const monolith_rock_16bit = (() => {
  const S = 72, N = 48, PAD = 2;

  function scene(f, ph) {
    const sun = Math.cos(ph);
    // 雲
    [[16, 14, 0], [52, 9, 3]].forEach(c => {
      const x = c[0] + Math.round(3 * Math.sin(ph + c[2]));
      part(() => { ell(x, c[1], 6, 3.4, "IJvW"); ell(x + 5, c[1] + 1, 4.6, 2.6, "IJvW"); ell(x - 5, c[1] + 1.4, 4, 2.2, "IJvW"); }, "H");
    });
    // 大地
    part(() => ell(36, 57, 30.5, 9, "UUVXT"), "P");
    const prof = [[7, 54], [9, 43], [13, 33], [19, 27], [26, 25], [33, 22], [41, 23], [48, 21], [55, 26], [60, 33], [63, 43], [65, 54]];
    const topAt = x => {
      for (let i = 0; i < prof.length - 1; i++) {
        if (x <= prof[i + 1][0]) return prof[i][1] + (prof[i + 1][1] - prof[i][1]) * (x - prof[i][0]) / (prof[i + 1][0] - prof[i][0]);
      }
      return 54;
    };
    // 影が動く岩
    part(() => area(7, 18, 65, 55, (x, y) => {
      const top = topAt(x);
      if (x < 7 || x > 65 || y < top || y > 54) return null;
      const nx = (x - 36) / 30, d = (y - top) / (55 - top);
      const groove = Math.sin(x * 0.85 + Math.sin(y * 0.13) * 2.2 + Math.sin(x * 0.23) * 3);
      let v = 0.55 + nx * sun * 0.5 - d * 0.28 + (1 - d) * 0.14;
      if (groove > 0.72) v -= 0.2;
      else if (groove < -0.8) v += 0.12;
      if (y - top < 1.5) v += 0.2;
      return pick("abUUVVYZ", v);
    }), "P");
    [[16, 41, 4], [30, 34, 3], [49, 38, 5], [39, 46, 3]].forEach(q => {
      const lip = sun * (q[0] - 36) > 0 ? "Z" : "V";
      arc(q[0], q[1], q[2], 2.4, 3.3, 6.1, "a");
      arc(q[0], q[1] + 1, q[2] - 1, 1.6, 3.5, 5.9, "b");
      arc(q[0], q[1] - 1, q[2], 2.4, 3.6, 5.8, lip);
    });
    // 地面の影
    ell(36 - sun * 7, 55.5, 20, 2.2, "Q");
    // 草
    [[9, 58], [17, 61], [28, 58], [39, 62], [50, 59], [60, 60], [33, 63]].forEach((q, k) => {
      const w = Math.sin(ph * 3 + k * 1.3);
      part(() => {
        line(q[0], q[1], q[0] - 3 + w, q[1] - 3, "n");
        line(q[0], q[1], q[0] + w, q[1] - 5, "o");
        line(q[0], q[1], q[0] + 3 + w, q[1] - 3, "n");
        line(q[0] - 1, q[1], q[0] + 1, q[1], "m");
      }, "m");
    });
    [[21, 57], [45, 56], [55, 63]].forEach(q => { px(q[0], q[1], "Z"); px(q[0] + 1, q[1], "R"); });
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
return monolith_rock_16bit;
},
function(){
const jaw_harp_16bit = (() => {
  const S = 68, N = 48, PAD = 2;


  function scene(f, ph) {
    const t = f % 24;
    const amp = t < 2 ? 5 : 5 * Math.max(0.3, 1 - t / 24);
    const vib = Math.round(amp * (f % 2 ? 1 : -1) * (f % 4 < 2 ? 1 : 0.6));
    // 鍵穴形の枠
    part(() => {
      chain([[24, 29], [34, 32], [56, 33]], 3, 2.4, "FGHIJ");
      chain([[24, 47], [34, 44], [56, 43]], 3, 2.4, "FGHIJ");
      area(3, 20, 31, 56, (x, y) => {
        const nx = (x - 17) / 14, ny = (y - 38) / 17, q = Math.sqrt(nx * nx + ny * ny);
        if (q > 1 || q < 0.56 || (x > 25 && Math.abs(y - 38) < 7)) return null;
        const tube = (q - 0.78) / 0.22, a = Math.atan2(ny, nx);
        return pick("FGHIJ", 0.62 + 0.28 * Math.cos(a + 2.2) - tube * tube * 0.25 + (tube < -0.1 && tube > -0.55 ? 0.15 : 0));
      });
    });
    arc(17, 38, 11, 13.5, 3.4, 4.5, "W");
    line(30, 30, 53, 32, "W");
    // 弁
    part(() => chain([[9, 38], [28, 38], [42, 38 + vib * 0.4], [56, 38 + vib], [61, 34 + vib], [61, 23 + vib]], 1.7, 1.3, "GHIJW"));
    part(() => ell(61, 22 + vib, 3, 3, "mnop"));
    part(() => ell(9, 38, 2.6, 2.6, "mnop"));
    px(33, 37, "W"); px(34, 37, "W");
    if (amp > 2.5) {
      for (let x = 40; x < 56; x += 2) glint(x, 38 - vib * (x - 28) / 28, "E");
    }
    // 音の波(広がる弧)
    [0, 1, 2].forEach(k => {
      const d = ((f + k * 8) % 24) / 24;
      const col = d < 0.4 ? "B" : d < 0.75 ? "C" : "D";
      const r = 7 + d * 12;
      [[-1.95, -1.15], [1.15, 1.95]].forEach(a => {
        arc(37, a[0] < 0 ? 28 : 48, r * 1.35, r, a[0], a[1], col);
        if (d < 0.6) arc(37, a[0] < 0 ? 28 : 48, r * 1.35, r - 1, a[0] + 0.1, a[1] - 0.1, "D");
      });
    });
    if (t < 12) sparkle(54, 12, t < 4 ? 2 : 1, "p", "W");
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
return jaw_harp_16bit;
},
function(){
const baby_crib_mobile_16bit = (() => {
  const S = 68, N = 48, PAD = 3;

  function star(x, y) {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, r = k % 2 ? 3.8 : 8;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    part(() => poly(p, "noopp"));
    px(x - 2, y, "K"); px(x + 2, y, "K"); px(x, y + 2, "m"); px(x - 3, y + 2, "y"); px(x + 3, y + 2, "y");
  }
  function elephant(x, y) {
    part(() => ell(x + 1, y + 1, 7, 5.5, "GHIJ"));
    part(() => { box(x - 3, y + 4, 3, 5, "GHI", 0); box(x + 4, y + 4, 3, 5, "GHI", 0); });
    part(() => ell(x - 4, y - 1, 4.6, 4.6, "GHIJ"));
    part(() => chain([[x - 7, y], [x - 9, y + 4], [x - 7, y + 7]], 1.8, 1.1, "GHI"));
    part(() => ell(x - 1, y - 1, 2.8, 3.8, "wxyz"));
    px(x - 6, y - 2, "K"); px(x - 6, y - 1, "K");
  }
  function cloud(x, y) {
    part(() => { ell(x - 4, y + 2, 4.6, 4, "DEvW"); ell(x + 4, y + 2, 4.6, 4, "DEvW"); ell(x, y - 1, 5.4, 5, "DEvW"); box(x - 4, y + 2, 9, 4, "DEv", 0); });
    px(x - 3, y + 1, "K"); px(x + 2, y + 1, "K"); px(x - 1, y + 3, "x"); px(x, y + 3, "x");
    px(x - 5, y + 3, "y"); px(x + 4, y + 3, "y");
  }
  function moon(x, y) {
    part(() => area(x - 7, y - 7, x + 7, y + 7, (i, j) =>
      Math.hypot(i - x, j - y) <= 7 && Math.hypot(i - x - 4, j - y + 2) > 5.5 ? pick("wxyz", 0.6 - (i - x) / 14 - (j - y) / 14) : null));
    px(x - 4, y, "K"); px(x - 3, y + 1, "K"); px(x - 2, y + 3, "w");
  }
  function scene(f, ph) {
    // 吊り腕と支柱
    part(() => chain([[7, 62], [6, 30], [9, 14], [19, 6], [34, 7]], 2.6, 2.2, "PQRXT"));
    part(() => box(3, 59, 12, 6, "PQRX", 1));
    part(() => box(33, 7, 3, 9, "GHI", 0));
    const items = [star, elephant, cloud, moon].map((fn, k) => {
      const a = ph + k * TAU / 4;
      return { fn, x: Math.round(36 + Math.cos(a) * 20), y: Math.round(38 + Math.sin(a) * 6 + (k % 2) * 4), z: Math.sin(a), hx: 36 + Math.cos(a) * 16, hy: 19 + Math.sin(a) * 4 };
    });
    items.sort((a, b) => a.z - b.z);
    const hub = () => {
      part(() => ell(34, 19, 17, 5, "wxyyz"));
      ell(34, 17.5, 13, 2.4, "z");
      for (let k = 0; k < 8; k++) {
        const a = ph + k * TAU / 8;
        if (Math.sin(a) > -0.1) ell(34 + Math.cos(a) * 15, 20 + Math.sin(a) * 3, 1.4, 1.4, k % 2 ? "op" : "34");
      }
      part(() => ell(34, 15, 3, 3, "mnop"));
    };
    let drawn = false;
    items.forEach(it => {
      if (!drawn && it.z >= 0) { hub(); drawn = true; }
      line(it.hx, it.hy + (it.z >= 0 ? 4 : 0), it.x, it.y - 6, "H");
      it.fn(it.x, it.y);
    });
    if (!drawn) hub();
    // こぼれる音符
    [[18, 0, "C"], [46, 16, "w"], [32, 32, "h"]].forEach(q => {
      const t = (f + q[1]) % 48;
      const x = Math.round(q[0] + 3 * Math.sin(t * 0.3)), y = 49 + Math.floor(t / 4);
      if (t > 44) return;
      ell(x, y + 3, 2, 1.6, q[2]);
      line(x + 2, y + 3, x + 2, y - 2, q[2]);
      line(x + 2, y - 2, x + 4, y, q[2]);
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
return baby_crib_mobile_16bit;
},
function(){
const metal_detector_16bit = (() => {
  const S = 68, N = 48, PAD = 4;


  function scene(f, ph) {
    const s = Math.sin(ph);
    const hx = Math.round(31 + s * 16);
    const hit = Math.abs(hx - 31) < 9;
    // 地面
    part(() => box(3, 56, 62, 10, "PQRXX", 4));
    part(() => box(3, 52, 62, 6, "ghhi", 2));
    for (let k = 0; k < 20; k++) px(6 + (k * 29) % 57, 59 + (k * 7) % 6, k % 2 ? "Q" : "T");
    for (let x = 6; x < 62; x += 5) { line(x, 52, x - 1, 50, "i"); line(x + 1, 52, x + 2, 50, "h"); }
    // 埋まった金属
    ell(31, 61, 8, 4.4, "P");
    part(() => ell(31, 61, 5.5, 3.4, "mnop"), "P");
    line(29, 61, 33, 61, "m"); px(29, 59, "W");
    // 反応の波紋
    if (hit) {
      for (let k = 0; k < 3; k++) {
        const d = ((f * 2 + k * 8) % 24) / 24;
        const rx = 12 + d * 18;
        arc(31, 54, rx, 2 + d * 5, 0, TAU, d < 0.5 ? "d" : "e");
        arc(31, 54, rx - 1, 2 + d * 5, 0, TAU, d < 0.5 ? "c" : "e");
      }
    }
    // 柄
    const gx = 46 + s * 5, gy = 14;
    part(() => chain([[gx, gy], [hx, 45]], 1.8, 1.8, "GHIJW"));
    line(gx - 2, gy + 3, (gx + hx) / 2 - 3, 29, "6");
    line((gx + hx) / 2 - 3, 29, hx - 2, 43, "6");
    part(() => seg(gx + (hx - gx) * 0.42, gy + 31 * 0.42, gx + (hx - gx) * 0.58, gy + 31 * 0.58, 2.6, 2.6, "567"));
    // 握りと肘当て
    part(() => chain([[gx, gy], [gx + 1, 8], [gx + 8, 6], [gx + 12, 8]], 2.6, 2.6, "567"));
    part(() => box(Math.round(gx) + 7, 9, 10, 5, "UVY", 2));
    // 円盤
    part(() => box(hx - 2, 42, 5, 5, "567", 0));
    part(() => ell(hx, 48, 13, 4.4, "FGHI"));
    ell(hx, 47.5, 10, 2.6, "5");
    ell(hx, 47.5, 8, 1.6, "UVYZ");
    arc(hx, 48, 12.5, 3.4, 3.5, 5.3, "J");
    // 表示箱
    const bx = Math.round(gx) - 7;
    part(() => box(bx, 12, 16, 14, "noop", 2));
    box(bx + 2, 14, 12, 7, "1", 0);
    const level = hit ? 5 - Math.floor(Math.abs(hx - 31) / 3) : 1 + (f % 8 < 4 ? 1 : 0);
    for (let k = 0; k < level; k++) box(bx + 3 + k * 2, 19 - k, 1, 1 + k, hit ? "e" : "4", 0);
    px(bx + 4, 23, "F"); px(bx + 5, 23, "F"); px(bx + 10, 23, hit && f % 4 < 2 ? "e" : "a"); px(bx + 11, 23, hit && f % 4 < 2 ? "d" : "a");
    if (hit && f % 4 < 2) {
      sparkle(bx - 2, 11, 2, "e", "p");
      line(bx - 5, 17, bx - 3, 17, "d"); line(bx - 4, 22, bx - 2, 21, "d");
      sparkle(31, 60, 2, "p", "W");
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
return metal_detector_16bit;
}
]);
