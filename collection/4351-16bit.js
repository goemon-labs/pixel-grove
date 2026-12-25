window.pixelBatch("4351-16bit",[
function(){
const graduation_cap_16bit = (() => {
  // 角帽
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
  const lift = (k) => Math.round(11 * Math.max(0, Math.sin(k * TAU / N)));
  const cy = 34 - lift(f), lag = 34 - lift(f - 5);
  const a = ph + 0.5, tilt = 0.16 * Math.sin(ph);
  const pt = (ang, r = 1) => {
    const x = Math.cos(ang) * 27 * r, y = Math.sin(ang) * 11.5 * r;
    return [35 + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  };
  const c = [0, 1, 2, 3].map((i) => pt(a + i * TAU / 4));
  part(() => {
    poly([[22, cy + 3], [48, cy + 3], [47, cy + 17], [41, cy + 20], [29, cy + 20], [23, cy + 17]], (x, y) =>
      y > cy + 16 ? BLACK[x < 30 ? 3 : 2] : x < 27 ? BLACK[3] : x < 34 ? BLACK[2] : x < 43 ? BLACK[1] : BLACK[0]);
    line(25, cy + 16, 45, cy + 16, 0.5, BLACK[3]);
  });
  part(() => {
    poly(c.map((p) => [p[0], p[1] + 3]), BLACK[0]);
    poly(c, (x, y) => {
      const v = (x - 35) + (y - cy) * 2;
      return v < -18 ? BLACK[4] : v < -4 ? BLACK[3] : v < 14 ? BLACK[2] : BLACK[1];
    });
    line(c[2][0], c[2][1], c[3][0], c[3][1], 0.5, BLACK[4]);
  });
  const e = pt(a + 0.7, 0.86);
  const ex = Math.max(10, Math.min(60, e[0] + 3 * Math.sin(ph - 1.2)));
  const ey = Math.max(e[1] + 8, lag + 15);
  part(() => {
    line(35, cy - 1, e[0], e[1], 1, GOLD[2]);
    line(e[0], e[1], ex, ey, 1, GOLD[2]);
    poly([[ex - 2, ey], [ex + 2, ey], [ex + 5, ey + 11], [ex - 4, ey + 11]], (x) => (x & 1 ? GOLD[1] : x < ex ? GOLD[4] : GOLD[3]));
    box(Math.round(ex) - 3, Math.round(ey) - 1, 7, 3, GOLD);
    ell(35, cy - 1, 3.5, 2.2, GOLD);
  });
  if (f % 24 < 8) sparkle(Math.round(c[2][0]) + 6, Math.round(cy) - 6, f % 8 < 4 ? 2 : 1, GOLD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return graduation_cap_16bit;
},
function(){
const junihitoe_16bit = (() => {
  // 十二単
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
  const sw = Math.round(1.4 * Math.sin(ph));
  const lit = Math.floor(f / 6) % 4;
  const cols = [WHITE, PINK, YELLOW, LEAF];
  const tone = (i) => cols[i][lit === i ? 4 : 2];
  // 長い裾
  part(() => {
    for (let i = 3; i >= 0; i--) {
      const w = i * 2;
      poly([[24, 34], [46, 34], [55 + w + sw, 55 + i * 2], [52 + w + sw, 58 + i * 2], [18 - w + sw, 58 + i * 2], [15 - w + sw, 55 + i * 2]], i ? tone(i - 1) : RED[2]);
    }
    poly([[24, 34], [31, 34], [22 + sw, 57], [14 + sw, 55]], RED[3]);
    poly([[40, 34], [46, 34], [56 + sw, 55], [49 + sw, 57]], RED[1]);
    for (const q of [[18, 52], [27, 46], [46, 50], [52, 54]]) {
      ell(q[0] + sw, q[1], 2, 2, GOLD[3]);
      put(q[0] + sw, q[1], RED[1]);
    }
  });
  // 長い黒髪
  part(() => poly([[27, 9], [43, 9], [47, 22], [48, 46], [44, 50], [26, 50], [22, 46], [23, 22]], (x) => x < 28 ? BLACK[2] : x > 43 ? BLACK[0] : BLACK[1]));
  // 左右の袖
  for (const s of [-1, 1]) {
    part(() => {
      const P = (x, y) => [35 + s * x, y];
      const d = s < 0 ? PURPLE[2] : PURPLE[1];
      poly([P(4, 26), P(12, 29), P(27, 44), P(26, 47), P(8, 47)], d);
      line(35 + s * 8, 30, 35 + s * 23, 43, 0.6, PURPLE[3]);
      for (let i = 0; i < 4; i++) {
        poly([P(8, 45 + i * 2), P(26 - i, 45 + i * 2), P(25 - i, 47 + i * 2), P(8, 47 + i * 2)], tone(i));
      }
      ell(35 + s * 17, 40, 2.2, 2.2, GOLD[3]);
      put(35 + s * 17, 40, PURPLE[1]);
    });
  }
  // 胴と重ね襟
  part(() => {
    poly([[29, 24], [41, 24], [45, 46], [25, 46]], PURPLE[2]);
    for (let i = 0; i < 4; i++) {
      line(29 + i, 24 + i, 35, 35 + i, 0.6, tone(i));
      line(41 - i, 24 + i, 35, 35 + i, 0.6, tone(i));
    }
    poly([[32, 24], [38, 24], [35, 30]], RED[3]);
  });
  // 顔と前髪
  part(() => {
    ell(35, 17, 7, 7.5, ["#d9a98c", "#f0c8a8", "#ffe0c4", "#ffeedc", "#fff8ee"]);
    poly([[28, 17], [28, 11], [32, 8], [38, 8], [42, 11], [42, 17], [40, 13], [35, 12], [30, 13]], BLACK[1]);
    line(31, 10, 35, 9, 0.6, BLACK[3]);
    const blink = f % 24 < 2;
    for (const x of [32, 38]) {
      put(x, 17, K);
      if (!blink) put(x, 18, K);
      put(x + (x < 35 ? -1 : 1), 20, PINK[3]);
    }
    put(35, 21, RED[2]);
  });
  part(() => {
    ell(35, 7, 4, 2.5, GOLD);
    put(35, 4, GOLD[4]);
    put(35, 5, RED[3]);
  });
  // 檜扇
  part(() => {
    const base = [35, 45];
    const fan = [base];
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI * (0.84 - 0.085 * i) + 0.04 * Math.sin(ph);
      fan.push([base[0] + Math.cos(a) * 12, base[1] + Math.sin(a) * 12]);
    }
    poly(fan, (x, y) => ((x + Math.floor(y / 4)) % 4 === 0 ? TAN[2] : y < 37 ? TAN[4] : TAN[3]));
    ell(32, 37, 2, 2, PINK[2]);
    ell(39, 38, 1.6, 1.6, RED[3]);
    put(32, 37, GOLD[3]);
    line(35, 40, 35, 45, 0.6, WOOD[2]);
    ell(35, 45, 2.5, 2, ["#d9a98c", "#f0c8a8", "#ffe0c4", "#ffeedc"]);
  });
  sparkle(14 + lit * 14, 44 - (lit % 2) * 14, f % 6 < 3 ? 2 : 1, GOLD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return junihitoe_16bit;
},
function(){
const wetsuit_16bit = (() => {
  // ウェットスーツ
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
  part(() => {
    const hook = [[35, 13], [35, 9], [39, 7], [39, 4], [36, 3], [33, 4], [32, 6]];
    for (let i = 1; i < hook.length; i++) line(hook[i - 1][0], hook[i - 1][1], hook[i][0], hook[i][1], 1, SILVER[2]);
    line(12, 20, 35, 11, 2, WOOD[3]);
    line(35, 11, 58, 20, 2, WOOD[2]);
  });
  for (const s of [-1, 1]) {
    part(() => {
      line(35 + s * 12, 19, 35 + s * 19, 40, 4, BLACK[s < 0 ? 2 : 1], 2.6);
      line(35 + s * 14, 19, 35 + s * 20, 39, 0.8, BLUE[3]);
      line(35 + s * 19, 39, 35 + s * 19.5, 41, 2.8, BLUE[2]);
    });
  }
  part(() => {
    poly([[30, 13], [40, 13], [41, 16], [49, 18], [47, 30], [44, 38], [47, 47], [46, 62], [39, 62], [36, 47], [34, 47], [31, 62], [24, 62], [23, 47], [26, 38], [23, 30], [21, 18], [29, 16]], (x) =>
      x < 26 ? BLACK[3] : x < 32 ? BLACK[2] : x < 43 ? BLACK[1] : BLACK[0]);
    line(29, 17, 31, 30, 0.8, BLUE[3]);
    line(31, 30, 27, 44, 0.8, BLUE[3]);
    line(41, 17, 39, 30, 0.8, BLUE[2]);
    line(39, 30, 43, 44, 0.8, BLUE[2]);
    line(27, 44, 28, 61, 0.8, BLUE[2]);
    line(43, 44, 42, 61, 0.8, BLUE[1]);
    box(30, 13, 11, 3, BLUE);
    line(35, 17, 35, 34, 0.4, SILVER[2]);
    box(34, 16, 3, 4, SILVER);
    box(25, 60, 6, 3, BLUE);
    box(40, 60, 6, 3, BLUE);
  });
  // 走る光沢
  const band = (f * 2) % 96;
  for (let y = 18; y < 60; y++) {
    const x = band + 40 - y;
    for (let k = 0; k < 3; k++) {
      const i = y * S + x + k;
      if (x + k >= 0 && x + k < S && g[i] && g[i].startsWith("#") && [BLACK[0], BLACK[1], BLACK[2], BLACK[3]].includes(g[i])) g[i] = k === 1 ? "#a8b4e0" : BLACK[4];
    }
  }
  for (const d of [[28, 22, 0], [44, 30, 17], [30, 40, 31], [41, 46, 9], [17, 30, 24], [52, 28, 39]]) {
    const t = (f + d[2]) % N;
    const y = d[1] + Math.floor(Math.max(0, t - 16) / 2);
    glint(d[0], y, AQUA[4]);
    glint(d[0], y + 1, AQUA[2]);
    if (t > 16) glint(d[0], y - 2, AQUA[1]);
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
return wetsuit_16bit;
},
function(){
const playing_card_tower_16bit = (() => {
  // トランプタワー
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
  const lift = f >= 28 && f < 42 ? Math.round(5 * Math.sin((f - 28) * Math.PI / 14)) : 0;
  const since = (f - 42 + N) % N;
  const amp = since < 30 ? 2.6 * (1 - since / 30) * Math.sin(since * TAU / 10) : 0;
  const sx = (x, y) => x + Math.round(amp * Math.max(0, 62 - y) / 46);
  const card = (x0, y0, x1, y1, col) => part(() => {
    const a = sx(x0, y0), b = sx(x1, y1);
    line(a, y0, b, y1, 2.2, WHITE[3]);
    line(a, y0 + (y1 === y0 ? 0 : 0), b, y1, 1, (x, y) => ((x + y) % 3 === 0 ? col[4] : (x - y + 60) % 4 === 0 ? col[1] : col[2]));
  });
  const house = (x, y, n, dy) => {
    const red = n % 2 === 0;
    card(x - 1, y - 13 - dy, x - 7, y - dy, red ? RED : BLUE);
    card(x + 1, y - 13 - dy, x + 7, y - dy, red ? BLUE : RED);
  };
  house(17, 62, 0, 0);
  house(35, 62, 1, 0);
  house(53, 62, 0, 0);
  card(17, 47, 34, 47, BLUE);
  card(36, 47, 53, 47, RED);
  house(26, 45, 1, 0);
  house(44, 45, 0, 0);
  card(26, 30, 44, 30, RED);
  house(35, 27, 1, lift);
  if (lift > 1) {
    for (const s of [-1, 1]) {
      glint(35 + s * 11, 23 - lift, GOLD[3]);
      glint(35 + s * 12, 22 - lift, GOLD[3]);
    }
  }
  if (since > 2 && since < 14) {
    for (const s of [-1, 1]) line(35 + s * 16, 26, 35 + s * 18, 34, 0.4, SILVER[3]);
  }
  if (f % 16 < 6) sparkle(53, 16, f % 16 < 3 ? 2 : 1, GOLD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return playing_card_tower_16bit;
},
function(){
const hopping_pogo_16bit = (() => {
  // ホッピング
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
  const t = (f % 24) / 24;
  const air = t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI) : 0;
  const comp = t <= 0.45 ? Math.round(8 * Math.sin(t / 0.45 * Math.PI)) : 0;
  const h = Math.round(6 * air);
  const tip = 63 - h;
  const foot = tip - 31 + comp;
  const top = foot - 21;
  part(() => cyl(32, top + 3, 7, foot - top - 3, SILVER));
  part(() => cyl(31, top + 8, 9, foot - top - 11, RED));
  part(() => {
    box(20, top + 1, 31, 5, RED, 2);
    box(17, top, 9, 7, BLACK, 2);
    box(45, top, 9, 7, BLACK, 2);
    box(31, top - 1, 9, 8, RED, 3);
    line(19, top + 2, 23, top + 2, 0.4, BLACK[4]);
    line(47, top + 2, 51, top + 2, 0.4, BLACK[4]);
  });
  const y0 = foot + 6, step = (tip - 8 - y0) / 4;
  for (let i = 0; i < 4; i++) {
    const y = y0 + i * step;
    line(43, y, 27, y + step / 2, 0.6, SILVER[1]);
    part(() => line(27, y + step / 2, 43, y + step, 1.1, (x) => x < 32 ? SILVER[4] : x < 39 ? SILVER[3] : SILVER[2]));
  }
  part(() => {
    box(19, foot, 32, 5, RED, 2);
    for (let x = 21; x < 30; x += 3) { put(x, foot + 1, BLACK[3]); put(x + 20, foot + 1, BLACK[3]); }
  });
  part(() => {
    box(31, tip - 6, 9, 3, SILVER);
    poly([[31, tip - 3], [40, tip - 3], [43, tip + 1], [28, tip + 1]], (x) => x < 33 ? BLACK[3] : x < 39 ? BLACK[2] : BLACK[1]);
  });
  if (h > 3) {
    for (const x of [24, 35, 46]) line(x, 63 - h + 4, x, 64, 0.4, SILVER[2]);
  }
  if (t < 0.12) {
    for (const s of [-1, 1]) {
      line(35 + s * 12, 62, 35 + s * 18, 58, 0.5, TAN[3]);
      line(35 + s * 14, 64, 35 + s * 20, 64, 0.5, TAN[2]);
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
return hopping_pogo_16bit;
},
function(){
const amidakuji_16bit = (() => {
  // あみだくじ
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
  const t = (f + 22) % N;
  part(() => {
    box(8, 6, 55, 59, "#dcd5c4", 2);
    box(7, 5, 54, 58, "#fffaf0", 2);
    line(9, 61, 58, 61, 0.5, "#eee5d0");
    poly([[52, 63], [61, 54], [61, 63]], "");
    poly([[53, 62], [60, 55], [53, 55]], "#cfc6b0");
  });
  const xs = [14, 27, 40, 53];
  for (const x of xs) line(x, 11, x, 46, 0.6, "#4a4668");
  for (const r of [[0, 17], [2, 21], [1, 27], [0, 34], [2, 37], [1, 42]]) line(xs[r[0]], r[1], xs[r[0] + 1], r[1], 0.6, "#4a4668");
  for (let i = 0; i < 4; i++) ell(xs[i], 10, 2.5, 2.5, [BLUE, GREEN, ORANGE, PURPLE][i]);
  const way = [[14, 11], [14, 17], [27, 17], [27, 27], [40, 27], [40, 37], [53, 37], [53, 47]];
  let dist = Math.min(t, 34) / 34 * 75, pos = way[0];
  for (let i = 1; i < way.length; i++) {
    const a = way[i - 1], b = way[i];
    const l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
    const u = Math.min(1, dist / l);
    pos = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    line(a[0], a[1], pos[0], pos[1], 1, RED[3]);
    dist -= l;
    if (dist <= 0) break;
  }
  const win = t >= 34;
  if (win && t % 4 < 2) ell(52, 54, 9, 8, YELLOW[4]);
  // 宝箱
  part(() => {
    box(46, 53, 13, 8, WOOD);
    box(46, 49, 13, 5, RED, 2);
    line(46, 54, 58, 54, 0.5, GOLD[2]);
    line(49, 50, 49, 60, 0.5, GOLD[2]);
    line(55, 50, 55, 60, 0.5, GOLD[2]);
    box(51, 53, 3, 4, GOLD);
    if (win) line(47, 53, 57, 53, 0.5, YELLOW[4]);
  });
  // 星
  part(() => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7;
      p.push([27 + Math.cos(a) * r, 55 + Math.sin(a) * r]);
    }
    poly(p, (x, y) => (x + y < 80 ? YELLOW[3] : YELLOW[2]));
    put(25, 54, YELLOW[4]);
  });
  for (const x of [14, 40]) {
    line(x - 3, 52, x + 3, 58, 0.6, SILVER[2]);
    line(x + 3, 52, x - 3, 58, 0.6, SILVER[2]);
  }
  if (!win) part(() => ell(pos[0], pos[1], 3.3, 3.3, RED));
  else {
    sparkle(48, 46, t % 4 < 2 ? 3 : 2, GOLD[2]);
    sparkle(59, 47, t % 4 < 2 ? 1 : 2, GOLD[2]);
    sparkle(44, 58, t % 4 < 2 ? 2 : 1, GOLD[2]);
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
return amidakuji_16bit;
},
function(){
const electric_blanket_16bit = (() => {
  // 電気毛布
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
  const plaid = (base, x, y) => {
    const v = (x + 3) % 12 < 4, h = (y + 1) % 9 < 3;
    if ((x + 3) % 12 === 7 || (y + 1) % 9 === 6) return TAN[4];
    return v && h ? base[0] : v || h ? base[1] : base[3];
  };
  const fold = (x, y, w, h) => part(() => {
    fill(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + 6 - px, px - (x + w - 6), 0), dy = Math.max(y + 5 - py, py - (y + h - 5), 0);
      if (dx * dx / 36 + dy * dy / 25 > 1.05) return null;
      if (py <= y + 1) return RED[4];
      if (py >= y + h - 1) return RED[0];
      return plaid(RED, px, py);
    });
  });
  fold(5, 49, 49, 14);
  fold(7, 38, 47, 13);
  fold(6, 29, 46, 12);
  part(() => {
    line(8, 35, 8, 38, 2, TAN[3]);
    for (let x = 10; x < 50; x += 4) ell(x, 40, 2, 1.6, TAN);
  });
  part(() => {
    line(50, 56, 56, 61, 0.8, BLACK[3]);
    line(56, 61, 60, 56, 0.8, BLACK[3]);
    line(60, 56, 57, 51, 0.8, BLACK[3]);
  });
  part(() => {
    box(49, 36, 15, 18, WHITE, 5);
    ell(56.5, 48, 3.5, 3.5, SILVER);
    line(56, 46, 56, 48, 0.4, K);
    const on = f % 16 < 12;
    ell(56.5, 40.5, 2.6, 2.4, on ? ORANGE[3] : ORANGE[1]);
    if (on) glint(55, 40, ORANGE[4]);
  });
  if (f % 16 < 12) {
    for (const d of [[50, 39], [63, 39], [56, 34]]) glint(d[0], d[1], ORANGE[2]);
  }
  for (let i = 0; i < 3; i++) {
    const rise = (f + i * 5) % 12;
    const x = 16 + i * 13;
    for (let k = 0; k < 14; k++) {
      const y = 25 - k - Math.floor(rise / 2);
      const dx = Math.round(2.4 * Math.sin((k + f / 2) * 0.7 + i));
      const c = k < 5 ? ORANGE[2] : k < 10 ? ORANGE[3] : ORANGE[4];
      glint(x + dx, y, c);
      glint(x + dx + 1, y, c);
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
return electric_blanket_16bit;
},
function(){
const mosquito_zapper_16bit = (() => {
  // 電撃殺虫灯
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
  const p = Math.round(1.5 + 1.5 * Math.sin(ph * 4));
  part(() => {
    ell(35, 8, 4.5, 4, SILVER);
    ell(35, 8, 2, 2, "");
    line(35, 11, 35, 15, 1, SILVER[2]);
  });
  part(() => {
    box(17, 24, 37, 31, "#2a1650");
    ell(35, 39, 13 + p, 16, "#432078");
    ell(35, 39, 9 + p, 14, "#5e2ca8");
  });
  part(() => {
    cyl(29, 28, 5, 23, ["#6a32b4", "#8a46dc", "#b070ff", p > 1 ? "#f4e8ff" : "#d8b0ff", "#ffffff"]);
    cyl(37, 28, 5, 23, ["#6a32b4", "#8a46dc", "#b070ff", p > 1 ? "#f4e8ff" : "#d8b0ff", "#ffffff"]);
    box(28, 26, 15, 3, SILVER);
    box(28, 50, 15, 3, SILVER);
  });
  for (let x = 18; x <= 52; x += 6.8) line(x, 24, x, 54, 0.6, (px, py) => py < 34 ? BLACK[3] : BLACK[2]);
  line(17, 39, 53, 39, 0.6, BLACK[3]);
  part(() => {
    box(15, 22, 4, 34, BLACK);
    box(51, 22, 4, 34, BLACK);
  });
  part(() => {
    poly([[30, 13], [40, 13], [56, 22], [59, 26], [11, 26], [14, 22]], (x, y) => y >= 24 ? BLACK[1] : x < 27 ? BLACK[4] : x < 40 ? BLACK[3] : BLACK[2]);
    box(31, 13, 9, 3, BLACK);
  });
  part(() => {
    box(13, 53, 45, 6, BLACK, 2);
    poly([[20, 59], [50, 59], [45, 63], [25, 63]], BLACK[1]);
  });
  const s = f % 12;
  if (s < 4) {
    const bx = [22, 46, 24, 44][Math.floor(f / 12)], by = [34, 45, 47, 32][Math.floor(f / 12)];
    const pts = [[-4, -5], [0, -2], [-2, 1], [3, 3], [1, 6]];
    for (let i = 1; i < pts.length; i++) {
      line(bx + pts[i - 1][0], by + pts[i - 1][1], bx + pts[i][0], by + pts[i][1], 0.9, s < 2 ? "#ffffff" : BLUE[4]);
    }
    sparkle(bx, by, s < 2 ? 5 : 2, BLUE[3]);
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
return mosquito_zapper_16bit;
},
function(){
const water_flosser_16bit = (() => {
  // 口腔洗浄器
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
  // 水タンク
  part(() => {
    box(7, 15, 25, 23, ["#5a86ac", "#88b4d4", "#c4e4f6", "#e8f8ff", "#ffffff"], 4);
    const wl = 22 + Math.round(Math.sin(f * TAU / 24));
    fill(9, wl, 29, 36, (x, y) => y === wl ? AQUA[4] : x < 13 ? AQUA[3] : x > 25 ? AQUA[1] : AQUA[2]);
    line(11, 18, 11, 33, 0.6, "#ffffff");
    for (let i = 0; i < 3; i++) {
      const y = 35 - ((f + i * 16) % 48) / 4;
      if (y > wl + 1) put(15 + i * 5, y, AQUA[4]);
    }
  });
  part(() => box(9, 11, 21, 6, WHITE, 2));
  part(() => {
    box(5, 37, 29, 27, WHITE, 4);
    box(8, 40, 23, 4, BLUE, 1);
    ell(19.5, 54, 6, 6, SILVER);
    ell(19.5, 54, 3.5, 3.5, BLUE);
    line(19, 51, 19, 53, 0.4, "#ffffff");
    put(10, 48, f % 16 < 10 ? LEAF[4] : LEAF[2]);
    put(11, 48, f % 16 < 10 ? LEAF[4] : LEAF[2]);
  });
  // ホース
  part(() => {
    let prev = [32, 58];
    for (let i = 1; i <= 16; i++) {
      const u = i / 16, v = 1 - u;
      const x = v * v * 32 + 2 * u * v * 40 + u * u * 43;
      const y = v * v * 58 + 2 * u * v * 72 + u * u * 55;
      line(prev[0], prev[1], x, y, 1.3, i % 2 ? SILVER[2] : SILVER[3]);
      prev = [x, y];
    }
  });
  // ノズル
  part(() => {
    line(43, 53, 43, 33, 4.5, (x) => x < 41 ? WHITE[4] : x < 45 ? WHITE[2] : WHITE[1]);
    box(39, 39, 9, 4, BLUE, 1);
    ell(43, 34, 1.8, 2.2, BLUE);
    line(43, 47, 43, 50, 1.2, SILVER[2]);
  });
  part(() => {
    box(40, 25, 7, 5, SILVER);
    line(43, 25, 43, 20, 1.3, SILVER[3]);
    line(43, 20, 46, 17, 1.3, SILVER[3]);
    line(46, 17, 50, 17, 1.2, SILVER[2]);
  });
  const jet = (x) => 17 + Math.round((x - 50) * (x - 50) / 28);
  for (let x = 51; x <= 63; x++) {
    const k = (x - f * 2 + 200) % 6;
    glint(x, jet(x), k < 3 ? "#ffffff" : AQUA[3]);
    glint(x, jet(x) + 1, k < 3 ? AQUA[3] : AQUA[2]);
  }
  for (let i = 0; i < 4; i++) {
    const t = (f + i * 3) % 12;
    const x = [62, 56, 64, 58][i], y = [28, 29, 19, 9][i];
    if (t < 4) {
      const r = 1 + (t >> 1);
      for (const q of [[r, 0], [-r, 0], [0, r], [0, -r]]) glint(x + q[0], y + q[1], AQUA[3]);
      glint(x, y, "#ffffff");
    } else if (t < 8) {
      sparkle(x, y, 2, AQUA[2]);
    } else if (t < 10) {
      for (const q of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) glint(x + q[0], y + q[1], AQUA[2]);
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
return water_flosser_16bit;
},
function(){
const coconut_water_16bit = (() => {
  // ココナッツジュース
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
  const d = Math.round(1.3 * Math.sin(ph * 2));
  const husk = ["#1f4a1c", "#34701f", "#549a28", "#82c236", "#bde660"];
  part(() => {
    ell(35 + d, 44, 24, 20, husk);
    poly([[23 + d, 60], [47 + d, 60], [42 + d, 64], [28 + d, 64]], husk[1]);
    for (const s of [-1, 0, 1]) {
      line(35 + d + s * 9, 34, 35 + d + s * 15, 50, 0.5, husk[s < 0 ? 4 : 1]);
      line(35 + d + s * 15, 50, 35 + d + s * 7, 62, 0.5, husk[1]);
    }
  });
  part(() => {
    ell(35 + d, 28, 17, 7, TAN);
    ell(35 + d, 28.5, 12, 4.5, "#fff8e8");
    ell(35 + d, 29, 9, 3, "#bfe4dc");
    line(30 + d, 28, 35 + d, 28, 0.4, "#ffffff");
  });
  // 縞ストロー
  const run = (f * 2) % 24;
  part(() => {
    line(36 + d, 29, 47 + d, 8, 2.2, (x, y, t) => {
      const u = t * 24;
      if (Math.abs(u - run) < 3) return u < run ? AQUA[4] : "#ffffff";
      return Math.floor((x + y * 2) / 5) % 2 ? RED[3] : WHITE[3];
    });
    line(47 + d, 8, 56 + d, 7, 2.2, (x) => Math.floor(x / 3) % 2 ? RED[3] : WHITE[3]);
  });
  // 蘭の花
  part(() => {
    const cx = 19 + d, cy = 28;
    line(cx, cy, cx - 8, cy + 8, 3, LEAF[2], 0.5);
    line(cx - 7, cy + 7, cx - 2, cy + 2, 0.4, LEAF[4]);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + 0.08 * Math.sin(ph);
      ell(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 4.6, 4.6, PINK);
      line(cx, cy, cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 0.4, PINK[1]);
    }
    ell(cx, cy, 2.8, 2.8, YELLOW);
    put(cx, cy, RED[2]);
  });
  if (f % 16 < 8) sparkle(20 + d, 44, f % 16 < 4 ? 2 : 1, husk[4]);
  if (run > 16) sparkle(59 + d, 12, 1, AQUA[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coconut_water_16bit;
}
]);
