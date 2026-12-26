window.pixelBatch("5451-16bit",[
function(){
const agogo_bells_16bit = (() => {
  const S = 74, DX = 2, DY = 3;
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
    const left = f < 24, k = f % 24;
    const hit = k >= 8 && k < 14;
    const jl = left && hit ? (k & 1 ? 1 : -1) : 0;
    const jr = !left && hit ? (k & 1 ? 1 : -1) : 0;
    part(() => {
      line(bez([22, 48], [22, 63], [34, 62]).concat(bez([34, 62], [47, 61], [46, 48])), 2.6, 2.6, "M");
      line(bez([21, 49], [21, 62], [34, 61]).concat(bez([34, 61], [46, 60], [45, 49])), 0.8, 0.8, "O");
      rect(29, 58, 11, 7, cyl("fghij", 29, 39));
    });
    function bell(cx, top, hw, bw, dx) {
      part(() => {
        poly([[cx - hw + dx, top], [cx + hw + dx, top], [cx + bw, 50], [cx - bw, 50]], cyl("LMNOPNM", cx - hw, cx + hw));
        ell(cx + dx, top, hw + 0.5, 3.6, "O");
        ell(cx + dx, top + 0.4, hw - 1.5, 2.2, "6");
        rect(cx - bw - 1, 46, bw * 2 + 3, 2, cyl("LMNON", cx - bw, cx + bw));
        seg(cx - hw * 0.45 + dx, top + 7, cx - bw * 0.4, 42, 0.6, 0.6, "P");
      });
    }
    bell(21, 24, 11, 4, jl);
    bell(47, 33, 9, 4, jr);
    const u = k < 8 ? k / 8 : k < 12 ? 1 : 1 - (k - 12) / 12;
    const e = u * u;
    const tx = left ? 33 + (30 - 33) * e : 36 + (50 - 36) * e;
    const ty = left ? 14 + (27 - 14) * e : 14 + (31 - 14) * e;
    part(() => {
      seg(tx, ty, tx + 11, ty - 10, 1.3, 1.6, "i");
      seg(tx, ty - 1, tx + 10, ty - 10, 0.5, 0.5, "j");
      ell(tx, ty, 3, 3, "ghij");
    });
    if (k >= 8 && k < 12) spark(tx - (left ? 1 : 0), ty + 1, 3, "p", "q");
    function note(x, y, c, hi) {
      part(() => {
        ell(x, y, 2.6, 2.1, c);
        rect(x + 1, y - 8, 2, 8, c);
        poly([[x + 2, y - 8], [x + 6, y - 5], [x + 5, y - 2], [x + 2, y - 6]], c);
        dot(x - 1, y - 1, hi);
      });
    }
    for (let n = 0; n < 2; n++) {
      const age = (f - (n ? 32 : 8) + 48) % 48;
      if (age < 24) {
        const s = Math.sin(age * 0.5) * 2;
        if (n) note(54 + s, 27 - age * 0.7, "Z", "z");
        else note(9 - s * 0.5, 17 - age * 0.3, "o", "q");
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
return agogo_bells_16bit;
},
function(){
const shekere_16bit = (() => {
  const S = 72, DX = 1, DY = -1;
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
    const sway = Math.sin(ph * 2);
    const tilt = 0.14 * sway;
    const slip = Math.round(2.4 * Math.sin(ph * 2 - 1));
    xf(tilt, 34, 40);
    part(() => {
      poly([[28, 28], [29, 13], [39, 13], [40, 28]], cyl("ghijih", 28, 40));
      ell(34, 43, 20, 19, "fghhiijj");
      ell(34, 27, 9, 6, "ghiij", "fghij");
      ell(34, 13, 7, 4, "ghij");
      ell(34, 9, 3, 3, "fghi");
    });
    part(() => {
      seg(28, 24, 40, 24, 1.6, 1.6, "c");
      seg(29, 23, 35, 23, 0.6, 0.6, "e");
    });
    const beads = [];
    for (let r = 0; r < 5; r++) {
      const yy = 30 + r * 6.5;
      const half = [9, 17, 19.5, 18, 12][r];
      const cnt = [3, 4, 5, 4, 3][r];
      const row = [];
      for (let c = 0; c < cnt; c++) {
        const u = c / (cnt - 1) * 2 - 1;
        row.push([34 + u * half + slip * (0.4 + r * 0.2), yy + (1 - u * u) * 2.5]);
      }
      beads.push(row);
    }
    for (let r = 0; r < 4; r++) {
      for (const a of beads[r]) {
        for (const b of beads[r + 1]) {
          if (Math.abs(a[0] - b[0]) < 9.5) seg(a[0], a[1], b[0], b[1], 0.6, 0.6, "4");
        }
      }
    }
    const cols = ["abcde", "FGHIJ", "mnopq", "ABCDE", "XYZzW"];
    beads.forEach((row, r) => row.forEach((b, c) => {
      part(() => ell(b[0], b[1], 2.7, 2.7, cols[(r + c * 2) % 5]));
    }));
    part(() => {
      for (let k = -2; k <= 2; k++) seg(34 + slip, 59, 34 + slip * 2 + k * 2, 64, 0.8, 0.8, k & 1 ? "c" : "d");
    });
    xf();
    const v = Math.cos(ph * 2);
    if (Math.abs(v) > 0.6) {
      const s = v > 0 ? -1 : 1;
      const x0 = 34 + s * 26;
      for (let k = 0; k < 3; k++) {
        const y0 = 34 + k * 9;
        for (let j = 0; j < 4; j++) px(x0 + s * j + (k === 1 ? s * 2 : 0), y0 + (k - 1) * j * 0.7, j < 2 ? "o" : "p");
      }
      spark(34 + s * 20, 20, 2, "o", "p");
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
return shekere_16bit;
},
function(){
const dodgeball_16bit = (() => {
  const S = 76, DX = 1, DY = 2;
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
    const u = ((f + 6) % 48) / 48;
    const bx = 51 - 39 * u, by = 24 - 8 * u + Math.sin(u * Math.PI) * -2;
    const duck = Math.max(0, 1 - Math.abs(bx - 23) / 24);
    const d = Math.round(duck * 9);
    const lean = -Math.round(duck * 4);
    part(() => {
      seg(23, 52, 16, 60, 2.6, 2.4, "t");
      ell(15, 61, 4.5, 2.6, "FGHI");
    });
    part(() => {
      seg(28, 52, 37, 59, 2.6, 2.4, "u");
      ell(39, 61, 4.5, 2.6, "FGHI");
    });
    part(() => poly([[18, 49], [32, 49], [34, 56], [28, 56], [25, 53], [21, 56], [16, 55]], cyl("FGHIH", 16, 34)));
    part(() => {
      seg(19 + lean, 42 + d, 9, 38 + d * 2, 2.2, 1.9, "s");
      ell(9, 38 + d * 2, 2.6, 2.6, "rstu");
    });
    part(() => {
      poly([[18 + lean, 39 + d], [30 + lean, 39 + d], [32, 51], [18, 51]], cyl("NOPWP", 18, 32));
      seg(20 + lean * 0.6, 45 + d * 0.4, 29 + lean * 0.6, 44 + d * 0.4, 1.2, 1.2, "c");
    });
    const hx = 24 + lean, hy = 30 + d;
    part(() => {
      ell(hx, hy, 10.5, 10, "fgh");
      ell(hx + 1.5, hy + 2, 8.5, 7.5, "stuu");
      poly([[hx - 9, hy - 3], [hx - 4, hy - 9], [hx + 6, hy - 8], [hx + 10, hy - 2], [hx + 4, hy - 4], [hx + 2, hy - 1], [hx - 1, hy - 4], [hx - 5, hy]], "g");
      seg(hx - 5, hy - 7, hx + 3, hy - 8, 1, 1, "h");
    });
    for (const ex of [hx - 2, hx + 5]) {
      rect(ex, hy, 2, 4, "K");
      dot(ex + 1, hy, "W");
      if (duck > 0.6) { rect(ex, hy, 2, 1, "t"); }
    }
    dot(hx - 4, hy + 5, "e"); dot(hx - 3, hy + 5, "e"); dot(hx + 8, hy + 5, "e");
    if (duck > 0.3) ell(hx + 2, hy + 7, 2, 1.8, "a"); else rect(hx + 1, hy + 6, 3, 1, "a");
    part(() => {
      seg(29 + lean, 41 + d, 38, 45 - d * 0.6, 2.2, 1.9, "t");
      ell(39, 45 - d * 0.6, 2.6, 2.6, "stu");
    });
    for (let n = 2; n >= 1; n--) {
      const gx = bx + n * 6, gy = by + n * 1.5, r = 9 - n * 2;
      for (let y = -r; y <= r; y++) {
        for (let x = 0; x <= r; x++) {
          const q = Math.sqrt(x * x + y * y);
          if (q <= r && q > r - 2.2) px(gx + x, gy + y, n === 1 ? "d" : "e");
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      const ly = by - 10 + k * 6.5, lx = bx + 8 + ((k * 5 + f * 2) % 5);
      for (let j = 0; j < 7 - (k % 2) * 2; j++) px(lx + j, ly + j * 0.15, j < 4 ? "I" : "J");
    }
    part(() => {
      ell(bx, by, 9.5, 9.5, "abccdde");
      line(arc(bx + 6, by, 9, 8.5, 2.3, 3.9, 8), 0.5, 0.5, "b");
      ell(bx - 3, by - 4, 2.5, 1.8, "z");
      dot(bx - 4, by - 4, "W");
    });
    if (u < 0.08) spark(bx, by - 8, 3, "o", "p");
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
return dodgeball_16bit;
},
function(){
const safflower_cake_16bit = (() => {
  const S = 74, DX = 3, DY = 0;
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
    for (let k = 0; k < 15; k++) {
      const y = 36 + k * 1.9, w = 29 * Math.sqrt(Math.max(0.1, 1 - Math.pow((k - 7) / 8.6, 2)));
      const off = (k * 7) % 5 - 2;
      seg(34 - w + off, y + (k % 3) - 1, 34 + w + off - 2, y - (k % 3) + 1, 1.3, 1.3, "nom"[k % 3]);
    }
    for (let k = 0; k < 12; k++) seg(6 + k * 4.8, 40 + (k * 11) % 18, 11 + k * 4.8, 39 + (k * 11) % 18, 0.5, 0.5, "p");
    function cake(x, y, r) {
      part(() => {
        ell(x, y + 3, r, r * 0.6, "a");
        rect(x - r + 1, y, r * 2 - 1, 4, cyl("abb", x - r, x + r));
        ell(x, y, r, r * 0.6, "abbccd");
        for (let k = 0; k < 11; k++) {
          const an = k * 2.4, rr = (k % 4 + 1) / 5 * r;
          dot(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.55, k % 3 ? "a" : "e");
        }
      });
    }
    const nod = Math.sin(ph) * 2;
    part(() => {
      line(bez([31, 38], [24, 30], [27 + nod, 18]), 1.2, 1.2, "C");
      poly([[27, 31], [17, 28], [20, 33]], "D");
      poly([[28, 27], [39, 24], [35, 30]], "B");
    });
    part(() => {
      const hx = 27 + nod;
      for (let k = -4; k <= 4; k++) seg(hx, 16, hx + k * 2.2, 8 + Math.abs(k) * 0.9, 1.2, 0.8, k & 1 ? "w" : "x");
      for (let k = -3; k <= 3; k++) dot(hx + k * 2.4, 8 + Math.abs(k), "o");
      ell(hx, 18, 5.5, 4, "BCDE");
      dot(hx - 2, 18, "A"); dot(hx + 2, 19, "A");
    });
    cake(43, 33, 9);
    cake(16, 42, 9);
    cake(23, 53, 10);
    part(() => {
      ell(47, 52, 17, 11, "NOPW");
      ell(47, 50, 16, 9, "W");
      ell(47, 50.5, 14, 7.6, "I");
      ell(47, 52, 12, 5.5, "J", "I");
    });
    for (let n = 0; n < 3; n++) {
      const q = (t * 2 + n / 3) % 1;
      const rx = 6 + q * 8, ry = 3 + q * 4.4;
      const col = q < 0.3 ? "c" : q < 0.6 ? "d" : q < 0.82 ? "e" : "z";
      line(arc(47, 50.5, rx, ry, 0, TAU, 28), q < 0.4 ? 1.3 : 0.7, q < 0.4 ? 1.3 : 0.7, col, "IJdez");
    }
    ell(47, 50, 7.5, 4.5, "d", "IJez");
    cake(47, 47, 6);
    line(arc(47, 50, 7, 3, 0.15, Math.PI - 0.15, 14), 0.8, 0.8, "e");
    const sp = Math.floor(f / 8) % 3;
    spark([37, 56, 52][sp], [52, 49, 55][sp], f % 8 < 4 ? 2 : 1, "J");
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
return safflower_cake_16bit;
},
function(){
const citrine_cluster_16bit = (() => {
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
    const lit = Math.floor(t * 5);
    function crystal(bx, by, an, len, w, i) {
      const on = i === lit;
      xf(an, bx, by);
      part(() => {
        poly([[bx - w, by], [bx - w, by - len], [bx, by - len - w * 1.2], [bx + w, by - len], [bx + w, by]], "n");
        poly([[bx - w, by], [bx - w, by - len], [bx - w * 0.3, by - len + 2], [bx - w * 0.3, by]], on ? "q" : "p");
        poly([[bx - w * 0.3, by], [bx - w * 0.3, by - len + 2], [bx + w * 0.45, by - len + 2], [bx + w * 0.45, by]], on ? "p" : "o");
        poly([[bx + w * 0.45, by], [bx + w * 0.45, by - len + 2], [bx + w, by - len], [bx + w, by]], "n");
        poly([[bx - w, by - len], [bx, by - len - w * 1.2], [bx - w * 0.3, by - len + 2]], "q");
        poly([[bx - w * 0.3, by - len + 2], [bx, by - len - w * 1.2], [bx + w * 0.45, by - len + 2]], on ? "W" : "p");
        poly([[bx + w * 0.45, by - len + 2], [bx, by - len - w * 1.2], [bx + w, by - len]], "o");
        seg(bx - w * 0.6, by - len + 4, bx - w * 0.6, by - len * 0.55, 0.5, 0.5, "W");
        const gl = 0.5 + 0.5 * Math.sin(ph * 2 - i);
        ell(bx + 0.5, by - len * 0.35, w * 0.5, len * 0.22 * (0.6 + gl * 0.6), gl > 0.5 ? "q" : "p", "nop");
        seg(bx - w, by - len * 0.15, bx + w, by - len * 0.3, 0.5, 0.5, "m", "n");
      });
      xf();
      const tip = [bx + Math.sin(an) * (len + w), by - Math.cos(an) * (len + w)];
      if (on) spark(tip[0], tip[1] + 1, 2 + (f % 10 > 2 && f % 10 < 7 ? 2 : 0), "p", "W");
    }
    crystal(22, 52, -0.95, 16, 5, 0);
    crystal(46, 52, 0.95, 16, 5, 4);
    crystal(27, 50, -0.45, 28, 6, 1);
    crystal(42, 51, 0.48, 26, 6, 3);
    crystal(34, 52, 0.02, 36, 8, 2);
    crystal(24, 56, -0.6, 8, 4, 2);
    crystal(45, 56, 0.55, 9, 4, 0);
    part(() => {
      poly([[7, 58], [12, 50], [21, 52], [28, 47], [36, 52], [46, 48], [55, 52], [61, 58], [55, 63], [34, 64], [14, 63]], "6");
      poly([[7, 58], [12, 50], [21, 52], [20, 59]], "M");
      poly([[20, 59], [21, 52], [28, 47], [36, 52], [34, 58]], "7");
      poly([[34, 58], [36, 52], [46, 48], [48, 57]], "M");
      poly([[48, 57], [46, 48], [55, 52], [61, 58]], "7");
      seg(12, 51, 20, 52, 0.6, 0.6, "N");
      seg(37, 52, 45, 49, 0.6, 0.6, "N");
      for (let k = 0; k < 9; k++) dot(14 + k * 5, 58 + (k * 3) % 5, k % 2 ? "o" : "L");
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
return citrine_cluster_16bit;
},
function(){
const rattan_coil_16bit = (() => {
  const S = 72, DX = 1, DY = 1;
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
    const rock = 0.07 * Math.sin(ph);
    const boing = Math.sin(ph * 3) * (1 - (t % 1) * 0.6);
    xf(rock, 34, 58);
    part(() => {
      const cols = ["hij", "ghi", "hij", "nij", "ghi"];
      rect(7, 15, 51, 47, (x, y) => {
        let c = null;
        for (let k = 0; k < 5; k++) {
          const rx = 24 - k * 2.3, ry = 22 - k * 2.3;
          const u = (x - 32 - (k % 2) * 1.2 + 0.6) / rx, v = (y - 38 - (k % 3) + 1) / ry;
          const q = Math.sqrt(u * u + v * v);
          const d = (q - 1) * Math.sqrt(rx * ry);
          if (Math.abs(d) > 1.7) continue;
          const lit = u + v < -0.3;
          if (Math.abs(d) > 0.95) c = "g";
          else c = cols[k][lit ? (d < 0 ? 2 : 1) : 0];
          if (Math.abs(d) <= 0.95 && Math.floor((Math.atan2(v, u) + k * 1.3 + 7) * 2.4) % 5 === 0) c = lit ? "h" : "g";
        }
        return c;
      });
    });
    function tie(an) {
      const x = 32 + Math.cos(an) * 19.5, y = 38 + Math.sin(an) * 17.5;
      const dx = Math.cos(an) * 7, dy = Math.sin(an) * 7;
      part(() => {
        seg(x - dx, y - dy, x + dx, y + dy, 2.2, 2.2, "b");
        seg(x - dx, y - dy - 0.6, x + dx, y + dy - 0.6, 0.6, 0.6, "e");
        seg(x - dy * 0.4, y + dx * 0.4, x + dy * 0.4, y - dx * 0.4, 0.5, 0.5, "a");
      });
    }
    tie(2.2);
    tie(5.2);
    tie(0.55);
    part(() => {
      const tip = [58 + boing * 2, 9 + boing * 4];
      const p = bez([49, 27], [58, 24 + boing], tip, 12);
      line(p, 1.8, 1.4, "h");
      line(p.map(q => [q[0] - 0.5, q[1] - 0.5]), 0.7, 0.6, "j");
      ell(tip[0], tip[1], 1.8, 1.8, "ij3");
    });
    part(() => {
      line(bez([14, 52], [8, 58], [8 - boing, 62]), 1.1, 0.7, "c");
      line(bez([14, 52], [16, 59], [15 + boing, 63]), 1.1, 0.7, "d");
    });
    xf();
    if (Math.abs(boing) > 0.55) {
      for (let j = 0; j < 4; j++) {
        px(51 + j, 7 + j * 0.3, "o");
        px(61 + j * 0.5, 19 + j, "o");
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
return rattan_coil_16bit;
},
function(){
const pot_trivet_16bit = (() => {
  const S = 68, DX = -1, DY = -2;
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
      ell(34, 55, 28, 8, "f");
      rect(6, 49, 57, 7, cyl("fghhg", 6, 62));
      for (let x = 9; x < 62; x += 4) seg(x, 52 + (x % 3), x + (x % 5 === 0 ? 1 : 0), 60, 0.6, 0.6, "f", "ghf");
    });
    part(() => {
      ell(34, 49, 28, 9, "g");
      ell(34, 49, 26, 7.8, "j");
      for (const r of [22, 16, 10, 4]) line(arc(34.5, 49.3, r, r * 0.29, 0, TAU, 36), 0.5, 0.5, "i", "j");
      seg(45, 52, 58, 50, 0.5, 0.5, "h");
      seg(8, 49, 16, 48, 0.5, 0.5, "h");
    });
    const hop = Math.max(0, Math.sin(ph * 4));
    const lidY = -Math.round(hop * 3);
    const tilt = hop * 0.09 * (f % 24 < 12 ? 1 : -1);
    part(() => {
      for (const s of [-1, 1]) {
        seg(34 + s * 16, 34, 34 + s * 22, 34, 2.4, 2.4, "b");
        seg(34 + s * 17, 33, 34 + s * 22, 33, 0.7, 0.7, "e");
      }
    });
    part(() => {
      poly([[16, 29], [52, 29], [51, 44], [47, 49], [21, 49], [17, 44]], cyl("abccddecbb", 16, 52));
      ell(34, 48, 14, 3, "b", "abcde");
      seg(22, 33, 22, 42, 1, 1, "e");
      dot(22, 33, "W"); dot(22, 34, "z");
      for (const x of [30, 38]) { ell(x, 39, 2.4, 2.4, "4"); dot(x, 39, "2"); }
    });
    part(() => ell(34, 29, 19, 4, "abcd"));
    ell(34, 29, 15, 2.4, "6");
    xf(tilt, 34, 28);
    part(() => {
      ell(34, 26 + lidY, 17, 5.5, "abccdde");
      ell(34, 28 + lidY, 17.5, 2.2, "bcd");
      seg(23, 24 + lidY, 29, 22 + lidY, 0.6, 0.6, "z");
    });
    part(() => {
      rect(32, 18 + lidY, 5, 4, "f");
      ell(34, 18 + lidY, 4.5, 3, "fghij");
    });
    xf();
    for (let n = 0; n < 4; n++) {
      const q = (t * 3 + n / 4) % 1;
      const side = n % 2 ? 1 : -1;
      const x = 34 + side * (16 + q * 5 + Math.sin(q * 6) * 2), y = 24 - q * 16;
      const r = 1.6 + Math.sin(q * Math.PI) * 2.6;
      if (q < 0.9) part(() => ell(x, y, r, r * 0.85, "OPWW"));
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
return pot_trivet_16bit;
},
function(){
const spirit_orbs_16bit = (() => {
  const S = 72, DX = 1, DY = 1;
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
    const ramps = ["RSTUW", "XYZzW", "mnopW"];
    const trail = ["S", "Z", "o"], trail2 = ["T", "z", "p"];
    const rot = [0, 1.047, -1.047];
    function pos(k, a) {
      const th = a + k * TAU / 3;
      const x = 22 * Math.cos(th), y = 9 * Math.sin(th);
      return [34 + x * Math.cos(rot[k]) - y * Math.sin(rot[k]), 34 + x * Math.sin(rot[k]) + y * Math.cos(rot[k]), Math.sin(th)];
    }
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 40; j += 2) {
        const q = pos(k, TAU * j / 40);
        if (j % 4 === 0) px(q[0], q[1], ["R", "X", "m"][k]);
      }
    }
    const pulse = 3.5 + Math.sin(ph * 3);
    part(() => ell(34, 34, pulse, pulse, "HIJWW"));
    spark(34, 34, Math.round(pulse) + 3, "I", "W");
    const lit = Math.floor(t * 6) % 3;
    const orbs = [0, 1, 2].map(k => ({ k, p: pos(k, ph) })).sort((a, b) => a.p[2] - b.p[2]);
    for (const { k, p } of orbs) {
      for (let j = 10; j >= 1; j--) {
        const q = pos(k, ph - j * 0.12);
        const r = 3.2 * (1 - j / 12);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= r * r && (j < 6 || (dx + dy + 8) % 2 === 0)) px(q[0] + dx, q[1] + dy, j > 4 ? trail[k] : trail2[k]);
          }
        }
      }
      const on = k === lit;
      const r = on ? 6.5 : 5;
      part(() => {
        ell(p[0], p[1], r, r, ramps[k]);
        ell(p[0] - 1.6, p[1] - 1.8, 1.4, 1.2, "W");
      });
      if (on) {
        for (let j = 0; j < 8; j++) {
          const a = j * TAU / 8 + ph;
          px(p[0] + Math.cos(a) * 9, p[1] + Math.sin(a) * 9, trail2[k]);
        }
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
return spirit_orbs_16bit;
},
function(){
const steam_automobile_16bit = (() => {
  const S = 72, DX = 3, DY = 2;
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
    const bob = f % 6 < 3 ? 0 : -1;
    for (let n = 0; n < 4; n++) {
      const q = (t * 3 + n / 4) % 1;
      const x = 47 - q * 34, y = 11 - Math.sin(q * 2) * 4 + Math.sin(q * 9) * 1;
      const r = 2.4 + q * 3 - (q > 0.8 ? (q - 0.8) * 8 : 0);
      part(() => ell(x, y, r, r * 0.85, "NOPPW"));
    }
    function wheel(x, y, r, spin) {
      part(() => {
        line(arc(x, y, r, r, 0, TAU, 32), 1.9, 1.9, "6");
        line(arc(x, y, r - 1.6, r - 1.6, 0, TAU, 32), 0.7, 0.7, "o");
        for (let k = 0; k < 8; k++) {
          const a = spin + k * TAU / 8;
          seg(x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 0.6, 0.6, "j");
        }
        ell(x, y, 3, 3, "mnopq");
        line(arc(x, y, r + 0.3, r + 0.3, 3.5, 4.7, 10), 0.5, 0.5, "M");
      });
    }
    part(() => {
      poly([[12, 30 + bob], [17, 30 + bob], [19, 43 + bob], [14, 43 + bob]], cyl("abccd", 12, 19));
      ell(13, 30 + bob, 3.5, 4, "abcde");
    });
    part(() => {
      rect(14, 40 + bob, 18, 5, "c");
      rect(14, 40 + bob, 18, 1, "e");
      rect(14, 44 + bob, 18, 1, "o");
    });
    part(() => {
      poly([[20, 33 + bob], [27, 33 + bob], [29, 41 + bob], [18, 41 + bob]], cyl("FGHIH", 18, 29));
      seg(26, 35 + bob, 31, 36 + bob, 1.6, 1.4, "H");
      ell(32, 36 + bob, 1.8, 1.8, "stu");
    });
    part(() => {
      ell(23, 27 + bob, 5.5, 5.5, "rstu");
      ell(22.5, 22.5 + bob, 6, 3, "fghi");
      seg(24, 24 + bob, 31, 24 + bob, 1, 1, "g");
      dot(26, 27 + bob, "K"); dot(26, 28 + bob, "K");
      seg(25, 31 + bob, 29, 30 + bob, 0.8, 0.8, "f");
    });
    part(() => seg(34, 40 + bob, 31, 34 + bob, 0.8, 0.8, "N"));
    part(() => {
      rect(30, 42 + bob, 30, 5, "g");
      rect(30, 42 + bob, 30, 1, "i");
      seg(54, 45 + bob, 61, 43 + bob, 1.4, 1.4, "n");
    });
    part(() => {
      rect(45, 10 + bob, 7, 15, cyl("567MN76", 45, 52));
      rect(43, 8 + bob, 11, 4, cyl("mnopon", 43, 54));
    });
    part(() => {
      rect(39, 26 + bob, 19, 17, cyl("vvwxyxwwv", 39, 58));
      ell(48.5, 26 + bob, 10, 5, "vwxy3");
      for (const y of [29, 39]) {
        rect(38, y + bob, 21, 2, cyl("mnopqon", 38, 59));
        for (let x = 41; x < 58; x += 4) dot(x, y + 1 + bob, "m");
      }
      seg(43, 32 + bob, 43, 37 + bob, 0.8, 0.8, "3");
    });
    part(() => {
      ell(52, 34 + bob, 3.6, 3.6, "n");
      ell(52, 34 + bob, 2.4, 2.4, "W");
      seg(52, 34 + bob, 52 + Math.cos(ph * 3) * 1.8, 34 + bob + Math.sin(ph * 3) * 1.8, 0.4, 0.4, "c");
    });
    wheel(17, 49, 12.5, ph * 3);
    wheel(51, 52, 9.5, ph * 4);
    part(() => line(arc(17, 49 + bob, 15, 15, 3.75, 5.25, 14), 1.2, 1.2, "c"));
    for (let k = 0; k < 3; k++) {
      const x = 8 - ((f + k * 4) % 12) * 0.5;
      px(x, 62, "1"); px(x + 1, 62, "2");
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
return steam_automobile_16bit;
},
function(){
const pile_driver_16bit = (() => {
  const S = 76, DX = 3, DY = 4;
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
    const k = f % 48;
    let lift, sink = 0, shake = 0;
    if (k < 28) lift = Math.min(1, k / 24);
    else if (k < 34) lift = 1 - Math.pow((k - 28) / 5, 2);
    else lift = 0;
    lift = Math.max(0, lift);
    if (k >= 33) { sink = 5; if (k < 40) shake = k & 1 ? 1 : -1; }
    else if (k < 20) sink = 5 - k / 4;
    const top = 40 + Math.round(sink);
    const hy = Math.round(top - 11 - lift * 18);
    part(() => {
      rect(3, 56, 62, 7, cyl("fghhg", 3, 65));
      for (let x = 6; x < 63; x += 6) { dot(x, 59, "i"); dot(x + 2, 61, "f"); }
      rect(3, 56, 62, 1, "i");
    });
    xf(0, 0, 0, shake, 0);
    part(() => {
      poly([[30, 45], [42, 25], [45, 27], [33, 47]], "N");
      seg(31, 45, 43, 25, 0.5, 0.5, "P");
    });
    part(() => {
      rect(9, 32, 20, 16, cyl("mnoppon", 9, 29));
      rect(7, 40, 6, 8, "n");
      rect(9, 30, 20, 3, "m");
      for (let x = 9; x < 29; x += 4) seg(x, 47, x + 3, 44, 0.8, 0.8, "6");
    });
    part(() => {
      rect(16, 34, 10, 9, "I");
      poly([[16, 34], [22, 34], [16, 41]], "J");
      rect(21, 37, 4, 6, "G");
      ell(22.5, 37, 2.6, 2.4, "stu");
      rect(20, 34, 6, 2, "o");
    });
    part(() => {
      rect(12, 25, 3, 7, "M");
      dot(13, 24, "O");
    });
    if (f % 12 < 8) part(() => ell(12 - (f % 12) * 0.5, 21 - (f % 12) * 0.9, 2.6, 2.4, "NOPW"));
    part(() => {
      rect(5, 47, 34, 10, "6");
      ell(9, 52, 6, 5.5, "6");
      ell(36, 52, 6, 5.5, "6");
      for (let x = 9; x <= 36; x += 9) {
        ell(x, 52, 3.4, 3.4, "LMNOP");
        const a = x + ph * 2;
        dot(x + Math.cos(a) * 2, 52 + Math.sin(a) * 2, "6");
      }
      for (let x = 6; x < 40; x += 4) { rect(x, 47, 2, 1, "N"); rect(x, 56, 2, 1, "M"); }
    });
    part(() => {
      rect(41, 5, 3, 47, "n");
      rect(56, 5, 3, 47, "n");
      rect(41, 5, 1, 47, "p");
      rect(56, 5, 1, 47, "o");
      for (let y = 8; y < 50; y += 8) { seg(43, y, 56, y + 8, 0.5, 0.5, "m"); }
      rect(40, 4, 20, 4, "o");
      rect(40, 4, 20, 1, "q");
      rect(38, 50, 23, 4, "M");
    });
    part(() => seg(50, 6, 50, hy, 0.4, 0.4, "6"));
    part(() => ell(50, 7, 3, 3, "MNOP"));
    part(() => {
      rect(46, top, 9, 56 - top, cyl("fghijhg", 46, 55));
      for (let y = top + 3; y < 55; y += 5) seg(47, y, 49, y + 2, 0.5, 0.5, "f");
      rect(46, top, 9, 2, "M");
    });
    part(() => {
      rect(43, hy, 15, 11, cyl("567MNM6", 43, 58));
      rect(43, hy + 3, 15, 3, (x, y) => (Math.floor((x + y) / 3) % 2 ? "o" : "6"));
      rect(45, hy + 1, 2, 1, "O");
    });
    xf();
    if (k >= 33 && k < 46) {
      const a = k - 33;
      for (const s of [-1, 1]) {
        const x = 50 + s * (6 + a * 0.55), r = 4.5 - a * 0.25;
        part(() => {
          ell(x, 55 - a * 0.4, r, r * 0.8, "1234");
          ell(x + s * 3, 57 - a * 0.2, r * 0.7, r * 0.6, "123");
        });
      }
      if (a < 4) { spark(43, top, 3, "o", "p"); spark(60, top + 1, 2, "o", "p"); }
      for (let j = 0; j < 4; j++) px(50 + (j - 1.5) * (3 + a * 0.6), 50 - a * 1.6 + a * a * 0.12 + (j % 2) * 3, "h");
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
return pile_driver_16bit;
}
]);
