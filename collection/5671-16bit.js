window.pixelBatch("5671-16bit",[
function(){
const submarine_porthole_16bit = (() => {
  // 潜水艦の丸窓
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

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rrect(5, 4, 58, 59, 4, (lx, ly) => (lx < 8 || ly < 7) ? "4" : (lx > 59 || ly > 59) ? "1" : "2");
      seg(8, 50, 60, 50, 0.6, 0.6, "1");
      seg(8, 51, 60, 51, 0.5, 0.5, "3");
      for (let i = 0; i < 7; i++) for (const y of [8, 46]) { dot(9 + i * 8.3, y, "4"); dot(10 + i * 8.3, y + 1, "1"); }
      for (const y of [17, 27, 37]) for (const x of [8, 59]) { dot(x, y, "4"); dot(x + 1, y + 1, "1"); }
    });
    part(() => {
      ell(34, 27, 23, 22, "1345");
    });
    part(() => {
      ell(34, 27, 18, 17.5, "f");
      shape(16, 10, 52, 45, (lx, ly) => ly < 17 ? "h" : ly < 28 ? "g" : "f", "f");
      for (const x of [22, 36]) poly([[x, 10], [x + 4, 10], [x - 3, 32], [x - 7, 32]], (lx, ly) => ly < 17 ? "i" : "h", "gh");
      for (let x = 17; x < 52; x++) {
        const top = Math.round(39 + Math.sin(x * 0.45) * 2);
        for (let y = top; y < 45; y++) shape(x, y, x, y, () => y === top ? "H" : "G", "fgh");
      }
      const fish = (x, y, ramp, k) => {
        const tw = Math.round(Math.sin(ph * 4 + k));
        poly([[x - 4, y], [x - 8, y - 3 + tw], [x - 8, y + 3 + tw]], ramp[0], "fghiGH");
        ell(x, y, 5, 3, ramp, "fghiGH" + ramp);
        dot(x + 2, y - 1, "K");
      };
      const swim = (off, y, ramp, k) => {
        const x = ((f + off) % 48) / 48 * 54 + 8;
        fish(x, y + Math.sin(ph * 2 + k), ramp, k);
      };
      swim(14, 18, "XYZ", 0);
      swim(27, 24, "XYZ", 2);
      swim(1, 29, "XYZ", 4);
      swim(20, 35, "nop", 1);
      swim(34, 37, "nop", 3);
      for (let i = 0; i < 7; i++) {
        const t = ((f + i * 7) % 24) / 24;
        const x = 21 + i * 4.5 + Math.sin(t * 6 + i) * 1.5, y = 43 - t * 32;
        ell(x, y, i % 3 ? 0.8 : 1.6, i % 3 ? 0.8 : 1.6, "j", "fghi");
      }
      seg(21, 17, 27, 13, 1, 0.6, "j", "fghi");
      dot(19, 21, "W");
    });
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.39;
      const x = Math.round(34 + Math.cos(a) * 20.5), y = Math.round(27 + Math.sin(a) * 19.8);
      part(() => { ell(x, y, 1.7, 1.7, "345"); }, "1");
    }
    for (let i = 0; i < 2; i++) {
      const cx = 13 + i * 12;
      part(() => {
        ell(cx, 56, 4.6, 4.6, "n");
        ell(cx, 56, 3.4, 3.4, "v");
        const a = -1.57 + Math.sin(ph * (i + 1) + i * 2) * 1.1;
        seg(cx, 56, cx + Math.cos(a) * 3, 56 + Math.sin(a) * 3, 0.6, 0.6, "c");
      });
    }
    part(() => {
      rrect(35, 53, 24, 7, 2, "1");
      const on = Math.floor(f / 6) % 4;
      const lights = [["d", "a"], ["o", "m"], ["J", "G"], ["i", "f"]];
      for (let i = 0; i < 4; i++) {
        const lit = i === on || i === (on + 2) % 4;
        rect(37 + i * 5.4, 55, 3, 3, lights[i][lit ? 0 : 1]);
      }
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
return submarine_porthole_16bit;
},
function(){
const yardang_field_16bit = (() => {
  // ヤルダン群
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

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const rock = (x, y, w, h) => {
      part(() => {
        ell(x + 2, y + 1.5, w + 4, 3.6, "nDE");
        seg(x - w * 0.5, y + 3, x + w * 0.6, y + 3, 0.5, 0.5, "p", "nDE");
      });
      part(() => {
        const ridge = [[x - w * 1.02, y - h * 0.5], [x - w * 0.82, y - h], [x - w * 0.45, y - h * 0.74], [x - w * 0.12, y - h * 0.9], [x + w * 0.28, y - h * 0.48], [x + w * 0.6, y - h * 0.46], [x + w * 1.2, y + 1]];
        const strata = (lx, ly) => Math.floor((ly + Math.sin((lx + x) * 0.5) * 0.7) / 3) % 2;
        poly([[x - w * 0.8, y + 1]].concat(ridge), (lx, ly) => strata(lx, ly) ? "C" : "D");
        const mid = [[x - w * 0.8, y - h * 0.62], [x - w * 0.45, y - h * 0.45], [x - w * 0.1, y - h * 0.58], [x + w * 0.3, y - h * 0.22], [x + w * 0.65, y - h * 0.24], [x + w * 1.15, y + 1]];
        poly(ridge.concat(mid.slice().reverse()), (lx, ly) => strata(lx, ly) ? "E" : "D");
        poly([[x - w * 0.8, y + 1], [x - w * 1.02, y - h * 0.5], [x - w * 0.82, y - h], [x - w * 0.55, y - h * 0.5], [x - w * 0.42, y + 1]], (lx, ly) => strata(lx, ly) ? "A" : "B");
        poly([[x - w * 0.5, y + 1], [x - w * 0.3, y - h * 0.22], [x + w * 0.3, y - h * 0.14], [x + w * 1.15, y + 1]], "B", "CDE");
        line(ridge, 0.5, "p");
        line([[x - w * 0.12, y - h * 0.58], [x - w * 0.02, y - h * 0.25], [x - w * 0.14, y + 1]], 0.5, "A", "BCDE");
        line([[x + w * 0.34, y - h * 0.22], [x + w * 0.46, y + 1]], 0.5, "B", "CDE");
      });
    };
    rock(19, 23, 10, 11);
    rock(46, 27, 11, 10);
    rock(30, 42, 17, 15);
    rock(17, 57, 9, 9);
    rock(44, 57, 13, 13);
    for (let i = 0; i < 9; i++) {
      const u = ((f * 2 + i * 32) % 96) / 96;
      const base = 10 + (i * 11) % 48;
      const x = 5 + u * 50, len = 5 + i % 3 * 2;
      for (let k = 0; k < len; k++) {
        const xx = x + k;
        glint(xx, base + Math.sin(xx * 0.18 + i) * 2.2, k > len - 3 ? "v" : i % 2 ? "p" : "u");
      }
      glint(x + len + 3, base + 2 + (i % 3), "n");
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
return yardang_field_16bit;
},
function(){
const mani_wheel_16bit = (() => {
  // 手回しマニ車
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
  // 円柱状の横方向の陰影
  function cyl(ramp, x0, x1) {
    const n = ramp.length;
    return lx => {
      const u = (lx - x0) / (x1 - x0 || 1);
      const v = 1 - Math.abs(u - 0.32) * 1.55;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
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

  const SC = 0.93, VX = 1, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const cx = 31;
    const bx = cx + Math.cos(a) * 25, by = 34 + Math.sin(a) * 7;
    const weight = () => {
      part(() => {
        for (let i = 1; i <= 8; i++) {
          const u = i / 9, lag = a - (1 - u) * 0.35;
          const x = cx + Math.cos(lag) * (16 + 9 * u), y = 27 + u * 7 + Math.sin(lag) * (4 + 3 * u);
          ell(x, y, 1.2, 1.2, i % 2 ? "o" : "n");
        }
      });
      part(() => {
        ell(bx, by + 1, 4, 4, "mnop");
        dot(bx - 1, by, "W");
      });
    };
    if (Math.sin(a) < 0) weight();
    part(() => {
      seg(cx, 43, cx, 62, 3, 2.8, (lx) => lx < cx - 1 ? "D" : lx < cx + 1.5 ? "C" : "B");
      ell(cx, 62, 4, 2.5, "mnop");
      ell(cx, 46, 5, 2.5, "mnop");
      for (const y of [52, 55]) seg(cx - 2, y, cx + 2, y, 0.6, 0.6, "a");
    });
    const body = cyl("mnnopppoonnm", cx - 17, cx + 17);
    part(() => {
      rect(cx - 16, 18, 33, 23, body);
      ell(cx, 40, 16.5, 4.5, "n");
      shape(cx - 16, 40, cx + 16, 45, lx => body(lx), "n");
    });
    const roll = f * (TAU / 48);
    for (let i = 0; i < 14; i++) {
      const t = i * TAU / 14 + roll * 2;
      if (Math.cos(t) < 0.12) continue;
      const x = cx + Math.sin(t) * 15.5, c = Math.cos(t);
      const dip = c * 2.5;
      ell(x, 21 + dip, Math.max(0.6, 1.7 * c), 1.7, "c");
      dot(x, 20 + dip, "e");
      ell(x, 38 + dip, Math.max(0.6, 1.7 * c), 1.7, "h");
      dot(x, 37 + dip, "j");
      seg(x, 26 + dip, x, 33 + dip, 0.7 * c, 0.7 * c, "m");
      dot(x, 29 + dip, "v");
      seg(x - 2 * c, 29.5 + dip, x + 2 * c, 29.5 + dip, 0.6, 0.6, "m");
    }
    for (const y of [24, 35]) {
      shape(cx - 16, y - 1, cx + 16, y + 4, (lx, ly) => {
        const u = (lx - cx) / 16.5;
        if (Math.abs(u) > 1) return null;
        const d = ly - y - Math.sqrt(1 - u * u) * 2.5;
        return d >= -0.5 && d < 0.5 ? "m" : null;
      }, "mnopchev");
    }
    part(() => {
      ell(cx, 18, 18.5, 5.5, "mnop");
    });
    part(() => {
      ell(cx, 14.5, 11, 4.5, "mnop");
    });
    part(() => {
      ell(cx, 10, 4, 4, "bcde");
      seg(cx, 7, cx, 4, 1.6, 0.6, "o");
    });
    if (Math.sin(a) >= 0) weight();
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const ang = i * 2.4 + 0.4;
      const x = cx + 2 + Math.cos(ang) * (19 + t * 8), y = 28 + Math.sin(ang) * (17 + t * 8);
      sparkle(x, y, t < 0.25 || t > 0.75 ? 0 : t > 0.4 && t < 0.6 ? 2 : 1, "o", "p");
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
return mani_wheel_16bit;
},
function(){
const bullroarer_16bit = (() => {
  // うなり板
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

  const SC = 0.92, VX = 0, VY = -0.5;
  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const px = 34 + Math.cos(a) * 20, py = 23 + Math.sin(a) * 9;
    const depth = Math.sin(a);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const rx = 12 + t * 18, ry = 7 + t * 10;
      shape(34 - rx, 23 - ry, 34 + rx, 23 + ry, (lx, ly) => {
        const d = Math.hypot((lx - 34) / rx, (ly - 23) / ry);
        if (d > 1 || d < 1 - 1.15 / ry) return null;
        const q = Math.atan2(ly - 23, lx - 34) + t * 3 + i;
        if (Math.sin(q * 2) < -0.6) return null;
        return t < 0.35 ? "R" : t < 0.7 ? "i" : "j";
      });
    }
    const hx = 34 + Math.cos(a) * 3.5, hy = 44 + Math.sin(a) * 1.5;
    const board = () => {
      const dir = Math.atan2(py - hy, px - hx);
      part(() => {
        seg(hx, hy, px - Math.cos(dir) * 8, py - Math.sin(dir) * 8, 0.8, 0.8, "v");
      });
      const scale = 1 + depth * 0.18;
      const w = (2 + 5 * Math.abs(Math.cos(ph * 6))) * scale;
      const flip = Math.cos(ph * 6) < 0;
      const L = 12 * scale;
      const c = Math.cos(dir), s = Math.sin(dir);
      const P = (d, o) => [px + c * d - s * o, py + s * d + c * o];
      part(() => {
        const pts = [P(-L, 0), P(-L * 0.55, -w * 0.85), P(0, -w), P(L * 0.55, -w * 0.75), P(L, 0), P(L * 0.55, w * 0.75), P(0, w), P(-L * 0.55, w * 0.85)];
        poly(pts, (lx, ly) => {
          const o = -(lx - px) * s + (ly - py) * c;
          if (flip) return o < -w * 0.35 ? "C" : o < w * 0.4 ? "B" : "A";
          return o < -w * 0.35 ? "E" : o < w * 0.4 ? "D" : "C";
        });
        for (const d of [-0.5, 0, 0.5]) {
          const p0 = P(d * L, -w * 0.55), p1 = P(d * L + 2.5, 0), p2 = P(d * L, w * 0.55);
          line([p0, p1, p2], 0.6, flip ? "o" : "b", "ABCDE");
        }
        const hole = P(-L + 3, 0);
        dot(hole[0], hole[1], "A");
      });
    };
    if (depth < 0) board();
    part(() => {
      seg(34, 60, 34, 55, 5.5, 5, (lx) => lx < 31 ? "u" : lx < 37 ? "t" : "s");
    });
    part(() => {
      rrect(27, 55, 15, 5, 1, (lx, ly) => ly < 57 ? "d" : "b");
      for (let x = 29; x < 41; x += 4) dot(x, 57, "o");
    });
    part(() => {
      ell(hx, hy + 7, 7.5, 6.5, "stu");
    });
    for (let i = 0; i < 3; i++) {
      part(() => {
        seg(hx + 1, hy + 5 + i * 3, hx + 8, hy + 5 + i * 3, 1.7, 1.6, "u");
      }, "s");
    }
    part(() => {
      seg(hx - 6, hy + 8, hx - 1, hy + 1, 2.6, 2, "u");
    });
    part(() => {
      ell(hx, hy + 0.5, 1.8, 1.8, "4vW");
    });
    if (depth >= 0) board();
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
return bullroarer_16bit;
},
function(){
const compass_strip_16bit = (() => {
  // 画面上の方位帯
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

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const scroll = f * 2;
    const at = base => ((base - scroll) % 96 + 96) % 96 - 14;
    const goal = at(48);
    const hit = Math.abs(goal - 34) < 9;
    part(() => {
      rrect(5, 29, 59, 19, 4, (lx, ly) => ly < 31 ? "o" : ly > 45 ? "m" : "n");
    });
    part(() => {
      rrect(8, 32, 53, 13, 1, (lx, ly) => (lx < 13 || lx > 55) ? "1" : ly < 34 ? "f" : ly > 42 ? "1" : "f");
      rect(14, 34, 41, 9, "g");
      rect(14, 34, 41, 1, "f");
      for (let i = 0; i < 16; i++) {
        const x = Math.round(at(i * 6));
        if (x < 9 || x > 59) continue;
        const big = i % 4 === 0;
        rect(x, big ? 35 : 38, 1, big ? 8 : 4, x < 14 || x > 54 ? "3" : big ? "W" : "j");
      }
      const marks = [[2, "c", "e"], [30, "Q", "R"], [66, "H", "J"]];
      for (const m of marks) {
        const x = Math.round(at(m[0]));
        if (x < 12 || x > 56) continue;
        part(() => {
          poly([[x, 34], [x + 4, 39], [x, 44], [x - 4, 39]], m[1]);
          poly([[x, 36], [x + 2, 39], [x, 39], [x - 2, 39]], m[2]);
          dot(x - 1, 38, "W");
        });
      }
    });
    for (const x of [6, 62]) {
      part(() => {
        ell(x, 38.5, 3, 9.5, "mnop");
        ell(x, 38.5, 1.2, 2.5, "c");
      });
    }
    part(() => {
      poly([[28, 50], [40.5, 50], [34.2, 42]], (lx, ly) => lx < 34 ? (hit ? "p" : "o") : (hit ? "o" : "n"));
      rrect(30, 50, 9, 6, 2, hit ? "o" : "n");
      rect(33, 52, 3, 2, hit ? "W" : "j");
    });
    const gx = Math.round(goal);
    if (gx >= 9 && gx <= 49) {
      const lift = hit ? 2 : 0;
      part(() => {
        seg(gx, 14 - lift, gx, 33, 1, 1, "4");
        ell(gx, 13 - lift, 1.8, 1.8, "nop");
        const w = Math.round(Math.sin(f * TAU / 8));
        poly([[gx + 1, 15 - lift], [gx + 7, 16 - lift + w], [gx + 13, 15 - lift + w], [gx + 11, 19 - lift + w], [gx + 13, 24 - lift + w], [gx + 7, 23 - lift + w], [gx + 1, 24 - lift]], (lx, ly) => ly < 18 - lift ? "e" : ly < 21 - lift ? "d" : "c");
        ell(gx + 6, 20 - lift, 2, 2, "p");
      });
    }
    if (hit) {
      const r = 2 + (f % 4 < 2 ? 1 : 0);
      sparkle(18, 20, r, "o", "p");
      sparkle(52, 14, 5 - r, "o", "p");
      sparkle(22, 54, 1, "p", "W");
      sparkle(48, 55, 2, "o", "p");
      for (let i = 0; i < 5; i++) {
        glint(26 - i, 27 - i, "p"); glint(42 + i, 27 - i, "p");
      }
    } else {
      poly([[31, 23], [38, 23], [34.5, 27]], "v");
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
return compass_strip_16bit;
},
function(){
const crested_helm_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const BRZ = M("#4a2a14", "#7d4a1c", "#b5762a", "#e0a640", "#ffe59a");
  const RED = M("#4a0714", "#7c0f1e", "#b0172a", "#d93038", "#ff6a58");
  const DRK = M("#140a12", "#241420", "#34202c", "#46303a", "#5a404a");
  function scene(f) {
    const ph = f * TAU / N;
    // 馬毛飾り（後ろへなびく）
    part(() => {
      const top = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, a = Math.PI * (1.13 - u * 1.02);
        const w = round(sin(ph * 2 - u * 7) * (0.5 + u * 1.6));
        top.push([36 + cos(a) * 25 + (u > 0.7 ? w : 0), 37 - sin(a) * 30 + (u <= 0.7 ? w : 0) + (i % 2)]);
      }
      const t = round(sin(ph * 2 - 2) * 2);
      poly(top.concat([[63 + t, 46], [65 + t, 57], [58 + t, 51], [55, 42], [50, 28], [40, 21], [30, 21], [20, 27], [15, 34]]), RED, (x, y) => {
        const r = hypot((x - 36) / 25, (y - 37) / 30);
        const s = (Math.atan2(y - 37, x - 36) * 17 + sin(ph * 2 - x * 0.2) * 1.2 + 100) % 3;
        return (r > 0.9 ? 3 : r > 0.72 ? 2 : 1) + (s < 1 ? -1 : s > 2.2 ? 1 : 0);
      });
    });
    // 飾りの台座
    part(() => chain([[19, 31], [27, 24], [36, 22], [46, 24], [53, 32]], 2, 2, BRZ));
    // 首当て
    part(() => poly([[46, 42], [54, 44], [60, 58], [54, 60], [43, 55]], BRZ, (x, y) => x < 52 ? 2 : 1));
    // 鉢
    part(() => {
      ell(36, 41, 19, 17, BRZ);
      poly([[17, 40], [55, 40], [52, 54], [40, 57], [32, 52], [17, 50]], BRZ, (x) => x < 24 ? 3 : x < 40 ? 2 : 1);
    });
    // 顔の開口部
    part(() => poly([[17, 43], [26, 41], [30, 45], [27, 49], [28, 66], [22, 66], [18, 52]], DRK, 1), false);
    // 鼻当て・頬当て
    part(() => poly([[15, 40], [20, 40], [20, 53], [17, 55], [15, 50]], BRZ, 3));
    part(() => poly([[29, 43], [42, 45], [43, 56], [36, 65], [26, 66], [26, 56], [30, 50]], BRZ, (x, y) => x + y * 0.3 < 46 ? 3 : x < 38 ? 2 : 1));
    part(() => {
      chain([[16, 40], [28, 37], [44, 39], [55, 43]], 1.3, 1.3, BRZ, 3);
    });
    for (const q of [[24, 38], [35, 38], [46, 40], [38, 48], [37, 60], [30, 63]]) { px(q[0], q[1], BRZ, 4); px(q[0] + 1, q[1] + 1, BRZ, 0); }
    // 光の走り
    const s = (f % 24);
    if (s < 12) {
      const x = 20 + s * 3;
      for (let k = 0; k < 7; k++) fx(x - k * 0.6, 27 + k + abs(x - 36) * 0.25, k > 1 && k < 5 ? "#ffffff" : "#ffe59a");
    }
    if (f % 24 >= 12 && f % 24 < 17) sparkle(28, 30, 3 - abs(f % 24 - 14));
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crested_helm_16bit;
},
function(){
const frilled_shark_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const SKN = M("#1f1416", "#3a2622", "#5a3d30", "#7b5944", "#a48266");
  const BEL = M("#4a3430", "#6e524a", "#94756a", "#b8988a", "#d8bcae");
  const GIL = M("#5a0c18", "#8c1526", "#c22838", "#ee4a50", "#ff8a80");
  const MOU = M("#2a060e", "#4a0c18", "#701426", "#932238", "#b83a4c");
  const EYE = M("#0c3a34", "#146a5a", "#28a888", "#6ae0b8", "#d8fff0");
  function scene(f) {
    const ph = f * TAU / N;
    const wav = (x) => sin(ph * 2 - x * 0.19) * (1.5 + max(0, x - 28) * 0.17);
    const open = 3.5 + 3 * (0.5 + 0.5 * sin(ph));
    const sp = [];
    for (let x = 24; x <= 62; x += 2) sp.push([x, 33 + wav(x) + (x - 24) * 0.04]);
    // 尾びれ・背びれ
    part(() => {
      const e = sp[sp.length - 1];
      poly([[44, 35 + wav(44)], [52, 45 + wav(50)], [61, 43 + wav(58)], [67, e[1] + 2], [e[0], e[1]]], SKN, 1);
      poly([[46, 31 + wav(46)], [52, 27 + wav(52)], [56, 31 + wav(56)]], SKN, 2);
      poly([[33, 39 + wav(33)], [36, 47 + wav(36)], [41, 47 + wav(40)], [42, 39 + wav(42)]], SKN, 1);
    });
    part(() => {
      chain(sp, 7.5, 1.8, SKN);
      for (let x = 28; x < 56; x += 2) px(x, 33 + wav(x) + 8 - (x - 24) * 0.17, BEL, x % 4 ? 2 : 1);
      for (const q of [[34, -4], [41, -2], [47, -3], [38, 1], [52, -1]]) { px(q[0], 33 + wav(q[0]) + q[1], SKN, 1); px(q[0] + 1, 33 + wav(q[0]) + q[1], SKN, 1); }
    });
    const by = wav(20);
    // 口の中と下あご
    part(() => poly([[7, 35 + by], [27, 37 + by], [24, 40 + by], [8, 38 + by + open]], MOU, (x, y) => y < 38 + by ? 1 : 0), false);
    part(() => poly([[8, 38 + by + open], [20, 40 + by + open * 0.5], [29, 37 + by], [30, 43 + by], [20, 45 + by + open * 0.6], [11, 43 + by + open]], BEL, 2));
    // 上あご・頭
    part(() => {
      poly([[5, 33 + by], [8, 28 + by], [16, 24 + by], [28, 24 + by], [31, 32 + by], [27, 37 + by], [7, 36 + by]], SKN, (x, y) => y < 28 + by ? 3 : y > 33 + by ? 1 : 2);
      ell(21, 31 + by, 9, 7, SKN);
    });
    // 三又の歯
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 3, uy = 37 + by, ly = 37 + by + open * (1 - i / 6.5);
      fx(x, uy, "#ffffff"); fx(x + 1, uy, "#e8e0d0"); fx(x, uy + 1, "#fff8e8");
      fx(x + 1, ly, "#ffffff"); fx(x + 1, ly - 1, "#fff8e8"); fx(x, ly, "#d8ccc0");
    }
    part(() => ell(15, 29.5 + by, 3, 2.6, EYE, 2), false);
    px(15, 29 + by, INK); px(15, 30 + by, INK); px(14, 29 + by, EYE, 4);
    px(8, 31 + by, SKN, 0);
    // ひだ状のえら
    for (let k = 0; k < 4; k++) {
      const x = 26 + k * 3.5, p = round(sin(ph * 3 - k));
      const y = 33 + wav(x);
      for (let j = -7 + k; j <= 9 - k; j++) {
        const o = ((j + 20) % 3 === 0 ? 1 : 0) + (j > 3 ? -1 : 0);
        px(x + o + p * (j > 0 ? 1 : 0), y + j, GIL, j < -3 ? 4 : j < 3 ? 3 : 2);
        px(x + o - 1 + p * (j > 0 ? 1 : 0), y + j, GIL, 1);
      }
    }
    const b = f % 24;
    fx(5, 28 - b * 0.5, "#9fdcf0"); if (b < 14) { fx(8, 22 - b * 0.6, "#c8f0ff"); fx(9, 22 - b * 0.6, "#9fdcf0"); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return frilled_shark_16bit;
},
function(){
const bone_marrow_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const BON = M("#8a6a48", "#b8966a", "#dcc293", "#f2e0b8", "#fff8e4");
  const SPG = M("#6e3a2a", "#94553a", "#b87a52", "#d8a276", "#f0c898");
  const MAR = M("#5a0a10", "#8c1418", "#bc2426", "#e24a3c", "#ff8a6a");
  const WBC = M("#8a86b0", "#b4b0d4", "#d8d6ee", "#f4f2ff", "#ffffff");
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      ell(12, 41, 8, 8, BON); ell(12, 56, 8, 8, BON);
      ell(60, 41, 8, 8, BON); ell(60, 56, 8, 8, BON);
      poly([[12, 37], [24, 41], [48, 41], [60, 37], [62, 60], [48, 56], [24, 56], [12, 60]], BON, (x, y) => y < 45 ? 3 : y > 53 ? 1 : 2);
    });
    // 切断面の海綿骨
    part(() => {
      ell(14, 48.5, 8.5, 9.5, SPG, 3); ell(58, 48.5, 8.5, 9.5, SPG, 3);
      rect(16, 45, 41, 8, SPG, 2);
    }, false);
    for (let y = 40; y < 58; y += 3) {
      for (let x = 7; x < 66; x += 4) {
        const xx = x + ((y / 3) & 1) * 2;
        if (hypot((xx - 14) / 8, (y - 48) / 9) < 0.95 || hypot((xx - 58) / 8, (y - 48) / 9) < 0.95) {
          px(xx, y, MAR, 1); px(xx + 1, y, MAR, 2); px(xx, y + 1, MAR, 0); px(xx + 1, y - 1, SPG, 4);
        }
      }
    }
    // 骨髄腔
    part(() => {
      ell(36, 49, 18, 5.5, MAR);
    });
    for (let i = 0; i < 14; i++) {
      const x = 21 + i * 2.3, y = 48 + ((i * 7) % 5);
      px(x + sin(ph + i), y, MAR, (i + floor(f / 4)) % 3 === 0 ? 4 : 1);
    }
    // 生まれる血球
    const cells = [[36, 16, 8, 0, 1], [28, 8, 20, 8, 0], [45, 12, 16, 16, 0], [33, 30, 30, 24, 1], [22, 22, 30, 32, 0], [50, 22, 24, 40, 1]];
    for (const c of cells) {
      const t = ((f + c[3]) % 48) / 48;
      const x = 36 + (c[0] - 36) * min(1, t * 1.6) + sin(t * 9 + c[3]) * 1.5;
      const y = 47 - t * 36;
      const r = t < 0.2 ? 1.5 + t * 12 : t > 0.88 ? 2.4 : 4;
      const white = c[4];
      part(() => {
        if (white) {
          ell(x, y, r, r, WBC);
          if (r > 3) { ell(x + 0.5, y + 0.5, 1.6, 1.4, M_N, 2); }
        } else {
          ell(x, y, r + 0.8, r * 0.85, MAR);
          if (r > 3) { ell(x, y, 1.8, 1.2, MAR, 1); px(x + 1, y + 1, MAR, 4); }
        }
      });
      if (t < 0.12) { fx(x - 4, y - 2, "#ffd0c0"); fx(x + 4, y - 2, "#ffd0c0"); fx(x, y - 5, "#ffd0c0"); }
    }
  }
  const M_N = M("#3a2a6a", "#5a44a0", "#7c64c8", "#a08ce0", "#c4b4f4");

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bone_marrow_16bit;
},
function(){
const red_light_game_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("#2e1a10", "#4e2e18", "#724622", "#966232", "#bc8a50");
  const LEAF = M("#123a1c", "#1e5a28", "#2e8034", "#52a83e", "#8cd052");
  const SKIN = M("#8a4a34", "#bc7450", "#eaa878", "#ffd0a4", "#ffead0");
  const HAIR = M("#1a0e10", "#2e1a18", "#4a2c22", "#6a4430", "#8e6244");
  const REDC = M("#5a0c1a", "#8e1826", "#c42c34", "#ee5044", "#ff8a70");
  const BLUE = M("#10204a", "#1c3a7a", "#2c5cb0", "#4a88da", "#84bcf4");
  const YEL = M("#8a5a0a", "#c08814", "#eeb828", "#ffdc50", "#fff4a0");
  const SOIL = M("#4a3420", "#6e5030", "#94704a", "#b8946a", "#d8b890");
  function scene(f) {
    const ph = f * TAU / N;
    const turned = f >= 26 && f < 44;
    part(() => ell(36, 64, 31, 3.5, SOIL));
    part(() => {
      poly([[9, 20], [18, 20], [19, 56], [24, 65], [15, 63], [5, 65], [9, 56]], WOOD, (x, y) => x < 12 ? 3 : x > 16 ? 1 : 2);
    });
    line(12, 30, 12, 42, WOOD, 1); line(15, 46, 15, 58, WOOD, 0); line(11, 50, 11, 56, WOOD, 4);
    part(() => { ell(14, 14, 10, 9, LEAF); ell(24, 19, 8, 6, LEAF); ell(9, 22, 6, 5, LEAF); });
    for (const q of [[9, 10], [15, 8], [20, 16], [12, 17], [26, 19], [7, 21]]) { const s = round(sin(ph * 2 + q[0])); px(q[0] + s, q[1], LEAF, 4); px(q[0] + 1 + s, q[1] + 1, LEAF, 3); }
    // 鬼の子
    part(() => {
      tube(24, 52, 23, 63, 2.3, 2, BLUE); tube(28, 52, 29, 63, 2.3, 2, BLUE);
    });
    part(() => { ell(22, 64, 3, 1.8, HAIR); ell(30, 64, 3, 1.8, HAIR); });
    part(() => poly([[22, 39], [29, 38], [32, 53], [21, 53]], REDC, (x) => x < 25 ? 3 : x < 29 ? 2 : 1));
    if (!turned) {
      part(() => ell(24, 33, 7, 7, HAIR));
      part(() => { chain([[27, 41], [24, 44], [19, 35]], 2, 1.8, REDC); ell(19, 34, 2, 2, SKIN); });
      if (f % 8 < 4) { fx(31, 24, "#3a2a6a"); fx(32, 23, "#3a2a6a"); fx(33, 27, "#3a2a6a"); fx(34, 27, "#3a2a6a"); }
    } else {
      part(() => ell(26, 32, 7.5, 7.5, SKIN));
      part(() => { poly([[18, 33], [19, 26], [25, 23], [32, 26], [34, 30], [28, 28], [23, 30], [21, 37]], HAIR, 2); });
      px(27, 32, INK); px(27, 33, INK); px(31, 32, INK); px(31, 33, INK);
      px(29, 36, REDC, 1); px(30, 36, REDC, 1); px(29, 37, REDC, 1); px(26, 35, REDC, 4); px(32, 35, REDC, 4);
      part(() => { chain([[27, 41], [30, 47]], 2, 1.8, REDC); ell(31, 49, 2, 2, SKIN); });
      const b = f < 29 ? 1 : 0;
      part(() => { poly([[39, 13 - b], [43, 13 - b], [42, 22 - b], [40, 22 - b]], YEL, 3); rect(40, 24 - b, 3, 3, YEL, 3); });
    }
    // 忍び足の子
    const step = f < 26 ? sin(f * TAU / 13) : 0;
    const x = f < 26 ? 58 - f * 0.35 : f < 44 ? 49 : 49 + (f - 43) * 1.8;
    const bob = f < 26 ? round(abs(step) * 1.5) : 0;
    part(() => {
      if (turned) {
        tube(x, 52, x - 1, 63, 2.3, 2, HAIR); ell(x - 2, 64, 3, 1.8, REDC);
        chain([[x + 2, 51], [x + 9, 50], [x + 9, 57]], 2.3, 2, HAIR); ell(x + 9, 59, 2.4, 2, REDC);
      } else {
        const s = step * 5;
        chain([[x, 51], [x - 2 - s, 56], [x - 1 - s, 63 - max(0, s) * 0.8]], 2.3, 2, HAIR);
        chain([[x + 1, 51], [x + 1 + s * 0.6, 57], [x + 3 + s, 63 - max(0, -s) * 0.8]], 2.3, 2, HAIR);
        ell(x - 2 - s, 64 - max(0, s) * 0.8, 3, 1.7, REDC); ell(x + 2 + s, 64 - max(0, -s) * 0.8, 3, 1.7, REDC);
      }
    });
    const lean = turned ? 0 : -2;
    part(() => poly([[x - 4 + lean, 39 - bob], [x + 4 + lean, 39 - bob], [x + 4, 53 - bob], [x - 4, 53 - bob]], YEL, (i) => i < x - 1 ? 3 : i < x + 2 ? 2 : 1));
    part(() => {
      if (turned) {
        chain([[x - 3, 42], [x - 9, 38], [x - 13, 33]], 1.9, 1.5, YEL); ell(x - 13, 32, 2, 2, SKIN);
        chain([[x + 3, 42], [x + 9, 43], [x + 13, 39]], 1.9, 1.5, YEL); ell(x + 13, 38, 2, 2, SKIN);
      } else {
        chain([[x - 2, 42 - bob], [x - 7, 45 - bob], [x - 9, 41 - bob]], 1.9, 1.5, YEL); ell(x - 9, 40 - bob, 2, 2, SKIN);
      }
    });
    const hx = x + lean, hy = 32 - bob;
    part(() => ell(hx, hy, 7, 7, SKIN));
    part(() => poly([[hx - 7, hy], [hx - 6, hy - 6], [hx, hy - 8], [hx + 6, hy - 6], [hx + 8, hy], [hx + 7, hy + 4], [hx + 3, hy - 2], [hx - 2, hy - 3]], HAIR, 2));
    px(hx - 4, hy + 1, INK); px(hx - 4, hy, INK); px(hx, hy + 1, INK); px(hx, hy, INK);
    px(hx - 6, hy + 3, REDC, 4); px(hx + 2, hy + 3, REDC, 4);
    if (turned) { px(hx - 3, hy + 4, INK); px(hx - 2, hy + 4, INK); fx(hx + 10, hy - 3, "#6ac8ff"); fx(hx + 10, hy - 2, "#6ac8ff"); fx(hx + 11, hy - 2, "#b8e8ff"); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_light_game_16bit;
},
function(){
const kneeling_chair_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("#4a2410", "#7a421a", "#b06a2a", "#da9444", "#ffc878");
  const PAD = M("#0e2a3a", "#174a5c", "#236e80", "#3a98a4", "#76ccc8");
  const BOLT = M("#4a4a58", "#72727e", "#a0a0ac", "#d0d0da", "#ffffff");
  function scene(f) {
    const ph = f * TAU / N;
    const a = 0.13 * sin(ph);
    const T = (x, y) => {
      const dx = x - 36, dy = y - 20;
      return [36 + dx * cos(a) - dy * sin(a), 20 + dx * sin(a) + dy * cos(a)];
    };
    const P = (p) => p.map((q) => T(q[0], q[1]));
    const draw = (ox, oy, far) => {
      part(() => {
        const run = [];
        for (let x = 11; x <= 61.5; x += 4.2) run.push(T(x + ox, 63 + oy - Math.pow((x - 36) / 27, 2) * 9));
        chain(run, 2.3, 2.3, WOOD, far ? 1 : undefined);
      });
      part(() => chain(P([[18 + ox, 58 + oy], [27 + ox, 52 + oy], [45 + ox, 33 + oy], [49 + ox, 26 + oy]]), 2.2, 2.2, WOOD, far ? 1 : undefined));
      part(() => chain(P([[50 + ox, 59 + oy], [44 + ox, 48 + oy], [34 + ox, 45 + oy]]), 2.2, 2.2, WOOD, far ? 1 : undefined));
    };
    draw(5, -5, true);
    part(() => chain(P([[20, 56], [27, 50]]), 1.5, 1.5, WOOD, 1));
    // 横木
    part(() => { chain(P([[50, 24], [57, 18]]), 1.8, 1.8, WOOD, 2); chain(P([[34, 46], [41, 40]]), 1.8, 1.8, WOOD, 1); });
    draw(0, 0, false);
    // 座面（厚みのある板状クッション）
    part(() => poly(P([[34, 27], [44, 31], [44, 36], [34, 32]]), PAD, 1));
    part(() => poly(P([[44, 31], [63, 22], [63, 27], [44, 36]]), PAD, 0));
    part(() => poly(P([[34, 27], [53, 18], [63, 22], [44, 31]]), PAD, 3));
    // 膝当て
    part(() => poly(P([[11, 46], [25, 52], [25, 58], [11, 52]]), PAD, 1));
    part(() => poly(P([[25, 52], [35, 47], [35, 53], [25, 58]]), PAD, 0));
    part(() => poly(P([[11, 46], [21, 41], [35, 47], [25, 52]]), PAD, 3));
    for (const q of [[44, 24], [53, 23], [19, 46], [26, 48]]) { const p = T(q[0], q[1]); px(p[0], p[1], PAD, 1); px(p[0] + 1, p[1], PAD, 4); }
    for (const q of [[45, 34], [27, 52], [44, 48]]) { const p = T(q[0], q[1]); px(p[0], p[1], BOLT, 3); px(p[0] + 1, p[1], BOLT, 1); }
    if (abs(a) > 0.09) {
      const s = a > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) arc(36 + s * 20, 58 - k * 4, 9 + k * 2, s > 0 ? -0.4 : Math.PI - 0.1, s > 0 ? 0.1 : Math.PI + 0.4, "#8c9cc0");
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kneeling_chair_16bit;
}
]);
