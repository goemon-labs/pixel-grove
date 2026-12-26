window.pixelBatch("5491-16bit",[
function(){
const honeypot_ant_16bit = (() => {
  // 蜜つぼアリ
  const S = 74, OX = 4, OY = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sw = Math.round(1.5 * Math.sin(ph));
    const touch = (f + 12) % 24 < 14;
    const lean = touch ? 0 : 2;
    // 巣の天井
    poly([[4, 3], [64, 3], [64, 9], [58, 13], [50, 10], [42, 14], [33, 11], [24, 14], [15, 11], [8, 15], [4, 10]], "hijj");
    for (let i = 0; i < 24; i++) rect(6 + (i * 17) % 55, 4 + (i * 5) % 7, 2, 1, i % 2 ? "k" : "h", "hijk");
    // つかまる脚
    const leg = (a, b, c, d, e, q) => { seg(a, b, c, d, 1.5, 1.3, "hij"); seg(c, d, e, q, 1.3, 1, "hij"); };
    leg(28 + sw, 22, 17, 19, 16, 12);
    leg(31 + sw, 23, 32, 15, 30, 11);
    leg(34 + sw, 23, 50, 18, 54, 12);
    leg(33 + sw, 25, 58, 25, 60, 13);
    // 蜜の腹
    part(() => {
      ell(42 + sw * 1.5, 37, 18, 18, "56789op".replace("9", ""));
      for (const [y, w] of [[29, 13], [38, 17], [47, 13]]) {
        for (let x = -w; x <= w; x++) {
          const yy = y + Math.round(3 * (1 - x * x / (w * w))), px = 42 + sw * 1.5 + x;
          put(px, yy, "i"); put(px, yy + 1, "j");
        }
      }
      ell(35 + sw, 27, 4, 3, "pW");
      put(33 + sw, 33, "W"); put(33 + sw, 34, "p");
      ell(50 + sw, 47, 3, 2, "8o");
    });
    // ぶら下がる蟻の胸と頭
    part(() => {
      seg(30 + sw, 22, 24 + sw, 26, 4, 3.6, "hijk");
      ell(19 + sw, 30, 7.5, 7, "hijkl");
      eye(16 + sw, 28, false);
      put(14 + sw, 34, "h"); put(15 + sw, 35, "h");
      seg(17 + sw, 25, 8, 22, 0.8, 0.7, "ij");
      seg(8, 22, 6, 31 + lean, 0.7, 0.6, "ij");
    });
    // 仲間の蟻
    const ox = lean;
    part(() => {
      leg(19 - ox, 51, 27, 53, 30, 61);
      leg(15 - ox, 52, 15, 57, 20, 61);
      leg(12 - ox, 52, 6, 55, 7, 61);
      ell(9 - ox, 51, 5.5, 6.5, "hijk");
      seg(14 - ox, 50, 19 - ox, 47, 3, 3, "hijk");
      ell(22 - ox, 43 + lean, 6.5, 6, "hijkl");
      eye(22 - ox, 40 + lean, f % 48 > 44);
      seg(21 - ox, 38 + lean, 17 - ox, 34 + lean, 0.8, 0.6, "jk");
      seg(27 - ox, 41 + lean, 30 - ox, 35 + lean, 0.8, 0.8, "jk");
      seg(30 - ox, 35 + lean, 25, 33, 0.7, 0.6, "jk");
    });
    // 蜜の雫
    if (touch) {
      part(() => { ell(20, 37, 2.6, 3, "78op"); put(19, 36, "W"); });
      sparkle(29, 46, f % 6 < 3 ? 3 : 2, "o", "W");
      glint(13, 40, "o"); glint(12, 39, "o");
    }
    const d = (f % 24);
    if (d < 14) {
      const y = 56 + d * 0.5;
      glint(44 + sw, y, "n"); glint(44 + sw, y + 1, "o"); glint(45 + sw, y + 1, "n"); glint(44 + sw, y + 2, "n");
    }
    sparkle(55, 30, (f + 8) % 24 < 8 ? 2 : 1, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return honeypot_ant_16bit;
},
function(){
const silkie_chicken_16bit = (() => {
  // ふわ毛の烏骨鶏
  const S = 72, OX = 1, OY = 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const step = Math.sin(ph * 4);
    const bob = Math.round(Math.abs(Math.cos(ph * 4)));
    const nod = Math.round(2 * Math.sin(ph * 4));
    const fl = Math.round(Math.sin(ph * 8));
    const puff = (x, y, r, ramp) => ell(x, y, r, r, ramp || "OPvWW");
    // 足
    const foot = (x, a, ramp) => {
      const lift = Math.max(0, a) * 4, fx = x - a * 3;
      seg(x, 49, fx, 58 - lift, 2, 1.6, "L0M");
      line(fx, 60 - lift, fx - 5, 62 - lift, "L"); line(fx, 60 - lift, fx + 2, 62 - lift, "L");
      line(fx, 59 - lift, fx - 1, 62 - lift, "L");
      ell(fx + 1, 56 - lift, 4, 3.5, ramp);
    };
    foot(40, -step, "NOP");
    // 尾
    part(() => {
      puff(54, 27 + bob + fl, 7);
      puff(58, 33 + bob, 6);
      puff(52, 34 + bob, 7);
      for (let i = 0; i < 4; i++) seg(55, 30 + i * 3, 63, 22 + i * 7 + fl, 2.4, 0.7, "OPvW");
    });
    // 体
    part(() => {
      ell(37, 40 + bob, 19, 13, "NOPvWW");
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU;
        puff(37 + Math.cos(a) * 17, 40 + bob + Math.sin(a) * 11.5 + (i % 2 ? fl * 0.6 : 0), 4, "NOPvW");
      }
      ell(36, 39 + bob, 15, 10, "PvWW");
      for (let i = 0; i < 12; i++) {
        const x = 24 + (i * 11) % 28, y = 33 + bob + (i * 7) % 15;
        line(x, y, x + 2, y + 1, "O"); put(x + 3, y + 2, "O");
      }
    });
    foot(30, step, "OPW");
    // 首と頭
    const hx = 21 - nod, hy = 22 + bob;
    part(() => {
      seg(28, 37 + bob, hx + 3, hy + 4, 8, 7, "OPvWW");
      puff(hx + 9, hy + 10, 5); puff(hx - 1, hy + 11, 4.5);
      puff(hx + 1, hy, 10);
      puff(hx + 9, hy + 2, 5);
    });
    // 青黒い顔
    part(() => {
      ell(hx - 3, hy + 1, 6.5, 6, "9FF0G");
      ell(hx + 2, hy + 3, 2.6, 2.6, "YZJ");
      rect(hx - 4, hy - 2, 3, 3, "K");
      put(hx - 4, hy - 2, "W"); put(hx - 2, hy, "I");
    });
    part(() => {
      poly([[hx - 8, hy], [hx - 15, hy + 3], [hx - 8, hy + 5]], "stu");
      line(hx - 14, hy + 3, hx - 9, hy + 3, "j");
      ell(hx - 7, hy + 8, 2.4, 3, "QRS");
    });
    // 冠毛
    part(() => {
      puff(hx + 1, hy - 9 + fl, 5.5);
      puff(hx - 4, hy - 8, 4);
      puff(hx + 6, hy - 7, 4);
    });
    line(hx, hy - 12 + fl, hx + 2, hy - 10 + fl, "O");
    for (let k = 0; k < 3; k++) {
      const q = (f + k * 16) % 48;
      const x = 48 + k * 4 + Math.round(2 * Math.sin(q * 0.3)), y = 6 + q * 0.45;
      glint(x, y, "O"); glint(x + 1, y + 1, "N"); glint(x + 2, y + 1, "O");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return silkie_chicken_16bit;
},
function(){
const adobo_chicken_16bit = (() => {
  // 鶏の酢じょうゆ煮アドボ
  const S = 74, OX = 3, OY = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    // 持ち手
    seg(5, 33, 9, 33, 2.6, 2.6, "0LMN");
    seg(56, 33, 61, 33, 2.6, 2.6, "0LM");
    // 鉄鍋
    part(() => {
      poly([[7, 33], [58, 33], [54, 47], [46, 55], [20, 55], [11, 47]], "MLL009");
      ell(32.5, 33, 26, 12, "LMNO");
      ell(32.5, 34, 23, 10, "9");
      ell(32.5, 35, 22, 9, "hhij");
      line(13, 45, 22, 51, "N");
    });
    // 鶏肉
    const meat = (x, y, rx, ry, k) => {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.7);
      part(() => {
        ell(x, y + d, rx, ry, "hijk");
        ell(x - rx * 0.3, y + d - ry * 0.4, rx * 0.35, ry * 0.25, "kl8");
        put(x - rx * 0.4, y + d - ry * 0.45, "v");
        line(x, y + d + 1, x + rx * 0.5, y + d - 1, "h");
      });
    };
    meat(22, 30, 9, 7, 0);
    meat(40, 28, 9, 6.5, 2);
    part(() => { seg(44, 29, 52, 23, 2, 1.6, "tuv"); ell(52, 23, 2.6, 2.6, "tuvW"); });
    // ゆで卵
    const egg = (x, y, k) => {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.7);
      part(() => {
        ell(x, y + d, 7, 5.5, "sklttu".slice(1));
        ell(x, y + d, 5.5, 4, "tuvW");
        ell(x + 0.5, y + d, 2.8, 2.4, "78o");
        put(x, y + d - 1, "p");
      });
    };
    egg(32, 36, 1);
    meat(17, 37, 7, 4.5, 3);
    meat(46, 37, 9, 5, 4);
    // 月桂葉
    part(() => { poly([[22, 40], [28, 35], [34, 34], [31, 39]], "BCD"); line(23, 40, 33, 35, "A"); });
    part(() => { poly([[36, 23], [41, 18], [47, 18], [43, 23]], "ABCD"); line(37, 23, 46, 19, "A"); });
    // 煮汁の泡
    [[25, 42], [38, 42], [13, 32], [53, 33], [31, 27]].forEach(([x, y], i) => {
      const q = (f + i * 7) % 16;
      if (q < 6) ell(x, y, 1.4, 1.4, "k"), put(x - 1, y - 1, "8");
      else if (q < 10) { ell(x, y, 2.4, 2.4, "jkl"); put(x - 1, y - 1, "v"); }
      else if (q < 12) { glint(x - 3, y - 1, "k"); glint(x + 3, y - 1, "k"); glint(x, y - 3, "k"); }
    });
    // 白飯
    part(() => {
      ell(50, 51, 10, 7, "OPvW");
      for (let i = 0; i < 12; i++) put(43 + (i * 7) % 15, 47 + (i * 3) % 5, i % 2 ? "P" : "u");
    });
    part(() => {
      poly([[38, 52], [62, 52], [58, 60], [54, 62], [46, 62], [42, 60]], "IHGF");
      rect(38, 52, 25, 2, "J");
      rect(43, 57, 15, 1, "v");
    });
    steam(20, 22, 14, f, 3);
    steam(33, 19, 13, f, 19);
    steam(57, 46, 14, f, 37);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return adobo_chicken_16bit;
},
function(){
const asado_grill_16bit = (() => {
  // 炭火の大串焼きアサード
  const S = 74, OX = 3, OY = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const burst = f % 24 >= 6 && f % 24 < 16 ? Math.sin((f % 24 - 6) / 10 * Math.PI) : 0;
    // 鉄の十字串
    seg(34, 5, 34, 61, 2, 2, "LMNO");
    seg(8, 14, 60, 14, 1.8, 1.8, "LMNO");
    seg(10, 40, 58, 40, 1.8, 1.8, "LMNO");
    // 肉
    part(() => {
      poly([[13, 12], [24, 9], [35, 11], [47, 9], [56, 13], [53, 26], [56, 39], [45, 44], [33, 41], [21, 45], [12, 39], [15, 25]], "bjjiih".replace("b", "k"));
      ell(22, 22, 8, 8, "hijk", "hijk");
      ell(45, 20, 9, 7, "hijkl", "hijk");
      ell(24, 36, 10, 7, "ijk", "hijk");
      ell(46, 35, 8, 8, "hijk", "hijk");
      for (let i = 0; i < 4; i++) {
        const y = 15 + i * 7, l = 15 + (i % 2) * 3, r = 54 - ((i + 1) % 2) * 3;
        part(() => {
          seg(l, y + 4, 34, y + 1, 1.6, 1.6, "stuv");
          seg(34, y + 1, r, y + 2, 1.6, 1.6, "stuv");
          ell(i % 2 ? r : l, i % 2 ? y + 2 : y + 4, 2.4, 2.4, "tuvW");
        });
      }
      ell(34, 12, 5, 2, "bcd", "hijk");
      ell(20, 29, 4, 2, "567", "hijk");
      ell(46, 28, 5, 2, "567", "hijk");
      for (let i = 0; i < 14; i++) {
        const x = 16 + (i * 13) % 37, y = 13 + (i * 11) % 29;
        if ((f + i * 5) % 24 < 8) put(x, y, "v");
        put(x + 1, y + 1, "8");
      }
    });
    for (const [x, y] of [[13, 14], [55, 14], [13, 40], [55, 40]]) {
      part(() => { ell(x, y, 2.4, 2.4, "MNOP"); });
    }
    // 薪と熾火
    part(() => {
      seg(8, 60, 30, 56, 3.2, 3, "hij");
      seg(60, 60, 38, 56, 3.2, 3, "hij");
      ell(8, 60, 2.2, 2.6, "kl");
      ell(60, 60, 2.2, 2.6, "kl");
    });
    // 炎
    const flame = (x, h, w, k) => {
      const sw = Math.round(2 * Math.sin(ph * 6 + k));
      const hh = h + Math.round(2 * Math.sin(ph * 4 + k * 2));
      part(() => {
        poly([[x - w, 59], [x - w * 0.7, 59 - hh * 0.5], [x + sw, 59 - hh], [x + w * 0.5, 59 - hh * 0.5], [x + w, 59]], () => "c");
        poly([[x - w * 0.7, 59], [x - w * 0.3 + sw * 0.5, 59 - hh * 0.65], [x + w * 0.7, 59]], () => "7");
        poly([[x - w * 0.4, 59], [x + sw * 0.3, 59 - hh * 0.4], [x + w * 0.4, 59]], () => "p");
      });
    };
    flame(19, 12 + burst * 14, 6, 0);
    flame(34, 10 + burst * 8, 7, 2);
    flame(50, 12 + burst * 17, 6, 4);
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 14 + i * 5;
        const hot = (Math.floor(f / 3) + i * 2) % 4;
        ell(x, 60 - (i % 2), 3.4, 2.6, hot === 0 ? "678p" : hot === 1 ? "cde7" : "abcd");
      }
    });
    // 脂の滴り
    [[21, 45], [44, 44], [30, 43]].forEach(([x, y], i) => {
      const q = (f + i * 5) % 16;
      if (q < 11) {
        const yy = y + q * q * 0.11;
        glint(x, yy, "8"); glint(x, yy + 1, "o"); glint(x + 1, yy + 1, "n"); glint(x, yy + 2, "n");
      }
    });
    for (let k = 0; k < 5; k++) {
      const q = (f + k * 10) % 24;
      glint(5 + k * 14 + Math.round(Math.sin(q * 0.5) * 2), 52 - q * 1.5, k % 2 ? "7" : "d");
    }
    if (burst > 0.7) sparkle(58, 30, 2, "7", "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return asado_grill_16bit;
},
function(){
const shepherds_pie_16bit = (() => {
  // 羊飼いのポテトパイ
  const S = 76, OX = 4, OY = 5, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const t = f % 48;
    const lift = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 36 ? 1 : 1 - (t - 36) / 12;
    const scooped = t >= 10 && t < 46;
    // 焼き皿
    part(() => {
      seg(4, 42, 10, 42, 2.8, 2.8, "bcde");
      seg(54, 42, 61, 42, 2.8, 2.8, "bcd");
    });
    part(() => {
      poly([[6, 41], [58, 41], [54, 54], [44, 60], [20, 60], [10, 54]], "edcbba");
      ell(32, 41, 27, 14, "bcde");
      ell(32, 41, 24, 11.5, "a");
      rect(13, 55, 38, 1, "x");
    });
    // 焼き色の波
    part(() => {
      shape(8, 29, 56, 53, (x, y) => {
        const nx = (x - 32) / 23, ny = (y - 40) / 11;
        if (nx * nx + ny * ny >= 1) return null;
        const w = (y + Math.round(2.2 * Math.sin(x * 0.55)) + 60) % 6;
        if (w === 0) return "n";
        if (w === 1) return "l";
        if (w === 2) return "o";
        return w === 3 ? "p" : "u";
      });
      ell(21, 36, 5, 3, "kkl8", "oplu");
      ell(30, 47, 5, 2.4, "kl8", "oplu");
      ell(29, 33, 3, 1.6, "kl", "oplu");
    });
    // すくった跡のひき肉
    if (scooped) {
      part(() => {
        ell(43, 42, 10, 7, "l");
        ell(43, 43, 8.5, 5.5, "hij");
        for (let i = 0; i < 12; i++) rect(37 + (i * 5) % 12, 39 + (i * 3) % 7, 2, 2, ["k", "i", "7", "D", "j"][i % 5], "hij");
      });
    }
    // 匙
    const sx = 43 + lift * 4, sy = 40 - lift * 18;
    part(() => {
      seg(sx + 4, sy - 1, sx + 16, sy - 13, 1.6, 2.2, "MNOPW");
    });
    part(() => { ell(sx, sy + 2, 8, 4.5, "MNOPW"); });
    if (scooped) {
      part(() => {
        ell(sx, sy + 1, 7, 4, "hij");
        rect(sx - 4, sy + 1, 2, 2, "7"); rect(sx + 2, sy, 2, 2, "D"); rect(sx - 1, sy + 3, 2, 1, "k");
      });
      part(() => {
        ell(sx - 1, sy - 2, 7, 3.6, "lopu");
        put(sx - 4, sy - 3, "n"); put(sx - 3, sy - 4, "n"); put(sx + 1, sy - 3, "l");
      });
      steam(43, 37, 16, f, 7);
      if (lift > 0.5) steam(sx - 2, sy - 7, 8, f, 29);
    } else {
      sparkle(16, 34, 2, "o", "W");
    }
    steam(19, 27, 16, f, 0);
    steam(32, 25, 17, f, 15);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return shepherds_pie_16bit;
},
function(){
const spanakopita_16bit = (() => {
  // 青菜の薄皮パイ
  const S = 76, OX = 3, OY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    // 奥の一切れ
    part(() => {
      poly([[34, 27], [55, 10], [63, 30]], "8op");
      poly([[34, 27], [63, 30], [62, 38], [36, 34]], (x, y) => ((y + Math.floor(x / 7)) % 3 === 0 ? "n" : "k"));
      line(40, 25, 54, 14, "p"); line(45, 27, 58, 22, "n");
    });
    // 手前の三角
    const A = [5, 37], B = [37, 17], C = [61, 38];
    // 断面
    part(() => {
      poly([A, C, [59, 55], [9, 57]], (x, y) => {
        const yy = y - Math.round((x - 5) * 0.02) + Math.round(1.2 * Math.sin(x * 0.35));
        if (yy < 40) return "o";
        if (yy > 53) return yy > 55 ? "m" : "n";
        if (yy === 44 || yy === 49) return "p";
        if (yy === 45 || yy === 50) return "n";
        const s = (Math.floor(x / 3) * 7 + Math.floor(yy / 2) * 5) % 9;
        return s < 3 ? "B" : s < 6 ? "C" : s < 7 ? "A" : "D";
      });
      for (const [x, y, r] of [[15, 47, 4], [30, 42, 3], [33, 52, 4], [46, 47, 4.5], [55, 42, 3]]) ell(x, y, r, 2.2, "PvW");
    });
    // 焼けた表面
    part(() => {
      poly([A, [20, 26 - br], B, [50, 26 - br], C, [47, 41], [33, 39], [20, 41]], "nnooppp");
      for (let i = 0; i < 4; i++) {
        line(12 + i * 8, 36 - i * 3, 24 + i * 9, 39 - i * 3, "n");
        line(13 + i * 8, 35 - i * 3, 23 + i * 9, 38 - i * 3, "p");
      }
      ell(36, 29, 7, 4, "kl8", "nop");
      ell(49, 35, 5, 2.6, "kl", "nop");
      ell(18, 35, 4, 2.2, "kl", "nop");
      for (let i = 0; i < 16; i++) put(14 + (i * 13) % 42, 27 + (i * 7) % 13, i % 2 ? "p" : "m");
    });
    // 浮いた皮片
    part(() => { poly([[24, 23 - br], [32, 17 - br], [33, 22 - br], [28, 24 - br]], "nop"); });
    part(() => { poly([[44, 27], [50, 21 + br], [52, 28]], "nop"); });
    // 落ちる皮片
    [[4, 40, 0], [62, 42, 16], [22, 41, 32]].forEach(([x, y, off]) => {
      const q = (f + off) % 48;
      if (q < 30) {
        const xx = x + Math.round(2 * Math.sin(q * 0.4)), yy = y + Math.min(21, q * 0.8);
        const flip = q % 8 < 4;
        glint(xx, yy, "o"); glint(xx + 1, yy, flip ? "p" : "o"); glint(xx + (flip ? 2 : 0), yy + 1, "n"); glint(xx + 1, yy + 1, "n");
      }
    });
    steam(17, 27, 17, f, 0);
    steam(33, 13, 9, f, 21);
    steam(57, 17, 10, f, 35);
    sparkle(30, 30, f % 24 < 6 ? 2 : 0, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return spanakopita_16bit;
},
function(){
const oyaki_16bit = (() => {
  // 信州のおやき
  const S = 76, OX = 3, OY = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const gap = Math.round(2 + Math.sin(ph));
    const half = side => {
      const cx = 34 + side * (13 + gap);
      // 皮の丸み
      part(() => {
        ell(cx + side * 3, 40, 13.5, 17, "klttuv");
        ell(cx + side * 9, 34, 5, 7, "jkl", "klttuv");
        ell(cx + side * 6, 48, 5, 4, "jkl", "klttuv");
        for (let i = 0; i < 7; i++) rect(cx + side * (7 + (i % 3) * 3), 30 + i * 3, 2, 1, "j", "klt");
      });
      // 断面
      part(() => {
        ell(cx - side * 2, 42, 11, 15.5, "tuv");
        ell(cx - side * 2, 43, 8, 11.5, "hij");
        for (let i = 0; i < 16; i++) {
          const x = cx - side * 2 - 6 + (i * 7) % 12, y = 34 + (i * 5) % 18;
          const c = ["B", "C", "Q", "D", "R", "k"][(i + (side > 0 ? 2 : 0)) % 6];
          rect(x, y, 3, 2, c, "hij");
          put(x, y, c === "Q" ? "S" : c === "B" ? "D" : c === "R" ? "S" : "l");
        }
        ell(cx - side * 2 - 3, 37, 3, 2.4, "QRS", "hijBCDk");
        put(cx - side * 2 - 2, 48, "v");
      });
    };
    half(-1);
    half(1);
    // 落ちそうな具
    const d = (f % 24) / 24;
    if (d < 0.7) {
      part(() => { ell(34, 50 + d * 14, 2, 2, "BCD"); });
    }
    part(() => {
      ell(32, 60, 3, 2, "hij");
      ell(37, 61, 2, 1.6, "QRS");
    });
    steam(32, 34, 25, f, 0);
    steam(35, 31, 23, f, 13);
    steam(10, 24, 14, f, 31);
    steam(55, 24, 14, f, 7);
    sparkle(13, 33, f % 24 < 8 ? 2 : 1, "p", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return oyaki_16bit;
},
function(){
const tres_leches_16bit = (() => {
  // 三種の乳のしみケーキ
  const S = 74, OX = 1, OY = 4, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const pouring = f < 30;
    const soak = f < 30 ? Math.round(f / 30 * 8) : f < 40 ? 8 : Math.round((48 - f));
    // 乳の池と皿
    part(() => {
      ell(33, 52, 29, 11, "GHIJ");
      ell(33, 51, 26, 8.5, "uvvWW");
    });
    // 生地
    part(() => {
      poly([[10, 34], [40, 38], [40, 56], [10, 51]], "plloon".slice(1));
      poly([[40, 38], [54, 30], [54, 47], [40, 56]], "oonnk");
      for (let i = 0; i < 22; i++) {
        const x = 12 + (i * 11) % 40, y = 40 + (i * 7) % 12;
        put(x, y, x < 40 ? "n" : "k"); put(x + 1, y, "p");
      }
      for (let x = 10; x <= 54; x++) {
        const base = x < 40 ? 51 + (x - 10) / 6 : 56 - (x - 40) * 0.64;
        const h = 2 + soak * 0.6 + Math.sin(x * 0.7) * 1;
        for (let y = Math.round(base - h); y <= Math.round(base); y++) {
          if (has(x, y)) put(x, y, y > base - 2 ? "u" : "t");
        }
      }
    });
    // 生クリーム
    part(() => {
      poly([[9, 33], [24, 24], [55, 27], [55, 31], [40, 39], [9, 35]], "PvWW");
      for (let x = 12; x < 40; x += 6) ell(x, 35 + (x - 10) / 8, 2.6, 3.6, "PvW");
      ell(48, 34, 2.4, 3, "OPv");
    });
    part(() => {
      ell(22, 28, 7, 4, "OPvW");
      ell(23, 25, 4.5, 3, "PvW");
      ell(43, 30, 5, 3, "OPvW");
    });
    // 苺
    part(() => {
      poly([[24, 17], [29, 14], [35, 14], [39, 18], [36, 26], [31, 30], [27, 26]], "xedccba".slice(1));
      for (const [x, y] of [[28, 19], [33, 18], [31, 23], [36, 20], [29, 25]]) put(x, y, "p");
      put(27, 17, "W"); put(28, 17, "x");
    });
    part(() => {
      poly([[25, 16], [29, 11], [31, 14], [35, 9], [36, 14], [40, 14], [35, 17], [31, 15]], "DCB");
    });
    // 乳差し
    const tip = pouring ? 0 : 3;
    part(() => {
      shape(55, 3, 66, 16, (x, y) => {
        const r = Math.hypot(x - 59, y - 9 + tip * 0.3);
        return r <= 6 && r > 3.2 ? (y < 9 ? "I" : "G") : null;
      });
      poly([[44, 11 - tip], [49, 6 - tip], [58, 4], [59, 14], [56, 19 - tip], [50, 19 - tip], [48, 13 - tip]], "JIIHG");
      seg(49, 7 - tip, 58, 4, 1.2, 1.2, "vW");
      line(52, 11 - tip, 53, 16 - tip, "J");
    });
    if (pouring) {
      part(() => {
        seg(47, 13, 45, 19, 1.6, 1.6, "vW");
        seg(45, 19, 45, 30, 1.6, 1.4, "vvW");
      });
      put(45, 16 + f % 12, "P");
      part(() => { ell(45, 31, 3.5 + (f % 4 < 2 ? 1 : 0), 1.8, "vW"); });
      if (f % 6 < 3) { glint(39, 26, "I"); glint(51, 25, "I"); glint(52, 24, "I"); }
    } else if (f < 40) {
      const y = 15 + (f - 30) * 1.6;
      part(() => { ell(46, y, 1.6, 2.2, "vW"); });
    }
    // 池の波紋
    const rp = f % 16;
    line(48 + rp * 0.5, 57 - rp * 0.1, 51 + rp * 0.5, 57 - rp * 0.1, "J");
    line(12 - rp * 0.4, 55, 15 - rp * 0.4, 55, "J");
    sparkle(14, 26, f % 24 < 8 ? 2 : 1, "o", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tres_leches_16bit;
},
function(){
const wanko_soba_16bit = (() => {
  // 積み重なるわんこそば
  const S = 76, OX = -1, OY = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const t = f % 24;
    const wob = Math.sin(ph * 4);
    const bowl = (x, y) => {
      part(() => {
        poly([[x - 12, y], [x + 12, y], [x + 8, y + 6], [x - 8, y + 6]], "edcba");
        rect(x - 6, y + 6, 13, 1, "a");
        rect(x - 12, y, 25, 1, "o");
        line(x - 8, y + 2, x - 6, y + 4, "x");
      });
    };
    let topx = 21, topy = 25;
    for (let i = 0; i < 6; i++) {
      const x = 21 + Math.round(wob * i * i * 0.13) + (i % 2), y = 56 - i * 6;
      bowl(x, y);
      topx = x; topy = y;
    }
    // 一番上の椀のそば
    part(() => {
      ell(topx, topy, 11, 3.4, "a");
      ell(topx, topy - 1, 8, 3, "stu");
      for (let k = -6; k <= 4; k += 3) line(topx + k, topy, topx + k + 3, topy - 2, "s");
      rect(topx - 2, topy - 3, 3, 2, "C");
    });
    // 投げ入れるそば
    const q = t < 8 ? -1 : (t - 8) / 12;
    if (q >= 0 && q <= 1) {
      const x = 45 + (topx - 45) * q, y = 20 + (topy - 3 - 20) * q - Math.sin(q * Math.PI) * 13;
      part(() => {
        ell(x, y, 4.5, 3, "stuv");
        seg(x - 3, y + 1, x + 1, y + 4, 0.8, 0.6, "tu");
        seg(x + 2, y + 1, x + 5, y + 3, 0.8, 0.6, "tu");
        line(x - 2, y, x + 2, y - 1, "s");
      });
    }
    if (t >= 20) {
      for (const [dx, dy] of [[-9, -5], [-6, -8], [7, -8], [10, -4]]) glint(topx + dx, topy + dy, "j");
    }
    // 給仕の手と椀
    const sw = t < 8 ? t / 8 * 2 : t < 12 ? 2 - (t - 8) * 1.5 : -4 + (t - 12) / 3;
    const hx = 49 + sw, hy = 24 - sw;
    part(() => {
      seg(64, 40, hx + 7, hy + 8, 6, 4, "FGHI");
      seg(hx + 7, hy + 8, hx + 4, hy + 4, 3, 2.6, "234");
      rect(hx + 8, hy + 9, 5, 2, "v", "FGHI");
    });
    part(() => {
      poly([[hx - 9, hy - 4], [hx + 6, hy - 1], [hx + 4, hy + 4], [hx - 1, hy + 7], [hx - 6, hy + 4]], "edcb");
      seg(hx - 9, hy - 4, hx + 6, hy - 1, 1.2, 1.2, "nop");
      line(hx - 6, hy - 1, hx - 4, hy + 2, "x");
      ell(hx + 3, hy + 6, 3.4, 3, "1234");
    });
    if (t < 8) part(() => { ell(hx - 2, hy - 2, 5, 3, "stuv"); line(hx - 5, hy - 2, hx + 1, hy, "s"); });
    // 薬味の小皿
    part(() => {
      ell(50, 58, 10, 4.5, "MNOPv");
      ell(46, 56, 3, 2, "BCD");
      ell(52, 56, 3, 2.2, "678");
      ell(56, 57, 2, 1.6, "vW");
    });
    if (Math.abs(wob) > 0.6) {
      const d = wob > 0 ? 1 : -1;
      for (const y of [28, 34]) {
        glint(topx - d * 15, y, "N"); glint(topx - d * 16, y + 1, "N"); glint(topx - d * 16, y + 2, "N");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return wanko_soba_16bit;
},
function(){
const marron_glace_16bit = (() => {
  // 艶やかなマロングラッセ
  const S = 72, OX = 1, OY = 0, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", "9": "#1c1c30", "0": "#3a3358",
    W: "#ffffff", v: "#fffaf2", u: "#fff0de", t: "#ecd2b8", s: "#c9a98f",
    "1": "#a8603f", "2": "#d98c62", "3": "#f5b88a", "4": "#ffd9b0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", x: "#ff9a8a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#43231c", i: "#6b3a22", j: "#99582c", k: "#c07f3e", l: "#e0a862",
    A: "#14402e", B: "#1f6b3c", C: "#33994a", D: "#62c454", E: "#b4ec7a",
    F: "#1d2b66", G: "#2c4fa8", H: "#3b82d6", I: "#66b8f0", J: "#bdeaff",
    L: "#3c3b55", M: "#62647f", N: "#8e93ac", O: "#bcc3d6", P: "#e2e8f4",
    Q: "#4b2370", R: "#7b3fa8", S: "#b56ad8", T: "#c23a78", U: "#ff72aa", V: "#ffc0d8",
    X: "#12565c", Y: "#1f9a96", Z: "#5fd8c4",
    "5": "#a8420f", "6": "#e4701a", "7": "#ff9c32", "8": "#ffc36a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(-OX, Math.floor(x0)), xb = Math.min(S - 1 - OX, Math.ceil(x1));
    const ya = Math.max(-OY, Math.floor(y0)), yb = Math.min(S - 1 - OY, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = (y + OY) * S + x + OX;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  // 左上からの光で立体的に塗る（ramp は暗→明の並び）
  function shade(nx, ny, d, ramp) {
    const n = ramp.length;
    if (n === 1) return ramp;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? null : shade(nx, ny, d, ramp);
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let q = ((x - x0) * dx + (y - y0) * dy) / len;
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = x - x0 - q * dx, py = y - y0 - q * dy, r = r0 + (r1 - r0) * q;
      const d = (px * px + py * py) / (r * r);
      return d > 1 ? null : shade(px / r, py / r, d, ramp);
    }, over);
  }
  function poly(pts, ramp, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const n = typeof ramp === "string" ? ramp.length : 0;
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (!n) return ramp(x, y);
      const v = 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を別レイヤーで描き、重なる部分に輪郭線を入れて合成する
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        if (top[at]) base[at] = top[at];
        else if (base[at] && ((x > 0 && top[at - 1]) || (x < S - 1 && top[at + 1]) || (y > 0 && top[at - S]) || (y < S - 1 && top[at + S]))) base[at] = "K";
      }
    }
  }
  // 輪郭の外側に載せる光や湯気などの画素
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function has(x, y) {
    return !!g[(y + OY) * S + x + OX];
  }
  function eye(x, y, shut) {
    x = Math.round(x); y = Math.round(y);
    if (shut) { rect(x - 1, y + 1, 3, 1, "K"); return; }
    rect(x, y, 2, 3, "K");
    put(x, y, "W");
  }
  function steam(x, y, rise, f, seed) {
    for (let j = 0; j < 2; j++) {
      const q = ((f + j * 24 + seed) % 48) / 48;
      const top = y - q * rise;
      const len = q < 0.6 ? 6 : q < 0.85 ? 4 : 2;
      for (let i = 0; i < len; i++) {
        const sx = x + Math.round(2 * Math.sin((top - i) * 0.55 + seed));
        glint(sx, top - i, "O");
        glint(sx + 1, top - i, "N");
      }
    }
  }
  function flush() {
    const data = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x, o = at * 4;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) {
          const q = rgb[c];
          data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = 255;
        } else {
          data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const open = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    // 開く包み紙
    const lx = 12 - open * 8, ly = 22 + open * 16;
    part(() => {
      poly([[20, 50], [lx, ly], [lx + 5, ly + 1], [lx + 8, ly - 5], [24, 36]], "PPJOIN".replace("N", "H"));
      line(20, 48, lx + 4, ly + 2, "W");
      line(21, 43, lx + 8, ly - 3, "J");
    });
    part(() => {
      const rx = 68 - lx, ry = ly;
      poly([[48, 50], [rx, ry], [rx - 5, ry + 1], [rx - 8, ry - 5], [44, 36]], "PJOIH");
      line(48, 48, rx - 4, ry + 2, "W");
      line(47, 43, rx - 8, ry - 3, "J");
    });
    // 紙カップの奥
    part(() => { ell(34, 44, 22, 6, "mnn"); });
    // 栗
    part(() => {
      poly([[34, 9 + bob], [39, 15 + bob], [47, 20 + bob], [52, 28 + bob], [53, 37], [48, 45], [41, 48], [27, 48], [20, 45], [15, 37], [16, 28 + bob], [21, 20 + bob], [29, 15 + bob]], () => "i");
      ell(34, 33 + bob, 18, 17, "hijjkkl", "i");
      ell(34, 24 + bob, 11, 12, "ijkkl", "hijkl");
      ell(34, 45, 15, 6, "kll8", "hijkl");
      for (let i = 0; i < 14; i++) put(22 + (i * 7) % 25, 43 + (i * 3) % 5, i % 2 ? "j" : "t");
      seg(34, 11 + bob, 33, 16 + bob, 1.4, 1.4, "tuv");
      line(34, 17 + bob, 26, 38, "j"); line(35, 17 + bob, 45, 39, "j");
      // 糖衣の照り
      seg(21, 30 + bob, 27, 21 + bob, 2.2, 1.6, "8ppW");
      ell(22, 36 + bob, 1.6, 2, "pW");
      put(30, 19 + bob, "W"); put(31, 18 + bob, "W");
      line(46, 35, 43, 41, "8"); line(47, 32, 47, 33, "p");
    });
    // 金の紙カップ
    part(() => {
      const top = [];
      for (let i = 0; i <= 12; i++) top.push([12 + i * 3.67, 44 + (i % 2 ? -2 : 1) + Math.sin(i / 12 * Math.PI) * 4]);
      poly(top.concat([[49, 62], [19, 62]]), (x, y) => {
        const s = ((x - 34) * 1.0 / (1 - (y - 44) * 0.012) + 100) % 6;
        const lit = x < 24 ? 1 : x > 45 ? -1 : 0;
        const r = "mnop";
        const k = (s < 1.5 ? 1 : s < 3 ? 3 : s < 4.5 ? 2 : 0) + lit;
        return r[Math.max(0, Math.min(3, k))];
      });
      rect(20, 60, 29, 1, "m");
    });
    const gx = 16 + ((f % 24) * 2);
    if (gx < 52) { put(gx, 54, "W"); put(gx + 1, 53, "W"); put(gx + 1, 54, "p"); }
    // 星形のきらめき
    const tw = [[24, 22, 0], [48, 25, 16], [43, 12, 32]];
    for (const [x, y, off] of tw) {
      const q = (f + off) % 48;
      if (q < 16) {
        const r = q < 4 ? 2 : q < 10 ? 4 : q < 13 ? 3 : 1;
        sparkle(x, y, r, "o", "W");
        if (r === 4) { glint(x - 1, y - 1, "p"); glint(x + 1, y - 1, "p"); glint(x - 1, y + 1, "p"); glint(x + 1, y + 1, "p"); }
      }
    }
    sparkle(8, 14, (f + 8) % 24 < 10 ? 2 : 1, "o", "p");
    sparkle(59, 17, (f + 20) % 24 < 10 ? 2 : 1, "o", "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return marron_glace_16bit;
}
]);
