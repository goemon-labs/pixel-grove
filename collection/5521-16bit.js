window.pixelBatch("5521-16bit",[
function(){
const charumera_16bit = (() => {
  // 屋台のチャルメラ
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

  const BRS = ramp("6a3808 a86414 dc9c24 ffd04c ffee90 fffad8");
  const WD = ramp("32140e 582416 843a1e ac582a d08444");
  const RD = ramp("6e0a22 b4142c ea3038 ff7460");
  function scene(t) {
    const bob = t % 12 < 6 ? 0 : 1;
    const P = (d, o = 0) => [8 + d * 0.67 - o * 0.63, 58 - d * 0.54 - o * 0.78 + bob];
    const band = (d, r, col) => {
      const [ax, ay] = P(d, r), [bx, by] = P(d, -r);
      line(ax, ay, bx, by, col);
    };
    part(() => {
      const [ax, ay] = P(0), [bx, by] = P(9);
      seg(ax, ay, bx, by, 1.3, 1.6, BRS);
      ell(P(4)[0], P(4)[1], 3, 3, BRS);
    });
    part(() => {
      const [ax, ay] = P(9), [bx, by] = P(37);
      seg(ax, ay, bx, by, 3, 4.6, WD);
    });
    for (const d of [12, 34]) part(() => { band(d, 4, BRS[3]); band(d + 1.2, 4, BRS[2]); }, WD[0]);
    for (let d = 16; d <= 30; d += 4.5) {
      const [x, y] = P(d);
      rect(Math.round(x), Math.round(y) - 1, 2, 2, "#1c0a0a"); put(x, y + 1, WD[4]);
    }
    part(() => {
      const q = [[37, 4.5], [43, 6], [48, 9], [53, 14]];
      const up = q.map(([d, r]) => P(d, r)), dn = q.map(([d, r]) => P(d, -r)).reverse();
      poly(up.concat(dn), (x, y) => {
        const o = -(x - 8) * 0.63 - (y - 58 - bob) * 0.78;
        const d = ((x - 8) * 0.78 - (y - 58 - bob) * 0.63) / 0.86;
        const r = 4.5 + Math.pow(Math.max(0, d - 37) / 16, 1.7) * 9.5;
        const u = o / r;
        return pick(BRS, 0.55 + u * 0.35 + (u > 0.25 && u < 0.55 ? 0.3 : 0));
      });
    });
    part(() => {
      const [mx, my] = P(53);
      for (let k = -14; k <= 14; k += 1) {
        const [x, y] = P(53, k);
        seg(mx, my, x, y, 1.5, 1.5, BRS[3]);
      }
      shape(mx - 13, my - 13, mx + 13, my + 13, (x, y) => {
        const o = -(x - mx) * 0.63 - (y - my) * 0.78, d = (x - mx) * 0.78 - (y - my) * 0.63;
        const e = Math.pow(o / 13, 2) + Math.pow(d / 4.2, 2);
        return e <= 1 ? (e > 0.66 ? BRS[4] : e > 0.45 ? BRS[2] : d > 0 ? BRS[1] : BRS[0]) : null;
      });
    });
    // 赤い房
    const [hx, hy] = P(21, -4);
    const sw = Math.round(3 * Math.sin(t * TAU / 24));
    part(() => {
      line(hx, hy, hx + sw * 0.5 + 2, hy + 5, RD[1]);
      const tx = hx + sw * 0.6 + 2, ty = hy + 6;
      ell(tx, ty, 2.8, 2.8, RD);
      poly([[tx - 2, ty + 2], [tx + 2, ty + 2], [tx + 5 + sw, ty + 9], [tx - 4 + sw, ty + 9]], (x) => RD[x % 2 === 0 ? 1 : x < tx + sw * 0.5 ? 3 : 2]);
      line(tx - 2, ty + 2, tx + 2, ty + 2, BRS[3]);
    });
    // 音符
    const note = (i, col) => {
      const k = ((t + i * 16) % 48) / 48;
      const x = Math.round([44, 58, 30][i] - k * [6, 2, 12][i]);
      const y = Math.round([13, 26, 22][i] - k * [6, 12, 10][i] + Math.sin(k * TAU * 2) * 1.5);
      part(() => {
        ell(x, y + 5, 2.5, 2, col[1]);
        rect(x + 1, y - 2, 2, 7, col[1]);
        rect(x + 3, y - 2, 2, 2, col[2]); rect(x + 4, y, 2, 2, col[2]);
        put(x - 1, y + 4, col[2]);
      });
    };
    note(0, ["", "#2c80d0", "#80d0ff"]);
    note(1, ["", "#d02c70", "#ff90bc"]);
    note(2, ["", "#2c9a50", "#88e880"]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return charumera_16bit;
},
function(){
const cork_bark_16bit = (() => {
  // はがしたコルク樹皮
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

  const BARK = ramp("32222a 4e3836 6c5248 8c7260 ac967c ccb89c");
  const INN = ramp("9c6434 c08a4c dcae6c f0cc8c fce6b4");
  const hash = (x, y) => ((x * 374761 + y * 668265) ^ (x * y * 2147)) >>> 3;
  function scene(t) {
    const peel = (1 - Math.cos(t * TAU / 48)) / 2;
    const rough = (base) => tint((x, y, c) => {
      const i = base.indexOf(c);
      if (i < 0) return null;
      const h = hash(x >> 1, y >> 1) % 7;
      return base[Math.max(0, Math.min(base.length - 1, i + (h === 0 ? -2 : h === 1 ? 1 : h === 2 ? -1 : 0)))];
    });
    // 外皮の筒
    part(() => {
      poly([[14, 17], [19, 14], [26, 16], [34, 13], [42, 15], [50, 12], [55, 16], [59, 24], [60, 34], [57, 43], [51, 47], [44, 45], [36, 49], [28, 47], [20, 51], [14, 50]],
        (x, y) => pick(BARK, 0.82 - (y - 13) / 46 - Math.max(0, x - 50) / 40));
      rough(BARK);
      for (const [x0, y0, n] of [[25, 20, 14], [36, 25, 18], [28, 33, 12], [45, 19, 16], [33, 39, 8], [50, 27, 12]]) {
        for (let k = 0; k < n; k++) {
          const x = x0 + Math.floor(k / 3) + (hash(k, x0) % 2), y = y0 + k;
          if (y < 45) { put(x, y, BARK[0]); put(x + 1, y, BARK[1]); put(x - 1, y, BARK[4]); }
        }
      }
    });
    // 切り口（厚みと内側）
    part(() => {
      ell(14, 33.5, 10, 18, BARK[2]);
      rough(BARK);
    });
    part(() => {
      ell(14.5, 33.5, 8, 15.5, INN[3]);
      tint((x, y, c) => (c === INN[3] && hash(x, y) % 6 === 0 ? INN[2] : null));
    }, BARK[1]);
    part(() => {
      ell(16, 33.5, 4.8, 11, INN[1]);
      ell(17.5, 34.5, 3.2, 9, "#6c3c24");
    }, INN[0]);
    // めくれる端
    const lx = 50 + peel * 8, ly = 6 + peel * -2;
    part(() => {
      poly([[38, 16], [44, 9 - peel * 3], [lx, ly], [lx + 5, ly + 3], [lx + 3, ly + 9], [51, 17], [46, 22]],
        (x, y) => pick(INN, 0.95 - (x - 40) / 55 - (y - 6) / 34));
      path([[43, 16], [47, 11], [lx + 1, ly + 3]], INN[1]);
    });
    part(() => { path([[38, 15], [44, 8 - peel * 3], [lx, ly - 1], [lx + 5, ly + 2], [lx + 4, ly + 8]], BARK[2]); path([[39, 15], [44, 9 - peel * 3], [lx, ly], [lx + 4, ly + 3], [lx + 3, ly + 8]], BARK[3]); });
    // 苔
    for (const [x, y] of [[29, 17], [30, 18], [31, 17], [52, 41], [53, 40], [54, 41], [40, 44], [41, 45]]) put(x, y, (x + y) % 2 ? "#8cac48" : "#5c8038");
    // こぼれる粉
    for (let i = 0; i < 12; i++) {
      const k = ((t * 2 + i * 8) % 48) / 48;
      const x = 24 + (i * 13) % 32 + Math.round(Math.sin(i + k * 5));
      const y = 50 + k * 11;
      glint(x, y, INN[i % 3 + 1]);
      if (i % 3 === 0) { glint(x + 1, y, INN[1]); glint(x, y + 1, INN[0]); }
    }
    part(() => {
      poly([[25, 63], [30, 60], [33, 61], [37, 63]], INN[1]);
      poly([[44, 63], [47, 61], [52, 63]], INN[1]);
      for (const [x, y] of [[29, 61], [31, 62], [33, 62], [47, 62], [28, 62]]) put(x, y, INN[3]);
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cork_bark_16bit;
},
function(){
const war_chariot_16bit = (() => {
  // 古代の二頭立て戦車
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

  const BAY = ramp("3c1810 662c18 944620 bc6830 e09450");
  const CRM = ramp("8a6c5c c0a488 e8d4b4 fff0d4 fffcf0");
  const GLD = ramp("7a4410 b8761a eaac2c ffd85a fff5b0");
  const RD = ramp("6e0f2a a31a30 d8303a f45a44");
  function scene(t) {
    const w = t * TAU / 12;
    const bob = Math.round(Math.sin(w));
    const horse = (ox, oy, coat, mane, ph) => {
      const leg = (hx, hy, p, front, col) => {
        const sw = Math.sin(w + p);
        const lift = Math.max(0, Math.cos(w + p));
        const kx = hx + sw * 4 + (front ? 1 : -1), ky = hy + 7 - lift * 2;
        const fx = kx + sw * 2.5 - (front ? lift * 3 : lift * 1), fy = ky + 7 - lift * 3;
        seg(hx, hy, kx, ky, 2.6, 1.5, col);
        seg(kx, ky, fx, fy, 1.4, 1.2, col);
        rect(Math.round(fx) - 1, Math.round(fy), 4, 2, "#2c1c24");
      };
      part(() => { leg(ox + 2, oy + 3, ph + 1.3, false, coat[1]); leg(ox + 16, oy + 3, ph + 4.2, true, coat[1]); });
      // 尾
      part(() => {
        const j = Math.sin(w + ph) * 2;
        seg(ox, oy - 2, ox - 6, oy + j, 2, 3, mane);
        seg(ox - 6, oy + j, ox - 9, oy + 7 + j, 3, 1, mane);
      });
      part(() => {
        ell(ox + 9, oy, 11, 7, coat);
        seg(ox + 15, oy - 2, ox + 20, oy - 13, 5, 3.2, coat);
      });
      part(() => { leg(ox + 4, oy + 3, ph + 0.4, false, coat); leg(ox + 17, oy + 3, ph + 3.3, true, coat); });
      part(() => {
        ell(ox + 21, oy - 15, 4.5, 4.5, coat);
        seg(ox + 22, oy - 14, ox + 27, oy - 9, 3.6, 2.2, coat);
        poly([[ox + 18, oy - 17], [ox + 19, oy - 23], [ox + 22, oy - 18]], coat[2]);
        rect(ox + 22, oy - 16, 2, 2, K); put(ox + 22, oy - 16, WH);
        put(ox + 27, oy - 9, K);
        line(ox + 23, oy - 12, ox + 26, oy - 14, GLD[2]); line(ox + 20, oy - 19, ox + 23, oy - 12, GLD[2]);
      });
      part(() => {
        for (let i = 0; i < 5; i++) {
          const x = ox + 19 - i * 1.9, y = oy - 18 + i * 3;
          const j = Math.sin(w + i + ph) * 1.5;
          seg(x, y, x - 3, y - 1 + j, 1.4, 0.7, mane);
        }
        line(ox + 17, oy - 3, ox + 20, oy - 12, RD[2]); line(ox + 16, oy - 3, ox + 19, oy - 12, RD[1]);
      });
    };
    horse(31, 29 - bob, BAY, ramp("180c10 2c1418 4a2420"), 2);
    horse(32, 44 + bob, CRM, ramp("6c4428 a87840 e4b868"), 0);
    // ながえ
    part(() => { seg(22, 46, 46, 42 + bob, 1.3, 1.3, GLD); });
    // 車体
    part(() => {
      poly([[4, 27], [8, 26], [12, 31], [17, 29], [21, 24], [24, 27], [23, 46], [6, 46], [3, 36]], (x, y) => pick(RD, 0.8 - (x - 4) / 28 - (y - 26) / 70));
      path([[4, 27], [8, 26], [12, 31], [17, 29], [21, 24]], GLD[3]);
      path([[4, 28], [8, 27], [12, 32], [17, 30], [21, 25]], GLD[2]);
      line(22, 26, 22, 45, GLD[2]); line(23, 27, 23, 45, GLD[1]);
      rect(6, 43, 18, 3, GLD[2]); rect(6, 43, 18, 1, GLD[3]);
      ell(15, 36, 3.5, 3.5, GLD);
    });
    // 車輪
    const cx = 15, cy = 49, rot = t * TAU / 48;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = rot + k * TAU / 8;
        seg(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 1, 1, GLD[2]);
      }
      shape(cx - 13, cy - 13, cx + 13, cy + 13, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 12.4 || d < 9) return null;
        if (d > 11) return "#4a2414";
        return (x - cx) + (y - cy) < 0 ? GLD[3] : GLD[1];
      });
      ell(cx, cy, 3.5, 3.5, GLD);
      put(cx, cy, RD[2]);
    });
    // 砂煙
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24;
      const x = 8 - k * 3, y = 59 - k * 6, r = 2 + Math.sin(k * Math.PI) * 2;
      part(() => ell(x, y, r, r * 0.8, ramp("b89868 dcc090 f4e0b4 fff4d8")), "#8a6c48");
    }
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 4) % 24;
      glint(56 - k * 2, 61 - (i % 3), "#d8bc8c");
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
return war_chariot_16bit;
},
function(){
const ziggurat_16bit = (() => {
  // 階段状の聖塔ジッグラト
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

  const BR = ramp("5a3020 844828 ac6834 d08c48 e8b068 f8d494");
  const BLU = ramp("14286c 2048a8 3070dc 58a4f8 a8dcff");
  const FIRE = ["#c8301c", "#ff7a18", "#ffc028", "#fff0a0"];
  function scene(t) {
    const tier = (x0, x1, top, bot) => part(() => {
      for (let y = top; y <= bot; y++) {
        const in_ = Math.round((bot - y) * 0.18);
        for (let x = x0 + in_; x <= x1 - in_; x++) {
          const row = Math.floor((y - top) / 3);
          const joint = (y - top) % 3 === 2 || (x + row * 3) % 7 === 0;
          let k = x > x1 - 10 ? 1 : 3;
          if ((x + row * 3) % 14 > 7 && !joint) k += (row % 2 ? 1 : 0);
          if (joint) k -= 1;
          if (y - top < 3) k = x > x1 - 10 ? 3 : y === top ? 5 : 4;
          if (y - top === 3) k = 1;
          put(x, y, BR[k]);
        }
      }
      for (let x = x0 + 5; x < x1 - 4; x += 7) {
        if (x > 26 && x < 42) continue;
        rect(x, top + 6, 2, bot - top - 6, BR[1]);
        rect(x + 2, top + 6, 1, bot - top - 6, BR[4]);
      }
    });
    tier(5, 62, 45, 61);
    tier(11, 56, 34, 45);
    tier(18, 49, 24, 34);
    // 階段
    part(() => {
      for (let y = 24; y <= 62; y++) {
        const hw = 4 + Math.round((y - 24) * 0.14);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const edge = x === 34 - hw || x === 34 + hw || x === 33 - hw + 1 || x === 34 + hw - 1;
          put(x, y, edge ? (x < 34 ? BR[4] : BR[1]) : (y % 3 === 0 ? BR[5] : y % 3 === 1 ? BR[3] : BR[1]));
        }
      }
    });
    // 青い社
    part(() => {
      rect(25, 13, 19, 12, BLU[2]);
      rect(25, 13, 4, 12, BLU[3]); rect(39, 13, 5, 12, BLU[1]);
      for (let y = 16; y < 24; y += 3) for (let x = 26; x < 43; x += 4) put(x, y, BLU[4]);
      poly([[31, 25], [31, 19], [34, 17], [37, 19], [38, 25]], "#1c1030");
      rect(33, 22, 3, 3, "#ffc028"); put(34, 21, "#fff0a0");
    });
    part(() => {
      rect(23, 10, 23, 3, BLU[1]); rect(23, 10, 23, 1, BLU[4]);
      rect(23, 12, 23, 1, "#ffd048");
      for (let x = 24; x < 45; x += 4) rect(x, 8, 2, 2, BLU[2]);
      ell(34, 7, 3, 3, ramp("8a5412 eaac2c ffd85a fff5b0"));
    });
    // 松明
    for (const [x, ph] of [[20, 0], [48, 2]]) {
      part(() => { rect(x - 1, 19, 2, 8, "#5a2c18"); rect(x - 2, 18, 4, 2, "#eaac2c"); });
      const f = (Math.floor(t / 3) + ph) % 4;
      const h = [8, 10, 7, 9][f], lean = [0, 1, 0, -1][f];
      part(() => {
        poly([[x - 3, 15], [x + lean, 17 - h], [x + 3, 15], [x + 1, 17], [x - 1, 17]], FIRE[1]);
        poly([[x - 2, 15], [x + lean * 0.5, 19 - h], [x + 2, 15], [x, 17]], FIRE[2]);
        rect(x - 1, 14, 2, 3, FIRE[3]);
      }, FIRE[0]);
      glint(x + ((t + ph * 3) % 7) - 3, 7 - (t % 6) / 2 + 2, FIRE[2]);
    }
    // 階段を上がる光
    const y = 60 - (t % 24) * 1.4;
    sparkle(34, y, 1, "#ffe070");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ziggurat_16bit;
},
function(){
const suction_hook_16bit = (() => {
  // 貼りつく吸盤フック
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

  const GLS = ramp("4c80b8 74acd8 9cd0ec c4ecfc eefcff");
  const SIL = ramp("4c5470 7c86a4 b0bcd4 e0e8f4 ffffff");
  const RD = ramp("5e0a22 92102a c81c30 ea3a3a ff7a5c");
  const GLD = ramp("8a5412 cf8d1e ffc43a ffe878");
  function scene(t) {
    const press = t < 4 ? t / 4 : t < 10 ? 1 : t < 14 ? (14 - t) / 4 : 0;
    const sw = t < 8 ? 0 : Math.sin((t - 8) * TAU / 20) * 0.22 * (1 - (t - 8) / 40);
    const rx = 15 + press * 2, ry = 15 + press * 2;
    const cy = 21;
    part(() => {
      ell(34, cy, rx, ry, GLS[2]);
      tint((x, y) => {
        const d = Math.hypot((x - 34) / rx, (y - cy) / ry);
        if (d > 0.84) return (x - 34) + (y - cy) < 0 ? GLS[4] : GLS[1];
        if (d > 0.72) return (x - 34) + (y - cy) < 0 ? GLS[1] : GLS[3];
        return pick(GLS, 0.5 + ((x - 34) + (y - cy)) / 60);
      });
    });
    part(() => { ell(34, cy, 7, 7, GLS); }, GLS[0]);
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * (1.05 + k * 0.025);
      glint(34 + Math.cos(a) * (rx - 4), cy + Math.sin(a) * (ry - 4), WH);
    }
    glint(43, 29, WH); glint(44, 28, WH); glint(29, 12, WH);
    // かぎ
    part(() => {
      ell(34, cy, 3.6, 3.6, SIL);
      seg(34, cy + 1, 34, 33, 2, 2, SIL);
      seg(34, 33, 37, 37, 2, 2, SIL);
      seg(37, 37, 42, 37, 2, 2, SIL);
      seg(42, 37, 45, 33, 2, 2, SIL);
      seg(45, 33, 44, 29, 2, 1.4, SIL);
    });
    glint(33, cy - 1, WH);
    // 巾着
    const hx = 37, hy = 38;
    const R = (dx, dy) => [hx + dx * Math.cos(sw) - dy * Math.sin(sw), hy + dx * Math.sin(sw) + dy * Math.cos(sw)];
    part(() => {
      const a = R(0, 0), b = R(-6, 10), c = R(6, 10);
      line(a[0], a[1], b[0], b[1], GLD[2]); line(a[0], a[1], c[0], c[1], GLD[2]);
    });
    part(() => {
      const c = R(0, 18);
      poly([R(-7, 6), R(-3, 8), R(0, 6), R(3, 8), R(7, 6), R(5, 12), R(-5, 12)], (x) => (x < c[0] ? RD[3] : RD[2]));
      ell(c[0], c[1], 12, 8.5, RD);
    });
    part(() => {
      const a = R(-6, 11), b = R(6, 11);
      seg(a[0], a[1], b[0], b[1], 1.4, 1.4, GLD);
      const k = R(1, 12);
      ell(k[0], k[1], 2, 2, GLD);
      line(k[0], k[1], k[0] - 2, k[1] + 5, GLD[2]); line(k[0] + 1, k[1], k[0] + 3, k[1] + 4, GLD[1]);
    });
    const m = R(0, 20);
    for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [0, 0]]) { glint(m[0] + dx, m[1] + dy, "#ffe878"); glint(m[0] + dx / 2, m[1] + dy / 2, "#ffc43a"); }
    // 波紋
    if (t >= 4 && t < 20) {
      const k = (t - 4) / 16;
      const r = 18 + k * 9;
      for (let i = 0; i < 80; i++) {
        const a = i * TAU / 80;
        if (Math.abs(Math.sin(a * 4)) < 0.35) continue;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (x >= 3 && x <= 64 && y >= 3 && y <= 62) glint(x, y, k < 0.5 ? "#5ca8e8" : "#a8dcff");
      }
    }
    if (t >= 24) sparkle(13, 12, t % 12 < 6 ? 2 : 1, "#9cd4ff");
    if (t >= 24) sparkle(54, 36, t % 12 < 6 ? 1 : 2, "#9cd4ff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suction_hook_16bit;
},
function(){
const angel_halo_16bit = (() => {
  const S = 70, O = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#8a4f14", b: "#c9841c", c: "#f4b52e", d: "#ffe066", e: "#fff8c4",
    s: "#8d9ac4", t: "#c9d6f2", u: "#f4f8ff", W: "#ffffff"
  };
  function halo(cx, cy, rx, ry, tilt, th, glow) {
    const co = Math.cos(tilt), si = Math.sin(tilt);
    area(cx - rx - 1, cy - rx - 1, cx + rx + 1, cy + rx + 1, (x, y) => {
      const u = (x - cx) * co + (y - cy) * si, v = (y - cy) * co - (x - cx) * si;
      if ((u / rx) ** 2 + (v / ry) ** 2 > 1) return null;
      const ix = rx - th, iy = Math.max(1, ry - th * 0.8);
      if ((u / ix) ** 2 + (v / iy) ** 2 < 1) return null;
      const a = Math.atan2(v / ry, u / rx);
      const hi = Math.cos(a - glow);
      if (hi > 0.93) return "e";
      if (hi > 0.7) return "d";
      if (v < 0) return u > rx * 0.5 ? "a" : "b";
      return (u / rx) ** 2 + ((v - 1.4) / ry) ** 2 > 1 ? "b" : "c";
    });
  }
  function feather(x, y, a) {
    const co = Math.cos(a), si = Math.sin(a);
    const at = (u, v) => [x + u * co - v * si, y + u * si + v * co];
    poly([at(-4, 0), at(-2, -2.8), at(2, -2.8), at(6, -0.6), at(3, 1.8), at(1, 1), at(-1, 2.4)], "u");
    const [a0, a1] = at(-6, 0.6), [b0, b1] = at(3, -0.4);
    line(a0, a1, b0, b1, "s");
    const [c0, c1] = at(-2, 1.4), [d0, d1] = at(2, 0.8);
    line(c0, c1, d0, d1, "t");
  }
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph) * 3;
    part(() => halo(34, 13 + Math.sin(ph + 2) * 2, 12, 4.5, -0.3 * Math.cos(ph), 2.6, -ph * 2));
    part(() => halo(34, 34 + bob, 25, 10.5 + Math.cos(ph) * 2.5, 0.22 * Math.sin(ph), 5, ph * 2));
    part(() => halo(33, 53 - Math.sin(ph + 1) * 2, 15, 5.5, 0.3 * Math.sin(ph + 1.5), 3, ph * 2 + 2));
    const fs = [[13, 0, 0.3], [53, 24, 2.6], [49, 38, 0.9]];
    for (const [x0, off, a0] of fs) {
      const t = ((f + off) % N) / N;
      const x = x0 + Math.sin(t * TAU * 2) * 3, y = 9 + t * 48;
      part(() => feather(x, y, a0 + Math.sin(t * TAU * 2) * 0.6));
    }
    const sp = [[10, 30, 0], [57, 16, 9], [20, 7, 18], [57, 50, 27], [11, 52, 36], [48, 7, 42], [34, 34, 5], [23, 62, 30]];
    for (const [x, y, off] of sp) {
      const k = (f + off) % 16;
      const py = y + Math.floor(((f + off) % 16) / 4);
      if (k < 4) spark(x, py, 1, "d", "W");
      else if (k < 8) spark(x, py, 2, "c", "e");
      else if (k < 11) dot(x, py, "d");
    }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return angel_halo_16bit;
},
function(){
const earthstar_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#4a2a24", b: "#77442c", c: "#a86a3a", d: "#cf9556", e: "#e9bd7e", h: "#fbe0ac",
    m: "#8a6a55", n: "#b4957a", o: "#d8bfa0", p: "#efdfc4", q: "#fff5e2",
    s: "#6b3f22", t: "#a0692f", u: "#c99a55", g: "#3f6b34", i: "#65974a"
  };
  function arm(ang, lift) {
    const cx = 34, cy = 48;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const up = sa < -0.3 ? 7 : 0;
    const mx = cx + ca * 19, my = cy + sa * 9 - 5 - lift - up;
    const tx = cx + ca * 28, ty = cy + sa * 14 + 1 - lift - up;
    const nx = -sa * 7, ny = ca * 5;
    part(() => {
      poly([[cx + nx, cy + ny], [mx + nx * 0.7, my + ny * 0.7], [tx, ty], [mx - nx * 0.7, my - ny * 0.7], [cx - nx, cy - ny]], sa < -0.3 ? "c" : "d");
      seg(cx, cy - 1, mx, my, 2.8, 2.2, sa < -0.3 ? "d" : "e");
      seg(mx, my, tx - ca * 3, ty - 2, 2, 0.8, sa < -0.3 ? "d" : "e");
      line(cx + ca * 9, cy + sa * 4 - 3, mx, my - 1, "h");
      seg(mx + ca * 3, my + 3, tx, ty, 2, 0.8, "b");
      line(cx + ca * 9 + nx * 0.3, cy + sa * 4 + ny * 0.3, mx + nx * 0.3, my + ny * 0.3 + 1, "b");
    });
  }
  function scene(f) {
    const t = (f + 13) % 24;
    const sq = t >= 18 ? (t - 17) / 6 : t < 4 ? -(4 - t) / 4 : 0;
    const lift = sq > 0 ? sq : 0;
    for (const a of [-2.55, -0.59]) arm(a, lift);
    const rx = 15 + sq * 1.6, ry = 14.5 - sq * 1.6, cy = 50 - ry;
    part(() => {
      ell(34, cy, rx, ry, "mnoppq");
      for (const [x, y] of [[26, 2], [29, 8], [41, -3], [44, 5], [36, 9], [25, -4], [33, -1]]) {
        put(x, cy + y, "n"); put(x + 1, cy + y, "o");
      }
    });
    const top = cy - ry;
    part(() => {
      poly([[29, top + 3], [31, top - 1], [33, top], [34, top - 2], [36, top], [38, top - 1], [39, top + 3], [34, top + 5]], "o");
      ell(34, top + 1.5, 2.6, 1.6, "s");
    });
    for (const a of [3.12, 0.02, 2.2, 0.94]) arm(a, lift * 0.5);
    part(() => { seg(7, 60, 9, 55, 1, 0.6, "g"); seg(8, 60, 12, 57, 1, 0.6, "i"); });
    part(() => { seg(61, 60, 59, 55, 1, 0.6, "i"); seg(60, 60, 56, 58, 1, 0.6, "g"); });
    const k = (f + 13) % 24;
    const q = k / 24;
    const spread = [[-1, 0], [-0.5, -0.6], [0, -1], [0.55, -0.7], [1, -0.1], [-0.2, -0.45], [0.3, -0.4]];
    spread.forEach(([dx, dy], i) => {
      const r = 3 + q * 15;
      const x = 34 + dx * r + Math.sin(q * 7 + i) * 1.5, y = top - 2 + dy * r * 0.8 + q * q * 8;
      if (q < 0.45) ell(x, y, 3 - q * 3 + (i % 2), 2.6 - q * 2.5 + (i % 2), "stu");
      else if (q < 0.85 || i % 2) { dot(x, y, "t"); dot(x + 1, y, "u"); if (q < 0.65) dot(x, y + 1, "s"); }
    });
    if (k >= 20) { spark(34, top - 5, 1, "u", "q"); }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return earthstar_16bit;
},
function(){
const dialog_choices_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#1d2350", b: "#2f3a78", c: "#4a5aa8", d: "#7d93d8", e: "#b9c8f4",
    m: "#9a5a10", n: "#d8901c", o: "#ffc83c", p: "#ffe878", q: "#fff8c8",
    s: "#8f98bc", t: "#d4daf0", u: "#f6f8ff", W: "#ffffff", r: "#e6495c"
  };
  function scene(f) {
    const sel = [0, 1, 2, 1][Math.floor(f / 12) % 4];
    const k = f % 12;
    part(() => {
      rect(11, 6, 46, 18, "u");
      rect(9, 8, 50, 14, "u");
      rect(11, 22, 46, 2, "t");
      rect(9, 20, 50, 2, "t");
      poly([[16, 23], [27, 23], [17, 30]], "t");
      rect(12, 7, 30, 1, "W");
      rect(14, 11, 6, 2, "c"); rect(22, 11, 12, 2, "s"); rect(36, 11, 8, 2, "s");
      rect(14, 16, 10, 2, "s"); rect(26, 16, 5, 2, "s");
      for (let i = 0; i < 3; i++) {
        const up = (Math.floor(f / 4) % 4) === i ? 1 : 0;
        rect(41 + i * 5, 17 - up, 2, 2, up ? "r" : "b");
      }
    });
    for (let i = 0; i < 3; i++) {
      const on = i === sel;
      const x = on ? 17 : 19, y = 29 + i * 11, w = on ? 45 : 41;
      part(() => {
        rect(x + 1, y, w - 2, 9, on ? "n" : "a");
        rect(x, y + 1, w, 7, on ? "n" : "a");
        rect(x + 1, y + 1, w - 2, 7, on ? "p" : "c");
        rect(x + 2, y + 2, w - 4, 5, on ? "o" : "b");
        rect(x + 2, y + 2, w - 4, 1, on ? "p" : "a");
        if (on) {
          const gx = x + 4 + k * 4;
          for (let j = 0; j < 5; j++) {
            for (let m = 0; m < 4; m++) {
              const sx = gx - j + m;
              if (sx > x + 1 && sx < x + w - 2) put(sx, y + 2 + j, m < 2 ? "q" : "p");
            }
          }
        }
        const ic = on ? "m" : "e";
        if (i === 0) { rect(x + 6, y + 3, 3, 3, ic); put(x + 7, y + 2, ic); put(x + 7, y + 6, ic); }
        if (i === 1) { rect(x + 5, y + 3, 5, 3, ic); }
        if (i === 2) { rect(x + 6, y + 2, 3, 5, ic); rect(x + 5, y + 3, 5, 1, ic); }
        rect(x + 13, y + 4, [15, 20, 11][i], 2, on ? "m" : "d");
        rect(x + 13 + [17, 22, 13][i], y + 4, [8, 5, 10][i], 2, on ? "m" : "d");
      });
    }
    const py = 33 + sel * 11;
    const px = 6 + [0, 1, 2, 2, 1, 0][Math.floor(f / 2) % 6];
    part(() => {
      poly([[px, py - 5], [px + 9, py], [px, py + 5]], "o");
      line(px + 1, py - 3, px + 5, py - 1, "q");
      line(px + 1, py + 3, px + 6, py + 1, "n");
    });
    if (k < 6) {
      spark(61, 29 + sel * 11, k < 3 ? 1 : 2, "p", "W");
    }
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dialog_choices_16bit;
},
function(){
const khopesh_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#5a3414", b: "#8c551d", c: "#bd7e2a", d: "#e0a943", e: "#f6d477", h: "#fff3bc", W: "#ffffff",
    l: "#3a2030", m: "#6c3540", n: "#a3554c", o: "#ffcf3d", t: "#2f8a80", u: "#6fd0bd"
  };
  const path = [[27, 41], [23.5, 34], [23, 26], [25.5, 19], [31, 14], [38, 11], [46, 12], [52, 16], [56, 22]];
  const wid = [3, 3.5, 4.4, 5, 5.4, 5, 4.1, 2.7, 0.7];
  function at(s) {
    const i = Math.min(path.length - 2, Math.floor(s)), k = s - i;
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k,
      wid[i] + (wid[i + 1] - wid[i]) * k];
  }
  function scene(f) {
    const bob = Math.round(Math.sin(f * TAU / N));
    part(() => {
      for (let s = 0; s <= 8; s += 0.2) {
        const [x, y, w] = at(s);
        seg(x, y + bob, x, y + bob, w, w, "e");
      }
      for (let s = 0; s <= 7.6; s += 0.2) {
        const [x, y, w] = at(s);
        seg(x + 1, y + 1 + bob, x + 1, y + 1 + bob, w * 0.72, w * 0.72, "c");
      }
      for (let s = 0.3; s <= 6.6; s += 0.2) {
        const [x, y, w] = at(s);
        put(x + 1, y + 1 + bob, "b");
        put(x + w * 0.45 + 1, y + w * 0.45 + 1 + bob, "d");
      }
    });
    part(() => {
      seg(21, 49 + bob, 27, 40 + bob, 2.6, 2.6, "c");
      line(20, 48 + bob, 26, 39 + bob, "e");
      line(22, 50 + bob, 28, 41 + bob, "b");
    });
    part(() => {
      seg(14, 56 + bob, 20, 50 + bob, 3.3, 3.3, "m");
      for (let i = 0; i < 3; i++) line(12 + i * 2.6, 53 - i * 2.9 + bob, 17 + i * 2.6, 58 - i * 2.9 + bob, "l");
      line(12, 54 + bob, 18, 47 + bob, "n");
    });
    part(() => { seg(17, 47 + bob, 25, 53 + bob, 1.8, 1.8, "d"); put(18, 47 + bob, "h"); ell(21, 50 + bob, 2, 2, "tu"); });
    part(() => ell(13, 57 + bob, 4.2, 3.6, "bcdeh"));
    const t = f % 24;
    if (t < 18) {
      const s = t / 17 * 7.8;
      for (let k = 0; k < 6; k++) {
        const sk = s - k * 0.25;
        if (sk < 0) continue;
        const [x, y, w] = at(sk);
        dot(x - w * 0.45, y - w * 0.45 + bob, k < 2 ? "W" : k < 4 ? "h" : "o");
        if (k < 3) dot(x - w * 0.45 + 1, y - w * 0.45 + bob, "h");
      }
      const [hx, hy] = at(s);
      spark(hx - 2, hy - 2 + bob, 1, "h", "W");
    } else {
      const r = t - 17;
      if (r < 4) spark(55, 23 + bob, 1 + (r > 1 ? 2 : r), "o", "W");
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.3;
        const x = 54 + Math.cos(a) * r, y = 24 + Math.sin(a) * r;
        if (x < 66) { dot(x, y, i % 2 ? "o" : "h"); }
      }
    }
    if (f % 16 < 6) spark(46, 33, f % 16 < 3 ? 1 : 2, "o", "h");
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return khopesh_16bit;
},
function(){
const apple_peeler_16bit = (() => {
  const S = 68, O = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  const post = [];
  let lay = g;
  const PAL = {
    K: "#251728", a: "#2e3346", b: "#4a5268", c: "#6d778e", d: "#9aa5b8", e: "#cbd4e0",
    r: "#8e1424", s: "#c4222f", t: "#e8413a", u: "#ff7a5c", q: "#ffc0a0",
    f: "#d9a84e", g: "#f3d27e", h: "#fde9ac", i: "#fff7d6",
    w: "#6b3b22", x: "#9c5c30", y: "#c98945", W: "#ffffff"
  };
  function scene(f) {
    const ph = f * TAU / N;
    part(() => { box(5, 57, 58, 6, "wxy"); line(12, 60, 26, 60, "w"); line(40, 59, 52, 59, "w"); });
    part(() => {
      poly([[13, 57], [17, 48], [31, 48], [36, 57]], "b");
      line(17, 49, 30, 49, "d");
      line(15, 55, 19, 49, "c");
      rect(14, 55, 21, 2, "a");
    });
    part(() => { cyl(20, 30, 7, 19, "abcde"); });
    const ax = 44, ay = 26;
    part(() => { rect(24, 24, 14, 4, "c"); rect(24, 24, 14, 1, "e"); rect(24, 27, 14, 1, "a"); });
    part(() => {
      const a0 = ph * 2;
      area(12, 15, 36, 39, (x, y) => {
        const dx = x - 23, dy = y - 27, d = Math.hypot(dx, dy);
        const tooth = Math.cos((Math.atan2(dy, dx) - a0) * 8) > 0 ? 11 : 8.6;
        if (d > tooth) return null;
        if (d < 2.2) return "a";
        if (d > 4 && d < 6.6 && Math.cos((Math.atan2(dy, dx) - a0) * 4) > 0.2) return "a";
        return dx + dy < -5 ? "e" : dx + dy < 4 ? "d" : "c";
      });
    });
    const hx = 23 + Math.cos(ph * 2) * 10, hy = 27 + Math.sin(ph * 2) * 10;
    part(() => { seg(23, 27, hx, hy, 1.6, 1.6, "d"); ell(23, 27, 2.4, 2.4, "bcde"); });
    part(() => { seg(hx - 6, hy, hx - 1, hy, 2.6, 2.6, "x"); line(hx - 7, hy - 1, hx - 1, hy - 1, "y"); ell(hx, hy, 1.6, 1.6, "cde"); });
    part(() => {
      ell(ax, ay, 14, 13.5, "fgghhi");
      const off = (f * 2) % 12;
      area(ax - 14, ay - 14, ax + 14, ay + 14, (x, y) => {
        const nx = (x - ax) / 14, ny = (y - ay) / 13.5, d = nx * nx + ny * ny;
        if (d > 1) return null;
        const lon = Math.asin(Math.max(-1, Math.min(1, ny))) * 9;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        const red = v > 0.82 ? "u" : v > 0.45 ? "t" : v > 0.05 ? "s" : "r";
        if (x < ax - 1 + Math.sin((y + off) * TAU / 12) * 2) return red;
        return (((x + lon - off) % 12) + 12) % 12 < 1.4 ? "f" : null;
      });
      put(ax - 7, ay - 7, "q"); put(ax - 6, ay - 8, "q"); put(ax - 8, ay - 6, "q");
    });
    part(() => { seg(ax + 13, ay, ax + 17, ay, 1.2, 1.2, "c"); });
    part(() => { seg(30, 52, 40, 47, 1.8, 1.8, "c"); seg(40, 47, 46, 41, 1.6, 1.6, "d"); });
    part(() => { poly([[41, 39], [53, 37], [52, 41], [43, 43]], "d"); line(42, 39, 52, 37, "W"); });
    part(() => {
      let px = 51, py = 39;
      for (let i = 1; i <= 24; i++) {
        const k = i / 24;
        const a = k * TAU * 2.6 - ph * 4;
        const nx = 51 + Math.sin(a) * 6 * Math.min(1, k * 2.5) - k * 2, ny = 39 + k * 17 + Math.cos(a) * 1.8 * k;
        const front = Math.cos(a) > 0;
        seg(px, py, nx, ny, 1.5, 1.5, front ? "t" : "r");
        if (front) put(nx, ny - 1, "u");
        else put(nx, ny, "g");
        px = nx; py = ny;
      }
    });
    if (f % 12 < 5) spark(49, 35, f % 12 < 2 ? 1 : 2, "e", "W");
  }

  function put(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) lay[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) {
      for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
    }
  }
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[1]);
    rect(x, y, w, 1, r[2]);
    rect(x, y, 1, h, r[2]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const v = Math.max(0, 1 - Math.abs(u - 0.32) * 1.5);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < Math.round(h); j++) put(x + i, y + j, c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (r.length === 1) return r;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function part(draw) {
    tmp.fill("");
    lay = tmp;
    draw();
    lay = g;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) g[i] = tmp[i];
      else if (g[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = "K";
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x) + O, Math.round(y) + O, c]);
  }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, "K");
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) set(y * S + x, c);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    lay = g;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return apple_peeler_16bit;
}
]);
