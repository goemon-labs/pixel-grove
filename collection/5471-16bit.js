window.pixelBatch("5471-16bit",[
function(){
const hakutaku_16bit = (() => {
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
    const br = Math.round(Math.sin(ph * 2));
    function cloud(x, y, s) {
      part(() => {
        ell(x - 5 * s, y + 1, 4 * s, 3 * s, "STUW");
        ell(x, y - 1, 5 * s, 4 * s, "STUUW");
        ell(x + 5 * s, y + 1, 4 * s, 2.8 * s, "STUW");
        line(arc(x, y, 2.2 * s, 1.8 * s, 0.4, 4.6, 10), 0.4, 0.4, "S");
        seg(x + 7 * s, y + 2, x + 12 * s, y + 2, 1, 0.4, "T");
      });
    }
    part(() => {
      const tx = 59 + Math.sin(ph) * 2;
      line(bez([52, 40], [66, 34], [tx, 21], 12), 2, 1.4, "P");
      ell(tx - 1, 19, 4.5, 6, "HIJW");
      ell(tx - 3, 23, 2.5, 3.5, "HIJ");
    });
    for (const [x, c] of [[29, "NO"], [52, "NO"]]) {
      part(() => {
        seg(x, 46, x - 1, 56, 3.6, 2.8, c[0]);
        ell(x - 2, 56, 4, 2.6, c);
      });
    }
    part(() => {
      ell(41, 41 + br * 0.5, 17, 13, "NOPPWW");
    });
    for (const [x, hx] of [[20, 17], [45, 43]]) {
      part(() => {
        seg(x, 45, hx, 57, 4.2, 3, "P");
        ell(hx - 1, 58, 4.8, 3, "OPW");
        for (let j = -2; j <= 2; j += 2) dot(hx - 2 + j, 60, "N");
        dot(x - 2, 47, "W");
      });
    }
    const lit = Math.floor(f / 8);
    [[36, 37], [46, 35], [52, 43], [41, 46]].forEach(([x, y], n) => {
      const open = f < 36 ? lit >= n : f < 44 ? n > 3 - (f - 36) / 2 : false;
      part(() => {
        if (open) {
          ell(x, y, 3.8, 2.9, "c");
          ell(x, y, 2.8, 2, "W");
          rect(x - 1, y - 1, 2, 3, "F");
          dot(x - 1, y - 1, "I");
        } else {
          line([[x - 3, y], [x, y + 1], [x + 3, y]], 0.6, 0.6, "7");
          dot(x - 2, y + 2, "N"); dot(x + 2, y + 2, "N");
        }
      });
    });
    part(() => {
      for (let n = 0; n < 11; n++) {
        const a = n * TAU / 11 + 0.3;
        const x = 20 + Math.cos(a) * 12, y = 29 + br + Math.sin(a) * 12;
        ell(x, y, 5.2, 5.2, "GHIIJ");
      }
    });
    part(() => {
      for (const s of [-1, 1]) {
        line(bez([20 + s * 6, 19 + br], [20 + s * 14, 14 + br], [20 + s * 11, 5 + br], 10), 2.2, 0.6, "o");
        line(bez([20 + s * 6, 18 + br], [20 + s * 13, 13 + br], [20 + s * 11, 6 + br], 10), 0.5, 0.4, "q");
      }
    });
    part(() => {
      for (const s of [-1, 1]) {
        poly([[20 + s * 6, 22 + br], [20 + s * 14, 17 + br], [20 + s * 12, 27 + br]], "P");
        poly([[20 + s * 8, 22 + br], [20 + s * 12, 20 + br], [20 + s * 11, 25 + br]], "z");
      }
      ell(20, 30 + br, 11.5, 11, "OPPWWW");
      ell(20, 36 + br, 7, 5, "PWW");
    });
    const blink = f > 30 && f < 34;
    for (const x of [15, 24]) {
      if (blink) rect(x - 1, 31 + br, 4, 1, "K");
      else {
        rect(x, 28 + br, 3, 5, "K");
        dot(x, 28 + br, "W"); dot(x + 1, 29 + br, "W"); dot(x + 1, 32 + br, "H");
      }
      seg(x - 2, 26 + br, x + 3, 25 + br + (x < 20 ? 1 : 0), 0.7, 0.7, "N");
    }
    part(() => {
      ell(20, 22 + br, 2.6, 3.4, "c");
      ell(20, 22 + br, 1.6, 2.4, lit >= 1 && f < 40 ? "p" : "o");
      rect(20, 21 + br, 1, 3, "5");
    });
    if (f % 16 < 6) spark(20, 16 + br, 2, "p", "W");
    poly([[18, 34 + br], [22, 34 + br], [20, 36 + br]], "Z");
    line([[16, 37 + br], [18, 39 + br], [20, 37 + br], [22, 39 + br], [24, 37 + br]], 0.5, 0.5, "M");
    rect(11, 35 + br, 3, 2, "z"); rect(27, 35 + br, 3, 2, "z");
    part(() => poly([[14, 41 + br], [20, 49 + br], [26, 41 + br], [20, 43 + br]], "I"));
    const d = Math.sin(ph) * 3;
    cloud(12 + d, 60, 0.85);
    cloud(33 - d, 61, 0.9);
    cloud(52 + d, 59, 0.9);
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
return hakutaku_16bit;
},
function(){
const selkie_16bit = (() => {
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
    const seal = f >= 24;
    const br = f % 12 < 6 ? 0 : 1;
    part(() => {
      poly([[8, 54], [13, 46], [24, 43], [44, 44], [56, 48], [61, 57], [54, 62], [16, 62]], "M");
      poly([[8, 54], [13, 46], [24, 43], [44, 44], [56, 48], [40, 50], [22, 49]], "N");
      poly([[16, 62], [22, 55], [36, 57], [54, 62]], "7");
      line([[28, 49], [33, 55], [31, 60]], 0.5, 0.5, "7");
      seg(17, 47, 26, 45, 0.6, 0.6, "O");
    });
    const wv = Math.sin(ph * 2) * 2;
    part(() => {
      poly([[3, 58], [9 + wv, 55], [15 + wv, 59], [22 + wv, 58], [30 + wv, 62], [38 + wv, 58], [46 + wv, 62], [54 + wv, 57], [60 + wv, 60], [65, 57], [64, 64], [4, 64]], "H");
      line([[3, 58], [9 + wv, 55], [15 + wv, 59], [22 + wv, 58], [30 + wv, 62], [38 + wv, 58], [46 + wv, 62], [54 + wv, 57], [60 + wv, 60]], 0.7, 0.7, "J");
      for (let x = 8; x < 60; x += 11) seg(x + wv, 62, x + 4 + wv, 62, 0.5, 0.5, "I");
    });
    if (!seal) {
      part(() => {
        ell(32, 25 + br, 13, 15, "567");
        poly([[20, 24 + br], [17, 40], [13 + wv, 48], [24, 45], [28, 32]], "6");
        poly([[42, 24 + br], [48, 38], [52 + wv, 45], [42, 43], [38, 30]], "5");
      });
      part(() => {
        poly([[25, 37 + br], [39, 37 + br], [42, 49], [23, 49]], cyl("QRSTSR", 23, 42));
        poly([[24, 45], [42, 44], [52, 50], [48, 53], [30, 51]], "R");
        seg(30, 47, 46, 49, 0.6, 0.6, "S");
        ell(52, 53, 3.5, 2.4, "stu");
      });
      part(() => ell(32, 28 + br, 9.5, 9.5, "stuuu"));
      part(() => {
        poly([[21, 27 + br], [23, 17 + br], [33, 13 + br], [42, 18 + br], [43, 28 + br], [39, 23 + br], [35, 24 + br], [33, 20 + br], [29, 25 + br], [25, 24 + br]], "6");
        line(arc(32, 23 + br, 8, 7, 3.6, 5, 10), 0.6, 0.6, "7");
        ell(40, 19 + br, 2, 2, "TUW");
        dot(40, 19 + br, "Z");
      });
      const blink = f % 24 > 14 && f % 24 < 17;
      for (const x of [27, 35]) {
        if (blink) rect(x, 30 + br, 3, 1, "K");
        else { rect(x, 28 + br, 2, 4, "K"); dot(x, 28 + br, "I"); }
      }
      rect(25, 33 + br, 2, 1, "e"); rect(38, 33 + br, 2, 1, "e");
      rect(31, 34 + br, 3, 1, "a");
      const up = f < 14 ? 0 : (f - 14) / 10;
      part(() => {
        poly([[19, 40 - up * 16], [25, 37 - up * 24], [39, 37 - up * 24], [46, 40 - up * 16], [49, 48 - up * 12], [43, 46 - up * 10], [39, 40 - up * 20], [25, 40 - up * 20], [21, 47 - up * 10], [15, 49 - up * 12]], "N");
        line([[21, 40 - up * 16], [26, 38 - up * 23], [38, 38 - up * 23], [45, 40 - up * 16]], 0.7, 0.7, "O");
        for (const [x, y] of [[20, 43], [44, 43], [23, 39], [42, 40], [18, 46]]) dot(x, y - up * 14, "M");
      });
      part(() => {
        seg(26, 40 + br, 29, 46, 1.8, 1.6, "t");
        seg(38, 40 + br, 34, 46, 1.8, 1.6, "t");
        ell(31.5, 46.5, 4, 2.2, "stu");
      });
    } else {
      const pop = f < 27 ? 2 : 0;
      part(() => {
        poly([[45, 46], [55, 36 - br], [60, 39], [56, 44], [61, 47], [52, 50]], "M");
        seg(52, 44, 57, 40, 0.6, 0.6, "N");
      });
      part(() => {
        ell(37, 43, 17 + pop, 12, "MMNNOP");
        ell(30, 47, 11, 7, "OPPW", "MNOP");
      });
      part(() => {
        ell(27, 31 + br, 13 + pop, 12 + pop, "MNNOOP");
        ell(26, 35 + br, 8, 5.5, "PPW");
        for (const [x, y] of [[33, 23], [37, 29], [30, 21], [44, 38], [48, 43], [40, 35]]) dot(x, y + br, "M");
      });
      const blink = f > 36 && f < 40;
      for (const x of [19, 30]) {
        if (blink) rect(x - 1, 31 + br, 5, 1, "K");
        else {
          ell(x + 1, 30 + br, 2.6, 2.9, "5");
          dot(x, 29 + br, "W"); dot(x + 1, 29 + br, "W"); dot(x + 2, 31 + br, "I");
        }
      }
      ell(26, 34 + br, 2.4, 1.7, "6");
      line([[23, 37 + br], [25, 38 + br], [26, 36 + br], [27, 38 + br], [29, 37 + br]], 0.5, 0.5, "6");
      rect(16, 35 + br, 3, 2, "z"); rect(33, 35 + br, 3, 2, "z");
      for (const s of [-1, 1]) {
        seg(26 + s * 6, 36 + br, 26 + s * 14, 34 + br, 0.3, 0.3, "M");
        seg(26 + s * 6, 38 + br, 26 + s * 14, 39 + br, 0.3, 0.3, "M");
      }
      const flip = f % 16 < 8 ? 0 : -3;
      part(() => {
        seg(21, 45, 14, 51 + flip * 0.6, 3.2, 2, "N");
        seg(39, 49, 45, 53, 3.2, 1.8, "M");
      });
    }
    const tr = f >= 20 && f < 30 ? f - 20 : f >= 44 ? f - 44 : f < 4 ? f + 4 : -1;
    if (tr >= 0) {
      for (let n = 0; n < 10; n++) {
        const a = n * TAU / 10 + tr * 0.2;
        const rr = 12 + tr * 1.8;
        spark(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr * 0.85, n % 2 ? 1 : 2, "T", "W");
      }
    }
    part(() => {
      poly([[52, 14], [54, 9], [56, 14], [61, 16], [56, 18], [54, 23], [52, 18], [47, 16]], f % 24 < 12 ? "p" : "q");
      dot(54, 16, "W");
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
return selkie_16bit;
},
function(){
const jack_frost_16bit = (() => {
  const S = 74, DX = 3, DY = 3;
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
    const p = f < 32 ? Math.min(1, f / 28) : f < 40 ? 1 : 1 - (f - 40) / 8;
    part(() => {
      rect(35, 4, 29, 56, "g");
      rect(35, 4, 29, 1, "i");
      rect(62, 4, 2, 56, "f");
    });
    part(() => {
      rect(38, 7, 23, 50, "F");
      rect(38, 7, 23, 24, "G");
      poly([[53, 7], [59, 7], [38, 40], [38, 31]], "H", "FG");
      dot(56, 14, "W"); dot(46, 11, "J"); dot(58, 44, "J");
    });
    const ox = 40, oy = 34;
    for (let n = 0; n < 7; n++) {
      const a = -1.35 + n * 0.45;
      const len = [21, 24, 20, 20, 22, 24, 21][n] * p;
      const ex = ox + Math.cos(a) * len, ey = oy + Math.sin(a) * len;
      if (len < 1) continue;
      seg(ox, oy, ex, ey, 0.7, 0.4, "J", "FGHIJ");
      for (let d = 5; d < len; d += 5) {
        const bx = ox + Math.cos(a) * d, by = oy + Math.sin(a) * d;
        const bl = Math.min(5, (len - d) * 0.7);
        for (const s of [-0.8, 0.8]) seg(bx, by, bx + Math.cos(a + s) * bl, by + Math.sin(a + s) * bl, 0.4, 0.4, "I", "FGHI");
      }
      if (p > 0.6) { dot(ex, ey, "W"); }
    }
    part(() => {
      rect(48, 7, 2, 50, "h");
      rect(33, 57, 32, 5, "i");
      rect(33, 57, 32, 1, "j");
      rect(33, 61, 32, 1, "g");
    });
    part(() => {
      for (const x of [42, 47, 55, 60]) poly([[x - 2, 7], [x + 2, 7], [x, 12 + (x % 4)]], "J");
      ell(50, 57, 14, 1.8, "PWW");
    });
    if (p > 0.3) for (let n = 0; n < 4; n++) {
      const q = (f + n * 6) % 24;
      if (q < 8) spark([48, 56, 52, 58][n], [20, 30, 48, 17][n], q > 2 && q < 6 ? 2 : 1, "J", "W");
    }
    const bob = Math.round(Math.sin(ph * 2) * 2);
    xf(0, 0, 0, 0, bob);
    part(() => {
      seg(16, 49, 10, 56, 2.4, 1.8, "H");
      poly([[7, 54], [13, 56], [10, 60], [3, 60]], "G");
      seg(22, 49, 24, 57, 2.4, 1.8, "I");
      poly([[21, 55], [27, 55], [32, 60], [23, 61]], "H");
    });
    part(() => {
      poly([[14, 36], [25, 36], [31, 50], [27, 48], [25, 53], [21, 49], [18, 54], [14, 49], [9, 52], [10, 46]], "I");
      poly([[14, 36], [19, 36], [14, 49], [9, 52], [10, 46]], "J");
      poly([[25, 36], [31, 50], [25, 45]], "H");
      poly([[13, 36], [19, 42], [26, 36]], "W");
      dot(19, 44, "H"); dot(19, 47, "H");
    });
    part(() => {
      seg(15, 39, 7, 44, 2, 1.6, "H");
      ell(6, 45, 2.4, 2.4, "OJW");
    });
    const hair = [[-10, -1, -18, 3], [-9, -6, -15, -12], [-5, -9, -8, -19], [0, -10, 1, -21], [5, -9, 10, -18], [9, -5, 16, -9]];
    part(() => {
      hair.forEach(([ax, ay, bx, by], n) => {
        poly([[20 + ax - 3, 27 + ay + 2], [20 + bx, 27 + by], [20 + ax + 3, 27 + ay - 1], [20, 27]], n % 2 ? "J" : "I");
        seg(20 + ax, 27 + ay, 20 + bx * 0.92, 27 + by * 0.92, 0.4, 0.4, "W");
      });
      ell(20, 25, 10.5, 9, "HIJ");
    });
    part(() => {
      poly([[10, 24], [5, 21], [11, 30]], "J");
      ell(20.5, 28, 9, 8.5, "OJPWW");
    });
    part(() => poly([[11, 24], [13, 18], [21, 17], [29, 20], [30, 25], [26, 22], [23, 25], [21, 21], [16, 25], [14, 22]], "J"));
    const wink = f > 34 && f < 40;
    for (const x of [18, 25]) {
      if (wink && x === 25) rect(x - 1, 29, 4, 1, "K");
      else { rect(x, 27, 2, 4, "K"); dot(x, 27, "I"); dot(x + 1, 30, "H"); }
    }
    rect(14, 32, 3, 1, "z"); rect(27, 32, 2, 1, "z");
    line([[20, 33], [22, 35], [25, 33]], 0.5, 0.5, "G");
    part(() => {
      seg(24, 39, 32, 37 - bob, 2.2, 1.7, "I");
      ell(33, 36.5 - bob, 2.6, 2.4, "OPW");
      seg(34, 35.5 - bob, ox - 0.5, oy - bob, 1.1, 0.8, "P");
    });
    xf();
    if (p > 0.05) spark(ox + 1, oy, f % 8 < 4 ? 3 : 2, "I", "W");
    for (let n = 0; n < 5; n++) {
      const q = (t * 2 + n / 5) % 1;
      const x = [5, 31, 9, 33, 4][n] + Math.sin(q * TAU + n) * 2, y = [8, 6, 17, 48, 29][n] + q * 9;
      spark(x, y, 1, "I", "J");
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
return jack_frost_16bit;
},
function(){
const garden_snow_scoop_16bit = (() => {
  const S = 76, DX = 6, DY = 3;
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
    let dx = 0, ang = 0, load = 0;
    if (k < 18) { const q = k / 18; dx = -5 + q * 10; load = q; }
    else if (k < 24) { const q = (k - 18) / 6; dx = 5; ang = -0.42 * q; load = 1; }
    else if (k < 34) { dx = 5; ang = -0.42; load = 0; }
    else { const q = (k - 34) / 14; dx = 5 - 10 * q; ang = -0.42 * (1 - Math.min(1, q * 1.6)); }
    part(() => {
      poly([[3, 59], [12, 57], [30, 59], [44, 57], [56, 55], [64, 59], [64, 64], [3, 64]], "P");
      line([[3, 59], [12, 57], [30, 59], [44, 57], [56, 55], [63, 59]], 0.7, 0.7, "W");
      for (let x = 8; x < 62; x += 7) seg(x, 62, x + 3, 62, 0.4, 0.4, "O");
    });
    if (k < 20 || k > 40) part(() => {
      const s = k < 20 ? 1 - load * 0.7 : Math.min(1, (k - 40) / 8);
      ell(55, 56, 3 + s * 6, 2 + s * 5, "OPPWW");
      ell(60, 57, 2 + s * 3, 1.5 + s * 3, "OPWW");
    });
    xf(ang, 40, 55, dx, 0);
    part(() => {
      line([[24, 49], [10, 25]], 1.8, 1.8, "a");
      line([[23.5, 48.5], [9.5, 25]], 0.6, 0.6, "e");
    });
    part(() => {
      poly([[25, 37], [43, 35], [50, 52], [29, 55]], "b");
      poly([[28, 40], [42, 38], [47, 50], [31, 52]], "a");
    });
    if (load > 0.05) part(() => {
      ell(39, 47 - load * 4, 6 + load * 6, 3 + load * 7, "OPPWW");
      ell(33, 49 - load * 3, 4 + load * 3, 2 + load * 4, "OPWW");
      ell(45, 49 - load * 2, 3 + load * 3, 2 + load * 4, "OPWW");
    });
    part(() => {
      poly([[20, 46], [29, 52], [50, 51], [49, 57], [28, 59], [20, 52]], "c");
      poly([[29, 52], [50, 51], [49, 57], [28, 59]], "d");
      poly([[20, 46], [29, 52], [28, 59], [20, 52]], "b");
      line([[29, 52], [50, 51]], 0.8, 0.8, "e");
      seg(30, 55, 46, 54, 0.5, 0.5, "c");
      rect(30, 58, 19, 1, "O");
    });
    part(() => {
      line([[29, 47], [17, 22]], 1.8, 1.8, "c");
      line([[28.4, 46.6], [16.4, 22]], 0.6, 0.6, "e");
    });
    part(() => {
      line(arc(12.5, 21, 7, 6, 0, TAU, 24), 2, 2, "c");
      line(arc(12.2, 20.6, 7, 6, 3.1, 4.9, 12), 0.6, 0.6, "z");
      line([[7, 19], [17, 16]], 1.6, 1.6, "6");
    });
    xf();
    if (k >= 22 && k < 46) {
      const a = k - 22;
      const burst = Math.max(0, a - 9);
      for (let n = 0; n < 7; n++) {
        const vx = 0.8 + (n % 3) * 0.3, vy = 3.6 - (n % 4) * 0.45;
        let x = 42 + n * 1.6 + vx * Math.min(a, 12) + burst * (n - 3) * 0.3;
        let y = 36 + (n % 3) * 3 - vy * a + 0.21 * a * a;
        y = Math.min(y, 56);
        x = Math.min(60, x);
        const r = Math.max(0, (n < 3 ? 5 : 3.4) - burst * 0.28);
        if (r > 1) part(() => ell(x, y, r, r * 0.9, "OPPWW"));
        if (a > 8) { px(x - 3 - burst * 0.3, y - 3, "P"); px(x + 2, y - 4 - (n % 3), "W"); }
      }
    }
    for (let n = 0; n < 6; n++) {
      const q = (t * 2 + n / 6) % 1;
      px([7, 24, 36, 50, 60, 45][n] + Math.sin(q * TAU) * 2, 5 + q * 30 + (n % 3) * 5, "J");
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
return garden_snow_scoop_16bit;
},
function(){
const potato_masher_16bit = (() => {
  const S = 70, DX = 0, DY = 1;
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
    const press = k < 8 ? (k / 8) * (k / 8) : k < 15 ? 1 : 1 - (k - 15) / 9;
    const dy = Math.round(press * 8);
    part(() => ell(34, 52, 29, 11, "FGHHI"));
    part(() => {
      ell(34, 48, 29, 8, "HIJ");
      ell(34, 48.5, 26, 6.4, "4");
    });
    line(arc(34, 56, 24, 5, 0.3, 2.84, 24), 0.8, 0.8, "J");
    part(() => {
      ell(16, 47, 7, 5, "mnoppq");
      ell(52, 47, 7, 5, "mnoppq");
      ell(34, 50 + press, 17 + press * 4, 5 - press * 1.2, "nopppq");
    });
    if (press < 0.6) part(() => {
      ell(27, 46 + dy * 0.6, 7, 6, "mnoppq");
      ell(40, 46 + dy * 0.6, 7.5, 6.5, "mnoppq");
      dot(25, 45 + dy * 0.6, "m"); dot(42, 47 + dy * 0.6, "m");
    });
    const hy = 37 + dy;
    part(() => {
      line([[29, hy - 3], [32, 25 + dy], [34, 21 + dy]], 1.5, 1.5, "N");
      line([[39, hy - 3], [36, 25 + dy], [34, 21 + dy]], 1.5, 1.5, "M");
      seg(28, hy - 3, 31, 25 + dy, 0.5, 0.5, "P");
    });
    part(() => {
      const w = [[15, hy - 4], [19, hy + 4], [25, hy - 4], [31, hy + 4], [37, hy - 4], [43, hy + 4], [49, hy - 4], [53, hy + 3]];
      line(w, 1.9, 1.9, "N");
      line(w.map(q => [q[0] - 0.5, q[1] - 0.7]), 0.6, 0.6, "P");
      line([[15, hy - 4], [53, hy - 4]], 1.2, 1.2, "O");
      line([[29, hy - 4], [39, hy - 4]], 2, 2, "M");
    });
    if (press > 0.45) {
      const s = (press - 0.45) / 0.55;
      [[19, -2], [25, 2], [31, -2], [37, 2], [43, -2], [49, 2]].forEach(([x, o]) => {
        part(() => {
          ell(x, hy + o - (o < 0 ? s * 1.5 : -s), 1.2 + s * 1.8, 1 + s * 2.2, "nopqq");
        });
      });
    }
    part(() => {
      rect(30, 20 + dy, 9, 4, cyl("LMNOPN", 30, 39));
      poly([[30, 6 + dy], [39, 6 + dy], [38, 20 + dy], [31, 20 + dy]], cyl("ghijih", 30, 39));
      ell(34.5, 7 + dy, 6, 4, "ghij3");
      rect(31, 16 + dy, 8, 2, "g");
      seg(32, 9 + dy, 33, 15 + dy, 0.5, 0.5, "3");
    });
    if (k >= 8 && k < 14) {
      const a = k - 8;
      for (const s of [-1, 1]) {
        for (let n = 0; n < 3; n++) px(34 + s * (21 + a * 1.2 + n), 40 - n * 4 - a, n ? "p" : "o");
        spark(34 + s * (20 + a), 43 - a * 2, 1, "o", "q");
      }
    }
    for (let n = 0; n < 3; n++) {
      const q = (t * 2 + n / 3) % 1;
      const x = [9, 58, 52][n] + Math.sin(q * 7) * 2, y = 40 - q * 22;
      for (let j = 0; j < 4; j++) if (q < 0.85) px(x + Math.sin(j * 1.6 + ph * 2), y - j, "O");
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
return potato_masher_16bit;
},
function(){
const netting_needle_16bit = (() => {
  // 漁網を繕う網針
  const S = 76, OX = 1, OY = 0, N = 48, TAU = Math.PI * 2;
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
    const node = (i, j) => [7 + i * 10 + (j % 2) * 5, 30 + j * 8];
    const torn = [];
    const mesh = [];
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const a = node(i, j);
        for (const dx of [-5, 5]) {
          const b = [a[0] + dx, a[1] + 8];
          if (b[0] < 6 || b[0] > 62 || a[0] > 62) continue;
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          if (Math.abs(mx - 33) < 11 && Math.abs(my - 46) < 9) torn.push([a, b]);
          else mesh.push([a, b]);
        }
      }
    }
    const done = Math.floor(((f + 12) % N) / N * (torn.length + 2));
    for (const [a, b] of mesh) seg(a[0], a[1], b[0], b[1], 0.9, 0.9, "kl");
    torn.forEach(([a, b], n) => {
      if (n < done) seg(a[0], a[1], b[0], b[1], 0.9, 0.9, "HI");
    });
    seg(6, 30, 62, 30, 1.8, 1.8, "ijkl");
    seg(6, 62, 62, 62, 1.5, 1.5, "ijk");
    for (let j = 1; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const a = node(i, j);
        if (a[0] <= 62 && !(Math.abs(a[0] - 33) < 8 && Math.abs(a[1] - 46) < 6)) rect(a[0] - 1, a[1] - 1, 3, 3, "j");
      }
    }
    torn.forEach(([a, b], n) => { if (n < done) rect(b[0] - 1, b[1] - 1, 3, 3, "G"); });
    const cur = torn[Math.min(done, torn.length - 1)];
    const dip = Math.round(2.5 * Math.sin(ph * 6));
    const tx = Math.round((cur[0][0] + cur[1][0]) / 2) + 1 - dip;
    const ty = Math.round((cur[0][1] + cur[1][1]) / 2) - 2 + dip;
    const ux = 0.68, uy = -0.73;
    const at = (l, w) => [tx + ux * l - uy * w, ty + uy * l + ux * w];
    line(...at(29, 0), cur[0][0], cur[0][1], "G");
    line(...at(29, 1), cur[0][0] + 1, cur[0][1], "I");
    part(() => {
      poly([at(0, 0), at(8, -5), at(30, -5), at(34, -3), at(28, 0), at(34, 3), at(30, 5), at(8, 5)], "jkllp");
      poly([at(5, 0), at(10, -2), at(16, 0), at(10, 2)], () => "h");
      seg(...at(7, 0), ...at(13, 0), 0.6, 0.6, "k");
      for (let l = 17; l <= 26; l += 3) {
        seg(...at(l, -5), ...at(l + 2, 5), 1.5, 1.5, "FGHIJ");
      }
    });
    if (done >= torn.length) {
      sparkle(22, 40, 2, "H", "W");
      sparkle(45, 52, 3, "H", "W");
    }
    sparkle(Math.round(at(10, -5)[0]) - 1, Math.round(at(10, -5)[1]) - 2, f % 24 < 8 ? 2 : 1, "o", "W");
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
return netting_needle_16bit;
},
function(){
const surveyor_16bit = (() => {
  // 測量士
  const S = 76, OX = 5, OY = 2, N = 48, TAU = Math.PI * 2;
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
    const bob = f % 24 < 12 ? 0 : 1;
    // 標尺
    rect(56, 8, 6, 55, (x, y) => (Math.floor((y - 8) / 7) % 2 ? (x < 59 ? "v" : "O") : (x < 59 ? "d" : "b")));
    for (let y = 11; y < 62; y += 4) rect(56, y, 3, 1, "K");
    const gy = 10 + (f % 24) * 2;
    sparkle(61, gy, f % 8 < 4 ? 3 : 2, "o", "W");
    // 三脚
    part(() => {
      seg(41, 34, 33, 61, 1.6, 1.4, "ijkl");
      seg(42, 34, 50, 61, 1.6, 1.4, "ijkl");
      seg(41, 34, 42, 59, 1.4, 1.2, "hij");
      rect(36, 32, 11, 4, "M");
      rect(37, 32, 9, 1, "O");
    });
    // 足
    part(() => {
      seg(17, 46, 14, 58, 3.6, 3, "FGH");
      seg(23, 46, 26, 58, 3.6, 3, "FGH");
      ell(14, 60, 5, 3, "hij");
      ell(28, 60, 5, 3, "hij");
    });
    // 胴体
    part(() => {
      poly([[14, 30 + bob], [26, 29 + bob], [29, 48], [13, 48]], "5678");
      rect(13, 37 + bob, 17, 2, "P", "5678");
      rect(13, 43, 17, 2, "P", "5678");
      rect(20, 30 + bob, 2, 17, "O", "5678");
    });
    // 頭
    part(() => {
      ell(22, 21 + bob, 9, 9, "2344");
      ell(14, 24 + bob, 2, 4, "hij");
      eye(27, 19 + bob, f % 48 > 30 && f % 48 < 34);
      rect(27, 26 + bob, 3, 1, "a");
      ell(24, 24 + bob, 2, 1.2, "x");
      ell(21, 14 + bob, 11, 7, "mnoop");
      rect(9, 17 + bob, 26, 2, "n");
      rect(10, 17 + bob, 18, 1, "o");
    });
    // 望遠器械
    part(() => {
      rect(36, 18, 11, 14, "o");
      rect(37, 19, 3, 12, "p");
      rect(44, 19, 3, 12, "n");
      rect(31, 20, 5, 5, "M");
      rect(31, 21, 5, 1, "O");
      rect(47, 19, 5, 8, "L");
      ell(51, 23, 2.4, 4.4, "GHIJ");
      ell(41.5, 28, 2.4, 2.4, "LMNP");
      rect(38, 16, 7, 2, "M");
    });
    // 手
    part(() => {
      seg(23, 34 + bob, 30, 39, 2.8, 2.4, "567");
      seg(30, 39, 37, 29, 2.3, 2, "567");
      ell(37, 29, 2.5, 2.5, "234");
    });
    const wave = Math.round(3 * Math.sin(ph * 4));
    part(() => {
      seg(16, 33 + bob, 8, 35, 3, 2.5, "5678");
      seg(8, 35, 7 + wave * 0.5, 24, 2.5, 2.2, "5678");
      ell(7 + wave, 20, 3.4, 3.8, "2344");
      rect(9 + wave, 19, 2, 2, "3");
    });
    if (f % 12 < 6) {
      glint(12, 12, "n"); glint(13, 13, "n"); glint(4, 13, "n"); glint(3, 14, "n");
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
return surveyor_16bit;
},
function(){
const ventriloquist_16bit = (() => {
  // 腹話術師と相棒人形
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
    const look = (f >= 16 && f < 32) ? 1 : 0;
    const talking = !(f >= 22 && f < 28);
    const jaw = talking ? [0, 2, 3, 1][Math.floor(f / 2) % 4] : 0;
    const tilt = Math.round(1.5 * Math.sin(ph * 2));
    // 椅子
    rect(12, 53, 24, 3, "j");
    seg(14, 56, 11, 62, 1.4, 1.4, "ijk");
    seg(34, 56, 37, 62, 1.4, 1.4, "ijk");
    // 芸人の胴
    part(() => {
      poly([[11, 30], [30, 30], [33, 53], [8, 53]], "QRRS");
      poly([[16, 30], [26, 30], [21, 41]], () => "v");
      seg(15, 31, 20, 43, 0.8, 0.8, "Q");
    });
    part(() => {
      poly([[15, 29], [21, 31], [15, 35]], "cde");
      poly([[27, 29], [21, 31], [27, 35]], "bcd");
      ell(21, 32, 2, 2, "de");
    });
    // ひざ
    part(() => {
      seg(16, 51, 40, 51, 4.5, 4, "0LM");
      seg(40, 51, 42, 60, 3.6, 3, "0LM");
      ell(44, 61, 5, 2.5, "hij");
    });
    // 芸人の頭
    part(() => {
      ell(21, 18, 11, 11, "2344");
      ell(10, 20, 2.2, 3, "23");
      ell(20, 11, 12, 6.5, "hijk");
      ell(12, 15, 4, 6, "hij");
      poly([[20, 8], [34, 13], [22, 14]], "ijk");
      if (look) {
        eye(22, 17, false); eye(29, 17, false);
      } else {
        eye(19, 17, f % 48 === 8 || f % 48 === 9); eye(26, 17, f % 48 === 8 || f % 48 === 9);
      }
      ell(17, 23, 2, 1.2, "x");
      ell(29, 23, 2, 1.2, "x");
      line(21, 24, 23, 25, "a"); line(23, 25, 26, 24, "a");
    });
    // 人形の体
    part(() => {
      poly([[39, 40], [52, 40], [55, 50], [36, 50]], "BCDE");
      seg(40, 48, 36, 54, 2.5, 2.2, "hij");
      seg(50, 48, 52, 56, 2.5, 2.2, "hij");
      ell(36, 56, 3.5, 2.5, "abc");
      ell(53, 58, 3.5, 2.5, "abc");
      rect(45, 41, 2, 8, "p");
      seg(52, 42, 58, 47, 2.2, 1.8, "BCD");
      ell(59, 49, 2.3, 2.3, "kll");
    });
    // 人形の頭
    const hx = 46 + tilt, hy = 27;
    part(() => {
      ell(hx, hy - 4, 11.5, 9, "5678");
      ell(hx, hy + 1, 9.5, 9, "klll8");
      ell(hx - 5, hy - 7, 6, 4, "678");
      ell(hx + 5, hy - 6, 5, 3.5, "567");
      const off = look ? -1 : 0;
      for (const ex of [hx - 4, hx + 4]) {
        ell(ex, hy - 1, 3, 3.2, "W");
        rect(ex - 1 + off, hy - 2, 2, 3, "K");
        put(ex - 1 + off, hy - 2, "W");
      }
      ell(hx - 6, hy + 3, 2, 1.5, "e");
      ell(hx + 6, hy + 3, 2, 1.5, "e");
      rect(hx, hy + 1, 1, 3, "j");
    });
    part(() => {
      rect(hx - 4, hy + 5 + jaw, 9, 4, "l");
      rect(hx - 3, hy + 9 + jaw, 7, 1, "k");
      rect(hx - 4, hy + 5 + jaw, 9, 1, "c");
    });
    if (jaw) rect(hx - 3, hy + 5, 7, jaw, "a");
    line(hx - 5, hy + 5, hx - 5, hy + 9, "j");
    line(hx + 5, hy + 5, hx + 5, hy + 9, "j");
    // 支える手
    part(() => {
      seg(28, 34, 34, 45, 3.2, 2.8, "QRS");
      seg(34, 45, 40, 44, 2.6, 2.4, "QRS");
      ell(41, 44, 3, 3, "234");
    });
    if (talking && f % 8 < 5) {
      glint(58, 30, "H"); glint(59, 29, "H"); glint(60, 33, "H"); glint(61, 33, "H"); glint(58, 36, "H"); glint(59, 37, "H");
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
return ventriloquist_16bit;
},
function(){
const samba_dancer_16bit = (() => {
  // 祝祭のサンバダンサー
  const S = 72, OX = 3, OY = 3, N = 48, TAU = Math.PI * 2;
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
    const hip = Math.round(3 * Math.sin(ph * 3));
    const hop = Math.abs(Math.cos(ph * 3)) > 0.7 ? 1 : 0;
    const ramps = ["abcde", "567 8", "mnop", "BCDE", "XYZJ", "GHIJ", "QRSV", "TUV", "abcde"];
    const top = 26 + hop;
    for (let i = 0; i < 9; i++) {
      const a = (-180 + 22.5 * i) * Math.PI / 180 + 0.09 * Math.sin(ph * 3 + i * 0.8);
      const len = i === 0 || i === 8 ? 24 : 20;
      const bx = 34 + Math.cos(a) * 9, by = top + Math.sin(a) * 8;
      const ex = 34 + Math.cos(a) * len, ey = top + Math.sin(a) * len;
      const r = ramps[i].replace(" ", "");
      part(() => {
        seg(bx, by, ex, ey, 2.2, 3.8, r);
        line(bx, by, ex, ey, r[r.length - 1]);
      });
      put(ex, ey, "W");
    }
    // 足
    const lift = hip > 1 ? 4 : 0, lift2 = hip < -1 ? 4 : 0;
    part(() => {
      seg(31 + hip, 47, 28, 54 - lift, 3.2, 2.4, "1234");
      seg(28, 54 - lift, 27 - lift / 2, 60 - lift, 2.4, 1.8, "1234");
      ell(26 - lift / 2, 61 - lift, 3.5, 2, "nop");
    });
    part(() => {
      seg(37 + hip, 47, 40, 54 - lift2, 3.2, 2.4, "1234");
      seg(40, 54 - lift2, 41 + lift2 / 2, 60 - lift2, 2.4, 1.8, "1234");
      ell(42 + lift2 / 2, 61 - lift2, 3.5, 2, "nop");
    });
    // 胴
    part(() => {
      poly([[28, 33 + hop], [41, 33 + hop], [37 + hip, 44], [31 + hip, 44]], "2344");
      ell(31, 36 + hop, 4, 3.2, "TUV");
      ell(38, 36 + hop, 4, 3.2, "TUV");
      put(31, 35 + hop, "W"); put(38, 35 + hop, "W");
      put(34 + hip, 41, "1");
    });
    part(() => {
      poly([[29 + hip, 43], [40 + hip, 43], [42 + hip, 48], [27 + hip, 48]], "mnop");
      for (let i = 0; i < 7; i++) {
        const x = 28 + i * 2 + hip, sway = Math.round(Math.sin(ph * 3 - 1 + i * 0.4) * 2);
        seg(x, 48, x + sway + (i - 3) * 0.6, 52 + (i % 2) * 2, 0.8, 0.8, i % 2 ? "U" : "o");
      }
      ell(34 + hip, 45, 2, 2, "cde");
    });
    // 腕
    const arm = Math.round(3 * Math.sin(ph * 3 + 1));
    part(() => {
      seg(29, 34 + hop, 19, 38 + arm * 0.5, 2.4, 2, "1234");
      seg(19, 38 + arm * 0.5, 12, 31 + arm, 2, 1.7, "1234");
      ell(12, 30 + arm, 2.3, 2.3, "234");
      rect(14, 32 + arm, 2, 3, "o");
    });
    part(() => {
      seg(40, 34 + hop, 50, 38 - arm * 0.5, 2.4, 2, "1234");
      seg(50, 38 - arm * 0.5, 57, 31 - arm, 2, 1.7, "1234");
      ell(57, 30 - arm, 2.3, 2.3, "234");
      rect(53, 32 - arm, 2, 3, "o");
    });
    // 頭
    part(() => {
      ell(34.5, 25 + hop, 9, 9, "hhij");
      ell(34.5, 26 + hop, 7, 7.5, "2344");
      ell(34.5, 19 + hop, 8, 3.5, "hij");
      eye(30, 24 + hop, f % 24 > 19);
      eye(37, 24 + hop, f % 24 > 19);
      ell(29, 29 + hop, 1.6, 1.1, "x");
      ell(40, 29 + hop, 1.6, 1.1, "x");
      rect(33, 29 + hop, 4, 1, "a"); rect(34, 30 + hop, 2, 1, "d");
      rect(28, 18 + hop, 14, 2, "o");
      ell(34.5, 17 + hop, 3, 3, "cde");
      put(34, 16 + hop, "W");
      put(26, 29 + hop, "p"); put(43, 29 + hop, "p");
    });
    const conf = ["U", "H", "o", "D", "S", "7"];
    for (let i = 0; i < 12; i++) {
      const x = 4 + (i * 23) % 60, y = 6 + ((i * 17 + f * (i % 2 ? 1 : 2) * 1.25) % 56);
      const col = conf[i % 6];
      glint(x + Math.round(Math.sin(ph * 2 + i)), y, col);
      glint(x + Math.round(Math.sin(ph * 2 + i)) + ((f + i) % 8 < 4 ? 1 : 0), y + 1, col);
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
return samba_dancer_16bit;
},
function(){
const voice_actor_16bit = (() => {
  // 収録中の声優
  const S = 72, OX = 2, OY = 3, N = 48, TAU = Math.PI * 2;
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
    const mouth = [1, 3, 4, 2, 1, 2, 4, 3][Math.floor(f / 3) % 8];
    const bob = Math.round(Math.sin(ph * 2));
    // 収録中の赤い灯
    const lit = f % 16 < 11;
    part(() => {
      rect(5, 7, 10, 7, "L");
      ell(10, 9, 4.2, 4.2, lit ? "cde" : "abb");
      rect(5, 11, 10, 3, "M");
    });
    if (lit) { glint(10, 3, "d"); glint(3, 9, "d"); glint(5, 4, "d"); glint(15, 4, "d"); glint(17, 9, "d"); put(9, 8, "W"); }
    // 吊りマイクの腕
    seg(62, 5, 50, 12, 1.2, 1.2, "LMNO");
    seg(50, 12, 53, 22, 1.2, 1.2, "LMNO");
    ell(50, 12, 2.2, 2.2, "MNOP");
    // 胴
    part(() => {
      poly([[14, 41 + bob], [36, 41 + bob], [43, 62], [8, 62]], "XYYZ");
      ell(25, 41 + bob, 6, 2.5, "XY");
    });
    // 頭
    part(() => {
      ell(25, 27 + bob, 13, 13, "2344");
      ell(23, 19 + bob, 14, 8, "hijk");
      ell(13, 27 + bob, 5, 10, "hij");
      poly([[25, 14 + bob], [40, 23 + bob], [28, 22 + bob]], "ijk");
      eye(27, 25 + bob, mouth === 4);
      eye(34, 25 + bob, mouth === 4);
      line(26, 22 + bob, 29, 21 + bob - (mouth > 2 ? 1 : 0), "h");
      line(33, 21 + bob - (mouth > 2 ? 1 : 0), 36, 22 + bob, "h");
      ell(27, 32 + bob, 2.4, 1.4, "x");
      ell(32.5, 34 + bob, 2.6, 0.6 + mouth * 0.7, "a");
      if (mouth > 2) rect(31, 35 + bob, 3, 1, "e");
    });
    // ヘッドホン
    part(() => {
      for (let a = 180; a <= 330; a += 6) {
        const r = a * Math.PI / 180;
        ell(23 + Math.cos(r) * 14.5, 27 + bob + Math.sin(r) * 15, 2.2, 2.2, "LMN");
      }
      ell(14, 29 + bob, 6, 8, "abcde");
      ell(14, 29 + bob, 2.8, 4.5, "LMN");
    });
    // マイクと風防
    part(() => {
      rect(50, 22, 7, 14, "M");
      ell(53.5, 25, 4, 5, "MNOP");
      rect(51, 28, 6, 1, "n");
      for (let y = 22; y < 28; y += 2) rect(50, y, 8, 1, "L", "MNOP");
    });
    part(() => {
      shape(38, 23, 52, 39, (x, y) => {
        const d = Math.hypot(x - 45, y - 31);
        if (d > 7.5) return null;
        if (d > 5.6) return x + y < 76 ? "O" : "M";
        return (x + y) % 2 ? "0" : "L";
      });
      seg(48, 37, 56, 40, 1, 1, "MN");
      seg(56, 40, 56, 34, 1, 1, "MN");
    });
    // 台本と手
    const tip = Math.round(Math.sin(ph * 2 + 1));
    part(() => {
      poly([[16, 46 + tip], [38, 44 + tip], [40, 61], [18, 62]], "uvvW");
      for (let y = 50; y < 60; y += 3) line(21, y + tip, 35 - (y % 2) * 4, y - 1 + tip, "N");
      rect(21, 47 + tip, 7, 1, "c");
    });
    part(() => {
      seg(11, 49, 14, 56, 3.2, 2.8, "XYZ");
      ell(17, 55 + tip, 3.2, 3.2, "234");
      seg(42, 52, 41, 58, 3.2, 2.8, "XYZ");
      ell(39, 53 + tip, 3.2, 3.2, "234");
    });
    const w = Math.floor(f / 4) % 3;
    for (let k = 0; k <= w; k++) {
      const x = 48 + k * 5;
      glint(x, 45 - k, "H"); glint(x + 1, 46 - k, "H"); glint(x + 1, 47, "H"); glint(x + 1, 48 + k, "H"); glint(x, 49 + k, "H");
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
return voice_actor_16bit;
}
]);
