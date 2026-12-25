window.pixelBatch("4361-16bit",[
function(){
const matcha_frappe_16bit = (() => {
  // 抹茶フラッペ
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const matcha = ["#3d5c20", "#5c8628", "#84b034", "#aad04c", "#d6ee8a"];
  part(() => fill(15, 11, 55, 32, (x, y) => {
    const nx = (x - 35) / 19.5, ny = (y - 32) / 21, d = nx * nx + ny * ny;
    if (d > 1 || y > 32) return null;
    return d > 0.82 ? (x < 35 ? "#f4fcff" : "#9cc0dc") : x < 27 ? "#dcf0fc" : "#c4e0f2";
  }));
  part(() => line(38, 28, 47, 6, 2.5, (x) => x < 42 ? GREEN[3] : x < 45 ? GREEN[2] : GREEN[1]));
  part(() => {
    ell(35, 29, 15, 6, WHITE);
    ell(34, 24, 11, 5.5, WHITE);
    ell(36, 19, 7, 4.5, WHITE);
    poly([[33, 18], [39, 18], [38, 13]], WHITE[3]);
    for (const q of [[28, 27], [33, 23], [39, 28], [37, 17], [42, 24], [25, 29], [35, 29], [32, 19], [45, 29]]) {
      put(q[0], q[1], matcha[2]);
      put(q[0] + 1, q[1], matcha[3]);
    }
  });
  line(20, 26, 24, 18, 0.5, "#ffffff");
  part(() => {
    poly([[17, 33], [53, 33], [47, 63], [23, 63]], (x, y) => {
      const wav = y + Math.round(2 * Math.sin(x * 0.35));
      const shade = x < 22 ? 3 : x > 46 ? 1 : 2;
      if (wav < 39) return matcha[shade + 1];
      if (wav < 45) return shade === 1 ? "#c8dca8" : "#e8f4c8";
      if (wav < 55) return matcha[shade];
      return matcha[shade - 1];
    });
    for (const q of [[25, 40], [38, 37], [44, 49], [29, 51], [36, 57], [42, 42], [31, 45]]) {
      poly([[q[0], q[1] - 3], [q[0] + 4, q[1] - 1], [q[0] + 2, q[1] + 3], [q[0] - 2, q[1] + 1]], matcha[3]);
      line(q[0] - 1, q[1] - 1, q[0] + 2, q[1] - 2, 0.4, "#f0ffe0");
    }
    line(21, 36, 25, 60, 0.8, "#eaffd0");
  });
  part(() => {
    box(15, 30, 41, 5, ["#6a8cac", "#a8c8e0", "#d0e8f8", "#f4fcff"], 2);
  });
  part(() => box(22, 62, 27, 3, SILVER, 1));
  for (const d of [[27, 38, 0], [46, 39, 20], [33, 47, 34]]) {
    const t = (f + d[2]) % N;
    const y = d[1] + Math.floor(t / 3);
    if (y < 61) {
      glint(d[0], y, "#ffffff");
      glint(d[0], y + 1, "#ffffff");
      glint(d[0], y + 2, AQUA[3]);
      glint(d[0] + 1, y + 2, AQUA[3]);
    }
  }
  const q = [[29, 39], [42, 50], [38, 38], [27, 52]][Math.floor(f / 12)];
  sparkle(q[0], q[1], f % 12 < 3 || f % 12 > 8 ? 1 : 3, "#e8fff0");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return matcha_frappe_16bit;
},
function(){
const ale_wooden_mug_16bit = (() => {
  // 木樽ジョッキのエール
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * TAU / N;
  const foam = ["#c8a878", "#ead4a8", "#fff0d0", "#fffaec", "#ffffff"];
  part(() => {
    line(45, 30, 56, 32, 3.5, WOOD[3]);
    line(56, 32, 59, 40, 3.5, WOOD[2]);
    line(59, 40, 55, 51, 3.5, WOOD[2]);
    line(55, 51, 45, 54, 3.5, WOOD[1]);
    line(47, 29, 55, 30, 0.6, WOOD[4]);
  });
  part(() => {
    poly([[13, 24], [48, 24], [50, 43], [47, 63], [14, 63], [11, 43]], (x, y) => {
      const k = x < 17 ? 2 : x < 23 ? 4 : x < 34 ? 3 : x < 43 ? 2 : 1;
      if ((x - 11) % 7 === 0) return WOOD[0];
      if ((x * 3 + y * 7) % 23 === 0 || ((x - 11) % 7 === 3 && y % 13 < 4)) return WOOD[k - 1];
      return WOOD[k];
    });
  });
  for (const y of [30, 52]) {
    part(() => {
      box(11, y, 40, 6, SILVER.map((c, i) => BLACK[i]));
      line(12, y + 1, 48, y + 1, 0.4, BLACK[4]);
      for (const x of [15, 25, 36, 46]) { put(x, y + 3, SILVER[3]); put(x + 1, y + 3, SILVER[1]); }
    });
  }
  const sw = (k) => 1.3 * Math.sin(ph * 2 + k);
  const drips = [[18, 0, 16], [30, 20, 9], [44, 34, 13]];
  part(() => {
    box(14, 22, 34, 5, GOLD);
    ell(17, 22, 6.5, 6 + sw(0), foam);
    ell(27, 17, 9, 8 + sw(1.5), foam);
    ell(39, 19, 8, 7.5 + sw(3), foam);
    ell(47, 23, 5.5, 5 + sw(4.5), foam);
    ell(31, 23, 13, 5, foam);
    for (const d of drips) {
      const len = Math.min(d[2], 2 + ((f + d[1]) % N) * 0.5);
      line(d[0], 24, d[0], 25 + len, 3, (x) => x < d[0] ? foam[4] : x > d[0] ? foam[1] : foam[3], 1.4);
      ell(d[0], 26 + len, 2.2, 2.4, foam);
    }
  });
  for (const d of drips) {
    const t = (f + d[1]) % N;
    const y = 29 + d[2] + (t - 30);
    if (t > 30 && y < 62) {
      glint(d[0], y, foam[3]);
      glint(d[0], y + 1, foam[2]);
      glint(d[0] + 1, y + 1, foam[1]);
    }
  }
  for (let i = 0; i < 4; i++) {
    const t = (f + i * 7) % 16;
    const x = [19, 29, 40, 34][i], y = [20, 14, 18, 22][i];
    if (t < 8) { put(x, y, foam[1]); put(x + 1, y, foam[1]); }
    else if (t < 11) sparkle(x, y - 2, 1, GOLD[3]);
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
return ale_wooden_mug_16bit;
},
function(){
const homemade_fruit_liqueur_16bit = (() => {
  // 果実酒の仕込み瓶
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * TAU / N;
  const amber = ["#a85a0c", "#cc7a10", "#eca020", "#ffc43c", "#ffe078"];
  part(() => {
    box(11, 17, 49, 47, ["#6a94b0", "#9cc4dc", "#cce8f4", "#eafaff"], 11);
    box(19, 14, 33, 6, ["#6a94b0", "#9cc4dc", "#cce8f4", "#eafaff"]);
    fill(14, 25, 56, 60, (x, y) => {
      const dx = Math.max(22 - x, x - 48, 0), dy = Math.max(y - 52, 0);
      if (dx * dx + dy * dy > 66) return null;
      const s = 25 + Math.round(Math.sin(x * 0.3 + ph * 2));
      if (y < s) return null;
      if (y < s + 2) return amber[4];
      return x < 19 ? amber[4] : x < 30 ? amber[3] : x < 47 ? amber[2] : amber[1];
    });
    line(15, 58, 55, 58, 0.6, amber[1]);
  });
  // 氷砂糖
  for (const c of [[22, 53, 7, 0], [34, 55, 8, 2], [46, 52, 7, 4], [28, 47, 5, 1], [41, 47, 5, 3]]) {
    part(() => {
      const s = c[2] - (Math.sin(ph + c[3]) > 0.4 ? 1 : 0);
      const x = c[0] + Math.round(0.8 * Math.sin(ph * 3 + c[3])), y = c[1];
      poly([[x - s / 2, y - 1], [x - 1, y - s / 2 - 1], [x + s / 2, y - 2], [x + s / 2 - 1, y + s / 2], [x - s / 2 + 1, y + s / 2 - 1]], (px, py) =>
        px + py < x + y - 1 ? "#fffbe8" : px > x + 1 ? "#ecd08c" : "#fff0bc");
    });
  }
  // 青梅
  for (const u of [[23, 38, 0], [44, 34, 2.1], [34, 43, 4.2]]) {
    const y = u[1] + Math.round(3 * Math.sin(ph + u[2]));
    part(() => {
      ell(u[0], y, 6.5, 6.5, LEAF);
      line(u[0] + 1, y - 5, u[0] + 3, y, 0.4, LEAF[1]);
      line(u[0] + 3, y, u[0] + 1, y + 4, 0.4, LEAF[1]);
      put(u[0], y - 5, WOOD[1]);
    });
    glint(u[0] - 3, y - 3, "#ffffff");
  }
  part(() => {
    box(17, 7, 37, 9, RED, 3);
    for (let x = 21; x < 52; x += 4) line(x, 10, x, 14, 0.4, RED[1]);
    line(20, 8, 40, 8, 0.5, RED[4]);
  });
  line(14, 26, 14, 50, 0.7, "#fff8d8");
  line(17, 21, 20, 20, 0.6, "#ffffff");
  line(56, 30, 56, 42, 0.5, amber[4]);
  for (let i = 0; i < 4; i++) {
    const t = (f + i * 12) % N;
    const x = [28, 37, 50, 18][i] + Math.round(Math.sin(t * 0.5));
    const y = 52 - Math.floor(t / 2);
    if (y > 28) glint(x, y, amber[4]);
  }
  if (f % 24 < 8) sparkle(50, 23, f % 8 < 4 ? 2 : 1, "#e8f8ff");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homemade_fruit_liqueur_16bit;
},
function(){
const advent_candles_16bit = (() => {
  // アドベントキャンドル
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const t = (f + 36) % N;
  const count = t >= 32 ? 4 : Math.floor(t / 8) + 1;
  const all = t >= 32;
  const candle = (x, base, top, i) => {
    part(() => {
      cyl(x - 3, top, 7, base - top, RED);
      ell(x, top, 3.4, 1.6, RED[4]);
      line(x - 2, top + 1, x - 2, top + 4 + (i % 2) * 2, 0.7, RED[4]);
    });
    line(x, top - 3, x, top - 1, 0.4, K);
    if (i < count) {
      const w = Math.round(Math.sin(f * TAU / 8 + i * 2));
      part(() => {
        ell(x, top - 6, 3, 4, ORANGE[2]);
        poly([[x - 2, top - 8], [x + 3, top - 7], [x + w, top - 13]], ORANGE[3]);
        ell(x, top - 5, 1.8, 2.8, YELLOW[3]);
        put(x, top - 4, "#ffffff");
        put(x, top - 5, YELLOW[4]);
      });
      if (all && (f + i * 2) % 8 < 4) {
        for (const q of [[-5, -8], [5, -8], [-6, -4], [6, -4]]) glint(x + q[0], top + q[1], YELLOW[3]);
      }
    }
  };
  const ring = (back) => {
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      if ((Math.sin(a) < 0) !== back) continue;
      const x = 35 + Math.cos(a) * 24, y = 52 + Math.sin(a) * 9;
      part(() => {
        ell(x, y, 5, 4.2, i % 2 ? GREEN : ["#0e3026", "#164c38", "#22704a", "#3a9a5c", "#70c878"]);
        line(x, y, x + Math.cos(a + 0.9) * 6, y + Math.sin(a + 0.9) * 4, 0.6, GREEN[3]);
        line(x, y, x - Math.cos(a - 0.5) * 6, y - Math.sin(a - 0.5) * 4, 0.6, GREEN[2]);
      });
    }
  };
  ring(true);
  candle(25, 47, 28, 1);
  candle(45, 47, 24, 2);
  ring(false);
  candle(15, 54, 33, 0);
  candle(55, 54, 30, 3);
  for (const p of [[25, 58], [47, 59]]) {
    part(() => {
      ell(p[0], p[1], 4.5, 4, WOOD);
      for (let y = -2; y <= 2; y += 2) {
        for (let x = -3; x <= 3; x += 3) put(p[0] + x + (y === 0 ? 1 : 0), p[1] + y, WOOD[4]);
      }
    });
  }
  part(() => {
    poly([[36, 60], [27, 55], [27, 65]], RED[2]);
    poly([[36, 60], [45, 55], [45, 65]], RED[1]);
    line(34, 61, 31, 65, 1.3, RED[2]);
    line(38, 61, 41, 65, 1.3, RED[1]);
    line(28, 56, 33, 59, 0.5, RED[4]);
    box(33, 57, 7, 7, RED, 2);
  });
  for (const b of [[13, 53], [57, 52], [35, 45]]) {
    part(() => ell(b[0], b[1], 2.4, 2.4, GOLD));
  }
  if (all) {
    sparkle(9, 34, f % 8 < 4 ? 2 : 1, GOLD[3]);
    sparkle(61, 40, f % 8 < 4 ? 1 : 2, GOLD[3]);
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
return advent_candles_16bit;
},
function(){
const toro_nagashi_16bit = (() => {
  // 灯籠流し
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * TAU / N;
  const bob = Math.round(1.2 * Math.sin(ph * 2));
  const night = ["#141c4c", "#1f2c6e", "#2c4294", "#4466bc", "#80a4e4"];
  part(() => {
    ell(35, 56, 30, 9, night[1]);
    ell(35, 55, 27, 7, night[2]);
  });
  // 水に映る灯
  for (let y = 56; y < 64; y++) {
    const w = 13 - (y - 56) + Math.round(2 * Math.sin(y * 1.7 + ph * 4));
    const dx = Math.round(2 * Math.sin(y * 1.1 - ph * 3));
    if (y % 2 === 0) line(35 - w + dx, y, 35 + w + dx, y, 0.4, y < 60 ? ORANGE[3] : ORANGE[2]);
    else line(35 - w / 2 + dx, y, 35 + w / 2 + dx, y, 0.4, ORANGE[1]);
  }
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 12) % 24) / 24;
    const x = [10, 58, 15, 53][i], y = [55, 57, 60, 52][i];
    const w = 1 + Math.round(t * 4);
    line(x - w, y, x + w, y, 0.4, t < 0.5 ? night[4] : night[3]);
  }
  const flick = [0, 1, 0, 2, 1, 0, 1, 2][Math.floor(f / 3) % 8];
  const paper = ["#e07820", "#f8a030", "#ffc452", "#ffe488", "#fff8c8"];
  part(() => {
    box(12, 49 + bob, 46, 5, WOOD, 1);
    line(14, 50 + bob, 55, 50 + bob, 0.4, WOOD[4]);
    for (const x of [20, 34, 48]) line(x, 51 + bob, x, 53 + bob, 0.4, WOOD[0]);
  });
  part(() => {
    fill(19, 15 + bob, 51, 48 + bob, (x, y) => {
      const d = Math.hypot((x - 33) / 15, (y - 35 - bob) / 18) - flick * 0.07;
      const k = d < 0.3 ? 4 : d < 0.55 ? 3 : d < 0.85 ? 2 : d < 1.1 ? 1 : 0;
      return paper[x > 44 ? Math.max(0, k - 1) : k];
    });
    // 灯の芯
    ell(33, 40 + bob, 2.4, 4 + flick * 0.6, "#fffef0");
    box(31, 44 + bob, 5, 4, WOOD);
  });
  for (const x of [19, 44, 50]) line(x, 15 + bob, x, 48 + bob, 0.7, WOOD[1]);
  line(19, 31 + bob, 51, 31 + bob, 0.4, paper[0]);
  part(() => {
    box(16, 12 + bob, 39, 4, WOOD, 1);
    box(21, 8 + bob, 29, 4, BLACK, 1);
    box(17, 47 + bob, 37, 3, WOOD);
  });
  for (const s of [-1, 1]) {
    if (flick > 0) {
      glint(35 + s * 22, 22 + bob, GOLD[3]);
      glint(35 + s * 23, 30 + bob, GOLD[2]);
    }
    if (flick > 1) {
      glint(35 + s * 22, 38 + bob, GOLD[3]);
      glint(35 + s * 24, 30 + bob, GOLD[2]);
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
return toro_nagashi_16bit;
},
function(){
const totem_pole_16bit = (() => {
  // トーテムポール
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const t = f % N;
  const eye = (x, y, lit) => {
    part(() => ell(x, y, 3, 2.6, WHITE[3]));
    box(x - 1, y - 1, 3, 3, lit ? YELLOW[3] : K);
    put(x, y, lit ? "#ffffff" : BLACK[3]);
    if (lit) sparkle(x, y, 3, YELLOW[3]);
  };
  // 翼
  for (const s of [-1, 1]) {
    part(() => {
      const P = (x, y) => [35 + s * x, y];
      poly([P(9, 11), P(30, 8), P(29, 15), P(26, 15), P(27, 20), P(23, 20), P(23, 25), P(18, 24), P(9, 24)], RED[s < 0 ? 3 : 2]);
      poly([P(9, 13), P(28, 10), P(28, 13), P(9, 18)], BLUE[2]);
      poly([P(9, 19), P(24, 16), P(24, 18), P(9, 23)], WHITE[3]);
      line(35 + s * 11, 12, 35 + s * 29, 9, 0.5, GOLD[3]);
    });
  }
  part(() => cyl(23, 6, 25, 58, WOOD));
  // 鷲
  part(() => {
    box(24, 5, 23, 7, BLUE, 3);
    for (const x of [28, 35, 42]) line(x, 6, x, 9, 0.6, WHITE[4]);
  });
  part(() => {
    box(25, 12, 21, 9, RED, 2);
  });
  eye(29, 16, t >= 24 && t < 44);
  eye(41, 16, t >= 24 && t < 44);
  part(() => {
    poly([[31, 19], [40, 19], [39, 24], [35, 29], [32, 24]], (x) => x < 34 ? GOLD[4] : x < 37 ? GOLD[3] : GOLD[1]);
    line(32, 23, 39, 23, 0.4, GOLD[0]);
  });
  // 熊
  part(() => {
    ell(24, 31, 3.5, 3.5, BLACK);
    ell(46, 31, 3.5, 3.5, BLACK);
    box(23, 30, 25, 16, BLACK, 4);
    line(27, 32, 33, 33, 0.7, RED[3]);
    line(43, 32, 37, 33, 0.7, RED[3]);
    ell(35, 41, 7, 4.5, TAN);
    ell(35, 39, 2.6, 1.8, K);
    line(31, 43, 39, 43, 0.4, K);
    put(32, 44, "#ffffff");
    put(38, 44, "#ffffff");
  });
  eye(29, 36, t >= 14 && t < 44);
  eye(41, 36, t >= 14 && t < 44);
  // 蛙
  part(() => {
    box(22, 48, 27, 15, GREEN, 5);
    ell(28, 50, 4.8, 4.2, GREEN);
    ell(42, 50, 4.8, 4.2, GREEN);
    line(25, 57, 45, 57, 0.7, RED[2]);
    line(27, 59, 43, 59, 0.7, RED[3]);
    for (const x of [27, 32, 38, 43]) put(x, 61, GOLD[3]);
    put(33, 54, GREEN[0]);
    put(37, 54, GREEN[0]);
  });
  eye(28, 50, t >= 4 && t < 44);
  eye(42, 50, t >= 4 && t < 44);
  part(() => box(18, 62, 35, 3, BLACK, 1));
  for (const s of [-1, 1]) {
    part(() => {
      poly([[35 + s * 12, 54], [35 + s * 18, 58], [35 + s * 18, 61], [35 + s * 12, 61]], GREEN[s < 0 ? 3 : 1]);
    });
  }
  if (t < 4) sparkle(56, 40, 2, GOLD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return totem_pole_16bit;
},
function(){
const kokedama_moss_ball_16bit = (() => {
  // 苔玉
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * TAU / N;
  const moss = ["#1e3c18", "#336020", "#4e8a2a", "#78b438", "#b0da58"];
  part(() => {
    ell(35, 58, 28, 6, WHITE);
    ell(35, 57, 21, 4.5, "#e4e8f8");
    line(17, 62, 52, 62, 0.5, BLUE[3]);
  });
  part(() => {
    ell(35, 45, 18, 15, moss);
    for (let i = 0; i < 22; i++) {
      const a = i * TAU / 22;
      ell(35 + Math.cos(a) * 17, 45 + Math.sin(a) * 14, 2.6, 2.4, moss[a > 3 && a < 5.2 ? 3 : a < 2.5 ? 1 : 2]);
    }
    for (let y = 33; y <= 57; y += 4) {
      for (let x = 21; x <= 49; x += 5) {
        const px = x + (y % 8 ? 2 : 0), d = Math.hypot((px - 35) / 17, (y - 45) / 14);
        if (d < 0.92) {
          const k = px + y < 76 ? 4 : px + y < 90 ? 3 : 1;
          put(px, y, moss[k]);
          put(px + 1, y, moss[k]);
          put(px, y - 1, moss[Math.min(4, k)]);
        }
      }
    }
  });
  const sw = (k) => Math.round(1.6 * Math.sin(ph * 2 + k));
  part(() => {
    line(35, 33, 34, 24, 1.4, WOOD[1]);
    line(34, 24, 37, 14, 1.1, WOOD[2]);
    line(34, 25, 24, 19, 0.8, WOOD[1]);
    line(35, 22, 47, 19, 0.8, WOOD[1]);
  });
  const maple = (cx, cy, r, rot, ramp) => part(() => {
    const p = [];
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + i * TAU / 14 + rot;
      const rr = i % 2 ? r * 0.45 : i === 6 || i === 8 ? r * 0.6 : r;
      p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    poly(p, (x, y) => (x - cx) + (y - cy) < -2 ? ramp[3] : (x - cx) + (y - cy) < 3 ? ramp[2] : ramp[1]);
    line(cx, cy, cx, cy - r * 0.7, 0.4, ramp[4]);
    line(cx, cy, cx - r * 0.6, cy - r * 0.2, 0.4, ramp[4]);
    line(cx, cy, cx + r * 0.6, cy - r * 0.2, 0.4, ramp[4]);
  });
  maple(23 + sw(0), 18, 9.5, -0.5 + 0.12 * Math.sin(ph * 2), RED);
  maple(48 + sw(2), 19, 9, 0.5 + 0.12 * Math.sin(ph * 2 + 2), ORANGE);
  maple(36 + sw(4), 15, 10, 0.12 * Math.sin(ph * 2 + 4), RED);
  const d = [[26, 39], [44, 43], [31, 52], [41, 36]];
  for (let i = 0; i < 4; i++) {
    const t = (f + i * 12) % N;
    put(d[i][0], d[i][1], AQUA[3]);
    glint(d[i][0], d[i][1] - 1, "#ffffff");
    if (t < 10) sparkle(d[i][0], d[i][1] - 1, t < 3 || t > 6 ? 1 : 3, AQUA[3]);
  }
  const fall = (f % N) / N;
  const lx = 55 + Math.round(4 * Math.sin(fall * TAU * 2)), ly = 25 + Math.round(fall * 28);
  part(() => {
    poly([[lx - 3, ly], [lx, ly - 2], [lx + 3, ly], [lx, ly + 2]], RED[3]);
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kokedama_moss_ball_16bit;
},
function(){
const rotating_bookcase_16bit = (() => {
  // 回転本棚
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const rot = f * TAU / N;
  const cols = [RED, BLUE, GREEN, YELLOW, PURPLE, ORANGE, AQUA, PINK, WHITE, LEAF];
  part(() => {
    box(11, 14, 49, 48, "#4a2418", 2);
  });
  const shelf = (y0, y1, off) => {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + rot;
      if (Math.cos(a) <= 0.05) continue;
      const x = 35 + Math.sin(a) * 23;
      const w = Math.max(1, Math.round(7.6 * Math.cos(a)));
      const id = (i * 7 + off) % 10;
      const col = cols[id];
      const top = y0 + [0, 3, 1, 4, 2][(i + off) % 5];
      const x0 = Math.round(x - w / 2);
      const k = Math.sin(a) < -0.5 ? 3 : Math.sin(a) > 0.55 ? 1 : 2;
      part(() => {
        box(x0, top, w, y1 - top, col[k]);
        if (w > 2) {
          line(x0, top + 1, x0, y1 - 2, 0.4, col[Math.min(4, k + 1)]);
          line(x0, top + 3, x0 + w - 1, top + 3, 0.4, GOLD[3]);
          line(x0, y1 - 4, x0 + w - 1, y1 - 4, 0.4, col[0]);
        }
      });
    }
  };
  shelf(19, 36, 0);
  shelf(42, 58, 4);
  // 四隅の柱
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + rot + TAU / 36;
    if (Math.cos(a) <= 0.1) continue;
    const x = Math.round(35 + Math.sin(a) * 24);
    part(() => cyl(x - 1, 16, 3, 44, TAN));
  }
  const disc = (y, h) => part(() => {
    ell(35, y + h, 28, 4, WOOD[1]);
    box(7, y, 57, h + 1, WOOD[2]);
    ell(35, y, 28, 4.5, WOOD[3]);
    line(14, y - 1, 34, y - 3, 0.5, WOOD[4]);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + rot;
      if (Math.cos(a) > 0) put(35 + Math.sin(a) * 26, y + h + 1 + 2 * Math.cos(a), GOLD[3]);
    }
  });
  part(() => {
    ell(35, 41, 26, 3, WOOD[1]);
    box(10, 36, 51, 5, WOOD[2]);
    ell(35, 37, 25, 2, WOOD[4]);
  });
  disc(57, 3);
  disc(15, 3);
  part(() => {
    box(29, 9, 12, 7, BLUE, 2);
    line(31, 11, 31, 13, 0.5, BLUE[4]);
  });
  part(() => {
    line(34, 9, 30, 5, 1.6, LEAF[3], 0.6);
    line(35, 9, 36, 5, 1.6, LEAF[2], 0.6);
    line(36, 9, 41, 6, 1.6, LEAF[1], 0.6);
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotating_bookcase_16bit;
},
function(){
const baby_high_chair_16bit = (() => {
  // ベビーチェア
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const skin = ["#8a5a2c", "#bc8648", "#e0ae6a", "#f6d294", "#fff0c0"];
  // 脚
  part(() => {
    line(25, 40, 18, 62, 2.2, skin[1]);
    line(46, 40, 53, 62, 2.2, skin[1]);
  });
  part(() => {
    line(23, 42, 11, 63, 2.6, skin[3]);
    line(48, 42, 60, 63, 2.6, skin[2]);
    line(17, 53, 54, 53, 1.8, skin[2]);
    line(18, 52, 52, 52, 0.4, skin[4]);
  });
  // 背もたれ
  part(() => {
    line(22, 10, 24, 38, 2.5, skin[3]);
    line(49, 10, 47, 38, 2.5, skin[2]);
    box(21, 6, 30, 8, skin, 3);
    put(35, 9, skin[0]); put(36, 9, skin[0]);
  });
  part(() => {
    box(25, 15, 22, 21, YELLOW, 6);
    for (const q of [[30, 21], [41, 21], [35, 26], [30, 31], [41, 31]]) {
      put(q[0], q[1], ORANGE[2]);
      put(q[0] + 1, q[1], ORANGE[2]);
      put(q[0], q[1] + 1, ORANGE[1]);
    }
  });
  part(() => box(18, 39, 35, 6, YELLOW, 3));
  // 食卓板
  part(() => {
    ell(35, 39, 27, 6, skin[1]);
    ell(35, 37, 27, 6, skin[3]);
    ell(35, 37, 22, 3.8, skin[4]);
  });
  const j = [0, 1, 0, -1, 0, 1, -1, 0][f % 8];
  const up = f % 4 < 2 ? 1 : 0;
  part(() => {
    ell(20, 36, 5.5, 2.6, BLUE);
    ell(20, 35, 3.8, 1.3, ORANGE[3]);
  });
  part(() => {
    line(34, 37 - j, 49, 36 + j - up, 1.1, SILVER[3]);
    line(44, 36, 50, 36 + j - up, 1.6, RED[3]);
    ell(32, 37 - j, 4, 2.6, SILVER);
  });
  if (up) {
    for (const q of [[28, 31], [39, 31], [52, 32]]) {
      line(q[0], q[1], q[0] + (q[0] < 35 ? -2 : 2), q[1] - 2, 0.4, SILVER[2]);
    }
  }
  if (f % 24 < 8) sparkle(56, 20, f % 8 < 4 ? 2 : 1, GOLD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baby_high_chair_16bit;
},
function(){
const camping_folding_chair_16bit = (() => {
  // キャンプチェア
  const S = 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a40", "#ff8a6e"];
  const GOLD = ["#8a5412", "#c2821c", "#eeb02c", "#ffd84a", "#fff3a6"];
  const WOOD = ["#4a2418", "#733828", "#a1552c", "#c8793e", "#eaa862"];
  const TAN = ["#8c5a34", "#bd8450", "#dfae70", "#f4d097", "#fff0c4"];
  const WHITE = ["#8f93b8", "#bcc2de", "#dde3f6", "#f3f6ff", "#ffffff"];
  const BLACK = ["#17131f", "#2a2636", "#403b53", "#5d5878", "#8c87aa"];
  const SILVER = ["#454d68", "#6f7999", "#9fa9c4", "#cfd8ea", "#ffffff"];
  const BLUE = ["#1c2766", "#27449a", "#356ccc", "#4d9eee", "#a4daff"];
  const AQUA = ["#1d5f7c", "#2b8ea8", "#48bccb", "#86e2e2", "#d6fffa"];
  const GREEN = ["#123c2a", "#1d6038", "#2f8a44", "#5ab84c", "#a8e070"];
  const LEAF = ["#33561c", "#4f8024", "#77aa2e", "#a6d044", "#d8f27c"];
  const PINK = ["#9c2e66", "#cf4a86", "#f072a6", "#ffa4c6", "#ffd8e8"];
  const PURPLE = ["#3b1f68", "#5a2f9c", "#8246d0", "#ab72f4", "#d8b8ff"];
  const ORANGE = ["#8a3014", "#c4501c", "#f07a24", "#ffa23c", "#ffd078"];
  const YELLOW = ["#a06a10", "#d69c16", "#f8c820", "#ffe44c", "#fff9b0"];
  let g = new Array(S * S).fill("");
  const post = [], cache = {};

  function rgb(c) {
    let p = cache[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function fill(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x, y, x1, y1, (px, py) => {
      if (px < x || px > x1 || py < y || py > y1) return null;
      const dx = Math.max(x + r - px, px - (x1 - r), 0), dy = Math.max(y + r - py, py - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 1) return null;
      if (typeof c === "string") return c;
      let k = 2;
      if (py <= y + 1 || px <= x + 1) k = 3;
      if (py >= y1 - 1 || px >= x1 - 1) k = 1;
      return c[k];
    });
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const u = (px - x + 0.5) / w;
      if (u < 0 || u > 1 || py < y || py > y + h - 1) return null;
      return r[u < 0.1 ? 1 : u < 0.22 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 3 : u < 0.76 ? 2 : u < 0.92 ? 1 : 0];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]);
    }
    fill(a, b, e, f, (x, y) => {
      let inside = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 両端が丸い太線
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= r * r ? (typeof c === "function" ? c(x, y, t) : c) : null;
    });
  }
  // 部品ごとに描き、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  // 輪郭処理の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      let c = g[i];
      const x = i % S;
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (c) {
        const p = rgb(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * TAU / N;
  const sag = Math.round(2.5 + 2.5 * Math.sin(ph * 2));
  const cloth = ["#0f2e20", "#1a4a30", "#276a40", "#3a8a50", "#62b06c"];
  const warm = f % 6 < 3 ? ORANGE[3] : ORANGE[2];
  const tube = (x0, y0, x1, y1) => {
    line(x0, y0, x1, y1, 1.8, BLACK[2]);
    line(x0 - 1, y0, x1 - 1, y1, 0.4, x0 < 35 ? BLACK[4] : BLACK[3]);
  };
  part(() => {
    tube(18, 38, 22, 57);
    tube(52, 38, 48, 57);
  });
  part(() => {
    tube(18, 8, 16, 38);
    tube(52, 8, 54, 38);
  });
  // 背布
  part(() => {
    fill(19, 9, 51, 33, (x, y) => {
      const u = (x - 35) / 16;
      const top = 10 + Math.round((1 - u * u) * sag * 0.5), bot = 30 + Math.round((1 - u * u) * sag * 0.6);
      if (y < top || y > bot) return null;
      if (y === top + 2 || y === bot - 2) return cloth[4];
      if (x > 46) return (x + y) % 2 ? warm : cloth[3];
      return x < 24 ? cloth[3] : x < 38 ? cloth[2] : cloth[1];
    });
    box(31, 17 + Math.round(sag * 0.5), 9, 6, TAN, 1);
    put(35, 19 + Math.round(sag * 0.5), cloth[1]);
    line(33, 21 + Math.round(sag * 0.5), 37, 21 + Math.round(sag * 0.5), 0.4, cloth[1]);
  });
  // 座面
  part(() => {
    fill(16, 36, 54, 54, (x, y) => {
      const u = Math.max(0, 1 - ((x - 35) / 18) * ((x - 35) / 18));
      const top = 38 + Math.round(u * sag), bot = 45 + Math.round(u * sag);
      if (y < top || y > bot) return null;
      if (y === top) return cloth[4];
      if (y > bot - 2) return cloth[0];
      if (x > 46) return (x + y) % 2 ? warm : cloth[3];
      return x < 24 ? cloth[3] : x < 40 ? cloth[2] : cloth[1];
    });
  });
  part(() => {
    tube(17, 46, 53, 63);
    tube(53, 46, 17, 63);
    ell(35, 54.5, 2.2, 2.2, SILVER);
    box(13, 62, 8, 3, BLACK, 1);
    box(50, 62, 8, 3, BLACK, 1);
  });
  // 肘掛けと飲み物入れ
  part(() => {
    box(8, 33, 14, 5, BLACK, 2);
    box(49, 33, 15, 5, BLACK, 2);
  });
  part(() => {
    cyl(55, 26, 8, 8, RED);
    ell(58.5, 26, 4, 1.6, SILVER[3]);
    line(55, 30, 62, 30, 0.4, WHITE[4]);
    box(54, 33, 10, 10, cloth, 2);
    line(55, 35, 62, 35, 0.5, cloth[4]);
  });
  line(9, 34, 20, 34, 0.4, BLACK[4]);
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 16) % N;
    if (t < 32) glint(63 + Math.round(Math.sin(t * 0.4)), 60 - Math.floor(t / 2), t < 16 ? ORANGE[3] : ORANGE[2]);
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
return camping_folding_chair_16bit;
}
]);
