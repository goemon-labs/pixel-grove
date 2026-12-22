window.pixelBatch("3161-16bit",[
function(){
const school_rooftop_16bit = (() => {
  // 学校の屋上
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#2c7ad8","b":"#4a9af0","c":"#78baf8","d":"#a8d8ff","e":"#d4eeff","p":"#ffffff","q":"#e8f0fa","r":"#c4d4ea","s":"#9fb4d4","m":"#6a7488","n":"#8a94a8","o":"#aab4c4","h":"#c8d0dc","l":"#5a6478","v":"#7a8aa8","w":"#98a8c4"};
  function scene(f) {
    const t = f / N;
    const X0 = 5, X1 = 62, Y0 = 5, Y1 = 62;
    // 空
    box(X0, Y0, X1, Y1, "edcba", "v", null, 7);
    // 遠くの街
    const blds = [[6, 40, 8, 14], [13, 36, 7, 18], [21, 42, 9, 12], [31, 38, 7, 16], [39, 43, 8, 11], [48, 37, 8, 17], [57, 41, 6, 13]];
    for (const [x, y, w, h] of blds) {
      box(x, y, x + w, y + h, "wvw", "v");
      for (let yy = y + 2; yy < y + h - 1; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 3) if (hash(xx, yy) > 0.4) rect(xx, yy, 1, 2, "r");
    }
    // 入道雲
    const cloud = (cx, cy, k) => {
      const parts = [[0, 0, 13, 9], [-11, 5, 9, 7], [12, 5, 10, 7], [-3, -8, 9, 7], [6, -5, 8, 6], [0, 7, 17, 5]];
      for (const [dx, dy, rx, ry] of parts) ell(cx + dx, cy + dy, rx * k, ry * k, "srqpp");
    };
    for (const [bx, by, kk] of [[0, 28, 1.35], [34, 13, 0.6]]) {
      for (const sh of [-68, 0, 68]) cloud(Math.round(bx + 68 * t) + sh, by, kk);
    }
    // 屋上の床
    box(X0, 53, X1, Y1, "lmn", "v", null, 0);
    rect(X0, 53, 58, 1, "h");
    rect(X0, 58, 58, 1, "l");
    // 画面の外を消す
    const inside = (x, y) => {
      const qx = x < X0 + 7 ? X0 + 7 : x > X1 - 7 ? X1 - 7 : x;
      const qy = y < Y0 + 7 ? Y0 + 7 : y > Y1 - 7 ? Y1 - 7 : y;
      return (x - qx) * (x - qx) + (y - qy) * (y - qy) <= 49.3;
    };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (g[y * S + x] && !inside(x, y)) g[y * S + x] = "";
    // 金網フェンス
    const sweep = -20 + 120 * t;
    for (let y = 9; y <= 58; y++) for (let x = 8; x <= 59; x++) {
      const u = (x + y) % 11, w = ((x - y) % 11 + 11) % 11;
      if (u === 0 || w === 0) {
        const dl = x + y * 0.8 - sweep;
        let c = (u === 0 && w === 0) ? "h" : "l";
        if (Math.abs(dl) < 2.5) c = "p"; else if (Math.abs(dl) < 5) c = "o";
        g[y * S + x] = c;
      }
    }
    // 枠と支柱
    box(6, 6, 61, 9, "hon", "v");
    box(6, 58, 61, 61, "hon", "v");
    for (const x of [7, 33, 59]) box(x - 1, 6, x + 2, 61, "hon", "f");
    rect(6, 6, 56, 1, "p");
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
return school_rooftop_16bit;
},
function(){
const classroom_window_16bit = (() => {
  // 教室の窓辺
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#8a5a26","b":"#b88040","c":"#dca458","d":"#f3c87a","e":"#fff0b4","s":"#3a96e8","t":"#6ab4f4","u":"#a4d6ff","v":"#d4ecff","p":"#ffffff","q":"#eef4ff","r":"#cfdcf0","i":"#a8b8d8","j":"#8090b8","m":"#7a828e","n":"#b4bcc8"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 窓枠
    part(() => { box(8, 6, 59, 61, "abcd", "v", null, 3); });
    // 空
    box(13, 11, 54, 53, "vuts", "u");
    // 雲
    for (const [cx, cy, r] of [[24, 24, 5], [30, 22, 6], [37, 25, 5], [31, 27, 5], [46, 38, 4], [50, 37, 3]]) ell(cx, cy, r, r * 0.7, "rqpp");
    // ガラスの反射
    for (let k = 0; k < 3; k++) { seg(42 + k * 4, 13, 34 + k * 4, 21, 0.6, 0.6, "v"); }
    // 桟
    box(31, 11, 34, 53, "dce", "f"); box(13, 31, 54, 33, "dce", "v");
    rect(31, 11, 1, 43, "e"); rect(13, 31, 42, 1, "e");
    // カーテンレール
    box(10, 8, 57, 10, "nmn", "v");
    // カーテン
    const curtain = (side, amp, ph2) => {
      const x0 = side < 0 ? 12 : 55;
      part(() => {
        for (let y = 10; y <= 56; y++) {
          const u = (y - 10) / 46;
          const bulge = amp * Math.sin(Math.PI * Math.pow(u, 0.9)) * (0.35 + 0.65 * u);
          const wid = 4 + 4 * u * (1 - u * 0.3) + bulge;
          const xa = side < 0 ? x0 : Math.round(x0 - wid), xb = side < 0 ? Math.round(x0 + wid) : x0;
          for (let x = xa; x <= xb; x++) {
            const d = side < 0 ? x - x0 : x0 - x;
            const v = 0.5 + 0.5 * Math.sin(d * 1.15 + 1.8 * Math.sin(ph2 + y * 0.12));
            const edge = (wid - d) / wid;
            let k = Math.floor((0.35 + v * 0.65) * 5);
            if (edge < 0.18) k = Math.min(k, 2);
            g[y * S + x] = "ijqpp"[Math.max(0, Math.min(4, k))] === "j" ? "j" : "ijqpp"[Math.max(0, Math.min(4, k))];
          }
        }
      });
    };
    curtain(-1, 8 + 3.5 * Math.sin(ph), ph);
    curtain(1, 4.5 + 2 * Math.sin(ph + 2), ph + 2);
    // 窓台
    part(() => { box(6, 55, 61, 61, "edc", "v", null, 1); rect(6, 55, 56, 1, "p"); });
    // レールの輪
    for (let x = 15; x < 54; x += 7) { rect(x, 7, 2, 4, "m"); }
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
return classroom_window_16bit;
},
function(){
const student_bag_16bit = (() => {
  // 学生鞄
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#101c3c","b":"#1a2c5c","c":"#2a4486","d":"#3e62b0","e":"#6e92d8","m":"#5e6672","n":"#8a94a2","o":"#b4bcc8","q":"#dce2ea","i":"#1a2036","y":"#ffc82c","z":"#fff08a","k":"#b88410","j":"#9aa4b4"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 持ち手（後ろ）
    const handle = (cx, a) => {
      xf(a, cx, 30, 0, 0);
      part(() => {
        ell(cx, 19, 7, 13, "mno");
        ell(cx, 20, 4, 11, "_");
      });
      xf(0, 0, 0, 0, 0);
    };
    handle(19, 0.06 * Math.sin(ph));
    handle(38, 0.06 * Math.sin(ph + 0.8));
    // 本体
    part(() => {
      box(6, 29, 50, 58, "abcde", "v", null, 5);
    });
    box(6, 29, 50, 33, "bcd", "v", null, 4);
    rect(10, 32, 36, 1, "j");
    rect(10, 33, 36, 1, "i");
    // 前ポケット
    part(() => { box(11, 40, 45, 54, "abc", "v", null, 3); }, "i");
    rect(12, 41, 30, 1, "d");
    seg(14, 46, 42, 46, 0.5, 0.5, "n");
    rect(27, 45, 3, 3, "q"); rect(27, 45, 1, 1, "q");
    rect(9, 56, 38, 1, "a");
    // ファスナー引き手のチャーム
    const sw = 0.5 * Math.sin(ph);
    xf(sw, 49, 38, 0, 0);
    part(() => {
      seg(49, 38, 49, 46, 0.5, 0.5, "n");
      poly([[49, 44], [51, 48], [55, 48], [52, 51], [53, 55], [49, 52], [45, 55], [46, 51], [43, 48], [47, 48]], (lx, ly) => (lx < 49 && ly < 52) ? "z" : "y");
    }, "k");
    xf(0, 0, 0, 0, 0);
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
return student_bag_16bit;
},
function(){
const indoor_shoes_16bit = (() => {
  // 上履き
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#8a96b4","b":"#b4bfd6","c":"#d8e0ee","d":"#f0f4fa","e":"#ffffff","m":"#1c4aa8","n":"#2e72d8","o":"#5aa0f4","p":"#a8d0ff","s":"#98a4bc","t":"#c4ccdc"};
  function scene(f) {
    const t = f / N;
    const shoe = (ox, oy, ang) => {
      xf(ang, ox + 3, oy + 24, 0, 0);
      const P = (x, y) => [ox + x, oy + y];
      part(() => {
        // 本体
        poly([[1, 12], [3, 4], [11, 3], [15, 9], [22, 12], [31, 14], [38, 19], [41, 23], [41, 27], [1, 27]].map(p => P(p[0], p[1])), (lx, ly) => {
          const v = 1 - (ly - oy - 3) / 22;
          return v > 0.72 ? "e" : v > 0.45 ? "d" : v > 0.2 ? "c" : "b";
        });
        // 靴底
        box(ox, oy + 24, ox + 41, oy + 28, "tsa", "v", null, 1);
        // つま先ゴム
        ell(ox + 35, oy + 21, 8, 6.5, "bcdee");
        // 甲バンド
        poly([[16, 8], [23, 11], [23, 25], [17, 25]].map(p => P(p[0], p[1])), (lx, ly) => (lx - ox) < 18 ? "m" : (ly - oy) < 16 ? "o" : "n");
        // 履き口の縁
        seg(ox + 3, oy + 4, ox + 11, oy + 3, 0.8, 0.8, "a");
        seg(ox + 11, oy + 3, ox + 15, oy + 9, 0.8, 0.8, "a");
        // かかとの青いライン
        rect(ox + 1, oy + 18, 4, 5, "n");
      });
      for (let x = 24; x < 30; x += 2) dot(ox + x, oy + 15 + (x - 24) / 3, "s");
      xf(0, 0, 0, 0, 0);
    };
    shoe(17, 12, 0);
    const lift = -0.2 * bump(t, 0.15, 0.55);
    shoe(7, 34, lift);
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
return indoor_shoes_16bit;
},
function(){
const gakuran_uniform_16bit = (() => {
  // 学ラン
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#0a0a12","b":"#16161f","c":"#252532","d":"#3a3a4c","e":"#56566e","m":"#a47810","n":"#d8a424","o":"#ffd24a","p":"#fff2a0","w":"#f4f6fa","x":"#c8d0e0","y":"#8890a8"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const sw = Math.round(1.3 * Math.sin(ph));
    const arm = 0.05 * Math.sin(ph + 0.6);
    // 袖
    for (const sd of [-1, 1]) {
      const sx = sd < 0 ? 18 : 50;
      xf(sd * arm, sx, 18, 0, 0);
      part(() => {
        poly(sd < 0 ? [[18, 15], [13, 19], [10, 31], [9, 55], [16, 57], [18, 44], [21, 29]] : [[50, 15], [55, 19], [58, 31], [59, 55], [52, 57], [50, 44], [47, 29]],
          (lx, ly) => { const d = sd < 0 ? lx - 9 : 59 - lx; return d < 3 ? "e" : d < 6 ? "d" : d < 10 ? "c" : "b"; });
        rect(sd < 0 ? 9 : 51, 51, 8, 1, "a");
      });
      rect(sd < 0 ? 11 : 55, 53, 2, 2, "n");
      xf(0, 0, 0, 0, 0);
    }
    // 身頃
    part(() => {
      poly([[18, 14], [50, 14], [52, 36], [54 + sw, 60], [14 + sw, 60], [16, 36]], (lx, ly) => {
        const d = (lx - 18) / 32;
        return d < 0.12 ? "d" : d < 0.3 ? "c" : d < 0.8 ? "b" : "a";
      });
    });
    // 合わせ
    rect(33, 14, 2, 46, "a");
    rect(31, 14, 1, 46, "c", "b");
    // 肩のハイライト
    seg(20, 16, 29, 14, 1, 1, "d", "bc"); seg(48, 16, 39, 14, 1, 1, "c", "b");
    // 詰襟
    part(() => {
      poly([[24, 6], [44, 6], [47, 14], [21, 14]], (lx, ly) => ly < 8 ? "w" : (ly < 10 ? "x" : "c"));
    });
    rect(27, 6, 14, 1, "w");
    rect(30, 8, 8, 1, "x");
    rect(34, 8, 1, 6, "a"); rect(22, 13, 24, 1, "a");
    // 金ボタン
    for (let k = 0; k < 5; k++) {
      const by = 20 + k * 8;
      const on = bump((t * 1.25 + (4 - k) * 0 + (1 - k * 0.2) * 0) % 1, 0, 1);
      const act = bump(t, 0.05 + k * 0.15, 0.3 + k * 0.15);
      ell(33.5, by, 2.7, 2.7, act > 0.5 ? "mnopp" : "mnnop");
      dot(32, by - 1, "p");
      if (act > 0.7) sparkle(37, by - 3, 2, "p", "o");
    }
    // ポケット
    for (const sd of [-1, 1]) {
      const px = 33.5 + sd * 11;
      seg(px - 4, 50, px + 4, 50, 0.6, 0.6, "e");
      seg(px - 4, 51, px + 4, 51, 0.6, 0.6, "a");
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
return gakuran_uniform_16bit;
},
function(){
const gym_uniform_16bit = (() => {
  // 体操服
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#8a94b4","b":"#b4bfd8","c":"#d6def0","d":"#eef2fa","e":"#ffffff","m":"#0c1236","n":"#16225a","o":"#22368a","p":"#3a56b8","q":"#a8b4e0"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const sw = Math.round(1.2 * Math.sin(ph)), sw2 = Math.round(1.2 * Math.sin(ph + 1.3));
    const shine = -10 + 90 * t;
    const white = (lx, ly) => {
      const dl = lx + ly * 0.7 - shine;
      if (Math.abs(dl) < 2) return "e";
      const v = 0.5 + 0.3 * Math.sin(lx * 0.35 + 0.8) - (ly - 8) * 0.004 + 0.08 * Math.sin(ly * 0.5 + lx * 0.2);
      return "abcde"[Math.max(0, Math.min(4, Math.floor((v + 0.25) * 4.2)))];
    };
    // 半ズボン
    part(() => {
      poly([[18, 40], [50, 40], [52 + sw2, 58], [37 + sw2, 58], [34, 49], [31 + sw2, 58], [16 + sw2, 58]], (lx, ly) => {
        const d = Math.abs(lx - 34) / 17;
        return d < 0.25 ? "n" : d < 0.5 ? "o" : d < 0.85 ? "n" : "m";
      });
      box(18, 38, 50, 42, "pon", "v");
    });
    rect(31, 38, 6, 3, "m"); rect(33, 41, 2, 3, "q");
    seg(20, 43, 17 + sw2, 56, 0.6, 0.6, "q"); seg(48, 43, 51 + sw2, 56, 0.6, 0.6, "q");
    // シャツ
    part(() => {
      poly([[21, 9], [47, 9], [52, 13], [53, 38], [51 + sw, 40], [17 + sw, 40], [15, 38], [16, 13]], white);
    });
    // 袖
    for (const sd of [-1, 1]) {
      const bx = sd < 0 ? 16 : 52;
      part(() => {
        poly(sd < 0 ? [[17, 11], [10, 15], [7, 27], [15, 28], [18, 20]] : [[51, 11], [58, 15], [61, 27], [53, 28], [50, 20]], white);
        poly(sd < 0 ? [[7, 24], [15, 25], [15, 28], [7, 27]] : [[61, 24], [53, 25], [53, 28], [61, 27]], "n");
      });
      seg(sd < 0 ? 8 : 60, 22, sd < 0 ? 15 : 53, 23, 0.5, 0.5, "q");
    }
    // 衿
    part(() => {
      ell(34, 10, 11, 5, "n");
    });
    ell(34, 11, 8, 3.2, "b");
    ell(34, 10.5, 8, 2.4, "d");
    ell(34, 9.5, 6, 1.4, "c");
    seg(24, 13, 44, 13, 0.4, 0.4, "p");
    // 裾の縁
    rect(18 + sw, 38, 33, 1, "b");
    // 折り目
    seg(26, 20, 25 + sw / 2, 36, 0.4, 0.4, "b"); seg(42, 20, 43 + sw / 2, 36, 0.4, 0.4, "b");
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
return gym_uniform_16bit;
},
function(){
const red_white_cap_16bit = (() => {
  // 紅白帽
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#6e0e1c","b":"#a41428","c":"#d42438","d":"#f04456","e":"#ff8a90","m":"#98a0b8","n":"#c4cadc","o":"#e4e8f4","p":"#f8faff","q":"#ffffff","s":"#6a7290"};
  function scene(f) {
    const t = f / N;
    const u = t < 0.1 ? 0 : t > 0.82 ? 1 : (t - 0.1) / 0.72;
    const s = u * u * (3 - 2 * u);
    const sy = Math.cos(s * Math.PI * 2);
    const lift = Math.round(10 * Math.sin(Math.PI * s));
    const cy = 34 - lift;
    const sgn = sy >= 0 ? 1 : -1;
    const ay = Math.max(0.12, Math.abs(sy));
    const front = sy >= 0;
    const R = front ? "abcde" : "mnopq";
    const Rb = front ? "abc" : "msn";
    const Y = (y) => Math.round(cy + (y - cy) * sy);
    // あごゴム
    const ey = Math.round(8 + 14 * (1 - Math.abs(sy) * 0.3));
    for (const sd of [-1, 1]) {
      seg(34 + sd * 22, Y(cy + 8), 34 + sd * 18, Y(cy + 8) + 12 * sgn, 0.6, 0.6, "p");
    }
    // 帽子本体（ドーム）
    part(() => {
      shape(11, cy - 26, 57, cy + 26, (lx, ly) => {
        const nx = (lx - 34) / 22, ny = ((ly - cy) * sgn) / (19 * ay);
        const yy = ny;
        if (yy > 0.12 || yy < -1) return null;
        const d = nx * nx + yy * yy;
        if (d > 1) return null;
        const v = -0.5 * nx - 0.45 * yy + 0.55 * Math.sqrt(Math.max(0, 1 - d)) - 0.05;
        const k = Math.floor((v + 0.05) * 5);
        return R[Math.max(0, Math.min(4, k))];
      });
      // つば
      shape(12, cy - 8, 58, cy + 24, (lx, ly) => {
        const nx = (lx - 38) / 21, ny = ((ly - cy) * sgn - 5 * ay) / (7 * ay + 2);
        if (nx * nx + ny * ny > 1) return null;
        const v = 0.6 - 0.35 * ny - 0.25 * nx;
        return Rb[Math.max(0, Math.min(2, Math.floor(v * 3)))];
      });
    });
    // ドームの継ぎ目
    for (const bx of [-9, 0, 9]) {
      for (let k = 0; k <= 10; k++) {
        const w = k / 10;
        const px = Math.round(34 + bx * (1 - w * 0.15) * (0.4 + w * 0.6) * (bx === 0 ? 0 : 1) + (bx === 0 ? 0 : 0));
        const py = Y(cy - 18 + w * 18 * 1.0);
        if (bx === 0) continue;
        const gi = py * S + px;
        if (g[gi] && g[gi] !== "K") g[gi] = front ? "a" : "m";
      }
    }
    // 頂点のボタン
    ell(34, Y(cy - 19), 2, 2 * ay, front ? "cde" : "nop");
    // 内側の見えるリム
    if (front) { seg(14, Y(cy), 54, Y(cy), 0.6, 0.6, "a"); }
    else { ell(34, Y(cy), 20, 4 * ay, "opq"); seg(13, Y(cy), 55, Y(cy), 0.6, 0.6, "b"); }
    if (Math.abs(sy) > 0.5) sparkle(24, Y(cy - 12), 2, "q", front ? "e" : "p");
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
return red_white_cap_16bit;
},
function(){
const school_teacher_16bit = (() => {
  // 学校の先生
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#101a48","b":"#1c2c6c","c":"#2c448e","d":"#4468b8","e":"#6e92dc","h":"#4a2e18","i":"#6a4426","j":"#8e6236","k":"#b88650","s":"#e6a888","t":"#f6c8a8","u":"#ffe0c8","x":"#ff9a8a","w":"#f6f8ff","y":"#c8d0e4","z":"#e8c070","g":"#6a6e7e","l":"#9aa0b0","r":"#3a68c8","q":"#a8d0ff","v":"#b8803a","n":"#7a4a1a","o":"#d4a050","m":"#2a2a3a","f":"#3c3c4c"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const br = Math.round(0.8 * Math.sin(ph));
    const tap = bump(t, 0.1, 0.28) + bump(t, 0.34, 0.52);
    const ang = 0.16 * tap;
    const blink = (t > 0.72 && t < 0.76);
    // 脚
    part(() => { box(25, 53, 43, 62, "mf", "f"); });
    rect(34, 55, 1, 7, "m");
    ell(29, 62, 5, 2, "mf"); ell(39, 62, 5, 2, "mf");
    // 左腕
    part(() => {
      poly([[22, 33], [17, 36], [14, 51], [20, 53], [24, 42]], (lx) => lx < 17 ? "d" : "c");
      ell(17, 54, 3, 3, "stu");
    });
    // 身体
    part(() => {
      box(21, 31, 47, 54 + br, "abcd", "f", null, 3);
    });
    poly([[29, 31], [39, 31], [34, 43]], "w");
    poly([[29, 31], [31, 31], [34, 38]], "y");
    rect(33, 33, 3, 8, "r"); rect(33, 33, 1, 8, "q");
    seg(29, 32, 34, 43, 0.7, 0.7, "b"); seg(39, 32, 34, 43, 0.7, 0.7, "b");
    rect(34, 43, 1, 10, "a");
    ell(33, 46, 0.9, 0.9, "z");
    // 指示棒を持つ右腕
    xf(ang, 51, 40, 0, 0);
    part(() => { seg(48, 40, 61, 23, 0.9, 0.7, (lx, ly, x, y, tt) => tt < 0.5 ? "o" : "v"); });
    xf(0, 0, 0, 0, 0);
    part(() => {
      poly([[46, 33], [52, 36], [55, 46], [50, 49], [44, 41]], (lx) => lx < 49 ? "d" : "c");
      ell(52, 45, 3, 3, "stu");
    });
    xf(ang, 51, 40, 0, 0);
    ell(52, 40, 2.6, 2.6, "stu");
    seg(51, 38, 54, 41, 1, 1, "s");
    xf(0, 0, 0, 0, 0);
    // 首
    part(() => { box(30, 27, 38, 33, "tus", "f"); });
    // 頭
    part(() => {
      ell(34, 19, 14, 13, "stuuu");
      ell(21, 22, 2, 3, "s"); ell(47, 22, 2, 3, "s");
    });
    // 髪
    part(() => {
      poly([[20, 21], [19, 14], [24, 7], [34, 5], [45, 7], [49, 14], [48, 21], [45, 15], [38, 12], [30, 11], [24, 14]], (lx, ly) => ly < 9 ? "j" : ly < 13 ? "i" : "h");
    }, "K");
    ell(30, 9, 5, 2, "j");
    seg(26, 8, 36, 6, 0.8, 0.8, "k");
    // 顔
    for (const ex of [28, 40]) {
      if (blink) { seg(ex - 3, 22, ex + 3, 22, 0.5, 0.5, "h"); }
      else {
        ell(ex, 22, 3.2, 3.4, "w");
        ell(ex + 0.5, 22.5, 1.8, 2.2, "h");
        dot(ex - 0.5, 21, "w");
      }
    }
    // 眼鏡
    for (const ex of [28, 40]) {
      for (let a = 0; a < 24; a++) {
        const aa = a * Math.PI / 12;
        dot(Math.round(ex + 4.8 * Math.cos(aa)), Math.round(22 + 4.8 * Math.sin(aa)), "m");
      }
    }
    seg(33, 22, 35, 22, 0.5, 0.5, "m");
    ell(23, 22, 0.6, 0.6, "m");
    const gl = bump(t, 0.55, 0.7);
    if (gl > 0.4) { dot(26, 19, "w"); dot(25, 20, "w"); dot(38, 19, "w"); dot(37, 20, "w"); }
    ell(24, 27, 2.3, 1.4, "x"); ell(44, 27, 2.3, 1.4, "x");
    // 口（笑顔）
    seg(30, 29, 32, 31, 0.5, 0.5, "n"); seg(32, 31, 36, 31, 0.5, 0.5, "n"); seg(36, 31, 38, 29, 0.5, 0.5, "n");
    seg(30, 29, 38, 29, 0.4, 0.4, "x");
    dot(34, 26, "s");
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
return school_teacher_16bit;
},
function(){
const kyushoku_tray_16bit = (() => {
  // 給食のトレイ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#6a7284","b":"#9aa2b4","c":"#c4cad8","d":"#e4e8f2","e":"#ffffff","m":"#7a4410","n":"#a86a1c","o":"#d49436","p":"#f4c25a","q":"#ffe8a0","w":"#e8ecf6","x":"#cdd4e4","y":"#fff8e8","z":"#fff0c8","r":"#e87a20","t":"#58b04a","i":"#3a6ec8","j":"#78a8f0","k":"#f6f8ff","l":"#b8c4e0","s":"#f4f6fc"};
  function scene(f) {
    const t = f / N;
    // トレイ
    part(() => {
      poly([[12, 34], [56, 34], [61, 54], [7, 54]], (lx, ly) => (ly < 36 || lx < 8 + (ly - 34) * -0.3 && false) ? "d" : "c");
      box(7, 54, 61, 59, "cba", "v", null, 1);
    });
    poly([[16, 37], [52, 37], [56, 51], [12, 51]], (lx, ly) => {
      const v = 1 - (ly - 37) / 14 + (lx < 30 ? 0.12 : 0) - (lx > 50 ? 0.08 : 0);
      return "bccdc"[Math.max(0, Math.min(4, Math.floor(v * 4)))];
    });
    seg(16, 37, 52, 37, 0.5, 0.5, "a"); seg(16, 37, 12, 51, 0.5, 0.5, "a");
    rect(7, 54, 55, 1, "e");
    // 牛乳パック
    part(() => {
      box(47, 28, 58, 46, "ksl", "f");
      poly([[47, 28], [58, 28], [56, 22], [49, 22]], "w");
      rect(50, 19, 5, 3, "s");
      box(47, 34, 58, 41, "ijj", "v");
      ell(52, 37, 2, 2, "k");
    });
    rect(47, 28, 12, 1, "l");
    // コッペパン
    part(() => {
      ell(21, 42, 12, 7.5, "mnopq");
      seg(13, 41, 29, 38, 0.6, 0.6, "n", "mnopq");
    });
    seg(12, 42, 30, 40, 0.5, 0.5, "q", "nopq");
    // シチューの器
    part(() => {
      shape(31, 38, 52, 54, (lx, ly) => {
        const nx = (lx - 41.5) / 11, ny = (ly - 41) / 12;
        if (ly < 41 || nx * nx + ny * ny > 1) return null;
        const v = 0.8 - nx * 0.4 - (ly - 41) * 0.04;
        return "bcdee"[Math.max(0, Math.min(4, Math.floor(v * 4.2)))];
      });
      ell(41.5, 41, 11, 4, "dkkk");
    });
    ell(41.5, 41.5, 9, 3, "zyyy");
    for (const [x, y, c] of [[38, 41, "r"], [44, 42, "t"], [41, 40, "r"], [46, 41, "t"], [37, 43, "t"]]) dot(x, y, c);
    seg(44, 42, 45, 42, 0.4, 0.4, "r");
    // 湯気
    for (const k of [0, 1, 2]) {
      const u = (t + k / 3) % 1;
      const x = 38 + k * 4 + Math.round(2 * Math.sin(u * 6.28 + k * 2));
      const y = 36 - Math.round(u * 21);
      const r = u < 0.2 ? 1 : u < 0.6 ? 2 : u < 0.85 ? 2 : 1;
      if (u < 0.92) puff(x, y, r, u < 0.6 ? "e" : "w");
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
return kyushoku_tray_16bit;
},
function(){
const agepan_bread_16bit = (() => {
  // きなこ揚げパン
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {"K":"#251728","W":"#ffffff","a":"#6a3a10","b":"#94581c","c":"#bc7e2c","d":"#dca448","e":"#f4c870","p":"#fff0b4","q":"#ffffff","m":"#4a2808","n":"#e8c288","o":"#f8dcA8"};
  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const sq = Math.sin(ph);
    const by = Math.round(-1.5 * (0.5 + 0.5 * sq));
    const rx = 28 + 0.8 * sq, ry = 12.5 - 0.7 * sq;
    xf(-0.32, 34, 34, 0, by);
    part(() => {
      ell(34, 34, rx, ry, "abcdee");
      // きなこのまぶし
      shape(6, 20, 62, 48, (lx, ly) => {
        const nx = (lx - 34) / rx, ny = (ly - 34) / ry;
        if (nx * nx + ny * ny >= 1) return null;
        const h = hash(Math.round(lx * 1.3), Math.round(ly * 1.3));
        if (h < 0.1) return "p";
        if (h < 0.2) return "e";
        if (h > 0.9) return "b";
        return null;
      });
    });
    // 切れ目
    seg(10, 33, 58, 29, 0.9, 0.9, (lx, ly, x, y, tt) => "bm"[(tt * 20 | 0) % 2 === 0 ? 0 : 0], "abcdee");
    seg(11, 31, 56, 27, 0.5, 0.5, "d", "abcdee");
    // 底の影
    ell(34, 41, 24, 3, "bbb", "abcdee");
    xf(0, 0, 0, 0, 0);
    // きなこのきらめき
    const gs = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    const sp = [[22, 30], [38, 24], [48, 38]][gs];
    if (gp > 0.3) sparkle(sp[0], sp[1] + by, gp > 0.7 ? 2 : 1, "q", "p");
    // こぼれたきなこ
    for (const [x, y] of [[10, 56], [14, 58], [52, 57], [57, 55], [30, 59]]) glint(x, y, "n");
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
return agepan_bread_16bit;
}
]);
