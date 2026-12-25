window.pixelBatch("4371-16bit",[
function(){
const water_polo_cap_ball_16bit = (() => {
  // 水球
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
  const t = (f + 14) % N;
  const air = t < 34 ? Math.sin(t * Math.PI / 34) : 0;
  const by = Math.round(43 - 28 * air), bx = 45;
  const bob = Math.round(1.2 * Math.sin(f * TAU / 24));
  const water = ["#14447c", "#1f68ac", "#2f92d0", "#62c0ea", "#c4f0ff"];
  part(() => {
    ell(35, 54, 29, 10, water[2]);
    ell(35, 56, 27, 7, water[1]);
  });
  for (let i = 0; i < 6; i++) {
    const x = [11, 22, 36, 55, 29, 48][i], y = [54, 59, 61, 57, 48, 62][i];
    const dx = Math.round(2 * Math.sin(f * TAU / 24 + i));
    line(x - 3 + dx, y, x + 3 + dx, y, 0.4, i % 2 ? water[3] : water[4]);
  }
  // 帽子
  const cy = 46 + bob;
  part(() => {
    fill(7, cy - 17, 35, cy + 3, (x, y) => {
      const nx = (x - 21) / 14, ny = (y - cy) / 17;
      if (nx * nx + ny * ny > 1 || y > cy + 2) return null;
      return pick(WHITE, 0.15 - 0.4 * nx - 0.45 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
    line(21, cy - 16, 17, cy, 0.5, BLUE[2]);
    line(21, cy - 16, 29, cy - 2, 0.5, BLUE[2]);
    box(7, cy - 1, 29, 4, BLUE, 1);
  });
  part(() => {
    ell(14, cy - 3, 5, 5.5, BLUE);
    ell(14, cy - 3, 2.8, 3.2, WHITE);
    for (const q of [[-1, -1], [1, -1], [0, 1]]) put(14 + q[0], cy - 3 + q[1], BLUE[1]);
    line(14, cy + 2, 17, cy + 8, 0.6, WHITE[3]);
  });
  // ボール
  part(() => {
    ell(bx, by, 11.5, 11.5, YELLOW);
    const a = t * TAU / 17;
    for (let y = -10; y <= 10; y += 2) {
      for (let x = -10; x <= 10; x += 3) {
        const px = x + ((y / 2) & 1);
        if (px * px + y * y < 90) put(bx + px, by + y, px + y < -4 ? YELLOW[3] : YELLOW[1]);
      }
    }
    for (const k of [0, Math.PI / 2]) {
      let prev = null;
      for (let i = -8; i <= 8; i++) {
        const u = i / 8 * 1.45;
        const x = Math.sin(u) * 11, y = Math.cos(u) * 11 * 0.45 * Math.cos(k);
        const p = [bx + x * Math.cos(a + k) - y * Math.sin(a + k), by + x * Math.sin(a + k) + y * Math.cos(a + k)];
        if (prev) line(prev[0], prev[1], p[0], p[1], 0.5, ORANGE[1]);
        prev = p;
      }
    }
  });
  glint(bx - 5, by - 6, "#ffffff");
  glint(bx - 4, by - 7, "#ffffff");
  if (t >= 34 || t < 8) {
    const u = t >= 34 ? (t - 34) / 22 : (t + 14) / 22;
    for (const q of [[-17, -14], [-12, -19], [13, -17], [17, -10], [-19, -6], [19, -3]]) {
      const x = bx + q[0] * (0.55 + 0.45 * u), y = 50 + q[1] * Math.sin(Math.min(1, u) * 2.4);
      glint(x, y, water[4]);
      glint(x, y + 1, water[3]);
      glint(x + 1, y + 1, water[3]);
    }
  }
  if (by > 36) {
    for (const q of [[-13, 0], [-8, 2], [-2, 3], [4, 2], [9, 0]]) {
      line(bx + q[0], 53 + q[1], bx + q[0] + 5, 53 + q[1], 1, water[3]);
      line(bx + q[0] + 1, 52 + q[1], bx + q[0] + 3, 52 + q[1], 0.4, water[4]);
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
return water_polo_cap_ball_16bit;
},
function(){
const hammer_throw_16bit = (() => {
  // ハンマー投げの鉄球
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
  const a = f * TAU / 24 - 0.75;
  const c = Math.cos(a), s = Math.sin(a);
  const R = 22;
  const bx = 35 + c * R, by = 35 + s * R;
  for (let k = 26; k >= 9; k--) {
    const u = a - k * 0.085;
    const w = k < 14 ? 2 : k < 20 ? 1.2 : 0.5;
    line(35 + Math.cos(u) * R, 35 + Math.sin(u) * R, 35 + Math.cos(u + 0.085) * R, 35 + Math.sin(u + 0.085) * R, w, k < 14 ? AQUA[3] : k < 20 ? AQUA[2] : AQUA[1]);
  }
  const P = (u, v) => [35 + c * u - s * v, 35 + s * u + c * v];
  part(() => line(35 + c * 3, 35 + s * 3, bx - c * 6, by - s * 6, 0.7, SILVER[2]));
  part(() => {
    const p = [P(4, 0), P(-6, -7), P(-6, 7)];
    for (let i = 0; i < 3; i++) {
      const q = p[(i + 1) % 3];
      line(p[i][0], p[i][1], q[0], q[1], 1.4, i === 1 ? BLACK[2] : GOLD[2]);
    }
    for (const v of p) ell(v[0], v[1], 1.5, 1.5, RED[3]);
  });
  part(() => {
    ell(bx - c * 7, by - s * 7, 2, 2, SILVER);
    ell(bx, by, 7.5, 7.5, SILVER);
  });
  glint(bx - 4, by - 4, "#ffffff");
  glint(bx - 3, by - 4, "#ffffff");
  glint(bx - 4, by - 3, "#ffffff");
  if (f % 12 < 6) sparkle(Math.round(bx) - 4, Math.round(by) - 4, f % 12 < 3 ? 3 : 1, SILVER[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hammer_throw_16bit;
},
function(){
const sepak_takraw_ball_16bit = (() => {
  // セパタクロー球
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
  const t = f % 24;
  const up = Math.sin(t * Math.PI / 24);
  const cy = Math.round(41 - 15 * up), cx = 35;
  const sq = t < 2 || t > 22 ? 2 : 0;
  const rx = 21 + sq, ry = 21 - sq;
  const a = f * TAU / N, b = 0.5;
  const g0 = 0.5257, g1 = 0.8507;
  const axes = [[0, g0, g1], [0, -g0, g1], [g0, g1, 0], [-g0, g1, 0], [g1, 0, g0], [g1, 0, -g0]];
  const rot = (x, y, z) => {
    const X = x * Math.cos(a) + y * Math.sin(a), Y = -x * Math.sin(a) + y * Math.cos(a);
    return [X, Y * Math.cos(b) - z * Math.sin(b), Y * Math.sin(b) + z * Math.cos(b)];
  };
  const band = (p) => {
    let best = 9;
    for (const n of axes) best = Math.min(best, Math.abs(p[0] * n[0] + p[1] * n[1] + p[2] * n[2]));
    return best;
  };
  part(() => {
    fill(cx - rx, cy + sq - ry, cx + rx, cy + sq + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy - sq) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const nz = Math.sqrt(1 - d);
      const light = 0.1 - 0.4 * nx - 0.5 * ny + 0.7 * nz;
      const v = band(rot(nx, ny, nz));
      if (v < 0.15) {
        if (v > 0.12) return YELLOW[0];
        if (v < 0.025) return pick(YELLOW, light - 0.3);
        return pick(YELLOW, light + 0.05);
      }
      if (d > 0.9) return YELLOW[light > 0.4 ? 2 : 0];
      const w = band(rot(nx, ny, -nz));
      return w < 0.12 ? "#8a5a14" : "#3a2230";
    });
  });
  glint(cx - 9, cy - 11, "#ffffff");
  glint(cx - 8, cy - 12, "#ffffff");
  if (t < 4) {
    for (const s of [-1, 1]) {
      line(cx + s * 14, 62, cx + s * 22, 59, 0.6, ORANGE[3]);
      line(cx + s * 9, 64, cx + s * 16, 65, 0.6, GOLD[3]);
    }
    sparkle(cx, 64, t < 2 ? 2 : 1, GOLD[3]);
  } else if (t < 14) {
    for (const x of [-13, 0, 13]) line(cx + x, cy + 24, cx + x, Math.min(63, cy + 29 + (x ? 0 : 3)), 0.4, SILVER[2]);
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
return sepak_takraw_ball_16bit;
},
function(){
const pickleball_paddle_16bit = (() => {
  // ピックルボール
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
  const t = f % 24;
  const out = Math.sin(t * Math.PI / 24);
  const swing = t < 6 ? 0.28 * (1 - t / 6) : t > 18 ? -0.18 * Math.sin((t - 18) / 6 * Math.PI / 2) : 0;
  const ang = -0.62 + (t > 18 ? swing : swing);
  const px = 17, py = 57;
  const ux = Math.sin(-ang), uy = -Math.cos(ang);
  const P = (u, v) => [px + ux * u - uy * v, py + uy * u + ux * v];
  const shape = (u0, u1, w, r) => {
    const p = [];
    const corners = [[u1 - r, w - r, 0], [u0 + r, w - r, 1], [u0 + r, -w + r, 2], [u1 - r, -w + r, 3]];
    for (const c of corners) {
      for (let i = 0; i <= 4; i++) {
        const q = c[2] * Math.PI / 2 + i * Math.PI / 8;
        p.push(P(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r));
      }
    }
    return p;
  };
  part(() => {
    const a = P(-1, 0), b = P(16, 0);
    line(a[0], a[1], b[0], b[1], 3.2, BLACK[2]);
    for (let u = 2; u < 14; u += 4) {
      const c = P(u, -3), d = P(u + 2, 3);
      line(c[0], c[1], d[0], d[1], 0.5, BLACK[4]);
    }
    ell(a[0], a[1], 4, 3, BLUE);
  });
  part(() => {
    poly(shape(13, 45, 14, 9), BLACK[1]);
    poly(shape(15, 43.5, 12, 7.5), (x, y) => {
      const v = (x - px) * -uy + (y - py) * ux;
      return v < -6 ? AQUA[3] : v < 4 ? AQUA[2] : AQUA[1];
    });
    const s0 = P(20, -8), s1 = P(39, -8);
    line(s0[0], s0[1], s1[0], s1[1], 0.6, AQUA[4]);
    const m0 = P(23, 9), m1 = P(33, -7), m2 = P(27, 9), m3 = P(37, -7);
    line(m0[0], m0[1], m1[0], m1[1], 1, WHITE[4]);
    line(m2[0], m2[1], m3[0], m3[1], 0.6, BLUE[2]);
  });
  const bx = Math.round(41 + 14 * out), by = Math.round(27 - 11 * out);
  if (t > 1 && t < 12) {
    for (let k = 1; k <= 3; k++) {
      const u = Math.sin((t - k * 1.1) * Math.PI / 24);
      if (u > 0) ell(41 + 14 * u, 27 - 11 * u, 3.5 - k * 0.8, 3.5 - k * 0.8, YELLOW[3]);
    }
  }
  part(() => {
    ell(bx, by, 8.5, 8.5, YELLOW);
    const a = f * TAU / 12;
    for (const h of [[0, 0], [5, 0], [5, 2.09], [5, 4.19]]) {
      const x = bx + Math.round(Math.cos(a + h[1]) * h[0]), y = by + Math.round(Math.sin(a + h[1]) * h[0]);
      box(x - 1, y - 1, 3, 3, YELLOW[0], 1);
      put(x + 1, y + 1, YELLOW[4]);
    }
  });
  if (t < 4) {
    const r = 10 + t;
    for (let i = 0; i < 5; i++) {
      const q = -2.2 + i * 0.85;
      line(bx + Math.cos(q) * r, by + Math.sin(q) * r, bx + Math.cos(q) * (r + 3), by + Math.sin(q) * (r + 3), 0.5, ORANGE[3]);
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
return pickleball_paddle_16bit;
},
function(){
const road_thermometer_16bit = (() => {
  // 街頭の温度塔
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
  const level = Math.round(20 - 7 * Math.cos(ph));
  // 太陽
  const spin = f * TAU / N / 2;
  part(() => {
    for (let i = 0; i < 12; i++) {
      const q = i * TAU / 12 + spin / 1;
      const r = 10 + ((i + Math.floor(f / 6)) % 2);
      line(35 + Math.cos(q) * 7, 14 + Math.sin(q) * 7, 35 + Math.cos(q) * r, 14 + Math.sin(q) * r, 1.6, i % 2 ? ORANGE[3] : YELLOW[2], 0.4);
    }
  });
  part(() => {
    ell(35, 14, 7.5, 7.5, YELLOW);
    put(32, 13, K); put(32, 14, K); put(38, 13, K); put(38, 14, K);
    line(33, 17, 37, 17, 0.4, ORANGE[0]);
    put(30, 16, ORANGE[3]); put(40, 16, ORANGE[3]);
  });
  part(() => box(23, 23, 25, 39, WHITE, 5));
  part(() => {
    box(31, 26, 9, 30, ["#56709c", "#86a4c8", "#c4dcf0", "#e8f6ff"], 4);
    ell(35, 55, 6.5, 6, RED);
    cyl(33, 55 - level + 2, 5, level - 2, RED);
    line(33, 55 - level + 2, 37, 55 - level + 2, 0.4, RED[4]);
  });
  glint(32, 52, "#ffffff");
  glint(33, 51, "#ffffff");
  line(32, 29, 32, 35, 0.4, "#ffffff");
  for (let y = 29; y <= 47; y += 3) {
    const long = (y - 29) % 9 === 0;
    line(long ? 25 : 27, y, 29, y, 0.4, BLACK[3]);
    line(41, y, long ? 45 : 43, y, 0.4, BLACK[3]);
  }
  part(() => {
    box(18, 60, 35, 4, SILVER, 1);
  });
  if (f % 12 < 6) sparkle(54, 10, f % 12 < 3 ? 3 : 1, GOLD[3]);
  if (f % 12 >= 6) sparkle(15, 20, f % 12 < 9 ? 2 : 1, GOLD[3]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return road_thermometer_16bit;
},
function(){
const steam_street_clock_16bit = (() => {
  // 蒸気時計
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const IRON = ["#0c211e", "#14352f", "#205046", "#347061", "#62a08a"];
    // 台座と柱
    part(() => {
      box(23, 62, 26, 5, IRON);
      box(26, 57, 20, 5, IRON);
      cyl(29, 40, 14, 17, IRON);
    });
    // ガラス窓と昇降する真鍮玉
    part(() => {
      rect(32, 43, 8, 12, NAV[1]);
      ln(36, 43, 36, 54, 0.5, GLD[1]);
      const by = 46 + Math.round(3 * Math.sin(TAU * t));
      ell(36, by, 2.3, 2.3, GLD);
      ell(36, 98 - by - 1, 1.6, 1.6, GLD);
      px(33, 44, BLU[4]); px(33, 45, BLU[3]); px(34, 44, BLU[3]);
    }, GLD[2]);
    part(() => { box(27, 38, 18, 3, GLD); });
    // 時計箱
    part(() => {
      poly([[19, 21], [24, 19], [24, 38], [19, 36]], IRON[3]);
      poly([[53, 21], [48, 19], [48, 38], [53, 36]], IRON[1]);
      box(24, 19, 25, 19, IRON);
    });
    // 側面の文字盤
    part(() => { ell(21.5, 28, 1.6, 6, WHT[2]); ell(50.5, 28, 1.6, 6, WHT[1]); ln(21, 28, 21, 24, 0.5, K); ln(51, 28, 51, 32, 0.5, K); }, GLD[1]);
    part(() => {
      ell(36, 28.5, 8.6, 8.6, GLD);
      ell(36, 28.5, 7, 7, WHT[3]);
      for (let i = 0; i < 12; i++) px(36 + 5.8 * Math.sin(i * TAU / 12), 28.5 - 5.8 * Math.cos(i * TAU / 12), i % 3 ? GRY[3] : K);
      const a = TAU * t;
      ln(36, 28, 36 + 5 * Math.sin(a), 28 - 5 * Math.cos(a), 0.5, K);
      ln(36, 28, 32.5, 26, 0.8, RED[1]);
      px(36, 28, GLD[3]);
    });
    // 屋根と汽笛
    part(() => {
      poly([[18, 19], [54, 19], [44, 12], [28, 12]], (x, y) => y > 17 ? GLD[2] : x < 31 ? IRON[3] : x > 43 ? IRON[1] : IRON[2]);
      ln(28, 13, 44, 13, 0.5, IRON[4]);
      ell(36, 11, 4, 3, GLD);
      rect(35, 6, 2, 3, GLD[3]);
      ell(36, 6, 1.6, 1.6, GLD);
    });
    for (const wx of [24, 47]) {
      part(() => {
        cyl(wx - 1, 12, 4, 6, GLD);
        rect(wx - 2, 11, 6, 2, GLD[3]);
        rect(wx - 2, 11, 6, 1, GLD[4]);
      });
    }
    // 蒸気のぽっぽ
    for (const [wx, dir, ph] of [[24.5, -1, 0], [47.5, 1, 0.5]]) {
      for (let k = 0; k < 2; k++) {
        const p = wrap(t * 2 + ph + k * 0.5);
        const r = 1.4 + 3 * p * (p < 0.8 ? 1 : (1 - p) * 5);
        if (r < 1) continue;
        const x = wx + dir * (1 + 10 * p), y = 8.5 - 1.5 * p;
        part(() => {
          ell(x, y, r, r * 0.85, WHT[3]);
          ell(x + 1, y + 1, r * 0.6, r * 0.45, WHT[1]);
          ell(x - 1, y - 1, r * 0.4, r * 0.35, WHT[4]);
        }, GRY[2]);
      }
    }
    if (f % 12 < 6) star(31, 34, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return steam_street_clock_16bit;
},
function(){
const disaster_speaker_tower_16bit = (() => {
  // 防災放送塔
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 音波の弧（内側から順に）
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 3 - k / 3);
      const r = 4 + k * 4.5;
      const on = wrap(t * 2 - k * 0.16) < 0.6;
      if (!on) continue;
      for (const s of [-1, 1]) {
        for (let a = -0.85; a <= 0.85; a += 0.05) {
          const x = 36 + s * (18 + Math.cos(a) * r - 1), y = 23 + Math.sin(a) * (r + 2);
          px(x, y, ORG[3]); px(x + s, y, ORG[2]);
          if (Math.abs(a) < 0.3 && p < 0.5) px(x, y, ORG[4]);
        }
      }
    }
    // 基礎
    part(() => { box(25, 62, 22, 5, GRY); box(30, 58, 12, 4, GRY); });
    // 支柱
    part(() => {
      cyl(33, 12, 6, 46, GRY);
      for (let y = 34; y < 56; y += 5) rect(33, y, 6, 1, GRY[1]);
    });
    part(() => { box(31, 43, 10, 10, SLV); rect(33, 45, 6, 3, GRY[1]); px(34, 50, f % 16 < 8 ? GRN[4] : GRN[1]); px(37, 50, RED[3]); });
    // 奥の拡声器と避雷針
    part(() => { ln(36, 4, 36, 13, 0.5, GRY[3]); ell(36, 5, 1.5, 1.5, RED); });
    part(() => { poly([[33, 17], [39, 17], [43, 9], [29, 9]], (x) => x < 33 ? GRY[3] : x > 39 ? GRY[1] : GRY[2]); ell(36, 9.5, 7, 2, GRY[4]); ell(36, 10, 4, 1, GRY[0]); });
    // 左右の拡声器
    const shake = f % 4 < 2 && wrap(t * 2) < 0.6 ? 1 : 0;
    for (const s of [-1, 1]) {
      part(() => {
        const X = (d) => 36 + s * d;
        rect(Math.min(X(3), X(8)), 21, 6, 4, GRY[2]);
        poly([[X(7), 20], [X(17 + shake * 0.5), 13], [X(17 + shake * 0.5), 33], [X(7), 26]], (x, y) => y < 19 ? SLV[3] : y < 24 ? SLV[2] : y < 29 ? SLV[1] : SLV[0]);
        ell(X(17), 23, 3.2, 10.5, SLV[3]);
        ell(X(17.3), 23, 2, 8, GRY[1]);
        ell(X(17.3), 23, 1, 3.5, K);
        rect(X(9), 20, 1, 7, RED[2]);
      });
    }
    // 正面の拡声器
    part(() => {
      box(30, 17, 12, 13, GRY);
      ell(36, 24, 8.5, 8.5, SLV);
      ell(36, 24, 6, 6, GRY[1]);
      ell(36, 24.5, 4.6, 4.6, GRY[0]);
      ell(36, 24, 2.4 + shake * 0.5, 2.4 + shake * 0.5, SLV);
    });
    part(() => { box(28, 33, 16, 3, GRY); for (let x = 29; x < 44; x += 4) rect(x, 36, 1, 3, GRY[3]); rect(29, 39, 14, 1, GRY[2]); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return disaster_speaker_tower_16bit;
},
function(){
const kataka_push_cart_16bit = (() => {
  // カタカタ押し車
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const spin = TAU * t * 2;
    // 奥の車輪
    for (const wx of [23, 56]) part(() => { ell(wx, 55, 7, 7, WOD[1]); });
    // 持ち手
    part(() => {
      ln(18, 47, 8, 18, 2, RED[2]);
      ln(17, 46, 7.5, 19, 0.5, RED[4]);
    });
    part(() => { ln(4.5, 18, 15, 14, 2.6, RED[3]); ln(5, 17, 14, 13.5, 0.5, RED[4]); ell(4.8, 18, 2.6, 2.6, GLD); ell(15, 14, 2.6, 2.6, GLD); });
    // 台
    part(() => {
      box(13, 45, 53, 8, WOD);
      rect(15, 48, 48, 1, WOD[1]);
      for (let x = 20; x < 62; x += 11) rect(x, 50, 5, 1, WOD[3]);
    });
    // アヒル二羽（交互に首を振る）
    for (const [dx, ph] of [[27, 0], [48, Math.PI]]) {
      const nod = Math.sin(spin + ph);
      const hx = Math.round(2 * nod), hy = Math.round(Math.abs(nod) * 1);
      part(() => {
        poly([[dx - 8, 33], [dx - 3, 37], [dx - 7, 42]], GLD[2]);
        ell(dx, 39, 9, 6.5, GLD);
      });
      part(() => { ell(dx - 2, 39, 4.5, 3, GLD[2]); ln(dx - 5, 40, dx, 41, 0.5, GLD[1]); px(dx - 3, 38, GLD[4]); });
      part(() => {
        ln(dx + 3, 36, dx + 4 + hx, 29 + hy, 2.6, GLD[3]);
        ell(dx + 5 + hx, 27 + hy, 6, 5.5, GLD);
      });
      part(() => {
        poly([[dx + 9 + hx, 27 + hy], [dx + 15 + hx, 29 + hy], [dx + 9 + hx, 32 + hy]], ORG[2]);
        rect(dx + 10 + hx, 28 + hy, 3, 1, ORG[4]);
      });
      rect(dx + 6 + hx, 25 + hy, 2, 3, K); px(dx + 6 + hx, 25 + hy, "#ffffff");
      px(dx + 4 + hx, 29 + hy, PNK[2]); px(dx + 5 + hx, 29 + hy, PNK[2]);
      px(dx + 2 + hx, 22 + hy, GLD[3]); px(dx + 3 + hx, 21 + hy, GLD[3]);
    }
    // 手前の車輪
    for (const wx of [21, 54]) {
      part(() => {
        ell(wx, 58, 8.5, 8.5, RED);
        ell(wx, 58, 5.8, 5.8, TAN[3]);
        for (let k = 0; k < 4; k++) {
          const a = spin / 2 + k * Math.PI / 4;
          ln(wx - 5 * Math.cos(a), 58 - 5 * Math.sin(a), wx + 5 * Math.cos(a), 58 + 5 * Math.sin(a), 0.5, WOD[2]);
        }
        ell(wx, 58, 2.2, 2.2, GLD);
      });
    }
    // カタカタの音
    if (f % 12 < 6) { ln(64, 40, 67, 37, 0.5, GRY[2]); ln(65, 45, 68, 44, 0.5, GRY[2]); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return kataka_push_cart_16bit;
},
function(){
const magnet_fishing_game_16bit = (() => {
  // 磁石の魚釣り玩具
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 池の縁と水
    part(() => {
      ell(34, 53, 29, 14, BLU[1]);
      ell(34, 49, 29, 14, BLU[3]);
      ell(34, 49.5, 25, 11, BLU[1]);
      ell(34, 51, 24, 9.5, BLU[2]);
    });
    ln(10, 45, 17, 40, 0.5, BLU[4]); ln(48, 37, 57, 42, 0.5, BLU[4]);
    for (let i = 0; i < 5; i++) {
      const x = 16 + i * 9, y = 47 + (i % 2) * 8 + Math.round(Math.sin(TAU * t * 2 + i));
      ln(x - 2, y, x + 2, y, 0.5, BLU[4]);
    }
    function fish(x, y, col, dir, vert) {
      part(() => {
        if (vert) {
          poly([[x - 4, y + 11], [x, y + 5], [x + 4, y + 11]], col[2]);
          ell(x, y + 2, 4, 6, col);
          rect(x - 1, y - 4, 3, 2, SLV[3]);
          px(x - 2, y, "#ffffff"); px(x - 1, y, K);
          ln(x - 2, y + 4, x + 2, y + 4, 0.5, col[4]);
        } else {
          poly([[x - dir * 10, y - 4], [x - dir * 4, y], [x - dir * 10, y + 4]], col[2]);
          ell(x, y, 7, 4, col);
          px(x + dir * 4, y - 1, "#ffffff"); px(x + dir * 3, y - 1, K);
          ln(x, y - 2, x, y + 2, 0.5, col[4]);
          rect(x + dir * 6, y, 2, 1, SLV[4]);
        }
      });
    }
    const wob = (i) => Math.round(Math.sin(TAU * t + i * 2));
    fish(21 + wob(1), 47, RED, 1);
    fish(44 + wob(2), 45, GLD, -1);
    fish(20 - wob(3), 56, GRN, -1);
    fish(47 + wob(4), 55, PNK, 1);
    // 釣れる魚と磁石
    const down = f < 10 ? ease(f / 10) : f < 34 ? 1 - ease((f - 10) / 10) : f < 38 ? 0 : 0;
    const caught = f >= 10 && f < 38;
    let my;
    if (f < 10) my = 22 + 22 * ease(f / 10);
    else if (f < 22) my = 44 - 24 * ease((f - 10) / 12);
    else if (f < 32) my = 20;
    else if (f < 40) my = 20 + 24 * ease((f - 32) / 8);
    else my = 44 - 22 * ease((f - 40) / 8);
    const sw = caught && f >= 18 && f < 32 ? Math.round(2.5 * Math.sin((f - 18) * Math.PI / 4)) : 0;
    const mx = 34 + sw;
    if (caught) fish(mx, Math.round(my) + 6, ORG, 1, true);
    else fish(34, 50, ORG, 1);
    // 竿と紐
    part(() => { ln(66, 33, 47, 7, 1.3, WOD[3]); ln(66, 33, 60, 25, 2.2, RED[2]); });
    ln(47, 7, 34, 8, 0.5, WHT[1]);
    ln(34, 8, mx, my - 3, 0.5, WHT[2]);
    part(() => {
      rect(mx - 3, Math.round(my) - 3, 7, 3, RED[2]);
      rect(mx - 3, Math.round(my), 2, 3, RED[2]); rect(mx + 2, Math.round(my), 2, 3, RED[2]);
      rect(mx - 3, Math.round(my) + 2, 2, 2, SLV[3]); rect(mx + 2, Math.round(my) + 2, 2, 2, SLV[3]);
      rect(mx - 2, Math.round(my) - 3, 3, 1, RED[4]);
    });
    if (f >= 10 && f < 18) { star(mx - 9, my + 3, 2); star(mx + 9, my + 1, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return magnet_fishing_game_16bit;
},
function(){
const push_puppet_16bit = (() => {
  // くにゃくにゃ人形
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 崩れ具合 0:立つ 1:崩れる
    const c = f < 10 ? 0 : f < 16 ? ease((f - 10) / 6) : f < 30 ? 1 : f < 35 ? 1.12 - 1.12 * ease((f - 30) / 5) : f < 39 ? -0.12 * Math.sin((f - 35) / 4 * Math.PI) : 0;
    const press = Math.round(3 * clamp(c));
    // 下のボタン
    part(() => { box(30, 63 - press, 12, 5, RED); });
    // 台
    part(() => {
      ell(36, 60, 27, 5, RED[0]);
      rect(9, 52, 55, 8, (x) => x < 16 ? GRN[3] : x < 50 ? GRN[2] : GRN[1]);
      rect(9, 57, 55, 2, GLD[2]);
      ell(36, 60, 27, 3, (x, y) => y > 60 ? GRN[1] : null);
      ell(36, 52, 27, 5.5, GRN);
      ell(36, 52, 22, 3.6, GRN[3]);
    });
    const L = (a, b) => [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c];
    const bead = (p, rx, ry = rx, col = TAN) => part(() => { ell(p[0], p[1], rx, ry, col); }, WOD[0]);
    const leg = (x, fx) => {
      bead(L([x, 49], [fx, 49]), 3.4, 2.6, WOD);
      bead(L([x, 44], [fx + 3, 47]), 2.7);
      bead(L([x, 39], [x + 2, 47]), 2.7);
    };
    // 尻尾
    const tl = [[15, 30], [13, 25], [12, 20]], tc = [[13, 49], [10, 50], [7, 50]];
    for (let i = 0; i < 3; i++) bead(L(tl[i], tc[i]), 2.4, 2.4, i === 2 ? RED : TAN);
    leg(25, 19);
    leg(46, 50);
    bead(L([23, 34], [20, 45]), 6, 6);
    leg(20, 14);
    bead(L([31, 34], [31, 46]), 6, 6);
    bead(L([39, 34], [41, 45]), 6.5, 6.5);
    leg(41, 44);
    bead(L([43, 29], [48, 44]), 4, 4);
    // 頭
    const h = L([49, 21], [56, 40]).map(Math.round);
    part(() => { ell(h[0] - 7, h[1] - 1 + c * 3, 3.5, 7, WOD); }, WOD[0]);
    part(() => { ell(h[0], h[1], 9, 8.5, TAN); }, WOD[0]);
    part(() => { ell(h[0] + 6, h[1] + 3, 5, 3.8, [TAN[1], TAN[2], TAN[3], TAN[4], WHT[4]]); ell(h[0] + 10, h[1] + 1, 2, 1.7, BLK); }, WOD[0]);
    if (c > 0.7) { ln(h[0], h[1] - 2, h[0] + 3, h[1] - 2, 0.5, K); }
    else { rect(h[0] + 1, h[1] - 3, 2, 3, K); px(h[0] + 1, h[1] - 3, "#ffffff"); }
    px(h[0] + 1, h[1] + 3, PNK[2]); px(h[0] + 2, h[1] + 3, PNK[2]);
    part(() => { ell(h[0] - 4, h[1] + c * 2, 3.2, 6.5, WOD); }, WOD[0]);
    // 首輪
    const n = L([43, 30], [48, 45]);
    ln(n[0] - 1, n[1] - 3, n[0] + 3, n[1] + 2, 1, RED[2]);
    bead([n[0] + 2, n[1] + 3], 1.8, 1.8, GLD);
    if (f >= 35 && f < 42) { star(62, 12, 2); star(36, 17, 1); }
    if (press > 1) { ln(25, 66, 22, 67, 0.5, GRY[2]); ln(47, 66, 50, 67, 0.5, GRY[2]); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return push_puppet_16bit;
}
]);
