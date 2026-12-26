window.pixelBatch("5761-16bit",[
function(){
const card_catalog_16bit = (() => {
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
    const o = f < 6 ? 1 : f < 30 ? 1 : f < 36 ? (36 - f) / 6 : f < 42 ? 0 : (f - 41) / 7;
    // 脚
    for (const x of [11, 52]) { rect(x, 56, 5, 7, "g"); rect(x, 56, 2, 7, "h"); }
    // 本体
    layer(() => {
      rect(9, 23, 50, 35, "h");
      rect(9, 23, 3, 35, "i");
      rect(55, 23, 4, 35, "g");
      rect(9, 55, 50, 3, "g");
    });
    layer(() => { rect(7, 20, 54, 4, "i"); rect(7, 20, 54, 1, "j"); rect(7, 23, 54, 1, "g"); });
    const drawer = (x, y) => {
      rect(x, y, 14, 9, "f");
      rect(x + 1, y + 1, 13, 8, "i");
      rect(x + 1, y + 1, 13, 1, "j");
      rect(x + 1, y + 8, 13, 1, "h");
      rect(x + 4, y + 2, 7, 3, "n");
      rect(x + 5, y + 3, 5, 1, "u");
      rect(x + 6, y + 6, 3, 2, "o");
      dot(x + 6, y + 6, "p");
    };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (r === 1 && c === 1) continue;
      drawer(12 + c * 15, 26 + r * 10);
    }
    rect(27, 36, 14, 9, "K");
    // 開いた引き出し
    const d = Math.round(o * 11);
    const fx = 27, fy = 36 + d;
    if (d > 0) {
      layer(() => {
        poly([[27, 37], [41, 37], [44, fy + 1], [24, fy + 1]], "g");
        poly([[29, 38], [39, 38], [41, fy], [27, fy]], "f");
      });
      // カード
      for (let k = 0; k < 4; k++) {
        const wave = f < 30 ? Math.sin(TAU * f / 16 - k * 1.6) * 3 : 0;
        const up = o * (20 - k * 4 + wave);
        const y = 38 + d * (k + 1) / 5;
        const x = 29 + Math.round((k - 1.5) * o * 3);
        if (up > 1) layer(() => {
          rect(x, Math.round(y - up), 11, Math.round(up), k % 2 ? "E" : "v");
          rect(x + 1 + k * 2, Math.round(y - up) - 2, 4, 2, ["d", "o", "4", "9"][k]);
          line(x + 2, y - up + 2, x + 8, y - up + 2, "C");
        });
      }
    }
    layer(() => {
      rect(fx - (d > 3 ? 3 : 0), fy + 1, 14 + (d > 3 ? 6 : 0), 8, "i");
      rect(fx - (d > 3 ? 3 : 0), fy + 1, 14 + (d > 3 ? 6 : 0), 2, "j");
      rect(fx - (d > 3 ? 3 : 0), fy + 8, 14 + (d > 3 ? 6 : 0), 1, "h");
      rect(31, fy + 3, 7, 3, "n");
      rect(32, fy + 4, 5, 1, "u");
      rect(33, fy + 7, 3, 1, "p");
    });
    // 棚の上の小物
    layer(() => {
      rect(12, 14, 13, 3, "c"); rect(13, 14, 11, 1, "e");
      rect(11, 17, 14, 3, "7"); rect(11, 17, 14, 1, "9");
    });
    layer(() => { rect(46, 14, 8, 6, "R"); rect(46, 14, 2, 6, "T"); });
    layer(() => { ell(47, 10, 3, 4, "1234"); ell(53, 11, 3, 3.5, "1234"); ell(50, 8, 2.5, 4.5, "2345"); });
    if (o === 1 && f < 30) {
      sparkle(19, 8, f % 8 < 4 ? 2 : 1, "o");
      sparkle(37, 12, f % 8 < 4 ? 1 : 2, "o");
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
return card_catalog_16bit;
},
function(){
const jaljeera_16bit = (() => {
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
    // 敷物
    ell(34, 58, 26, 5, "abc");
    for (let x = 12; x < 58; x += 5) dot(x, 61, "o");
    // 素焼きの杯
    layer(() => {
      poly([[14, 24], [54, 24], [51, 40], [45, 55], [42, 59], [26, 59], [23, 55], [17, 40]], (x, y) => {
        const u = (x - 34) / (21 - (y - 24) * 0.3);
        return u < -0.75 ? "h" : u < -0.35 ? "j" : u < 0.25 ? "i" : u < 0.7 ? "h" : "g";
      });
    });
    for (let x = 18; x <= 50; x++) {
      const u = (x - 34) / 17;
      const y = Math.round(40 + (1 - u * u) * 4);
      dot(x, y, "g"); dot(x, y + 1, "j");
      if (x % 6 === 0) { dot(x, y + 5, "u"); dot(x - 1, y + 6, "u"); dot(x + 1, y + 6, "u"); dot(x, y + 7, "u"); }
    }
    layer(() => ell(34, 24, 21, 8, "ghij"));
    ell(34, 24, 18, 6, "f");
    ell(34, 25, 17, 5, "2");
    ell(34, 25.5, 14, 4, "3");
    ell(30, 26, 8, 2, "4");
    // レモン
    layer(() => {
      ell(52, 20, 7, 7, "o");
      ell(52, 20, 5.2, 5.2, "p");
      for (let k = 0; k < 6; k++) line(52, 20, 52 + Math.cos(k * 1.05) * 5, 20 + Math.sin(k * 1.05) * 5, "v");
    });
    // ミント
    const sway = Math.sin(TAU * t) * 1.2;
    layer(() => line(23, 25, 20, 14, "2"));
    layer(() => ell(14 + sway, 17, 6, 3.5, "2345"));
    layer(() => ell(20 + sway * 0.6, 11, 4, 6, "2345"));
    layer(() => ell(27 + sway, 17, 5.5, 3.5, "1234"));
    line(10 + sway, 17, 17 + sway, 17, "2");
    line(20, 7, 20, 14, "2");
    line(24, 17, 30, 17, "1");
    // 浮かぶ揚げ粒
    for (let k = 0; k < 5; k++) {
      const x = [30, 39, 45, 34, 25][k], y = [25, 23, 26, 28, 27][k] + Math.round(Math.sin(TAU * t * 3 + k * 1.7));
      layer(() => ell(x, y, 2.2, 1.9, "nop"), "m");
    }
    // 落ちてくる揚げ粒
    for (let k = 0; k < 4; k++) {
      const p = (t * 2 + k * 0.25) % 1;
      const x = [31, 41, 36, 46][k], y = 4 + p * p * 19;
      if (p < 0.85) {
        puff(x, y, 2.6, "m"); puff(x, y, 1.6, "o", "n"); glint(x - 1, y - 1, "p");
      } else {
        pline(x - 3, 22, x - 4, 20, "0"); pline(x + 3, 22, x + 4, 20, "0");
      }
    }
    // 泡と水滴
    for (let k = 0; k < 6; k++) {
      const p = (t * 3 + k * 0.17) % 1;
      const x = 22 + k * 5, y = 27 - Math.sin(p * Math.PI) * 3;
      if (p < 0.7) { glint(x, y, "5"); if (p > 0.2 && p < 0.5) { glint(x + 1, y, "W"); glint(x, y - 1, "5"); } }
    }
    for (const [x, y, o] of [[21, 34, 0], [47, 36, 0.5], [26, 49, 0.3]]) {
      const dy = ((t * 2 + o) % 1) * 7;
      glint(x, y + dy, "0"); glint(x, y + dy - 1, "9");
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
return jaljeera_16bit;
},
function(){
const straw_rocket_16bit = (() => {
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
    const t = (f + 30) % 48;
    const S0 = [9, 59], S1 = [15, 48], S2 = [23, 37];
    // ストロー
    layer(() => {
      seg(S0[0], S0[1], S1[0], S1[1], 4, 4, "67899");
      seg(S1[0], S1[1], S2[0], S2[1], 4, 4, "67899");
    });
    for (const q of [0.2, 0.45, 0.9]) {
      const x = S0[0] + (S2[0] - S0[0]) * q, y = S0[1] + (S2[1] - S0[1]) * q;
      line(x - 3, y - 2, x + 2, y + 2, "v");
    }
    layer(() => ell(S2[0], S2[1], 4, 3, "0"), "6");
    // 息の波
    if (t < 16) {
      const q = t / 15;
      const x = 9 + 14 * q, y = 59 - 22 * q;
      layer(() => ell(x, y, 5, 5, "9"), "7");
      ell(x - 1, y - 1, 2.5, 2.5, "0");
      const k = t % 4;
      pline(3 + k * 0.5, 52 - k, 5 + k * 0.5, 49 - k, "8");
      pline(16 + k * 0.5, 62 - k, 19 + k * 0.5, 59 - k, "8");
    }
    const P = q => bez([27, 34], [38, -8], [56, 52], q);
    const rocket = (x, y, a) => {
      layer(() => {
        xf(a, x, y, 0, 0);
        poly([[x - 4, y + 2], [x - 10, y + 10], [x - 3, y + 8]], "c");
        poly([[x + 4, y + 2], [x + 10, y + 10], [x + 3, y + 8]], "b");
        rect(x - 4, y - 5, 9, 14, "v");
        rect(x - 4, y - 5, 2, 14, "W");
        rect(x + 2, y - 5, 3, 14, "D");
        poly([[x - 4.5, y - 4.5], [x, y - 12], [x + 4.5, y - 4.5]], "d");
        line(x - 1, y - 9, x - 2, y - 7, "e");
        rect(x - 4, y + 5, 9, 2, "o");
        ell(x, y - 1, 2.6, 2.6, "7");
        ell(x, y - 1, 1.6, 1.6, "9");
        line(x, y + 4, x, y + 11, "d");
        xf(0, 0, 0, 0, 0);
      });
    };
    if (t < 16) {
      const sq = t > 11 ? (t % 2) : 0;
      rocket(28 + sq, 30, 0.62);
    } else if (t < 40) {
      const q = (t - 16) / 24;
      for (let s = q - 0.07; s > 0; s -= 0.07) {
        const p = P(s);
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) glint(p[0] + a, p[1] + b, a + b < 2 ? "8" : "6");
      }
      const p = P(q), a = P(Math.max(0, q - 0.03)), b = P(Math.min(1, q + 0.03));
      let ang = Math.atan2(b[0] - a[0], a[1] - b[1]);
      const x = Math.max(16, Math.min(52, p[0])), y = Math.max(15, Math.min(51, p[1]));
      rocket(x, y, ang);
    } else {
      rocket(48, 53, 2.2 + (t < 43 ? (t % 2) * 0.15 : 0));
      for (let k = 1; k < 24; k += 2) { const p = P(1 - k * 0.035); if (k > (t - 40) * 3) { glint(p[0], p[1], "8"); glint(p[0] + 1, p[1], "9"); } }
      if (t < 44) { puff(37 - (t - 40), 60, 2, "D", "C"); puff(59 + (t - 40), 60, 2, "D", "C"); }
    }
    if (t >= 16 && t < 22) {
      const r = t - 16;
      puff(20 - r, 30 - r, 2.5 - r * 0.3, "E", "D");
      puff(31 + r, 40 + r * 0.5, 2.5 - r * 0.3, "E", "D");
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
return straw_rocket_16bit;
},
function(){
const wheelchair_basket_16bit = (() => {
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
    const t = (f + 14) % 48;
    const throwing = t >= 8;
    const roll = f * Math.PI / 12;
    const dx = Math.round(Math.sin(TAU * f / 48));
    // 輪と板
    layer(() => { rect(56, 6, 6, 18, "E"); rect(60, 6, 2, 18, "C"); rect(56, 11, 1, 8, "d"); });
    layer(() => rect(61, 20, 2, 42, "B"));
    ell(34, 62, 30, 1.6, "B");
    const wheel = (cx, cy, rx, ry, tone) => {
      layer(() => {
        shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d >= 1) return null;
          if (d > 0.82) return "A";
          if (d > 0.68) return tone;
          return null;
        });
        for (let k = 0; k < 6; k++) {
          const a = roll + k * Math.PI / 3;
          line(cx, cy, cx + Math.cos(a) * rx * 0.7, cy + Math.sin(a) * ry * 0.7, k % 3 === 0 ? "E" : "C");
        }
        ell(cx, cy, 2.5, 2.5, "mnop");
      });
    };
    wheel(32 + dx, 46, 9, 13, "C");
    // 脚と座面
    layer(() => {
      seg(19 + dx, 43, 33 + dx, 44, 4, 3.6, "6778");
      seg(33 + dx, 44, 36 + dx, 56, 3.4, 2.4, "667");
      ell(38 + dx, 57, 4.5, 2.6, "fgh");
    });
    // 胴
    const up = throwing && t < 40;
    layer(() => {
      seg(20 + dx, 41, 22 + dx, 30, 6, 7, "bcdde");
      rect(19 + dx, 33, 7, 2, "v");
      rect(22 + dx, 36, 2, 5, "v");
    });
    // 奥の腕
    layer(() => path(up ? [[25 + dx, 30], [33 + dx, 29], [37 + dx, 20]] : [[25 + dx, 30], [31 + dx, 34], [34 + dx, 28]], 2.4, 1.8, "MNN"));
    // 頭
    layer(() => {
      ell(20 + dx, 19, 8, 8, "MNOOP");
      ell(18.5 + dx, 15, 8.5, 5.5, "fghh");
      ell(14 + dx, 19, 3.5, 5, "fgh");
    });
    rect(12 + dx, 15, 16, 2, "o");
    rect(23 + dx, 18, 2, 3, "K"); dot(23 + dx, 18, "W");
    rect(24 + dx, 22, 2, 1, "x");
    line(25 + dx, 24, 27 + dx, up ? 23 : 24, "g");
    // 手前の腕
    layer(() => {
      path(up ? [[21 + dx, 31], [29 + dx, 31], [33 + dx, 21]] : [[20 + dx, 31], [24 + dx, 39], [32 + dx, 30]], 2.8, 2, "NOOP");
      ell(up ? 34 + dx : 33 + dx, up ? 19 : 29, 2.6, 2.6, "NOP");
      seg(20 + dx, 31, 24 + dx, up ? 31 : 35, 3.4, 3, "cde");
    });
    wheel(20 + dx, 48, 13, 13, "d");
    layer(() => { seg(34 + dx, 55, 48 + dx, 55, 1.2, 1.2, "CDE"); ell(46 + dx, 59, 2.8, 2.8, "A"); ell(46 + dx, 59, 1, 1, "D"); });
    // 球
    let bx, by;
    if (!throwing) { bx = 36 + dx; by = 27; }
    else if (t < 32) { const p = bez([34, 14], [44, -6], [49.5, 18], (t - 8) / 24); bx = p[0]; by = p[1]; }
    else if (t < 40) { bx = 49.5; by = 18 + (t - 32) * 2.6; }
    else { const q = (t - 40) / 8; bx = 49.5 - q * (13.5 - dx); by = 39 - q * 12 + Math.sin(q * Math.PI) * 12; }
    layer(() => {
      ell(bx, by, 4.6, 4.6, "QRTTU");
      line(bx - 4, by, bx + 4, by, "g");
      line(bx, by - 4, bx, by + 4, "g");
    });
    // ゴール（手前）
    layer(() => { line(43, 22, 56, 22, "R"); line(43, 23, 56, 23, "Q"); });
    const sh = t >= 32 && t < 40 ? (f % 2) * 2 - 1 : 0;
    for (let k = 0; k <= 4; k++) {
      pline(44 + k * 3, 24, 46 + k * 2 + sh, 31, k % 2 ? "D" : "E");
    }
    pline(45, 27, 55, 27, "C");
    pline(46 + sh, 31, 54 + sh, 31, "D");
    if (t >= 33 && t < 39) sparkle(50, 8, t % 2 ? 3 : 2, "o", "n");
    if (throwing && t < 20) { pline(36, 11, 39, 7, "R"); pline(27, 9, 27, 6, "R"); }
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
return wheelchair_basket_16bit;
},
function(){
const gazpacho_16bit = (() => {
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
    ell(34, 56, 27, 7, "CDEEv");
    // 硝子の鉢
    layer(() => {
      shape(7, 27, 61, 57, (x, y) => {
        const u = (x - 34) / 27, v = (y - 29) / 27;
        if (u * u + v * v >= 1 || y < 27) return null;
        return u < -0.72 ? "0" : u > 0.72 ? "9" : "0";
      });
    });
    // 側面から見えるスープ
    shape(10, 29, 58, 52, (x, y) => {
      const u = (x - 34) / 23.5, v = (y - 29) / 23;
      if (u * u + v * v >= 1) return null;
      return u < -0.55 ? "R" : u > 0.55 ? "b" : v > 0.75 ? "c" : "Q";
    });
    layer(() => ell(34, 28, 28, 12.5, "90EW"), "8");
    ell(34, 28.5, 24.5, 10, "c");
    ell(34, 29.5, 23, 8.5, "R");
    // 油の渦
    for (let k = 0; k < 44; k++) {
      const r = 0.18 + k / 44 * 0.72;
      const a = k * 0.27 + TAU * t;
      const x = 34 + Math.cos(a) * r * 22, y = 29.5 + Math.sin(a) * r * 8;
      dot(x, y, k % 5 === 0 ? "p" : "o");
      if (k > 20 && k % 2) dot(x + 1, y, "T");
    }
    // 氷と具
    const items = [];
    for (let k = 0; k < 3; k++) items.push({ a: TAU * (t + k / 3), r: 0.55, type: 0 });
    for (let k = 0; k < 6; k++) items.push({ a: TAU * (t + k / 6 + 0.09), r: k % 2 ? 0.8 : 0.3, type: 1 + k % 2 });
    items.sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
    for (const it of items) {
      const x = Math.round(34 + Math.cos(it.a) * it.r * 22), y = Math.round(29 + Math.sin(it.a) * it.r * 8);
      layer(() => {
        if (it.type === 0) {
          poly([[x - 5, y - 2], [x, y - 5], [x + 5, y - 2], [x, y + 1]], "W");
          poly([[x - 5, y - 2], [x, y + 1], [x, y + 4], [x - 5, y + 1]], "0");
          poly([[x + 5, y - 2], [x, y + 1], [x, y + 4], [x + 5, y + 1]], "9");
        } else if (it.type === 1) {
          rect(x - 2, y - 2, 5, 4, "5");
          rect(x - 2, y + 1, 5, 1, "2");
          rect(x - 2, y - 2, 1, 3, "3");
          dot(x, y - 1, "v");
        } else {
          rect(x - 2, y - 2, 4, 4, "d");
          rect(x - 2, y - 2, 4, 1, "x");
          rect(x - 2, y + 1, 4, 1, "a");
        }
      }, it.type ? "b" : "8");
    }
    // バジルと硝子の艶
    layer(() => { ell(34, 27, 4, 2.6, "1234"); ell(38, 25, 2.6, 2, "2345"); }, "1");
    pline(10, 36, 13, 43, "W"); pline(11, 36, 14, 43, "W"); pline(14, 46, 17, 49, "W");
    pline(56, 36, 54, 41, "E");
    if (f % 24 < 8) sparkle(14, 23, f % 24 < 4 ? 2 : 1, "W");
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = [17, 32, 50][k], y = 14 - p * 8;
      pline(x, y, x, y + 2, "0"); pline(x - 1, y + 1, x + 1, y + 1, "0");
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
return gazpacho_16bit;
},
function(){
const laser_engraver_16bit = (() => {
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
    const prog = f < 40 ? Math.min(1, (f + 14) % 48 / 40) : Math.min(1, (f + 14) % 48 / 40);
    const hx = Math.round(34 + Math.sin(TAU * f / 16) * 13);
    // 本体
    for (const x of [10, 53]) rect(x, 58, 5, 4, "A");
    layer(() => {
      rect(7, 47, 54, 12, "C");
      rect(7, 47, 54, 2, "E");
      rect(57, 49, 4, 10, "B");
      rect(7, 57, 54, 2, "B");
    });
    rect(12, 51, 20, 4, "A");
    rect(13, 52, Math.max(1, Math.round(18 * prog)), 2, "4");
    ell(45, 53, 3, 3, "bcde");
    ell(53, 53, 2.2, 2.2, f % 8 < 4 ? "45" : "12");
    // 覆い
    layer(() => {
      poly([[9, 47], [9, 18], [15, 11], [53, 11], [59, 18], [59, 47]], "R");
      poly([[15, 11], [53, 11], [59, 18], [9, 18]], "T");
      rect(16, 12, 36, 1, "U");
      rect(9, 18, 3, 29, "T");
      rect(56, 18, 3, 29, "Q");
    });
    layer(() => rect(13, 20, 42, 26, "g"), "Q");
    rect(13, 20, 42, 3, "f");
    // 木の板
    layer(() => {
      poly([[20, 34], [48, 34], [52, 45], [16, 45]], "j");
      line(18, 40, 50, 40, "i");
      line(22, 37, 44, 37, "i");
      line(19, 43, 47, 43, "i");
    }, "f");
    // 星の焼き模様
    const star = [];
    for (let k = 0; k <= 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.45 : 1;
      star.push([34 + Math.cos(a) * r * 11, 39.8 + Math.sin(a) * r * 5.4]);
    }
    const n = prog * 10;
    for (let k = 0; k < Math.min(10, Math.ceil(n)); k++) {
      const q = Math.min(1, n - k);
      const a = star[k], b = star[k + 1];
      line(a[0], a[1], a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, "f");
    }
    if (prog >= 1) poly(star.slice(0, 10), "h");
    // レールと光の頭
    layer(() => { rect(13, 23, 42, 3, "C"); rect(13, 23, 42, 1, "E"); });
    layer(() => {
      rect(hx - 5, 21, 11, 9, "B");
      rect(hx - 5, 21, 11, 2, "D");
      rect(hx - 2, 30, 5, 2, "A");
    });
    rect(hx - 3, 25, 2, 2, f % 4 < 2 ? "e" : "d");
    pline(hx, 32, hx, 39, "d");
    pline(hx - 1, 33, hx - 1, 38, "e");
    const s = f % 3;
    sparkle(hx, 40, s === 0 ? 2 : 1, "p", "o");
    glint(hx - 3 - s, 39 - s, "o");
    glint(hx + 3 + s, 38 + s, "p");
    // 覆いの反射
    pline(48, 27, 52, 22, "U");
    pline(50, 31, 53, 27, "U");
    // 煙
    for (let k = 0; k < 4; k++) {
      const p = (t * 4 + k / 4) % 1;
      puff(34 + Math.sin(TAU * t * 3 - p * 2) * 9 + p * 4, 35 - p * 9, 0.8 + p * 1.3, "D", "C");
    }
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      puff(47 + p * 6 + Math.sin(p * 6), 9 - p * 4, 1.4 + p * 1.4, "E", "D");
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
return laser_engraver_16bit;
},
function(){
const sunflower_field_16bit = (() => {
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
    const inside = (x, y) => {
      const dx = Math.max(0, 11 - x, x - 56), dy = Math.max(0, 14 - y, y - 55);
      return dx * dx + dy * dy <= 40;
    };
    for (let y = 7; y <= 61; y++) for (let x = 4; x <= 63; x++) {
      if (!inside(x, y)) continue;
      let c = y < 13 ? "7" : y < 20 ? "8" : y < 28 ? "9" : "0";
      if ((y === 13 || y === 20 || y === 28) && (x + y) % 2) c = y === 13 ? "7" : y === 20 ? "8" : "9";
      if (y >= 30) c = y < 34 ? "3" : y < 46 ? "2" : "1";
      dot(x, y, c);
    }
    // 雲
    for (const [bx, y, s] of [[10, 17, 1], [44, 13, 0.75], [30, 25, 0.5]]) {
      const x = ((bx + f) % 48) * 1.5 - 6 + 4;
      for (const [ox, oy, r] of [[-6, 1, 3.5], [0, -1, 5], [6, 1, 3.5], [1, 2, 4]]) {
        shape(x + (ox - r) * s, y + (oy - r) * s, x + (ox + r) * s, y + (oy + r) * s, (lx, ly, sx, sy) => {
          if (Math.hypot(lx - x - ox * s, ly - y - oy * s) > r * s || !inside(sx, sy) || sy > y + 3 * s) return null;
          return sy > y + 1 * s ? "E" : "W";
        });
      }
    }
    // 遠景の丘と花の列
    shape(4, 27, 63, 31, (x, y, sx, sy) => inside(sx, sy) && sy >= 29 + Math.sin(sx * 0.14) * 2 ? "3" : null);
    for (let r = 0; r < 4; r++) {
      const y = 32 + r * 3 + (r > 2 ? 1 : 0), gap = 4 + r;
      const sw = Math.round(Math.sin(ph + r * 0.6) * (r > 1 ? 1 : 0.6));
      for (let x = 6 + (r % 2) * 2; x <= 61; x += gap) {
        const px = x + sw;
        if (!inside(px - 2, y) || !inside(px + 2, y)) continue;
        dot(px, y + 2, "4"); dot(px, y + 3, "3");
        dot(px - 1, y, "o"); dot(px + 1, y, "o"); dot(px, y - 1, "p"); dot(px, y + 1, "n"); dot(px, y, "g");
        if (r > 1) { dot(px - 2, y, "n"); dot(px + 2, y, "n"); dot(px - 1, y - 1, "o"); dot(px + 1, y - 1, "o"); dot(px - 1, y + 1, "n"); dot(px + 1, y + 1, "n"); }
      }
    }
    // 手前の大輪
    for (const [bx, by, r, o] of [[24, 46, 7, 0.5], [46, 48, 7.5, 1], [13, 52, 7.5, 0], [57, 45, 4.5, 1.4], [34, 53, 8, 0.25]]) {
      const sw = Math.round(Math.sin(ph + o * 0.8) * 2);
      const x = bx + sw, y = by;
      layer(() => {
        seg(x, y, bx, 60, 1.2, 1.2, "34");
        ell(bx - 4, 58, 4, 2.2, "2345");
        if (bx < 55) ell(bx + 4, 59, 4, 2.2, "1234");
      }, "1");
      layer(() => {
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + 0.2;
          seg(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, x + Math.cos(a) * (r - 0.5), y + Math.sin(a) * (r - 0.5), 1.8, 0.7, k > 1 && k < 6 ? "n" : k % 2 ? "o" : "p");
        }
      }, "m");
      layer(() => ell(x, y, r * 0.52, r * 0.52, "fgh"), "m");
      for (let j = -2; j <= 2; j += 2) for (let i = -2; i <= 2; i += 2) if (Math.abs(i) + Math.abs(j) < 4 && r > 5) dot(x + i + (j ? 1 : 0), y + j, "f");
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
return sunflower_field_16bit;
},
function(){
const tundra_polygons_16bit = (() => {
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
  const cells = {};
  const seeds = [];
  for (let r = -1; r <= 4; r++) for (let c = -1; c <= 6; c++) {
    seeds.push([c * 13 + (r & 1) * 6.5 + 4 + Math.sin(r * 5 + c * 3) * 1.6, r * 11 + 9 + Math.cos(r * 2 + c * 7) * 1.4]);
  }
  function cell(x, y) {
    const key = Math.round(x) + Math.round(y) * 100;
    let r = cells[key];
    if (!r) {
      const v = 30 + (y - 30) * 1.45;
      let a = 999, b = 999, id = 0;
      seeds.forEach((s, i) => {
        const d = Math.hypot(x - s[0], v - s[1]);
        if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d;
      });
      r = cells[key] = [b - a, id];
    }
    return r;
  }
  function scene(f) {
    const ph = TAU * f / 48;
    const top = [[5, 28], [18, 13], [49, 12], [63, 27], [53, 48], [17, 49]];
    // 土の側面
    poly([[5, 28], [17, 49], [53, 48], [63, 27], [63, 36], [53, 58], [17, 59], [5, 37]], (x, y) => {
      const u = y + Math.sin(x * 0.5) * 1.5;
      return x < 17 ? (u > 44 ? "f" : "g") : x > 53 ? "f" : u > 55 ? "0" : u > 53 ? "C" : "g";
    });
    for (const [x, y] of [[11, 40], [24, 53], [37, 52], [46, 54], [57, 42]]) { rect(x, y, 3, 2, "h"); dot(x, y, "i"); }
    const cover = 0.5 - 0.5 * Math.cos(ph + 1.6);
    const edge = -4 + cover * 70;
    poly(top, (x, y) => {
      const [gap, id] = cell(x, y);
      const frost = x + (y - 30) * 0.5 + Math.sin(y * 0.8) * 3 + Math.sin(x * 0.6) * 2 < edge;
      const n = (Math.round(x) * 7 + Math.round(y) * 13) % 11;
      if (gap < 1.7) {
        if (frost) return "0";
        const w = (x + y * 0.6 - f * 1.5 + 480) % 20;
        return w < 2 ? "W" : w < 5 ? "0" : gap < 0.8 ? "7" : "8";
      }
      if (gap < 3.4) return frost ? "W" : (n < 2 ? "5" : "4");
      if (frost) return n === 0 ? "W" : n === 1 ? "D" : "E";
      const base = ["3", "2", "3", "3"][id % 4];
      return n === 0 ? "4" : n === 1 ? "1" : n === 2 && id % 3 === 0 ? "n" : base;
    });
    line(5, 29, 17, 50, "5");
    line(17, 50, 53, 49, "4");
    line(53, 49, 63, 28, "3");
    // 草花
    for (const [x, y, o] of [[14, 27, 0], [49, 38, 2], [39, 18, 4]]) {
      const s = Math.round(Math.sin(ph * 2 + o));
      line(x, y, x + s, y - 5, "2");
      line(x + 2, y, x + 3 + s, y - 4, "4");
      layer(() => ell(x + s, y - 6, 2, 2, "uvW"));
      dot(x + 3 + s, y - 5, "p");
    }
    for (let k = 0; k < 6; k++) {
      const p = (f / 48 + k * 0.29) % 1;
      const x = 10 + k * 10 + Math.sin(p * 8 + k) * 2, y = 4 + p * 14;
      glint(x, y, "0");
      if (k % 2 === 0) { glint(x - 1, y, "9"); glint(x + 1, y, "9"); glint(x, y - 1, "9"); glint(x, y + 1, "9"); }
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
return tundra_polygons_16bit;
},
function(){
const revolving_lantern_16bit = (() => {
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
    const horse = [
      "............##....",
      "...........####...",
      "..........######..",
      "..........###.###.",
      ".##......####.....",
      "###.#########.....",
      "#.###########.....",
      "..###########.....",
      "..##########......",
      "..###....####.....",
      ".##.##...##..##...",
      ".#...##..#....##..",
      "##...#...##......."
    ];
    const boat = [
      "........#.........",
      "........##........",
      "......#.###.......",
      ".....##.####......",
      "....###.#####.....",
      "...####.######....",
      "..#####.#######...",
      "........#.........",
      "##################",
      ".################.",
      "..##############..",
      "...############...",
      ".................."
    ];
    const flick = [0, 1, 0, 0, 1, 1, 0, 1][Math.floor(f / 2) % 8];
    const off = f * 1;
    const sil = (u, y) => {
      const m = ((Math.floor(u) + off) % 48 + 48) % 48;
      const row = y - 27;
      if (row < 0 || row >= 13) return false;
      if (m >= 3 && m < 21) return horse[row][m - 3] === "#";
      if (m >= 27 && m < 45) return boat[row][m - 27] === "#";
      return false;
    };
    // 吊り紐
    layer(() => { ell(34, 7, 3, 3, "mnop"); ell(34, 7, 1.2, 1.2, "f"); });
    // 紙の胴
    layer(() => {
      rect(13, 20, 43, 29, (lx, ly, x, y) => {
        const d = x - 34, a = Math.abs(d);
        const u = a <= 13 ? d : Math.sign(d) * (13 + (a - 13) * 2);
        if (y >= 23 && y < 45 && (sil(u + 12, y - 2) )) return a > 13 ? "g" : "f";
        const r = Math.hypot(d * 0.8, y - 34) + (flick ? -1.5 : 0);
        if (a > 13) return d < 0 ? (r < 19 ? "T" : "R") : (r < 19 ? "R" : "Q");
        return r < 7 ? "p" : r < 12 ? "o" : r < 16 ? "U" : "T";
      });
    });
    for (const x of [13, 20, 48, 55]) {
      if (x === 13 || x === 55) rect(x, 20, 1, 29, "g");
      else rect(x, 20, 1, 29, "h");
    }
    for (const y of [22, 45]) {
      for (let x = 15; x <= 53; x += 3) dot(x, y, "h");
    }
    // 屋根
    layer(() => {
      poly([[9, 20], [18, 12], [50, 12], [59, 20], [55, 22], [13, 22]], "g");
      poly([[18, 12], [50, 12], [53, 15], [15, 15]], "i");
      rect(18, 12, 33, 1, "j");
      line(21, 13, 20, 21, "f"); line(47, 13, 48, 21, "f");
      rect(27, 9, 15, 4, "h");
      rect(27, 9, 15, 1, "j");
    });
    rect(12, 20, 45, 1, "n");
    layer(() => { path([[9, 20], [6, 17], [7, 14]], 1.6, 1, "gi"); path([[59, 20], [62, 17], [61, 14]], 1.6, 1, "gi"); });
    // 台
    layer(() => {
      poly([[11, 47], [57, 47], [52, 54], [16, 54]], "g");
      rect(11, 47, 47, 2, "i");
      rect(12, 47, 44, 1, "j");
      rect(21, 50, 27, 2, "n");
    });
    // 房
    const sw = Math.round(Math.sin(TAU * f / 48) * 2);
    layer(() => {
      line(34, 55, 34 + sw, 57, "n");
      ell(34 + sw, 57, 2.4, 2, "nop");
      poly([[32 + sw, 58], [36 + sw, 58], [38 + sw * 1.5, 63], [30 + sw * 1.5, 63]], "c");
      line(34 + sw, 59, 34 + sw * 1.5, 63, "e");
    });
    const k = flick ? 1 : 0;
    for (const [x, y] of [[6, 31], [61, 31], [7, 43], [60, 43]]) {
      pline(x + (x < 34 ? -k : k), y, x + (x < 34 ? 2 - k : -2 + k), y, "U");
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
return revolving_lantern_16bit;
},
function(){
const crumhorn_16bit = (() => {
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
    const closed = Math.floor((f % 48) / 6);
    const bob = Math.round(Math.sin(TAU * f / 24));
    const cx = 30, cyb = 45 + bob, R = 14;
    // 吹き口
    layer(() => {
      seg(16, 5 + bob, 16, 9 + bob, 2, 2.4, "stuv");
      seg(16, 9 + bob, 16, 18 + bob, 3.8, 4.4, "fghij");
    });
    // 管
    layer(() => {
      const pts = [[16, 18 + bob], [16, cyb]];
      for (let k = 1; k <= 12; k++) {
        const a = Math.PI - k * Math.PI / 12;
        pts.push([cx + Math.cos(a) * R, cyb + Math.sin(a) * R]);
      }
      pts.push([44, 37 + bob]);
      path(pts, 4.6, 5, "ghhij");
    });
    layer(() => seg(44, 38 + bob, 44, 32 + bob, 5.2, 6.8, "fghij"));
    layer(() => ell(44, 32 + bob, 7, 3, "nop"));
    ell(44, 32 + bob, 4.8, 1.8, "f");
    // 金の輪
    for (const y of [17, 44]) layer(() => { rect(11, y + bob, 11, 3, "o"); rect(11, y + bob, 3, 3, "p"); rect(19, y + bob, 3, 3, "n"); }, "m");
    layer(() => seg(28, 54 + bob, 28, 64 + bob - 2, 1.4, 1.4, "nop"), "m");
    // 指穴
    for (let k = 0; k < 6; k++) {
      const y = 22 + bob + k * 4;
      if (k < closed) {
        layer(() => {
          seg(15, y, 27, y + 1, 1.9, 2.2, "NOPP");
        }, "M");
        dot(14, y - 1, "v");
      } else {
        rect(15, y - 1, 3, 3, "K");
        dot(17, y + 1, "j");
      }
    }
    if (closed > 0) layer(() => ell(29, 24 + bob + Math.min(closed, 6) * 2, 3.8, 3 + closed * 1.5, "MNOOP"));
    // 音符
    const note = (x, y, col, dbl) => {
      const P = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [2, -1], [2, -2], [2, -3], [2, -4], [2, -5], [2, 0], [3, -4], [4, -3], [4, -2]];
      const list = P.slice();
      if (dbl) list.push([7, -1], [8, -1], [7, 0], [8, 0], [6, 0], [6, -1], [9, -2], [9, -3], [9, -4], [9, -5], [9, -1], [3, -5], [4, -5], [5, -6], [6, -6], [7, -6], [8, -5]);
      for (const [a, b] of list) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) glint(x + a + u, y + b + v, "K");
      for (const [a, b] of list) glint(x + a, y + b, col);
    };
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 * 2 + k / 3) % 1;
      const x = 43 + p * 10 + Math.sin(p * 7 + k) * 3 - (k === 1 ? 7 : 0);
      const y = 27 - p * 19;
      note(Math.round(x), Math.round(y), ["9", "o", "x"][k], k === 2);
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
return crumhorn_16bit;
}
]);
