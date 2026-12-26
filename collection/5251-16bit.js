window.pixelBatch("5251-16bit",[
function(){
const dala_horse_16bit = (() => {
  const S = 68, PX = 0, PY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const tilt = 0.07 * Math.sin(ph);
    const lit = Math.floor(f / 8) % 3;
    const bev = { "#d02432": ["#ff7a62", "#8c1224"] };
    part(() => {
      // 奥の脚
      poly([[20, 40], [28, 40], [27, 57], [21, 57]], RED[1]);
      poly([[42, 40], [50, 40], [49, 57], [43, 57]], RED[1]);
    });
    part(() => {
      ell(30, 37, 20, 11.5, RED[2]);
      poly([[10, 34], [20, 34], [20, 44], [16, 62], [9, 62], [11, 46]], RED[2]);
      poly([[36, 36], [50, 34], [52, 46], [50, 62], [43, 62], [41, 46]], RED[2]);
      poly([[10, 36], [15, 29], [22, 28], [16, 40]], RED[2]);
    }, bev);
    xf(tilt, 44, 36);
    part(() => {
      poly([[34, 31], [38, 18], [44, 10], [52, 10], [62, 20], [62, 25], [58, 28], [51, 22], [52, 34], [50, 40], [40, 40]], RED[2]);
      poly([[43, 12], [44, 4], [49, 11]], RED[2]);
    }, bev);
    // たてがみと手綱
    const mane = [BLUE[2], WHITE, GREEN[2]];
    for (let i = 0; i < 6; i++) {
      const x = 42 - i * 1.6, y = 12 + i * 3.6;
      seg(x, y, x + 3.5, y + 1.5, 1.4, 1, mane[i % 3]);
    }
    seg(54, 15, 58, 25, 0.8, 0.8, GOLD[2]);
    seg(54, 16, 46, 28, 0.6, 0.6, GOLD[2]);
    ell(51, 16, 2.6, 2.6, WHITE);
    rect(51, 15, 2, 2, K);
    dot(51, 15, WHITE);
    rect(60, 23, 1, 2, RED[0]);
    noxf();
    // 花模様の鞍
    part(() => {
      poly([[20, 27], [40, 27], [39, 40], [35, 43], [30, 40], [25, 43], [21, 40]], CREAM[4]);
      rect(20, 27, 21, 3, BLUE[2]);
      rect(20, 27, 21, 1, BLUE[3]);
    });
    for (let x = 22; x < 40; x += 3) dot(x, 29, WHITE);
    const flower = (x, y, c, on) => {
      const pet = on ? c[4] || c[3] : c[2];
      ell(x - 2, y, 1.6, 1.6, pet); ell(x + 2, y, 1.6, 1.6, pet);
      ell(x, y - 2, 1.6, 1.6, pet); ell(x, y + 2, 1.6, 1.6, pet);
      rect(x - 1, y, 3, 1, on ? WHITE : GOLD[2]);
      dot(x, y, on ? GOLD[2] : GOLD[1]);
    };
    flower(30, 35, RED, lit === 0);
    flower(23, 34, BLUE, lit === 1);
    flower(37, 34, GREEN, lit === 2);
    seg(26, 39, 28, 38, 0.8, 0.8, GREEN[2]);
    seg(34, 39, 32, 38, 0.8, 0.8, GREEN[2]);
    // 尻と脚の飾り
    for (const [x, y] of [[13, 36], [12, 56], [45, 56], [48, 40]]) {
      dot(x, y, WHITE); dot(x + 1, y + 1, BLUE[3]); dot(x - 1, y + 1, GREEN[3]); dot(x, y + 2, WHITE);
    }
    rect(10, 59, 7, 1, GOLD[2]);
    rect(43, 59, 8, 1, GOLD[2]);
    const spot = [[30, 31], [23, 30], [37, 30]][lit];
    if (f % 8 < 5) sparkle(spot[0] + 1, spot[1], f % 8 === 2 ? 3 : 2, GOLD[3]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dala_horse_16bit;
},
function(){
const dogu_figure_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const CLAY = ["#5a2c22", "#8a4a30", "#b46c42", "#d4915a", "#eeb97c"];
    const glow = Math.sin(ph * 2) > 0.3 ? 2 : Math.sin(ph * 2) > -0.4 ? 1 : 0;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    xf(0, 0, 0, 0, bob);
    // 脚
    part(() => {
      ell(25, 52, 7.5, 9, CLAY); ell(43, 52, 7.5, 9, CLAY);
      ell(24, 60, 5.5, 3, CLAY); ell(44, 60, 5.5, 3, CLAY);
    });
    // 腕と胴
    part(() => { ell(14, 38, 5.5, 8, CLAY); ell(54, 38, 5.5, 8, CLAY); ell(12, 45, 3.5, 3, CLAY); ell(56, 45, 3.5, 3, CLAY); });
    part(() => {
      poly([[18, 31], [50, 31], [43, 42], [42, 45], [48, 52], [20, 52], [26, 45], [25, 42]], (x, y) => pick(CLAY, 0.82 - (x - 20) / 48 - Math.max(0, y - 40) / 90));
    });
    part(() => { ell(19, 33, 7.5, 5.5, CLAY); ell(49, 33, 7.5, 5.5, CLAY); });
    // 冠
    part(() => {
      ell(34, 8, 5.5, 4.5, CLAY);
      ell(27, 11, 3.5, 3.5, CLAY); ell(41, 11, 3.5, 3.5, CLAY);
      rect(25, 10, 19, 5, CLAY[2]);
      rect(25, 13, 19, 1, CLAY[1]);
    });
    dot(34, 7, CLAY[0]); dot(33, 8, CLAY[0]); dot(35, 8, CLAY[0]); dot(34, 9, CLAY[0]);
    // 顔
    part(() => { ell(34, 22, 17, 11, CLAY); });
    part(() => { ell(25.5, 22, 8, 7, CLAY[3]); ell(42.5, 22, 8, 7, CLAY[3]); }, { "#d4915a": ["#eeb97c", "#8a4a30"] });
    const slit = ["#b06a1c", "#ffc23a", "#fff6b0"][glow];
    for (const x of [25.5, 42.5]) {
      ell(x, 22, 6, 5, CLAY[1]);
      ell(x, 21.6, 5, 3.8, CLAY[2]);
      rect(x - 5.5, 22, 12, 1, K);
      rect(x - 4.5, 23, 10, 1, slit);
      rect(x - 4.5, 21, 10, 1, glow === 2 ? GOLD[2] : CLAY[1]);
    }
    rect(33, 26, 3, 2, CLAY[4]); rect(33, 29, 3, 2, K); dot(34, 29, CLAY[0]);
    // 縄模様（順に浮かぶ）
    const wave = Math.floor(f / 6) % 4;
    const rows = [
      [[29, 35], [31, 36], [33, 37], [35, 37], [37, 36], [39, 35]],
      [[34, 40], [34, 42], [34, 44], [31, 40], [37, 40]],
      [[25, 48], [28, 47], [31, 47], [34, 47], [37, 47], [40, 47], [43, 48]],
      [[16, 32], [19, 30], [22, 32], [19, 35], [49, 30], [46, 32], [52, 32], [49, 35], [22, 52], [25, 54], [46, 52], [43, 54]]
    ];
    rows.forEach((r, k) => {
      for (const [x, y] of r) {
        dot(x, y, k === wave ? "#ffe0a8" : CLAY[0]);
        dot(x, y + 1, k === wave ? CLAY[4] : CLAY[3]);
      }
    });
    noxf();
    if (glow === 2) {
      sparkle(21, 23 + bob, 2, GOLD[2]);
      sparkle(47, 23 + bob, 2, GOLD[2]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dogu_figure_16bit;
},
function(){
const harmonium_16bit = (() => {
  const S = 68, PX = 0, PY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = Math.round(5 + 4 * Math.sin(ph * 2));
    const key = [0, 1, 2, 4, 3, 5, 4, 2][Math.floor(f / 6) % 8];
    const press = f % 6 < 4 ? 1 : 0;
    // ふいご（左を蝶番にして開閉）
    const top = 22 - open;
    part(() => {
      poly([[10, 27], [56, top + 2], [56, 29], [10, 29]], (x, y) => {
        const edge = 27 - (x - 10) / 46 * (25 - top);
        const k = (y - edge) / Math.max(1, 29 - edge);
        return Math.floor(k * 5) % 2 ? "#5c1f2c" : "#a8434a";
      });
    });
    part(() => {
      seg(10, 26, 57, top, 2.2, 2.2, WOOD);
    });
    // 本体
    part(() => { box(7, 28, 54, 29, [WOOD[1], WOOD[2], WOOD[3], WOOD[4]], 2); });
    part(() => { box(9, 57, 8, 5, [WOOD[0], WOOD[1], WOOD[2], WOOD[3]]); box(51, 57, 8, 5, [WOOD[0], WOOD[1], WOOD[2], WOOD[3]]); });
    // 鍵盤
    part(() => { rect(11, 31, 46, 11, CREAM[4]); });
    for (let i = 0; i < 9; i++) {
      const x = 11 + i * 5;
      const down = i === key + 2 && press;
      if (down) { rect(x, 31, 5, 2, WOOD[0]); rect(x, 33, 5, 9, CREAM[2]); }
      else rect(x, 40, 5, 2, CREAM[1]);
      rect(x + 4, 31, 1, 11, GRAY[2]);
    }
    for (let i = 0; i < 8; i++) {
      if (i === 2 || i === 6) continue;
      rect(14 + i * 5, 31, 3, 6, K);
      rect(15 + i * 5, 31, 1, 4, GRAY[1]);
    }
    rect(9, 43, 50, 1, K);
    rect(9, 44, 50, 1, GOLD[2]);
    // 前板の透かし
    part(() => { box(13, 46, 42, 8, [WOOD[0], WOOD[0], WOOD[1], WOOD[1]], 2); });
    for (let x = 17; x < 52; x += 7) {
      dot(x, 49, GOLD[2]); dot(x - 1, 50, GOLD[1]); dot(x + 1, 50, GOLD[1]); dot(x, 51, GOLD[0]); dot(x, 50, GOLD[3]);
      dot(x + 3, 48, GOLD[0]); dot(x + 4, 51, GOLD[0]);
    }
    for (const [x, y] of [[9, 30], [58, 30], [9, 54], [58, 54]]) dot(x, y, GOLD[3]);
    // ふいごを押す手
    const hy = Math.round(26 - (25 - top) * (44 / 47));
    part(() => {
      ell(50, hy - 2, 4.5, 3.2, SKIN);
      seg(52, hy - 3, 58, hy - 4, 2.4, 2.4, SKIN);
      seg(58, hy - 4, 62, hy - 4, 3, 3, BLUE);
      seg(47, hy - 2, 45, hy + 1, 1.3, 1.1, SKIN);
    });
    // 鍵盤を弾く手
    const hx = 23 + key * 5, dy = press;
    part(() => {
      seg(hx + 3, 45 + dy, hx + 6, 54, 3.4, 3.6, SKIN);
      seg(hx + 6, 54, hx + 8, 60, 4, 4, BLUE);
      ell(hx + 3, 43 + dy, 5, 3.6, SKIN);
      for (let k = -1; k <= 2; k++) seg(hx + k * 2.6, 42 + dy, hx + k * 2.6 - 1, 37 + dy + (k === -1 ? 0 : 1), 1.1, 1, SKIN);
    });
    // 音符
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const x = Math.round(10 + k * 9 + Math.sin(t * TAU) * 2), y = Math.round(18 - t * 11);
      const c = k ? BLUE[3] : GOLD[2];
      for (const [a, b] of [[0, 3], [1, 3], [0, 4], [1, 4], [2, 3], [2, 2], [2, 1], [2, 0], [3, 0], [4, 1]]) glint(x + a, y + b, c);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return harmonium_16bit;
},
function(){
const ney_flute_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const REED = ["#6a4520", "#9a6c30", "#c89848", "#e8c270", "#fbe6a4"];
    const bob = Math.round(Math.sin(ph));
    const A = [46, 14], B = [14, 55];
    const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + bob];
    const p0 = at(0), p1 = at(1);
    part(() => { seg(p0[0], p0[1], p1[0], p1[1], 4.3, 5, REED); });
    // 吹き口
    const m = at(0.04), m2 = at(-0.05);
    part(() => { seg(m2[0], m2[1], m[0], m[1], 4.4, 4.8, ["#241a2e", "#4a3a50", "#7a6478", "#b8a4b4"]); });
    // 節
    const lit = Math.floor(f / 8) % 6;
    [0.17, 0.32, 0.47, 0.62, 0.77, 0.92].forEach((t, i) => {
      const q = at(t), on = i === lit;
      const nx = 4.6 * 0.79, ny = 4.6 * 0.62;
      seg(q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny, 1.2, 1.2, on ? "#fff6c0" : REED[0]);
      line(q[0] - nx + 1, q[1] - ny + 2, q[0] + nx - 1, q[1] + ny + 1, on ? GOLD[2] : REED[4]);
      if (on) sparkle(q[0] - 3, q[1] - 2, f % 8 > 2 && f % 8 < 6 ? 3 : 1, GOLD[2]);
    });
    // 指穴
    for (const t of [0.4, 0.54, 0.69, 0.84]) {
      const q = at(t);
      ell(q[0] + 0.5, q[1] + 0.5, 1.6, 1.6, K);
      dot(q[0] + 1, q[1] + 2, REED[4]);
    }
    // 息の白い筋
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const x = 62 - t * 10, y = 4 + k * 4 + t * (8 - k * 3) + bob;
      for (let i = 0; i < 5; i++) glint(x + i, y - i * 0.45, i < 2 ? WHITE : "#c4dcf4");
    }
    // 音の曲線
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const col = [BLUE[3], "#c98cf0", GREEN[3]][k];
      const n = 6 + Math.round(t * 12);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5;
        const x = 22 + t * 30 + u * 8 + Math.sin(u * TAU * 1.5 + ph * 2) * 2;
        const y = 56 - t * 14 + u * 10 + k;
        glint(x, y, col);
        glint(x + 1, y, col);
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ney_flute_16bit;
},
function(){
const autoharp_16bit = (() => {
  const S = 68, PX = 0, PY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const step = f % 24;
    const bar = Math.floor(f / 24) % 2 ? 3 : 1;
    const down = step < 18 ? 1 : 0;
    part(() => {
      poly([[9, 8], [37, 8], [61, 54], [61, 61], [7, 61], [7, 8]], (x, y) => {
        if (y < 11 || x < 10) return WOOD[4];
        if (y > 58) return WOOD[0];
        return (Math.floor(x + Math.sin(y / 6) * 2) % 7) ? WOOD[3] : WOOD[2];
      });
    });
    // 左の調律ピン側と右斜めの駒
    part(() => { rect(10, 11, 5, 47, WOOD[1]); rect(10, 11, 1, 47, WOOD[2]); });
    for (let y = 14; y < 57; y += 4) { dot(12, y, GRAY[4]); dot(13, y, GRAY[2]); }
    part(() => { seg(38, 12, 57, 52, 2, 2, ["#1a1020", "#3a2838", "#5c4658"]); });
    ell(43, 49, 6, 6, GOLD[1]); ell(43, 49, 4.6, 4.6, K); ell(43, 50, 3, 3, "#4a2c30");
    // 弦
    const RAIN = ["#ff5a5a", "#ff9c32", "#ffe04a", "#6ede5a", "#4ad8e8", "#5a8cff", "#c06cf0"];
    const pickY = step < 14 ? 12 + step * 3 : 51 - (step - 14) * 3.9;
    for (let i = 0; i < 10; i++) {
      const y = 14 + i * 4;
      const x1 = 37 + (y - 10) * 0.48;
      const passed = step < 14 ? pickY - y : 24;
      const ring = passed >= 0 && step < 22 && passed < 34;
      const col = ring ? RAIN[(i + Math.floor(f / 2)) % 7] : GRAY[4];
      for (let x = 15; x <= x1; x++) {
        const w = ring ? Math.round(Math.sin((x - 15) / (x1 - 15) * Math.PI) * Math.sin(x * 0.9 + f * 2.4) * 0.8) : 0;
        dot(x, y + w, col);
      }
    }
    // 和音の押し棒
    for (let k = 0; k < 4; k++) {
      const x = 17 + k * 5;
      const d = k === bar && down ? 2 : 0;
      const L = 12 + d, H = 49 + d;
      part(() => { box(x, L, 4, H - L, d ? [K, "#2c1c34", "#46304c", "#6a4c70"] : ["#2c1c34", "#4c385a", "#6e5880", "#a08cb4"], 1); });
      for (let j = 0; j < 4; j++) rect(x + 1, L + 4 + j * 9, 2, 3, d && j === 1 ? GOLD[3] : CREAM[3]);
    }
    // 爪を持つ手
    const py = Math.round(pickY);
    part(() => {
      poly([[40, py - 1], [46, py - 4], [46, py + 3]], RED[3]);
      ell(49, py, 4.6, 3.8, SKIN);
      seg(46, py - 2, 43, py - 1, 1.5, 1.2, SKIN);
      seg(51, py + 1, 58, py + 3, 3, 3, SKIN);
      seg(58, py + 3, 62, py + 4, 3.4, 3.4, BLUE);
    });
    if (step < 14) {
      sparkle(38, py, step % 3 === 0 ? 3 : 2, RAIN[step % 7]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return autoharp_16bit;
},
function(){
const toy_doctor_kit_16bit = (() => {
  const S = 68, PX = 0, PY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 14) % 48;
    const open = t < 6 ? t / 6 : t < 38 ? 1 : t < 44 ? (44 - t) / 6 : 0;
    const hop = open >= 1 ? Math.abs(Math.sin((t - 6) * Math.PI / 16)) : 0;
    const WH = ["#a9b4cc", "#dce4f2", "#f4f8ff", WHITE];
    const rise = Math.round(open * 18 + hop * 5);
    // ふた（後ろ）
    const lidY = Math.round(34 - open * 22);
    if (open > 0.02) {
      part(() => {
        poly([[14, lidY], [54, lidY], [59, 37], [9, 37]], WH[1]);
        poly([[16, lidY + 3], [52, lidY + 3], [55, 35], [13, 35]], "#8fc4ee");
      }, { "#dce4f2": [WHITE, "#a9b4cc"] });
      part(() => { box(27, lidY - 3, 14, 4, [RED[1], RED[2], RED[3], RED[4]], 1); });
    }
    if (open > 0.3) {
      // 聴診器
      const y = 46 - rise;
      part(() => {
        seg(13, y - 2, 14, y + 7, 1.8, 1.8, BLUE);
        seg(14, y + 7, 20, y + 11, 1.8, 1.8, BLUE);
        seg(20, y + 11, 26, y + 6, 1.8, 1.8, BLUE);
        seg(26, y + 6, 26, y - 2, 1.8, 1.8, BLUE);
        seg(20, y + 11, 29, y + 14, 1.8, 1.8, BLUE);
        ell(13, y - 3, 2.6, 2.6, RED); ell(26, y - 3, 2.6, 2.6, RED);
        ell(30, y + 13, 5.5, 5.5, GOLD);
      });
      ell(30, y + 13, 3, 3, GRAY[3]); dot(29, y + 12, WHITE);
      // 注射の玩具
      const y2 = 44 - Math.round(open * 16 + Math.abs(Math.sin((t + 2) * Math.PI / 16)) * 6 * (open >= 1 ? 1 : 0));
      xf(0.6, 46, y2 + 6);
      part(() => {
        seg(46, y2 - 6, 46, y2 - 2, 1.5, 1.5, GREEN);
        box(42, y2 - 8, 9, 3, [GREEN[1], GREEN[2], GREEN[3], GREEN[4]]);
        box(42, y2 - 2, 9, 15, ["#c05a80", "#ff9cc0", "#ffc4da", "#ffe8f2"], 2);
        box(40, y2 - 2, 13, 3, [GOLD[0], GOLD[1], GOLD[2], GOLD[3]]);
        box(44, y2 + 13, 5, 4, [GOLD[0], GOLD[2], GOLD[2], GOLD[3]]);
        seg(46, y2 + 17, 46, y2 + 21, 0.9, 0.7, GRAY[3]);
      });
      for (let k = 0; k < 4; k++) rect(43, y2 + 3 + k * 3, 3, 1, WHITE);
      noxf();
    }
    // 箱
    part(() => { box(8, 37, 52, 23, WH, 3); });
    rect(10, 41, 48, 1, GRAY[2]);
    part(() => {
      ell(30.5, 49, 4.4, 4.2, RED[2]); ell(37.5, 49, 4.4, 4.2, RED[2]);
      poly([[26, 50], [42, 50], [34, 57]], RED[2]);
    });
    rect(28, 47, 2, 2, RED[4]); dot(30, 46, WHITE);
    for (const x of [13, 52]) { part(() => { box(x, 37, 4, 7, [GOLD[0], GOLD[1], GOLD[2], GOLD[3]]); }); }
    if (open <= 0.02) {
      part(() => { box(8, 30, 52, 8, WH, 3); });
      part(() => { box(25, 24, 18, 4, [RED[1], RED[2], RED[3], RED[4]], 1); box(25, 26, 3, 5, [RED[1], RED[2], RED[3], RED[4]], 0); box(40, 26, 3, 5, [RED[1], RED[2], RED[3], RED[4]], 0); });
    }
    if (open >= 1 && t % 8 < 4) {
      sparkle(7, 17 + (t % 16 < 8 ? 0 : 4), 2, GOLD[2]);
      sparkle(61, 24 - (t % 16 < 8 ? 0 : 5), 2, BLUE[3]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toy_doctor_kit_16bit;
},
function(){
const pond_yacht_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const tilt = 0.09 * Math.sin(ph * 2);
    const bob = Math.round(1.4 * Math.sin(ph * 2 + 1));
    const dx = Math.round(2 * Math.sin(ph));
    // 水面
    part(() => {
      ell(34, 54, 29, 8.5, BLUE[2]);
      ell(34, 52, 25, 5, BLUE[3], [BLUE[2]]);
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 17 + t * 11, ry = 3.5 + t * 4;
      for (let i = 0; i < 90; i++) {
        const a = i * TAU / 90;
        if (i % 15 < 4) continue;
        dot(34 + dx + Math.cos(a) * rx, 53 + Math.sin(a) * ry, t < 0.6 ? BLUE[4] : BLUE[3]);
      }
    }
    xf(tilt, 34, 50, dx, bob);
    part(() => { seg(35, 8, 35, 45, 1.3, 1.5, WOOD); });
    // 主帆
    part(() => {
      poly([[37, 9], [40, 16], [50, 27], [56, 38], [37, 40]], (x, y) => pick(["#c2cce4", "#e4ebf8", "#f8fbff", WHITE], 0.95 - (x - 37) / 30 - (y - 20) / 90));
    });
    line(38, 22, 47, 24, "#c2cce4");
    line(38, 31, 52, 33, "#c2cce4");
    rect(41, 26, 5, 5, RED[2]); rect(42, 25, 3, 7, RED[2]); rect(42, 27, 2, 2, RED[4]);
    // 前帆
    part(() => {
      poly([[33, 13], [33, 39], [14, 39], [21, 33], [27, 25]], (x, y) => pick(["#c2cce4", "#e4ebf8", WHITE], 0.9 - (33 - x) / 36));
    });
    line(19, 36, 32, 36, RED[2]);
    // 旗
    const w = Math.round(Math.sin(ph * 4));
    part(() => { poly([[36, 4], [47, 6 + w], [36, 10]], RED[3]); });
    // 船体
    part(() => {
      poly([[11, 41], [59, 41], [52, 52], [46, 55], [23, 55], [17, 50]], (x, y) => y < 44 ? WOOD[4] : y < 45 ? K : y > 51 ? RED[0] : y > 49 ? RED[1] : x < 30 && y < 48 ? RED[3] : RED[2]);
    });
    line(16, 47, 54, 47, WHITE);
    line(19, 45, 27, 45, RED[4]);
    dot(53, 48, GOLD[3]); dot(54, 48, GOLD[2]);
    noxf();
    // 引き紐と持ち手の輪
    const bx = 13 + dx, by = 45 + bob;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      glint(bx - (bx - 8) * t, by + (59 - by) * t + Math.sin(t * Math.PI) * 4, i % 3 ? "#fff0d4" : "#d4ae86");
    }
    part(() => {
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24;
        dot(8 + Math.cos(a) * 2.6, 59 + Math.sin(a) * 2.2, GOLD[2]);
      }
    });
    // 手前の波
    for (let x = 17; x <= 54; x++) {
      const y = 55 + bob + Math.round(Math.sin(x * 0.55 - ph * 4));
      if (x > 20 && x < 52) { dot(x + dx, y, BLUE[4]); dot(x + dx, y + 1, BLUE[2]); }
    }
    for (let k = 0; k < 3; k++) {
      if ((f + k * 5) % 12 < 6) glint(55 + dx + k * 2, 52 - k * 2 + bob, WHITE);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pond_yacht_16bit;
},
function(){
const bouncy_hopper_16bit = (() => {
  const S = 74, PX = 3, PY = 5, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = ((f + 13) % 24) / 24;
    let h = 0, sx = 1, sy = 1;
    if (t < 0.14) { sx = 1.14; sy = 0.82; }
    else if (t < 0.24) { sx = 1.06; sy = 0.93; }
    else {
      const u = (t - 0.24) / 0.76;
      h = 7 * Math.sin(u * Math.PI);
      if (u < 0.2 || u > 0.85) { sx = 0.95; sy = 1.05; }
    }
    h = Math.round(h);
    const X = x => 33 + (x - 33) * sx;
    const Y = y => 62 + (y - 62) * sy - h;
    const E = (x, y, rx, ry, c) => ell(X(x), Y(y), rx * sx, ry * sy, c);
    const SG = (a, b, c, d, r0, r1, col) => seg(X(a), Y(b), X(c), Y(d), r0, r1, col);
    const BL = ["#162a78", "#2450b8", "#3078e0", "#52a4f6", "#a8dcff"];
    const DK = ["#162a78", "#2450b8", "#3078e0"];
    // 奥の耳（取っ手）と脚
    part(() => { SG(46, 22, 55, 13, 3, 2.4, DK); E(56, 12, 3.4, 3.4, GOLD); });
    part(() => { SG(22, 50, 20, 58, 4.5, 4.5, DK); SG(42, 50, 45, 58, 4.5, 4.5, DK); });
    // しっぽ
    part(() => { SG(13, 40, 8, 33, 3.4, 2, BL); SG(8, 33, 9, 27, 2, 1, BL); });
    // 丸い胴と首
    part(() => {
      E(28, 44, 18, 14, BL);
      SG(38, 41, 44, 27, 8, 7, BL);
    });
    part(() => { SG(16, 52, 12, 58, 5, 5, BL); SG(36, 53, 37, 58, 5, 5, BL); });
    // たてがみ
    part(() => { for (let k = 0; k < 4; k++) E(36 - k * 1.2, 20 + k * 5, 4, 3.4, ["#a3162a", "#d02432", "#ec3d3c", "#ff7a62"]); });
    // 頭（長い鼻先）
    part(() => { E(44, 24, 9, 9, BL); SG(46, 25, 56, 33, 7, 5.5, BL); });
    // 手前の耳（取っ手）
    part(() => { SG(41, 18, 32, 9, 3.2, 2.6, BL); E(31, 9, 3.8, 3.8, GOLD); });
    // 顔
    if (h === 0) { line(X(44), Y(24), X(46), Y(22), K); line(X(46), Y(22), X(48), Y(24), K); }
    else { E(46, 23, 2.6, 3.2, K); rect(Math.round(X(45)), Math.round(Y(21.5)), 2, 2, WHITE); }
    E(45, 30, 2.6, 1.6, "#ff8ab0");
    E(56, 33, 4.6, 4, BL[4]);
    dot(X(57), Y(32), K); dot(X(58), Y(32), K);
    line(X(53), Y(36), X(56), Y(37), K);
    // 鞍
    part(() => { E(27, 36, 9, 4.5, ["#a3162a", "#d02432", "#ec3d3c", "#ff7a62"]); });
    SG(20, 37, 34, 37, 0.7, 0.7, GOLD[2]);
    E(18, 43, 2.6, 4, BL[4]);
    dot(X(17), Y(40), WHITE); dot(X(18), Y(40), WHITE); dot(X(17), Y(41), WHITE);
    if (h === 0 && t < 0.24) {
      const d = Math.round(t * 16);
      for (const [x, y] of [[6, 61], [4, 58], [8, 57]]) sparkle(x - d * 0.4 + 2, y, 1, GRAY[3]);
      for (const [x, y] of [[57, 61], [61, 57], [58, 54]]) sparkle(x + d * 0.4, y, 1, GRAY[3]);
    }
    if (h > 5) {
      for (let k = 0; k < 4; k++) { glint(16 + k * 11, 62, GRAY[3]); glint(17 + k * 11, 62, GRAY[3]); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bouncy_hopper_16bit;
},
function(){
const paper_popper_16bit = (() => {
  const S = 72, PX = 2, PY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 24) % 48;
    let ang, pop = 0;
    if (t < 12) ang = -0.9 - 0.15 * Math.sin(t / 12 * Math.PI);
    else if (t < 18) ang = -0.9 + (t - 11) / 7 * 1.15;
    else if (t < 38) { ang = 0.12; pop = t < 20 ? (t - 17) / 3 : 1; }
    else ang = 0.12 - (t - 37) / 11 * 1.02;
    const PB = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5"];
    const PI = ["#c8901c", "#ffcb3d", "#ffe680", "#fff8cc"];
    xf(ang, 50, 16);
    // 飛び出した内側の紙
    if (pop > 0) {
      const L = 14 + pop * 14;
      part(() => {
        poly([[47, 18], [32, 18 + L * 0.9], [26, 20 + L], [31, 14 + L * 0.7], [20, 14 + L * 0.75], [26, 6 + L * 0.5]], PI[2]);
        poly([[47, 18], [31, 14 + L * 0.7], [20, 14 + L * 0.75]], PI[1]);
        poly([[47, 18], [32, 18 + L * 0.9], [31, 14 + L * 0.7]], PI[3]);
      });
      line(46, 19, 31, 14 + L * 0.7, PI[0]);
    }
    part(() => {
      poly([[50, 16], [8, 24], [24, 41]], PB[2]);
      poly([[50, 16], [8, 24], [23, 30]], PB[3]);
      poly([[50, 16], [23, 30], [24, 41]], PB[1]);
    });
    line(48, 17, 11, 24, "#b4e0ff");
    line(48, 18, 24, 31, PB[0]);
    if (pop === 0) { line(16, 30, 44, 20, PI[2]); line(17, 31, 43, 21, PI[1]); }
    // 持つ手
    part(() => {
      ell(52, 14, 5.5, 5, SKIN);
      seg(52, 14, 47, 19, 2.2, 1.8, SKIN);
      seg(54, 12, 59, 8, 3.4, 3.4, SKIN);
    });
    part(() => { seg(58, 9, 60, 7, 4, 4, ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c"]); });
    line(50, 12, 55, 17, SKIN[0]);
    noxf();
    if (t >= 14 && t < 19) {
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 22; i++) {
          const a = -2.2 - i * 0.04 - (18 - t) * 0.03;
          glint(50 + Math.cos(a + k * 0.05) * (30 + k * 5), 16 - Math.sin(a) * (20 + k * 5), k === 1 ? WHITE : GRAY[3]);
        }
      }
    }
    if (t >= 18 && t < 34) {
      const g2 = Math.min(1, (t - 17) / 3);
      const cx = 16, cy = 50;
      const big = t < 26;
      part(() => {
        const p = [];
        for (let i = 0; i < 16; i++) {
          const a = i * TAU / 16 + 0.2;
          const r = (i % 2 ? 5 : 11) * g2 * (big ? 1 : 0.7);
          p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        poly(p, "#ff9c32");
        ell(cx, cy, 5 * g2, 5 * g2, GOLD[2]);
        ell(cx, cy, 2.6 * g2, 2.6 * g2, WHITE);
      });
      const d = (t - 18) * 0.5;
      sparkle(36 + d, 56, 2, GOLD[2]);
      sparkle(8, 34 - d * 0.6, 2, "#ff9c32");
      sparkle(50 + d * 0.8, 44 + d * 0.3, 1, RED[3]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return paper_popper_16bit;
},
function(){
const windsurfing_16bit = (() => {
  const S = 72, PX = 2, PY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [], rgb = {};
  const K = "#251728", WHITE = "#ffffff";
  const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"];
  const WOOD = ["#4a2318", "#733828", "#9c5230", "#c47a3e", "#e6a65c"];
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const BLUE = ["#1c2f6b", "#2a50a8", "#3b7ddd", "#63aef5", "#b4e0ff"];
  const GREEN = ["#174a2c", "#23753a", "#3aa845", "#74cf4e", "#c4f07a"];
  const GRAY = ["#3c3a52", "#5e5e7c", "#8a8ea8", "#b9c0d4", "#e8ecf6"];
  const CREAM = ["#a9805f", "#d4ae86", "#f0d4ac", "#fff0d4", "#fffaf0"];
  const SKIN = ["#a75b45", "#d98a62", "#f4b184", "#ffd2a8"];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function noxf() { xf(0, 0, 0, 0, 0); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = PX + OX + TX + cx * CA - cy * SA, Y = PY + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - PX - OX - TX, dy = y - PY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - PX, y - PY);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = PX + Math.round(OX + TX + dx * CA - dy * SA), Y = PY + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角を落とした箱。ramp = [影, 中間, 明, ハイライト]
  function box(x, y, w, h, ramp, cut) {
    const r = cut === undefined ? 1 : cut, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const ex = Math.min(lx - x, x1 - lx), ey = Math.min(ly - y, y1 - ly);
      if (ex + ey < r - 0.5) return null;
      if (ly < y + 0.5) return ramp[3];
      if (ly > y1 - 1.5 || lx > x1 - 1.5) return ramp[0];
      if (ly < y + 2.5 || lx < x + 1.5) return ramp[2];
      return ramp[1];
    });
  }
  // 球状の陰影つき楕円（配列は暗→明。文字列ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "string") return ramp;
      return pick(ramp, -0.4 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  // 太さが変わる線。配列を渡すと丸棒として陰影をつける
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (Array.isArray(c)) return pick(c, 0.6 - (px * 0.4 + py * 0.55) / r * 0.62);
      return c;
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function at(x, y) { return g[(y + PY) * S + x + PX]; }
  // 別レイヤーに描いて、下の絵との境目に濃い輪郭を入れる。bevel = {基本色: [明, 暗]}
  function part(fn, bevel) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && top[y * S + x] !== "";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = top[i];
        if (c) {
          const b = bevel && bevel[c];
          if (b) {
            if (!has(x, y - 1) || !has(x, y - 2) || !has(x - 1, y)) c = b[0];
            if (!has(x, y + 1) || !has(x, y + 2) || !has(x + 1, y)) c = b[1];
          }
          base[i] = c;
        } else if (base[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) {
          base[i] = K;
        }
      }
    }
  }
  // 輪郭をつけない光や粒
  function glint(x, y, c) { post.push([PX + Math.round(x), PY + Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : WHITE;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function put(d, x, y, c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const o = (y * S + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) put(d, x, y, c);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(d, q[0], q[1], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lean = 0.08 * Math.sin(ph * 2);
    const bob = Math.round(Math.sin(ph * 2 + 1.2));
    // 海
    part(() => {
      poly([[5, 55], [14, 52], [58, 53], [63, 57], [56, 62], [12, 62]], (x, y) => {
        const w = y + Math.sin(x * 0.45 - ph * 6) * 1.6;
        return w < 55.5 ? BLUE[3] : w < 59 ? BLUE[2] : BLUE[1];
      });
    });
    xf(lean, 36, 52, 0, bob);
    // 帆柱と帆
    part(() => {
      poly([[35, 5], [45, 9], [55, 20], [60, 34], [56, 44], [37, 47]], (x, y) => {
        const s = y + (x - 36) * 0.35;
        if (s < 18) return x < 45 ? "#ff7a62" : "#d02432";
        if (s < 28) return x < 47 ? "#ffe466" : "#ffbf2f";
        if (s < 38) return x < 48 ? WHITE : "#dce4f2";
        if (s < 46) return x < 49 ? "#63e0d0" : "#28a8b0";
        return x < 46 ? "#3b7ddd" : "#2a50a8";
      });
    });
    line(37, 17, 53, 18, K);
    line(38, 37, 58, 33, K);
    part(() => { seg(34, 4, 38, 52, 1.2, 1.4, GRAY); });
    // 選手（後ろに体を反らす）
    const WET = ["#16182e", "#2c3050", "#444a78", "#7078a8"];
    part(() => {
      seg(27, 52, 20, 45, 2.6, 3, SKIN);
      seg(20, 45, 18, 38, 3, 3.6, WET);
    });
    part(() => {
      seg(31, 51, 24, 44, 2.8, 3.2, SKIN);
      seg(24, 44, 19, 38, 3.4, 4, WET);
      seg(19, 37, 15, 25, 4.6, 4.6, WET);
      ell(17, 31, 4.5, 5.5, ["#a84a10", "#e06a18", "#ff9c32", "#ffcf6a"]);
    });
    part(() => {
      ell(15, 17, 6, 6, SKIN);
      ell(14, 15, 6.2, 4.6, WOOD);
    });
    dot(18, 18, K); dot(18, 19, K); dot(19, 21, SKIN[0]);
    // 腕とブーム
    part(() => { seg(24, 30, 57, 31, 1.3, 1.3, ["#1a1020", "#3c3a52", "#8a8ea8"]); });
    part(() => {
      seg(17, 25, 23, 31, 2.4, 2, SKIN);
      seg(23, 31, 33, 30, 1.9, 1.7, SKIN);
      ell(34, 30, 2, 2.2, SKIN);
    });
    // 板
    part(() => {
      poly([[9, 51], [20, 50], [52, 50], [63, 48], [59, 53], [50, 56], [14, 56]], (x, y) => y < 52 ? WHITE : y < 53 ? "#dce4f2" : y < 55 ? RED[2] : RED[0]);
    });
    noxf();
    // 白い航跡としぶき
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const n = Math.round(4 + t * 8);
      for (let i = 0; i < n; i++) glint(20 - t * 14 + i, 57 + k * 2, i < n / 2 ? WHITE : "#b4e0ff");
    }
    for (let k = 0; k < 6; k++) {
      const t = ((f * 3 + k * 8) % 24) / 24;
      glint(57 + t * 7 - k, 52 - Math.sin(t * Math.PI) * (5 + k % 3 * 2), k % 2 ? WHITE : "#b4e0ff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    noxf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return windsurfing_16bit;
}
]);
