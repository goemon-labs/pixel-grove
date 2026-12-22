window.pixelBatch("3221-16bit",[
function(){
const teardrop_16bit = (() => {
  // こぼれる大粒の涙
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
      xf(0, 0, 0, 0, 0);
      const K = [[0, 0, 1], [5, 0, 1.02], [10, -1, 1.16], [17, 5, 1.1], [23, 5, 1.0], [28, 0, 0.92], [32, 0, 1.05], [36, 0, 0.97], [40, 0, 1.02], [48, 0, 1]];
      let dy = 0, sy = 1;
      for (let i = 0; i < K.length - 1; i++) {
        if (f >= K[i][0] && f <= K[i + 1][0]) {
          const u = (f - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u);
          dy = K[i][1] + (K[i + 1][1] - K[i][1]) * e; sy = K[i][2] + (K[i + 1][2] - K[i][2]) * e;
          break;
        }
      }
      dy = Math.round(dy);
      const sx = 1 / Math.sqrt(sy);
      drop(34, 9, 38, 17, sx, sy, dy, "HIJLM", 1.55);
      const hy = (v) => 38 + (v - 38) * sy + dy;
      ell(26.5, hy(38), 2.2 * sx, 6 * sy, "W", "HIJLM");
      ell(27, hy(30), 1.5 * sx, 2.2 * sy, "W", "HIJLM");
      ell(40, hy(48), 2.4 * sx, 1.2 * sy, "L", "HIJL");
      px(31, Math.round(hy(52)), "L");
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
return teardrop_16bit;
},
function(){
const sweatdrop_16bit = (() => {
  // 焦りの汗しずく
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
      const K = [[0, 0, 1], [6, 0, 1], [12, 1, 1.14], [20, 5, 1.16], [26, 5, 1.0], [30, 0, 0.92], [35, 0, 1.05], [40, 0, 0.98], [44, 0, 1.01], [48, 0, 1]];
      let dy = 0, sy = 1;
      for (let i = 0; i < K.length - 1; i++) {
        if (f >= K[i][0] && f <= K[i + 1][0]) {
          const u = (f - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u);
          dy = K[i][1] + (K[i + 1][1] - K[i][1]) * e; sy = K[i][2] + (K[i + 1][2] - K[i][2]) * e;
          break;
        }
      }
      dy = Math.round(dy);
      xf(0.16, 34, 34, 0, 0);
      const sx = 1 / Math.sqrt(sy);
      drop(34, 9, 40, 13.5, sx, sy, dy, "wxyzL", 0.85);
      const hy = (v) => 40 + (v - 40) * sy + dy;
      ell(28.5, hy(38), 1.7 * sx, 7 * sy, "W", "wxyzL");
      ell(29, hy(25), 1.2 * sx, 2.4 * sy, "W", "wxyzL");
      ell(38.5, hy(49), 1.7 * sx, 1.2 * sy, "z", "wxyz");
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
return sweatdrop_16bit;
},
function(){
const ponytail_16bit = (() => {
  // 揺れるポニーテール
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
      const P = (t) => {
        const bx = 16 + 30 * t + 5 * Math.sin(t * 2.2), by = 21 + 8 * t + 28 * t * t;
        const w = 5.5 * t * Math.sin(ph - 5 * t);
        return [bx + w * 0.55, by - w * 0.8];
      };
      const wd = (t) => 3.4 + 6.6 * Math.sin(Math.min(1, t / 0.4) * Math.PI / 2) * (1 - 0.62 * Math.pow(Math.max(0, (t - 0.4) / 0.6), 1.2));
      const T1 = 0.76, N2 = 22;
      const pts = [];
      for (let i = 0; i <= N2; i++) { const t = T1 * i / N2, p = P(t); pts.push([p[0], p[1], wd(t)]); }
      ell(12, 21, 8.5, 9.5, "12334");
      // 先端の三つ房
      const e = P(T1), ee = P(1);
      for (const j of [-1, 0, 1]) {
        const ex = ee[0] + j * 4.2, ey = ee[1] + (j === 0 ? 3 : -j * 0 );
        seg(e[0] + j * 1.5, e[1], ex, ey, 4, 1.3, "12345");
        seg(e[0] + j * 1.5 - 1, e[1], ex - 0.6, ey - 0.4, 0.5, 0.4, "5");
      }
      for (let i = 0; i < N2; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], "12345");
      for (const k of [-0.6, -0.2, 0.25, 0.62]) {
        for (let i = 1; i < N2 - 1; i++) {
          const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
          const nx = -dy / L, ny = dx / L;
          seg(a[0] + nx * k * a[2], a[1] + ny * k * a[2], b[0] + nx * k * b[2], b[1] + ny * k * b[2], 0.5, 0.5, k < -0.4 ? "5" : k < 0 ? "2" : k < 0.4 ? "4" : "1");
        }
      }
      // リボン
      seg(17, 19, 8, 10, 3.4, 2, "mnop");
      seg(17, 25, 8, 34, 3.4, 2, "mnop");
      seg(19, 26, 23, 36, 2.2, 1.4, "mnop");
      ell(17, 22, 4.2, 6.4, "mnopq");
      px(16, 19, "r"); px(16, 20, "r");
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
return ponytail_16bit;
},
function(){
const beatingheart_16bit = (() => {
  // 鼓動するポップハート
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
      const bump = (c, w) => { const d = (f - c) / w; return Math.abs(d) < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0; };
      const sc = 1 + 0.13 * bump(6, 6) + 0.08 * bump(16, 5);
      xf(0, 0, 0, 0, 0);
      // 脈動輪
      if (f >= 6 && f <= 26) {
        const t = (f - 6) / 20, s2 = 21 * (1.05 + 0.2 * t);
        shape(34 - s2 * 1.4, 34 - s2 * 1.4, 34 + s2 * 1.4, 34 + s2 * 1.4, (lx, ly) => {
          const H = (sc2) => { const x = (lx - 34) / sc2, y = -(ly - 36) / sc2 + 0.1, a = x * x + y * y - 1; return a * a * a - x * x * y * y * y; };
          if (H(s2) > 0 || H(s2 - 1.6) < 0) return null;
          return t > 0.55 && (Math.round(lx) + Math.round(ly)) % 2 ? null : "q";
        });
      }
      const s = 19.5 * sc;
      heart(34, 35, s + 0.8, "m");
      heart(34, 35, s, "mnnoopq");
      // 光沢
      seg(41, 19.5, 47, 24, 2.1, 1.2, "W");
      px(49, 28, "W"); px(50, 31, "r");
      ell(23, 27, 2, 3, "r", "opq");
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
return beatingheart_16bit;
},
function(){
const ribcage_16bit = (() => {
  // あばら骨の胸郭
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
      const b = 0.5 - 0.5 * Math.cos(ph);
      xf(0, 0, 0, 0, 0);
      const Wi = [13, 18, 21, 22, 20, 16], Hi = [6, 8, 10, 11, 11, 10];
      const up = -Math.round(b * 1.2);
      for (let i = 5; i >= 0; i--) {
        for (const dir of [-1, 1]) {
          const yi = 14 + 7.2 * i + up, W = Wi[i] * (1 + 0.11 * b), H = Hi[i];
          let prev = null;
          for (let k = 0; k <= 18; k++) {
            const t = k / 18;
            const x = 34 + dir * (3 + W * Math.pow(t, 0.8)), y = yi + H * Math.pow(t, 1.8) - 2.5 * Math.sin(t * Math.PI);
            if (prev) seg(prev[0], prev[1], x, y, 2.5 - 0.5 * t, 2.5 - 0.5 * t, t < 0.28 ? "EFGGG" : "CDEFG");
            prev = [x, y];
          }
        }
      }
      seg(34, 14 + up, 34, 46 + up, 3.2, 2.6, "DEFGG");
      ell(34, 12 + up, 6.5, 3, "CDEFG");
      poly([[32, 46 + up], [36, 46 + up], [34, 54 + up]], "E");
      px(32, 11 + up, "G"); px(33, 11 + up, "G");
      rect(33, 17 + up, 1, 26, "G");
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
return ribcage_16bit;
},
function(){
const spinebone_16bit = (() => {
  // 連なる背骨
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#6e5a5c", "b": "#9a8678", "c": "#c4b29c", "d": "#e4d6bc", "e": "#f6ecd4", "f": "#fffaea", "g": "#3a2a3a" };

function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const env = Math.pow(Math.sin(ph / 2), 2);
  const n = 7, pts = [];
  for (let i = 0; i < n; i++) {
    const x = 34 + 5.5 * env * Math.sin(2 * ph - i * 0.95);
    pts.push([x, 8.5 + i * 7.4]);
  }
  // 椎間板
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    oell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4.6, 2.2, "aab");
  }
  // 尾骨
  const e = pts[n - 1];
  opoly([[e[0] - 5, e[1] + 3], [e[0] + 5, e[1] + 3], [e[0] + 2, e[1] + 9], [e[0] - 2, e[1] + 9]], (lx, ly) => lx < e[0] - 1 ? "d" : lx < e[0] + 2 ? "c" : "b");
  for (let i = 0; i < n; i++) {
    const [cx, cy] = pts[i];
    const w = 5.8 + i * 0.5;
    // 横突起
    oell(cx - w - 1.5, cy - 0.5, 3.2, 1.4, "bcde");
    oell(cx + w + 1.5, cy - 0.5, 3.2, 1.4, "bcde");
    // 椎体
    oell(cx, cy, w, 2.7, "abcdef");
    // 棘突起（中央の突起）と脊柱管
    rect(Math.round(cx) - 1, Math.round(cy), 2, 1, "g");
    glint(Math.round(cx - w * 0.5), Math.round(cy - 2), "f");
  }
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spinebone_16bit;
},
function(){
const skeletonhand_16bit = (() => {
  // ガイコツの手
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#6e5a5c", "b": "#9a8678", "c": "#c4b29c", "d": "#e4d6bc", "e": "#f6ecd4", "f": "#fffaea", "g": "#3a2a3a" };

function scene(f) {
  const t = f / N, ph = t * Math.PI * 2;
  xf(0.06 * Math.sin(ph), 34, 56, 0, 0);
  // 親指→小指の順にカタカタ曲がる
  const fingers = [
    { x: 46, y: 49, th: 0.95, L: [8, 6.5, 5.5], r: 1.9, s: -1, k: 0 },
    { x: 41, y: 38, th: 0.2, L: [9.5, 7.5, 6], r: 1.7, s: -1, k: 1 },
    { x: 35.5, y: 36.5, th: 0.02, L: [11, 8.5, 7], r: 1.8, s: -1, k: 2 },
    { x: 30, y: 37, th: -0.16, L: [10, 8, 6.5], r: 1.7, s: 1, k: 3 },
    { x: 24.5, y: 40, th: -0.36, L: [8, 6, 5], r: 1.6, s: 1, k: 4 }
  ];
  const bend = [0.8, 1.2, 0.95];
  const bone = (lx, ly, X, Y, u, rn) => rn < 0.4 ? "e" : rn < 0.75 ? "d" : "c";
  for (const fg of fingers) {
    const x = (((t - 0.07 * fg.k) % 1) + 1) % 1;
    const c = x < 0.5 ? Math.pow(Math.sin(x * 2 * Math.PI), 0.7) * 0.9 : 0;
    let a = fg.th, px = fg.x, py = fg.y;
    const jn = [];
    for (let i = 0; i < 3; i++) {
      a += fg.s * c * bend[i];
      const nx = px + fg.L[i] * Math.sin(a), ny = py - fg.L[i] * Math.cos(a);
      const r = fg.r * (1 - i * 0.1);
      oseg(px, py, nx, ny, r, r * 0.9, bone);
      jn.push([nx, ny, r]);
      px = nx; py = ny;
    }
    jn.forEach((j, i) => { if (i < 2) oell(j[0], j[1], j[2] + 0.8, j[2] + 0.8, "cdef"); else oell(j[0], j[1], j[2] + 0.2, j[2] + 0.2, "cde"); });
  }
  // てのひら（中手骨）
  rr(21, 40, 48, 54, 5, "bcdef");
  for (const x of [27, 32, 38, 43]) rect(x, 44, 1, 7, "b");
  // 手根骨と前腕の骨
  oseg(30, 55, 29.5, 60.5, 2.2, 2.6, bone);
  oseg(39, 55, 39.5, 60.5, 2.0, 2.4, bone);
  oell(26, 55, 3.4, 2.4, "bcdef");
  oell(34.5, 55.5, 3.8, 2.6, "bcdef");
  oell(43, 55, 3.4, 2.4, "bcdef");
  glint(24, 43, "f");
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skeletonhand_16bit;
},
function(){
const barefootprint_16bit = (() => {
  // 裸足の足跡
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#cbb996", "b": "#dccdaa", "c": "#ece0c4", "d": "#b09468", "e": "#c6a878", "f": "#dcc490", "g": "#82602f", "h": "#a07c48", "i": "#bf9a60", "j": "#fff6dc" };

function scene(f) {
  const lev = (u) => {
    u = ((u % N) + N) % N;
    return u < 4 ? 0 : u < 8 ? 1 : u < 22 ? 2 : u < 27 ? 1 : 0;
  };
  const ramps = ["abc", "def", "ghi"];
  function foot(cx, ty, m, rp) {
    const X = (dx) => cx + m * dx;
    const blobs = [
      [6.4, 3.6, 2.5, 2.7], [2.0, 1.8, 1.9, 2.2], [-1.2, 2.4, 1.7, 1.9], [-4.1, 4.0, 1.6, 1.8], [-6.7, 6.4, 1.4, 1.6]
    ];
    for (const b of blobs) oell(X(b[0]), ty + b[1], b[2], b[3], rp, "K");
    ell(X(0), ty + 14, 7.6, 5.6, rp);
    ell(X(-2), ty + 19.5, 4.6, 4.6, rp);
    ell(X(-1), ty + 24.5, 5.2, 4.4, rp);
  }
  const l0 = lev(f), r0 = lev(f - 8);
  const rpL = ramps[l0], rpR = ramps[r0];
  // 左足（足指が右側＝親指）
  foot(22, 6, 1, rpL);
  // 右足
  foot(45, 29, -1, rpR);
  // 濃いときだけ砂粒と指の溝
  if (l0 === 2) { glint(31, 10, "g"); glint(14, 21, "g"); glint(33, 36, "g"); }
  if (r0 === 2) { glint(36, 33, "g"); glint(55, 50, "g"); glint(28, 58, "g"); }
  if (l0) glint(24, 14, "j");
  if (r0) glint(41, 38, "j");
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barefootprint_16bit;
},
function(){
const handprint_16bit = (() => {
  // 鮮やかな手形
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8a1220", "b": "#b81c28", "c": "#e03a2a", "d": "#f2603a", "e": "#ff9462", "f": "#ffd0a8" };

function scene(f) {
  const t = f / N;
  // ぽんと押されて広がり、戻る
  const bump = (u, w) => { const d = Math.abs(((u + 100.5) % 1) - 0.5); return d < w ? Math.cos(d / w * Math.PI / 2) : 0; };
  const k = bump(t - 0.0, 0.2);
  const s = 0.93 + 0.1 * k;
  const P = (x, y) => [34 + (x - 34) * s, 38 + (y - 38) * s];
  const R = (v) => v * s;
  const base = (lx, ly, X, Y, u, rn) => "c";
  const fingers = [
    [[24, 45], [8, 38], 4.4], [[28, 33], [23, 13], 3.9], [[34, 31], [34, 9], 4.0], [[40, 33], [45, 13], 3.9], [[46, 38], [56, 24], 3.4]
  ];
  const pc = P(34, 43);
  ell(pc[0], pc[1], R(13.5), R(12), "c");
  for (const fg of fingers) {
    const a = P(fg[0][0], fg[0][1]), b = P(fg[1][0], fg[1][1]);
    seg(a[0], a[1], b[0], b[1], R(fg[2]), R(fg[2] * 0.92), base);
  }
  bevel("c", "e", "a");
  bevel("e", "f", null);
  // 指の付け根のしわと艶
  const cr = [[27, 38, 31, 41], [35, 36, 35, 40], [42, 38, 38, 41]];
  for (const c of cr) { const a = P(c[0], c[1]), b = P(c[2], c[3]); seg(a[0], a[1], b[0], b[1], 0.5, 0.5, "b", "cde"); }
  const h = P(26, 46); ell(h[0], h[1], R(2.2), R(3.2), "e", "cd");
  const h2 = P(30, 17); ell(h2[0], h2[1], R(1.2), R(3), "e", "cd");
  // しぶき
  const sp = [[12, 12, 0], [56, 10, 0.02], [60, 40, 0.04], [8, 58, 0.03], [50, 58, 0.01], [18, 62, 0.05], [62, 54, 0.06]];
  for (const q of sp) {
    const kk = bump(t - 0.03 - q[2], 0.24);
    if (kk > 0.25) { glint(q[0], q[1], "c"); if (kk > 0.6) { glint(q[0] + 1, q[1], "d"); glint(q[0], q[1] + 1, "b"); } }
  }
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return handprint_16bit;
},
function(){
const angervein_16bit = (() => {
  // ぴくぴく怒りマーク
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#6c0a1c", "b": "#a80f22", "c": "#dc2424", "d": "#fb4d32", "e": "#ff8658", "f": "#ffd0a0" };

function scene(f) {
  const t = f / N;
  const bump = (u, w) => { const d = Math.abs(((u + 100.5) % 1) - 0.5); return d < w ? Math.pow(Math.cos(d / w * Math.PI / 2), 1.5) : 0; };
  const k = Math.max(bump(t - 0.16, 0.12), bump(t - 0.42, 0.12));
  const s = 1 + 0.14 * k;
  const cx = 34 + (k > 0.3 ? (f % 2 ? 1 : -1) : 0), cy = 34;
  const R = 24 * s, T = 11.5 * s;
  const psi0 = 0.3, span = Math.PI / 2 - 2 * psi0;
  shape(cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (lx, ly) => {
    const dx = lx - cx, dy = ly - cy, r = Math.sqrt(dx * dx + dy * dy);
    if (r > R) return null;
    let a = Math.atan2(dy, dx); a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
    const u = (a - psi0) / span;
    if (u < 0 || u > 1) return null;
    const th = T * Math.pow(Math.sin(u * Math.PI), 0.3);
    if (r < R - th) return null;
    return "c";
  });
  bevel("c", "e", "a");
  bevel("e", "f", null);
  // 内側の濃い面と艶
  shape(cx - R, cy - R, cx + R, cy + R, (lx, ly) => {
    const dx = lx - cx, dy = ly - cy, r = Math.sqrt(dx * dx + dy * dy);
    return r < R - T * 0.55 ? "d" : null;
  }, "c");
  bevel("d", "e", "b");
}

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, FORCE = null;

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
        if (c) g[i] = FORCE || c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = FORCE || c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 内側の輪郭線つきで描く（fn を4方向にずらして暗色で描いてから本体を描く）
  function ol(c, fn) {
    const tx = TX, ty = TY;
    FORCE = c;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { TX = tx + d[0]; TY = ty + d[1]; fn(); }
    FORCE = null; TX = tx; TY = ty;
    fn();
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function oell(cx, cy, rx, ry, ramp, c) { ol(c || "K", () => ell(cx, cy, rx, ry, ramp)); }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      const rn = Math.sqrt(px * px + py * py) / r;
      return typeof c === "function" ? c(lx, ly, x, y, t, rn, rn ? (px * 0.6 + py * 0.8) / (rn * r) : 0) : c;
    }, over);
  }
  function oseg(x0, y0, x1, y1, r0, r1, c, o) { ol(o || "K", () => seg(x0, y0, x1, y1, r0, r1, c)); }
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
  // 点列に沿って太さの変わる棒（尻尾・耳・角など）。c(lx,ly,x,y,t,rn,sg,i) / R は配列
  function chain(P, R, c, o) {
    const run = () => {
      for (let i = 0; i < P.length - 1; i++) {
        seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (a, b, x, y, t, rn, sg) => c(a, b, x, y, t, rn, sg, i) : c);
      }
    };
    if (o === 0) run(); else ol(o || "K", run);
  }
  // キーフレーム補間（滑らかに）
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bez(a, c, b, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      r.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
    }
    return r;
  }
  function opoly(p, c, o) { ol(o || "K", () => poly(p, c)); }
  // 角丸の箱（横方向に明→暗のグラデーション。ramp は暗→明）
  function rr(x0, y0, x1, y1, r, ramp, o) {
    const n = ramp.length;
    const fn = () => shape(x0, y0, x1, y1, (lx, ly) => {
      const cx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
      const cy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r + 0.3) return null;
      if (n === 1) return ramp;
      const v = 1 - (lx - x0) / (x1 - x0 || 1) * 0.8 - (ly - y0) / (y1 - y0 || 1) * 0.2;
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
    if (o === 0) fn(); else ol(o || "K", fn);
  }
  // 縁取り処理：mask の色のうち、左上が空いている画素に hi、右下が空いている画素に lo を載せる
  function bevel(mask, hi, lo) {
    const old = g.slice();
    const e = (x, y) => x < 0 || y < 0 || x >= S || y >= S || !old[y * S + x] || old[y * S + x] === "K";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!old[i] || mask.indexOf(old[i]) < 0) continue;
        if (hi && (e(x - 1, y) || e(x, y - 1))) g[i] = hi;
        else if (lo && (e(x + 1, y) || e(x, y + 1))) g[i] = lo;
      }
    }
  }
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null; FORCE = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return angervein_16bit;
}
]);
