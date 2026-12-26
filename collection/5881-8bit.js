window.pixelBatch("5881-8bit",[
function(){
const sfogliatella_8bit = (() => {
  // 貝殻形のスフォリアテッラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", p: "#fff09a", u: "#efe7dd", v: "#fffaf2", W: "#ffffff", g: "#733828",
    h: "#9c5430", j: "#e8a85a", J: "#f8d492"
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
    const open = f < 12 ? 0 : f < 18 ? ease(f, 12, 18) : f < 38 ? 1 : 1 - ease(f, 38, 46);
    const gap = Math.round(2 * open);
    const squash = f >= 6 && f < 12 ? 1 : 0;
    const shell = (side) => {
      const ox = side * gap;
      part(() => {
        poly([[10.5 + ox, 20], [8 + ox, 18], [3.5 + ox, 10], [3.5 + ox, 7 + squash], [6 + ox, 4 + squash], [7.5 + ox, 5 + squash], [10.5 + ox, 2.4 + squash], [13.5 + ox, 5 + squash], [15 + ox, 4 + squash], [17.5 + ox, 7 + squash], [17.5 + ox, 10], [13 + ox, 18]], (x, y) => {
          const u = x - ox - 10.5, v = 21 - y;
          if (side < 0 && u > 0) return null;
          if (side > 0 && u < 0) return null;
          const rib = Math.floor((Math.atan2(u, v) + 2) * 5.2) % 2;
          if (v > 14) return rib ? "J" : "v";
          if (rib) return u > 4 ? "g" : "h";
          return u < -3 ? "J" : "j";
        });
      });
    };
    if (gap) {
      part(() => {
        poly([[10.5, 18], [6, 13], [7, 7], [10.5, 5], [14, 7], [15, 13]], "u");
        ell(10, 8, 2, 2, "W"); ell(11, 12, 2, 2, "W"); ell(10.5, 15, 1.5, 1.5, "v");
      });
      shell(-1); shell(1);
    } else shell(0);
    for (const [x, y] of [[7, 6], [10, 5], [13, 6], [8, 8], [12, 4]]) px(x + (x < 10.5 ? -gap : gap), y + squash, "W");
    if (f >= 14 && f < 24) {
      const t = f - 14;
      for (const s of [-1, 1]) {
        dot(10.5 + s * (3 + t * 0.6), 4 - t * 0.5 + t * t * 0.08, "j");
        dot(10.5 + s * (1 + t * 0.4), 5 - t * 0.9 + t * t * 0.09, "J");
      }
    }
    if (f >= 18 && f < 36) spark(10, 10, f % 6 < 3 ? 2 : 1, "p");
    if (f < 12 || f >= 46) spark(3, 4, f % 8 < 4 ? 1 : 0, "p");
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
return sfogliatella_8bit;
},
function(){
const mitochondrion_8bit = (() => {
  // 細胞のミトコンドリア　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", J: "#f8d492", q: "#c2501c",
    r: "#f07a24", w: "#ffa53c"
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
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const bean = (x, y, rx, ry) => {
      const u = x - 10.5, v = y - 11 + u * 0.18;
      const nx = u / rx, ny = (v - 1.6 * Math.max(0, 1 - nx * nx * 2.2) * (v > 0 ? 0.8 : 0.35)) / ry;
      return nx * nx + ny * ny;
    };
    area(1, 3, 20, 19, (x, y) => {
      const d = bean(x, y, 8.8, 6.4);
      if (d > 1) return null;
      const l = (x - 10.5) * 0.4 + (y - 11);
      return d > 0.6 && l > 2 ? "q" : l < -3 ? "w" : "r";
    });
    area(2, 4, 19, 18, (x, y) => bean(x, y, 7, 4.7) < 1 ? "J" : null);
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 3, top = k % 2 === 0;
      const base = 11 - Math.round((x - 10.5) * 0.18);
      for (let i = 0; i <= 4; i++) {
        const wig = i > 1 ? Math.round(Math.sin(i * 1.1 + ph * 3 + k) * 0.7) : 0;
        const y = base + (top ? -4 + i : 4 - i);
        if (bean(x + wig, y, 7.4, 5.2) < 1) { px(x + wig, y, "q"); if (i < 3) px(x + wig + 1, y, "r"); }
      }
    }
    const src = [[5, 7, -1, -1], [11, 5, 0, -1], [16, 5, 0.7, -0.8], [7, 16, -0.6, 0.7], [14, 15, 0.3, 1]];
    src.forEach(([x, y, vx, vy], k) => {
      const t = (f + k * 10) % 24;
      if (t > 17) return;
      const d = 4 * Math.sin(Math.min(1, t / 17) * Math.PI / 2);
      const X = Math.round(x + vx * d * 0.7), Y = Math.round(y + vy * d * 0.8);
      dot(X, Y, "p");
      if (t >= 3 && t < 13) { dot(X + 1, Y, "o"); dot(X, Y + 1, "o"); dot(X + 1, Y + 1, "n"); }
    });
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
return mitochondrion_8bit;
},
function(){
const judge_wig_8bit = (() => {
  // 法廷の巻き毛かつら　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", p: "#fff09a", s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2",
    W: "#ffffff", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a"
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
    const ph = f * TAU / 24;
    const b = k => Math.round(0.7 * Math.sin(ph - k * 0.9));
    part(() => {
      rect(9, 14, 4, 4, (x) => x < 11 ? "j" : "h");
      rect(6, 18, 10, 2, (x) => x < 9 ? "i" : x < 13 ? "h" : "g");
    });
    part(() => { ell(10.5, 8.5, 6.5, 6, (x, y) => (x - 10.5) + (y - 8) > 4 ? "t" : "u"); });
    part(() => { ell(10.5, 12, 2.8, 3.8, (x) => x < 11 ? "j" : "i"); });
    const curl = (x, y) => part(() => {
      rect(x + 1, y, 2, 3, (xx, yy) => yy === y ? "W" : yy === y + 2 ? "t" : "v");
      rect(x, y + 1, 4, 1, "v");
      px(x + 1, y + 1, "s"); px(x + 2, y + 1, "s");
    });
    for (let k = 0; k < 3; k++) {
      curl(3, 8 + k * 3 + b(k + 1));
      curl(15, 8 + k * 3 + b(k + 1));
    }
    part(() => {
      ell(10.5, 6 + b(0), 6, 3.8, (x, y) => y < 5 ? "W" : "v");
    });
    for (const x of [7, 10, 13]) { px(x, 6 + b(0), "s"); px(x + 1, 7 + b(0), "s"); px(x, 4 + b(0), "t"); }
    if (f % 24 < 8) spark(3, 4, f % 4 < 2 ? 2 : 1, "p");
    else if (f % 24 >= 12 && f % 24 < 20) spark(18, 5, f % 4 < 2 ? 2 : 1, "p");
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
return judge_wig_8bit;
},
function(){
const agarwood_8bit = (() => {
  // 香る沈香の木片　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", V: "#2b2438", W: "#ffffff", g: "#733828", h: "#9c5430",
    i: "#c47a3c", j: "#e8a85a", J: "#f8d492", M: "#5d6580", R: "#6a3a94", Y: "#9c62c4",
    Z: "#cfa0ee"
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
    const ph = f * TAU / N;
    part(() => {
      poly([[2, 16], [3.5, 13], [6, 13.5], [8, 11], [11, 12.5], [13, 11], [15.5, 13], [18.5, 13.5], [19.5, 17], [17, 17.5], [17.5, 19], [14, 20], [11, 19], [7, 20], [5, 18]], (x, y) => {
        if (y < 14 + (x % 5 === 0 ? 1 : 0)) return x < 11 ? "j" : "i";
        return x < 8 ? "i" : x < 15 ? "h" : "g";
      });
    });
    line(3, 16, 7, 15, "U"); line(7, 15, 10, 17, "U"); line(10, 17, 14, 15, "U"); line(14, 15, 18, 16, "U");
    line(8, 13, 11, 14, "V"); line(6, 18, 9, 18, "V"); line(13, 18, 16, 17, "V");
    px(5, 14, "J"); px(9, 12, "J"); px(12, 18, "M");
    const wisp = (x0, y0, h, k) => {
      for (let s = 0; s <= h; s++) {
        const t = s / h;
        const x = x0 + Math.sin(s * 0.8 - ph * 2 + k) * 1.5 * Math.min(1, t * 2);
        if ((s - Math.floor(f / 2) + 48 + k * 3) % 12 < 2 && s > 3) continue;
        dot(x, y0 - s, t < 0.4 ? "R" : t < 0.75 ? "Y" : "Z");
      }
    };
    wisp(5, 11, 7, 0);
    wisp(11, 10, 9, 2);
    wisp(16, 11, 8, 4);
    if (f % 16 < 8) spark(5, 16, f % 4 < 2 ? 1 : 0, "Z");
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
return agarwood_8bit;
},
function(){
const squid_boat_8bit = (() => {
  // 集魚灯のイカ釣り船　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", c: "#d02432", d: "#ec3d3c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    u: "#efe7dd", v: "#fffaf2", W: "#ffffff", A: "#16284f", C: "#3280c8", L: "#3a3f55",
    M: "#5d6580", N: "#8b95ad", O: "#bcc6d8"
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
    const bob = Math.round(Math.sin(ph) * 0.6);
    rect(2, 18, 18, 2, (x, y) => Math.sin(x * 1.1 - ph * 2 + y * 2) > 0.6 ? "C" : "A");
    part(() => {
      rect(10, 3 + bob, 1, 11, "N");
      rect(3, 5 + bob, 16, 1, "M");
    });
    part(() => {
      rect(12, 11 + bob, 6, 4, "u");
      rect(12, 10 + bob, 7, 1, "c");
      rect(13, 12 + bob, 2, 2, "C"); rect(16, 12 + bob, 2, 2, "C");
    });
    part(() => {
      poly([[1.5, 13.5 + bob], [19.8, 13.5 + bob], [17, 18 + bob], [5, 18 + bob]], (x, y) => y - bob < 15 ? "v" : y - bob < 17 ? "C" : "c");
    });
    part(() => { ell(6, 12.5 + bob, 2.2, 2.2, "O"); });
    const a = f * TAU / 12;
    line(6, 12.5 + bob, 6 + Math.cos(a) * 2, 12.5 + bob + Math.sin(a) * 2, "L");
    line(6, 12.5 + bob, 6 - Math.cos(a) * 2, 12.5 + bob - Math.sin(a) * 2, "L");
    px(6, 12.5 + bob, "o");
    for (let k = 0; k < 4; k++) {
      const x = 2 + k * 5 - (k > 1 ? 0 : 0);
      const y = 7 + bob;
      const on = (k + Math.floor(f / 4)) % 3;
      part(() => { rect(x + (k === 0 ? 1 : 0), y, 2, 3, on ? "o" : "n"); px(x + (k === 0 ? 1 : 0), y, on ? "W" : "p"); });
      if (on) { dot(x + (k === 0 ? 1 : 0), y + 4, "p"); }
    }
    rect(11, 2 + bob, 3 + (f % 8 < 4 ? 1 : 0), 2, "d");
    for (let k = 0; k < 3; k++) {
      const x = 3 + k * 6, l = (f + k * 5) % 8 < 4 ? 1 : 0;
      dot(x, 19, "o"); if (l) dot(x + 1, 19, "p");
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
return squid_boat_8bit;
},
function(){
const drive_in_theater_8bit = (() => {
  // 車で観る野外映画場　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", d: "#ec3d3c", e: "#ff6a58", o: "#ffcb3d", p: "#fff09a",
    v: "#fffaf2", W: "#ffffff", g: "#733828", h: "#9c5430", j: "#e8a85a", A: "#16284f",
    C: "#3280c8", D: "#57b4ee", E: "#b4e8ff", G: "#256e3a", H: "#3f9c45", I: "#74c84c",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", Q: "#3c2058", R: "#6a3a94",
    r: "#f07a24", w: "#ffa53c"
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

  function scene(f) {
    const reel = Math.floor(f / 12) % 4;
    part(() => { rect(4, 12, 2, 4, "g"); rect(16, 12, 2, 4, "g"); });
    rect(2, 15, 18, 5, (x, y) => (x * 3 + y * 7) % 11 < 2 ? "M" : "L");
    part(() => { rect(2, 2, 18, 11, "v"); });
    rect(3, 3, 16, 9, (x, y) => {
      if (reel === 0) {
        if ((x - 10.5) * (x - 10.5) + (y - 9) * (y - 9) < 11) return "p";
        if (y > 9) return "R";
        return y < 5 ? "e" : y < 7 ? "r" : "w";
      }
      if (reel === 1) {
        if (y > 9 - Math.abs(((x + 2) % 8) - 4) * 0.8) return y > 9 ? "G" : "H";
        if ((x - 15) * (x - 15) + (y - 5) * (y - 5) < 3) return "W";
        return y < 5 ? "C" : y < 8 ? "D" : "E";
      }
      if (reel === 2) {
        const u = x - 10.5, v = y - 8;
        if (u * u / 20 + v * v / 2.5 < 1) return v < 0 ? "O" : "N";
        if (u * u / 5 + (v + 2) * (v + 2) / 2.5 < 1) return "E";
        return (x * 5 + y * 3) % 13 === 0 ? "W" : y < 6 ? "A" : "Q";
      }
      if (y > 9) return "C";
      if (Math.abs(x - 10.5) < (y - 3) * 0.9 && y > 4) return x < 11 ? "j" : "h";
      return y < 6 ? "D" : "E";
    });
    if (f % 6 === 0) for (let x = 4; x < 19; x += 4) px(x, 4 + (x % 3) * 2, "v");
    for (let y = 14; y < 18; y++) {
      const t = (y - 13) / 5;
      const x0 = Math.round(10 - 6 * t), x1 = Math.round(11 + 6 * t);
      px(x0, 30 - y - 1, "p"); px(x1, 30 - y - 1, "p");
    }
    const car = (x, y, body, lamp) => part(() => {
      rect(x + 1, y, 4, 2, body);
      rect(x + 2, y + 1, 2, 1, "E");
      rect(x, y + 2, 6, 2, body);
      px(x, y + 2, lamp); px(x + 5, y + 2, lamp);
      px(x + 1, y + 4, "U"); px(x + 4, y + 4, "U");
    });
    const lamp = f % 24 < 12 ? "p" : "o";
    car(2, 13, "d", lamp);
    car(14, 13, "C", lamp);
    car(8, 15, "I", lamp);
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
return drive_in_theater_8bit;
},
function(){
const plaster_saw_8bit = (() => {
  // ギプス切りの丸刃　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", o: "#ffcb3d", p: "#fff09a", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2",
    W: "#ffffff", C: "#3280c8", D: "#57b4ee", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8",
    P: "#e4ebf5", z: "#d4875a", l: "#f0b480"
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
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
      return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r ? c : null;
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
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const cut = f < 26 ? ease(f, 2, 26) : 1;
    const split = f < 28 ? 0 : f < 42 ? ease(f, 28, 34) : 1 - ease(f, 42, 47);
    const gap = Math.round(2 * split);
    const half = (side) => part(() => {
      const ox = side * gap;
      const x0 = side < 0 ? 4 : 11;
      rect(x0 + ox, 13, 7, 7, (x, y) => y < 15 ? "W" : y < 18 ? "u" : "t");
      for (let x = x0 + 1; x < x0 + 7; x += 3) { px(x + ox, 16, "t"); px(x + 1 + ox, 17, "t"); }
      const ex = side < 0 ? 4 + ox : 17 + ox;
      ell(ex, 16, 2, 3.4, "v");
      ell(ex, 16, 1, 2.4, "z");
      if (gap) { rect(side < 0 ? 10 + ox : 11 + ox, 14, 1, 5, "l"); }
    });
    half(-1);
    half(1);
    if (!gap) {
      const depth = Math.round(6 * cut);
      for (let y = 13; y < 13 + depth; y++) px(10 + (y % 2), y, "K");
    }
    const sawing = f < 26;
    const vib = sawing ? f % 2 : 0;
    const by = f < 26 ? 9 + Math.round(2 * cut) : f < 44 ? Math.round(11 - 3 * ease(f, 26, 30)) : Math.round(8 + ease(f, 44, 47));
    const bx = 10 + vib;
    part(() => { seg(bx + 4, by - 4, bx + 7, by - 6, 1.6, "C"); });
    part(() => { seg(bx + 1, by - 2, bx + 4, by - 4, 1.3, "O"); });
    part(() => {
      ell(bx, by, 3.8, 3.8, (x, y) => y < by ? null : (x + (vib)) % 2 && y > by + 2 ? "N" : "P");
      rect(bx - 3, by - 1, 8, 1, "O");
    });
    px(bx, by, "M"); px(bx + 1, by, "M");
    if (sawing) {
      for (let k = 0; k < 4; k++) {
        const t = (f + k * 3) % 8, s = k % 2 ? 1 : -1;
        dot(10.5 + s * (3 + t * 0.7), 12 - t * 0.6 + t * t * 0.07, k < 2 ? "v" : "o");
      }
      dot(bx - 6, by + vib, "D"); dot(bx - 6, by + 1 + vib, "D"); dot(bx + 7, by + 1 - vib, "D"); dot(bx + 7, by + 2 - vib, "D");
    }
    if (f >= 30 && f < 40) spark(10, 11, f % 4 < 2 ? 2 : 1, "p");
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
return plaster_saw_8bit;
},
function(){
const haptic_glove_8bit = (() => {
  // 触感を返すVR手袋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", V: "#2b2438", X: "#463e58", W: "#ffffff", B: "#24528c", C: "#3280c8",
    D: "#57b4ee", E: "#b4e8ff", L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8"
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
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const grip = f < 8 ? 0 : f < 18 ? ease(f, 8, 18) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const tops = [5, 3, 3, 5].map(y => Math.round(y + 3 * grip));
    const tips = tops.map((y, k) => [7 + k * 3, y]);
    const thx = 2 + Math.round(2 * grip), thy = 11 - Math.round(grip);
    part(() => {
      seg(8, 15, thx + 1, thy + 1, 1.4, "X");
      rect(7, 11, 11, 6, (x, y) => x + y < 22 ? "M" : x + y < 30 ? "X" : "V");
      tips.forEach(([x, y]) => { rect(x, y + 2, 2, 11 - y, "X"); px(x, y + 2, "M"); });
      rect(8, 17, 9, 3, "L");
    });
    tips.forEach(([x, y], k) => { line(x + 1, y + 3, x + 1, 11, "D"); line(x + 1, 11, 11 + k, 14, "D"); });
    line(thx + 2, thy + 2, 9, 15, "D");
    for (let k = 0; k < 4; k++) px(9 + k * 2, 18, Math.floor(f / 3) % 4 === k ? "E" : "B");
    const all = [[thx, thy], ...tips];
    const lit = f < 40 ? Math.floor(f / 4) % 5 : -1;
    all.forEach(([x, y], k) => {
      const on = k === lit || (f >= 22 && f < 38 && f % 4 < 2);
      part(() => { rect(x, y, 2, 2, on ? "E" : "N"); px(x, y, on ? "W" : "O"); });
      if (on) {
        if (k === 0) { dot(x - 1, y - 1 - (f % 2), "D"); dot(x, y - 2, "D"); }
        else { dot(x, y - 2 - (f % 4 < 2 ? 0 : 1), "D"); dot(x + 1, y - 2 - (f % 4 < 2 ? 0 : 1), "D"); }
      }
    });
    if (f >= 22 && f < 38) {
      const o = f % 4 < 2 ? 0 : 1;
      for (const y of [10, 12, 14]) dot(19 + (y === 12 ? o : 0), y, "C");
      for (const y of [15, 17]) dot(4 - (y === 15 ? o : 0), y, "C");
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
return haptic_glove_8bit;
},
function(){
const western_town_8bit = (() => {
  // 荒野の宿場町　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", b: "#a3162a", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a",
    v: "#fffaf2", f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a",
    J: "#f8d492", R: "#6a3a94", r: "#f07a24", w: "#ffa53c", y: "#a8583c", z: "#d4875a",
    k: "#ffd6a8"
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
    rect(2, 3, 18, 17, (x, y) => y < 5 ? "R" : y < 7 ? "b" : y < 9 ? "d" : y < 11 ? "r" : y < 13 ? "w" : "o");
    ell(10.5, 11, 3, 3, "p");
    rect(2, 14, 18, 6, (x, y) => Math.abs(x - 10.5) < (y - 13) * 1.2 ? "J" : (x * 5 + y * 3) % 13 === 0 ? "h" : "j");
    const house = (x, top, main, dark, lite, left) => {
      part(() => {
        rect(x, top, 6, 16 - top, (xx, yy) => (yy - top) % 3 === 2 ? dark : main);
        rect(x + (left ? 0 : 2), top - 2, 4, 2, main);
        rect(x, top, 6, 1, lite);
      });
      rect(x + 1, top + 2, 2, 2, f % 24 < 12 ? "o" : "p");
      rect(x + 4, top + 2, 1, 2, f % 24 < 12 ? "o" : "p");
      rect(x, top + 5, 6, 1, "f");
      rect(x + 1, 12, 4, 4, "U");
      const sw = f % 24 < 12 && f % 6 < 3 ? 1 : 0;
      rect(x + 1, 13, 2 - sw, 2, "j");
      rect(x + 3 + sw, 13, 2 - sw, 2, "i");
    };
    house(2, 7, "h", "g", "j", true);
    house(14, 6, "z", "y", "k", false);
    const t = f / N;
    const tx = 5 + Math.round(11 * t), hop = Math.round(Math.abs(Math.sin(t * Math.PI * 3)) * 2);
    const ty = 17 - hop;
    part(() => {
      ell(tx, ty, 2.3, 2.3, "g");
      const a = f * TAU / 12;
      for (let k = 0; k < 3; k++) {
        const u = a + k * TAU / 3;
        px(tx + Math.cos(u) * 1.4, ty + Math.sin(u) * 1.4, "j");
      }
    });
    for (let k = 0; k < 4; k++) {
      const x = 2 + (k * 5 + f * 18 / N * (1 + (k % 2))) % 18;
      dot(x, 15 + (k * 3) % 5 + Math.round(Math.sin(f * TAU / 16 + k) * 0.6), "v");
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
return western_town_8bit;
},
function(){
const honey_floor_8bit = (() => {
  // べたつく蜂蜜の床　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", W: "#ffffff", f: "#4a2418",
    g: "#733828", h: "#9c5430", J: "#f8d492", w: "#ffa53c"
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
    part(() => {
      poly([[1.5, 11], [6, 16.5], [15, 16.5], [19.8, 11], [19.8, 14], [15, 20], [6, 20], [1.5, 14]], (x) => x < 6 ? "h" : x < 16 ? "g" : "f");
    });
    part(() => {
      poly([[1.5, 10.8], [6, 4.5], [15, 4.5], [19.8, 10.8], [15, 17], [6, 17]], (x, y) => (x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 && y % 3 !== 0 ? "h" : "J");
    });
    const w = Math.round(Math.sin(f * TAU / N) * 0.7);
    poly([[3, 10], [6, 7 + w], [9, 7.5], [12, 5.5 - w], [15, 7], [18, 11], [15, 12 + w], [15, 15], [11, 14], [8, 16], [6, 13], [3.5, 13 - w]], (x, y) => {
      const l = (x - 10.5) * 0.5 + (y - 10) * 1.2;
      return l < -4 ? "w" : l > 4 ? "n" : "o";
    });
    px(6, 9, "p"); px(7, 8, "p"); px(8, 8, "p"); px(13, 7, "p"); px(14, 8, "p");
    [[8, 11, 0, 2.4], [14, 10, 16, 2], [11, 14, 32, 1.8]].forEach(([x, y, o, R]) => {
      const t = (f + o) % N;
      if (t < 36) {
        const r = 0.8 + R * ease(t, 0, 34);
        part(() => { ell(x, y - r * 0.3, r, r * 0.8, "o"); });
        dot(x - r * 0.4, y - r * 0.6, "W");
      } else if (t < 42) {
        const d = 1.5 + (t - 36) * 0.4;
        for (let a = 0; a < 6; a++) dot(x + Math.cos(a) * d * 1.3, y - 1 + Math.sin(a) * d * 0.8, "p");
      }
    });
    [[7, 16, 0], [13, 16, 20], [17, 13, 34]].forEach(([x, y, o]) => {
      const t = (f + o) % N;
      if (t <= 30) {
        const len = Math.round(3 * ease(t, 0, 30));
        rect(x, y - 1, 1, len + 1, "o");
        rect(x, y + len, len > 1 ? 2 : 1, 1, "n");
      } else {
        rect(x, y - 1, 1, 2, "o");
        dot(x, Math.min(20, y + 3 + (t - 30) * 0.3), "o");
      }
    });
    if (f % 24 < 10) spark(11, 9, f % 4 < 2 ? 2 : 1, "p");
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
return honey_floor_8bit;
}
]);
