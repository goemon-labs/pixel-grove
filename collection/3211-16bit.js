window.pixelBatch("3211-16bit",[
function(){
const callmehand_16bit = (() => {
  // シャカサインの手
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      xf(0.17 * Math.sin(ph * 2), 34, 62, 0, -1);
      ell(34, 58, 11, 6, SK);
      seg(24, 49, 14, 37, 6, 4.8, "A");
      seg(24, 49, 14, 37, 5.2, 4, SK);
      rect(13, 42, 5, 1, "A");
      seg(45, 45, 55, 31, 5.2, 4.2, "A");
      seg(45, 45, 55, 31, 4.4, 3.4, SK);
      rect(49, 38, 5, 1, "A"); rect(50, 39, 3, 1, "b");
      ell(34, 46, 17.5, 14, SK);
      const xs = [27, 34, 41], tops = [27, 23, 26];
      for (let i = 0; i < 3; i++) {
        seg(xs[i], tops[i] + 5, xs[i], 46, 5.2, 5.2, "A");
        seg(xs[i], tops[i] + 5, xs[i], 46, 4.5, 4.5, SK);
        rect(xs[i] - 3, 36, 6, 1, "A"); rect(xs[i] - 2, 37, 4, 1, "b");
        rect(xs[i] - 2, tops[i] + 2, 2, 1, "f");
      }
      rect(24, 52, 16, 1, "a");
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return callmehand_16bit;
},
function(){
const highfive_16bit = (() => {
  // ハイタッチの両手
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const b = Math.pow(0.5 - 0.5 * Math.cos(ph), 1.4);
      const hand = (cx, dir, ramp) => {
        xf(-dir * 0.15, cx, 58, dir * 1.5 * (1 - b), 0);
        ell(cx, 56, 7.5, 5, ramp);
        ell(cx, 45, 11.5, 12, ramp);
        const fx = [-8.2, -2.8, 2.8, 8.2], fl = [15, 20, 19, 14], bs = [38, 35, 35, 38];
        for (let i = 0; i < 4; i++) {
          const x = cx + fx[i], tip = bs[i] - fl[i];
          seg(x, bs[i], x, tip + 3.4, 3.9, 3.4, "A");
          seg(x, bs[i], x, tip + 3.4, 3.2, 2.7, ramp);
          rect(Math.round(x) - 2, Math.round(bs[i] - fl[i] * 0.45), 4, 1, "A");
          px(x - 1, tip + 2, "f");
        }
        seg(cx + dir * 9, 49, cx + dir * 14.5, 38, 4.6, 3.8, "A");
        seg(cx + dir * 9, 49, cx + dir * 14.5, 38, 3.8, 3, ramp);
        rect(cx - 6, 53, 10, 1, "a");
      };
      hand(21, -1, SK);
      xf(0, 0, 0, 0, 0);
      hand(47, 1, "bcdeef");
      xf(0, 0, 0, 0, 0);
      if (f >= 21 && f <= 30) {
        const r = [1, 2, 3, 3, 3, 2, 2, 1, 1, 1][f - 21];
        const d = f - 21;
        sparkle(34, 5, r, "X", "v");
        glint(24 - d, 8 + d, "X"); glint(44 + d, 8 + d, "X"); glint(27 - d, 4 + d, "u"); glint(41 + d, 4 + d, "u");
      }
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return highfive_16bit;
},
function(){
const muscleflex_16bit = (() => {
  // 力こぶの腕
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const fl = 0.5 - 0.5 * Math.cos(ph);
      xf(0, 0, 0, 0, 0);
      // 上腕
      seg(55, 48, 22, 47, 8, 9.2, "A");
      seg(55, 48, 22, 47, 7.2, 8.4, SK);
      // 力こぶ
      const bx = 43, by = 35 - 1.6 * fl, rx = 12.5 + 2 * fl, ry = 12 + 3 * fl;
      ell(bx, by, rx + 0.9, ry + 0.9, "A");
      ell(bx, by, rx, ry, SK);
      ell(bx - 6, by + ry * 0.5, 5, 2, "a", "bcde");
      // 前腕
      seg(19, 47, 19, 28, 8.8, 7, "A");
      seg(19, 47, 19, 28, 8, 6.2, SK);
      rect(11, 40, 4, 1, "A");
      ell(16, 48, 7, 7, "bcdd", "bcdef");
      // こぶし
      const fy = 20 + fl;
      ell(20, fy, 10.4 - 0.7 * fl, 9.9 - 0.7 * fl, "A");
      ell(20, fy, 9.6 - 0.7 * fl, 9.1 - 0.7 * fl, SK);
      for (let i = 0; i < 3; i++) {
        const x = 14.5 + i * 5.5;
        seg(x, fy - 4, x, fy + 3, 2.8, 2.8, "A");
        seg(x, fy - 4, x, fy + 3, 2.2, 2.2, SK);
      }
      rect(13, fy + 5, 14, 1, "a");
      // 力こぶのハイライト
      ell(bx - 3, by - ry * 0.62, 4.2 + fl, 1.7, "f");
      px(bx - 6, by - ry * 0.3, "e");
      if (fl > 0.8) sparkle(bx + 4, by - ry - 3, 2, "W", "W");
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return muscleflex_16bit;
},
function(){
const blueeye_16bit = (() => {
  // きらめく青い目
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const lid = f >= 20 && f <= 27 ? [0.2, 0.55, 0.9, 1, 0.9, 0.55, 0.2, 0][f - 20] : 0;
      xf(0, 0, 0, 0, 0);
      const cx = 34, cy = 36, A = 24, B = 17;
      const ox = Math.round(1.6 * Math.sin(ph)), oy = 1;
      eye(cx, cy, A, B, lid, "OHIJL", 13, 5.6, ox, oy, "cd");
      lashes(cx, cy, A, B, [-0.97, -0.82, -0.62, -0.4, -0.15, 0.1, 0.35, 0.6, 0.82], 0.7, 5);
      seg(cx - A, cy + 1, cx - A - 2, cy + 4, 1.2, 0.6, "K");
      if (lid < 0.5) {
        ell(cx + ox - 5, cy + oy - 5, 3.6, 3.2, "W", "OHIJL");
        ell(cx + ox + 5.5, cy + oy + 4.5, 1.7, 1.5, "W", "OHIJL");
        ell(cx + ox + 1, cy + oy + 8, 4, 1, "M", "OHIJL");
      }
      const k = (f + 24) % 48;
      if (k >= 12 && k < 22) {
        const r = [1, 2, 3, 3, 2, 2, 1, 1, 1, 1][k - 12];
        sparkle(cx + ox - 11, cy - 11, r, "W", "W");
      }
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return blueeye_16bit;
},
function(){
const winkeye_16bit = (() => {
  // ウィンクする両目
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const lidR = f >= 14 && f <= 27 ? [1, 0.7, 0.35, 0.05, 0, 0, 0, 0, 0, 0, 0.05, 0.35, 0.7, 1][f - 14] : 1;
      xf(0, 0, 0, 0, 0);
      const cy = 35, A = 12, B = 15;
      const ox = Math.round(Math.sin(ph)), oy = 1;
      const ts = [-0.95, -0.7, -0.45, -0.1, 0.3, 0.7];
      eye(20, cy, A, B, 0, "12345", 9.5, 4.6, ox, oy, "cd");
      lashes(20, cy, A, B, ts, 0.6, 4);
      ell(20 + ox - 4, cy + oy - 4.5, 2.8, 2.8, "W", "12345");
      ell(20 + ox + 4, cy + oy + 3.5, 1.3, 1.3, "W", "12345");
      if (lidR > 0.96) {
        for (let i = 0; i <= 24; i++) {
          const dx = (i - 12) / 12;
          const x = 36 + i, y = cy + 4 - 8 * (1 - dx * dx);
          seg(x, y, x, y, 1.5, 1.5, "K");
        }
        seg(36, cy + 4, 34, cy + 1, 1, 0.6, "K");
        seg(60, cy + 4, 62, cy + 1, 1, 0.6, "K");
        seg(40, cy - 2, 38, cy - 6, 1.1, 0.6, "K");
        seg(48, cy - 4, 48, cy - 8, 1.1, 0.6, "K");
        seg(56, cy - 2, 58, cy - 6, 1.1, 0.6, "K");
      } else {
        eye(48, cy, A, B, lidR, "12345", 9.5, 4.6, -ox, oy, "cd");
        lashes(48, cy, A, B, ts, 0.6, 4);
        if (lidR < 0.5) {
          ell(48 - ox - 4, cy + oy - 4.5, 2.8, 2.8, "W", "12345");
          ell(48 - ox + 4, cy + oy + 3.5, 1.3, 1.3, "W", "12345");
        }
      }
      if (f >= 30 && f <= 40) {
        const r = [1, 2, 3, 3, 2, 2, 1, 1, 1, 1, 1][f - 30];
        sparkle(25, 15, r, "W", "W");
      }
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return winkeye_16bit;
},
function(){
const starryeyes_16bit = (() => {
  // 星が輝く両目
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const pul = 0.5 - 0.5 * Math.cos(ph * 2);
      xf(0, 0, 0, 0, 0);
      const cy = 36, A = 12, B = 15;
      for (const cx of [20, 48]) {
        eye(cx, cy, A, B, 0, "NOPQ", 11, 0, 0, 1, "cd");
        const R = 7.2 + 2.8 * pul, r = R * 0.34, c = cx, d = cy + 1;
        const pts = [];
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r : R;
          pts.push([c + Math.cos(a) * rr, d + Math.sin(a) * rr]);
        }
        poly(pts, (lx, ly) => {
          const q = Math.sqrt((lx - c) * (lx - c) + (ly - d) * (ly - d)) / R;
          return q < 0.28 ? "W" : q < 0.6 ? "X" : "u";
        });
        ell(cx - 6, cy - 5, 2.5, 2.3, "W", "NOPQ");
        ell(cx + 6, cy + 5.5, 1.3, 1.2, "R", "NOPQ");
        ell(cx, cy + 9, 5, 1, "R", "NOPQ");
      }
      lashes(20, cy, A, B, [-0.95, -0.7, -0.45, -0.1, 0.3, 0.7], 0.6, 4);
      lashes(48, cy, A, B, [-0.7, -0.3, 0.1, 0.45, 0.7, 0.95], 0.6, 4);
      const k = f % 24;
      if (k >= 4 && k < 12) {
        const r = [1, 2, 2, 3, 3, 2, 1, 1][k - 4];
        sparkle(f < 24 ? 11 : 57, 15, r, "W", "W");
      }
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return starryeyes_16bit;
},
function(){
const tongueout_16bit = (() => {
  // あっかんべーの舌
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const ext = f < 18 ? 1 : f < 26 ? 1 - (f - 18) / 8 * 0.95 : f < 32 ? 0.05 + (f - 26) / 6 * 0.95 : 1;
      const sway = f < 18 || f >= 32 ? Math.round(1.6 * Math.sin(ph * 3)) : 0;
      xf(0, 0, 0, 0, 0);
      const cx = 34, cy = 27;
      // 唇
      ell(cx, cy, 25, 17, "mnnoop");
      // 口の中
      ell(cx, cy + 1, 20, 12.5, "mmmn");
      // 上の歯
      shape(cx - 20, cy - 12, cx + 20, cy - 3, (lx, ly) => {
        const nx = (lx - cx) / 20, ny = (ly - cy - 1) / 12.5;
        if (nx * nx + ny * ny >= 1 || ly > cy - 4.5) return null;
        const sep = Math.floor(lx - cx + 20.5) % 7 === 0;
        return sep ? "U" : (ly > cy - 6 ? "V" : "W");
      }, "mn");
      // 唇のつや
      ell(cx - 11, cy - 13, 5, 1.3, "r", "opq");
      ell(cx + 9, cy + 14, 8, 1, "p", "nop");
      // 舌
      const tip = Math.round(32 + 26 * ext);
      const w = 9.6;
      shape(cx - 12 + sway, cy + 2, cx + 12 + sway, 62, (lx, ly) => {
        if (ly > tip) return null;
        const u = (ly - (cy + 2)) / Math.max(1, tip - cy - 2);
        const bx = cx + sway * Math.pow(Math.max(0, u), 1.5);
        const dx = lx - bx;
        const cap = Math.max(0, (ly - (tip - w)) / w);
        const hw = w * Math.sqrt(Math.max(0, 1 - cap * cap)) * 1.02;
        if (Math.abs(dx) > hw) return null;
        if (Math.abs(dx) < 0.6 && ly > cy + 6 && ly < tip - 3) return "6";
        const nx = dx / Math.max(hw, 1), v = -0.5 * nx + 0.7 * Math.sqrt(1 - nx * nx) + 0.12 * (1 - u) - 0.2 * Math.max(0, u - 0.8);
        const k = Math.floor(v * 4);
        return PK[k < 0 ? 0 : k > 3 ? 3 : k];
      });
      // 舌の艶
      if (ext > 0.5) ell(cx - 4 + sway, tip - 8, 1.6, 2.6, "9", "78");
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tongueout_16bit;
},
function(){
const curlymustache_16bit = (() => {
  // 立派なカイゼルひげ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  // しずく形。tipY=先端、cy=丸みの中心、r=半径、sx/sy=伸縮、dy=縦移動、pw=先端の鋭さ
  function drop(cx, tipY, cy, r, sx, sy, dy, ramp, pw) {
    const n = ramp.length;
    shape(cx - r * 1.6, 0, cx + r * 1.6, S - 1, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      const v = 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r);
      const k = Math.floor(v * n * 0.92);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const tw = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
      xf(0, 0, 0, 0, 0);
      const P = [[0, 38, 8.2], [8, 40.5, 8], [16, 42, 6.8], [22.5, 40, 5.4], [26.5, 35, 4.4], [28, 29, 3.8], [25.5, 23.5, 3.2], [21.5, 22, 2.6], [19.5, 25.5, 1.9]];
      const pts = (dir) => P.map((p, i) => [34 + dir * (p[0] - (i >= 4 ? tw * (i - 3) * 0.3 : 0)) * 0.9, p[1] - (i >= 3 ? tw * (i - 2) * 0.6 : 0), p[2]]);
      for (const dir of [-1, 1]) {
        const q = pts(dir);
        for (let i = 0; i < q.length - 1; i++) seg(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], q[i][2], q[i + 1][2], "11223");
      }
      ell(34, 36, 8, 6.5, "1223");
      for (const dir of [-1, 1]) {
        const q = pts(dir);
        for (let i = 0; i < q.length - 1; i++) {
          const a = q[i], b = q[i + 1];
          seg(a[0], a[1] - a[2] * 0.5, b[0], b[1] - b[2] * 0.5, 0.55, 0.45, "4");
          seg(a[0] + dir * 1, a[1] - a[2] * 0.1, b[0] + dir * 1, b[1] - b[2] * 0.1, 0.5, 0.4, "3");
          seg(a[0], a[1] + a[2] * 0.4, b[0], b[1] + b[2] * 0.4, 0.5, 0.4, "1");
        }
      }
      px(34, 44, "K"); px(34, 45, "K"); px(33, 43, "1"); px(35, 43, "1");
      px(30, 33, "5"); px(31, 32, "5"); px(38, 33, "5"); px(37, 32, "5");
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return curlymustache_16bit;
},
function(){
const longbeard_16bit = (() => {
  // ふさふさの白ひげ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  // しずく形。tipY=先端、cy=丸みの中心、r=半径、sx/sy=伸縮、dy=縦移動、pw=先端の鋭さ
  function drop(cx, tipY, cy, r, sx, sy, dy, ramp, pw) {
    const n = ramp.length;
    shape(cx - r * 1.6, 0, cx + r * 1.6, S - 1, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      const v = 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r);
      const k = Math.floor(v * n * 0.92);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      xf(0, 0, 0, 0, 0);
      const xs = [-19, -10.5, 0, 10.5, 19], ys = [46, 57, 62, 57, 46], r0 = [6.5, 7.5, 8.5, 7.5, 6.5], amp = [2.2, 3.2, 4, 3.2, 2.2];
      ell(34, 17, 24, 11, "TUUVV");
      const order = [0, 4, 1, 3, 2];
      for (const i of order) {
        const x0 = 34 + xs[i], sw = amp[i] * Math.sin(ph - 0.9 * i);
        const x1 = x0 + sw + (i - 2) * 1.2, x2 = x0 + sw * 1.8;
        const m = (y0, y1) => (y0 + y1) / 2;
        seg(x0, 20, x1, m(20, ys[i]), r0[i], r0[i] * 0.8, "TUVWW");
        seg(x1, m(20, ys[i]), x2, ys[i], r0[i] * 0.8, 1.3, "TUVWW");
        // 毛筋
        for (const k of [-0.5, 0, 0.5]) {
          seg(x0 + k * r0[i] * 0.9, 21, x1 + k * r0[i] * 0.6, m(20, ys[i]), 0.5, 0.5, k < 0 ? "W" : "U");
          seg(x1 + k * r0[i] * 0.6, m(20, ys[i]), x2 + k * 0.5, ys[i] - 3, 0.5, 0.4, k < 0 ? "W" : "T");
        }
      }
      ell(22, 13, 5, 1.6, "W", "TUUVV");
      ell(46, 15, 4, 1.4, "V", "TUUVV");
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return longbeard_16bit;
},
function(){
const catmouth_16bit = (() => {
  // にっこり猫口
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#a65a48", b: "#cf7f62", c: "#eea483", d: "#fbc6a0", e: "#ffdcbc", f: "#fff0da", A: "#7a3a30",
    g: "#5a2e26", h: "#7d4430", i: "#a2603f", j: "#c6825a", k: "#e0a478", l: "#f2c299", B: "#4a2020",
    m: "#6a0f25", n: "#a3162f", o: "#d52a3a", p: "#f2494c", q: "#ff8176", r: "#ffc4b8",
    s: "#94560f", t: "#d98c1a", u: "#ffc933", v: "#fff08a",
    w: "#1e3f8f", x: "#2f6fd0", y: "#5aa6f0", z: "#a9dcff",
    W: "#ffffff", V: "#eef2fa", U: "#cfd6e6", T: "#9aa5c4",
    "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a",
    "6": "#b83a6a", "7": "#ec6f93", "8": "#ff9fb8", "9": "#ffd0dc",
    C: "#8f7a5a", D: "#bfa87c", E: "#e4d3a6", F: "#f7ecd0", G: "#fffbea",
    H: "#1f5ca3", I: "#3b8fdc", J: "#7cc9f5", L: "#c2ecff", M: "#effcff",
    N: "#101a52", O: "#1c2f80", P: "#2a4cb0", Q: "#4a76d8", R: "#8fb0f4",
    X: "#ffe45e", Y: "#ff9c32", Z: "#7a4a30"
  };
  const SK = "abcdef", DK = "ghijkl", RD = "mnopqr", GD = "stuv", BL = "wxyz", BN = "12345", PK = "6789", BO = "CDEFG", CY = "HIJLM";
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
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
  function px(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function shade(nx, ny, d, n) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    const k = Math.floor(v * n);
    return k < 0 ? 0 : k >= n ? n - 1 : k;
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      return n === 1 ? ramp : ramp[shade(nx, ny, d, n)];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const n = typeof c === "string" ? c.length : 0;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = lx - (x0 + t * ddx), oy = ly - (y0 + t * ddy), r = r0 + (r1 - r0) * t;
      const d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, t, d);
      if (n === 1) return c;
      return c[shade(ox / r, oy / r, d, n)];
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
  // 縦長の葉・房の形（上が尖り、幅が滑らかに変化する）。wf(u) は幅の割合、cf(u) は中心x
  function blob(yt, yb, hw, cf, wf, ramp, over) {
    const n = ramp.length;
    shape(-80, yt, 150, yb, (lx, ly) => {
      const u = (ly - yt) / (yb - yt);
      const w = hw * wf(u), c = cf(u);
      const dx = lx - c;
      if (w <= 0.2 || dx < -w || dx > w) return null;
      const nx = dx / w, d = nx * nx;
      const v = -0.8 * nx + 0.45 * Math.sqrt(1 - d) - 0.15 * u + 0.25;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function heart(cx, cy, s, ramp, over) {
    const n = ramp.length;
    shape(cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
      const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
      const a = x * x + y * y - 1;
      if (a * a * a - x * x * y * y * y > 0) return null;
      const v = 0.45 - 0.3 * x + 0.35 * y + 0.2 * Math.sqrt(Math.max(0, 1 - x * x * 0.6 - y * y * 0.3));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 目玉（アーモンド形）。lid: 0=全開, 1=閉じ。iris は暗→明のランプ
  function eye(cx, cy, A, B, lid, iris, ir, pr, ox, oy, lidc) {
    const n = iris.length;
    shape(cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly) => {
      const dx = (lx - cx) / A;
      if (dx < -1 || dx > 1) return null;
      const pf = Math.pow(1 - dx * dx, 0.7);
      const top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return null;
      if (ly < top + 1.8) return "K";
      const lidY = top + 1.8 + lid * (bot - top - 3.4);
      if (ly < lidY) return lidc[ly < top + 4.5 ? 0 : 1];
      if (lid > 0.04 && ly < lidY + 1.2) return "K";
      const ex = lx - cx - ox, ey = ly - cy - oy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < pr) return "N";
      if (d < ir) {
        const t = d / ir;
        let k = Math.floor((1 - t) * n * 1.1 + 0.9 * ey / ir + 0.3);
        if (t > 0.88) k = 0;
        return iris[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
      if (ly < lidY + 3.4 + (lid > 0.04 ? 1.2 : 0)) return "U";
      if (ly > bot - 2) return "U";
      return Math.abs(dx) > 0.8 ? "U" : "V";
    });
  }
  function eyetop(cx, cy, A, B, dx) {
    const pf = Math.pow(1 - dx * dx, 0.7);
    return cy - B * pf;
  }
  function lashes(cx, cy, A, B, ts, sp, ln) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyetop(cx, cy, A, B, t) + 1;
      const ang = -Math.PI / 2 + t * sp;
      const len = ln + 3 * Math.abs(t);
      seg(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 1.4, 0.6, "K");
    }
  }
  // しずく形。tipY=先端、cy=丸みの中心、r=半径、sx/sy=伸縮、dy=縦移動、pw=先端の鋭さ
  function drop(cx, tipY, cy, r, sx, sy, dy, ramp, pw) {
    const n = ramp.length;
    shape(cx - r * 1.6, 0, cx + r * 1.6, S - 1, (lx, ly) => {
      const X = (lx - cx) / sx, Y = cy + (ly - dy - cy) / sy;
      if (Y < tipY || Y > cy + r) return null;
      const w = Y >= cy ? Math.sqrt(Math.max(0, r * r - (Y - cy) * (Y - cy))) : r * Math.pow((Y - tipY) / (cy - tipY), pw);
      if (Math.abs(X) > w || w < 0.3) return null;
      const nx = X / w;
      const v = 0.55 - 0.5 * nx + 0.5 * Math.sqrt(1 - nx * nx) - 0.35 * Math.max(0, (Y - cy) / r);
      const k = Math.floor(v * n * 0.92);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
  const N = 48;
  function scene(f) {
      const ph = f * Math.PI * 2 / N;
      const s = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.8);
      xf(0, 0, 0, 0, 0);
      const bowl = (x0, x1) => {
        const q = [];
        for (let i = 0; i <= 20; i++) {
          const th = Math.PI * i / 20, sn = Math.sin(th);
          q.push([x0 + (x1 - x0) * (1 - Math.cos(th)) / 2, 29 + (14 + 3 * s) * sn - 5 * s * (1 - sn)]);
        }
        return q;
      };
      if (s > 0.35) {
        const ty = 44 + 3 * s;
        poly([[14.5, ty - 3], [21.5, ty - 3], [18, ty + 4 + 2 * s]], "W");
        px(16, ty - 1, "V"); px(18, ty + 3, "U");
      }
      const L = bowl(9, 34), R = bowl(34, 59);
      for (const q of [L, R]) {
        for (let i = 0; i < q.length - 1; i++) seg(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], 2.7, 2.7, "6789");
      }
      seg(34, 22, 34, 29.5, 2.2, 2.4, "6789");
      for (const q of [L, R]) {
        for (let i = 6; i < 12; i++) px(Math.round(q[i][0]) - 1, Math.round(q[i][1]) - 1, "9");
      }
    }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return catmouth_16bit;
}
]);
