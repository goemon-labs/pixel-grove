window.pixelBatch("3241-8bit",[
function(){
const veterinarian_8bit = (() => {
  // 動物病院の獣医　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#6a3c1e", "s": "#ffd2a8", "t": "#3a8ad6", "u": "#2a6aaa", "p": "#2a4a8a", "z": "#e8e8f0", "g": "#555a6e", "S": "#c8ccd8", "W": "#ffffff", "w": "#d8dff0", "k": "#ff9ab0", "T": "#2f78c0" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    man({ hair: "h", skin: "s", top: "t", topS: "u", pants: "p", shoe: "z" }, f >= 36 && f <= 38);
    // 聴診器
    put(7, 9, "g"); put(8, 10, "g"); put(8, 11, "g"); put(8, 12, "g"); put(9, 13, "S"); put(8, 13, "S");
    // 白猫
    const wag = 11.5 + Math.sin(ph * 2) * 1.2;
    seg(17.5, 13.5, 19.5, wag, 0.7, 0.6, "W");
    ell(14.5, 12.7, 3.2, 2.6, (nx, ny) => ny > 0.4 ? "w" : "W");
    ell(17, 9.6, 2.5, 2.1, (nx, ny) => ny > 0.5 ? "w" : "W");
    put(15, 7, "W"); put(15, 6, "W"); put(18, 7, "W"); put(18, 6, "W"); put(15, 7, "k"); put(18, 7, "k");
    put(18, 9, "K"); put(16, 9, "K"); put(19, 10, "k");
    // 撫でる手
    const hx = 13 + rd(Math.sin(ph * 2) * 1.2);
    arm(hx, 10.5, "T", "s");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return veterinarian_8bit;
},
function(){
const hairstylist_8bit = (() => {
  // 美容師　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#8a5a2a", "H": "#d8a860", "s": "#ffd2a8", "t": "#e8e8f0", "u": "#c8ccd8", "p": "#4a4a62", "z": "#2a2a3a", "a": "#2a2a36", "b": "#4a4a5c", "L": "#8a4a22", "Z": "#dfe6f2", "Y": "#9aa6bf", "c": "#3a3a4a", "T": "#c8ccd8" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "t", topS: "u", pants: "p", shoe: "z" }, f >= 36 && f <= 38);
    // 華やかな髪
    put(4, 3, "h"); put(4, 4, "h"); put(12, 3, "h"); put(11, 3, "h"); put(8, 3, "H"); put(9, 3, "H"); put(6, 5, "H");
    rect(4, 5, 1, 3, "h");
    // 黒エプロンとシザーケース
    rect(8, 10, 4, 5, "a"); put(10, 9, "a"); rect(9, 12, 2, 2, "b");
    rect(4, 13, 2, 3, "L"); put(4, 12, "Z"); put(5, 12, "Z");
    // 櫛
    rect(12, 14, 2, 1, "s"); rect(13, 15, 3, 1, "c"); put(13, 16, "c"); put(15, 16, "c");
    // はさみ（チョキチョキ二度）
    const open = f >= 8 && f < 24 ? (Math.floor((f - 8) / 4) % 2 === 0 ? 2 : 0) : 1;
    const oy = rd(open * 1.5);
    arm(12, 10, "t", "s");
    line(15, 10, 19, 10 - oy, "Z"); line(15, 10, 19, 10 + oy, "Y");
    put(14, 9, "c"); put(14, 11, "c"); put(14, 10, "Z");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return hairstylist_8bit;
},
function(){
const flightattendant_8bit = (() => {
  // 客室乗務員　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#4a2c1a", "s": "#ffd2a8", "n": "#243a7a", "N": "#1a2a5a", "r": "#e02838", "y": "#f0c840", "W": "#ffffff", "z": "#c8ccd8", "e": "#2a2a46" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "n", topS: "N", pants: "s", shoe: "e" }, f >= 36 && f <= 38);
    rect(5, 2, 7, 2, "n"); rect(5, 4, 2, 4, "h"); put(7, 4, "h");
    rect(10, 4, 2, 1, "s"); rect(6, 3, 5, 1, "n"); put(4, 4, "h"); put(4, 5, "h"); put(4, 6, "h");
    rect(6, 2, 5, 1, "N"); put(11, 3, "y"); put(5, 3, "y");
    // スカーフ
    rect(8, 9, 4, 1, "r"); put(10, 10, "r"); put(11, 10, "r"); put(11, 11, "r");
    // 制服スカート
    rect(6, 15, 6, 2, "n"); rect(11, 15, 1, 2, "N");
    rect(6, 20, 3, 1, "e"); rect(10, 20, 3, 1, "e");
    // 案内する腕
    const ext = kf(f, [[0, 0], [6, 0], [14, 1], [30, 1], [38, 0], [48, 0]]);
    arm(10 + 5 * ext, 13.5 - 2.5 * ext, "n", "W");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return flightattendant_8bit;
},
function(){
const photographer_8bit = (() => {
  // カメラマン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#5a3a22", "s": "#ffd2a8", "t": "#c8a860", "u": "#a88840", "q": "#8a6a30", "p": "#3a4258", "z": "#6a4a2a", "c": "#d83a3a", "B": "#1c1c28", "G": "#5a6078", "l": "#9ad8ff", "W": "#ffffff", "y": "#fff2a8", "T": "#a88840" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "t", topS: "u", pants: "p", shoe: "z" }, f >= 36 && f <= 38);
    // 後ろ被りの帽子
    rect(5, 2, 7, 2, "c"); rect(3, 3, 2, 1, "c"); rect(5, 4, 2, 1, "c"); put(5, 3, "c");
    // ベストのポケット
    rect(7, 11, 2, 2, "q"); rect(7, 11, 2, 1, "u"); rect(9, 13, 2, 1, "q");
    // カメラ（シャッターの瞬間に少し沈む）
    const press = f >= 20 && f <= 23 ? 1 : 0, flash = f >= 22 && f <= 26;
    rect(12, 4 + press, 5, 4, "B"); rect(13, 3 + press, 2, 1, "B"); rect(12, 4 + press, 5, 1, "G");
    rect(17, 5 + press, 3, 3, "G"); put(18, 6 + press, flash ? "W" : "l");
    if (flash) { rect(17, 5 + press, 3, 3, "W"); star(21, 6 + press, 1, "y", "W"); }
    arm(13.5, 9.5, "t", "s");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return photographer_8bit;
},
function(){
const reporter_8bit = (() => {
  // 現場レポーター　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#7a4a28", "s": "#ffd2a8", "t": "#e8d3a8", "u": "#c8b080", "p": "#2a3a68", "z": "#3a2a22", "W": "#ffffff", "b": "#2a5fd0", "m": "#555a6e", "M": "#8a90a8", "r": "#c24a52", "y": "#f4e08a", "T": "#c8b080" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    const talk = f >= 8 && f <= 40;
    man({ hair: "h", skin: "s", top: "t", topS: "u", pants: "p", shoe: "z" }, f >= 44 && f <= 46);
    put(10, 9, "W"); put(11, 9, "W");
    // 揺れる髪
    const sw = rd(Math.sin(f * Math.PI / 6) * 0.9);
    put(4, 4, "h"); put(4, 5, "h"); put(3 + sw, 6, "h"); put(3 + sw, 7, "h"); put(4 + sw, 8, "h");
    // 口
    if (talk && f % 6 < 3) { put(11, 7, "r"); put(11, 8, "r"); } else put(11, 8, "r");
    // メモ帳
    rect(12, 13, 3, 4, "y"); rect(12, 13, 3, 1, "m"); rect(11, 13, 1, 2, "s");
    put(13, 15, "u"); put(13, 16, "u");
    // マイク
    const ext = kf(f, [[0, 0], [6, 1], [40, 1], [47, 0]]);
    const mx = rd(ext * 0.9);
    arm(12.5 + mx, 10, "t", "s");
    seg(15 + mx, 10.5, 16.8 + mx, 9, 0.9, 0.9, "b");
    ell(17.8 + mx, 7.9, 1.7, 1.7, (nx, ny) => nx + ny < -0.4 ? "M" : "m");
    put(17 + mx, 8, "M");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return reporter_8bit;
},
function(){
const architect_8bit = (() => {
  // 建築家　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#2a2230", "s": "#ffd2a8", "t": "#f4f4fa", "u": "#d8dcee", "p": "#555a6e", "z": "#6a4a2a", "r": "#e02838", "b": "#2f6fd6", "l": "#8ab8ff", "W": "#ffffff", "y": "#f0c030", "g": "#2a2a3a", "v": "#bfe6ff", "T": "#d8dcee" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "t", topS: "u", pants: "p", shoe: "z" }, f >= 36 && f <= 38);
    // 黒縁眼鏡
    rect(8, 4, 4, 4, "g"); rect(9, 5, 2, 2, "v");
    put(9, 5, f >= 36 && f <= 38 ? "v" : "K"); put(9, 6, "K");
    // サスペンダー
    rect(8, 9, 1, 6, "r"); rect(10, 9, 1, 6, "r");
    // 図面と定規
    const pat = Math.max(bump(f, 10, 14), bump(f, 16, 20));
    const dy = rd(pat * 1.4);
    seg(6.5, 14.5 + dy * 0.5, 12.5, 12 + dy * 0.5, 1.3, 1.3, (t, s) => s > 0.3 ? "b" : "l");
    put(12, 12 + rd(dy * 0.5), "W"); put(13, 11 + rd(dy * 0.5), "b");
    line(12, 14, 16, 18, "y"); put(14, 15, "z");
    arm(11.5, 9.8 + dy, "t", "s");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return architect_8bit;
},
function(){
const lawyer_8bit = (() => {
  // 弁護士　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#2a2230", "s": "#ffd2a8", "n": "#26346a", "N": "#1a2450", "p": "#26346a", "z": "#14101c", "w": "#ffffff", "r": "#d82838", "y": "#f4c840", "c": "#8a5230", "C": "#b8763e", "d": "#4a2a14", "T": "#1a2450" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "n", topS: "N", pants: "p", shoe: "z" }, f >= 34 && f <= 36);
    put(9, 4, "h"); put(10, 4, "h"); put(5, 3, "h");
    // ワイシャツとネクタイ
    rect(10, 9, 2, 3, "w"); rect(11, 10, 1, 4, "r"); put(10, 10, "r");
    put(8, 11, "y");
    // 革の書類鞄
    const sw = rd(Math.sin(f * Math.PI / 12) * 0.9);
    put(14 + sw, 13, "d"); put(15 + sw, 13, "d"); put(13 + sw, 14, "d"); put(16 + sw, 14, "d");
    rect(12 + sw, 15, 6, 5, "c"); rect(12 + sw, 15, 6, 1, "C"); rect(12 + sw, 19, 6, 1, "d"); put(14 + sw, 16, "y"); put(15 + sw, 16, "y");
    arm(14 + sw, 12.5, "n", "s");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return lawyer_8bit;
},
function(){
const judge_8bit = (() => {
  // 裁判官　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "w": "#ffffff", "g": "#c8ccdc", "s": "#ffd2a8", "S": "#f0b080", "b": "#33334d", "B": "#4a4a68", "d": "#1f1f30", "o": "#a8642a", "O": "#7a4018", "z": "#14101c", "r": "#c24a52" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }


  function scene(f) {
    const closed = f >= 36 && f <= 40;
    // 黒い法服
    poly([[7, 9], [16, 9], [19, 19], [4, 19]], (x, y) => x > 13 + (y - 9) * 0.25 ? "d" : x < 9 - (y - 9) * 0.2 ? "B" : "b");
    rect(8, 20, 3, 1, "z"); rect(13, 20, 3, 1, "z");
    // 頭
    rect(9, 5, 6, 4, "s"); rect(9, 8, 6, 1, "S");
    rect(7, 2, 10, 3, "w"); rect(7, 5, 2, 3, "w"); rect(15, 5, 2, 3, "w");
    put(8, 6, "g"); put(15, 6, "g"); put(9, 4, "g"); put(14, 4, "g"); put(11, 2, "g"); put(7, 7, "g"); put(16, 7, "g");
    if (!closed) { put(10, 6, "K"); put(10, 7, "K"); put(13, 6, "K"); put(13, 7, "K"); } else { put(10, 7, "K"); put(13, 7, "K"); }
    put(11, 8, "r"); put(12, 8, "r");
    // 白い襟飾り
    rect(10, 9, 4, 2, "w"); rect(11, 11, 2, 2, "w"); put(11, 13, "g"); put(10, 9, "g");
    // 右手の木槌
    const a = kf(f, [[0, 0.8], [4, 0.5], [9, 0], [13, 0], [16, 1.2], [22, 1.2], [34, 0.8], [48, 0.8]]);
    seg(15, 10.5, 17.5, 12, 1.4, 1.2, "b");
    rect(17, 12, 2, 2, "s");
    const ex = 18 + 2.5 * Math.sin(a), ey = 12 - 2.5 * Math.cos(a);
    line(18, 12, ex, ey, "O");
    rect(rd(ex) - 1, rd(ey) - 1, 3, 3, (x, y) => y === rd(ey) + 1 ? "O" : "o");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return judge_8bit;
},
function(){
const dentist_8bit = (() => {
  // 歯科医師　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#5a3a22", "s": "#ffd2a8", "t": "#8ad0f0", "u": "#5aa8d0", "p": "#6ab8e0", "z": "#f4f4fa", "w": "#ffffff", "y": "#fff2a8", "m": "#dfe6f2", "Z": "#9aa6bf" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "t", topS: "u", pants: "p", shoe: "z" }, f >= 36 && f <= 38);
    rect(5, 4, 7, 1, "w"); rect(11, 3, 2, 2, f >= 14 && f <= 21 ? "w" : "y");
    if (f >= 14 && f <= 21) star(14, 3, 1, "y", "w");
    // 銀の歯科用ミラー
    const a = kf(f, [[0, 0.5], [22, 0.5], [30, 1.1], [38, 1.1], [46, 0.5], [48, 0.5]]);
    const tx = 14 + 3.4 * Math.sin(a), ty = 11 - 3.4 * Math.cos(a);
    arm(12.5, 11.5, "t", "s");
    line(14, 11, tx, ty, "Z");
    rect(rd(tx), rd(ty) - 1, 2, 2, "m"); put(rd(tx), rd(ty) - 1, a > 0.9 ? "w" : "m");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return dentist_8bit;
},
function(){
const sommelier_8bit = (() => {
  // ソムリエ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#3a2a1e", "s": "#ffd2a8", "w": "#ffffff", "v": "#2a2a36", "u": "#d8dcee", "p": "#2a2a36", "z": "#14101c", "y": "#f4c840", "A": "#f4f6ff", "e": "#c8ccdc", "g": "#cfe8ff", "G": "#8ab8e0", "r": "#a0183c", "R": "#e0305a", "B": "#c02840", "T": "#d8dcee" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function man(o, blink) {
    rect(6, 15, 2, 5, o.pants); rect(10, 15, 2, 5, o.pants);
    rect(6, 20, 3, 1, o.shoe); rect(10, 20, 3, 1, o.shoe);
    rect(6, 9, 6, 6, o.top); rect(11, 9, 1, 6, o.topS);
    rect(5, 2, 7, 7, o.skin); put(12, 6, o.skin);
    rect(5, 2, 7, 2, o.hair); rect(5, 4, 2, 4, o.hair); put(7, 4, o.hair); rect(9, 4, 3, 1, o.hair);
    if (!blink) put(9, 5, "K");
    put(9, 6, "K");
  }
  function arm(hx, hy, sleeve, hand) {
    seg(9.5, 10.5, hx, hy, 1, 1, sleeve);
    rect(rd(hx), rd(hy), 2, 2, hand);
  }


  function scene(f) {
    man({ hair: "h", skin: "s", top: "w", topS: "u", pants: "p", shoe: "z" }, f >= 36 && f <= 38);
    // 黒ベスト・金バッジ・蝶ネクタイ
    rect(7, 10, 5, 4, "v"); put(10, 11, "y"); put(11, 9, "B"); put(10, 9, "B");
    // 長い白エプロン
    rect(8, 14, 5, 6, "A"); rect(12, 14, 1, 6, "e"); put(9, 16, "e"); put(9, 17, "e"); rect(8, 14, 5, 1, "e");
    rect(6, 20, 3, 1, "z"); rect(10, 20, 3, 1, "z");
    // 赤ワインのグラス（小さく回して香りを確認）
    const a = f >= 8 && f < 32 ? (f - 8) / 24 * Math.PI * 2 : 0;
    const sx = rd(Math.sin(a)), sy = rd(Math.cos(a));
    arm(13, 11, "w", "s");
    rect(14, 11, 2, 2, "s");
    rect(14, 13, 3, 1, "G"); put(15, 12, "G");
    ell(15.5, 8, 2.4, 2.4, (nx, ny, x, y) => (y - 8) - 0.6 * sx * (x - 15.5) >= -0.5 + (sy > 0 ? 0 : 0.5) ? (x + y + sx > 23 ? "R" : "r") : "g");
    put(14, 7, "w");
    arm(13, 11, "w", "s");
    rect(14, 11, 2, 2, "s");
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return sommelier_8bit;
}
]);
