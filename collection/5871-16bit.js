window.pixelBatch("5871-16bit",[
function(){
const coati_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'q': '#4a2416', 'r': '#73401f', 's': '#a5652f', 't': '#cc8d4b', 'u': '#ebbd7c', 'z': '#cdb694', 'T': '#e09a70', 'Z': '#efe0bc', '5': '#262838', '6': '#3b3e58', '2': '#8b93ad', 'Y': '#fff8e4', 'W': '#ffffff' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const sniff = Math.round(1.5 * Math.sin(ph * 4));
  const nod = Math.round(1.2 * Math.sin(ph * 2));
  const wag = Math.sin(ph * 2);
  // しま尾
  const p0 = [20, 40], p1 = [3, 36], p2 = [8 + wag * 2, 16], p3 = [18 + wag * 9, 9 + Math.abs(wag) * 2];
  const bez = t => {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
  };
  part(() => {
    for (let k = 0; k <= 56; k++) {
      const t = k / 56;
      const [x, y] = bez(t);
      const stripe = Math.floor(t * 9) % 2;
      const r = 4.8 - t * 1.2;
      ell(x, y, r, r, stripe ? 'qqr' : 'sttu');
    }
  });
  // 奥の脚
  part(() => { seg(29, 46, 31, 56, 3.4, 2.6, 'q'); seg(44, 46, 44, 56, 3.2, 2.4, 'q'); ell(33, 57, 4, 2.2, 'q'); ell(46, 57, 4, 2.2, 'q'); });
  // 胴
  part(() => {
    ell(31, 42, 16, 11, 'rsstt');
    ell(40, 43, 10, 10, 'rsstt');
    ell(32, 48, 11, 4, 'tu', 'rst');
  });
  // 手前の脚
  part(() => { seg(22, 45, 20, 56, 4.6, 2.8, 's'); ell(22, 57.5, 4.6, 2.6, 'qr'); });
  part(() => { seg(39, 47, 39, 56, 3.8, 2.6, 's'); ell(41, 57.5, 4.6, 2.6, 'qr'); });
  for (const x of [23, 25, 42, 44]) dot(x, 59, 'z');
  // 頭
  const hy = 39 + nod;
  part(() => { ell(41, hy - 9, 3.2, 3.6, 'qr'); dot(41, hy - 9, 'T'); });
  part(() => {
    ell(46, hy, 9.5, 9, 'rsstt');
  });
  part(() => {
    seg(49, hy + 2, 57, hy + 9 + sniff, 5.2, 2.6, 't');
    seg(57, hy + 9 + sniff, 61, hy + 8 + sniff, 2.4, 1.8, 't');
    line(50, hy - 1, 58, hy + 6 + sniff, 'u');
    seg(48, hy + 6, 57, hy + 11 + sniff, 2.2, 1.2, 'Z');
  });
  part(() => { ell(61.5, hy + 8 + sniff, 2.2, 2.4, '56'); dot(61, hy + 7 + sniff, '2'); });
  part(() => { ell(38, hy - 7, 3.4, 4, 'qrs'); ell(38, hy - 6.5, 1.4, 2, 'T'); });
  ell(49, hy - 2, 3.8, 3.4, 'q');
  if (f % 24 === 11 || f % 24 === 12) rect(48, hy - 2, 3, 1, 'Y');
  else { rect(48, hy - 3, 3, 3, 'K'); dot(48, hy - 3, 'W'); }
  rect(47, hy - 6, 5, 1, 'Z'); rect(47, hy + 2, 4, 1, 'Z');
  // 地面の匂い
  if (f % 12 < 8) {
    const s = f % 12;
    for (const [dx, dy] of [[0, 0], [-6, 2]]) {
      const x = 58 + dx - s * 0.5, y = 58 + dy - s * 0.6;
      glint(x, y, 'z'); glint(x + 1, y - 1, 'z'); glint(x + 3, y + 1, 's');
    }
  }
};

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill('');
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 0, CR = S - 1;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = (tx || 0) + OFF; TY = (ty || 0) + OFF;
  }
  function clipX(l, r) { CL = l + OFF; CR = r + OFF; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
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
  function dot(x, y, c, over) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X < CL || Y < 0 || X > CR || Y >= S) return;
    const i = Y * S + X;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === 'function' ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = Math.max(x + r - lx, lx - (x1 - r), 0), dy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return typeof c === 'function' ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 円柱状の陰影（ramp は暗→明）
  function cyl(x, y, w, h, ramp, r, over) {
    const light = [0.5, 0.85, 1, 0.75, 0.55, 0.5, 0.3, 0.05];
    rrect(x, y, w, h, r || 0, lx => {
      const t = Math.max(0, Math.min(0.999, (lx - x + 0.5) / w));
      return ramp[Math.round(light[Math.floor(t * light.length)] * (ramp.length - 1))];
    }, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === 'function' ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, over);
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
      return inside ? (typeof c === 'function' ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 別の層に描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill('');
    fn();
    const top = g;
    g = base;
    const k = ol || 'K';
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = k;
      }
    }
  }
  // 明るい色への置き換え（光の帯など）
  function remap(table, test) {
    for (let i = 0; i < g.length; i++) {
      if (g[i] && table[g[i]] && test(i % S - OFF, ((i / S) | 0) - OFF)) g[i] = table[g[i]];
    }
  }
  // 輪郭の外に置くきらめき
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const img = ctx.createImageData(S, S);
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = 'K';
        if (c) {
          const p = rgb[c], o = i * 4;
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
    g.fill('');
    post.length = 0;
    xf();
    CL = 0; CR = S - 1;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return coati_16bit;
},
function(){
const suction_tentacle_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'P': '#3d1a52', 'Q': '#6e2c7e', 'R': '#a2439c', 'X': '#d46ab8', 'x': '#ff9a9a', 'y': '#ffc4cc', 'Y': '#fff8e4', 'W': '#ffffff', 'N': '#7cbcf6', 'O': '#cbe8ff', 'L': '#2a55b0' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const curl = 1 + 0.16 * Math.sin(ph);
  const sway = 0.14 * Math.sin(ph * 2);
  const L = 92, n = 92;
  const pts = [];
  let x = 17, y = 57;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const a = -1.5 + sway * s + 1.5 * s * curl + 6.2 * s * s * s * curl;
    pts.push({ x, y, a, s, r: 9 * (1 - s) + 1.6 });
    x += Math.cos(a) * L / n * 0.98;
    y += Math.sin(a) * L / n * 0.98;
  }
  part(() => { ell(18, 58, 13, 4.6, 'PQR'); });
  part(() => {
    for (const p of pts) ell(p.x, p.y, p.r, p.r, 'Q');
    for (const p of pts) if ((p.s * n) % 2 < 1) ell(p.x - 0.6, p.y - 0.8, p.r * 0.78, p.r * 0.78, 'R', 'QRXx');
    for (const p of pts) if ((p.s * n) % 2 < 1) ell(p.x - p.r * 0.34, p.y - p.r * 0.42, p.r * 0.3, p.r * 0.3, 'X', 'RX');
  }, 'P');
  for (let k = 0, i = 7; i <= n - 2; k++, i += Math.round(pts[i].r * 0.9) + 2) {
    const p = pts[i];
    const pop = Math.max(0, Math.sin(ph * 3 - k * 0.7));
    const r = Math.max(1.2, p.r * 0.4) + (pop > 0.75 ? 0.8 : 0);
    const off = p.r * 0.6 + (pop > 0.75 ? 1 : 0);
    const sx = p.x - Math.sin(p.a) * off, sy = p.y + Math.cos(p.a) * off;
    part(() => {
      ell(sx, sy, r, r, 'yYW');
      if (r > 2) ell(sx, sy, r * 0.4, r * 0.4, 'x');
    }, 'Q');
  }
  // あぶく
  for (const [bx, by, o] of [[55, 56, 0], [9, 26, 16], [59, 40, 32]]) {
    const t = ((f + o) % 24) / 24;
    const yy = by - t * 14, xx = bx + Math.sin(t * TAU) * 2;
    part(() => { ell(xx, yy, 2.4, 2.4, 'N'); dot(Math.round(xx), Math.round(yy), 'O'); dot(Math.round(xx) - 1, Math.round(yy) - 1, 'W'); }, 'L');
  }
};

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill('');
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 0, CR = S - 1;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = (tx || 0) + OFF; TY = (ty || 0) + OFF;
  }
  function clipX(l, r) { CL = l + OFF; CR = r + OFF; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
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
  function dot(x, y, c, over) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X < CL || Y < 0 || X > CR || Y >= S) return;
    const i = Y * S + X;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === 'function' ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = Math.max(x + r - lx, lx - (x1 - r), 0), dy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return typeof c === 'function' ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 円柱状の陰影（ramp は暗→明）
  function cyl(x, y, w, h, ramp, r, over) {
    const light = [0.5, 0.85, 1, 0.75, 0.55, 0.5, 0.3, 0.05];
    rrect(x, y, w, h, r || 0, lx => {
      const t = Math.max(0, Math.min(0.999, (lx - x + 0.5) / w));
      return ramp[Math.round(light[Math.floor(t * light.length)] * (ramp.length - 1))];
    }, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === 'function' ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, over);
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
      return inside ? (typeof c === 'function' ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 別の層に描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill('');
    fn();
    const top = g;
    g = base;
    const k = ol || 'K';
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = k;
      }
    }
  }
  // 明るい色への置き換え（光の帯など）
  function remap(table, test) {
    for (let i = 0; i < g.length; i++) {
      if (g[i] && table[g[i]] && test(i % S - OFF, ((i / S) | 0) - OFF)) g[i] = table[g[i]];
    }
  }
  // 輪郭の外に置くきらめき
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const img = ctx.createImageData(S, S);
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = 'K';
        if (c) {
          const p = rgb[c], o = i * 4;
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
    g.fill('');
    post.length = 0;
    xf();
    CL = 0; CR = S - 1;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return suction_tentacle_16bit;
},
function(){
const sack_race_16bit = (() => {
  const S = 74;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'C': '#3aa34a', 'D': '#74cc55', 'B': '#23703c', 'A': '#16442e', 'c': '#d02432', 'd': '#ec3d3c', 'W': '#ffffff', 't': '#cc8d4b', 'u': '#ebbd7c', 's': '#a5652f', 'r': '#73401f', 'M': '#3f86e0', 'N': '#7cbcf6', 'Y': '#fff8e4', 'S': '#b4664a', 'T': '#e09a70', 'U': '#f8c29a', 'V': '#ffe0c0', 'q': '#4a2416', 'x': '#ff9a9a', 'a': '#6e0f1e', 'z': '#cdb694', 'Z': '#efe0bc', '2': '#8b93ad' };

  const scene = function (f) {
  const t = (f % 12) / 12;
  const air = Math.sin(t * Math.PI);
  const hop = Math.round(6 * air);
  const land = f % 12 === 0 || f % 12 === 1 || f % 12 === 11;
  const squash = land ? 3 : 0;
  // 地面と流れる目印
  part(() => { rect(5, 59, 58, 3, 'C'); rect(5, 59, 58, 1, 'D'); for (let k = 0; k < 5; k++) rect(5 + ((k * 12 - f) % 56 + 56) % 56, 61, 4, 1, 'B'); });
  if (hop > 3) part(() => ell(35, 59, 12 - hop * 0.4, 1.6, 'A'));
  xf(0.07 + 0.08 * Math.cos(t * TAU), 34, 55, 0, -hop + squash);
  const top = 33;
  // 胴
  part(() => { rrect(27, 27, 16, 12, 4, 'c'); rect(29, 29, 4, 8, 'd'); rect(27, 32, 16, 2, 'W'); });
  // 麻袋
  part(() => {
    const w = squash ? 2 : 0;
    poly([[23, top + 2], [46, top + 2], [48 + w, 45], [47 + w, 56 - squash], [40, 57 - squash], [35, 54 - squash], [30, 57 - squash], [22 - w, 56 - squash], [21 - w, 45]], 't');
    poly([[23, top + 2], [30, top + 2], [28, 55 - squash], [22 - w, 55 - squash], [21 - w, 45]], 'u');
    poly([[41, top + 2], [46, top + 2], [48 + w, 45], [47 + w, 55 - squash], [41, 55 - squash]], 's');
    for (let y = top + 6; y < 54 - squash; y += 4) for (let x = 23; x < 47; x += 4) dot(x + ((y >> 2) % 2) * 2, y, 's', 'tu');
    ell(27, 56 - squash, 5, 3, 'stu'); ell(43, 56 - squash, 5, 3, 'rst');
    if (squash) {
      line(24, 47, 31, 49, 'r'); line(31, 49, 37, 46, 'r'); line(37, 46, 46, 49, 'r');
      line(25, 51, 32, 53, 'r'); line(39, 52, 45, 50, 'r');
    } else {
      line(33, 46, 32, 53, 's'); line(38, 44, 40, 52, 's');
    }
  });
  part(() => { rect(32, 42, 8, 7, 'M'); rect(33, 43, 2, 2, 'N'); dot(31, 43, 'Y'); dot(31, 47, 'Y'); dot(40, 43, 'Y'); dot(40, 47, 'Y'); });
  part(() => { seg(22, top + 2, 47, top + 2, 2.2, 2.2, 'u'); for (let x = 24; x < 46; x += 4) dot(x, top + 2, 's'); });
  // 頭
  const flop = Math.round(2 * Math.cos(t * TAU));
  part(() => { ell(36, 18, 11.5, 11, 'STUUV'); });
  part(() => {
    ell(34, 12, 12.5, 7.5, 'qqrrs');
    poly([[22, 12], [28, 12], [26, 24 + flop], [22, 21 + flop]], 'r');
    poly([[30, 14], [34, 19], [36, 14], [41, 18], [43, 13]], 'r');
  });
  part(() => { rect(24, 12, 23, 2, 'M'); rect(24, 12, 23, 1, 'N'); });
  part(() => { seg(24, 13, 17, 12 + flop, 1.4, 1.8, 'M'); });
  for (const x of [35, 43]) {
    if (land) { line(x - 1, 20, x + 1, 21, 'K'); line(x + 1, 21, x - 1, 22, 'K'); }
    else { rect(x, 19, 2, 4, 'K'); dot(x, 19, 'W'); }
  }
  rect(32, 23, 3, 2, 'x'); rect(45, 23, 2, 2, 'x');
  part(() => { rrect(38, 24, 5, land ? 2 : 4, 1, 'a'); if (!land) rect(39, 26, 3, 1, 'x'); });
  // 袋を握る腕
  part(() => { seg(29, 31, 25, 34, 2.8, 2.4, 'd'); ell(25, 35, 2.8, 2.6, 'TUV'); });
  part(() => { seg(41, 31, 46, 34, 2.8, 2.4, 'c'); ell(46, 35, 2.8, 2.6, 'TUV'); });
  xf();
  // 土煙
  if (f % 12 < 5) {
    const s = f % 12;
    for (const [bx, by, d] of [[18, 56, -1], [14, 58, -1], [50, 56, 1], [54, 58, 1]]) {
      part(() => ell(bx + d * s * 1.2, by - s * 0.8, 3.6 - s * 0.55, 3 - s * 0.45, 'zZY'), 'r');
    }
  }
  if (hop > 4) for (let k = 0; k < 3; k++) part(() => rect(7, 26 + k * 9, 8 - k, 1, 'W'), '2');
};

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill('');
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 0, CR = S - 1;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = (tx || 0) + OFF; TY = (ty || 0) + OFF;
  }
  function clipX(l, r) { CL = l + OFF; CR = r + OFF; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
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
  function dot(x, y, c, over) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X < CL || Y < 0 || X > CR || Y >= S) return;
    const i = Y * S + X;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === 'function' ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = Math.max(x + r - lx, lx - (x1 - r), 0), dy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return typeof c === 'function' ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 円柱状の陰影（ramp は暗→明）
  function cyl(x, y, w, h, ramp, r, over) {
    const light = [0.5, 0.85, 1, 0.75, 0.55, 0.5, 0.3, 0.05];
    rrect(x, y, w, h, r || 0, lx => {
      const t = Math.max(0, Math.min(0.999, (lx - x + 0.5) / w));
      return ramp[Math.round(light[Math.floor(t * light.length)] * (ramp.length - 1))];
    }, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === 'function' ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, over);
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
      return inside ? (typeof c === 'function' ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 別の層に描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill('');
    fn();
    const top = g;
    g = base;
    const k = ol || 'K';
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = k;
      }
    }
  }
  // 明るい色への置き換え（光の帯など）
  function remap(table, test) {
    for (let i = 0; i < g.length; i++) {
      if (g[i] && table[g[i]] && test(i % S - OFF, ((i / S) | 0) - OFF)) g[i] = table[g[i]];
    }
  }
  // 輪郭の外に置くきらめき
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const img = ctx.createImageData(S, S);
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = 'K';
        if (c) {
          const p = rgb[c], o = i * 4;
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
    g.fill('');
    post.length = 0;
    xf();
    CL = 0; CR = S - 1;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sack_race_16bit;
},
function(){
const sofa_bed_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 's': '#a5652f', 'C': '#3aa34a', 'D': '#74cc55', 'B': '#23703c', 'A': '#16442e', 'E': '#b9ec7a', 'o': '#ffcb3d', 'p': '#fff09a', 'n': '#cf8d1e', 'Y': '#fff8e4', 'Z': '#efe0bc', 'W': '#ffffff', 'N': '#7cbcf6', 'L': '#2a55b0', '2': '#8b93ad', '3': '#bcc4d8' };

  const scene = function (f) {
  let p;
  if (f < 10) p = 0;
  else if (f < 18) p = (f - 9) / 8;
  else if (f < 37) p = 1;
  else if (f < 45) p = 1 - (f - 36) / 8;
  else p = 0;
  // 脚
  part(() => { for (const x of [10, 54]) poly([[x, 55], [x + 5, 55], [x + 4, 61], [x + 1, 61]], 's'); });
  // 背もたれ（起きた状態から奥へ倒れる）
  const top = Math.round(12 + 19 * p);
  const inset = Math.round(3 * p);
  part(() => {
    if (p < 0.55) {
      rrect(10 + inset, top, 48 - inset * 2, 44 - top, 6, 'C');
      rrect(12 + inset, top + 2, 44 - inset * 2, 5, 2, 'D');
      rect(33, top + 3, 2, 40 - top, 'B');
      for (const x of [21, 46]) { dot(x, top + 11, 'A'); dot(x, top + 10, 'E'); }
    } else {
      poly([[11 + inset, top], [57 - inset, top], [60, 42], [8, 42]], 'D');
      line(34, top, 34, 42, 'B');
      rect(13 + inset, top, 42 - inset * 2, 1, 'E');
    }
  });
  // 座面と前面
  part(() => {
    poly([[9, 40], [59, 40], [62, 48], [6, 48]], 'D');
    rect(9, 40, 51, 1, 'E');
    line(34, 40, 34, 47, 'B');
  });
  part(() => {
    rrect(6, 47, 57, 10, 3, 'C');
    rect(8, 48, 53, 1, 'E');
    rect(6, 54, 57, 3, 'B');
    line(34, 49, 34, 55, 'B');
  });
  // 起きた状態の肘掛け
  if (p < 0.55) {
    const h = Math.round(34 + 14 * p);
    for (const x of [4, 55]) {
      part(() => { rrect(x, h, 10, 57 - h, 4, 'C'); rrect(x + 1, h + 1, 8, 4, 2, 'D'); rect(x + 7, h + 6, 2, 49 - h, 'B'); });
    }
    part(() => { poly([[15, 31 + Math.round(8 * p)], [27, 29 + Math.round(8 * p)], [29, 41], [16, 43]], 'o'); line(17, 33 + Math.round(8 * p), 25, 32 + Math.round(8 * p), 'p'); dot(22, 37, 'n'); dot(23, 38, 'n'); });
  }
  // ぽんと現れる枕
  if (f >= 20 && f < 37) {
    const k = f - 20;
    const s = k < 2 ? 0.6 : k < 4 ? 1.18 : k > 14 ? 0.7 : 1;
    const lift = k < 4 ? 4 - k : 0;
    part(() => {
      rrect(Math.round(21 - 9 * s), Math.round(35 - lift - 5 * s), Math.round(18 * s), Math.round(10 * s), 3, 'Y');
      rect(Math.round(21 - 6 * s), Math.round(38 - lift), Math.round(12 * s), 2, 'Z');
      rect(Math.round(21 - 6 * s), Math.round(32 - lift), Math.round(8 * s), 1, 'W');
    });
    if (k < 6) { sparkle(9, 27, k < 3 ? 2 : 1, 'o', 'W'); sparkle(34, 25, k < 3 ? 2 : 1, 'o', 'W'); }
    if (k > 4) {
      for (let j = 0; j < 2; j++) {
        const zx = 44 + j * 8, zy = 20 - j * 6 - ((f >> 2) % 3);
        part(() => { rect(zx, zy, 5, 1, 'N'); line(zx + 4, zy, zx, zy + 4, 'N'); rect(zx, zy + 4, 5, 1, 'N'); }, 'L');
      }
    }
  }
  if (p > 0 && p < 1) {
    for (const x of [6, 60]) { glint(x, top, '2'); glint(x, top - 2, '3'); glint(x + (x < 34 ? 2 : -2), top - 4, '3'); }
  }
};

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill('');
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 0, CR = S - 1;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = (tx || 0) + OFF; TY = (ty || 0) + OFF;
  }
  function clipX(l, r) { CL = l + OFF; CR = r + OFF; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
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
  function dot(x, y, c, over) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X < CL || Y < 0 || X > CR || Y >= S) return;
    const i = Y * S + X;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === 'function' ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = Math.max(x + r - lx, lx - (x1 - r), 0), dy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return typeof c === 'function' ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 円柱状の陰影（ramp は暗→明）
  function cyl(x, y, w, h, ramp, r, over) {
    const light = [0.5, 0.85, 1, 0.75, 0.55, 0.5, 0.3, 0.05];
    rrect(x, y, w, h, r || 0, lx => {
      const t = Math.max(0, Math.min(0.999, (lx - x + 0.5) / w));
      return ramp[Math.round(light[Math.floor(t * light.length)] * (ramp.length - 1))];
    }, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === 'function' ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, over);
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
      return inside ? (typeof c === 'function' ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 別の層に描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill('');
    fn();
    const top = g;
    g = base;
    const k = ol || 'K';
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = k;
      }
    }
  }
  // 明るい色への置き換え（光の帯など）
  function remap(table, test) {
    for (let i = 0; i < g.length; i++) {
      if (g[i] && table[g[i]] && test(i % S - OFF, ((i / S) | 0) - OFF)) g[i] = table[g[i]];
    }
  }
  // 輪郭の外に置くきらめき
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const img = ctx.createImageData(S, S);
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = 'K';
        if (c) {
          const p = rgb[c], o = i * 4;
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
    g.fill('');
    post.length = 0;
    xf();
    CL = 0; CR = S - 1;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sofa_bed_16bit;
},
function(){
const brown_sugar_milk_16bit = (() => {
  const S = 70;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'R': '#a2439c', 'X': '#d46ab8', 'P': '#3d1a52', 'W': '#ffffff', 'O': '#cbe8ff', 's': '#a5652f', 'q': '#4a2416', 'r': '#73401f', 't': '#cc8d4b', 'z': '#cdb694', 'Z': '#efe0bc', 'Y': '#fff8e4', '5': '#262838', '6': '#3b3e58', '2': '#8b93ad', '4': '#e2e8f4', 'N': '#7cbcf6', 'L': '#2a55b0', 'o': '#ffcb3d' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const slide = f * 0.5;
  // ストロー
  part(() => {
    seg(45, 6, 37, 24, 3.2, 3.2, 'R');
    seg(44, 6, 36, 24, 1, 1, 'X');
    ell(45, 6, 2.8, 1.8, 'P');
  });
  // カップと中身
  part(() => {
    poly([[15, 17], [53, 17], [47, 60], [44, 62], [24, 62], [21, 60]], (x, y) => {
      if (y < 22) return x < 22 ? 'W' : 'O';
      const u = (x - 34) / (19 - (y - 17) * 0.14);
      const edge = u < -0.7 ? 0 : u > 0.68 ? 2 : 1;
      // 黒蜜の虎じま
      const wob = y - slide + 4.5 * Math.sin(x * 0.34 + 1) + 2 * Math.sin(x * 0.9);
      const band = ((wob % 12) + 12) % 12;
      const fade = (y - 22) / 34;
      const drip = Math.sin(x * 1.05) > 0.55 && ((y - slide * 1.5 + x * 2.3) % 18 + 18) % 18 < 10;
      if ((band < 5.2 - fade * 3 || (drip && y < 46)) && y < 52) {
        return edge === 0 ? 's' : edge === 2 ? 'q' : band < 1.6 ? 's' : 'r';
      }
      if (band < 7 - fade * 3 && y < 50) return 't';
      return edge === 0 ? 'W' : edge === 2 ? 'z' : y > 50 ? 'Z' : 'Y';
    });
  });
  // 黒い粒
  const pearls = [[25, 57], [31, 58], [37, 57], [43, 57], [28, 52], [35, 52], [41, 52], [23, 51], [32, 47], [45, 49]];
  pearls.forEach(([x, y], k) => {
    const dy = Math.round(Math.sin(ph * 2 + k * 1.7) * (k > 6 ? 1.5 : 0.7));
    part(() => { ell(x, y + dy, 3, 3, '556'); dot(x - 1, y - 1 + dy, '2'); }, 'q');
  });
  // 容器の反射とふち
  line(19, 24, 24, 56, 'W'); line(20, 24, 25, 52, 'W');
  line(48, 26, 45, 46, '4');
  part(() => { rrect(13, 14, 43, 5, 2, '4'); rect(15, 14, 39, 1, 'W'); rect(14, 18, 41, 1, '2'); });
  part(() => { rrect(19, 11, 31, 4, 2, 'O'); rect(21, 11, 20, 1, 'W'); });
  part(() => {
    seg(43, 9, 40, 14, 3.2, 3.2, 'R');
    seg(42, 9, 39, 14, 1, 1, 'X');
  });
  // しずく
  for (const [x, o] of [[11, 0], [57, 24]]) {
    const t = (f + o) % 48;
    if (t < 30) {
      const y = 22 + t;
      part(() => { ell(x, y, 2, 2.4, 'ON'); dot(x, y - 3, 'N'); }, 'L');
    }
  }
  if (f % 24 < 6) sparkle(16, 9, f % 24 < 3 ? 2 : 1, 'o', 'W');
};

  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill('');
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 0, CR = S - 1;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = (tx || 0) + OFF; TY = (ty || 0) + OFF;
  }
  function clipX(l, r) { CL = l + OFF; CR = r + OFF; }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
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
  function dot(x, y, c, over) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X < CL || Y < 0 || X > CR || Y >= S) return;
    const i = Y * S + X;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === 'function' ? c : () => c, over);
  }
  // 角丸の四角
  function rrect(x, y, w, h, r, c, over) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, px, py) => {
      const dx = Math.max(x + r - lx, lx - (x1 - r), 0), dy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return typeof c === 'function' ? c(lx, ly, px, py) : c;
    }, over);
  }
  // 円柱状の陰影（ramp は暗→明）
  function cyl(x, y, w, h, ramp, r, over) {
    const light = [0.5, 0.85, 1, 0.75, 0.55, 0.5, 0.3, 0.05];
    rrect(x, y, w, h, r || 0, lx => {
      const t = Math.max(0, Math.min(0.999, (lx - x + 0.5) / w));
      return ramp[Math.round(light[Math.floor(t * light.length)] * (ramp.length - 1))];
    }, over);
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変わる線
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === 'function' ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, over);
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
      return inside ? (typeof c === 'function' ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  // 別の層に描き、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill('');
    fn();
    const top = g;
    g = base;
    const k = ol || 'K';
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = k;
      }
    }
  }
  // 明るい色への置き換え（光の帯など）
  function remap(table, test) {
    for (let i = 0; i < g.length; i++) {
      if (g[i] && table[g[i]] && test(i % S - OFF, ((i / S) | 0) - OFF)) g[i] = table[g[i]];
    }
  }
  // 輪郭の外に置くきらめき
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const img = ctx.createImageData(S, S);
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = 'K';
        if (c) {
          const p = rgb[c], o = i * 4;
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
    g.fill('');
    post.length = 0;
    xf();
    CL = 0; CR = S - 1;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return brown_sugar_milk_16bit;
},
function(){
const fortune_ball_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(frame) {
    const f = (frame + 32) % N;
    const dx = f < 12 ? [0, 2, 0, -2][f % 4] : 0;
    const cx = 34 + dx, cy = 34;
    ell(cx, cy, 26, 26, "UUVVXXM");
    ell(cx - 13, cy - 15, 5, 3.5, "M");
    ell(cx - 14, cy - 16, 2.5, 1.5, "O");
    dot(cx - 15, cy - 17, "W"); dot(cx - 14, cy - 17, "W");
    part(() => {
      ell(cx, cy + 1, 16, 16, "LMNOP");
      ell(cx, cy + 1, 13.5, 13.5, "K");
      ell(cx, cy + 1, 12.5, 12.5, (x, y, d) => d > 0.7 ? "A" : y < cy - 3 ? "C" : "B");
    });
    const rise = f < 12 ? 0 : f < 42 ? ease(f, 14, 28) : 1 - ease(f, 42, 47);
    if (rise > 0.05) {
      const s = 3 + 7 * rise, ty = cy + 5 - 3 * rise + (f > 28 && f < 42 ? Math.round(Math.sin(f * 0.6)) : 0);
      const hi = rise > 0.7;
      part(() => {
        poly([[cx - s, ty - s * 0.55], [cx + s + 1, ty - s * 0.55], [cx + 0.5, ty + s * 0.95]], (x, y) => !hi ? "C" : x < cx - y + ty ? "E" : "D");
      });
      if (hi) {
        spark(cx, ty - 1, 2, "p");
        dot(cx - 1, ty - 2, "o"); dot(cx + 1, ty - 2, "o"); dot(cx - 1, ty, "o"); dot(cx + 1, ty, "o");
      }
    }
    if (f < 22) {
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9 + f * 0.55, r = 3 + (k % 4) * 2.4;
        const bx = cx + Math.cos(a) * r, by = cy + 1 + Math.sin(a) * r;
        dot(bx, by, "E"); if (k % 2) { dot(bx + 1, by, "D"); dot(bx, by + 1, "D"); }
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const by = cy + 10 - ((f + k * 9) % 20);
        dot(cx - 8 + k * 8, by, "D");
      }
    }
    if (f >= 29 && f < 40) {
      spark(cx + 19, cy - 17, f % 4 < 2 ? 4 : 2, "p");
      spark(cx - 20, cy + 14, f % 4 < 2 ? 2 : 3, "p");
    }
    line(cx - 10, cy + 22, cx + 4, cy + 24, "M");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fortune_ball_16bit;
},
function(){
const arm_wrestling_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    let lean;
    if (f < 30) lean = Math.round(3 * Math.sin(f * TAU / 15)) + (f % 2 ? 1 : 0);
    else if (f < 42) lean = Math.round(11 * ease(f, 30, 35));
    else lean = Math.round(11 * (1 - ease(f, 42, 47)));
    const hx = 34 + lean, hy = 22 + Math.round(Math.abs(lean) * 0.55);
    part(() => {
      poly([[16, 44], [52, 44], [56, 52], [52, 63], [16, 63], [12, 52]], (x, y) => {
        const u = (x - 34) / (22 - Math.abs(y - 53) * 0.3);
        if ((x + 1000) % 7 === 0) return "f";
        return u < -0.55 ? "j" : u < -0.1 ? "i" : u < 0.45 ? "h" : "g";
      });
      for (const y of [48, 58]) {
        rect(13, y, 43, 3, (x, yy) => yy === y ? (x < 28 ? "O" : "N") : "M");
        for (let x = 17; x < 54; x += 9) px(x, y + 1, "P");
      }
    });
    part(() => { ell(34, 44, 19, 4.5, "j"); ell(34, 44, 13, 2.5, "i"); ell(34, 44, 6, 1.2, "j"); });
    part(() => {
      seg(8, 32, 15, 41, 5, 6, "bcde");
      seg(17, 42, hx - 4, hy + 4, 6.5, 4.5, "yzzlk");
    });
    part(() => {
      seg(60, 32, 53, 41, 5, 6, "ABCD");
      seg(51, 42, hx + 4, hy + 4, 6.5, 4.5, "yyzzl");
    });
    part(() => { seg(7, 31, 10, 34, 5.5, 5.5, "bde"); });
    part(() => { seg(61, 31, 58, 34, 5.5, 5.5, "BCD"); });
    part(() => {
      ell(hx, hy, 9, 8, "yzzlk");
    });
    part(() => {
      for (let k = 0; k < 4; k++) seg(hx - 7, hy - 5 + k * 3.4, hx - 1, hy - 5 + k * 3.4, 1.6, 1.6, "zlk");
    });
    part(() => { seg(hx + 6, hy - 6, hx - 1, hy - 8, 2.4, 2, "yzl"); });
    line(21, 38, 24, 33, "y");
    line(47, 38, 44, 33, "y");
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 5) % 14;
      if (t < 9) {
        for (const s of [-1, 1]) {
          const x = hx + s * (11 + t * 1.1), y = hy - 5 - k * 3 + t * t * 0.12;
          dot(x, y, "E"); dot(x, y + 1, "D"); dot(x - s, y - 1, "E");
        }
      }
    }
    if (f >= 34 && f < 40) {
      spark(hx + 9, hy + 12, 3, "o");
      spark(hx - 12, hy - 8, 2, "o");
    } else if (f < 30 && f % 6 < 3) {
      line(hx - 3, hy - 14, hx - 4, hy - 17, "o");
      line(hx + 3, hy - 14, hx + 4, hy - 17, "o");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return arm_wrestling_16bit;
},
function(){
const napkin_ring_16bit = (() => {
  const S = 68, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const slide = f < 6 ? 0 : f < 24 ? ease(f, 6, 24) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const open = f < 18 ? 0 : f < 30 ? ease(f, 18, 30) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const flut = Math.round(Math.sin(f * TAU / 12));
    const ry = Math.round(31 + 6 * slide);
    const top = 19 + Math.round(7 * open), bot = 9 + Math.round(9 * open);
    part(() => {
      const pts = [[28, ry], [40, ry]];
      for (let k = 6; k >= 0; k--) {
        pts.push([34 + (k - 3) / 3 * top, 5 + Math.abs(k - 3) * 2 + (k % 2 ? 4 : 0) - (k % 2 ? 0 : flut) + Math.round(2 * (1 - open))]);
      }
      poly(pts, (x, y) => {
        const a = Math.floor((x - 34) / Math.max(1, ry - y) * 4.2 + 20);
        const stripe = y < 15 + Math.abs(x - 34) * 0.4 && y > 12 + Math.abs(x - 34) * 0.4;
        if (stripe) return a % 2 ? "o" : "p";
        return ["d", "b", "e", "c"][a % 4];
      });
    });
    part(() => {
      poly([[28, ry], [40, ry], [34 + bot, 59 + flut], [34 + bot * 0.5, 55], [34, 62], [34 - bot * 0.5, 55], [34 - bot, 59 - flut]], (x, y) => {
        const a = Math.floor((x - 34) / Math.max(4, y - ry) * 5 + 20);
        if (y > 50 && y < 53) return a % 2 ? "o" : "p";
        return ["c", "e", "b", "d"][a % 4];
      });
    });
    part(() => {
      rect(22, ry - 6, 25, 12, (x, y) => {
        const u = (x - 22) / 24;
        return u < 0.1 ? "N" : u < 0.3 ? "P" : u < 0.42 ? "W" : u < 0.65 ? "O" : u < 0.85 ? "N" : "M";
      });
      ell(34, ry + 6, 12, 3, "MNOP");
    });
    part(() => { ell(34, ry - 6, 12, 3.5, "OPW"); });
    ell(34, ry - 6, 9, 2, "c");
    line(28, ry - 5, 40, ry - 5, "b");
    line(23, ry - 3, 45, ry - 3, "M");
    line(23, ry + 5, 45, ry + 5, "M");
    for (const fx of [27, 34, 41]) {
      for (const [ox, oy] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) {
        ell(fx + ox, ry + 1 + oy, 1, 1, "M");
        px(fx + ox, ry + oy, "P");
      }
      px(fx, ry + 1, "o");
    }
    const sh = (f * 2) % 48;
    if (sh < 22) { dot(24 + sh, ry - 4, "W"); dot(24 + sh, ry - 2, "W"); dot(23 + sh, ry - 1, "W"); }
    if (f >= 29 && f < 37) { spark(52, ry - 9, 3, "p"); spark(13, ry + 5, 2, "p"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return napkin_ring_16bit;
},
function(){
const smoke_signal_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const flick = [0, 1, 2, 1][Math.floor(f / 2) % 4];
    for (const [x, y, rx] of [[20, 53, 5], [29, 50, 5], [39, 50, 5], [48, 53, 5]]) {
      part(() => { ell(x, y, rx, 4, "LMNO"); });
    }
    part(() => {
      seg(23, 58, 44, 51, 2.8, 2.8, "fghi");
      seg(25, 51, 45, 58, 2.8, 2.8, "fghi");
    });
    part(() => {
      poly([[25, 55], [24, 48], [28, 50], [30, 41 - flick], [34, 47], [37, 38 + flick], [40, 47], [44, 44 - flick], [43, 55]], "d");
      poly([[28, 55], [28, 50], [31, 51], [33, 44 + flick], [37, 50], [39, 46], [41, 55]], "r");
      poly([[30, 55], [32, 49 + flick], [34, 52], [36, 47 - flick], [39, 55]], "o");
      ell(34, 54, 3, 3, "p");
    });
    for (const [x, y, rx] of [[15, 58, 6], [25, 61, 6], [36, 62, 6], [46, 61, 6], [54, 57, 5]]) {
      part(() => { ell(x, y - 1, rx, 3.6, "LMNOP"); });
    }
    for (let k = 2; k >= 0; k--) {
      const age = (f + 40 - k * 16) % N;
      const y = 39 - age * 0.7;
      const r = 3 + Math.min(age, 30) * 0.14 - Math.max(0, age - 40) * 0.5;
      const x = 34 + Math.max(0, age - 12) * 0.45 + Math.sin(age * 0.3) * 1.2;
      part(() => {
        ell(x - r * 0.7, y + 1, r * 0.75, r * 0.7, "stuv");
        ell(x + r * 0.8, y + 1, r * 0.7, r * 0.65, "stuv");
        ell(x, y - 1, r, r * 0.9, "stuvW");
      });
    }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 7) % 16;
      dot(28 + k * 4 + Math.sin(t * 0.7 + k) * 2, 42 - t * 0.8, t < 8 ? "o" : "r");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return smoke_signal_16bit;
},
function(){
const pancake_ice_16bit = (() => {
  const S = 76, O = (S - 68) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#a99bb0", t: "#d5cbd2", u: "#efe7dd", v: "#fffaf2", W: "#ffffff",
    f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492",
    A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    F: "#17462f", G: "#256e3a", H: "#3f9c45", I: "#74c84c", T: "#bdea78",
    L: "#3a3f55", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5",
    Q: "#3c2058", R: "#6a3a94", Y: "#9c62c4", Z: "#cfa0ee",
    q: "#c2501c", r: "#f07a24", w: "#ffa53c",
    y: "#a8583c", z: "#d4875a", l: "#f0b480", k: "#ffd6a8", x: "#ff9a9a"
  };
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(-O, Math.floor(x0)), xb = Math.min(S - 1 - O, Math.ceil(x1));
    const ya = Math.max(-O, Math.floor(y0)), yb = Math.min(S - 1 - O, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + O) * S + x + O] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y, d);
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      if (typeof c === "function") return c(x, y, t);
      if (c.length === 1) return c;
      let ux = -dy / len, uy = dx / len;
      if (ux + uy > 0) { ux = -ux; uy = -uy; }
      const side = (ex * ux + ey * uy) / (r || 1);
      const k = Math.floor((side * 0.5 + 0.55) * c.length);
      return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function curve(pts, r, c) {
    for (let i = 1; i < pts.length; i++) {
      if (r <= 0) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
      else seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) { post.push([Math.round(x) + O, Math.round(y) + O, c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 97;
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      ell(34, 37, 30, 24, (x, y) => {
        const w = Math.sin(x * 0.35 + y * 0.9 - ph * 2);
        return w > 0.85 ? "B" : y < 24 ? "A" : w < -0.8 ? "U" : "A";
      });
    });
    const discs = [
      [24, 20, 9, 4.5, 1, 0], [44, 19, 10, 5, -1, 1], [13, 31, 8, 5, 1, 2], [33, 30, 11, 6, 0, 3],
      [54, 32, 8, 5.5, -1, 4], [21, 43, 11, 6.5, 1, 5], [46, 43, 12, 7, -1, 6], [33, 54, 9, 5, 0, 7],
      [14, 53, 5, 3, 1, 8], [52, 54, 6, 3.5, -1, 9]
    ];
    const push = Math.sin(ph * 2);
    for (const [x0, y0, rx, ry, s, k] of discs) {
      const x = x0 + Math.round(s * push * 1.4);
      const y = y0 + Math.round(1.8 * Math.sin(ph * 2 - x0 * 0.09 - y0 * 0.05));
      part(() => {
        ell(x, y + 2, rx, ry, "C");
        ell(x, y, rx, ry, (px0, py0) => py0 > y + ry * 0.45 ? "E" : "W");
        ell(x, y, rx - 2, ry - 1.6, (px0, py0) => {
          const n = hash(px0 - x + k * 11, py0 - y);
          if (n < 8) return "W";
          return (py0 - y) * 1.6 + (px0 - x) * 0.5 < -ry * 0.4 ? "D" : "E";
        });
        line(x - rx * 0.4, y + 1, x - rx * 0.1, y, "D");
      });
    }
    if (Math.abs(push) > 0.8) {
      for (const [x, y] of [[34, 17], [22, 33], [45, 31], [34, 45]]) {
        dot(x, y, "W"); dot(x - 1, y - 2, "E"); dot(x + 2, y - 1, "W"); dot(x + 1, y + 1, "E");
      }
    }
    spark(44 + (f < 24 ? 0 : -23), f < 24 ? 14 : 39, f % 12 < 6 ? 2 : 1, "E");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    const put = (i, c) => {
      const o = i * 4, p = rgb[c];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    };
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

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pancake_ice_16bit;
}
]);
