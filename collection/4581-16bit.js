window.pixelBatch("4581-16bit",[
function(){
const hammered_dulcimer_16bit = (() => {
  // ハンマーダルシマー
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
    const wood = ["#4a2016", "#7a3a1e", "#a85a28", "#cd7e38", "#eaa656"];
    // 胴の側面と天板
    part(() => {
      poly([[5, 50], [63, 50], [61, 58], [7, 58]], (x, y) => y < 52 ? wood[2] : x < 34 ? wood[1] : wood[0]);
      rect(9, 58, 6, 3, wood[0]); rect(53, 58, 6, 3, wood[0]);
    });
    part(() => {
      poly([[17, 24], [51, 24], [63, 51], [5, 51]], (x, y) => {
        const v = Math.sin(y * 1.3 + Math.sin(x * 0.16) * 2.2);
        return v > 0.75 ? wood[4] : v < -0.8 ? wood[2] : wood[3];
      });
      line(17, 24, 51, 24, wood[4]);
      line(17, 25, 6, 50, wood[4]);
      line(50, 25, 61, 50, wood[1]);
      line(6, 50, 62, 50, "#ffd08a");
    });
    // サウンドホール
    [[24, 38], [45, 38]].forEach(h => {
      ell(h[0], h[1], 4.4, 3.4, "#f4c878");
      ell(h[0], h[1], 3, 2.2, "#3a1810");
      dot(h[0], h[1], "#eaa656"); dot(h[0] - 1, h[1] - 1, "#a85a28"); dot(h[0] + 1, h[1] + 1, "#a85a28");
    });
    // 弦とピン
    const glow = Math.floor(t * 5 / N * 2) % 5;
    for (let i = 0; i < 6; i++) {
      const y = 28 + i * 4;
      const l = Math.round(17 - (y - 24) * 12 / 27) + 3, r = Math.round(51 + (y - 24) * 12 / 27) - 3;
      line(l, y, r, y, i % 2 ? "#e8e4f4" : "#ffe39a");
      line(l, y + 1, r, y + 1, "#7a3a1e");
      dot(l - 1, y, "#cfd4e6"); dot(r + 1, y, "#cfd4e6");
      const gx = l + ((t * 2 + i * 11) % N) * (r - l) / N;
      dot(gx, y, "#ffffff"); dot(gx + 1, y, "#ffffff");
    }
    // 駒
    [[31, 33], [41, 46]].forEach((b, n) => {
      for (let i = 0; i < 6; i++) {
        const y = 28 + i * 4, x = Math.round(b[0] + (b[1] - b[0]) * i / 5 + (n ? 4 : -4) * 0);
        part(() => { rect(x - 1, y - 1, 3, 3, "#3a1810"); dot(x, y - 1, "#f8f0e0"); }, "");
      }
    });
    // 撥
    const mallet = (s, phase) => {
      const lift = (0.5 - 0.5 * Math.cos(p * 4 + phase)) * 11;
      const hx = 34 + s * 7, hy = 37 - lift;
      part(() => {
        seg(34 + s * 27, 10 - lift * 0.3, hx, hy - 1, 1.3, 0.9, "#e9b469");
        line(34 + s * 27, 9 - lift * 0.3, hx, hy - 2, "#ffe0a0");
        ell(34 + s * 27, 10 - lift * 0.3, 2.6, 2.6, ["#7a1f30", "#b9303c", "#e65a52", "#ff9a80"]);
        seg(hx, hy - 1, hx - s * 4, hy + 1, 1.6, 1.2, "#fff0cc");
        dot(hx - s * 4, hy, "#ffffff");
      });
      if (lift < 1.6) {
        spark(Math.round(hx - s * 4), 37 - 4, 2, "#fff3a0", "#ffffff");
        fx(hx - s * 8, 35, "#fff3a0"); fx(hx + s * 1, 33, "#fff3a0");
      }
    };
    mallet(-1, 0);
    mallet(1, Math.PI);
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
return hammered_dulcimer_16bit;
},
function(){
const toy_train_track_16bit = (() => {
  // ぐるぐるレール汽車
  const S = 72;
  const PAD = 2;
  const N = 60;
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
    const cx = 34, cy = 38, rx = 23, ry = 16;
    const lift = a => { const d = Math.cos(a - Math.PI / 2); return d > 0.7 ? Math.sin((d - 0.7) / 0.3 * Math.PI / 2) * 6 : 0; };
    const pos = a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry - lift(a)];
    // 中の芝と木
    ell(34, 39, 14, 8, ["#3f7a38", "#56993f", "#74b84a", "#97d25c"]);
    // 橋の脚
    part(() => {
      for (let x = 19; x <= 49; x++) {
        const a = Math.acos((x - cx) / rx);
        const y = Math.round(pos(a)[1]) + 3, base = 59;
        const arch = Math.abs(x - 34) < 8 ? 59 - Math.sqrt(64 - (x - 34) * (x - 34)) * 0.9 : 99;
        if (lift(a) > 1.2) for (let yy = y; yy <= base; yy++) if (yy < arch) dot(x, yy, x < 27 ? "#f08a48" : x > 42 ? "#a84428" : "#d46434"); else dot(x, yy, "#4aa0d8");
      }
      line(27, 58, 41, 58, "#a8e0ff");
    });
    // レール
    part(() => {
      for (let i = 0; i < 240; i++) {
        const a = i * Math.PI * 2 / 240, q = pos(a);
        ell(q[0], q[1] + 2, 3.6, 3.2, "#a86a30");
      }
      for (let i = 0; i < 240; i++) {
        const a = i * Math.PI * 2 / 240, q = pos(a);
        ell(q[0], q[1] + 1, 3.4, 2.8, "#e8b468");
      }
      for (let i = 0; i < 240; i++) {
        const a = i * Math.PI * 2 / 240;
        dot(cx + Math.cos(a) * (rx + 1.8), cy + Math.sin(a) * (ry + 1.6) - lift(a) + 1, "#8a5024");
        dot(cx + Math.cos(a) * (rx - 1.8), cy + Math.sin(a) * (ry - 1.6) - lift(a) + 1, "#8a5024");
      }
    });
    const trees = [[29, 34], [41, 37]];
    trees.forEach(q => part(() => {
      rect(q[0] - 1, q[1] + 3, 2, 4, "#8a5024");
      poly([[q[0] - 5, q[1] + 4], [q[0], q[1] - 6], [q[0] + 5, q[1] + 4]], x => x < q[0] ? "#5cae48" : "#2f7a3a");
      dot(q[0] - 1, q[1] - 2, "#b4e870");
    }));
    // 車両
    const cars = [0, 1, 2].map(i => ({ i, a: p - i * 0.56 })).sort((m, n) => pos(m.a)[1] - pos(n.a)[1]);
    cars.forEach(c => {
      const q = pos(c.a);
      const d = -Math.sin(c.a) >= 0 ? 1 : -1;
      const x = Math.round(q[0]), y = Math.round(q[1]) - 1;
      part(() => {
        if (c.i === 0) {
          rect(x - 6, y - 3, 13, 3, "#3c3450");
          rect(d > 0 ? x - 6 : x + 1, y - 12, 6, 10, "#d82c34");
          rect(d > 0 ? x - 7 : x, y - 13, 8, 2, "#ffcf3d");
          rect(d > 0 ? x - 4 : x + 3, y - 10, 3, 3, "#aee4ff");
          ell(x + d * 3, y - 5, 4.5, 3.6, ["#8c1c30", "#c4262f", "#ee4438", "#ff8a6a"]);
          rect(x + d * 4 - 1, y - 12, 3, 4, "#3c3450"); rect(x + d * 4 - 2, y - 13, 5, 2, "#6a6284");
          dot(x + d * 7, y - 5, "#ffe96a"); dot(x + d * 7, y - 2, "#ffcf3d");
        } else {
          const body = c.i === 1 ? ["#2f6fc0", "#4c9ae4", "#8accff"] : ["#2f8a50", "#48b466", "#8ce090"];
          rect(x - 6, y - 9, 12, 7, body[1]); rect(x - 6, y - 3, 12, 1, body[0]);
          rect(x - 7, y - 11, 14, 2, "#f4e4c0"); rect(x - 5, y - 12, 10, 1, body[2]);
          rect(x - 4, y - 8, 3, 3, "#fff2a8"); rect(x + 1, y - 8, 3, 3, "#fff2a8");
          rect(x - 6, y - 2, 12, 1, "#3c3450");
        }
        [-4, 3].forEach(w => { ell(x + w + 0.5, y, 2.4, 2.4, "#3c3450"); dot(x + w + (t % 4 < 2 ? 0 : 1), y, "#ffd24a"); });
      });
      if (c.i === 0) {
        for (let k = 0; k < 3; k++) {
          const u = ((t + k * 5) % 15) / 15;
          const sx = x + d * 4 - d * u * 9, sy = y - 16 - u * 6;
          const r = 1 + u * 1.6;
          for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) if (xx * xx + yy * yy <= r * r) fx(sx + xx, sy + yy, yy > 0 ? "#c8c4dc" : "#ffffff");
        }
      }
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
return toy_train_track_16bit;
},
function(){
const monster_truck_16bit = (() => {
  // モンスタートラック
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
    let h = 0, sq = 0;
    if (t < 24) h = Math.round(Math.sin(t / 24 * Math.PI) * 11);
    else if (t < 30) sq = [2, 3, 2, 1, 0, -1][t - 24];
    else sq = t % 4 < 2 ? 0 : 1;
    const by = -h + sq, wy = -h + (h > 2 ? 2 : 0);
    const spin = t * Math.PI / 6;
    // 奥のタイヤ
    part(() => { ell(25, 46 + wy, 8, 9, "#1c1624"); ell(55, 45 + wy, 7, 9, "#1c1624"); });
    // サスペンション
    part(() => {
      seg(18, 48 + wy, 30, 39 + by, 1.4, 1.4, "#c8ccda"); seg(49, 48 + wy, 38, 39 + by, 1.4, 1.4, "#9aa0b4");
      seg(18, 48 + wy, 49, 48 + wy, 1.2, 1.2, "#6a6c84");
      for (let k = 0; k < 4; k++) { dot(21 + k * 3, 45 + wy - k * 2, "#ffd23a"); dot(46 - k * 3, 45 + wy - k * 2, "#ffd23a"); }
    });
    // 車体
    part(() => {
      poly([[8, 31 + by], [12, 26 + by], [23, 24 + by], [27, 15 + by], [45, 15 + by], [49, 25 + by], [60, 26 + by], [60, 36 + by], [8, 38 + by]], (x, y) => {
        if (y > 35 + by) return "#8a1830";
        if (y < 27 + by) return "#f2503a";
        return "#d62c34";
      });
      line(27, 15 + by, 45, 15 + by, "#ff9a70"); line(12, 27 + by, 23, 25 + by, "#ff9a70"); line(50, 26 + by, 59, 27 + by, "#ff9a70");
      // 炎
      poly([[8, 31 + by], [16, 28 + by], [15, 31 + by], [27, 29 + by], [23, 32 + by], [37, 31 + by], [29, 34 + by], [40, 36 + by], [8, 37 + by]], "#ff8a20");
      poly([[8, 32 + by], [15, 31 + by], [13, 33 + by], [23, 33 + by], [19, 35 + by], [27, 36 + by], [8, 36 + by]], "#ffd63a");
      // 窓ガラス
      poly([[28, 17 + by], [35, 17 + by], [35, 24 + by], [25, 24 + by]], "#7ac8f0");
      poly([[37, 17 + by], [44, 17 + by], [47, 24 + by], [37, 24 + by]], "#4a98d0");
      line(28, 22 + by, 31, 18 + by, "#e8fbff"); line(39, 22 + by, 41, 19 + by, "#c8ecff");
      rect(39, 27 + by, 4, 1, "#f4f0fa");
      rect(57, 29 + by, 3, 3, "#ffd63a"); rect(8, 33 + by, 2, 3, "#fff2a0");
    });
    part(() => {
      rect(29, 12 + by, 14, 2, "#3c3450");
      for (let k = 0; k < 4; k++) rect(30 + k * 3 + (k > 1 ? 1 : 0), 11 + by, 2, 2, (t + k * 3) % 12 < 6 ? "#fff6a0" : "#ffb020");
      rect(50, 18 + by, 3, 8, "#aab0c4"); rect(49, 17 + by, 5, 2, "#e4e8f4");
    });
    // タイヤ
    [[17, 48], [50, 48]].forEach(w => {
      const x = w[0], y = w[1] + wy;
      part(() => {
        for (let k = 0; k < 10; k++) {
          const a = spin + k * Math.PI / 5;
          ell(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 2.4, 2.4, "#2a2234");
        }
        ell(x, y, 11.2, 11.2, ["#17121f", "#2a2234", "#3e3650", "#5a5270"]);
        ell(x, y, 6, 6, ["#7a809a", "#aab0c4", "#d8dcea", "#ffffff"]);
        ell(x, y, 2, 2, "#d62c34");
        for (let k = 0; k < 5; k++) {
          const a = spin + k * Math.PI * 2 / 5;
          dot(x + Math.cos(a) * 4, y + Math.sin(a) * 4, "#3c3450");
          dot(x + Math.cos(a + 0.5) * 8.6, y + Math.sin(a + 0.5) * 8.6, "#6e6688");
        }
      });
    });
    // 土煙
    if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      [[-1, 8], [1, 60], [-1, 26], [1, 42]].forEach((d, i) => {
        const x = d[1] + d[0] * u * (i < 2 ? 3 : 6), y = 58 - u * (i < 2 ? 5 : 3);
        const r = (i < 2 ? 5 : 4) * (1 - u * 0.6);
        part(() => { ell(x, y, r, r * 0.8, ["#a07a58", "#c8a47c", "#e8d0a8", "#fff0d4"]); });
      });
    }
    if (h > 6) { [12, 34, 55].forEach(x => { line(x, 63 - 2, x + 3, 61, "#8a6a50"); }); }
    else if (t < 24 || t >= 36) { for (let x = 8; x < 60; x += 9) { fx(x + (t % 3), 61, "#8a6a50"); fx(x + 1 + (t % 3), 61, "#c8a47c"); } }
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
return monster_truck_16bit;
},
function(){
const dagashiya_16bit = (() => {
  // 駄菓子屋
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
    // 店の壁と奥
    part(() => {
      rect(10, 22, 48, 40, "#a8683a");
      rect(10, 22, 3, 40, "#c8884a"); rect(55, 22, 3, 40, "#7a4428");
      rect(14, 29, 40, 29, "#5a3028");
      rect(15, 37, 38, 2, "#b87a40"); rect(15, 45, 38, 2, "#b87a40");
      const cs = ["#ff6a70", "#ffd44a", "#62c8f0", "#8ae070", "#ff9ad0", "#ffa040"];
      for (let i = 0; i < 12; i++) {
        rect(16 + i * 3, 41 + (i % 2), 2, 4 - (i % 2), cs[(i * 5 + 1) % 6]);
        rect(16 + i * 3, 41 + (i % 2), 2, 1, "#fff6d8");
      }
      rect(10, 58, 48, 4, "#8a8490"); rect(10, 58, 48, 1, "#c4bec8");
    });
    // 台
    part(() => {
      rect(13, 53, 42, 7, "#b87a40"); rect(13, 53, 42, 2, "#e8b468");
      for (let x = 18; x < 54; x += 8) rect(x, 55, 1, 5, "#8a5428");
    });
    // 菓子瓶
    [[20, ["#ff6a70", "#ffd44a", "#ff9ad0"]], [34, ["#62c8f0", "#ffffff", "#8ae070"]], [48, ["#ffa040", "#ffd44a", "#ff6a70"]]].forEach((j, n) => {
      const x = j[0];
      part(() => {
        ell(x, 49, 6, 5.5, "#cdeaf6");
        for (let k = 0; k < 9; k++) {
          const ox = (k % 3) * 3 - 3 + (k > 5 ? 1 : 0), oy = Math.floor(k / 3) * 2 - 1;
          rect(x + ox - 1, 49 + oy, 2, 2, j[1][(k + n) % 3]);
        }
        line(x - 4, 47, x - 4, 50, "#ffffff"); dot(x - 3, 46, "#ffffff");
        rect(x - 3, 42, 7, 3, "#d8343c"); rect(x - 3, 42, 7, 1, "#ff7a68");
      });
    });
    // のれん
    part(() => {
      for (let i = 0; i < 4; i++) {
        const x = 15 + i * 10;
        for (let y = 0; y < 9; y++) {
          const o = Math.round(Math.sin(p * 2 - i * 1.1 - y * 0.25) * y / 6);
          rect(x + o, 31 + y, 8, 1, y < 2 ? "#5a70c0" : y > 6 ? "#2a3470" : "#3c4a94");
          if (y >= 3 && y <= 5) rect(x + o + 3, 31 + y, y === 4 ? 4 : 2, 1, "#f4f0e8");
          dot(x + o, 31 + y, "#5a70c0");
        }
      }
    });
    // 日除け
    part(() => {
      for (let x = 7; x <= 60; x++) {
        const s = Math.floor((x - 7) / 6) % 3;
        const c = ["#e8443c", "#fff0d8", "#48a860"][s], d = ["#a82830", "#d8c4b0", "#2c7448"][s];
        const sc = Math.round(Math.sin(((x - 7) % 6 + 0.5) / 6 * Math.PI) * 2);
        rect(x, 24, 1, 5, c); rect(x, 29, 1, sc + 1, d);
      }
    });
    // 瓦屋根
    part(() => {
      poly([[12, 8], [56, 8], [63, 23], [5, 23]], (x, y) => {
        const u = ((Math.round(x + (x - 34) * (16 - y) / 30)) % 6 + 6) % 6;
        const row = Math.round(y) % 5 === 2;
        if (row) return "#323a58";
        return u === 0 ? "#3e486a" : u < 3 ? "#8490b4" : "#5c6890";
      });
      rect(11, 6, 46, 3, "#4a5478"); rect(11, 6, 46, 1, "#a8b4d4");
      for (let x = 7; x < 62; x += 6) { ell(x, 22, 2, 2, "#8490b4"); dot(x, 22, "#323a58"); }
      rect(8, 4, 5, 5, "#5c6890"); rect(55, 4, 5, 5, "#3e486a");
    });
    // 吊り風船
    const sw = Math.round(Math.sin(p) * 1.5);
    line(12, 24, 11 + sw, 34, "#f4f0e8"); line(12, 24, 8 + sw, 42, "#f4f0e8");
    part(() => { ell(11 + sw, 36, 4.2, 5, ["#a82850", "#e04870", "#ff7a98", "#ffc0d0"]); });
    part(() => { ell(8 + sw, 45, 4.2, 5, ["#1c6a9c", "#2c98d0", "#5cc4f0", "#c0ecff"]); });
    // 風車
    part(() => { rect(58, 39, 2, 22, "#d8a860"); });
    part(() => {
      const cols = ["#ff5a60", "#ffd44a", "#48b4e8", "#70d060"];
      for (let k = 0; k < 4; k++) {
        const a = p * 2 + k * Math.PI / 2;
        poly([[58, 38], [58 + Math.cos(a) * 7, 38 + Math.sin(a) * 7], [58 + Math.cos(a + 1.1) * 5, 38 + Math.sin(a + 1.1) * 5]], cols[k]);
      }
      ell(58, 38, 1.6, 1.6, "#ffffff");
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
return dagashiya_16bit;
},
function(){
const halo_sundog_16bit = (() => {
  // 幻日と光の輪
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
    const pulse = 0.5 + 0.5 * Math.sin(p * 2);
    // 淡い空
    ell(34, 34, 29, 29, (x, y) => {
      const v = y + ((Math.round(x) + Math.round(y)) % 2 ? 1.4 : -1.4);
      return v < 18 ? "#6fa8e0" : v < 29 ? "#8ac0ec" : v < 42 ? "#a8d6f4" : v < 52 ? "#c8e8fa" : "#e8f4fa";
    });
    // 幻日環の淡い帯
    for (let x = 6; x <= 62; x++) if (Math.abs(x - 34) > 4) dot(x, 34, (x + Math.floor(t / 3)) % 4 ? "#e8f6ff" : "#ffffff");
    // 虹色の輪
    ell(34, 34, 24, 24, (x, y) => {
      const r = Math.sqrt((x - 34) * (x - 34) + (y - 34) * (y - 34));
      const w = pulse * 0.6;
      const d = r - 17;
      if (d < -0.4 - w || d > 5 + w) return null;
      if (d < 0.8) return "#f0707a";
      if (d < 1.8) return "#ffab58";
      if (d < 2.8) return "#ffe766";
      if (d < 3.7) return "#8ee8a0";
      if (d < 4.6) return "#62b8f4";
      return "#a898ec";
    });
    // 太陽
    const sr = 7 + pulse;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + p / 8;
      const len = (k % 2 ? 11 : 13) + pulse * 2;
      seg(34 + Math.cos(a) * sr, 34 + Math.sin(a) * sr, 34 + Math.cos(a) * len, 34 + Math.sin(a) * len, 1.2, 0.3, "#fff6bc");
    }
    ell(34, 34, sr + 1.5, sr + 1.5, "#fff0a0");
    part(() => { ell(34, 34, sr, sr, ["#f0a028", "#ffc83c", "#ffe668", "#fff6b0", "#ffffff"]); }, "#e8982c");
    // 偽の太陽
    [-1, 1].forEach(s => {
      const x = 34 + s * 20;
      const q = 0.5 + 0.5 * Math.sin(p * 2 + s * 1.3);
      seg(x, 34, x + s * (8 + q * 2), 34, 2, 0.3, "#ffffff");
      part(() => { ell(x, 34, 4 + q * 0.8, 4.4 + q, ["#f08838", "#ffbc48", "#ffea80", "#ffffff"]); }, "#e8784c");
      spark(x, 34, q > 0.6 ? 6 : 4, "#fffbe0", "#ffffff");
    });
    // 氷の粒
    [[20, 14], [46, 11], [55, 24], [14, 26], [23, 54], [48, 52], [34, 59], [12, 43], [56, 45], [34, 9], [42, 24], [26, 45]].forEach((c, i) => {
      const k = (t + i * 7) % 24;
      if (k < 10) spark(c[0], c[1], k < 3 || k > 6 ? 1 : 2, "#ffffff", "#ffffff");
      else fx(c[0], c[1], "#dff2ff");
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
return halo_sundog_16bit;
},
function(){
const dugong_16bit = (() => {
  // ジュゴン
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
    const skin = ["#5c6078", "#7b8098", "#9ca2b6", "#bcc2d2", "#d8dce8"];
    const tail = Math.sin(p) * 4;
    const bob = Math.round(Math.sin(p) * 1);
    const chew = Math.floor(t / 4) % 2;
    // 海草の根元の砂
    part(() => { ell(14, 59, 11, 3.5, ["#a8804c", "#c8a464", "#e8cc88", "#fae4aa"]); });
    // 尾びれ
    part(() => {
      seg(45, 32 + bob, 55, 30 + bob + tail * 0.5, 7, 3, "#7b8098");
      line(45, 27 + bob, 55, 28 + bob + tail * 0.5, "#bcc2d2");
    });
    part(() => {
      const y = 30 + bob + tail;
      poly([[53, y - 2], [57, y - 6], [63, y - 13], [61, y - 5], [59, y], [61, y + 5], [63, y + 12], [57, y + 6], [53, y + 2]], (x, yy) => yy < y - 2 ? "#9ca2b6" : yy > y + 3 ? "#5c6078" : "#7b8098");
      line(57, y - 6, 62, y - 12, "#d8dce8");
    });
    // 体
    part(() => {
      ell(33, 31 + bob, 19, 14, skin);
      ell(33, 31 + bob, 19, 14, (x, y, nx, ny) => ny > 0.55 && nx < 0.5 ? (ny > 0.8 ? "#b4aab8" : "#d8ccd4") : null);
      dot(30, 21 + bob, "#eef0f8"); rect(32, 19 + bob, 5, 1, "#eef0f8");
    });
    // 頭
    part(() => {
      ell(19, 31 + bob, 12, 11.5, skin);
    });
    // 下向きの口
    part(() => {
      ell(12, 39 + bob, 8.5, 6.5, ["#7b8098", "#9ca2b6", "#bcc2d2", "#dcdde8", "#f0eef4"]);
      [[8, 40], [11, 41], [14, 40], [9, 37], [13, 37]].forEach(d => dot(d[0], d[1] + bob, "#70748c"));
      dot(8, 35 + bob, "#3c3c58"); dot(12, 34 + bob, "#3c3c58");
      rect(8, 43 + bob, 6, 1 + chew, "#6a3450");
    });
    // 目とほっぺ
    ell(19.5, 28 + bob, 2.2, 2.4, "#1c1428");
    if (t > 40 && t < 44) { rect(17, 28 + bob, 5, 1, "#1c1428"); rect(18, 26 + bob, 3, 2, "#9ca2b6"); rect(18, 29 + bob, 3, 2, "#9ca2b6"); }
    else { dot(19, 27 + bob, "#ffffff"); dot(20, 27 + bob, "#ffffff"); }
    ell(22.5, 33.5 + bob, 2.4, 1.5, "#f0a0a8");
    // 前ひれ
    const fl = Math.sin(p * 2) * 2;
    part(() => {
      seg(27, 39 + bob, 31 + fl, 49 + bob, 3.6, 2.8, "#7b8098");
      line(27, 38 + bob, 33 + fl, 47 + bob, "#bcc2d2");
    });
    // 海草
    [[6, 14, 0], [10, 20, 1.4], [15, 13, 2.6], [20, 17, 3.9], [24, 10, 5]].forEach((g0, i) => {
      part(() => {
        const n = g0[1];
        for (let k = 0; k <= n; k++) {
          const u = k / n, o = Math.sin(p * 2 + g0[2] - u * 3) * u * 2.4;
          const x = g0[0] + o, y = 58 - k;
          rect(x - 1, y, u > 0.8 ? 2 : 3, 1, i % 2 ? "#2f8a4c" : "#46a850");
          dot(x - 1, y, i % 2 ? "#56bc6c" : "#94dc68");
        }
      });
    });
    // くわえた海草
    part(() => { seg(8, 45 + bob, 5 + chew, 50 + bob, 1.2, 0.8, "#6cc85c"); seg(12, 45 + bob, 14 - chew, 49 + bob, 1.2, 0.6, "#46a850"); });
    // 泡
    [[8, 30, 0], [13, 22, 17], [44, 18, 31], [52, 50, 9], [38, 54, 25]].forEach((b, i) => {
      const k = (t + b[2]) % N;
      const y = b[1] - Math.floor(k * 16 / N), x = b[0] + Math.round(Math.sin(k * Math.PI * 4 / N));
      if (y < 4) return;
      const r = i % 2 ? 1 : 2;
      for (let a = 0; a < 8; a++) fx(x + Math.round(Math.cos(a * Math.PI / 4) * r), y + Math.round(Math.sin(a * Math.PI / 4) * r), a > 3 && a < 7 ? "#e8fbff" : "#6cc0ec");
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
return dugong_16bit;
},
function(){
const mango_sticky_rice_16bit = (() => {
  // マンゴーともち米の甘味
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
    // 皿
    part(() => {
      ell(34, 51, 30, 12, ["#3a6ca8", "#4f8cc8", "#74b0e0", "#a8d4f0"]);
      ell(34, 49, 27, 10, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? (ny < 0 ? "#b8c4dc" : "#ffffff") : (ny < -0.2 ? "#e4e8f4" : "#f8f8fc"));
    });
    // バナナの葉
    part(() => {
      poly([[9, 50], [20, 38], [40, 43], [46, 53], [24, 57]], (x, y) => (Math.round(x + y * 1.5) % 6 === 0) ? "#2c7a3c" : y < 47 ? "#62b44c" : "#46984a");
    });
    // もち米
    part(() => {
      ell(46, 44, 14, 11, ["#b8b4c4", "#dcd8e0", "#f4f0ee", "#ffffff"]);
      for (let i = 0; i < 46; i++) {
        const x = 34 + (i * 17) % 25, y = 36 + (i * 11) % 16;
        const nx = (x - 46) / 12, ny = (y - 44) / 9;
        if (nx * nx + ny * ny < 1) { dot(x, y, "#ffffff"); dot(x + 1, y, "#ffffff"); dot(x + 1, y + 1, "#c8c2d0"); }
      }
    });
    // かかったソース
    const flow = (t % 24) / 24;
    part(() => {
      ell(45, 36, 9, 4, "#fff7dc");
      seg(39, 36, 38, 42 + Math.round(flow * 3), 2, 1.5, "#fff7dc");
      seg(48, 37, 49, 45 + Math.round(Math.sin(p) * 2), 1.8, 1.3, "#fff7dc");
      seg(53, 38, 56, 43, 1.8, 1, "#fff7dc");
      rect(41, 34, 5, 1, "#ffffff"); dot(38, 37, "#ffffff");
    }, "#d8b878");
    // マンゴーの切り身
    const mango = ["#d87a10", "#f4a018", "#ffc42c", "#ffe05c", "#fff6a8"];
    [[13, 43], [19, 45], [25, 46], [31, 47]].forEach((m, i) => {
      part(() => {
        const x = m[0], y = m[1];
        poly([[x - 4, y - 7], [x + 1, y - 10], [x + 6, y - 6], [x + 8, y + 3], [x + 5, y + 9], [x + 1, y + 8], [x - 3, y]], (xx, yy) => {
          const d = (xx - x) - (yy - y) * 0.35;
          return d < -1.5 ? "#fff6a8" : d < 0.5 ? "#ffe05c" : d < 3 ? "#ffc42c" : d < 5 ? "#f4a018" : "#d87a10";
        });
        line(x - 1, y - 6, x + 2, y + 4, mango[4]);
      }, "#a85408");
    });
    // ゴマ
    [[42, 36], [50, 35], [46, 38], [53, 40]].forEach(c => { dot(c[0], c[1], "#8a5a20"); });
    // 葉
    const sw = Math.round(Math.sin(p) * 2);
    part(() => {
      seg(54, 37, 56 + sw, 27, 0.7, 0.7, "#2c7a3c");
      ell(52 + sw, 27, 5, 2.8, ["#2c7a3c", "#46a848", "#74d058", "#b0ee80"]);
      ell(60 + sw, 30, 4, 2.4, ["#2c7a3c", "#46a848", "#74d058"]);
      line(49 + sw, 28, 55 + sw, 26, "#c8f0a0");
    });
    // ソース注ぎ
    const tilt = -0.55 + Math.sin(p) * 0.06;
    part(() => {
      xf(tilt, 34, 14, 0, 0);
      seg(39, 11, 45, 13, 1.6, 1.6, "#c8d0e4");
      poly([[23, 9], [39, 9], [36, 20], [28, 20]], (x, y) => x < 28 ? "#ffffff" : x < 34 ? "#e4e8f4" : "#b4bcd4");
      ell(31, 9, 8, 2.4, "#fff7dc");
      poly([[24, 8], [20, 11], [25, 13]], "#e4e8f4");
      rect(27, 13, 10, 2, "#4f8cc8");
      xf(0, 0, 0, 0, 0);
    });
    // 注がれる筋
    for (let y = 17; y <= 34; y++) {
      const w = (y + 48 - t * 2) % 8 < 2 ? 1 : 0;
      const x = 27 + Math.round(Math.sin(y * 0.3 - p * 2) * 0.8) + Math.round((y - 17) * 0.55);
      rect(x, y, 2 + w, 1, "#fff7dc");
      dot(x - 1, y, "#d8b878"); dot(x + 2 + w, y, "#d8b878");
      dot(x, y, "#ffffff");
    }
    if (t % 12 < 6) { fx(33, 33, "#ffffff"); fx(48, 31, "#fff7dc"); }
    spark(17, 37, t % 24 < 6 ? 2 : 0, "#fffbd0", "#ffffff");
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
return mango_sticky_rice_16bit;
},
function(){
const rakugo_teller_16bit = (() => {
  // 落語家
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
    // すする周期: 箸(扇子)を器(手ぬぐい)から口へ
    const c = t % 24;
    const up = c < 8 ? c / 8 : c < 18 ? 1 : (24 - c) / 6;
    const slurp = c >= 8 && c < 18;
    const lean = Math.round(up * 2);
    const kimono = ["#1c2450", "#2c3a74", "#40529a", "#5c72c0"];
    // 座布団
    part(() => {
      poly([[10, 49], [58, 49], [64, 59], [4, 59]], (x, y) => y < 52 ? "#d04a58" : "#b83446");
      poly([[4, 59], [64, 59], [62, 63], [6, 63]], "#7a1c38");
      line(10, 49, 58, 49, "#ff8a84");
      rect(32, 59, 4, 2, "#ffd24a");
    });
    part(() => { ell(6, 61, 2, 2.4, "#ffd24a"); ell(62, 61, 2, 2.4, "#e8a82c"); });
    // 正座の脚
    part(() => {
      ell(34, 51, 23, 8, kimono);
      line(34, 46, 34, 57, "#1c2450");
    });
    // 胴
    part(() => {
      poly([[24, 28], [44, 28], [50, 49], [18, 49]], (x, y) => x < 27 ? "#5c72c0" : x < 40 ? "#40529a" : "#2c3a74");
      poly([[28, 28], [40, 28], [34, 40]], "#f4f0e8");
      poly([[31, 28], [37, 28], [34, 34]], "#f4c8a0");
      line(27, 28, 34, 41, "#1c2450"); line(41, 28, 34, 41, "#1c2450");
      rect(21, 43, 27, 4, "#c89a3c"); rect(21, 43, 27, 1, "#ffdc7a");
    });
    // 頭
    part(() => {
      ell(34, 17 + lean, 13, 12.5, ["#c8845c", "#e8aa7c", "#f8c89c", "#ffe0bc"]);
      ell(21.5, 19 + lean, 2.5, 3, "#f0b88c"); ell(46.5, 19 + lean, 2.5, 3, "#e0a074");
    });
    part(() => {
      ell(34, 11 + lean, 13.5, 8.5, (x, y, nx, ny) => y > 12 + lean && Math.abs(x - 34) < 10 ? null : (nx + ny < -0.6 ? "#6a5c78" : nx > 0.5 ? "#241a30" : "#3c3048"));
      rect(21, 12 + lean, 3, 6, "#3c3048"); rect(44, 12 + lean, 3, 6, "#241a30");
      line(30, 6 + lean, 27, 12 + lean, "#6a5c78");
    });
    // 顔
    const ey = 17 + lean;
    rect(26, ey - 3, 5, 1, "#3c2430"); rect(38, ey - 3, 5, 1, "#3c2430");
    if (slurp) {
      line(26, ey + 1, 28, ey, "#1c1428"); line(28, ey, 30, ey + 1, "#1c1428");
      line(38, ey + 1, 40, ey, "#1c1428"); line(40, ey, 42, ey + 1, "#1c1428");
    } else {
      rect(27, ey - 1, 3, 3, "#1c1428"); rect(39, ey - 1, 3, 3, "#1c1428");
      dot(27, ey - 1, "#ffffff"); dot(39, ey - 1, "#ffffff");
    }
    ell(25, ey + 5, 2.4, 1.6, "#f49088"); ell(43.5, ey + 5, 2.4, 1.6, "#f49088");
    dot(34, ey + 3, "#c8845c");
    if (slurp) { ell(34, ey + 7, 2.2, 2.2, "#7a2030"); dot(34, ey + 8, "#f07080"); }
    else { rect(31, ey + 6, 7, 1, "#7a2030"); dot(30, ey + 5, "#7a2030"); dot(38, ey + 5, "#7a2030"); }
    // 手ぬぐいを持つ左手（器）
    part(() => {
      seg(23, 32, 14, 41, 4.5, 4.5, "#40529a");
      seg(14, 41, 22, 43, 4, 3.5, "#2c3a74");
      line(21, 29, 11, 39, "#5c72c0");
    });
    part(() => {
      poly([[17, 36], [30, 36], [29, 44], [18, 44]], (x, y) => y < 38 ? "#ffffff" : x > 26 ? "#c8c4d4" : "#eeeaf0");
      rect(19, 40, 10, 2, "#4f8cc8");
    });
    part(() => { ell(23, 44, 4, 2.8, ["#e8aa7c", "#f8c89c", "#ffe0bc"]); });
    // 扇子を持つ右手
    const hx = Math.round(42 - up * 2), hy = Math.round(39 - up * 8);
    part(() => {
      seg(45, 32, 53, 42, 4.5, 4.5, "#2c3a74");
      seg(53, 42, hx + 3, hy + 2, 3.8, 3, "#40529a");
    });
    const tx = Math.round(27 + up * 7), ty = Math.round(36 - up * 12) + (up > 0.9 ? lean : 0);
    part(() => {
      seg(hx + 1, hy, tx, ty, 1.5, 1.2, "#e8c47c");
      line(hx, hy - 1, tx, ty - 1, "#fff0c4");
      dot(tx, ty, "#8a5a2c");
    });
    part(() => { ell(hx, hy + 1, 3.4, 3, ["#e8aa7c", "#f8c89c", "#ffe0bc"]); });
    // すする麺の気配
    if (slurp) {
      const o = (c % 4 < 2) ? 0 : 1;
      for (let k = 0; k < 4; k++) { fx(52 + k, 17 - k + o, "#ffb84a"); fx(53 + k, 23 + o, "#ffb84a"); fx(52 + k, 28 + k / 2 - o, "#ffb84a"); }
      for (let y = 0; y < 6; y++) fx(30 + Math.round(Math.sin((y + c) * 1.4)), ty + 2 + y, "#f8e0a0");
    } else {
      // 湯気
      for (let k = 0; k < 3; k++) {
        const u = (t + k * 8) % 24;
        fx(12 + k * 3 + Math.round(Math.sin(u / 3)), 34 - u / 2, "#d8e0f4");
        fx(12 + k * 3 + Math.round(Math.sin((u + 2) / 3)), 33 - u / 2, "#d8e0f4");
      }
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
return rakugo_teller_16bit;
},
function(){
const daphnia_16bit = (() => {
  // ミジンコ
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
    // 24コマごとの跳ねる泳ぎ
    const c = t % 24;
    const hop = c < 6 ? -c : c < 24 ? -6 + (c - 6) / 3 : 0;
    const dy = Math.round(hop) + 3;
    const beat = c < 6 ? c / 6 : 1 - (c - 6) / 18;
    const gl = ["#5aa8c0", "#84ccd8", "#aee6e8", "#d4f6f2", "#f4ffff"];
    // 尾の棘
    part(() => { seg(43, 46 + dy, 56, 57 + dy, 2.2, 0.5, "#84ccd8"); line(43, 45 + dy, 54, 54 + dy, "#d4f6f2"); });
    // 奥の触角
    const antenna = (ox, oy, ang, col, hi) => {
      part(() => {
        const ex = ox + Math.cos(ang) * 13, ey = oy + Math.sin(ang) * 13;
        seg(ox, oy, ex, ey, 2.6, 1.8, col);
        [-0.55, 0.05, 0.6].forEach(d => {
          const bx = ex + Math.cos(ang + d) * 10, by = ey + Math.sin(ang + d) * 10;
          seg(ex, ey, bx, by, 1.2, 0.5, col);
          seg((ex + bx) / 2, (ey + by) / 2, (ex + bx) / 2 + Math.cos(ang + d + 0.8) * 5, (ey + by) / 2 + Math.sin(ang + d + 0.8) * 5, 0.6, 0.4, hi);
        });
        line(ox, oy - 1, ex, ey - 1, hi);
      }, "#2c6c8c");
    };
    antenna(34, 25 + dy, -1.9 + beat * 2.0, "#5aa8c0", "#aee6e8");
    // 体
    part(() => {
      ell(36, 34 + dy, 16, 18, gl);
      ell(36, 34 + dy, 13, 15, (x, y, nx, ny) => (Math.round(x) + Math.round(y)) % 7 === 0 && nx > 0.1 ? "#84ccd8" : nx + ny < -0.9 ? "#f4ffff" : "#c4eeee");
    }, "#2c6c8c");
    // 頭と口先
    part(() => {
      ell(24, 25 + dy, 11, 10, gl);
      poly([[14, 26 + dy], [22, 30 + dy], [13, 39 + dy], [17, 32 + dy]], "#aee6e8");
    }, "#2c6c8c");
    // 腸
    const pts = [[25, 31], [31, 28], [38, 29], [43, 34], [44, 41], [40, 46], [36, 45]];
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1] + dy, pts[i + 1][0], pts[i + 1][1] + dy, 3, 3, "#2c6c48");
    }
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1] + dy, pts[i + 1][0], pts[i + 1][1] + dy, 1.9, 1.9, "#64b450");
      const u = ((t / 8) % 1);
      dot(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u + dy - 1, "#c8ec70");
    }
    // 心臓と卵
    const hb = t % 6 < 3 ? 3 : 2.2;
    ell(41, 24 + dy, hb, hb, "#f0606c"); dot(40, 23 + dy, "#ffc0c4");
    [[30, 39], [34, 41], [31, 44]].forEach(e => { ell(e[0], e[1] + dy, 2.2, 2.2, ["#d8a040", "#f8cc60", "#fff0a0"]); });
    // 脚
    for (let i = 0; i < 4; i++) {
      const o = Math.sin(p * 6 + i * 1.3) * 2;
      line(23 + i * 2, 36 + i * 3 + dy, 26 + i * 2 + o, 40 + i * 3 + dy, "#3c8ca8");
    }
    // 一つ目
    part(() => { ell(20, 22 + dy, 5.5, 5.5, ["#100c1c", "#1c1430", "#3c3460", "#645c90"]); }, "#2c6c8c");
    rect(17, 19 + dy, 2, 2, "#ffffff"); dot(22, 24 + dy, "#b8b0e8");
    // 体のつや
    line(46, 25 + dy, 49, 31 + dy, "#ffffff"); dot(49, 34 + dy, "#ffffff");
    // 手前の触角
    antenna(30, 28 + dy, -0.75 + beat * 1.5, "#84ccd8", "#d4f6f2");
    // 水の粒
    [[8, 50], [56, 14], [11, 10], [58, 40], [24, 60]].forEach((b, i) => {
      const y = b[1] - ((t + i * 11) % 24) / 4;
      fx(b[0], y, "#8cd0f0"); fx(b[0] + 1, y, "#d8f4ff"); fx(b[0], y + 1, "#8cd0f0"); fx(b[0] + 1, y + 1, "#8cd0f0");
    });
    if (c > 1 && c < 8) for (let k = 0; k < 3; k++) line(30 + k * 7, 57 - k, 30 + k * 7, 60 - k, "#a8e0f4");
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
return daphnia_16bit;
},
function(){
const height_meter_16bit = (() => {
  // 身長計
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
    // 下降→こつん→停止→上昇
    const top = 10, low = 31;
    let y;
    if (t < 6) y = top;
    else if (t < 20) { const u = (t - 6) / 14; y = top + (low - top) * u * u; }
    else if (t < 24) y = low - [2, 1, 0, 0][t - 20];
    else if (t < 32) y = low;
    else { const u = (t - 32) / 16; y = low - (low - top) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
    y = Math.round(y);
    const steel = ["#8c94ac", "#b4bcd0", "#d8dee8", "#ffffff"];
    // 台
    part(() => {
      poly([[10, 52], [54, 52], [60, 58], [5, 58]], (x, yy) => yy < 54 ? "#ffffff" : "#e8e8f0");
      poly([[5, 58], [60, 58], [59, 63], [6, 63]], (x, yy) => yy < 60 ? "#b4bcd0" : "#8c94ac");
    });
    // 足形マット
    ell(28, 55, 13, 2.6, "#62c4b4");
    ell(23, 55, 4, 1.4, "#2c8c84"); ell(33, 55, 4, 1.4, "#2c8c84");
    dot(19, 54, "#2c8c84"); dot(37, 54, "#2c8c84");
    // 支柱
    part(() => {
      rect(41, 7, 12, 47, (x, yy) => x < 43 ? "#ffffff" : x < 49 ? "#fff0b8" : "#e8c468");
      for (let k = 11; k < 52; k += 3) {
        const long = (k - 11) % 9 === 0;
        rect(41, k, long ? 7 : 4, 1, "#3c3450");
        if (long) rect(49, k - 1, 2, 3, "#d84048");
      }
    });
    part(() => { rect(40, 3, 14, 5, "#48a8d8"); rect(40, 3, 14, 2, "#8cd4f4"); });
    part(() => { rect(39, 50, 16, 5, "#48a8d8"); rect(39, 50, 16, 1, "#8cd4f4"); rect(50, 51, 5, 4, "#2c78a8"); });
    // 頭当て板
    part(() => {
      rect(13, y + 2, 28, 5, (x, yy) => yy < y + 4 ? "#ff8a70" : yy < y + 6 ? "#e8484c" : "#a82838");
      rect(14, y + 2, 24, 1, "#ffc4a8");
      rect(10, y + 3, 4, 3, "#e8484c");
    });
    part(() => {
      rect(38, y - 1, 17, 11, (x, yy) => x < 40 ? steel[3] : x < 49 ? steel[2] : steel[1]);
      rect(40, y + 2, 9, 5, "#2c3450"); rect(41, y + 3, 7, 1, "#8ce8a0"); rect(41, y + 5, 4, 1, "#8ce8a0");
      ell(52, y + 4, 2, 2, ["#a82838", "#e8484c", "#ff8a70"]);
    });
    // こつん
    if (t >= 20 && t < 28) {
      const r = (t - 20) >> 1;
      const yy = low + 9;
      [[14 - r, yy + r], [22, yy + 2 + r], [31 + r, yy + r]].forEach(q => { spark(q[0], q[1], t < 24 ? 2 : 1, "#ffc828", "#fff4a0"); });
      for (let k = 0; k < 4; k++) { fx(8 - r, low + 2 - k - r, "#ffc828"); fx(9 - r - k, low + 6, "#ffc828"); }
    }
    if (t >= 6 && t < 20) { for (let k = 0; k < 4; k++) { fx(16, y - 3 - k, "#9cc8f0"); fx(26, y - 5 - k, "#9cc8f0"); fx(36, y - 3 - k, "#9cc8f0"); } }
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
return height_meter_16bit;
}
]);
