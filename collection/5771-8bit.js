window.pixelBatch("5771-8bit",[
function(){
const butter_dish_8bit = (() => {
  // ふた付きバターケース　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "8": "#3f86d6", "K": "#251728", "W": "#ffffff", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "v": "#fffaf2", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, c);
      }
    }
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = (f + 20) % 48;
    const ease = q => q * q * (3 - 2 * q);
    const up = t < 4 ? 0 : t < 14 ? ease((t - 4) / 10) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    const ly = Math.round(-6 * up);
    ell(10.5, 16.5, 9, 3, "D");
    ell(10.5, 16, 8, 2, "v");
    rect(5, 19, 12, 1, "C");
    const scooped = t >= 22 && t < 46;
    layer(() => {
      rect(6, 11, 10, 2, "p");
      rect(5, 13, 10, 4, "o");
      rect(15, 12, 1, 4, "n");
      rect(5, 16, 10, 1, "n");
      put(5, 13, "p"); put(6, 14, "p");
      if (scooped) { rect(11, 11, 4, 1, "n"); put(12, 12, "o"); put(13, 12, "o"); }
    }, "m");
    layer(() => {
      art([
        ".vvvvvvvvvvv.",
        "vWWvvvvvvvvEE",
        "vWvvvvvvvvvED",
        "vWvvvvvvvvvED",
        "v8v8v8v8v8v8D",
        "DDDDDDDDDDDDC"
      ], 4, 10 + ly);
      rect(9, 8 + ly, 4, 2, "E");
      rect(9, 8 + ly, 3, 1, "W");
    }, "B");
    let kx = 15, ky = 17;
    if (t >= 14 && t < 22) { const q = (t - 14) / 8; kx = 15 - q * 4; ky = 17 - ease(q) * 6; }
    else if (t >= 22 && t < 31) { const q = Math.min(1, (t - 22) / 6); kx = 11 + q; ky = 11 - ease(q); }
    else if (t >= 31 && t < 38) { const q = (t - 31) / 7; kx = 12 + q * 3; ky = 10 + q * 7; }
    kx = Math.round(kx); ky = Math.round(ky);
    layer(() => {
      rect(kx, ky, 3, 2, "j"); put(kx, ky + 1, "i");
      rect(kx + 3, ky, 3, 1, "g"); put(kx + 3, ky, "h");
    });
    if (scooped && t < 35) { rect(kx, ky - 1, 3, 1, "o"); put(kx + 1, ky - 2, "p"); }
    if (up === 1) {
      sparkle(2, 12, f % 8 < 4 ? 1 : 0, "o");
      sparkle(19, 9, f % 8 < 4 ? 0 : 1, "o");
    } else if (up === 0) {
      sparkle(5, 5, f % 4 < 2 ? 1 : 0, "o");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return butter_dish_8bit;
},
function(){
const sonic_cone_8bit = (() => {
  // 音速突破の円錐雲　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "6": "#1d2f6b", "7": "#2a55a8", "8": "#3f86d6", "9": "#6fbcf0", "K": "#251728", "W": "#ffffff", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "v": "#fffaf2", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc", "R": "#e06a22" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const jit = f % 4 < 2 ? 0 : 1;
    for (let k = 0; k < 2; k++) {
      const p = (f / 12 + k / 2) % 1;
      const x = 8 - p * 5, ry = 4 + p * 4;
      const c = p < 0.4 ? "9" : p < 0.7 ? "8" : "7";
      for (let y = Math.ceil(11 - ry); y <= Math.floor(11 + ry); y++) {
        const q = (y - 11) / ry;
        put(x - Math.sqrt(Math.max(0, 1 - q * q)) * 2 + 1, y, c);
      }
    }
    poly([[18.5, 11], [10, 1.8], [8, 5], [9, 11], [8, 17], [10, 20.2]], (x, y) => {
      const s = (y - 11) / (1 + (18 - x) * 0.9);
      const stripe = (y + jit + 22) % 4 === 0;
      if (s < -0.4) return stripe ? "E" : "W";
      if (s < 0.2) return stripe ? "0" : "v";
      if (s < 0.65) return stripe ? "D" : "E";
      return stripe ? "9" : "0";
    });
    rect(9, 8, 1, 7, "9");
    layer(() => {
      rect(7, 10, 11, 1, "p");
      rect(7, 11, 13, 1, "o");
      rect(7, 12, 11, 1, "n");
      put(19, 11, "p");
      rect(9, 8, 3, 2, "C"); put(9, 7, "C");
      rect(9, 13, 3, 2, "B"); put(9, 15, "B");
      rect(14, 10, 2, 1, "8"); put(14, 10, "0");
    }, "6");
    sparkle(19, 11, 1 - jit, "p");
    glint(18, 7 - jit + 1, "9"); glint(19, 8 - jit + 1, "9");
    glint(18, 15 + jit - 1, "9"); glint(19, 14 + jit - 1, "9");
    const L = 2 + f % 3;
    for (let k = 0; k < L; k++) glint(6 - k, 11, k < 2 ? "o" : "R");
    for (let k = 0; k < 2; k++) {
      const x = 19 - ((f + k * 6) % 12) * 1.4;
      const y = [2, 20][k];
      for (let i = 0; i < 3; i++) glint(x - i, y, k ? "9" : "8");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sonic_cone_8bit;
},
function(){
const moonbow_8bit = (() => {
  // 夜の白い月虹　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "6": "#1d2f6b", "7": "#2a55a8", "9": "#6fbcf0", "K": "#251728", "k": "#3a2b47", "W": "#ffffff", "x": "#ff9a8a", "s": "#c9a98f", "t": "#ecd2b8", "u": "#fff0de", "v": "#fffaf2", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = f / 48;
    for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) {
      if ((x === 2 || x === 19) && (y === 2 || y === 19)) continue;
      put(x, y, y < 7 ? "A" : "6");
    }
    for (const [x, y, o] of [[11, 3, 0], [16, 4, 3], [3, 10, 2], [13, 6, 5]]) put(x, y, (f + o * 4) % 24 < 10 ? "W" : "B");
    art([".uvu.", "uvvvu", "vvtvv", "uvvtu", ".uvu."], 3, 3);
    for (let y = 6; y <= 16; y++) for (let x = 2; x <= 19; x++) {
      const r = Math.hypot(x - 10.5, (y - 17) * 0.98);
      if (r > 9.4 || r <= 6.4) continue;
      const a = Math.atan2(17 - y, x - 10.5);
      const wave = Math.sin(a * 5 - TAU * t * 2) > 0.3;
      put(x, y, r > 8.4 ? (wave ? "x" : "s") : r > 7.4 ? "W" : (wave ? "0" : "9"));
    }
    rect(2, 14, 3, 5, "A");
    rect(17, 12, 3, 7, "k");
    rect(17, 12, 3, 1, "C");
    for (let y = 13; y <= 18; y++) for (let x = 16; x <= 17; x++) {
      const k = (y - Math.floor(f / 2) + x * 3 + 96) % 4;
      put(x, y, k < 1 ? "W" : k < 2 ? "0" : "9");
    }
    rect(3, 19, 16, 1, "7");
    for (let k = 0; k < 5; k++) {
      const x = 3 + ((k * 3.2 + t * 16) % 16);
      const y = 17 + Math.round(Math.sin(TAU * t + k * 2) * 0.6);
      const px = Math.round(Math.min(17, x));
      rect(px, y + 1, 2, 1, "C");
      put(px, y, "D"); put(px + 1, y, "E");
    }
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k * 0.31) % 1;
      glint(5 + k * 5, 16 - p * 4, p < 0.5 ? "E" : "C");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return moonbow_8bit;
},
function(){
const adze_8bit = (() => {
  // 木をはつる手斧ちょうな　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "K": "#251728", "W": "#ffffff", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "A": "#2e3346", "C": "#8893b6", "D": "#b9c4de", "R": "#e06a22", "U": "#ffc46a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = f % 24;
    const lift = t < 3 ? 0.08 * t : t < 16 ? 0.16 + 0.32 * Math.sin((t - 3) / 13 * Math.PI / 2) : t < 20 ? 0.48 : 0.48 * (1 - (t - 19) / 5);
    const sink = t < 2 ? 1 : 0;
    const ca = Math.cos(lift), sa = Math.sin(lift);
    const R = (x, y) => [18 + (x - 18) * ca - (y - 7) * sa, 8 + (x - 18) * sa + (y - 7) * ca];
    layer(() => {
      rect(2, 15 + sink, 15, 5 - sink, "h");
      rect(2, 18, 15, 2, "g");
      rect(2, 19, 15, 1, "f");
      rect(3, 14 + sink, 14, 1, "j");
      for (let x = 4; x < 15; x += 4) { put(x, 15 + sink, "j"); put(x + 1, 15 + sink, "U"); }
      put(4, 17, "f"); put(5, 17, "f"); put(10, 18, "i"); put(11, 18, "i");
    });
    layer(() => {
      ell(17, 16.5 + sink, 2.4, 3 - sink * 0.5, "j");
      rect(17, 16 + sink, 1, 2, "h");
    }, "g");
    layer(() => {
      const pts = [[18, 8], [16, 4], [12, 3], [9, 5], [8, 8]].map(p => R(p[0], p[1]));
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        line(a[0], a[1], b[0], b[1], "i");
        line(a[0], a[1] + 1, b[0], b[1] + 1, "h");
      }
    });
    layer(() => {
      const q = [[6, 8], [11, 8], [11, 10], [9.5, 11], [10.5, 13.6], [3.5, 13.6], [6.5, 10]].map(p => R(p[0], p[1]));
      poly(q, "D");
      const a = R(5, 13), b = R(9, 13);
      line(a[0], a[1], b[0], b[1], "W");
      const c = R(8, 9), d = R(9, 9);
      put(c[0], c[1], "A"); put(d[0], d[1], "C");
    });
    if (t < 12) {
      const q = t / 11;
      const chip = (x, y) => {
        layer(() => { put(x, y, "U"); put(x + 1, y, "j"); }, "g");
      };
      chip(5 - q * 3, 12 - Math.sin(q * 2.4) * 6 + q * 3);
      chip(11 + q * 3, 12 - Math.sin(q * 2.6) * 4 + q * 2);
    }
    if (t < 3) {
      glint(2, 12, "R"); glint(1, 11, "R"); glint(12, 12, "R"); glint(13, 11, "R");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return adze_8bit;
},
function(){
const sea_spider_8bit = (() => {
  // 脚ばかりのウミグモ　12fps・48コマ
  const S = 24;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "9": "#6fbcf0", "K": "#251728", "c": "#d02432", "Q": "#a8401c", "R": "#e06a22", "T": "#ff9c32", "U": "#ffc46a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 0;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = TAU * f / 48;
    const cy = 12 - (Math.sin(ph) > 0.4 ? 1 : 0);
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    const base = [-2.65, -2.1, -1.0, -0.42, 0.42, 1.0, 2.1, 2.65];
    const joints = [];
    for (let i = 0; i < 8; i++) {
      const a = base[i];
      const s = Math.cos(a) < 0 ? -1 : 1;
      const q = ph + order[i] * TAU / 8;
      const swing = Math.sin(q) * 0.12;
      const bend = (Math.sin(a) < 0 ? -1 : 1) * s;
      const lift = Math.max(0, Math.cos(q));
      const p = (r, ang) => [11.5 + Math.cos(ang) * r * 0.77, cy + Math.sin(ang) * r * 0.8];
      const k = p(8 - lift * 0.5, a + swing - 0.22 * bend);
      const tip = p(10.5 - lift * 1.5, a + swing + 0.2 * bend);
      line(11.5, cy + (i % 4 - 1.5), k[0], k[1], "T");
      line(k[0], k[1], tip[0], tip[1], "R");
      joints.push(k);
    }
    for (const k of joints) put(k[0], k[1], "U");
    layer(() => {
      rect(10, cy - 2, 4, 4, "R");
      rect(10, cy - 2, 2, 4, "T");
      rect(11, cy - 4, 2, 2, "T");
      rect(11, cy - 5, 2, 1, "c");
      put(10, cy - 1, "K"); put(13, cy - 1, "K");
      rect(11, cy + 2, 2, 1, "Q");
    });
    for (let k = 0; k < 4; k++) {
      const p = (f / 48 + k * 0.23) % 1;
      const x = [3, 20, 11, 17][k], y = [9, 15, 20, 7][k] - p * 4;
      glint(x, y, "9");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_spider_8bit;
},
function(){
const double_slit_8bit = (() => {
  // 二重スリットの干渉縞　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "1": "#4a2418", "7": "#5d6580", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", k: "#3b2a47", l: "#7a6a86", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const t = (f + 34) % N;
    // 台とレーザー光源
    R(2, 19, 19, 2, "7"); R(2, 19, 19, 1, "9");
    R(3, 13, 2, 6, "8");
    R(2, 9, 3, 4, "8"); R(2, 9, 3, 1, "0"); P(3, 11, f % 8 < 4 ? "e" : "a");
    GL(5, 11, "d"); GL(6, 11, (f % 4) < 2 ? "W" : "e");
    // 二つの穴から広がる波紋
    const shift = Math.floor(f / 4) % 3;
    for (const sy of [8, 14]) {
      for (let r = 1.5 + shift; r < 7; r += 3) {
        for (let a = -1.1; a <= 1.1; a += 0.5 / r) {
          const x = 9 + r * Math.cos(a), y = sy + r * Math.sin(a);
          if (x < 14 && y > 2 && y < 19) GL(x, y, r < 4 ? "e" : "c");
        }
      }
    }
    // スリット板
    R(7, 3, 2, 16, "k"); R(7, 3, 1, 16, "l");
    R(7, 8, 2, 1, "e"); R(7, 14, 2, 1, "e");
    // 縞が映る奥の壁
    for (let x = 15; x <= 20; x++) {
      const top = x < 17 ? 4 : x < 19 ? 3 : 2;
      for (let y = top; y <= 18; y++) {
        const off = Math.abs(y - 11), k = Math.floor((off + 1) / 3);
        let c = "1";
        if (x > 15) {
          if (t <= 4 + k * 7) c = "k";
          else if ((off + 1) % 3 === 0) c = "a";
          else if (k === 0) c = x > 16 && x < 20 ? "W" : "e";
          else c = k > 1 ? "c" : "d";
        }
        P(x, y, c);
      }
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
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
return double_slit_8bit;
},
function(){
const waistcoat_vest_8bit = (() => {
  // 仕立てのいいジレ　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "6": "#3a3f55", "7": "#5d6580", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", b: "#a3162a", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 臙脂の後ろ身
    Y([[4, 3], [8, 2], [11, 4], [14, 2], [19, 3], [17, 8], [21, 11], [20, 20], [3, 20], [2, 11], [5, 8]], "b");
    // 灰色の前身頃
    Y([[5, 3], [9, 2], [12, 10], [12, 18], [10, 21], [7, 19], [4, 19], [4, 11], [7, 8]], "8");
    Y([[18, 3], [14, 2], [11, 10], [11, 18], [13, 21], [16, 19], [19, 19], [19, 11], [16, 8]], "7");
    L(8, 3, 10, 9, "0"); L(9, 3, 11, 8, "9");
    L(14, 3, 12, 9, "9"); L(13, 3, 12, 6, "8");
    L(11, 10, 11, 19, "6");
    L(5, 15, 8, 15, "6"); L(14, 15, 17, 15, "6");
    // ボタンが順に留まる
    const done = Math.floor(f / 8);
    for (let k = 0; k < 4; k++) {
      const y = 11 + k * 2;
      P(11, y, k < done ? "o" : "K");
      if (k < done && f - (k + 1) * 8 < 3) SP(11, y, 1, "p");
    }
    // 金の鎖
    const sway = Math.sin(ph * 2) * 0.7;
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      pts.push([12 + 5 * u + Math.sin(u * Math.PI) * sway, 12 + 2 * u + Math.sin(u * Math.PI) * 4]);
    }
    pts.forEach((q, k) => P(q[0], q[1], k % 3 === 0 ? "n" : "o"));
    R(17, 14, 2, 2, "o"); P(18, 15, "n");
    if (f % 24 < 12) { const s = pts[(f % 12) % 11]; SP(s[0], s[1], 1, "p"); }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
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
return waistcoat_vest_8bit;
},
function(){
const aquarium_filter_8bit = (() => {
  // 水槽のろ過フィルター　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "4": "#c4813f", "6": "#3a3f55", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", k: "#3b2a47", l: "#7a6a86", n: "#cf8d1e", H: "#3a9a48", I: "#6cc652", J: "#b5e86c", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff", t: "#d6c0a8", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    // 水槽
    R(3, 8, 17, 12, "0");
    for (let x = 3; x <= 19; x++) {
      const s = 10 + Math.round(Math.sin(x * 0.9 + ph * 4) * 0.4);
      for (let y = s; y <= 18; y++) P(x, y, y === s ? "Q" : y < 13 ? "P" : y < 16 ? "O" : "N");
    }
    for (let x = 3; x <= 19; x++) P(x, 18, ["4", "8", "n", "t"][x % 4]);
    R(2, 19, 19, 2, "k");
    R(2, 7, 19, 1, "9");
    // 水草
    [[5, 6, "I", 0], [3, 4, "H", 2], [7, 3, "J", 4]].forEach(([bx, h, c, off]) => {
      for (let k = 0; k < h; k++) P(bx + Math.sin(ph * 2 + k * 0.6 + off) * k / h, 17 - k, c);
    });
    // 黒いろ過箱
    R(13, 2, 8, 8, "k"); R(13, 2, 8, 1, "8"); R(14, 4, 6, 1, "l");
    R(15, 6, 4, 1, "K"); R(15, 8, 4, 1, "K");
    P(19, 4, f % 24 < 12 ? "J" : "H");
    R(18, 10, 2, 7, "6"); P(18, 16, "K");
    // 滝のように落ちる水
    for (let y = 7; y <= 12; y++) {
      const x = y < 8 ? 11 : 10;
      const s = ((y - f) % 4 + 4) % 4;
      P(x, y, s < 2 ? "W" : "Q"); P(x + 1, y, s === 3 ? "W" : "P");
    }
    P(12, 7, "l");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 4) % 12) / 12;
      GL(10 + (k - 1) * (1 + u * 3), 11 - Math.sin(u * Math.PI) * 2, "W");
    }
    // 気泡
    for (let k = 0; k < 5; k++) {
      const u = ((f * (k % 2 ? 1 : 2) + k * 11) % 24) / 24;
      GL(10 + (k % 3 - 1) * 3 + Math.sin(ph * 4 + k) * 0.7, 17 - u * 5, k % 2 ? "Q" : "W");
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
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
return aquarium_filter_8bit;
},
function(){
const letter_rack_8bit = (() => {
  // 仕切りのレターラック　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "5": "#e8b06a", "8": "#8d97b0", K: "#251728", c: "#d02432", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", N: "#2453a8", P: "#5cc0f0", v: "#fffaf0", W: "#ffffff", q: "#c8457a", r: "#f57fa8" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const t = (f + 6) % N;
    let dy = 0, tilt = 0;
    if (t < 10) dy = -6;
    else if (t < 17) dy = Math.round(-6 + 6 * Math.pow((t - 10) / 7, 2));
    else if (t < 34) { const u = t - 17; tilt = Math.round(Math.sin(u * 1.1) * 1.3 * Math.max(0, 1 - u / 14)); dy = u < 2 ? 1 : 0; }
    else if (t >= 38) dy = Math.round(-6 * (t - 38) / 10);
    const envelope = (x, y, w, h, body, edge, seal, lean) => {
      for (let j = 0; j < h; j++) R(x + (j < h / 2 ? lean : 0), y + j, w, 1, body);
      L(x + lean, y, x + lean + w / 2 - 0.5, y + 2, edge);
      L(x + lean + w - 1, y, x + lean + w / 2 - 0.5, y + 2, edge);
      R(x + lean + Math.floor((w - 1) / 2), y + 2, 2, 2, seal);
    };
    R(3, 14, 17, 4, "2");
    envelope(3, 7, 6, 11, "0", "8", "c", 0);
    envelope(14, 9, 6, 9, "P", "N", "o", 0);
    envelope(6, 11, 6, 7, "r", "q", "v", 0);
    // すとんと差し込まれる一通
    envelope(10, 9 + dy, 7, 9, "o", "n", "c", tilt);
    // 手前の木枠
    R(3, 16, 17, 4, "4"); R(3, 16, 17, 1, "5"); R(3, 19, 17, 1, "2");
    R(9, 17, 5, 2, "o"); R(10, 18, 3, 1, "n");
    R(2, 13, 2, 8, "3"); R(19, 13, 2, 8, "3"); P(2, 13, "5"); P(19, 13, "5");
    if (t >= 17 && t < 23) { SP(19, 5, t < 20 ? 2 : 1, "p"); SP(8, 3, 1, "p"); }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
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
return letter_rack_8bit;
},
function(){
const omikuji_rack_8bit = (() => {
  // おみくじ結び所　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9c5a2c", "4": "#c4813f", "5": "#e8b06a", "8": "#8d97b0", K: "#251728", L: "#574766", b: "#a3162a", d: "#ec3d3c", p: "#fff09a", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 柱と屋根
    R(3, 5, 2, 15, "3"); R(18, 5, 2, 15, "3"); R(3, 5, 1, 15, "4"); R(18, 5, 1, 15, "4");
    R(4, 2, 15, 1, "L"); R(3, 3, 17, 1, "d"); R(2, 4, 19, 1, "b");
    R(5, 6, 13, 1, "4");
    R(2, 20, 5, 1, "8"); R(16, 20, 5, 1, "8");
    R(5, 8, 13, 1, "5"); R(5, 14, 13, 1, "5");
    const paper = (x, y, k, w) => {
      const sw = Math.round(Math.sin(ph * 2 + k * 1.7) * 0.6);
      R(x, y - 1, w, 2, "v");
      R(x, y + 1, w, 1, "W");
      R(x + sw, y + 2, w, k % 3 === 2 ? 1 : 2, "u");
    };
    [[6, 9, 0], [9, 9, 1], [12, 9, 2], [15, 9, 4], [6, 15, 7], [9, 15, 8], [15, 15, 11]].forEach(([x, y, k]) => paper(x, y, k, 2));
    // 一枚がくるりと結ばれる
    const t = (f + 20) % N;
    if (t < 20) {
      const u = t / 20;
      paper(12, Math.round(17 - 2 * u), 10, Math.abs(Math.cos(u * Math.PI * 3)) > 0.5 ? 2 : 1);
      if (t > 3) SP(10 + u * 4, 19 - u * 3, 1, "p");
    } else {
      paper(12, 15, 10, 2);
      if (t < 26) SP(14, 13, t < 23 ? 2 : 1, "p");
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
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
return omikuji_rack_8bit;
}
]);
