window.pixelBatch("5511-16bit",[
function(){
const dolma_16bit = (() => {
  // ぶどう葉の包み煮ドルマ
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const LF = ramp("14301c 1e4a26 2f6a2e 4a8c38 82bc50");
  const PL = ramp("8a90b0 b8c0d8 dce4f0 f8fbff");
  const LM = ramp("c89414 f0c420 ffe048 fff598");
  const SAU = ramp("c4bcc8 e4dee4 fbf8f4 ffffff");
  function scene(t) {
    const p = (1 - Math.cos(t * TAU / 48)) / 2;
    part(() => { ell(34, 45, 29.5, 17, PL); });
    part(() => { ell(34, 43, 25, 13, PL[2]); ell(34, 44, 24, 12, PL[3]); }, PL[0]);
    tint((x, y, c) => {
      const d = Math.pow((x - 34) / 27.3, 2) + Math.pow((y - 44) / 15, 2);
      return d > 0.95 && d < 1.08 && c !== K ? "#3c6cc0" : null;
    });
    const roll = (cx, cy, n) => part(() => {
      seg(cx + 3, cy - 5, cx - 2, cy + 3, 4.2, 4.2, LF);
      line(cx + 1, cy - 7, cx - 4, cy + 1, LF[3]);
      path([[cx + 6, cy - 4], [cx + 1, cy - 1], [cx + 1, cy + 4]], LF[1]);
      line(cx + 2, cy - 2, cx - 1, cy - 4, LF[4]);
      ell(cx - 2, cy + 3, 3.6, 3, LF[1]);
      ell(cx - 2, cy + 3, 2.4, 2, "#fff4d0");
      put(cx - 3, cy + 3, "#c8b878"); put(cx - 1, cy + 2, "#c8b878"); put(cx - 2, cy + 4, "#88b050");
      const k = (t + n * 7) % 24;
      if (k < 8) { glint(cx + 3 - k * 0.5, cy - 6 + k * 0.8, WH); glint(cx + 2 - k * 0.5, cy - 6 + k * 0.8, "#d4f8a0"); }
    });
    roll(17, 37, 0); roll(29, 34, 1); roll(41, 34, 2); roll(53, 37, 3);
    roll(24, 45, 4); roll(37, 43, 5);
    // ソース小鉢
    part(() => {
      ell(49, 45, 10, 7, ramp("1c4478 2c64a8 4c90d4 90c4f4"));
    });
    part(() => { ell(49, 43, 8, 4.2, SAU); line(46, 43, 50, 42, SAU[0]); put(51, 43, "#4a8c38"); put(47, 44, "#4a8c38"); });
    // レモン輪
    const lemon = (cx, cy) => part(() => {
      ell(cx, cy, 8, 5.5, LM);
      ell(cx, cy, 6, 3.8, "#fff8c8");
      ell(cx, cy, 5, 3, LM[2]);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; line(cx, cy, cx + Math.cos(a) * 5, cy + Math.sin(a) * 3, "#fff8c8"); }
    });
    lemon(17, 50);
    lemon(29, 53);
    const dy = Math.floor(p * 5);
    glint(40, 46 + dy, "#d8f070"); glint(40, 47 + dy, "#a0c838");
    sparkle(12, 27, t % 24 < 12 ? 2 : 0, "#ffe070");
    sparkle(54, 25, t % 24 < 12 ? 0 : 2, "#ffe070");
    for (let k = 0; k < 8; k++) {
      glint(20 + Math.round(Math.sin(k * 0.9 + t * TAU / 24) * 1.5), 25 - k - (t % 4) / 2, "#e8e4f8");
      glint(40 + Math.round(Math.sin(k * 0.9 + 2 + t * TAU / 24) * 1.5), 23 - k, "#e8e4f8");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dolma_16bit;
},
function(){
const soymilk_maker_16bit = (() => {
  // 家庭用の豆乳メーカー
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WT = ramp("8a90ae b4bcd4 dae0ee f6f8fc ffffff");
  const BEAN = ramp("a86c20 d49a38 f0c864 ffe8a0");
  const DK = ramp("2c3048 444a68 646c8c");
  function scene(t) {
    const a = t * TAU / 16;
    const milk = t < 28 ? t / 28 : t < 40 ? 1 : 1 - (t - 40) / 8;
    // 取っ手
    part(() => {
      seg(48, 27, 56, 29, 2.5, 2.5, WT); seg(56, 29, 56, 43, 2.5, 2.5, WT); seg(56, 43, 47, 47, 2.5, 2.5, WT);
    });
    // 台座
    part(() => {
      cyl(17, 50, 34, 9, WT);
      ell(34, 58, 17, 3.5, WT[1]);
      rect(17, 50, 34, 2, WT[1]);
      rect(27, 53, 14, 5, DK[1]);
    });
    glint(30, 55, t % 8 < 4 ? "#60ff90" : "#30a860"); glint(31, 55, t % 8 < 4 ? "#60ff90" : "#30a860");
    glint(36, 55, "#ffb040"); glint(37, 55, "#ffb040");
    // 透明な容器
    part(() => {
      poly([[18, 25], [50, 25], [48, 50], [20, 50]], (x, y) => {
        const u = (x - 34) / 16;
        const swirl = 30 + Math.sin(x * 0.32 - a) * 1.5 + u * u * 3 - 2;
        if (y < swirl) return pick(ramp("a0bcdc c0d8f0 e0f0fc"), 0.7 - u * 0.4);
        const th = ((x * 7 + y * 13) % 16) / 16;
        const spiral = Math.sin(Math.hypot(x - 34, (y - 40) * 1.5) * 0.75 - a * 2 + Math.atan2(y - 40, x - 34) * 2);
        if (th < milk) return pick(ramp("c8b898 e4d8bc f8f0da fffbee"), 0.66 - u * 0.34 + spiral * 0.22);
        return pick(ramp("4c88bc 6cacd8 94ccec bce4f8"), 0.56 - u * 0.34 + spiral * 0.28);
      });
    });
    // 大豆の渦
    const count = Math.round(14 * (1 - milk));
    for (let i = 0; i < count; i++) {
      const q = a * 1.5 + i * 2.4, r = 3 + (i * 5) % 11;
      const x = 34 + Math.cos(q) * r, y = 40 + Math.sin(q) * r * 0.5 + (i % 3) - 1;
      part(() => ell(x, y, 1.8, 1.5, BEAN), "#8a5a20");
    }
    // 刃
    part(() => {
      rect(33, 25, 2, 20, DK[2]);
      const w = Math.abs(Math.cos(t * TAU / 8)) * 6 + 2;
      seg(34 - w, 45, 34 + w, 45, 1, 1, DK);
    });
    for (let y = 28; y < 47; y++) glint(22 + ((y - 25) >> 4), y, y % 11 < 8 ? "#ffffff" : "#d8f0ff");
    for (let y = 31; y < 45; y += 5) { glint(45, y, "#8a90ae"); glint(46, y, "#8a90ae"); }
    // 上部
    part(() => {
      cyl(17, 18, 34, 8, WT);
      ell(34, 18, 17, 5, WT);
      rect(17, 25, 34, 1, WT[0]);
      rect(20, 22, 28, 1, "#4ac890");
    });
    part(() => { ell(34, 15, 7, 3, DK); });
    part(() => { ell(43, 17, 2.5, 1.6, WT[0]); });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      const x = 34 + (i - 1) * 7 + Math.sin(k * TAU + i) * 3, y = 12 - k * 8;
      const r = 2.6 - k * 1.6;
      for (let j = -3; j <= 3; j++) for (let m = -3; m <= 3; m++) {
        if (j * j + m * m <= r * r) glint(x + j, y + m, m < 0 || j < 0 ? "#ffffff" : "#c8d0e8");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return soymilk_maker_16bit;
},
function(){
const pencil_cap_16bit = (() => {
  // 金属の鉛筆キャップ
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const SIL = ramp("4c5470 747e9c a4aec8 d0daea f4f8ff ffffff");
  const GRN = ramp("0e3c30 18603c 28884a 48b05c 90e080");
  const WOOD = ramp("a86c3c d89c60 f4c488 ffe4b8");
  const LEAD = ramp("262436 443e58 6c6684 a49eb8");
  function scene(t) {
    const ease = (k) => k * k * (3 - 2 * k);
    let off;
    if (t < 8) off = -19;
    else if (t < 16) off = -19 * (1 - ease((t - 8) / 8));
    else if (t < 36) off = 0;
    else off = -19 * ease((t - 36) / 12);
    off = Math.round(off);
    // 鉛筆
    part(() => {
      poly([[26, 39], [33, 26], [35, 26], [42, 39]], (x, y) => pick(WOOD, 0.8 - (x - 27) / 20));
      poly([[31, 30], [33, 26], [35, 26], [37, 30]], (x) => (x < 34 ? LEAD[2] : LEAD[0]));
    });
    part(() => {
      cyl(26, 39, 17, 22, GRN);
      for (let x = 26; x < 43; x++) {
        const s = (x - 26) % 6;
        put(x, 39 - (s < 3 ? s : 5 - s) + 1, GRN[2]);
        put(x, 39, GRN[x < 31 ? 4 : 2]);
      }
      for (let y = 40; y < 61; y++) { put(31, y, GRN[4]); put(37, y, GRN[1]); }
      rect(26, 57, 17, 2, "#ffd85a"); rect(38, 57, 5, 2, "#c89020");
    });
    part(() => { ell(34, 61, 8.5, 2, GRN[0]); ell(34, 61, 2, 1, LEAD[1]); });
    // キャップ
    const flex = t >= 14 && t < 24 ? (t < 19 ? 1 : 0) : 0;
    part(() => {
      const top = 22 + off, w = 11 + flex;
      cyl(34 - w, top + 4, w * 2 + 1, 21, SIL);
      ell(34, top + 5, w, 5, SIL);
      rect(34 - w - 1, top + 23, w * 2 + 3, 3, SIL[3]);
      rect(34 - w - 1, top + 25, w * 2 + 3, 1, SIL[1]);
      rect(35, top + 23, w, 2, SIL[2]);
      for (const y of [9, 12]) { line(34 - w, top + y, 34 + w, top + y, SIL[1]); line(34 - w, top + y + 1, 34 + w, top + y + 1, SIL[4]); }
      // 切れ込み
      const g2 = t >= 14 && t < 24 ? 2 : 1;
      rect(34, top + 16, g2, 10, K);
      rect(34, top + 15, g2, 1, SIL[0]);
      rect(33, top + 16, 1, 8, SIL[4]);
    });
    // 走る光
    if (t >= 18 && t < 34) {
      const x = 24 + (t - 18) * 1.4;
      for (let y = 4; y < 22; y++) {
        const xx = x - (y - 4) * 0.35;
        if (xx >= 24 && xx <= 44) { glint(xx, 23 + off + y, WH); glint(xx + 1, 23 + off + y, "#d8f4ff"); }
      }
    }
    if (t >= 15 && t < 22) {
      const d = (t - 15) >> 1;
      for (const s of [-1, 1]) {
        line(34 + s * (16 + d), 47, 34 + s * (20 + d), 47, "#ffc030");
        line(34 + s * (15 + d), 42, 34 + s * (18 + d), 39, "#ffc030");
        line(34 + s * (15 + d), 52, 34 + s * (18 + d), 55, "#ffc030");
      }
    }
    sparkle(13, 16, t % 24 < 12 ? 2 : 1, "#ffd85a");
    sparkle(55, 30, t % 24 < 12 ? 1 : 2, "#ffd85a");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pencil_cap_16bit;
},
function(){
const bike_share_dock_16bit = (() => {
  // 共有自転車の貸出ポート
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const TL = ramp("0c4a58 12788a 1cacb4 48dcd0 b0fff0");
  const PST = ramp("3c4260 5c6486 8a94b4 c0cade");
  const TIRE = "#2c2438", RIM = "#c8d0e0";
  function scene(t) {
    const ease = (k) => k * k * (3 - 2 * k);
    let dx = 0;
    if (t >= 12 && t < 26) dx = 10 * ease((t - 12) / 14);
    else if (t >= 26 && t < 34) dx = 10;
    else if (t >= 34 && t < 46) dx = 10 * (1 - ease((t - 34) / 12));
    dx = Math.round(dx);
    const open = t >= 8 && t < 46;
    const wheel = (cx, cy, rot) => {
      part(() => {
        for (let k = 0; k < 40; k++) {
          const a = k * TAU / 40;
          rect(Math.round(cx + Math.cos(a) * 6.6), Math.round(cy + Math.sin(a) * 6.6), 1, 1, TIRE);
          put(cx + Math.cos(a) * 5.8, cy + Math.sin(a) * 5.8, TIRE);
          put(cx + Math.cos(a) * 4.6, cy + Math.sin(a) * 4.6, RIM);
        }
      });
      for (let k = 0; k < 4; k++) {
        const a = rot + k * Math.PI / 2;
        line(cx, cy, cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, "#8a94b4");
      }
      rect(cx - 1, cy - 1, 2, 2, "#f4f8ff");
    };
    const bike = (x, y, rot) => {
      wheel(x, y, rot); wheel(x + 21, y, rot);
      part(() => {
        seg(x, y, x + 8, y - 8, 1, 1, TL);
        seg(x, y, x + 10, y, 1, 1, TL);
        seg(x + 10, y, x + 8, y - 8, 1.2, 1.2, TL);
        seg(x + 10, y, x + 18, y - 8, 1.6, 1.6, TL);
        seg(x + 8, y - 7, x + 17, y - 8, 1.2, 1.2, TL);
        seg(x + 17, y - 10, x + 21, y, 1.2, 1.2, TL);
        seg(x + 8, y - 8, x + 7, y - 10, 1, 1, TL);
      });
      part(() => {
        line(x + 5, y - 11, x + 10, y - 11, TIRE); line(x + 5, y - 10, x + 8, y - 10, "#5a4a70");
        line(x + 17, y - 11, x + 17, y - 13, PST[1]); line(x + 14, y - 13, x + 18, y - 13, TIRE);
        rect(x + 19, y - 11, 6, 4, "#f4a030"); rect(x + 19, y - 11, 6, 1, "#ffd070"); rect(x + 20, y - 9, 4, 1, "#b86818");
        ell(x + 10, y, 2.2, 2.2, PST);
        line(x + 10, y, x + 10 + Math.cos(rot) * 3, y + Math.sin(rot) * 3, TIRE);
      });
    };
    const dock = (x, y, lit) => {
      part(() => {
        cyl(x, y - 13, 4, 19, PST);
        rect(x, y - 15, 4, 3, PST[2]);
        rect(x - 1, y + 5, 6, 2, PST[0]);
        rect(x + 4, y - 3, 3, 3, PST[1]);
      });
      rect(x + 1, y - 11, 2, 3, lit ? "#48ff78" : "#ff4a48");
      glint(x + 1, y - 11, lit ? "#d0ffd8" : "#ffc0b8");
    };
    // 奥から手前へ
    part(() => { seg(20, 27, 7, 60, 1.6, 1.6, PST); });
    dock(17, 21, false);
    bike(31, 20, 0.4);
    dock(11, 37, false);
    bike(24, 37, 0.4);
    dock(5, 54, open);
    bike(17 + dx, 54, 0.4 + dx * 0.55);
    if (t >= 8 && t < 16) sparkle(7, 40, t < 12 ? 3 : 2, "#48ff78");
    if (t >= 14 && t < 26) {
      for (let i = 0; i < 3; i++) line(dx - 1, 46 + i * 5, 3 + dx + (i % 2), 46 + i * 5, "#ffffff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bike_share_dock_16bit;
},
function(){
const catoblepas_16bit = (() => {
  // うつむく重頭獣カトブレパス
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const HIDE = ramp("241a30 3c2c48 584264 765a80 9c7ca0");
  const MANE = ramp("140c1c 2c1c34 4a3050 6e4c6c");
  const HORN = ramp("8a7458 c4ac84 ecdcb4 fff8dc");
  const POI = ramp("5a2088 8c38c8 bc60f0 e4a8ff");
  function scene(t) {
    const step = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
    const lift = step(6, 20) * (1 - step(36, 47));
    const br = Math.round(Math.sin(t * TAU / 24));
    const hx = 47, hy = Math.round(48 - lift * 17);
    // 尾
    const sw = Math.round(2 * Math.sin(t * TAU / 24));
    part(() => {
      seg(10, 27, 6, 37, 2, 1.4, HIDE); seg(6, 37, 7 + sw, 46, 1.4, 1, HIDE);
      ell(7 + sw, 49, 3, 4.5, MANE);
    });
    // 奥の脚
    part(() => {
      for (const x of [15, 33]) { seg(x, 39, x + 1, 56, 3.5, 2.6, HIDE[1]); rect(x - 2, 55, 6, 4, MANE[0]); }
    });
    part(() => {
      ell(23, 33 + br * 0.5, 16, 13 + br * 0.3, HIDE);
      ell(33, 30, 11, 13, HIDE);
    });
    part(() => {
      for (const x of [20, 38]) {
        seg(x, 39, x, 57, 4.5, 3, HIDE);
        rect(x - 4, 57, 8, 4, "#4a3430"); rect(x - 4, 57, 8, 1, "#8a6c58"); put(x, 59, K); put(x, 60, K);
      }
    });
    // 背の毛
    part(() => {
      for (let i = 0; i < 8; i++) {
        const x = 17 + i * 3.4, y = 22 - Math.sin(i / 7 * Math.PI) * 3 + br * 0.5;
        poly([[x - 3, y + 5], [x + ((i + (t >> 3)) % 2), y - 3], [x + 3, y + 4]], MANE[1 + (i % 3 === 0)]);
      }
    });
    // 首
    part(() => { seg(36, 27, hx - 3, hy - 4, 9, 6.5, HIDE); });
    // 角
    part(() => {
      seg(hx - 5, hy - 7, hx - 12, hy - 11, 2.6, 1.8, HORN); seg(hx - 12, hy - 11, hx - 10, hy - 17, 1.8, 0.7, HORN);
      seg(hx + 3, hy - 7, hx + 9, hy - 12, 2.6, 1.8, HORN); seg(hx + 9, hy - 12, hx + 6, hy - 17, 1.8, 0.7, HORN);
    });
    // 頭
    part(() => { ell(hx, hy, 10, 9, HIDE); poly([[hx - 9, hy - 3], [hx - 14, hy - 2], [hx - 9, hy + 2]], HIDE[1]); });
    part(() => {
      ell(hx + 5, hy + 5, 8, 6, ramp("5a3c50 7c586c a87c88 cca0a4"));
      rect(hx + 3, hy + 4, 2, 2, K); rect(hx + 9, hy + 4, 2, 2, K);
      line(hx + 2, hy + 8, hx + 9, hy + 8, "#3c2438");
    });
    rect(hx - 1, hy - 1, 3, 2, "#ffd830"); put(hx + 1, hy - 1, "#c83018"); put(hx + 1, hy, "#c83018");
    rect(hx + 7, hy - 1, 2, 2, "#ffd830");
    // ぼさぼさの前髪
    part(() => {
      ell(hx - 1, hy - 7, 8, 3.5, MANE);
      for (let i = 0; i < 6; i++) {
        const x = hx - 7 + i * 3, j = Math.round(Math.sin(t * TAU / 16 + i) * 1);
        const len = [4, 6, 3, 7, 4, 5][i];
        poly([[x - 2, hy - 7], [x + 2, hy - 7], [x + j + (i < 3 ? -1 : 1), hy - 7 + len]], MANE[1 + (i % 3)]);
      }
    });
    // 紫の息
    if (t >= 18 && t < 40) {
      for (let i = 0; i < 3; i++) {
        const k = (t - 18 - i * 4) / 14;
        if (k < 0 || k > 1) continue;
        const x = hx + 8 + k * 6 - i, y = hy + 8 + k * 9, r = 1.5 + k * 2;
        part(() => ell(x, y, r, r, POI), POI[0]);
        glint(x - 3, y + 3, POI[2]);
      }
    }
    if (lift < 0.2 && t % 8 < 4) { glint(56, 38, "#8ad4ff"); glint(56, 39, "#8ad4ff"); glint(57, 40, "#d8f4ff"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return catoblepas_16bit;
},
function(){
const water_seller_16bit = (() => {
  // 鈴を鳴らす水売り
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const RD = ramp("5e0a22 92102a c81c30 ea3a3a ff7a5c");
  const SK = ramp("7a3c24 aa5c34 d4834c f0aa72");
  const LTH = ramp("3a1c14 5c2c18 86461e ac682c d09040");
  const BRS = ramp("7a4410 b8761a eaac2c ffd85a fff5b0");
  const WTR = ramp("2a7cc8 54b4f0 b4ecff");
  function scene(t) {
    const shake = [0, 2, 0, -2][(t >> 1) % 4];
    const bob = t % 24 < 12 ? 0 : 1;
    // 革袋
    part(() => {
      ell(16, 37 + bob, 10, 12, LTH);
      seg(14, 26 + bob, 11, 22 + bob, 3, 2, LTH);
      path([[9, 32], [13, 35], [13, 43], [16, 47]], LTH[1]);
      rect(9, 21 + bob, 5, 2, "#e0c088");
    });
    // 足
    part(() => {
      rect(27, 54, 6, 5, SK[1]); rect(39, 54, 6, 5, SK[1]);
      ell(29, 60, 5.5, 2.5, LTH); ell(43, 60, 5.5, 2.5, LTH);
    });
    // 赤い衣
    part(() => {
      poly([[28, 27], [44, 27], [50, 55], [22, 55]], (x, y) => pick(RD, 0.66 - (x - 31) / 34 + (Math.sin((x - 36) * 0.8) * (y - 30) / 120)));
      for (let x = 22; x <= 50; x++) { put(x, 53, x % 3 === 0 ? BRS[3] : BRS[1]); }
    });
    part(() => { line(29, 28, 43, 45, LTH[2]); line(30, 28, 44, 45, LTH[3]); rect(26, 41, 21, 3, BRS[2]); rect(26, 43, 21, 1, BRS[0]); });
    for (let x = 29; x < 45; x += 5) part(() => ell(x, 46, 2, 2.4, BRS), LTH[0]);
    // 顔
    part(() => {
      ell(36, 21, 8, 8, SK);
      put(34, 20, K); put(34, 21, K); put(40, 20, K); put(40, 21, K);
      line(32, 18, 35, 18, "#e8e0d8"); line(39, 18, 42, 18, "#e8e0d8");
      ell(37, 23, 1.4, 1.2, SK[1]);
    });
    part(() => {
      poly([[29, 23], [33, 25], [37, 24], [41, 25], [45, 23], [42, 30], [37, 33], [32, 30]], (x, y) => (y > 28 ? "#c8c0c8" : x < 38 ? "#f8f4f0" : "#e0d8dc"));
      line(36, 27, 39, 27, "#7a2828");
    });
    // 房つきの広い帽子
    part(() => {
      ell(36, 14, 19, 4.5, ramp("7a2810 b04418 dc6c24 f8a040 ffcc70"));
      ell(36, 10, 8, 6.5, RD);
      rect(28, 12, 17, 2, BRS[2]);
      ell(36, 4.5, 2.2, 2.2, BRS);
      for (let x = 20; x <= 52; x += 4) put(x, 14, "#2c8a5a");
    });
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 4.5;
      const len = i === 0 || i === 8 ? 5 : i > 2 && i < 6 ? 2 : 3;
      const j = Math.round(Math.sin(t * TAU / 24 + i) * 1);
      const y = 16 + Math.round(4 * (1 - Math.pow((x - 36) / 19, 2)) * 0.5);
      part(() => { line(x, y, x + j, y + len, "#f4c030"); rect(x + j, y + len, 1, 2, i % 2 ? "#e8343c" : "#2c9a68"); });
    }
    // 注ぎ口と杯
    part(() => {
      seg(20, 30 + bob, 25, 34, 2.2, 1.6, LTH); seg(25, 34, 29, 36, 1.6, 1.2, BRS);
    });
    part(() => { seg(44, 31, 46, 40, 3.5, 2.8, RD); seg(46, 40, 37, 49, 2.8, 2.2, RD); });
    for (let y = 37; y <= 46; y++) {
      const x = 29 + Math.round(Math.sin((y - 37) / 9 * 1.5) * 3);
      glint(x, y, (y - t) % 3 === 0 ? WTR[2] : WTR[1]); glint(x + 1, y, WTR[0]);
    }
    part(() => {
      poly([[27, 47], [38, 47], [36, 52], [29, 52]], (x) => pick(BRS, 0.85 - (x - 28) / 12));
      rect(31, 53, 3, 1, BRS[1]); rect(29, 54, 7, 1, BRS[2]);
      line(28, 46, 37, 46, WTR[1]);
      ell(36, 50, 2.4, 2.4, SK);
    });
    glint(29 + (t % 4), 44 - (t % 3), WTR[2]); glint(35 - (t % 4), 45 - ((t + 1) % 3), WTR[2]);
    // 鈴を持つ手
    part(() => { seg(29, 30, 25, 34, 3, 2.6, RD); });
    part(() => { seg(43, 29, 52, 36, 3.6, 3, RD); seg(52, 36, 56, 30, 3, 2.4, RD); });
    part(() => { ell(56, 28, 2.8, 2.8, SK); });
    part(() => {
      const x = 56 + shake;
      seg(56, 28, x, 33, 1, 1, LTH);
      poly([[x - 2, 33], [x + 2, 33], [x + 5, 41], [x - 5, 41]], (px) => pick(BRS, 0.8 - (px - x + 3) / 9));
      rect(x - 5, 41, 11, 2, BRS[2]);
      ell(x - shake * 0.6, 44, 1.5, 1.5, BRS);
    });
    if ((t >> 1) % 2 === 1) {
      const s = shake > 0 ? 1 : -1;
      line(56 + s * 8, 34, 56 + s * 9, 37, "#ffc030");
      line(56 + s * 7, 46, 56 + s * 9, 48, "#ffc030");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_seller_16bit;
},
function(){
const smart_ring_16bit = (() => {
  // 健康を測るスマートリング
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const BK = ramp("120c1c 201a2e 342c48 544a70 8a80ac c8c4e4");
  const GR = ramp("0e6a3c 20c060 70ff90 e0ffe8");
  const PK = ramp("8a1440 d02458 ff4a70 ff8aa0 ffd0d8");
  function scene(t) {
    const beat = t % 24;
    const big = beat < 3 ? 1 : beat >= 5 && beat < 8 ? 0.6 : 0;
    // 指輪
    part(() => {
      const cx = 34, cy = 46;
      shape(8, 28, 60, 63, (x, y) => {
        const u = (x - cx) / 25, v = (y - cy) / 16;
        const outer = u * u + v * v <= 1 || (u * u + Math.pow((y - cy + 4) / 16, 2) <= 1) || (Math.abs(u) <= 1 && y >= cy - 4 && y <= cy);
        if (!outer) return null;
        const iu = (x - cx) / 18, iv = (y - (cy - 5)) / 9.5;
        if (iu * iu + iv * iv <= 1) return null;
        const tv = (y - (cy - 4)) / 16;
        const d = u * u + tv * tv;
        if (y < cy - 4) return pick(BK, 0.42 - u * 0.25 + (d > 0.72 && d < 0.86 ? 0.4 : 0));
        const gloss = Math.abs(u + 0.55) < 0.12 ? 0.45 : Math.abs(u + 0.3) < 0.05 ? 0.25 : Math.abs(u - 0.72) < 0.07 ? 0.28 : 0;
        return pick(BK, 0.3 + gloss - Math.abs(u) * 0.1 - (v > 0.55 ? 0.15 : 0));
      });
      for (let x = 14; x <= 54; x++) {
        const u = (x - 34) / 25;
        put(x, 46 - 4 + Math.round(13 * Math.sqrt(Math.max(0, 1 - u * u))), x < 30 ? BK[4] : BK[3]);
      }
    });
    // 内側の壁
    part(() => {
      shape(14, 30, 54, 52, (x, y) => {
        const iu = (x - 34) / 18, iv = (y - 41) / 9.5;
        const ju = (x - 34) / 17, jv = (y - 45.5) / 9;
        if (iu * iu + iv * iv > 1 || ju * ju + jv * jv <= 1) return null;
        return pick(BK, 0.45 - iu * 0.2 + (y - 32) / 60);
      });
    }, BK[0]);
    // 緑の光点
    [[23, 35, 0], [34, 33.5, 1], [45, 35, 2]].forEach(([x, y, i]) => {
      const on = (Math.floor(t / 6) + i) % 2 === 0;
      part(() => ell(x, y, 2.6, 2, on ? GR[2] : GR[0]), on ? GR[1] : BK[0]);
      if (on) { glint(x - 1, y - 1, GR[3]); glint(x, y + 4, GR[1]); glint(x, y + 6, GR[0]); }
    });
    for (let y = 48; y < 57; y++) glint(18, y, y < 54 ? "#c8c4e4" : "#8a80ac");
    // 心拍の波
    const wave = (x) => {
      const k = ((x - t) % 24 + 24) % 24;
      return [0, 0, 0, 0, 0, -1, -2, -1, 0, 0, 2, -8, 4, 1, 0, 0, 0, -2, -3, -2, 0, 0, 0, 0][k];
    };
    for (let x = 6; x <= 61; x++) {
      const y0 = 23 + wave(x), y1 = 23 + wave(x + 1);
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) glint(x, y, x < 12 || x > 55 ? GR[0] : GR[1]);
    }
    // ハート
    part(() => {
      const s = 1 + big * 0.18;
      shape(22, 1, 46, 20, (x, y) => {
        const u = (x - 34) / (8.2 * s), v = -(y - 10) / (7.4 * s);
        const h = Math.pow(u * u + v * v - 0.8, 3) - u * u * v * v * v;
        if (h > 0) return null;
        return pick(PK, 0.55 - u * 0.25 + v * 0.3);
      });
    });
    glint(30, 7, WH); glint(31, 7, WH); glint(30, 8, WH);
    if (big > 0) { sparkle(19, 8, 2, PK[2]); sparkle(49, 8, 2, PK[2]); }
    else { glint(19, 8, PK[3]); glint(49, 8, PK[3]); glint(15, 13, GR[2]); glint(53, 13, GR[2]); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return smart_ring_16bit;
},
function(){
const attic_skylight_16bit = (() => {
  // 天窓の屋根裏部屋
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WALL = ramp("1c1430 2c1e3c 3c2a48 503854");
  const BEAM = ramp("3a1c18 5c2e1e 844628 ac6c38 cc9050");
  const FLR = ramp("4a2a24 6a3e2c 8a5434 a86c40");
  const SKY = ramp("101c50 1c2c70 2c4494 4464b4");
  function scene(t) {
    const w = t * TAU / 48;
    rect(5, 5, 58, 58, WALL[2]);
    for (let x = 9; x < 63; x += 7) line(x, 5, x, 48, WALL[1]);
    // 屋根裏の斜面
    poly([[5, 5], [34, 5], [5, 27]], WALL[0]);
    poly([[34, 5], [63, 5], [63, 27]], WALL[0]);
    // 床
    for (let y = 46; y < 63; y++) rect(5, y, 58, 1, FLR[y < 48 ? 0 : y % 4 === 1 ? 1 : 2]);
    for (let i = 0; i < 12; i++) line(8 + i * 11 % 54, 50 + (i % 3) * 4, 8 + i * 11 % 54, 52 + (i % 3) * 4, FLR[1]);
    // 天窓
    part(() => { rect(22, 10, 24, 22, BEAM[3]); rect(22, 10, 24, 1, BEAM[4]); rect(22, 30, 24, 2, BEAM[1]); });
    for (let y = 13; y < 29; y++) rect(25, y, 18, 1, SKY[Math.min(3, Math.floor((y - 13) / 4))]);
    ell(36, 18, 4.5, 4.5, "#fff4b8");
    ell(38, 16.5, 3.6, 3.6, SKY[1]);
    [[27, 15], [30, 23], [40, 25], [28, 27], [41, 15], [34, 26]].forEach(([x, y], i) => {
      const k = Math.sin(w * 2 + i * 2.1);
      put(x, y, k > 0.3 ? WH : "#7c9cd8");
      if (k > 0.85) { put(x - 1, y, "#a8c4f4"); put(x + 1, y, "#a8c4f4"); put(x, y - 1, "#a8c4f4"); put(x, y + 1, "#a8c4f4"); }
    });
    rect(33, 13, 2, 16, BEAM[2]); rect(25, 21, 18, 1, BEAM[2]);
    // 月光
    const beam = (x, y) => y >= 32 && x >= 25 - (y - 32) * 0.45 && x <= 43 - (y - 32) * 0.1;
    tint((x, y, c) => {
      if (!beam(x, y) || (x + y) % 2) return null;
      if (c === WALL[2] || c === WALL[1]) return "#5c5484";
      if (c === FLR[2] || c === FLR[1]) return "#b08c78";
      return null;
    });
    // 敷物
    part(() => {
      ell(29, 55, 18, 6, "#c43c48");
      ell(29, 55, 14, 4.5, "#f0d8a8");
      ell(29, 55, 10, 3, "#2c8a94");
      ell(29, 55, 5, 1.6, "#f0a840");
    });
    // 木箱
    const crate = (x, y, s, h) => part(() => {
      rect(x, y, s, h, BEAM[2]);
      rect(x, y, s, 2, BEAM[4]);
      rect(x, y + h - 2, s, 2, BEAM[1]);
      rect(x, y, 2, h, BEAM[3]); rect(x + s - 2, y, 2, h, BEAM[1]);
      line(x + 2, y + h - 3, x + s - 3, y + 2, BEAM[3]);
      line(x + 2, y + h - 4, x + s - 4, y + 2, BEAM[1]);
      for (const nx of [x + 1, x + s - 2]) { put(nx, y + 1, BEAM[0]); put(nx, y + h - 2, BEAM[0]); }
    });
    crate(47, 43, 14, 13);
    crate(50, 33, 10, 10);
    crate(7, 41, 11, 10);
    part(() => { rect(8, 37, 9, 2, "#3c8c5c"); rect(9, 39, 9, 2, "#d0a040"); });
    // 梁
    part(() => {
      seg(6, 27, 32, 7, 2.2, 2.2, BEAM);
      seg(62, 27, 36, 7, 2.2, 2.2, BEAM);
      rect(5, 5, 58, 3, BEAM[2]); rect(5, 5, 58, 1, BEAM[3]);
      rect(5, 26, 3, 37, BEAM[2]); rect(60, 26, 3, 37, BEAM[1]);
    });
    // 舞う埃
    for (let i = 0; i < 14; i++) {
      const y = 33 + ((i * 7 + t * (i % 2 ? 0.5 : -0.5)) % 24 + 24) % 24;
      const x = 24 - (y - 32) * 0.35 + (i * 13) % 17 + Math.sin(w * 2 + i) * 1.5;
      glint(x, y, i % 3 === 0 ? "#fff8d0" : "#c8c0e0");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return attic_skylight_16bit;
},
function(){
const river_delta_16bit = (() => {
  // 枝分かれする三角州
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const LAND = ramp("1c5a34 2c7c3a 48a044 74c04c a8dc64");
  const SEA = ramp("12407c 1c5cac 2c80d0 50a8e8 a8e0fc");
  const SAND = ramp("a87c44 d4ac64 f0d490");
  function scene(t) {
    const w = t * TAU / 24;
    part(() => {
      ell(34, 46, 30, 17, SEA[2]);
    });
    tint((x, y) => (y > 56 ? SEA[1] : y > 51 && (x + y) % 2 ? SEA[1] : null));
    const coast = [[28, 5], [40, 5], [45, 18], [52, 27], [61, 40], [56, 46], [50, 44], [46, 51], [40, 49], [34, 54], [28, 49], [21, 52], [17, 45], [11, 46], [7, 40], [17, 27], [24, 18]];
    part(() => {
      poly(coast.map(([x, y]) => [x, y + 3]), SAND[0]);
    }, SEA[4]);
    part(() => {
      poly(coast, SAND[2]);
      const inner = coast.map(([x, y]) => [34 + (x - 34) * 0.91, y > 30 ? y - 2 : y + 0.5]);
      poly(inner, (x, y) => {
        const n = Math.sin(x * 0.7 + y * 0.3) + Math.sin(y * 0.8 - x * 0.25);
        return LAND[n > 1 ? 3 : n < -0.9 ? 1 : 2];
      });
    }, SAND[0]);
    // 木立
    for (const [x, y] of [[29, 13], [40, 17], [23, 27], [45, 30], [19, 38], [52, 39], [28, 40], [40, 41], [33, 27]]) {
      part(() => ell(x, y, 2.4, 2.2, LAND), LAND[0]);
    }
    const rivers = [
      [[34, 4], [33, 10], [36, 16], [34, 22]],
      [[34, 22], [28, 29], [20, 32], [15, 38], [9, 43]],
      [[34, 22], [32, 31], [26, 37], [25, 43], [20, 52]],
      [[34, 22], [36, 31], [33, 38], [35, 46], [34, 57]],
      [[34, 22], [40, 28], [42, 35], [47, 41], [46, 52]],
      [[34, 22], [43, 26], [49, 33], [58, 43]],
      [[40, 28], [39, 33]]
    ];
    rivers.forEach((r, i) => {
      const th = i === 0 ? 2.2 : 0.7;
      part(() => {
        for (let j = 1; j < r.length; j++) seg(r[j - 1][0], r[j - 1][1], r[j][0], r[j][1], th, th, SEA[2]);
      }, SEA[0]);
    });
    // 流れの光
    rivers.forEach((r, i) => {
      let d = i === 0 ? 0 : i === 6 ? 24 : 20;
      for (let j = 1; j < r.length; j++) {
        const ax = r[j - 1][0], ay = r[j - 1][1], bx = r[j][0], by = r[j][1];
        const len = Math.hypot(bx - ax, by - ay);
        for (let s = 0; s < len; s++) {
          const k = (((d + s - t) % 8) + 8) % 8;
          if (k < 3) glint(ax + (bx - ax) * s / len, ay + (by - ay) * s / len, k < 1 ? SEA[3] : SEA[4]);
        }
        d += len;
      }
    });
    // 寄せる波
    const wave = (cx, cy, n) => {
      for (let k = 0; k < n; k++) glint(cx + k, cy - (k > 0 && k < n - 1 ? 1 : 0), k === 0 || k === n - 1 ? SEA[3] : WH);
    };
    const off = Math.round(2 * Math.sin(w));
    wave(8, 53 - off, 6); wave(27, 60 - off, 7); wave(48, 55 - off, 6);
    wave(17, 57 + off, 5); wave(41, 59 + off, 5); wave(55, 49 + off, 5);
    for (let i = 0; i < 2; i++) {
      const x = 10 + i * 45 + Math.round(Math.sin(t * TAU / 48 + i * 2) * 2), y = 12 + i * 3;
      const f = (t >> 2) % 2;
      part(() => { put(x, y, WH); put(x - 1, y - f, WH); put(x - 2, y - f, WH); put(x + 1, y - f, WH); put(x + 2, y - f, WH); });
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return river_delta_16bit;
},
function(){
const ojo_de_dios_16bit = (() => {
  // 神の目の毛糸飾り
  const S = 72, M = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", WH = "#ffffff";
  const ramp = (s) => s.split(" ").map((h) => "#" + h);
  let g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円（c が配列なら暗から明の階調）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = w > 1 ? (i / (w - 1)) * 2 - 1 : 0;
      const c = pick(r, 1 - Math.abs(u + 0.4) / 1.45);
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const ly = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する丸端の線（c が配列なら左上から光を当てる）
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (ex * 0.45 + ey * 0.65) / (r + 0.5) * 0.7);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 別レイヤーに描き、重なり部分に濃い輪郭を付けて合成する
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 描画済みの画素だけを塗り替える（模様付け用）
  function tint(fn) {
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const c = fn(i % S - M, ((i / S) | 0) - M, g[i]);
      if (c) g[i] = c;
    }
  }
  // 輪郭を付けない光・粒
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function sparkle(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, WH);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  const rgb = {};
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ramp("5a2c18 8a5028 b87c40 e0ac68");
  const YARN = [
    ramp("a0781c ffd83c fff6a0"),
    ramp("8c1430 e0343c ff8a70"),
    ramp("10607c 1cb0c4 8cf0e8"),
    ramp("a04810 f48420 ffc060"),
    ramp("3c1c80 7440d0 b890ff"),
    ramp("14683c 2cb050 98ec80"),
    ramp("9c1868 ec3c9c ff9cd0")
  ];
  function scene(t) {
    const th = t / 48 * Math.PI / 2;
    const cx = 34, cy = 32, c = Math.cos(th), s = Math.sin(th);
    const ends = [0, 1, 2, 3].map((i) => [cx + Math.cos(th + i * Math.PI / 2 - Math.PI / 2) * 24, cy + Math.sin(th + i * Math.PI / 2 - Math.PI / 2) * 24]);
    part(() => { for (const [x, y] of ends) seg(cx, cy, x, y, 1.6, 1.6, WOOD); });
    const lit = Math.floor(t / 4) % 7;
    part(() => {
      shape(cx - 22, cy - 22, cx + 22, cy + 22, (x, y) => {
        const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
        const d = Math.abs(u) + Math.abs(v);
        if (d > 21) return null;
        const i = Math.min(6, Math.floor(d / 3));
        const f = d - i * 3;
        const across = (u * v >= 0 ? u - v : u + v);
        const tex = Math.abs(across % 3) < 0.8 ? -1 : 0;
        let k = (f < 1 ? 0 : 1) + (i === lit ? 1 : 0);
        if (tex && k > 0 && f >= 2) k -= 1;
        return YARN[i][Math.min(2, k)];
      });
    });
    part(() => {
      for (const [x, y] of ends) seg(cx + (x - cx) * 0.02, cy + (y - cy) * 0.02, cx + (x - cx) * 0.12, cy + (y - cy) * 0.12, 1, 1, WOOD[1]);
    });
    for (const [x, y] of ends) {
      const sw = Math.round(Math.sin(t * TAU / 24 + (x + y) * 0.1));
      part(() => {
        ell(x, y, 2.6, 2.6, YARN[1]);
        poly([[x - 1, y + 2], [x + 1, y + 2], [x + 3.5 + sw, y + 8], [x - 3.5 + sw, y + 8]], (px) => (px % 2 ? YARN[2][1] : YARN[2][2]));
        line(x - 2, y + 3, x + 2, y + 3, YARN[0][1]);
      });
    }
    const k = Math.floor(t / 8) % 3;
    sparkle([11, 56, 57][k], [13, 14, 52][k], t % 8 < 4 ? 2 : 1, "#ffe070");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ojo_de_dios_16bit;
}
]);
