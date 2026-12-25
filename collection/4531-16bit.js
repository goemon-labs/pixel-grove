window.pixelBatch("4531-16bit",[
function(){
const esign_pad_16bit = (() => {
  // 電子署名パッド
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
    const t = (f + 33) % N;
    const rr = (x, y, w, h, r, c) => {
      rect(x + r, y, w - 2 * r, h, c);
      rect(x, y + r, w, h - 2 * r, c);
      for (const q of [[x + r, y + r], [x + w - 1 - r, y + r], [x + r, y + h - 1 - r], [x + w - 1 - r, y + h - 1 - r]]) ell(q[0], q[1], r, r, c);
    };
    part(() => {
      rr(6, 15, 56, 42, 6, "H");
      rr(6, 13, 56, 41, 6, "J");
      rr(9, 16, 50, 35, 4, "I");
      rr(10, 17, 48, 33, 4, "W");
      rect(11, 46, 46, 3, "J");
    });
    for (let x = 14; x <= 54; x += 4) rect(x, 40, 2, 1, "H");
    line(13, 33, 17, 37, "G"); line(13, 37, 17, 33, "G");
    const pts = [[18, 36], [23, 25], [27, 23], [25, 30], [22, 37], [27, 33], [31, 28], [32, 34], [36, 33], [37, 27], [38, 35], [41, 34], [43, 30], [46, 31]];
    const path = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 8; k++) {
        const s = k / 8;
        const cr = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s * s + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * s * s * s);
        path.push([cr(0), cr(1)]);
      }
    }
    const prog = Math.min(1, t / 28);
    const n = Math.max(1, Math.floor(prog * (path.length - 1)));
    for (let i = 0; i < n; i++) {
      line(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], "B");
      line(path[i][0], path[i][1] + 1, path[i + 1][0], path[i + 1][1] + 1, "C");
    }
    const tip = path[n];
    const lift = t > 28 ? Math.min(4, (t - 28)) : 0;
    const px = tip[0] + lift * 0.5, py = tip[1] - lift;
    part(() => {
      poly([[px, py], [px + 4, py - 2], [px + 2, py - 5]], "I");
      rod(px + 4, py - 5, px + 9, py - 13, 2.6, "ABCDE");
      rod(px + 8, py - 11.5, px + 9, py - 13, 3, MET);
      dot(px, py, "K");
    });
    if (t >= 31 && t < 46) {
      const k = t - 31;
      const r = k < 2 ? 6 : k < 4 ? 11 : 9;
      part(() => {
        ell(51, 46, r, r, "stttuv");
        if (k >= 2) {
          seg(46, 46, 50, 50, 1.4, 1.4, "W");
          seg(50, 50, 56, 42, 1.4, 1.4, "W");
        }
      });
      if (k < 9) {
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU, d = r + 2 + k * 0.4;
          if (Math.sin(a) < 0.5) glint(51 + Math.cos(a) * d, 46 + Math.sin(a) * d, "u");
        }
      }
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
return esign_pad_16bit;
},
function(){
const gingerbread_man_16bit = (() => {
  // ジンジャーブレッドマン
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

  function icing(x, y, dx, dy) {
    for (let k = -4; k <= 4; k++) {
      const z = (Math.abs(k) % 4 < 2) ? 0 : 1;
      shape(0, 0, S - 1, S - 1, (X, Y) => (X === Math.round(x + dy * k + dx * z) && Y === Math.round(y - dx * k + dy * z)) ? "W" : null, "ghij");
    }
  }
  function scene(f) {
    const ph = f / N * TAU;
    const hop = Math.abs(Math.sin(ph * 2));
    const y = -Math.round(hop * 4);
    const wave = Math.sin(ph * 4) * 4;
    const dough = "ghiij";
    part(() => {
      seg(30, 44 + y, 22, 56 + y * 0.6, 5.5, 5, "h");
      seg(38, 44 + y, 46, 56 + y * 0.6, 5.5, 5, "h");
      seg(28, 34 + y, 13, 33 + y - wave, 5, 4.6, "i");
      seg(40, 34 + y, 55, 33 + y + wave, 5, 4.6, "i");
      ell(34, 38 + y, 11, 12, dough);
      ell(34, 19 + y, 13, 12.5, dough);
      ell(22, 55 + y * 0.6, 4, 3.5, "hij");
      ell(46, 55 + y * 0.6, 4, 3.5, "ghi");
    }, "f");
    icing(24, 52 + y * 0.6, -0.55, 0.83);
    icing(44, 52 + y * 0.6, 0.55, 0.83);
    icing(16, 33 + y - wave * 0.8, -1, 0);
    icing(52, 33 + y + wave * 0.8, 1, 0);
    // 顔
    for (const ex of [29, 39]) {
      ell(ex, 17 + y, 2, 2.5, "K");
      dot(ex - 1, 16 + y, "W");
    }
    ell(25, 22 + y, 2.2, 1.5, "e");
    ell(43, 22 + y, 2.2, 1.5, "e");
    for (let x = -5; x <= 5; x++) dot(34 + x, Math.round(26 + y - x * x * 0.13), "W");
    for (let x = -4; x <= 4; x++) dot(34 + x, Math.round(12 + y - (Math.abs(x) % 4 < 2 ? 1 : 0) - 1), "W");
    part(() => {
      poly([[34, 31 + y], [27, 27 + y], [27, 35 + y]], "t");
      poly([[34, 31 + y], [42, 27 + y], [42, 35 + y]], "t");
      ell(34, 31 + y, 2.5, 2.5, "stuv");
    }, "f");
    part(() => { ell(34, 39 + y, 2.6, 2.6, RED); }, "f");
    part(() => { ell(34, 46 + y, 2.6, 2.6, GRN); }, "f");
    dot(33, 38 + y, "W"); dot(33, 45 + y, "W");
    if (hop < 0.35) {
      for (let k = 0; k < 4; k++) { glint(14 + k, 61, "y"); glint(51 + k, 61, "y"); }
    }
    sparkle(10, 13, f % 24 < 10 ? 2 : -1, "p");
    sparkle(57, 17, (f + 12) % 24 < 10 ? 2 : -1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gingerbread_man_16bit;
},
function(){
const sperm_whale_16bit = (() => {
  // マッコウクジラ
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
    const bob = Math.round(Math.sin(ph));
    const tail = Math.sin(ph * 2) * 5;
    const b = bob;
    // 尾びれ
    part(() => {
      const tx = 54, ty = 37 + b + tail * 0.8;
      seg(40, 36 + b, tx, ty, 8, 2.5, (x, y) => pick("FFGGH", 0.75 - (y - (30 + b)) / 20));
      poly([[tx - 2, ty], [tx + 4, ty - 6], [tx + 8, ty - 11], [tx + 7, ty - 3], [tx + 4, ty + 1], [tx + 7, ty + 6], [tx + 6, ty + 10], [tx + 1, ty + 5]], "G");
      line(tx + 2, ty - 4, tx + 7, ty - 9, "H");
    });
    // 下あご
    const open = (Math.sin(ph * 2 - 1) + 1) * 1.6;
    part(() => {
      seg(31, 46 + b, 10, 47 + b + open, 3, 1.4, "H");
      for (let x = 12; x < 28; x += 3) dot(x, 45 + b + open * (30 - x) / 20, "W");
    });
    // 四角く大きな頭と胴
    part(() => {
      const body = [[6, 25], [9, 21], [15, 20], [30, 21], [40, 25], [50, 33], [48, 42], [40, 47], [30, 48], [26, 44], [10, 43], [6, 40]];
      poly(body.map(q => [q[0], q[1] + b]), (x, y) => {
        const v = (y - 20 - b) / 27;
        if (v < 0.12) return "I";
        if (v < 0.3) return "H";
        if (v < 0.68) return "G";
        return "F";
      });
      line(11, 22 + b, 28, 23 + b, "J");
      line(8, 25 + b, 8, 30 + b, "I");
      line(10, 43 + b, 28, 43 + b, "y");
      for (const q of [[13, 28], [20, 26], [17, 34], [39, 30], [43, 36]]) line(q[0], q[1] + b, q[0] + 3, q[1] + 1 + b, "H");
      line(33, 29 + b, 34, 39 + b, "F");
    });
    // 目と胸びれ
    ell(29, 39 + b, 2.3, 2.3, "K");
    dot(28, 38 + b, "W");
    ell(23, 39 + b, 2, 1, "P");
    part(() => {
      seg(36, 44 + b, 44, 52 + b + tail * 0.3, 3.5, 1.6, "G");
      line(37, 44 + b, 42, 49 + b + tail * 0.2, "H");
    });
    ell(12, 21 + b, 1.6, 0.8, "K");
    // 斜めの潮吹き
    const t = ((f + 9) % 24) / 24;
    const len = Math.min(1, t * 2.2);
    if (t < 0.85) {
      for (let k = 0; k < 16; k++) {
        const u = k / 16 * len;
        const x = 12 - u * 7, y = 19 + b - u * 13;
        const w = u * 3.5;
        glint(x, y, "W");
        glint(x - w, y + w * 0.3, "E");
        glint(x + w, y - w * 0.3, "E");
        if (k % 3 === 0) glint(x, y - 1, "D");
      }
      if (len >= 1) for (const q of [[-4, -1], [-2, 4], [4, -4], [7, -1], [1, -5]]) {
        glint(5 + q[0] + 2, 7 + b + q[1] + (t - 0.45) * 8, "D");
      }
    }
    // 水しぶきの泡
    for (let k = 0; k < 5; k++) {
      const u = (f / N + k / 5) % 1;
      const x = 14 + k * 9, y = 60 - u * 6;
      glint(x, y, "E"); glint(x + 1, y, "D");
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
return sperm_whale_16bit;
},
function(){
const byakko_16bit = (() => {
  // 白虎の神獣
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

  function cloud(x, y, r) {
    part(() => {
      ell(x - r, y + 1, r * 0.8, r * 0.65, "IJJWW");
      ell(x + r, y + 1, r * 0.8, r * 0.65, "IJJWW");
      ell(x, y - 1, r, r * 0.85, "IJJWW");
    }, "C");
  }
  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.round(Math.sin(ph));
    const roar = (Math.sin(ph * 2) + 1) / 2;
    const step = Math.max(0, Math.sin(ph * 2)) * 4;
    // 旋風
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 22; i++) {
        const a = ph * 2 + k * TAU / 3 + i * 0.09;
        const rx = 25 - k * 3, x = 34 + Math.cos(a) * rx, y = 20 + k * 13 + Math.sin(a) * 7;
        glint(x, y, i > 14 ? "T" : "R");
      }
    }
    // 尾
    part(() => {
      const sw = Math.sin(ph) * 2;
      seg(50, 41, 57, 33, 3.6, 3, "J");
      seg(57, 33, 56 + sw, 22, 3, 2.8, "J");
      seg(56 + sw, 22, 50 + sw, 18, 2.8, 2, "W");
      for (const q of [[54, 38], [57, 31], [56 + sw, 25]]) seg(q[0] - 3, q[1] - 1, q[0] + 3, q[1] + 1, 1.3, 1.3, "G", "JW");
    });
    // 奥の脚
    part(() => {
      seg(34, 46, 34, 54, 3.6, 3.4, "I");
      seg(50, 46, 52, 55, 3.8, 3.4, "I");
      line(31, 50, 34, 51, "G"); line(52, 49, 55, 50, "G");
    });
    // 胴
    part(() => {
      ell(40, 42 + br, 15, 10, "HIJWW");
      for (const x of [35, 42, 49]) {
        poly([[x - 2, 31 + br], [x + 3, 31 + br], [x + 1, 42 + br]], (X, Y) => g[Y * S + X] ? "H" : "H");
        line(x, 34 + br, x + 1, 39 + br, "G");
      }
    });
    part(() => {
      seg(46, 46, 45, 55, 5, 3.6, "J");
      ell(44, 56, 4.5, 3, "IJW");
      seg(44, 46, 49, 48, 1.4, 0.6, "G");
      seg(43, 51, 47, 52, 1.2, 0.5, "G");
      for (const x of [42, 45]) line(x, 57, x, 58, "H");
    });
    // 踏み出す前脚
    part(() => {
      seg(28, 44 + br, 17, 54 - step, 5.5, 3.8, "J");
      ell(15, 55 - step, 5, 3.4, "IJWW");
      for (const x of [12, 15, 18]) line(x, 56 - step, x, 58 - step, "H");
      seg(20, 49 - step * 0.5, 25, 52 - step * 0.5, 1.2, 0.5, "G");
      seg(23, 45 + br, 28, 49 + br, 1.3, 0.5, "G");
    });
    // 頭
    const hx = 24, hy = 25 + br;
    part(() => {
      for (const s of [-1, 1]) {
        poly([[hx + s * 14, hy - 5], [hx + s * 13, hy - 17], [hx + s * 4, hy - 11]], "W");
        poly([[hx + s * 11.5, hy - 8], [hx + s * 11.5, hy - 14], [hx + s * 7, hy - 11]], "P");
      }
      ell(hx, hy, 15, 13, "IJWWW");
      for (const s of [-1, 1]) {
        poly([[hx + s * 12, hy + 3], [hx + s * 18, hy + 7], [hx + s * 11, hy + 7], [hx + s * 14, hy + 11], [hx + s * 7, hy + 10]], "J");
        seg(hx + s * 15, hy - 2, hx + s * 9, hy - 1, 0.4, 1.4, "G");
        seg(hx + s * 16, hy + 3, hx + s * 11, hy + 3, 0.4, 1.2, "G");
      }
      seg(hx, hy - 13, hx, hy - 7, 1.6, 0.6, "G");
      seg(hx - 5, hy - 11, hx - 2, hy - 8, 1.3, 0.5, "G");
      seg(hx + 5, hy - 11, hx + 2, hy - 8, 1.3, 0.5, "G");
    });
    for (const s of [-1, 1]) {
      seg(hx + s * 10, hy - 6, hx + s * 3, hy - 3, 0.7, 1.2, "K");
      ell(hx + s * 6.5, hy - 1, 3.2, 2.6, "K");
      ell(hx + s * 6.5, hy - 1, 2.4, 1.8, "o");
      line(hx + s * 6, hy - 2, hx + s * 6, hy, "K");
      dot(hx + s * 6 - 1, hy - 2, "q");
    }
    // 口
    part(() => { ell(hx, hy + 6, 7, 4.5, "JWW"); }, "H");
    const mh = 1.8 + roar * 2.4;
    ell(hx, hy + 8, 4.5, mh, "a");
    ell(hx, hy + 8 + mh * 0.45, 2.6, mh * 0.45, "e");
    for (const s of [-1, 1]) { dot(hx + s * 3, hy + 7, "W"); dot(hx + s * 3, hy + 8, "W"); dot(hx + s * 2, hy + 7, "W"); }
    poly([[hx - 2.5, hy + 3], [hx + 2.5, hy + 3], [hx, hy + 6]], "K");
    dot(hx - 1, hy + 3, "P");
    // 雲
    cloud(14 + br, 57, 5);
    cloud(35 - br, 58, 5);
    cloud(52 + br, 55, 4.5);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return byakko_16bit;
},
function(){
const aloha_shirt_16bit = (() => {
  // アロハシャツ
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

  function flower(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.2;
      ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, r * 0.55, "bcddee", "ABCDEbcde");
    }
    ell(x, y, r * 0.35, r * 0.35, "a", "ABCDEbcde");
    line(x, y, x + r * 0.6, y - r * 0.6, "p");
    dot(x + r * 0.6, y - r * 0.6, "o");
  }
  function leaf(x, y, dx, dy) {
    seg(x, y, x + dx * 0.5, y + dy * 0.5, 0.5, 2.8, "t", "ABCDE");
    seg(x + dx * 0.5, y + dy * 0.5, x + dx, y + dy, 2.8, 0.4, "t", "ABCDE");
    line(x, y, x + dx * 0.85, y + dy * 0.85, "u");
  }
  function scene(f) {
    const ph = f / N * TAU;
    const flap = (x) => Math.sin(ph * 2 + x * 0.17) * 2.4;
    const sl = Math.sin(ph * 2) * 1.5;
    const shirt = [];
    shirt.push([23, 9], [45, 9], [62, 20 + sl * 0.5], [56, 32 + sl], [49, 28]);
    for (let x = 50; x >= 18; x -= 4) shirt.push([x + (x - 34) * 0.06 + flap(x) * 0.5, 56 + flap(x)]);
    shirt.push([19, 28], [12, 32 - sl], [6, 20 - sl * 0.5]);
    part(() => {
      poly(shirt, (x, y) => {
        const fold = Math.sin((x + flap(y) * 1.5) * 0.33 + y * 0.05);
        return fold > 0.75 ? "E" : fold < -0.7 ? "C" : "D";
      });
      leaf(17, 24, -9, -3); leaf(26, 29, -5, 11); leaf(45, 24, 12, 0);
      leaf(40, 40, -11, 7); leaf(42, 46, 9, 8); leaf(24, 48, 8, 7);
      flower(24, 20, 6.5);
      flower(43, 34, 7.5);
      flower(24, 41, 7);
      flower(48, 53, 5.5);
      flower(54, 22 + sl * 0.5, 4);
      flower(13, 25 - sl * 0.5, 3.5);
      line(19, 28, 21, 19, "B"); line(49, 28, 47, 19, "B");
      line(12, 31 - sl, 7, 21 - sl * 0.5, "E"); line(56, 31 + sl, 61, 21 + sl * 0.5, "E");
    });
    line(34, 23, 34, 58, "B");
    // 開いた襟
    part(() => {
      poly([[27, 9], [41, 9], [34, 24]], "h");
      poly([[28, 9], [40, 9], [34, 20]], "O");
    });
    part(() => {
      poly([[23, 8], [28, 8], [35, 24], [29, 22], [26, 18], [23, 19]], "E");
      poly([[45, 8], [40, 8], [33, 24], [39, 22], [42, 18], [45, 19]], "D");
      line(25, 10, 33, 22, "W");
    }, "B");
    for (const y of [28, 36, 44, 52]) { ell(36, y, 1.6, 1.6, "w"); dot(36, y, "y"); }
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 2 + k / 3) % 1;
      const x = 4 + u * 12, y = 44 + k * 7;
      for (let i = 0; i < 6; i++) glint(x + i, y - Math.round(Math.sin(i * 0.8)), "T");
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
return aloha_shirt_16bit;
},
function(){
const kaisendon_16bit = (() => {
  // 海鮮丼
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
    const lift = t < 0.2 ? 0 : t < 0.45 ? (t - 0.2) / 0.25 : t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    // 丼
    part(() => {
      shape(7, 36, 61, 60, (x, y) => {
        const nx = (x - 34) / 27, ny = (y - 36) / 22;
        if (nx * nx + ny * ny > 1) return null;
        return pick("ABBCCDC", 0.62 - nx * 0.45 - ny * 0.3);
      });
      rect(23, 57, 23, 4, (x) => pick("BCBA", (x - 23) / 23));
      for (let x = 10; x <= 58; x += 1) {
        const y = 45 + Math.round(5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2))));
        dot(x, y + (x % 8 < 4 ? 0 : 2), "W"); dot(x, y + 5, "E");
      }
    });
    part(() => { ell(34, 36, 27, 10, "IJWW"); });
    part(() => { ell(34, 35, 23.5, 8, "xww"); });
    // 鮭
    for (let k = 0; k < 3; k++) part(() => {
      const x = 36 + k * 6, y = 27 + k * 2.5;
      seg(x, y, x + 5, y + 9, 3.6, 3.6, "M");
      line(x - 2, y + 2, x + 2, y + 1, "x");
      line(x, y + 6, x + 4, y + 4, "x");
      line(x + 2, y + 10, x + 6, y + 8, "x");
      line(x - 1, y - 2, x + 2, y + 2, "j");
    });
    // まぐろ
    for (let k = 0; k < 3; k++) part(() => {
      const x = 14 + k * 5.5, y = 34 - k * 3.5;
      seg(x, y, x + 6, y + 6, 4, 4, "c");
      line(x - 2, y - 1, x + 3, y - 3, "e");
      line(x + 1, y + 3, x + 6, y + 2, "d");
      line(x + 2, y + 7, x + 8, y + 5, "b");
    });
    // いか
    part(() => {
      seg(17, 38, 27, 42, 3.6, 3.6, "W");
      line(18, 40, 27, 43, "I");
      line(20, 36, 25, 40, "J");
    });
    part(() => { poly([[29, 39], [33, 30], [36, 39], [33, 43]], "t"); line(33, 32, 33, 42, "v"); });
    // いくら
    const roe = [[36, 40], [41, 39], [46, 40], [39, 36], [44, 36], [38, 43], [43, 43], [49, 37], [41, 33]];
    roe.forEach((q, k) => {
      part(() => { ell(q[0], q[1], 3, 2.8, "bMMoo"); }, "a");
      const on = (Math.floor(f / 4) + k) % 4 === 0;
      dot(q[0] - 1, q[1] - 1, on ? "W" : "p");
      if (on) sparkle(q[0] - 1, q[1] - 1, 1, "p");
    });
    part(() => { ell(31, 26, 3.5, 3, "rstuv"); dot(30, 24, "v"); });
    // 持ち上げる一切れと箸
    const sx = 25, sy = 26 - lift * 10;
    part(() => {
      seg(sx - 5, sy + 2, sx + 4, sy - 1, 3.6, 3.6, "d");
      line(sx - 6, sy, sx + 3, sy - 3, "e");
      line(sx - 4, sy + 3, sx + 4, sy + 1, "P");
    });
    part(() => { rod(sx + 1, sy - 2, 57, sy - 12, 1.5, "ghij"); });
    part(() => { rod(sx + 2, sy + 2, 60, sy - 7, 1.5, "fghi"); });
    const u = (f % 16) / 16;
    glint(sx - 4 + u * 7, sy - u * 2, "W");
    glint(sx - 3 + u * 7, sy - u * 2, "W");
    if (lift > 0.8) sparkle(12, sy - 4, f % 8 < 4 ? 2 : 1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kaisendon_16bit;
},
function(){
const barista_latte_16bit = (() => {
  // バリスタ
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
    const br = Math.round(Math.sin(ph) * 0.8);
    const tilt = Math.round(Math.sin(ph * 2));
    // 結んだ髪
    part(() => {
      ell(47, 9 + br, 6, 5.5, "fgghi");
      ell(46, 13 + br, 3, 2, RED);
    });
    part(() => { ell(34, 20 + br, 15, 13, "fgghi"); });
    // 体
    part(() => {
      poly([[20, 36], [27, 31], [41, 31], [49, 36], [51, 56], [18, 56]], (x) => pick("HIJWWJ", 1 - (x - 16) / 40));
    });
    part(() => {
      poly([[27, 37], [41, 37], [46, 56], [22, 56]], "F");
      line(27, 37, 30, 31 + br, "F"); line(41, 37, 38, 31 + br, "F");
      line(26, 45, 42, 45, "G");
      rect(29, 47, 11, 5, "X"); rect(30, 47, 9, 1, "G");
      line(28, 39, 24, 54, "G");
    });
    // 顔
    part(() => {
      ell(33, 22 + br, 11.5, 11, "OSSU");
      poly([[20, 21 + br], [21, 12 + br], [28, 8 + br], [40, 9 + br], [47, 15 + br], [46, 23 + br], [42, 16 + br], [35, 14 + br], [30, 19 + br], [28, 15 + br], [23, 18 + br]], "g");
      line(26, 11 + br, 33, 10 + br, "i"); line(37, 11 + br, 42, 14 + br, "h");
    });
    const blink = f > 40 && f < 44;
    for (const ex of [28, 38]) {
      if (blink) line(ex - 1, 24 + br, ex + 1, 24 + br, "K");
      else { ell(ex, 23.5 + br, 1.6, 2.4, "K"); dot(ex - 1, 22 + br, "W"); }
    }
    ell(24, 27 + br, 2, 1.2, "P"); ell(42, 27 + br, 2, 1.2, "P");
    line(31, 29 + br, 33, 30 + br, "a"); line(33, 30 + br, 35, 29 + br, "a");
    // 注ぎ口の細いピッチャー
    part(() => { seg(48, 37, 50, 45, 4, 3.6, "J"); });
    part(() => {
      poly([[37, 34 + tilt], [50, 36 + tilt], [46, 47 + tilt], [37, 44 + tilt]], (x) => pick("IJWIHG", (x - 36) / 15));
      poly([[37, 34 + tilt], [31, 38 + tilt], [38, 39 + tilt]], "J");
      line(38, 36 + tilt, 49, 37 + tilt, "H");
    });
    part(() => { ell(49, 43 + tilt, 3.2, 3, "OSU"); });
    // ミルク
    const tip = [31, 38 + tilt];
    for (let y = tip[1] + 1; y < 49; y++) {
      const x = tip[0] - Math.round((y - tip[1]) * 0.35);
      dot(x, y, "W"); dot(x + 1, y, (y + f) % 4 < 2 ? "w" : "J");
    }
    // カップ(葉の模様)
    part(() => {
      ell(47, 57, 4.5, 4, "J"); ell(47, 57, 2, 1.8, "X");
      shape(12, 50, 46, 62, (x, y) => {
        const nx = (x - 29) / 16, ny = (y - 50) / 11;
        return nx * nx + ny * ny <= 1 ? pick("abccdde", 0.62 - nx * 0.5 - ny * 0.2) : null;
      });
    });
    part(() => { ell(29, 51, 16, 6.5, "JWW"); });
    ell(29, 51, 13.5, 4.8, "h");
    const grow = Math.min(1, ((f + 30) % N) / 32);
    line(19, 51, 19 + 19 * grow, 51, "w");
    for (let k = 0; k < 5; k++) {
      if (k / 5 > grow) break;
      const x = 21 + k * 3.6, w = 3.4 - k * 0.45;
      line(x, 51 - w, x + 2.5, 51, "w"); line(x, 51 + w, x + 2.5, 51, "w");
      dot(x + 1, 51 - w + 1, "x"); dot(x + 1, 51 + w - 1, "x");
    }
    part(() => { ell(14, 56, 3.2, 3, "OSU"); });
    steam(12, 46, 16, f, 0.1);
    steam(55, 52, 16, f, 0.6);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barista_latte_16bit;
},
function(){
const cloud_chamber_16bit = (() => {
  // 霧箱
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
    // 冷却台
    part(() => {
      rect(7, 47, 55, 12, (x) => pick("HHIIHGGF", (x - 7) / 55));
      rect(7, 47, 55, 2, "J");
      rect(10, 59, 6, 3, "F"); rect(53, 59, 6, 3, "F");
      for (let x = 14; x <= 30; x += 3) rect(x, 52, 1, 5, "F");
      ell(42, 54, 2.5, 2.5, f % 16 < 8 ? "v" : "t");
      ell(50, 54, 2.5, 2.5, "D");
      dot(41, 53, "W"); dot(49, 53, "W");
    });
    // 透明な角箱
    part(() => {
      poly([[10, 18], [18, 9], [61, 9], [61, 39], [53, 47], [10, 47]], "D");
    });
    poly([[12, 18], [19, 11], [59, 11], [52, 18]], "E");
    poly([[54, 19], [59, 13], [59, 38], [54, 44]], "C");
    rect(12, 20, 40, 26, "A");
    poly([[13, 39], [20, 33], [51, 33], [51, 39], [45, 45], [13, 45]], "X");
    // 冷たい霧
    for (let y = 30; y <= 44; y++) {
      for (let x = 13; x <= 50; x++) {
        const v = Math.sin(x * 0.28 + ph + y * 0.2) + Math.sin(x * 0.13 - ph * 2 + y * 0.55);
        if (v > 0.9 && (x + y) % 2 === 0) glint(x, y, y > 39 ? "H" : "G");
        else if (v > 1.6) glint(x, y, "H");
      }
    }
    // 飛跡
    const tracks = [
      [15, 24, 45, 42, 0.0, 1], [48, 22, 28, 43, 0.17, 0], [16, 41, 49, 30, 0.34, 1],
      [22, 22, 26, 44, 0.5, 0], [49, 43, 18, 33, 0.66, 1], [38, 23, 47, 36, 0.82, 0]
    ];
    for (const q of tracks) {
      const t = (f / N * 2 + q[4]) % 1;
      if (t > 0.6) continue;
      const head = Math.min(1, t / 0.2);
      const n = Math.floor(head * 30);
      for (let i = 0; i <= n; i++) {
        const u = i / 30, x = q[0] + (q[2] - q[0]) * u, y = q[1] + (q[3] - q[1]) * u + Math.sin(u * 3) * 1.5 * q[5];
        if (t > 0.42 && (i % 3 === 0)) continue;
        glint(x, y, t > 0.4 ? "H" : "W");
        if (q[5] && t < 0.32) glint(x, y + 1, "E");
      }
      if (t < 0.2) sparkle(q[0] + (q[2] - q[0]) * head, q[1] + (q[3] - q[1]) * head + Math.sin(head * 3) * 1.5 * q[5], 1, "E");
    }
    // 枠と反射
    line(10, 18, 53, 18, "W"); line(53, 18, 61, 10, "E"); line(53, 19, 53, 46, "E");
    line(11, 19, 11, 45, "E");
    line(15, 26, 22, 21, "E"); line(15, 30, 19, 27, "D");
    line(55, 24, 58, 20, "E");
    // 台から出る冷気
    for (let k = 0; k < 8; k++) {
      const u = (f / N + k / 8) % 1;
      const side = k % 2 ? 1 : -1;
      const x = 34 + side * (24 + u * 4), y = 48 + u * 10 + Math.sin(k) * 2;
      glint(x, y, "E"); glint(x + side, y, "J"); glint(x, y + 1, "W");
      if (u < 0.6) { glint(x - side, y, "W"); glint(x, y - 1, "J"); }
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
return cloud_chamber_16bit;
},
function(){
const walking_cane_t_16bit = (() => {
  // T字杖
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
    const t = (f % 24) / 24;
    const lift = t < 0.6 ? Math.round(3 * Math.sin(t / 0.6 * Math.PI)) : 0;
    const y = 2 - lift;
    const sw = Math.sin(f / N * TAU * 2) * 3;
    // 手首ひも(奥)
    part(() => {
      line(36, 14 + y, 45 + sw * 0.5, 24 + y, "c");
      line(45 + sw * 0.5, 24 + y, 46 + sw, 36 + y, "c");
      line(46 + sw, 36 + y, 41 + sw, 39 + y, "d");
      line(41 + sw, 39 + y, 39 + sw * 0.6, 30 + y, "d");
      line(39 + sw * 0.6, 30 + y, 33, 16 + y, "c");
      line(37, 14 + y, 46 + sw * 0.5, 24 + y, "e");
      line(46 + sw * 0.5, 24 + y, 47 + sw, 36 + y, "b");
      ell(43 + sw, 38 + y, 2.6, 2.4, GOLD);
    });
    // 支柱
    part(() => {
      rod(31, 13 + y, 31, 36 + y, 3.2, "AABCDB");
      rod(31, 34 + y, 31, 53 + y, 2.4, "AABCDB");
      rod(31, 32 + y, 31, 36 + y, 3.8, MET);
      dot(31, 41 + y, "J"); dot(31, 45 + y, "J"); dot(31, 49 + y, "J");
    });
    // ゴム先
    part(() => {
      rod(31, 52 + y, 31, 55 + y, 3, "XYYFG");
      ell(31, 57 + y, 5, 2.6, "XYFG");
    });
    // 木目の握り
    part(() => {
      seg(31, 11 + y, 31, 15 + y, 4, 3.4, "h");
      rod(17, 10 + y, 45, 10 + y, 4.6, "ghhiijj");
      line(19, 9 + y, 27, 8 + y, "j"); line(30, 11 + y, 41, 10 + y, "g");
      line(20, 12 + y, 25, 13 + y, "f"); line(34, 8 + y, 40, 8 + y, "j");
      line(22, 10 + y, 34, 10 + y, "h");
    });
    part(() => { rod(29, 14 + y, 33, 14 + y, 2, GOLD); });
    if (t >= 0.58 && t < 0.86) {
      const r = (t - 0.58) * 36;
      for (const s of [-1, 1]) {
        line(31 + s * (7 + r * 0.5), 61, 31 + s * (11 + r), 61, "p");
        line(31 + s * (7 + r * 0.5), 56 - r * 0.3, 31 + s * (10 + r), 53 - r * 0.6, "p");
      }
    }
    sparkle(19, 8 + y, f % 24 < 8 ? 2 : -1, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return walking_cane_t_16bit;
},
function(){
const thumbs_up_hand_16bit = (() => {
  // サムズアップ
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
    const up = Math.max(0, Math.sin(ph * 2));
    const y = Math.round(3 - up * 5);
    // 袖口
    part(() => {
      poly([[6, 37 + y], [17, 34 + y], [19, 59 + y], [6, 60 + y]], (x, Y) => pick("ABCCD", 0.95 - (Y - 34 - y) / 30));
      line(9, 40 + y, 11, 55 + y, "B");
    });
    part(() => {
      poly([[15, 33 + y], [22, 32 + y], [24, 59 + y], [17, 60 + y]], "J");
      line(20, 34 + y, 22, 57 + y, "I");
      ell(19, 53 + y, 1.6, 1.6, "o");
    });
    // 手のひら
    part(() => {
      poly([[22, 33 + y], [28, 28 + y], [44, 28 + y], [47, 58 + y], [32, 60 + y], [23, 56 + y]], "S");
      poly([[23, 50 + y], [32, 55 + y], [45, 55 + y], [46, 58 + y], [32, 60 + y], [23, 56 + y]], "O");
    });
    // 親指
    part(() => {
      seg(30, 37 + y, 33, 24 + y, 8, 6.4, "S");
      seg(33, 24 + y, 37, 12 + y, 6.4, 5, "S");
      seg(26, 36 + y, 31, 18 + y, 1.6, 1, "U", "S");
      seg(40, 16 + y, 38, 30 + y, 1.2, 1, "O", "S");
      ell(37.5, 12 + y, 3, 4, "PUU");
      line(30, 25 + y, 34, 27 + y, "O");
    });
    // 握った四本の指
    for (let k = 0; k < 4; k++) {
      const fy = 33 + k * 7 + y, len = [58, 59, 57, 53][k];
      part(() => {
        seg(39, fy, len - 4, fy, 4.2, 3.8, "S");
        line(40, fy - 2, len - 5, fy - 2, "U");
        line(39, fy + 3, len - 4, fy + 3, "O");
        line(len - 8, fy - 1, len - 8, fy + 1, "O");
      }, "f");
    }
    // 星と勢い線
    const r = Math.round(2 + up * 3);
    sparkle(49, 10 + y, r, "o");
    if (r > 3) { glint(47, 8 + y, "p"); glint(51, 8 + y, "p"); glint(47, 12 + y, "p"); glint(51, 12 + y, "p"); }
    sparkle(57, 21, f % 16 < 8 ? 2 : 1, "p");
    sparkle(17, 16, (f + 8) % 16 < 8 ? 2 : -1, "p");
    if (up > 0.4) for (const x of [12, 19, 51, 58]) {
      const Y = x < 34 ? 24 : 61;
      if (x < 34) line(x, Y, x, Y + 5, "D");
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
return thumbs_up_hand_16bit;
}
]);
