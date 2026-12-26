window.pixelBatch("5891-8bit",[
function(){
const gogatsu_kabuto_8bit = (() => {
  // 端午の兜飾り　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", V: "#2b2438", X: "#463e58", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    o: "#ffcb3d", p: "#fff09a", W: "#ffffff", H: "#3f9c45", M: "#5d6580", Y: "#9c62c4"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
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
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
      return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    part(() => {
      rect(4, 17, 14, 2, (x, y) => y === 17 ? "M" : x < 9 ? "X" : "V");
      px(5, 19, "V"); px(6, 19, "V"); px(15, 19, "V"); px(16, 19, "V");
    });
    px(8, 18, "o"); px(13, 18, "o");
    const sw = Math.round(Math.sin(f * TAU / 24) * 0.6);
    for (const x of [2, 19]) {
      line(x, 12, x, 19, "H");
      part(() => { rect(x - (x > 10 ? 1 : 0) + (x > 10 ? sw : -sw) * 0, 10 + (x > 10 ? sw : -sw), 2, 3, "Y"); px(x, 11 + (x > 10 ? sw : -sw), "o"); });
    }
    part(() => {
      poly([[6, 12], [15, 12], [18, 16.5], [3, 16.5]], (x, y) => y === 14 || y === 16 ? "o" : x % 3 === 0 ? "c" : "X");
    });
    part(() => {
      ell(10.5, 11.5, 5, 4.5, (x, y) => y > 12 ? null : x < 8 ? "M" : x < 13 ? "X" : "V");
      rect(6, 12, 10, 1, "o");
    });
    const horn = (s) => {
      const X = x => 10.5 + s * x;
      const pts = [[X(1.5), 8], [X(4.5), 7], [X(6.5), 5], [X(7), 2]];
      part(() => {
        seg(pts[0][0], pts[0][1], pts[1][0], pts[1][1], 1.2, "o");
        seg(pts[1][0], pts[1][1], pts[2][0], pts[2][1], 1.2, "o");
        seg(pts[2][0], pts[2][1], pts[3][0], pts[3][1], 0.7, "o");
      });
      const t = ((f + (s > 0 ? 8 : 0)) % 24) / 16;
      if (t < 1) {
        const i = Math.min(2, Math.floor(t * 3)), u = t * 3 - i;
        spark(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, 1, "p");
      }
    };
    horn(-1);
    horn(1);
    part(() => { rect(9, 7, 4, 4, "o"); rect(10, 8, 2, 2, "d"); px(10, 8, "e"); });
    for (const x of [7, 14]) { px(x, 13, "d"); px(x + (x < 10 ? 1 : -1), 14, "d"); px(x + (x < 10 ? 2 : -2), 15, "d"); px(x + (x < 10 ? 1 : -1) + sw, 16, "e"); }
    rect(10, 15, 2, 2, "d");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gogatsu_kabuto_8bit;
},
function(){
const timbales_8bit = (() => {
  // 金属胴のティンバレス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", v: "#fffaf2",
    W: "#ffffff", j: "#e8a85a", J: "#f8d492", L: "#3a3f55", M: "#5d6580", N: "#8b95ad",
    O: "#bcc6d8", P: "#e4ebf5"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const beat = f % 12;
    const hitL = beat < 3, hitR = beat >= 6 && beat < 9, hitBell = f % 24 >= 15 && f % 24 < 18;
    part(() => {
      line(10, 6, 10, 19, "O"); line(11, 6, 11, 19, "M");
      line(10, 16, 6, 19, "N"); line(11, 16, 15, 19, "M");
    });
    const drum = (x, hit) => {
      const y = 11 + (hit ? 1 : 0);
      part(() => {
        rect(x, y, 8, 5, (xx) => xx === x + 1 ? "W" : xx < x + 3 ? "P" : xx < x + 6 ? "O" : "N");
        rect(x + 1, y + 5, 6, 1, "M");
      });
      px(x + 2, y + 3, "L"); px(x + 5, y + 3, "L"); px(x + 2, y + 4, "L"); px(x + 5, y + 4, "L");
      part(() => {
        rect(x, y - 1, 8, 2, "O");
        rect(x + 1, y - 2, 6, 4, "O");
        rect(x + 1, y - 1, 6, 2, hit ? "p" : "v");
      });
    };
    drum(2, hitL);
    drum(12, hitR);
    const bs = hitBell ? (f % 2 ? 1 : -1) : 0;
    part(() => {
      poly([[8.6 + bs, 3], [12.4 + bs, 3], [14 + bs, 7.5], [7 + bs, 7.5]], (x) => x < 10 ? "o" : x < 12 ? "n" : "m");
      line(8 + bs, 7, 13 + bs, 7, "p");
    });
    const stick = (bx, by, hx, hy, up, hit) => {
      line(bx, by - Math.round(up * 0.4), hx, hy - up, "j");
      dot(hx, hy - up, "J");
      if (hit) { dot(hx - 2, hy - 2, "o"); dot(hx + 2, hy - 2, "o"); dot(hx, hy - 3, "p"); }
    };
    const lift = t => t < 3 ? 0 : Math.round(4 * Math.sin((t - 3) / 9 * Math.PI));
    stick(2, 4, 6, 10, lift(beat), hitL);
    stick(19, 4, 15, 10, lift((beat + 6) % 12), hitR);
    if (hitBell) { spark(15, 3, 1, "p"); spark(6, 3, 1, "p"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return timbales_8bit;
},
function(){
const colugo_8bit = (() => {
  // 滑空するヒヨケザル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", u: "#efe7dd", W: "#ffffff", f: "#4a2418", g: "#733828", h: "#9c5430",
    i: "#c47a3c", J: "#f8d492", D: "#57b4ee", E: "#b4e8ff", H: "#3f9c45", I: "#74c84c",
    z: "#d4875a", l: "#f0b480"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    f = (f + 24) % N;
    part(() => {
      rect(2, 2, 2, 18, (x, y) => (x === 3 && (y + 2) % 5 < 3) ? "f" : x < 3 ? "h" : "g");
    });
    part(() => { rect(2, 2, 4, 2, "H"); px(3, 2, "I"); });
    let spread, cx, cy;
    if (f < 9) { spread = 0; cx = 8; cy = 11; }
    else if (f < 18) { const t = ease(f, 9, 18); spread = t; cx = 8 + 3 * t; cy = 11 - Math.sin(t * Math.PI); }
    else if (f < 37) { spread = 1; cx = 11 + Math.sin((f - 18) * Math.PI / 19); cy = 11 + Math.round(ease(f, 18, 37)); }
    else { const t = ease(f, 37, 47); spread = 1 - t; cx = 11 - 3 * t; cy = 12 - t; }
    cx = Math.round(cx); cy = Math.round(cy);
    const w = 3 + 4 * spread, hu = 2 + 2 * spread, hd = 5 + 2 * spread;
    const flap = spread > 0.9 ? Math.round(Math.sin(f * TAU / 8) * 0.6) : 0;
    part(() => { line(cx, cy + 4, cx + 1, cy + 7, "g"); line(cx + 1, cy + 7, cx + Math.round(Math.sin(f * 0.5)), cy + 8, "h"); });
    part(() => {
      poly([[cx - 2, cy - 2], [cx - w - 0.5, cy - hu - flap], [cx - w * 0.5, cy + 2], [cx - w - 0.5, cy + hd + flap], [cx, cy + 3], [cx + w + 0.5, cy + hd + flap], [cx + w * 0.5, cy + 2], [cx + w + 0.5, cy - hu - flap], [cx + 2, cy - 2]], (x, y) => {
        if ((x * 3 + y * 5 - cx * 3 - cy * 5 + 70) % 7 === 0) return "u";
        return x < cx ? "l" : "z";
      });
      line(cx, cy, cx - w, cy - hu - flap, "h"); line(cx, cy, cx + w, cy - hu - flap, "h");
      line(cx, cy + 2, cx - w, cy + hd + flap, "h"); line(cx, cy + 2, cx + w, cy + hd + flap, "h");
    });
    rect(cx - 1, cy, 3, 5, (x, y) => y < cy + 2 ? "h" : "i");
    const hy = cy - 4;
    part(() => {
      px(cx - 3, hy - 3, "h"); px(cx + 3, hy - 3, "h");
      rect(cx - 2, hy - 2, 5, 1, "i");
      rect(cx - 3, hy - 1, 7, 4, "i");
      rect(cx - 2, hy + 2, 5, 1, "J");
    });
    px(cx, hy - 1, "h"); px(cx, hy - 2, "f");
    const blink = f >= 30 && f < 32;
    for (const s of [-1, 1]) {
      const ex = cx + (s < 0 ? -2 : 1);
      if (blink) rect(ex, hy + 1, 2, 1, "K");
      else { rect(ex, hy, 2, 2, "K"); px(ex, hy, "W"); }
    }
    px(cx, hy + 2, "f");
    if (f >= 14 && f < 38) {
      for (let k = 0; k < 2; k++) {
        const x = cx - w - 1 - ((f + k * 3) % 4), y = cy + 1 + k * 7;
        dot(x, y, "E"); dot(x + 1, y, "D");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return colugo_8bit;
},
function(){
const pizza_peel_8bit = (() => {
  // ピザ窯の長柄べら　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", c: "#d02432", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a",
    t: "#d5cbd2", v: "#fffaf2", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a",
    J: "#f8d492", H: "#3f9c45", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", r: "#f07a24",
    w: "#ffa53c", y: "#a8583c", z: "#d4875a"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const go = f < 8 ? 0 : f < 20 ? ease(f, 8, 20) : f < 30 ? 1 : 1 - ease(f, 30, 42);
    part(() => {
      ell(14, 9, 5.8, 7, (x, y) => y > 11 ? null : (y % 3 === 0 || (x + Math.floor(y / 3) * 2) % 4 === 0) ? "M" : x < 13 ? "O" : "N");
      rect(9, 12, 11, 8, (x, y) => (y % 3 === 1 || (x + Math.floor(y / 3) * 2) % 4 === 0) ? "g" : x < 14 ? "z" : "y");
      rect(8, 11, 12, 2, (x, y) => y === 11 ? "O" : "N");
    });
    ell(14, 10, 4.2, 5, (x, y) => y < 11 ? "U" : null);
    for (let k = 0; k < 4; k++) {
      const x = 11 + k * 2, h = 2 + Math.round(1.2 * Math.sin(f * TAU / 8 + k * 2.1)) + (k === 1 || k === 2 ? 2 : 0);
      rect(x, 11 - h, 2, h, "d");
      rect(x, 11 - Math.ceil(h / 2), 2, Math.ceil(h / 2), "r");
      px(x + (k % 2), 10, "o");
    }
    const ox = Math.round(go * 8);
    const cx = 6 + ox, cy = 13;
    part(() => { line(2, 19 - Math.round(go * 2), cx - 3, cy + 2, "i"); line(3, 19 - Math.round(go * 2), cx - 2, cy + 2, "h"); });
    part(() => { rect(cx - 3, cy, 8, 3, (x, y) => y > cy + 1 ? "h" : "j"); rect(cx - 2, cy + 3, 6, 1, "h"); });
    part(() => {
      rect(cx - 3, cy - 1, 8, 2, "J");
      rect(cx - 2, cy - 2, 6, 4, "J");
      rect(cx - 2, cy - 1, 6, 2, "o");
    });
    px(cx - 1, cy - 1, "c"); px(cx + 2, cy, "c"); px(cx, cy, "H"); px(cx + 3, cy - 1, "d"); px(cx + 1, cy - 1, "p");
    if (go > 0.6) {
      for (let x = cx - 2; x <= cx + 4; x += 2) dot(x, cy - 3 - ((x + f) % 2), "w");
    } else {
      for (let k = 0; k < 2; k++) {
        const t = (f + k * 6) % 12;
        dot(cx - 1 + k * 3 + Math.sin(t * 0.8) * 0.7, cy - 4 - t * 0.5, t < 6 ? "v" : "t");
      }
    }
    const t = (f % 24) / 24;
    dot(18 + Math.sin(f * TAU / 12) * 0.7, 5 - t * 4, "O");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pizza_peel_8bit;
},
function(){
const crepe_maker_8bit = (() => {
  // 丸いクレープ焼き器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", V: "#2b2438", X: "#463e58", b: "#a3162a", d: "#ec3d3c", e: "#ff6a58",
    p: "#fff09a", v: "#fffaf2", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    I: "#74c84c", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const spin = ease(f, 6, 30);
    const R = f < 6 ? 3 : 3 + 4.5 * spin;
    const cook = ease(f, 28, 42);
    part(() => {
      ell(10.5, 15.5, 9, 4, (x) => x < 5 ? "O" : x < 9 ? "P" : x < 15 ? "O" : "N");
    });
    px(10, 18, "d"); px(11, 18, "d"); px(10, 17, "e");
    px(6, 17, f % 12 < 6 ? "e" : "b"); px(15, 17, "I");
    part(() => {
      ell(10.5, 12.5, 9, 4.6, "N");
      ell(10.5, 12.5, 8, 3.8, (x, y) => (x - 10.5) + (y - 12) * 2.5 < -6 ? "X" : "V");
    });
    ell(10.5, 12.5, R, Math.max(1.4, R * 0.46), (x, y, d) => {
      if (d > 0.55) return cook > 0.6 ? "h" : cook > 0.25 ? "i" : "J";
      if (cook > 0.5 && (x * 3 + y * 5) % 7 === 0) return "j";
      return cook < 0.3 && x + y * 2 < 33 ? "p" : "J";
    });
    const a = spin * TAU * 3 + 0.6;
    const up = f < 32 ? 0 : f < 40 ? ease(f, 32, 38) : 1 - ease(f, 42, 47);
    const rr = Math.max(4, R - 0.5);
    const ex = 10.5 + Math.cos(a) * rr * (1 - up), ey = 12.5 + Math.sin(a) * rr * 0.43 * (1 - up) - up * 4;
    const mx = 10.5 + up, my = 12 - up * 4;
    part(() => { line(mx, my, ex, ey, "i"); line(mx, my - 1, mx + 4, my - 6, "j"); px(mx + 4, my - 7, "J"); px(mx + 5, my - 7, "h"); });
    if (f >= 6 && f < 30) {
      for (let k = 1; k < 5; k++) {
        const t = a - k * 0.4;
        dot(10.5 + Math.cos(t) * (R - 0.5), 12.5 + Math.sin(t) * (R - 0.5) * 0.46, "v");
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      if (cook < 0.1 && f < 28) continue;
      const x = 4 + k * 3 + (k === 2 ? 1 : 0);
      for (let s = 0; s < 3; s++) {
        const y = 8 - t * 0.2 - s;
        dot(x + Math.sin((s + t) * 0.9) * 0.7, y, s < 2 ? "O" : "P");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crepe_maker_8bit;
},
function(){
const scratch_art_8bit = (() => {
  // 削り絵の黒い画用紙　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", V: "#2b2438", X: "#463e58", e: "#ff6a58", o: "#ffcb3d", p: "#fff09a",
    t: "#d5cbd2", W: "#ffffff", i: "#c47a3c", j: "#e8a85a", J: "#f8d492", D: "#57b4ee",
    I: "#74c84c", T: "#bdea78", N: "#8b95ad", O: "#bcc6d8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    f = (f + 35) % N;
    part(() => { poly([[3, 4], [18, 2.5], [19.8, 18], [5, 20]], "t"); });
    part(() => { poly([[2, 3], [17, 1.5], [18.8, 17], [4, 19]], (x, y) => x + y < 12 ? "X" : "V"); });
    const path = [];
    const cx = 10, cy = 8;
    for (let i = 0; i <= 72; i++) {
      const a = i / 72 * TAU, r = 1.6 + 3.6 * Math.abs(Math.sin(a * 2));
      path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, ["e", "o", "I", "D"][Math.floor(i / 18) % 4]]);
    }
    for (let i = 0; i <= 10; i++) path.push([cx, cy + 4 + i * 0.6, "I"]);
    for (let i = 0; i <= 8; i++) { const t = i / 8; path.push([cx + 1 + 4 * t, 16 - 3 * t, "T"]); }
    const prog = f < 36 ? f / 36 : 1;
    const n = Math.max(2, Math.floor(path.length * prog));
    const erase = f < 43 ? 0 : (f - 42) / 6;
    for (let i = 0; i < n; i++) {
      const [x, y] = path[i];
      if (((i >> 2) * 37 % 97) < erase * 97) continue;
      px(x, y, path[i][2]);
    }
    if (f >= 34 && f < 43) { rect(cx - 1, cy - 1, 3, 3, "p"); spark(5, 5, f % 4 < 2 ? 2 : 1, "p"); spark(15, 16, f % 4 < 2 ? 1 : 2, "p"); }
    let [tx, ty] = path[n - 1];
    const away = f < 36 ? 0 : f < 43 ? ease(f, 36, 41) : 1 - ease(f, 43, 47);
    if (f >= 43) [tx, ty] = path[0];
    tx = Math.round(tx + away * 3); ty = Math.round(ty + away * 2);
    part(() => {
      line(tx + 2, ty - 2, Math.min(18, tx + 6), Math.max(2, ty - 6), "i");
      line(tx + 2, ty - 1, Math.min(19, tx + 7), Math.max(2, ty - 6), "j");
      px(tx + 1, ty - 1, "J"); px(tx, ty, "J");
    });
    if (f < 36) {
      for (let k = 0; k < 3; k++) {
        const t = (f + k * 3) % 9, s = k % 2 ? 1 : -1;
        dot(tx + s * (1 + t * 0.6), ty + t * t * 0.07 - t * 0.2, k % 2 ? "O" : "N");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return scratch_art_8bit;
},
function(){
const tower_parking_8bit = (() => {
  // 機械式の立体駐車塔　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", C: "#3280c8", E: "#b4e8ff", I: "#74c84c",
    M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    part(() => {
      rect(3, 4, 2, 16, (x) => x < 4 ? "e" : "c");
      rect(17, 4, 2, 16, (x) => x < 18 ? "c" : "b");
      rect(5, 2, 12, 2, (x) => x < 11 ? "e" : "c");
    });
    rect(5, 4, 12, 1, "P");
    line(10, 5, 10, 14, "M"); line(11, 5, 11, 14, "N");
    px(10, 2, f % 12 < 6 ? "p" : "o"); px(11, 2, "o");
    const H = 7, W = 6, P = 2 * H + 2 * W;
    const paints = ["d", "C", "o", "I"];
    for (let k = 0; k < 4; k++) {
      const s = (k * P / 4 + f * P / N) % P;
      let x, y;
      if (s < H) { x = 7; y = 14 - s; }
      else if (s < H + W) { x = 7 + (s - H); y = 7; }
      else if (s < 2 * H + W) { x = 13; y = 7 + (s - H - W); }
      else { x = 13 - (s - 2 * H - W); y = 14; }
      x = Math.round(x); y = Math.round(y);
      const col = paints[(k - Math.floor((k * P / 4 + f * P / N) / P) + 8) % 4];
      part(() => {
        rect(x, y - 2, 3, 1, col);
        rect(x - 1, y - 1, 5, 2, col);
        px(x + 1, y - 2, "E");
        px(x - 1, y, "p"); px(x + 3, y, "p");
      });
      px(x, y + 1, "U"); px(x + 2, y + 1, "U");
    }
    const open = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 34 ? 1 : 1 - ease(f, 34, 44);
    part(() => {
      rect(6, 16, 10, 4, "U");
      if (open > 0.5) {
        rect(9, 17, 4, 1, "o"); rect(8, 18, 6, 1, "n"); px(9, 19, "M"); px(12, 19, "M");
      }
      const h = Math.round(4 - 3 * open);
      rect(6, 16, 10, h, (x, y) => (y - 16) % 2 ? "O" : "P");
      rect(6, 15 + h, 10, 1, (x) => x % 4 < 2 ? "o" : "n");
    });
    px(18, 16, open > 0.5 ? "I" : "d");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tower_parking_8bit;
},
function(){
const chicken_leg_hut_8bit = (() => {
  // 鶏脚で歩く魔女の小屋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", c: "#d02432", d: "#ec3d3c", n: "#cf8d1e", o: "#ffcb3d",
    p: "#fff09a", t: "#d5cbd2", v: "#fffaf2", g: "#733828", h: "#9c5430", i: "#c47a3c",
    j: "#e8a85a", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", Q: "#3c2058", R: "#6a3a94",
    Y: "#9c62c4"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / 24;
    const liftL = Math.round(Math.max(0, Math.sin(ph)) * 2), liftR = Math.round(Math.max(0, -Math.sin(ph)) * 2);
    const face = f < 24 ? -1 : 1;
    const turning = (f >= 22 && f < 26) || f >= 46 || f < 2;
    const bob = liftL > 1 || liftR > 1 ? -1 : 0;
    const leg = (x, lift) => {
      const fy = 19 - lift, d = turning ? 0 : face;
      part(() => {
        line(x, 14, x + d, 16, "o"); line(x + 1, 14, x + 1 + d, 16, "n");
        line(x + d, 16, x, fy - 1, "o"); line(x + 1 + d, 16, x + 1, fy - 1, "n");
        rect(x - 1 + d, fy, 4, 1, "o");
        px(x + (face < 0 && !turning ? -2 : 3), fy, "p");
      });
    };
    leg(7, liftL);
    leg(13, liftR);
    part(() => {
      rect(5, 8 + bob, 12, 7, (x, y) => (y - bob) % 2 ? "h" : "i");
      for (const y of [8, 10, 12, 14]) { px(4, y + bob, "j"); px(17, y + bob, "j"); }
    });
    part(() => { rect(14, 3 + bob, 2, 4, "N"); px(14, 3 + bob, "O"); px(15, 3 + bob, "M"); });
    part(() => {
      poly([[2.5, 8 + bob], [10.5, 1.5 + bob], [18.8, 8 + bob]], (x, y) => (x + (y - bob) * 3) % 5 === 0 ? "Q" : x < 10 ? "Y" : "R");
    });
    const fx = turning ? 0 : face;
    const blink = f % 24 >= 18 && f % 24 < 20;
    for (const wx of [6, 12]) {
      const x = wx + fx;
      part(() => {
        rect(x, 9 + bob, 4, 3, "g");
        if (blink) rect(x, 10 + bob, 4, 1, "o");
        else {
          rect(x, 9 + bob, 4, 3, "o");
          rect(x + 1, 9 + bob, 2, 1, "p");
          rect(x + 1 + (face > 0 && !turning ? 1 : 0), 10 + bob, 1, 2, "U");
        }
      });
    }
    rect(9 + fx, 13 + bob, 4, 2, "U");
    px(9 + fx, 13 + bob, "v"); px(11 + fx, 13 + bob, "v");
    px(10 + fx, 14 + bob, f % 8 < 4 ? "c" : "d");
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      dot(16 + t * 0.14, 3 - t * 0.08 + bob, "t");
    }
    for (const [x, l, on] of [[7, liftL, f % 24 >= 12 && f % 24 < 16], [13, liftR, f % 24 < 4]]) {
      if (on && !l) { dot(x - 3, 19, "t"); dot(x + 5, 19, "t"); dot(x - 4, 18, "t"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chicken_leg_hut_8bit;
},
function(){
const ground_marshaller_8bit = (() => {
  // 機体を導く誘導員　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", X: "#463e58", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a", W: "#ffffff",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", N: "#8b95ad", O: "#bcc6d8",
    P: "#e4ebf5", r: "#f07a24", w: "#ffa53c", y: "#a8583c", k: "#ffd6a8", x: "#ff9a9a"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const t = (1 - Math.cos(f * TAU / 24)) / 2;
    const bob = Math.round(t * 0.6);
    part(() => {
      rect(8, 16, 2, 3, "B"); rect(12, 16, 2, 3, "B");
      rect(7, 19, 3, 1, "X"); rect(12, 19, 3, 1, "X");
    });
    part(() => {
      rect(7, 11 + bob, 8, 5 - bob, (x) => x < 9 ? "o" : x < 13 ? "w" : "r");
      rect(7, 14, 8, 1, "P");
      px(8, 12 + bob, "P"); px(8, 13 + bob, "P"); px(13, 12 + bob, "P"); px(13, 13 + bob, "P");
      px(10, 11 + bob, "A"); px(11, 11 + bob, "A");
    });
    part(() => { rect(8, 7 + bob, 6, 4, "k"); });
    part(() => { rect(8, 5 + bob, 6, 2, "C"); rect(9, 4 + bob, 4, 1, "D"); rect(7, 6 + bob, 8, 1, "B"); });
    const blink = f >= 40 && f < 42;
    for (const x of [9, 12]) {
      if (blink) px(x, 9 + bob, "y");
      else { px(x, 8 + bob, "K"); px(x, 9 + bob, "K"); }
    }
    px(8, 10 + bob, "x"); px(13, 10 + bob, "x");
    for (const x of [6, 14]) part(() => { rect(x, 7 + bob, 2, 3, "d"); px(x, 7 + bob, "x"); });
    for (const s of [-1, 1]) {
      const X = x => 10.5 + s * x;
      const hx = X(5.5 - t * 0.5), hy = 14 - 8 * t + bob;
      const wx = X(8.8 - 11.8 * t), wy = 7 - 5 * t;
      part(() => { line(X(3.5), 12 + bob, hx, hy, "C"); line(X(3.5), 11 + bob, hx, hy - 1, "C"); });
      part(() => { line(hx, hy - 1, wx, wy, "w"); line(hx - s, hy - 1, wx - s, wy, "o"); });
      line(hx + (wx - hx) * 0.45, hy - 1 + (wy - hy + 1) * 0.45, wx, wy, "p");
      part(() => { px(hx, hy, "O"); px(hx, hy - 1, "N"); });
      if (f % 4 < 2) { dot(wx + s * 2 * (t < 0.6 ? 1 : -1), wy, "o"); }
      else dot(wx, wy - 2, "o");
    }
    if (t > 0.92) spark(10, 2, 1, "o");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ground_marshaller_8bit;
},
function(){
const unicorn_horn_8bit = (() => {
  // 螺旋の一角獣の角　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", o: "#ffcb3d", p: "#fff09a", s: "#a99bb0", t: "#d5cbd2", v: "#fffaf2",
    W: "#ffffff", D: "#57b4ee", E: "#b4e8ff", T: "#bdea78", Z: "#cfa0ee", x: "#ff9a9a"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
    });
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const colors = ["x", "o", "T", "D", "Z"];
    area(5, 2, 16, 17, (x, y) => {
      const t = (y - 2) / 14;
      if (t < 0 || t > 1.05) return null;
      const cx = 12 - 1.5 * t;
      const half = 0.6 + 3.2 * Math.min(1, t);
      const u = (x - cx) / half;
      if (Math.abs(u) > 1) return null;
      const groove = (((y + (x - cx) * 0.75) % 4) + 4) % 4;
      const up = ((y + f * 24 / N) % 24 + 24) % 24;
      const c = colors[(Math.floor(y / 3) + Math.floor(f / 4)) % 5];
      if (groove < 1) return up < 8 ? c : "s";
      if (up < 8 && groove < 2) return "W";
      return u < -0.35 ? "W" : u < 0.35 ? "v" : "t";
    });
    for (const [x, y, r, o] of [[5, 17, 2.6, 0], [15.5, 17, 2.6, 2], [10.5, 18, 2.8, 4]]) {
      const dy = Math.round(Math.sin(f * TAU / 24 + o) * 0.6);
      part(() => {
        ell(x, y + dy, r, r * 0.8, (xx, yy) => yy > y + dy ? "t" : "W");
        px(x, y + dy, "Z");
      });
    }
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const a = t * TAU * 2 + k * 0.8;
      const y = 15 - t * 12;
      const x = 11 + Math.cos(a) * (3 + 3 * t + 1);
      dot(x, y, colors[k]);
      if (Math.sin(a) > 0) dot(x, y - 1, "W");
    }
    if (f % 24 < 12) spark(12, 3, f % 6 < 3 ? 2 : 1, "p");
    else spark(12, 3, 1, "Z");
    spark(4, 7, (f + 6) % 24 < 12 ? 2 : 0, "Z");
    spark(17, 11, (f + 18) % 24 < 12 ? 2 : 0, "E");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return unicorn_horn_8bit;
}
]);
