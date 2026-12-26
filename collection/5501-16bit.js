window.pixelBatch("5501-16bit",[
function(){
const numbat_16bit = (() => {
  // しま模様のフクロアリクイ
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

  const FUR = ramp("6a2616 93391c bd5524 dc7a34 f2a455");
  const BARK = ramp("46261c 65382a 8a5234 ab7044 c89058");
  const CRM = ramp("b98a68 dcb590 f4dcb8 fff2d8");
  function scene(t) {
    const sway = Math.round(2 * Math.sin(t * TAU / 48));
    const u = (t % 16) / 16;
    const lick = u < 0.7 ? Math.sin(u / 0.7 * Math.PI) : 0;
    // 尾
    part(() => {
      const pts = [[19, 40], [12, 34], [10 + sway, 25], [13 + sway, 16], [20 + sway * 2, 11]];
      const rad = [4, 6, 7, 7, 4];
      for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], rad[i - 1], rad[i], FUR);
      for (let i = 0; i < 9; i++) {
        const x = 5 + (i % 3) * 3 + sway, y = 14 + i * 3;
        line(x + 3, y, x, y - 2, FUR[2]);
      }
      tint((x, y, c) => ((x * 3 + y * 5) % 13 === 0 ? CRM[2] : null));
    });
    // 丸太
    part(() => {
      rect(6, 51, 52, 11, BARK[2]);
      for (let j = 0; j < 11; j++) rect(6, 51 + j, 52, 1, BARK[[3, 4, 3, 3, 2, 2, 2, 1, 1, 0, 0][j]]);
      for (let x = 9; x < 54; x += 7) { line(x, 54, x + 3, 54, BARK[1]); line(x + 3, 58, x + 6, 58, BARK[0]); }
    });
    part(() => {
      ell(58, 56.5, 4.5, 6, CRM);
      ell(58, 56.5, 2.5, 3.5, CRM[0]);
      ell(58, 56.5, 1.2, 1.8, CRM[2]);
    });
    // 奥の脚
    part(() => { seg(22, 44, 20, 50, 3, 2.2, FUR[1]); seg(38, 44, 41, 50, 3, 2.2, FUR[1]); });
    // 胴
    part(() => {
      ell(29, 40, 15, 9.5, FUR);
      tint((x, y, c) => {
        const s = x + Math.round((y - 40) * (y - 40) / 30);
        if (x < 34 && y < 46 && (s % 6 === 1 || s % 6 === 2)) return s % 6 === 1 ? CRM[3] : CRM[2];
        return y > 45 ? CRM[1] : null;
      });
    });
    part(() => {
      seg(27, 45, 26, 51, 3.2, 2.4, FUR); seg(42, 43, 46, 50, 3.2, 2.4, FUR);
      line(25, 52, 29, 52, CRM[2]); line(45, 51, 49, 51, CRM[2]);
    });
    // 頭
    part(() => {
      poly([[38, 29], [37, 20], [43, 27]], FUR[2]);
      poly([[45, 27], [50, 19], [50, 29]], FUR[3]);
      line(39, 24, 40, 27, "#f09a9a"); line(48, 23, 48, 26, "#f09a9a");
      ell(44, 34, 9, 8, FUR);
      poly([[46, 29], [52, 32], [60, 38], [59, 41], [50, 42], [44, 40]], FUR[3]);
      poly([[44, 38], [59, 40], [52, 43], [44, 42]], CRM[3]);
      line(39, 32, 56, 38, K); line(39, 33, 52, 37, K);
      line(40, 30, 50, 33, CRM[3]); line(39, 35, 50, 39, CRM[3]);
      ell(48, 34, 2.2, 2.2, K);
      put(47, 33, WH);
      rect(59, 38, 2, 2, K);
    });
    if (lick > 0.05) {
      const x = 57 + 3 * lick, y = 41 + 9 * lick;
      seg(57, 41, x, y, 0.8, 0.9, "#ff6f8f");
      glint(x, y, "#ffb0c0");
    }
    for (const [ax, ay, i] of [[10, 53, 0], [17, 57, 1], [34, 56, 2], [46, 55, 3], [51, 59, 4]]) {
      const x = ax + (((t >> 2) + i) % 4 < 2 ? 0 : 1), y = ay;
      for (const [dx, dy] of [[0, 0], [1, 0], [3, 0], [4, 0], [2, 0]]) glint(x + dx, y + dy, "#140a10");
      glint(x, y - 1, "#140a10"); glint(x + 3, y - 1, "#140a10");
      const f = ((t >> 1) + i) % 2;
      glint(x + f, y + 1, "#140a10"); glint(x + 3 - f, y + 1, "#140a10");
      glint(x + 3, y - 1, "#e8a070");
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
return numbat_16bit;
},
function(){
const hyperbaric_chamber_16bit = (() => {
  // 高気圧酸素カプセル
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

  const MET = ramp("5d6684 8a96b4 b9c5da dfe8f4 ffffff");
  const BLU = ramp("17386e 2462a8 3b91d8 6cc4f4 b8ecff");
  const SKIN = ramp("b86a4a e79a72 ffc79c ffe0c0");
  const DRK = ramp("333a54 4c5674 6c789a");
  function scene(t) {
    const p = (1 - Math.cos(t * TAU / 48)) / 2;
    part(() => {
      rect(13, 48, 6, 11, DRK[1]); rect(49, 48, 6, 11, DRK[1]);
      rect(13, 48, 2, 11, DRK[2]); rect(49, 48, 2, 11, DRK[2]);
      rect(9, 57, 14, 4, DRK[0]); rect(45, 57, 14, 4, DRK[0]);
      rect(19, 51, 30, 3, DRK[1]);
    });
    part(() => {
      const top = 20, bot = 50;
      shape(5, top, 62, bot, (x, y) => {
        const cy = 35, ry = 15;
        const ex = x < 17 ? (17 - x) / 12 : x > 50 ? (x - 50) / 12 : 0;
        const v = (y - cy) / ry;
        if (ex * ex + v * v > 1) return null;
        return pick(MET, 0.62 - v * 0.48 - (x > 50 ? ex * 0.22 : ex * 0.02) + (v < -0.45 && v > -0.75 ? 0.3 : 0));
      });
    });
    // 継ぎ目の帯
    for (const x of [13, 52]) {
      for (let y = 22; y <= 48; y++) { put(x, y, MET[0]); put(x + 1, y, y < 32 ? MET[4] : MET[2]); }
      for (let y = 25; y < 47; y += 5) put(x + 3, y, MET[0]);
    }
    part(() => {
      ell(33, 35, 17, 11, MET[1]);
    });
    part(() => {
      ell(33, 35, 15, 9, BLU[1 + Math.round(p)]);
      ell(33, 33, 12, 5.5, BLU[2 + Math.round(p)]);
      rect(21, 40, 25, 2, BLU[0]);
    }, MET[0]);
    // 横たわる人
    part(() => {
      ell(24, 37, 3.5, 3, WH);
      ell(24, 35, 3.6, 3.6, SKIN);
      poly([[21, 33], [24, 30], [28, 32], [25, 33], [22, 36]], "#5a3020");
      line(24, 35, 25, 35, K);
      poly([[28, 35], [35, 34], [43, 37], [46, 37], [46, 40], [28, 40]], (x, y) => (y < 36 ? "#8ee0c8" : y < 39 ? "#4fb8a4" : "#2f8478"));
    });
    for (let i = 0; i < 6; i++) { glint(22 + i, 31 - (i >> 1), BLU[4]); }
    for (let i = 0; i < 3; i++) glint(29 + i, 28, WH);
    // 圧力計
    part(() => {
      rect(44, 17, 4, 6, MET[1]);
      ell(46, 13, 8, 8, MET);
      ell(46, 13, 5.8, 5.8, "#fff8e8");
    });
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.8 + k * 0.233);
      glint(46 + Math.cos(a) * 4.8, 13 + Math.sin(a) * 4.8, k > 4 ? "#e0343c" : "#6c789a");
    }
    const a = Math.PI * (0.85 + 1.2 * p);
    for (let k = 0; k <= 4; k++) glint(46 + Math.cos(a) * k, 13 + Math.sin(a) * k, "#c8202c");
    glint(46, 13, K);
    // 給気管とランプ
    part(() => {
      seg(16, 21, 16, 14, 1.6, 1.6, DRK);
      seg(16, 14, 28, 14, 1.6, 1.6, DRK);
      seg(28, 14, 28, 20, 1.6, 1.6, DRK);
    });
    part(() => { ell(22, 14, 3.2, 3.2, t % 12 < 6 ? ["#2f8a4a", "#54d070", "#b8ffb0"] : ["#1f5a3a", "#2f8a4a", "#54d070"]); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hyperbaric_chamber_16bit;
},
function(){
const foucault_pendulum_16bit = (() => {
  // フーコーの大振り子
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

  const STN = ramp("4a4660 6c6886 9692ac c2bfd2 e6e4ee");
  const GLD = ramp("7a4410 b8761a eaac2c ffd85a fff5b0");
  const WOOD = ramp("4a2418 6e3820 96542c bc7a40");
  function scene(t) {
    const a = t / 48 * Math.PI;
    const u = Math.cos(t * TAU / 12);
    const bx = 34 + Math.cos(a) * 17 * u, by = 46 + Math.sin(a) * 6 * u - u * u * 3;
    part(() => {
      ell(34, 55, 29, 8.5, STN[1]);
      rect(5, 51, 59, 4, STN[1]);
      for (let x = 8; x < 62; x += 8) line(x, 55, x, 62, STN[0]);
    });
    part(() => {
      ell(34, 50, 29, 10, STN[3]);
      ell(34, 50, 26, 8.5, GLD[2]);
      ell(34, 50, 24, 7.5, STN[2]);
      ell(33, 49, 19, 5.5, STN[3]);
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8;
        line(34, 50, 34 + Math.cos(q) * 18, 50 + Math.sin(q) * 5.5, STN[1]);
      }
      ell(34, 50, 4, 1.8, GLD[1]);
    });
    const peg = (k) => {
      const q = k * TAU / 14 + 0.11;
      const x = Math.round(34 + Math.cos(q) * 24), y = Math.round(50 + Math.sin(q) * 7.5);
      const since = ((a - q) % Math.PI + Math.PI * 2) % Math.PI;
      part(() => {
        if (since < 1.5 && t >= 0) {
          const d = Math.cos(q) < 0 ? -1 : 1;
          seg(x, y, x + d * 4, y + 1, 0.9, 0.9, "#e8d0a0");
          put(x + d * 4, y + 1, "#e0343c");
        } else {
          rect(x - 1, y - 4, 2, 5, "#f4e2b8");
          rect(x - 1, y - 5, 2, 2, "#e0343c");
        }
      });
    };
    // 上の支え
    part(() => {
      rect(15, 6, 3, 40, WOOD[1]); rect(50, 6, 3, 40, WOOD[1]);
      rect(15, 6, 1, 40, WOOD[3]); rect(50, 6, 1, 40, WOOD[3]);
      rect(13, 4, 42, 4, WOOD[2]);
      rect(13, 4, 42, 1, WOOD[3]);
      ell(34, 7, 4, 3, GLD);
    });
    for (let k = 0; k < 14; k++) if (Math.sin(k * TAU / 14 + 0.11) < 0) peg(k);
    for (let k = 1; k <= 3; k++) {
      const uu = Math.cos((t - k) * TAU / 12);
      glint(34 + Math.cos(a) * 17 * uu, 46 + Math.sin(a) * 6 * uu - uu * uu * 3 + 5, GLD[4 - k]);
    }
    line(34, 9, bx, by - 5, "#d8d4e8");
    for (let k = 0; k < 14; k++) if (Math.sin(k * TAU / 14 + 0.11) >= 0) peg(k);
    part(() => {
      ell(bx, by, 5.5, 5.5, GLD);
      rect(Math.round(bx) - 1, Math.round(by) - 7, 3, 2, GLD[1]);
      poly([[bx - 2, by + 4], [bx + 2, by + 4], [bx, by + 9]], GLD[2]);
    });
    glint(bx - 2, by - 2, WH); glint(bx - 2, by - 3, WH);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return foucault_pendulum_16bit;
},
function(){
const flamenco_dress_16bit = (() => {
  // フラメンコの水玉ドレス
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

  const RD = ramp("5e0a22 92102a c81c30 ea3a3a ff7258");
  const SK = ramp("2a1a30 453050");
  function scene(t) {
    const w = t * TAU / 24;
    const sw = Math.sin(t * TAU / 48);
    const dots = () => tint((x, y, c) => {
      const row = Math.floor(y / 5), xx = x + (row % 2) * 3;
      const dx = ((xx % 7) + 7) % 7, dy = y % 5;
      if ((dx === 2 || dx === 3) && (dy === 1 || dy === 2) && c !== RD[0]) return c === RD[1] ? "#d8c0d0" : WH;
      return null;
    });
    // ひだ飾り（下の段から重ねる）
    const tier = (top, bot, tw, bw, ph) => part(() => {
      const off = sw * (bot - 36) * 0.14;
      shape(34 - bw - 6, top - 3, 34 + bw + 6, bot + 4, (x, y) => {
        const k = Math.min(1, (y - top) / (bot - top));
        const cx = 34 + off * k;
        const half = tw + (bw - tw) * Math.max(0, k);
        const hem = bot + Math.round(2.4 * Math.sin((x - cx) * 0.55 - w + ph));
        if (y < top || y > hem || Math.abs(x - cx) > half) return null;
        const fold = Math.sin((x - cx) / half * 9 + ph - w * 0.5);
        if (y >= hem - 1) return fold > -0.2 ? WH : "#cfc0dc";
        return pick(RD, 0.52 + fold * 0.34 - (x - cx) / half * 0.16 - (y < top + 2 ? 0.25 : 0));
      });
    });
    tier(47, 58, 14, 27, 0);
    dots();
    tier(41, 49, 11, 21, 2.1);
    tier(36, 42, 9, 15, 4.2);
    // 身頃と腰
    part(() => {
      const prof = [[13, 9], [18, 10], [23, 6], [26, 5.5], [32, 10], [38, 9]];
      const left = [], right = [];
      for (const [y, hw] of prof) { const o = y > 26 ? sw * (y - 26) * 0.08 : 0; left.push([34 - hw + o, y]); right.unshift([34 + hw + o, y]); }
      poly(left.concat(right), (x, y) => pick(RD, 0.68 - (x - 30) / 22 - (y > 23 && y < 27 ? 0.2 : 0)));
      dots();
    });
    part(() => { rect(29, 24, 11, 2, "#2a1a30"); rect(29, 24, 4, 1, "#6a5070"); });
    // 袖のひだと首元
    for (const s of [-1, 1]) {
      part(() => {
        const cx = 34 + s * 12;
        ell(cx, 16 + Math.round(Math.sin(w + s)), 5.5, 4.5, RD);
        ell(cx + s, 19 + Math.round(Math.sin(w + s)), 5, 2.5, RD);
        for (let i = -4; i <= 4; i += 2) put(cx + s + i, 21 + Math.round(Math.sin(w + s)), WH);
      });
    }
    part(() => {
      for (let x = 24; x <= 44; x++) {
        const y = 12 + Math.round(3 * (1 - Math.pow((x - 34) / 10, 2)));
        rect(x, y, 1, 3, x % 4 < 2 ? RD[3] : RD[2]);
        put(x, y + 3, WH);
      }
    });
    part(() => { seg(29, 7, 27, 12, 0.8, 0.8, RD[2]); seg(39, 7, 41, 12, 0.8, 0.8, RD[2]); });
    part(() => {
      ell(42, 14, 3.5, 3.5, ["#c81c30", "#ff5a5a", "#ffb0a0"]);
      put(42, 14, "#ffd85a");
      ell(45, 17, 2, 1.5, "#3a9a4a");
    });
    sparkle(12, 30, t % 24 < 12 ? 1 : 0, "#ffd85a");
    sparkle(56, 10, t % 24 < 12 ? 0 : 2, "#ffd85a");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return flamenco_dress_16bit;
},
function(){
const diaphragm_muscle_16bit = (() => {
  // 呼吸を支える横隔膜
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

  const LNG = ramp("9a3a5a c8607c ee8c9c ffb4b8 ffdcd8");
  const MUS = ramp("5a0c1a 8c1824 bc2c30 e04a40 ff8468");
  const BONE = ramp("a89478 d8c8a8 f6ecd0");
  function scene(t) {
    const br = (1 - Math.cos(t * TAU / 48)) / 2;
    const drop = br * 7;
    // 肋骨
    for (let i = 0; i < 4; i++) {
      const y = 22 + i * 8, e = br * 2;
      part(() => {
        seg(11 - e, y + 5, 14 - e, y, 1.4, 1.4, BONE); seg(14 - e, y, 20, y - 3, 1.4, 1.2, BONE);
        seg(57 + e, y + 5, 54 + e, y, 1.4, 1.4, BONE); seg(54 + e, y, 48, y - 3, 1.4, 1.2, BONE);
      });
    }
    // 気管
    part(() => {
      cyl(31, 11, 7, 17, ramp("8a6a80 b898a8 dcc4cc f8ece8"));
      for (let y = 13; y < 27; y += 3) line(31, y, 37, y, "#8a6a80");
      seg(33, 27, 28, 31, 2, 1.6, "#dcc4cc"); seg(35, 27, 40, 31, 2, 1.6, "#dcc4cc");
    });
    // 肺
    for (const s of [-1, 1]) {
      part(() => {
        const sx = (x) => 34 + s * x;
        const h = 41 + drop * 0.85, wd = br * 2.5;
        poly([[sx(4), 21], [sx(9), 18], [sx(14), 21], [sx(19 + wd), 30], [sx(20 + wd), h], [sx(14), h - 4], [sx(8), h - 5], [sx(3), h - 2], [sx(3), 30]],
          (x, y) => {
            const nx = (x - sx(11)) / (10 + wd), ny = (y - (20 + h) / 2) / ((h - 16) / 2);
            return pick(LNG, 0.72 - nx * 0.28 - ny * 0.3 - (nx * nx + ny * ny) * 0.14);
          });
        path([[sx(5), 30], [sx(9), 32], [sx(12), 30 + drop * 0.3]], LNG[1]);
        path([[sx(9), 32], [sx(11), 36 + drop * 0.5], [sx(15), 37 + drop * 0.6]], LNG[1]);
        path([[sx(9), 32], [sx(6), 36 + drop * 0.5]], LNG[1]);
      });
    }
    // 横隔膜
    part(() => {
      const apex = 40 + drop, base = 56 + br;
      shape(8, apex - 2, 60, base + 6, (x, y) => {
        const n = (x - 34) / (25 + br);
        if (Math.abs(n) > 1) return null;
        const top = apex + (base - apex) * n * n;
        const th = 8 - Math.abs(n) * 2.5;
        if (y < top || y > top + th) return null;
        const k = (y - top) / th;
        const fib = Math.sin(Math.atan2(y - base - 6, x - 34) * 26) > 0.45 ? -0.2 : 0;
        return pick(MUS, 0.95 - k * 0.75 + fib - Math.max(0, n) * 0.18);
      });
      for (let x = 27; x <= 41; x++) {
        const y = 40 + drop + (base - apex) * Math.pow((x - 34) / (25 + br), 2);
        put(x, y + 1, "#fff0e0"); put(x, y + 2, x % 3 ? "#f0c8c0" : "#d89898");
      }
    });
    // 吐く息の輪
    if (t >= 24) {
      const q = (t - 24) / 24;
      for (let i = 0; i < 2; i++) {
        const k = (q * 1.6 - i * 0.5);
        if (k < 0 || k > 1) continue;
        const y = 9 - k * 5, rx = 2.5 + k * 6, ry = 1 + k * 1.5;
        for (let j = 0; j < 28; j++) {
          const a = j * TAU / 28;
          glint(34 + Math.cos(a) * rx, y + Math.sin(a) * ry, Math.sin(a) < 0 ? WH : "#b8e4ff");
        }
      }
    } else {
      const k = t / 24;
      for (const s of [-1, 1]) {
        const x = 34 + s * (13 - k * 9), y = 5 + k * 4;
        sparkle(x, y, 1, "#9ad4ff");
      }
    }
    // 上下の矢印
    const dir = t < 24 ? 1 : -1;
    for (const x of [8, 60]) {
      const y = 60 + (t % 8 < 4 ? 0 : dir);
      for (let k = 0; k < 3; k++) { glint(x - k, y - dir * k, "#ffb42c"); glint(x + k, y - dir * k, "#ffb42c"); }
      glint(x, y - dir * 3, "#ffb42c"); glint(x, y - dir * 1, "#ffe070"); glint(x, y - dir * 2, "#ffe070");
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
return diaphragm_muscle_16bit;
},
function(){
const yut_sticks_16bit = (() => {
  // 棒投げ遊びのユンノリ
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

  const WD = ramp("5a2c18 844624 ac6a34 cc9050 e8b878");
  const FL = ramp("a87848 d0a870 efd098 fdeac0 fff8e0");
  const BD = ramp("b08858 d4b078 ecd09c f8e4b8");
  function scene(t) {
    // 盤
    const P = (u, v) => [34 + (u - 0.5) * (44 + v * 12), 38 + v * 20];
    part(() => {
      poly([[11, 37], [57, 37], [63, 59], [5, 59]], BD[2]);
      rect(5, 59, 59, 4, BD[0]);
    });
    poly([[13, 39], [55, 39], [59, 57], [9, 57]], BD[3]);
    const dot = (u, v, big) => {
      const [x, y] = P(u, v);
      part(() => ell(x, y, big ? 2.6 : 1.6, big ? 1.9 : 1.1, big ? "#b0302c" : "#7a4a2c"), "#8a5c38");
    };
    for (let i = 0; i <= 5; i++) {
      const k = 0.08 + i * 0.168;
      dot(k, 0.1, i % 5 === 0); dot(k, 0.92, i % 5 === 0);
      if (i > 0 && i < 5) { dot(0.08, 0.1 + i * 0.164, false); dot(0.92, 0.1 + i * 0.164, false); }
    }
    for (const i of [1, 2, 3.0, 4]) { dot(0.08 + i * 0.168, 0.1 + i * 0.164, false); dot(0.92 - i * 0.168, 0.1 + i * 0.164, false); }
    dot(0.5, 0.51, true);
    // 駒
    const hop = t >= 30 && t < 42 ? (t - 30) / 12 : t >= 42 ? 1 : 0;
    const back = t < 6 ? 1 - t / 6 : 0;
    const k = t < 6 ? back : hop;
    const [ax, ay] = P(0.248, 0.92), [bx, by] = P(0.752, 0.92);
    const px = ax + (bx - ax) * k, py = ay + (by - ay) * k - Math.sin(k * Math.PI) * 11;
    part(() => {
      ell(px, py - 1, 4.5, 2.5, ramp("12506a 1c86a8 34bcd4 8ae8f0"));
      ell(px, py - 6, 3, 3, ramp("12506a 1c86a8 34bcd4 8ae8f0 e0ffff"));
      poly([[px - 3, py - 2], [px - 1, py - 5], [px + 1, py - 5], [px + 3, py - 2]], "#1c86a8");
    });
    // 宙を舞う四本の棒
    const u = t < 30 ? t / 30 : 1;
    const land = [[18, 32, 1.35, 1], [30, 27, -1.15, 0], [42, 33, 0.95, 1], [51, 25, -1.45, 1]];
    land.forEach(([lx, ly, la, face], i) => {
      const h = 4 * u * (1 - u);
      const x = lx + Math.sin(u * Math.PI) * (i - 1.5) * 2;
      const y = ly - h * (17 - (i % 2) * 4);
      const a = la + (u < 1 ? u * TAU * (i % 2 ? -1 : 1) * (1 + (i > 1)) : 0);
      const flat = u < 1 && u > 0 ? (Math.floor(u * 10 + i) % 2 === 0) : face === 1;
      const dx = Math.cos(a) * 9, dy = Math.sin(a) * 9;
      part(() => {
        const r = flat ? FL : WD;
        seg(x - dx, y - dy, x + dx, y + dy, 3, 3, r);
        if (flat) {
          for (const s of [-0.5, 0, 0.5]) {
            const cx = x + dx * s, cy = y + dy * s;
            put(cx, cy, "#8a2820"); put(cx - 1, cy - 1, "#8a2820"); put(cx + 1, cy + 1, "#8a2820");
            put(cx + 1, cy - 1, "#8a2820"); put(cx - 1, cy + 1, "#8a2820");
          }
        } else {
          line(x - dx * 0.6 - 1, y - dy * 0.6 - 1, x + dx * 0.6 - 1, y + dy * 0.6 - 1, WD[4]);
        }
      });
    });
    if (t >= 30 && t < 36) {
      sparkle(10, 38, 36 - t > 3 ? 2 : 1, "#ffe070");
      sparkle(60, 34, 36 - t > 3 ? 2 : 1, "#ffe070");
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
return yut_sticks_16bit;
},
function(){
const booth_seat_16bit = (() => {
  // 喫茶店のボックス席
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

  const LEA = ramp("4a0a1e 781228 a81e30 d43a38 f47058");
  const WD = ramp("3e1e18 622e1e 8a4828 b46c38 d89858");
  const SHD = ramp("c8601c f49428 ffc040 ffe478 fff8c0");
  function scene(t) {
    const sink = Math.round(1.6 * (1 - Math.cos(t * TAU / 24)));
    const lit = t % 48 >= 4;
    for (const s of [-1, 1]) {
      const X = (x) => (s < 0 ? x : 67 - x);
      const R = (x, y, w, h, c) => rect(s < 0 ? x : 68 - x - w, y, w, h, c);
      // 背もたれ
      part(() => {
        seg(X(10), 17, X(10), 48, 6, 6, LEA);
        for (let y = 24; y <= 40; y += 8) { line(X(6), y, X(14), y, LEA[1]); put(X(10), y, "#ffd85a"); put(X(10), y + 1, LEA[0]); }
        line(X(7), 17, X(7), 45, LEA[4]);
      });
      part(() => { R(3, 47, 22, 14, WD[2]); R(3, 47, 22, 2, WD[3]); R(6, 52, 16, 6, WD[1]); R(3, 59, 22, 2, WD[0]); });
      // 座面
      part(() => {
        const sk = s < 0 ? sink : 4 - sink > 3 ? 1 : 0;
        const top = 40 + sk;
        for (let x = 11; x <= 24; x++) {
          const dip = s < 0 ? Math.round(sink * 0.6 * Math.sin((x - 11) / 13 * Math.PI)) : 0;
          const y0 = 40 + dip;
          for (let y = y0; y <= 47; y++) put(X(x), y, y === y0 ? LEA[4] : y < y0 + 3 ? LEA[3] : y < 46 ? LEA[2] : LEA[1]);
        }
      });
    }
    // 卓
    part(() => {
      cyl(32, 40, 4, 19, WD);
      ell(34, 59, 7, 2.5, WD);
    });
    part(() => {
      rect(25, 39, 18, 3, WD[3]); rect(25, 39, 18, 1, WD[4]); rect(26, 42, 16, 1, WD[1]);
    });
    // ランプ
    part(() => {
      cyl(33, 27, 2, 10, ramp("8a5412 cf8d1e ffcb3d"));
      ell(34, 37.5, 4, 1.8, ramp("8a5412 cf8d1e ffcb3d fff09a"));
    });
    part(() => {
      poly([[30, 19], [38, 19], [42, 29], [26, 29]], (x, y) => pick(SHD, (lit ? 0.85 : 0.5) - (x - 28) / 34 + (y - 19) / 40));
      line(26, 29, 41, 29, "#c8601c");
    });
    // コーヒーと湯気
    part(() => { rect(27, 36, 4, 3, "#f4f0ff"); put(31, 37, "#c8c4dc"); line(27, 36, 30, 36, "#8a4828"); });
    for (let k = 0; k < 4; k++) glint(28 + Math.round(Math.sin((k + t / 4) * 1.5708)), 34 - k, "#e8e4f8");
    if (lit) {
      for (let y = 31; y < 38; y += 2) { glint(27 - (y - 31) / 2, y, "#ffe478"); glint(41 + (y - 31) / 2, y, "#ffe478"); }
      const tw = t % 16 < 8 ? 2 : 1;
      sparkle(34, 12, tw, "#ffd040");
    }
    part(() => { rect(33, 17, 2, 3, "#cf8d1e"); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return booth_seat_16bit;
},
function(){
const egg_cream_soda_16bit = (() => {
  // 泡立つエッグクリーム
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

  const GLS = ramp("6a8cb8 9cc0e4 c8e4f8 eefaff");
  const COC = ramp("3a1a14 5c2c1c 86462a ac6838 cc8c50");
  const FOM = ramp("b4a4b8 d8ccd8 f2ecf0 ffffff");
  const SIL = ramp("5d6684 98a4c0 d0dcec ffffff");
  function scene(t) {
    const a = t * TAU / 24;
    const rise = (1 - Math.cos(t * TAU / 48)) / 2;
    const sx = Math.round(Math.sin(a) * 4);
    // グラス本体
    part(() => {
      poly([[19, 18], [49, 18], [45, 59], [23, 59]], (x, y) => {
        const hw = 15 - (y - 18) * 0.098, u = (x - 34) / hw;
        const rib = ((x - 34 + 40) % 5 === 0) ? 0.22 : 0;
        if (y < 25) return pick(GLS, 0.75 - u * 0.3 + rib);
        const mix = 33 + Math.round(2 * Math.sin(x * 0.35 - a));
        if (y < mix) return pick(ramp("a86c48 c89468 e4bc90 f4dcb4"), 0.62 - u * 0.4 + rib);
        return pick(COC, 0.55 - u * 0.4 + rib - (y - 33) / 90);
      });
      ell(34, 61, 13, 2.5, GLS);
    });
    for (let y = 22; y < 56; y++) glint(23 + Math.floor((y - 18) / 11), y, y % 13 < 9 ? "#eefaff" : "#c8e4f8");
    for (let i = 0; i < 7; i++) {
      const y = 55 - ((t * 0.5 + i * 7) % 24);
      glint(29 + (i * 11) % 14 + Math.round(Math.sin(a + i)), y, i % 2 ? "#e4bc90" : "#fff0d8");
    }
    // 長いさじ
    part(() => {
      seg(34 - sx * 0.6, 48, 47 + sx, 5, 1.2, 1.4, SIL);
      ell(47 + sx, 5.5, 2.5, 2.5, SIL);
    });
    part(() => { ell(34 - sx * 0.6, 49, 3, 4, SIL); }, "#5c2c1c");
    // 泡
    part(() => {
      const h = rise * 4;
      rect(19, 18, 31, 6, FOM[2]);
      ell(25, 18 - h * 0.4, 7, 5.5, FOM);
      ell(43, 18 - h * 0.5, 7, 5.5, FOM);
      ell(34, 15 - h, 9, 7, FOM);
      ell(29 + sx * 0.5, 20 - h * 0.3, 5, 3.5, FOM);
      ell(40 - sx * 0.5, 21, 5, 3, FOM);
      for (let x = 20; x < 49; x++) {
        const d = 24 + Math.round(Math.abs(Math.sin(x * 0.7)) * 2);
        for (let y = 22; y <= d; y++) put(x, y, y === d ? FOM[0] : x < 40 ? FOM[2] : FOM[1]);
      }
    });
    part(() => { line(43 + sx * 0.75, 17, 47 + sx, 5, SIL[2]); line(44 + sx * 0.75, 17, 48 + sx, 5, SIL[1]); });
    for (const [bx, by] of [[27, 17], [37, 12], [41, 19], [32, 21]]) glint(bx, by - Math.round(rise * 2), FOM[0]);
    // 縁
    part(() => { rect(18, 26, 1, 2, GLS[3]); });
    for (let x = 20; x < 49; x++) glint(x, 26, x % 9 < 6 ? "#eefaff" : "#9cc0e4");
    if (t % 24 < 12) sparkle(14, 14, t % 24 < 6 ? 2 : 1, "#9cd4ff");
    else sparkle(56, 36, t % 24 < 18 ? 2 : 1, "#9cd4ff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_cream_soda_16bit;
},
function(){
const jumping_jack_puppet_16bit = (() => {
  // 紐引き手足人形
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

  const RD = ramp("6e0f2a a31a30 d8303a f45a44 ff9070");
  const BL = ramp("1a2c6e 2448a8 3470d8 58a0f4 a8d4ff");
  const YL = ramp("8a5412 cf8d1e ffc43a ffe878");
  const SK = ramp("b86a4a e79a72 ffc79c ffe4c8");
  function scene(t) {
    const u = (t % 24) / 24;
    const o = u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : u < 0.85 ? 1 - (u - 0.55) / 0.3 : 0;
    const e = o * o * (3 - 2 * o);
    // ひも
    line(34, 2, 34, 8, "#c89058");
    line(34, 42, 34, 55 + e * 5, "#c89058");
    const limb = (sx, sy, ang, l1, l2, r, c1, c2, tip) => {
      const mx = sx + Math.cos(ang) * l1, my = sy + Math.sin(ang) * l1;
      const ex = mx + Math.cos(ang) * l2, ey = my + Math.sin(ang) * l2;
      part(() => seg(sx, sy, mx, my, r, r, c1));
      part(() => seg(mx, my, ex, ey, r, r - 0.3, c2));
      part(() => ell(ex, ey, r + 0.8, r + 0.8, tip));
      part(() => { ell(sx, sy, 1.6, 1.6, YL); put(mx, my, K); });
    };
    for (const s of [-1, 1]) {
      const la = Math.PI / 2 - s * (0.08 + 0.82 * e);
      limb(34 + s * 4, 40, la, 8, 8, 2.8, s < 0 ? RD : BL, s < 0 ? BL : RD, ramp("3a1c18 5c2c1c 86462a ac6838"));
    }
    // 胴
    part(() => {
      poly([[27, 24], [41, 24], [43, 42], [25, 42]], (x, y) => {
        const left = x < 34;
        return pick(left ? RD : BL, 0.66 - Math.abs(x - 30) / 30 - (y - 24) / 70);
      });
      for (let y = 29; y <= 37; y += 4) { rect(33, y, 2, 2, "#ffc43a"); put(33, y, "#ffe878"); }
      rect(25, 40, 19, 2, YL[2]);
    });
    for (const s of [-1, 1]) {
      const aa = Math.PI / 2 - s * (0.3 + 1.75 * e);
      limb(34 + s * 8, 27, aa, 8, 7, 2.5, s < 0 ? BL : RD, s < 0 ? RD : BL, SK);
    }
    // 襟
    part(() => {
      for (let i = -2; i <= 2; i++) poly([[34 + i * 4 - 3, 22], [34 + i * 4 + 3, 22], [34 + i * 4, 28]], i % 2 ? "#ffc43a" : "#fff4dc");
    });
    // 顔
    part(() => {
      ell(34, 17, 8.5, 7.5, SK);
      put(31, 16, K); put(31, 17, K); put(37, 16, K); put(37, 17, K);
      put(30, 15, "#6a3020"); put(31, 14, "#6a3020"); put(32, 15, "#6a3020");
      put(36, 15, "#6a3020"); put(37, 14, "#6a3020"); put(38, 15, "#6a3020");
      ell(34, 18.5, 1.6, 1.6, ["#c81c30", "#ff5a5a", "#ffb0a0"]);
      ell(28.5, 20, 1.8, 1.2, "#ff8a80"); ell(39.5, 20, 1.8, 1.2, "#ff8a80");
      path([[31, 21], [33, 23], [35, 23], [37, 21]], "#a31a30");
    });
    // 帽子
    const bob = Math.round(e * 2 * Math.sin(t * TAU / 8));
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 4, 10, 34 + s * 11, 7, 4, 2.5, s < 0 ? RD : BL);
        seg(34 + s * 11, 7, 34 + s * 14, 13 + bob, 2.5, 1.2, s < 0 ? RD : BL);
      });
      part(() => { ell(34 + s * 14, 15 + bob, 2.6, 2.6, YL); put(34 + s * 14, 16 + bob, K); });
    }
    part(() => { ell(34, 10, 7, 4, YL); rect(27, 11, 15, 2, "#cf8d1e"); });
    if (e > 0.9) { sparkle(8, 48, 2, "#ffd040"); sparkle(60, 48, 2, "#ffd040"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jumping_jack_puppet_16bit;
},
function(){
const kabaddi_raid_16bit = (() => {
  // カバディの攻め込み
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

  const SK1 = ramp("7a3c24 aa5c34 d4834c f0aa72");
  const SK2 = ramp("8a4a2c bc6e42 e49a64 fcc490");
  const OR = ramp("8a2c10 c04818 ee6c20 ff9a38 ffc46a");
  const BL = ramp("14245a 1e3c8c 2c5cc4 4c88ec 90c0ff");
  const MAT = ramp("8a5434 b87848 d89c60 ecbc80");
  function scene(t) {
    const step = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const reach = step(0, 16) * (1 - step(24, 30));
    const jump = t >= 24 && t < 38 ? Math.sin((t - 24) / 14 * Math.PI) : 0;
    const back = step(24, 33) * (1 - step(38, 48));
    const grab = step(10, 26) * (1 - step(32, 46));
    // コート
    part(() => {
      poly([[11, 46], [57, 46], [64, 62], [4, 62]], MAT[2]);
      rect(4, 62, 61, 1, MAT[0]);
    });
    poly([[12, 47], [56, 47], [59, 53], [9, 53]], MAT[3]);
    poly([[33, 46], [36, 46], [38, 62], [34, 62]], "#ffffff");
    const fighter = (X, y, f, shirt, skin, hand, lean, hair) => {
      const hx = X + f * (4 + lean * 3), hy = y - 25 + lean * 4;
      // 奥の脚と腕
      part(() => {
        seg(X - f * 1, y - 11, X - f * 8, y - 6, 3, 2.6, skin);
        seg(X - f * 8, y - 6, X - f * 10, y - 1, 2.6, 2, skin);
        seg(X + f * 2, y - 17, X - f * 4, y - 14, 2.2, 1.8, skin);
      });
      part(() => {
        seg(X + f * 1, y - 11, X + f * 7, y - 8, 3.2, 2.8, skin);
        seg(X + f * 7, y - 8, X + f * 7, y - 1, 2.8, 2, skin);
        line(X + f * 6, y, X + f * 10, y, skin[2]);
      });
      part(() => {
        seg(X, y - 11, X + f * (2 + lean * 2), y - 18 + lean * 2, 4.5, 5, shirt);
        ell(X - f * 1, y - 11, 5, 3.2, ramp("1c1424 342844 50406c"));
        put(X + f * 1, y - 16, "#ffffff"); put(X + f * 2, y - 16, "#ffffff"); put(X + f * 2, y - 15, "#ffffff");
      });
      part(() => {
        ell(hx, hy, 6, 6, skin);
        ell(hx - f * 1.5, hy - 3, 6, 4, hair);
        rect(Math.round(hx) - 4, Math.round(hy) - 3, 9, 1, shirt[3]);
        put(hx + f * 3, hy, K); put(hx + f * 3, hy + 1, K);
        put(hx + f * 1, hy - 1, hair[0]); put(hx + f * 4, hy - 1, hair[0]);
        put(hx + f * 4, hy + 3, "#7a2020"); put(hx + f * 3, hy + 3, "#7a2020");
      });
      part(() => {
        const ex = X + f * (10 + hand * 3), ey = y - 17 + hand;
        seg(X + f * 2, y - 17, ex, ey, 2.4, 2, skin);
        seg(ex, ey, ex + f * (3 + hand * 3), ey - 1, 2, 1.6, skin);
        ell(ex + f * (4 + hand * 3), ey - 1, 2.2, 2.4, skin);
      });
    };
    const ry = Math.round(59 - jump * 8);
    fighter(Math.round(18 - back * 3 + reach * 2), ry, 1, OR, SK1, reach, reach, ramp("140c14 2c1c24 48303a"));
    fighter(Math.round(52 - grab * 2), 55, -1, BL, SK2, grab, grab * 0.6, ramp("241008 442014 6a3820"));
    if (jump > 0.2) {
      for (let i = 0; i < 3; i++) { line(22 + i * 2, ry - 2 - i * 5, 26 + i * 2, ry - 2 - i * 5, "#ffffff"); }
    }
    if (t >= 16 && t < 28) sparkle(34, 30, t % 4 < 2 ? 3 : 2, "#ffd040");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kabaddi_raid_16bit;
}
]);
