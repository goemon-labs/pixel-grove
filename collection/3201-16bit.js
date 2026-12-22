window.pixelBatch("3201-16bit",[
function(){
const clenchedfist_16bit = (() => {
  // 握りこぶし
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
      const sq = 0.5 - 0.5 * Math.cos(ph);
      xf(0.05 * Math.sin(ph * 2) * (0.4 + sq), 18, 58, 0, 0);
      const dy = Math.round(sq * 2);
      ell(34, 37 + dy, 20.5, 23, SK);
      // 4本の指（上から見た握り）
      const cxs = [18.8, 28.4, 38, 47.6], tops = [15, 12, 13, 18], bots = [41, 42, 42, 40];
      for (let i = 0; i < 4; i++) {
        const t = tops[i] + dy, cx = cxs[i];
        seg(cx, t + 5, cx, bots[i] + dy, 5.4, 5.4, "A");
        seg(cx, t + 5, cx, bots[i] + dy, 4.7, 4.7, SK);
        // 関節のしわ
        rect(Math.round(cx) - 3, 27 + dy + (i === 3 ? 2 : 0), 6, 1, "A");
        rect(Math.round(cx) - 2, 28 + dy + (i === 3 ? 2 : 0), 4, 1, "b");
        // 指先の爪の跡
        rect(Math.round(cx) - 2, bots[i] - 3 + dy, 5, 1, "a");
      }
      // 親指
      seg(14, 52 + dy, 44, 45 + dy, 7, 5.6, "A");
      seg(14, 52 + dy, 44, 45 + dy, 6.2, 4.8, SK);
      rect(37, 41 + dy, 7, 1, "A");
      ell(41, 44 + dy, 2.5, 1.6, "ef");
      rect(22, 49 + dy, 10, 1, "b");
      // 手のひら側の影と艶
      ell(24, 20 + dy, 2, 1.2, "f");
      ell(34, 17 + dy, 2, 1.2, "f");
      rect(46, 52 + dy, 4, 1, "a");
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
return clenchedfist_16bit;
},
function(){
const okhand_16bit = (() => {
  // OKサインの手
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
      const R = 8.4 - 1.1 * (0.5 - 0.5 * Math.cos(ph));
      xf(0, 0, 0, 0, 0);
      ell(37, 49, 20, 13, SK);
      // 立てた三本指
      const tips = [[35, 8, 4.6], [45, 12, 4.3], [54, 21, 3.8]], bases = [[34, 40], [42, 42], [50, 44]];
      for (let i = 0; i < 3; i++) {
        const sw = Math.round(1.6 * Math.sin(ph + i * 0.9));
        const tx = tips[i][0] + sw;
        seg(bases[i][0], bases[i][1], tx, tips[i][1] + 5, tips[i][2] + 1, tips[i][2] + 1, "A");
        seg(bases[i][0], bases[i][1], tx, tips[i][1] + 5, tips[i][2], tips[i][2], SK);
        const m = (a, b) => Math.round(a + (b - a) * 0.5);
        rect(m(bases[i][0], tx) - 2, m(bases[i][1], tips[i][1] + 5), 5, 1, "A");
        rect(m(bases[i][0], tx) - 1, m(bases[i][1], tips[i][1] + 5) + 1, 3, 1, "b");
      }
      // 輪（親指と人差し指）
      const cx = 19, cy = 33, tube = 4.1;
      shape(cx - 16, cy - 16, cx + 16, cy + 16, (lx, ly) => {
        const dx = lx - cx, dy = ly - cy, d = Math.sqrt(dx * dx + dy * dy);
        const e = (d - R) / tube;
        if (Math.abs(e) > 1) return null;
        const ux = dx / (d || 1), uy = dy / (d || 1);
        const nx = ux * e, ny = uy * e;
        const k = shade(nx, ny, e * e, 6);
        if (Math.abs(e) > 0.82) return "A";
        return SK[k];
      });
      // 指先が触れる合わせ目
      rect(Math.round(cx + R * 0.7) - 1, Math.round(cy + R * 0.7) + 1, 3, 1, "A");
      ell(37, 52, 6, 3, "cdd", "bcdef");
      rect(26, 46, 12, 1, "b", "abcdef");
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
return okhand_16bit;
},
function(){
const rocksign_16bit = (() => {
  // ロックサインの手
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
      xf(0.15 * Math.sin(ph * 2), 34, 62, 0, 0);
      // 手首と手のひら
      ell(34, 57, 11.5, 8, SK);
      ell(34, 44, 19, 16, SK);
      // 立てた指（人差し指・小指）
      seg(25, 37, 20, 15, 5.8, 4.8, "A");
      seg(25, 37, 20, 15, 5, 4, SK);
      rect(20, 27, 5, 1, "A"); rect(21, 28, 3, 1, "b");
      rect(19, 19, 4, 1, "A"); rect(20, 20, 2, 1, "b");
      seg(44, 38, 51, 17, 5, 4.2, "A");
      seg(44, 38, 51, 17, 4.2, 3.4, SK);
      rect(46, 28, 4, 1, "A"); rect(47, 29, 2, 1, "b");
      // 折った中指・薬指
      seg(31, 41, 31, 29, 5.6, 5.6, "A");
      seg(31, 41, 31, 29, 4.8, 4.8, SK);
      seg(39, 42, 39, 31, 5.2, 5.2, "A");
      seg(39, 42, 39, 31, 4.4, 4.4, SK);
      rect(28, 36, 6, 1, "A"); rect(36, 37, 6, 1, "A");
      rect(29, 37, 4, 1, "b"); rect(37, 38, 4, 1, "b");
      // 親指で押さえる
      seg(14, 52, 38, 43, 6.2, 4.8, "A");
      seg(14, 52, 38, 43, 5.4, 4, SK);
      ell(37, 44, 2.4, 1.6, "ef");
      rect(34, 41, 6, 1, "A");
      rect(18, 49, 9, 1, "b");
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
return rocksign_16bit;
},
function(){
const prayhands_16bit = (() => {
  // 祈りの合わせ手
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
      const dy = Math.round(1.5 * Math.sin(ph));
      xf(0.05, 38, 58, 0, dy - 3);
      const fing = (cxs, tips, r, ramp, base, line) => {
        for (let i = 0; i < 4; i++) {
          seg(cxs[i], tips[i] + r, cxs[i] - 0.4, base, r + 0.9, r + 0.9, line);
          seg(cxs[i], tips[i] + r, cxs[i] - 0.4, base, r, r, ramp);
          // 関節のしわ
          const y = Math.round(tips[i] + 16);
          rect(Math.round(cxs[i]) - 2, y, 4, 1, "A");
        }
      };
      // 奥の手
      ell(30, 50, 11.5, 12, "abbccd");
      fing([20, 26, 32, 38], [21, 15, 13, 17], 3.5, "abbcd", 44, "A");
      // 手前の手
      ell(42, 50, 11.5, 12, SK);
      fing([31.5, 37.5, 43.5, 49.5], [20, 13, 12, 16], 3.6, "bcdeef", 44, "A");
      // 手前の親指
      seg(34, 54, 41, 38, 3.8, 3.3, "A");
      seg(34, 54, 41, 38, 3.1, 2.6, SK);
      rect(39, 44, 4, 1, "A");
      // 手首
      ell(30, 61, 8, 3.5, "abbc");
      ell(42, 61, 8, 3.5, "bcde");
      if (f >= 22 && f <= 33) {
        const r = [1, 2, 3, 3, 2, 2, 3, 3, 2, 2, 1, 1][f - 22];
        sparkle(41, 6, Math.min(r, 2), "W", "v");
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
return prayhands_16bit;
},
function(){
const fingerheart_16bit = (() => {
  // 指ハート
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
      const rub = Math.sin(ph * 2);
      const pop = Math.max(0, Math.sin(ph));
      xf(0, 0, 0, 0, 0);
      // 握った手
      ell(34, 51, 19.5, 11, SK);
      for (let i = 0; i < 3; i++) {
        seg(19 + i * 9.5, 52, 19 + i * 9.5, 44, 4.4, 4.4, "A");
        seg(19 + i * 9.5, 52, 19 + i * 9.5, 44, 3.7, 3.7, SK);
      }
      rect(18, 57, 33, 1, "a");
      // 人差し指（右から左上へ）
      const tx1 = 27 + Math.round(1.5 * rub), tx2 = 40 - Math.round(1.5 * rub);
      seg(45, 46, tx1, 31, 5.4, 4.2, "A");
      seg(45, 46, tx1, 31, 4.6, 3.4, SK);
      // 親指（左から右上へ）
      seg(21, 50, tx2, 31, 6, 4.4, "A");
      seg(21, 50, tx2, 31, 5.2, 3.6, SK);
      rect(35, 36, 5, 1, "A");
      ell(tx2, 33, 2, 1.4, "ef");
      ell(tx1 - 1, 33, 1.7, 1.2, "ef");
      // 赤いハート
      const s = 8.4 + pop * 1.8;
      heart(33.5, 19 - pop * 2.5 + 3 * (1 - pop), s, "mnopqr");
      sparkle(26, 10, 1, "W");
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
return fingerheart_16bit;
},
function(){
const pinkypromise_16bit = (() => {
  // 指切りげんまん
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
      const dy = Math.round(2 * Math.sin(ph * 2));
      xf(0.03 * Math.sin(ph * 2), 34, 46, 0, dy - 1);
      const fist = (cx, py, dir) => {
        ell(cx, py - 9.5, 10.5, 14.5, SK);
        for (let i = 1; i <= 3; i++) {
          const y = py - 6.5 * i;
          seg(cx - dir * 2, y, cx + dir * 6, y, 3.4, 3.4, 'A');
          seg(cx - dir * 2, y, cx + dir * 6, y, 2.7, 2.7, SK);
          rect(cx - dir * 4 - 1, y - 1, 2, 1, 'f');
        }
        rect(cx - 5, py + 4, 11, 1, 'a');
      };
      const thumb = (x, y0, y1, tilt) => {
        seg(x, y0, x + tilt, y1, 4.8, 4.2, 'A');
        seg(x, y0, x + tilt, y1, 4, 3.4, SK);
        rect(x + tilt - 2, Math.round((y0 + y1) / 2) + 1, 5, 1, 'A');
      };
      fist(52, 54, -1);
      thumb(52, 34, 20, 1);
      fist(15, 47, 1);
      thumb(15, 27, 14, -1);
      seg(48, 54, 30, 54, 3.6, 3.6, 'A'); seg(48, 54, 30, 54, 2.9, 2.9, 'bcdef');
      seg(22, 47, 38, 47, 3.6, 3.6, 'A'); seg(22, 47, 38, 47, 2.9, 2.9, 'cdeff');
      seg(38, 47, 38, 56, 3.6, 3.6, 'A'); seg(38, 47, 38, 56, 2.9, 2.9, 'cdeff');
      seg(30, 54, 30, 44, 3.6, 3.6, 'A'); seg(30, 54, 30, 44, 2.9, 2.9, 'bcdef');
      rect(37, 51, 3, 1, 'a');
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
return pinkypromise_16bit;
},
function(){
const fingersnap_16bit = (() => {
  // 指パッチン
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
      const a = f < 16 ? 0 : f < 19 ? (f - 16) / 3 : f < 28 ? 1 - (f - 19) / 9 : 0;
      const shake = f < 16 ? Math.round(0.7 * Math.sin(ph * 4)) : 0;
      xf(0, 0, 0, 0, 0);
      ell(34, 51, 21, 12, SK);
      // 折りたたんだ三本指
      const cs = [[52, 48, 3.6], [45.5, 46, 3.9], [38.5, 44.5, 4.2]];
      for (const c of cs) {
        seg(c[0], c[1] - 1, c[0] + 1, 55, c[2] + 0.8, c[2] + 0.8, "A");
        seg(c[0], c[1] - 1, c[0] + 1, 55, c[2], c[2], SK);
        rect(Math.round(c[0]) - 2, c[1] + 3, 5, 1, "A");
        px(c[0] - 1, c[1] - 2, "f");
      }
      // 中指（上でつまみ → 下へ打ち下ろし）
      const mx = 33 + 7 * a, my = 22 + 22 * a;
      seg(34, 46, mx, my + 5, 5.2, 4.4, "A");
      seg(34, 46, mx, my + 5, 4.4, 3.6, SK);
      ell(mx, my + 5, 3.4, 3.2, "cdef");
      rect(33, Math.round(36 - 2 * a), 4, 1, "A");
      // 親指
      seg(19, 54, 27 + shake, 26, 6, 4.2, "A");
      seg(19, 54, 27 + shake, 26, 5.2, 3.4, SK);
      ell(26 + shake, 28, 2.6, 2.2, "ef");
      rect(21, 41, 5, 1, "A");
      rect(18, 58, 18, 1, "a");
      // 火花
      if (f >= 18 && f <= 30) {
        const d = (f - 18) * 0.55;
        const pts = [[-1.1, -1.5], [0.2, -1.8], [1.4, -1.4], [-1.7, -0.5], [1.8, -0.4]];
        for (let i = 0; i < pts.length; i++) {
          const x = Math.round(31 + pts[i][0] * d * 1.4), y = Math.round(23 + pts[i][1] * d * 1.4);
          glint(x, y, d < 4 ? "W" : d < 7 ? "X" : "u");
          if (d < 5) { glint(x + 1, y, "X"); glint(x, y + 1, "X"); }
        }
        if (f <= 23) sparkle(31, 23, 2, "W", "X");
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
return fingersnap_16bit;
},
function(){
const fistbump_16bit = (() => {
  // グータッチの拳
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
      const o = 3.6 * Math.pow(0.5 - 0.5 * Math.cos(ph), 0.8);
      const fist = (cx, dir, ramp, line, hi) => {
        ell(cx, 41, 11.5, 16, ramp);
        for (let i = 0; i < 4; i++) {
          const y = 32 + 6.2 * i;
          seg(cx - dir * 1, y, cx + dir * 9, y, 3.5, 3.5, line);
          seg(cx - dir * 1, y, cx + dir * 9, y, 2.8, 2.8, ramp);
          px(cx + dir * 7, y - 1, hi);
          px(cx + dir * 6, y - 1, hi);
        }
        // 親指
        seg(cx - dir * 7, 24, cx + dir * 5, 23, 4.2, 3.6, line);
        seg(cx - dir * 7, 24, cx + dir * 5, 23, 3.4, 2.8, ramp);
      };
      xf(0, 0, 0, o, 0);
      fist(20, 1, SK, "A", "f");
      xf(0, 0, 0, -o, 0);
      fist(48, -1, DK, "B", "l");
      xf(0, 0, 0, 0, 0);
      if (f >= 21 && f <= 28) {
        const L = [3, 4, 5, 6, 6, 5, 4, 3][f - 21];
        const cx = 34, cy = 37;
        const dirs = [[0, -1], [0, 1], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
        for (const d of dirs) {
          for (let k = 0; k < L; k++) {
            const r0 = 13 + k;
            glint(Math.round(cx + d[0] * r0), Math.round(cy + d[1] * r0 * 1.15), "W");
          }
        }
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
return fistbump_16bit;
},
function(){
const handheart_16bit = (() => {
  // 両手のハート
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
      const pul = 0.5 - 0.5 * Math.cos(ph * 2);
      const cx = 34, cy = 31, s = 24 - 0.8 * pul;
      xf(0, 0, 0, 0, 0);
      const H = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y; };
      const kin = 0.5 + 0.07 * pul;
      const rays = [0.32, 0.66, 1.0, 1.36, 1.8];
      shape(cx - s * 1.3, cy - s * 1.4, cx + s * 1.3, cy + s * 1.3, (lx, ly) => {
        const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1;
        if (H(x, y) > 0) return null;
        if (H(x / kin, (y - 0.1) / kin + 0.1) < 0) return null;
        let lo = 0.2, hi = 1.2;
        for (let i = 0; i < 6; i++) {
          const m = (lo + hi) / 2;
          if (H(x / m, (y - 0.1) / m + 0.1) < 0) hi = m; else lo = m;
        }
        const q = Math.min(1, Math.max(0, (hi - kin) / (1 - kin)));
        // 指の境目（放射状）
        const dx = lx - cx, dy = ly - (cy + 3), r = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dy < 6 && q > 0.08 && q < 0.92) {
          const th = Math.abs(Math.atan2(dx, -dy));
          for (const R of rays) if (Math.abs(th - R) * r < 0.62) return "a";
        }
        const v = Math.sin(Math.PI * q) * 0.8 + 0.22 - 0.22 * x + 0.2 * y;
        const k = Math.floor(v * 6);
        return SK[k < 0 ? 0 : k > 5 ? 5 : k];
      });
      // 親指（下の合わせ目）
      seg(cx - 5, cy + 23, cx - 0.5, cy + 12, 3.5, 3, "A");
      seg(cx + 5, cy + 23, cx + 0.5, cy + 12, 3.5, 3, "A");
      seg(cx - 5, cy + 23, cx - 1, cy + 13, 2.8, 2.3, SK);
      seg(cx + 5, cy + 23, cx + 1, cy + 13, 2.8, 2.3, SK);
      ell(cx - 12, cy - 9, 2.6, 1.2, "f", "abcde");
      ell(cx + 11, cy - 10, 1.8, 1, "f", "abcde");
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
return handheart_16bit;
},
function(){
const crossedfinger_16bit = (() => {
  // 幸運のクロス指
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
      const sw = Math.round(1.3 * Math.sin(ph * 2));
      xf(0, 0, 0, 0, 0);
      ell(34, 57, 12, 5.5, SK);
      ell(34, 48, 18, 13, SK);
      seg(42, 48, 42, 38, 4.6, 4.6, "A"); seg(42, 48, 42, 38, 3.9, 3.9, SK);
      seg(49, 50, 49, 43, 4.2, 4.2, "A"); seg(49, 50, 49, 43, 3.5, 3.5, SK);
      rect(39, 43, 6, 1, "A"); rect(46, 46, 6, 1, "A");
      rect(40, 44, 4, 1, "b"); rect(47, 47, 4, 1, "b");
      // 人差し指（左下 → 右上）
      seg(25, 44, 38 + sw, 15, 5.2, 4.2, "A");
      seg(25, 44, 38 + sw, 15, 4.4, 3.4, SK);
      rect(30, 32, 5, 1, "A"); rect(31, 33, 3, 1, "b");
      // 中指（右下 → 左上）を上に重ねて交差
      seg(37, 44, 27 - sw, 13, 5.4, 4.3, "A");
      seg(37, 44, 27 - sw, 13, 4.6, 3.5, SK);
      rect(30, 29, 5, 1, "A"); rect(31, 30, 3, 1, "b");
      // 親指
      seg(15, 54, 33, 47, 6, 4.8, "A");
      seg(15, 54, 33, 47, 5.2, 4, SK);
      ell(31, 48, 2.4, 1.5, "ef");
      rect(12, 57, 6, 1, "a");
      const k = (f + 40) % 48;
      if (k >= 8 && k < 32) {
        const r = [1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1, 1, 1][Math.min(15, Math.floor((k - 8) * 16 / 24))];
        sparkle(39, 7, r, "X", "v");
        glint(39, 7, "W");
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
return crossedfinger_16bit;
}
]);
