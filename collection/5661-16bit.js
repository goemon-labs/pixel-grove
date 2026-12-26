window.pixelBatch("5661-16bit",[
function(){
const passion_flower_16bit = (() => {
  // トケイソウ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const leaf = (a) => part(() => {
      xf(a, 34, 34);
      poly([[34, 30], [41, 17], [39, 8], [34, 2], [29, 8], [27, 17]], (lx, ly) => lx < 34 ? "I" : "H");
      seg(34, 28, 34, 7, 0.6, 0.5, "J");
      xf(0, 0, 0);
    });
    leaf(-0.78); leaf(2.36); leaf(0.78 + Math.PI / 2);
    const petal = (a, len, w, ramp) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (d, o) => [34 + c * d - s * o, 34 + s * d + c * o];
      poly([P(4, -3), P(len * 0.55, -w), P(len - 3, -w * 0.75), P(len, 0), P(len - 3, w * 0.75), P(len * 0.55, w), P(4, 3)],
        (lx, ly) => {
          const d = Math.hypot(lx - 34, ly - 34);
          return d < 16 ? ramp[0] : d > len - 6 ? ramp[2] : ramp[1];
        });
      seg(34 + c * 14, 34 + s * 14, 34 + c * (len - 5), 34 + s * (len - 5), 0.5, 0.5, ramp[0]);
    });
    for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + (i + 0.5) * TAU / 5, 26, 6.5, "NOv");
    for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + i * TAU / 5, 27, 7, "4vW");
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36, sw = Math.sin(ph + i * 0.7) * 0.11;
      const at = d => [34 + Math.cos(a + sw * d / 18) * d, 34 + Math.sin(a + sw * d / 18) * d];
      const p0 = at(5), p1 = at(10), p2 = at(13), p3 = at(i % 2 ? 19 : 17);
      seg(p0[0], p0[1], p1[0], p1[1], 0.8, 0.8, "P");
      seg(p1[0], p1[1], p2[0], p2[1], 0.8, 0.8, "v");
      seg(p2[0], p2[1], p3[0], p3[1], 0.8, 0.6, i % 2 ? "Q" : "R");
    }
    part(() => {
      ell(34, 34, 7, 7, "HIJ");
      ring(34, 34, 7, 7, 1.2, "P");
    });
    for (let i = 0; i < 5; i++) {
      const a = ph + i * TAU / 5;
      part(() => {
        const x = 34 + Math.cos(a) * 9, y = 34 + Math.sin(a) * 9;
        seg(34, 34, x, y, 1, 1, "J");
        seg(x + Math.sin(a) * 2.2, y - Math.cos(a) * 2.2, x - Math.sin(a) * 2.2, y + Math.cos(a) * 2.2, 1.4, 1.4, "o");
        dot(x, y, "p");
      });
    }
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = -ph + i * TAU / 3;
        const x = 34 + Math.cos(a) * 7, y = 34 + Math.sin(a) * 7;
        seg(34, 34, x, y, 0.9, 0.9, "Q");
        ell(x, y, 2.2, 2.2, "PQR");
      }
      ell(34, 34, 2.8, 2.8, "IJp");
    });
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return passion_flower_16bit;
},
function(){
const led_ceiling_light_16bit = (() => {
  // 調色シーリングライト
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const w = 0.5 - 0.5 * Math.cos(ph);
    const tone = w < 0.3 ? 0 : w < 0.72 ? 1 : 2;
    const C = [
      { hi: "p", mid: "o", lo: "Z", edge: "Y", ray: "Z" },
      { hi: "W", mid: "v", lo: "p", edge: "o", ray: "p" },
      { hi: "W", mid: "W", lo: "j", edge: "i", ray: "i" }
    ][tone];
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const rx = 14 + t * 16, ry = 5 + t * 9, cy = 33 + t * 17;
      shape(34 - rx, cy, 34 + rx, cy + ry, (lx, ly) => {
        const d = Math.hypot((lx - 34) / rx, (ly - cy) / ry);
        if (d > 1 || d < 1 - (t < 0.7 ? 2.2 : 1.2) / ry) return null;
        return t < 0.45 ? C.mid : C.ray;
      });
    }
    part(() => {
      ell(34, 11, 17, 6, "345");
      rrect(17, 8, 35, 6, 2, (lx) => lx < 24 ? "5" : lx > 44 ? "3" : "4");
    });
    part(() => {
      ell(34, 24, 29, 14, "2345");
    });
    part(() => {
      ell(34, 21, 29, 12.5, "4");
      ell(34, 20.5, 27, 11, "5");
    });
    part(() => {
      ell(34, 24, 24, 10.5, C.edge);
      ell(34, 23.5, 22, 9, C.lo);
      ell(32, 22.5, 18, 7, C.mid);
      ell(29, 21, 10, 4, C.hi);
      seg(18, 22, 25, 17, 0.7, 0.7, "W");
    }, "2");
    const rays = [[10, 39, -1, 1], [19, 42, -0.5, 1], [34, 44, 0, 1], [49, 42, 0.5, 1], [58, 39, 1, 1]];
    for (const r of rays) {
      const s = 3 + Math.round(w * 2) + ((f / 4 | 0) + r[0]) % 2;
      for (let k = 0; k < s; k++) glint(r[0] + r[2] * k * 0.8, r[1] + r[3] * k, k < 2 ? C.hi === "W" ? C.lo : C.mid : C.ray);
    }
    sparkle(9, 9, f % 24 < 12 ? 2 : 1, C.ray, C.mid);
    sparkle(59, 8, f % 24 < 12 ? 1 : 2, C.ray, C.mid);
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      sparkle(9 + i * 10, 48 + t * 12, i % 2, C.ray, C.mid);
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return led_ceiling_light_16bit;
},
function(){
const airbrush_16bit = (() => {
  // エアブラシ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(pts, r, c, over) {
    for (let k = 1; k < pts.length; k++) seg(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, c, over);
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 0.86, VX = 2, VY = 0;
  function scene(f) {
    const pull = f < 6 ? 0 : f < 10 ? (f - 5) / 4 : f < 40 ? 1 : f < 44 ? (44 - f) / 4 : 0;
    const spraying = f >= 8 && f < 42;
    const cols = ["T", "o", "i", "R", "J", "Y"];
    part(() => {
      const p = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        p.push([44 + Math.sin(t * 3.4) * 14 + t * 2, 40 + t * 22]);
      }
      line(p, 2.2, "1");
      line(p.map(q => [q[0] - 0.6, q[1] - 0.6]), 0.6, "3", "1");
    });
    part(() => {
      seg(37, 36, 42, 50, 3.6, 3.2, (lx, ly) => lx + ly * 0.35 < 54 ? "4" : "2");
      seg(40, 45, 41, 48, 4, 4, (lx, ly) => (ly | 0) % 2 ? "3" : "5");
    });
    part(() => {
      const tx = 34 + pull * 3;
      seg(tx, 36, tx - 1, 44, 1.5, 1.5, "n");
      ell(tx - 1, 45, 2.6, 2, "nop");
    });
    part(() => {
      rrect(21, 27, 35, 11, 4, (lx, ly) => ly < 29 ? "4" : ly < 31 ? "W" : ly < 34 ? "4" : ly < 36 ? "3" : "2");
      for (const x of [43, 46, 49]) rect(x, 28, 1, 9, "3");
    });
    part(() => {
      poly([[22, 28], [14, 31], [14, 34], [22, 37]], (lx, ly) => ly < 31 ? "5" : ly < 34 ? "4" : "2");
      seg(10, 32.5, 15, 32.5, 1.3, 1.8, "3");
    });
    part(() => {
      seg(55, 32, 61, 32, 4, 4, (lx, ly) => ly < 30 ? "p" : ly < 34 ? "o" : "n");
      rect(58, 28, 1, 9, "m");
    });
    part(() => {
      rrect(26, 24, 10, 5, 1, "3");
    });
    part(() => {
      poly([[21, 9], [41, 9], [39, 19], [35, 24], [27, 24], [23, 19]], (lx) => lx < 25 ? "4" : lx < 28 ? "W" : lx < 33 ? "5" : lx < 37 ? "4" : "3");
    });
    part(() => {
      ell(31, 10, 10.5, 4, "5");
      ell(31, 10, 8.5, 2.8, "S");
      const s = Math.round(Math.sin(f * TAU / 16) * 2);
      seg(27 + s, 10, 32 + s, 9, 0.8, 0.8, "U", "S");
    });
    if (spraying) {
      const grow = Math.min(1, (f - 7) / 7), fade = f > 36 ? (f - 36) / 6 : 0;
      for (let i = 0; i < 70; i++) {
        const t = ((i * 0.137 + f / 12) % 1);
        if (t > grow || t < fade) continue;
        const a = ((i * 0.618) % 1 - 0.5) * 1.5;
        const d = 2 + t * 6 + t * 3;
        const x = 9 - Math.cos(a) * d * 1.1, y = 32.5 + Math.sin(a) * d * 2;
        const c = cols[i % cols.length];
        glint(x, y, c);
        if (i % 2 === 0) { glint(x + 1, y, c); glint(x, y + 1, c); glint(x + 1, y + 1, c); }
      }
      glint(8, 32, "W"); glint(7, 32, "U"); glint(7, 31, "U"); glint(7, 33, "T");
    }
    sparkle(48, 24, f % 24 < 6 ? 2 : 0, "j", "W");
    for (let i = 0; i < 6; i++) ell(9 + i * 4 - (i % 2), 54 + (i % 3) * 3, 1.6 + (i % 2), 1.3, cols[i]);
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return airbrush_16bit;
},
function(){
const rail_buffer_stop_16bit = (() => {
  // 緩衝車止め
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 0.94, VX = 0, VY = 0;
  function scene(f) {
    const hit = f < 14 ? 0 : f < 19 ? (f - 13) / 5 : f < 24 ? 1 : f < 34 ? 1 - (f - 23) / 10 : f < 40 ? -0.2 * Math.sin((f - 34) / 6 * Math.PI) : 0;
    const push = hit * 6;
    const lamp = f % 16 < 8;
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 7 + i * 10;
        poly([[x, 51], [x + 5, 51], [x + 1, 63], [x - 4, 63]], (lx, ly) => ly < 53 ? "C" : "B");
      }
    });
    const rail = (y) => part(() => {
      rect(3, y, 60, 2, "5");
      rect(3, y + 2, 60, 2, "3");
      rect(3, y + 4, 60, 1, "2");
    });
    rail(48);
    part(() => {
      seg(50, 18, 61, 48, 2.2, 2.2, "b");
      seg(44, 34, 58, 48, 1.6, 1.6, "a");
    });
    part(() => {
      seg(48, 17, 48, 50, 3, 3, (lx) => lx < 47 ? "d" : lx < 49 ? "c" : "b");
      seg(41, 23, 41, 56, 3, 3, (lx) => lx < 40 ? "e" : lx < 42 ? "d" : "c");
    });
    rail(56);
    part(() => {
      poly([[37, 24], [47, 16], [54, 16], [54, 24], [45, 33], [37, 33]], "c");
      poly([[37, 24], [47, 16], [54, 16], [45, 24]], "e");
      poly([[45, 24], [54, 16], [54, 24], [45, 33]], "b");
      rect(38, 25, 7, 8, "d");
      for (const p of [[39, 26], [43, 26], [39, 31], [43, 31]]) dot(p[0], p[1], "p");
    });
    const buffer = (bx, by) => {
      part(() => {
        const x0 = bx + push, x1 = 39 + (by < 27 ? 6 : 0);
        seg(x0, by, x1, by, 2, 2, "2");
        const n = 5;
        for (let i = 0; i < n; i++) {
          const x = x0 + 2 + (x1 - x0 - 3) * (i + 0.5) / n;
          seg(x + 1, by - 4, x - 1, by + 4, 1, 1, "4");
          dot(x + 1, by - 4, "W");
        }
      });
      part(() => {
        ell(bx + push + 2, by, 4.5, 8.5, "123");
        ell(bx + push, by, 4.5, 8.5, "3");
        ell(bx + push - 0.5, by, 3, 6.5, "345");
        ell(bx + push - 1, by - 1, 1.3, 2.5, "5");
      });
    };
    buffer(21, 19);
    buffer(15, 34);
    part(() => {
      rect(48, 10, 4, 7, "2");
      rrect(44, 4, 12, 9, 4, lamp ? "d" : "a");
      ell(48, 7, 2.5, 2, lamp ? "e" : "b");
      rect(44, 13, 12, 2, "1");
    });
    if (lamp) {
      dot(47, 6, "W");
      for (const p of [[41, 6], [40, 6], [59, 6], [60, 6], [42, 2], [58, 2], [41, 11], [40, 12], [59, 11], [60, 12]]) glint(p[0], p[1], "e");
    }
    if (f >= 18 && f < 26) {
      sparkle(9, 22, f < 22 ? 2 : 1, "o", "p");
      sparkle(7, 44, f < 22 ? 1 : 2, "o", "p");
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rail_buffer_stop_16bit;
},
function(){
const sunakake_baba_16bit = (() => {
  // 砂かけばばあ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 0.95, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const swing = f < 10 ? -(f / 10) : f < 16 ? -1 + (f - 10) / 6 * 2 : f < 34 ? 1 : 1 - (f - 34) / 14;
    const bob = Math.round(Math.sin(ph * 2));
    const hair = (x, y) => (Math.floor(x * 1.0 + y * 0.6) % 4 === 0 ? "4" : "v");
    part(() => {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.78 + i * 0.18);
        const wig = Math.sin(ph * 2 + i * 1.7) * 2;
        const ex = 26 + Math.cos(a) * 17 + wig * 0.6, ey = 21 + Math.sin(a) * 15 + wig + bob;
        seg(26, 22 + bob, ex, ey, 6, 0.8, hair);
      }
      seg(18, 23 + bob, 8 + Math.sin(ph) * 2, 44, 4.5, 0.8, hair);
    });
    part(() => {
      poly([[18, 34 + bob], [36, 33 + bob], [43, 46], [46, 63], [9, 63], [12, 46]], (lx, ly) => lx < 18 ? "Q" : lx > 36 ? "P" : ((Math.floor(lx / 6) + Math.floor(ly / 6)) % 2 ? "Q" : "P"));
      for (const p of [[17, 52], [27, 57], [37, 50], [15, 60], [40, 60]]) {
        dot(p[0], p[1], "U"); dot(p[0] - 1, p[1], "T"); dot(p[0] + 1, p[1], "T"); dot(p[0], p[1] - 1, "T"); dot(p[0], p[1] + 1, "T");
      }
    });
    part(() => {
      poly([[20, 34 + bob], [27, 46], [34, 34 + bob], [31, 34 + bob], [27, 41], [23, 34 + bob]], "v");
      rrect(13, 46, 30, 6, 1, (lx, ly) => ly < 48 ? "o" : "n");
    });
    part(() => {
      ell(28, 24 + bob, 11, 11.5, "stu");
    });
    part(() => {
      seg(18, 17 + bob, 25, 13 + bob, 4, 3, hair);
      seg(25, 13 + bob, 38, 16 + bob, 3.5, 2, hair);
      ell(21, 10 + bob, 5.5, 4.5, "45vvW");
      seg(17, 13 + bob, 26, 9 + bob, 0.8, 0.8, "n");
    });
    seg(24, 20 + bob, 29, 22 + bob, 1, 0.8, "4");
    seg(39, 20 + bob, 34, 22 + bob, 1, 0.8, "4");
    for (const ex of [27, 35]) {
      ell(ex, 24 + bob, 2, 1.8, "p");
      rect(ex, 23 + bob, 2, 2, "K");
    }
    seg(31, 24 + bob, 33, 28 + bob, 1.1, 1.5, "s");
    poly([[26, 30 + bob], [36, 30 + bob], [33, 34 + bob], [28, 34 + bob]], "a");
    rect(28, 30 + bob, 2, 2, "W"); rect(34, 30 + bob, 1, 1, "W");
    dot(23, 28 + bob, "s"); dot(24, 29 + bob, "s"); dot(38, 28 + bob, "s");
    part(() => {
      ell(14, 45, 8.5, 9, "ABCDE");
      rrect(9, 34, 11, 4, 1, (lx, ly) => ly < 36 ? "D" : "B");
      ell(14.5, 35, 4, 1.4, "o");
      seg(8, 44, 20, 46, 0.8, 0.8, "A");
    });
    part(() => {
      seg(21, 37 + bob, 18, 46, 4, 3.5, "Q");
      ell(20, 48, 3.5, 3, "tu");
    });
    const a = -0.15 - swing * 0.7;
    const hx = 40 + Math.cos(a) * 11, hy = 39 + bob + Math.sin(a) * 11;
    part(() => {
      seg(35, 37 + bob, hx - 2, hy, 4.5, 3, (lx, ly) => ly < (37 + hy) / 2 ? "R" : "Q");
    });
    part(() => {
      ell(hx + 1, hy, 3.4, 3, "tuv");
      for (let i = -1; i <= 1; i++) seg(hx + 2, hy + i, hx + 5, hy + i * 2.6 - 1, 0.8, 0.8, "u");
    });
    if (f >= 13 && f < 45) {
      const u = (f - 13) / 32;
      for (let i = 0; i < 90; i++) {
        const q = (i * 0.618) % 1, s = (i * 0.377) % 1;
        const ang = -1.25 + q * 1.5;
        const d = Math.min(1, u * 2.4) * (5 + s * 17);
        const x = 46 + Math.cos(ang) * d * 0.95, y = 34 + Math.sin(ang) * d * 1.15 + u * u * 26 * s;
        if (u > 0.55 && (i % 5) / 5 < (u - 0.55) * 2.2) continue;
        if (x > 63 || y > 63) continue;
        const c = i % 4 === 0 ? "p" : i % 4 === 3 ? "n" : "o";
        glint(x, y, c);
        if (i % 3 === 0) { glint(x + 1, y, c); glint(x, y + 1, "n"); glint(x + 1, y + 1, "n"); }
      }
    } else {
      for (let i = 0; i < 5; i++) glint(12 + i, 33 - (i % 2), i % 2 ? "p" : "o");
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sunakake_baba_16bit;
},
function(){
const fishmonger_16bit = (() => {
  // 威勢のいい魚屋
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 0.92, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(Math.sin(ph * 2));
    const sway = Math.sin(ph * 2 - 0.8) * 0.14 + Math.sin(ph * 6) * 0.04;
    part(() => {
      seg(17, 50, 15, 60, 4, 3.5, "g");
      seg(29, 50, 32, 60, 4, 3.5, "g");
      rrect(8, 58, 12, 6, 2, "1");
      rrect(27, 58, 12, 6, 2, "1");
    });
    part(() => {
      poly([[14, 31 + bob], [32, 31 + bob], [35, 52], [11, 52]], (lx, ly) => (Math.floor(ly / 3) % 2 ? "v" : "i"));
    });
    part(() => {
      poly([[17, 37 + bob], [29, 37 + bob], [34, 55], [12, 55]], (lx, ly) => lx < 17 ? "M" : lx > 28 ? "f" : "L");
      seg(18, 37 + bob, 17, 30 + bob, 1, 1, "f");
      seg(28, 37 + bob, 29, 30 + bob, 1, 1, "f");
      rrect(17, 44, 12, 6, 2, "M");
      seg(15, 42, 14, 52, 0.7, 0.7, "N", "ML");
    });
    part(() => {
      ell(23, 22 + bob, 10.5, 10.5, "stu");
    });
    part(() => {
      shape(12, 9 + bob, 34, 19 + bob, (lx, ly) => {
        const nx = (lx - 23) / 11, ny = (ly - 21 - bob) / 11;
        return nx * nx + ny * ny <= 1.04 ? "A" : null;
      });
    });
    part(() => {
      seg(13, 17 + bob, 23, 14 + bob, 2, 2, (lx) => (lx | 0) % 4 < 2 ? "h" : "v");
      seg(23, 14 + bob, 33, 17 + bob, 2, 2, (lx) => (lx | 0) % 4 < 2 ? "h" : "v");
      ell(32, 14 + bob, 3, 2.5, "ij");
      seg(33, 13 + bob, 37, 9 + bob, 1.4, 0.6, "j");
      seg(33, 15 + bob, 38, 15 + bob, 1.4, 0.6, "i");
    });
    seg(17, 20 + bob, 21, 19 + bob, 0.8, 0.8, "A");
    seg(26, 19 + bob, 30, 20 + bob, 0.8, 0.8, "A");
    for (const ex of [18, 27]) {
      rect(ex, 22 + bob, 2, 3, "K");
      dot(ex, 22 + bob, "W");
    }
    dot(16, 26 + bob, "x"); dot(17, 26 + bob, "x"); dot(29, 26 + bob, "x"); dot(30, 26 + bob, "x");
    const open = f % 12 < 8 ? 3.2 : 1.6;
    ell(23, 28.5 + bob, 3.8, open, "a");
    rect(21, 27 + bob - (open > 2 ? 1 : 0), 5, 1, "W");
    part(() => {
      seg(15, 34 + bob, 7, 34, 3.5, 3, "v");
      seg(7, 34, 9, 24 + bob, 2.8, 2.4, "u");
      ell(10, 22 + bob, 3.2, 3.2, "tuv");
    });
    xf(sway, 49, 13);
    part(() => {
      poly([[48, 17], [40, 6], [45, 8], [49, 10], [53, 7], [59, 6], [51, 17]], "g");
      seg(47, 15, 43, 9, 0.6, 0.6, "i"); seg(51, 15, 55, 9, 0.6, 0.6, "i");
    });
    part(() => {
      poly([[53, 30], [62, 36], [55, 40]], "g");
      poly([[45, 31], [38, 38], [45, 40]], "g");
    });
    part(() => {
      shape(40, 14, 58, 60, (lx, ly) => {
        const u = (ly - 14) / 46;
        const hw = u < 0.12 ? 2.4 + u * 18 : u < 0.62 ? 4.6 + Math.sin((u - 0.12) / 0.5 * 1.6) * 3.8 : 8.4 - (u - 0.62) * 17;
        const d = lx - 49;
        if (Math.abs(d) > hw) return null;
        const q = d / hw;
        if (q < -0.45) return "g";
        if (q < -0.1) return "h";
        if (q > 0.55) return "4";
        const scale = ((Math.floor(ly / 2) + Math.floor(lx / 2)) % 3) === 0;
        return scale ? "4" : "5";
      });
      seg(44, 46, 54, 46, 0.6, 0.6, "3", "45hg");
      ell(46, 50, 2.6, 2.6, "W");
      ell(46, 50.5, 1.3, 1.5, "K");
      seg(47, 57, 52, 55, 0.7, 0.7, "a");
    });
    part(() => {
      poly([[52, 36], [60, 41], [55, 47], [53, 43]], "h");
    });
    xf(0, 0, 0);
    part(() => {
      seg(31, 34 + bob, 38, 27, 3.8, 3.2, "v");
      seg(38, 27, 46, 16, 3, 2.4, "u");
    });
    part(() => {
      ell(48, 14, 4.2, 3.8, "tuv");
      for (let i = 0; i < 3; i++) dot(46 + i * 2, 15, "s");
    });
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const dir = i % 2 ? 1 : -1;
      const x = (dir > 0 ? 56 : 41) + dir * t * 7, y = 26 + (i % 4) * 8 - Math.sin(t * 3.14) * 5 + t * 8;
      glint(x, y, "i"); glint(x, y + 1, "j"); if (i % 3 === 0) { glint(x + 1, y + 1, "i"); glint(x + 1, y, "W"); }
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fishmonger_16bit;
},
function(){
const microneedle_patch_16bit = (() => {
  // 極細針の貼る注射シート
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const down = f < 36 ? ease((f - 3) / 11) : 1 - ease((f - 36) / 10);
    const stuck = f >= 14 && f < 36;
    const y = Math.round(9 + down * 22);
    part(() => {
      poly([[5, 40], [17, 33], [63, 33], [51, 40]], "u");
      poly([[5, 40], [51, 40], [51, 46], [5, 46]], "t");
      poly([[5, 46], [51, 46], [51, 63], [5, 63]], (lx, ly) => {
        if (ly > 57) return ((Math.floor(lx / 4) + Math.floor(ly / 3)) % 2) ? "o" : "p";
        return ((lx * 3 + ly * 7) % 19 < 2) ? "e" : "x";
      });
      poly([[51, 40], [63, 33], [63, 39], [51, 46]], "s");
      poly([[51, 46], [63, 39], [63, 56], [51, 63]], (lx, ly) => ly + (lx - 51) * 0.6 > 58 ? "n" : "S");
      seg(5, 46, 51, 46, 0.6, 0.6, "s");
    });
    for (let i = 0; i < 5; i++) {
      const x = 17 + i * 8 + (i % 2), t = (f - 15 - i * 4) / 12;
      if (t >= 0 && t < 1) {
        const dy = Math.round(40 + t * 16);
        const r = t < 0.7 ? 2.6 : 1.5;
        part(() => {
          poly([[x - r, dy], [x, dy - r * 2.2], [x + r, dy]], "i");
          ell(x, dy, r, r, "hijW");
        }, "g");
      }
    }
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 15 + i * 7;
        if (y + 9 < 44) seg(x, y + 1, x, y + 8, 1.6, 0.4, (lx, ly) => lx < x ? "W" : "3");
      }
      if (y + 6 < 40) for (let i = 0; i < 5; i++) {
        const x = 22 + i * 7;
        seg(x, y - 2, x, y + 4, 1.3, 0.4, "3");
      }
    });
    part(() => {
      const top = y - 9;
      poly([[6, y + 2], [18, top + 2], [62, top + 2], [50, y + 2]], (lx, ly) => {
        const s = (lx + ly * 1.4) % 26;
        return s < 4 ? "W" : s < 6 ? "5" : "j";
      });
      poly([[6, y + 2], [50, y + 2], [50, y + 5], [6, y + 5]], "i");
      poly([[50, y + 2], [62, top + 2], [62, top + 5], [50, y + 5]], "h");
      poly([[16, y - 1], [23, top + 4], [52, top + 4], [45, y - 1]], "5", "Wj5");
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
        const x = 22 + i * 6 - r * 4, py = top + 6 + r * 3;
        dot(x, py, "3"); dot(x, py - 1, "W");
      }
    });
    if (stuck && f < 20) {
      for (let i = 0; i < 4; i++) {
        glint(3 + i, 28 + i, "o"); glint(64 - i, 46 + i, "o");
      }
    }
    if (f >= 18 && f < 36) {
      sparkle(9, 18 - (f % 6 < 3 ? 1 : 0), 2, "i", "W");
      sparkle(57, 13, f % 8 < 4 ? 1 : 2, "i", "W");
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return microneedle_patch_16bit;
},
function(){
const desiccator_16bit = (() => {
  // デシケーター
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  function sparkle(x, y, r, c, c2) {
    const X = Math.round(34 + (x - 34) * SC + VX), Y = Math.round(34 + (y - 34) * SC + VY);
    post.push([X, Y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      post.push([X - k, Y, col], [X + k, Y, col], [X, Y - k, col], [X, Y + k, col]);
    }
  }

  const SC = 0.94, VX = 0, VY = 0;
  function scene(f) {
    const t = 0.5 - 0.5 * Math.cos(f * TAU / N);
    const pane = (lx, ly) => {
      const s = lx - (ly < 44 ? 0 : 1);
      if (s >= 13 && s <= 15) return "W";
      if (s >= 18 && s <= 18.9) return "W";
      if (lx > 53) return "i";
      return "j";
    };
    part(() => {
      ell(34, 58, 21, 6, "ghij");
    });
    part(() => {
      ell(34, 45, 27, 15, "i");
      ell(34, 45, 25, 13.5, "j");
      shape(9, 32, 59, 58, pane, "j");
    });
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 10; i++) {
        const x = 14 + i * 4.5 + (row % 2) * 2.2, y = 49 + row * 3.4;
        const nx = (x - 34) / 24, ny = (y - 45) / 13;
        if (nx * nx + ny * ny > 1) continue;
        const thr = ((i * 7 + row * 3) % 11) / 11 * 0.8 + (2 - row) * 0.08;
        const pink = t > thr + 0.05, mid = !pink && t > thr - 0.08;
        part(() => {
          ell(x, y, 2.4, 2.2, pink ? "STU" : mid ? "QRU" : "ghi");
          dot(x - 1, y - 1, "W");
        }, "f");
      }
    }
    part(() => {
      ell(34, 44, 22, 5, "3");
      ell(34, 43, 22, 4.5, "5");
      for (let i = -3; i <= 3; i++) dot(34 + i * 6, 43 + (i % 2 ? 2 : -2), "2");
    });
    part(() => {
      ell(34, 40, 12, 4.5, "345");
      ell(34, 39, 10, 3, "v");
      ell(30, 38, 3.5, 2.2, "nop");
      ell(36, 38, 4, 2.5, "nop");
      ell(33, 36, 3, 2.2, "opp");
    });
    part(() => {
      rect(5, 30, 59, 4, (lx, ly) => ly < 31 ? "W" : lx > 50 ? "h" : ly > 32 ? "i" : "j");
    });
    part(() => {
      shape(7, 14, 61, 30, (lx, ly) => {
        const nx = (lx - 34) / 27, ny = (ly - 30) / 15;
        if (nx * nx + ny * ny > 1) return null;
        if (ly > 27) return "i";
        const s = lx + ly * 0.8;
        if (s > 30 && s < 34) return "W";
        if (s > 37 && s < 39) return "W";
        return lx > 50 ? "i" : "j";
      });
    });
    part(() => {
      rrect(30, 9, 9, 8, 2, (lx) => lx < 33 ? "j" : lx < 36 ? "i" : "h");
      ell(34, 9, 8, 4.5, "hijW");
    });
    seg(11, 41, 13, 50, 0.7, 0.7, "W", "j");
    seg(55, 38, 57, 45, 0.7, 0.7, "W", "ij");
    if (f % 24 < 10) sparkle(18, 22, f % 24 < 5 ? 2 : 1, "W", "W");
    if ((f + 12) % 24 < 10) sparkle(58, 14, 2, "i", "W");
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return desiccator_16bit;
},
function(){
const muumuu_dress_16bit = (() => {
  // ハイビスカスのムームー
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }
  // 輪郭処理の後に載せる光の点
  function glint(x, y, c) { post.push([Math.round(34 + (x - 34) * SC + VX), Math.round(34 + (y - 34) * SC + VY), c]); }

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const puff = Math.sin(ph * 2);
    const sw = Math.sin(ph) * 3;
    const flower = (x, y, r, petal, hi) => {
      for (let i = 0; i < 5; i++) {
        const a = -1.57 + i * TAU / 5;
        ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, r * 0.55, petal, "ghijfLM");
      }
      ell(x, y, r * 0.35, r * 0.35, hi, "ghijfLM" + petal);
      seg(x, y, x + r * 0.6, y - r * 0.6, 0.6, 0.6, "o");
      dot(x + r * 0.6, y - r * 0.6, "p");
    };
    const L = 9 - puff * 2 + sw, R = 59 + puff * 2 + sw;
    part(() => {
      poly([[23, 11], [16, 13], [6, 26], [13, 30], [22, 21]], (lx, ly) => lx < 13 ? "i" : "h");
      poly([[45, 11], [52, 13], [62, 26], [55, 30], [46, 21]], (lx, ly) => lx > 55 ? "f" : "g");
    });
    part(() => {
      const pts = [[23, 10], [45, 10], [47, 24], [52, 40], [R, 58]];
      for (let i = 1; i < 6; i++) {
        const u = i / 6;
        pts.push([R + (L - R) * u, 59 + Math.sin(ph * 3 + u * 11) * 2 + (i % 2 ? 3 : 0)]);
      }
      pts.push([L, 58], [16, 40], [21, 24]);
      poly(pts, (lx, ly) => {
        const fold = Math.sin((lx - 34) / (6 + (ly - 10) * 0.12) * 2.4 + ph + (ly > 40 ? 0.4 : 0));
        if (lx < 20) return "i";
        return fold > 0.75 ? "i" : fold < -0.6 ? "g" : "h";
      });
    });
    flower(25 + sw * 0.4, 36, 7, "cde", "a");
    flower(42 + sw * 0.7, 47, 8, "cde", "a");
    flower(19 + sw, 52, 5.5, "STU", "c");
    flower(44 + sw * 0.3, 27, 5, "STU", "c");
    flower(31 + sw, 55, 5, "nop", "Y");
    flower(52 + sw, 56, 4.5, "STU", "c");
    flower(12, 23, 3.5, "cde", "a");
    flower(55, 23, 3.5, "cde", "a");
    part(() => {
      seg(25, 10, 34, 13, 1.4, 1.4, "v");
      seg(34, 13, 43, 10, 1.4, 1.4, "v");
    });
    const swing = Math.sin(ph * 2) * 2;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, s = Math.sin(u * Math.PI);
      const x = 23 + u * 22 + s * swing, y = 10 + s * 19 + (1 - s) * 0.5;
      const ramp = ["STU", "nop", "vvW"][i % 3];
      part(() => {
        ell(x, y, 3, 3, ramp);
        dot(x, y, i % 3 === 1 ? "X" : "o");
      });
    }
    part(() => {
      seg(28, 7, 34, 10, 0.8, 0.8, "B");
      seg(34, 10, 40, 7, 0.8, 0.8, "B");
      ell(34, 5, 5, 2, "BCD");
    });
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 3 + u * 10, y = 36 + i * 7 + Math.sin(u * 6) * 2;
      for (let k = 0; k < 4; k++) glint(x + k, y - (k === 3 ? 1 : 0), "j");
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return muumuu_dress_16bit;
},
function(){
const music_player_16bit = (() => {
  // 携帯音楽プレーヤー
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", x: "#ff9a8a",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#b98a72", t: "#e8b896", u: "#ffd9b8", v: "#fff4e4",
    1: "#3b3a52", 2: "#5d6079", 3: "#8b91a8", 4: "#bcc3d4", 5: "#e4e9f2",
    f: "#1c3a7a", g: "#2558b8", h: "#3a86e0", i: "#6fc0f5", j: "#c4ecff",
    G: "#1f5a3a", H: "#2f8a45", I: "#56b84a", J: "#a6e068",
    A: "#4a2418", B: "#7a3d22", C: "#a8622f", D: "#d08f4a", E: "#eeba72",
    P: "#4b2170", Q: "#7b3fb0", R: "#b070e0",
    S: "#b8336a", T: "#ee6a9a", U: "#ffb0cc",
    L: "#3d7a70", M: "#5fa395", N: "#93ccb8", O: "#c8ecda",
    X: "#b5481a", Y: "#f07a22", Z: "#ffaa4a"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      const U = 34 + (X - 34) * SC + VX, V = 34 + (Y - 34) * SC + VY;
      if (U < a) a = U; if (U > e) e = U; if (V < b) b = V; if (V > f) f = V;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - 34 - VX) / SC + 34 - OX - TX, dy = (y - 34 - VY) / SC + 34 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[i] = c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(34 + (OX + TX + dx * CA - dy * SA - 34) * SC + VX), Y = Math.round(34 + (OY + TY + dx * SA + dy * CA - 34) * SC + VY);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = lx < x + r ? x + r - lx : lx > x1 - r ? lx - x1 + r : 0;
      const dy = ly < y + r ? y + r - ly : ly > y1 - r ? ly - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + 0.8) return null;
      return typeof c === "function" ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 楕円の輪
  function ring(cx, cy, rx, ry, w, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const bx = (lx - cx) / (rx - w), by = (ly - cy) / (ry - w);
      if (bx * bx + by * by <= 1) return null;
      return typeof c === "function" ? c(lx, ly) : c;
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(pts, r, c, over) {
    for (let k = 1; k < pts.length; k++) seg(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, c, over);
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
  // 重なる部品の境目にも輪郭線を入れて描く
  function part(fn, edge) {
    const base = g.slice();
    g.fill("");
    fn();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) base[i] = g[i];
        else if (base[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) base[i] = edge || "K";
      }
    }
    for (let i = 0; i < g.length; i++) g[i] = base[i];
  }

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      line([[39, 58], [44, 63], [52, 62], [53, 54], [50, 46], [50, 38]], 1, "v");
      line([[52, 54], [58, 50], [59, 44], [58, 38]], 1, "v");
    });
    part(() => {
      rrect(9, 5, 33, 56, 7, (lx, ly) => lx < 12 ? "O" : lx > 38 || ly > 57 ? "L" : lx > 35 ? "M" : "N");
      seg(13, 9, 13, 55, 0.6, 0.6, "O");
    });
    part(() => {
      rrect(13, 9, 25, 19, 2, "1");
      rect(15, 11, 21, 15, (lx, ly) => ly < 17 ? "f" : "g");
      rect(17, 13, 7, 7, "T");
      ell(20.5, 16.5, 2.5, 2.5, "p");
      rect(26, 14, 8, 1, "j"); rect(26, 17, 6, 1, "i");
      for (let i = 0; i < 4; i++) {
        const h = 1 + Math.round(2.5 * Math.abs(Math.sin(ph * 2 + i * 1.3)));
        rect(26 + i * 2, 22 - h, 1, h, "J");
      }
      rect(17, 23, 17, 1, "3");
      rect(17, 23, 1 + Math.floor(f / N * 17), 1, "o");
    });
    part(() => {
      ell(25.5, 44, 13.5, 13.5, "45");
      ring(25.5, 44, 12.5, 12.5, 5, "v");
      const a = ph * 2;
      shape(12, 31, 39, 57, (lx, ly) => {
        const dx = lx - 25.5, dy = ly - 44, r = Math.hypot(dx, dy);
        if (r < 7.5 || r > 12.5) return null;
        let d = (a - Math.atan2(dy, dx)) % TAU;
        if (d < 0) d += TAU;
        return d < 0.5 ? "h" : d < 1.1 ? "i" : d < 1.9 ? "j" : null;
      }, "v5");
      ell(25.5, 44, 5.5, 5.5, "345");
      rect(24, 33, 4, 1, "2");
      poly([[22, 54], [25, 52], [25, 56]], "2"); poly([[29, 54], [26, 52], [26, 56]], "2");
      dot(15, 44, "2"); dot(16, 43, "2"); dot(16, 45, "2");
      dot(36, 44, "2"); dot(35, 43, "2"); dot(35, 45, "2");
    });
    const bud = (x, y, d) => {
      part(() => {
        seg(x, y + 1, x, y + 9, 2, 1.8, "5");
        ell(x + d, y, 4.6, 4.8, "45W");
        ell(x + d * 3, y, 1.8, 3, "3");
      });
    };
    bud(49, 33, -1);
    bud(58, 33, -1);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = Math.round(48 + Math.sin(t * 7 + i) * 4 + i * 2), y = Math.round(23 - t * 16);
      const c = ["T", "o", "i"][i];
      part(() => {
        ell(x, y + 4, 2.4, 1.8, c);
        rect(x + 2, y - 3, 1, 8, c);
        seg(x + 2, y - 3, x + 5, y - 1, 0.8, 0.8, c);
      });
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
          const o = i * 4, p = rgb[c];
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return music_player_16bit;
}
]);
