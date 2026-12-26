window.pixelBatch("5771-16bit",[
function(){
const butter_dish_16bit = (() => {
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
    const t = (f + 20) % 48;
    const ease = q => q * q * (3 - 2 * q);
    const up = t < 4 ? 0 : t < 14 ? ease((t - 4) / 10) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    const ly = Math.round(-17 * up);
    // 皿
    layer(() => {
      ell(34, 51, 28, 11, "CDEv");
      ell(34, 49, 28, 10, "DEvW");
      ell(34, 49, 23, 7.5, "D");
      ell(34, 50, 22, 6.5, "Ev");
    });
    // バター
    const scooped = t >= 22 && t < 46;
    layer(() => {
      poly([[18, 38], [24, 33], [50, 33], [45, 38]], "p");
      poly([[45, 38], [50, 33], [50, 46], [45, 52]], "n");
      rect(18, 38, 28, 15, "o");
      rect(18, 38, 2, 15, "p");
      rect(18, 50, 28, 3, "n");
      if (scooped) {
        ell(39, 35.5, 7, 2.5, "n");
        ell(38, 36.3, 5, 1.6, "o");
      }
    }, "m");
    line(22, 41, 30, 41, "p");
    // ふた
    layer(() => {
      const y = ly;
      poly([[11, 47 + y], [11, 33 + y], [14, 28 + y], [20, 25 + y], [48, 25 + y], [54, 28 + y], [57, 33 + y], [57, 47 + y]], (x, yy) => {
        const u = (x - 34) / 23;
        return u < -0.7 ? "v" : u < -0.55 ? "W" : u < 0.45 ? "v" : u < 0.75 ? "E" : "D";
      });
      rect(11, 44 + y, 47, 3, "E");
      rect(11, 46 + y, 47, 1, "C");
      rect(15, 29 + y, 4, 10, "W");
      rect(20, 27 + y, 26, 1, "W");
      for (let x = 14; x <= 54; x += 8) { rect(x, 41 + y, 4, 1, "8"); dot(x + 1, 40 + y, "9"); dot(x + 2, 42 + y, "9"); }
    }, "B");
    layer(() => {
      ell(34, 23.5 + ly, 7, 3.6, "DEvW");
    }, "B");
    // ナイフ
    let kx = 52, ky = 52, a = 0;
    if (t >= 14 && t < 22) { const q = (t - 14) / 8; kx = 52 - q * 14; ky = 52 - ease(q) * 16; }
    else if (t >= 22 && t < 31) { const q = Math.min(1, (t - 22) / 6); kx = 38 + q * 3; ky = 36 - ease(q) * 3; }
    else if (t >= 31 && t < 38) { const q = (t - 31) / 7; kx = 41 + q * 11; ky = 33 + q * 19; }
    layer(() => {
      poly([[kx - 3, ky - 1], [kx, ky - 3], [kx + 8, ky - 4], [kx + 8, ky + 1], [kx, ky + 2]], "j");
      line(kx, ky - 2, kx + 7, ky - 3, "U");
    });
    layer(() => seg(kx + 9, ky - 2, kx + 12, ky - 3, 2.6, 2.8, "fghh"));
    if (scooped && t < 35) {
      layer(() => { ell(kx, ky - 3, 4, 3, "nopp"); ell(kx + 1, ky - 3.5, 1.6, 1.2, "n"); }, "m");
    }
    if (up === 1) {
      const k = f % 8 < 4 ? 2 : 1;
      sparkle(10, 33, k, "o");
      sparkle(58, 36, 3 - k, "o");
    } else if (up === 0) {
      sparkle(21, 14, f % 4 < 2 ? 2 : 1, "o");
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
return butter_dish_16bit;
},
function(){
const sonic_cone_16bit = (() => {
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
    const t = f / 48;
    const jit = f % 4 < 2 ? 0 : 1;
    // 後方へ抜ける輪
    for (let k = 0; k < 2; k++) {
      const p = (t * 4 + k / 2) % 1;
      const x = 26 - p * 18, rx = 3.5 + p * 1.5, ry = 12 + p * 13;
      const col = p < 0.4 ? "0" : p < 0.7 ? "9" : "8";
      shape(x - rx, 34 - ry, x + rx, 34 + ry, (lx, ly) => {
        const d = Math.hypot((lx - x) / rx, (ly - 34) / ry);
        return d < 1.08 && d > (p < 0.5 ? 0.55 : 0.7) && lx <= x + 1 ? col : null;
      });
    }
    // 円錐雲
    layer(() => {
      poly([[56, 34], [37, 9], [32, 14], [31, 24], [32, 34], [31, 44], [32, 54], [37, 59]], (x, y) => {
        const s = (y - 34) / (3 + (56 - x) * 0.85);
        const stripe = Math.sin((y - 34) * 0.9 / Math.max(0.3, (56 - x) / 14) + 1) > 0.75;
        if (s < -0.45) return stripe ? "E" : "W";
        if (s < 0.1) return stripe ? "0" : "v";
        if (s < 0.6) return stripe ? "D" : "E";
        return stripe ? "9" : "0";
      });
      for (let k = 0; k < 7; k++) {
        const y = 11 + k * 7.6, x = 36 - Math.sin(k / 6 * Math.PI) * 4 + ((k + jit) % 2);
        ell(x, y, 3.6 + ((k + jit) % 2), 3.6, k < 3 ? "EvW" : k < 5 ? "DEv" : "90E");
      }
    }, "7");
    ell(35, 34, 3.5, 17, "90E");
    ell(35.5, 34, 2, 11, "89");
    // 光の機体
    layer(() => {
      poly([[18, 31], [44, 29], [63, 34], [44, 39], [18, 37]], "o");
      poly([[18, 32], [44, 31], [62, 34], [20, 34]], "p");
      poly([[20, 35], [62, 34], [44, 38], [20, 37]], "n");
      poly([[30, 31], [34, 23], [41, 30]], "C");
      poly([[30, 37], [34, 45], [41, 38]], "B");
    }, "6");
    ell(47, 33, 5, 1.6, "78");
    line(32, 34, 58, 34, "W");
    sparkle(61, 34, 3 - jit, "p", "o");
    pline(52, 27 - jit, 62, 31, "0");
    pline(52, 41 + jit, 62, 37, "0");
    // 噴射と流線
    const L = 6 + (f % 3) * 2;
    pline(17, 34, 17 - L, 34, "p");
    pline(17, 33, 17 - L + 3, 33, "o");
    pline(17, 35, 17 - L + 3, 35, "T");
    for (let k = 0; k < 4; k++) {
      const x = 60 - ((f * 4 + k * 13) % 52);
      const y = [8, 60, 14, 55][k];
      pline(Math.max(3, x - 7), y, Math.max(4, x), y, k % 2 ? "9" : "8");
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
return sonic_cone_16bit;
},
function(){
const moonbow_16bit = (() => {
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
    const t = f / 48;
    const inside = (x, y) => {
      const dx = Math.max(0, 12 - x, x - 55), dy = Math.max(0, 16 - y, y - 53);
      return dx * dx + dy * dy <= 66;
    };
    for (let y = 7; y <= 61; y++) for (let x = 4; x <= 63; x++) {
      if (!inside(x, y)) continue;
      let c = y < 24 ? "A" : "6";
      if (y >= 21 && y < 27 && (x + y) % 2 === 0) c = y < 24 ? "6" : "A";
      dot(x, y, c);
    }
    // 星
    for (const [x, y, o] of [[30, 11, 0], [44, 9, 3], [55, 17, 1], [39, 18, 5], [9, 30, 2], [58, 29, 4]]) {
      const b = (f + o * 4) % 24;
      dot(x, y, b < 8 ? "W" : "C");
      if (b < 4) { dot(x - 1, y, "C"); dot(x + 1, y, "C"); dot(x, y - 1, "C"); dot(x, y + 1, "C"); }
    }
    // 満月
    ell(18, 19, 9.5, 9.5, "7");
    ell(18, 19, 7.5, 7.5, "tuvvW");
    for (const [x, y] of [[16, 17], [21, 21], [17, 23]]) { rect(x, y, 2, 2, "t"); }
    // 白い虹
    const glow = Math.floor(t * 4 * 3) % 3;
    shape(4, 20, 63, 55, (x, y, sx, sy) => {
      if (!inside(sx, sy)) return null;
      const r = Math.hypot(x - 36, (y - 53) * 1.04);
      const ck = (sx + sy) % 2 === 0;
      const a = Math.atan2(53 - y, x - 36);
      const wave = Math.sin(a * 6 - TAU * t * 2) > 0.3;
      if (r > 30 || r < 20) return null;
      if (r > 28.5) return ck ? "7" : null;
      if (r > 27) return wave ? "x" : "s";
      if (r > 25.5) return wave ? "p" : "u";
      if (r > 24) return "v";
      if (r > 22.5) return wave ? "0" : "D";
      if (r > 21.5) return wave ? "Z" : "C";
      return ck ? "7" : null;
    });
    // 崖と滝
    poly([[4, 42], [11, 39], [14, 44], [15, 61], [4, 61]], (x, y, sx, sy) => inside(sx, sy) ? "A" : null);
    poly([[63, 36], [54, 35], [52, 40], [50, 61], [63, 61]], (x, y, sx, sy) => inside(sx, sy) ? "k" : null);
    line(54, 35, 62, 36, "C");
    line(52, 40, 50, 55, "B");
    for (let y = 37; y <= 55; y++) {
      for (let x = 54; x <= 59; x++) {
        const k = (y - f * 2 + x * 5 + 960) % 12;
        dot(x, y, k < 3 ? "W" : k < 6 ? "0" : x > 57 ? "8" : "9");
      }
    }
    // 水面
    shape(4, 55, 63, 61, (x, y, sx, sy) => {
      if (!inside(sx, sy)) return null;
      const w = (sx + (sy % 2 ? f : -f) + 480) % 12;
      return w < 3 && sy % 2 ? "8" : "7";
    });
    // 霧
    for (let k = 0; k < 9; k++) {
      const x = 10 + ((k * 6 + t * 48 * (1) ) % 48);
      const y = 54 + Math.sin(TAU * t + k * 2) * 1.5 - (k % 3);
      const r = 3 + (k % 3);
      shape(x - r, y - r, x + r, y + r, (lx, ly, sx, sy) => {
        if (Math.hypot(lx - x, ly - y) > r || !inside(sx, sy)) return null;
        return ly < y - r * 0.3 ? "E" : ly < y + r * 0.4 ? "D" : "C";
      });
    }
    for (let k = 0; k < 8; k++) {
      const p = (t * 2 + k * 0.31) % 1;
      glint(12 + k * 6 + Math.sin(p * 6 + k) * 2, 50 - p * 10, p < 0.5 ? "E" : "C");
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
return moonbow_16bit;
},
function(){
const adze_16bit = (() => {
  const S = 74;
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
    const t = f % 24;
    const lift = t < 3 ? 0.1 * t : t < 16 ? 0.2 + 0.55 * Math.sin((t - 3) / 13 * Math.PI / 2) : t < 20 ? 0.75 : 0.75 * (1 - (t - 19) / 5);
    const hit = t < 3;
    const sink = t < 2 ? 1 : 0;
    // 丸太
    layer(() => {
      rect(8, 45 + sink, 46, 16, (x, y) => {
        const v = y - 45 - sink;
        return v < 3 ? "h" : v < 7 ? "h" : v < 11 ? "g" : "f";
      });
      ell(9, 53 + sink, 4, 8, "g");
      for (const [x, y, w] of [[14, 55, 8], [28, 58, 10], [42, 54, 7], [20, 60, 6]]) { rect(x, y + sink - 1, w, 1, "f"); rect(x + 1, y + sink - 2, w - 2, 1, "i"); }
    });
    // はつった面
    layer(() => {
      poly([[10, 45 + sink], [13, 41 + sink], [53, 41 + sink], [53, 47 + sink], [10, 47 + sink]], "j");
      for (let x = 14; x < 50; x += 7) {
        line(x, 45 + sink, x + 2, 43 + sink, "i"); line(x + 2, 43 + sink, x + 5, 45 + sink, "i");
        line(x + 1, 46 + sink, x + 3, 45 + sink, "U"); line(x + 3, 45 + sink, x + 4, 46 + sink, "U");
      }
    }, "g");
    layer(() => {
      ell(54, 52 + sink, 7, 10.5, "g");
      ell(54, 52 + sink, 5.5, 9, "j");
      ell(54, 52 + sink, 3.8, 6.4, "i");
      ell(54, 52 + sink, 2.4, 4, "j");
      ell(54, 52 + sink, 1, 1.8, "h");
    });
    // ちょうな
    layer(() => {
      xf(lift, 54, 19, 0, 0);
      path(curve([55, 19], [30, 7], [24, 31], 12), 2.8, 2.6, "ghij");
      seg(56, 20, 50, 16.5, 3.4, 3.2, "fghi");
      xf(0, 0, 0, 0, 0);
    });
    layer(() => {
      xf(lift, 54, 19, 0, 0);
      poly([[18, 27], [30, 27], [30, 33], [27, 34], [28, 42], [13, 42], [19, 34], [18, 32]], "C");
      poly([[19, 28], [29, 28], [29, 30], [19, 30]], "D");
      poly([[20, 34], [26, 34], [26, 39], [17, 39]], "D");
      poly([[16, 39], [27, 39], [28, 42], [13, 42]], "E");
      line(15, 42, 26, 42, "W");
      rect(23, 28, 3, 6, "A");
      line(20, 31, 29, 31, "f");
      xf(0, 0, 0, 0, 0);
    });
    // 木片
    if (t < 12) {
      const q = t / 11;
      const chip = (x, y, a) => {
        const c = Math.cos(a) * 3, s = Math.sin(a) * 3;
        layer(() => {
          seg(x - c, y - s, x, y - 1, 1.3, 1.3, "jU");
          seg(x, y - 1, x + c, y + s, 1.3, 0.8, "ij");
        }, "g");
      };
      chip(17 - q * 9, 38 - Math.sin(q * 2.4) * 16 + q * 9, q * 5);
      chip(31 + q * 7, 37 - Math.sin(q * 2.6) * 11 + q * 6, -q * 6 + 1);
      chip(14 - q * 4, 41 - Math.sin(q * 2.8) * 7 + q * 14, q * 3 + 2);
    }
    if (hit) {
      pline(9, 39, 5, 36, "R");
      pline(10, 35, 8, 31, "R");
      pline(30, 39, 34, 36, "R");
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
return adze_16bit;
},
function(){
const sea_spider_16bit = (() => {
  const S = 76;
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
    const cy = 34 + Math.round(Math.sin(ph));
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    const legs = [];
    const base = [-2.75, -2.05, -1.1, -0.38, 0.38, 1.1, 2.05, 2.75];
    for (let i = 0; i < 8; i++) {
      const a = base[i];
      const s = Math.cos(a) < 0 ? -1 : 1;
      const q = ph + order[i] * TAU / 8;
      const swing = Math.sin(q) * 0.12;
      const bend = (Math.sin(a) < 0 ? -1 : 1) * s;
      const lift = Math.max(0, Math.cos(q));
      const root = [34 + s * 3, cy + (i % 4 - 1.5) * 2.2 * (s < 0 ? -1 : 1)];
      const p = (r, ang) => [34 + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      const k1 = p(15 - lift, a + swing - 0.2 * bend);
      const k2 = p(25 - lift * 2, a + swing + 0.04 * bend);
      const tip = p(27 - lift * 3, a + swing + 0.3 * bend);
      legs.push({ root, k1, k2, tip });
    }
    for (const l of legs) {
      layer(() => {
        path([l.root, l.k1], 2.4, 1.9, "QRTU");
        path([l.k1, l.k2], 1.8, 1.5, "QRTU");
        path([l.k2, l.tip], 1.3, 0.7, "QRT");
      });
      for (const j of [l.k1, l.k2]) layer(() => ell(j[0], j[1], 2.2, 2.2, "RTUp"), "Q");
      dot(l.tip[0], l.tip[1], "g");
    }
    // 胴
    layer(() => {
      seg(34, cy - 5, 34, cy + 6, 4, 3, "QRTU");
      ell(34, cy - 1, 4.8, 4, "QRTUp");
      ell(34, cy + 4, 4, 3, "QRTU");
    });
    layer(() => {
      seg(34, cy - 6, 34, cy - 13, 2.6, 2, "RTUp");
      ell(34, cy - 13.5, 2.4, 2.2, "bcd");
    });
    layer(() => ell(34, cy - 5, 4.5, 3.4, "RTUp"), "Q");
    for (const x of [31, 36]) { rect(x, cy - 6, 2, 2, "K"); dot(x, cy - 6, "W"); }
    line(31, cy + 1, 37, cy + 1, "Q");
    line(32, cy + 5, 36, cy + 5, "Q");
    for (let k = 0; k < 5; k++) {
      const p = (f / 48 + k * 0.23) % 1;
      const x = [9, 58, 23, 46, 34][k] + Math.sin(p * 8) * 1.5, y = [30, 40, 62, 12, 64][k] - p * 14;
      glint(x, y, "0"); glint(x + 1, y, "9"); glint(x, y + 1, "9");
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
return sea_spider_16bit;
},
function(){
const double_slit_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const t = (f + 34) % N;
    // optical rail
    part(() => { box(5, 56, 58, 6, METAL); for (let x = 9; x < 60; x += 6) rect(x, 58, 1, 3, "6"); });
    // laser source
    part(() => { box(7, 46, 4, 10, METAL); });
    part(() => { hcyl(4, 29, 11, 11, METAL); hcyl(15, 31, 3, 7, RED); rect(6, 29, 2, 11, "6"); });
    px(9, 32, f % 8 < 4 ? "e" : "a");
    // beam
    for (let x = 19; x <= 23; x++) { gl(x, 33, "d"); gl(x, 34, (x + 48 - f) % 4 < 2 ? "W" : "e"); gl(x, 35, "d"); }
    // wave fronts
    for (const sy of [27, 41]) {
      const shift = (f * 7 / 12) % 7;
      for (let r = 3 + shift; r < 23; r += 7) {
        for (let a = -1.15; a <= 1.15; a += 0.7 / r) {
          const x = 28 + r * Math.cos(a), y = sy + r * Math.sin(a);
          if (x < 47 && y > 8 && y < 55) gl(x, y, r < 9 ? "e" : r < 16 ? "d" : "b");
        }
      }
    }
    // slit plate
    part(() => {
      box(23, 10, 6, 47, DARK);
      rect(24, 12, 1, 44, "l");
      rect(23, 25, 6, 4, "d"); rect(24, 26, 4, 2, "W");
      rect(23, 39, 6, 4, "d"); rect(24, 40, 4, 2, "W");
    });
    // screen with fringes
    part(() => {
      poly([[47, 10], [62, 6], [62, 56], [47, 56]], "1");
      poly([[48, 11], [61, 8], [61, 55], [48, 55]], (x, y) => {
        const off = Math.abs(y - 33), k = Math.floor((off + 3) / 6);
        const lit = t > 4 + k * 7;
        const phase = (off + 3) % 6;
        if (!lit) return x < 50 ? "k" : "K";
        const fade = k >= 3;
        if (phase === 0 || phase === 5) return "a";
        if (phase === 1 || phase === 4) return fade ? "b" : "c";
        if (k === 0) return x > 52 && x < 58 ? "W" : "e";
        return fade ? "c" : x > 51 && x < 59 ? "e" : "d";
      });
      line(47, 10, 62, 6, "9");
    });
    part(() => { box(52, 56, 6, 2, METAL); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return double_slit_16bit;
},
function(){
const waistcoat_vest_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    // back panel (wine) visible at shoulders and hem
    part(() => {
      poly([[16, 8], [27, 5], [34, 9], [41, 5], [52, 8], [50, 22], [57, 30], [55, 59], [13, 59], [11, 30], [18, 22]], (x, y) => x < 22 ? "c" : x > 46 ? "a" : "b");
      poly([[28, 8], [40, 8], [34, 28]], (x, y) => y < 13 ? "a" : (x + y) % 6 === 0 ? "c" : "b");
    });
    // front panels
    const shade = (x, y, base) => {
      if ((x * 2 + y) % 7 === 0) return base === "9" ? "8" : base === "8" ? "7" : "6";
      return base;
    };
    part(() => {
      poly([[18, 8], [27, 6], [34, 30], [35, 54], [31, 63], [23, 56], [15, 57], [14, 32], [21, 23]],
        (x, y) => shade(x, y, x < 19 ? "9" : x < 29 ? "8" : "7"));
    });
    part(() => {
      poly([[50, 8], [41, 6], [34, 30], [33, 54], [37, 63], [45, 56], [53, 57], [54, 32], [47, 23]],
        (x, y) => shade(x, y, x > 49 ? "7" : x > 38 ? "8" : "9"));
    });
    // lapels
    part(() => { poly([[27, 6], [30, 9], [34, 30], [29, 24], [24, 20], [27, 17], [23, 9]], (x, y) => x < 27 ? "0" : "9"); });
    part(() => { poly([[41, 6], [38, 9], [34, 30], [39, 24], [44, 20], [41, 17], [45, 9]], (x, y) => x > 42 ? "7" : "8"); });
    // pockets
    for (const [x, y] of [[18, 43], [41, 43]]) {
      line(x, y, x + 9, y - 1, "6"); line(x, y + 1, x + 9, y, "6"); line(x, y + 2, x + 9, y + 1, "0");
    }
    line(19, 30, 26, 29, "6"); line(19, 31, 26, 30, "0");
    // buttons
    const done = Math.floor(f / 8);
    for (let k = 0; k < 4; k++) {
      const y = 33 + k * 6;
      if (k < done) {
        part(() => { ell(35, y, 2.3, 2.3, GOLD); });
        if (f - (k + 1) * 8 < 3) spark(36, y - 1, 3, "p");
      } else {
        line(33, y, 37, y, "K"); px(38, y, "6");
      }
    }
    // gold chain
    const sway = Math.sin(ph * 2) * 1.6;
    const pts = [];
    for (let k = 0; k <= 22; k++) {
      const u = k / 22;
      pts.push([35 + 11 * u + Math.sin(u * Math.PI) * sway, 39 + 4 * u + Math.sin(u * Math.PI) * 10]);
    }
    pts.forEach((q, k) => {
      px(q[0], q[1] + 1, "m");
      px(q[0], q[1], k % 3 === 0 ? "n" : "o");
    });
    part(() => { ell(46 + sway * 0.3, 44, 1.8, 1.8, GOLD); });
    const s = pts[(f * 2) % 23];
    if (f % 24 < 12) spark(s[0], s[1], 2, "p");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return waistcoat_vest_16bit;
},
function(){
const aquarium_filter_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const surf = 29;
    // tank water
    part(() => {
      shape(6, 24, 61, 58, (x, y) => {
        if (y < surf + Math.round(Math.sin(x * 0.5 + ph * 4) * 0.7)) return (x + y) % 11 === 0 ? "W" : "0";
        if (y < surf + 2) return "Q";
        if (y < 38) return "P";
        if (y < 50) return (x + y) % 2 && y < 40 ? "P" : "O";
        return (x + y) % 2 && y < 52 ? "O" : "N";
      });
      for (let y = 32; y < 52; y++) { px(9, y, "Q"); if (y < 42) px(11, y, "Q"); }
    });
    // gravel
    part(() => {
      rect(6, 55, 56, 5, "3");
      for (let k = 0; k < 16; k++) ell(8 + k * 3.5, 55 + (k * 3) % 3, 2.2, 1.8, ["2345", "6789", "mnop", "stuv"][k % 4]);
    });
    // water plants
    const leaf = (bx, h, col, hi, off) => {
      part(() => {
        for (let k = 0; k < h; k++) {
          const u = k / h, x = bx + Math.sin(ph * 2 + u * 3 + off) * 3 * u;
          const w = Math.round(2.6 * (1 - u) + 0.6);
          rect(x - w + 1, 55 - k, w * 2 - 1, 1, col);
          px(x - w + 1, 55 - k, hi);
        }
      });
    };
    leaf(17, 19, "H", "I", 0);
    leaf(12, 13, "G", "H", 2);
    leaf(22, 11, "I", "J", 4);
    // rim and frame
    part(() => { hcyl(5, 22, 58, 3, METAL); });
    part(() => { hcyl(5, 59, 58, 4, DARK); });
    // filter box hanging on the rim
    part(() => {
      box(38, 6, 23, 23, DARK);
      rect(40, 8, 19, 2, "l");
      rect(41, 13, 2, 13, "l");
      for (let y = 15; y < 26; y += 3) rect(47, y, 11, 1, "K");
      rect(55, 11, 3, 2, f % 24 < 12 ? "J" : "H");
    });
    part(() => { box(37, 4, 24, 4, "67890"); });
    part(() => { box(53, 29, 5, 24, DARK); rect(54, 46, 3, 1, "K"); rect(54, 49, 3, 1, "K"); });
    // spout lip
    part(() => { poly([[38, 19], [33, 20], [33, 23], [38, 23]], "L"); });
    // waterfall
    part(() => {
      for (let y = 21; y <= surf + 3; y++) {
        const u = (y - 21) / 11;
        const x = R(34 - 5 * Math.sqrt(u));
        for (let k = -3; k <= 3; k++) {
          const stripe = ((y - f * 2 + k * 3) % 8 + 8) % 8;
          px(x + k, y, Math.abs(k) === 3 ? "P" : stripe < 3 ? "W" : "Q");
        }
      }
    });
    // splash foam
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 12, dir = (k - 3) * 1.1;
      gl(29 + dir * (1 + t * 0.25), surf + 3 - Math.sin(t / 12 * Math.PI) * 6, t < 7 ? "W" : "Q");
    }
    ell(29, surf + 4, 6, 2, "W");
    // bubbles
    for (let k = 0; k < 9; k++) {
      const t = ((f * (k % 2 ? 1 : 2) + k * 11) % 24) / 24;
      const x = 29 + (k % 3 - 1) * 6 + t * (k - 4) * 1.6 + Math.sin(ph * 4 + k) * 1.2;
      const y = 48 - t * 14;
      if (k % 3 === 0) { px(x, y, "Q"); px(x + 1, y, "Q"); px(x, y + 1, "Q"); px(x + 1, y + 1, "W"); px(x, y, "W"); }
      else px(x, y, "Q");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return aquarium_filter_16bit;
},
function(){
const letter_rack_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    let dy = 0, tilt = 0;
    const t = (f + 6) % N;
    if (t < 10) dy = -16 + Math.round(Math.sin(t / 10 * Math.PI) * -1);
    else if (t < 17) dy = R(-16 + 16 * Math.pow((t - 10) / 7, 2));
    else if (t < 34) { const u = t - 17; tilt = Math.sin(u * 1.1) * 4 * Math.max(0, 1 - u / 16); dy = u < 2 ? 1 : 0; }
    else if (t >= 38) dy = R(-16 * (t - 38) / 10);
    const envelope = (x, y, w, h, ramp, lean, seal) => {
      part(() => {
        const c = (X, Y) => X < x + 2 + lean * (y + h - Y) / h ? ramp[2] : ramp[1];
        poly([[x + lean, y], [x + w + lean, y], [x + w, y + h], [x, y + h]], c);
        line(x + lean, y + 1, x + w / 2 + lean * 0.7, y + h * 0.3, ramp[0]);
        line(x + w + lean - 1, y + 1, x + w / 2 + lean * 0.7, y + h * 0.3, ramp[0]);
        line(x + lean, y, x + w + lean - 1, y, ramp[2]);
        if (seal) ell(x + w / 2 + lean * 0.7, y + h * 0.32, 2, 2, seal);
        rect(x + w - 5 + lean * 0.9, y + 3, 3, 4, seal === "abcde" ? "O" : "c");
      });
    };
    // back board
    part(() => {
      poly([[8, 34], [60, 34], [60, 56], [8, 56]], (x, y) => y < 36 ? "3" : "2");
    });
    envelope(11, 19, 18, 30, ["8", "0", "W"], -2, "abcde");
    envelope(42, 22, 15, 28, ["N", "P", "Q"], 3, "mnop");
    part(() => { box(9, 40, 50, 5, WOOD); });
    envelope(18, 24, 17, 28, ["q", "r", "x"], 0, "stuvW");
    // falling letter
    envelope(31, 25 + dy, 18, 28, ["n", "o", "p"], R(tilt), "abcde");
    part(() => { box(8, 45, 52, 4, WOOD); });
    // front slats and dividers
    part(() => {
      poly([[7, 48], [61, 48], [60, 60], [8, 60]], (x, y) => {
        if (y < 50) return "5";
        if (y > 57) return "2";
        return (x + Math.floor(Math.sin(y * 1.3) * 3)) % 9 === 0 || (y === 54 && x % 13 > 4) ? "3" : "4";
      });
    });
    part(() => { ell(34, 54, 5, 3, GOLD); rect(31, 53, 7, 2, "1"); rect(32, 54, 5, 1, "u"); });
    for (const x of [5, 59]) part(() => { poly([[x, 36], [x + 2, 33], [x + 4, 36], [x + 4, 61], [x, 61]], (X) => X === x ? "5" : X < x + 3 ? "4" : "2"); });
    part(() => { box(5, 60, 58, 3, "12345"); });
    if (t >= 17 && t < 23) { spark(50, 22, t < 20 ? 3 : 2, "p"); spark(29, 18, 1, "p"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return letter_rack_16bit;
},
function(){
const omikuji_rack_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    1: "#4a2418", 2: "#71391f", 3: "#9c5a2c", 4: "#c4813f", 5: "#e8b06a",
    6: "#3a3f55", 7: "#5d6580", 8: "#8d97b0", 9: "#bcc5d8", 0: "#e9eef8",
    F: "#17402f", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c",
    M: "#1b2a6b", N: "#2453a8", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff",
    R: "#3b1c5a", T: "#6a35a0", U: "#a060d8", V: "#d8a8ff",
    f: "#8a3f3a", g: "#c2705a", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc",
    s: "#a8907e", t: "#d6c0a8", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff",
    y: "#a8401c", z: "#e2661f", A: "#ff922e", B: "#ffc066",
    q: "#c8457a", r: "#f57fa8", x: "#ffb8cc"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const RED = "abcde", GOLD = "mnop", WOOD = "12345", METAL = "67890", GREEN = "FGHIJ";
  const BLUE = "MNOPQ", PURP = "RTUV", SKIN = "fghij", CREAM = "stuvW", ORANGE = "yzAB", DARK = "KkLl";
  const TAU = Math.PI * 2;
  const R = Math.round;

  function px(x, y, c) {
    x = R(x); y = R(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    if (w < 1 || h < 1) return;
    shape(x, y, x + w - 1, y + h - 1, () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  const BANDS = [0.3, 0.7, 0.95, 0.95, 0.7, 0.55, 0.5, 0.3, 0.2, 0.05];
  function band(u) {
    return BANDS[Math.max(0, Math.min(9, Math.floor(u * 10)))];
  }
  function cyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X) => pick(ramp, band((X - x + 0.5) / w)));
  }
  function hcyl(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => pick(ramp, band((Y - y + 0.5) / h)));
  }
  function box(x, y, w, h, ramp) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const n = ramp.length, m = n >> 1;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (Y === y || X === x) return ramp[Math.min(n - 1, m + 1)];
      if (Y === y + h - 1 || X === x + w - 1) return ramp[Math.max(0, m - 1)];
      return ramp[m];
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const X = x + 0.01, Y = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * dx - x, qy = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy > r * r ? null : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function part(fn) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) base[i] = "K";
      }
    }
  }
  function gl(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const q = k === r && r > 1 ? c : c2 || c;
      gl(x - k, y, q); gl(x + k, y, q); gl(x, y - k, q); gl(x, y + k, q);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const o = i * 4, p = rgb[c];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;

  function scene(f) {
    const ph = f * TAU / N;
    const paper = (x, y, k, squash) => {
      const sw = R(Math.sin(ph * 2 + k * 1.7) * 1.3);
      const hw = squash === undefined ? 1 : squash / 2;
      const long = k % 3;
      part(() => {
        poly([[x - hw, y + 1], [x, y + 1], [x - 1 + sw, y + 9 - long], [x - 2 - hw + sw, y + 8 - long]], "u");
        poly([[x + 1, y + 1], [x + 1 + hw, y + 1], [x + 2 + hw + sw, y + 7 + long], [x + 1 + sw, y + 8 + long]], "W");
        rect(x - hw, y - 1, R(hw * 2) + 1, 3, "v");
        px(x, y - 2, "v"); px(x, y, "t"); px(x + hw, y + 1, "s");
      });
    };
    // posts
    for (const x of [8, 54]) {
      part(() => { cyl(x, 12, 6, 47, WOOD); });
      part(() => { box(x - 2, 58, 10, 5, METAL); });
    }
    // beams and roof
    part(() => { hcyl(7, 14, 55, 4, WOOD); });
    part(() => {
      poly([[12, 6], [56, 6], [61, 12], [7, 12]], (x, y) => y < 7 ? "d" : (x % 5 === 0 ? "a" : y > 10 ? "b" : "c"));
    });
    part(() => { hcyl(14, 4, 40, 3, DARK); });
    const ropes = [24, 39];
    ropes.forEach((ry, row) => {
      for (let x = 13; x <= 54; x++) {
        const y = ry + R(Math.sin((x - 13) / 41 * Math.PI) * 2);
        px(x, y, x % 3 === 0 ? "3" : "5"); px(x, y + 1, x % 3 === 1 ? "2" : "4");
      }
    });
    const spots = [[17, 25, 0], [26, 26, 1], [34, 27, 2], [42, 26, 4], [50, 25, 6],
      [17, 40, 7], [25, 41, 8], [43, 41, 11], [50, 40, 13]];
    for (const s of spots) paper(s[0], s[1], s[2]);
    // new knot twirls in
    const t = (f + 20) % N;
    if (t < 20) {
      const u = t / 20;
      const hw = Math.abs(Math.cos(u * Math.PI * 3)) * 2;
      paper(34, R(48 - 6 * u), 10, hw);
      if (t > 3) spark(27 + R(u * 14), 52 - R(u * 6), 1, "p");
    } else {
      paper(34, 42, 10);
      if (t < 26) spark(38, 39, t < 23 ? 3 : 2, "p");
    }
    // ground pebbles
    part(() => { ell(20, 60, 4, 2, METAL); });
    part(() => { ell(46, 60, 3, 2, METAL); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return omikuji_rack_16bit;
}
]);
