window.pixelBatch("5861-16bit",[
function(){
const monocle_chain_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'm': '#8a5412', 'n': '#cf8d1e', 'o': '#ffcb3d', 'p': '#fff09a', 'G': '#2a92a0', 'H': '#4fc9c8', 'N': '#7cbcf6', 'O': '#cbe8ff', 'W': '#ffffff', 'I': '#b4f2ea' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const by = Math.round(Math.sin(ph));
  const cx = 27, cy = 26 + by;
  const sway = Math.sin(ph * 2);
  // 鎖
  const p0 = [44, cy + 8], p1 = [44 + sway * 4, 58], p2 = [56 + sway * 3, 58], p3 = [57 + sway * 3, 34 + by];
  const bez = t => {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
  };
  for (let k = 0; k <= 18; k++) {
    const [x, y] = bez(k / 18);
    const X = Math.round(x), Y = Math.round(y);
    part(() => {
      if (k % 2) { ell(X, Y, 2.4, 2.4, 'mnop'); dot(X, Y, 'm'); }
      else { ell(X, Y, 1.6, 1.6, 'nop'); }
    });
  }
  const ex = Math.round(p3[0]), ey = Math.round(p3[1]);
  part(() => { rrect(ex - 3, ey - 9, 7, 9, 2, 'n'); rect(ex - 2, ey - 8, 2, 7, 'p'); rect(ex - 3, ey - 4, 7, 2, 'm'); ell(ex, ey - 10, 2.4, 2, 'nop'); });
  // 金縁
  part(() => {
    ell(cx, cy, 21, 21, 'mmnnoop');
    ell(cx, cy, 18, 18, 'm');
    ell(cx, cy, 17, 17, 'o');
  });
  for (let k = 0; k < 28; k++) {
    const a = k * TAU / 28;
    dot(Math.round(cx + Math.cos(a) * 19.5), Math.round(cy + Math.sin(a) * 19.5), k % 2 ? 'm' : 'p', 'mnop');
  }
  // レンズ
  part(() => {
    ell(cx, cy, 15.5, 15.5, 'GHNNOO');
    for (let k = 0; k < 22; k++) {
      const a = 2.9 + k * 0.08;
      dot(Math.round(cx + Math.cos(a) * 12), Math.round(cy + Math.sin(a) * 12), 'W');
    }
    for (let k = 0; k < 10; k++) {
      const a = 0.25 + k * 0.1;
      dot(Math.round(cx + Math.cos(a) * 12), Math.round(cy + Math.sin(a) * 12), 'I');
    }
    // 走る光
    const pos = -28 + (f % 24) * 3;
    remap({ G: 'N', H: 'O', N: 'O', O: 'W', I: 'W' }, (x, y) => {
      const d = (x - cx) + (y - cy) - pos;
      return (d > 0 && d < 6) || (d > 9 && d < 11);
    });
  }, 'm');
  part(() => { ell(45, cy + 7, 3.2, 3.2, 'mnop'); dot(45, cy + 7, 'm'); });
  if (f % 24 >= 14 && f % 24 < 20) sparkle(12, cy - 15, f % 24 < 17 ? 3 : 2, 'o', 'W');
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
return monocle_chain_16bit;
},
function(){
const flexatone_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '2': '#8b93ad', '3': '#bcc4d8', '1': '#5a5f78', 'W': '#ffffff', '4': '#e2e8f4', 'n': '#cf8d1e', 'p': '#fff09a', 'm': '#8a5412', '6': '#3b3e58', 'q': '#4a2416', 'r': '#73401f', 's': '#a5652f', 't': '#cc8d4b', 'u': '#ebbd7c', 'Y': '#fff8e4', 'o': '#ffcb3d', 'N': '#7cbcf6', 'L': '#2a55b0', 'f': '#8a3a12' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const bend = Math.sin(ph * 4);
  const tip = bend * 4;
  // 枠
  part(() => {
    seg(31, 48, 23, 38, 1.6, 1.6, '2'); seg(23, 38, 34, 35, 1.6, 1.6, '2');
    seg(37, 48, 45, 38, 1.6, 1.6, '3'); seg(45, 38, 34, 35, 1.6, 1.6, '3');
    seg(34, 35, 34, 48, 1.4, 1.4, '1');
  });
  // しなる鋼板
  part(() => {
    for (let y = 7; y <= 38; y++) {
      const k = (38 - y) / 31;
      const x = 34 + tip * k * k;
      const w = 7 - 4.2 * k;
      for (let i = Math.round(x - w); i <= Math.round(x + w); i++) {
        const u = (i - x + w) / (2 * w);
        dot(i, y, u < 0.2 ? 'W' : u < 0.45 ? '4' : u < 0.65 ? '3' : u < 0.85 ? '2' : '1');
      }
    }
    for (let y = 12; y < 34; y += 1) if ((y + f) % 14 < 3) rect(Math.round(34 + tip * Math.pow((38 - y) / 31, 2)) - 2, y, 3, 1, 'W');
  });
  part(() => { rect(26, 35, 17, 4, 'n'); rect(26, 35, 17, 1, 'p'); ell(28, 37, 1.2, 1.2, 'm'); ell(40, 37, 1.2, 1.2, 'm'); });
  // 二つの玉
  const hit = Math.cos(ph * 4);
  for (const s of [-1, 1]) {
    const k = (38 - 20) / 31;
    const plate = 34 + tip * k * k;
    const gap = 8 + 7 * Math.max(0, -s * bend);
    const bx = plate + s * gap, by = 20 + Math.round(Math.max(0, -s * bend) * 3);
    part(() => { seg(34 + s * 6, 36, 34 + s * 11, 28, 0.8, 0.8, '3'); seg(34 + s * 11, 28, bx, by + 2, 0.8, 0.8, '3'); }, '6');
    part(() => { ell(bx, by, 5, 5, 'qrsstu'); dot(Math.round(bx) - 2, by - 2, 'Y'); });
    if (s * bend > 0.6) sparkle(plate + s * 4, 14, 2, 'o', 'W');
  }
  // 握り
  part(() => { rect(30, 46, 9, 3, 'n'); rect(30, 46, 9, 1, 'p'); });
  part(() => {
    cyl(29, 49, 11, 13, 'qrstu', 4);
    for (let y = 52; y < 60; y += 3) rect(29, y, 11, 1, 'q');
  });
  // 波打つ音の線
  for (const s of [-1, 1]) {
    for (let n = 0; n < 2; n++) {
      const x0 = 34 + s * (22 + n * 6);
      part(() => {
        for (let y = 12 + n * 4; y <= 34 - n * 2; y++) {
          const x = x0 + Math.round(1.8 * Math.sin(y * 0.6 + ph * 6 * s + n * 2));
          rect(x - (s < 0 ? 0 : 1), y, 2, 1, n ? 'N' : 'o');
        }
      }, n ? 'L' : 'f');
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
return flexatone_16bit;
},
function(){
const cpap_machine_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '2': '#8b93ad', '3': '#bcc4d8', '4': '#e2e8f4', '1': '#5a5f78', 'W': '#ffffff', 'J': '#1c2f6e', 'H': '#4fc9c8', 'G': '#2a92a0', '6': '#3b3e58', 'E': '#b9ec7a', 'L': '#2a55b0', 'N': '#7cbcf6', 'O': '#cbe8ff', 'M': '#3f86e0' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const breath = Math.sin(ph * 2);
  // 蛇腹の管
  const p0 = [23, 40], p1 = [18, 6], p2 = [42, 5], p3 = [47, 22];
  const bez = t => {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
  };
  const r = 3.4 + 0.6 * breath;
  part(() => {
    for (let k = 0; k <= 60; k++) {
      const [x, y] = bez(k / 60);
      ell(x, y, r, r, '2344');
    }
    for (let k = 2; k < 60; k += 4) {
      const [x, y] = bez(k / 60), [x2, y2] = bez((k + 1) / 60);
      const len = Math.hypot(x2 - x, y2 - y) || 1;
      const nx = -(y2 - y) / len, ny = (x2 - x) / len;
      line(x - nx * r, y - ny * r, x + nx * r, y + ny * r, '1', '234');
    }
  });
  // 本体
  part(() => {
    rrect(6, 40, 34, 21, 5, '3');
    rrect(6, 40, 34, 6, 3, '4');
    rect(9, 41, 26, 1, 'W');
    rect(6, 56, 34, 3, '2');
  });
  part(() => {
    rrect(10, 47, 16, 9, 1, 'J');
    for (let x = 11; x < 25; x++) {
      const y = 51 - Math.round(2.6 * Math.sin((x - 11) * 0.55 - ph * 4));
      dot(x, y, 'H'); dot(x, y + 1, 'G');
    }
  });
  part(() => { ell(33, 50, 4, 4, '12344'); line(33, 50, 33 + Math.round(Math.cos(ph) * 2), 50 + Math.round(Math.sin(ph) * 2), '6'); });
  rect(30, 57, 2, 1, 'E'); rect(34, 57, 2, 1, '1');
  part(() => { rrect(19, 37, 9, 5, 2, '1'); rect(20, 38, 6, 1, '2'); });
  // 頭の固定ひも
  part(() => { seg(51, 24, 60, 14, 1.6, 1.6, 'L'); seg(52, 33, 60, 40, 1.6, 1.6, 'L'); });
  // 鼻マスク
  part(() => {
    poly([[46, 18], [52, 19], [59, 34], [56, 38], [43, 37], [41, 32]], 'N');
    poly([[46, 20], [50, 21], [52, 31], [44, 33]], 'O');
    line(45, 30, 49, 22, 'W');
  });
  part(() => { ell(50, 36, 10, 3.6, 'LMNO'); });
  part(() => { ell(47, 22, 4.4, 4.4, '12344'); ell(47, 22, 1.8, 1.8, '6'); });
  // 息の波
  for (let n = 0; n < 3; n++) {
    const y = 44 + n * 5 + Math.round(breath * 2);
    const w = 5 + n * 2;
    part(() => {
      for (let x = -w; x <= w; x++) {
        const yy = y + Math.round(Math.sin(x * 0.7 + ph * 4 + n));
        dot(51 + x, yy, n === 0 ? 'O' : n === 1 ? 'N' : 'M');
        dot(51 + x, yy + 1, n === 0 ? 'N' : 'M');
      }
    }, 'L');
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
return cpap_machine_16bit;
},
function(){
const ping_marker_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'p': '#fff09a', 'o': '#ffcb3d', 'n': '#cf8d1e', 'f': '#8a3a12', 'h': '#f08a24', 'i': '#ffb347', 'g': '#c4601a', '3': '#bcc4d8', '4': '#e2e8f4', 'W': '#ffffff' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const hop = Math.round(6 * Math.abs(Math.sin(ph * 2)));
  // 波紋
  for (let k = 0; k < 3; k++) {
    const t = ((f % 24) / 24 + k / 3) % 1;
    const rx = 8 + t * 20, ry = rx * 0.34;
    const col = t < 0.35 ? 'p' : t < 0.7 ? 'o' : 'n';
    part(() => {
      for (let a = 0; a < 120; a++) {
        const an = a * TAU / 120;
        const x = Math.round(34 + Math.cos(an) * rx), y = Math.round(51 + Math.sin(an) * ry);
        dot(x, y, col);
        if (t < 0.6) dot(x, y + 1, 'n');
      }
    }, 'f');
  }
  part(() => ell(34, 51, 7 - hop * 0.5, 2.6 - hop * 0.15, 'f'));
  // 菱形の標
  xf(0, 0, 0, 0, -hop);
  const w = 16;
  part(() => {
    poly([[34, 10], [34 + w, 29], [34, 51], [34 - w, 29]], 'n');
    poly([[34, 10], [34, 29], [34 - w, 29]], 'p');
    poly([[34, 29], [34, 51], [34 - w, 29]], 'o');
    poly([[34, 10], [34 + w, 29], [34, 29]], 'o');
    poly([[34, 29], [34 + w, 29], [34, 51]], 'n');
  });
  part(() => {
    poly([[34, 19], [42, 29], [34, 39], [26, 29]], 'h');
    poly([[34, 19], [34, 29], [26, 29]], 'i');
    poly([[34, 29], [42, 29], [34, 39]], 'g');
  }, 'f');
  part(() => { ell(34, 29, 3.6, 3.6, '34WW'); });
  line(33, 13, 23, 26, 'W');
  const sh = f % 24;
  if (sh < 12) remap({ o: 'p', n: 'o', h: 'i', g: 'h' }, (x, y) => { const d = x + y + hop - 34 - sh * 4; return d > 0 && d < 5; });
  xf();
  // 落下の勢い線
  if (hop > 2) {
    for (const [x, len] of [[18, 7], [50, 7], [24, 4], [44, 4]]) {
      part(() => rect(x, 14 - (len === 4 ? 6 : 0) + 4 - hop, 2, len, 'p'), 'n');
    }
  } else {
    for (const [x, y] of [[15, 45], [53, 45], [21, 40], [47, 40]]) sparkle(x, y, 2 - (hop > 1 ? 1 : 0), 'o', 'W');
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
return ping_marker_16bit;
},
function(){
const saihai_tassel_16bit = (() => {
  const S = 76;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'p': '#fff09a', 'o': '#ffcb3d', 'n': '#cf8d1e', 'm': '#8a5412', '5': '#262838', '6': '#3b3e58', '7': '#565b7e', '2': '#8b93ad', '1': '#5a5f78', '3': '#bcc4d8', 'c': '#d02432', 'W': '#ffffff' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const th = 0.33 * Math.sin(ph * 2);
  const vel = Math.cos(ph * 2);
  const px = 34, py = 57;
  const hx = px + Math.sin(th) * 21, hy = py - Math.cos(th) * 21;
  const spread = 0.82 + 0.3 * Math.abs(vel);
  const strand = (k, col, dk, len) => {
    let a = th - vel * 0.3 + k * spread;
    a = Math.max(-1.3, Math.min(1.3, a));
    const cx = hx + Math.sin(a) * len, cy = hy - Math.cos(a) * len;
    const ex = cx + Math.sin(a) * len * 0.62 - vel * 2, ey = cy - Math.cos(a) * len * 0.45 + 17;
    part(() => {
      let ox = hx, oy = hy;
      for (let i = 1; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        const x = u * u * hx + 2 * u * t * cx + t * t * ex;
        const y = u * u * hy + 2 * u * t * cy + t * t * ey;
        seg(ox, oy, x, y, 1.4, 1.4, i > 9 && (i & 1) ? 'p' : col);
        ox = x; oy = y;
      }
    }, dk);
  };
  [-1.3, -0.9, -0.45, 0, 0.45, 0.9, 1.3].forEach((k, i) => strand(k, i % 2 ? 'o' : 'n', 'm', 15.5));
  [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].forEach((k, i) => strand(k, i % 2 ? 'p' : 'o', 'm', 11));
  [-0.5, 0.5, 0].forEach((k, i) => strand(k, i % 2 ? 'o' : 'p', 'n', 6));
  // 柄
  xf(th, px, py);
  part(() => {
    cyl(31, 38, 7, 23, '56721', 2);
    for (const y of [42, 55]) { rect(31, y, 7, 2, 'o'); rect(31, y, 7, 1, 'p'); }
    line(33, 45, 33, 53, '3');
  });
  part(() => { rrect(29, 33, 11, 6, 2, 'o'); rect(31, 34, 3, 1, 'p'); rect(29, 37, 11, 2, 'n'); });
  part(() => { ell(34, 61, 3.4, 2.6, 'mnop'); });
  part(() => { seg(36, 60, 41, 56, 1, 1, 'c'); seg(41, 56, 43, 61, 1, 1.6, 'c'); });
  xf();
  if (Math.abs(vel) > 0.75) {
    const s = vel > 0 ? -1 : 1;
    for (let i = 0; i < 10; i++) {
      glint(34 + s * (28 - i * i * 0.08), 40 + i, '2');
      glint(34 + s * (24 - i * i * 0.08), 46 + i, '3');
    }
  }
  if (f % 16 < 5) sparkle(hx - 14, hy - 13, f % 16 < 3 ? 2 : 1, 'o', 'W');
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
return saihai_tassel_16bit;
},
function(){
const auto_stir_cooker_16bit = (() => {
  const S = 74;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '6': '#3b3e58', '1': '#5a5f78', 'a': '#6e0f1e', 'b': '#a3162a', 'c': '#d02432', 'd': '#ec3d3c', 'e': '#ff7a62', 'F': '#1d5c66', 'I': '#b4f2ea', 'G': '#2a92a0', 'E': '#b9ec7a', 'C': '#3aa34a', '2': '#8b93ad', '3': '#bcc4d8', '4': '#e2e8f4', 'h': '#f08a24', 'i': '#ffb347', 'u': '#ebbd7c', 'Z': '#efe0bc', 'D': '#74cc55', 'Y': '#fff8e4', 'W': '#ffffff' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  // 鍋の本体
  part(() => { rect(2, 37, 9, 6, '6'); rect(57, 37, 9, 6, '6'); rect(3, 37, 7, 2, '1'); rect(58, 37, 7, 2, '1'); });
  part(() => { rect(13, 58, 9, 4, '6'); rect(46, 58, 9, 4, '6'); });
  part(() => {
    ell(34, 50, 26, 11, 'abccd');
    cyl(8, 33, 53, 18, 'abcde', 0);
  });
  part(() => {
    rrect(20, 47, 28, 11, 3, '6');
    rrect(23, 49, 11, 6, 1, 'F');
    for (let x = 24; x < 33; x += 3) rect(x, 50, 2, 4, (f >> 3) % 3 >= (x - 24) / 3 ? 'I' : 'G');
    ell(39, 52, 2.2, 2.2, f % 16 < 8 ? 'E' : 'C');
    ell(44, 52, 2.2, 2.2, '123');
  });
  // ふちと煮込み
  part(() => { ell(34, 33, 27, 11, '12344'); });
  part(() => {
    ell(34, 33, 23, 8.6, 'b');
    ell(34, 34, 22, 7.4, 'c');
    for (let k = 0; k < 40; k++) {
      const a = k * 0.19 + ph * 2;
      const rr = 6 + k * 0.33;
      dot(Math.round(34 + Math.cos(a) * rr), Math.round(34 + Math.sin(a) * rr * 0.33), 'd', 'c');
      const b = a + Math.PI;
      dot(Math.round(34 + Math.cos(b) * rr), Math.round(34 + Math.sin(b) * rr * 0.33), 'e', 'c');
    }
  }, '1');
  const veg = ['hi', 'uZ', 'CD', 'hi', 'uZ', 'CD'];
  veg.forEach((c, k) => {
    const a = k * TAU / 6 + ph;
    const x = 34 + Math.cos(a) * 15, y = 34 + Math.sin(a) * 5;
    part(() => { ell(x, y, 3.2, 2.2, c); dot(Math.round(x) - 1, Math.round(y) - 1, 'Y'); }, 'a');
  });
  // 回るへら
  const a = ph * 2;
  for (const off of [0, Math.PI]) {
    const x = 34 + Math.cos(a + off) * 17, y = 33 + Math.sin(a + off) * 5.4;
    part(() => {
      seg(34, 29, x, y - 1, 1.6, 1.6, '3');
      poly([[x - 4, y - 3], [x + 4, y - 3], [x + 3, y + 2], [x - 3, y + 2]], '6');
      rect(Math.round(x) - 3, Math.round(y) - 3, 6, 1, '2');
    });
  }
  // 橋渡しのふたと軸
  part(() => {
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const x = 8 + t * 52, y = 30 - Math.sin(t * Math.PI) * 11;
      ell(x, y, 2.6, 2.6, '2344');
    }
  });
  part(() => { rect(32, 21, 5, 10, '2'); rect(33, 21, 1, 10, '4'); });
  part(() => { rrect(25, 13, 19, 10, 4, '3'); rect(28, 14, 11, 2, 'W'); rect(27, 20, 15, 2, '1'); rect(32, 17, 5, 2, 'c'); });
  // 湯気
  for (let k = 0; k < 4; k++) {
    const t = ((f + k * 6) % 24) / 24;
    const x = [15, 52, 20, 48][k] + Math.sin(t * TAU + k) * 2.5;
    const y = 29 - t * 20;
    part(() => ell(x, y, 2.6 - t * 1.2, 2.6 - t * 1.2, '34W'), '2');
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
return auto_stir_cooker_16bit;
},
function(){
const rotary_card_file_16bit = (() => {
  const S = 70;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '6': '#3b3e58', '2': '#8b93ad', '5': '#262838', '7': '#565b7e', '3': '#bcc4d8', 'W': '#ffffff', 'Y': '#fff8e4', '4': '#e2e8f4', 'c': '#d02432', 'M': '#3f86e0', 'C': '#3aa34a', 'o': '#ffcb3d', '1': '#5a5f78' };

  const scene = function (f) {
  const ph = f / 48;
  const cy = 36;
  // 台
  part(() => { rrect(7, 55, 55, 7, 3, '6'); rect(10, 56, 48, 1, '2'); rect(9, 60, 51, 1, '5'); });
  part(() => { poly([[9, 36], [14, 36], [19, 56], [10, 56]], '7'); line(10, 37, 12, 54, '2'); });
  const cards = [];
  const shift = ph * 4;
  for (let k = 0; k < 12; k++) {
    const idx = (k + shift) % 12;
    cards.push({ k, th: idx * TAU / 12, idx });
  }
  cards.sort((a, b) => Math.sin(a.th) - Math.sin(b.th));
  for (const c of cards) {
    const near = Math.min(c.idx, 12 - c.idx);
    const popping = c.k % 4 === 0 && near < 1;
    const R = 21 + (popping ? Math.round(6 * (1 - near)) : 0);
    const co = Math.cos(c.th), si = Math.sin(c.th);
    const P = (X, r) => [X + r * si * 0.34 - 2, cy - r * co * 0.92 + r * si * 0.3];
    const front = si > -0.2;
    part(() => {
      const q = [P(18, 3), P(18, R - 3), P(21, R), P(47, R), P(50, R - 3), P(50, 3)];
      poly(q, co < -0.3 ? '3' : front ? (co > 0.5 ? 'W' : 'Y') : '4');
      for (const r of [R * 0.45, R * 0.65]) {
        const a = P(23, r), b = P(c.k % 2 ? 40 : 44, r);
        line(a[0], a[1], b[0], b[1], co < -0.3 ? '2' : '3', 'WY4');
      }
      const tab = ['c', 'M', 'C', 'o'][c.k % 4];
      poly([P(22 + (c.k % 4) * 5, R - 4), P(22 + (c.k % 4) * 5, R), P(30 + (c.k % 4) * 5, R), P(30 + (c.k % 4) * 5, R - 4)], tab);
    }, '1');
  }
  // 軸とつまみ
  part(() => { rect(10, cy - 2, 50, 4, '3'); rect(10, cy - 2, 50, 1, 'W'); rect(10, cy + 1, 50, 1, '1'); });
  part(() => { poly([[53, 36], [58, 36], [59, 56], [50, 56]], '6'); line(55, 38, 57, 54, '1'); });
  const spin = ph * TAU * 4;
  for (const x of [10, 57]) {
    part(() => {
      ell(x, cy, 6, 7.5, '5672');
      ell(x, cy, 3, 4, '123');
      for (let k = 0; k < 4; k++) {
        const a = spin + k * TAU / 4;
        dot(Math.round(x + Math.cos(a) * 4.4), Math.round(cy + Math.sin(a) * 5.8), '4');
      }
    });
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
return rotary_card_file_16bit;
},
function(){
const height_limit_gate_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '6': '#3b3e58', '1': '#5a5f78', '4': '#e2e8f4', 'M': '#3f86e0', 'N': '#7cbcf6', 'L': '#2a55b0', 'o': '#ffcb3d', 'n': '#cf8d1e', 'O': '#cbe8ff', 'W': '#ffffff', 'p': '#fff09a', '5': '#262838', '2': '#8b93ad', '3': '#bcc4d8', 'm': '#8a5412', '7': '#565b7e', 'c': '#d02432', 'd': '#ec3d3c', 'e': '#ff7a62', 'a': '#6e0f1e', 'b': '#a3162a' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  // 道路
  part(() => { rect(4, 57, 60, 5, '6'); rect(4, 57, 60, 1, '1'); for (let x = 6; x < 60; x += 14) rect(x, 60, 7, 1, '4'); });
  // 通る車
  const left = ((f * 2 + 46) % 96) - 28;
  clipX(4, 63);
  part(() => {
    rect(left, 39, 17, 13, 'M'); rect(left, 39, 17, 2, 'N'); rect(left, 49, 17, 3, 'L');
    rrect(left + 17, 41, 11, 11, 3, 'o'); rect(left + 17, 49, 11, 3, 'n');
    rect(left + 20, 43, 6, 4, 'O'); rect(left + 20, 43, 2, 2, 'W');
    rect(left + 26, 49, 2, 2, 'p');
  });
  for (const w of [5, 22]) {
    part(() => {
      ell(left + w, 53, 4.4, 4.4, '56');
      ell(left + w, 53, 2, 2, '234');
      dot(Math.round(left + w + Math.cos(f * 0.8) * 1.4), Math.round(53 + Math.sin(f * 0.8) * 1.4), '6');
    });
  }
  clipX(-OFF, S - 1 - OFF);
  // 鈴の鎖
  for (let k = 0; k < 5; k++) {
    const cx = 18 + k * 8;
    const hit = ((((cx - 46 - 28) / 2) % 48) + 48) % 48;
    const since = (f - Math.round(hit) + 96) % 48;
    const sw = since < 30 ? Math.sin(since * 0.75) * 6 * Math.exp(-since / 11) : 0;
    const lift = since < 6 ? 2 : 0;
    const bx = cx + sw, by = 33 - lift;
    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      rect(Math.round(cx + (bx - cx) * t), Math.round(20 + (by - 20) * t), 2, 2, i % 2 ? '3' : '1');
    }
    part(() => { ell(bx + 0.5, by + 1, 2.8, 2.8, 'mnop'); rect(Math.round(bx) - 2, by + 3, 6, 2, 'n'); dot(Math.round(bx), by + 5, 'm'); });
  }
  // 支柱
  for (const x of [5, 58]) {
    part(() => {
      cyl(x, 14, 6, 44, '12343', 1);
      for (let y = 40; y < 56; y += 8) rect(x, y, 6, 4, 'o');
    });
    part(() => { cyl(x - 1, 55, 8, 6, '567', 1); });
  }
  // しま模様の横梁
  part(() => {
    rect(4, 12, 61, 9, (x, y) => ((Math.round(x + y) % 10) < 5 ? (y < 15 ? 'p' : 'o') : (y < 15 ? '7' : '5')));
    rect(4, 20, 61, 1, 'm');
  });
  // 赤灯
  const on = f % 12 < 6;
  for (const x of [16, 52]) {
    const lit = x < 34 ? on : !on;
    part(() => { rect(x - 4, 10, 9, 3, '6'); ell(x, 9, 3.6, 3.8, lit ? 'cdeW' : 'aab'); });
    if (lit) for (const [dx, dy] of [[-6, 0], [6, 0], [-5, -4], [5, -4], [0, -6]]) { glint(x + dx, 9 + dy, 'd'); glint(x + Math.round(dx * 1.2), 9 + Math.round(dy * 1.15), 'e'); }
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
return height_limit_gate_16bit;
},
function(){
const redcap_goblin_16bit = (() => {
  const S = 76;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 's': '#a5652f', 't': '#cc8d4b', '3': '#bcc4d8', '4': '#e2e8f4', 'W': '#ffffff', 'n': '#cf8d1e', 'p': '#fff09a', 'r': '#73401f', '1': '#5a5f78', '6': '#3b3e58', 'q': '#4a2416', 'o': '#ffcb3d', 'B': '#23703c', 'C': '#3aa34a', 'D': '#74cc55', 'Y': '#fff8e4', 'A': '#16442e', 'a': '#6e0f1e', 'E': '#b9ec7a', 'c': '#d02432', 'e': '#ff7a62', 'd': '#ec3d3c', 'b': '#a3162a', 'z': '#cdb694', 'Z': '#efe0bc' };

  const scene = function (f) {
  const t = f % 24;
  const lift = t < 10 ? 0 : t < 18 ? Math.min(7, (t - 9) * 1.6) : t < 20 ? 3 : 0;
  const slam = t >= 20 && t < 23;
  const by = slam ? 2 : Math.round(-lift * 0.2);
  const glow = f % 16 < 8;
  // 大鎌槍
  xf(0, 0, 0, -2, -4);
  part(() => { seg(54, 61, 51, 10, 1.6, 1.6, 's'); line(53, 58, 50, 14, 't'); });
  part(() => {
    poly([[50, 13], [46, 8], [38, 7], [31, 11], [28, 18], [34, 14], [41, 13], [46, 15], [50, 18]], '3');
    poly([[50, 13], [46, 8], [38, 7], [31, 11], [39, 10], [46, 11]], '4');
    line(29, 17, 34, 13, 'W');
    poly([[49, 11], [51, 3], [55, 11]], '3'); line(51, 5, 50, 10, 'W');
  });
  part(() => { rect(48, 12, 7, 6, 'n'); rect(48, 12, 7, 1, 'p'); });
  // 脚と鉄の靴
  xf(0, 0, 0, -3, 3);
  const boot = (x, y) => {
    part(() => { seg(x + 2, 46 + by, x + 2, y - 3, 3, 3, 'r'); });
    part(() => {
      rrect(x - 4, y - 5, 13, 9, 3, '1');
      rect(x - 3, y - 4, 8, 2, '3'); rect(x - 4, y + 2, 13, 2, '6');
      dot(x - 2, y, '4'); dot(x + 2, y, '4'); dot(x + 6, y, '4');
    });
  };
  boot(33, 57);
  boot(17, 57 - Math.round(lift));
  // 胴
  part(() => {
    poly([[22, 34 + by], [39, 34 + by], [43, 50 + by], [39, 48 + by], [35, 52 + by], [31, 48 + by], [26, 52 + by], [23, 48 + by], [18, 50 + by]], 'r');
    poly([[23, 35 + by], [30, 35 + by], [26, 48 + by], [20, 48 + by]], 's');
    rect(22, 43 + by, 19, 3, 'q'); rect(29, 43 + by, 5, 3, 'o');
  });
  // 腕と長い爪
  part(() => {
    seg(38, 37 + by, 50, 39 + by, 3.4, 2.6, 'B');
    ell(52, 39 + by, 3.6, 3.6, 'BCD');
  });
  part(() => { for (let k = 0; k < 3; k++) seg(52, 37 + by + k * 2, 58, 36 + by + k * 3, 1, 0.5, 'Y'); }, '6');
  part(() => {
    seg(23, 37 + by, 13, 42 + by, 3.4, 2.6, 'B');
    ell(12, 43 + by, 3.6, 3.6, 'BCD');
  });
  part(() => { for (let k = 0; k < 3; k++) seg(10 + k * 2, 45 + by, 6 + k * 3, 52 + by, 1.1, 0.5, 'Y'); }, '6');
  // 顔
  part(() => {
    poly([[22, 24 + by], [9, 18 + by], [20, 32 + by]], 'C');
    poly([[40, 24 + by], [50, 21 + by], [42, 32 + by]], 'B');
    line(13, 21 + by, 20, 27 + by, 'B');
  });
  part(() => { ell(31, 28 + by, 12, 10.5, 'ABCCDD'); });
  for (const x of [25, 35]) {
    part(() => { ell(x, 27 + by, 3.4, 2.6, 'op'); rect(x, 26 + by, 2, 3, 'K'); dot(x - 1, 26 + by, 'W'); });
  }
  line(21, 22 + by, 28, 25 + by, 'K'); line(39, 22 + by, 32, 25 + by, 'K');
  part(() => { rrect(24, 33 + by, 14, 4, 2, 'a'); for (const x of [25, 29, 33, 36]) rect(x, 33 + by, 2, 2, 'W'); dot(27, 36 + by, 'W'); dot(34, 36 + by, 'W'); });
  part(() => { seg(30, 28 + by, 27, 33 + by, 1.6, 2.6, 'C'); dot(27, 32 + by, 'E'); });
  // 真紅の尖り帽
  const tipx = 13 + (slam ? 2 : 0), tipy = 6 + by + (t >= 20 ? 1 : 0);
  part(() => {
    poly([[17, 23 + by], [23, 13 + by], [31, 8 + by], [tipx + 6, tipy - 1], [tipx, tipy + 7], [tipx + 2, tipy + 8], [24, 7 + by], [37, 9 + by], [42, 16 + by], [45, 23 + by], [31, 20 + by]], 'c');
    poly([[19, 21 + by], [24, 13 + by], [31, 10 + by], [27, 20 + by]], glow ? 'e' : 'd');
    poly([[37, 11 + by], [42, 16 + by], [44, 22 + by], [36, 20 + by]], 'b');
  });
  part(() => { seg(18, 22 + by, 31, 20 + by, 2, 2, 'a'); seg(31, 20 + by, 44, 22 + by, 2, 2, 'a'); });
  part(() => { ell(31, 20 + by, 2.6, 2.6, glow ? 'opW' : 'nop'); });
  if (glow) {
    sparkle(7, 8, f % 8 < 4 ? 1 : 2, 'd', 'p');
    sparkle(43, 19, f % 8 < 4 ? 2 : 1, 'e', 'p');
    for (const [x, y] of [[8, 17], [44, 26], [16, 7]]) glint(x, y + (f % 8 < 4 ? 0 : -1), 'e');
  }
  // 足踏みの土煙
  if (t >= 20) {
    const s = t - 20;
    for (const [dx, dy] of [[-9, 2], [-7, -2], [11, 1], [13, -2]]) {
      const x = 19 + dx + Math.sign(dx) * s, y = 58 + dy - s;
      part(() => ell(Math.max(5, x), y, 3 - s * 0.5, 2.6 - s * 0.4, 'zZY'), 'r');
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
return redcap_goblin_16bit;
},
function(){
const air_controller_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '1': '#5a5f78', '2': '#8b93ad', '3': '#bcc4d8', '4': '#e2e8f4', '5': '#262838', 'A': '#16442e', 'B': '#23703c', 'E': '#b9ec7a', 'D': '#74cc55', 'C': '#3aa34a', 'p': '#fff09a', 'M': '#3f86e0', 'N': '#7cbcf6', 'L': '#2a55b0', 'W': '#ffffff', 'J': '#1c2f6e', 'T': '#e09a70', 'S': '#b4664a', 'U': '#f8c29a', 'V': '#ffe0c0', 'q': '#4a2416', 'r': '#73401f', 's': '#a5652f', 't': '#cc8d4b', 'a': '#6e0f1e', 'x': '#ff9a9a', '6': '#3b3e58', '7': '#565b7e', 'e': '#ff7a62', 'c': '#d02432', 'o': '#ffcb3d' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const rx = 44, ry = 25;
  // 丸い画面
  part(() => { rrect(39, 40, 11, 10, 1, '1'); });
  part(() => { ell(rx, ry, 20, 20, '12234'); ell(rx, ry, 17.5, 17.5, '5'); });
  part(() => {
    ell(rx, ry, 16, 16, 'A');
    for (const r of [5.5, 11]) {
      for (let a = 0; a < 90; a++) dot(Math.round(rx + Math.cos(a * TAU / 90) * r), Math.round(ry + Math.sin(a * TAU / 90) * r), 'B');
    }
    rect(rx - 15, ry, 31, 1, 'B'); rect(rx, ry - 15, 1, 31, 'B');
    const sw = ph * 2;
    for (let k = 14; k >= 0; k--) {
      const a = sw - k * 0.07;
      line(rx, ry, rx + Math.cos(a) * 15, ry + Math.sin(a) * 15, k === 0 ? 'E' : k < 4 ? 'D' : k < 9 ? 'C' : 'B', 'ABCDE');
    }
    const blips = [[-6, -8, 1, 0.3], [8, -3, -0.6, 0.6], [4, 9, -0.3, -1]];
    for (const [x, y, vx, vy] of blips) {
      const m = Math.sin(ph) * 3;
      const X = Math.round(rx + x + vx * m), Y = Math.round(ry + y + vy * m);
      rect(X, Y, 2, 2, 'p');
      dot(Math.round(X - vx * 2), Math.round(Y - vy * 2), 'D'); dot(Math.round(X - vx * 4), Math.round(Y - vy * 4), 'C');
    }
  }, 'K');
  // 体
  const bob = f % 24 < 12 ? 0 : 1;
  part(() => {
    poly([[5, 55], [7, 40], [13, 36], [24, 36], [29, 42], [31, 55]], 'M');
    poly([[7, 41], [13, 37], [15, 55], [5, 55]], 'N');
    poly([[25, 38], [29, 42], [31, 55], [24, 55]], 'L');
    poly([[14, 36], [23, 36], [19, 43]], 'W');
    poly([[18, 39], [20, 39], [22, 49], [19, 52], [17, 49]], 'J');
  });
  // 頭
  part(() => { rect(15, 31, 7, 6, 'T'); });
  part(() => {
    ell(18, 23 + bob, 10, 10.5, 'STUUV');
  });
  part(() => {
    ell(17, 17 + bob, 11, 7, 'qqrst');
    poly([[6, 17 + bob], [13, 17 + bob], [11, 29 + bob], [8, 27 + bob]], 'r');
    poly([[17, 19 + bob], [28, 18 + bob], [25, 15 + bob]], 'r');
  });
  const blink = f % 24 === 7 || f % 24 === 8;
  for (const x of [20, 25]) {
    if (blink) rect(x, 25 + bob, 2, 1, 'K');
    else { rect(x, 23 + bob, 2, 3, 'K'); dot(x, 23 + bob, 'W'); }
  }
  dot(27, 27 + bob, 'S'); rect(21, 30 + bob, 4, 1, 'a'); rect(18, 28 + bob, 2, 1, 'x');
  // 片耳の通話機
  part(() => {
    for (let k = 0; k <= 16; k++) {
      const a = Math.PI + k * (Math.PI * 0.72) / 16;
      ell(17 + Math.cos(a) * 9.5, 23 + bob + Math.sin(a) * 11.5, 1.2, 1.2, '6');
    }
    ell(10, 25 + bob, 3.8, 4.8, '5672');
    ell(10, 25 + bob, 1.6, 2.4, f % 16 < 8 ? 'e' : 'c');
  });
  part(() => { seg(10, 28 + bob, 15, 33 + bob, 1, 1, '7'); seg(15, 33 + bob, 21, 33 + bob, 1, 1, '7'); ell(22, 33 + bob, 1.8, 1.6, '56'); });
  // 指差しの腕
  const reach = f % 16 < 8 ? 0 : 2;
  part(() => {
    seg(22, 41, 27, 46, 3.8, 3.4, 'M');
    seg(27, 46, 34 + reach, 39 - reach, 3.4, 2.8, 'M');
    line(23, 39, 28, 43, 'N');
  }, 'J');
  part(() => {
    ell(36 + reach, 37 - reach, 3, 3, 'STUV');
    seg(37 + reach, 36 - reach, 42 + reach, 32 - reach, 1.3, 1, 'U');
  });
  // 操作卓
  part(() => {
    poly([[6, 50], [60, 50], [63, 55], [4, 55]], '2');
    rect(6, 50, 55, 1, '3');
    rect(4, 55, 60, 8, '7'); rect(4, 55, 60, 1, '4'); rect(4, 61, 60, 2, '6');
  });
  for (let k = 0; k < 6; k++) rect(34 + k * 4, 52, 2, 2, (k + (f >> 2)) % 3 === 0 ? 'E' : (k % 2 ? 'o' : 'c'));
  for (let x = 9; x < 24; x += 3) rect(x, 52, 2, 1, '4');
  for (let x = 9; x < 30; x += 4) rect(x, 58, 2, 2, '5');
  part(() => { rect(44, 57, 14, 3, 'A'); rect(45, 58, 2 + ((f >> 1) % 11), 1, 'D'); });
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
return air_controller_16bit;
}
]);
