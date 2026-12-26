window.pixelBatch("5481-16bit",[
function(){
const thatcher_16bit = (() => {
  // 茅葺き屋根の職人
  const S = 76, OX = 4, OY = 0, N = 48, TAU = Math.PI * 2;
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
    // 茅葺き屋根
    poly([[2, 63], [15, 37], [55, 37], [66, 63]], (x, y) => {
      const tier = (y - 37) % 9;
      if (tier === 8) return "j";
      if (tier === 7) return "m";
      const s = (x * 3 + Math.floor((y - 37) / 9) * 5 + (x % 7)) % 7;
      return tier < 2 ? (s < 3 ? "p" : "o") : s < 2 ? "n" : s < 5 ? "o" : "8";
    });
    rect(2, 63, 65, 6, (x, y) => (y === 63 ? "j" : x % 3 === 0 ? "j" : y > 66 || x % 3 === 1 ? "n" : "o"));
    seg(15, 37, 55, 37, 2.6, 2.6, "hijk");
    for (let x = 19; x < 54; x += 9) rect(x, 34, 2, 6, "h");
    // 茅束
    const sway = Math.round(Math.sin(ph * 2));
    part(() => {
      for (let i = -3; i <= 3; i++) {
        seg(12 + i * 0.6, 49, 8 + i * 1.8 + sway, 24 + Math.abs(i), 1.2, 0.8, i % 2 ? "nop" : "8op");
        seg(12 + i * 0.6, 49, 12 + i * 1.6, 58, 1.2, 1, "mno");
      }
      rect(8, 46, 9, 3, "i");
    });
    // 職人
    const t = f % 16;
    const up = t < 9 ? Math.sin(t / 9 * Math.PI / 2) : t < 11 ? 1 - (t - 8) / 3 : 0;
    const hit = t >= 11 && t < 14;
    part(() => {
      seg(27, 42, 19, 50, 4.2, 3.4, "FGH");
      seg(31, 42, 38, 47, 4, 3.2, "FGH");
      ell(18, 51, 4, 3, "hij");
      ell(39, 49, 4, 3, "hij");
    });
    part(() => {
      poly([[21, 24], [35, 24], [37, 44], [20, 44]], "FGHI");
      line(28, 25, 33, 34, "v"); line(27, 25, 32, 34, "v");
      rect(20, 37, 18, 3, "u");
    });
    part(() => {
      ell(29, 17, 9.5, 9.5, "2344");
      ell(28, 11, 10, 5.5, "GHIJ");
      rect(19, 11, 20, 3, "v");
      for (let x = 21; x < 38; x += 4) rect(x, 12, 2, 1, "H");
      ell(18, 15, 3, 3, "GHI");
      poly([[17, 16], [13, 23], [19, 20]], "GH");
      eye(31, 17, hit);
      eye(36, 17, hit);
      ell(30, 22, 2, 1.2, "x");
      rect(34, 23, 3, 1, "a");
    });
    part(() => {
      seg(23, 28, 14, 36, 2.8, 2.4, "FGH");
      ell(13, 37, 3, 3, "234");
    });
    // たたき板
    const bx = 49 - up * 2, by = 46 - up * 22;
    part(() => {
      seg(33, 29, bx - 7, by - 4, 2.8, 2.4, "FGH");
      seg(bx - 7, by - 4, bx - 1, by - 2, 1.4, 1.4, "ijk");
    });
    part(() => {
      const d = up * 4;
      poly([[bx - 4, by - 3 - d], [bx + 11, by - 3 + d * 0.5], [bx + 10, by + 4 + d * 0.5], [bx - 5, by + 4 - d]], "jkll8");
      for (let i = 0; i < 4; i++) line(bx - 1 + i * 3, by - 1 - d * 0.6, bx - 1 + i * 3, by + 2 - d * 0.3, "j");
      ell(bx - 6, by - 3, 3, 3, "234");
    });
    if (hit) {
      const k = t - 10;
      for (const [dx, dy] of [[-8, -3], [-4, -6], [12, -5], [13, 0], [-9, 2]]) {
        line(bx + dx, by + dy + 6 - k * 2, bx + dx + 2, by + dy + 5 - k * 2, "n");
      }
    }
    sparkle(46, 58, f % 24 < 8 ? 2 : 1, "p", "W");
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
return thatcher_16bit;
},
function(){
const scheduled_send_16bit = (() => {
  // 予約送信
  const S = 72, OX = 1, OY = 4, N = 48, TAU = Math.PI * 2;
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
    const fly = f < 28 ? 0 : f < 40 ? (f - 27) / 12 : 0;
    const back = f >= 40 && f < 46 ? (f - 39) / 7 : 1;
    const sc = fly ? 1 - fly * 0.55 : back;
    const bob = fly ? 0 : Math.round(Math.sin(ph * 4));
    const cx = 35 + fly * 17, cy = 28 - fly * fly * 15 - fly * 3 + bob;
    const at = (x, y) => [cx + x * sc, cy + y * sc];
    // 軌跡
    if (fly) {
      for (let k = 0; k < 7; k++) {
        const q = fly * k / 7;
        const x = 35 + q * 17, y = 32 - q * q * 15 - q * 3;
        part(() => { rect(x - 7, y + 6, 2, 2, "H"); });
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const x = 33 + k * 7 - (f % 4), y = 49 - k * 3 + (f % 4) / 2;
        part(() => { rect(x, y, 3, 2, k % 2 ? "I" : "H"); });
      }
    }
    if (f >= 46 || f < 40 || back > 0.2) {
      part(() => {
        poly([at(26, -18), at(-23, -8), at(1, 1)], "IJJW");
        poly([at(26, -18), at(1, 1), at(10, 19)], "GHHI");
        poly([at(1, 1), at(-5, 13), at(5, 9)], "FFG");
        line(...at(26, -18), ...at(1, 1), "F");
        line(...at(24, -18), ...at(-19, -9), "W");
      });
    }
    // 時計の丸印
    part(() => {
      ell(21, 45, 17, 17, "mnop");
      ell(21, 45, 13.5, 13.5, "OPvWW");
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12;
        put(21 + Math.cos(a) * 11, 45 + Math.sin(a) * 11, k % 3 ? "N" : "F");
      }
      const h = (f < 28 ? f / 28 : 0) * TAU - TAU / 4;
      seg(21, 45, 21 + Math.cos(h) * 10, 45 + Math.sin(h) * 10, 1.1, 0.8, "c");
      seg(21, 45, 27, 45, 1.3, 1.3, "F");
      ell(21, 45, 2.4, 2.4, "FGH");
      put(20, 44, "W");
    });
    if (f >= 27 && f < 32) {
      sparkle(21, 25, 3, "o", "W");
      sparkle(41, 57, 2, "o", "W");
    }
    if (fly > 0.5) sparkle(58, 24, 2, "H", "W");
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
return scheduled_send_16bit;
},
function(){
const device_handoff_16bit = (() => {
  // 端末間の引き継ぎ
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
    const t = (f + 22) % N;
    const q = t < 14 ? 0 : t < 32 ? (t - 14) / 18 : 1;
    const got = t >= 32 && t < 44;
    const flash = t >= 32 && t < 36;
    // 大きな画面
    part(() => {
      rect(41, 49, 9, 9, "N");
      rect(42, 49, 3, 9, "O");
      ell(45.5, 60, 13, 3, "MNOP");
    });
    part(() => {
      rect(27, 17, 37, 33, got ? "o" : "L");
      rect(28, 18, 35, 1, got ? "p" : "N");
      rect(30, 20, 31, 27, flash ? "J" : got ? "I" : "F");
      if (!flash) {
        poly([[30, 20], [46, 20], [30, 40]], () => (got ? "J" : "G"));
        rect(33, 23, 12, 2, got ? "H" : "H");
        rect(33, 27, 8, 2, got ? "G" : "H");
        rect(33, 40, 24, 2, got ? "H" : "G");
        rect(33, 43, 17, 1, got ? "H" : "G");
      }
    });
    // 電話
    const sending = t >= 6 && t < 18;
    part(() => {
      poly([[5, 33], [7, 31], [21, 31], [23, 33], [23, 60], [21, 62], [7, 62], [5, 60]], "LLMN");
      rect(7, 35, 15, 23, sending ? "H" : "G");
      poly([[7, 35], [18, 35], [7, 50]], () => (sending ? "I" : "H"));
      rect(11, 33, 7, 1, "0");
      rect(12, 60, 5, 1, "O");
      rect(9, 38, 8, 2, "J");
      rect(9, 53, 11, 2, "I");
    });
    // 移る四角
    const x = 14 + q * 32, y = 47 - q * 14 - Math.sin(q * Math.PI) * 29;
    if (t < 44) {
      const r = t >= 36 ? 5 + Math.min(2, t - 36) : t < 14 ? 4 + (t % 4 < 2 ? 1 : 0) : 6;
      part(() => {
        rect(x - r, y - r, r * 2 + 1, r * 2 + 1, "o");
        rect(x - r + 2, y - r + 2, r * 2 - 3, r * 2 - 3, "p");
        rect(x - 2, y - 2, 5, 5, "W");
        line(x - 2, y + 1, x, y - 1, "n");
        line(x, y - 1, x + 2, y + 1, "n");
      });
      sparkle(x + r + 2, y - r - 1, t % 6 < 3 ? 2 : 1, "o", "W");
    }
    if (t >= 14 && t < 32) {
      for (let k = 1; k <= 4; k++) {
        const p = Math.max(0, q - k * 0.09);
        const px = 14 + p * 32, py = 47 - p * 14 - Math.sin(p * Math.PI) * 29;
        glint(px, py, "n"); glint(px + 1, py, "o"); glint(px, py + 1, "o"); glint(px + 1, py + 1, "n");
      }
    }
    if (got) {
      sparkle(26, 14, 2, "o", "p");
      sparkle(63, 12, 3, "o", "p");
    }
    for (let k = 0; k < 4; k++) if (((f >> 2) + k) % 4 < 2) glint(25 + k * 4, 55 - (k % 2), "H");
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
return device_handoff_16bit;
},
function(){
const tethering_share_16bit = (() => {
  // 回線の共有接続
  const S = 74, OX = 2, OY = 3, N = 48, TAU = Math.PI * 2;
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
    const t = (f + 24) % N;
    const step = t < 6 ? 0 : t < 12 ? 1 : t < 18 ? 2 : 3;
    const linked = t >= 20;
    // 扇形の電波
    [8, 15, 22].forEach((r, k) => {
      const on = linked ? true : step > k;
      const lead = step === k + 1 && !linked;
      part(() => {
        shape(0, 0, 40, 32, (x, y) => {
          const dx = x - 20, dy = y - 29, d = Math.hypot(dx, dy);
          if (dy > 0 || Math.abs(dx) > -dy * 1.05) return null;
          if (d < r - 1.8 || d > r + 1.8) return null;
          if (!on) return d > r ? "O" : "N";
          return lead ? (d > r ? "J" : "I") : d > r + 0.4 ? "I" : d > r - 0.8 ? "H" : "G";
        });
      });
    });
    // 携帯端末
    part(() => {
      poly([[9, 33], [11, 31], [29, 31], [31, 33], [31, 60], [29, 62], [11, 62], [9, 60]], "LLMNN");
      rect(12, 35, 17, 23, "G");
      poly([[12, 35], [26, 35], [12, 52]], () => "H");
      rect(16, 33, 9, 1, "0");
      ell(20.5, 46, 6, 6, "JPW");
      ell(20.5, 49, 1.6, 1.6, "G");
      line(17, 45, 20, 43, "G"); line(20, 43, 24, 45, "G");
      line(19, 47, 20, 46, "G"); line(20, 46, 22, 47, "G");
      rect(17, 60, 7, 1, "O");
    });
    // ノート型の印
    part(() => {
      poly([[38, 37], [62, 37], [62, 55], [38, 55]], "MNO");
      rect(41, 40, 19, 13, linked ? "H" : "0");
      if (linked) {
        poly([[41, 40], [55, 40], [41, 50]], () => "I");
        rect(44, 43, 9, 2, "J");
        rect(44, 47, 13, 2, "v");
      } else {
        for (let k = 0; k < 3; k++) rect(46 + k * 4, 46, 2, 2, (t >> 2) % 3 === k ? "P" : "M");
      }
      poly([[35, 56], [65, 56], [63, 61], [37, 61]], "NOPP");
      rect(46, 56, 9, 1, "M");
    });
    if (linked) {
      const pop = t < 23 ? 2 : 0;
      part(() => {
        ell(57, 32, 8 + pop * 0.5, 8 + pop * 0.5, "BCDE");
        seg(53, 32, 56, 35, 1.2, 1.2, "W");
        seg(56, 35, 61, 29, 1.2, 1.2, "W");
      });
      if (t < 30) { sparkle(46, 25, 2, "D", "E"); sparkle(50, 17, 1, "D", "E"); }
      for (let k = 0; k < 3; k++) glint(33 + ((f + k * 2) % 6), 44 + k * 3, "D");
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
return tethering_share_16bit;
},
function(){
const woolly_rhino_16bit = (() => {
  // 毛長のサイ
  const S = 76, OX = 5, OY = 1, N = 48, TAU = Math.PI * 2;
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
    const breathe = Math.round(Math.sin(ph * 2));
    const paw = f % 24 < 16 ? Math.sin(f % 24 / 16 * Math.PI * 2) : 0;
    const nod = Math.round(Math.sin(ph * 2 + 1));
    // 奥の足
    seg(28, 44, 28, 56, 4, 3.4, "hhi");
    seg(46, 44, 45, 56, 4, 3.4, "hhi");
    // 体
    part(() => {
      ell(42, 34 - breathe * 0.5, 21, 16 + breathe * 0.5, "hijjk");
      ell(32, 28, 13, 14, "hijkk");
      for (let i = 0; i < 13; i++) {
        const x = 25 + i * 3, y = 44 + (i % 3) + (i > 9 ? -3 : 0);
        seg(x, y - 4, x - 1, y + 4 + (i % 2) * 2, 2, 0.6, "hij");
      }
      for (let i = 0; i < 26; i++) {
        const x = 27 + (i * 11) % 33, y = 21 + (i * 7) % 22;
        line(x, y, x - 2, y + 3, i % 3 ? "j" : "k");
        put(x, y, "l");
      }
      seg(61, 30, 63, 41 + breathe, 2, 1, "hij");
    });
    // 手前の足
    const fx = 27 + paw * 4, fy = 56 - Math.max(0, paw) * 3;
    part(() => {
      seg(31, 43, fx, fy, 4.8, 4, "ijkk");
      ell(fx, fy + 3, 5, 3, "LMN");
      seg(52, 42, 53, 56, 5.2, 4, "ijkk");
      ell(53, 59, 5, 3, "LMN");
    });
    // 頭
    part(() => {
      ell(22, 34 + nod, 11, 11, "ijjkl");
      ell(15, 41 + nod, 10, 8, "ijjkl");
      ell(10, 44 + nod, 5, 4.5, "jkk");
      poly([[25, 27 + nod], [30, 16 + nod], [33, 28 + nod]], "ijk");
      poly([[28, 25 + nod], [30, 20 + nod], [31, 26 + nod]], () => "x");
      eye(17, 34 + nod, f % 48 === 40 || f % 48 === 41);
      line(15, 32 + nod, 21, 33 + nod, "h");
      put(8, 43 + nod, "K"); put(8, 44 + nod, "K");
      line(9, 48 + nod, 15, 47 + nod, "h");
      for (let i = 0; i < 4; i++) seg(20 + i * 3, 41 + nod, 19 + i * 3, 50 + nod, 1.4, 0.5, "hij");
    });
    // 角
    part(() => {
      poly([[8, 41 + nod], [3, 29 + nod], [4, 18 + nod], [9, 8 + nod], [10, 19 + nod], [12, 28 + nod], [16, 38 + nod]], "tuvv");
      line(7, 27 + nod, 11, 36 + nod, "s");
      line(6, 22 + nod, 9, 12 + nod, "W");
      poly([[16, 34 + nod], [15, 23 + nod], [22, 33 + nod]], "stu");
    });
    // 雪
    part(() => {
      for (let x = 8; x < 62; x += 7) ell(x, 63, 6, 3, "OPW");
      ell(fx - 3, 61, 5, 2.5, "PW");
    });
    if (paw > 0.2 || paw < -0.2) {
      for (let k = 0; k < 6; k++) {
        const x = 33 + k * 2 + (f % 4), y = 56 - (k % 3) * 3 - (f % 3);
        glint(x, y, "N"); glint(x + 1, y, "O");
      }
    }
    const b = f % 24;
    if (b < 14) {
      const r = 1.5 + b * 0.25;
      const bx = 7 - Math.min(2, b * 0.3), by = 51 + nod + b * 0.35;
      part(() => { ell(bx, by, r, r * 0.8, "OPW"); if (b > 4) ell(bx + 5, by + 2, r - 1, r - 1.4, "OPW"); });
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
return woolly_rhino_16bit;
},
function(){
const opabinia_16bit = (() => {
  // 五つ目のオパビニア
  const S = 72, OX = 2, OY = 0, N = 48, TAU = Math.PI * 2;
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
    const bob = Math.round(2 * Math.sin(ph));
    const wav = i => Math.round(3 * Math.sin(ph * 3 - i * 0.9));
    // 奥のひれ
    for (let i = 0; i < 6; i++) {
      const x = 27 + i * 5.5, w = wav(i + 1);
      poly([[x - 3, 31 + bob], [x + 3, 24 + bob - w], [x + 6, 27 + bob - w], [x + 4, 33 + bob]], "QRR");
    }
    // 尾びれ
    part(() => {
      const w = wav(7);
      poly([[55, 34 + bob], [62, 18 + bob + w], [64, 25 + bob + w], [59, 36 + bob]], "TUV");
      poly([[55, 38 + bob], [64, 42 + bob + w], [62, 50 + bob + w], [56, 42 + bob]], "TUU");
    });
    // 胴の節
    for (let i = 5; i >= 0; i--) {
      part(() => { ell(28 + i * 5.6, 37 + bob + Math.round(wav(i) * 0.3), 6.5 - i * 0.5, 9.5 - i * 0.9, "5678"); });
    }
    // 頭
    part(() => { ell(22, 37 + bob, 10, 9, "5678p"); line(19, 43 + bob, 25, 44 + bob, "5"); });
    // 長い吻とはさみ
    const sw = Math.sin(ph * 2) * 3;
    const pts = [[14, 39 + bob], [8, 43 + bob], [7 + sw * 0.3, 50 + bob], [12 + sw, 54 + bob]];
    part(() => {
      for (let i = 0; i < 3; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.2 - i * 0.4, 2.8 - i * 0.4, "567 8".replace(" ", ""));
    });
    for (let i = 1; i < 3; i++) line(pts[i][0] - 2, pts[i][1], pts[i][0] + 2, pts[i][1] - 1, "5");
    const open = f % 16 < 8 ? 4 : 1;
    const [cx, cy] = pts[3];
    part(() => {
      seg(cx, cy, cx + 5, cy - open - 1, 2, 1.2, "TUV");
      seg(cx + 5, cy - open - 1, cx + 9, cy - open + 1, 1.3, 0.7, "TUV");
      seg(cx, cy + 1, cx + 5, cy + open + 1, 2, 1.2, "abc");
      seg(cx + 5, cy + open + 1, cx + 9, cy + open - 1, 1.3, 0.7, "abc");
    });
    // 手前のひれ
    for (let i = 0; i < 6; i++) {
      const x = 27 + i * 5.5, w = wav(i);
      part(() => { poly([[x - 3, 40 + bob], [x + 4, 40 + bob], [x + 7, 49 + bob + w], [x + 2, 52 + bob + w]], "TUUV"); });
    }
    // 五つの目
    const eyes = [[14, 25, 3.6], [21, 19, 4], [30, 22, 3.8], [18, 30, 3], [27, 30, 3.2]];
    eyes.forEach(([x, y, r], i) => {
      const dy = Math.round(Math.sin(ph * 2 + i * 1.3));
      part(() => {
        seg(x + (i < 3 ? 2 : 0), y + 8 + bob, x, y + bob + dy, 1.4, 1.4, "567");
        ell(x, y + bob + dy, r, r, "OPWW");
        const bl = f % 48 >= 36 && f % 48 < 38;
        if (bl) rect(x - 2, y + bob + dy, 5, 1, "K");
        else { rect(x - 2, y - 1 + bob + dy, 3, 3, "K"); put(x - 2, y - 1 + bob + dy, "W"); }
      });
    });
    for (let k = 0; k < 4; k++) {
      const y = 56 - ((f + k * 12) % 48), x = 42 + k * 6 + Math.round(Math.sin(ph * 2 + k));
      glint(x, y - 1, "I"); glint(x - 1, y, "I"); glint(x + 1, y, "I"); glint(x, y + 1, "I");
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
return opabinia_16bit;
},
function(){
const hallucigenia_16bit = (() => {
  // 棘の古生物ハルキゲニア
  const S = 74, OX = 4, OY = 0, N = 48, TAU = Math.PI * 2;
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
    const shake = Math.round(2 * Math.sin(ph * 2));
    const bob = Math.round(Math.sin(ph * 4));
    const bodyY = x => 39 + bob + Math.round(2.5 * Math.sin((x - 12) / 44 * Math.PI * 1.6));
    const legs = [19, 27, 35, 43, 50];
    const leg = (x, i, off, ramp) => {
      const a = ph * 4 + i * 1.3 + off;
      const fx = x + Math.cos(a) * 3, fy = 60 - Math.max(0, Math.sin(a)) * 4;
      seg(x, bodyY(x) + 2, x - 1 + Math.cos(a), 52 + bob, 1.6, 1.3, ramp);
      seg(x - 1 + Math.cos(a), 52 + bob, fx, fy, 1.3, 1, ramp);
      line(fx - 1, fy + 1, fx + 1, fy + 1, ramp[0]);
    };
    const spine = (x, dx, len, ramp) => {
      seg(x, bodyY(x) - 2, x + dx, bodyY(x) - len, 2, 0.4, ramp);
    };
    legs.forEach((x, i) => leg(x + 4, i, Math.PI, "mnn"));
    [23, 31, 39, 47].forEach((x, i) => spine(x + 3, 3 + (i - 1), 22 + (i % 2) * 2, "0LM"));
    part(() => { spine(56, 6, 17, "0LM"); });
    // 胴
    part(() => {
      for (let x = 14; x < 54; x += 2) {
        seg(x, bodyY(x), x + 2, bodyY(x + 2), 5.2, 5.2, "abcde");
      }
      seg(54, bodyY(54), 62, bodyY(54) - 6 + shake, 4.5, 1.8, "abcde");
      for (let x = 18; x < 56; x += 5) {
        line(x, bodyY(x) - 3, x - 1, bodyY(x) + 3, "b");
        put(x + 2, bodyY(x + 2) - 3, "x");
      }
    });
    [20, 28, 36, 44, 52].forEach((x, i) => {
      part(() => { spine(x, -3 + i * 1.3, 24 - Math.abs(i - 2) * 2, "tuvW"); });
      part(() => { ell(x, bodyY(x) - 3, 2.8, 2.2, "567"); });
    });
    legs.forEach((x, i) => part(() => leg(x, i, 0, "noop")));
    // 頭
    const hx = 11, hy = bodyY(14) - 2 + shake;
    part(() => {
      seg(16, bodyY(16), hx + 1, hy, 4.6, 4.2, "abcde");
      ell(hx, hy, 7, 6.5, "bcdex");
      eye(hx - 3, hy - 3, f % 48 > 43);
      eye(hx + 2, hy - 3, f % 48 > 43);
      ell(hx - 3, hy + 2, 1.6, 1, "x");
      rect(hx - 2, hy + 3, 4, 1, "a");
    });
    part(() => {
      for (let k = 0; k < 3; k++) {
        const w = Math.sin(ph * 4 + k) * 1.5;
        seg(8 + k * 2, hy + 5, 4 + k * 4 + w, hy + 12 - k, 1, 0.6, "cde");
      }
    });
    seg(hx - 1, hy - 6, hx - 5 - shake, hy - 13, 0.9, 0.6, "de");
    ell(hx - 5 - shake, hy - 13, 1.8, 1.8, "8op");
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
return hallucigenia_16bit;
},
function(){
const megalodon_16bit = (() => {
  // 巨大ザメメガロドン
  const S = 74, OX = 3, OY = 2, N = 48, TAU = Math.PI * 2;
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
    const open = t < 10 ? t / 10 : t < 15 ? 1 : t < 17 ? 1 - (t - 14) / 3 : 0;
    const op = Math.round(open * 9) + 2;
    const tail = Math.round(3 * Math.sin(ph * 4));
    const bob = Math.round(Math.sin(ph * 2));
    // 尾びれ
    poly([[52, 30 + bob], [60, 12 + bob + tail], [65, 9 + bob + tail], [61, 32 + bob], [64, 50 + bob + tail], [59, 48 + bob + tail], [52, 38 + bob]], "LMNO");
    // 背びれ
    part(() => { poly([[29, 20 + bob], [43, 4 + bob], [42, 13 + bob], [47, 21 + bob]], "MNNO"); });
    // 下あご
    part(() => {
      poly([[9, 40 + bob + op], [15, 46 + bob + op], [28, 51 + bob + op * 0.4], [40, 44 + bob], [32, 36 + bob], [24, 41 + bob + op * 0.5]], "NOPvW");
    });
    // 胴
    part(() => {
      poly([[4, 29 + bob], [13, 20 + bob], [27, 16 + bob], [42, 19 + bob], [55, 30 + bob], [57, 37 + bob], [46, 45 + bob], [33, 48 + bob], [31, 37 + bob], [20, 35 + bob], [7, 34 + bob]], (x, y) => {
        const yy = y - bob + Math.sin(x * 0.4) * 1.2;
        if (yy > 38 && x > 30) return yy > 43 ? "O" : "v";
        return yy < 21 ? "O" : yy < 27 ? "N" : yy < 34 ? "M" : "L";
      });
    });
    // 口の中
    if (op > 2) {
      poly([[7, 34 + bob], [20, 35 + bob], [31, 37 + bob], [32, 39 + bob], [24, 41 + bob + op * 0.5], [9, 40 + bob + op]], (x, y) => (y > 39 + bob + op * 0.45 && x > 13 ? "c" : "a"));
      ell(21, 40 + bob + op * 0.55, 7, 2.2, "cde", "ac");
    }
    // 歯
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 4, y = 34 + bob + Math.floor(i * 0.5);
      poly([[x - 1.6, y], [x + 2.6, y], [x + 0.5, y + 5]], () => "W");
      line(x + 1, y + 1, x + 1, y + 3, "P");
    }
    for (let i = 0; i < 5; i++) {
      const x = 11 + i * 4, y = 41 + bob + op - Math.floor(i * op * 0.12);
      part(() => { poly([[x - 1.6, y], [x + 2.6, y], [x + 0.5, y - 4.5]], () => "v"); });
    }
    // 目とえら
    ell(17, 26 + bob, 3.5, 3.5, "NO");
    rect(15, 25 + bob, 3, 3, "K");
    put(15, 25 + bob, "W");
    line(13, 21 + bob, 21, 23 + bob, "L");
    put(8, 28 + bob, "K"); put(9, 28 + bob, "K");
    for (let i = 0; i < 4; i++) line(33 + i * 3, 25 + bob, 32 + i * 3, 33 + bob, "L");
    // 胸びれ
    part(() => {
      const w = Math.round(2 * Math.sin(ph * 4 + 1));
      poly([[34, 40 + bob], [45, 39 + bob], [48, 54 + bob + w], [45, 62 + w], [40, 52 + bob]], "NNML");
    });
    for (let k = 0; k < 6; k++) {
      const q = (f + k * 8) % 48;
      const x = 5 + (k * 19) % 56 + Math.round(Math.sin(q * 0.4)), y = 60 - q * 1.1;
      const r = k % 3 ? 1 : 2;
      if (y > 4) {
        glint(x, y - r, "H"); glint(x - r, y, "H"); glint(x + r, y, "H"); glint(x, y + r, "H");
        if (r === 2) { glint(x - 1, y - 1, "J"); glint(x + 1, y + 1, "H"); }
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
return megalodon_16bit;
},
function(){
const carnotaurus_16bit = (() => {
  // 角のあるカルノタウルス
  const S = 74, OX = 3, OY = 2, N = 48, TAU = Math.PI * 2;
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
    const t = (f + 14) % 24;
    const roar = t >= 8 && t < 20;
    const sh = roar ? (t % 4 < 2 ? 1 : -1) : 0;
    const op = roar ? 6 : 1;
    const tw = Math.round(3 * Math.sin(ph * 2));
    const br = Math.round(Math.sin(ph * 4) * 0.6);
    // 奥の足
    seg(40, 42, 47, 50, 5, 3, "aab");
    seg(47, 50, 43, 59, 2.6, 2.2, "aab");
    ell(40, 60, 5, 2.5, "aab");
    // 尾
    part(() => {
      seg(42, 35, 53, 32 - tw * 0.4, 8, 5, "ab5 6".replace(" ", ""));
      seg(53, 32 - tw * 0.4, 62, 23 - tw, 5, 1.5, "ab56");
      for (let i = 0; i < 3; i++) line(47 + i * 5, 29 - i * 3 - tw * 0.3 * i, 49 + i * 5, 34 - i * 3 - tw * 0.3 * i, "a");
    });
    // 胴と首
    part(() => {
      ell(36, 37 + br, 13, 11.5, "ab567");
      seg(32, 34, 22 + sh, 24 + sh, 9, 7, "ab567");
      ell(30, 42 + br, 8, 6, "kl8", "ab567");
      for (let i = 0; i < 9; i++) {
        const x = 25 + i * 3, y = 21 + Math.round(Math.abs(i - 5) * 0.4) + (i < 4 ? i * 2 : 8);
        put(x, y, "6"); put(x + 1, y, "a");
      }
      for (let i = 0; i < 10; i++) rect(31 + (i * 7) % 17, 31 + (i * 5) % 13, 2, 1, "a", "567");
    });
    // 手前の足
    part(() => {
      ell(38, 43, 7.5, 8, "ab567");
      seg(38, 48, 42, 53, 4, 3, "b56");
      seg(42, 53, 35, 60, 3, 2.4, "b56");
      ell(32, 61, 6, 2.5, "ab5");
      for (let i = 0; i < 3; i++) put(27 + i * 3, 63, "v");
    });
    // 小さな前足
    part(() => {
      const w = roar ? (t % 4 < 2 ? 1 : 0) : 0;
      seg(27, 39, 23, 43 + w, 2.2, 1.4, "b567");
      line(23, 43 + w, 21, 45 + w, "v");
      line(24, 44 + w, 24, 46 + w, "v");
    });
    // 頭
    const hx = 17 + sh, hy = 21 + sh;
    part(() => {
      poly([[hx - 12, hy + 4 + op], [hx - 9, hy + 8 + op], [hx + 7, hy + 9 + op * 0.3], [hx + 10, hy + 2], [hx - 2, hy + 4]], "56k8");
    });
    if (roar) {
      poly([[hx - 12, hy + 3], [hx + 8, hy + 2], [hx - 11, hy + 4 + op]], () => "a");
      ell(hx - 4, hy + 7, 5, 1.6, "de", "a");
    }
    part(() => {
      ell(hx + 3, hy - 1, 10, 8.5, "ab567");
      poly([[hx - 13, hy - 3], [hx - 10, hy - 7], [hx + 4, hy - 8], [hx + 4, hy + 4], [hx - 13, hy + 3]], "567 8".replace(" ", ""));
      for (let i = 0; i < 5; i++) {
        poly([[hx - 12 + i * 3.4, hy + 3], [hx - 9.5 + i * 3.4, hy + 3], [hx - 11 + i * 3.4, hy + 7]], () => "W");
      }
      ell(hx + 2, hy - 3, 3, 2.8, "8op");
      rect(hx + 1, hy - 4, 2, 3, "K");
      line(hx - 2, hy - 7, hx + 6, hy - 5, "a");
      rect(hx - 10, hy - 3, 2, 2, "a");
    });
    part(() => {
      poly([[hx - 2, hy - 6], [hx - 5, hy - 16], [hx + 3, hy - 8]], "stuv");
      poly([[hx + 6, hy - 7], [hx + 9, hy - 16], [hx + 11, hy - 6]], "stuv");
    });
    if (roar) {
      const k = t % 4;
      for (const dy of [-4, 2, 8]) {
        glint(5 - (k > 1 ? 1 : 0) - 1, hy + 14 + dy, "n");
        glint(6, hy + 15 + dy, "n");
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
return carnotaurus_16bit;
},
function(){
const treehopper_16bit = (() => {
  // 奇妙な角のツノゼミ
  const S = 76, OX = 4, OY = 4, N = 48, TAU = Math.PI * 2;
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
    const sw = Math.round(2 * Math.sin(ph * 2));
    const vib = f % 4 < 2 ? 0 : 2;
    // 茎と葉
    poly([[44, 55], [52, 44], [64, 41], [59, 50], [50, 56]], "BCDE");
    line(46, 54, 61, 43, "B");
    seg(5, 61, 63, 53, 3.4, 2.8, "ABCD");
    seg(14, 59, 7, 50, 1.6, 0.8, "BCD");
    // 翅
    part(() => {
      poly([[29, 41], [48, 33 - vib], [60, 38 - vib], [56, 45 - vib * 0.5], [34, 49]], "IJJPW");
      line(32, 44, 55, 37 - vib, "H");
      line(38, 46, 54, 43 - vib * 0.5, "H");
    });
    // 奥の脚
    for (const [x, dx] of [[24, -5], [32, 0], [40, 5]]) {
      seg(x + 2, 46, x + dx + 2, 50, 1, 1, "hhi");
      seg(x + dx + 2, 50, x + dx + 3, 56, 1, 1, "hhi");
    }
    // 胴
    part(() => {
      ell(38, 47, 11, 6.5, "ABCDE");
      for (let x = 36; x < 48; x += 4) line(x, 43, x + 1, 52, "B");
    });
    part(() => {
      ell(27, 44, 10, 8.5, "hijkl");
      ell(19, 45, 7, 7, "BCDE");
      ell(17, 43, 3.8, 3.8, "abcde");
      put(16, 41, "W"); put(15, 42, "W"); rect(17, 43, 2, 2, "K");
      line(14, 50, 17, 52, "A");
    });
    // 手前の脚
    for (const [x, dx] of [[21, -5], [28, -1], [36, 5]]) {
      part(() => {
        seg(x, 49, x + dx, 52, 1.3, 1.2, "ijk");
        seg(x + dx, 52, x + dx + (dx < 0 ? -1 : 1), 58, 1.2, 0.8, "ijk");
      });
    }
    // 背中の飾り
    const hubx = 29 + sw * 0.5, huby = 22;
    part(() => {
      seg(27, 37, hubx, huby, 2.2, 1.5, "hijk");
    });
    const balls = [[11 + sw, 16, 5], [23 + sw, 9, 4.5], [39 + sw, 9, 4.5], [46 + sw, 19, 4]];
    balls.forEach(([x, y, r], i) => {
      const dy = Math.round(Math.sin(ph * 2 + i * 1.5));
      part(() => { seg(hubx, huby, x, y + dy, 1.2, 1, "ijk"); });
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + i;
        line(x + Math.cos(a) * r, y + dy + Math.sin(a) * r, x + Math.cos(a) * (r + 2.5), y + dy + Math.sin(a) * (r + 2.5), "h");
      }
      part(() => { ell(x, y + dy, r, r, "hijkl8"); put(x - 2, y + dy - 2, "W"); });
    });
    part(() => {
      ell(hubx, huby, 3.2, 3.2, "567 8".replace(" ", ""));
      seg(hubx + 1, huby + 2, 43 + sw, 29, 1.6, 1, "ijk");
      seg(43 + sw, 29, 58 + sw, 31, 1.2, 0.4, "ijk");
    });
    seg(16, 39, 7, 33 + sw, 0.7, 0.7, "i");
    put(6, 32 + sw, "o"); put(7, 32 + sw, "o");
    if (f % 4 < 2) { glint(59, 29, "H"); glint(61, 30, "H"); glint(62, 34, "H"); }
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
return treehopper_16bit;
}
]);
