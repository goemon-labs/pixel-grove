window.pixelBatch("4591-16bit",[
function(){
const puppy_ears_16bit = (() => {
  // しょんぼり垂れ犬耳
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    // しゅん(0) → ぴょこん(1) → 戻る
    let u;
    if (t < 16) u = 0.12 - 0.12 * Math.sin(t / 16 * Math.PI);
    else if (t < 22) u = 0.12 + (t - 16) / 6 * 1.03;
    else if (t < 32) u = 1 + 0.15 * Math.cos((t - 22) * 1.3) * (1 - (t - 22) / 10);
    else u = 1 - (t - 32) / 16 * 0.88;
    const fur = ["#6a3418", "#8c4a22", "#b06a30", "#cc8a44", "#e4ac64"];
    const rise = Math.round(u * 2) - (t < 16 ? -1 : 0);
    // カチューシャ
    part(() => {
      for (let a = 0; a <= 60; a++) {
        const an = Math.PI + a * Math.PI / 60;
        ell(34 + Math.cos(an) * 19, 34 + Math.sin(an) * 19, 2.8, 2.8, "#e86a80");
      }
      for (let a = 8; a <= 52; a += 2) { const an = Math.PI + a * Math.PI / 60; dot(34 + Math.cos(an) * 20, 34 + Math.sin(an) * 20, "#ffb4c0"); }
    });
    const ear = s => {
      const ang = 0.02 + u * 0.25;
      const px = 34 + s * 11, py = 23 - rise;
      xf(-s * ang, px, py, 0, 0);
      const drop = (1 - u) * 3;
      part(() => {
        ell(px + s * 1, py + 6, 8, 9, fur);
        ell(px + s * 2, py + 17 + drop, 8, 13.5, fur);
        for (let k = 0; k < 6; k++) ell(px + s * 2 + (k - 2.5) * 2.6, py + 28 + drop - Math.abs(k - 2.5) * 1.4, 2.4, 3.4, k < 3 ? "#8c4a22" : "#6a3418");
        for (let k = 0; k < 4; k++) ell(px + s * 2 + s * 7, py + 10 + k * 5 + drop, 2.2, 3, s < 0 ? "#b06a30" : "#8c4a22");
      });
      part(() => {
        ell(px + s * 1, py + 18 + drop, 4, 9.5, ["#c87868", "#e89c88", "#f8bca8"]);
      }, "#8c4a22");
      for (let k = 0; k < 4; k++) {
        line(px + s * 5, py + 8 + k * 5, px + s * 7, py + 12 + k * 6, "#e4ac64");
        line(px - s * 3, py + 12 + k * 5, px - s * 4, py + 15 + k * 5, "#6a3418");
      }
      line(px - 3, py + 2, px + 2, py, "#e4ac64");
      xf(0, 0, 0, 0, 0);
      part(() => { ell(px, py + 1, 4, 3.2, ["#c83c60", "#e86a80", "#ff9cac"]); });
    };
    ear(-1); ear(1);
    // 気持ちのマーク
    if (t >= 20 && t < 32) {
      const k = Math.floor((t - 20) / 3);
      spark(30, 34 - k, 2, "#ffb020", "#fff4a0");
      spark(39, 38 - k, 1, "#ffb020", "#fff4a0");
      line(34, 25 - k, 34, 29 - k, "#ff7030"); line(29, 26 - k, 31, 29 - k, "#ff7030"); line(39, 26 - k, 37, 29 - k, "#ff7030");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return puppy_ears_16bit;
},
function(){
const hedge_maze_16bit = (() => {
  // 生け垣の巨大迷路
  const S = 68;
  const PAD = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const map = [
      "#############",
      "#.....#.....#",
      "#.###.#.###.#",
      "#.#.......#.#",
      "#.#.##.##.#.#",
      "#...#...#...#",
      "###.#...#.###",
      "#...#...#...#",
      "#.#.#####.#.#",
      "#.#.......#.#",
      "#.####.####.#",
      "#...........#",
      "######.######"
    ];
    const W = (i, j) => j >= 0 && j < 13 && i >= 0 && i < 13 && map[j][i] === "#";
    const X = i => 8 + i * 4, Y = j => 9 + j * 4;
    // 芝の土台
    part(() => {
      rect(6, 7, 56, 56, "#e8cc8c");
      rect(6, 63, 56, 2, "#a87c48");
      for (let k = 0; k < 90; k++) dot(9 + (k * 29) % 50, 10 + (k * 17) % 50, k % 2 ? "#f8e4ac" : "#d0ac70");
    });
    // 生け垣
    part(() => {
      for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) {
        if (!W(i, j)) continue;
        const x = X(i), y = Y(j) - 3;
        rect(x, y, 4, 4, "#5cb048");
        if (!W(i, j - 1)) rect(x, y, 4, 1, "#a8e468");
        if (!W(i - 1, j)) rect(x, y, 1, 4, "#88d058");
        if (!W(i + 1, j)) rect(x + 3, y, 1, 4, "#3c8c40");
        if ((i * 3 + j) % 4 === 0) { dot(x + 1, y + 2, "#3c8c40"); dot(x + 2, y + 1, "#a8e468"); }
        if ((i + j * 5) % 7 === 0) dot(x + 2, y + 2, "#88d058");
        if (!W(i, j + 1)) {
          rect(x, y + 4, 4, 3, "#2c6c38");
          dot(x + ((i + j) % 3), y + 5, "#4c9444"); dot(x + 2, y + 6, "#1c4830");
        }
      }
    }, "#1c4030");
    // 道を解く経路
    const start = [6, 12], goal = [6, 6];
    const prev = {}, q = [start];
    prev[start] = null;
    while (q.length) {
      const c = q.shift();
      for (const d of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const n = [c[0] + d[0], c[1] + d[1]];
        if (n[0] < 0 || n[0] > 12 || n[1] < 0 || n[1] > 12 || W(n[0], n[1]) || n in prev) continue;
        prev[n] = c; q.push(n);
      }
    }
    const route = [];
    for (let c = goal; c; c = prev[c]) route.unshift([X(c[0]) + 1, Y(c[1])]);
    const at = s => {
      const i = Math.min(route.length - 2, Math.floor(s)), f = Math.min(1, s - i);
      return [Math.round(route[i][0] + (route[i + 1][0] - route[i][0]) * f), Math.round(route[i][1] + (route[i + 1][1] - route[i][1]) * f)];
    };
    const s = Math.min(1, t / 40) * (route.length - 1);
    for (let k = 10; k >= 1; k--) {
      const b = s - k * 0.45;
      if (b < 0) continue;
      const c = at(b);
      fx(c[0], c[1], k > 5 ? "#ff9c30" : "#ffd838"); fx(c[0] + 1, c[1], k > 5 ? "#ff9c30" : "#ffd838");
    }
    // 中央の旗
    const fy = Y(6);
    part(() => {
      rect(33, fy - 16, 2, 18, "#f4f0e8");
      for (let i = 0; i < 12; i++) {
        const o = Math.round(Math.sin(p * 3 - i * 0.6) * i / 8);
        const h = 8 - Math.floor(i / 2);
        rect(35 + i, fy - 16 + Math.floor(i / 4) + o, 1, h, Math.sin(p * 3 - i * 0.6) > 0 ? "#ff6450" : "#d42c38");
      }
      ell(34, fy - 17, 2, 2, ["#c88c20", "#ffcc30", "#fff4a0"]);
    });
    // 光の点
    const c = at(s);
    part(() => { rect(c[0], c[1] - 1, 2, 4, "#fff8b0"); rect(c[0] - 1, c[1], 4, 2, "#fff8b0"); rect(c[0], c[1], 2, 2, "#ffffff"); }, "#d87810");
    if (t >= 40) spark(c[0], c[1], 2 + (t % 4 < 2 ? 3 : 1), "#ffe040", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hedge_maze_16bit;
},
function(){
const pressure_washer_16bit = (() => {
  // 高圧洗浄機
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const yel = ["#a86408", "#dc9410", "#ffc41c", "#ffe050", "#fff6a8"];
    const jit = t % 4 < 2 ? 0 : 1;
    // 床タイル（左は汚れ、右はぴかぴか）
    part(() => {
      rect(30, 55, 34, 8, (x, y) => y < 57 ? "#e4ecf4" : "#b8c4d8");
      for (let x = 38; x < 64; x += 8) rect(x, 55, 1, 8, "#8894ac");
      [[32, 56, 3], [37, 58, 2], [34, 60, 4], [42, 56, 2], [41, 61, 2]].forEach(d => ell(d[0], d[1], d[2], d[2] * 0.6, "#8a6a48"));
      line(50, 56, 54, 60, "#ffffff"); line(59, 56, 62, 59, "#ffffff");
    });
    // 持ち手
    part(() => {
      seg(8, 34, 8, 17 + jit, 1.6, 1.6, "#3c3a50"); seg(22, 34, 22, 17 + jit, 1.6, 1.6, "#3c3a50");
      seg(8, 17 + jit, 22, 17 + jit, 2, 2, "#56546e"); line(10, 16 + jit, 20, 16 + jit, "#a8a6c0");
    });
    // 本体
    part(() => {
      poly([[8, 29 + jit], [22, 29 + jit], [27, 37 + jit], [27, 55], [4, 55], [4, 35 + jit]], (x, y) => x < 8 ? yel[3] : x > 22 ? yel[1] : y < 33 ? yel[3] : yel[2]);
      line(9, 29 + jit, 21, 29 + jit, yel[4]); line(5, 36 + jit, 5, 52, yel[4]);
    });
    part(() => {
      rect(8, 39 + jit, 15, 12, "#3c3a50"); rect(8, 39 + jit, 15, 1, "#6a687e");
      for (let k = 0; k < 4; k++) rect(10, 43 + k * 2 + jit, 11, 1, "#1c1a2c");
      rect(10, 40 + jit, 3, 2, t % 12 < 6 ? "#70f088" : "#2c9c50");
    });
    part(() => { ell(15.5, 34 + jit, 4, 3, ["#8c1c28", "#d8343c", "#ff7a68"]); });
    // 車輪
    [8, 24].forEach(x => part(() => {
      ell(x, 57, 6, 6, ["#17121f", "#2a2234", "#453c58"]);
      ell(x, 57, 2.6, 2.6, ["#8c94ac", "#d8dee8", "#ffffff"]);
    }));
    // ホース
    part(() => {
      const pts = [[26, 45], [32, 46], [34, 40], [30, 32], [28, 23], [31, 17], [36, 17]];
      for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.7, 1.7, "#4a4866");
      for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1] - 1, pts[i + 1][0], pts[i + 1][1] - 1, "#8886a8");
    });
    // 噴射銃
    const gx = jit;
    part(() => {
      seg(38 + gx, 18, 36 + gx, 26, 2.8, 2.4, "#3c3a50");
      seg(42 + gx, 19, 41 + gx, 23, 0.8, 0.8, "#d8343c");
      poly([[33 + gx, 13], [46 + gx, 14], [47 + gx, 20], [35 + gx, 19]], (x, y) => y < 16 ? "#ffe050" : "#dc9410");
      line(34 + gx, 14, 45 + gx, 15, "#fff6a8");
    });
    part(() => {
      seg(46 + gx, 17, 55 + gx, 27, 1.5, 1.5, "#b4bcd0");
      line(46 + gx, 16, 55 + gx, 25, "#ffffff");
      seg(54 + gx, 26, 57 + gx, 29, 2.6, 2.6, "#3c3a50");
    });
    // 扇の水流
    const nx = 57 + gx, ny = 31;
    for (let i = 0; i < 9; i++) {
      const ex = 40 + i * 3, ey = 55;
      const len = Math.max(Math.abs(ex - nx), ey - ny);
      for (let k = 1; k <= len; k++) {
        const x = nx + (ex - nx) * k / len, y = ny + (ey - ny) * k / len;
        const q = ((k - t * 2 + i * 5) % 12 + 12) % 12;
        if (q < 7) dot(x, y, q < 2 ? "#ffffff" : i % 2 ? "#8cd4fa" : "#48a8ec");
      }
    }
    // 着水のしぶき
    for (let i = 0; i < 12; i++) {
      const k = ((t + i * 5) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const x = 52 + dir * (4 + k * 10) + (i % 3) * 2 - 4, y = 55 - Math.sin(k * Math.PI) * (4 + i % 4);
      fx(x, y, "#dff4ff"); fx(x + 1, y, "#68c0f4"); if (i % 3 === 0) fx(x, y - 1, "#ffffff");
    }
    if (t % 24 < 10) spark(58, 50, t % 24 < 5 ? 3 : 2, "#ffe860", "#ffffff");
    if ((t + 12) % 24 < 10) spark(62, 44, 2, "#ffe860", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pressure_washer_16bit;
},
function(){
const mix_juice_16bit = (() => {
  // 喫茶店のミックスジュース
  const S = 68;
  const PAD = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const sw = Math.round(Math.sin(p) * 2);
    // コースター
    part(() => {
      ell(34, 58, 22, 5.5, "#8a4a28");
      ell(34, 56.5, 22, 5, (x, y, nx, ny) => nx * nx + ny * ny > 0.66 ? "#c87c40" : (Math.round(x) % 4 === 0 ? "#d89050" : "#eaa862"));
    });
    // 脚と底
    part(() => {
      ell(34, 55, 11, 3, ["#8cb8cc", "#c4e4f0", "#ffffff"]);
      rect(31, 48, 7, 7, (x) => x < 33 ? "#ffffff" : x < 36 ? "#c4e4f0" : "#8cb8cc");
    });
    // 曲がるストロー（奥）
    const straw = () => {
      seg(36, 34, 45 + sw * 0.5, 14, 1.7, 1.7, "#ffffff");
      seg(45 + sw * 0.5, 14, 55 + sw, 9, 1.7, 1.7, "#ffffff");
      for (let k = 0; k < 9; k++) {
        const u = k / 9;
        const x = k < 6 ? 36 + (9 + sw * 0.5) * k / 6 : 45 + sw * 0.5 + (10 + sw * 0.5) * (k - 6) / 3;
        const y = k < 6 ? 34 - 20 * k / 6 : 14 - 5 * (k - 6) / 3;
        if (k % 2) ell(x, y, 1.6, 1.6, "#e8404c");
      }
      line(44 + sw * 0.5, 13, 46 + sw * 0.5, 15, "#b8b4c8");
    };
    part(straw);
    // グラス
    part(() => {
      poly([[15, 22], [53, 22], [52, 34], [47, 43], [40, 49], [28, 49], [21, 43], [16, 34]], (x, y) => {
        const wave = Math.sin(x * 0.35 + p * 2) * 0.8;
        if (y < 25 + wave) return "#e4f6fc";
        if (x < 19) return "#ffe9a8";
        if (x > 47) return "#e89430";
        if (y > 43) return "#f0a838";
        return (Math.round(x * 3 + y * 7) % 23 === 0) ? "#ffe08a" : x < 26 ? "#ffd264" : "#fcbc48";
      });
      line(17, 27, 19, 38, "#ffffff"); line(18, 27, 20, 38, "#ffffff");
      line(22, 41, 24, 43, "#ffffff"); line(50, 26, 49, 34, "#ffd890");
    });
    // 泡
    part(() => {
      const foam = ["#f0cc80", "#ffe6b0", "#fff4d8", "#ffffff"];
      for (let i = 0; i < 7; i++) {
        const r = 4 + Math.max(0, Math.sin(p * 2 + i * 1.7)) * 1.3 + (i % 2) * 0.6;
        ell(19 + i * 5, 23 - (i % 2), r, r * 0.85, foam);
      }
      rect(17, 23, 35, 4, "#ffeec4");
      [[23, 25], [31, 24], [40, 26], [46, 24]].forEach(d => dot(d[0], d[1], "#f0c470"));
    }, "#c88c40");
    // 手前のストロー
    part(() => { seg(38, 23, 40, 18, 1.7, 1.7, "#ffffff"); ell(39, 21, 1.6, 1.6, "#e8404c"); });
    // 膨らんではじける泡
    [[25, 17, 0], [33, 15, 16], [29, 19, 32]].forEach(b => {
      const k = (t + b[2]) % 24;
      const r = 1 + k / 8;
      if (k < 19) part(() => { ell(b[0], b[1] - k / 6, r + 0.4, r + 0.4, "#fff4d8"); dot(b[0] - 1, b[1] - k / 6 - 1, "#ffffff"); }, "#c88c40");
      else spark(b[0], b[1] - 3, 2, "#ffffff", "#ffe6b0");
    });
    // 果物の切れ端（オレンジとバナナ）
    part(() => {
      ell(15, 20, 9, 9, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.8) return "#f08a18";
        if (d > 0.66) return "#fff0c8";
        const a = Math.atan2(ny, nx);
        return d < 0.14 || Math.abs(((a * 4 / Math.PI) % 1 + 1) % 1 - 0.5) > 0.4 ? "#fff0c8" : d < 0.4 ? "#ffb428" : "#ffc848";
      });
    });
    part(() => {
      ell(53, 24, 6, 5.5, ["#d8a830", "#f4d060", "#fff0a0", "#fffad0"]);
      dot(52, 23, "#a87820"); dot(55, 25, "#a87820"); dot(52, 26, "#a87820");
    });
    // 水滴
    const d = (t % 24);
    fx(20, 31 + d / 3, "#ffffff"); fx(20, 32 + d / 3, "#c4ecff");
    fx(47, 29 + ((t + 12) % 24) / 3, "#ffffff"); fx(47, 30 + ((t + 12) % 24) / 3, "#c4ecff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mix_juice_16bit;
},
function(){
const balloon_arch_16bit = (() => {
  // バルーンアーチ
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const sets = [
      ["#c8487c", "#f078a0", "#ffa8c4", "#ffd4e4"],
      ["#2c90b0", "#4cbcd8", "#8ce0f0", "#d0f8fc"],
      ["#b87c18", "#e8ac28", "#ffd458", "#fff2a8"]
    ];
    const balloon = (x, y, r, c) => {
      part(() => {
        ell(x, y, r, r * 1.07, sets[c]);
        dot(x - r * 0.45, y - r * 0.55, "#ffffff"); dot(x - r * 0.45 + 1, y - r * 0.55, "#ffffff"); dot(x - r * 0.45, y - r * 0.55 + 1, "#ffffff");
      }, sets[c][0]);
    };
    // 土台
    [11, 57].forEach(x => part(() => {
      poly([[x - 6, 58], [x + 6, 58], [x + 5, 63], [x - 5, 63]], (xx) => xx < x - 1 ? "#f4f0f8" : xx < x + 2 ? "#d0c8dc" : "#a89cbc");
      rect(x - 6, 57, 13, 2, "#ffd458");
    }));
    // 弓形の風船
    const order = [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7];
    order.forEach(i => {
      const a = Math.PI + i * Math.PI / 14;
      const bx = 34 + Math.cos(a) * 23, by = 36 + Math.sin(a) * 25;
      const o = Math.round(Math.sin(p * 2 + i * 0.9) * 1);
      const yy = i === 0 || i === 14 ? 49 : by;
      balloon(bx + Math.cos(a) * (i % 2 ? 2 : -1), yy + o + (i % 2 ? -1 : 1), 6.2, i % 3);
    });
    // 脚の風船
    [[11, 53, 1, 1], [57, 53, 0, 4], [13, 43, 2, 2], [55, 43, 1, 3]].forEach(b => balloon(b[0], b[1] + Math.round(Math.sin(p * 2 + b[3])), 5, b[2]));
    // 小さな風船
    [[18, 26, 2, 0], [50, 26, 0, 2], [28, 16, 0, 4], [41, 15, 1, 5], [11, 35, 0, 1], [57, 35, 2, 3]].forEach(b => balloon(b[0] + (b[0] < 34 ? 2 : -2), b[1] + 2 + Math.round(Math.sin(p * 2 + b[3] * 1.3)), 3, b[2]));
    // 紙吹雪
    for (let i = 0; i < 22; i++) {
      const y = 6 + ((i * 29) % 52 + t * 52 / N) % 52;
      const x = 6 + (i * 37) % 56 + Math.round(Math.sin(p * 2 + i) * 2);
      const c = ["#ff5c94", "#30b8dc", "#ffbc20", "#a878f0"][i % 4];
      const flip = (Math.floor(t / 4) + i) % 3;
      fx(x, y, c);
      if (flip === 0) fx(x + 1, y, c); else if (flip === 1) fx(x, y + 1, c); else fx(x + 1, y + 1, c);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return balloon_arch_16bit;
},
function(){
const luge_sled_16bit = (() => {
  // リュージュ
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const lean = Math.sin(p) * 0.09;
    const bob = t % 6 < 3 ? 0 : 1;
    const flow = t * 4;
    // 氷の溝
    part(() => {
      poly([[5, 38], [18, 45], [34, 48], [50, 47], [63, 41], [63, 58], [52, 63], [16, 63], [5, 56]], (x, y) => {
        const top = 48 - Math.pow((x - 36) / 31, 2) * 11;
        const d = y - top;
        if (d < 2) return "#ffffff";
        const s = ((Math.round(x - flow + y * 2) % 16) + 16) % 16;
        if (d < 8) return s < 5 && (Math.round(y) % 3 === 0) ? "#ffffff" : d < 5 ? "#d0ecfc" : "#b0d8f4";
        if (d < 12) return s < 3 && Math.round(y) % 2 === 0 ? "#b0d8f4" : "#80b4e4";
        return "#5484c0";
      });
    });
    // そりと選手
    xf(lean, 36, 46, 0, bob);
    // 刃
    part(() => {
      seg(16, 49, 54, 49, 1.3, 1.3, "#c4ccdc");
      seg(16, 49, 10, 44, 1.3, 0.8, "#e8ecf8");
      line(18, 48, 52, 48, "#ffffff");
      rect(22, 45, 3, 4, "#6a7090"); rect(44, 45, 3, 4, "#6a7090");
    });
    part(() => {
      poly([[15, 41], [52, 41], [55, 44], [52, 46], [18, 46]], (x, y) => y < 43 ? "#ee4444" : "#b01c30");
      line(17, 41, 51, 41, "#ff8c74");
    });
    // 脚
    part(() => {
      seg(34, 37, 23, 37, 4.4, 3.4, "#2c58c0"); seg(23, 37, 13, 36, 3.4, 2.6, "#2c58c0");
      line(32, 34, 15, 34, "#6c9cf0"); line(32, 39, 16, 39, "#1c3480");
    });
    part(() => { poly([[9, 30], [14, 32], [15, 39], [10, 39]], "#f4f0f8"); rect(9, 35, 5, 2, "#ee4444"); });
    // 胴
    part(() => {
      seg(33, 37, 46, 33, 5, 5.6, "#3068d8");
      line(32, 33, 45, 29, "#80b0ff"); line(33, 36, 45, 33, "#ffd838"); line(33, 37, 45, 34, "#ffd838");
      line(34, 41, 47, 38, "#1c3480");
    });
    // 腕
    part(() => { seg(45, 34, 39, 41, 2.8, 2.2, "#2450ac"); ell(38, 41.5, 2.4, 2, ["#8c1c28", "#d8343c", "#ff7a68"]); });
    // ヘルメット
    part(() => {
      ell(52, 27, 9, 8.5, ["#8c1c30", "#c82c38", "#f04c44", "#ff8c6c", "#ffc4a8"]);
      line(46, 22, 57, 23, "#ffffff"); line(45, 23, 56, 24, "#ffd838");
    });
    part(() => {
      poly([[43, 25], [50, 24], [52, 29], [44, 31]], "#203c6c");
      line(44, 26, 49, 25, "#a8ecff"); dot(45, 28, "#58a8e0"); dot(46, 28, "#58a8e0");
    });
    part(() => { ell(46, 33, 3, 2, ["#e8aa7c", "#f8c89c"]); });
    xf(0, 0, 0, 0, 0);
    // 手前の氷の縁
    part(() => {
      poly([[5, 53], [20, 57], [48, 57], [63, 52], [63, 58], [52, 63], [16, 63], [5, 58]], (x, y) => y > 60 ? "#80b4e4" : ((Math.round(x - flow) % 12 + 12) % 12) < 2 ? "#ffffff" : "#c4e4fa");
    });
    // 氷片と速度線
    for (let i = 0; i < 12; i++) {
      const k = ((t + i * 2) % 12) / 12;
      const x = 52 + k * 12 + (i % 3), y = 50 - Math.sin(k * 2.6) * (3 + (i % 5) * 2);
      fx(x, y, "#ffffff"); if (i % 2) { fx(x + 1, y, "#90ccf4"); fx(x, y - 1, "#90ccf4"); }
    }
    [[58, 20, 0], [56, 14, 5], [46, 10, 9], [62, 32, 3], [30, 20, 7]].forEach(l => {
      const o = (t * 2 + l[2]) % 12;
      for (let k = 0; k < 7; k++) fx(l[0] - 6 + o / 2 + k, l[1], k < 3 ? "#68b0ec" : "#c4e4fa");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return luge_sled_16bit;
},
function(){
const ittan_momen_16bit = (() => {
  // 一反木綿
  const S = 68;
  const PAD = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const mid = x => 32 + Math.sin(x * 0.17 - p * 2) * (2 + Math.max(0, x - 14) * 0.13);
    const slope = x => Math.cos(x * 0.17 - p * 2);
    const half = x => x < 26 ? 10 : 10 - (x - 26) * 0.14;
    const hb = Math.round(Math.sin(p * 2) * 1.5);
    // 尾の丸まり
    const tx = 55, ty = Math.round(mid(55));
    part(() => {
      const spin = Math.sin(p * 2) * 0.5;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        const a = Math.PI / 2 - u * (Math.PI * 1.55 + spin);
        const r = 8 - u * 4.6;
        ell(tx + Math.cos(a) * r, ty - 4 + Math.sin(a) * r, 3.4 - u * 1.6, 3.4 - u * 1.6, u < 0.35 ? "#f4f0e8" : u < 0.7 ? "#d8d0d8" : "#ffffff");
      }
    });
    // 奥の手
    part(() => {
      seg(24, mid(24) - 6, 29, mid(24) - 14 + hb, 2.6, 1.8, "#d8d0d8");
      ell(30, mid(24) - 15 + hb, 2.8, 2.8, "#d8d0d8");
    });
    // 布の本体
    part(() => {
      for (let x = 7; x <= 56; x++) {
        const m = mid(x), h = half(x) * (x < 14 ? Math.sqrt(Math.max(0.1, 1 - Math.pow((14 - x) / 8, 2))) : 1);
        const s = slope(x);
        const base = x < 20 ? "#fffdf6" : s > 0.45 ? "#ffffff" : s > -0.35 ? "#f2eee6" : "#d4cbd6";
        for (let y = Math.round(m - h); y <= Math.round(m + h); y++) {
          const v = (y - m) / h;
          let c = base;
          if (v > 0.55) c = s > -0.35 ? "#d4cbd6" : "#b0a4be";
          else if (v < -0.7) c = "#ffffff";
          else if ((x * 3 + y * 2) % 11 === 0 && x > 22) c = s > -0.35 ? "#e4ded8" : "#c4bac8";
          dot(x, y, c);
        }
      }
    });
    // 目
    const ey = Math.round(mid(16)) - 3;
    const blink = t > 30 && t < 34;
    [13, 23].forEach(x => {
      if (blink) { rect(x - 2, ey, 5, 1, "#251728"); return; }
      ell(x, ey, 3, 3.8, "#251728");
      rect(x - 1, ey - 2, 2, 2, "#ffffff"); dot(x + 1, ey + 2, "#ff9c50");
    });
    ell(10, ey + 6, 2.2, 1.4, "#f8a8a8"); ell(26, ey + 6, 2.2, 1.4, "#f8a8a8");
    line(16, ey + 5, 18, ey + 6, "#8c3448"); line(18, ey + 6, 20, ey + 5, "#8c3448");
    // 手前の手
    part(() => {
      seg(27, mid(27) + 3, 34, mid(27) + 13 - hb, 2.8, 2, "#f2eee6");
      ell(35, mid(27) + 14 - hb, 3.2, 3, ["#d4cbd6", "#f2eee6", "#ffffff"]);
      dot(37, mid(27) + 16 - hb, "#b0a4be"); dot(34, mid(27) + 16 - hb, "#b0a4be");
    });
    // 風
    [[6, 13, 0], [30, 9, 11], [10, 54, 19], [38, 56, 5]].forEach(w => {
      const o = (t + w[2]) % 24;
      if (o > 18) return;
      for (let k = 0; k < 7; k++) fx(w[0] + o + k, w[1] + Math.round(Math.sin((k + o) * 0.6)), k < 3 ? "#8ccce8" : "#c8ecfa");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ittan_momen_16bit;
},
function(){
const sombrero_16bit = (() => {
  // ソンブレロ
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const straw = ["#96601c", "#bc842c", "#dcac48", "#f0cc6c", "#fce898"];
    const step = Math.PI * 2 / 8;
    const spin = t / N * step * 2;
    const bob = Math.round(Math.sin(p * 2) * 1);
    const cy = 40 + bob;
    const tassel = (a, front) => {
      const x = 34 + Math.cos(a) * 25, y = cy + 2 + Math.sin(a) * 11;
      const s = Math.sin(p * 4 + a * 2) * 2 + Math.cos(a) * 1.5;
      const col = Math.floor(((a - spin) / step) + 0.5 + 80) % 2;
      part(() => {
        line(x, y, x + s, y + 4, "#8a5a20");
        ell(x + s, y + 5, 2.4, 2.4, col ? ["#8c1c30", "#d8343c", "#ff7a68"] : ["#14643c", "#2ca054", "#70dc80"]);
        line(x + s - 1, y + 7, x + s - 1, y + 9, col ? "#d8343c" : "#2ca054");
        line(x + s + 1, y + 7, x + s + 1, y + 8, col ? "#ff7a68" : "#70dc80");
      });
    };
    for (let i = 0; i < 8; i++) {
      const a = ((i * step + spin) % (Math.PI * 2));
      if (Math.sin(a) < 0) tassel(a, false);
    }
    // つば
    part(() => {
      ell(34, cy + 1, 29, 13, "#96601c");
      ell(34, cy - 1, 29, 13, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny), a = Math.atan2(ny, nx);
        if (d > 0.93) return ny < 0 ? "#fce898" : "#f0cc6c";
        if (d > 0.72) {
          const u = (((a - spin) / step * 2) % 1 + 1) % 1;
          const zig = 0.825 + (Math.abs(u - 0.5) - 0.25) * 0.3;
          if (Math.abs(d - zig) < 0.05) return "#d8343c";
          if (Math.abs(d - zig + 0.09) < 0.035) return "#2ca054";
          return ny < 0 ? "#f0cc6c" : "#dcac48";
        }
        if (d > 0.66) return "#96601c";
        return (Math.round(d * 30) % 3 === 0) ? "#bc842c" : nx < -0.1 ? "#f0cc6c" : "#dcac48";
      });
    });
    // 山
    part(() => {
      poly([[22, cy - 2], [25, 17 + bob], [28, 10 + bob], [34, 7 + bob], [40, 10 + bob], [43, 17 + bob], [46, cy - 2]], (x, y) => {
        const u = (x - 34) / 12;
        const weave = (Math.round(y) % 3 === 0) ? -0.12 : 0;
        return pick(straw, 0.62 - u * 0.45 + weave);
      });
      ell(34, cy - 2, 12, 4, (x, y) => pick(straw, 0.55 - (x - 34) / 28));
      ell(34, 10 + bob, 5, 3, ["#dcac48", "#f0cc6c", "#fce898"]);
    });
    // 刺繍の帯
    for (let x = 23; x <= 45; x++) {
      const a = Math.asin((x - 34) / 12.5);
      const u = ((a - spin) / step * 1.0 % 1 + 1) % 1;
      const y = cy - 7 + Math.round(Math.cos(a) * 2);
      rect(x, y - 2, 1, 6, "#2ca054");
      const z = Math.round(Math.abs(u - 0.5) * 6);
      rect(x, y - 1 + z, 1, 2, "#d8343c");
      dot(x, y - 3, "#ffd838"); dot(x, y + 4, "#ffd838");
      if (z === 0) dot(x, y + 2, "#fff6c0");
    }
    for (let i = 0; i < 8; i++) {
      const a = ((i * step + spin) % (Math.PI * 2));
      if (Math.sin(a) >= 0) tassel(a, true);
    }
    if (t % 24 < 8) spark(27, 14 + bob, t % 24 < 4 ? 2 : 1, "#fff6b0", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sombrero_16bit;
},
function(){
const warthog_16bit = (() => {
  // イボイノシシ
  const S = 72;
  const PAD = 2;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const skin = ["#4c3c40", "#6e5a58", "#8c7670", "#a89088", "#c4aca0"];
    const bob = Math.round(Math.abs(Math.sin(p * 4)) * 2) - 1;
    const sw = Math.sin(p * 4);
    const leg = (x, ph, col, hi) => {
      const s = Math.sin(p * 4 + ph), lift = Math.max(0, Math.cos(p * 4 + ph)) * 4;
      part(() => {
        const fx0 = x + s * 4, fy = 58 - lift;
        seg(x, 45 + bob, fx0, fy, 3.6, 2.2, col);
        rect(Math.round(fx0) - 3, Math.round(fy), 6, 3, "#2a1c28");
        line(x - 1, 46 + bob, fx0 - 1, fy - 2, hi);
      });
    };
    // 奥の脚
    leg(30, Math.PI, "#5a484c", "#6e5a58");
    leg(52, 0, "#5a484c", "#6e5a58");
    // しっぽ
    const tx = 59 + sw * 1.5;
    part(() => {
      seg(55, 35 + bob, 60, 29 + bob, 1.4, 1.2, "#6e5a58");
      seg(60, 29 + bob, tx, 17 + bob, 1.2, 1, "#6e5a58");
    });
    part(() => { ell(tx, 14 + bob, 3, 4.5, ["#1c1218", "#33222c", "#543c44"]); });
    // 胴
    part(() => {
      ell(43, 39 + bob, 16, 12, skin);
      for (let k = 0; k < 12; k++) dot(36 + (k * 7) % 20, 36 + (k * 5) % 11 + bob, "#6e5a58");
    });
    // 手前の脚
    leg(36, 0, "#8c7670", "#a89088");
    leg(49, Math.PI, "#8c7670", "#a89088");
    // たてがみ
    part(() => {
      for (let i = 0; i < 11; i++) {
        const x = 22 + i * 2.9, y = 21 + Math.max(0, i - 3) * 1.1 + bob;
        const o = Math.sin(p * 4 - i * 0.6) * 1.2;
        poly([[x - 3, y + 8], [x + 3 + o, y - 5 + (i > 7 ? 2 : 0)], [x + 4, y + 8]], i % 2 ? "#33222c" : "#1c1218");
      }
    });
    // 耳（奥）
    part(() => { poly([[29, 26 + bob], [35, 13 + bob], [36, 27 + bob]], "#5a484c"); });
    // 頭
    part(() => {
      ell(24, 35 + bob, 13, 13, skin);
      poly([[14, 31 + bob], [27, 30 + bob], [20, 52 + bob], [7, 50 + bob]], (x, y) => x < 11 ? "#c4aca0" : x < 18 ? "#a89088" : "#8c7670");
      ell(14, 37 + bob, 6, 9, skin);
    });
    // 鼻先
    part(() => {
      ell(12, 49 + bob, 7, 5.5, ["#8c5c64", "#b07c7c", "#d09c94", "#ecc0b0"]);
      rect(8, 48 + bob, 2, 3, "#3c2030"); rect(13, 49 + bob, 2, 3, "#3c2030");
    });
    // 耳（手前）
    part(() => {
      poly([[26, 26 + bob], [23, 13 + bob + Math.round(sw)], [34, 24 + bob]], "#8c7670");
      poly([[27, 24 + bob], [25, 17 + bob + Math.round(sw)], [31, 23 + bob]], "#d09c94");
    });
    // こぶ
    part(() => { ell(26, 41 + bob, 3.6, 3, ["#6e5a58", "#a89088", "#d8c4b4"]); });
    part(() => { ell(14, 35 + bob, 2.4, 2.2, ["#6e5a58", "#a89088", "#d8c4b4"]); });
    // 目
    line(17, 28 + bob, 23, 30 + bob, "#33222c"); line(17, 27 + bob, 23, 29 + bob, "#33222c");
    ell(20.5, 32 + bob, 2.4, 2.4, "#1c1018"); dot(20, 31 + bob, "#ffffff");
    // 牙
    part(() => {
      seg(18, 47 + bob, 24, 48 + bob, 2.4, 1.9, "#f4ead0");
      seg(24, 48 + bob, 27, 44 + bob, 1.9, 1.3, "#fff8e4");
      seg(27, 44 + bob, 26, 39 + bob, 1.3, 0.5, "#ffffff");
      line(19, 49 + bob, 24, 49 + bob, "#c8b490");
    });
    part(() => { seg(7, 46 + bob, 4, 42 + bob, 1.6, 1.1, "#e0d0ac"); seg(4, 42 + bob, 7, 38 + bob, 1.1, 0.5, "#fff8e4"); });
    // 土ぼこり
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 4) % 12) / 12;
      const x = 55 + k * 7, y = 59 - k * 4, r = k < 0.6 ? 1 : 0;
      for (let yy = -r; yy <= r; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) fx(x + xx, y + yy, yy < 0 ? "#f0dcb4" : "#c8a878");
    }
    fx(20 + (48 - t) % 12, 63, "#a88c68"); fx(40 + (48 - t) % 12, 63, "#a88c68");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return warthog_16bit;
},
function(){
const kushikatsu_16bit = (() => {
  // 串カツの盛り合わせ
  const S = 68;
  const PAD = 0;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const cache = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + PAD; TY = (ty || 0) + PAD;
  }
  function move(tx, ty) { xf(0, 0, 0, tx, ty); }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function put(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    const q = tp(x, y);
    put(Math.round(q[0]), Math.round(q[1]), c);
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const q = tp(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 楕円。配列を渡すと左上光源の球状陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      if (typeof c === "function") return c(lx, ly, nx, ny);
      return pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    });
  }
  // 太さの変わる線
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t) : c;
    });
  }
  // 1px の線
  function line(x0, y0, x1, y1, c) {
    const a = tp(x0, y0), b = tp(x1, y1);
    let x = Math.round(a[0]), y = Math.round(a[1]);
    const ex = Math.round(b[0]), ey = Math.round(b[1]);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x, y, c);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  // 内側にも輪郭線を持つ部品として重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (ol !== "" && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || K;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x) + PAD, Math.round(y) + PAD, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function color(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const batter = ["#8a4410", "#b86a14", "#dc9420", "#f4bc38", "#ffe070"];
    const stick = (x0, y0, x1, y1) => {
      part(() => {
        seg(x0, y0, x1, y1, 0.9, 0.9, "#ecd098");
      });
    };
    const katsu = (x0, y0, x1, y1, r) => {
      part(() => {
        const n = 5;
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          ell(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r + (i % 2) * 0.7, r + (i % 2) * 0.7, batter);
        }
        for (let i = 0; i < 16; i++) {
          const u = (i + 0.5) / 16;
          const ox = ((i * 5) % 7) - 3, oy = ((i * 3) % 5) - 2;
          dot(x0 + (x1 - x0) * u + ox, y0 + (y1 - y0) * u + oy, i % 3 === 0 ? "#fff2a8" : i % 3 === 1 ? "#b86a14" : "#ffd050");
        }
      }, "#6a300c");
    };
    // 銀の角皿
    part(() => {
      poly([[11, 34], [52, 34], [46, 60], [4, 60]], "#d0d8e8");
      poly([[13, 36], [49, 36], [44, 57], [7, 57]], (x, y) => {
        const s = ((Math.round(x + y) - t * 2) % 48 + 48) % 48;
        return s < 4 ? "#f4f8ff" : (y < 39 ? "#7c86a4" : "#a4aec8");
      });
      line(11, 34, 52, 34, "#ffffff");
      poly([[4, 60], [46, 60], [46, 63], [5, 63]], "#8892b0");
      poly([[46, 60], [52, 34], [52, 37], [46, 63]], "#6a7494");
    });
    // 皿の串
    [[0, 0], [9, 0], [18, 0]].forEach((o, i) => {
      const x = 13 + o[0];
      stick(x - 4, 59 - i, x + 1, 52);
      stick(x + 14, 33, x + 19, 27);
      katsu(x + 1, 52 - i, x + 13, 36, 3.8);
    });
    // ソース壺
    part(() => {
      ell(52, 50, 11, 12, ["#3c1c18", "#5c2c20", "#8a442c", "#b86840", "#e09868"]);
      rect(43, 40, 19, 4, "#6c3424");
    });
    part(() => {
      ell(52, 40, 11, 4, "#b86840");
      ell(52, 40, 8.5, 2.8, (x, y, nx, ny) => ny < -0.3 ? "#1c0c0c" : "#3c1810");
    });
    part(() => { rect(46, 48, 12, 8, "#f4e8d0"); rect(48, 50, 8, 1, "#c8343c"); rect(48, 53, 8, 1, "#c8343c"); dot(52, 51, "#c8343c"); dot(52, 52, "#c8343c"); }, "#6a300c");
    // 浸して持ち上げる串
    const lift = Math.round((0.5 - 0.5 * Math.cos(p)) * 15);
    const bx = 52, by = 40 - lift;
    stick(bx + 3, by - 16, bx + 7, by - 24 > 4 ? by - 24 : 4);
    part(() => {
      for (let i = 0; i <= 5; i++) {
        const u = i / 5;
        ell(bx + 3 - u * 3, by - 14 + u * 15, 4 + (i % 2) * 0.6, 4 + (i % 2) * 0.6, (x, y) => {
          if (y > by - 7 + Math.sin(x * 1.3) * 1.5) return x < bx - 1 ? "#8a3418" : x > bx + 2 ? "#3c1408" : "#5c200c";
          return pick(batter, 0.75 - (x - bx) * 0.09);
        });
      }
      dot(bx + 1, by - 14, "#fff2a8"); dot(bx + 4, by - 11, "#fff2a8"); dot(bx - 1, by - 2, "#d87040"); dot(bx - 1, by - 3, "#d87040");
    }, "#4a1c08");
    // 手前の壺の縁（沈んだ部分を隠す）
    if (lift < 5) {
      part(() => {
        ell(52, 40, 11, 4, (x, y) => y >= 41 ? (y >= 43 ? "#8a442c" : "#b86840") : null);
        rect(43, 43, 19, 3, "#6c3424");
      });
    }
    // 滴るソース
    if (lift > 4) {
      const d = (t % 8) / 8;
      const y = by + 4 + d * d * (33 - by);
      if (y < 39) { fx(bx, y, "#5c200c"); fx(bx, y + 1, "#5c200c"); fx(bx - 1, y + 1, "#8a3418"); fx(bx + 1, y + 1, "#3c1408"); }
    } else {
      fx(44 - (t % 6) / 2, 37 - (t % 6) / 3, "#8a3418"); fx(61 + (t % 6) / 3, 37 - (t % 6) / 3, "#8a3418");
    }
    // 揚げたての照り
    if (t % 24 < 8) spark(22, 40, t % 24 < 4 ? 2 : 1, "#fff6b0", "#ffffff");
    if ((t + 12) % 24 < 8) spark(38, 39, 1, "#fff6b0", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kushikatsu_16bit;
}
]);
