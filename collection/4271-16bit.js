window.pixelBatch("4271-16bit",[
function(){
const ski_jump_hill_16bit = (() => {
  // スキージャンプ台
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, ph) {
    // やぐら
    part(() => {
      for (const x of [10, 18, 27]) rect(x, 22, 2, 38, "g");
      line(11, 36, 27, 56, "i"); line(28, 40, 11, 58, "i"); line(11, 28, 19, 40, "i"); line(19, 28, 11, 40, "i");
    });
    // 助走路
    const P = [[6, 9], [13, 14], [18, 23], [24, 31], [31, 35], [37, 36]];
    part(() => {
      for (let i = 0; i < P.length - 1; i++) seg(P[i][0], P[i][1] + 3, P[i + 1][0], P[i + 1][1] + 3, 2.2, 2.2, "H");
      for (let i = 0; i < P.length - 1; i++) seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 2.2, 2.2, "z");
      for (let i = 0; i < P.length - 1; i++) line(P[i][0], P[i][1] - 1, P[i + 1][0], P[i + 1][1] - 1, "W");
    });
    part(() => { rect(5, 6, 8, 3, "c"); rect(5, 4, 2, 3, "d"); rect(11, 4, 2, 3, "d"); });
    // 雪の斜面
    part(() => {
      poly([[5, 62], [8, 56], [20, 53], [32, 48], [38, 43], [44, 46], [52, 53], [62, 58], [62, 62]], (lx, ly) => {
        const top = lx < 38 ? 55 - (lx - 12) * 0.45 : 43 + (lx - 38) * 0.72;
        if (ly < top + 3) return "W";
        if (ly < top + 8) return "z";
        return ly > 59 ? "I" : "J";
      });
      line(40, 46, 58, 58, "J");
    });
    for (const [x, y, s] of [[24, 54, 1], [33, 57, 0], [57, 51, 1]]) part(() => {
      rect(x, y + 3, 2, 3, "g");
      for (let k = 0; k < 3; k++) poly([[x + 1, y - 6 + k * 3], [x + 5 + k * 0.6 - s, y - 1 + k * 2.6], [x - 3 - k * 0.6 + s, y - 1 + k * 2.6]], lx => lx < x + 1 ? "C" : "B");
      dot(x + 1, y - 5, "W"); dot(x, y - 4, "W");
    });
    // 選手
    const along = u => {
      const s = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), t = s - i;
      const a = P[i], b = P[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    let x, y, a, fly = false;
    if (f < 20) {
      const u = 0.18 + 0.82 * Math.pow(f / 20, 1.6);
      [x, y, a] = along(u);
      y -= 3;
    } else {
      fly = true;
      const u = Math.min(1, (f - 20) / 22);
      x = 37 + 12 * u;
      y = 33 - 40 * u * (1 - u) + 17 * u * u;
      a = -0.25 + 0.75 * u;
    }
    if (f < 44) {
      xf(a, Math.round(x), Math.round(y));
      const X = Math.round(x), Y = Math.round(y);
      part(() => {
        if (fly) {
          seg(X - 4, Y + 1, X + 2, Y - 3, 1.6, 2, "c");
          seg(X + 2, Y - 3, X + 6, Y - 5, 1.6, 1.6, "d");
          ell(X + 7, Y - 7, 2.6, 2.6, "23p");
          seg(X + 3, Y - 2, X - 2, Y - 2, 0.8, 0.8, "b");
          dot(X + 8, Y - 7, "6");
        } else {
          seg(X - 2, Y, X - 3, Y - 4, 1.4, 1.6, "b");
          seg(X - 3, Y - 4, X + 2, Y - 5, 2, 2, "d");
          ell(X + 4, Y - 7, 2.6, 2.6, "23p");
          dot(X + 5, Y - 7, "6");
        }
      });
      part(() => {
        seg(X - 7, Y + 2, X + 7, Y + (fly ? 0 : 2), 0.9, 0.9, "p");
        dot(X + 8, Y + (fly ? -1 : 1), "p");
      });
      xf();
      if (!fly && f > 4) {
        for (let k = 0; k < 4; k++) if (x - 8 - k * 2 > 6) glint(x - 8 - k * 2, y - 4 - k * 2 + (f + k) % 3, "I");
      }
    } else {
      const k = f - 44;
      for (const d of [-1, 1]) sparkle(50 + d * (3 + k), 50 - k, 2, "I", "W");
      part(() => { ell(50, 50, 4 - k * 0.6, 3 - k * 0.4, "JzW"); });
    }
    // 旗と舞う雪
    part(() => { rect(46, 37, 1, 11, "V"); poly([[47, 37], [54 + Math.round(Math.sin(ph * 4)), 39], [47, 42]], "d"); });
    [[30, 8], [44, 14], [58, 24], [50, 6], [36, 22], [60, 40]].forEach(([sx, sy], i) => {
      const yy = sy + ((f + i * 7) % 24) * 0.4;
      const xx = sx + Math.round(Math.sin(ph * 2 + i));
      glint(xx, yy, "I"); glint(xx + 1, yy, "J");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ski_jump_hill_16bit;
},
function(){
const karate_tile_break_16bit = (() => {
  // 瓦割り
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, ph) {
    let fy, crack = 0, gap = 0;
    if (f < 12) fy = 26 - Math.round(6 * Math.sin(f / 12 * Math.PI / 2));
    else if (f < 16) fy = 20;
    else if (f < 19) fy = 20 + (f - 15) * 4;
    else if (f < 34) { fy = 33 + Math.min(5, f - 19); crack = Math.min(5, f - 18); gap = Math.min(1, (f - 18) / 6); }
    else if (f < 42) { const u = (f - 34) / 8; fy = Math.round(38 - 12 * u); crack = Math.round(5 * (1 - u)); gap = 1 - u; }
    else fy = 26;
    // 台
    for (const x of [6, 50]) part(() => { box(x, 55, 12, 7, "fghij"); });
    // 瓦
    for (let i = 4; i >= 0; i--) {
      const y = 33 + i * 5;
      const broken = i < crack;
      const drop = broken ? Math.round(gap * (9 - i * 1.6)) : 0;
      for (const s of [-1, 1]) {
        const split = broken ? 1.8 * gap : 0;
        part(() => {
          shape(s < 0 ? 7 : 35, y - 3, s < 0 ? 34 : 61, y + drop + 6, (lx, ly) => {
            const d = Math.abs(lx - 34);
            const edge = broken && Math.round(ly) % 2 ? 1 : 0;
            if (broken && d < split + edge) return null;
            const t = 1 - d / 27;
            const wave = d > 21 ? 1 : -1.5 * Math.cos(d * Math.PI / 10);
            const yy = ly - drop * t - wave;
            if (yy < y || yy > y + 3.8) return null;
            if (yy < y + 1.1) return d < 14 && s < 0 ? "z" : "Z";
            if (yy > y + 2.8) return "V";
            return d > 21 ? "Y" : "X";
          });
          const ex = 34 + s * 24, ey = y + 2 + Math.round(drop * 0.1);
          ell(ex, ey, 2.6, 2.6, "VXYZ");
          dot(ex, ey, "V");
        });
      }
    }
    // 袖と腕
    part(() => { rect(30, fy - 14, 9, 4, "i"); rect(30, fy - 14, 2, 4, "j"); });
    part(() => {
      poly([[27, 4], [43, 4], [42, fy - 13], [28, fy - 13]], lx => lx < 31 ? "W" : lx > 38 ? "t" : "v");
      rect(28, fy - 15, 15, 2, "t");
      line(36, 5, 34, fy - 17, "u");
    });
    // 拳（指の節が下向き）
    part(() => {
      poly([[26, fy - 11], [43, fy - 11], [45, fy - 7], [45, fy - 2], [24, fy - 2], [24, fy - 7]], (lx, ly) => ly < fy - 9 ? "j" : lx > 41 ? "h" : "i");
    });
    for (let k = 0; k < 4; k++) part(() => {
      const x = 27 + k * 5;
      seg(x, fy - 4, x, fy - 1, 2.4, 2.4, k < 2 ? "j" : "i");
      dot(x - 1, fy - 4, "j"); dot(x, fy, "h"); dot(x + 1, fy, "h");
    });
    part(() => { seg(25, fy - 8, 35, fy - 6, 2.4, 2, "j"); line(33, fy - 6, 35, fy - 6, "U"); });
    if (f >= 16 && f < 19) {
      for (const x of [23, 46, 49]) line(x, fy - 14, x, fy - 4, "I");
    }
    if (f >= 19 && f < 34) {
      const t = (f - 19) / 14;
      [[-20, -14], [-13, -20], [14, -12], [21, -18], [-24, -5], [24, -4]].forEach(([dx, dy], i) => {
        const x = 34 + dx * (0.35 + 0.75 * t), y = 40 + dy * Math.sin(t * Math.PI) + 8 * t * t;
        part(() => { poly([[x - 2, y], [x, y - 2], [x + 2, y + (i % 2)], [x, y + 2]], i % 2 ? "Y" : "Z"); });
      });
      if (f < 24) { sparkle(17, 30, 3, "p", "W"); sparkle(52, 29, 3, "p", "W"); }
    }
    if (f >= 2 && f < 16) {
      for (let k = 0; k < 2; k++) sparkle(k ? 53 : 15, k ? 24 - f % 4 : 16 + f % 4, 1 + (f % 4 < 2 ? 1 : 0), "4", "p");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return karate_tile_break_16bit;
},
function(){
const gateball_set_16bit = (() => {
  // ゲートボール
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    // 芝と影
    part(() => {
      ell(34, 53, 28, 8, "B");
      ell(33, 52, 26, 6.6, "C");
      for (let x = 10; x < 60; x += 5) { line(x, 52 + (x % 3), x + 1, 50 + (x % 3), "D"); dot(x + 2, 56, "B"); }
    });
    // 門（奥の脚）
    part(() => {
      seg(41, 22, 41, 47, 1.8, 1.8, "Z");
      for (let y = 26; y < 44; y += 8) rect(40, y, 3, 4, "3");
    });
    // 打棒の角度
    let a;
    if (f < 14) a = 0.32 * Math.sin(f / 14 * Math.PI / 2);
    else if (f < 18) a = 0.32 - (f - 13) * 0.11;
    else if (f < 26) a = -0.12 - 0.05 * Math.sin((f - 18) / 8 * Math.PI);
    else if (f < 40) a = -0.12 * (1 - (f - 26) / 14);
    else a = 0;
    // 赤球の位置
    let rx = 38, ry = 49, show = true;
    if (f >= 17 && f < 34) { const u = (f - 17) / 16; rx = 38 + 17 * (1 - (1 - u) * (1 - u)); }
    else if (f >= 34 && f < 38) { rx = 55; }
    else if (f >= 38 && f < 42) show = false;
    const ball = (x, y, ramp, r) => part(() => {
      ell(x, y, r, r, ramp);
      dot(Math.round(x - r * 0.4), Math.round(y - r * 0.45), "W");
    });
    // 白球
    ball(13, 47, "stvWW", 5);
    if (show) {
      const spin = rx * 0.45;
      ball(rx, ry, "abcde", 5);
      line(rx - 4 * Math.cos(spin), ry - 4 * Math.sin(spin), rx + 4 * Math.cos(spin), ry + 4 * Math.sin(spin), "a");
    } else {
      const k = f - 38;
      for (const d of [-1, 1]) sparkle(38 + d * (6 - k), 49, 2, "p", "W");
    }
    // 門（手前の脚と上の横木）
    part(() => {
      seg(57, 29, 57, 56, 2, 2, "z");
      seg(41, 21, 57, 28, 2.2, 2.2, "z");
      for (let y = 33; y < 54; y += 8) rect(55, y, 5, 4, "3");
      for (let k = 0; k < 3; k++) seg(44 + k * 5, 22.3 + k * 2.2, 46 + k * 5, 23.2 + k * 2.2, 1.6, 1.6, "3");
    });
    // 打棒
    xf(a, 25, 8);
    part(() => {
      seg(25, 8, 25, 41, 1.8, 1.8, "i");
      line(24, 9, 24, 40, "j");
      seg(25, 7, 25, 18, 2.6, 2.6, "F");
      for (let y = 9; y < 18; y += 3) line(23, y, 27, y + 1, "H");
      ell(25, 6.5, 3, 2.4, "FGHI");
    });
    part(() => {
      box(17, 40, 17, 10, "ghij5");
      for (const x of [17, 30]) { rect(x, 40, 4, 10, "n"); rect(x, 40, 4, 2, "q"); rect(x, 42, 4, 3, "p"); rect(x, 48, 4, 2, "m"); }
      line(22, 44, 28, 44, "h"); line(23, 47, 27, 47, "h");
    });
    xf();
    if (f >= 16 && f < 20) sparkle(34, 44, 4, "p", "W");
    if (f >= 19 && f < 34) {
      for (let k = 0; k < 3; k++) {
        const x = rx - 8 - k * 3;
        if (x > 40) { glint(x, ry - 3 + k, "p"); glint(x + 1, ry - 3 + k, "p"); glint(x, ry + 3, "q"); }
      }
    }
    if (f >= 27 && f < 35) sparkle(55, 15, f > 28 && f < 33 ? 3 : 2, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gateball_set_16bit;
},
function(){
const stand_up_paddle_16bit = (() => {
  // SUPボード
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 1.6;
    const tilt = 0.04 * Math.sin(ph * 2 + 1.3);
    const sea = x => 47 + 1.8 * Math.sin(x * 0.3 + ph * 4);
    // 奥の波
    part(() => {
      shape(6, 42, 62, 59, (lx, ly) => {
        const w = 45 + 2 * Math.sin(lx * 0.28 - ph * 4 + 1.5);
        if (ly < w) return null;
        if (ly < w + 1.4) return "J";
        return "I";
      });
    });
    // 板
    xf(-0.16 + tilt, 34, 44, 0, Math.round(bob));
    part(() => {
      poly([[5, 45], [10, 41], [20, 38], [46, 37], [56, 39], [63, 43], [56, 49], [44, 52], [20, 52], [10, 50]], (lx, ly) => ly > 48.5 ? "2" : ly > 47 ? "4" : ly < 40.5 ? "W" : "v");
      poly([[10, 45], [16, 42], [50, 41], [58, 43], [50, 46], [18, 48]], (lx, ly) => (Math.round(lx) % 12 < 3) ? "3" : "v");
      poly([[22, 43], [40, 42], [41, 47], [23, 48]], (lx, ly) => (Math.round(lx) + Math.round(ly)) % 3 === 0 ? "G" : "H");
      ell(52, 43.5, 3, 2, "23p");
    });
    xf();
    // 櫂
    const st = Math.sin(ph * 2 - 0.6);
    const top = [27 - 9 * st, 9 + Math.abs(st)];
    const tip = [39 + 9 * st, 43 + 3 * Math.cos(ph * 2 - 0.6)];
    const dx = tip[0] - top[0], dy = tip[1] - top[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    part(() => {
      seg(top[0], top[1], tip[0], tip[1], 1.6, 1.6, "Y");
      line(top[0] - 1, top[1], tip[0] - 1, tip[1] - 8, "z");
      seg(top[0] - uy * 4, top[1] + ux * 4, top[0] + uy * 4, top[1] - ux * 4, 1.8, 1.8, "7");
    });
    part(() => {
      seg(tip[0], tip[1], tip[0] + ux * 5, tip[1] + uy * 5, 2, 5, "c");
      seg(tip[0] + ux * 5, tip[1] + uy * 5, tip[0] + ux * 9, tip[1] + uy * 9, 5, 4, "c");
      seg(tip[0] + ux * 2, tip[1] + uy * 2, tip[0] + ux * 9, tip[1] + uy * 9, 1.2, 1.2, "e");
    });
    // 手前の波
    part(() => {
      shape(5, 44, 63, 62, (lx, ly) => {
        const w = sea(lx) + 9;
        if (ly < w) return null;
        const half = 29 - Math.max(0, ly - 56) * 2;
        if (Math.abs(lx - 34) > half) return null;
        if (ly < w + 1.4) return "W";
        if (ly < w + 3) return "J";
        const r = Math.sin(lx * 0.3 + ph * 4 + 2.4 + ly * 0.2);
        if (ly > 59) return r > 0.6 ? "H" : "G";
        return r > 0.7 ? "J" : r > 0 ? "I" : "H";
      });
    });
    // 飛沫
    const bx = tip[0] + ux * 6;
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 4) % 12;
      const s = k % 2 ? 1 : -1;
      const x = Math.min(60, bx + s * (3 + t * 0.8 + k % 3)), y = sea(bx) + 8 - Math.sin(t / 12 * Math.PI) * (7 + k % 3 * 3);
      glint(x, y, "I"); glint(x + 1, y, "J");
      if (k < 3) { glint(x, y + 1, "H"); glint(x + 1, y + 1, "I"); }
    }
    if (f % 24 < 8) sparkle(53, 18, f % 24 > 1 && f % 24 < 6 ? 3 : 1, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stand_up_paddle_16bit;
},
function(){
const semaphore_signal_16bit = (() => {
  // 腕木式信号機
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c",
    m: "#7a4a10", n: "#b8761a", o: "#e8a82a", p: "#ffd447", q: "#fff3a6",
    f: "#41231b", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80",
    A: "#14462f", B: "#1f7040", C: "#369e4a", D: "#6cc84e", E: "#b8ec7e",
    F: "#1c2c66", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff",
    L: "#331650", M: "#562684", N: "#7e3eb0", O: "#ac68d6", P: "#dcaaf2",
    Q: "#8a2455", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8",
    V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8",
    s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff",
    "1": "#8a2c10", "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "5": "#ffc766",
    "6": "#17131f", "7": "#2c2838", "8": "#47435a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転・平行移動の設定
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 縦向き円柱の陰影（ramp は5文字）
  function tone(u, ramp) {
    return ramp[u < 0.08 ? 1 : u < 0.2 ? 2 : u < 0.34 ? 4 : u < 0.56 ? 3 : u < 0.78 ? 2 : u < 0.93 ? 1 : 0];
  }
  function cyl(x, y, w, h, ramp, over) {
    rect(x, y, w, h, lx => tone((lx - x) / Math.max(1, w - 1), ramp), over);
  }
  // 面取りした箱（上左が明るく下右が暗い）
  function box(x, y, w, h, ramp, over) {
    rect(x, y, w, h, (lx, ly) => {
      if (ly > y + h - 2.5 || lx > x + w - 2.5) return ramp[1];
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      return ramp[2];
    }, over);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => inside(p, lx, ly) ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = "K";
      }
    }
  }
  // 輪郭の外側に載せる湯気やきらめき
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, t, c, c2) {
    for (let k = 0; k < len; k++) {
      const u = (k + len - t % len) % len;
      if (u % 8 > 5) continue;
      const sx = x + Math.round(2 * Math.sin(k * 0.55 - t * Math.PI / 12));
      glint(sx, y - k, c);
      if (k < len - 4) glint(sx + 1, y - k, c2);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, ph) {
    let u = 0;
    if (f >= 14 && f < 22) u = (f - 13) / 8;
    else if (f >= 22 && f < 38) u = 1;
    else if (f >= 38 && f < 46) u = 1 - (f - 37) / 8;
    const bounce = f >= 22 && f < 26 ? [0.08, -0.05, 0.03, 0][f - 22] : 0;
    const a = 0.78 * (u * u * (3 - 2 * u) + bounce);
    const go = u > 0.6;
    // 土台
    part(() => {
      box(12, 56, 26, 6, "VXYZz");
      poly([[18, 56], [22, 48], [28, 48], [32, 56]], lx => lx < 24 ? "8" : "7");
    });
    // 柱
    part(() => {
      cyl(22, 9, 7, 42, "678XY");
      rect(21, 30, 9, 2, "8"); rect(21, 30, 9, 1, "Y");
      ell(25.5, 7, 4, 2.4, "78XY");
      poly([[23, 6], [25.5, 1.8], [28, 6]], "X");
    });
    // はしご
    for (const x of [13, 18]) line(x, 27, x, 55, "X");
    for (let y = 30; y < 55; y += 5) line(13, y, 18, y, "Y");
    line(18, 30, 22, 30, "8"); line(18, 50, 22, 50, "8");
    // 灯火
    part(() => {
      box(9, 14, 10, 13, "6788X");
      rect(17, 18, 6, 4, "7");
      poly([[8, 14], [20, 14], [17, 10], [11, 10]], "8");
      rect(12, 8, 4, 2, "7");
    });
    part(() => { ell(14, 20.5, 4.2, 4.2, go ? "BCDE" : "bcde"); dot(12, 19, "W"); dot(13, 18, "W"); });
    const r = f % 8 < 4 ? 0 : 1;
    const gc = go ? "D" : "d", gc2 = go ? "E" : "e";
    for (const [dx, dy] of [[-1, 0], [-0.7, -0.7], [-0.7, 0.7]]) {
      for (let k = 7; k < 9 + r; k++) glint(14 + dx * k, 20 + dy * k, k === 7 ? gc2 : gc);
    }
    // 腕木
    xf(a, 26, 20);
    part(() => {
      poly([[24, 15], [58, 14], [61, 16], [61, 25], [58, 26], [24, 25]], (lx, ly) => {
        if (lx > 46 && lx < 52) return ly < 17 ? "W" : ly > 23 ? "u" : "v";
        return ly < 17 ? "e" : ly > 23 ? "b" : ly > 21 ? "c" : "d";
      });
      for (const x of [34, 42, 58]) { dot(x, 17, "a"); dot(x, 23, "a"); }
    });
    xf();
    part(() => { ell(26, 20, 4, 4, "78XY"); ell(26, 20, 1.6, 1.6, "nopq"); });
    // 操作の鉄線
    const pull = Math.round(u * 4);
    line(30, 22 + pull, 30, 50 + pull, "V");
    part(() => { seg(30, 50, 36, 47 + pull * 1.5, 1, 1, "Y"); ell(36, 47 + pull * 1.5, 2.6, 2.6, "bcde"); });
    if ((f >= 22 && f < 28) || f < 6) sparkle(50, go ? 9 : 36, f % 4 < 2 ? 3 : 2, go ? "D" : "e", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return semaphore_signal_16bit;
},
function(){
const lawn_sprinkler_16bit = (() => {
  // スプリンクラー
  const S = 76;
  const P = 4;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  function cyl(x, y, w, h, ramp) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w;
      const k = Math.floor((1 - Math.abs(u - 0.34) * 1.45) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 芝生
    ell(34, 56, 29, 8, "qrrsst");
    for (let i = 0; i < 17; i++) {
      const x = 8 + i * 3.3, y = 54 + (i * 5) % 7;
      const sw = Math.round(Math.sin(f * TAU / 24 + i));
      line(x, y, x - 1 + sw, y - 4, "t");
      line(x + 1, y, x + 2 + sw, y - 3, "s");
    }
    // 虹
    const bands = "doty";
    for (let k = 0; k < 4; k++) {
      const r = 27 - k;
      for (let a = 200; a <= 340; a += 2) {
        const an = a * Math.PI / 180;
        if ((a + f * 4 + k * 10) % 48 < 4) glint(34 + Math.cos(an) * r, 35 + Math.sin(an) * r, "W");
        else glint(34 + Math.cos(an) * r, 35 + Math.sin(an) * r, bands[k]);
      }
    }
    const steps = [-1, -0.8, -0.5, -0.15, 0.3, 0.65, 1, 0.65, 0.3, -0.15, -0.5, -0.8];
    const k = Math.floor(f / 4);
    const dir = steps[k];
    // 台座と支柱
    grp(() => { ell(34, 55, 10, 4, "mnnop"); });
    grp(() => { cyl(31, 40, 7, 15, "mnopn"); rect(31, 45, 7, 2, "m"); });
    grp(() => { ell(34, 39, 7, 4, "mnopp"); });
    // 回る首
    grp(() => {
      const tx = 34 + dir * 10, ty = 31 + Math.abs(dir);
      rod(34, 35, tx, ty, 2.6, 2, "mnop");
      rod(34, 35, 34 - dir * 6, 33, 2, 2, "mnop");
      ell(tx, ty, 2.8, 2.8, "mnopp");
      ell(34, 35, 4.5, 4.5, "mnnopp");
    });
    dot(34 + (k % 2), 32, "W");
    // 水の粒
    const drop = (x, y) => { glint(x, y, "z"); glint(x + 1, y, "y"); glint(x, y + 1, "y"); glint(x + 1, y + 1, "w"); };
    for (const side of [1, -0.6]) {
      const d = side === 1 ? dir : -dir * 0.6 || 0.1;
      const sx = 34 + (side === 1 ? dir * 11 : -dir * 7);
      for (let i = 0; i < 9; i++) {
        const t = (i + (f % 6) / 6) / 9;
        const x = sx + d * 17 * t + (d >= 0 ? 6 : -6) * t;
        const y = 29 - (side === 1 ? 48 : 34) * t + (side === 1 ? 70 : 56) * t * t;
        drop(Math.round(x), Math.round(y));
      }
    }
    if (f % 16 < 8) sparkle(52, 14, 2, "o", "W");
    else sparkle(15, 18, 2, "y", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lawn_sprinkler_16bit;
},
function(){
const coin_laundry_dryer_16bit = (() => {
  // コインランドリー機
  const S = 72;
  const P = 2;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  // 面取りした箱（ramp は暗→明の5色）
  function box(x, y, w, h, ramp) {
    rect(x, y, w, h, (lx, ly) => {
      const l = Math.round(lx - x), t = Math.round(ly - y), r = w - 1 - l, b = h - 1 - t;
      if ((l === 0 || r === 0) && (t === 0 || b === 0)) return null;
      if (t === 0) return ramp[4];
      if (b <= 1) return ramp[b === 0 ? 0 : 1];
      if (l <= 1) return ramp[3];
      if (r <= 2) return ramp[1];
      return ramp[2];
    });
  }
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    box(12, 4, 44, 58, "23456");
    rect(16, 62, 6, 3, "2"); rect(46, 62, 6, 3, "2");
    rect(14, 33, 40, 1, "3"); rect(14, 34, 40, 1, "6");
    const colors = ["bcde", "wxyz", "rstu", "nopp", "GHIJ", "ghij", "5666"];
    [[30, 19], [30, 48]].forEach((c, n) => {
      const cx = c[0], cy = c[1];
      ell(cx, cy, 13.5, 13.5, "22345 6".replace(" ", ""));
      ell(cx, cy, 11, 11, "1");
      ell(cx, cy, 9.5, 9.5, "v");
      const dir = n ? -1 : 1;
      for (let i = 0; i < 6; i++) {
        const a = dir * f * TAU / 24 + i * TAU / 6 + n;
        const lift = Math.sin(a) < 0 ? 1 : 0;
        const r = 5.6 - lift * 1.5 * Math.abs(Math.sin(f * TAU / 12 + i));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const col = colors[(i + n * 3) % colors.length];
        ell(x, y, 3.8, 3, col, "v1wxyzbcderstunopGHIJghij56");
        seg(x, y, x - Math.sin(a) * 4 * dir, y + Math.cos(a) * 4 * dir, 1.4, 0.8, col[1], "v1wxyzbcderstunopGHIJghij56");
      }
      // ガラスの反射
      for (let k = 0; k < 8; k++) {
        const a = 3.5 + k * 0.14;
        glint(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, k > 1 && k < 6 ? "W" : "z");
      }
      glint(cx + 6, cy + 6, "z");
      // 取っ手
      rect(cx + 12, cy - 4, 3, 8, "2"); rect(cx + 12, cy - 4, 1, 8, "6");
    });
    // 操作灯
    [8, 37].forEach((y, n) => {
      rect(47, y, 7, 20, "4"); rect(47, y, 7, 1, "2");
      const on = Math.floor(f / 6) % 3;
      [["b", "e"], ["m", "p"], ["r", "u"]].forEach((c, i) => {
        const lit = (on + n) % 3 === i;
        rect(49, y + 3 + i * 4, 3, 3, c[lit ? 1 : 0]);
        if (lit) glint(49, y + 3 + i * 4, "W");
      });
      rect(50, y + 15, 1, 4, "1");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coin_laundry_dryer_16bit;
},
function(){
const cymbal_monkey_toy_16bit = (() => {
  // シンバル猿の玩具
  const S = 72;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 5) % 16;
    const open = [0, 0, 0.15, 0.45, 0.75, 0.95, 1, 1, 1, 1, 0.95, 0.85, 0.65, 0.4, 0.15, 0][t];
    const bob = t < 2 ? 1 : 0;
    // ぜんまいの鍵
    grp(() => {
      rod(44, 38, 60, 30, 1.5, 1.5, "mnop");
      const h = Math.abs(Math.cos(f * TAU / 24)) * 4 + 1.2;
      ell(61, 30 - h, 3.6, h, "mnopp");
      ell(61, 30 + h, 3.6, h, "mnopp");
    });
    // 尻尾
    seg(46, 54, 55, 58, 2, 2, "M"); seg(55, 58, 57, 54, 2, 1.5, "M");
    // 胴の赤い服
    grp(() => {
      ell(36, 45 + bob, 13, 13, "abccde");
      line(36, 35 + bob, 36, 56 + bob, "a");
      for (let k = 0; k < 3; k++) { ell(36, 40 + bob + k * 6, 1.6, 1.6, "mop"); }
      poly([[29, 33], [36, 38], [43, 33]], "6");
    });
    // 足
    for (const s of [-1, 1]) {
      grp(() => { rod(36 + s * 7, 54, 36 + s * 14, 60, 4.5, 4, "LMNO"); });
      grp(() => { ell(36 + s * 16, 61, 6, 4, "RSTUU"); line(36 + s * 16, 63, 36 + s * 16, 64, "R"); });
    }
    // 頭
    grp(() => {
      for (const s of [-1, 1]) {
        ell(36 + s * 15, 21 + bob, 6, 6, "LMNOO");
        ell(36 + s * 15.5, 21 + bob, 3.5, 3.5, "RST");
      }
    });
    grp(() => {
      ell(36, 21 + bob, 14, 13, "LMMNNO");
    });
    ell(31, 19 + bob, 6, 6.5, "STTU"); ell(41, 19 + bob, 6, 6.5, "STTU");
    ell(36, 27 + bob, 10, 7, "STTUU");
    for (const s of [-1, 1]) {
      const ex = 36 + s * 5;
      if (t < 2) { line(ex - 2, 20 + bob, ex, 19 + bob, "K"); line(ex, 19 + bob, ex + 2, 20 + bob, "K"); }
      else { ell(ex, 19 + bob, 2.8, 3.2, "K"); rect(ex - 1, 17 + bob, 2, 2, "W"); }
      ell(36 + s * 9.5, 25 + bob, 2.2, 1.5, "X");
    }
    dot(35, 24 + bob, "M"); dot(37, 24 + bob, "M");
    if (t > 3 && t < 12) { ell(36, 29 + bob, 3, 2.6, "K"); rect(35, 30 + bob, 3, 1, "d"); }
    else { line(32, 28 + bob, 34, 29 + bob, "K"); line(34, 29 + bob, 38, 29 + bob, "K"); line(38, 29 + bob, 40, 28 + bob, "K"); }
    // 帽子
    grp(() => {
      poly([[30, 11 + bob], [32, 3 + bob], [40, 3 + bob], [42, 11 + bob]], (x) => x < 34 ? "e" : x < 39 ? "c" : "b");
      rect(30, 9 + bob, 13, 2, "o");
    });
    // 腕とシンバル
    for (const s of [-1, 1]) {
      const cx = 36 + s * (3 + open * 17);
      const hx = cx + s * 4;
      grp(() => {
        rod(36 + s * 10, 37 + bob, 36 + s * 17, 47, 4, 3.5, "abcd");
        rod(36 + s * 17, 47, hx, 45, 3.2, 2.6, "abcd");
      });
      grp(() => {
        ell(cx, 44, 4.6, 11, "mnnoop");
        ell(cx, 44, 3.4, 8.5, "m");
        ell(cx, 44, 2.6, 7.5, "nnoop");
        ell(cx, 44, 1.8, 3, "m");
        ell(cx, 44, 1.2, 2.2, "opW");
        line(cx - 2, 37, cx - 2, 40, "p");
      });
      grp(() => { ell(hx, 45, 3.3, 3.3, "RSTU"); });
    }
    if (t < 3) {
      sparkle(36, 30 - t, 2 + t, "o", "W");
      sparkle(29 - t, 56, 2, "o", "p"); sparkle(43 + t, 56, 2, "o", "p");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cymbal_monkey_toy_16bit;
},
function(){
const jumping_frog_toy_16bit = (() => {
  // ぴょんぴょんカエル玩具
  const S = 76;
  const P = 4;
  const N = 36;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const hs = [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 7, 10, 12, 13, 13, 12, 10, 7, 3, 0];
    const h = f < hs.length ? hs[f] : 0;
    const sq = f >= 6 && f <= 13 ? 1 : f >= 14 && f <= 18 ? 0.5 : 0;
    const land = f >= 19 && f <= 21 ? 1 : 0;
    // ポンプ
    grp(() => {
      ell(12, 52, 8 + sq * 1.5, 7 - sq * 3, "abccde");
      rect(11, 44 + Math.round(sq * 3), 3, 2, "3");
      rod(17, 54, 20, 56, 2, 2, "234");
    });
    if (sq >= 1) { line(3, 43, 6, 45, "3"); line(12, 40, 12, 43, "3"); line(21, 43, 18, 45, "3"); }
    // 後ろ脚
    for (const s of [-1, 1]) {
      grp(() => {
        const hipX = 43 + s * 9, hipY = 43 - h;
        const kneeX = 43 + s * (19 - h * 0.45), kneeY = 46 - h * 0.4;
        const footX = 43 + s * (15 + h * 0.1), footY = 57 - h * 0.15;
        rod(hipX, hipY, kneeX, kneeY, 5.5, 3.5, "qrstt");
        rod(kneeX, kneeY, footX, footY, 3, 2.4, "qrst");
        ell(footX + s * 2, footY + 1, 5, 2.5, "rsttu");
        for (let k = -1; k <= 1; k++) ell(footX + s * 3 + k * 3, footY + 2, 1.6, 1.4, "tu");
      });
    }
    const y = 38 - h + land;
    grp(() => {
      ell(43, y, 15 + land, 12 - land, "qrsstt");
      ell(36, y - 10, 7, 7, "rssttu");
      ell(50, y - 10, 7, 7, "rssttu");
    });
    ell(43, y + 5, 10, 7, "tuupp");
    for (const ex of [36, 50]) {
      ell(ex, y - 10, 4.6, 4.6, "W");
      ell(ex + (ex < 43 ? 0.6 : -0.6), y - 10 - (h > 6 ? 1 : 0), 2.6, 3, "K");
      rect(ex - 1, y - 12, 2, 2, "W");
    }
    dot(41, y - 4, "q"); dot(45, y - 4, "q");
    line(36, y - 2, 39, y, "K"); line(39, y, 47, y, "K"); line(47, y, 50, y - 2, "K");
    if (h > 5) { rect(41, y + 1, 5, 2, "d"); }
    ell(33, y - 1, 2.4, 1.6, "X"); ell(53, y - 1, 2.4, 1.6, "X");
    // 管
    grp(() => {
      const p = [[18, 55], [25, 68], [34, 58], [39, y + 9]];
      let px = p[0][0], py = p[0][1];
      for (let i = 1; i <= 20; i++) {
        const t = i / 20, m = 1 - t;
        const bx = m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0];
        const by = m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1];
        rod(px, py, bx, by, 1.6, 1.6, "456W");
        px = bx; py = by;
      }
    });
    // 前脚
    for (const s of [-1, 1]) {
      grp(() => {
        rod(43 + s * 7, y + 5, 43 + s * 6, y + 12, 3, 2.4, "rst");
        ell(43 + s * 7, y + 13, 3.6, 2, "stu");
      });
    }
    if (h > 3) { line(27, 56, 27, 61, "4"); line(59, 56, 59, 61, "4"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jumping_frog_toy_16bit;
},
function(){
const rubber_band_glider_16bit = (() => {
  // ゴム動力飛行機
  const S = 68;
  const P = 0;
  const N = 48;
  const PAL = {
    "0": "#151322", "1": "#2e2a3e", "2": "#4a4a63", "3": "#6f7590", "4": "#9aa4bd", "5": "#c6d0e2", "6": "#eef3fc", K: "#251728",
    W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", f: "#8a3412", g: "#c4551a",
    h: "#f07e22", i: "#ffab3d", j: "#ffd57a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#17472f",
    r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee",
    z: "#b4e8ff", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6", F: "#33195a", G: "#59307e",
    H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c",
    Q: "#fbd891", R: "#a8735a", S: "#d9a47e", T: "#f6cda0", U: "#ffe9cc", X: "#ff9ab0", Y: "#ffd0da"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = P + OX + TX + cx * CA - cy * SA, Y = P + OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - P - OX - TX, dy = y - P - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x - P, y - P);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = P + Math.round(OX + TX + dx * CA - dy * SA), Y = P + Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球面陰影の楕円（ramp は暗い順。1文字はベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 丸い棒（左上が明るい）
  function rod(x0, y0, x1, y1, r0, r1, ramp) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    seg(x0, y0, x1, y1, r0, r1, (lx, ly, x, y, t) => {
      const u = ((lx - x0) * nx + (ly - y0) * ny) / (r0 + (r1 - r0) * t + 0.01);
      const k = Math.floor((u * 0.5 + 0.5) * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    });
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 面取りした箱（ramp は暗→明の5色）
  // 縦の円筒
  // 部品ごとに濃い境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    const edge = [];
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !g[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) edge.push(i);
    }
    for (const i of edge) g[i] = "K";
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const dy = Math.round(3 * Math.sin(f * TAU / 48));
    xf(-0.06 * Math.cos(f * TAU / 48), 34, 34, 0, dy);
    // 尾翼
    grp(() => {
      poly([[7, 33], [7, 18], [12, 17], [20, 33]], (x, y) => y < 22 ? "p" : x < 11 ? "o" : "n");
    });
    // 脚と車輪
    grp(() => {
      rod(40, 36, 46, 49, 1, 1, "MNO");
      rod(50, 36, 46, 49, 1, 1, "MNO");
      rod(16, 36, 13, 45, 0.9, 0.9, "MNO");
    });
    grp(() => {
      ell(46, 50, 5, 5, "01123"); ell(46, 50, 2, 2, "cde");
      const a = f * TAU / 8;
      dot(46 + Math.round(Math.cos(a) * 3), 50 + Math.round(Math.sin(a) * 3), "5");
      ell(13, 46, 2.8, 2.8, "0123");
    });
    // 胴の木
    grp(() => { rod(6, 34, 55, 34, 2.2, 2.2, "MNOPQ"); });
    // ゴム
    for (let x = 11; x <= 52; x++) {
      const w = Math.sin((x + f * 1.5) * Math.PI / 4);
      dot(x, 40 + Math.round(w), "M");
      dot(x, 40 - Math.round(w), "g");
    }
    rect(10, 36, 2, 5, "3"); rect(52, 36, 2, 5, "3");
    // 水平尾翼
    grp(() => { poly([[3, 35], [15, 31], [23, 33], [11, 38]], (x, y) => y < 34 ? "p" : "o"); });
    // 主翼
    grp(() => {
      rod(28, 34, 28, 24, 1, 1, "MNO"); rod(42, 34, 43, 22, 1, 1, "MNO");
    });
    grp(() => {
      poly([[16, 21], [49, 13], [59, 20], [56, 23], [27, 30], [19, 28]], (x, y) => {
        const s = y + (x - 16) * 0.23;
        return s < 23 ? "p" : s < 29 ? "o" : "n";
      });
      line(25, 20, 33, 29, "n"); line(34, 18, 41, 27, "n"); line(43, 16, 50, 24, "n");
      line(19, 28, 27, 30, "m"); line(27, 30, 56, 23, "m");
    });
    // プロペラ
    const ph = Math.abs(Math.cos((f % 8) * Math.PI / 8));
    grp(() => {
      const len = 4 + ph * 11;
      ell(58, 34 - len / 2 - 1, 2 + (1 - ph) * 1.2, len / 2 + 1, "bcde");
      ell(58, 34 + len / 2 + 1, 2 + (1 - ph) * 1.2, len / 2 + 1, "abcd");
    });
    grp(() => { ell(57, 34, 3, 3, "3456W"); });
    xf(0, 0, 0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const x = 16 - ((f * 1 + i * 5) % 12);
      const y = 48 + i * 5 + dy;
      for (let k = 0; k < 6; k++) glint(x + k, y, k < 2 ? "y" : "4");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = OY = TX = TY = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rubber_band_glider_16bit;
}
]);
