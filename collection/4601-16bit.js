window.pixelBatch("4601-16bit",[
function(){
const ratatouille_16bit = (() => {
  const S = 68, N = 48, PAD = 3;

  function slice(x, y, rx, ry, skin, flesh, seed) {
    part(() => {
      ell(x, y, rx, ry, skin);
      ell(x, y - 0.3, rx - 1.6, ry - 1.3, flesh);
      px(x - 1, y - 1, seed); px(x + 1, y, seed); px(x, y + 1, seed);
    });
  }
  function scene(f, ph) {
    // 取っ手
    part(() => { box(3, 35, 10, 7, "abcde", 2); box(55, 35, 10, 7, "abcde", 2); });
    // 鍋の胴
    part(() => {
      area(8, 36, 60, 61, (x, y) => {
        const nx = (x - 34) / 26.5;
        const bottom = 36 + 25 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nx), 4)), 0.5);
        if (Math.abs(nx) > 1 || y > bottom) return null;
        let v = 0.62 - 0.45 * nx - (y - 48) / 50;
        if (nx > -0.72 && nx < -0.58 && y > 45 && y < 56) v = 1;
        return pick("abbcccde", v);
      });
    });
    part(() => ell(34, 36, 28, 14, "bcde"));
    ell(34, 36, 24.5, 11.5, "a");
    ell(34, 37, 23.5, 10.5, "c");
    ell(34, 37, 18, 8, "U");
    const veg = [
      [["g", "i"], ["ij", "j"]], [["no", "o"], ["op", "p"]],
      [["LM", "M"], ["uv", "v"]], [["bc", "c"], ["de", "e"]]
    ];
    const list = [];
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.15;
      list.push([34 + 18.5 * Math.cos(a), 36.5 + 7.5 * Math.sin(a), 5.4, 4.2, k % 4]);
    }
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.6;
      list.push([34 + 8.5 * Math.cos(a), 36 + 3.6 * Math.sin(a), 5.2, 4, (k + 2) % 4]);
    }
    list.sort((p, q) => p[1] - q[1]);
    for (const s of list) slice(s[0], s[1], s[2], s[3], veg[s[4]][0][0], veg[s[4]][1][0], veg[s[4]][0][1]);
    slice(34, 35.5, 4.4, 3.4, "bc", "de", "p");
    part(() => { seg(32, 34, 36, 32, 1.6, 0.8, "ghij"); seg(34, 33, 37, 35, 1.4, 0.6, "ghij"); });
    // 煮汁の泡
    [[18, 41, 0], [46, 44, 17], [52, 34, 31], [27, 46, 9], [40, 29, 39]].forEach(b => {
      const t = (f + b[2]) % 24;
      if (t < 8) { px(b[0], b[1], "Y"); px(b[0], b[1] - 1, "Z"); }
      else if (t < 17) { ell(b[0], b[1] - 1, 2.2, 2, "VYZp"); px(b[0] - 1, b[1] - 2, "W"); }
      else if (t < 20) { [[-3, -2], [3, -2], [0, -4]].forEach(d => px(b[0] + d[0], b[1] + d[1], "Z")); }
    });
    // 湯気
    [21, 34, 47].forEach((x, k) => {
      const off = (f + k * 16) % 48;
      for (let j = 0; j < 13; j++) {
        const y = 24 - j - Math.floor(off / 8);
        const sx = x + Math.round(2.4 * Math.sin(j * 0.55 - ph * 3 + k * 2));
        if (j > 1 && j < 11) { glint(sx, y, "J"); glint(sx + 1, y, "I"); }
        else glint(sx, y, "I");
      }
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
return ratatouille_16bit;
},
function(){
const gibbon_16bit = (() => {
  const S = 68, N = 48, PAD = 4;

  function scene(f, ph) {
    const a = 0.5 * Math.sin(ph * 2);
    const grip = [34, 10];
    const sh = [grip[0] + Math.sin(a) * 15, grip[1] + Math.cos(a) * 15];
    const half = f < 24 ? 0 : 1;
    const u = (f % 24) / 24;
    const side = half ? -1 : 1;
    const fur = "55678", pale = "stuv";
    const at = (x, y, k) => rot(sh[0] + x, sh[1] + y, sh[0], sh[1], -a * (k === undefined ? 0.8 : k));
    // 枝と葉
    part(() => {
      chain([[5, 11], [18, 9], [34, 10], [50, 8], [63, 10]], 3.2, 2.6, "PQRXT");
      seg(12, 10, 9, 6, 1.4, 0.8, "QRX");
      seg(53, 9, 57, 5, 1.4, 0.8, "QRX");
    });
    [[8, 6, -1], [13, 14, 1], [56, 5, 1], [59, 13, -1]].forEach((l, k) => {
      const w = Math.round(Math.sin(ph * 2 + k));
      part(() => ell(l[0] + w, l[1], 4.2, 2.6, "fghij"));
      line(l[0] + w - 2, l[1], l[0] + w + 2, l[1], "g");
    });
    // 脚
    const hipL = at(-4, 18), hipR = at(4, 18);
    [[hipL, -1], [hipR, 1]].forEach(v => {
      const s = v[1], h = v[0];
      const knee = [h[0] + s * 9 - a * 5, h[1] + 4];
      const foot = [h[0] + s * 4 - a * 9, h[1] + 12];
      part(() => chain([h, knee, foot], 3.8, 2.6, fur));
      part(() => ell(foot[0] + s, foot[1] + 1, 3.6, 2.4, pale));
    });
    // 胴
    part(() => {
      const top = at(0, 4), low = at(0, 16);
      seg(top[0], top[1], low[0], low[1], 7.5, 7, fur);
      const belly = at(0, 13);
      ell(belly[0], belly[1], 4.2, 6, "6788");
    });
    // 自由な腕(枝から横へ伸ばして戻る)
    const swing = Math.sin(u * Math.PI);
    const free = [
      grip[0] + side * swing * 26 - side * 2,
      grip[1] + swing * 25
    ];
    const fsh = at(side * 5, 4);
    const elbow = [(fsh[0] + free[0]) / 2 + side * (4 + swing * 2), (fsh[1] + free[1]) / 2 + 2 * swing];
    part(() => chain([fsh, elbow, free], 3.4, 2.4, fur));
    part(() => { ell(free[0], free[1], 3.2, 2.8, pale); seg(free[0], free[1], free[0] + side * 3, free[1] + 2 * swing - 1, 1.3, 0.8, "tuv"); });
    // つかむ腕
    const gsh = at(-side * 5, 4);
    const mid = [(gsh[0] + grip[0]) / 2 - side * 5, (gsh[1] + grip[1]) / 2];
    part(() => chain([gsh, mid, [grip[0] - side * 2, grip[1]]], 3.4, 2.5, fur));
    part(() => { box(grip[0] - side * 2 - 3, grip[1] - 4, 7, 7, "stuv", 2); });
    line(grip[0] - side * 2 - 1, grip[1] - 3, grip[0] - side * 2 - 1, grip[1], "s");
    line(grip[0] - side * 2 + 1, grip[1] - 3, grip[0] - side * 2 + 1, grip[1], "s");
    // 頭
    const h = at(0, 0, 0.3);
    const hx = Math.round(h[0]), hy = Math.round(h[1]) + 1;
    part(() => ell(hx, hy, 10, 9.5, fur));
    part(() => ell(hx, hy + 1, 7.6, 7.2, "stuvv"), "6");
    ell(hx, hy + 2, 5.6, 5.2, "6");
    ell(hx - 2.5, hy + 0.5, 2.6, 2.4, "7");
    ell(hx + 2.5, hy + 0.5, 2.6, 2.4, "7");
    const blink = f === 20 || f === 21;
    [-3, 2].forEach(d => {
      if (blink) { px(hx + d, hy + 1, "K"); px(hx + d + 1, hy + 1, "K"); return; }
      box(hx + d, hy, 2, 3, "K", 0);
      px(hx + d, hy, "W");
    });
    ell(hx, hy + 4.5, 3.4, 2.4, "klq");
    px(hx - 1, hy + 4, "K"); px(hx + 1, hy + 4, "K");
    line(hx - 1, hy + 6, hx + 1, hy + 6, "P");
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
return gibbon_16bit;
},
function(){
const garuda_16bit = (() => {
  const S = 72, N = 48, PAD = 2;

  function scene(f, ph) {
    const flap = Math.sin(ph * 2);
    const bob = Math.round(-1.5 * flap);
    // 翼
    [-1, 1].forEach(s => {
      const sx = 36 + s * 7, sy = 33 + bob;
      for (let k = 7; k >= 0; k--) {
        const ang = -0.9 + k * (0.24 - flap * 0.02) - flap * 0.62;
        const len = 25.5 - k * 1.5;
        const ex = sx + s * Math.cos(ang) * len, ey = sy + Math.sin(ang) * len;
        part(() => seg(sx + s * 3, sy, ex, ey, 3.6, 1.6, k % 2 ? "abcde" : "bcdee"), "a");
        line(sx + s * 5, sy, ex - s, ey, "U");
        px(ex, ey, "o"); px(ex - s, ey, "p");
      }
      part(() => {
        seg(sx, sy, sx + s * 12 * Math.cos(-0.7 - flap * 0.6), sy + 12 * Math.sin(-0.7 - flap * 0.6), 4.5, 2.5, "mnop");
      });
      for (let k = 0; k < 3; k++) {
        part(() => ell(sx + s * (4 + k * 3), sy + 2 - k * (2 + flap), 2.6, 3, "mnop"), "m");
      }
    });
    const y = bob;
    // 尾羽
    [-7, 0, 7].forEach((d, k) => {
      const w = Math.sin(ph * 2 + k) * 1.5;
      part(() => seg(36 + d * 0.4, 50 + y, 36 + d + w, 65 + y - Math.abs(d) * 0.3, 2.5, 3, k === 1 ? "mnop" : "abcde"));
    });
    // 脚
    [-1, 1].forEach(s => {
      part(() => seg(36 + s * 4, 48 + y, 36 + s * 8, 57 + y, 3.8, 2.2, "bcde"));
      part(() => {
        seg(36 + s * 8, 57 + y, 36 + s * 9, 60 + y, 1.6, 1.4, "nop");
        [-3, 0, 3].forEach(t => seg(36 + s * 9, 60 + y, 36 + s * 9 + t, 63 + y, 1.1, 0.6, "nop"));
      });
    });
    // 人の胴
    part(() => {
      poly([[27, 30 + y], [45, 30 + y], [41, 46 + y], [31, 46 + y]], "klqqr");
    });
    line(36, 36 + y, 36, 43 + y, "k");
    arc(32, 33 + y, 4, 3, 0.4, 2.7, "k"); arc(40, 33 + y, 4, 3, 0.4, 2.7, "k");
    part(() => {
      poly([[29, 44 + y], [43, 44 + y], [46, 52 + y], [39, 50 + y], [36, 56 + y], [33, 50 + y], [26, 52 + y]], "abcde");
    });
    part(() => box(29, 44 + y, 15, 4, "mnop", 0));
    px(36, 45 + y, "d"); px(36, 46 + y, "c");
    // 腕(胸の前で構える)
    [-1, 1].forEach(s => {
      part(() => chain([[36 + s * 9, 32 + y], [36 + s * 13, 40 + y], [36 + s * 6, 40 + y - Math.round(flap)]], 2.8, 2, "klqr"));
      part(() => box(36 + s * 12 - 2, 36 + y, 5, 3, "mnop", 0));
    });
    // 首飾り
    part(() => {
      arc(36, 28 + y, 8, 7, 0.2, 2.94, "o");
      arc(36, 28 + y, 8, 8, 0.3, 2.84, "n");
      ell(36, 37 + y, 2.6, 2.6, "mnop");
    });
    px(36, 37 + y, "3"); px(35, 36 + y, "4");
    // 鳥の頭
    part(() => ell(36, 22 + y, 9, 9, "abcde"));
    part(() => ell(36, 25 + y, 6.5, 5.5, "tuv"), "a");
    [-4, 3].forEach(d => {
      box(36 + d, 20 + y, 2, 3, "K", 0);
      px(36 + d, 20 + y, "p");
    });
    line(29, 17 + y, 34, 20 + y, "K"); line(43, 17 + y, 38, 20 + y, "K");
    part(() => {
      poly([[32, 23 + y], [40, 23 + y], [39, 28 + y], [36, 33 + y], [33, 28 + y]], "mnop");
    });
    line(34, 27 + y, 36, 29 + y, "m"); line(36, 29 + y, 38, 27 + y, "m");
    px(34, 25 + y, "m"); px(38, 25 + y, "m");
    // 宝冠
    part(() => {
      poly([[27, 17 + y], [27, 9 + y], [31, 13 + y], [36, 5 + y], [41, 13 + y], [45, 9 + y], [45, 17 + y]], "mnoop");
      box(27, 14 + y, 19, 3, "mnop", 0);
    });
    ell(36, 12 + y, 1.6, 2, "bde"); px(31, 15 + y, "3"); px(41, 15 + y, "3"); px(36, 15 + y, "d");
    // 炎色の光
    for (let k = 0; k < 9; k++) {
      const t = (f * 2 + k * 11) % 48;
      const sd = k % 2 ? 1 : -1;
      const x = 36 + sd * (13 + (k * 7) % 19) + Math.round(2 * Math.sin(ph * 2 + k));
      const yy = 66 - t * 0.7 - (k % 3) * 4;
      if (t < 30) sparkle(x, yy, t > 8 && t < 22 ? 1 : 0, k % 3 ? "Y" : "o", "p");
      else glint(x, yy, "V");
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
return garuda_16bit;
},
function(){
const peking_opera_16bit = (() => {
  const S = 72, N = 48, PAD = 2;

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const tilt = Math.round(1.5 * Math.sin(ph));
    // 背の旗
    [[-1, 23, 8], [1, 23, 8], [-1, 28, 24], [1, 28, 24]].forEach((q, k) => {
      const s = q[0];
      const tx = 36 + s * q[1] * 0.92, ty = q[2] + (k > 1 ? 2 : 0);
      const bx = 36 + s * 7, by = 40;
      line(bx, by, tx, ty, "n");
      line(bx + s, by, tx + s, ty, "m");
      const w = Math.sin(ph * 3 + k * 1.7) * 2.2;
      const col = k % 3 === 0 ? "bcde" : k % 3 === 1 ? "BCDE" : "ghij";
      part(() => poly([[tx, ty], [tx + s * 6, ty + 4 + w], [tx + s * 4, ty + 9 + w], [tx - s * 2, ty + 18], [tx - s * 8, ty + 11]], col));
      line(tx, ty, tx + s * 6, ty + 4 + w, "o");
      line(tx + s * 6, ty + 4 + w, tx - s * 2, ty + 18, "o");
      px(tx - s, ty + 9, "p");
      ell(tx, ty - 1, 1.6, 1.6, "nop");
    });
    // 雉の羽
    [-1, 1].forEach(s => {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push([36 + tilt + s * (4 + t * 23), 17 - Math.sin(t * 2.3) * 13 + t * t * 6 + sw * t * t * 4 * (s > 0 ? 1 : -1)]);
      }
      part(() => chain(pts, 2.2, 0.8, "QRXTp"));
      for (let k = 2; k < 8; k += 2) px(pts[k][0], pts[k][1], "P");
    });
    // 靴
    [-1, 1].forEach(s => {
      part(() => box(36 + s * 8 - 5, 58, 11, 7, "567J", 1));
      line(36 + s * 8 - 4, 63, 36 + s * 8 + 4, 63, "J");
    });
    // 衣装
    part(() => poly([[25, 37], [47, 37], [52, 60], [20, 60]], "abcccde"));
    part(() => poly([[31, 46], [41, 46], [44, 61], [28, 61]], "fghij"));
    line(36, 48, 36, 60, "o");
    [52, 56].forEach(yy => { px(33, yy, "o"); px(39, yy, "o"); });
    line(21, 59, 27, 59, "o"); line(45, 59, 51, 59, "o");
    part(() => box(25, 45, 22, 4, "mnop", 0));
    ell(36, 46.5, 2.6, 2.4, "123");
    // 袖と腕
    part(() => chain([[27, 39], [19, 45], [25, 49]], 4.6, 3.4, "bcde"));
    part(() => ell(26, 49, 2.6, 2.4, "qr"));
    const arm = Math.round(sw * 2);
    part(() => chain([[45, 39], [53, 42], [57, 33 - arm]], 4.6, 3.6, "bcde"));
    part(() => ell(57, 34 - arm, 4, 2.6, "uvW"));
    part(() => ell(57, 30 - arm, 2.6, 3, "lqr"));
    // 肩当て
    [-1, 1].forEach(s => {
      part(() => ell(36 + s * 11, 38, 6, 4, "mnop"));
      px(36 + s * 11, 38, "d"); px(36 + s * 13, 39, "3");
    });
    // ひげと顔
    const cx = 36 + tilt;
    part(() => ell(cx, 27, 10, 11, "stuvv"));
    // 隈取り
    poly([[cx - 8, 23], [cx - 1, 25], [cx - 3, 30], [cx - 8, 29]], "K");
    poly([[cx + 9, 23], [cx + 2, 25], [cx + 4, 30], [cx + 9, 29]], "K");
    poly([[cx - 1, 18], [cx + 2, 18], [cx + 1, 30], [cx, 30]], "c");
    line(cx - 8, 21, cx - 2, 23, "c"); line(cx + 9, 21, cx + 3, 23, "c");
    line(cx - 8, 32, cx - 5, 35, "d"); line(cx + 9, 32, cx + 6, 35, "d");
    line(cx - 9, 31, cx - 7, 33, "C"); line(cx + 10, 31, cx + 8, 33, "C");
    [-5, 4].forEach(d => { px(cx + d, 26, "W"); px(cx + d + 1, 26, "W"); px(cx + d + (d < 0 ? 1 : 0), 27, "W"); px(cx + d + (d < 0 ? 1 : 0), 26, "K"); });
    line(cx - 1, 31, cx + 2, 31, "c");
    line(cx - 3, 34, cx + 3, 34, "a"); line(cx - 2, 35, cx + 2, 35, "d");
    // 冠
    part(() => {
      poly([[cx - 12, 19], [cx - 11, 12], [cx - 5, 14], [cx, 7], [cx + 5, 14], [cx + 11, 12], [cx + 12, 19]], "mnoop");
      box(cx - 11, 16, 23, 4, "mnop", 0);
    });
    [-7, 0, 7].forEach((d, k) => ell(cx + d, 18, 1.5, 1.5, k === 1 ? "de" : "CD"));
    part(() => ell(cx, 10, 2.8, 2.8, "abde"));
    [-1, 1].forEach(s => {
      part(() => ell(cx + s * 9, 13 - Math.abs(sw), 2.4, 2.4, "wxyz"));
      part(() => ell(cx + s * 12, 21 + Math.round(sw * s * 0.6), 2, 2, "abde"));
      line(cx + s * 12, 23, cx + s * 12 + Math.round(sw), 29, "c");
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
return peking_opera_16bit;
},
function(){
const mobius_strip_16bit = (() => {
  const S = 68, N = 60, PAD = 0;

  const depth = new Float32Array(S * S);
  function scene(f, ph) {
    depth.fill(-999);
    const R = 20, W = 10, tilt = 1.02;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const wob = 0.12 * Math.sin(ph);
    function point(u, v) {
      const rr = R + v * Math.cos(u / 2);
      const x = rr * Math.cos(u - 0.15), y = rr * Math.sin(u - 0.15), z = v * Math.sin(u / 2) * 1.35;
      const Y = y * ct - z * st, Z = y * st + z * ct;
      const c = Math.cos(wob), s = Math.sin(wob);
      return [34 + x * c - Y * s, 35 + x * s + Y * c, Z];
    }
    for (let i = 0; i < 400; i++) {
      const u = i / 400 * TAU;
      for (let j = 0; j <= 34; j++) {
        const v = -W + j / 34 * 2 * W;
        const p = point(u, v);
        const du = point(u + 0.01, v), dv = point(u, v + 0.3);
        const ax = du[0] - p[0], ay = du[1] - p[1], az = du[2] - p[2];
        const bx = dv[0] - p[0], by = dv[1] - p[1], bz = dv[2] - p[2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const x = Math.round(p[0]), y = Math.round(p[1]);
        const k = y * S + x;
        if (p[2] <= depth[k]) continue;
        depth[k] = p[2];
        const blue = Math.cos(u) > -0.05;
        const lit = 0.02 - 0.45 * nx - 0.5 * ny + 0.55 * nz;
        let col = pick(blue ? "ABCDE" : "UVYZp", lit);
        if (Math.abs(v) > W - 1.3) col = blue ? "E" : "p";
        else if (Math.abs(v) > W - 2.4) col = blue ? "B" : "U";
        else if (Math.floor(i / 20) % 2 === 0 && Math.abs(v) < 1) col = blue ? "D" : "Z";
        g[k] = col;
      }
    }
    // 手前と奥の境目の線
    const edges = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        if (!g[k]) continue;
        if ([k - 1, k + 1, k - S, k + S].some(n => g[n] && depth[n] - depth[k] > 4.5)) edges.push(k);
      }
    }
    for (const k of edges) g[k] = "K";
    // 帯の上を巡る光の玉
    for (let t = 5; t >= 0; t--) {
      const u = ((f - t * 1.3 + N) % N) / N * TAU * 2;
      const p = point(u, 0);
      const q = point(u + 0.01, 0), w = point(u, 0.3);
      const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
      const bx = w[0] - p[0], by = w[1] - p[1], bz = w[2] - p[2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      const x = p[0] + nx / len * 2.5, y = p[1] + ny / len * 2.5;
      if (t > 0) {
        sparkle(x, y, 0, "p", t < 3 ? "p" : "o");
        if (t < 3) glint(x + 1, y, "o");
      } else {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= 10) glint(x + dx, y + dy, d <= 2 ? "W" : d <= 5 ? "p" : d <= 8 ? "o" : "m");
          }
        }
        sparkle(x, y, 1, "W");
      }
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
return mobius_strip_16bit;
},
function(){
const throat_spray_16bit = (() => {
  const S = 68, N = 48, PAD = 4;

  function scene(f, ph) {
    const t = f % 24;
    const press = t < 3 ? t : t < 11 ? 3 : t < 14 ? 13 - t : 0;
    // 瓶
    part(() => box(33, 34, 26, 29, "ABCCDE", 4));
    part(() => box(39, 28, 14, 7, "ABCD", 1));
    box(36, 39, 3, 19, "E", 1); px(37, 42, "W"); px(37, 43, "W"); px(37, 44, "W");
    part(() => box(40, 43, 17, 14, "HIJW", 1));
    box(46, 45, 5, 10, "2", 0); box(43, 48, 11, 4, "2", 0);
    box(47, 46, 3, 8, "3", 0); box(44, 49, 9, 2, "3", 0);
    // 噴射器
    part(() => box(37, 24, 18, 6, "HIJW", 1));
    for (let x = 39; x < 54; x += 3) line(x, 26, x, 28, "H");
    const d = press;
    part(() => box(42, 17 + d, 9, 8 - d, "GHIJ", 0));
    part(() => chain([[44, 20 + d], [34, 17 + d], [24, 19 + d], [18, 23 + d]], 2.6, 1.9, "GHIJW"));
    part(() => ell(18, 24 + d, 2.6, 2.6, "ABCD"));
    part(() => box(40, 15 + d, 14, 5, "HIJW", 2));
    // 親指と手
    part(() => chain([[62, 8 + d], [56, 9 + d], [47, 12 + d]], 4.8, 3.4, "klqqr"));
    part(() => ell(45.5, 11 + d, 2.4, 1.8, "yz"), "k");
    line(55, 7 + d, 56, 11 + d, "k");
    // 霧
    if (t >= 2 && t < 20) {
      const age = t - 2;
      for (let k = 0; k < 46; k++) {
        const spread = ((k * 37) % 46) / 46 - 0.5;
        const sp = 0.7 + ((k * 13) % 10) / 14;
        const dist = 3 + age * sp * 1.5 - (k % 5) * 1.3;
        if (dist < 2 || dist > 19 - (age > 12 ? (age - 12) * 2 : 0)) continue;
        const ang = 2.15 + spread * 1.35;
        const x = 17 + Math.cos(ang) * dist, y = 26 + d + Math.sin(ang) * dist * 1.35;
        glint(x, y, k % 3 === 0 ? "W" : k % 3 === 1 ? "E" : "D");
        if (dist > 7 && k % 4 === 0) { glint(x + 1, y, "E"); glint(x, y + 1, "D"); }
      }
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
return throat_spray_16bit;
},
function(){
const painted_nails_16bit = (() => {
  const S = 68, N = 48, PAD = 3;

  function scene(f, ph) {
    // 手首と手の甲
    part(() => poly([[20, 49], [50, 46], [48, 64], [23, 64]], "klqqr"));
    part(() => box(21, 58, 30, 7, "wxyz", 2));
    for (let x = 24; x < 50; x += 5) { px(x, 61, "v"); px(x + 2, 62, "w"); }
    part(() => ell(33, 46, 17, 11, "klqqr"));
    const lift = k => {
      const t = (f - k * 8 + N) % N;
      return t < 12 ? Math.round(3 * Math.sin(t / 12 * Math.PI)) : 0;
    };
    const fingers = [[18, 21, 21, 44, 4.6], [28, 12, 29, 42, 5], [39, 9, 38, 42, 5], [49, 15, 45, 44, 4.8]];
    // 親指
    const tl = lift(4);
    part(() => seg(44, 54, 58, 39 - tl, 6, 4.4, "klqqr"));
    const nails = [];
    fingers.forEach((q, k) => {
      const up = lift(k);
      part(() => seg(q[0], q[1] - up + 3, q[2], q[3], q[4], q[4] + 0.6, "klqqr"), "k");
      const mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2 - up / 2;
      line(mx - 3, my + 1, mx + 2, my + 1, "l");
      nails.push([q[0], q[1] - up + 3, 3.4, 6.2, k]);
    });
    nails.push([57.5, 40 - tl, 3, 4.6, 4]);
    nails.forEach(q => {
      const x = q[0], y = q[1], k = q[4];
      part(() => ell(x, y, q[2], q[3], "wxxyz"), "w");
      area(x - 4, y - 7, x + 4, y - 2, (i, j) => {
        const nx = (i - x) / q[2], ny = (j - y) / q[3];
        if (nx * nx + ny * ny > 1 || j > y - q[3] + 3.5 + nx * nx * 2) return null;
        return nx < -0.3 ? "p" : nx > 0.4 ? "n" : "o";
      });
      px(x - 1, y, "W"); px(x - 2, y + 1, "z");
      const gy = Math.round(y + q[3] - 3);
      if (k % 2 === 0) { px(x, gy, "D"); px(x - 1, gy, "E"); px(x, gy - 1, "W"); px(x + 1, gy, "C"); px(x, gy + 1, "B"); }
      else { px(x - 1, gy, "W"); px(x + 1, gy - 1, "p"); px(x + 1, gy + 1, "E"); }
      const shine = ((f * 2 - k * 7 + 96) % 48) - 6;
      for (let j = -5; j <= 5; j++) {
        const i = Math.round(-3 + shine * 0.5 - j * 0.4);
        if (i < -3 || i > 3) continue;
        const c = get(Math.round(x) + i, Math.round(y) + j);
        if (c && "wxyzonp".indexOf(c) >= 0) px(Math.round(x) + i, Math.round(y) + j, "v");
      }
    });
    [[9, 14, 0], [59, 10, 16], [8, 36, 32]].forEach(s => {
      const t = (f + s[2]) % 24;
      if (t < 12) sparkle(s[0], s[1], t < 3 || t > 8 ? 1 : 3, "o", "W");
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
return painted_nails_16bit;
},
function(){
const bamboo_leaf_boat_16bit = (() => {
  const S = 68, N = 48, PAD = 4;


  function scene(f, ph) {
    const bob = Math.round(2 * Math.sin(ph * 2));
    const tilt = 0.07 * Math.sin(ph * 2 + 1.3);
    // 水面
    part(() => ell(34, 45, 30, 17, "C"), "A");
    area(4, 28, 64, 63, (x, y) => {
      if (get(x, y) !== "C") return null;
      const q = Math.pow((x - 34) / 30, 2) + Math.pow((y - 45) / 17, 2);
      if (q > 0.8) return y < 45 ? "D" : "B";
      return y > 54 ? "B" : null;
    });
    // 波紋
    [0, 1].forEach(k => {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 18 + t * 10, ry = 8 + t * 7;
      arc(34, 45, rx, ry, 0, TAU, t < 0.6 ? "D" : "B");
      arc(34, 45, rx, ry, 0.5, 1.2, "E");
      arc(34, 45, rx, ry, 2.0, 2.7, "E");
    });
    // 映り込み
    ell(34, 48 + Math.round(bob / 2), 24, 5, "1");
    const P = (x, y) => rot(x, y + bob, 34, 38, tilt);
    const poli = pts => pts.map(p => P(p[0], p[1]));
    const stroke = (pts, c) => {
      const q = poli(pts);
      for (let k = 0; k < q.length - 1; k++) line(q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], c);
    };
    // 葉の先と茎
    part(() => chain(poli([[52, 38], [59, 29], [65, 17]]), 3.4, 0.6, "ghij"));
    part(() => chain(poli([[13, 40], [7, 38], [3, 33]]), 2, 0.8, "QRXT"));
    // 奥のふち
    part(() => poly(poli([[12, 36], [22, 31], [46, 31], [56, 36], [46, 40], [22, 40]]), "fgh"));
    stroke([[19, 33], [34, 32], [49, 33]], "i");
    stroke([[18, 36], [34, 37], [50, 36]], "f");
    // 側面
    part(() => poly(poli([[8, 37], [20, 39], [34, 40], [48, 39], [60, 35], [54, 45], [44, 50], [32, 51], [19, 49], [11, 44]]), "ghhij"));
    stroke([[10, 39], [21, 41], [34, 42], [48, 41], [58, 37]], "j");
    stroke([[12, 43], [22, 46], [34, 47], [46, 45], [55, 40]], "i");
    stroke([[18, 48], [32, 49], [43, 48]], "g");
    // 折り返した両端の輪
    [[[9, 38], [12, 27], [21, 24], [24, 31], [21, 42], [12, 42]], [[58, 38], [55, 26], [46, 23], [43, 31], [46, 42], [55, 42]]].forEach((q, k) => {
      part(() => poly(poli(q), "ghhij"), "f");
      const X = x => k ? 67 - x : x;
      stroke([[X(13), 39], [X(15), 30], [X(20), 26]], "j");
      stroke([[X(17), 39], [X(19), 32]], "f");
      stroke([[X(21), 37], [X(22), 33]], "f");
    });
    // 水際の泡
    for (let x = 10; x <= 58; x += 2) {
      const y = 50 + Math.round(bob * 0.6 + Math.sin(x * 0.7 + ph * 4) * 0.8 - Math.pow((x - 34) / 11, 2));
      if (get(x, y)) glint(x, y, (x + f) % 6 < 3 ? "W" : "E");
    }
    if (f % 24 < 12) sparkle(52, 56, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "E", "W");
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
return bamboo_leaf_boat_16bit;
},
function(){
const ice_maker_machine_16bit = (() => {
  const S = 68, N = 48, PAD = 2;

  function bullet(x, y, s) {
    part(() => {
      box(x - 3, y, 7, 7, "DEJW", 0);
      ell(x, y + 6, 3.4, 3.4, "DEEW");
      box(x - 3, y, 7, 7, "DEJW", 0);
    }, "C");
    px(x - 1, y + 2, "W"); px(x - 1, y + 3, "W");
    if (s) { px(x + 1, y + 2, "D"); px(x + 1, y + 3, "D"); }
  }
  function scene(f, ph) {
    part(() => { box(14, 61, 8, 4, "567", 0); box(47, 61, 8, 4, "567", 0); });
    part(() => box(8, 8, 53, 54, "GHIJ", 4));
    part(() => box(8, 5, 53, 9, "HIJW", 3));
    line(16, 8, 52, 8, "H");
    // 透明な窓
    part(() => box(13, 16, 43, 31, "F", 2));
    box(15, 18, 39, 27, "A", 1);
    box(16, 19, 37, 25, "B", 1);
    // 製氷の棒
    box(18, 19, 33, 4, "GHIJ", 0);
    const t = f % 24;
    [23, 34, 45].forEach((x, k) => {
      box(x - 1, 23, 3, 3, "GHI", 0);
      const tt = (f + k * 16) % 48;
      if (tt < 26) {
        const h = Math.min(9, 2 + Math.floor(tt / 3));
        part(() => { box(x - 3, 24, 7, Math.max(1, h - 3), "DEJW", 0); ell(x, 24 + h - 3, 3.4, 3.2, "DEEW"); }, "C");
        px(x - 1, 25, "W");
      } else if (tt < 34) {
        const d = tt - 26;
        bullet(x + Math.round((k - 1) * d * 0.3), 24 + Math.min(10, d * d * 0.35 + d), 1);
      }
    });
    // かご
    [[21, 37], [29, 39], [38, 38], [46, 36], [25, 33], [42, 33]].forEach((q, k) => {
      const j = (f + k * 8) % 48 < 3 ? -1 : 0;
      part(() => {
        const a = [0.7, -0.5, 0.3, -0.8, 1.2, -1.1][k];
        seg(q[0] - Math.sin(a) * 2.6, q[1] + j - Math.cos(a) * 2.6 + 1, q[0] + Math.sin(a) * 2.6, q[1] + j + Math.cos(a) * 2.6 + 1, 2.8, 2.8, "DEEJW");
      }, "A");
      px(q[0] - 1, q[1] + j, "W");
    });
    for (let x = 17; x <= 52; x += 5) line(x, 39, x, 44, "H");
    line(16, 39, 52, 39, "J"); line(16, 40, 52, 40, "H"); line(16, 44, 52, 44, "I");
    // ガラスの反射
    const sh = (f * 2) % 96;
    for (let y = 19; y < 38; y++) {
      const x = 20 + sh - Math.floor((y - 19) / 2);
      if (x > 16 && x < 52 && y < 25 && y % 2) glint(x, y, "E");
    }
    // 操作部
    part(() => box(13, 50, 43, 9, "567", 2));
    [[19, "i"], [25, "D"], [31, "o"]].forEach((q, k) => {
      const on = Math.floor(f / 8) % 3 === k;
      ell(q[0], 54, 2.2, 2.2, on ? q[1] : "8");
      px(q[0] - 1, 53, on ? "W" : "I");
    });
    box(39, 52, 13, 5, "1", 0);
    for (let k = 0; k < 5; k++) if (k <= Math.floor(f / 10)) box(40 + k * 2.4, 53, 2, 3, "4", 0);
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
return ice_maker_machine_16bit;
},
function(){
const box_stairs_16bit = (() => {
  const S = 68, N = 48, PAD = 0;

  function scene(f, ph) {
    const cols = [[5, 46], [19, 34], [33, 22], [47, 8]];
    const floor = 58;
    cols.forEach(q => {
      const x = q[0], top = q[1];
      part(() => box(x, top, 15, floor - top + 1, "5PQR", 0));
      part(() => box(x, top - 1, 15, 4, "PQRXT", 0));
      px(x + 2, top, "v"); px(x + 3, top, "p");
    });
    part(() => box(4, 59, 59, 4, "5PQR", 0));
    const cells = [[0, 49, 9], [1, 38, 9], [1, 49, 9], [2, 26, 10], [2, 38, 20], [3, 13, 11], [3, 26, 11], [3, 39, 19]];
    const order = [0, 2, 1, 4, 3, 7, 6, 5];
    cells.forEach((c, k) => {
      const x = cols[c[0]][0] + 2, y = c[1], h = c[2] - 1;
      const t = (f - order.indexOf(k) * 6 + N) % N;
      const open = t < 4 ? t : t < 8 ? 4 : t < 12 ? 11 - t : 0;
      const door = h > 14;
      if (door) {
        part(() => box(x, y, 11, h, "PQRX", 0));
        if (open > 0) {
          box(x, y, 11, h, "5", 0);
          line(x + 1, y + 8, x + 9, y + 8, "Q");
          ell(x + 7, y + 6, 2, 2, "bde");
          ell(x + 6, y + 14, 3, 3, "BCDE");
          part(() => poly([[x, y], [x + 11 - open * 2, y + open], [x + 11 - open * 2, y + h + open * 0.6], [x, y + h]], "PQRX"));
        }
        const kx = x + 8 - open * 2;
        line(x + 2, y + 2, x + 2, y + h - 3, "R");
        ell(kx, y + h / 2, 1.6, 2.4, "mnop");
      } else {
        if (open > 0) {
          box(x, y, 11, h, "5", 0);
          part(() => poly([[x, y + 1], [x + 11, y + 1], [x + 11 - 1, y + open + 2], [x - 1, y + open + 2]], "QRXT"));
          box(x + 1, y + 2, 8, Math.max(1, open - 1), "P", 0);
          if (open > 2) { ell(x + 3, y + open, 2, 1.4, "uv"); px(x + 7, y + open, "d"); px(x + 8, y + open, "d"); }
        }
        part(() => box(x - (open > 0 ? 1 : 0), y + open + (open ? 2 : 0), 11 + (open ? 1 : 0), h - (open ? 1 : 0), "PQRX", 0));
        const yy = y + open + (open ? 2 : 0) + Math.floor(h / 2);
        box(x + 3, yy - 1, 5, 3, "mnop", 1);
        px(x + 5, yy + 1, "K");
        px(x + 1, y + open + 1 + (open ? 2 : 0), "n"); px(x + 9, y + open + 1 + (open ? 2 : 0), "n");
      }
    });
    [[5, 58], [19, 58], [33, 58], [47, 58]].forEach(q => { px(q[0] + 1, q[1], "n"); px(q[0] + 13, q[1], "n"); });
    const t = f % 24;
    if (t < 10) sparkle(58, 12, t < 3 || t > 6 ? 1 : 2, "p", "W");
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
return box_stairs_16bit;
}
]);
