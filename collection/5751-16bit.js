window.pixelBatch("5751-16bit",[
function(){
const stamina_bolt_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const hop = [0, -2, -3, -2, 0, 0, -1, 0];
    let cells = 5, partial = 0, by = 0, lost = false;
    if (f >= 12 && f < 24) { cells = 4; lost = f < 18; }
    else if (f >= 24 && f < 40) { cells = 4; partial = Math.floor((f - 23) / 2); }
    if (f >= 40 || f < 8) by = hop[f % 8];
    const full = cells === 5;
    // 稲妻
    layer(() => {
      poly([[37, 6 + by], [20, 28 + by], [31, 28 + by], [25, 44 + by], [48, 20 + by], [36, 20 + by], [45, 6 + by]], "n");
      poly([[38, 7 + by], [22, 27 + by], [33, 27 + by], [28, 39 + by], [45, 21 + by], [34, 21 + by], [42, 7 + by]], (x, y) => x + (y - by) * 0.6 < 49 ? "p" : "o");
    });
    seg(37, 9 + by, 27, 23 + by, 0.8, 0.8, "W");
    // ゲージ枠
    const gy = 49 + (full ? Math.round(by / 2) : 0);
    layer(() => {
      rect(6, gy, 56, 13, "B");
      rect(7, gy, 54, 1, "D");
      rect(7, gy + 12, 54, 1, "A");
      rect(8, gy + 2, 52, 9, "A");
    });
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 10;
      rect(x, gy + 3, 9, 7, "k");
      let w = k < cells ? 9 : k === cells ? Math.min(9, partial) : 0;
      if (w > 0) {
        rect(x, gy + 3, w, 7, "o");
        rect(x, gy + 3, w, 2, "p");
        rect(x, gy + 8, w, 2, "n");
        if (w > 3) rect(x + 1, gy + 3, 2, 1, "W");
      }
      if (lost && k === 4) rect(x, gy + 3, 9, 7, f % 2 ? "e" : "p");
    }
    if (lost) {
      const d = f - 12;
      puff(52 + d, gy - 2 - d, 1.5, "o", "n");
      puff(57 - d * 0.3, gy - 3 - d * 1.3, 1, "p");
    }
    const tw = Math.floor(f / 4) % 3;
    if (full) {
      sparkle(13, 16 + tw * 2, tw === 1 ? 3 : 2, "p", "o");
      sparkle(55, 30 - tw * 2, tw === 2 ? 3 : 2, "p", "o");
      sparkle(53, 8 + tw, 1, "p");
    } else {
      sparkle(14, 36, 1 + (tw === 0), "p", "o");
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
return stamina_bolt_16bit;
},
function(){
const sauna_hut_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const t = f / 48;
    // 湖面
    ell(34, 57, 29, 6, "7");
    for (let k = 0; k < 6; k++) {
      const x = 9 + k * 9 + Math.round(2 * Math.sin(TAU * t * 2 + k));
      rect(x, 58 + (k % 2) * 2, 5, 1, k % 2 ? "9" : "8");
    }
    // 桟橋
    for (const px of [14, 30, 46, 56]) rect(px, 52, 3, 9, "f");
    layer(() => {
      rect(7, 49, 55, 5, "i");
      rect(7, 49, 55, 1, "j");
      rect(7, 53, 55, 1, "g");
      for (let x = 14; x < 62; x += 8) rect(x, 50, 1, 3, "g");
    });
    // 煙突
    layer(() => { rect(39, 12, 7, 14, "B"); rect(39, 12, 2, 14, "C"); rect(38, 11, 9, 3, "A"); });
    // 壁
    layer(() => {
      poly([[13, 49], [13, 29], [30, 17], [48, 29], [48, 49]], "k");
      for (let x = 17; x < 48; x += 5) { rect(x, 19, 1, 30, (lx, ly, sx, sy) => sy > 29 - (17 - Math.abs(sx - 30)) * 0.6 ? "K" : null); rect(x + 1, 30, 1, 19, "l"); }
    });
    // 屋根
    layer(() => {
      path([[8, 31], [30, 16]], 2.6, 2.6, "ABC");
      path([[30, 16], [53, 31]], 2.6, 2.6, "ABC");
    });
    // 丸窓
    layer(() => { ell(23, 37, 7, 7, "ghij"); });
    ell(23, 37, 4.6, 4.6, "o");
    ell(22, 36, 2.6, 2.4, "p");
    rect(23, 33, 1, 9, "g");
    rect(19, 37, 9, 1, "g");
    // 扉と隙間の明かり
    layer(() => { rect(34, 32, 11, 17, "h"); rect(35, 33, 3, 15, "i"); rect(34, 36, 11, 1, "g"); rect(34, 44, 11, 1, "g"); });
    rect(45, 33, 2, 16, "o");
    rect(45, 37, 1, 9, "p");
    rect(42, 40, 2, 2, "o");
    // 手桶
    layer(() => { rect(52, 43, 6, 6, "i"); rect(52, 45, 6, 1, "f"); rect(52, 43, 2, 6, "j"); });
    // 煙
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      puff(43 + p * 13 + Math.sin(p * 7) * 1.5, 9 - p * 4, 2 + Math.sin(p * Math.PI) * 2.2, "E", "D");
    }
    // 蒸気
    for (let k = 0; k < 3; k++) {
      const p = (t * 3 + k / 3) % 1;
      puff(47 + p * 8, 46 - p * 14 + Math.sin(p * 9 + k) * 1.2, 1 + Math.sin(p * Math.PI) * 1.8, "W", "E");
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
return sauna_hut_16bit;
},
function(){
const bandolier_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const ph = TAU * f / 48;
    const sway = Math.sin(ph) * 3;
    const A = [13, 11], B = [30 - sway, 40 + sway], C = [56, 55];
    const at = t => bez(A, B, C, t);
    const dir = t => {
      const p = at(t - 0.02), q = at(t + 0.02), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
      return [dx / l, dy / l];
    };
    // 帯
    path(curve(A, B, C, 14), 5.5, 5.5, "fghhi");
    const lit = Math.floor(f / 4) % 8 - 0;
    for (let k = 0; k < 7; k++) {
      const t = 0.13 + k * 0.123;
      const p = at(t), d = dir(t), n = [d[1], -d[0]];
      const P = s => [p[0] + n[0] * s, p[1] + n[1] * s];
      const on = k === lit;
      layer(() => {
        const a = P(-7), b = P(5), c = P(7.5), e = P(10);
        seg(a[0], a[1], b[0], b[1], 2.3, 2.3, on ? "nopW" : "mnop");
        seg(b[0], b[1], c[0], c[1], 1.8, 1.6, on ? "iUp" : "QRT");
        seg(c[0], c[1], e[0], e[1], 1.5, 0.5, on ? "iUp" : "QRT");
        const r = P(-7.5), s = P(-6.5);
        seg(r[0], r[1], s[0], s[1], 2.7, 2.7, on ? "nop" : "mno");
      });
      const l0 = P(-1.5), l1 = P(1.5);
      layer(() => {
        seg(l0[0] - d[0] * 3, l0[1] - d[1] * 3, l0[0] + d[0] * 3, l0[1] + d[1] * 3, 1.4, 1.4, "ghi");
      }, "f");
      if (on) { const q = P(3); sparkle(q[0], q[1], 2, "p", "o"); }
    }
    // 留め金と端の金具
    const e = at(0.02), z = at(0.98);
    layer(() => {
      ell(e[0], e[1], 6.5, 6.5, "mnop");
      ell(e[0], e[1], 3, 3, "g");
      rect(Math.round(e[0]) - 1, Math.round(e[1]) - 6, 2, 8, "p");
    });
    layer(() => { ell(z[0], z[1], 5, 5, "ABCDE"); ell(z[0], z[1], 2, 2, "A"); });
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
return bandolier_16bit;
},
function(){
const tatzelwurm_16bit = (() => {
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const ph = TAU * f / 48;
    const rise = Math.round(2.5 + 2.5 * Math.cos(ph));
    const hy = 23 - rise;
    const hiss = f < 16 || f >= 44;
    const scales = (lx, ly, x, y) => ((x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 || y % 3 === 0) && (x + y) % 2 === 0;
    const body = (pts, r0, r1) => {
      path(pts, r0, r1, "12334");
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if ((g[i] === "3" || g[i] === "4") && scales(0, 0, x, y)) g[i] = g[i] === "4" ? "3" : "2";
      }
    };
    // 長い胴（右へ大きくうねって岩陰へ）
    const wag = Math.sin(ph * 2) * 2;
    layer(() => body(curve([50, 56], [66, 50], [58 + wag, 40], 10), 5.5, 1.2));
    layer(() => body([[53, 54], [54, 46], [51, 39], [45, 36], [38, 38], [34, 44], [34, 48]].reverse(), 6, 6));
    layer(() => {
      body(curve([36, 46], [22, 44], [23, hy + 9], 10), 6, 6);
      path(curve([33, 47], [21, 45], [21, hy + 10], 10), 2.2, 2.4, "mnoo");
    });
    // 頭
    layer(() => {
      poly([[11, hy - 3], [11, hy - 15], [20, hy - 8]], "i");
      poly([[25, hy - 8], [34, hy - 15], [34, hy - 2]], "h");
      poly([[13, hy - 6], [13, hy - 11], [17, hy - 8]], "x");
      poly([[28, hy - 8], [32, hy - 11], [32, hy - 6]], "x");
      ell(22.5, hy, 12, 10, "hiijj");
      ell(11.5, hy + 3, 3, 3.5, "ij");
      ell(33.5, hy + 3, 3, 3.5, "hi");
    });
    for (const x of [19, 22, 25]) rect(x, hy - 9, 2, x === 22 ? 5 : 3, "g");
    ell(22.5, hy + 4.5, 6.5, 4.5, "tuv");
    // 目
    for (const ex of [17, 28]) {
      ell(ex, hy - 1, 3.6, 3.2, "K");
      ell(ex, hy - 1, 2.6, 2.3, "op");
      rect(ex, hy - 3, 1, 5, "K");
      dot(ex - 1, hy - 2, "W");
    }
    line(13, hy - 6, 20, hy - 4, "f");
    line(32, hy - 6, 25, hy - 4, "f");
    rect(21, hy + 2, 3, 2, "x");
    if (hiss) {
      ell(22.5, hy + 6.5, 4, 3.2, "K");
      ell(22.5, hy + 8, 2.2, 1.4, "c");
      rect(20, hy + 4, 1, 3, "W");
      rect(25, hy + 4, 1, 3, "W");
      const k = Math.floor(f / 2) % 2;
      pline(8 - k, hy + 9, 5 - k, hy + 11, "B");
      pline(9 - k, hy + 13, 6 - k, hy + 16, "B");
      pline(37 + k, hy + 9, 41 + k, hy + 11, "B");
    } else {
      line(22, hy + 4, 22, hy + 5, "g");
      line(20, hy + 6, 22, hy + 5, "g");
      line(22, hy + 5, 25, hy + 6, "g");
    }
    for (const s of [-1, 1]) {
      pline(22 + s * 7, hy + 3, 22 + s * 15, hy + 1, "E");
      pline(22 + s * 7, hy + 5, 22 + s * 14, hy + 6, "E");
    }
    // 短い前脚
    for (const [sx, px] of [[21, 13], [27, 36]]) {
      layer(() => {
        seg(sx, hy + 15, px, hy + 19, 3, 2.6, "234");
        ell(px, hy + 20, 3.6, 3, "ij");
      });
      for (const d of [-2, 0, 2]) glint(px + d, hy + 23, "W");
    }
    // 岩
    layer(() => {
      poly([[6, 62], [9, 54], [19, 50], [28, 53], [34, 49], [46, 52], [55, 50], [61, 57], [62, 62]], "B");
      poly([[9, 55], [19, 51], [27, 54], [20, 57]], "D");
      poly([[34, 50], [45, 53], [40, 57], [30, 54]], "C");
      poly([[55, 51], [60, 57], [53, 56]], "C");
      poly([[20, 57], [27, 54], [30, 61], [22, 61]], "A");
      poly([[45, 54], [53, 56], [50, 61], [42, 61]], "A");
    });
    rect(10, 59, 5, 2, "3");
    rect(36, 59, 4, 2, "2");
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
return tatzelwurm_16bit;
},
function(){
const locksmith_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const open = f >= 28;
    const lift = !open ? 0 : f === 28 ? 3 : f === 29 ? 6 : f < 44 ? 5 : Math.max(0, 5 - (f - 43));
    const jig = f < 26 ? Math.round(Math.sin(f * Math.PI / 3)) : 0;
    // 床
    ell(34, 60, 28, 3, "B");
    // 掛け金
    layer(() => {
      path([[42, 33], [42, 20 - lift], [45, 15 - lift], [50, 13 - lift], [55, 15 - lift], [57, 20 - lift], [57, open ? 27 - lift : 33]], 2.6, 2.6, "BCDE");
    });
    // 錠前
    layer(() => {
      poly([[37, 29], [62, 29], [62, 52], [57, 59], [42, 59], [37, 52]], "n");
      poly([[39, 31], [60, 31], [60, 50], [55, 56], [44, 56], [39, 50]], "o");
      rect(39, 31, 21, 3, "p");
      rect(39, 31, 3, 18, "p");
      rect(56, 36, 4, 15, "n");
    });
    for (const [x, y] of [[43, 36], [55, 36], [44, 52], [54, 52]]) { rect(x, y, 2, 2, "m"); dot(x, y, "p"); }
    ell(49.5, 42, 4.5, 4.5, "K");
    poly([[48, 43], [51, 43], [53, 51], [46, 51]], "K");
    // 脚
    layer(() => {
      seg(16, 49, 28, 49, 4.5, 4, "67788");
      seg(28, 49, 27, 57, 4, 3.2, "677");
      seg(16, 50, 10, 57, 4.5, 3, "667");
      ell(30, 58, 5, 3, "fgh");
      ell(10, 58, 5, 3, "fgh");
    });
    // 胴
    layer(() => {
      seg(16, 47, 24, 36, 7, 7.5, "12334");
      poly([[20, 37], [29, 36], [28, 49], [18, 50]], "h");
      rect(20, 45, 8, 1, "f");
    });
    // 鍵束
    const sw = Math.round(Math.sin(TAU * f / 16) * 1.5);
    layer(() => { ell(16, 48, 3.8, 3.8, "o"); ell(16, 48, 2, 2, "f"); });
    layer(() => {
      for (const [dx, len, col] of [[-3, 6, "o"], [0, 8, "D"], [3, 7, "n"]]) {
        line(16 + dx * 0.5, 51, 16 + dx + sw, 51 + len, col);
        rect(17 + dx + sw, 50 + len - 1, 2, 1, col);
      }
    });
    // 頭
    layer(() => {
      ell(28, 28, 10, 9.5, "MNOOP");
      ell(26, 22, 11, 6, "fghh");
      ell(19.5, 27, 4, 6, "fgh");
      ell(27, 19, 9, 4.5, "6778");
      rect(27, 20, 14, 3, "7");
    });
    rect(28, 20, 12, 1, "9");
    layer(() => ell(25, 30, 2.8, 3, "NOP"));
    dot(25, 30, "M");
    if (open) {
      line(31, 28, 32, 27, "K"); line(32, 27, 34, 28, "K");
    } else {
      rect(32, 27, 2, 3, "K"); dot(32, 27, "W");
    }
    line(31, 25, 35, 24 + (open ? 0 : 1), "f");
    rect(30, 32, 3, 1, "x");
    line(34, 34, 36, open ? 33 : 34, "g");
    // 腕と道具
    layer(() => {
      path([[22, 37], [29, 45], [38, 45 + jig]], 3.8, 2.8, "1233");
      ell(39, 45 + jig, 3, 2.8, "NOP");
    });
    line(41, 44 + jig, 49, 43, "E");
    line(41, 48 - jig, 46, 48, "D");
    line(46, 48, 49, 46, "D");
    if (!open && f % 8 < 4) {
      pline(34, 14, 33, 11, "B"); pline(38, 16, 40, 13, "B");
    }
    if (open && f < 40) {
      const r = f % 4 < 2 ? 3 : 2;
      sparkle(59, 11, r, "o", "n");
      sparkle(35, 13, 5 - r, "o");
      pline(62, 22, 64, 20, "n");
      pline(62, 27, 65, 27, "n");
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
return locksmith_16bit;
},
function(){
const storage_full_16bit = (() => {
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const t = (f + 30) % 48;
    const level = Math.min(1, 0.12 + t / 30);
    const over = t >= 27;
    const hot = level > 0.72;
    const shake = over && t < 42 ? (f % 2) : 0;
    const doc = (x, y, a) => {
      layer(() => {
        xf(a, x, y, 0, 0);
        poly([[x - 4, y - 5], [x + 2, y - 5], [x + 4, y - 3], [x + 4, y + 5], [x - 4, y + 5]], "v");
        poly([[x + 2, y - 5], [x + 4, y - 3], [x + 2, y - 3]], "D");
        rect(x - 2, y - 2, 4, 1, "8");
        rect(x - 2, y, 5, 1, "C");
        rect(x - 2, y + 2, 5, 1, "C");
        xf(0, 0, 0, 0, 0);
      });
    };
    if (over) {
      const p = (t - 27) / 21;
      doc(24 - p * 14, 18 - Math.sin(p * 2.6) * 9 + p * p * 30, -p * 4);
    }
    // 保存箱
    layer(() => {
      poly([[14 + shake, 28], [20 + shake, 21], [51 + shake, 21], [45 + shake, 28]], "D");
      poly([[45 + shake, 28], [51 + shake, 21], [51 + shake, 53], [45 + shake, 61]], "B");
      rect(14 + shake, 28, 32, 34, "C");
      rect(14 + shake, 28, 32, 2, "E");
      rect(14 + shake, 28, 2, 34, "D");
      rect(14 + shake, 59, 32, 3, "B");
    });
    rect(21 + shake, 23, 23, 3, "A");
    // 目盛り窓
    layer(() => { rect(18 + shake, 32, 19, 26, "A"); });
    const h = Math.round(24 * level);
    const col = hot ? ["b", "d", "e"] : level > 0.45 ? ["n", "o", "p"] : ["2", "3", "4"];
    rect(19 + shake, 57 - h, 17, h, col[1]);
    rect(19 + shake, 57 - h, 17, 2, col[2]);
    rect(32 + shake, 57 - h, 4, h, col[0]);
    for (let y = 37; y < 57; y += 5) { rect(19 + shake, y, 5, 1, "K"); }
    rect(21 + shake, 35, 1, 6, "E");
    for (let k = 0; k < 3; k++) rect(40 + shake, 46 + k * 4, 3, 2, k === 0 && hot && f % 4 < 2 ? "e" : k === 1 ? "4" : "A");
    if (over) {
      const p = ((t - 30 + 48) % 48) / 18;
      if (p < 1) doc(36 + p * 20, 17 - Math.sin(p * 2.4) * 8 + p * p * 36, p * 4);
      doc(30 + shake, 17 - (t % 4 < 2 ? 2 : 0), 0.3);
    } else if (t < 22) {
      doc(30, 9 + (t % 11), 0);
    }
    // 三角の注意
    const lit = over && t % 6 < 4;
    layer(() => {
      poly([[53, 30], [63, 48], [43, 48]].map(q => [q[0], q[1] - 6]), lit ? "o" : hot ? "n" : "B");
      rect(52, 30, 3, 6, "K");
      rect(52, 38, 3, 2, "K");
    });
    if (lit) {
      pline(52, 19, 52, 16, "n");
      pline(61, 26, 64, 23, "n");
      pline(62, 34, 65, 34, "n");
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
return storage_full_16bit;
},
function(){
const yeti_crab_16bit = (() => {
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const ph = TAU * f / 48;
    // 熱水噴出孔
    layer(() => {
      poly([[5, 62], [9, 52], [8, 45], [13, 46], [14, 53], [21, 57], [47, 57], [54, 52], [55, 41], [61, 42], [60, 51], [63, 62]], "A");
      poly([[9, 52], [8, 46], [11, 47], [13, 58], [9, 60]], "B");
      poly([[55, 42], [58, 43], [57, 55], [53, 58]], "B");
      rect(22, 58, 20, 2, "B");
    });
    rect(9, 45, 3, 1, "R");
    rect(56, 41, 4, 1, "R");
    // 脚
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const m = Math.sin(ph * 2 + k * 2 + s) * 1.2;
        const kx = 34 + s * (16 + k * 1.5), ky = 40 + k * 5 + m;
        layer(() => path([[34 + s * 8, 41 + k * 3], [kx, ky], [34 + s * (19 - k), 50 + k * 4]], 2, 1.2, "Ctuv"));
      }
    }
    // はさみ腕
    for (const s of [-1, 1]) {
      const w = Math.sin(ph + (s > 0 ? Math.PI : 0));
      const sh = [34 + s * 9, 38];
      const el = [34 + s * (22 + w), 34 - w * 2];
      const wr = [34 + s * (18 - w * 2), 19 - w * 4];
      layer(() => path([sh, el], 3.5, 3.5, "stuv"));
      layer(() => {
        path([el, wr], 4.2, 5, "mnoop");
        ell(wr[0], wr[1], 5.5, 6, "mnoop");
        const o = 1 + (Math.sin(ph * 2 + s) > 0 ? 2 : 0);
        path([[wr[0] - 3, wr[1] - 3], [wr[0] - 4 - o * 0.5, wr[1] - 9], [wr[0] - 1, wr[1] - 12]], 2.4, 0.8, "tuv");
        path([[wr[0] + 3, wr[1] - 3], [wr[0] + 4 + o * 0.5, wr[1] - 9], [wr[0] + 1, wr[1] - 12]], 2.4, 0.8, "stu");
      });
      // 毛
      for (let k = 0; k <= 10; k++) {
        const q = k / 10;
        const x = el[0] + (wr[0] - el[0]) * q, y = el[1] + (wr[1] - el[1]) * q;
        const j = Math.sin(k * 2.3 + ph * 3);
        line(x + s * 3, y, x + s * (6 + j), y + 3, k % 2 ? "o" : "p");
        if (k % 3 === 0) line(x - s * 2, y, x - s * 5, y + 3, "n");
        dot(x + j, y, "p");
      }
    }
    // 胴
    layer(() => {
      ell(34, 43, 12.5, 11, "Cstuvv");
      ell(34, 34, 7, 6, "tuvW");
    });
    line(25, 43, 34, 47, "s");
    line(34, 47, 43, 43, "s");
    line(28, 51, 40, 51, "s");
    for (const [x, y] of [[26, 46], [30, 49], [38, 49], [42, 46], [34, 52]]) { line(x, y, x, y + 2, "o"); dot(x + 1, y, "p"); }
    for (const x of [30, 37]) { rect(x, 33, 2, 3, "K"); dot(x, 33, "W"); }
    rect(28, 37, 2, 1, "x");
    rect(39, 37, 2, 1, "x");
    line(33, 38, 35, 38, "M");
    // 泡
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 * (1 + k % 2) + k * 0.37) % 1;
      const bx = (k % 2 ? 58 : 10) + Math.sin(p * 9 + k) * 2 + (k === 4 ? 24 : 0);
      const by = k === 4 ? 22 - p * 18 : 42 - p * 36;
      const r = 1 + (k % 3) * 0.6;
      puff(bx, by, r, "9", "8");
      glint(bx - 0.5, by - 0.5, "W");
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
return yeti_crab_16bit;
},
function(){
const vascular_stent_16bit = (() => {
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const t = (f + 30) % 48;
    const o = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 42 ? 1 : (48 - t) / 6;
    const e = o * o * (3 - 2 * o);
    const cy = 34;
    const half = x => {
      const d = Math.abs(x - 34);
      const k = d < 13 ? 1 : d > 22 ? 0 : 0.5 + 0.5 * Math.cos((d - 13) / 9 * Math.PI);
      return 14 + (6 + 12 * e - 14) * k;
    };
    for (let x = 6; x <= 61; x++) {
      const h = Math.round(half(x));
      rect(x, cy - h - 5, 1, 2, "e");
      rect(x, cy - h - 3, 1, 3, "c");
      rect(x, cy - h, 1, h * 2 + 1, "a");
      rect(x, cy - h, 1, 2, "b");
      rect(x, cy + h + 1, 1, 3, "c");
      rect(x, cy + h + 4, 1, 2, "b");
      if (x % 7 === 3) { rect(x, cy - h - 3, 2, 1, "d"); rect(x, cy + h + 2, 2, 1, "d"); }
    }
    // 断面の端
    for (const x of [7, 60]) {
      const h = Math.round(half(x));
      layer(() => { ell(x, cy, 3.5, h + 5.5, "cde"); ell(x, cy, 2, h + 0.5, "a"); });
    }
    // 網の筒
    const h0 = Math.round(half(34));
    const r = h0 - 0.5;
    for (let k = 0; k < 3; k++) {
      const x = 19 + k * 10, m = x + 5, x2 = x + 10;
      for (const [a, b] of [[-1, 0], [0, 1]]) {
        const ya = cy + a * r, yb = cy + b * r, ym = (ya + yb) / 2;
        line(x, ym, m, ya, "E"); line(m, ya, x2, ym, "D");
        line(x, ym, m, yb, "D"); line(m, yb, x2, ym, "C");
      }
    }
    line(19, cy - r, 49, cy - r, "E");
    line(19, cy + r, 49, cy + r, "C");
    // 血の粒
    for (let k = 0; k < 5; k++) {
      const x = 11 + ((k * 48 / 5 + f * (k % 2 ? 2 : 1)) % 48);
      const lane = [-0.45, 0.4, -0.05, -0.5, 0.45][k];
      const y = cy + lane * (half(x) - 2);
      layer(() => { ell(x, y, 4, 3.2, "cdee"); rect(Math.round(x) - 1, Math.round(y), 3, 1, "c"); }, "x");
    }
    if (o > 0 && o < 1) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const x of [27, 41]) {
        pline(x, 8 - d + 2, x, 4 - d + 2, "c"); pline(x - 2, 7 - d, x, 4 - d + 1, "c"); pline(x + 2, 7 - d, x, 4 - d + 1, "c");
        pline(x, 58 + d, x, 62 + d, "c"); pline(x - 2, 60 + d, x, 62 + d, "c"); pline(x + 2, 60 + d, x, 62 + d, "c");
      }
    } else if (o === 1) {
      sparkle(22, cy - h0 + 1, f % 8 < 4 ? 2 : 1, "E");
      sparkle(46, cy + h0 - 1, f % 8 < 4 ? 1 : 2, "E");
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
return vascular_stent_16bit;
},
function(){
const belly_button_16bit = (() => {
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const wob = f >= 10 && f < 34 ? Math.sin((f - 10) * Math.PI / 4) * (1 - (f - 10) / 24) : 0;
    const breath = Math.sin(TAU * f / 48) * 0.6;
    const rx = 23 + wob * 2.2 + breath, ry = 22 - wob * 2 - breath * 0.5;
    const cy = 35 + Math.round(wob);
    const poke = f < 10 ? (f < 4 ? (f + 1) / 4 : f < 7 ? 1 : (10 - f) / 4) : 0;
    const dent = f < 4 ? 0 : f < 18 ? 1 - (f - 4) / 14 : 0;
    // 胴体とおなか
    poly([[17, 12], [49, 12], [47, 24], [53, 55], [13, 55], [19, 24]], (x, y) => x < 20 ? "O" : x > 46 ? "N" : "O");
    ell(33, cy + 2, rx - 2, ry - 3, "NOOOPPP");
    line(19, 22, 17, 32, "N"); line(47, 22, 49, 32, "M");
    // ズボン
    layer(() => {
      poly([[11, 52], [22, 54], [33, 55], [45, 54], [55, 52], [53, 62], [13, 62]], "7");
      poly([[11, 52], [22, 54], [33, 55], [45, 54], [55, 52], [55, 55], [33, 58], [11, 55]], "8");
      rect(14, 60, 39, 2, "6");
    });
    ell(33, 58, 2.3, 2.3, "nop");
    // まくれたシャツ
    layer(() => {
      poly([[14, 6], [52, 6], [57, 17], [48, 19], [33, 17 + Math.round(wob)], [18, 19], [9, 17]], "3");
      poly([[15, 7], [28, 7], [24, 13], [12, 15]], "4");
      rect(12, 14, 43, 2, "v");
      rect(20, 6, 3, 12, "v");
      rect(43, 6, 3, 12, "2");
    });
    // おへそ
    const ny = cy + 3 + Math.round(wob);
    ell(33, ny, 4.6, 3.8, "N");
    ell(33, ny + 0.5, 3, 2.6, "M");
    ell(33, ny, 1.8, 1.5, "g");
    line(30, ny - 4, 36, ny - 4, "N");
    line(31, ny + 5, 35, ny + 5, "P");
    ell(22, cy - 6, 3.5, 5, "P");
    dot(21, cy - 9, "v"); dot(20, cy - 7, "v");
    // 指の跡
    if (dent > 0) {
      ell(46, cy + 6, 4 * dent + 0.5, 3.2 * dent + 0.5, "M");
      ell(46.5, cy + 6.5, 2.8 * dent, 2.2 * dent, "N");
    }
    // 指
    if (f < 12 || f >= 44) {
      const k = f >= 44 ? (f - 44) / 6 : f < 7 ? poke || 0.5 : Math.max(0, (12 - f) / 6);
      const tx = 56 - k * 9, ty = cy + 14 - k * 7;
      layer(() => {
        seg(tx, ty, 59, cy + 17, 3, 3.8, "NOPP");
        ell(59, cy + 19, 4.5, 4.5, "MNOP");
      });
      dot(tx - 1, ty - 1, "v");
    }
    if (f >= 10 && f < 30 && f % 4 < 3) {
      pline(7, cy - 4, 5, cy - 1, "N"); pline(5, cy - 1, 7, cy + 2, "N");
      pline(60, cy - 4, 62, cy - 1, "N"); pline(62, cy - 1, 60, cy + 2, "N");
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
return belly_button_16bit;
},
function(){
const blindfold_tag_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3a2b47", l: "#5a4a6c", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#4a2320", g: "#733828", h: "#9c5434", i: "#c47a45", j: "#e3a566",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    1: "#14453d", 2: "#1f6e4a", 3: "#3a9a4c", 4: "#72c24e", 5: "#bde66a",
    6: "#1d2f6b", 7: "#2a55a8", 8: "#3f86d6", 9: "#6fbcf0", 0: "#c2ecff",
    A: "#2e3346", B: "#545c76", C: "#8893b6", D: "#b9c4de", E: "#e6eefc",
    Q: "#a8401c", R: "#e06a22", T: "#ff9c32", U: "#ffc46a",
    M: "#a85f4a", N: "#d98e68", O: "#f4b78a", P: "#ffd9b3",
    V: "#3a2358", X: "#623a8c", Y: "#9560c0", Z: "#c99ae8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const TAU = Math.PI * 2;
  // 絵は68px基準で描き、余白ぶんだけ中央へ寄せる
  const O = (S - 68) >> 1;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = O, TY = O;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = (tx || 0) + O; TY = (ty || 0) + O;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, x - O, y - O);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // ramp は暗から明の順。1文字ならベタ塗り
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分。ramp が複数文字なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    let nx = -ddy / L, ny = ddx / L;
    if (nx * 0.5 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    const n = ramp.length;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / (L * L);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor(((px * nx + py * ny) / r * 0.5 + 0.5) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function path(pts, r0, r1, ramp) {
    const m = pts.length - 1;
    for (let i = 0; i < m; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp);
    }
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(a, b, c, i / k));
    return out;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁取りを付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // ここから下は縁取りの後に重ねる効果用
  function glint(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function pline(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) glint(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function puff(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) glint(x, y, c2 && dx * 0.5 + dy > r * 0.35 ? c2 : c);
      }
    }
  }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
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
  function scene(f) {
    const ph = TAU * f / 24;
    const step = Math.sin(ph);
    const bob = Math.abs(step) > 0.7 ? 0 : -1;
    const lean = Math.round(Math.sin(TAU * f / 48) * 2);
    const x0 = 26 + lean;
    ell(x0 + 2, 61, 17, 2.5, "B");
    // 奥の腕と脚
    layer(() => {
      path([[x0 + 3, 36 + bob], [x0 + 16, 36 + bob - step * 2], [x0 + 24, 34 + bob - step * 3]], 3, 2.4, "MNN");
      ell(x0 + 26, 34 + bob - step * 3, 3, 3, "MNO");
      seg(x0, 46 + bob, x0 - 6 * step, 58 - Math.max(0, -step) * 3, 3.5, 2.6, "667");
      ell(x0 - 6 * step + 2, 59 - Math.max(0, -step) * 3, 4.5, 2.5, "fg");
    });
    layer(() => {
      seg(x0, 46 + bob, x0 + 6 * step, 58 - Math.max(0, step) * 3, 3.8, 2.8, "778");
      ell(x0 + 6 * step + 2, 59 - Math.max(0, step) * 3, 4.8, 2.7, "fgh");
    });
    // 胴
    layer(() => {
      seg(x0, 35 + bob, x0, 45 + bob, 6.5, 7, "mnoop");
      rect(x0 - 6, 39 + bob, 13, 2, "8");
      rect(x0 - 6, 43 + bob, 13, 2, "8");
    });
    // 布の結び目
    const fl = Math.round(Math.sin(ph * 2) * 2);
    layer(() => {
      path([[x0 - 10, 21 + bob], [x0 - 15, 23 + bob + fl], [x0 - 19, 22 + bob - fl]], 2.6, 1.4, "bcd");
      path([[x0 - 10, 22 + bob], [x0 - 13, 29 + bob - fl], [x0 - 17, 31 + bob + fl]], 2.4, 1.2, "abc");
    });
    // 頭
    layer(() => {
      ell(x0 + 1, 21 + bob, 12, 12, "MNOOPP");
      ell(x0 - 1, 14 + bob, 13, 8, "fghhi");
      ell(x0 - 8, 22 + bob, 5.5, 9, "fghh");
      poly([[x0 + 2, 9 + bob], [x0 + 13, 14 + bob], [x0 + 12, 19 + bob], [x0 + 6, 15 + bob]], "h");
      path([[x0 - 1, 8 + bob], [x0 + 3, 4 + bob], [x0 + 7, 6 + bob]], 1.6, 0.7, "hi");
    });
    layer(() => ell(x0 - 2, 25 + bob, 2.8, 3, "NOP"));
    layer(() => {
      rect(x0 - 11, 18 + bob, 25, 6, "c");
      rect(x0 - 11, 18 + bob, 25, 2, "d");
      rect(x0 - 11, 23 + bob, 25, 1, "a");
      ell(x0 - 10, 21 + bob, 3, 3.4, "bcd");
    });
    line(x0 + 4, 20 + bob, x0 + 11, 20 + bob, "e");
    rect(x0 + 6, 26 + bob, 3, 2, "x");
    ell(x0 + 10, 29 + bob, 1.6, f % 24 < 12 ? 1.8 : 0.9, "a");
    // 手前の腕
    const hy = 37 + bob + step * 3;
    layer(() => {
      path([[x0, 36 + bob], [x0 + 11, 41 + bob + step], [x0 + 20, hy + 2]], 3.6, 2.6, "noop");
      seg(x0 + 17, hy + 2, x0 + 23, hy + 1, 2.4, 2.4, "NOP");
      ell(x0 + 24, hy + 1, 3.4, 3.4, "NOPP");
      seg(x0 + 24, hy - 1, x0 + 27, hy - 4, 1.2, 1, "OP");
      seg(x0 + 25, hy + 1, x0 + 29, hy, 1.2, 1, "OP");
    });
    // 手拍子
    const clap = (x, y, p) => {
      const gap = p < 4 ? 3 - p : 1;
      const hand = s => {
        for (let r = -3; r <= 3; r++) for (let c = 0; c < 3; c++) {
          if ((c === 2 && Math.abs(r) > 2)) continue;
          glint(x + s * (gap + c), y + r + c * 0.5, c === 2 || Math.abs(r) === 3 ? "M" : "P");
        }
      };
      hand(-1); hand(1);
      if (p >= 3 && p < 8) {
        pline(x, y - 6, x, y - 8, "R");
        pline(x - 5, y - 5, x - 6, y - 7, "R");
        pline(x + 5, y - 5, x + 6, y - 7, "R");
      }
    };
    clap(57, 14, (f + 2) % 12);
    clap(56, 54, (f + 8) % 12);
    clap(8, 47, (f + 5) % 12);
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
return blindfold_tag_16bit;
}
]);
