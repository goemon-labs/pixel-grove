window.pixelBatch("5981-16bit",[
function(){
const circus_interior_16bit = (() => {
  // サーカス天幕の内部
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    circus_interior(f, ph) {
    const apex = 34;
    // 天幕
    poly([[apex, 4], [50, 9], [64, 21], [63, 56], [5, 56], [4, 21], [18, 9]], (x, y) => {
      const a = Math.atan2(y + 4, x - apex);
      const stripe = Math.floor(a * 7.5 + 40) % 2;
      const dark = y > 36 ? 1 : 0;
      if (stripe) return dark ? "a" : y < 15 ? "c" : "b";
      return dark ? "v" : y < 15 ? "x" : "w";
    });
    // 軒飾り
    for (let x = 7; x <= 61; x += 6) {
      ell(x, 35, 3, 3, "nop");
      rect(x - 3, 32, 7, 3, "c");
    }
    rect(4, 31, 61, 2, "o");
    // 観客席
    rect(5, 46, 59, 10, "P");
    for (let i = 0; i < 14; i++) {
      const x = 8 + i * 4, hop = (i * 5 + Math.floor(f / 6)) % 4 === 0 ? 1 : 0;
      ell(x, 49 - hop + (i % 2) * 2, 1.6, 1.6, ["k", "l", "j"][i % 3]);
      rect(x - 1, 51 - hop + (i % 2) * 2, 3, 3, ["C", "p", "J", "7"][i % 4]);
    }
    // 舞台
    part(() => ell(34, 57, 25, 6, "abcd"));
    ell(34, 56, 21, 4.2, "tuvwx");
    ring(34, 56, 21, 4.2, 1.2, "o");
    for (let i = 0; i < 9; i++) put(14 + i * 5, 60 + (i > 1 && i < 7 ? 2 : 0), (i + Math.floor(f / 4)) % 2 ? "q" : "n");
    // 交差する光
    const s = Math.sin(ph) * 17;
    const beam = (sx, tx, c) => {
      poly([[sx - 1, 12], [sx + 2, 12], [tx + 7, 56], [tx - 7, 56]], (x, y) => {
        const cur = get(x, y);
        if (!cur) return null;
        return (x + y) % 2 === 0 ? c : null;
      });
      ell(tx, 56, 7, 2, c);
      ell(sx, 12, 3, 3, "1234");
      put(sx, 13, "q");
    };
    beam(10, 34 - s, "q");
    beam(58, 34 + s, "E");
    // 空中ぶらんこ
    const a = Math.sin(ph) * 0.55;
    const bx = apex + Math.sin(a) * 24, by = 8 + Math.cos(a) * 22;
    line(apex - 4, 7, bx - 5, by, "K");
    line(apex + 4, 7, bx + 5, by, "K");
    part(() => {
      seg(bx - 6, by, bx + 6, by, 1, 1, "opq");
    });
    part(() => {
      seg(bx - 3, by + 1, bx - 2, by + 5, 1, 1, "kl");
      seg(bx + 3, by + 1, bx + 2, by + 5, 1, 1, "kl");
      ell(bx, by + 5, 2.6, 2.6, "klM");
      ell(bx, by + 10, 2.8, 3.5, "BCD");
      seg(bx - 1, by + 12, bx - 3 - a * 6, by + 17, 1.2, 1, "BCD");
      seg(bx + 1, by + 12, bx + 1 - a * 6, by + 17, 1.2, 1, "BCD");
    });
    // 旗
    part(() => poly([[34, 3], [42, 5 + Math.round(Math.sin(ph * 3))], [34, 8]], "p"));
    if (f % 16 < 6) sparkle(22, 24, 2, "q");
    if ((f + 8) % 16 < 6) sparkle(47, 22, 2, "q");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.circus_interior(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return circus_interior_16bit;
},
function(){
const color_switch_blocks_16bit = (() => {
  // 赤青の切替足場
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    color_switch_blocks(f, ph) {
    const redOn = f < 24;
    const t = f % 24;
    const press = t < 3 ? 4 : t < 6 ? 2 : 0;
    const block = (x, ramp, on) => {
      const bob = on && t < 6 ? (t < 3 ? -2 : -1) : 0;
      const y = 27 + bob;
      if (on) {
        part(() => {
          poly([[x, y + 7], [x + 6, y], [x + 24, y], [x + 18, y + 7]], ramp[3]);
          poly([[x + 18, y + 7], [x + 24, y], [x + 24, y + 19], [x + 18, y + 27]], ramp[0]);
          box(x, y + 7, 19, 21, ramp.slice(0, 4));
        });
        line(x + 1, y + 7, x + 17, y + 7, ramp[4]);
        line(x + 6, y + 1, x + 20, y + 1, ramp[4]);
        box(x + 4, y + 11, 11, 13, ramp.slice(1, 5));
        for (const q of [[2, 9], [16, 9], [2, 25], [16, 25]]) put(x + q[0], y + q[1], "W");
        if (t < 10) sparkle(x + 7, y + 3, t < 5 ? 3 : 2, ramp[4]);
      } else {
        const march = Math.floor(f / 3);
        const dash = (x0, y0, x1, y1) => {
          const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let i = 0; i <= n; i++) {
            if ((i + march) % 4 < 2) {
              const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
              glint(px, py, ramp[3]);
              glint(px + (x0 === x1 ? 1 : 0), py + (x0 === x1 ? 0 : 1), ramp[1]);
            }
          }
        };
        dash(x, y + 7, x + 18, y + 7);
        dash(x, y + 7, x, y + 27);
        dash(x + 18, y + 7, x + 18, y + 27);
        dash(x, y + 27, x + 18, y + 27);
        dash(x, y + 7, x + 6, y);
        dash(x + 6, y, x + 24, y);
        dash(x + 24, y, x + 18, y + 7);
        dash(x + 24, y, x + 24, y + 19);
        dash(x + 24, y + 19, x + 18, y + 27);
      }
    };
    block(4, "abcde", redOn);
    block(40, "ABCDE", !redOn);
    // 中央の丸い突起
    part(() => {
      cyl(29, 52, 11, 8, MET);
      ell(34, 60, 9, 2.5, "1234");
    });
    part(() => {
      ell(34, 50 + press, 8, 6, "mnopq");
      rect(26, 52 + press, 17, 3, "n");
      rect(26, 52 + press, 8, 1, "p");
    });
    ell(31, 48 + press, 1.5, 1, "W");
    rect(32, 50 + press, 5, 3, redOn ? "d" : "C");
    if (t < 8) {
      for (const s of [-1, 1]) {
        const r = 9 + Math.floor(t / 4);
        line(34 + s * r, 49, 34 + s * (r + 2), 47, "p");
      }
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.color_switch_blocks(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return color_switch_blocks_16bit;
},
function(){
const wind_spinner_16bit = (() => {
  // 庭の回るきらめき飾り
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    wind_spinner(f, ph) {
    const cx = 34, cy = 29;
    // 支柱
    part(() => {
      cyl(33, 30, 3, 31, GLD);
      ell(34, 61, 9, 2.5, "rstu");
    });
    const layer = (n, r, rot, curl, ramp, w) => {
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + rot;
        part(() => {
          let px = cx, py = cy;
          for (let i = 1; i <= 7; i++) {
            const u = i / 7;
            const b = a + curl * u * u;
            const x = cx + Math.cos(b) * r * u, y = cy + Math.sin(b) * r * u;
            seg(px, py, x, y, 0.5 + w * Math.sin(u * 2.6), 0.5 + w * Math.sin((u + 0.14) * 2.6), ramp);
            px = x; py = y;
          }
          ell(px, py, 1.3, 1.3, ramp);
        }, "r");
      }
    };
    layer(10, 26, f / 48 * TAU / 10 * 3, 0.9, "fghi", 2.2);
    layer(8, 18, -f / 48 * TAU / 8 * 3, -1.0, "stuw", 2);
    layer(6, 11, f / 48 * TAU / 6 * 4, 0.9, "ghip", 1.6);
    const hue = [["b", "d", "e"], ["g", "h", "i"], ["n", "p", "q"], ["H", "J", "L"], ["B", "C", "E"], ["Q", "R", "X"]];
    const c = hue[Math.floor(f / 8) % 6], c2 = hue[(Math.floor(f / 8) + 2) % 6];
    part(() => {
      ell(cx, cy, 6, 6, c[0] + c[1] + c[1] + c[2] + "W");
      ell(cx + 2, cy + 2, 2.4, 2.4, c2[1]);
    });
    put(cx - 2, cy - 3, "W");
    put(cx - 3, cy - 2, "W");
    sparkle(cx - 2, cy - 2, f % 16 < 8 ? 2 : 1, c[2]);
    const tips = [[12, 14], [56, 20], [52, 46], [14, 43]];
    const i = Math.floor(f / 12);
    if (f % 12 < 8) sparkle(tips[i][0], tips[i][1], f % 12 < 4 ? 2 : 3, "q");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.wind_spinner(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return wind_spinner_16bit;
},
function(){
const cabasa_16bit = (() => {
  // 玉鎖のカバサ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 68, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    cabasa(f, ph) {
    const tw = Math.sin(ph * 2);
    const off = Math.round(tw * 5);
    // 握り
    part(() => {
      seg(34, 44, 34, 58, 4.5, 4, BRN);
      ell(34, 59, 6, 4, BRN);
    });
    rect(31, 47, 7, 1, "r");
    rect(31, 53, 7, 1, "r");
    part(() => {
      cyl(16, 14, 37, 28, "12345W");
      for (let x = 16; x < 53; x++) {
        const k = ((x - off) % 4 + 4) % 4;
        if (k === 0) rect(x, 14, 1, 28, "2");
        if (k === 1 && x < 46) rect(x, 14, 1, 28, "5");
      }
    });
    // 上下の木の板
    part(() => {
      cyl(13, 9, 43, 6, BRN);
      ell(34, 9, 21, 3, "stuv");
      cyl(31, 5, 7, 4, BRN);
    });
    part(() => {
      cyl(13, 41, 43, 5, BRN);
      ell(34, 45, 20, 2.5, "rst");
    });
    // 玉の鎖
    for (let row = 0; row < 5; row++) {
      const y = 17 + row * 5.5;
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU + tw * 0.55 + row * 0.2;
        if (Math.cos(a) < -0.12) continue;
        const x = 34 + Math.sin(a) * 20, dy = Math.cos(a) * 2;
        ell(x, y + dy, 2.9, 2.9, "1");
        ell(x, y + dy, 2.2, 2.2, x > 46 ? "12344" : "2345W");
        if ((k + row * 3 + Math.floor(f / 3)) % 11 === 0) glint(x - 1, y + dy - 1, "W");
      }
    }
    const pts = [[9, 20], [60, 30], [8, 36], [59, 14]];
    pts.forEach((p, i) => {
      if ((f + i * 6) % 24 < 8) sparkle(p[0], p[1], 2, "p");
    });
    // ゆれの線
    const s = tw > 0 ? 1 : -1;
    if (Math.abs(tw) > 0.4) {
      for (let k = 0; k < 2; k++) {
        const x = 34 + s * (24 + k * 3);
        line(x, 22 + k * 2, x + s, 26, "C");
        line(x + s, 26, x, 31 - k * 2, "C");
      }
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.cabasa(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cabasa_16bit;
},
function(){
const electric_meat_grinder_16bit = (() => {
  // 電動ミートミンサー
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 68, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    electric_meat_grinder(f, ph) {
    const push = Math.round(3 + 3 * Math.sin(ph * 2));
    // 押し棒
    part(() => {
      cyl(21, 6 + push, 7, 14, BRN);
      ell(24.5, 6 + push, 6, 2.6, "stuv");
    });
    // 受け皿と肉
    part(() => {
      ell(20, 19, 4, 3, "bcde");
      ell(30, 18 + (push > 3 ? 1 : 0), 4.5, 3.5, "bcde");
      put(31, 17, "9"); put(19, 18, "9");
    });
    part(() => {
      poly([[9, 20], [41, 20], [39, 25], [11, 25]], (x, y) => y < 22 ? "5" : x < 20 ? "4" : "3");
      cyl(19, 25, 12, 8, "12345W");
    });
    // 本体
    part(() => {
      cyl(8, 34, 26, 24, "12345W");
      rect(8, 34, 26, 2, "5");
    });
    rect(12, 45, 12, 8, "1");
    ell(18, 49, 3, 3, "bcde");
    put(17, 48, "W");
    rect(8, 55, 26, 3, "2");
    part(() => {
      rect(10, 59, 6, 3, "z");
      rect(27, 59, 6, 3, "z");
    });
    // 横向きの筒と穴の板
    part(() => {
      for (let y = 29; y <= 43; y++) rect(20, y, 21, 1, tone("12345W", 1 - Math.abs((y - 29) / 14 - 0.28) * 1.3));
      rect(24, 29, 2, 15, "3");
    });
    part(() => ell(41, 36, 4.5, 9, "12345"));
    for (const q of [[41, 31], [39, 34], [43, 34], [41, 37], [39, 40], [43, 40]]) put(q[0], q[1], "K");
    // 挽き肉
    const g0 = (f % 16) / 16;
    [31, 35, 39].forEach((y, i) => {
      const len = 4 + ((f + i * 5) % 16) / 16 * 9;
      part(() => {
        let px = 43, py = y;
        for (let k = 1; k <= 5; k++) {
          const u = k / 5;
          const x = 43 + len * u, ny = y + u * u * len * 0.8 + Math.sin(k * 1.8 + ph * 2 + i) * 0.6;
          seg(px, py, x, ny, 1.2, 1.2, (k + i) % 2 ? "bde" : "cde9");
          px = x; py = ny;
        }
      }, "a");
    });
    if (g0 > 0.3) part(() => ell(54, 46 + (g0 - 0.3) * 10, 1.4, 1.8, "cde"), "a");
    // 皿と積もる肉
    part(() => ell(49, 58, 14, 4, "45WW"));
    ring(49, 58, 11, 2.6, 1, "D");
    part(() => {
      ell(49, 55, 9, 4, "abcd");
      ell(47, 53, 5, 3, "bcde");
      ell(52, 54, 4, 2.5, "bcde");
      for (let k = 0; k < 10; k++) put(43 + (k * 7) % 13, 52 + (k * 3) % 6, k % 2 ? "9" : "a");
    }, "a");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.electric_meat_grinder(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return electric_meat_grinder_16bit;
},
function(){
const rocket_pencil_16bit = (() => {
  // ロケット鉛筆
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    rocket_pencil(f, ph) {
    // 芯の駒
    const piece = (x, y, col) => {
      part(() => {
        poly([[x - 0.5, y - 7], [x + 0.6, y - 7], [x + 4, y - 1], [x - 3.9, y - 1]], (px, py) => py < y - 4 ? "1" : px < x ? "v" : "u");
        rect(x - 3, y - 1, 7, 4, col);
        rect(x - 3, y - 1, 2, 4, "W");
      }, "z");
    };
    const t = f;
    const cols = ["d", "d", "d", "d", "d"];
    const bx = 30;
    const push = t < 24 ? 0 : t < 34 ? 0 : Math.min(8, t - 33);
    // 透明な筒
    rect(bx - 6, 18, 13, 37, "E");
    rect(bx - 6, 18, 1, 37, "D");
    rect(bx + 5, 18, 2, 37, "D");
    rect(bx - 4, 19, 2, 35, "W");
    const inner = 5;
    for (let k = inner - 1; k >= 1; k--) {
      const y = 22 + k * 7 - push * 7 / 8;
      piece(bx, y + 1, cols[k % 5]);
    }
    line(bx + 3, 20, bx + 3, 52, "W");
    // 先端の口金
    part(() => {
      poly([[bx - 4, 14], [bx + 5, 14], [bx + 7, 19], [bx - 6, 19]], (x) => x < bx - 1 ? "p" : x < bx + 3 ? "o" : "n");
    });
    // 尻の口金
    part(() => {
      cyl(bx - 7, 53, 15, 5, GLD);
      rect(bx - 6, 57, 13, 2, "n");
    });
    // 先の駒の移動
    let x = bx, y = 15, moving = false;
    if (t >= 8 && t < 14) { y = 15 - (t - 7) * 1.0; moving = true; }
    else if (t >= 14 && t < 28) {
      const u = (t - 14) / 14;
      x = bx + Math.sin(u * Math.PI) * 24;
      y = 9 + u * 52 - Math.sin(u * TAU) * 2;
      moving = true;
    } else if (t >= 28 && t < 34) { y = 61 - (t - 27) * 0.8; moving = true; }
    if (t >= 34) {
      piece(bx, 22 - push * 7 / 8, cols[1]);
      piece(bx, 58 - push * 7 / 8 + 3, cols[0]);
      part(() => cyl(bx - 7, 53, 15, 5, GLD));
    } else {
      if (moving) {
        piece(x, y, cols[0]);
        if (t >= 28) part(() => cyl(bx - 7, 57, 15, 3, GLD));
        if (t >= 14 && t < 28) for (let k = 1; k < 4; k++) glint(x - k * 2, y - k * 3 - 4, "D");
      } else {
        piece(x, y, cols[0]);
      }
    }
    if (t >= 40) sparkle(bx + 1, 8, t < 44 ? 3 : 2, "p");
    if (t >= 8 && t < 14) { line(bx - 8, 12, bx - 11, 9, "C"); line(bx + 9, 12, bx + 12, 9, "C"); }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.rocket_pencil(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rocket_pencil_16bit;
},
function(){
const boarding_bridge_16bit = (() => {
  // 空港の搭乗橋
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    boarding_bridge(f, ph) {
    const ext = Math.round(3 - 3 * Math.cos(ph));
    const docked = ext >= 5;
    // 機体
    part(() => {
      poly([[53, 8], [64, 8], [64, 58], [55, 58], [50, 48], [49, 22]], (x, y) => x < 52 ? "W" : x < 58 ? "5" : x < 61 ? "4" : "3");
      rect(50, 45, 15, 3, "C");
      rect(52, 48, 13, 1, "B");
    });
    box(51, 24, 8, 19, "2345");
    ell(55, 29, 2, 2.5, "ABC");
    put(54, 28, "E");
    for (const y of [13, 52]) {
      ell(59, y, 2, 2.8, "ABC");
      put(58, y - 1, "E");
    }
    // 脚と車輪
    const lx = 28 + ext;
    part(() => {
      cyl(lx - 4, 40, 4, 15, MET);
      cyl(lx + 3, 40, 4, 15, MET);
      line(lx - 3, 42, lx + 5, 52, "3");
      rect(lx - 6, 53, 15, 3, "o");
    });
    for (const wx of [lx - 5, lx + 7]) {
      part(() => ell(wx, 58, 4.5, 4.5, "Kz12"));
      put(wx + Math.round(Math.cos(ext * 1.3) * 2), 58 + Math.round(Math.sin(ext * 1.3) * 2), "4");
      put(wx, 58, "5");
    }
    // 通路
    part(() => box(4, 25, 27, 18, "2345"));
    part(() => box(18 + ext, 24, 21, 20, "2345"));
    for (let i = 0; i < 2; i++) {
      box(7 + i * 8, 29, 6, 8, "BCDE");
      box(21 + ext + i * 8, 29, 6, 8, "BCDE");
    }
    rect(4, 39, 14 + ext, 2, "C");
    rect(19 + ext, 39, 19, 2, "C");
    // 蛇腹
    part(() => {
      const x0 = 39 + ext;
      const w = 51 - x0;
      for (let i = 0; i < w; i++) {
        const k = Math.floor(i * 7 / w);
        rect(x0 + i, 23 - (k % 2), 1, 22 + (k % 2) * 2, k % 2 ? "2" : "1");
      }
      rect(x0, 25, w, 1, "3");
    });
    // 灯
    part(() => {
      rect(28 + ext, 19, 3, 4, "2");
      ell(29 + ext, 17, 3, 3, docked ? "IJLW" : "mnop");
    });
    if (docked && f % 8 < 5) sparkle(29 + ext, 16, 4, "L");
    for (let i = 0; i < 4; i++) put(7 + i * 6, 23, (i + Math.floor(f / 4)) % 4 === 0 ? "p" : "n");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.boarding_bridge(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return boarding_bridge_16bit;
},
function(){
const gremlin_16bit = (() => {
  // 機械を壊すグレムリン
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 74, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    gremlin(f, ph) {
    const bob = Math.round(Math.sin(ph * 2));
    const pull = Math.round(3 + 3 * Math.sin(ph));
    const flap = Math.round(Math.sin(ph * 2) * 2);
    // 耳
    part(() => {
      poly([[22, 20 + bob], [4, 9 + flap], [9, 24 + flap], [21, 32 + bob]], (x, y) => y < 18 ? "J" : "I");
      poly([[46, 20 + bob], [64, 9 + flap], [59, 24 + flap], [47, 32 + bob]], (x, y) => y < 18 ? "I" : "H");
    }, "G");
    poly([[20, 23 + bob], [8, 13 + flap], [12, 22 + flap], [20, 28 + bob]], "7");
    poly([[48, 23 + bob], [60, 13 + flap], [56, 22 + flap], [48, 28 + bob]], "6");
    // 体と足
    part(() => {
      ell(34, 47 + bob, 12, 11, "GHIJ");
      seg(27, 53, 21, 59, 4, 3, "GHI");
      seg(41, 53, 47, 59, 4, 3, "GHI");
      ell(20, 60, 5, 2.5, "HIJ");
      ell(48, 60, 5, 2.5, "HIJ");
    });
    poly([[27, 43 + bob], [41, 43 + bob], [39, 55 + bob], [29, 55 + bob]], "s");
    rect(30, 47 + bob, 8, 5, "t");
    // 頭
    part(() => ell(34, 27 + bob, 16, 14, "GHIJL"));
    part(() => poly([[30, 15 + bob], [34, 7 + bob], [35, 13 + bob], [40, 9 + bob], [39, 16 + bob]], "H"), "G");
    // 目
    const blink = f % 24 > 21;
    for (const ex of [27, 41]) {
      if (blink) line(ex - 4, 24 + bob, ex + 4, 24 + bob, "K");
      else {
        part(() => ell(ex, 23 + bob, 5, 4.5, "opqq"), "G");
        ell(ex + (ex < 34 ? 1 : -1), 24 + bob, 2, 2.5, "K");
        put(ex + (ex < 34 ? 0 : -2), 22 + bob, "W");
      }
    }
    line(21, 16 + bob, 31, 20 + bob, "K");
    line(47, 16 + bob, 37, 20 + bob, "K");
    put(33, 29 + bob, "G"); put(35, 29 + bob, "G");
    // ぎざぎざ歯の口
    part(() => poly([[22, 31 + bob], [46, 31 + bob], [41, 38 + bob], [34, 40 + bob], [27, 38 + bob]], "a"));
    for (let i = 0; i < 6; i++) {
      const x = 23 + i * 4;
      poly([[x, 31 + bob], [x + 4, 31 + bob], [x + 2, 35 + bob]], "x");
    }
    for (let i = 0; i < 3; i++) {
      const x = 28 + i * 4;
      poly([[x, 40 + bob], [x + 4, 40 + bob], [x + 2, 36 + bob]], "w");
    }
    // ねじ回し
    part(() => {
      seg(13, 43 + bob, 9, 31 + bob, 1, 1, "345");
      seg(15, 49 + bob, 13, 43 + bob, 2.8, 2.8, "bcde");
    });
    part(() => {
      seg(25, 43 + bob, 17, 47 + bob, 3, 2.5, "HIJ");
      ell(15, 47 + bob, 3.5, 3.5, "IJL");
    });
    // 引き抜く歯車
    const gx = 53 + pull, gy = 46 - pull;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + ph;
        seg(gx, gy, gx + Math.cos(a) * 7.5, gy + Math.sin(a) * 7.5, 1.4, 1.1, "nop");
      }
      ell(gx, gy, 5.5, 5.5, "mnopq");
    });
    ell(gx, gy, 2, 2, "K");
    part(() => {
      seg(43, 44 + bob, gx - 5, gy + 3, 3, 2.5, "HIJ");
      ell(gx - 5, gy + 2, 3, 3, "IJL");
    });
    // 火花
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 2) % 12) / 12;
      const a = -2.6 + k * 0.62;
      const r = 4 + t * 11;
      const x = 53 + Math.cos(a) * r, y = 52 + Math.sin(a) * r * 0.7 + t * t * 8;
      glint(x, y, t < 0.3 ? "W" : t < 0.65 ? "p" : "h");
      glint(x - Math.cos(a), y - Math.sin(a), "h");
    }
    if (f % 12 < 6) sparkle(53, 54, 3, "p");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.gremlin(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gremlin_16bit;
},
function(){
const cartographer_16bit = (() => {
  // 地図を描く製図師
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 68, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    cartographer(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    // 長い上着の体
    part(() => {
      poly([[22, 27 + bob], [44, 27 + bob], [50, 50], [16, 50]], (x, y) => x < 24 ? "C" : x > 42 ? "A" : "B");
    });
    line(33, 30 + bob, 33, 45, "A");
    poly([[28, 27 + bob], [38, 27 + bob], [33, 36 + bob]], "x");
    line(28, 27 + bob, 33, 37 + bob, "p");
    line(38, 27 + bob, 33, 37 + bob, "p");
    for (let i = 0; i < 2; i++) put(35, 39 + i * 4, "p");
    // 頭
    part(() => ell(33, 18 + bob, 11, 11, "jkkllM"));
    part(() => {
      ell(33, 11 + bob, 12, 6.5, BRN);
      ell(22, 17 + bob, 3.5, 7, BRN);
      ell(44, 17 + bob, 3.5, 7, BRN);
    });
    part(() => {
      ell(33, 7 + bob, 11, 4, "abcd");
      rect(22, 8 + bob, 23, 2, "n");
    });
    seg(42, 6 + bob, 50, 4, 1.5, 0.5, "45W");
    for (const ex of [28, 38]) {
      ell(ex, 19 + bob, 4, 4, "E");
      ring(ex, 19 + bob, 4.4, 4.4, 1.2, "z");
      if (f % 48 < 45) rect(ex, 19 + bob, 2, 2, "K");
      else rect(ex - 1, 20 + bob, 4, 1, "K");
      put(ex - 2, 17 + bob, "W");
    }
    rect(32, 19 + bob, 3, 1, "z");
    put(33, 23 + bob, "j");
    rect(31, 25 + bob, 4, 1, "a");
    // 机と紙
    part(() => {
      box(5, 56, 58, 5, BRN);
    });
    part(() => {
      poly([[10, 43], [58, 43], [63, 57], [5, 57]], (x, y) => y < 45 ? "x" : x > 52 ? "v" : "w");
    }, "s");
    // 海岸線
    const coast = [[14, 51], [17, 48], [20, 50], [23, 47], [27, 49], [29, 53], [33, 52], [36, 55], [40, 51], [43, 53]];
    const prog = Math.min(1, f / 40) * (coast.length - 1);
    for (let i = 0; i < coast.length - 1; i++) {
      const u = Math.min(1, prog - i);
      const a = coast[i], b = coast[i + 1];
      line(a[0], a[1], b[0], b[1], "v");
      if (u > 0) line(a[0], a[1], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, "B");
    }
    put(48, 46, "d"); put(49, 47, "d"); put(47, 47, "d"); put(48, 48, "d");
    for (let x = 13; x < 22; x += 3) put(x, 54, "D");
    const i = Math.floor(prog), u = prog - i;
    const a = coast[i], b = coast[Math.min(coast.length - 1, i + 1)];
    let px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u;
    if (f > 40) {
      const k = (f - 40) / 8;
      px = 43 + (14 - 43) * k;
      py = 53 + (51 - 53) * k - Math.sin(k * Math.PI) * 6;
    }
    // 羽根ペンの腕
    part(() => {
      seg(23, 32 + bob, 12, 40, 4, 3, "BCD");
      seg(12, 40, px - 2, py - 7, 3, 2.5, "BCD");
    });
    part(() => ell(px - 1, py - 6, 2.6, 2.6, "klM"));
    line(px, py, px - 2, py - 5, "z");
    part(() => {
      seg(px - 3, py - 8, px - 7, py - 14, 1.8, 0.5, "45W");
    }, "3");
    // 分割器
    const spread = Math.round(3 + 2 * Math.sin(ph * 2));
    part(() => {
      seg(52, 41, 52 - spread, 52, 0.8, 0.6, "nop");
      seg(52, 41, 52 + spread, 52, 0.8, 0.6, "nop");
      ell(52, 40, 2, 2, "opq");
    });
    part(() => {
      seg(43, 32 + bob, 56, 37, 4, 3, "ABC");
      ell(54, 39, 3, 2.8, "klM");
    });
    if (f % 16 < 6) sparkle(52, 39, 2, "q");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.cartographer(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cartographer_16bit;
},
function(){
const puffed_cheeks_16bit = (() => {
  // ぷくっと膨れた頬
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 68, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    puffed_cheeks(f, ph) {
    let puff = 1 + 0.05 * Math.sin(ph * 4);
    let fingerX = 66;
    if (f >= 10 && f < 18) fingerX = 66 - (f - 9) * 1.2;
    else if (f >= 18 && f < 30) fingerX = 56;
    else if (f >= 30 && f < 36) fingerX = 56 + (f - 29) * 1.7;
    let leak = 0;
    if (f >= 18 && f < 32) { puff = 1 - (f - 17) * 0.07; leak = 1; }
    else if (f >= 32) puff = 0.0 + (f - 31) / 16;
    puff = Math.max(0.05, Math.min(1.06, puff));
    const cr = 5 + 5 * puff;
    // 首と襟
    part(() => {
      rect(25, 50, 14, 7, "k");
      poly([[14, 62], [20, 54], [44, 54], [50, 62]], (x) => x < 24 ? "D" : x > 40 ? "B" : "C");
    });
    poly([[25, 54], [39, 54], [32, 59]], "W");
    // 顔
    part(() => {
      ell(32, 30, 22, 23, "jklllMM");
      ell(32 - 14, 40, cr + 1, cr, "klllMM");
      ell(32 + 14, 40, cr + 1, cr, "jklllM");
    });
    // 髪
    part(() => {
      shape(6, 3, 60, 35, (x, y) => {
        const dx = (x - 32) / 24, dy = (y - 27) / 22;
        if (dx * dx + dy * dy > 1) return null;
        const fringe = 20 + Math.abs(((x + 2) % 9) - 4.5) * 1.2 + Math.abs(x - 32) * 0.12;
        if (y > fringe && Math.abs(x - 32) < 19) return null;
        return tone("rsstu", 0.55 - dx * 0.3 - dy * 0.3 + (Math.abs(dy + 0.55 - dx * dx * 0.3) < 0.09 ? 0.35 : 0));
      });
    });
    // 頬の赤み
    ell(17, 40, cr * 0.72, cr * 0.55, "788");
    ell(47, 40, cr * 0.72, cr * 0.55, "788");
    put(14, 38, "9"); put(15, 37, "9"); put(44, 38, "9"); put(45, 37, "9");
    // すねた目と眉
    for (const ex of [23, 40]) {
      rect(ex - 3, 30, 7, 2, "K");
      ell(ex + 1, 33, 2, 2.3, "K");
      rect(ex - 3, 31, 7, 1, "K");
      put(ex, 32, "W");
    }
    line(19, 24, 27, 27, "r");
    line(19, 25, 27, 28, "r");
    line(44, 24, 36, 27, "r");
    line(44, 25, 36, 28, "r");
    put(32, 36, "j"); put(33, 36, "j");
    // 口
    if (leak) {
      ell(32, 44, 2.6, 3, "a");
      put(32, 45, "d");
    } else {
      line(29, 45, 32, 43, "a");
      line(32, 43, 35, 45, "a");
      put(32, 44, "c");
    }
    // 漏れる息
    if (leak) {
      const t = f - 18;
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 3) % 9) / 9;
        const x = 30 - u * 22, y = 48 + u * 9 + (k - 1) * 2;
        part(() => ell(x, y, 1.5 + u * 2.8, 1.2 + u * 2, "4WW"), "3");
      }
    }
    // つつく指
    if (fingerX < 63) {
      part(() => {
        seg(fingerX, 40, 62, 43, 2.8, 3.2, "jklM");
        ell(62, 47, 3, 5, "jkl");
      });
      put(Math.round(fingerX), 39, "9");
      if (f >= 18 && f < 24) sparkle(fingerX - 2, 33, 2, "p");
    }
    // ぷんすか印
    if (f < 14 || f > 40) {
      const s = f % 8 < 4 ? 0 : 1;
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = 55 + d[0] * (2 + s), y = 11 + d[1] * (2 + s);
        line(x, y, x + d[0] * 2, y, "d");
        line(x, y, x, y + d[1] * 2, "d");
      }
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.puffed_cheeks(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return puffed_cheeks_16bit;
}
]);
