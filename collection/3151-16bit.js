window.pixelBatch("3151-16bit",[
function(){
const diploma_tube_16bit = (() => {
  // 卒業証書筒
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#100e18","b":"#1b1926","c":"#2a2737","d":"#3c394e","e":"#58546f","o":"#e0a62c","p":"#fff0a0","n":"#9a6a16","r":"#7a1020","s":"#b81e30","t":"#e8454e","u":"#ff8a86"};
  function scene(f) {
    const t = f / N, L = Math.round(4 * bump(t, 0.12, 0.62));
    const speck = (x0, y0, x1, y1, seed) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const h = hash(x + seed, y * 3 + seed);
        if (h < 0.06) g[i] = "o"; else if (h < 0.085) g[i] = "p"; else if (h > 0.96) g[i] = "n";
      }
    };
    // 本体
    part(() => {
      box(25, 27, 43, 60, "abcde", "h", null, 3);
      speck(25, 27, 43, 60, 0);
      box(25, 54, 43, 60, "abc", "u", null, 3);
      rect(26, 58, 17, 1, "n", "abc");
    });
    // ふたの内側の赤い縁
    box(26, 21, 42, 27, "rstu", "u");
    rect(26, 26, 17, 1, "r");
    // ふた
    part(() => {
      box(22, 11 - L, 46, 26 - L, "abcde", "h", null, 3);
      speck(22, 11 - L, 46, 26 - L, 7);
      rect(23, 12 - L, 22, 1, "e", "abcd");
      box(22, 23 - L, 46, 26 - L, "ab", "v", null, 1);
      rect(22, 23 - L, 25, 1, "n");
    });
    if (L === 0) { rect(26, 26, 17, 1, "a"); }
    // きらめき
    const gs = Math.floor(t * 4) % 4, gp = bump((t * 4) % 1, 0, 1);
    const sp = [[28, 38], [39, 47], [30, 30], [38, 56]][gs];
    if (gp > 0.5) sparkle(sp[0], sp[1], 2, "p", "o");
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
return diploma_tube_16bit;
},
function(){
const school_desk_16bit = (() => {
  // 学習机
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#7a4a1e","b":"#a8702e","c":"#cc9444","d":"#e8b862","e":"#f8d88a","p":"#fff4c8","m":"#5e6672","n":"#8e98a6","o":"#c4ccd8","q":"#eef2f8","h":"#3a3f4a"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const woodTop = (lx, ly) => {
      let v = 0.55 + 0.25 * Math.sin(lx * 0.35 + ly * 1.1 + 2 * Math.sin(ly * 0.5)) + 0.08 * Math.sin(lx * 0.9);
      const pos = 6 + 64 * t, dl = lx + ly * 0.6 - pos;
      if (Math.abs(dl) < 3.5) v += 0.4 - Math.abs(dl) * 0.08;
      if (Math.abs(dl) < 1) return "p";
      v = v < 0 ? 0 : v > 0.99 ? 0.99 : v;
      return "abcde"[Math.floor(v * 5)];
    };
    // 奥の脚
    seg(19, 27, 19, 54, 1.3, 1.3, "n"); seg(58, 27, 58, 54, 1.3, 1.3, "m");
    // 物入れ棚
    part(() => {
      box(12, 42, 51, 51, "abc", "v");
      poly([[12, 42], [51, 42], [57, 37], [19, 37]], "d");
      rect(12, 50, 40, 1, "a");
    });
    // 手前の脚
    part(() => {
      seg(12, 34, 12, 62, 1.5, 1.5, (lx) => lx < 12 ? "o" : lx < 13 ? "n" : "m");
      seg(51, 34, 51, 62, 1.5, 1.5, (lx) => lx < 51 ? "o" : lx < 52 ? "n" : "m");
      rect(11, 58, 42, 2, "n");
    });
    rect(10, 62, 5, 1, "h"); rect(49, 62, 5, 1, "h");
    // 天板
    part(() => {
      poly([[7, 31], [55, 31], [63, 22], [15, 22]], woodTop);
      box(7, 31, 55, 34, "bca", "v");
      poly([[55, 31], [63, 22], [63, 25], [55, 34]], "a");
      rect(7, 31, 48, 1, "e");
    });
    // 荷物掛けフック
    const sw = 0.28 * Math.sin(ph);
    xf(sw, 57, 40, 0, 0);
    part(() => {
      seg(57, 40, 57, 46, 0.8, 0.8, "q");
      seg(57, 46, 60, 49, 0.8, 0.8, "q");
      ell(60, 49, 1.5, 1.5, "o");
    }, "h");
    xf(0, 0, 0, 0, 0);
    seg(55, 34, 57, 40, 1, 1, "n");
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
return school_desk_16bit;
},
function(){
const school_chair_16bit = (() => {
  // 学習椅子
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#8a5a26","b":"#b88040","c":"#dca458","d":"#f3c87a","e":"#fff0b4","m":"#5e6672","n":"#8e98a6","o":"#c4ccd8","h":"#3a3f4a"};
  function scene(f) {
    const t = f / N;
    const th = -0.085 * bump(t, 0.15, 0.7);
    xf(th, 14, 62, 0, 0);
    // 奥側の脚
    seg(27, 31, 27, 59, 1.3, 1.3, "n"); seg(53, 30, 53, 57, 1.3, 1.3, "m");
    seg(27, 52, 53, 50, 0.8, 0.8, "m");
    // 背もたれ
    part(() => {
      box(26, 9, 54, 27, "abcde", "h", null, 4);
      rect(29, 11, 22, 1, "e", "abcd");
      box(26, 22, 54, 27, "ab", "v", null, 3);
    });
    seg(31, 27, 31, 31, 1.2, 1.2, "n"); seg(49, 27, 49, 30, 1.2, 1.2, "m");
    // 手前の脚
    part(() => {
      seg(14, 39, 14, 62, 1.5, 1.5, (lx) => lx < 14 ? "o" : lx < 15 ? "n" : "m");
      seg(41, 39, 41, 62, 1.5, 1.5, (lx) => lx < 41 ? "o" : lx < 42 ? "n" : "m");
      seg(14, 51, 41, 51, 0.9, 0.9, "n");
    });
    rect(12, 62, 5, 1, "h"); rect(39, 62, 5, 1, "h");
    // 座面
    part(() => {
      poly([[8, 37], [43, 37], [56, 28], [22, 28]], (lx, ly) => {
        const v = 0.7 - (ly - 28) * 0.02 + 0.2 * Math.sin(lx * 0.4 + ly * 0.8);
        return "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
      });
      box(8, 37, 43, 40, "cba", "v", null, 1);
      poly([[43, 37], [56, 28], [56, 31], [43, 40]], "a");
      rect(9, 37, 33, 1, "e");
    });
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
return school_chair_16bit;
},
function(){
const teacher_lectern_16bit = (() => {
  // 教卓
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#3a2010","b":"#5e3818","c":"#7e4e24","d":"#9c6a34","e":"#bc8a4c","p":"#fff6e0","q":"#ffffff","s":"#2a1608"};
  function scene(f) {
    const t = f / N;
    // 本体の側板と脚
    part(() => {
      box(9, 26, 59, 63, "abcd", "h", null, 1);
      rect(9, 60, 51, 3, "s");
    });
    // 前板
    box(13, 30, 55, 59, "bcd", "v");
    // 上段パネル
    box(17, 33, 51, 42, "dc", "v"); rect(17, 33, 35, 1, "e"); rect(17, 42, 35, 1, "a");
    rect(17, 33, 1, 10, "a"); rect(51, 33, 1, 10, "e");
    // 奥の小さな収納棚
    box(17, 46, 51, 57, "sa", "v");
    rect(17, 51, 35, 1, "c"); rect(17, 52, 35, 1, "b");
    rect(17, 46, 35, 1, "s"); rect(17, 57, 35, 1, "e");
    rect(17, 46, 1, 12, "s");
    // 傾いた天板
    const shine = (lx, ly) => {
      let v = 0.62 + 0.2 * Math.sin(lx * 0.3 + ly * 0.4) - (ly - 14) * 0.012;
      const pos = -16 + 100 * t, dl = lx * 0.9 + ly * 1.4 - pos;
      if (Math.abs(dl) < 1.5) return "q";
      if (Math.abs(dl) < 4) return "p";
      if (Math.abs(dl) < 6.5) v += 0.2;
      return "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
    };
    part(() => {
      poly([[18, 11], [50, 11], [60, 26], [8, 26]], shine);
      box(8, 26, 60, 29, "dce", "v");
      rect(8, 26, 53, 1, "p");
      rect(8, 29, 53, 1, "a");
      rect(20, 12, 29, 1, "e", "abcd");
    });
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
return teacher_lectern_16bit;
},
function(){
const school_shoe_locker_16bit = (() => {
  // 下駄箱
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#6a4020","b":"#946030","c":"#bc8848","d":"#dcaa66","e":"#f4cc88","p":"#fff0c4","i":"#1e1410","j":"#33241a","k":"#4a3624","w":"#f6f8ff","x":"#c4cde0","y":"#8fa0c0","z":"#3a6ec8","y2":"#6ea4f0"};
  function scene(f) {
    const t = f / N;
    const xs = [10, 27, 44], ys = [9, 22, 35, 48];
    part(() => {
      box(6, 6, 61, 61, "abcd", "v");
    });
    const sh = Math.round(2 * bump(t, 0.2, 0.7));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = xs[c], y = ys[r];
      box(x, y, x + 13, y + 9, "kjii", "v");
      rect(x, y, 14, 1, "i"); rect(x, y, 1, 10, "i");
      rect(x + 13, y, 1, 10, "j");
      if (r === 2 && c === 1) {
        // 上履き一足
        const oy = sh;
        part(() => {
          ell(x + 6, y + 7 + oy, 6, 3, "xwww");
          ell(x + 9, y + 6 + oy, 4, 3, "xww");
          rect(x + 6, y + 4 + oy, 2, 4, "z");
        }, "j");
        rect(x + 3, y + 9 + oy, 8, 1, "x");
      }
    }
    // 仕切り板
    for (let r = 0; r < 4; r++) {
      const y = ys[r] + 10;
      box(6, y, 61, y + 2, "ecb", "v");
      rect(6, y, 56, 1, "p");
    }
    for (const x of [24, 41]) {
      box(x, 9, x + 2, 57, "dcb", "f"); rect(x, 9, 1, 49, "e");
    }
    rect(6, 6, 56, 1, "e"); rect(6, 7, 56, 1, "d");
    // 朝の光
    const gl = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    if (gp > 0.4) sparkle([9, 24, 42][gl], 7, 2, "p", "e");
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
return school_shoe_locker_16bit;
},
function(){
const eraser_cleaner_16bit = (() => {
  // 黒板消しクリーナー
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#8a94aa","b":"#b4bdd0","c":"#d8deea","d":"#eef2f8","e":"#ffffff","r":"#1c4fa8","s":"#2f78d8","t":"#5aa4f4","u":"#a4d4ff","m":"#2a2630","n":"#4a4654","o":"#6c6878","h":"#c8cfdc","y":"#ffd24a","z":"#e84a3a"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const jx = Math.round(0.7 * Math.sin(ph * 4));
    // 電源コード（巻き取り）
    part(() => {
      box(52, 36, 63, 61, "mno", "h", null, 5);
      for (let y = 40; y < 60; y += 4) rect(53, y, 10, 1, "m", "mno");
      rect(55, 37, 2, 22, "o", "mn");
      rect(60, 56, 3, 4, "n");
    });
    seg(57, 36, 50, 30, 0.8, 0.8, "m");
    // 本体
    part(() => {
      box(8, 26, 50, 58, "abcde", "f", null, 2);
      poly([[50, 26], [58, 18], [58, 50], [50, 58]], "a");
      poly([[8, 26], [50, 26], [58, 18], [16, 18]], (lx, ly) => ly < 21 ? "u" : ly < 24 ? "t" : "s");
      rect(9, 26, 40, 1, "r");
    });
    // 天面の吸引口
    poly([[19, 24], [43, 24], [49, 20], [25, 20]], "m");
    poly([[21, 23], [42, 23], [46, 21], [26, 21]], "n");
    for (let x = 22 + jx; x < 44; x += 2) { const q = x - 20; glint(x + 0, 23, "o"); }
    rect(15, 25, 2, 1, "r"); rect(46, 25, 2, 1, "r");
    // 前面
    ell(18, 40, 4, 4, "abcd"); ell(18, 40, 2, 2, "e");
    rect(28, 36, 16, 1, "b"); rect(28, 39, 16, 1, "b"); rect(28, 42, 16, 1, "b");
    rect(28, 36, 16, 1, "b");
    rect(28, 50, 16, 2, "a");
    rect(14, 52, 4, 3, "y"); rect(21, 52, 4, 3, "z");
    // 粉煙
    for (let k = 0; k < 4; k++) {
      const u = (t * 2 + k * 0.25) % 1;
      const x = 28 + k * 5 - Math.round(u * (k * 2 - 3)) + Math.round(1.5 * Math.sin(u * 6 + k));
      const y = 6 + Math.round(u * 13);
      const r = u < 0.2 ? 1 : u < 0.7 ? 2 : 1;
      if (u < 0.9) puff(x, y, r, "e");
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
return eraser_cleaner_16bit;
},
function(){
const school_speaker_16bit = (() => {
  // 校内放送スピーカー
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#b8a47a","b":"#d8c898","c":"#ecdcb0","d":"#f8ecc8","e":"#fffbe8","m":"#4a2a14","n":"#6e4220","o":"#92602e","p":"#b48444","q":"#cca060","x":"#8fd4f0","y":"#d4f4ff","z":"#6ab0d8","g":"#7a7e88","h":"#b4b8c4"};
  function scene(f) {
    const t = f / N;
    const pulse = bump(t, 0.0, 0.45) + bump(t, 0.5, 0.95);
    const jx = pulse > 0.3 ? ((f >> 1) & 1) : 0;
    // 壁掛け金具
    part(() => { box(26, 6, 42, 12, "ghg", "v", null, 1); });
    ell(34, 8, 1, 1, "m");
    // 本体
    xf(0, 0, 0, jx, 0);
    part(() => {
      box(12, 11, 56, 57, "abcde", "f", null, 4);
      rect(14, 12, 40, 1, "e", "abcd");
    });
    box(17, 16, 51, 52, "mn", "v", null, 2);
    for (let y = 17; y <= 51; y++) for (let x = 18; x <= 50; x++) {
      const i = y * S + x;
      if (!g[i]) continue;
      const w = (x + y) & 1, hl = (x - 18) / 32, sh = (y - 17) / 34;
      let k = w ? 2 : 1;
      if (hl < 0.25 && sh < 0.4) k += 1;
      if (hl > 0.8 || sh > 0.85) k -= 1;
      g[i] = "mnopq"[Math.max(0, Math.min(4, k))];
    }
    rect(17, 16, 35, 1, "m"); rect(17, 16, 1, 37, "m");
    for (const [x, y] of [[14, 14], [52, 14], [14, 54], [52, 54]]) { rect(x, y, 2, 2, "g"); rect(x, y, 1, 1, "h"); }
    xf(0, 0, 0, 0, 0);
    // 音の輪
    for (const off of [0, 0.5]) {
      const u = (t + off) % 1, r = 24 + Math.round(u * 5);
      const col = u < 0.65 ? "x" : "z";
      for (let a = -42; a <= 42; a += 1.2) {
        const ar = a * Math.PI / 180;
        if (u > 0.55 && (Math.round(a / 3.6) & 1)) continue;
        for (const sx of [1, -1]) {
          const px = Math.round(34 + sx * r * Math.cos(ar)), py = Math.round(34 + r * Math.sin(ar));
          if (u < 0.5 && Math.abs(a) < 12) glint(px, py, "y"); else glint(px, py, col);
          if (u < 0.5) glint(px + sx, py, col);
        }
      }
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
return school_speaker_16bit;
},
function(){
const school_gate_16bit = (() => {
  // 校門
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#6a2418","b":"#92382a","c":"#b8503c","d":"#d86e50","e":"#f09470","m":"#d8b8a0","n":"#8a8e98","o":"#b4b8c4","p":"#dcdfe8","q":"#f4f6fa","i":"#1a1c28","j":"#32364a","k":"#505670","s":"#2e6a34","t":"#46903e","u":"#6cb84e","v":"#a8dc78","w":"#e8d8b0","x":"#d4bf90","y":"#ffb8cc","z":"#ff8aac"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 奥の並木
    box(22, 14, 46, 58, "x", "v");
    box(22, 46, 46, 58, "xw", "u");
    for (const [cx, cy, r] of [[26, 28, 9], [40, 24, 10], [33, 36, 9], [44, 38, 7], [23, 40, 7]]) ell(cx, cy, r, r, "stuv");
    seg(26, 40, 26, 50, 1.2, 1.2, "a"); seg(41, 38, 41, 50, 1.2, 1.2, "a");
    // 鉄柵扉（開いた状態）
    for (const sx of [0, 1]) {
      const x0 = sx ? 38 : 21, x1 = sx ? 46 : 29;
      part(() => {
        box(x0, 26, x1, 28, "ijk", "v"); box(x0, 54, x1, 56, "ijk", "v");
        for (let x = x0 + 1; x <= x1; x += 3) { rect(x, 26, 1, 30, "k"); glint(x, 30, "k"); }
        rect(x0, 40, 10, 1, "j");
      }, "i");
      for (let x = x0 + 1; x <= x1; x += 3) rect(x, 24, 1, 2, "j");
    }
    // 門柱
    for (const sx of [0, 1]) {
      const x0 = sx ? 47 : 8;
      part(() => {
        box(x0, 16, x0 + 12, 60, "bcdc", "h");
        for (let y = 16; y < 60; y += 4) {
          rect(x0, y, 13, 1, "m", "bcd");
          const off = ((y >> 2) & 1) * 3;
          for (let x = x0 + off + 3; x < x0 + 13; x += 6) rect(x, y + 1, 1, 3, "m", "bcd");
        }
        rect(x0 + 10, 16, 3, 44, "a", "bcd");
        box(x0 - 2, 11, x0 + 14, 16, "pon", "v");
        rect(x0 - 2, 11, 17, 1, "q");
        poly([[x0 + 1, 11], [x0 + 6, 5], [x0 + 11, 11]], "o");
        box(x0 - 1, 58, x0 + 13, 61, "no", "v");
      });
    }
    // 花びら
    for (const [off, yy] of [[0, 0], [0.45, 10]]) {
      const u = (t + off) % 1;
      const x = 14 + Math.round(u * 40), y = 18 + yy + Math.round(u * 14 + 3 * Math.sin(u * 9));
      if (x > 28 && x < 40 || u > 0.2 && u < 0.85) {
        glint(x, y, "z"); glint(x + 1, y, "y"); glint(x, y + 1, "y"); glint(x + 1, y + 1, "z");
      }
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
return school_gate_16bit;
},
function(){
const school_gym_16bit = (() => {
  // 体育館
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#6a7280","b":"#8e97a6","c":"#b0b9c8","d":"#cfd6e2","e":"#eceff6","m":"#a4acbc","n":"#c8cfdc","o":"#e8ecf4","p":"#ffffff","s":"#2c5e92","t":"#4c8ac8","u":"#82bcec","v":"#bfe4ff","w":"#315a46","x":"#3e7a5e","y":"#5ea080","z":"#9a9fa8"};
  function scene(f) {
    const t = f / N;
    // 屋根（かまぼこ型）
    part(() => {
      shape(6, 10, 61, 31, (lx, ly) => {
        const nx = (lx - 33.5) / 27.5, ny = (ly - 31) / 21;
        if (ny > 0 || nx * nx + ny * ny > 1) return null;
        const v = 1 - (ly - 9) / 22 + (1 - Math.abs(nx)) * 0.2 - (nx > 0.4 ? 0.25 : 0);
        const k = Math.floor(Math.max(0, Math.min(0.99, v)) * 5);
        return "abcde"[k];
      });
    });
    for (let x = 10; x < 60; x += 5) {
      for (let y = 10; y < 30; y++) {
        const i = y * S + x;
        if (g[i] && g[i] !== "K") g[i] = (x > 38) ? "a" : "c";
      }
    }
    rect(9, 27, 50, 4, (lx, ly) => ly < 29 ? "z" : "b");
    // 外壁
    part(() => {
      box(8, 31, 59, 59, "mnop", "v");
      rect(8, 31, 52, 1, "b");
    });
    // 窓帯
    for (let i = 0; i < 5; i++) {
      const x0 = 11 + i * 9;
      box(x0, 34, x0 + 8, 41, "stuv", "v");
      const pos = -10 + 100 * t;
      for (let y = 34; y <= 41; y++) for (let x = x0; x <= x0 + 8; x++) {
        const dl = x + y * 1.0 - pos;
        if (Math.abs(dl) < 1.6) g[y * S + x] = "p";
        else if (Math.abs(dl) < 3.4) g[y * S + x] = "v";
      }
      rect(x0, 41, 9, 1, "s"); rect(x0 + 4, 34, 1, 8, "s");
    }
    rect(8, 43, 52, 1, "c");
    // 入口
    part(() => {
      box(26, 47, 41, 59, "wx", "v");
      rect(33, 47, 1, 12, "w");
      rect(28, 49, 4, 6, "y"); rect(35, 49, 4, 6, "y");
      box(23, 44, 44, 47, "bc", "v");
    });
    box(6, 59, 61, 62, "abc", "v");
    rect(6, 59, 56, 1, "d");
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
return school_gym_16bit;
},
function(){
const school_pool_16bit = (() => {
  // 学校のプール
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#1a62b8","b":"#2884d8","c":"#46a8f0","d":"#7cc8ff","e":"#c0eaff","p":"#ffffff","m":"#9ca4b0","n":"#c0c6d0","o":"#e0e4ea","q":"#f6f8fa","r":"#e0384a","w":"#ffffff","l":"#1a4a98"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const wl = (y) => 15 + (52 - y) * 0 - (y - 16) * 0.11, wr = (y) => 53 + (y - 16) * 0.11;
    // プールサイド
    part(() => {
      poly([[12, 10], [56, 10], [62, 55], [6, 55]], "o");
      box(6, 55, 62, 61, "nmm", "v");
    });
    rect(6, 55, 57, 1, "q");
    for (let k = 0; k < 7; k++) rect(8 + k * 9, 56, 1, 5, "m");
    // 水面
    poly([[16, 15], [52, 15], [57, 51], [11, 51]], (lx, ly) => {
      const v = (ly - 15) / 36;
      let k = 0.25 + v * 0.55 + 0.12 * Math.sin(lx * 0.55 + ly * 0.6 - ph) + 0.1 * Math.sin(lx * 0.3 - ly * 1.1 + ph);
      const c = Math.sin(lx * 0.9 + ph) + Math.sin(ly * 1.4 - ph * 1 + lx * 0.35);
      if (c > 1.62) return "e";
      return "abcd"[Math.max(0, Math.min(3, Math.floor(k * 4)))];
    });
    // 縁取り
    seg(16, 15, 52, 15, 0.6, 0.6, "q"); seg(16, 15, 11, 51, 0.6, 0.6, "n"); seg(52, 15, 57, 51, 0.6, 0.6, "n");
    // コースロープ
    for (let k = 1; k <= 3; k++) {
      for (let y = 17; y <= 50; y++) {
        const l = 16 - (y - 15) * 0.14, r = 52 + (y - 15) * 0.14;
        const x = Math.round(l + (r - l) * k / 4 + 1.3 * Math.sin(ph + y * 0.25 + k));
        const dy = Math.round(1.2 * Math.sin(ph + k * 1.7 + y * 0.1));
        const c = ((Math.floor((y + dy) / 3)) & 1) ? "r" : "w";
        glint(x, y, c); glint(x + 1, y, c === "r" ? "r" : "o");
        if (y % 3 === 0) glint(x - 1, y, "l"); 
      }
    }
    // 底の線
    for (let k = 1; k <= 3; k++) for (let y = 20; y <= 50; y += 3) {
      const l = 16 - (y - 15) * 0.14, r = 52 + (y - 15) * 0.14;
      glint(Math.round(l + (r - l) * (k - 0.5) / 4), y, "a");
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
return school_pool_16bit;
}
]);
