window.pixelBatch("3171-16bit",[
function(){
const spork_utensil_16bit = (() => {
  // 先割れスプーン
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#5a6680","b":"#8492ac","c":"#aebccf","d":"#d0dcea","e":"#eef4fb","p":"#ffffff","m":"#3a4460","n":"#738099"};
  function scene(f) {
    const t = f / N;
    const a = -0.75 - 0.14 * bump(t, 0.12, 0.62);
    xf(a, 6, 33, 5, 24);
    part(() => {
      // 柄
      seg(6, 33, 36, 33, 2.3, 3.6, (lx, ly) => { const d = (ly - 33) / 3.8; return d < -0.45 ? "e" : d < -0.1 ? "d" : d < 0.3 ? "c" : d < 0.65 ? "b" : "a"; });
      // 皿
      ell(44, 33, 10.5, 8.5, "abcde");
      // 先割れ
      for (let k = 0; k < 4; k++) {
        const y0 = 25 + k * 4;
        box(50, y0, 68, y0 + 2, k < 2 ? "cde" : "bcd", "v", null, 1);
      }
    });
    // くぼみ
    ell(43, 33.5, 7.2, 5.6, "ccdde");
    shape(34, 26, 52, 41, (lx, ly) => {
      const nx = (lx - 43) / 7.2, ny = (ly - 33.5) / 5.6;
      const d = nx * nx + ny * ny;
      if (d >= 1 || d < 0.55) return null;
      return (nx + ny) > 0.2 ? "e" : "a";
    });
    seg(37, 31, 41, 28.5, 0.6, 0.6, "p");
    xf(0, 0, 0, 0, 0);
    const gp = bump(t, 0.3, 0.75);
    if (gp > 0.5) sparkle(55, 14, 3, "p", "e");
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000;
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
        if (c) g[i] = c === "_" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "_" ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 影付きの箱。dir: h=円筒(左上光) f=左から右へ暗く v=上から下へ暗く u=下から上へ暗く
  function box(x0, y0, x1, y1, ramp, dir, over, r) {
    const n = ramp.length, w = x1 - x0 || 1, h = y1 - y0 || 1;
    r = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (r) {
        const qx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
        const qy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r + 0.3) return null;
      }
      if (n === 1) return ramp;
      let v;
      if (dir === "v") v = 1 - (ly - y0) / h;
      else if (dir === "u") v = (ly - y0) / h;
      else if (dir === "f") v = 1 - (lx - x0) / w;
      else v = 1 - Math.abs((lx - x0) / w - 0.3) * 1.5;
      v = v < 0 ? 0 : v > 0.999 ? 0.999 : v;
      return ramp[Math.floor(v * n)];
    }, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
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
  // まとまりの外周に濃い輪郭を付ける
  function part(fn, oc) {
    const base = g.slice();
    g.fill("");
    fn();
    const pt = g.slice();
    for (let i = 0; i < g.length; i++) g[i] = base[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (pt[i]) continue;
        if ((x > 0 && pt[i - 1]) || (x < S - 1 && pt[i + 1]) || (y > 0 && pt[i - S]) || (y < S - 1 && pt[i + S])) g[i] = oc || "K";
      }
    }
    for (let i = 0; i < g.length; i++) if (pt[i]) g[i] = pt[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) glint(cx + x, cy + y, c);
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
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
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
return spork_utensil_16bit;
},
function(){
const kyushoku_can_16bit = (() => {
  // 給食の食缶
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#566178","b":"#7a88a2","c":"#a2b0c6","d":"#c6d2e2","e":"#e8eff8","p":"#ffffff","m":"#2c3448","n":"#48526c","o":"#6a7692","w":"#f2f8ff","x":"#bcdcf4"};
  function scene(f) {
    const t = f / N;
    const sweep = 10 + 60 * ((t * 1) % 1);
    // 取っ手
    for (const sx of [-1, 1]) {
      const cx = sx < 0 ? 11 : 57;
      part(() => { ell(cx, 40, 5, 6.5, "noo"); ell(cx + sx * -0.5, 40, 2.2, 3.5, "_"); });
    }
    // 本体
    part(() => {
      shape(14, 26, 54, 59, (lx, ly) => {
        const u = (lx - 14) / 40;
        let v = 1 - Math.abs(u - 0.28) * 1.55;
        if (Math.abs(lx - sweep) < 1.6) v += 0.5;
        const band = (ly === 40 || ly === 52);
        if (band) v -= 0.35;
        if (ly === 41 || ly === 53) v += 0.2;
        if (ly > 55) v -= 0.18 + (ly - 55) * 0.05;
        const k = Math.floor(Math.max(0, Math.min(0.999, v)) * 5);
        return "abcde"[k];
      });
    });
    box(16, 57, 52, 59, "ab", "v");
    // 留め具
    for (const x of [22, 41]) {
      part(() => { box(x, 25, x + 4, 36, "nmo", "f", null, 1); });
      rect(x + 1, 33, 2, 2, "d");
      rect(x, 25, 5, 2, "o");
    }
    // ふた
    part(() => {
      shape(13, 12, 55, 31, (lx, ly) => {
        const nx = (lx - 34) / 21, ny = (ly - 28) / 14;
        if (ly > 28 || nx * nx + ny * ny > 1) return null;
        let v = 0.78 - 0.45 * nx - 0.5 * (ly - 14) / 14 + 0.1;
        if (Math.abs(lx - sweep) < 1.6) v += 0.4;
        return "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
      });
      box(13, 27, 55, 31, "abc", "v", null, 1);
      box(30, 11, 38, 15, "cde", "v", null, 2);
    });
    rect(14, 27, 40, 1, "e");
    rect(15, 31, 38, 1, "m");
    // 湯気
    for (const [a0, b0, x0] of [[0.02, 0.42, 30], [0.5, 0.9, 40]]) {
      const u = (t - a0) / (b0 - a0);
      if (u < 0 || u > 1) continue;
      const y = 27 - Math.round(u * 16), r = 1 + Math.round(u * 2);
      const x = x0 + Math.round(2 * Math.sin(u * 5));
      puff(x, y, r + 1, "x"); puff(x, y, r, "w"); puff(x - 3, y + 3, Math.max(1, r - 1), "w");
      if (u > 0.3) puff(x + 3, y + 4, 1, "w");
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000;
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
        if (c) g[i] = c === "_" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "_" ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 影付きの箱。dir: h=円筒(左上光) f=左から右へ暗く v=上から下へ暗く u=下から上へ暗く
  function box(x0, y0, x1, y1, ramp, dir, over, r) {
    const n = ramp.length, w = x1 - x0 || 1, h = y1 - y0 || 1;
    r = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (r) {
        const qx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
        const qy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r + 0.3) return null;
      }
      if (n === 1) return ramp;
      let v;
      if (dir === "v") v = 1 - (ly - y0) / h;
      else if (dir === "u") v = (ly - y0) / h;
      else if (dir === "f") v = 1 - (lx - x0) / w;
      else v = 1 - Math.abs((lx - x0) / w - 0.3) * 1.5;
      v = v < 0 ? 0 : v > 0.999 ? 0.999 : v;
      return ramp[Math.floor(v * n)];
    }, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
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
  // まとまりの外周に濃い輪郭を付ける
  function part(fn, oc) {
    const base = g.slice();
    g.fill("");
    fn();
    const pt = g.slice();
    for (let i = 0; i < g.length; i++) g[i] = base[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (pt[i]) continue;
        if ((x > 0 && pt[i - 1]) || (x < S - 1 && pt[i + 1]) || (y > 0 && pt[i - S]) || (y < S - 1 && pt[i + S])) g[i] = oc || "K";
      }
    }
    for (let i = 0; i < g.length; i++) if (pt[i]) g[i] = pt[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) glint(cx + x, cy + y, c);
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
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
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
return kyushoku_can_16bit;
},
function(){
const soft_men_16bit = (() => {
  // ソフト麺
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#9ea8be","b":"#c4cce0","c":"#e4eaf6","d":"#f8faff","e":"#ffffff","i":"#2c62c0","j":"#5a8ee8","n1":"#d8c8a0","f":"#e8d8b0","g":"#f6ecc8","h":"#fffbe8","k":"#b8a070","l":"#9a8458","r":"#8a1408","s":"#b8240e","t":"#e0481e","u":"#ff7a3c","v":"#5a1c0c","o":"#ff9a28","y":"#58b04a","w":"#f4f8ff","x":"#d0e2f8"};
  function scene(f) {
    const t = f / N;
    // 左の器（ソフト麺）
    part(() => {
      shape(7, 42, 41, 60, (lx, ly) => {
        const nx = (lx - 24) / 17, ny = (ly - 42) / 17;
        if (ly < 42 || nx * nx + ny * ny > 1) return null;
        const v = 0.85 - nx * 0.45 - (ly - 42) * 0.04;
        if (ly > 44 && ly < 47) return (Math.floor(lx / 3) & 1) ? "i" : "j";
        return "abcde"[Math.max(0, Math.min(4, Math.floor(v * 4.6)))];
      });
      box(16, 59, 32, 62, "bac", "v", null, 1);
    });
    // 麺の山
    shape(8, 26, 40, 44, (lx, ly) => {
      const nx = (lx - 24) / 14.5, ny = (ly - 43) / 15;
      if (ly > 43 || nx * nx + ny * ny > 1) return null;
      const v = 0.75 - nx * 0.35 - (ly - 28) * 0.012;
      return "kfghh"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
    });
    for (let k = -4; k <= 4; k++) {
      for (let x = 10; x <= 38; x++) {
        const y = Math.round(34 + k * 2.4 + 1.6 * Math.sin((x + k * 4) * 0.55) + (Math.abs(x - 24) * Math.abs(x - 24)) * 0.012);
        const i = y * S + x;
        if (g[i] && "kfgh".includes(g[i])) g[i] = (k & 1) ? "k" : "f";
        const i2 = (y - 1) * S + x;
        if (g[i2] && "kfgh".includes(g[i2]) && (x + k) % 3 === 0) g[i2] = "h";
      }
    }
    const shine = bump(t, 0.2, 0.7);
    for (let k = 0; k < 5; k++) if (shine > 0.3) dot(18 + k * 2, 31 - (k & 1), "e");
    // 縁
    ell(24, 43, 16.5, 4.6, "_", "");
    for (let x = 8; x <= 40; x++) {
      const nx = (x - 24) / 16.5, yy = 43 + Math.round(4.6 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      g[yy * S + x] = "c"; g[(yy - 1) * S + x] = "d";
    }
    // 右の器（ミートソース）
    part(() => {
      shape(39, 46, 63, 61, (lx, ly) => {
        const nx = (lx - 51) / 12, ny = (ly - 46) / 15;
        if (ly < 46 || nx * nx + ny * ny > 1) return null;
        const v = 0.85 - nx * 0.45 - (ly - 46) * 0.05;
        if (ly > 48 && ly < 50) return "i";
        return "abcde"[Math.max(0, Math.min(4, Math.floor(v * 4.6)))];
      });
      ell(51, 46, 12, 4.4, "cddd");
      box(45, 60, 57, 62, "bac", "v", null, 1);
    });
    ell(51, 46.3, 10, 3.1, "rstu");
    for (const [x, y, c] of [[47, 45, "v"], [51, 47, "o"], [54, 45, "v"], [49, 47, "v"], [56, 47, "y"], [45, 47, "o"], [52, 44, "u"], [48, 44, "u"]]) { dot(x, y, c); dot(x + 1, y, c); }
    dot(50, 44, "w"); dot(51, 44, "w");
    // 湯気
    for (const [bx, off] of [[18, 0], [28, 0.5], [49, 0.25], [55, 0.75]]) {
      const u = (t + off) % 1;
      const baseY = bx > 40 ? 40 : 27;
      const y = baseY - Math.round(u * 20), x = bx + Math.round(2.2 * Math.sin(u * 6.5 + bx));
      const r = u < 0.25 ? 1 : 2;
      if (u < 0.92) { puff(x, y, r + (u > 0.35 && u < 0.8 ? 1 : 0), u < 0.7 ? "w" : "x"); }
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000;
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
        if (c) g[i] = c === "_" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "_" ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 影付きの箱。dir: h=円筒(左上光) f=左から右へ暗く v=上から下へ暗く u=下から上へ暗く
  function box(x0, y0, x1, y1, ramp, dir, over, r) {
    const n = ramp.length, w = x1 - x0 || 1, h = y1 - y0 || 1;
    r = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (r) {
        const qx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
        const qy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r + 0.3) return null;
      }
      if (n === 1) return ramp;
      let v;
      if (dir === "v") v = 1 - (ly - y0) / h;
      else if (dir === "u") v = (ly - y0) / h;
      else if (dir === "f") v = 1 - (lx - x0) / w;
      else v = 1 - Math.abs((lx - x0) / w - 0.3) * 1.5;
      v = v < 0 ? 0 : v > 0.999 ? 0.999 : v;
      return ramp[Math.floor(v * n)];
    }, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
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
  // まとまりの外周に濃い輪郭を付ける
  function part(fn, oc) {
    const base = g.slice();
    g.fill("");
    fn();
    const pt = g.slice();
    for (let i = 0; i < g.length; i++) g[i] = base[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (pt[i]) continue;
        if ((x > 0 && pt[i - 1]) || (x < S - 1 && pt[i + 1]) || (y > 0 && pt[i - S]) || (y < S - 1 && pt[i + S])) g[i] = oc || "K";
      }
    }
    for (let i = 0; i < g.length; i++) if (pt[i]) g[i] = pt[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) glint(cx + x, cy + y, c);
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
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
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
return soft_men_16bit;
},
function(){
const frozen_mikan_16bit = (() => {
  // 冷凍みかん
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#b8480a","b":"#e0680f","c":"#fc8a20","d":"#ffa83c","e":"#ffc668","p":"#ffffff","q":"#e4f4ff","r":"#bcdcf4","s":"#8ec0ea","m":"#6a4a1c","n":"#8a6a2c","y":"#3e8a3a","z":"#68b850"};
  function scene(f) {
    const t = f / N;
    part(() => {
      ell(34, 38, 25, 22, "abcde");
      // 軽くへこんだヘタ周り
    });
    // 霜
    shape(8, 15, 60, 61, (lx, ly) => {
      const nx = (lx - 34) / 25, ny = (ly - 38) / 22, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      const lit = -0.5 * nx - 0.5 * ny;
      const h = hash(Math.round(lx), Math.round(ly));
      const dens = 0.12 + 0.35 * Math.max(0, lit + 0.3) + 0.3 * d * d;
      if (h < dens * 0.5) return "p";
      if (h < dens * 0.8) return "q";
      if (h < dens) return "r";
      return null;
    });
    // 大きな霜の結晶
    for (const [x, y] of [[20, 26], [27, 20], [44, 30], [24, 44], [47, 46], [36, 52], [38, 24]]) {
      rect(x, y, 2, 2, "p"); dot(x - 1, y, "q"); dot(x + 2, y + 1, "q");
    }
    // ヘタ
    part(() => { ell(34, 16, 3.5, 2.5, "nmm"); poly([[36, 15], [42, 12], [40, 17]], "z"); });
    dot(33, 15, "n");
    // 冷気の粒
    for (const [off, bx] of [[0, 14], [0.5, 54]]) {
      const u = (t + off) % 1;
      const y = 22 - Math.round(u * 14), x = bx + Math.round(2.5 * Math.sin(u * 6.28));
      const r = u < 0.2 ? 1 : u < 0.8 ? 2 : 1;
      if (u < 0.92) { puff(x, y, r + 1, "s"); puff(x, y, r, "q"); dot(x - 1, y - 1, "p"); }
    }
    const gs = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    const sp = [[22, 30], [44, 34], [32, 48]][gs];
    if (gp > 0.4) sparkle(sp[0], sp[1], 2, "p", "q");
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000;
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
        if (c) g[i] = c === "_" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "_" ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 影付きの箱。dir: h=円筒(左上光) f=左から右へ暗く v=上から下へ暗く u=下から上へ暗く
  function box(x0, y0, x1, y1, ramp, dir, over, r) {
    const n = ramp.length, w = x1 - x0 || 1, h = y1 - y0 || 1;
    r = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (r) {
        const qx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
        const qy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r + 0.3) return null;
      }
      if (n === 1) return ramp;
      let v;
      if (dir === "v") v = 1 - (ly - y0) / h;
      else if (dir === "u") v = (ly - y0) / h;
      else if (dir === "f") v = 1 - (lx - x0) / w;
      else v = 1 - Math.abs((lx - x0) / w - 0.3) * 1.5;
      v = v < 0 ? 0 : v > 0.999 ? 0.999 : v;
      return ramp[Math.floor(v * n)];
    }, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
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
  // まとまりの外周に濃い輪郭を付ける
  function part(fn, oc) {
    const base = g.slice();
    g.fill("");
    fn();
    const pt = g.slice();
    for (let i = 0; i < g.length; i++) g[i] = base[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (pt[i]) continue;
        if ((x > 0 && pt[i - 1]) || (x < S - 1 && pt[i + 1]) || (y > 0 && pt[i - S]) || (y < S - 1 && pt[i + S])) g[i] = oc || "K";
      }
    }
    for (let i = 0; i < g.length; i++) if (pt[i]) g[i] = pt[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) glint(cx + x, cy + y, c);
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
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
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
return frozen_mikan_16bit;
},
function(){
const chopstick_case_16bit = (() => {
  // お箸ケース
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#3e6ea4","b":"#6a9ccc","c":"#94c2e8","d":"#bcdcf6","e":"#e6f4ff","p":"#ffffff","m":"#1e3a62","n":"#30568a","o":"#b8782a","q":"#d89c48","r":"#f2c270","s":"#fae0a0","k":"#6a3c10"};
  function scene(f) {
    const t = f / N;
    const open = bump(t, 0.12, 0.7);
    const L = 12 - Math.round(7 * open);
    // 本体の底
    part(() => {
      box(12, 38, 54, 52, "abcd", "v", null, 3);
      box(12, 31, 54, 41, "nm", "v", null, 2);
    });
    rect(13, 31, 40, 1, "b"); rect(12, 39, 43, 1, "c");
    // お箸
    part(() => {
      seg(17, 35, 59, 34, 2.2, 1.0, (lx, ly, x, y, tt) => tt < 0.3 ? "s" : tt < 0.8 ? "r" : "q");
    }, "k");
    part(() => {
      seg(17, 39, 58, 38, 2.2, 1.0, (lx, ly, x, y, tt) => tt < 0.3 ? "r" : tt < 0.8 ? "q" : "o");
    }, "k");
    // 本体の前壁
    box(12, 42, 54, 52, "abcd", "v", null, 3);
    rect(14, 43, 38, 1, "e");
    rect(12, 49, 43, 1, "a");
    // スライドふた
    part(() => {
      box(L, 26, L + 36, 42, "bcde", "v", null, 3);
    });
    box(L, 36, L + 36, 42, "abc", "v", null, 2);
    rect(L + 2, 27, 32, 1, "p");
    rect(L, 35, 37, 1, "a");
    for (let k = 0; k < 4; k++) rect(L + 3 + k * 2, 30, 1, 4, "c");
    // きらめき
    const gp = bump(t, 0.4, 0.9);
    if (gp > 0.5) sparkle(58, 26, 2, "p", "e");
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000;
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
        if (c) g[i] = c === "_" ? "" : c;
      }
    }
  }
  function dot(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c === "_" ? "" : c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 影付きの箱。dir: h=円筒(左上光) f=左から右へ暗く v=上から下へ暗く u=下から上へ暗く
  function box(x0, y0, x1, y1, ramp, dir, over, r) {
    const n = ramp.length, w = x1 - x0 || 1, h = y1 - y0 || 1;
    r = r || 0;
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (r) {
        const qx = lx < x0 + r ? x0 + r : lx > x1 - r ? x1 - r : lx;
        const qy = ly < y0 + r ? y0 + r : ly > y1 - r ? y1 - r : ly;
        if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > r * r + 0.3) return null;
      }
      if (n === 1) return ramp;
      let v;
      if (dir === "v") v = 1 - (ly - y0) / h;
      else if (dir === "u") v = (ly - y0) / h;
      else if (dir === "f") v = 1 - (lx - x0) / w;
      else v = 1 - Math.abs((lx - x0) / w - 0.3) * 1.5;
      v = v < 0 ? 0 : v > 0.999 ? 0.999 : v;
      return ramp[Math.floor(v * n)];
    }, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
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
  // まとまりの外周に濃い輪郭を付ける
  function part(fn, oc) {
    const base = g.slice();
    g.fill("");
    fn();
    const pt = g.slice();
    for (let i = 0; i < g.length; i++) g[i] = base[i];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (pt[i]) continue;
        if ((x > 0 && pt[i - 1]) || (x < S - 1 && pt[i + 1]) || (y > 0 && pt[i - S]) || (y < S - 1 && pt[i + S])) g[i] = oc || "K";
      }
    }
    for (let i = 0; i < g.length; i++) if (pt[i]) g[i] = pt[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) glint(cx + x, cy + y, c);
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
      if (q[0] < 2 || q[1] < 2 || q[0] > S - 3 || q[1] > S - 3) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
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
return chopstick_case_16bit;
},
function(){
const skeleton_model_16bit = (() => {
  // 人体骨格模型
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const env = bump(0.02, 0.45) + 0.7 * bump(0.52, 0.95);
const rt = Math.sin(TAU * 12 * T);
const sk = R(env * Math.sin(TAU * 12 * T + 1) * 1.1);
const ax = R(env * Math.sin(TAU * 12 * T + 2) * 1.6);
// 支柱と台
hg(32, 8, 4, 46, "1234");
segO(34, 55, 16, 58, 1.3, 1.3, "2");
segO(34, 55, 52, 58, 1.3, 1.3, "2");
for (const cx of [16, 52]) { ellO(cx, 59, 2, 2, "RST"); }
ellO(34, 55, 3.5, 2.5, "1234");
ellO(34, 59, 2, 2, "RST");
// 骨盤・脚
ellO(34, 38, 8, 4.5, "NOPQ");
ell(31, 39, 1.6, 1.6, "R"); ell(37, 39, 1.6, 1.6, "R");
for (const sx of [-1, 1]) {
  const hx = 34 + sx * 4;
  segO(hx, 41, hx + sx * 0.5, 48, 1.5, 1.4, "P");
  ellO(hx + sx * 0.5, 49, 2.2, 2, "OPQ");
  segO(hx + sx * 0.5, 50, hx + sx * 0.5, 53, 1.2, 1.1, "O");
  rrO(hx + sx * 0.5 - 2.5, 52, 6, 2, 1, "OP");
}
// 背骨
for (let k = 0; k < 8; k++) rect(33, 22 + k * 2, 3, 2, k % 2 ? "N" : "P");
rect(34, 22, 1, 16, "Q", "NP");
// 胸郭
ell(34, 29, 10.5, 8.5, "S");
for (let i = 0; i < 5; i++) {
  const y = 23 + i * 3, w = [10, 11, 10, 8.5, 6][i];
  for (const sx of [-1, 1]) {
    seg(34, y, 34 + sx * w, y + 1.2, 0.9, 0.9, "P");
    seg(34 + sx * w, y + 1.2, 34 + sx * (w - 1.5), y + 3.6, 0.8, 0.8, "O");
    seg(34, y + 1, 34 + sx * (w - 1), y + 2.2, 0.4, 0.4, "N");
  }
}
rect(33, 23, 3, 12, "Q", "SNOP");
for (let k = 0; k < 6; k++) rect(33, 24 + k * 2, 3, 1, "O");
// 鎖骨と肩
seg(24, 21.5, 44, 21.5, 1, 1, "P");
ellO(24, 22, 2.2, 2.2, "OPQ"); ellO(44, 22, 2.2, 2.2, "OPQ");
// 腕（ガタガタ揺れる）
segO(24, 23, 21, 32, 1.2, 1.2, "P");
ellO(21, 32.5, 1.8, 1.8, "OPQ");
segO(21, 33, 21 + ax, 43, 1.1, 1.1, "O");
ellO(21 + ax, 45, 2.2, 2.6, "OPQ");
segO(44, 23, 47, 32, 1.2, 1.2, "P");
ellO(47, 32.5, 1.8, 1.8, "OPQ");
segO(47, 33, 47 - ax, 43, 1.1, 1.1, "O");
ellO(47 - ax, 45, 2.2, 2.6, "OPQ");
// 頭蓋骨
xf(0, 0, 0, 0, sk);
rect(33, 19, 3, 3, "O");
ellO(34, 12, 7, 6.5, "NOPQ");
rr(29, 14, 10, 6, 2, "OPQ");
ell(31, 12.5, 2, 2.2, "K"); ell(37, 12.5, 2, 2.2, "K");
dot(34, 15, "K"); dot(34, 16, "K");
rect(30, 19, 8, 2, "Q");
for (const x of [32, 34, 36]) dot(x, 19, "N");
rect(30, 20, 8, 1, "N");
ell(31, 9, 2.6, 1.4, "Q");
xf(0, 0, 0, 0, 0);
// あばら骨を走る光沢
const sx0 = 20 + 28 * ramp01(0.15, 0.7);
if (T > 0.1 && T < 0.78) remap({ O: "Q", P: "W" }, (x, y) => y > 22 && y < 37 && Math.abs(x - sx0 - (y - 22) * 0.3) < 1.6);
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
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return skeleton_model_16bit;
},
function(){
const torso_model_16bit = (() => {
  // 人体模型
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    ,
k:"#2a2540",l:"#a8504a",q:"#e8a99a",r:"#ffd8c8"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const pf = bump(0.1, 0.55);
const pf2 = bump(0.2, 0.65);
// 台座
rrO(18, 56, 32, 5, 2, "FHIJ");
rect(30, 51, 8, 6, "H");
// 肩・腕
ellO(17, 24, 4, 4, "qr" + "r");
ellO(51, 24, 4, 4, "qr" + "r");
// 胴体（スキントーンのシェル）
polyO([[19, 21], [49, 21], [51, 31], [46, 53], [22, 53], [17, 31]], "r");
poly([[19, 21], [49, 21], [51, 31], [46, 53], [22, 53], [17, 31]], (lx, ly) => {
  const v = (lx - 17) / 34;
  return v < 0.25 ? "r" : v < 0.8 ? "q" : "l";
});
// 首と頭
rect(30, 17, 8, 6, (lx) => lx < 33 ? "q" : "l");
ellO(34, 12, 6.5, 7.5, "lqrr");
ell(33, 11, 4.5, 5.5, "qrr");
dot(28, 12, "l"); dot(40, 12, "l");
// 断面（開口部）
rr(23, 25, 22, 25, 4, "R");
rr(24, 26, 20, 23, 3, "a");
// 臓器
ellO(29, 32 - pf, 4.8 + pf * 0.7, 5.5 + pf * 0.7, "fghi");
ellO(39, 32 - pf, 4.8 + pf * 0.7, 5.5 + pf * 0.7, "fghi");
rect(33, 28, 2, 4, "j");
ellO(34.5, 35 - pf2 * 1.2, 3.6 + pf2 * 0.5, 4.2 + pf2 * 0.5, "bcde");
rect(34, 31 - pf2, 2, 2, "e");
ellO(37, 42 - pf, 5, 2.8 + pf * 0.4, "FHIJ");
ellO(29, 43 - pf, 3.6, 3.2, "YZxx");
for (let k = 0; k < 3; k++) ellO(31 + k * 4, 46.5, 2.5 + pf * 0.3, 1.8, "VXpX");
// つや
sparkle(30 - pf, 29 - pf, 1, "W", "j");
dot(33, 32 - pf2, "W");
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
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return torso_model_16bit;
},
function(){
const lab_tripod_16bit = (() => {
  // 実験用三脚と金網
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const heat = bump(0.08, 0.92);
// 脚
for (const [x0, y0, x1, y1] of [[16, 36, 8, 59], [52, 36, 60, 59], [34, 39, 34, 60]]) {
  segO(x0, y0, x1, y1, 1.7, 1.9, "S");
  seg(x0 - 0.6, y0, x1 - 0.6, y1, 0.6, 0.6, "T");
}
// 三脚の輪
ellO(34, 34, 21, 6.5, "RSTS");
ell(34, 34, 18, 4.6, "R");
for (const sx of [-1, 1]) segO(34 + sx * 18, 34, 34 + sx * 22, 31, 1, 1, "T");
// 金網
const D = [[34, 15], [60, 27], [34, 39], [8, 27]];
polyO(D, "4");
poly(D, (lx, ly) => {
  const a = (Math.round(lx + ly) & 3) === 0, b = (Math.round(lx - ly) & 3) === 0;
  if (a || b) return ly > 27 ? "2" : "3";
  return ly < 27 ? "5" : "4";
});
seg(8, 27, 34, 39, 0.6, 0.6, "1");
seg(34, 39, 60, 27, 0.6, 0.6, "1");
seg(8, 27, 34, 15, 0.6, 0.6, "5");
seg(34, 15, 60, 27, 0.6, 0.6, "4");
// 中央の耐熱円
ellO(34, 27, 9, 4.6, "K");
const ramp = heat < 0.34 ? "OPQW" : heat < 0.68 ? "tuvW" : "VXpW";
ell(34, 27, 9, 4.6, ramp);
const hr = heat < 0.34 ? "N" : heat < 0.68 ? "X" : "V";
seg(27, 27, 41, 27, 0.4, 0.4, hr, "OPQWtuvXp");
if (heat > 0.5) {
  const gw = R(heat * 2);
  for (let k = 0; k < gw; k++) { glint(24 - k, 27, "X"); glint(44 + k, 27, "X"); }
}
sparkle(30, 25, 1, "W");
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
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return lab_tripod_16bit;
},
function(){
const litmus_paper_16bit = (() => {
  // リトマス試験紙
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const rise = bump(0.1, 0.9);
const ph = 20 * Math.min(1, rise * 1.15);
xf(0.14, 34, 34, 0, 0);
// しずく
// 紙
const top = 8, bot = 50;
const edge = bot - 1 - ph * 0.62;
rect(26, top - 1, 16, bot - top + 3, "K");
rect(27, top, 14, bot - top + 1, (lx, ly) => {
  const wavy = edge + Math.sin(lx * 1.7 + 1) * 1.6;
  const pinkZone = ly > wavy && rise > 0.02;
  if (pinkZone) {
    if (ly < wavy + 1.5) return "Y";
    return lx < 31 ? "Z" : lx < 38 ? "x" : "Y";
  }
  return lx < 29 ? "j" : lx < 37 ? "i" : "h";
});
// 紙の質感
for (let y = top + 3; y < bot - 3; y += 6) { dot(30, y, "j"); dot(36, y + 2, "g"); }
rect(27, top, 14, 1, "j");
rect(28, top + 1, 2, bot - top - 1, "j", "ihg");
rect(39, top, 2, bot - top + 1, "g", "ih");
// 角の欠け
dot(27, top, "K"); dot(40, top, "K");
xf(0, 0, 0, 0, 0);
// しずく
const dy = R(1.2 * bump(0.0, 1.0));
ellO(36.5, 55 + dy, 4.8, 4.2, "zwyy");
poly([[34.5, 50.5 + dy], [38, 50.5 + dy], [36.5, 46 + dy]], "w");
dot(34, 54 + dy, "W"); dot(34, 55 + dy, "W"); dot(35, 53 + dy, "W");
dot(39, 57 + dy, "z");
sparkle(41, 50, 1, "W", "y");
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
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return litmus_paper_16bit;
},
function(){
const bulb_circuit_16bit = (() => {
  // 豆電球の回路
  const S = 68;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#1b3a7a", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff",
    A: "#1f5a34", B: "#2f8a4a", C: "#4cb860", D: "#86e080", E: "#c8f5a8",
    F: "#5a2f14", H: "#8a4a22", I: "#b56d34", J: "#d99552", L: "#f0bf80",
    N: "#8e94b8", O: "#bcc2dc", P: "#e2e6f4", Q: "#f8f9fd",
    R: "#2e2a3a", S: "#4a4558", T: "#6e6985",
    U: "#b8401a", V: "#f27a22", X: "#ffa94a",
    Y: "#d94f8a", Z: "#ff8fb5",
    w: "#8fd8ff", y: "#d4f4ff", z: "#4fb0ee",
    "1": "#4d5a78", "2": "#7e8bb0", "3": "#aeb9d8", "4": "#d8e2f5", "5": "#f6faff"
    
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SH = null, SC = 1;

  function xf(a, ox, oy, tx, ty, sc) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SC = sc || 1;
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + (cx * CA - cy * SA) * SC, Y = OY + TY + (cx * SA + cy * CA) * SC;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SC, ly = OY + (-dx * SA + dy * CA) / SC;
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
    const X = Math.round(OX + TX + (dx * CA - dy * SA) * SC), Y = Math.round(OY + TY + (dx * SA + dy * CA) * SC);
    if (X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      let k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function ellO(cx, cy, rx, ry, ramp, over) {
    ell(cx, cy, rx + 1, ry + 1, "K", over);
    ell(cx, cy, rx, ry, ramp, over);
  }
  // 角丸の立体矩形（左上から光）。x,yから幅w,高さhのピクセル
  function rr(x, y, w, h, r, ramp, over) {
    const n = ramp.length, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const px = lx < x + r ? x + r - lx : lx > x1 - r ? lx - (x1 - r) : 0;
      const py = ly < y + r ? y + r - ly : ly > y1 - r ? ly - (y1 - r) : 0;
      if (px * px + py * py > (r + 0.5) * (r + 0.5)) return null;
      if (n === 1) return ramp;
      const u = (lx - x) / Math.max(1, w - 1), t = (ly - y) / Math.max(1, h - 1);
      let v = 0.62 - 0.28 * u - 0.34 * t;
      if (lx - x < 1.2 || ly - y < 1.2) v += 0.22;
      if (x1 - lx < 1.2 || y1 - ly < 1.2) v -= 0.22;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rrO(x, y, w, h, r, ramp, over) {
    rr(x - 1, y - 1, w + 2, h + 2, r + 1, "K", over);
    rr(x, y, w, h, r, ramp, over);
  }
  // 円柱風（横方向にグラデーション、左寄りが明るい）
  function hg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx) => {
      const u = (lx - x) / Math.max(1, w - 1);
      const v = 1 - Math.abs(u - 0.3) * 1.5;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function vg(x, y, w, h, ramp, over) {
    const n = ramp.length;
    rect(x, y, w, h, (lx, ly) => {
      const v = 1 - (ly - y) / Math.max(1, h - 1);
      const k = Math.floor(v * n * 0.999);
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
  function ln(x0, y0, x1, y1, c) { seg(x0, y0, x1, y1, 0.7, 0.7, c); }
  // 輪郭つきの太い線
  function segO(x0, y0, x1, y1, r0, r1, c) {
    seg(x0, y0, x1, y1, r0 + 1, r1 + 1, "K");
    seg(x0, y0, x1, y1, r0, r1, c);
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
  function polyO(p, c, over) {
    // 輪郭用に各辺を太らせて黒で下塗り
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      seg(p[i][0], p[i][1], q[0], q[1], 1.1, 1.1, "K");
    }
    poly(p, "K", over);
    poly(p, c, over);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : (c2 || c);
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
    }
  }
  // 時間ヘルパー
  let T = 0, F = 0;
  const TAU = Math.PI * 2;
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  function cs(k, p) { return Math.cos(TAU * (k * T + (p || 0))); }
  // 区間[a,b]（0〜1）で0→1→0となるなめらかな山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  // 区間[a,b]で0→1へ立ち上がる
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function R(v) { return Math.round(v); }
  function pt(x, y) {
    const dx = x - OX, dy = y - OY;
    return [OX + TX + (dx * CA - dy * SA) * SC, OY + TY + (dx * SA + dy * CA) * SC];
  }
  function remap(map, test) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, m = map[g[i]];
      if (m && test(x, y)) g[i] = m;
    }
  }
  function ringS(cx, cy, r, c, over) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      return Math.abs(d - r) < 0.75 ? c : null;
    }, over);
  }

  function scene() {

const lit = bump(0.1, 0.8);
const glow = lit > 0.25;
// 青い導線（下をぐるっと回る）
segO(59, 48, 59, 60, 1.1, 1.1, "g");
segO(59, 60, 10, 60, 1.1, 1.1, "g");
segO(10, 60, 10, 54, 1.1, 1.1, "g");
seg(59, 48, 59, 60, 0.4, 0.4, "i"); seg(57, 60, 12, 60, 0.4, 0.4, "i");
// 乾電池ホルダー
rrO(28, 40, 29, 15, 3, "RSTS");
rect(30, 42, 25, 11, "R");
// 電池
hg(31, 43, 18, 9, "abcde");
rect(31, 45, 18, 1, "W", "abcde");
rect(43, 43, 6, 9, "n");
rect(43, 43, 1, 9, "o");
rect(50, 45, 3, 5, "3"); rect(50, 45, 1, 5, "5");
rect(28, 46, 2, 3, "2");
rect(54, 46, 3, 3, "2");
// 赤い導線
segO(29, 47, 29, 58, 1.1, 1.1, "c");
segO(29, 58, 22, 58, 1.1, 1.1, "c");
segO(22, 58, 22, 53, 1.1, 1.1, "c");
seg(29, 47, 29, 57, 0.4, 0.4, "e");
// ソケット
rrO(6, 46, 20, 7, 2, "RSTS");
ellO(10, 51, 1.8, 1.8, "2"); ellO(22, 51, 1.8, 1.8, "2");
rrO(9, 37, 14, 10, 2, "1234");
for (let y = 39; y < 46; y += 2) rect(10, y, 12, 1, "1");
// 電球
rect(12, 30, 8, 8, "3");
rect(12, 30, 2, 8, "5");
const gl = glow ? "pXoW" : "wyPQ";
ellO(16, 20, 9, 10, gl);
if (glow) ell(16, 20, 6.5, 7.5, "XpuW");
else ell(11, 15, 2.5, 3, "W");
// 支え棒とフィラメント
seg(14, 30, 14, 25, 0.5, 0.5, "2"); seg(18, 30, 18, 25, 0.5, 0.5, "2");
const fc = glow ? "W" : "T";
seg(14, 25, 16, 22, 0.5, 0.5, fc); seg(16, 22, 18, 25, 0.5, 0.5, fc);
if (glow) {
  for (const [dx, dy] of [[-12, 0], [12, 0], [0, -13], [-9, -9], [9, -9]]) {
    const a = lit > 0.6 ? 1 : 0;
    glint(16 + dx, 20 + dy, "p");
    if (a) glint(16 + dx * 1.15, 20 + dy * 1.15, "X");
  }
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
    F = ((frame % N) + N) % N;
    T = F / N;
    scene();
    flush();
    return canvas;
  };
})();
return bulb_circuit_16bit;
}
]);
