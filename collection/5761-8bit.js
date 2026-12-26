window.pixelBatch("5761-8bit",[
function(){
const card_catalog_8bit = (() => {
  // 図書の目録カード棚　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "3": "#3a9a4c", "4": "#72c24e", "5": "#bde66a", "7": "#2a55a8", "9": "#6fbcf0", "K": "#251728", "d": "#ec3d3c", "e": "#ff6a58", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "o": "#ffcb3d", "p": "#fff09a", "u": "#fff0de", "v": "#fffaf2", "E": "#e6eefc", "R": "#e06a22" };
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
    const o = f < 30 ? 1 : f < 36 ? (36 - f) / 6 : f < 42 ? 0 : (f - 41) / 7;
    rect(3, 18, 2, 2, "g"); rect(17, 18, 2, 2, "g");
    rect(2, 7, 18, 11, "h");
    rect(2, 7, 1, 11, "i");
    rect(19, 8, 1, 10, "g");
    rect(2, 6, 18, 1, "j");
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = 4 + c * 5, y = 8 + r * 3;
      if (r === 1 && c === 1) { rect(x, y, 4, 2, "K"); continue; }
      rect(x, y, 4, 2, "i");
      rect(x, y, 4, 1, "j");
      put(x + 1, y + 1, "p"); put(x + 2, y + 1, "o");
    }
    const d = Math.round(o * 3);
    const fy = 11 + d;
    if (d > 0) {
      rect(9, 12, 4, d, "f");
      layer(() => {
        for (let k = 0; k < 3; k++) {
          const wave = f < 30 ? Math.round(Math.sin(TAU * f / 16 - k * 1.6)) : 0;
          const up = Math.round(o * (6 - k * 1.5 + wave));
          const x = 8 + k;
          if (up > 0) {
            rect(x, fy - up, 4, up, k % 2 ? "E" : "v");
            put(x + k, fy - up - 1, ["d", "o", "9"][k]);
          }
        }
      });
    }
    layer(() => {
      rect(8, fy, 6, 3, "i");
      rect(8, fy, 6, 1, "j");
      put(10, fy + 1, "u"); put(11, fy + 1, "u");
      put(10, fy + 2, "o");
    });
    rect(3, 4, 5, 1, "e"); rect(3, 5, 5, 1, "7");
    rect(15, 4, 3, 2, "R");
    rect(14, 2, 5, 2, "3");
    put(15, 2, "4"); put(17, 2, "5");
    if (o === 1 && f < 30) {
      sparkle(5, 2, f % 8 < 4 ? 1 : 0, "o");
      sparkle(12, 3, f % 8 < 4 ? 0 : 1, "o");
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
return card_catalog_8bit;
},
function(){
const jaljeera_8bit = (() => {
  // 香辛料のジャルジーラ　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "2": "#1f6e4a", "3": "#3a9a4c", "4": "#72c24e", "5": "#bde66a", "8": "#3f86d6", "K": "#251728", "W": "#ffffff", "b": "#a3162a", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "u": "#fff0de", "v": "#fffaf2" };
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
    const t = f / 48;
    rect(4, 19, 14, 1, "b");
    poly([[3.5, 9], [17.5, 9], [14.5, 19.5], [6.5, 19.5]], (x) => x < 6 ? "j" : x < 11 ? "i" : x < 14 ? "h" : "g");
    for (let x = 6; x <= 14; x += 2) put(x, x % 4 === 2 ? 15 : 16, "u");
    rect(6, 14, 9, 1, "g");
    ell(10.5, 9.5, 7.5, 2.6, "j");
    ell(10.5, 9.5, 6.2, 1.7, "2");
    rect(6, 9, 7, 1, "3");
    put(7, 10, "4"); put(8, 10, "4");
    for (let k = 0; k < 3; k++) {
      const x = [9, 12, 6][k], y = [10, 9, 9][k] + Math.round(Math.sin(TAU * t * 3 + k * 2.1) * 0.6);
      put(x, y, "o"); put(x + 1, y, "n");
    }
    const sway = Math.round(Math.sin(TAU * t));
    line(7, 9, 6, 6, "2");
    layer(() => {
      ell(4 + sway, 5, 2.4, 1.4, "3");
      ell(8 + sway, 5, 2, 1.3, "2");
      ell(6 + sway, 3, 1.3, 1.6, "4");
      put(3 + sway, 4, "5"); put(6 + sway, 2, "5");
    });
    layer(() => {
      ell(17, 7.5, 2.6, 2.6, "o");
      ell(17, 7.5, 1.5, 1.5, "p");
      put(17, 7, "v"); put(16, 8, "v"); put(18, 8, "v");
    });
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = [10, 13, 12][k], y = 1 + p * p * 7;
      if (p < 0.85) { glint(x, y, "o"); glint(x + 1, y, "n"); glint(x, y + 1, "n"); }
      else { glint(x - 2, 6, "8"); glint(x + 2, 6, "8"); }
    }
    for (let k = 0; k < 3; k++) {
      const p = (t * 3 + k * 0.31) % 1;
      if (p < 0.5) glint(8 + k * 3, p < 0.25 ? 10 : 9, "W");
    }
    const dy = Math.floor(((t * 2) % 1) * 3);
    glint(5, 12 + dy, "0"); glint(14, 14 + (dy + 1) % 3, "0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jaljeera_8bit;
},
function(){
const straw_rocket_8bit = (() => {
  // 吹いて飛ばすストローロケット　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "6": "#1d2f6b", "7": "#2a55a8", "8": "#3f86d6", "9": "#6fbcf0", "K": "#251728", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "o": "#ffcb3d", "v": "#fffaf2", "C": "#8893b6", "D": "#b9c4de" };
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
    const t = (f + 30) % 48;
    layer(() => {
      for (let k = 0; k <= 7; k++) {
        const x = 2 + k, y = 18 - k;
        rect(x, y, 2, 2, "8");
        put(x, y, "9"); put(x + 1, y + 1, "7");
      }
      put(4, 16, "v"); put(5, 17, "v");
      put(9, 11, "0"); put(10, 11, "0"); put(10, 12, "6");
    });
    if (t < 16) {
      const q = t / 15;
      const x = Math.round(3 + 6 * q), y = Math.round(17 - 6 * q);
      rect(x, y, 2, 2, "0");
      const k = t % 4;
      glint(1 + (k > 1 ? 1 : 0), 15 - k, "8"); glint(6 + (k > 1 ? 1 : 0), 20 - k, "8");
    }
    const P = q => {
      const r = 1 - q;
      return [r * r * 12 + 2 * r * q * 18 + q * q * 16, r * r * 8 + 2 * r * q * -4 + q * q * 17];
    };
    const rocket = (cx, cy, a) => {
      const ux = Math.sin(a), uy = -Math.cos(a), vx = -uy, vy = ux;
      const at = (l, w) => [cx + ux * l + vx * w, cy + uy * l + vy * w];
      layer(() => {
        poly([at(-1, -1), at(-4.2, -3.4), at(-3.6, -0.5)], "c");
        poly([at(-1, 1), at(-4.2, 3.4), at(-3.6, 0.5)], "b");
        poly([at(2, -1.8), at(2, 1.8), at(-3.4, 1.8), at(-3.4, -1.8)], "v");
        poly([at(5, 0), at(1.6, 2.2), at(1.6, -2.2)], "d");
        const w = at(0, 0);
        put(w[0], w[1], "8");
        const b = at(-2.5, 0);
        put(b[0], b[1], "o");
      });
    };
    if (t < 16) {
      rocket(12 + (t > 11 ? t % 2 : 0), 8, 0.78);
    } else if (t < 40) {
      const q = (t - 16) / 24;
      for (let s = q - 0.1; s > 0; s -= 0.1) { const p = P(s); glint(p[0], p[1], "8"); }
      const p = P(q), a = P(Math.max(0, q - 0.04)), b = P(Math.min(1, q + 0.04));
      rocket(Math.max(7, Math.min(15, Math.round(p[0]))), Math.max(6, Math.min(15, Math.round(p[1]))), Math.atan2(b[0] - a[0], a[1] - b[1]));
    } else {
      rocket(15, 15, 2.4);
      for (let k = 1; k < 8; k++) {
        if (k > (t - 40)) { const p = P(1 - k * 0.12); glint(p[0], p[1], "9"); }
      }
      if (t < 44) { glint(10 - (t - 40), 19, "C"); glint(19, 18 - (t - 40), "C"); }
    }
    if (t >= 16 && t < 22) {
      const r = Math.floor((t - 16) / 2);
      glint(7 - r, 8 - r, "D"); glint(13 + r, 13 + r, "D"); glint(6 - r, 10, "C");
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
return straw_rocket_8bit;
},
function(){
const wheelchair_basket_8bit = (() => {
  // 車いすバスケのシュート　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "6": "#1d2f6b", "7": "#2a55a8", "K": "#251728", "x": "#ff9a8a", "c": "#d02432", "d": "#ec3d3c", "g": "#733828", "h": "#9c5434", "o": "#ffcb3d", "v": "#fffaf2", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc", "R": "#e06a22", "T": "#ff9c32", "U": "#ffc46a", "N": "#d98e68", "O": "#f4b78a", "P": "#ffd9b3" };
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
    const t = (f + 14) % 48;
    const throwing = t >= 8;
    const up = throwing && t < 40;
    const roll = f * Math.PI / 12;
    rect(18, 3, 2, 7, "E");
    rect(19, 3, 1, 7, "C");
    rect(19, 10, 1, 10, "B");
    // 脚と座面
    rect(6, 14, 7, 2, "7");
    line(12, 15, 13, 18, "7"); line(13, 15, 14, 18, "6");
    rect(13, 18, 3, 2, "g");
    layer(() => {
      rect(4, 9, 5, 6, "c");
      rect(4, 9, 2, 6, "d");
      rect(4, 11, 5, 1, "v");
    });
    layer(() => {
      art([
        ".hhhh.",
        "hhhhhh",
        "oooooo",
        "ghOOKO",
        "gOOOOx",
        ".NOOO."
      ], 4, 3);
    });
    layer(() => {
      if (up) { line(7, 10, 10, 10, "O"); line(10, 9, 11, 7, "O"); put(11, 6, "P"); put(12, 6, "P"); }
      else { line(6, 10, 8, 13, "O"); line(8, 13, 11, 11, "O"); put(12, 10, "P"); put(12, 11, "N"); }
      rect(6, 9, 2, 2, "c");
    });
    layer(() => {
      for (let y = 10; y <= 20; y++) for (let x = 1; x <= 12; x++) {
        const d = Math.hypot(x - 7, y - 15);
        if (d <= 4.6 && d > 3.4) put(x, y, "B");
        else if (d <= 3.4 && d > 2.5) put(x, y, "d");
      }
      for (let k = 0; k < 4; k++) {
        const a = roll + k * Math.PI / 2;
        line(7, 15, 7 + Math.cos(a) * 2.4, 15 + Math.sin(a) * 2.4, "D");
      }
      put(7, 15, "o");
    });
    put(16, 19, "A"); put(17, 19, "D");
    let bx, by;
    if (!throwing) { bx = 13; by = 9; }
    else if (t < 32) {
      const q = (t - 8) / 24, r = 1 - q;
      bx = r * r * 12 + 2 * r * q * 14 + q * q * 15;
      by = r * r * 4 + 2 * r * q * -1 + q * q * 7;
    } else if (t < 40) { bx = 15; by = 7 + (t - 32) * 0.9; }
    else { const q = (t - 40) / 8; bx = 15 - q * 2; by = 14 - q * 5 + Math.sin(q * Math.PI) * 3; }
    bx = Math.round(bx); by = Math.round(by);
    layer(() => {
      rect(bx - 1, by - 1, 3, 3, "T");
      put(bx - 1, by - 1, "U"); put(bx, by, "g"); put(bx + 1, by + 1, "R");
    });
    rect(12, 9, 6, 1, "R");
    const sh = t >= 32 && t < 40 ? f % 2 : 0;
    for (const p of [[13, 10], [15, 10], [17, 10], [14, 11], [16, 11], [13 + sh, 12], [15 + sh, 12], [17 - sh, 12]]) glint(p[0], p[1], "C");
    if (t >= 33 && t < 39) sparkle(15, 3, t % 2 ? 2 : 1, "o");
    if (throwing && t < 20) { glint(14, 2, "R"); glint(15, 1, "R"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wheelchair_basket_8bit;
},
function(){
const gazpacho_8bit = (() => {
  // 冷製トマトスープのガスパチョ　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "2": "#1f6e4a", "5": "#bde66a", "9": "#6fbcf0", "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "o": "#ffcb3d", "p": "#fff09a", "D": "#b9c4de", "E": "#e6eefc", "Q": "#a8401c", "R": "#e06a22" };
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
    const t = f / 48;
    ell(10.5, 17.5, 8.5, 2, "E");
    rect(5, 19, 12, 1, "D");
    for (let y = 9; y <= 17; y++) for (let x = 1; x <= 20; x++) {
      const u = (x - 10.5) / 9, v = (y - 9) / 8.6;
      if (u * u + v * v >= 1) continue;
      const rim = u * u * 1.35 + v * v * 1.2 >= 1;
      put(x, y, rim ? "0" : u < -0.45 ? "R" : u > 0.45 ? "b" : v > 0.62 ? "c" : "Q");
    }
    ell(10.5, 9, 9, 4.3, "0");
    ell(10.5, 9.2, 7.6, 3.1, "c");
    ell(10.5, 9.4, 6.6, 2.4, "R");
    for (let k = 0; k < 12; k++) {
      const r = 0.25 + k / 12 * 0.65;
      const a = k * 0.6 + TAU * t;
      put(10.5 + Math.cos(a) * r * 6.8, 9.4 + Math.sin(a) * r * 2.6, k % 4 === 0 ? "p" : "o");
    }
    const items = [];
    for (let k = 0; k < 2; k++) items.push({ a: TAU * (t + k / 2), r: 0.62, type: 0 });
    for (let k = 0; k < 2; k++) items.push({ a: TAU * (t + k / 2 + 0.25), r: 0.7, type: 1 + k });
    items.sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
    for (const it of items) {
      const x = Math.round(10.5 + Math.cos(it.a) * it.r * 6 - 0.5), y = Math.round(8.6 + Math.sin(it.a) * it.r * 2.2);
      if (it.type === 0) { rect(x, y, 3, 2, "W"); put(x, y + 1, "0"); put(x + 2, y + 1, "9"); }
      else if (it.type === 1) { rect(x, y, 2, 1, "5"); rect(x, y + 1, 2, 1, "2"); }
      else { put(x, y, "x"); put(x + 1, y, "d"); put(x, y + 1, "a"); }
    }
    line(4, 12, 6, 15, "W");
    put(16, 12, "E");
    if (f % 24 < 8) sparkle(4, 4, f % 24 < 4 ? 1 : 0, "0");
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = [5, 10, 16][k], y = 4 - p * 3;
      glint(x, y, "9"); glint(x, y + 1, "0");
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
return gazpacho_8bit;
},
function(){
const laser_engraver_8bit = (() => {
  // 卓上レーザー彫刻機　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "2": "#1f6e4a", "4": "#72c24e", "5": "#bde66a", "K": "#251728", "d": "#ec3d3c", "e": "#ff6a58", "f": "#4a2320", "g": "#733828", "i": "#c47a45", "j": "#e3a566", "o": "#ffcb3d", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc", "Q": "#a8401c", "R": "#e06a22", "T": "#ff9c32", "U": "#ffc46a" };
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
    const t = f / 48;
    const prog = Math.min(1, (f + 14) % 48 / 40);
    const hx = Math.round(10.5 + Math.sin(TAU * f / 16) * 4);
    rect(2, 15, 18, 4, "C");
    rect(2, 15, 18, 1, "E");
    rect(2, 18, 18, 1, "B");
    put(3, 19, "A"); put(4, 19, "A"); put(17, 19, "A"); put(18, 19, "A");
    rect(4, 16, 6, 2, "A");
    rect(5, 17, Math.max(1, Math.round(4 * prog)), 1, "4");
    rect(13, 16, 2, 2, "d"); put(13, 16, "e");
    put(17, 17, f % 8 < 4 ? "5" : "2");
    rect(3, 4, 16, 11, "R");
    rect(4, 3, 14, 1, "T");
    rect(3, 4, 16, 1, "T");
    rect(3, 4, 1, 11, "T");
    rect(18, 5, 1, 10, "Q");
    rect(5, 6, 12, 8, "g");
    rect(5, 6, 12, 1, "f");
    rect(6, 11, 10, 1, "j");
    rect(5, 12, 12, 2, "j");
    rect(5, 14, 12, 1, "i");
    const star = [[10, 11], [11, 11], [10, 12], [11, 12], [9, 12], [12, 12], [8, 11], [13, 11], [9, 13], [12, 13]];
    const n = Math.round(prog * star.length);
    for (let k = 0; k < n; k++) put(star[k][0], star[k][1], prog >= 1 ? "g" : "f");
    rect(5, 7, 12, 1, "D");
    rect(hx - 1, 6, 3, 3, "B");
    rect(hx - 1, 6, 3, 1, "D");
    put(hx, 8, f % 4 < 2 ? "e" : "d");
    put(hx, 9, "d"); put(hx, 10, "e");
    sparkle(hx, 11, f % 3 === 0 ? 1 : 0, "o");
    glint(15, 7, "U"); glint(16, 6, "U");
    for (let k = 0; k < 2; k++) {
      const p = (t * 4 + k / 2) % 1;
      glint(hx + 1 + p * 2, 10 - p * 3, p < 0.5 ? "D" : "C");
    }
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      const x = 14 + p * 4, y = 2 - p;
      glint(x, y, "D"); glint(x + 1, y, "C");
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
return laser_engraver_8bit;
},
function(){
const sunflower_field_8bit = (() => {
  // 一面のひまわり畑　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "1": "#14453d", "2": "#1f6e4a", "3": "#3a9a4c", "4": "#72c24e", "7": "#2a55a8", "8": "#3f86d6", "9": "#6fbcf0", "K": "#251728", "W": "#ffffff", "f": "#4a2320", "g": "#733828", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "E": "#e6eefc" };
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
    const ph = TAU * f / 48;
    for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) {
      if ((x === 2 || x === 19) && (y === 2 || y === 19)) continue;
      put(x, y, y < 4 ? "7" : y < 6 ? "8" : y < 8 ? "9" : y < 10 ? "0" : y < 14 ? "2" : "1");
    }
    const inner = (x, y, c) => { if (x >= 2 && x <= 19 && y >= 2 && y <= 19) put(x, y, c); };
    for (const [bx, y] of [[3, 4], [13, 7]]) {
      const x = 2 + ((bx + Math.floor(f * 18 / 48)) % 18);
      for (const [ox, oy, c] of [[0, 0, "W"], [1, 0, "W"], [1, -1, "W"], [2, -1, "W"], [2, 0, "W"], [3, 0, "W"], [0, 1, "E"], [1, 1, "E"], [2, 1, "E"], [3, 1, "E"]]) {
        const px = x + ox > 19 ? x + ox - 18 : x + ox;
        inner(px, y + oy, c);
      }
    }
    rect(2, 9, 18, 1, "3");
    rect(5, 8, 4, 1, "3");
    for (let r = 0; r < 2; r++) {
      const sw = Math.round(Math.sin(ph + r) * 0.6);
      for (let x = 3 + r; x <= 18; x += 3) {
        inner(x + sw, 10 + r * 2, "o");
        inner(x + sw, 11 + r * 2, r ? "n" : "4");
        if (r) inner(x + sw + 1, 10 + r * 2, "p");
      }
    }
    const big = (bx, y, o) => {
      const x = bx + Math.round(Math.sin(ph + o) * 0.8);
      line(x, y + 2, bx, 19, "3");
      inner(bx - 1, 19, "4"); inner(bx + 1, 18, "4");
      layer(() => {
        art([
          ".ooo.",
          "oppoo",
          "opgpo",
          "oopon",
          ".non."
        ], x - 2, y - 2);
        put(x - 1, y, "g"); put(x + 1, y, "g"); put(x, y - 1, "g"); put(x, y + 1, "g"); put(x, y, "f");
      }, "1");
    };
    big(5, 14, 0.5);
    big(16, 13, 1.4);
    big(10, 17, 0);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sunflower_field_8bit;
},
function(){
const tundra_polygons_8bit = (() => {
  // 凍土の多角形模様　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "2": "#1f6e4a", "3": "#3a9a4c", "4": "#72c24e", "8": "#3f86d6", "9": "#6fbcf0", "K": "#251728", "W": "#ffffff", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "v": "#fffaf2", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc" };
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
    const ph = TAU * f / 48;
    poly([[1.5, 9], [6, 14.5], [16, 14.5], [20.5, 9], [20.5, 13.5], [16, 19.5], [6, 19.5], [1.5, 13.5]], (x, y) => x < 6 ? "g" : x > 15 ? "f" : y > 17 ? "g" : "h");
    put(5, 14, "i"); put(9, 17, "i"); put(14, 18, "i"); put(17, 14, "h");
    rect(7, 19, 9, 1, "C");
    const seeds = [[5, 7], [11, 6], [17, 7], [8, 11], [14, 11], [3, 12], [19, 12], [11, 15]];
    const cover = 0.5 - 0.5 * Math.cos(ph + 1.6);
    const edge = -1 + cover * 24;
    poly([[1.2, 9], [6, 4], [16, 4], [20.8, 9], [16, 14.5], [6, 14.5]], (x, y) => {
      let d1 = 99, d2 = 99, id = 0;
      for (let k = 0; k < seeds.length; k++) {
        const d = Math.hypot(x - seeds[k][0], (y - seeds[k][1]) * 1.25);
        if (d < d1) { d2 = d1; d1 = d; id = k; } else if (d < d2) d2 = d;
      }
      const frost = x + (y - 9) * 0.5 + Math.sin(y * 1.8) < edge;
      if (d2 - d1 < 0.9) {
        if (frost) return "9";
        return (x + y - Math.floor(f / 2) + 48) % 8 < 1 ? "W" : "8";
      }
      if (frost) return (x * 7 + y * 13) % 7 === 0 ? "D" : "E";
      return ["3", "2", "4"][id % 3];
    });
    for (const [x, y, o] of [[4, 7, 0], [18, 10, 2], [12, 4, 4]]) {
      const s = Math.round(Math.sin(ph * 2 + o) * 0.7);
      put(x, y, "2");
      put(x + s, y - 1, "W"); put(x + s + 1, y - 1, "v");
    }
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k * 0.29) % 1;
      glint(5 + k * 6 + Math.sin(p * 8 + k), 1 + p * 3, k % 2 ? "8" : "9");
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
return tundra_polygons_8bit;
},
function(){
const revolving_lantern_8bit = (() => {
  // 影が巡る走馬灯　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "K": "#251728", "c": "#d02432", "d": "#ec3d3c", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "Q": "#a8401c", "R": "#e06a22", "T": "#ff9c32", "U": "#ffc46a" };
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
    const horse = [
      "....##.",
      "#..###.",
      ".#####.",
      ".####..",
      ".#..#..",
      "#...#.."
    ];
    const boat = [
      "...#...",
      "..##...",
      ".###...",
      "...#...",
      "#######",
      ".#####."
    ];
    const flick = [0, 1, 0, 0, 1, 1, 0, 1][Math.floor(f / 2) % 8];
    const off = Math.floor(f / 2);
    rect(10, 2, 2, 1, "o");
    rect(8, 3, 6, 1, "h");
    rect(5, 4, 12, 1, "j");
    rect(4, 5, 14, 1, "i");
    rect(3, 6, 16, 1, "g");
    put(2, 5, "i"); put(2, 4, "g"); put(19, 5, "i"); put(19, 4, "g");
    for (let y = 7; y <= 15; y++) for (let x = 4; x <= 17; x++) {
      const side = x < 6 || x > 15;
      const r = Math.hypot((x - 10.5) * 0.8, y - 11) - flick;
      const m = (x - 4 + off) % 24;
      const row = y - 9;
      let dark = false;
      if (row >= 0 && row < 6) {
        if (m < 7) dark = horse[row][m] === "#";
        else if (m >= 12 && m < 19) dark = boat[row][m - 12] === "#";
      }
      put(x, y, dark ? "f" : side ? (x < 11 ? "R" : "Q") : r < 3 ? "p" : r < 5 ? "o" : "T");
    }
    rect(4, 7, 1, 9, "g"); rect(17, 7, 1, 9, "g");
    rect(4, 7, 14, 1, "n");
    rect(3, 16, 16, 1, "i");
    rect(5, 17, 12, 1, "g");
    const sw = Math.round(Math.sin(TAU * f / 48));
    put(10 + sw, 18, "o"); put(11 + sw, 18, "n");
    put(10 + sw, 19, "d"); put(11 + sw, 19, "c");
    for (const y of [9, 13]) { glint(1 + flick, y, "U"); glint(20 - flick, y, "U"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return revolving_lantern_8bit;
},
function(){
const crumhorn_8bit = (() => {
  // 鉤形の古笛クルムホルン　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "8": "#3f86d6", "K": "#251728", "c": "#d02432", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "j": "#e3a566", "o": "#ffcb3d", "p": "#fff09a", "t": "#ecd2b8", "v": "#fffaf2", "N": "#d98e68", "P": "#ffd9b3" };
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
    const closed = Math.floor(f / 8);
    const bob = Math.round(Math.sin(TAU * f / 24) * 0.6);
    const y = d => d + bob;
    rect(5, y(2), 2, 2, "t");
    rect(4, y(4), 4, 12, "h");
    rect(4, y(4), 1, 12, "j");
    rect(7, y(4), 1, 12, "g");
    art([
      "jhhg......hhg",
      ".jhhg....ghhg",
      ".jhhhhhhhhhg.",
      "..ggggggggg.."
    ], 4, y(15));
    rect(14, y(11), 3, 4, "h");
    put(14, y(11), "j"); rect(16, y(12), 1, 3, "g");
    rect(13, y(9), 5, 2, "h");
    rect(13, y(8), 5, 1, "o");
    rect(14, y(8), 3, 1, "f");
    put(13, y(8), "p");
    rect(4, y(5), 4, 1, "o"); put(4, y(5), "p");
    rect(4, y(14), 4, 1, "o"); put(4, y(14), "p");
    for (let k = 0; k < 4; k++) {
      const hy = y(7 + k * 2);
      if (k < closed) { rect(5, hy, 3, 1, "P"); put(8, hy, "N"); put(5, hy, "v"); }
      else put(5, hy, "K");
    }
    const note = (x, ny, c) => {
      glint(x, ny, c); glint(x + 1, ny, c); glint(x + 1, ny - 1, c); glint(x + 1, ny - 2, c); glint(x + 2, ny - 2, c);
    };
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      note(Math.round(13 + p * 3 - k * 3), Math.round(6 - p * 3), ["8", "c"][k]);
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
return crumhorn_8bit;
}
]);
