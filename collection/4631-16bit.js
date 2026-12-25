window.pixelBatch("4631-16bit",[
function(){
const ibex_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const u = t % 24;
    const hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 4) : 0;
    const nod = Math.round(Math.sin(ph * 2) * 1.5);
    part(() => {
      poly([[7, 61], [12, 55], [17, 53], [22, 50], [30, 52], [38, 49], [43, 51], [50, 50], [55, 55], [60, 61]], "2");
      poly([[7, 61], [12, 55], [17, 53], [22, 50], [30, 52], [28, 61]], "3");
      poly([[38, 49], [43, 51], [50, 50], [46, 57], [34, 61], [36, 55]], "3");
      poly([[22, 50], [30, 52], [38, 49], [36, 54], [26, 55]], "4");
      seg(17, 54, 14, 61, 0.5, 0.5, "1"); seg(30, 53, 33, 61, 0.5, 0.5, "1"); seg(50, 51, 52, 61, 0.5, 0.5, "1");
    });
    const y = -hop;
    const horn = (dx, dy, back) => {
      part(() => {
        const p0 = [46 + dx, 21 + y + dy], p1 = [41 + dx - nod, 5 + y + dy], p2 = [18 + dx - nod, 15 + y + dy + nod];
        curve(p0, p1, p2, 3.6, 1, back ? "Z" : "Y");
        for (let k = 1; k < 8; k++) {
          const s = k / 9, q = 1 - s;
          const px = q * q * p0[0] + 2 * q * s * p1[0] + s * s * p2[0];
          const py = q * q * p0[1] + 2 * q * s * p1[1] + s * s * p2[1];
          ell(px, py - 1.5, 2.6 - s * 1.4, 2.4 - s * 1.2, back ? "stZ" : "tZYw");
        }
      });
    };
    const leg = (x, hy, fx, fy, col, lo) => {
      part(() => {
        const kx = (x + fx) / 2 + 1, ky = (hy + fy) / 2 + 1;
        seg(x, hy, kx, ky, 3, 2, col);
        seg(kx, ky, fx, fy - 2, 2, 1.6, lo);
        rect(Math.round(fx) - 2, Math.round(fy) - 2, 5, 3, "r");
        dot(fx - 1, fy - 2, "s");
      });
    };
    horn(4, 1, true);
    const tuck = hop > 1 ? 3 : 0;
    leg(22, 37 + y, 24 + tuck, 52 + y - tuck, "s", "r");
    leg(40, 39 + y, 43 - tuck, 51 + y - tuck, "s", "r");
    part(() => {
      seg(16, 31 + y, 13, 26 + y - (u < 12 ? 1 : 0), 2.4, 1, "s");
      ell(29, 36 + y, 15, 10, "rstuv");
      ell(38, 34 + y, 10, 10.5, "stuv");
      ell(30, 43 + y, 10, 3, "ZY", "rstuv");
    });
    leg(18, 38 + y, 17 + tuck, 53 + y - tuck, "t", "s");
    leg(37, 40 + y, 36 - tuck, 52 + y - tuck, "t", "s");
    part(() => {
      poly([[36, 29 + y], [45, 20 + y], [52, 25 + y], [48, 38 + y], [40, 40 + y]], lx => lx < 46 ? "u" : "t");
      ell(49, 25 + y, 7.5, 6.5, "stuv");
      ell(55, 29 + y, 6, 4.2, "tuv");
      ell(57, 30 + y, 3.4, 2.6, "ZYw");
    });
    dot(59, 29 + y, "r"); dot(56, 32 + y, "s"); dot(57, 32 + y, "s");
    part(() => { poly([[52, 32 + y], [56, 33 + y], [53, 39 + y + nod]], "s"); });
    part(() => { seg(44, 22 + y, 39, 25 + y, 2, 0.8, "u"); dot(42, 23 + y, "y"); });
    horn(0, 0, false);
    if (t % 24 === 20 || t % 24 === 21) rect(50, 25 + y, 3, 1, "k");
    else { rect(50, 23 + y, 3, 3, "p"); rect(51, 23 + y, 2, 3, "k"); dot(51, 23 + y, "W"); }
    if (u >= 11 && u < 17) {
      for (const [x, s] of [[13, -1], [27, 1], [47, 1]]) {
        glint(x + s * (u - 11), 52 - (u - 11) / 2, "Y"); glint(x + s * (u - 10), 53, "Z");
      }
    }
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return ibex_16bit;
},
function(){
const jiangshi_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const u = t % 24;
    const air = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
    const y = -Math.round(air * 4);
    const squash = u >= 17 && u < 20 ? 2 : u >= 20 && u < 22 ? 1 : 0;
    const by = y + squash;
    for (let x = -14 + Math.round(air * 5); x <= 14 - Math.round(air * 5); x++) {
      dot(30 + x, 62, "S"); if (Math.abs(x) < 10 - air * 5) dot(30 + x, 61, "S");
    }
    const arm = (dx, dy, ramp, dark) => {
      part(() => {
        poly([[32 + dx, 36 + by + dy], [50 + dx, 37 + by + dy], [51 + dx, 46 + by + dy], [44 + dx, 45 + by + dy], [33 + dx, 44 + by + dy]], (lx, ly) => ly < 39 + by + dy ? ramp[2] : ly < 43 + by + dy ? ramp[1] : ramp[0]);
        rect(48 + dx, 37 + by + dy, 3, 9, dark ? "n" : "p");
      });
      part(() => {
        ell(54 + dx, 40 + by + dy, 3.5, 3, "3467");
        for (let k = 0; k < 3; k++) seg(54 + dx + k * 2, 41 + by + dy, 55 + dx + k * 2, 45 + by + dy + (air > 0.5 ? -1 : 0), 0.9, 0.5, k < 2 ? "4" : "3");
      });
    };
    arm(3, -5, "HHI", true);
    part(() => {
      for (const x of [22, 34]) {
        rect(x, 55 + y, 7, 6, "1"); rect(x, 59 + y, 10, 3, "1"); rect(x, 61 + y, 10, 1, "4"); rect(x + 1, 55 + y, 1, 4, "2");
      }
    });
    part(() => {
      poly([[22, 35 + by], [39, 35 + by], [43, 57 + y], [17, 57 + y]], lx => lx < 24 ? "J" : lx < 36 ? "I" : "H");
      poly([[24, 45 + by], [36, 45 + by], [38, 57 + y], [22, 57 + y]], "T");
      rect(17, 54 + y, 27, 1, "p");
      for (let x = 18; x < 43; x += 4) { rect(x, 55 + y, 2, 2, "L"); dot(x + 2, 56 + y, "c"); }
      rect(20, 44 + by, 21, 3, "c"); rect(20, 44 + by, 21, 1, "e");
      ell(30, 40.5 + by, 4, 3.5, "nopq");
      rect(29, 40 + by, 3, 2, "c");
      seg(23, 35 + by, 30, 37 + by, 1.2, 1.2, "p"); seg(38, 35 + by, 30, 37 + by, 1.2, 1.2, "o");
    });
    part(() => {
      ell(30, 26 + by, 11.5, 10.5, "34667");
      ell(19, 27 + by, 2.2, 3, "346");
    });
    for (const x of [23, 34]) {
      rect(x, 24 + by, 5, 4, "S"); rect(x + 1, 25 + by, 3, 2, "p"); dot(x + 2, 25 + by, "c");
      seg(x - 1, 22 + by + (x < 30 ? -1 : 1), x + 4, 22 + by + (x < 30 ? 1 : -1), 0.5, 0.5, "1");
    }
    ell(22, 30 + by, 2, 1.2, "Q"); ell(39, 30 + by, 2, 1.2, "Q");
    rect(27, 31 + by, 7, 2, "a"); dot(28, 32 + by, "W"); dot(32, 32 + by, "W"); dot(28, 33 + by, "W"); dot(32, 33 + by, "W");
    part(() => { ell(30, 15.5 + by, 10, 5.5, "kS1TU"); });
    part(() => {
      poly([[15, 16 + by], [20, 13 + by], [40, 13 + by], [45, 16 + by], [42, 20 + by], [18, 20 + by]], (lx, ly) => ly < 16 + by ? "2" : "1");
      rect(18, 17 + by, 25, 1, "c"); rect(19, 18 + by, 23, 1, "b");
    });
    part(() => { ell(30, 10 + by, 2.6, 2.6, "abcde"); });
    const flap = Math.round(air * 4 + Math.sin(ph * 4));
    part(() => {
      poly([[28, 17 + by], [34, 17 + by], [34 + flap, 29 + by - flap / 2], [28 + flap, 29 + by - flap / 2]], lx => lx < 29 + flap / 2 ? "q" : "p");
      seg(31, 20 + by, 31 + flap / 2, 24 + by, 0.6, 0.6, "c");
      rect(29, 18 + by, 5, 1, "c");
    });
    arm(0, 0, "IIJ", false);
    if (u >= 16 && u < 21) {
      for (const s of [-1, 1]) {
        const d = 14 + (u - 16) * 1.5;
        glint(30 + s * d, 61, "4"); glint(30 + s * (d + 2), 59, "5"); glint(30 + s * (d - 1), 57, "4");
      }
    }
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return jiangshi_16bit;
},
function(){
const animal_onesie_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const wag = Math.sin(ph * 2);
    const bob = Math.round(Math.max(0, Math.sin(ph * 4)) * 1);
    const spike = (x, y, a, r) => {
      part(() => {
        const c = Math.cos(a), s = Math.sin(a);
        poly([[x - s * r, y + c * r], [x + c * r * 1.7, y + s * r * 1.7], [x + s * r, y - c * r]], (lx, ly) => ly - y < (lx - x) * 0.3 ? "p" : "o");
      });
    };
    spike(45, 14 - bob, -0.6, 3.5); spike(48, 22 - bob, 0, 3.5);
    const tx = 57 + wag * 3, ty = 43 - wag * 5;
    spike(48, 47, -1.3 - wag * 0.2, 3); spike(53, 46 - wag * 2, -1.1 - wag * 0.3, 2.8);
    part(() => {
      curve([40, 50], [52, 56], [tx, ty], 6.5, 1.8, (lx, ly) => ly < 50 - wag * 2 ? "F" : "E");
    });
    part(() => {
      seg(20, 36, 9, 46 + bob, 5.5, 4.5, "F");
      ell(9, 47 + bob, 4.5, 4, "DEFG");
      seg(41, 36, 51, 44 - bob, 5.5, 4.5, "E");
      ell(51, 45 - bob, 4.5, 4, "DEFG");
    });
    part(() => {
      seg(24, 46, 21, 57, 7, 5.5, "F"); seg(38, 46, 41, 57, 7, 5.5, "E");
      ell(30.5, 42, 13.5, 14, "DEEFFG");
    });
    for (const x of [20, 41]) {
      part(() => { ell(x, 57.5, 7.5, 4.5, "DEFG"); });
      for (let k = -1; k <= 1; k++) rect(x + k * 4 - 1, 59, 2, 2, "w");
    }
    part(() => { ell(30.5, 45, 8, 10, "ZYBw"); });
    for (let y = 41; y < 54; y += 4) rect(25, y, 12, 1, "Z", "ZYBw");
    seg(30.5, 34, 30.5, 40, 0.6, 0.6, "D");
    dot(30, 40, "p"); dot(31, 40, "o"); dot(30, 41, "o");
    for (const [x, f] of [[17, -1], [44, 1]]) {
      part(() => { ell(x, 11 - bob, 6, 6, "DEFG"); ell(x, 11 - bob, 3, 3, "PQR"); });
    }
    spike(30.5, 10 - bob, -Math.PI / 2, 3.5); spike(24, 11 - bob, -1.95, 2.6); spike(37, 11 - bob, -1.19, 2.6);
    part(() => { ell(30.5, 22 - bob, 16.5, 14, "DEEFFG"); });
    part(() => { ell(30.5, 26 - bob, 10.5, 8.5, "ZYB"); ell(30.5, 27 - bob, 8.5, 7, "STT"); });
    for (let k = 0; k < 4; k++) {
      const x = 24 + k * 4.4, y = 19.5 - bob + (k === 0 || k === 3 ? 1.5 : 0);
      poly([[x - 1.5, y], [x + 1.5, y], [x, y + 3.5]], "W");
    }
    for (const x of [22, 36]) {
      rect(x, 11 - bob, 4, 5, "w"); rect(x + 1, 12 - bob, 3, 4, "k"); dot(x + 1, 12 - bob, "W");
    }
    dot(29, 16 - bob, "C"); dot(32, 16 - bob, "C");
    seg(27, 34 - bob, 25, 40, 0.6, 0.6, "B"); seg(34, 34 - bob, 36, 40, 0.6, 0.6, "B");
    ell(25, 41, 1.6, 1.6, "Bw"); ell(36, 41, 1.6, 1.6, "Bw");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return animal_onesie_16bit;
},
function(){
const galette_des_rois_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const out = Math.round((0.5 - 0.5 * Math.cos(ph + 2.2)) * 9);
    const cx = 31, cy = 34, RX = 26, RY = 15, TH = 9;
    const A0 = 0.35, A1 = 1.35;
    const norm = (x, y) => Math.hypot((x - cx) / RX, (y - cy) / RY);
    const inCut = (x, y) => { const a = Math.atan2((y - cy) / RY, (x - cx) / RX); return a > A0 && a < A1; };
    function pie(dx, dy, slice) {
      const has = (x, y) => norm(x, y) <= 1 && inCut(x, y) === slice;
      part(() => {
        shape(cx - RX + dx, cy - RY + dy, cx + RX + dx, cy + RY + TH + dy, (lx, ly) => {
          const x = lx - dx, y = ly - dy;
          if (has(x, y)) {
            const r = norm(x, y), a = Math.atan2((y - cy) / RY, (x - cx) / RX);
            if (r > 0.84) return Math.sin(a * 20) > 0.2 ? "h" : (x + y * 2 < cx + cy * 2 ? "o" : "g");
            if (((x - cx + 14) ** 2 / 60 + (y - cy + 4) ** 2 / 9) < 1) return "j";
            const leaf = Math.sin(a * 9 + r * 7);
            return leaf > 0.75 ? "g" : leaf > 0.4 ? "j" : x + y < cx + cy - 8 ? "i" : "h";
          }
          for (let k = 1; k <= TH; k++) {
            if (has(x, y - k)) {
              if (!slice && inCut(x, y - k)) return null;
              const layer = k < 3 ? "g" : k === 3 ? "j" : k < 6 ? "o" : k === 6 ? "g" : k < 9 ? "o" : "f";
              return x > cx + 14 && k < 9 ? "g" : layer;
            }
          }
          return null;
        });
      });
    }
    function face(a, dx, dy) {
      const ex = cx + Math.cos(a) * RX + dx, ey = cy + Math.sin(a) * RY + dy;
      poly([[cx + dx, cy + dy], [ex, ey], [ex, ey + TH], [cx + dx, cy + dy + TH]], (lx, ly) => {
        const s = (lx - cx - dx) / (ex - cx - dx || 1);
        const k = ly - (cy + dy + (ey - cy - dy) * s);
        return k < 2 ? "o" : k < 7 ? (Math.sin(lx * 2 + ly) > 0.5 ? "p" : "q") : "n";
      });
    }
    pie(0, 0, false);
    part(() => { face(A0, 0, 0); });
    const fx = 38, fy = 40;
    if (out > 1) {
      part(() => {
        ell(fx, fy + 6, 3.5, 4, "IJL");
        ell(fx, fy + 1, 2.8, 2.8, "zABw");
        poly([[fx - 3, fy], [fx, fy - 4], [fx + 3, fy]], "c");
        dot(fx - 1, fy + 1, "k"); dot(fx + 1, fy + 1, "k"); rect(fx - 1, fy + 6, 3, 1, "p");
      });
      if (out > 4 && t % 8 < 5) sparkle(fx + 4, fy - 2, t % 8 < 2 ? 1 : 3, "p");
    }
    const dx = Math.round(out * 0.75), dy = Math.round(out * 0.85);
    part(() => { face(A1, dx, dy); });
    pie(dx, dy, true);
    part(() => {
      poly([[20, 33], [18, 16], [25, 23], [30, 11], [35, 23], [43, 15], [41, 33], [30, 36]], lx => lx < 25 ? "p" : lx < 36 ? "o" : "n");
      curve([20, 30], [30, 36], [41, 30], 1.6, 1.6, "q");
      curve([20, 32], [30, 38], [41, 32], 0.8, 0.8, "n");
      seg(22, 21, 23, 29, 0.6, 0.6, "q"); seg(30, 16, 29, 25, 0.7, 0.7, "q");
      ell(30, 30, 2.4, 2.4, "bcde"); ell(23, 29, 1.6, 1.6, "IJL"); ell(37, 29, 1.6, 1.6, "DEF");
    });
    for (const [x, y] of [[18, 15], [30, 10], [43, 14]]) part(() => { ell(x, y, 2.2, 2.2, "nopq"); });
    if (t % 16 < 6) sparkle(24, 16, t % 16 < 3 ? 2 : 1, "q");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return galette_des_rois_16bit;
},
function(){
const snake_charmer_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const sw = Math.sin(ph), sw2 = Math.sin(ph * 2);
    part(() => { ell(24, 57, 17, 5.5, "STTU"); rect(10, 57, 28, 1, "p", "STU"); });
    part(() => {
      ell(20, 45, 9, 10, "ghij");
      rect(12, 50, 17, 3, "c"); rect(12, 50, 17, 1, "e");
      seg(20, 37, 20, 48, 0.6, 0.6, "q");
    });
    part(() => {
      seg(13, 54, 28, 57, 4, 4, "Y"); seg(29, 53, 15, 58, 4, 4, "w");
      ell(30, 55, 3.5, 2.5, "xyz"); ell(11, 57, 3.5, 2.5, "xyz");
    });
    part(() => {
      ell(20, 29, 8, 8.5, "xyzzA");
      poly([[14, 31], [27, 31], [25, 39], [21, 42], [16, 38]], lx => lx < 19 ? "3" : "4");
    });
    rect(17, 27, 3, 1, "r"); rect(23, 27, 3, 1, "r");
    rect(18, 29, 2, 2, "k"); rect(24, 29, 2, 2, "k");
    seg(22, 30, 23, 33, 0.8, 0.8, "y");
    seg(18, 34, 27, 34, 0.7, 0.7, "4");
    const puff = t % 12 < 6 ? 1 : 0;
    ell(16.5, 33, 2 + puff * 0.6, 2, "Q");
    part(() => {
      ell(19.5, 20, 11, 7.5, "abcde");
      curve([10, 22], [19, 13], [30, 19], 0.6, 0.6, "b");
      curve([10, 19], [21, 25], [29, 16], 0.6, 0.6, "e");
      rect(11, 23, 18, 2, "b");
    });
    part(() => { ell(22, 19, 2.6, 2.8, "nopq"); });
    part(() => { curve([23, 16], [23 + sw2, 8], [28 + sw2, 8], 2, 0.6, "w"); });
    part(() => {
      seg(25, 35, 40, 43, 1.3, 1.3, "u");
      ell(29, 37, 3.4, 3.4, "stuv");
      ell(41, 44, 3.2, 3.2, "rstuv");
      for (let k = 0; k < 4; k++) dot(33 + k * 2, 39 + k, "r");
    });
    part(() => {
      seg(13, 40, 24, 43, 3.6, 2.8, "h"); seg(24, 43, 33, 40, 2.8, 2.2, "i");
      ell(34, 40, 2.8, 2.6, "yzA");
    });
    const hx = 47 + sw * 6, hy = 19 + Math.cos(ph * 2) * 2;
    part(() => {
      let px = 49, py = 49;
      for (let k = 1; k <= 14; k++) {
        const s = k / 14;
        const x = 49 + (hx - 49) * s * s + Math.sin(s * Math.PI * 2 - ph * 2) * 4 * (1 - s * 0.5);
        const y = 49 + (hy - 49) * s;
        seg(px, py, x, y, 3.2, 3, k % 3 === 0 ? "D" : "E");
        seg(px + 1, py, x + 1, y, 0.9, 0.9, "q");
        px = x; py = y;
      }
      ell(hx, hy + 3, 6.5, 6, "DEFF");
      ell(hx, hy + 4, 3, 4, "opq");
      ell(hx, hy - 2, 4.6, 4, "EFFG");
      rect(Math.round(hx) - 3, Math.round(hy) - 3, 2, 2, "k"); rect(Math.round(hx) + 2, Math.round(hy) - 3, 2, 2, "k");
      dot(hx - 3, hy - 3, "p"); dot(hx + 2, hy - 3, "p");
    });
    if (t % 12 < 5) {
      const x = Math.round(hx), y = Math.round(hy);
      glint(x, y + 1, "d"); glint(x, y + 2, "d"); glint(x - 1, y + 3, "c"); glint(x + 1, y + 3, "c");
    }
    part(() => {
      poly([[38, 47], [61, 47], [58, 61], [41, 61]], (lx, ly) => {
        const w = (Math.floor(lx / 3) + Math.floor(ly / 3)) % 2;
        return lx > 55 ? (w ? "s" : "t") : w ? "u" : "v";
      });
      ell(49.5, 47, 12, 3, "stuv"); ell(49.5, 47, 9, 1.8, "r");
      rect(40, 53, 20, 2, "t");
    });
    part(() => { seg(49, 47, 49 + Math.sin(-ph * 2) * 1.5, 43, 3, 3, "E"); seg(50, 47, 50, 43, 0.8, 0.8, "q"); });
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      const x = 36 + u * 6 - i * 3 + Math.sin(u * 9) * 2, y = 30 - u * 22;
      part(() => { ell(x, y, 2, 1.6, i ? "P" : "J"); seg(x + 1.5, y, x + 1.5, y - 5, 0.5, 0.5, i ? "P" : "J"); seg(x + 1.5, y - 5, x + 3.5, y - 3, 0.5, 0.5, i ? "P" : "J"); });
    }
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return snake_charmer_16bit;
},
function(){
const dry_ice_fog_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    part(() => {
      ell(34, 42, 20, 19, "3455");
      rect(22, 20, 25, 10, "4");
    });
    ell(34, 42, 17.5, 16.5, "JLLM");
    rect(24, 22, 21, 8, "M");
    shape(16, 24, 52, 33, () => "M", "JL");
    for (let x = 18; x <= 50; x++) dot(x, 33 + Math.round(Math.sin(x * 0.5 + ph * 4)), "W");
    part(() => {
      poly([[25, 50], [30, 45], [37, 47], [42, 45], [45, 53], [39, 58], [29, 57]], (lx, ly) => lx + ly < 80 ? "8" : lx + ly < 90 ? "5" : "4");
      seg(30, 46, 33, 52, 0.4, 0.4, "4"); seg(33, 52, 40, 54, 0.4, 0.4, "4");
    });
    for (let i = 0; i < 9; i++) {
      const u = ((t * 2 + i * 11) % 48) / 48;
      const x = 34 + ((i * 7) % 17) - 8 + Math.sin(u * 8 + i) * 2, y = 52 - u * 22;
      const r = i % 3 === 0 ? 2.4 : 1.5;
      ell(x, y, r, r, "W"); ell(x + 0.4, y + 0.4, r - 0.9, r - 0.9, "L"); dot(x - 1, y - 1, "W");
    }
    seg(19, 37, 18, 46, 0.7, 0.7, "W"); seg(20, 50, 23, 54, 0.7, 0.7, "W");
    part(() => { ell(34, 61, 12, 2.6, "2345"); });
    part(() => { rect(19, 20, 31, 4, "5"); rect(19, 20, 31, 1, "8"); rect(19, 23, 31, 1, "3"); });
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (9 + Math.min(1, u * 2.2) * 9 + u * u * 5);
      const y = 17 + Math.max(0, u - 0.12) * 50;
      const r = 5.8 - u * 2.4;
      ell(x, y, r + 1, r * 0.8, "6678");
      ell(x - side * 4, y - 2 + u * 3, r * 0.7, r * 0.6, "678");
    }
    for (const [dx, dy, r, off] of [[-9, 0, 6, 0], [9, 0, 6, 2], [-3, -3, 7.5, 4], [5, -2, 6.5, 1], [0, 1, 7, 3]]) {
      const w = Math.sin(ph * 2 + off);
      ell(34 + dx + w, 18 + dy - w * 1.2, r + w * 0.6, r * 0.75 + w * 0.5, "6788");
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      const r = 4.5 * (1 - u) + 0.8;
      ell(29 + i * 6 + Math.sin(u * 6 + i) * 3, 13 - u * 6, r, r * 0.8, "678");
    }
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return dry_ice_fog_16bit;
},
function(){
const dental_braces_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const open = Math.round(1.5 - 1.5 * Math.cos(ph * 2));
    const curveY = x => Math.round((x - 33.5) * (x - 33.5) / 90);
    const xs = [7, 14, 21, 28, 35, 42, 49, 56];
    const bands = ["P", "L", "F", "p", "V", "i", "d", "L"];
    const spots = [];
    function jaw(upper) {
      const off = upper ? -Math.floor(open / 2) : Math.ceil(open / 2);
      part(() => {
        for (let x = 5; x <= 62; x++) {
          const c = 8 - curveY(x);
          if (upper) {
            const top = 9 + Math.round((x - 33.5) * (x - 33.5) / 80) + off;
            const bot = 23 + off - Math.round(c * 0.2);
            for (let y = top; y <= bot; y++) dot(x, y, y < top + 2 ? "Q" : y > bot - 3 ? "O" : "P");
          } else {
            const bot = 59 - Math.round((x - 33.5) * (x - 33.5) / 80) + off;
            const top = 46 + off + Math.round(c * 0.2);
            for (let y = top; y <= bot; y++) dot(x, y, y < top + 3 ? "O" : y > bot - 3 ? "N" : "P");
          }
        }
      });
      xs.forEach((x, i) => {
        const big = i === 3 || i === 4;
        const h = upper ? (big ? 15 : i === 0 || i === 7 ? 10 : 13) : (big ? 12 : i === 0 || i === 7 ? 10 : 11);
        const dy = Math.round((x + 2.5 - 33.5) * (x + 2.5 - 33.5) / 220);
        const y = upper ? 19 + off - dy : 50 + off - h + dy;
        part(() => {
          rect(x, y + 1, 6, h - 2, "w"); rect(x + 1, y, 4, h, "w");
          rect(x + 1, y + 1, 1, h - 3, "W"); rect(x + 5, y + 1, 1, h - 2, "Y");
          rect(x + 1, upper ? y + h - 1 : y, 4, 1, "Y");
        }, "x");
        spots.push([x + 3, y + Math.floor(h / 2), upper, i]);
      });
    }
    jaw(true);
    jaw(false);
    for (const upper of [true, false]) {
      const row = spots.filter(s => s[2] === upper);
      for (let k = 0; k < row.length - 1; k++) seg(row[k][0], row[k][1], row[k + 1][0], row[k + 1][1], 0.6, 0.6, "2");
      seg(row[0][0] - 3, row[0][1], row[0][0], row[0][1], 0.6, 0.6, "2");
      seg(row[7][0], row[7][1], row[7][0] + 2, row[7][1], 0.6, 0.6, "2");
      row.forEach(([x, y, u, i]) => {
        part(() => {
          const band = bands[(i + (u ? 0 : 3)) % 8];
          rect(x - 2, y - 2, 5, 5, band);
          rect(x - 1, y - 1, 3, 3, "4"); dot(x - 1, y - 1, "W"); dot(x + 1, y + 1, "3"); dot(x, y, "2");
        }, "1");
      });
    }
    const idx = Math.floor(t / 3) % 16;
    const s = spots[idx < 8 ? idx : 23 - idx];
    sparkle(s[0] - 1, s[1] - 1, t % 3 === 1 ? 4 : 2, "M");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return dental_braces_16bit;
},
function(){
const ram_curl_horns_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const hl = (t % 24) / 24;
    function horn(side) {
      const M = x => side < 0 ? x : 67 - x;
      const N_ = 40;
      const at = s => {
        const a = (-30 - s * 500) * Math.PI / 180;
        const r = 13.5 * (1 - s * 0.72);
        return [M(20.9 + Math.cos(a) * r - s * 0.5), 35 + Math.sin(a) * r * 1.05 + s * 2, 6.5 * (1 - s) + 1.3];
      };
      const paintRange = (i0, i1) => {
        part(() => {
          for (let i = i0; i >= i1; i--) {
            const s = i / N_, [x, y, r] = at(s);
            const glow = Math.abs(s - hl) < 0.07;
            ell(x, y, r, r, glow ? "YBwWW" : "tZYBw");
          }
          for (let i = i1 + 2; i <= i0; i += 3) {
            const s = i / N_, [x, y, r] = at(s), [x2, y2] = at(s + 0.02);
            let nx = -(y2 - y), ny = x2 - x;
            const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
            const lit = Math.abs(s - hl) < 0.09;
            curve([x - nx * r * 0.95, y - ny * r * 0.95], [x + (x2 - x) * 2.5, y + (y2 - y) * 2.5], [x + nx * r * 0.95, y + ny * r * 0.95], 0.45, 0.45, lit ? "p" : "u");
          }
        });
      };
      paintRange(40, 27);
      paintRange(27, 14);
      paintRange(14, 0);
      const [gx, gy] = at(hl);
      if (t % 6 < 4) sparkle(gx, gy, 2, "p", "q");
    }
    part(() => {
      poly([[26, 24], [41, 24], [44, 34], [39, 50], [28, 50], [23, 34]], (lx, ly) => ly > 42 ? "s" : lx < 31 ? "u" : lx > 38 ? "s" : "t");
      for (let y = 36; y < 49; y += 4) curve([30, y], [33.5, y + 2], [37, y], 0.4, 0.4, "s");
    });
    horn(-1);
    horn(1);
    part(() => {
      for (const [x, y, r] of [[28, 27, 5], [39, 27, 5], [33.5, 24, 6], [33.5, 30, 5]]) ell(x, y, r, r - 0.5, "Z" + "YBwW");
      for (const [x, y] of [[29, 26], [35, 23], [38, 29], [32, 30]]) { dot(x, y, "Z"); dot(x + 1, y - 1, "Z"); }
    });
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return ram_curl_horns_16bit;
},
function(){
const paper_sumo_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const beat = t % 8;
    const tap = beat < 2 ? 1 : 0;
    const shake = t % 4 < 2 ? 1 : 0;
    const push = Math.round(Math.sin(ph) * 3);
    part(() => {
      poly([[10, 37 + tap], [58, 37 + tap], [63, 50 + tap], [5, 50 + tap]], (lx, ly) => ly < 39 + tap ? "v" : "u");
      rect(5, 50 + tap, 59, 11, "t"); rect(5, 50 + tap, 59, 2, "u"); rect(5, 58 + tap, 59, 3, "s");
      for (let x = 10; x < 60; x += 9) seg(x, 53 + tap, x + 3, 57 + tap, 0.5, 0.5, "s");
    });
    part(() => {
      ell(34, 44 + tap, 23, 5.6, "Y");
      ell(34, 44 + tap, 21, 4.6, "Z");
      ell(34, 43.6 + tap, 19, 3.8, "v");
      rect(29, 42 + tap, 1, 4, "W"); rect(38, 42 + tap, 1, 4, "W");
    });
    function rikishi(side, ramp) {
      const X = v => 34 + push + side * v + (side < 0 ? shake : -shake) * 0;
      const jit = (side < 0 ? shake : 1 - shake);
      const y = tap - jit + 2;
      const [lo, mid, hi] = ramp;
      part(() => {
        poly([[X(9), 31 + y], [X(20), 33 + y], [X(21), 44 + y], [X(15), 44 + y], [X(14), 37 + y]], lo);
        poly([[X(8), 31 + y], [X(14), 33 + y], [X(9), 40 + y], [X(10), 44 + y], [X(3), 44 + y], [X(4), 37 + y]], mid);
      });
      part(() => {
        poly([[X(3), 18 + y], [X(15), 14 + y], [X(21), 26 + y], [X(17), 36 + y], [X(5), 35 + y]], mid);
        poly([[X(3), 18 + y], [X(15), 14 + y], [X(10), 26 + y]], hi);
        poly([[X(15), 14 + y], [X(21), 26 + y], [X(10), 26 + y]], lo);
        poly([[X(5), 31 + y], [X(18), 31 + y], [X(17), 36 + y], [X(5), 35 + y]], "w");
        seg(X(5), 33 + y, X(17), 34 + y, 0.5, 0.5, "4");
      });
      part(() => {
        poly([[X(3), 9 + y], [X(12), 5 + y], [X(17), 12 + y], [X(12), 20 + y], [X(5), 17 + y]], "B");
        poly([[X(12), 5 + y], [X(17), 12 + y], [X(12), 20 + y], [X(11), 12 + y]], "A");
        poly([[X(3), 9 + y], [X(12), 4 + y], [X(18), 11 + y], [X(15), 12 + y], [X(10), 9 + y]], "k");
        poly([[X(11), 6 + y], [X(13), 1 + y + 3], [X(17), 5 + y]], "1");
      });
      rect(Math.round(X(6)), 12 + y, 2, 2, "k");
      seg(X(4), 11 + y, X(8), 11.5 + y, 0.4, 0.4, "r");
      dot(X(8), 15 + y, "Q"); dot(X(9), 15 + y, "Q");
      part(() => {
        poly([[X(13), 20 + y], [X(9), 27 + y], [X(-1), 27 + y], [X(-1), 22 + y], [X(6), 22 + y], [X(9), 18 + y]], hi);
        seg(X(10), 23 + y, X(0), 25 + y, 0.5, 0.5, lo);
      });
    }
    rikishi(-1, "abd");
    rikishi(1, "IJL");
    if (beat < 4) {
      const k = beat;
      for (const s of [-1, 1]) {
        const x = 34 + s * 25;
        glint(x + s * k, 36 - k, "o"); glint(x + s * (k + 1), 35 - k, "p");
        glint(x + s * (k + 1), 40, "o"); glint(x + s * (k + 2), 40, "p");
      }
    }
    if (t % 16 >= 8 && t % 16 < 13) sparkle(34 + push, 19, t % 16 < 10 ? 2 : 4, "p");
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return paper_sumo_16bit;
},
function(){
const sensor_trash_bin_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", k: "#17101c",
    "1": "#3b3f5c", "2": "#5c6484", "3": "#8893b6", "4": "#bcc8e4", "5": "#eef4ff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#7a2a14", g: "#b4491a", h: "#e8741f", i: "#ff9c32", j: "#ffc766",
    m: "#7a4a12", n: "#c07e1c", o: "#f2ae2c", p: "#ffd548", q: "#fff29a",
    r: "#3f1f1c", s: "#6b3422", t: "#95512c", u: "#bd7a3e", v: "#dea562",
    x: "#b86a55", y: "#e0987a", z: "#f6c09a", A: "#ffdcb8", B: "#fff0da",
    C: "#12402f", D: "#1f6a3a", E: "#349a45", F: "#62c653", G: "#b0ee72",
    H: "#18285e", I: "#2447a0", J: "#2f78d4", L: "#55b4f0", M: "#b4ecff",
    N: "#6e1850", O: "#a82a6c", P: "#df4a88", Q: "#ff7faa", R: "#ffc0d4",
    S: "#2a1c4e", T: "#4a3180", U: "#7250b4", V: "#a382da", X: "#d8c4ff",
    Y: "#e8d8b0", Z: "#c4ac84", w: "#fffaf0",
    "6": "#c3d3ea", "7": "#e2ecfa", "8": "#fbfdff"
  };
  const FOG = "678";

  function shape(x0, y0, x1, y1, fn, over) {
    const a = Math.min(x0, x1), b = Math.min(y0, y1), e = Math.max(x0, x1), f = Math.max(y0, y1);
    const c = Math.cos(XF.a), s = Math.sin(XF.a);
    let l = 999, t = 999, r = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? e : a) - XF.ox, cy = (k & 2 ? f : b) - XF.oy;
      const X = XF.ox + XF.tx + cx * c - cy * s, Y = XF.oy + XF.ty + cx * s + cy * c;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y);
    }
    for (let y = Math.max(0, Math.floor(t) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      for (let x = Math.max(0, Math.floor(l) - 1); x <= Math.min(S - 1, Math.ceil(r) + 1); x++) {
        const dx = x - XF.ox - XF.tx, dy = y - XF.oy - XF.ty;
        const lx = XF.ox + dx * c + dy * s, ly = XF.oy - dx * s + dy * c;
        if (lx < a - 0.5 || lx > e + 0.5 || ly < b - 0.5 || ly > f + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const col = fn(lx, ly);
        if (col) g[i] = col;
      }
    }
  }
  const XF = { a: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
  function xf(a, ox, oy, tx, ty) {
    XF.a = a || 0; XF.ox = ox || 0; XF.oy = oy || 0; XF.tx = tx || 0; XF.ty = ty || 0;
  }
  function rect(x, y, w, h, col, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof col === "function" ? col : () => col, over);
  }
  function dot(x, y, col) { rect(Math.round(x), Math.round(y), 1, 1, col); }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(lx, ly, t) : col;
    }, over);
  }
  function curve(p0, p1, p2, r0, r1, col, over) {
    let px = p0[0], py = p0[1];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 12, r0 + (r1 - r0) * t, col, over);
      px = x; py = y;
    }
  }
  function poly(pts, col, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly) : col) : null;
    }, over);
  }
  function part(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  function glint(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function sparkle(x, y, r, col, core) {
    glint(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : core || "W";
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(t, ph) {
    const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const hand = t < 12 ? t / 12 : t < 28 ? 1 : t < 40 ? 1 - (t - 28) / 12 : 0;
    part(() => {
      rect(22, 29, 30, 32, "4"); rect(24, 28, 26, 33, "4");
      rect(22, 29, 4, 32, "3"); rect(27, 29, 5, 32, "5"); rect(29, 29, 1, 32, "W");
      rect(43, 29, 5, 32, "3"); rect(48, 29, 4, 32, "2");
      rect(23, 57, 28, 4, "1"); rect(23, 57, 28, 1, "2");
    });
    if (open > 0) {
      part(() => { ell(37, 28, 14, 3.5, "H"); ell(37, 29, 11, 2, "J"); });
    } else {
      rect(22, 28, 30, 2, "2");
    }
    part(() => {
      rect(30, 35, 15, 9, "1"); rect(31, 34, 13, 11, "1");
      ell(37.5, 39.5, 3.6, 3.6, open > 0 || hand > 0.7 ? "JLLMW" : "SHHIJ");
      dot(36, 38, "W");
    });
    const led = open > 0.3 ? (t % 4 < 2 ? "M" : "L") : "I";
    rect(32, 49, 11, 3, "1"); rect(33, 50, 9, 1, led);
    if (open > 0.3) {
      for (let x = 33; x < 42; x += 2) glint(x, 52, "J");
      for (let k = 0; k < 6; k++) {
        const x = 27 + k * 4, y = 25 - ((t + k * 5) % 10);
        if (y > 17) { glint(x, y, "M"); glint(x, y + 1, "L"); }
      }
      sparkle(37, 40, t % 8 < 4 ? 5 : 3, "L", "M");
    }
    xf(open * 0.52, 53, 28, 0, 0);
    part(() => {
      rect(23, 22, 30, 6, "4"); rect(25, 20, 26, 3, "5");
      rect(23, 22, 30, 1, "W"); rect(23, 26, 30, 2, "3"); rect(29, 20, 6, 1, "W");
      rect(32, 23, 12, 2, "1"); dot(34, 23, led);
    });
    xf();
    if (hand > 0) {
      const d = Math.round((1 - hand) * -6);
      const x = 13 + d, y = 12 + d;
      part(() => {
        seg(7, 10 + d * 0.5, x, y, 3.4, 4, "T");
        ell(x + 2, y + 2, 5.5, 5, "STUU");
        seg(x + 4, y, x + 11, y + 2, 1.6, 1.3, "U");
        seg(x + 4, y + 3, x + 11, y + 7, 1.6, 1.3, "U");
        seg(x + 2, y + 5, x + 7, y + 11, 1.6, 1.3, "T");
        seg(x - 1, y + 5, x + 1, y + 10, 1.5, 1.2, "T");
      });
      if (hand > 0.9) for (let k = 0; k < 3; k++) glint(x + 9 + k * 2, y + 12 + k, t % 6 < 3 ? "L" : "M");
    }
  }

  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function put(o, col) {
    const d = img.data, p = rgb[col];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let col = g[i];
        if (!col) {
          const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", y > 0 ? g[i - S] : "", y < S - 1 ? g[i + S] : ""].filter(Boolean);
          if (near.length) col = near.every(v => FOG.indexOf(v) >= 0) ? "3" : "K";
        }
        if (col) put(i * 4, col);
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      put((q[1] * S + q[0]) * 4, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const t = ((frame % N) + N) % N;
    scene(t, t * TAU / N);
    flush();
    return canvas;
  };
})();
return sensor_trash_bin_16bit;
}
]);
