window.pixelBatch("5461-16bit",[
function(){
const human_powered_plane_16bit = (() => {
  const S = 72, DX = 2, DY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const bob = Math.round(2 * Math.sin(ph));
    const flex = Math.sin(ph - 0.8) * 1.5;
    xf(0, 0, 0, 0, bob);
    part(() => {
      seg(29, 40, 9, 36, 1.3, 1, "O");
    });
    part(() => {
      poly([[7, 37], [4, 25], [9, 25], [14, 36]], cyl("NOPWW", 4, 14));
      poly([[4, 38], [15, 35], [18, 37], [8, 41]], "P");
      seg(5, 27, 8, 27, 0.8, 0.8, "c");
    });
    part(() => {
      seg(34, 25, 34, 36, 1.2, 1.2, "N");
    });
    seg(14, 25 - flex * 0.6, 32, 39, 0.3, 0.3, "M");
    seg(55, 18 - flex * 0.6, 38, 39, 0.3, 0.3, "M");
    part(() => {
      const l = [4, 29 - flex], m = [34, 23], r = [63, 14 - flex];
      poly([[l[0], l[1] - 2], [m[0], m[1] - 4], [r[0], r[1] - 1], [r[0], r[1] + 1], [m[0], m[1] + 3], [l[0], l[1] + 2]], "P");
      line([[l[0], l[1] - 1], [m[0], m[1] - 3], [r[0], r[1]]], 0.7, 0.7, "W");
      line([[l[0] + 1, l[1] + 2], [m[0], m[1] + 2], [r[0] - 1, r[1] + 1]], 0.6, 0.6, "O");
      for (let k = 1; k < 9; k++) {
        const x = 4 + k * 6.6, y = x < 34 ? l[1] + (m[1] - l[1]) * (x - 4) / 30 : m[1] + (r[1] - m[1]) * (x - 34) / 29;
        seg(x, y - 1, x + 1, y + 2, 0.3, 0.3, "O");
      }
      seg(l[0], l[1], l[0] + 3, l[1] - 0.5, 1.2, 1.2, "c");
      seg(r[0] - 3, r[1] + 0.5, r[0], r[1], 1, 1, "c");
    });
    part(() => {
      poly([[22, 42], [26, 34], [37, 32], [46, 36], [51, 44], [44, 52], [30, 53], [24, 49]], "I");
      poly([[24, 41], [27, 35], [37, 33], [33, 37], [27, 40]], "J");
      poly([[24, 48], [30, 52], [44, 51], [50, 45], [42, 49], [31, 50]], "H");
    });
    const a = ph * 3;
    const k1 = [42 + Math.cos(a) * 3, 46 + Math.sin(a) * 3];
    const k2 = [42 - Math.cos(a) * 3, 46 - Math.sin(a) * 3];
    seg(33, 45, 39, 43 + Math.sin(a), 1.4, 1.3, "F");
    seg(39, 43 + Math.sin(a), k2[0], k2[1], 1.2, 1.1, "F");
    seg(31, 39, 33, 45, 2.6, 2.4, "c");
    seg(33, 39, 39, 41, 1, 1, "t");
    seg(33, 46, 39, 46 - Math.sin(a) * 1.5, 1.4, 1.3, "G");
    seg(39, 46 - Math.sin(a) * 1.5, k1[0], k1[1], 1.2, 1.1, "G");
    ell(42, 46, 1.2, 1.2, "6");
    ell(32, 36, 3.4, 3.4, "stu");
    ell(31.5, 34, 4, 2.4, "mnop");
    dot(34, 36, "K");
    line([[24, 41], [27, 35], [37, 32], [46, 36], [51, 44]], 0.6, 0.6, "W");
    seg(40, 34, 45, 38, 0.5, 0.5, "W");
    part(() => {
      seg(33, 53, 33, 56, 0.6, 0.6, "M");
      ell(33, 57, 2.6, 2.6, "6");
      dot(33, 57, "O");
    });
    const sp = ph * 2;
    const tipx = Math.cos(sp) * 8, tipy = Math.sin(sp) * 17;
    part(() => {
      for (const s of [-1, 1]) {
        const x = 54 + tipx * s, y = 41 + tipy * s;
        seg(54, 41, 54 + tipx * s * 0.5 + 0.5, 41 + tipy * s * 0.5, 0.8, 2, "j");
        seg(54 + tipx * s * 0.5 + 0.5, 41 + tipy * s * 0.5, x, y, 2, 0.6, "j");
        seg(54, 41, x, y, 0.5, 0.5, "3");
        ell(x, y, 1, 1, "c");
      }
    });
    part(() => ell(53.5, 41, 3, 3, "LMNOP"));
    xf();
    for (let n = 0; n < 3; n++) {
      const x = 30 - ((f * 1 + n * 16) % 24);
      const y = 56 + n * 3;
      for (let j = 0; j < 6; j++) px(x + j - 2, y, j < 3 ? "I" : "J");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return human_powered_plane_16bit;
},
function(){
const encumbered_mark_16bit = (() => {
  const S = 76, DX = 3, DY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const k = f % 24;
    const press = k < 10 ? (k / 10) * (k / 10) : k < 16 ? 1 : 1 - (k - 16) / 8;
    const dy = Math.round(press * 5);
    const sq = press * 2;
    part(() => {
      seg(18, 16 + dy, 13, 30 + dy, 2, 2, "g");
      seg(50, 16 + dy, 55, 30 + dy, 2, 2, "g");
    });
    part(() => {
      ell(34, 13 + dy, 17, 6, "BCDDE");
      ell(19, 13 + dy, 3.5, 5.5, "ABCD");
      ell(19, 13 + dy, 1.5, 2.5, "A");
      seg(27, 8 + dy, 27, 18 + dy, 1, 1, "2");
      seg(42, 8 + dy, 42, 18 + dy, 1, 1, "2");
    });
    part(() => {
      ell(34, 28 + dy, 19 + sq, 14 - sq * 0.5, "fghhiij");
      ell(34, 32 + dy, 17 + sq, 10, "ghhiij", "fghij");
    });
    part(() => {
      poly([[18, 22 + dy], [23, 17 + dy], [45, 17 + dy], [50, 22 + dy], [47, 29 + dy], [34, 32 + dy], [21, 29 + dy]], cyl("ghiijih", 18, 50));
      line([[20, 27 + dy], [34, 30 + dy], [48, 27 + dy]], 0.5, 0.5, "3");
    });
    part(() => {
      rect(32, 27 + dy, 5, 8, "o");
      rect(33, 29 + dy, 3, 4, "m");
      dot(34, 30 + dy, "q");
    });
    for (const x of [14 - sq, 46 + sq]) {
      part(() => {
        rect(x, 30 + dy, 9, 9, cyl("ghij", x, x + 9));
        rect(x, 30 + dy, 9, 3, "i");
        dot(x + 4, 33 + dy, "p");
      });
    }
    part(() => {
      ell(21, 58, 14, 14, "mnop", null);
    });
    part(() => {
      poly([[6, 59], [8, 51], [14, 46], [21, 44], [28, 46], [34, 51], [36, 59], [36, 63], [6, 63]], "n");
      ell(21, 59, 12.5, 12.5, "4");
      rect(7, 60, 29, 3, "n");
      rect(7, 60, 29, 1, "p");
    });
    line(arc(21, 59, 10, 10, Math.PI * 1.62, Math.PI * 1.97, 8), 1.6, 1.6, "c");
    line(arc(21, 59, 10, 10, Math.PI * 1.05, Math.PI * 1.35, 8), 1.6, 1.6, "C");
    for (let n = 0; n <= 6; n++) {
      const a = Math.PI + n * Math.PI / 6;
      dot(21 + Math.cos(a) * 9.5, 59 + Math.sin(a) * 9.5, "6");
    }
    const na = Math.PI * (1.2 + press * 0.65) + (k >= 10 && k < 16 ? (k & 1) * 0.08 : 0);
    part(() => {
      seg(21, 59, 21 + Math.cos(na) * 11, 59 + Math.sin(na) * 11, 1.3, 0.5, "a");
      ell(21, 59, 2.4, 2.4, "MNOP");
    });
    const ay = Math.round(press * 3);
    part(() => {
      poly([[45, 43 + ay], [55, 43 + ay], [55, 51 + ay], [62, 51 + ay], [50, 62 + ay * 0.3], [38, 51 + ay], [45, 51 + ay]], "c");
      rect(46, 44 + ay, 3, 8, "e");
      seg(42, 52 + ay, 49, 59, 0.8, 0.8, "e");
      seg(51, 60, 59, 53 + ay, 0.8, 0.8, "a");
      rect(53, 44 + ay, 2, 8, "b");
    });
    for (let n = 0; n < 4; n++) {
      const q = ((f + n * 3) % 24) / 24;
      if (q > 0.35 && q < 0.95) {
        const s = n % 2 ? 1 : -1, u = (q - 0.35) / 0.6;
        const x = 34 + s * (19 + u * 8 - (n > 1 ? 4 : 0)), y = 14 + (n > 1 ? -2 : 6) - Math.sin(u * 2.4) * 8 + u * 6;
        part(() => {
          ell(x, y + 1, 2.2, 2.2, "HIJW");
          seg(x, y, x - s, y - 3, 1, 0.3, "I");
        });
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return encumbered_mark_16bit;
},
function(){
const loot_mailbox_16bit = (() => {
  const S = 70, DX = 0, DY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const flagU = f < 6 ? 0 : f < 12 ? (f - 6) / 6 : f < 42 ? 1 : 1 - (f - 42) / 6;
    const openU = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? 1 - (f - 38) / 6 : 0;
    const giftU = f < 16 ? 0 : f < 24 ? (f - 16) / 8 : f < 33 ? 1 : f < 39 ? 1 - (f - 33) / 6 : 0;
    part(() => {
      rect(22, 44, 9, 19, cyl("fghijhg", 22, 31));
      seg(24, 48, 24, 60, 0.4, 0.4, "f");
    });
    part(() => {
      poly([[22, 50], [17, 44], [22, 44]], "g");
      poly([[31, 50], [36, 44], [31, 44]], "f");
    });
    part(() => {
      ell(17, 62, 9, 2.5, "BCDE");
      ell(37, 62, 10, 2.5, "ABCD");
      for (const x of [13, 19, 35, 42]) poly([[x - 2, 62], [x, 57], [x + 2, 62]], "D");
    });
    part(() => {
      rect(7, 27, 30, 18, (x, y) => (y < 30 ? "H" : y < 33 ? "I" : y < 40 ? "H" : "G"));
      ell(22, 27, 15, 10, "GHHIIJ");
      rect(7, 27, 30, 3, "H");
      seg(12, 22, 28, 20, 1, 1, "J");
      rect(7, 42, 30, 3, "F");
    });
    part(() => {
      ell(39, 29, 10, 11, "GHI");
      rect(29, 29, 21, 16, "H");
      rect(29, 41, 21, 4, "G");
    });
    part(() => {
      ell(39, 30, 7.5, 8.5, "6");
      rect(32, 30, 15, 13, "6");
    });
    if (openU > 0.3) {
      ell(39, 34, 7.5, 9, "o", "6");
      ell(39, 36, 5.5, 7, "p", "o");
      ell(39, 39, 3.5, 4, "q", "p");
    }
    if (openU < 1) {
      const h = Math.round(19 * (1 - openU));
      part(() => {
        ell(39, 43 - h + 8, 8, Math.min(8, h * 0.45), "HHIJ");
        rect(31, 43 - h + 8, 17, Math.max(0, h - 8), cyl("GHIJIH", 31, 48));
        ell(39, 43 - h * 0.45, 2.2, Math.min(2.2, h * 0.12 + 0.5), "mnop");
      });
    } else {
      part(() => {
        poly([[30, 43], [48, 43], [53, 52], [35, 52]], "H");
        poly([[33, 45], [47, 45], [50, 50], [37, 50]], "I");
      });
    }
    const fa = (1 - flagU) * 1.55;
    const bounce = f >= 12 && f < 18 ? Math.sin((f - 12) * 1.2) * 0.18 : 0;
    xf(fa + bounce, 15, 34);
    part(() => {
      rect(14, 7, 3, 28, "O");
      rect(14, 7, 1, 28, "P");
    });
    part(() => {
      poly([[16, 7], [29, 7], [29, 17], [16, 17]], "c");
      rect(17, 8, 11, 2, "e");
      rect(17, 15, 12, 2, "b");
    });
    xf();
    part(() => ell(15.5, 34, 3, 3, "mnopq"));
    if (openU > 0.4) {
      for (let n = 0; n < 7; n++) {
        const a = -1.5 + n * 0.42;
        const len = 4 + (Math.floor(f / 2) + n) % 3 * 2;
        for (let j = 0; j < len; j++) {
          px(48 + Math.cos(a) * (8 + j), 30 + Math.sin(a) * (10 + j), j < len / 2 ? "p" : "o");
        }
      }
    }
    if (giftU > 0) {
      const x = 39 + giftU * 13, y = 36 - Math.sin(giftU * Math.PI * 0.5) * 17;
      const s = 3 + giftU * 4;
      part(() => {
        rect(x - s, y - s + 2, s * 2 + 1, s * 2 - 1, cyl("XYZzZ", x - s, x + s));
        rect(x - s - 1, y - s, s * 2 + 3, 4, "Z");
        rect(x - s, y - s, s * 2 + 1, 1, "z");
        rect(x - 1, y - s, 3, s * 2 + 1, "o");
        rect(x - 1, y - s, 1, s * 2 + 1, "p");
        ell(x - 3, y - s - 2, 3, 2, "nop");
        ell(x + 3, y - s - 2, 3, 2, "nop");
        rect(x - 1, y - s - 2, 3, 2, "n");
      });
    }
    for (let n = 0; n < 5; n++) {
      const q = (t * 2 + n / 5) % 1;
      const x = [42, 58, 50, 34, 60][n], y = [30, 36, 46, 12, 12][n];
      if (openU > 0.2 ? q < 0.7 : n < 2 && q < 0.4) spark(x, y - q * 5, q > 0.2 && q < 0.45 ? 2 : 1, "o", "q");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return loot_mailbox_16bit;
},
function(){
const yagura_turret_16bit = (() => {
  const S = 76, DX = 5, DY = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const sway = Math.sin(ph * 2) * 1.2;
    part(() => {
      poly([[16, 47], [56, 47], [62, 63], [10, 63]], "M");
      let row = 0;
      for (let y = 49; y < 63; y += 5) {
        const off = row++ % 2 * 4;
        for (let x = 10 + off; x < 64; x += 8) ell(x + 2, y + 1, 4.2, 2.8, (x + row) % 3 ? "MNO" : "7MN", "MNO7L");
      }
    });
    part(() => {
      rect(19, 36, 35, 11, cyl("OPWWPPO", 19, 54));
      rect(19, 44, 35, 3, "g");
      rect(19, 44, 35, 1, "i");
      for (const x of [24, 34, 44]) { rect(x, 38, 4, 5, "6"); rect(x + 1, 39, 1, 3, "M"); }
      dot(30, 41, "6"); dot(31, 40, "6"); dot(31, 41, "6"); dot(41, 40, "6"); dot(41, 41, "6"); dot(50, 41, "6");
    });
    function roof(y, hw, top, h) {
      part(() => {
        poly([[36 - top, y], [36 + top, y], [36 + hw - 3, y + h - 3], [36 + hw + 2, y + h - 4], [36 + hw - 1, y + h], [36 - hw + 1, y + h], [36 - hw - 2, y + h - 4], [36 - hw + 3, y + h - 3]], "6");
        for (let x = 36 - hw + 3; x < 36 + hw - 1; x += 4) {
          seg(36 + (x - 36) * top / hw, y + 1, x, y + h - 2, 0.6, 0.6, "7", "6");
        }
        seg(36 - top, y, 36 + top, y, 0.8, 0.8, "M");
        for (let x = 36 - hw + 2; x <= 36 + hw - 1; x += 3) dot(x, y + h - 1, "N");
        rect(36 - hw + 2, y + h, hw * 2 - 3, 1, "P");
      });
    }
    roof(30, 23, 14, 7);
    part(() => {
      rect(24, 22, 25, 9, cyl("OPWWPPO", 24, 49));
      for (const x of [28, 35, 42]) { rect(x, 24, 3, 5, "6"); rect(x, 26, 3, 1, "g"); }
    });
    roof(14, 19, 8, 8);
    part(() => {
      poly([[36 - 8, 22], [36, 17], [36 + 8, 22]], "P");
      poly([[31, 22], [36, 19], [41, 22]], "O");
      line([[27, 23], [36, 16], [45, 23]], 1, 1, "7");
    });
    part(() => {
      poly([[27, 14], [26, 9], [29, 11], [30, 14]], "o");
      poly([[45, 14], [46, 9], [43, 11], [42, 14]], "o");
      dot(27, 11, "q"); dot(45, 11, "q");
    });
    part(() => {
      line(bez([3, 40], [8, 29], [16, 27 + sway * 0.4]), 1.8, 1, "g");
      line([[7, 34], [10, 39 + sway * 0.4]], 1, 0.8, "g");
    });
    for (const [x, y, rx] of [[9, 27, 7], [15, 23, 6], [9, 42, 6]]) {
      const sx = sway * (y < 30 ? 1 : 0.6);
      part(() => {
        ell(x + sx, y, rx, 3.6, "ABCD");
        for (let n = -rx + 2; n < rx; n += 3) { dot(x + sx + n, y - 2, "E"); dot(x + sx + n + 1, y + 2, "A"); }
      });
    }
    let bx, by, fly = false;
    if (f < 20) { bx = 43; by = 11; }
    else {
      const q = (f - 20) / 28;
      const a = q * TAU;
      bx = 43 + Math.sin(a) * 15;
      by = 11 - Math.sin(q * Math.PI) * 5;
      fly = true;
    }
    const dir = f >= 20 && f < 41 && f < 27 ? 1 : f >= 27 && f < 41 ? -1 : 1;
    const flap = fly ? (f % 4 < 2 ? -4 : 2) : 0;
    const peck = !fly && f > 6 && f < 12 ? 1 : 0;
    part(() => {
      poly([[bx - dir * 2, by], [bx - dir * 7, by - 1], [bx - dir * 6, by + 2]], "F");
      ell(bx, by, 4, 3, "GHI");
      ell(bx + dir * 3, by - 2 + peck * 2, 2.6, 2.4, "HIJ");
      dot(bx + dir * 6, by - 2 + peck * 3, "o");
      dot(bx + dir * 4, by - 3 + peck * 2, "K");
      if (fly) poly([[bx - 2, by], [bx + 2, by], [bx - dir * 2, by + flap]], "G");
      else { dot(bx - 1, by + 3, "w"); dot(bx + 2, by + 3, "w"); seg(bx - 2, by, bx + 1, by + 1, 0.8, 0.8, "F"); }
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return yagura_turret_16bit;
},
function(){
const salt_boiling_hut_16bit = (() => {
  const S = 74, DX = 3, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    part(() => {
      rect(3, 55, 62, 8, "j");
      rect(3, 55, 62, 1, "3");
      for (let x = 6; x < 62; x += 5) dot(x, 57 + (x % 3), "1");
    });
    const wav = Math.round(Math.sin(ph * 2) * 2);
    part(() => {
      poly([[3, 59], [9 + wav, 58], [15 + wav, 61], [24 + wav, 60], [30 + wav, 64], [3, 64]], "H");
      line([[3, 59], [9 + wav, 58], [15 + wav, 61], [24 + wav, 60], [30 + wav, 63]], 0.6, 0.6, "J");
      seg(5, 62, 10 + wav, 62, 0.5, 0.5, "I");
    });
    part(() => {
      rect(8, 26, 44, 30, "f");
      for (let x = 12; x < 50; x += 6) rect(x, 27, 1, 28, "6");
    });
    part(() => {
      rect(6, 27, 4, 30, cyl("ghij", 6, 10));
      rect(50, 27, 4, 30, cyl("ghij", 50, 54));
    });
    part(() => {
      poly([[22, 9], [38, 9], [58, 28], [53, 31], [7, 31], [2, 28]], "n");
      for (let x = 4; x < 58; x += 3) {
        const top = 30 + (x - 30) * 0.3;
        seg(top, 10, x + 1, 30, 0.6, 0.6, x % 2 ? "o" : "m", "n");
      }
      seg(8, 24, 22, 11, 0.6, 0.6, "p", "nom");
      line([[10, 22], [30, 20], [50, 22]], 0.5, 0.5, "m", "nop");
      for (let x = 4; x < 57; x += 4) poly([[x, 29], [x + 2, 34], [x + 4, 29]], x % 8 ? "n" : "o");
    });
    part(() => {
      seg(21, 8, 39, 8, 2.2, 2.2, "g");
      seg(22, 7, 37, 7, 0.6, 0.6, "i");
      for (const x of [24, 30, 36]) seg(x, 6, x + 1, 11, 0.8, 0.8, "f");
    });
    part(() => {
      poly([[11, 46], [43, 46], [46, 59], [9, 59]], cyl("rrs11sr", 9, 46));
      for (let x = 13; x < 42; x += 8) { seg(x, 50, x + 4, 50, 0.4, 0.4, "r"); seg(x + 3, 55, x + 6, 55, 0.4, 0.4, "r"); }
    });
    part(() => {
      ell(27, 56, 7, 7, "5", null);
      rect(20, 56, 15, 3, "5");
    });
    for (let n = -2; n <= 2; n++) {
      const h = 4 + Math.abs(Math.sin(ph * 4 + n * 2)) * 4 - Math.abs(n);
      poly([[27 + n * 3 - 2.5, 58], [27 + n * 3 + Math.sin(ph * 6 + n), 57 - h], [27 + n * 3 + 2.5, 58]], n & 1 ? "w" : "x");
    }
    ell(27, 57, 3.5, 2.5, "opq");
    part(() => {
      ell(27, 45, 20, 5.5, "LMNO");
      ell(27, 43.5, 18, 3.8, "6");
      ell(27, 44, 16, 3, "IJPW");
    });
    for (let n = 0; n < 4; n++) {
      const x = 15 + n * 8 + ((f + n * 5) % 12 < 6 ? 1 : 0);
      if ((f + n * 7) % 12 < 8) dot(x, 43 + n % 2, "W");
    }
    for (let n = 0; n < 6; n++) {
      const q = (t * 2 + n / 6) % 1;
      const x = 18 + (n * 7) % 20 + Math.sin(q * 5 + n) * 3, y = 41 - q * 33;
      const r = 2.2 + Math.sin(q * Math.PI) * 3.4;
      if (q < 0.92) part(() => {
        ell(x, y, r, r * 0.85, "OPPWW");
        ell(x + r * 0.7, y + r * 0.3, r * 0.6, r * 0.55, "OPWW");
      });
    }
    part(() => {
      poly([[43, 59], [52, 44], [55, 43], [58, 45], [65, 59]], "P");
      poly([[43, 59], [52, 44], [55, 43], [52, 59]], "W");
      poly([[58, 45], [65, 59], [58, 59]], "O");
      ell(54, 59, 11, 3, "OPW");
      dot(50, 52, "O"); dot(56, 55, "O"); dot(60, 56, "N");
    });
    const sp = Math.floor(f / 8) % 3;
    spark([52, 59, 49][sp], [47, 53, 56][sp], f % 8 > 1 && f % 8 < 6 ? 3 : 1, "I", "W");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return salt_boiling_hut_16bit;
},
function(){
const fuchsia_flower_16bit = (() => {
  const S = 76, DX = 3, DY = 8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    function leaf(x, y, a, len) {
      xf(a, x, y);
      part(() => {
        poly([[x, y], [x + len * 0.35, y - len * 0.3], [x + len * 0.75, y - len * 0.2], [x + len, y], [x + len * 0.65, y + len * 0.28], [x + len * 0.3, y + len * 0.25]], "C");
        poly([[x, y], [x + len * 0.35, y - len * 0.3], [x + len * 0.75, y - len * 0.2], [x + len, y]], "D");
        seg(x, y, x + len * 0.85, y, 0.4, 0.4, "E");
        seg(x + len * 0.35, y, x + len * 0.55, y + len * 0.18, 0.3, 0.3, "B");
      });
      xf();
    }
    const wind = Math.sin(ph) * 0.05;
    part(() => {
      line(bez([4, 14], [22, 2], [42, 9]), 2, 1.5, "g");
      line(bez([42, 9], [52, 11], [59, 17]), 1.4, 0.9, "g");
      line(bez([5, 13], [22, 2], [40, 8]), 0.5, 0.5, "i");
    });
    leaf(10, 11, 1.9 + wind, 14);
    leaf(30, 6, 2.6 - wind, 12);
    leaf(46, 10, -0.35 + wind * 2, 15);
    leaf(52, 13, 0.9 - wind, 12);
    function flower(x, y, a, s, stem) {
      xf(a, x, y);
      const y0 = y + stem;
      const P = (dx, dy) => [x + dx * s, y0 + dy * s];
      part(() => seg(x, y, x, y0, 0.6, 0.6, "B"));
      part(() => {
        for (const [dx, dy] of [[-6, 27], [0, 31], [6, 27]]) {
          seg(x, y0 + 10 * s, ...P(dx * 0.7, dy), 0.5, 0.5, "Z");
          ell(x + dx * 0.7 * s, y0 + dy * s, 1.6, 1.8, "nopq");
        }
      });
      part(() => {
        poly([P(-4, 8), P(4, 8), P(9, 17), P(8, 21), P(4, 19), P(0, 23), P(-4, 19), P(-8, 21), P(-9, 17)], cyl("VXXYXV", x - 9 * s, x + 9 * s));
        seg(...P(-3, 10), ...P(-6, 17), 0.7, 0.7, "Z");
        seg(...P(0, 12), ...P(0, 20), 0.5, 0.5, "V");
        seg(...P(3, 10), ...P(5, 18), 0.5, 0.5, "V");
      });
      part(() => {
        poly([P(-2, 6), P(-9, 8), P(-13, 6), P(-15, 2), P(-11, 14), P(-4, 12)], "c");
        poly([P(2, 6), P(9, 8), P(13, 6), P(15, 2), P(11, 14), P(4, 12)], "b");
        seg(...P(-4, 8), ...P(-11, 11), 0.6, 0.6, "e");
        seg(...P(4, 8), ...P(10, 10), 0.5, 0.5, "d");
      });
      part(() => poly([P(-4, 6), P(4, 6), P(3, 13), P(0, 17), P(-3, 13)], cyl("bcdeca", x - 4 * s, x + 4 * s)));
      part(() => {
        ell(x, y0 + 4 * s, 3 * s + 0.4, 3.6 * s + 0.4, "abcde");
        dot(x - 1, y0 + 3 * s, "z");
      });
      xf();
    }
    flower(18, 10, 0.2 * Math.sin(ph * 2) + 0.05, 0.85, 8);
    flower(43, 9, 0.2 * Math.sin(ph * 2 - 1.6) - 0.04, 1.15, 10);
    const ba = 0.3 * Math.sin(ph * 2 - 2.8);
    xf(ba, 59, 17);
    part(() => {
      seg(59, 17, 59, 24, 0.5, 0.5, "B");
      ell(59, 30, 3, 6, "abcde");
      ell(59, 24, 1.8, 2, "BCD");
      dot(59, 37, "Y");
    });
    xf();
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fuchsia_flower_16bit;
},
function(){
const cordyceps_fungus_16bit = (() => {
  const S = 72, DX = 2, DY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    part(() => {
      poly([[4, 51], [10, 45], [22, 43], [34, 45], [46, 42], [57, 45], [64, 52], [62, 60], [52, 64], [16, 64], [6, 60]], "g");
      poly([[4, 51], [10, 45], [22, 43], [34, 45], [46, 42], [57, 45], [64, 52], [48, 47], [28, 49], [14, 48]], "h");
      poly([[6, 60], [20, 60], [34, 62], [52, 59], [62, 58], [52, 64], [16, 64]], "f");
      for (let n = 0; n < 22; n++) dot(9 + (n * 17) % 52, 48 + (n * 7) % 15, n % 3 ? "f" : "i");
      ell(13, 57, 3, 2, "1234");
      ell(56, 56, 2.5, 2, "1234");
    });
    part(() => ell(31, 55, 22, 7.5, "f"));
    for (let n = 0; n < 7; n++) {
      const x = 14 + n * 5.3, y = 56 - Math.sin(n / 6 * Math.PI) * 2;
      const r = 3.8 + Math.sin((n + 0.5) / 7 * Math.PI) * 2;
      part(() => {
        ell(x, y, 4, r, "mhij2");
        dot(x + 1, y + 1, "g");
      });
      dot(x - 1, y + r, "f"); dot(x - 2, y + r + 1, "1"); dot(x + 1, y + r + 1, "1");
    }
    part(() => {
      ell(49, 54, 5.5, 5, "ghij3");
      ell(51, 53, 2, 2, "6");
      dot(50, 52, "W");
      line([[53, 53], [58, 51], [60, 48]], 0.5, 0.4, "1");
    });
    const gr = (1 - Math.cos(ph)) / 2;
    const tip = [34 + Math.sin(ph) * 2, 22 - gr * 12];
    part(() => {
      const p = bez([47, 51], [31, 40], tip, 14);
      tube(p, 1.6, 2.2, ["v", "x", "y"]);
    });
    part(() => {
      xf(-0.1 + Math.sin(ph) * 0.05, tip[0], tip[1]);
      ell(tip[0], tip[1], 4.2, 8, "vwxxy3");
      for (let n = 0; n < 9; n++) dot(tip[0] + (n % 3 - 1) * 2, tip[1] - 5 + Math.floor(n / 3) * 4 + (n % 3 === 1 ? 2 : 0), n % 2 ? "p" : "v");
      xf();
    });
    part(() => {
      const e = [53 + Math.sin(ph + 1), 27];
      tube(bez([49, 50], [59, 42], e, 10), 1.3, 1.5, ["v", "x", "y"]);
      ell(e[0], e[1], 2.8, 5, "vwxy3");
    });
    part(() => {
      const e = [19 - Math.sin(ph) * 1, 31 - gr * 3];
      tube(bez([46, 52], [23, 48], e, 12), 1.2, 1.4, ["v", "x", "y"]);
      ell(e[0], e[1], 2.6, 4.4, "vwxy3");
    });
    part(() => {
      for (const [x, y] of [[9, 46], [58, 46]]) {
        poly([[x - 3, y], [x - 4, y - 7], [x - 1, y - 2], [x, y - 9], [x + 2, y - 2], [x + 5, y - 6], [x + 3, y]], "C");
        seg(x, y - 7, x, y - 1, 0.4, 0.4, "E");
      }
    });
    for (let n = 0; n < 12; n++) {
      const q = (t + n / 12) % 1;
      const s = n % 2 ? 1 : -1;
      const x = tip[0] + s * (3 + q * 16) + Math.sin(q * 8 + n) * 2;
      const y = tip[1] - 4 - Math.sin(q * 2.6) * 7 + q * q * 12;
      px(x, y, q < 0.5 ? "p" : "o");
      if (q < 0.55) { px(x + 1, y, "o"); px(x, y + 1, "n"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cordyceps_fungus_16bit;
},
function(){
const jinbaori_16bit = (() => {
  const S = 68, DX = -1, DY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const wv = i => Math.sin(ph * 2 - i * 0.9);
    const hem = [];
    for (let i = 0; i <= 8; i++) hem.push([10 + i * 6 + wv(i) * 1.6, 58 + wv(i) * 2.6]);
    part(() => {
      seg(34, 6, 34, 12, 1.2, 1.2, "g");
      seg(20, 9, 48, 9, 1.4, 1.4, "h");
      ell(19, 9, 2.2, 2.2, "mnop");
      ell(49, 9, 2.2, 2.2, "mnop");
    });
    part(() => {
      poly([[22, 12], [46, 12], [48, 32], [hem[8][0], hem[8][1]]].concat(hem.slice(0, 8).reverse(), [[20, 32]]), "c");
      for (let i = 0; i < 8; i++) {
        const s = wv(i + 0.5);
        poly([[24 + i * 2.6, 30], [(hem[i][0] + hem[i + 1][0]) / 2 - 2, 62], [(hem[i][0] + hem[i + 1][0]) / 2 + 2, 62]], s > 0.3 ? "d" : s < -0.3 ? "b" : "c", "bcd");
      }
      poly([[30, 48], [34, 46], [38, 48], [39, 64], [29, 64]], "a", "bcd");
      for (let i = 0; i < 8; i++) {
        seg(hem[i][0], hem[i][1] - 4, hem[i + 1][0], hem[i + 1][1] - 4, 1.6, 1.6, "6", "abcd");
        seg(hem[i][0], hem[i][1] - 6, hem[i + 1][0], hem[i + 1][1] - 6, 0.6, 0.6, "o", "abcd6");
      }
      for (let i = 0; i < 8; i++) poly([[hem[i][0], hem[i][1] - 3], [(hem[i][0] + hem[i + 1][0]) / 2, (hem[i][1] + hem[i + 1][1]) / 2 - 1], [hem[i + 1][0], hem[i + 1][1] - 3], [(hem[i][0] + hem[i + 1][0]) / 2, (hem[i][1] + hem[i + 1][1]) / 2 - 5]], "o", "6");
    });
    for (const s of [-1, 1]) {
      const lift = wv(s * 2);
      part(() => {
        poly([[34 + s * 11, 11], [34 + s * 28, 13 + lift], [34 + s * 24, 23 + lift], [34 + s * 17, 29], [34 + s * 12, 30]], s < 0 ? "d" : "b");
        line([[34 + s * 27, 14 + lift], [34 + s * 23, 22 + lift], [34 + s * 16, 28]], 1.4, 1.4, "6");
        line([[34 + s * 13, 12], [34 + s * 27, 13 + lift]], 0.6, 0.6, "o");
      });
    }
    part(() => {
      ell(34, 39, 11, 11, "mnoop");
      ell(34, 39, 8.5, 8.5, "noop");
      line(arc(34, 39, 7, 7, 0, TAU, 24), 0.4, 0.4, "n");
    });
    const gl = (f % 24) * 1.8 - 14;
    for (let y = -10; y <= 10; y++) {
      const x = gl - y * 0.5;
      if (x * x + y * y < 90) { px(34 + x, 39 + y, "q"); if (x * x + y * y < 70) px(34 + x + 1, 39 + y, "W"); }
    }
    if (f % 24 > 14 && f % 24 < 22) spark(41, 33, f % 24 > 16 && f % 24 < 20 ? 3 : 2, "p", "W");
    part(() => {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          const x = 34 + s * (12 - k * 2), y = 11 + k * 3.4;
          ell(x, y, 3.8 - k * 0.2, 3.4, "OPWW");
          dot(x + s * 3, y + 1, "P");
        }
      }
      for (let x = 24; x <= 44; x += 5) ell(x, 11, 3.6, 3, "OPWW");
    });
    part(() => {
      poly([[27, 13], [41, 13], [34, 24]], "6");
      seg(28, 13, 34, 22, 0.8, 0.8, "o");
      seg(40, 13, 34, 22, 0.8, 0.8, "n");
    });
    part(() => {
      seg(26, 23, 34, 26 + wv(1) * 0.5, 0.8, 0.8, "p");
      seg(42, 23, 34, 26 + wv(1) * 0.5, 0.8, 0.8, "o");
      ell(34, 26 + wv(1) * 0.5, 2.2, 2.2, "abde");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jinbaori_16bit;
},
function(){
const rattan_shield_16bit = (() => {
  const S = 76, DX = 3, DY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const k = f % 24;
    const impact = k >= 10 && k < 16 ? (16 - k) / 6 : 0;
    const push = Math.round(impact * 4);
    const cx = 37 + push, cy = 35;
    part(() => {
      ell(cx + 3, cy + 1, 24, 25, "fg");
    });
    part(() => {
      ell(cx, cy, 24, 25, "ghiij");
      rect(cx - 25, cy - 26, 51, 53, (x, y) => {
        const dx = x - cx, dy = (y - cy) * 24 / 25;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 23.5) return null;
        const a = Math.atan2(dy, dx);
        const band = (r + a / TAU * 3.6 + 36) % 3.6;
        const lightSide = -dx - dy > 8;
        if (band < 1) return lightSide ? "h" : "g";
        if (Math.floor((a + Math.PI) * r / 3.2) % 2 === 0) return lightSide ? "j" : "i";
        return lightSide ? "i" : "h";
      }, "ghij");
    });
    line(arc(cx, cy, 23, 24, 0, TAU, 48), 1.2, 1.2, "g");
    line(arc(cx, cy, 23, 24, 3.2, 4.9, 16), 0.6, 0.6, "3");
    for (let n = 0; n < 12; n++) dot(cx + Math.cos(n * TAU / 12) * 22.5, cy + Math.sin(n * TAU / 12) * 23.5, "o");
    part(() => {
      for (const s of [-1, 1]) {
        ell(cx + s * 10, cy - 11, 5, 5, "vwxx");
        ell(cx + s * 10, cy - 11, 2.4, 2.4, "z");
      }
      ell(cx, cy + 1, 15, 14, "vwxxy");
      ell(cx - 7, cy + 6, 6, 5, "PW", "vwxy");
      ell(cx + 7, cy + 6, 6, 5, "PW", "vwxy");
      ell(cx, cy + 9, 6, 5, "OPW", "vwxyPW");
    });
    poly([[cx - 3, cy - 13], [cx + 3, cy - 13], [cx, cy - 6]], "5");
    seg(cx - 6, cy - 11, cx - 3, cy - 8, 1, 0.5, "5");
    seg(cx + 6, cy - 11, cx + 3, cy - 8, 1, 0.5, "5");
    for (const s of [-1, 1]) {
      poly([[cx + s * 15, cy - 4], [cx + s * 9, cy - 1], [cx + s * 15, cy - 1]], "5");
      poly([[cx + s * 15, cy + 3], [cx + s * 10, cy + 4], [cx + s * 14, cy + 7]], "5");
      const ex = cx + s * 6, ey = cy - 3;
      if (impact > 0) {
        line([[ex - s * 2, ey], [ex + s * 2, ey - 2]], 0.8, 0.8, "5");
      } else {
        ell(ex, ey, 3.8, 3.2, "5");
        ell(ex, ey, 2.6, 2.2, "p");
        rect(ex - s, ey - 1, 2, 3, "5");
        dot(ex - 1, ey - 1, "W");
      }
      dot(cx + s * 7, cy + 6, "6"); dot(cx + s * 9, cy + 7, "6"); dot(cx + s * 6, cy + 8, "6");
    }
    poly([[cx - 3, cy + 3], [cx + 3, cy + 3], [cx, cy + 6]], "a");
    dot(cx - 1, cy + 3, "e");
    ell(cx, cy + 10.5, 4.5, 2.6, "a");
    for (const s of [-1, 1]) poly([[cx + s * 4, cy + 8], [cx + s * 2, cy + 8], [cx + s * 3, cy + 13]], "W");
    let sx, sy;
    if (k < 10) { sx = 6 + k * 0.7; sy = 18 + k * 1.1; }
    else { const q = (k - 10) / 14; sx = 12 - q * 6; sy = 28 - Math.sin(q * 2.6) * 18 + q * q * 36; }
    part(() => {
      poly([[sx - 4, sy - 1], [sx - 1, sy - 4], [sx + 3, sy - 3], [sx + 4, sy + 1], [sx + 1, sy + 4], [sx - 3, sy + 3]], "M");
      poly([[sx - 4, sy - 1], [sx - 1, sy - 4], [sx + 3, sy - 3], [sx - 1, sy - 1]], "O");
    });
    if (k < 10) for (let j = 0; j < 4; j++) { px(sx - 4 - j * 0.6, sy - 5 - j, "N"); px(sx - 1 - j * 0.6, sy - 7 - j, "O"); }
    if (k >= 10 && k < 15) {
      const r = k - 8;
      spark(14 + push, 29, Math.min(7, r + 2), "o", "p");
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (let j = 2; j < r + 1; j++) px(14 + push + dx * j, 29 + dy * j, "o");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rattan_shield_16bit;
},
function(){
const jabberwock_16bit = (() => {
  const S = 76, DX = 5, DY = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc432", p: "#ffe466", q: "#fff6c0",
    f: "#4a2418", g: "#73402a", h: "#9c5c34", i: "#c4844a", j: "#e6b070",
    A: "#14452f", B: "#1f6b3a", C: "#36963f", D: "#6cc24a", E: "#b4e668",
    F: "#1c2a5e", G: "#2b4c9c", H: "#3b7fd4", I: "#6cbcf0", J: "#c4ecff",
    L: "#3a3850", M: "#5d6078", N: "#8b92a8", O: "#bcc4d6", P: "#e4e9f2", W: "#ffffff",
    Q: "#0f4a52", R: "#167a78", S: "#2bb0a0", T: "#6fe0c4", U: "#c8fff0",
    V: "#3e1a58", X: "#6b2d8a", Y: "#a64aa8", Z: "#e873b0", z: "#ffb0d0",
    r: "#a85a48", s: "#d98c6a", t: "#f5b990", u: "#ffdcb8",
    v: "#9c3a12", w: "#d8621a", x: "#ff9426", y: "#ffc060",
    1: "#b08a68", 2: "#d8b890", 3: "#f0dcb4", 4: "#fff3d8",
    5: "#1a1622", 6: "#2e2a40", 7: "#4a4668"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const N = 48, TAU = Math.PI * 2;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = DX + OX + TX + cx * CA - cy * SA, Y = DY + OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - DX - OX - TX, dy = y - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px0 = x0 + t * ddx - lx, py0 = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      return px0 * px0 + py0 * py0 > r * r ? null : c;
    }, over);
  }
  function line(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, c, over);
    }
  }
  function tube(p, r0, r1, ramp) {
    line(p, r0, r1, ramp[0]);
    line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), r0 * 0.7, r1 * 0.7, ramp[1]);
    line(p.map(q => [q[0] - r0 * 0.35, q[1] - r0 * 0.35]), r0 * 0.25, r1 * 0.25, ramp[2]);
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return out;
  }
  function cyl(ramp, x0, x1) {
    return lx => {
      const v = 1 - Math.abs((lx - x0) / (x1 - x0) - 0.3) / 0.72;
      const k = Math.floor(v * ramp.length);
      return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
    };
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(DX + OX + TX + dx * CA - dy * SA), Y = Math.round(DY + OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function px(x, y, c) { post.push([Math.round(x) + DX, Math.round(y) + DY, c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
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

  function scene(f, t, ph) {
    const sw = Math.sin(ph);
    const flapY = Math.sin(ph * 2) * 3;
    for (const s of [-1, 1]) {
      const X = v => 38 + s * v;
      part(() => {
        poly([[X(5), 38], [X(14), 16 + flapY], [X(25), 12 + flapY], [X(26), 26 + flapY], [X(22), 25 + flapY], [X(21), 37 + flapY], [X(16), 33 + flapY], [X(12), 43], [X(8), 40]], s < 0 ? "X" : "V");
        line([[X(5), 38], [X(14), 16 + flapY], [X(25), 12 + flapY]], 1.4, 0.8, "Y");
        seg(X(14), 17 + flapY, X(21), 36 + flapY, 0.6, 0.6, "Y");
        seg(X(14), 17 + flapY, X(12), 41, 0.6, 0.6, "Y");
        dot(X(14), 13 + flapY, "3"); dot(X(14), 14 + flapY, "3");
      });
    }
    part(() => {
      line(bez([42, 52], [62, 62], [60 + sw, 47], 14), 3.2, 1, "B");
      line(bez([42, 51], [60, 60], [59 + sw, 48], 14), 1, 0.5, "C");
      poly([[60 + sw, 42], [64 + sw, 49], [60 + sw, 48], [57 + sw, 50]], "Y");
    });
    part(() => {
      ell(37, 48, 11, 11, "ABCCD");
      ell(34, 50, 6, 8, "123", "ABCD");
      for (let y = 45; y < 58; y += 3) seg(29, y, 40, y, 0.4, 0.4, "1", "123");
    });
    for (const [x, ex] of [[30, 25], [44, 48]]) {
      part(() => {
        seg(x, 52, ex, 58, 2.8, 2.2, "B");
        ell(ex, 60, 4.5, 2.6, "BCD");
        for (let j = -1; j <= 1; j++) seg(ex + j * 3, 61, ex + j * 4 - 1, 63.5, 0.9, 0.3, "4");
      });
    }
    const head = [20 + Math.sin(ph * 2) * 3, 19 + Math.cos(ph) * 3];
    part(() => {
      const p = bez([36, 43], [42 + sw * 5, 28], [31, 26], 10).concat(bez([31, 26], [24, 24 - sw * 3], [head[0] + 5, head[1] + 1], 8));
      tube(p, 4, 3.2, ["B", "C", "D"]);
      for (let n = 2; n < p.length - 2; n += 3) poly([[p[n][0] + 2, p[n][1] - 3], [p[n][0] + 7, p[n][1] - 4], [p[n][0] + 3, p[n][1] + 1]], "Y");
    });
    const [hx, hy] = head;
    const jaw = f % 8 < 4 ? 0 : 3;
    part(() => {
      line(bez([hx + 3, hy - 5], [hx + 6, hy - 15], [hx + 13, hy - 12 + sw], 8), 1.2, 0.6, "3");
      line(bez([hx - 2, hy - 5], [hx - 3, hy - 13], [hx + 2, hy - 15 - sw], 8), 1.2, 0.6, "4");
    });
    part(() => {
      poly([[hx - 13, hy + 5 + jaw], [hx + 2, hy + 4], [hx + 3, hy + 8], [hx - 8, hy + 8 + jaw]], "B");
      if (jaw) poly([[hx - 11, hy + 4], [hx + 2, hy + 4], [hx - 9, hy + 6 + jaw]], "a");
    });
    part(() => {
      ell(hx + 1, hy, 8.5, 7, "ABCDD");
      ell(hx - 7, hy + 2, 8, 4.5, "BCDE");
      dot(hx - 13, hy, "A"); dot(hx - 11, hy - 1, "A");
    });
    part(() => {
      rect(hx - 13, hy + 5, 3, 5, "W");
      rect(hx - 9, hy + 5, 3, 5, "4");
    });
    for (const [x, r] of [[hx - 3, 2.8], [hx + 4, 3]]) {
      part(() => {
        ell(x, hy - 3, r + 0.4, r + 0.4, "c");
        ell(x, hy - 3, r - 0.8, r - 0.8, f % 12 < 6 ? "p" : "o");
        rect(x - 1, hy - 4, 1, 3, "5");
      });
      px(x - 1, hy - 4, "W");
      if (f % 12 < 6) { px(x, hy - 8, "x"); px(x - r - 2, hy - 3, "x"); }
    }
    part(() => {
      line(bez([hx - 12, hy + 2], [hx - 17, hy + 6], [hx - 14 + sw * 2, hy + 14], 8), 0.6, 0.4, "D");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jabberwock_16bit;
}
]);
