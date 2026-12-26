window.pixelBatch("5991-16bit",[
function(){
const clear_ball_walk_16bit = (() => {
  // 水上の透明大玉歩き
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
    clear_ball_walk(f, ph) {
    const roll = Math.round(Math.sin(ph) * 5);
    const bob = Math.round(Math.sin(ph * 2));
    const cx = 34 + roll, cy = 31 + bob, R = 24;
    // 水面
    part(() => ell(34, 54, 29, 8, "BCCD"));
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      ring(cx, 54, 12 + t * 15, 3 + t * 4, 1, t < 0.5 ? "E" : "D");
    }
    // 球の中
    ell(cx, cy, R, R, "E");
    const tumble = f >= 22 && f < 38;
    let ang = 0;
    if (tumble) {
      if (f < 27) ang = (f - 21) * 0.3;
      else if (f < 32) ang = 1.55;
      else ang = 1.55 - (f - 31) * 0.24;
    }
    const step = tumble ? 0 : Math.round(Math.sin(ph * 6) * 3);
    const ox = cx, oy = cy + 7;
    const rot = (x, y) => [ox + x * Math.cos(ang) - y * Math.sin(ang), oy + x * Math.sin(ang) + y * Math.cos(ang)];
    const limb = (x0, y0, x1, y1, r, c) => {
      const a = rot(x0, y0), b = rot(x1, y1);
      part(() => seg(a[0], a[1], b[0], b[1], r, r, c));
    };
    limb(-3, 5, -4 - step, 14, 2.4, "BCD");
    limb(3, 5, 4 + step, 14, 2.4, "ABC");
    limb(0, -3, 0, 5, 5, "bcde");
    limb(-4, -2, -11, -4 + step, 1.8, "klM");
    limb(4, -2, 11, -4 - step, 1.8, "klM");
    const h = rot(0, -13);
    part(() => ell(h[0], h[1], 7.5, 7.5, "klllM"));
    part(() => {
      const t = rot(0, -18);
      ell(t[0], t[1], 6.5, 3.5, "stu");
    });
    const e1 = rot(-3, -12), e2 = rot(3, -12), m = rot(0, -8);
    if (tumble) {
      line(e1[0] - 1, e1[1], e1[0] + 1, e1[1], "K");
      line(e2[0] - 1, e2[1], e2[0] + 1, e2[1], "K");
      ell(m[0], m[1], 1.5, 1.5, "a");
    } else {
      rect(e1[0], e1[1] - 1, 2, 2, "K");
      rect(e2[0] - 1, e2[1] - 1, 2, 2, "K");
      line(m[0] - 1, m[1], m[0] + 1, m[1], "a");
    }
    // 透明な球の膜
    ring(cx, cy, R, R, 2.2, "D");
    ring(cx, cy, R, R, 1.1, "C");
    for (let a = 3.5; a < 4.5; a += 0.04) {
      put(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4), "W");
      put(cx + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5), "W");
    }
    for (let a = 0.5; a < 1.1; a += 0.05) put(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4), "W");
    // 回る継ぎ目の点
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + Math.sin(ph) * 1.6;
      const x = cx + Math.cos(a) * (R - 1.5), y = cy + Math.sin(a) * (R - 1.5);
      rect(x, y, 2, 2, k % 2 ? "p" : "8");
    }
    // 手前の水
    poly([[cx - 17, 52], [cx - 8, 54], [cx, 53], [cx + 8, 54], [cx + 17, 52], [cx + 12, 58], [cx - 12, 58]], (x, y) => y < 55 ? "D" : "C");
    for (let x = 12; x < 58; x += 9) line(x + (f % 9) - 3, 58 + (x % 2), x + (f % 9), 58 + (x % 2), "E");
    if (tumble && f < 34) {
      for (let k = 0; k < 6; k++) {
        const t = (f - 22) / 12;
        const x = cx + (k - 2.5) * (6 + t * 4), y = 52 - Math.sin(t * Math.PI) * (6 + (k % 3) * 2);
        glint(x, y, "W");
        glint(x, y + 1, "D");
      }
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.clear_ball_walk(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return clear_ball_walk_16bit;
},
function(){
const baby_playpen_16bit = (() => {
  // ベビーサークル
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
    baby_playpen(f, ph) {
    const cols = [["c", "d", "e"], ["n", "p", "q"], ["H", "J", "L"], ["B", "C", "D"], ["6", "7", "8"]];
    const bar = (x, y, h, k) => part(() => {
      const c = cols[k % 5];
      rect(x, y, 3, h, c[1]);
      rect(x, y, 1, h, c[2]);
      rect(x + 2, y, 1, h, c[0]);
    });
    // 床マット
    part(() => poly([[15, 27], [53, 27], [63, 50], [5, 50]], (x, y) => ((Math.floor((x + (y - 27) * 0.0) / 9) + Math.floor(y / 7)) % 2 ? "x" : "w")));
    // 奥の柵
    for (let i = 0; i < 6; i++) bar(16 + i * 7, 13, 17, i + 2);
    part(() => seg(16, 13, 53, 13, 1.8, 1.8, "tuw"));
    // 左右の柵
    for (let i = 1; i < 3; i++) {
      bar(15 - i * 3.6, 13 + i * 7, 17 + i * 2, i);
      bar(51 + i * 3.6, 13 + i * 7, 17 + i * 2, i + 3);
    }
    part(() => seg(16, 13, 6, 34, 1.8, 1.8, "tuw"));
    part(() => seg(52, 13, 62, 34, 1.8, 1.8, "tuw"));
    // 積み木と玉
    part(() => box(16, 32, 10, 10, "bcde"));
    part(() => box(27, 34, 9, 9, "BCDE"));
    part(() => box(21, 23, 9, 9, "nopq"));
    rect(24, 26, 3, 3, "d"); rect(30, 37, 3, 3, "W"); rect(19, 35, 3, 3, "p");
    const bx = 45 + Math.sin(ph) * 7;
    part(() => ell(bx, 35, 6, 6, "GHIJL"));
    const a = bx / 5.5;
    line(bx - Math.cos(a) * 5, 35 - Math.sin(a) * 5, bx + Math.cos(a) * 5, 35 + Math.sin(a) * 5, "x");
    // 手前の柵
    for (let i = 0; i < 7; i++) bar(7 + i * 8.8, 45, 15, i);
    part(() => seg(6, 45, 62, 45, 2.4, 2.4, "stuw"));
    part(() => seg(6, 59, 62, 59, 2, 2, "stu"));
    for (const x of [6, 62]) {
      part(() => {
        cyl(x - 2, 42, 5, 20, BRN);
        ell(x, 41, 3, 3, "cde9");
      });
    }
    // 鈴
    const sw = Math.sin(ph * 3) * 4 * (f < 24 ? 1 : 0.4);
    const x = 38 + sw;
    line(38, 46, x, 50, "r");
    part(() => {
      ell(x, 53, 4.5, 4.5, "mnopq");
      rect(x - 4, 55, 9, 2, "o");
    });
    rect(x - 2, 55, 5, 1, "r");
    put(x + Math.round(sw / 3), 58, "n");
    put(x - 2, 51, "W");
    if (f < 24 && f % 8 < 5) {
      line(x - 8, 50, x - 9, 55, "p");
      line(x + 8, 50, x + 9, 55, "p");
      sparkle(x + 7, 49, 2, "q");
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.baby_playpen(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return baby_playpen_16bit;
},
function(){
const bamboo_sake_16bit = (() => {
  // 青竹の筒燗酒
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
    bamboo_sake(f, ph) {
    // 炭火の台
    part(() => {
      poly([[6, 49], [36, 49], [33, 61], [9, 61]], (x) => x < 13 ? "u" : x > 29 ? "s" : "t");
      rect(5, 47, 32, 3, "u");
    });
    for (let i = 0; i < 4; i++) {
      part(() => ell(11 + i * 7, 46, 4, 3, "Kz12"));
      const hot = (Math.floor(f / 4) + i * 3) % 4;
      put(10 + i * 7, 46, hot ? "h" : "p");
      put(11 + i * 7, 47, "d");
      put(12 + i * 7, 45, hot > 1 ? "d" : "h");
    }
    for (let i = 0; i < 3; i++) {
      const h = 3 + ((f + i * 7) % 12) / 3;
      part(() => poly([[12 + i * 8, 45], [15 + i * 8, 45 - h - 2], [18 + i * 8, 45]], "h"), "d");
      put(15 + i * 8, 43, "p");
    }
    // 斜めの青竹の筒
    part(() => {
      seg(13, 40, 36, 19, 8, 8, "HIIJJL");
    });
    for (const t of [0.22, 0.68]) {
      const x = 13 + 23 * t, y = 40 - 21 * t;
      line(x - 5, y - 6, x + 6, y + 6, "H");
      line(x - 4, y - 6, x + 6, y + 5, "L");
    }
    // 斜めの切り口
    part(() => poly([[30, 11], [38, 13], [47, 24], [43, 26], [35, 21], [30, 15]], "L"), "H");
    part(() => poly([[33, 14], [37, 15], [43, 23], [36, 20]], "w"), "t");
    line(36, 18, 41, 22, "E");
    // 注がれる酒
    const sway = Math.round(Math.sin(ph * 4) * 0.6);
    for (let y = 24; y <= 46; y++) {
      const u = (y - 24) / 22;
      const x = 44 + Math.round(Math.sqrt(u) * 7) + (y > 34 ? sway : 0);
      rect(x, y, 3, 1, (y - f * 2 + 200) % 7 < 3 ? "W" : "E");
      put(x + 2, y, "D");
    }
    // 竹の猪口
    part(() => {
      cyl(42, 46, 20, 15, "HIIJJL");
      ell(52, 61, 9.5, 1.5, "H");
    });
    part(() => ell(52, 46, 10, 3.5, "w"), "H");
    ell(52, 46.5, 8, 2.4, "E");
    line(48, 46, 50, 46, "W");
    ring(51, 47, 2 + (f % 8) * 0.6, 1 + (f % 8) * 0.15, 1, "D");
    rect(42, 54, 20, 1, "H");
    rect(42, 55, 20, 1, "L");
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const bx = [39, 57, 49][k], by = [16, 41, 39][k];
      for (let i = 0; i < 9; i++) {
        const y = by - t * 9 - i;
        const x = bx + Math.sin((i + f * 0.8) * 0.6 + k) * 1.8;
        if (i < 9 - t * 6) { glint(x, y, "5"); glint(x + 1, y, "4"); }
      }
    }
    if (f % 24 < 8) sparkle(20, 29, 2, "L");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.bamboo_sake(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bamboo_sake_16bit;
},
function(){
const rubber_chicken_16bit = (() => {
  // 鳴くゴムのニワトリ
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
    rubber_chicken(f, ph) {
    const t = f % 24;
    const sq = t < 4 ? t / 4 : t < 14 ? 1 : t < 18 ? (18 - t) / 4 : 0;
    const jit = sq === 1 && f % 2 ? 1 : 0;
    // 脚
    seg(27, 50, 23, 60, 1.6, 1.4, "ghi");
    seg(36, 50, 41, 60, 1.6, 1.4, "ghi");
    for (const x of [23, 41]) {
      line(x, 60, x - 4, 62, "h");
      line(x, 60, x, 62, "h");
      line(x, 60, x + 4, 62, "h");
    }
    part(() => {
      ell(31, 44, 11 + sq * 2, 10, "noppq");
      seg(30, 38, 33, 23, 6 - sq * 2, 4.5, "nopq");
    });
    part(() => ell(34 + jit, 19, 10 + sq, 9 + sq, "noppq"));
    // とさか
    part(() => {
      ell(29 + jit, 9 - sq, 3.5, 3.5, "bcde");
      ell(35 + jit, 7 - sq, 3.8, 3.8, "bcde");
      ell(41 + jit, 9 - sq, 3.2, 3.2, "bcde");
    });
    // くちばし
    const open = 1 + sq * 7;
    if (sq > 0.3) {
      part(() => poly([[42, 19], [52 + sq * 4, 17 + open / 2], [42, 23 + open / 2]], "a"));
      put(46, 22, "7"); put(47, 22, "7"); put(48, 21, "8");
    }
    part(() => poly([[41, 16], [55 + sq * 3 + jit, 19 - open / 3], [42, 21]], (x, y) => y < 19 ? "i" : "h"), "f");
    part(() => poly([[41, 21 + open / 2], [52 + sq * 3 + jit, 21 + open], [41, 24 + open / 2]], "g"), "f");
    part(() => ell(41 + jit, 27 + sq * 3, 2.2, 3.5, "bcd"));
    // 飛び出す目
    const ex = [[29 - sq * 3, 17 - sq * 2], [39 + sq * 1, 15 - sq * 2]];
    ex.forEach((e, i) => {
      part(() => ell(e[0] + jit, e[1], 3.6 + sq * 1.6, 3.6 + sq * 1.6, "45WW"));
      ell(e[0] + jit + (i ? -0.5 : 1), e[1] + (i ? 1 : 0), 1.5, 1.5, "K");
    });
    // 翼
    part(() => ell(25 - sq * 3, 44 - sq * 4, 4, 6, "mnop"));
    // 握る手
    const hx = 46 - sq * 6;
    part(() => {
      seg(hx + 6, 44, 60, 52, 6, 5, "jklM");
      for (let i = 0; i < 4; i++) seg(hx - 9 + i * 0.6, 36 + i * 4, hx + 4, 37 + i * 4.2, 2, 2.2, "jklM");
    });
    part(() => seg(58, 49, 62, 55, 4.5, 4.5, "BCD"));
    part(() => {
      for (let i = 0; i < 4; i++) part(() => seg(hx - 9 + i * 0.6, 36 + i * 4, hx - 1, 36 + i * 4, 1.9, 2, "jklM"), "j");
    });
    // 音の波
    if (sq > 0.2) {
      for (let k = 0; k < 3; k++) {
        const r = 5 + ((f + k * 3) % 9) * 0.8;
        for (let a = -0.75; a <= 0.75; a += 0.09) {
          glint(52 + Math.cos(a - 0.4) * r, 17 + Math.sin(a - 0.4) * r, k === 1 ? "C" : "h");
          glint(14 - Math.cos(a + 0.2) * r * 0.7, 20 + Math.sin(a + 0.2) * r, k === 1 ? "C" : "h");
        }
      }
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.rubber_chicken(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rubber_chicken_16bit;
},
function(){
const skydiving_16bit = (() => {
  // 大空のスカイダイビング
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 76, O = (W - S) >> 1;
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
    skydiving(f, ph) {
    let open = 0;
    if (f >= 18 && f < 24) open = (f - 17) / 6;
    else if (f >= 24 && f < 42) open = 1;
    else if (f >= 42) open = Math.max(0, 1 - (f - 41) / 6);
    const hang = Math.min(1, open * 1.4);
    const sway = Math.round(Math.sin(ph * 2) * 2 * hang);
    const flut = Math.round(Math.sin(ph * 12));
    const cx = 34 + sway, cy = 34 + Math.round(hang * 12 + Math.sin(ph * 4) * (1 - hang));
    // 雲
    const cloud = (x, y) => part(() => {
      ell(x, y, 5, 3, "4WW");
      ell(x + 4, y - 2, 4, 3.5, "4WW");
      ell(x + 8, y, 4, 2.5, "4WW");
    }, "D");
    const speed = open > 0.6 ? 1 : 3;
    const scroll = f < 24 ? f * 2 : 48 + (f - 24) * 0.5;
    cloud(5, 58 - (scroll % 48));
    cloud(50, 58 - ((scroll + 26) % 48));
    // 風の線
    if (open < 0.6) {
      for (let k = 0; k < 6; k++) {
        const x = [12, 20, 48, 57, 27, 42][k];
        const y = 56 - ((f * speed + k * 11) % 50);
        line(x, y, x, y + 5, "D");
      }
    }
    if (open > 0) {
      const w = 8 + open * 21, h = 6 + open * 10, top = 5 + (1 - open) * 18;
      for (const k of [-1, -0.4, 0.4, 1]) line(cx + k * w * 0.9, top + h, cx + k * 3, cy - 2, "2");
      part(() => {
        shape(cx - w, top, cx + w, top + h + 3, (x, y) => {
          const nx = (x - cx) / w, ny = (y - top - h) / h;
          if (ny > 0) {
            const s = ((nx + 1) * 2.5) % 1;
            if (y > top + h + Math.sin(s * Math.PI) * -2.5 + 2) return null;
          }
          if (nx * nx + Math.min(0, ny) * Math.min(0, ny) > 1) return null;
          const gore = Math.max(0, Math.min(4, Math.floor((nx / Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, ny * ny))) + 1) * 2.5)));
          const c = [["c", "d", "e"], ["g", "h", "i"], ["n", "p", "q"], ["H", "J", "L"], ["B", "C", "D"]][gore];
          const light = -nx * 0.6 - ny * 0.8;
          return c[light > 0.75 ? 2 : light > 0 ? 1 : 0];
        });
      });
    }
    // 降下者
    const arm = hang;
    const hx = 14 - arm * 6, hy = -5 - arm * 8 + flut * (1 - arm);
    part(() => {
      seg(cx - 4, cy - 1, cx - hx, cy + hy, 3, 2.5, "fghi");
      seg(cx + 4, cy - 1, cx + hx, cy + hy - flut * (1 - arm) * 2, 3, 2.5, "fghi");
      seg(cx - 3, cy + 8, cx - 11 + arm * 7, cy + 16 - flut * (1 - arm), 3.2, 2.6, "ABCD");
      seg(cx + 3, cy + 8, cx + 11 - arm * 7, cy + 16 + flut * (1 - arm), 3.2, 2.6, "ABCD");
    });
    part(() => {
      ell(cx - hx, cy + hy, 2.5, 2.5, "klM");
      ell(cx + hx, cy + hy - flut * (1 - arm) * 2, 2.5, 2.5, "klM");
      ell(cx - 11 + arm * 7, cy + 17 - flut * (1 - arm), 3, 2.3, "z12");
      ell(cx + 11 - arm * 7, cy + 17 + flut * (1 - arm), 3, 2.3, "z12");
    });
    part(() => ell(cx, cy + 3, 6, 7.5, "fghi"));
    line(cx - 3, cy - 1, cx - 2, cy + 9, "1");
    line(cx + 3, cy - 1, cx + 2, cy + 9, "1");
    rect(cx - 2, cy + 4, 5, 2, "1");
    part(() => ell(cx, cy - 7, 6.5, 6.5, "abcde"));
    part(() => ell(cx, cy - 5.5, 5, 3.6, "klM"));
    rect(cx - 5, cy - 8, 11, 3, "1");
    rect(cx - 4, cy - 8, 3, 2, "D");
    rect(cx + 2, cy - 8, 3, 2, "D");
    put(cx - 4, cy - 8, "W");
    line(cx - 1, cy - 3, cx + 1, cy - 3, "a");
    // ばたつく服
    if (open < 0.5) {
      line(cx - 9, cy + 4 + flut, cx - 12, cy + 2 - flut, "h");
      line(cx + 9, cy + 4 - flut, cx + 12, cy + 2 + flut, "h");
    }
    if (f >= 22 && f < 28) {
      sparkle(10, 15, 3, "p");
      sparkle(57, 12, 3, "p");
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.skydiving(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return skydiving_16bit;
},
function(){
const ayu_shioyaki_16bit = (() => {
  // 串打ちの鮎の塩焼き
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
    ayu_shioyaki(f, ph) {
    // 炭火
    part(() => {
      ell(34, 57, 27, 6, "Kz12");
      rect(8, 57, 53, 3, "1");
    });
    for (let i = 0; i < 6; i++) {
      part(() => ell(13 + i * 8.5, 54 + (i % 2), 5, 3.5, "Kz12"));
      const k = (Math.floor(f / 4) + i * 3) % 4;
      line(11 + i * 8.5, 54 + (i % 2), 14 + i * 8.5, 55 + (i % 2), k ? "h" : "p");
      put(15 + i * 8.5, 53 + (i % 2), k > 1 ? "d" : "h");
    }
    // 串
    part(() => seg(30, 60, 30, 46, 1.2, 1.2, "tuw"));
    // 波打つ鮎
    const cx = y => 31 + Math.sin((y - 9) / 46 * TAU * 1.05) * 7.5;
    const half = y => {
      const u = (y - 7) / 36;
      return u < 0.25 ? 3 + u * 28 : 10 - (u - 0.25) * 10.5;
    };
    part(() => {
      for (let y = 7; y <= 43; y++) {
        const c = cx(y), h = half(y);
        for (let x = Math.ceil(c - h); x <= c + h; x++) {
          const u = (x - c) / h;
          let col = u < -0.55 ? "3" : u < -0.15 ? "2" : u < 0.1 ? "4" : u < 0.45 ? "p" : u < 0.8 ? "5" : "4";
          if (u > 0.1 && u < 0.45 && (y < 16 || y > 34)) col = "5";
          if (u < -0.1 && (x + y * 2) % 7 === 0) col = "1";
          put(x, y, col);
        }
      }
      const tx = cx(43);
      poly([[tx - 2, 42], [tx + 3, 42], [tx + 11, 50], [tx + 2, 47], [tx - 5, 51]], (x, y) => x < tx ? "o" : "n");
    });
    // 背びれと胸びれ
    part(() => poly([[cx(20) - half(20), 19], [cx(20) - half(20) - 6, 25], [cx(27) - half(27), 28]], "n"), "f");
    part(() => poly([[cx(19) + 1, 19], [cx(19) + 9, 26], [cx(23) + 2, 24]], "o"), "f");
    // 顔
    const ex = cx(12);
    ell(ex, 13, 2.5, 2.5, "p");
    rect(ex - 1, 12, 2, 2, "K");
    put(ex - 1, 12, "W");
    line(cx(17) - 5, 17, cx(18), 19, "2");
    line(cx(18), 19, cx(17) + 5, 16, "2");
    line(cx(8), 8, cx(8) + 3, 9, "1");
    // 串の先
    part(() => seg(cx(7), 7, cx(7) - 1, 4, 1, 0.7, "tuw"));
    part(() => seg(cx(31) - 3, 33, cx(31) + 3, 29, 1.1, 1.1, "tuw"));
    // 塩のきらめき
    const salt = [[cx(10) - 1, 9], [cx(22) + 2, 22], [cx(26) - 3, 27], [cx(36) + 1, 36], [cx(42) - 1, 41], [cx(33), 34], [cx(18) - 4, 20], [cx(44) + 6, 48], [cx(46) - 3, 49]];
    salt.forEach((s, i) => {
      put(s[0], s[1], "W");
      put(s[0] + 1, s[1], "W");
      if ((f + i * 5) % 24 < 4) sparkle(s[0], s[1], 2, "q");
    });
    // 滴る脂
    const d = (f % 16) / 16;
    const dx = cx(32) + half(32) + 1;
    if (d < 0.35) ell(dx, 32 + d * 6, 1.3, 1.6, "opq");
    else part(() => ell(dx + 1, 34 + (d - 0.35) * 30, 1.2, 1.8, "opq"), "n");
    // 煙
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 34; i++) {
        const y = 47 - i;
        if ((i + k * 7 - Math.floor(f * 2 / 3) + 96) % 16 > 10) continue;
        const x = (k ? 52 : 13) + Math.sin(i * 0.3 - ph * 3 + k * 2) * (1.5 + i * 0.07);
        glint(x, y, "3");
        glint(x + 1, y, "4");
        if (i > 8 && i < 28) glint(x + 2, y, "4");
      }
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.ayu_shioyaki(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ayu_shioyaki_16bit;
},
function(){
const air_cannon_box_16bit = (() => {
  // 段ボール空気砲
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 76, O = (W - S) >> 1;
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
    air_cannon_box(f, ph) {
    const hit = f >= 4 && f < 10;
    const squash = hit ? (f < 7 ? 2 : 1) : 0;
    const fly = f >= 8 ? (f - 8) / 20 : -1;
    let tilt = 0;
    if (f >= 27 && f < 33) tilt = (f - 26) / 6;
    else if (f >= 33 && f < 40) tilt = 1;
    else if (f >= 40) tilt = 1 - (f - 39) / 9;
    // 紙の的
    const a = tilt * 1.4;
    const bx = 56, by = 58;
    const tx = bx + Math.sin(a) * 6, ty = by - Math.cos(a) * 26;
    part(() => {
      seg(bx, by, tx, ty, 1.2, 1.2, "stu");
      rect(51, 58, 11, 4, "t");
    });
    part(() => {
      const w = 6 - tilt * 2, h = 8 - tilt * 3;
      ell(tx, ty, w, h, "45WW");
      ell(tx, ty, w * 0.7, h * 0.7, "d");
      ell(tx, ty, w * 0.42, h * 0.42, "W");
      ell(tx, ty, w * 0.18 + 0.3, h * 0.18 + 0.3, "d");
    });
    // 段ボール箱
    part(() => {
      poly([[5 + squash, 32], [12 + squash, 25], [34, 25], [27, 32]], "v");
      poly([[27, 32], [34, 25], [34, 50], [27, 58]], "t");
      box(5 + squash, 32, 23 - squash, 27, "stuv");
    });
    line(8 + squash, 29, 30, 29, "o");
    rect(14 + squash, 33, 5, 9, "w");
    rect(14 + squash, 33, 1, 9, "x");
    line(8, 52, 11, 49, "s"); line(11, 49, 14, 52, "s");
    line(8, 55, 14, 55, "s");
    ell(31, 41, 2.6, 6.5, "K");
    ring(31, 41, 3.6, 7.6, 1.1, "r");
    // 叩く手
    const px = f < 4 ? 8 - f : hit ? 12 : f < 16 ? 10 - (f - 10) : 4;
    part(() => {
      ell(px, 44, 4.5, 5.5, "jklM");
      ell(px + 3, 40, 2, 2.5, "klM");
      seg(px - 1, 47, 6, 56, 3.5, 3, "BCD");
    });
    if (hit) {
      for (const q of [[17, 40, 21, 37], [18, 45, 23, 45], [17, 50, 21, 53]]) {
        line(q[0], q[1], q[2], q[3], "W");
        line(q[0], q[1] + 1, q[2], q[3] + 1, "d");
      }
    }
    // 煙の輪
    if (fly >= 0 && fly <= 1) {
      const x = 34 + fly * 16, ry = 7 + fly * 9, rx = 3 + fly * 3;
      for (let k = 0; k < 12; k++) {
        const an = k / 12 * TAU + fly * 2;
        const r = 1.8 + fly * 0.9 + (k % 2) * 0.5;
        part(() => ell(x + Math.cos(an) * rx, 41 + Math.sin(an) * ry, r, r, "45WW"), "3");
      }
    }
    if (f >= 28 && f < 44) {
      const k = (f - 28) / 16;
      for (let i = 0; i < 3; i++) {
        const x = 48 + i * 5 - k * 3, y = 25 - k * 10 + i * 2;
        part(() => ell(x, y, 2.6 * (1 - k) + 0.6, 2 * (1 - k) + 0.6, "45W"), "3");
      }
    }
    if (f >= 27 && f < 34) sparkle(48, 22, 3, "p");
    // 待機中のもれ煙
    if (f < 4 || f > 34) {
      const k = (f % 12) / 12;
      part(() => ell(36 + k * 6, 40 - k * 5, 2, 1.8, "45W"), "3");
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.air_cannon_box(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return air_cannon_box_16bit;
},
function(){
const crochet_shawl_16bit = (() => {
  // かぎ編みの三角ショール
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 76, O = (W - S) >> 1;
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
    crochet_shawl(f, ph) {
    const sway = i => Math.sin(ph * 2 - i * 0.6) * 2.5;
    const L = [6, 14], Rr = [62, 14], B = [34, 50];
    const edge = [];
    for (let i = 0; i <= 6; i++) edge.push([L[0] + (B[0] - L[0]) * i / 6, L[1] + (B[1] - L[1]) * i / 6]);
    for (let i = 5; i >= 0; i--) edge.push([Rr[0] + (B[0] - Rr[0]) * i / 6, Rr[1] + (B[1] - Rr[1]) * i / 6]);
    // 房
    edge.forEach((p, i) => {
      const s = sway(i);
      const x = p[0], y = p[1];
      line(x, y, x + s * 0.5, y + 5, "Q");
      part(() => {
        ell(x + s * 0.5, y + 5, 1.6, 1.4, "RXX");
        poly([[x + s * 0.5 - 1, y + 5], [x + s * 0.5 + 1, y + 5], [x + s + 2.5, y + 12], [x + s - 2.5, y + 12]], (px) => px < x + s ? "X" : "R");
      }, "P");
    });
    part(() => {
      poly([[5, 12], [20, 16], [34, 18], [48, 16], [63, 12], [34, 52]], (x, y) => {
        const d = Math.abs(x - 34) / 29 + (y - 12) / 40;
        return d > 0.9 ? "Q" : x < 24 ? "X" : x > 46 ? "Q" : "R";
      });
    }, "P");
    // 花形の編み目
    const flowers = [[13, 16], [24, 21], [34, 23], [44, 21], [55, 16], [19, 24], [29, 30], [39, 30], [49, 24], [34, 37], [27, 39], [41, 39], [34, 45]];
    flowers.forEach((q, i) => {
      const x = q[0], y = q[1];
      for (let k = 0; k < 6; k++) {
        const an = k / 6 * TAU;
        const px = x + Math.cos(an) * 3, py = y + Math.sin(an) * 3;
        if (get(Math.round(px), Math.round(py))) {
          rect(px - 0.5, py - 0.5, 2, 2, "X");
          put(px + 1, py + 1, "Q");
        }
      }
      if (get(x, y)) {
        rect(x - 1, y - 1, 3, 3, "9");
        put(x, y, "P");
      }
    });
    for (let y = 18; y < 48; y += 7) {
      for (let x = 10 + (y % 2) * 3; x < 60; x += 10) {
        if (get(x, y) && get(x + 1, y + 1)) put(x, y, "P");
      }
    }
    line(6, 13, 20, 17, "9");
    line(20, 17, 34, 19, "X");
    line(34, 19, 48, 17, "X");
    // 首の部分の丸み
    part(() => {
      for (let x = 14; x <= 54; x++) {
        const u = (x - 34) / 20;
        const y = 9 + Math.round((1 - u * u) * 9);
        rect(x, y, 1, 3, x % 4 < 2 ? "X" : "R");
      }
    }, "P");
    // 留めピン
    part(() => {
      seg(28, 22, 41, 17, 0.8, 0.8, "345");
      ell(34, 20, 4, 4, "mnopq");
    });
    ell(34, 20, 1.8, 1.8, "789");
    put(32, 18, "W");
    const t = f % 24;
    if (t < 9) sparkle(33, 18, t < 3 || t > 5 ? 2 : 4, "q");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.crochet_shawl(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return crochet_shawl_16bit;
},
function(){
const patient_lift_16bit = (() => {
  // 介護用の移乗リフト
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
    patient_lift(f, ph) {
    const up = 0.5 - 0.5 * Math.cos(ph);
    const px = 17, py = 24;
    const ex = 46, ey = 27 - up * 17;
    // 車輪付きの脚
    part(() => {
      seg(12, 54, 58, 54, 2.5, 2, MET);
      seg(12, 54, 6, 58, 2, 2, MET);
    });
    for (const x of [8, 26, 57]) {
      part(() => ell(x, 59, 3.6, 3.6, "Kz12"));
      put(x, 59, "4");
    }
    // 支柱
    part(() => {
      cyl(13, 22, 7, 32, MET);
      cyl(12, 44, 9, 9, BLU);
      line(10, 18, 14, 26, "1");
      rect(6, 16, 7, 3, "z");
    });
    // 昇降筒
    part(() => seg(19, 43, 29, (py + ey) / 2 + 3, 2.6, 2.6, "12345"));
    part(() => seg(19, 43, 24, 34 - up * 4, 3.2, 3.2, BLU));
    // 腕
    part(() => seg(px, py, ex, ey, 3.5, 3, "ABCDE"));
    part(() => ell(px, py, 4, 4, MET));
    // 吊り金具
    const sw = Math.sin(ph * 2) * 1.5;
    const hx = ex + sw, hy = ey + 7;
    line(ex, ey, hx, hy, "2");
    line(ex + 1, ey, hx + 1, hy, "4");
    part(() => seg(hx - 9, hy + 1, hx + 9, hy + 1, 1.5, 1.5, "2345"));
    // 布の吊り具
    const sy = hy + 17 + Math.sin(ph * 4) * 0.8;
    line(hx - 9, hy + 2, hx - 11, sy - 5, "n");
    line(hx + 9, hy + 2, hx + 12, sy - 5, "n");
    line(hx - 9, hy + 2, hx - 4, sy - 2, "n");
    line(hx + 9, hy + 2, hx + 5, sy - 2, "n");
    part(() => {
      poly([[hx - 12, sy - 6], [hx - 4, sy - 2], [hx + 5, sy - 2], [hx + 13, sy - 6], [hx + 10, sy + 4], [hx + 3, sy + 7], [hx - 3, sy + 7], [hx - 9, sy + 4]], (x) => x < hx - 5 ? "V" : x > hx + 6 ? "T" : "U");
    });
    line(hx - 8, sy + 2, hx + 9, sy + 2, "T");
    // クッション
    const fl = Math.round(Math.sin(ph * 4));
    part(() => ell(hx, sy - 3 - fl * 0.5, 7.5, 3.5 + fl * 0.4, "789x"));
    put(hx, sy - 3, "7");
    // 灯と矢印
    ell(16.5, 48, 1.8, 1.8, f % 12 < 7 ? "JLW" : "HI");
    const rising = f < 24;
    const ay = 38 - (f % 8 < 4 ? 0 : 1) * (rising ? 1 : -1);
    for (let i = 0; i < 4; i++) {
      line(8 - i, ay + (rising ? i : -i), 8 + i, ay + (rising ? i : -i), "J");
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.patient_lift(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return patient_lift_16bit;
},
function(){
const velvet_worm_16bit = (() => {
  // ビロードのカギムシ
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
    velvet_worm(f, ph) {
    const spine = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      spine.push([9 + u * 37, 46 - Math.pow(u, 3) * 17 + Math.sin(u * 7 - ph * 2) * 2.2]);
    }
    const leg = (i, back) => {
      const p = spine[i];
      const s = Math.sin(ph * 4 - i * 0.9 + (back ? Math.PI : 0));
      const x = p[0] + (back ? 2 : 0) + s * 2.2, y = p[1] + (back ? 9 : 12) - Math.max(0, Math.cos(ph * 4 - i * 0.9 + (back ? Math.PI : 0))) * 2;
      part(() => {
        seg(p[0] + (back ? 2 : 0), p[1] + 4, x, y, 2.8, 1.9, back ? "PQ" : "QRX");
        ell(x + 0.5, y + 1, 2.2, 1.4, back ? "P" : "Q");
      }, "P");
    };
    for (let i = 1; i <= 19; i += 3) leg(i, true);
    part(() => {
      for (let i = 0; i < 20; i++) {
        const r0 = 3 + Math.min(1, i / 5) * 5, r1 = 3 + Math.min(1, (i + 1) / 5) * 5;
        seg(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], r0, r1, "PQQRRX");
      }
    }, "P");
    // ビロードの質感
    for (let i = 2; i <= 18; i++) {
      const p = spine[i];
      put(p[0], p[1] - 1, i % 2 ? "B" : "C");
      for (let k = -4; k <= 5; k += 3) {
        const x = p[0] + (i % 2), y = p[1] + k;
        if (get(Math.round(x), Math.round(y)) && i % 2 === 0) put(x, y, k < 0 ? "X" : "Q");
      }
    }
    for (let i = 2; i <= 19; i += 3) leg(i, false);
    // 頭と触角
    const h = spine[20];
    const hx = h[0] + 2, hy = h[1] - 1;
    const w = Math.sin(ph * 3) * 2.5;
    const feeler = (dx, dy, c) => {
      part(() => {
        seg(hx, hy - 5, hx + dx * 0.4 + w * 0.3, hy - 12 + dy * 0.4, 1.6, 1.4, c);
        seg(hx + dx * 0.4 + w * 0.3, hy - 12 + dy * 0.4, hx + dx + w, hy - 17 + dy, 1.4, 1, c);
        ell(hx + dx + w, hy - 17 + dy, 1.8, 1.8, c);
      }, "P");
    };
    feeler(-6, -1, "PQR");
    part(() => ell(hx, hy, 9, 8.5, "PQRRXX"), "P");
    feeler(8, 1, "QRX");
    part(() => ell(hx + 2, hy - 2, 2.6, 2.8, "Kz"));
    put(hx + 1, hy - 3, "W");
    ell(hx - 2, hy + 3, 2, 1.2, "7");
    line(hx + 4, hy + 4, hx + 7, hy + 3, "P");
    // 白い糸
    const t = f % 24;
    if (t >= 4 && t < 18) {
      const len = Math.min(1, (t - 3) / 6);
      const fade = t > 13 ? (t - 13) / 5 : 0;
      for (let k = 0; k < 2; k++) {
        for (let i = Math.floor(fade * 24); i <= len * 24; i++) {
          const u = i / 24;
          const x = hx + 8 + u * 8, y = hy + 3 + (k ? 1 : -0.3) * u * 12 + Math.sin(u * 14 + k * 3) * 1.8;
          glint(x, y, "W");
          glint(x, y + 1, "4");
        }
      }
    }
    // 地面の葉
    part(() => poly([[5, 62], [18, 58], [38, 60], [62, 58], [54, 63], [20, 63]], (x, y) => y < 61 ? "J" : "I"), "G");
    line(10, 61, 56, 60, "H");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.velvet_worm(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return velvet_worm_16bit;
}
]);
