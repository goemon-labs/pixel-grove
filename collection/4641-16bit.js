window.pixelBatch("4641-16bit",[
function(){
const vietnamese_coffee_16bit = (() => {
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
    const wob = x => Math.round(Math.sin(x * 0.4 + ph) * 1.6 + Math.sin(x * 0.9 - ph * 2) * 0.8);
    part(() => {
      poly([[17, 27], [51, 27], [48, 62], [20, 62]], lx => lx < 22 ? "M" : lx > 46 ? "4" : "5");
    });
    part(() => {
      poly([[20, 36], [48, 36], [46, 59], [22, 59]], (lx, ly) => {
        const milk = 49 + wob(lx);
        if (ly > milk + 3) return lx < 25 ? "w" : lx > 42 ? "Y" : lx < 29 ? "W" : "B";
        if (ly > milk) return "v";
        if (ly > milk - 3) return "u";
        if (ly > milk - 6 + Math.sin(lx * 0.7 + ph * 2) * 2) return "s";
        return lx < 24 ? "s" : "r";
      });
      rect(21, 36, 27, 2, "t");
    }, "s");
    rect(21, 58, 27, 2, "4");
    seg(20, 30, 22, 55, 0.6, 0.6, "W");
    rect(44, 31, 1, 22, "W");
    part(() => { ell(34, 27, 19, 3.4, "2345"); ell(34, 26, 15, 2, "45"); });
    part(() => {
      rect(23, 12, 23, 13, "3"); rect(23, 12, 4, 13, "4"); rect(27, 12, 3, 13, "5"); rect(28, 12, 1, 13, "W");
      rect(40, 12, 6, 13, "2"); rect(23, 23, 23, 2, "2"); rect(23, 15, 23, 1, "4");
      for (let x = 31; x < 40; x += 3) dot(x, 20, "1");
    });
    part(() => { ell(34.5, 11.5, 14, 3.2, "23455"); });
    part(() => { rect(31, 6, 7, 4, "3"); rect(32, 5, 5, 2, "5"); dot(32, 7, "W"); });
    for (const [i, x] of [[0, 30], [1, 38], [2, 34]]) {
      const u = (t + i * 4) % 12;
      if (u < 3) rect(x, 30, 2, 1 + u, "s");
      else {
        const y = 31 + (u - 3);
        if (y < 36) { rect(x, y, 2, 3, "s"); dot(x, y, "u"); }
        else { glint(x - 2 - (u - 8), 36, "v"); glint(x + 3 + (u - 8), 36, "v"); }
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      glint(26 + i * 5 + Math.sin(u * TAU) * 2, 38 + u * 10, "u");
    }
    if (t % 24 < 6) sparkle(27, 14, t % 24 < 3 ? 2 : 3, "M");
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
return vietnamese_coffee_16bit;
},
function(){
const tsurushi_bina_16bit = (() => {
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
    part(() => { seg(34, 4, 34, 9, 0.8, 0.8, "o"); ell(34, 5, 2.4, 2.4, "nopq"); });
    seg(34, 7, 13, 12, 0.5, 0.5, "n"); seg(34, 7, 55, 12, 0.5, 0.5, "n");
    part(() => {
      shape(9, 8, 59, 18, (lx, ly) => {
        const d = ((lx - 34) / 24) ** 2 + ((ly - 13) / 4.6) ** 2;
        if (d > 1 || d < 0.52) return null;
        return Math.sin((lx + ly) * 0.9) > 0.6 ? "p" : ly < 12 ? "b" : lx < 34 ? "d" : "c";
      });
    });
    function peach(x, y, w) {
      part(() => {
        seg(x, y - 6, x, y - 2, 0.8, 2.6 * w, "R");
        ell(x - 2.4 * w, y, 4.4 * w + 0.6, 5, "PQQR");
        ell(x + 2.4 * w, y, 4.4 * w + 0.6, 5, "OPQR");
        seg(x, y - 4, x + w, y + 2, 0.5, 0.5, "P");
      });
      part(() => { ell(x - 3 * w, y + 4, 3 * w + 0.5, 1.8, "DEF"); ell(x + 3 * w, y + 4, 3 * w + 0.5, 1.8, "DEF"); });
    }
    function rabbit(x, y, w) {
      part(() => {
        ell(x - 2.5 * w, y - 5, 1.8, 4.2, "4ww"); ell(x + 2.5 * w, y - 5, 1.8, 4.2, "4ww");
        rect(Math.round(x - 2.5 * w), y - 7, 1, 4, "Q"); rect(Math.round(x + 2.5 * w), y - 7, 1, 4, "Q");
      });
      part(() => { ell(x, y + 1, 5.5 * w + 0.8, 4.6, "4wwW"); });
      const e = Math.round(2 * w);
      rect(Math.round(x) - e - 1, y, 2, 2, "c"); rect(Math.round(x) + e, y, 2, 2, "c");
      dot(x, y + 2, "P");
      part(() => { poly([[x - 4 * w, y + 4], [x + 4 * w, y + 4], [x + 3 * w, y + 7], [x - 3 * w, y + 7]], "c"); });
    }
    function temari(x, y, spin) {
      part(() => {
        shape(x - 6, y - 6, x + 6, y + 6, (lx, ly) => {
          const nx = (lx - x) / 5.8, ny = (ly - y) / 5.8, d = nx * nx + ny * ny;
          if (d > 1) return null;
          const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(1 - ny * ny + 0.001)))) + spin;
          if (Math.abs(ny) < 0.14) return "p";
          const k = Math.floor((lon + Math.abs(ny) * 1.4) / 0.8);
          const shade = nx + ny > 0.6 ? 0 : 1;
          return [["H", "J"], ["a", "c"], ["D", "F"], ["Y", "w"]][((k % 4) + 4) % 4][shade];
        });
      });
    }
    function tassel(x, y, sw) {
      part(() => {
        ell(x, y, 2, 2, "nopq");
        poly([[x - 2, y + 1], [x + 2, y + 1], [x + 3 + sw, y + 8], [x - 3 + sw, y + 8]], lx => Math.floor(lx) % 2 ? "c" : "d");
      });
    }
    const strands = [
      { x: 14, top: 14, items: [[peach, 24], [temari, 40], [rabbit, 52]] },
      { x: 34, top: 17, items: [[rabbit, 29], [peach, 44], [tassel, 54]] },
      { x: 54, top: 14, items: [[temari, 24], [rabbit, 38], [peach, 52]] }
    ];
    strands.forEach((st, i) => {
      const off = y => Math.sin(ph - i * 1.3 - (y - st.top) * 0.03) * 3 * (y - st.top) / 44;
      let px = st.x, py = st.top;
      for (let y = st.top + 4; y <= st.items[2][1]; y += 4) {
        const x = st.x + off(y);
        seg(px, py, x, y, 0.5, 0.5, "n");
        px = x; py = y;
      }
      st.items.forEach(([fn, y], k) => {
        const x = st.x + off(y);
        const a = ph + i * 2.1 + k * 1.7;
        if (fn === temari) fn(x, y, ph * 2 + i);
        else if (fn === tassel) fn(x, y, Math.round(off(y)));
        else fn(x, y, 0.65 + 0.35 * Math.abs(Math.cos(a)));
      });
    });
    if (t % 16 < 5) sparkle(48, 9, t % 16 < 2 ? 1 : 3, "p");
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
return tsurushi_bina_16bit;
},
function(){
const climbing_chalk_bag_16bit = (() => {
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
    const dip = u < 8 ? u / 8 : u < 13 ? 1 : u < 19 ? 1 - (u - 13) / 6 : 0;
    const sway = Math.round(Math.sin(ph * 2) * 1.2);
    part(() => {
      rect(7, 23, 48, 7, "1"); rect(7, 23, 48, 2, "2"); rect(7, 28, 48, 2, "k");
      for (let x = 8; x < 53; x += 4) dot(x, 26, "3");
    });
    part(() => { rect(8, 21, 8, 11, "4"); rect(10, 23, 4, 7, "1"); rect(8, 21, 8, 1, "5"); rect(11, 25, 6, 2, "4"); });
    part(() => {
      for (const x of [21, 40]) { seg(x, 25, x + 1 + sway * 0.5, 38, 1.8, 1.8, "3"); ell(x, 26, 2.6, 2.6, "2345"); }
    });
    const X = sway;
    part(() => { ell(32 + X, 37, 16, 6, "r"); ell(32 + X, 37, 13, 4, "4"); ell(32 + X, 38, 12, 3.5, "5W"); });
    part(() => {
      const hx = 43 - dip * 10, hy = 15 + dip * 15;
      seg(hx + 12, hy - 8, hx + 5, hy - 2, 4.5, 4.2, "z");
      ell(hx + 2, hy + 1, 5.5, 5, "xyzAB");
      for (let k = 0; k < 4; k++) seg(hx - 3 + k * 3, hy + 2, hx - 6 + k * 3, hy + 8, 1.7, 1.4, k % 2 ? "z" : "A");
      seg(hx - 2, hy - 2, hx - 7, hy + 1, 1.7, 1.4, "y");
      seg(hx + 10, hy - 8, hx + 13, hy - 3, 1.2, 1.2, "I");
    });
    part(() => {
      poly([[16 + X, 38], [32 + X, 43], [48 + X, 38], [49 + X, 51], [44 + X, 58], [32 + X, 60], [20 + X, 58], [15 + X, 51]], (lx, ly) => {
        const s = (lx - X - 27) / 22 + (ly - 49) / 30;
        return s < -0.4 ? "j" : s < 0.05 ? "i" : s < 0.55 ? "h" : "g";
      });
      curve([23 + X, 44], [20 + X, 53], [25 + X, 60], 0.6, 0.6, "g");
      curve([41 + X, 44], [44 + X, 53], [39 + X, 60], 0.6, 0.6, "f");
    });
    part(() => {
      poly([[28 + X, 49], [36 + X, 49], [39 + X, 56], [25 + X, 56]], "1");
      poly([[28 + X, 55], [30 + X, 52], [32 + X, 54], [34 + X, 50], [37 + X, 55]], "W");
    });
    part(() => {
      for (let k = 0; k <= 10; k++) {
        const a = k / 10 * Math.PI;
        ell(32 + X - Math.cos(a) * 16, 37 + Math.sin(a) * 6, 3.4, 3, "Y" + "BwW");
      }
    });
    if (u >= 8 && u < 23) {
      const k = (u - 8) / 15;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.95 + i * 0.11);
        const x = 30 + Math.cos(a) * (8 + k * 17) + (i % 3) - 1;
        const y = 34 + Math.sin(a) * (6 + k * 20) + k * k * 8;
        const r = (1 - k) * (i % 2 ? 3.8 : 2.8) + 0.6;
        ell(x, y, r, r * 0.85, "678");
      }
    }
    for (const [x, y] of [[13, 59], [52, 57], [55, 53]]) { glint(x, y, "5"); glint(x + 1, y, "4"); }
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
return climbing_chalk_bag_16bit;
},
function(){
const neon_tetra_16bit = (() => {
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
    function fish(cx, cy, lag, idx) {
      const u = (t - lag + 48) % 48;
      let s = 1;
      if (u >= 20 && u < 28) s = Math.cos((u - 20) / 8 * Math.PI);
      else if (u >= 28 && u < 36) s = -1;
      else if (u >= 36 && u < 42) s = -Math.cos((u - 36) / 6 * Math.PI);
      const dir = s >= 0 ? 1 : -1;
      s = dir * Math.max(0.45, Math.abs(s));
      const x = cx + Math.round(Math.sin(ph + idx) * 2), y = cy + Math.round(Math.sin(ph * 2 + idx * 1.7) * 1.5);
      const X = v => x + v * s;
      const flick = Math.sin(ph * 6 + idx * 2) * 1.6;
      part(() => {
        poly([[X(-7), y], [X(-14), y - 5 + flick], [X(-11.5), y], [X(-14), y + 5 + flick]], (lx, ly) => Math.abs(ly - y) < 2 ? "d" : "6");
        poly([[X(-2), y - 4], [X(3), y - 8], [X(5), y - 4]], "4");
        poly([[X(-4), y + 4], [X(-1), y + 7.5], [X(2), y + 4]], "4");
      });
      part(() => {
        poly([[X(-9), y - 1.5], [X(-3), y - 4.5], [X(5), y - 5], [X(11), y - 2.5], [X(13), y], [X(10), y + 3], [X(3), y + 5], [X(-4), y + 4], [X(-9), y + 1.5]], (lx, ly) => {
          const v = (lx - x) / s, k = ly - y + v * 0.08;
          if (k < -3) return "D";
          if (k < 0.3) return Math.abs(v - (((t * 2 + idx * 9) % 32) - 11)) < 2.5 ? "W" : k < -1.6 ? "L" : "M";
          if (v < 2) return k < 2.5 ? "d" : "c";
          return k < 2.5 ? "5" : "4";
        });
        const ex = Math.round(X(8));
        rect(ex - 1, Math.round(y) - 2, 3, 3, "W"); rect(ex - (dir < 0 ? 1 : 0), Math.round(y) - 2, 2, 2, "k");
        dot(ex - (dir < 0 ? 1 : 0), y - 2, "M");
      });
      if (Math.floor((t + idx * 11) / 4) % 6 === 0) sparkle(X(-1), y - 2, 2, "M");
    }
    fish(22, 14, 0, 0);
    fish(44, 26, 2, 1);
    fish(20, 39, 3, 2);
    fish(43, 53, 5, 3);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = [52, 10, 58, 16][i] + Math.sin(u * 9) * 1.5, y = [18, 30, 46, 60][i] - u * 10;
      glint(x, y - 1, "M"); glint(x - 1, y, "M"); glint(x + 1, y, "L"); glint(x, y + 1, "L");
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
return neon_tetra_16bit;
},
function(){
const kyosoku_16bit = (() => {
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
      poly([[12, 47], [56, 47], [61, 59], [7, 59]], (lx, ly) => (lx + ly * 2) % 9 < 1 ? "d" : ly < 50 ? "d" : "c");
      rect(7, 59, 55, 4, "b"); rect(7, 62, 55, 1, "a");
      curve([14, 49], [34, 52], [54, 49], 0.5, 0.5, "o");
      curve([10, 57], [34, 54], [58, 57], 0.5, 0.5, "o");
    });
    for (const [x, f] of [[7, 1], [61, -1]]) part(() => { ell(x + f, 61, 2, 2, "nopq"); });
    part(() => { rect(9, 49, 50, 5, "1"); rect(9, 49, 50, 1, "3"); rect(9, 53, 50, 1, "k"); for (let x = 13; x < 57; x += 5) { dot(x, 51, "o"); dot(x + 1, 52, "p"); } });
    for (const [x, f] of [[17, -1], [50, 1]]) {
      part(() => {
        curve([x, 25], [x - f * 6, 37], [x + f * 3, 50], 4.2, 4.2, (lx, ly) => lx < x - 1 ? "1" : "k");
        curve([x - 1, 27], [x - f * 6 - 1, 37], [x + f * 3 - 2, 46], 0.5, 0.5, "3");
        ell(x, 37, 2.2, 2.2, "nopq"); dot(x - 3, 37, "o"); dot(x + 3, 37, "o"); dot(x, 33, "o"); dot(x, 41, "o");
        curve([x - 2, 45], [x, 42], [x + 3, 45], 0.5, 0.5, "p");
      });
    }
    part(() => {
      rect(9, 17, 50, 10, "1"); rect(7, 19, 54, 6, "1");
      rect(9, 17, 50, 2, "3"); rect(7, 24, 54, 2, "k");
      for (const x of [9, 54]) {
        rect(x, 20, 5, 1, "p"); rect(x + 1, 22, 4, 1, "o"); dot(x + 2, 18, "q"); dot(x + 4, 23, "p");
      }
    });
    part(() => { ell(34, 17, 22, 6, "abcde"); rect(13, 17, 43, 2, "c"); });
    part(() => {
      poly([[20, 11], [48, 11], [50, 18], [48, 33], [20, 33], [18, 18]], (lx, ly) => {
        const a = Math.floor((lx + ly) / 5), b = Math.floor((lx - ly + 68) / 5);
        const edge = (Math.floor(lx + ly) % 5 === 0) || (Math.floor(lx - ly + 68) % 5 === 0);
        if (ly > 30) return "o";
        if (edge) return "o";
        return (a + b) % 4 < 2 ? (lx < 27 ? "F" : lx > 41 ? "D" : "E") : (lx < 27 ? "L" : lx > 41 ? "I" : "J");
      });
      rect(19, 14, 31, 2, "p"); rect(20, 29, 29, 1, "q");
      ell(34, 22, 5, 5, "nopq"); ell(34, 22, 2.2, 2.2, "bcde");
      for (let k = 0; k < 6; k++) dot(34 + Math.round(Math.cos(k * TAU / 6) * 4), 22 + Math.round(Math.sin(k * TAU / 6) * 4), "w");
    });
    for (const [x, f] of [[21, 0], [47, 1.4]]) {
      const sw = Math.sin(ph * 2 + f) * 2.6;
      part(() => {
        seg(x, 32, x + sw * 0.5, 38, 0.8, 0.8, "p");
        ell(x + sw * 0.5, 38, 2.2, 2.2, "nopq");
        poly([[x - 1.5 + sw * 0.5, 39], [x + 1.5 + sw * 0.5, 39], [x + 3 + sw, 46], [x - 3 + sw, 46]], lx => Math.floor(lx - sw) % 2 ? "P" : "Q");
      });
    }
    const k = Math.floor(t / 12);
    const spots = [[10, 20], [17, 37], [57, 20], [50, 37]];
    if (t % 12 < 7) sparkle(spots[k][0], spots[k][1], t % 12 < 2 || t % 12 > 4 ? 2 : 4, "p");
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
return kyosoku_16bit;
},
function(){
const deer_crossing_sign_16bit = (() => {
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
      rect(31, 46, 7, 16, "3"); rect(32, 46, 2, 16, "5"); rect(36, 46, 2, 16, "2");
    });
    part(() => { rect(26, 59, 17, 3, "2"); rect(26, 59, 17, 1, "4"); });
    const cx = 34, cy = 30, R = 25;
    part(() => {
      shape(cx - R, cy - R, cx + R, cy + R, (lx, ly) => {
        const d = Math.abs(lx - cx) + Math.abs(ly - cy);
        if (d > R) return null;
        if (d > R - 2) return ly < cy ? "q" : "n";
        if (d > R - 4) return "k";
        return lx - cx + (ly - cy) < -10 ? "q" : lx - cx + (ly - cy) > 12 ? "o" : "p";
      });
    });
    const u = t % 24;
    const j = u < 16 ? Math.round(Math.sin(u / 16 * Math.PI) * 4) : 0;
    const air = j > 1;
    const y = 2 - j;
    const K = "k";
    seg(26, 30 + y, 40, 28 + y, 4.6, 4.8, K);
    seg(39, 27 + y, 43, 19 + y, 3, 2, K);
    ell(45, 18 + y, 3.4, 2.6, K);
    seg(46, 19 + y, 49, 21 + y, 1.8, 1.2, K);
    poly([[42, 17 + y], [38, 14 + y], [43, 15 + y]], K);
    seg(43, 16 + y, 40, 10 + y, 0.7, 0.6, K); seg(41, 13 + y, 37, 12 + y, 0.6, 0.5, K);
    seg(45, 15 + y, 47, 10 + y, 0.7, 0.6, K); seg(46, 12 + y, 50, 12 + y, 0.6, 0.5, K);
    seg(22, 28 + y, 19, 24 + y, 1.6, 0.8, K);
    if (air) {
      seg(39, 31 + y, 46, 32 + y, 2, 1.2, K); seg(46, 32 + y, 47, 37 + y, 1.1, 0.8, K);
      seg(37, 32 + y, 42, 36 + y, 1.6, 1, K); seg(42, 36 + y, 41, 40 + y, 1, 0.8, K);
      seg(25, 32 + y, 19, 34 + y, 2.4, 1.2, K); seg(19, 34 + y, 16, 39 + y, 1.1, 0.8, K);
      seg(28, 33 + y, 24, 38 + y, 1.8, 1, K); seg(24, 38 + y, 22, 43 + y, 1, 0.8, K);
    } else {
      seg(39, 31 + y, 41, 37 + y, 2, 1.2, K); seg(41, 37 + y, 40, 44 + y, 1.1, 0.9, K);
      seg(36, 32 + y, 35, 44 + y, 1.6, 0.9, K);
      seg(25, 32 + y, 22, 37 + y, 2.4, 1.3, K); seg(22, 37 + y, 24, 44 + y, 1.1, 0.9, K);
      seg(29, 33 + y, 29, 44 + y, 1.6, 0.9, K);
    }
    dot(46, 17 + y, "p");
    const corners = [[cx, cy - R + 1], [cx + R - 1, cy], [cx, cy + R - 1], [cx - R + 1, cy]];
    const s = t / 12, i = Math.floor(s) % 4, f = s - Math.floor(s);
    const a = corners[i], b = corners[(i + 1) % 4];
    sparkle(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t % 4 < 2 ? 3 : 2, "M");
    for (let k = 0; k < 4; k++) {
      const p = corners[k], q = corners[(k + 1) % 4];
      for (let m = 1; m < 4; m++) glint(p[0] + (q[0] - p[0]) * m / 4, p[1] + (q[1] - p[1]) * m / 4, (m + k + Math.floor(t / 6)) % 2 ? "W" : "o");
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
return deer_crossing_sign_16bit;
},
function(){
const night_market_lanterns_16bit = (() => {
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
      rect(7, 5, 54, 58, "S"); rect(5, 7, 58, 54, "S");
    });
    rect(6, 6, 56, 8, "S"); rect(5, 14, 58, 7, "T"); rect(5, 21, 58, 7, "U"); rect(5, 28, 58, 8, "O"); rect(5, 36, 58, 8, "h");
    for (const [x, y] of [[11, 9], [25, 7], [47, 8], [57, 13], [37, 11], [17, 16]]) dot(x, y, (x + Math.floor(t / 6)) % 3 ? "X" : "W");
    poly([[25, 44], [25, 32], [30, 32], [30, 27], [37, 27], [37, 33], [43, 33], [43, 44]], "T");
    for (const [x, y] of [[27, 36], [32, 30], [34, 36], [40, 37]]) rect(x, y, 2, 2, "p");
    poly([[27, 43], [41, 43], [62, 62], [5, 62]].map(p => [Math.max(5, Math.min(63, p[0])), Math.min(62, p[1])]), (lx, ly) => {
      const d = ly - 43;
      if (Math.floor(d * d / 22) % 2 === 0 && d > 3 && Math.floor((lx - 34) * 14 / (d + 6)) % 3 === 0) return "u";
      return d < 5 ? "j" : d < 11 ? "v" : "t";
    });
    function stall(side) {
      const X = v => side < 0 ? v : 67 - v;
      const P = pts => pts.map(p => [X(p[0]), p[1]]);
      part(() => {
        poly(P([[5, 34], [26, 39], [26, 48], [5, 62]]), "r");
        poly(P([[5, 37], [23, 41], [23, 46], [5, 52]]), side < 0 ? "j" : "i");
        poly(P([[5, 50], [24, 45], [24, 48], [5, 57]]), "u");
        for (const [x, y, c] of [[9, 47, "c"], [13, 46, "F"], [17, 45, "p"], [21, 44, "d"]]) ell(X(x), y, 2, 2, c);
        rect(X(14) - (side > 0 ? 1 : 0), 38, 2, 7, "s");
        ell(X(10), 42, 2.5, 3, "s");
      });
      part(() => {
        poly(P([[5, 25], [27, 35], [28, 40], [5, 36]]), (lx, ly) => Math.floor((side < 0 ? lx : 67 - lx) / 5) % 2 ? "w" : side < 0 ? "c" : "J");
        for (let x = 7; x <= 27; x += 5) ell(X(x), 36 + (x - 5) * 0.19, 2.4, 2, x % 10 === 7 ? (side < 0 ? "b" : "I") : "Y");
      });
      seg(X(25), 39, X(25), 49, 0.8, 0.8, "s");
    }
    stall(-1);
    stall(1);
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (18 - i) + Math.sin(u * 7 + i) * 2, y = 46 - u * 16;
      const r = 1 + u * 1.8;
      if (u < 0.85) ell(x, y, r, r * 0.8, u < 0.45 ? "Bww" : "AB");
    }
    function lantern(x, y, r, lag, sy) {
      const sw = Math.sin(ph * 2 - lag) * r * 0.3;
      const lx = x + sw;
      seg(x, sy, lx, y - r, 0.4, 0.4, "k");
      part(() => {
        ell(lx, y, r, r * 1.1, "bcdde");
        ell(lx, y, r * 0.5, r * 0.75, Math.sin(ph * 4 + lag) > 0 ? "iij" : "hii");
        if (r > 3.5) { seg(lx - r + 1, y, lx + r - 1, y, 0.4, 0.4, "o"); }
        rect(Math.round(lx - r * 0.55), Math.round(y - r * 1.1 - 1), Math.round(r * 1.1) + 1, 2, "k");
        rect(Math.round(lx - r * 0.55), Math.round(y + r * 1.1), Math.round(r * 1.1) + 1, 2, "k");
        rect(Math.round(lx), Math.round(y + r * 1.1 + 2), 1, Math.max(1, Math.round(r * 0.6)), "p");
      }, "a");
      if ((t + Math.round(lag * 7)) % 24 < 12 && r > 3) {
        for (const [dx, dy] of [[-r - 2, 0], [r + 2, 0], [-r - 1, -r], [r + 1, r]]) glint(lx + dx, y + dy, "j");
      }
    }
    curve([5, 10], [34, 24], [63, 10], 0.4, 0.4, "k");
    lantern(13, 19, 5.2, 0, 13);
    lantern(55, 19, 5.2, 2.5, 13);
    lantern(23, 23, 4.2, 0.8, 16);
    lantern(45, 23, 4.2, 1.8, 16);
    lantern(34, 23, 3.4, 1.2, 17);
    curve([14, 29], [34, 34], [54, 29], 0.4, 0.4, "k");
    for (let i = 0; i < 4; i++) lantern(25 + i * 6, 34 + (i === 1 || i === 2 ? 1 : 0), 1.9, i, 31);
    rect(33, 45, 3, 5, "1"); ell(34, 44, 1.6, 1.6, "s");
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
return night_market_lanterns_16bit;
},
function(){
const rolling_boulder_slope_16bit = (() => {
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
    const top = x => 27 + (x - 5) * 0.46;
    part(() => {
      poly([[5, 5], [63, 5], [63, 55], [5, 29]], (lx, ly) => {
        const row = Math.floor(ly / 7), off = (row % 2) * 6;
        if (Math.floor(ly) % 7 === 0 || (Math.floor(lx) + off) % 12 === 0) return "1";
        return (row + Math.floor((lx + off) / 12)) % 3 ? "2" : "S";
      });
    });
    part(() => {
      poly([[5, top(5)], [63, top(63)], [63, 62], [5, 62]], (lx, ly) => {
        const d = ly - top(lx);
        if (d < 2) return "5";
        if (d < 4) return "4";
        const row = Math.floor((d - 4) / 7), off = (row % 2) * 6;
        if (Math.floor(d - 4) % 7 === 6 || (Math.floor(lx) + off) % 13 === 0) return "1";
        const m = (row * 3 + Math.floor((lx + off) / 13)) % 4;
        return Math.floor(d - 4) % 7 === 0 ? "4" : m === 0 ? "2" : "3";
      });
    });
    const bx = -8 + ((t + 24) % 48) / 48 * 84;
    const R = 13;
    const by = top(bx) - R * 1.08 - Math.abs(Math.sin(t * Math.PI / 6)) * 2;
    const rot = (bx + 8) / R;
    part(() => {
      shape(Math.max(6, bx - R - 1), Math.max(6, by - R - 1), Math.min(62, bx + R + 1), by + R + 1, (lx, ly) => {
        const dx = lx - bx, dy = ly - by;
        const a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
        const rr = R + Math.sin((a - rot) * 5) * 0.7 + Math.sin((a - rot) * 3 + 1) * 0.6;
        if (d > rr) return null;
        const nx = dx / R, ny = dy / R;
        const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const sector = Math.floor((a - rot + TAU * 4) / (TAU / 7));
        const facet = d > R * 0.55 ? (sector % 2 ? 0.14 : -0.1) : 0;
        return pick("rsstuZY", v * 0.9 + 0.05 + facet);
      });
      const spin = (r, a, rad, col) => {
        const x = bx + Math.cos(a + rot) * r, y = by + Math.sin(a + rot) * r;
        if (x > 7 && x < 61 && y > 9) ell(x, y, rad, rad * 0.8, col);
      };
      spin(8, 0.4, 1.8, "s"); spin(8.4, 0.3, 0.9, "u"); spin(9, 2.6, 1.4, "s"); spin(5, 4.3, 1.2, "s");
      const crack = (r0, a0, r1, a1) => {
        const x0 = bx + Math.cos(a0 + rot) * r0, y0 = by + Math.sin(a0 + rot) * r0;
        const x1 = bx + Math.cos(a1 + rot) * r1, y1 = by + Math.sin(a1 + rot) * r1;
        if (Math.min(x0, x1) > 7 && Math.max(x0, x1) < 61 && Math.min(y0, y1) > 9) seg(x0, y0, x1, y1, 0.5, 0.5, "r");
      };
      crack(1, 0, 6, 1.5); crack(6, 1.5, 12, 1.4); crack(1, 0, 7, 3.5); crack(7, 3.5, 12, 3.9); crack(7, 3.5, 11, 3); crack(1, 0, 8, 5.4); crack(8, 5.4, 12, 5.8);
    });
    for (const x of [5, 59]) {
      part(() => {
        const bottom = x < 30 ? 30 : 56;
        rect(x, 5, 4, bottom - 5, "Z");
        rect(x, 5, 1, bottom - 5, "Y");
        for (let y = 10; y < bottom; y += 7) rect(x, y, 4, 1, "s");
      });
    }
    part(() => { rect(5, 4, 58, 5, "Z"); rect(5, 4, 58, 1, "Y"); for (let x = 12; x < 62; x += 9) rect(x, 4, 1, 5, "s"); });
    for (let i = 0; i < 6; i++) {
      const k = ((t * 2 + i * 8) % 24) / 24;
      const x = bx - 9 - k * 14 - (i % 2) * 2;
      if (x < 9 || x > 57) continue;
      const y = top(x) - 2 - k * 6 - (i % 3);
      const r = 3.2 * (1 - k) + 0.8;
      ell(x, y, r, r * 0.8, "ZYYw");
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
return rolling_boulder_slope_16bit;
},
function(){
const talking_drum_16bit = (() => {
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
    const u = t % 12;
    const hit = u < 2 ? 1 : u < 4 ? 0.4 : 0;
    const sq = 0.5 - 0.5 * Math.cos(ph * 2);
    const waist = 11 - sq * 5;
    const cx = 29;
    const half = y => {
      const k = (y - 39) / 22;
      return waist + (19 - waist) * k * k;
    };
    part(() => { curve([11, 18], [1, 40], [11, 60], 1.6, 1.6, "c"); });
    part(() => {
      shape(cx - 20, 18, cx + 20, 60, (lx, ly) => {
        const w = half(ly) - 1.5, v = (lx - cx) / w;
        if (Math.abs(v) > 1) return null;
        return v < -0.7 ? "t" : v < -0.3 ? "v" : v < 0.25 ? "u" : v < 0.7 ? "t" : "s";
      });
    });
    for (let i = 0; i < 7; i++) {
      const v = (i - 3) / 3 * 0.93;
      part(() => {
        let px = cx + v * 18.5, py = 18 + (1 - v * v) * 3;
        for (let k = 1; k <= 10; k++) {
          const y = 18 + k * 4.2;
          const x = cx + v * half(y);
          const ny = y + (1 - v * v) * (3 - k * 0.6);
          seg(px, py, x, ny, 0.6, 0.6, v < -0.2 ? "q" : v < 0.4 ? "p" : "o");
          px = x; py = ny;
        }
      }, "r");
    }
    part(() => {
      const w = half(39);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const y = 39 + Math.round((1 - ((x - cx) / w) ** 2) * 1.5);
        rect(x, y - 2, 1, 4, x % 3 ? "c" : "a");
        dot(x, y - 2, "e");
      }
    });
    part(() => {
      ell(cx, 58, 20, 4.5, "stuv");
      ell(cx, 57, 18, 2.4, "ZY");
    });
    part(() => {
      ell(cx, 17, 20, 7, "stuv");
      ell(cx, 16, 17.5, 5.2, "YBBw");
      ell(cx + 2, 16 + (hit > 0.5 ? 1 : 0), 8, 2.4, hit > 0.5 ? "Z" : "YB");
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14;
        dot(cx + Math.round(Math.cos(a) * 19), 17 + Math.round(Math.sin(a) * 6), "q");
      }
    });
    const lift = u < 2 ? 0 : u < 8 ? Math.min(1, (u - 1) / 5) : Math.max(0, 1 - (u - 7) / 5);
    const hx = 36 + lift * 6, hy = 15 - lift * 4;
    part(() => {
      curve([hx, hy], [hx + 6, hy - 8], [hx + 13, hy - 1], 2, 2.2, (lx, ly) => ly < hy - 3 ? "v" : "u");
      ell(hx, hy, 3, 2.6, "stuv");
    });
    part(() => { ell(hx + 13, hy + 2, 4.2, 4, "xyzAB"); });
    if (u < 4) {
      for (const [dx, dy] of [[-6, -2], [-4, -6], [1, -8], [6, 4]]) {
        glint(37 + dx - (dx < 0 ? u : -u), 15 + dy - u / 2, "p");
        glint(37 + dx * 1.3 - (dx < 0 ? u : -u), 15 + dy * 1.3 - u / 2, "o");
      }
    }
    if (sq > 0.5) {
      const g2 = Math.round((sq - 0.5) * 4);
      for (const s of [-1, 1]) {
        const x = cx + s * (waist + 9 - g2);
        for (let k = -3; k <= 3; k++) glint(x + s * Math.abs(k), 39 + k, "M");
        for (let k = -2; k <= 2; k++) glint(x + s * (Math.abs(k) + 4), 39 + k, "L");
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
return talking_drum_16bit;
},
function(){
const hatching_egg_toy_16bit = (() => {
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
    const u = (t + 22) % 48;
    const rise = u < 14 ? 0 : u < 22 ? (u - 14) / 8 : u < 38 ? 1 : u < 46 ? 1 - (u - 38) / 8 : 0;
    const crack = u < 4 ? 0 : u < 14 ? (u - 4) / 10 : 1;
    const cx = 34;
    part(() => {
      ell(cx, 37, 28, 25, "4556");
      rect(cx - 19, 10, 39, 6, "5");
    });
    shape(8, 20, 60, 61, (lx, ly) => {
      if (((lx - cx) / 26) ** 2 + ((ly - 37) / 23) ** 2 > 1) return null;
      return ly < 23 ? "M" : ly < 44 ? "L" : "J";
    }, "4567W");
    for (let x = 10; x <= 58; x++) dot(x, 21 + Math.round(Math.sin(x * 0.5 + ph * 2) * 0.8), "8");
    for (const [x, y, r, c] of [[16, 55, 3.4, "Z"], [23, 58, 3, "u"], [45, 58, 3.4, "Z"], [52, 54, 3, "t"], [34, 60, 3, "Z"]]) part(() => { ell(x, y, r, r * 0.75, c === "Z" ? "tZY" : "stu"); });
    const eggW = y => {
      const k = (y - 43) / 16;
      return k * k >= 1 ? 0 : 14.5 * Math.sqrt(1 - k * k) * (1 + k * 0.14);
    };
    const zig = x => 40 + (Math.floor((x - cx + 40) / 4) % 2 ? 3 : -1) + ((x - cx + 40) % 4) * (Math.floor((x - cx + 40) / 4) % 2 ? -1 : 1);
    function shellHalf(upper, dy, tilt) {
      xf(tilt, cx, 40 - dy, 0, 0);
      part(() => {
        shape(cx - 16, 26 - dy, cx + 16, 60 - dy, (lx, ly) => {
          const y = ly + dy, w = eggW(y);
          if (!w || Math.abs(lx - cx) > w) return null;
          const z = zig(Math.round(lx));
          if (upper ? y > z : y <= z) return null;
          const nx = (lx - cx) / 15, ny = (y - 43) / 16;
          const spot = [[-7, 33, 2.6], [5, 31, 2], [8, 47, 3], [-5, 52, 2.4], [-10, 44, 1.8], [2, 55, 1.6], [0, 37, 1.5]].some(p => (lx - cx - p[0]) ** 2 + (y - p[1]) ** 2 < p[2] * p[2]);
          const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          return spot ? pick("DEFF", v) : pick("ZYBww", v + 0.12);
        });
      });
      xf();
    }
    const dy = Math.round(rise * 15);
    if (rise > 0) {
      part(() => { ell(cx, 41, 13.5, 3.5, "r"); });
      const hy = 45 - rise * 14;
      const blink = u >= 30 && u < 32;
      part(() => {
        for (const [x, y] of [[cx + 8, hy - 7], [cx + 11, hy - 2]]) poly([[x - 3, y - 1], [x + 3, y - 3], [x + 1, y + 3]], "o");
        ell(cx, hy + 8, 8, 7, "DEEF");
        ell(cx, hy, 11, 9, "DEEFFG");
        ell(cx, hy + 4, 7, 4.5, "EFFG");
      });
      for (const x of [cx - 7, cx + 3]) {
        if (blink) rect(x, Math.round(hy), 4, 1, "k");
        else { rect(x, Math.round(hy) - 3, 4, 5, "w"); rect(x + 1, Math.round(hy) - 2, 3, 4, "k"); dot(x + 1, Math.round(hy) - 2, "W"); }
      }
      dot(cx - 2, hy + 3, "C"); dot(cx + 2, hy + 3, "C");
      rect(cx - 3, Math.round(hy) + 5, 7, 2, "a"); dot(cx - 2, hy + 5, "W"); dot(cx + 2, hy + 5, "W");
      ell(cx - 8, hy + 3, 1.8, 1.2, "Q"); ell(cx + 8, hy + 3, 1.8, 1.2, "Q");
    }
    shellHalf(false, 0, 0);
    if (rise > 0) {
      for (const x of [cx - 9, cx + 9]) part(() => { ell(x, 41, 3, 2.6, "EFG"); });
      shellHalf(true, dy + (rise > 0.5 ? 1 : 0), rise * 0.22);
    } else {
      shellHalf(true, 0, 0);
      if (crack > 0) {
        const n = Math.round(crack * 28);
        for (let i = 0; i < n; i++) {
          const x = cx + (i % 2 ? Math.ceil(i / 2) : -i / 2);
          if (Math.abs(x - cx) < eggW(zig(x)) - 0.5) { dot(x, zig(x), "s"); dot(x, zig(x) + 1, "s"); }
        }
      }
    }
    part(() => { rect(cx - 21, 10, 43, 4, "4"); rect(cx - 21, 10, 43, 1, "8"); rect(cx - 21, 13, 43, 1, "3"); });
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 16 / 3) % 16) / 16;
      const x = [13, 18, 52, 56, 15, 50, 22, 47, 54][i] + Math.sin(k * 8 + i) * 1.5;
      const y = 56 - (i % 3) * 5 - k * 24;
      if (y < 24) continue;
      glint(x, y - 1, "M"); glint(x - 1, y, "M"); glint(x + 1, y, "M"); glint(x, y + 1, "M");
      if (i % 3 === 0) glint(x, y, "W");
    }
    seg(11, 29, 10, 42, 0.7, 0.7, "8"); seg(12, 46, 14, 49, 0.7, 0.7, "8");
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
return hatching_egg_toy_16bit;
}
]);
