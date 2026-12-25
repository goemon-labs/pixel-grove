window.pixelBatch("4541-16bit",[
function(){
const bei_goma_16bit = (() => {
  // ベーゴマの対戦桶
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function top(x, y, ramp, spin) {
    part(() => {
      poly([[x - 7, y - 2], [x + 7, y - 2], [x + 2, y + 7], [x, y + 9], [x - 2, y + 7]], (X) => pick(ramp, 0.85 - (X - x + 7) / 18));
    });
    part(() => {
      ell(x, y - 2, 7.5, 4.2, ramp);
      ell(x, y - 2.5, 4, 2.2, "G");
      for (let k = 0; k < 3; k++) {
        const a = spin + k * TAU / 3;
        line(x, y - 2.5, x + Math.cos(a) * 6, y - 2.5 + Math.sin(a) * 3, "J");
      }
      ell(x, y - 3, 1.5, 1, "o");
    });
  }
  function scene(f) {
    const ph = f / N * TAU;
    // 桶
    part(() => {
      shape(5, 34, 63, 62, (x, y) => {
        const nx = (x - 34) / 28;
        if (Math.abs(nx) > 1) return null;
        const e = Math.sqrt(1 - nx * nx) * 13;
        if (y < 34 || y > 47 + e) return null;
        const band = y - e;
        if ((band > 38 && band < 41) || (band > 44 && band < 47)) return pick("FGHIHG", (x - 6) / 56);
        return (x % 8 === 2) ? "f" : pick("ghiijih", (x - 6) / 56);
      });
    });
    part(() => { ell(34, 34, 28, 14, "hijj"); });
    part(() => { ell(34, 34, 24.5, 11.5, "w"); });
    shape(10, 23, 58, 46, (x, y) => {
      const nx = (x - 34) / 23, ny = (y - 35) / 10, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return d < 0.25 ? "y" : d < 0.7 ? "x" : (ny < 0 ? "y" : "w");
    });
    // 独楽二つ(近づいてぶつかり弾き合う)
    const t = (f % 24) / 24;
    const d = 8 + 9 * Math.sin(t * Math.PI);
    const a = Math.sin(ph) * 0.45;
    const x1 = 34 - Math.cos(a) * d, y1 = 31 - Math.sin(a) * d * 0.6;
    const x2 = 34 + Math.cos(a) * d, y2 = 31 + Math.sin(a) * d * 0.6;
    for (const q of [[x1, y1], [x2, y2]]) ell(q[0] + 1, q[1] + 8, 6, 2.4, "y", "wxy");
    top(x1, y1, "FGHIJ", ph * 6);
    top(x2, y2, "gmnop", -ph * 6 + 1);
    for (let i = 0; i < 10; i++) {
      const u = i / 10 * TAU;
      glint(x1 + Math.cos(u + ph * 4) * 10, y1 - 1 + Math.sin(u + ph * 4) * 5, i % 5 < 2 ? "H" : null || "y");
    }
    if (t < 0.3 || t > 0.95) {
      const k = t > 0.95 ? 0 : t / 0.3;
      sparkle(34, 27, Math.round(5 - k * 4), "o");
      for (let i = 0; i < 7; i++) {
        const u = -0.2 - i * 0.45, r = 5 + k * 14 + (i % 3) * 2;
        const X = 34 + Math.cos(u) * r, Y = 27 + Math.sin(u) * r + k * k * 8;
        glint(X, Y, "p"); glint(X - Math.cos(u), Y - Math.sin(u), "M");
      }
    }
    sparkle(13, 13, (f + 6) % 24 < 8 ? 2 : -1, "p");
    sparkle(55, 11, (f + 18) % 24 < 8 ? 2 : -1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bei_goma_16bit;
},
function(){
const auto_cat_litter_16bit = (() => {
  // 自動ねこトイレ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 土台
    part(() => {
      poly([[10, 46], [58, 46], [62, 62], [6, 62]], (x, y) => pick("HIIJJIH", (x - 6) / 56));
      rect(8, 58, 53, 3, "H");
      rect(17, 52, 34, 7, "G");
      rect(19, 53, 30, 5, "F");
      line(22, 55, 45, 55, "H");
    });
    // 回転する球形の槽
    part(() => {
      ell(34, 29, 25, 24, "HIJJWWW");
    });
    const rot = f / N;
    for (let k = 0; k < 4; k++) {
      const a = (k + rot) / 4 * TAU;
      for (let i = 0; i <= 70; i++) {
        const u = a + i / 70 * 0.55;
        const x = 34 + Math.cos(u) * 21, y = 29 + Math.sin(u) * 20;
        dot(x, y, k % 2 ? "R" : "I");
        dot(34 + Math.cos(u) * 20, 29 + Math.sin(u) * 19, k % 2 ? "T" : "H");
      }
    }
    // 丸い入口
    part(() => {
      ell(34, 31, 15.5, 15.5, "FGHI");
      ell(34, 31, 13, 13, "F");
      ell(34, 32, 12, 11.5, "Y");
      ell(34, 33, 9, 9, "X");
    });
    // 中の砂
    shape(20, 37, 48, 45, (x, y) => {
      const nx = (x - 34) / 12, ny = (y - 32) / 11.5;
      if (nx * nx + ny * ny > 1 || y < 39 + Math.round(Math.sin(x * 0.4 + ph) * 1.2)) return null;
      return (x * 5 + y * 3 + Math.floor(f / 4)) % 7 === 0 ? "y" : "x";
    });
    line(26, 22, 30, 20, "G");
    // 前面の表示灯
    part(() => {
      rect(27, 48, 15, 4, "F");
    });
    const on = f % 16 < 11;
    ell(31, 49.5, 1.6, 1.6, on ? "v" : "s");
    if (on) { sparkle(31, 49, f % 16 < 6 ? 2 : 1, "u"); }
    dot(36, 50, "D"); dot(39, 50, "D");
    part(() => { rect(23, 4, 23, 4, (x) => pick("HIJIH", (x - 23) / 23)); });
    seg(16, 19, 21, 13, 1.6, 1.6, "W");
    dot(14, 24, "W"); dot(14, 25, "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return auto_cat_litter_16bit;
},
function(){
const coffee_float_16bit = (() => {
  // コーヒーフロート
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f / N;
    // グラス
    part(() => { ell(34, 59, 13, 3.6, "DEEW"); });
    part(() => {
      poly([[16, 24], [52, 24], [47, 58], [43, 61], [25, 61], [21, 58]], "E");
    });
    shape(16, 27, 52, 58, (x, y) => {
      const half = 16.5 - (y - 24) * 0.14;
      const u = (x - 34) / half;
      if (Math.abs(u) > 0.99) return null;
      if (y < 31) return u < -0.3 ? "i" : "h";
      return u < -0.72 ? "g" : u < -0.2 ? "f" : u > 0.75 ? "f" : "X";
    });
    for (const q of [[23, 36, 0], [35, 42, 2], [27, 49, 4]]) {
      const by = Math.round(Math.sin(t * TAU + q[2]));
      poly([[q[0], q[1] + by], [q[0] + 9, q[1] - 2 + by], [q[0] + 11, q[1] + 6 + by], [q[0] + 2, q[1] + 8 + by]], "g");
      line(q[0], q[1] + by, q[0] + 9, q[1] - 2 + by, "i");
      line(q[0], q[1] + by, q[0] + 2, q[1] + 8 + by, "h");
    }
    line(19, 28, 23, 54, "W"); line(20, 28, 23, 46, "J");
    line(48, 28, 45, 52, "D");
    // 長い匙
    part(() => {
      rod(45, 25, 57, 7, 1.6, MET);
      ell(57.5, 7.5, 3, 3.6, "GHIJW");
    });
    // アイス
    part(() => {
      ell(32, 20, 13, 11.5, "xwwWW");
      for (const q of [[20, 26, 4], [26, 28, 4.5], [33, 27, 4], [40, 28, 4.5], [45, 25, 3.5]]) ell(q[0], q[1], q[2], q[2] * 0.75, "xwwW");
      line(24, 18, 28, 14, "W"); line(37, 24, 41, 21, "x");
    }, "h");
    // 溶けて落ちる筋
    [[24, 30, 0], [40, 31, 0.5]].forEach((q) => {
      const u = (t + q[2]) % 1;
      const len = Math.min(1, u * 1.5) * 13;
      seg(q[0], q[1], q[0], q[1] + len, 1.2, 1.2, "w");
      ell(q[0], q[1] + len + 1, 1.8, 2, "w");
      dot(q[0] - 1, q[1] + len, "W");
      if (u > 0.67) ell(q[0], q[1] + len + 4 + (u - 0.67) * 40, 1.2, 1.6, "x");
    });
    // 赤い実
    part(() => {
      ell(31, 10.5, 5, 4.8, RED);
      dot(29, 7, "W"); dot(30, 7, "P");
    });
    line(32, 6, 35, 4, "s"); line(35, 4, 39, 5, "s");
    // 縁
    for (let x = 17; x <= 51; x++) if (x < 18 || x > 49) { dot(x, 24, "W"); }
    sparkle(13, 16, f % 24 < 10 ? 2 : -1, "E");
    sparkle(54, 41, (f + 12) % 24 < 10 ? 2 : -1, "E");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coffee_float_16bit;
},
function(){
const senbazuru_16bit = (() => {
  // 千羽鶴
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function crane(x, y, c, lit, dir) {
    const d = dir;
    part(() => {
      poly([[x - 1, y], [x - 5 * d, y - 4], [x + 1 * d, y - 1.5]], c[2]);
      poly([[x + 1 * d, y - 1], [x + 3 * d, y - 4], [x + 3 * d, y + 1]], c[1]);
      poly([[x - 3, y - 1], [x + 3, y - 1], [x, y + 3]], c[1]);
      line(x - 3 * d, y, x - 5 * d, y + 1, c[0]);
      line(x - 2, y, x + 2, y, c[2]);
      dot(x - 4 * d, y - 3, c[2]);
    }, "X");
    if (lit) { dot(x, y, "W"); dot(x - 3 * d, y - 2, "W"); dot(x + 3 * d, y - 3, "W"); }
  }
  function scene(f) {
    const ph = f / N * TAU;
    const cols = [["b", "d", "e"], ["m", "M", "o"], ["n", "o", "p"], ["s", "t", "u"], ["B", "C", "D"], ["A", "V", "Z"]];
    const xs = [12, 23, 34, 45, 56];
    const sway = (i, y) => Math.sin(ph + i * 0.9) * 1.8 * (y - 12) / 48;
    for (let i = 0; i < 5; i++) {
      const bx = xs[i];
      line(34 + (i - 2) * 2, 11, bx, 19, "n");
      for (let y = 19; y <= 57; y++) dot(bx + sway(i, y), y, "n");
    }
    const hot = Math.floor(f / 4) % 12;
    for (let i = 0; i < 5; i++) {
      for (let k = 0; k < 4; k++) {
        const y = 23 + k * 10 + (i % 2) * 3;
        const x = Math.round(xs[i] + sway(i, y));
        const lit = (k * 2 + i) % 12 === hot;
        crane(x, y, cols[(k + i) % 6], lit, (i + k) % 2 ? 1 : -1);
        if (lit) sparkle(x + 4, y - 4, 1, "p");
      }
      const bx = Math.round(xs[i] + sway(i, 62));
      ell(bx, 58 + (i % 2) * 2, 1.6, 1.6, GOLD);
    }
    // 上の房
    part(() => {
      line(30, 6, 34, 3, "c"); line(38, 6, 34, 3, "c"); line(31, 6, 34, 4, "d"); line(37, 6, 34, 4, "d");
    });
    part(() => {
      poly([[29, 8], [39, 8], [43, 16], [25, 16]], (x) => x % 3 === 0 ? "b" : x % 3 === 1 ? "d" : "c");
    });
    part(() => { ell(34, 8, 6, 3.8, GOLD); line(30, 9, 38, 9, "n"); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return senbazuru_16bit;
},
function(){
const olympic_torch_16bit = (() => {
  // 聖火トーチ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function flame(f) {
    const ph = f / N * TAU;
    const layer = (w, h, c, off) => {
      const by = 31;
      shape(10, 2, 58, by + 6, (x, y) => {
        const u = (by - y) / h;
        if (u > 1) return null;
        const sway = Math.sin(ph * 3 - u * 4 + off) * 3.2 * Math.max(0, u) + u * u * 6;
        const lick = 1 + 0.16 * Math.sin(y * 0.55 + ph * 4 + off);
        const hw = u < 0.25 ? w * (0.72 + u * 1.12) : w * Math.pow(Math.max(0, 1 - (u - 0.25) / 0.75), 0.8) * lick;
        if (u < 0 && Math.abs(x - 34) > w * 0.72 * (1 + u * 3)) return null;
        return Math.abs(x - 34 - sway) <= hw ? c : null;
      });
    };
    part(() => {
      layer(13, 26, "c", 0);
      layer(10.5, 22, "M", 0.5);
      layer(7.5, 16, "o", 1.1);
      layer(4.5, 11, "p", 1.6);
      layer(2, 6, "q", 2);
      for (const s of [-1, 1]) {
        const x = 34 + s * 11, k = Math.sin(ph * 4 + s) * 2;
        poly([[x - 3, 28], [x + s * 3 + k, 13 + s * 2], [x + 3, 28]], "d");
        poly([[x - 2, 29], [x + s * 2 + k, 19 + s * 2], [x + 2, 29]], "M");
      }
    }, "a");
  }
  function scene(f) {
    flame(f);
    // 持ち手
    part(() => {
      poly([[24, 34], [44, 34], [37, 60], [31, 60]], (x, y) => {
        const half = 10 - (y - 34) * 0.26;
        return pick("HJWIHGF", (x - 34 + half) / (2 * half + 1));
      });
      for (let y = 38; y <= 60; y++) {
        const x = 34 + Math.sin((y - 38) * 0.2) * (7 - (y - 38) * 0.2);
        dot(x, y, "o"); dot(x + 1, y, "n");
      }
    });
    part(() => { rect(31, 53, 7, 7, (x) => pick("opon" + "m", (x - 31) / 7)); line(31, 55, 37, 55, "m"); line(31, 58, 37, 58, "m"); });
    part(() => { ell(34, 60.5, 4.5, 2, GOLD); });
    part(() => {
      poly([[20, 29], [48, 29], [44, 36], [24, 36]], (x) => pick("opqonm", (x - 20) / 28));
      line(21, 29, 47, 29, "q");
      line(23, 33, 45, 33, "n");
      for (let x = 27; x <= 41; x += 5) rect(x, 31, 2, 1, "m");
    });
    for (let k = 0; k < 9; k++) {
      const u = (f / N * 2 + k * 0.29) % 1;
      const x = 34 + Math.sin(k * 2.4) * (10 + u * 9) + u * 4, y = 24 - u * 20 + (k % 3) * 2;
      glint(x, y, u < 0.5 ? "p" : "M");
      if (u < 0.35) glint(x, y + 1, "o");
    }
    sparkle(13, 18, f % 24 < 10 ? 2 : -1, "o");
    sparkle(55, 39, (f + 12) % 24 < 10 ? 2 : -1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return olympic_torch_16bit;
},
function(){
const crowned_crane_16bit = (() => {
  // カンムリヅル
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.round(Math.sin(ph * 2));
    const flap = Math.sin(ph * 2);
    const hx = 21 + Math.round(Math.sin(ph) * 1.5), hy = 19 + br;
    // 地面
    ell(33, 59, 15, 2.2, "stu");
    // 尾羽
    part(() => {
      seg(44, 37 + br, 58, 43 + br, 6, 2, "g");
      seg(44, 40 + br, 56, 49 + br, 5, 1.4, "f");
      line(46, 37 + br, 57, 42 + br, "h");
    });
    // 奥の翼
    const wa = flap * 5 - 1;
    part(() => {
      poly([[36, 34 + br], [46, 20 + br - wa], [56, 10 + br - wa], [55, 17 + br - wa], [59, 18 + br - wa * 0.8], [54, 24 + br - wa * 0.6], [57, 27 + br - wa * 0.5], [46, 36 + br]], (x) => x > 50 ? "n" : "I");
      line(44, 30 + br - wa * 0.5, 55, 13 + br - wa, "J");
    });
    // 脚
    part(() => {
      line(33, 46, 32, 58, "G"); line(34, 46, 33, 58, "F");
      line(28, 58, 37, 58, "G");
    });
    part(() => {
      line(38, 45, 44, 51, "G"); line(39, 45, 45, 51, "F");
      line(44, 51, 38, 55, "G"); line(38, 55, 36, 57, "G"); line(38, 55, 39, 58, "F");
    });
    // 胴
    part(() => {
      ell(36, 39 + br, 13, 9.5, "XYYFG");
    });
    part(() => {
      seg(28, 37 + br, 26, 31 + br, 4.5, 3.4, "F");
      seg(26, 31 + br, 29, 26 + br, 3.4, 3, "G");
      seg(29, 26 + br, hx + 2, hy + 3, 3, 3.2, "H");
    });
    // 手前の翼
    part(() => {
      const d = flap * 3;
      poly([[31, 35 + br], [42, 33 + br], [53, 38 + br - d], [58, 45 + br - d * 1.6], [50, 45 + br - d], [51, 49 + br - d], [44, 46 + br], [36, 45 + br]], "W");
      poly([[40, 41 + br], [52, 41 + br - d], [58, 45 + br - d * 1.6], [50, 45 + br - d], [51, 49 + br - d], [44, 46 + br]], "h");
      poly([[34, 36 + br], [45, 36 + br], [42, 40 + br], [35, 41 + br]], "J");
      line(42, 38 + br, 51, 40 + br - d, "o");
      line(41, 40 + br, 50, 43 + br - d, "n");
    });
    // 扇の冠羽
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI * 0.98 + k * Math.PI * 0.108 + Math.sin(ph * 2 + k) * 0.04;
      const x = hx + 3 + Math.cos(a) * 13, y = hy - 2 + Math.sin(a) * 12;
      line(hx + 2, hy - 4, x, y, k % 2 ? "o" : "n");
      dot(x, y, "p"); dot(x + 1, y, "o");
    }
    // 頭
    part(() => { ell(hx, hy, 8, 7.5, "XYFG"); });
    part(() => { ell(hx - 1, hy - 5, 4.5, 3.5, "XXY"); });
    part(() => {
      ell(hx + 1, hy + 1, 4.8, 4, "JWW");
      ell(hx + 2, hy - 2, 2.5, 1.5, "d", "JW");
    });
    part(() => { poly([[hx - 6, hy - 1], [hx - 15, hy + 3], [hx - 6, hy + 4]], "H"); line(hx - 13, hy + 3, hx - 7, hy + 2, "I"); });
    ell(hx - 2, hy - 0.5, 2, 2, "K");
    dot(hx - 3, hy - 1, "W");
    part(() => { ell(hx - 1, hy + 9, 2.8, 4.2, "bcde"); });
    sparkle(9, 45, f % 24 < 10 ? 2 : -1, "p");
    sparkle(52, 56, (f + 12) % 24 < 10 ? 2 : -1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crowned_crane_16bit;
},
function(){
const wood_stove_16bit = (() => {
  // 薪ストーブ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 煙突
    part(() => {
      rect(39, 4, 10, 22, (x) => pick("GHGFFX", (x - 39) / 10));
      rect(38, 9, 12, 3, (x) => pick("HIHGF", (x - 38) / 12));
      rect(38, 19, 12, 3, (x) => pick("HIHGF", (x - 38) / 12));
    });
    // 猫脚
    for (const s of [-1, 1]) part(() => {
      const x = 34 + s * 19;
      seg(x, 52, x + s * 4, 57, 3.8, 2.6, "F");
      seg(x + s * 4, 57, x + s * 2, 61, 2.6, 1.6, "F");
      ell(x + s * 3.5, 61, 3, 1.8, "FGH");
      line(x - 1, 52, x + s * 2, 56, "H");
    });
    // 本体
    part(() => {
      rect(12, 26, 45, 28, (x) => pick("GHGGFFFY", (x - 12) / 45));
      rect(12, 51, 45, 3, "Y");
    });
    part(() => {
      rect(8, 22, 53, 5, (x) => pick("HIHGGFF", (x - 8) / 53));
      rect(9, 22, 50, 1, "J");
    });
    // ガラス扉
    part(() => {
      rect(18, 31, 33, 19, "G");
      ell(34.5, 33, 16.5, 4, "G");
      line(19, 31, 49, 31, "I");
    });
    part(() => { rect(21, 33, 27, 15, "a"); }, "X");
    // 炎
    for (const q of [[27, 11, 0], [35, 14, 2], [42, 10, 4]]) {
      const h = q[1] + Math.sin(ph * 4 + q[2]) * 2, sw = Math.sin(ph * 3 + q[2]) * 2;
      poly([[q[0] - 6, 46], [q[0] - 4, 40], [q[0] + sw, 46 - h], [q[0] + 4, 40], [q[0] + 6, 46]], "M", "abcdMop");
      poly([[q[0] - 3.5, 46], [q[0] - 2, 42], [q[0] + sw * 0.6, 46 - h * 0.68], [q[0] + 3, 42], [q[0] + 4, 46]], "o", "aMop");
      ell(q[0], 44, 2, 3, "p", "aMo");
    }
    // 薪
    part(() => { seg(24, 47, 41, 43, 2.3, 2.3, "g"); line(26, 45, 38, 43, "i"); ell(24, 47, 1.8, 2, "j"); });
    part(() => { seg(29, 43, 45, 47, 2.3, 2.3, "h"); line(32, 43, 43, 45, "i"); ell(45, 47, 1.8, 2, "j"); });
    line(34, 33, 34, 47, "F");
    line(22, 38, 26, 34, "e");
    part(() => { rect(52, 37, 3, 7, "I"); }, "X");
    for (let x = 16; x <= 52; x += 6) dot(x, 28, "I");
    // やかん
    part(() => {
      line(16, 13, 19, 9, "H"); line(19, 9, 26, 9, "H"); line(26, 9, 29, 13, "H");
      seg(15, 18, 9, 13, 2.2, 1.2, "C");
    });
    part(() => {
      ell(22.5, 18, 9, 6.5, "ABCDE");
      rect(16, 22, 14, 1, "A");
      ell(22.5, 12, 3, 1.6, "no");
    });
    steam(8, 12, 9, f, 0.2);
    steam(31, 15, 12, f, 0.7);
    // 火の粉
    for (let k = 0; k < 6; k++) {
      const u = (f / N * 2 + k / 6) % 1;
      const x = 24 + (k * 13) % 22 + Math.sin(u * 7 + k) * 1.5, y = 41 - u * 9;
      glint(x, y, u < 0.5 ? "q" : "o");
    }
    sparkle(57, 15, f % 24 < 8 ? 2 : -1, "M");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wood_stove_16bit;
},
function(){
const footbath_station_16bit = (() => {
  // 街角の足湯
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 奥の板塀と柱
    part(() => {
      rect(13, 25, 43, 18, (x) => (x % 6 === 0 ? "h" : x % 6 < 3 ? "j" : "i"));
      rect(13, 25, 43, 3, "h");
    });
    for (const x of [9, 55]) part(() => { rect(x, 22, 5, 33, (X) => pick("iihgf", (X - x) / 5)); });
    // 屋根
    part(() => {
      poly([[4, 25], [15, 9], [53, 9], [64, 25]], (x, y) => {
        if ((y - 9) % 5 === 4) return "F";
        return (x + Math.floor((y - 9) / 5) * 2) % 4 === 0 ? "I" : (x + Math.floor((y - 9) / 5) * 2) % 4 === 3 ? "G" : "H";
      });
    });
    part(() => { rect(14, 6, 41, 4, (x) => (x % 5 === 0 ? "F" : "G")); rect(14, 6, 41, 1, "I"); ell(14, 8, 2.5, 3, "GHI"); ell(54, 8, 2.5, 3, "FGH"); });
    part(() => { rect(5, 25, 59, 3, (x) => (x % 6 === 2 ? "f" : "h")); });
    // 提灯
    part(() => { ell(19, 32 + Math.round(Math.sin(ph) * 0.6), 3.6, 4.2, RED); rect(17, 28, 5, 1, "n"); rect(17, 36, 5, 1, "n"); dot(19, 32, "p"); });
    // 腰掛け
    part(() => {
      rect(10, 42, 49, 5, (x, y) => y < 44 ? "j" : "h");
      for (let x = 14; x < 58; x += 9) line(x, 42, x, 46, "g");
    });
    // 浅い湯船
    part(() => {
      poly([[10, 48], [58, 48], [63, 57], [5, 57]], "J");
      rect(5, 57, 59, 6, (x, y) => (y === 57 ? "I" : (x + (y > 59 ? 5 : 0)) % 11 === 0 ? "G" : "H"));
    });
    part(() => { poly([[13, 49], [55, 49], [58, 55], [10, 55]], "R"); });
    for (let y = 50; y <= 54; y += 2) {
      for (let x = 14; x <= 54; x++) {
        if (Math.sin(x * 0.5 - ph * 2 + y) > 0.75) dot(x, y, "T");
      }
    }
    line(13, 49, 55, 49, "Q");
    // 湯口と流れる湯
    part(() => {
      rect(47, 37, 10, 8, (x) => pick("IHHGF", (x - 47) / 10));
      rect(40, 39, 9, 4, "i"); rect(40, 39, 9, 1, "j");
    });
    for (let y = 42; y <= 51; y++) {
      const x = 40 - Math.round((y - 42) * 0.2);
      dot(x, y, (y - f) % 4 === 0 ? "W" : "E"); dot(x + 1, y, (y - f + 2000) % 4 === 1 ? "W" : "D");
    }
    const sp = f % 8;
    glint(36 - sp * 0.4, 51 - (sp < 4 ? 1 : 0), "W"); glint(41 + sp * 0.4, 51 - (sp < 4 ? 0 : 1), "W");
    ell(38.5, 52, 2 + sp * 0.5, 1, "T", "R");
    steam(17, 50, 14, f, 0.0);
    steam(28, 52, 16, f, 0.45);
    steam(49, 52, 12, f, 0.75);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return footbath_station_16bit;
},
function(){
const grand_library_hall_16bit = (() => {
  // 大図書館の吹き抜け
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function book(x, y, a, col) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x, y], [x - 6 * c, y - 2 + 3 * s], [x - 5 * c, y + 2 + 3 * s], [x, y + 3]], col);
      poly([[x, y], [x + 6 * c, y - 2 - 3 * s], [x + 5 * c, y + 2 - 3 * s], [x, y + 3]], col);
      line(x - 4.5 * c, y - 0.5 + 2 * s, x - 1, y + 1, "w");
      line(x + 1, y + 1, x + 4.5 * c, y - 0.5 - 2 * s, "W");
    }, "X");
  }
  function scene(f) {
    const ph = f / N * TAU;
    const arch = (x, y) => y >= 24 || (x - 34) * (x - 34) + (y - 24) * (y - 24) * 1.5 <= 27.5 * 27.5;
    // 石の壁
    part(() => { shape(6, 4, 62, 58, (x, y) => arch(x, y) && x >= 7 && x <= 61 ? (y % 5 === 0 ? "g" : "h") : null); });
    // 本棚
    const spine = "cdtBCnoVsQ";
    for (let y = 8; y <= 56; y++) {
      for (let x = 9; x <= 59; x++) {
        if (!arch(x, y) || !arch(x, y - 2) || !arch(x - 2, y) || !arch(x + 2, y)) continue;
        const side = x < 25 || x > 43;
        if (!side && y < 27) continue;
        const r = (y - 8) % 8;
        if (r === 7) dot(x, y, "j");
        else if (r === 0 || x === 25 || x === 43) dot(x, y, "f");
        else {
          const k = Math.floor(x / 2) * 7 + Math.floor((y - 8) / 8) * 11;
          const tall = r === 1 && k % 3 === 0;
          dot(x, y, tall ? "f" : side ? spine[(k + (x % 2 ? 0 : 0)) % spine.length] : "abrAm"[k % 5]);
          if (r === 3 && side && !tall) dot(x, y, "p");
        }
      }
    }
    // 丸い明かり取り
    part(() => { ell(34, 17, 10, 10, "mnop"); });
    part(() => { ell(34, 17, 7.5, 7.5, "DEEW"); });
    line(34, 10, 34, 24, "n"); line(27, 17, 41, 17, "n");
    // 中央の奥まり
    part(() => { rect(22, 28, 25, 29, "Y"); ell(34, 29, 12, 4, "Y"); }, "f");
    // 差し込む光
    for (let y = 25; y <= 54; y++) {
      for (let x = 18; x <= 50; x++) {
        const u = x - 34 + (y - 25) * 0.25, w = 6 + (y - 25) * 0.3;
        if (Math.abs(u) < w && (x + y) % 4 === 0 && x % 4 === 0 && (x < 22 || x > 46)) glint(x, y, "q");
      }
    }
    // 螺旋階段(奥側→支柱→手前側の順に重ねる)
    const stair = (front) => {
      for (let i = 0; i < 90; i++) {
        const t = i / 90, a = t * TAU * 2 + 0.2;
        if ((Math.sin(a) >= 0) !== front) continue;
        const x = 34 + Math.cos(a) * 11, y = 54 - t * 25 + Math.sin(a) * 2.5;
        line(x, y, x, y + 2, front ? (i % 4 ? "j" : "w") : "h");
        dot(x, y + 3, "f");
        dot(x, y - 4, front ? "p" : "n");
        if (i % 6 === 0) line(x, y - 3, x, y - 1, front ? "o" : "n");
      }
    };
    stair(false);
    part(() => { rect(32, 27, 4, 30, (x) => pick("JIHG", (x - 32) / 4)); }, "X");
    stair(true);
    // 床
    part(() => { rect(5, 57, 59, 6, (x, y) => ((Math.floor(x / 6) + Math.floor((y - 57) / 3)) % 2 ? "i" : "h")); rect(5, 57, 59, 1, "j"); });
    // 浮かぶ本
    const bk = [[16, 34, 0, "c"], [52, 29, 2, "C"], [52, 49, 4, "t"], [18, 17, 1, "V"]];
    bk.forEach((q) => {
      book(q[0], Math.round(q[1] + Math.sin(ph + q[2]) * 2.5), Math.sin(ph * 2 + q[2]) * 0.55, q[3]);
    });
    // 埃の粒
    for (let k = 0; k < 14; k++) {
      const u = (f / N + k * 0.173) % 1;
      const x = 24 + (k * 13) % 22 + Math.sin(u * TAU + k) * 2, y = 52 - u * 24 - (k % 4) * 2;
      glint(x, y, u < 0.5 ? "W" : "p");
    }
    sparkle(30, 13, f % 24 < 10 ? 2 : 1, "q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return grand_library_hall_16bit;
},
function(){
const sea_cave_16bit = (() => {
  // 海食洞
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", X: "#171120", Y: "#3d2f4a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", q: "#fffbd0",
    f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878",
    r: "#14453a", s: "#1f7040", t: "#3aa04a", u: "#74c850", v: "#c2ee78",
    A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff",
    F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2",
    y: "#c9a98f", x: "#ecd6b8", w: "#fff4dc", W: "#ffffff",
    L: "#b8674c", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6",
    P: "#ff9a8a", M: "#ff7a1e", V: "#8b5ad0", Z: "#e66ab0",
    Q: "#127a80", R: "#2fc0b4", T: "#b4fbe8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnopq", WOOD = "fghij", GRN = "rstuv", BLU = "ABCDE", MET = "FGHIJ";

  // 多角形・楕円・太線などの基本図形（over を指定するとその色の上だけに描く）
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const k = y * S + x;
        if (over && (!g[k] || over.indexOf(g[k]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[k] = c;
      }
    }
  }
  const pick = (ramp, v) => {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  };
  function dot(x, y, c) {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 左上光源の球面陰影（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ux + (y - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - x, py = y0 + t * uy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 丸みのある棒（断面に陰影）
  function rod(x0, y0, x1, y1, r, ramp) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy) || 1;
    let nx = -uy / L, ny = ux / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r, r, (x, y) => pick(ramp, 0.5 + ((x - x0) * nx + (y - y0) * ny) / (2 * r + 0.6)));
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    shape(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // まとまりごとに内側の境界線を付けて重ねる
  function part(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || "K";
    for (let k = 0; k < S * S; k++) {
      if (top[k]) base[k] = top[k];
      else if (base[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) base[k] = c;
    }
  }
  // 輪郭線の付かない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1;
    for (let k = 0; k < 7; k++) {
      const u = t * h + k;
      if (u > h) continue;
      const X = x + Math.sin(u * 0.45 + off * 9) * 2.2, Y = y - u;
      glint(X, Y, "W");
      if (u < h * 0.7) glint(X + 1, Y, "J");
    }
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x, o = k * 4;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || (y > 0 && g[k - S]) || (y < S - 1 && g[k + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 崖
    part(() => {
      poly([[6, 54], [7, 26], [11, 22], [12, 13], [20, 11], [24, 6], [36, 8], [43, 5], [53, 10], [55, 18], [60, 22], [62, 54]], (x, y) => {
        const v = x * 0.9 + Math.sin(y * 0.3) * 3;
        const col = Math.floor(v / 8) % 2;
        let c = col ? "H" : "I";
        if (((v % 8) + 8) % 8 < 1.4) c = "G";
        if (x > 49) c = c === "I" ? "H" : c === "H" ? "G" : "F";
        if ((y + Math.round(Math.sin(x * 0.25) * 2)) % 11 === 0) c = "G";
        return c;
      });
      line(13, 14, 19, 13, "J"); line(25, 8, 33, 9, "J"); line(44, 7, 51, 11, "J"); line(7, 27, 10, 24, "J");
    });
    // 崖の上の草
    part(() => {
      for (const q of [[15, 12, 5], [22, 9, 4], [29, 8, 6], [40, 7, 5], [48, 8, 5], [55, 18, 4]]) ell(q[0], q[1], q[2], 2.6, "stuv");
    });
    // 波が削った丸い洞
    part(() => {
      ell(32, 39, 18, 18, "G");
      ell(32, 40, 15.5, 16, "F");
      ell(33, 41, 13, 14, "Y");
      ell(34, 43, 9, 10, "X");
    });
    line(19, 34, 24, 26, "I"); line(25, 25, 31, 23, "H");
    // 洞の奥の光る水
    ell(34, 48, 6, 3, "Q", "XY");
    // 海
    const swell = Math.sin(ph);
    const surf = (x) => 48 + Math.sin(x * 0.3 - ph * 2) * 1.5 - swell * 2;
    part(() => {
      shape(5, 42, 63, 63, (x, y) => {
        if (y < surf(x)) return null;
        const nx = (x - 34) / 28.8, ny = (y - 48) / 14.5;
        if (y > 48 && nx * nx + ny * ny > 1) return null;
        const v = y - surf(x);
        if (v < 2) return "T";
        if (v < 5) return "R";
        return Math.sin(x * 0.4 + y * 0.9 - ph) > 0.55 ? "R" : v < 9 ? "Q" : "B";
      });
    });
    // 砕ける白波
    for (let x = 7; x <= 61; x++) {
      const y = surf(x);
      if (Math.sin(x * 0.55 + ph * 2) > 0.2) { dot(x, y, "W"); if (Math.sin(x * 1.7 + ph * 3) > 0.4) dot(x, y + 1, "W"); }
    }
    const burst = Math.max(0, swell);
    for (const s of [[14, 0], [52, 1.3]]) {
      part(() => {
        for (let k = 0; k < 5; k++) ell(s[0] - 6 + k * 3, surf(s[0] - 6 + k * 3) + 1, 2.2 + burst, 1.4 + burst * (k % 2 ? 2 : 1), "JWW");
      }, "R");
      for (let i = 0; i < 7; i++) {
        const u = (f / N * 2 + i / 7) % 1;
        glint(s[0] + (i - 3) * 2.2 * (0.5 + u), 46 - Math.sin(u * Math.PI) * 9 - (i % 2) * 2, i % 2 ? "W" : "E");
      }
    }
    for (let k = 0; k < 4; k++) {
      const x = 18 + k * 11 + Math.round(Math.sin(ph + k) * 2), y = 55 + (k % 2) * 3;
      line(x, y, x + 4, y, "E");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_cave_16bit;
}
]);
