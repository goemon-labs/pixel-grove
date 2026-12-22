window.pixelBatch("3001-16bit",[
function(){
const daruma_doll_16bit = (() => {
  // だるま  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", W: "#ffffff", x: "#ff9a8a"
  };
  const N = 48;
  const RED = "abcde";
  function wave(lx, ly) {
    const r0 = Math.floor((ly - 47) / 5);
    for (let r = r0 + 2; r >= r0 - 1; r--) {
      const cy = 47 + r * 5, off = (r & 1) * 5;
      const cx = Math.round((lx - off - 5) / 10) * 10 + off + 5;
      const dx = lx - cx, dy = ly - cy;
      if (dy > 0.5) continue;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 6.4) continue;
      if (d > 5.3) return "n";
      if (d > 4.2) return null;
      if (d > 3.2) return "o";
      return null;
    }
    return null;
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.2 * Math.sin(ph) + 0.03 * Math.sin(3 * ph);
    xf(th, 34, 34, Math.round(23 * th), 0);
    // 胴体
    ell(34, 34, 23, 24, RED);
    rect(8, 44, 52, 20, wave, RED);
    rect(8, 42, 52, 1, "m", RED);
    rect(8, 43, 52, 1, "o", RED);
    // 顔の金縁と白い顔
    ell(34, 25, 16.5, 14.5, "mnoo");
    ell(34, 25.5, 14, 12.2, "stuuv");
    // ほっぺ
    ell(23.5, 29.5, 2.2, 1.5, "x");
    ell(44.5, 29.5, 2.2, 1.5, "x");
    // 目
    const look = th > 0.04 ? 1 : th < -0.04 ? -1 : 0;
    for (const ex of [27.5, 40.5]) {
      ell(ex, 24.5, 4.8, 4.3, "K");
      ell(ex, 24.5, 3.8, 3.3, "W");
      ell(ex + look, 25, 1.6, 1.8, "K");
    }
    // 太い眉
    seg(21, 19, 26, 15.5, 1.2, 2.4, "K");
    seg(26, 15.5, 32, 18, 2.4, 1.1, "K");
    seg(47, 19, 42, 15.5, 1.2, 2.4, "K");
    seg(42, 15.5, 36, 18, 2.4, 1.1, "K");
    // 鼻・ひげ
    seg(34, 27, 34, 29, 1, 1, "s");
    seg(33, 31, 28, 32, 1.7, 0.8, "K");
    seg(28, 32, 24, 29.5, 0.8, 0.6, "K");
    seg(35, 31, 40, 32, 1.7, 0.8, "K");
    seg(40, 32, 44, 29.5, 0.8, 0.6, "K");
    seg(34, 34, 34, 36, 0.7, 0.7, "s");
    // 胴のつや
    ell(16, 30, 2.2, 5, "e", "bcde");
    ell(21, 18, 1.5, 2.2, "e", "bcde");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return daruma_doll_16bit;
},
function(){
const omamori_charm_16bit = (() => {
  // お守り袋  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", A: "#341650", B: "#4e2478", C: "#6c36a2", D: "#8a52c4", E: "#a874e2",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff3a8", W: "#ffffff",
    F: "#8a0f24", G: "#c3162f", H: "#ee3a45", I: "#ff7a78"
  };
  const N = 48;
  function T(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function inRR(lx, ly, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - lx, 0, lx - (x1 - r)), dy = Math.max(y0 + r - ly, 0, ly - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function ring(cx, cy, rx, ry, t, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return nx + ny < -0.6 ? c[1] : nx + ny > 0.7 ? c[0] : c[1];
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.13 * Math.sin(ph);
    xf(th, 34, 8, 0, 0);
    const band = f < 34 ? -8 + 84 * f / 34 : -999;
    const lit = (lx, ly) => Math.abs(lx + ly * 0.55 - band) < 3.2;
    // 袋本体
    shape(17, 22, 50, 59, (lx, ly) => {
      if (!inRR(lx, ly, 19, 22, 48, 58, 6)) return null;
      const ix = Math.round(lx), iy = Math.round(ly);
      if (!inRR(lx, ly, 21.5, 24.5, 45.5, 55.5, 4.5)) {
        return lit(lx, ly) ? "p" : (inRR(lx, ly, 20.5, 23.5, 46.5, 56.5, 5.5) ? "o" : "m");
      }
      const u = ix + iy, w = ix - iy, mu = ((u % 8) + 8) % 8, mw = ((w % 8) + 8) % 8;
      if (mu === 4 && mw === 4) return lit(lx, ly) ? "W" : "o";
      if (mu === 0 || mw === 0) return lit(lx, ly) ? "p" : "n";
      const v = (lx - 19) / 29;
      let k = v < 0.22 ? 3 : v < 0.55 ? 2 : v < 0.82 ? 1 : 0;
      if (ly > 50) k -= 1;
      if (lit(lx, ly)) k += 1;
      return "ABCDE"[Math.max(0, Math.min(4, k + 1))];
    });
    // 首元の布
    poly([[23, 22], [45, 22], [46, 33], [22, 33]], (lx, ly) => {
      if (ly >= 31.5) return ((Math.round(lx) & 1) ? "n" : "o");
      if ((Math.round(lx) % 5) === 0 && ly > 29) return "A";
      return lx < 30 ? "C" : lx < 40 ? "B" : "A";
    });
    rect(22, 33, 25, 1, "m");
    // 赤いひも
    seg(23, 27.5, 45, 27.5, 1.6, 1.6, (lx, ly) => (ly < 27 ? "H" : ly < 28.5 ? "G" : "F"));
    ring(34, 8, 4.5, 5.8, 1.8, "GH");
    seg(34, 13, 34, 16, 1.2, 1.2, "G");
    seg(34, 16, 29.5, 24.5, 1.3, 1.3, "G");
    seg(34, 16, 38.5, 24.5, 1.3, 1.3, "G");
    seg(33, 17, 29.5, 23, 0.5, 0.5, "H");
    // 叶結び
    ell(27.5, 29.5, 5.5, 3.4, "FGGH");
    ell(27.5, 29.5, 2.8, 1.5, "B");
    ell(40.5, 29.5, 5.5, 3.4, "FGGH");
    ell(40.5, 29.5, 2.8, 1.5, "B");
    ell(34, 28.5, 3.4, 3, "FGHI");
    seg(32.5, 31, 30, 40, 1.4, 1.1, "G");
    seg(35.5, 31, 38, 39, 1.4, 1.1, "G");
    seg(32.2, 32, 30.6, 37, 0.5, 0.5, "H");
    ell(29.8, 41, 1.6, 2.2, "FGH");
    ell(38.2, 40, 1.6, 2.2, "FGH");
    // きらり
    if (f >= 20 && f < 29) {
      const r = [0, 1, 2, 3, 3, 2, 2, 1, 0][f - 20];
      const q = T(41, 44);
      if (r > 0) sparkle(q[0], q[1], r, "p", "W");
    }
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return omamori_charm_16bit;
},
function(){
const ema_plaque_16bit = (() => {
  // 絵馬  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#b57f4a", b: "#d9b27a", c: "#ecc98e", d: "#f8e2b4", e: "#8a5a30", h: "#5a3820",
    G: "#c3162f", F: "#8a0f24", H: "#ee3a45", I: "#ff7a78",
    r: "#a81c38", s: "#e8526c", t: "#ff9aac", y: "#ffd24a", z: "#fff3a8"
  };
  const N = 48;
  function ring(cx, cy, rx, ry, t, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return nx + ny < -0.5 ? c[1] : c[0];
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = 0.1 * Math.sin(ph);
    xf(th, 34, 8, 0, 0);
    const band = f < 40 ? -25 + 110 * f / 40 : -999;
    const shine = (lx, ly) => {
      const d = Math.abs(lx + ly * 0.8 - band);
      return d < 2.2 ? 2 : d < 5 ? 1 : 0;
    };
    // 板の外枠
    poly([[34, 15], [58, 28], [58, 58], [10, 58], [10, 28]], (lx, ly) => (lx < 34 && ly < 40 ? "a" : "e"));
    // 板の表面
    poly([[34, 19], [55, 30], [55, 55], [13, 55], [13, 30]], (lx, ly) => {
      const gr = Math.round(ly + Math.sin(lx * 0.35 + Math.floor(ly / 6) * 1.7) * 1.3);
      let k = 1 + (lx + ly < 66 ? 1 : 0) + (lx + ly < 50 ? 1 : 0) - (lx + ly > 98 ? 1 : 0);
      if (gr % 6 === 0 && lx > 16 && lx < 52) k -= 1;
      k += shine(lx, ly);
      return "abcd"[Math.max(0, Math.min(3, k)) ];
    });
    // 梅紋
    const px = 34, py = 41;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      ell(px + Math.cos(a) * 6.2, py + Math.sin(a) * 6.2, 4.4, 4.4, "K");
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      ell(px + Math.cos(a) * 6.2, py + Math.sin(a) * 6.2, 3.4, 3.4, "rsst");
    }
    ell(px, py, 2.6, 2.6, "yyz");
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + 0.3;
      dot(px + Math.cos(a) * 1.6, py + Math.sin(a) * 1.6, "e");
    }
    // 穴とひも
    ell(28.5, 28, 1.8, 1.8, "h");
    ell(39.5, 28, 1.8, 1.8, "h");
    seg(34, 14.5, 28.5, 28, 1.3, 1.3, "G");
    seg(34, 14.5, 39.5, 28, 1.3, 1.3, "G");
    seg(33.4, 16, 29.5, 26, 0.5, 0.5, "H");
    ring(34, 8, 4.5, 5.8, 1.8, "GH");
    ell(34, 14.5, 3.2, 2.4, "FGHI");
    // ひもの端
    seg(36, 15.5, 41, 21, 1.2, 1.2, "G");
    seg(32, 15.5, 27, 21, 1.2, 1.2, "G");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ema_plaque_16bit;
},
function(){
const omikuji_box_16bit = (() => {
  // おみくじ筒  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3a2318", b: "#4a2e22", c: "#5e3a2a", d: "#764a34", e: "#8e5c40", f: "#a87450",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    h: "#150b12",
    q: "#fff0b8", r: "#f1d58a", s: "#cfa65a", t: "#a8803c", u: "#d0283a", v: "#ff6a58",
    R: "#8a0f24", G: "#c3162f", H: "#ee3a45"
  };
  const N = 48;
  function ye(lx) {
    return lx < 26 ? 22 + (lx - 16) * 0.5 : lx < 42 ? 27 : 27 - (lx - 42) * 0.5;
  }
  function scene(f) {
    let ty = 0, ext = 0;
    if (f < 16) ty = -Math.round(2 * Math.abs(Math.sin(f * Math.PI / 4)));
    if (f >= 18 && f < 42) ext = Math.round(10 * Math.sin((f - 18) * Math.PI / 24));
    xf(0, 0, 0, 0, ty);
    const face = (base, shade) => (lx, ly) => {
      const d = ly - ye(lx);
      if (d >= 3 && d < 6) return d < 4 ? "o" : d < 5 ? "n" : "m";
      if (d >= 27 && d < 30) return d < 28 ? "o" : d < 29 ? "n" : "m";
      const g = Math.round(lx) % 5 === 0 ? 1 : 0;
      const k = shade + (d < 3 ? 1 : 0) - g;
      return "abcdef"[Math.max(0, Math.min(5, base + k))];
    };
    poly([[16, 22], [26, 27], [26, 60], [16, 55]], face(1, 0));
    poly([[26, 27], [42, 27], [42, 60], [26, 60]], (lx, ly) => face(2, lx < 31 ? 1 : lx > 38 ? -1 : 0)(lx, ly));
    poly([[42, 27], [52, 22], [52, 55], [42, 60]], face(0, 0));
    // 前面の朱の札
    rect(29, 35, 10, 17, "o");
    rect(30, 36, 8, 15, (lx, ly) => (lx < 32 ? "H" : lx > 35 ? "R" : "G"));
    ell(34, 43.5, 2.8, 2.8, "mnop");
    rect(30, 36, 8, 1, "H");
    // 上面
    poly([[16, 22], [26, 17], [42, 17], [52, 22], [42, 27], [26, 27]], (lx, ly) => (lx + ly * 0.5 < 52 ? "f" : "e"));
    ell(34, 22, 8.5, 4, "mnop");
    ell(34, 22, 6.3, 2.6, "h");
    // 竹串
    const L = 7 + ext;
    rect(33, 22 - L, 2, L, (lx, ly) => {
      if (ly < 22 - L + 3) return "u";
      if (((Math.round(ly) - 22) % 8) === 0) return "t";
      return lx < 34 ? "q" : "s";
    });
    dot(33, 22 - L, "v");
    // 手前の縁
    shape(24, 22, 44, 27, (lx, ly) => {
      const nx = (lx - 34) / 8.5, ny = (ly - 22) / 4, e = nx * nx + ny * ny;
      if (e >= 1 || e < 0.5 || ly < 22.5) return null;
      return ly > 24.5 ? "n" : "o";
    });
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return omikuji_box_16bit;
},
function(){
const saisen_box_16bit = (() => {
  // 賽銭箱  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2e1b14", b: "#46291d", c: "#5e3826", d: "#7a4a32", e: "#946042", f: "#b07a54", g: "#cc9468",
    h: "#120a10",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", W: "#ffffff", S: "#c8d0e4"
  };
  const N = 48;
  const X0 = 9, X1 = 45, YF = 39, DX = 11, DY = 12, H = 22;
  function scene(f) {
    const ty = f === 14 || f === 15 ? 1 : 0;
    xf(0, 0, 0, 0, ty);
    const lit = f >= 20 && f < 44 ? Math.floor((f - 20) / 4) % 7 : -1;
    // 側面
    poly([[X1, YF], [X1 + DX, YF - DY], [X1 + DX, YF + H - DY], [X1, YF + H]], (lx, ly) => {
      const d = ly - (YF - (lx - X1) * DY / DX);
      if (d < 4) return "d";
      if (d >= 4 && d < 6) return "c";
      if (Math.round(lx) % 5 === 0) return "a";
      return d > H - 4 ? "a" : "b";
    });
    // 前面
    rect(X0, YF, X1 - X0, H, (lx, ly) => {
      const d = ly - YF;
      if (d < 2) return "g";
      if (d < 5) return lx < 14 || lx > X1 - 6 ? "e" : "f";
      if (d < 6) return "c";
      if (lx < X0 + 3) return "e";
      if (lx > X1 - 4) return "c";
      if (d >= H - 4) return d < H - 3 ? "d" : "b";
      if (Math.round(lx) % 9 === 0) return "a";
      return lx < 24 ? "c" : "b";
    });
    // 前面の金具
    for (const nx of [13, 41]) { ell(nx, YF + 3.5, 1.5, 1.5, "mop"); }
    ell(27, YF + 11, 4.5, 4.5, "mnop");
    ell(27, YF + 11, 2.2, 2.2, "a");
    // 上面（格子）
    poly([[X0, YF], [X1, YF], [X1 + DX, YF - DY], [X0 + DX, YF - DY]], (lx, ly) => {
      const u = (YF - ly) / DY, xp = lx - DX * u;
      const ex = xp - X0;
      if (u < 0.18 || u > 0.82 || ex < 3 || ex > X1 - X0 - 3) return u < 0.18 ? "g" : ex > X1 - X0 - 3 ? "d" : "f";
      const bar = Math.floor((ex - 3) / 4.5);
      const m = (ex - 3) % 4.5;
      if (m < 2.6) return bar === lit ? "g" : (m < 1 ? "f" : "e");
      return "h";
    });
    // 硬貨
    const sp = (x, y, r) => sparkle(x, y, r, "p", "W");
    let cy = -99, clip = 35;
    if (f < 12) cy = 8 + 22 * (f / 11) * (f / 11);
    else if (f < 17) cy = 30 + (f - 11) * 3;
    if (cy > -50) {
      const rx = Math.max(1.2, Math.round(4 * Math.abs(Math.cos(f * 0.8))));
      shape(31 - 6, cy - 6, 31 + 6, cy + 6, (lx, ly) => {
        if (ly > clip) return null;
        const nx = (lx - 31) / rx, ny = (ly - cy) / 5, d = nx * nx + ny * ny;
        if (d >= 1) return null;
        if (rx >= 3 && Math.abs(lx - 31) < 1 && Math.abs(ly - cy) < 1.3) return "a";
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        return "mnop"[Math.max(0, Math.min(3, Math.floor(v * 4)))];
      });
    }
    if (f >= 44) sp(31, 9, [1, 1, 2, 1][f - 44]);
    if (f === 0) sp(31, 9, 1);
    if (f >= 12 && f <= 16) sp(31, 34 + ty, [1, 2, 2, 1, 0][f - 12]);
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return saisen_box_16bit;
},
function(){
const shimenawa_rope_16bit = (() => {
  // しめ縄  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#7a4a10", b: "#b8791c", c: "#e0a63a", d: "#f6cf6a", e: "#fff0a8",
    W: "#ffffff", S: "#dfe6f2", T: "#b9c4dc", U: "#8f9cbc"
  };
  const N = 48;
  const CY = 19, XA = 10, XB = 57;
  function rad(x) {
    const u = Math.abs((x - 33.5) / 25);
    return 2.8 + 6.2 * Math.pow(Math.max(0, 1 - Math.pow(u, 1.7)), 0.8);
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // しめ縄の本体
    shape(XA - 1, CY - 10, XB + 1, CY + 10, (lx, ly) => {
      if (lx < XA - 0.5 || lx > XB + 0.5) return null;
      const r0 = rad(lx), bump = 0.6 * Math.sin(lx * 1.35 + (ly > CY ? 3.14 : 0)), r = r0 + bump, v = (ly - CY) / r;
      if (Math.abs(v) >= 1) return null;
      let k = v < -0.6 ? 4 : v < -0.15 ? 3 : v < 0.3 ? 2 : v < 0.7 ? 1 : 0;
      const s = (lx * 0.9 + (ly - CY) * 1.5) / 4.2;
      const fr = s - Math.floor(s);
      if (Math.floor(s) % 2 === 0) k -= 1;
      if (fr < 0.2) k -= 1;
      return "abcde"[Math.max(0, Math.min(4, k))];
    });
    // わらの端
    for (const side of [-1, 1]) {
      const ex = side < 0 ? XA : XB;
      seg(ex, CY - 1.5, ex + side * 3.5, CY - 3.5, 1.2, 0.8, "c");
      seg(ex, CY, ex + side * 4.5, CY, 1.4, 0.8, "b");
      seg(ex, CY + 1.5, ex + side * 3.5, CY + 3.5, 1.2, 0.8, "a");
    }
    // 紙垂
    [16, 28, 41, 53].forEach((bx, i) => {
      const y0 = CY + rad(bx) - 2;
      ell(bx, y0 + 0.5, 2.6, 2, "abc");
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const amp = 3.4 * (k + 1) / 6;
        const dx = Math.round(amp * Math.sin(ph - i * 0.85 - k * 0.45));
        pts.push([bx + dx + (k === 0 ? 0 : (k % 2 ? 2 : -2)), y0 + 2 + k * 6]);
      }
      for (let k = 0; k < 5; k++) {
        const a = pts[k], b = pts[k + 1];
        poly([[a[0] - 3, a[1]], [a[0] + 3, a[1]], [b[0] + 3, b[1]], [b[0] - 3, b[1]]], (lx, ly) => {
          const t = (ly - a[1]) / 6;
          if (k % 2 === 0) return lx > a[0] + 1.5 + t * (b[0] - a[0]) ? "S" : "W";
          return lx < a[0] - 0.5 + t * (b[0] - a[0]) ? "S" : "T";
        });
        if (k > 0) seg(a[0] - 3, a[1], a[0] + 3, a[1], 0.5, 0.5, "U");
      }
    });
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shimenawa_rope_16bit;
},
function(){
const suzugane_bell_16bit = (() => {
  // 神社の鈴緒  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#6a3d0c", b: "#a3641a", c: "#d49a2c", d: "#ffc94a", e: "#fff0a0",
    F: "#7a0e22", G: "#c3162f", H: "#ee3a45", W: "#ffffff", S: "#dfe6f2", T: "#aab6d2"
  };
  const N = 48;
  function ring(cx, cy, rx, ry, t, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - t / Math.min(rx, ry)) return null;
      return nx + ny < -0.4 ? c[2] : nx + ny > 0.5 ? c[0] : c[1];
    });
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const jit = f % 24 < 8 ? [0, 1, 0, -1, 0, 1, 0, -1][f % 24 % 8] : 0;
    const sweep = f < 30 ? -10 + 70 * f / 30 : -999;
    SH = (x, y) => (Math.abs(x + y * 0.6 - sweep) < 2.5 ? 1 : 0);
    // 鈴の吊り輪
    ring(34 + jit, 5.5, 3.6, 3, 1.4, "abd");
    // 本坪鈴
    ell(34 + jit, 17, 11, 10.5, "abcde");
    SH = null;
    rect(23 + jit, 17, 23, 1, "a", "abcde");
    rect(23 + jit, 18, 23, 1, (lx) => (lx < 33 ? "d" : "c"), "abcde");
    ell(34 + jit, 17, 11, 10.5, "a", "!");
    seg(28 + jit, 23, 40 + jit, 23, 1, 1, "K");
    seg(29 + jit, 24.2, 39 + jit, 24.2, 0.6, 0.6, "a");
    // 鈴緒
    const L = 29, hw = 4.3;
    let x = 34, y = 27.5;
    let lastA = 0;
    for (let s = 0; s <= L; s += 0.5) {
      const amp = 0.06 + 0.3 * Math.min(1, s / 18);
      const a = amp * Math.sin(ph - s * 0.09);
      lastA = a;
      const nx = Math.cos(a), ny = -Math.sin(a);
      const w = hw * (s > L - 2.5 ? 0.85 : 1);
      for (let u = -w; u <= w; u += 0.5) {
        const band = (s + u * 1.2) / 3.6;
        const red = Math.floor(band) % 2 === 0;
        const fr = band - Math.floor(band);
        let c;
        if (fr < 0.22) c = "F";
        else if (red) c = u < -1.5 ? "H" : u > 2 ? "F" : "G";
        else c = u < -1.5 ? "W" : u > 2 ? "T" : "S";
        dot(Math.round(x + nx * u), Math.round(y + ny * u), c);
      }
      x += Math.sin(a) * 0.5;
      y += Math.cos(a) * 0.5;
    }
    // 房
    for (let k = -2; k <= 2; k++) {
      const a = lastA + k * 0.13;
      seg(x + k * 1.4, y - 1, x + k * 1.4 + Math.sin(a) * 4.5, y + Math.cos(a) * 4.5, 0.9, 0.5, k % 2 ? "W" : "H");
    }
    // 吊り金具
    ell(34, 27.5, 4.5, 2.2, "abcd");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suzugane_bell_16bit;
},
function(){
const komainu_statue_16bit = (() => {
  // 狛犬  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#343a50", b: "#565d78", c: "#7b839d", d: "#a4abc2", e: "#cfd5e6", f: "#f0f3fa",
    m: "#3a1220", n: "#c93a4a", W: "#ffffff", p: "#ffe9a0"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sweep = -25 + 125 * f / N;
    SH = (x, y) => { const d = Math.abs(x * 0.8 + y * 0.6 - sweep); return d < 3 ? 1 : 0; };
    const R = "abbcddd";
    // 台座
    rect(8, 52, 52, 3, (lx, ly) => (ly === 52 ? "e" : "d"));
    rect(10, 55, 48, 7, (lx, ly) => {
      if (ly >= 60) return "a";
      if (Math.round(lx) % 12 === 0) return "b";
      return lx < 20 ? "d" : lx < 44 ? "c" : "b";
    });
    rect(10, 55, 48, 1, "b");
    // しっぽ
    ell(13, 39, 4.8, 4.8, R);
    ell(10, 31, 4.2, 4.2, R);
    ell(13, 24.5, 3.6, 3.6, R);
    ell(17.5, 20, 3, 3, R);
    // 後ろ脚
    ell(21, 45, 11, 8.5, R);
    ell(21, 51.5, 8, 2.8, R);
    // 体
    xf(-0.75, 29, 38, 0, 0);
    ell(29, 38, 16, 11.5, R);
    xf(0, 0, 0, 0, 0);
    // 前脚
    ell(40.5, 36, 9.5, 11, R);
    seg(43, 38, 44, 51, 5.2, 4.8, (lx) => (lx < 41 ? "e" : lx < 44.5 ? "d" : lx < 46.5 ? "c" : "b"));
    ell(46, 52, 7.5, 3, R);
    for (const px of [43.5, 47.5]) seg(px, 51, px, 54, 0.4, 0.4, "a");
    // たてがみ
    const manes = [[40, 11, 4.6], [35, 14, 4.6], [31, 20, 4.8], [29.5, 27, 4.8], [27, 33.5, 4.6], [22, 37, 4.4], [17, 39, 4.2], [43, 32, 4.4], [49, 33, 3.6]];
    for (const m of manes) {
      ell(m[0], m[1], m[2], m[2], R);
    }
    for (const m of manes) {
      dot(m[0] - 1, m[1] + 1, "a"); dot(m[0], m[1] + 2, "a"); dot(m[0] + 1, m[1] + 1, "a"); dot(m[0] + 1, m[1], "a");
    }
    // 頭
    ell(45, 21, 11, 9.5, R);
    // 口の中
    ell(55, 28, 6.4, 3.6, "m");
    // 上あご・鼻
    ell(55, 22.5, 7.2, 4.6, R);
    ell(60.5, 21, 2.6, 2.2, "abc");
    // 下あご
    ell(53.5, 32, 5.6, 2.4, R);
    // 牙・舌
    rect(52, 25, 2, 2, "W"); rect(58, 25, 2, 2, "W");
    rect(54, 29, 3, 1, "n");
    rect(52, 30, 2, 1, "W"); rect(57, 30, 2, 1, "W");
    // 目・眉・耳
    ell(49.5, 17.5, 3, 2.7, "W");
    ell(50.3, 17.8, 1.5, 1.5, "K");
    seg(44.5, 13.5, 53, 15.5, 1.1, 1.8, "a");
    seg(45, 14.8, 52, 16.2, 0.5, 0.5, "d");
    ell(39.5, 13, 3, 3.6, R);
    ell(39.5, 13.5, 1.4, 2, "b");
    // ほほ
    seg(46, 26, 49, 28, 0.8, 0.5, "a");
    SH = null;
    // 光の粒
    const y0 = 46 - 30 * f / N, x0 = 12 + 3 * Math.sin(ph * 2);
    const r = f < 6 || f > 41 ? 1 : 2;
    sparkle(Math.round(x0), Math.round(y0), r, "p", "W");
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return komainu_statue_16bit;
},
function(){
const jizo_statue_16bit = (() => {
  // お地蔵さま  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3c4256", b: "#5a6178", c: "#7e869e", d: "#a6aec4", e: "#cdd3e4", f: "#eef1f8",
    F: "#7a0e22", G: "#c3162f", H: "#ee3a45", I: "#ff7a78"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const w = 4 * (0.5 - 0.5 * Math.cos(ph));
    const sweep = -30 + 130 * f / N;
    SH = (x, y) => (Math.abs(x * 0.7 + y * 0.7 - sweep) < 2.5 ? 1 : 0);
    const R = "abbcdde";
    // 台座
    rect(13, 57, 42, 5, (lx, ly) => (ly === 57 ? "e" : lx < 28 ? "d" : lx < 44 ? "c" : "b"));
    rect(17, 54, 34, 3, (lx, ly) => (ly === 54 ? "d" : lx < 30 ? "c" : "b"));
    rect(13, 61, 42, 1, "a");
    // 衣のからだ（ゆるやかな鐘形）
    poly([[25, 27], [43, 27], [47, 38], [51, 54], [17, 54], [21, 38]], (lx, ly) => {
      const half = 9 + (ly - 27) * 0.65;
      const v = (lx - (34 - half)) / (2 * half);
      let k = v < 0.2 ? 5 : v < 0.42 ? 4 : v < 0.65 ? 3 : v < 0.85 ? 2 : 1;
      if (ly > 44 && (Math.round(lx) === 27 || Math.round(lx) === 41 || Math.round(lx) === 34)) k -= 2;
      k += SH(lx, ly);
      return R[Math.max(0, Math.min(R.length - 1, k))];
    });
    ell(34, 29, 12, 5, R);
    // 袖
    seg(25, 33, 32, 41, 5.2, 4.2, (lx, ly, x, y, t) => (t < 0.35 ? "dd" : "cc")[0] === "d" && ly < 38 ? "d" : (ly > 44 ? "b" : "c"));
    seg(43, 33, 36, 41, 5.2, 4.2, (lx, ly) => (ly > 44 ? "a" : "b"));
    seg(24, 38, 25, 48, 5.6, 6.2, (lx) => (lx < 23 ? "d" : "c"));
    seg(44, 38, 43, 48, 5.6, 6.2, (lx) => (lx > 45 ? "a" : "b"));
    // よだれかけ
    poly([[29, 28], [39, 28], [40.5, 36], [42, 45], [26, 45], [27.5, 36]], (lx, ly) => {
      const sh = -w * (ly - 28) / 17;
      return lx + sh < 31 ? "H" : lx + sh > 38 ? "F" : "G";
    });
    [[29, 0.7], [34, 1], [39.5, 0.4]].forEach((h, i) => {
      ell(h[0] - w * h[1], 45.5 - w * 0.25 * (1 - i / 2), 3.4, 3, "FGGH");
    });
    seg(26, 29.5, 42, 29.5, 1.5, 1.5, (lx, ly) => (ly < 29.5 ? "H" : "F"));
    seg(26, 29.5, 22 - w * 1.2, 32 + w * 0.3, 1.5, 1, "G");
    seg(22 - w * 1.2, 32 + w * 0.3, 19 - w * 1.8, 31.5 + w * 0.6, 1, 0.6, "H");
    seg(42, 29.5, 44.5, 33, 1.3, 1, "G");
    // 袖の縁
    seg(27, 34, 26, 51, 0.5, 0.5, "a");
    seg(41, 34, 42, 51, 0.5, 0.5, "a");
    seg(22, 40, 22, 52, 0.5, 0.5, "b");
    seg(46, 40, 46, 52, 0.5, 0.5, "a");
    // 合掌
    ell(34, 40, 5, 4.4, "K");
    ell(34, 40, 4.1, 3.5, "dee");
    seg(34, 37, 34, 43, 0.5, 0.5, "c");
    // 頭と耳
    ell(22.5, 19.5, 2.3, 4.2, R);
    ell(45.5, 19.5, 2.3, 4.2, R);
    ell(34, 16.5, 11.5, 11.5, R);
    ell(34, 20, 9, 7, "dee");
    // 顔
    seg(27.5, 19.5, 30.5, 21, 0.8, 0.8, "K"); seg(30.5, 21, 32.5, 19.8, 0.8, 0.7, "K");
    seg(35.5, 19.8, 37.5, 21, 0.7, 0.8, "K"); seg(37.5, 21, 40.5, 19.5, 0.8, 0.8, "K");
    seg(32, 25, 36, 25, 0.7, 0.7, "G");
    dot(31, 24, "G"); dot(37, 24, "G");
    dot(34, 22.5, "c");
    ell(28, 23, 2, 1.3, "I"); ell(40, 23, 2, 1.3, "I");
    dot(34, 11, "f");
    SH = null;
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jizo_statue_16bit;
},
function(){
const inari_fox_statue_16bit = (() => {
  // お稲荷の狐像  // sonnet-trial
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#707a98", b: "#9aa4bf", c: "#c4cce0", d: "#e2e7f3", e: "#f8faff", f: "#5a6482",
    F: "#7a0e22", G: "#c3162f", H: "#ee3a45", I: "#ff7a78", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff3a8",
    W: "#ffffff", s: "#8f96ad", t: "#b7bdd0"
  };
  const N = 48;
  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const w = 2.2 * Math.sin(ph) + 2.2;
    const sweep = -30 + 130 * f / N;
    SH = (x, y) => (Math.abs(x * 0.7 + y * 0.7 - sweep) < 2.2 ? 1 : 0);
    const R = "abbcdde";
    // 台座
    rect(12, 56, 44, 5, (lx, ly) => (ly === 56 ? "t" : lx < 30 ? "s" : "a"));
    rect(12, 60, 44, 1, "f");
    // しっぽ
    seg(17, 52, 10, 38, 6.2, 5, (lx, ly, x, y, t) => (lx < 9 + t * 4 ? "b" : lx < 12 + t * 3 ? "d" : "e"));
    seg(10, 38, 11, 22, 5, 0.9, (lx, ly, x, y, t) => (lx < 9.5 ? "b" : lx < 11 ? "d" : "e"));
    poly([[8, 33], [12, 33], [16, 40]], "c");
    // 後ろ脚とからだ
    ell(23, 48, 9.5, 8, R);
    xf(-0.95, 29, 38, 0, 0);
    ell(29, 38, 17, 8.5, R);
    xf(0, 0, 0, 0, 0);
    // 前脚
    seg(37, 38, 38, 53, 3.6, 3.2, (lx) => (lx < 36 ? "d" : lx < 38.5 ? "c" : "b"));
    seg(42, 38, 42.5, 53, 3.8, 3.4, (lx) => (lx < 41 ? "e" : lx < 43.5 ? "d" : "c"));
    ell(43, 54, 6.2, 2.6, R);
    ell(38, 54, 4.6, 2.2, "bcc");
    // 頭
    poly([[33, 14], [32, 2], [41, 11]], "d");
    poly([[34.5, 12], [34, 5.5], [38.5, 10.5]], "a");
    poly([[39, 12], [41, 1], [48, 12]], "e");
    poly([[41, 10.5], [41.5, 5], [45, 10.5]], "a");
    ell(42, 19, 8.5, 7.5, R);
    // 口先
    poly([[46, 14.5], [59, 21.5], [58, 24.5], [47, 26]], (lx, ly) => (ly < 18 + (lx - 46) * 0.45 ? "e" : ly < 22 + (lx - 46) * 0.15 ? "d" : "c"));
    poly([[47, 24], [57, 25], [53, 28.5], [46, 28]], "b");
    ell(59.5, 21, 1.8, 1.5, "K");
    // 目
    seg(43.5, 18.2, 47.5, 16.8, 0.9, 0.6, "K");
    dot(44, 17, "W");
    // 宝珠
    ell(55, 28, 3.6, 3.6, "mnop");
    if (f >= 20 && f < 28) sparkle(54, 26, [1, 2, 3, 3, 2, 2, 1, 1][f - 20] , "p", "W");
    // 前掛け
    const hemY = 41;
    poly([[34, 25], [47, 26], [48 + w * 0.3, 33], [49 + w * 0.6, hemY], [36 + w * 0.2, hemY + 0.5], [35, 33]], (lx, ly) => {
      return lx < 40 ? "H" : lx > 46 ? "F" : "G";
    });
    for (const [bx, k] of [[38.5, 0.2], [43, 0.5], [47.5, 0.9]]) {
      ell(bx + w * k, hemY + 1 - w * 0.1, 3, 2.6, "FGGH");
    }
    seg(33, 26, 47, 27.5, 1.9, 1.6, (lx, ly) => (ly < 26.5 + (lx - 33) * 0.1 ? "H" : "F"));
    seg(33, 27, 27 - w * 1.4, 30 + w * 0.5, 1.4, 1, "G");
    seg(27 - w * 1.4, 30 + w * 0.5, 24 - w * 2, 28.5 + w * 0.6, 1, 0.6, "H");
    SH = null;
  }

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null;

  // 回転・平行移動の変換を設定（以降の図形は変換後の座標に描かれる）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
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
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明の文字列。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n) + (SH ? SH(x, y) : 0);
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
  // 輪郭の外側に載せるきらめき用ピクセル
  function glint(x, y, c) { post.push([x, y, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, k === r ? c : c2 || c); glint(x + k, y, k === r ? c : c2 || c);
      glint(x, y - k, k === r ? c : c2 || c); glint(x, y + k, k === r ? c : c2 || c);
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    SH = null;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return inari_fox_statue_16bit;
}
]);
