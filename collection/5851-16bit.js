window.pixelBatch("5851-16bit",[
function(){
const tombo_beads_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'J': '#1c2f6e', 'L': '#2a55b0', 'M': '#3f86e0', 'N': '#7cbcf6', 'f': '#8a3a12', 'o': '#ffcb3d', 'e': '#ff7a62', 'r': '#73401f', 'W': '#ffffff', 'a': '#6e0f1e', 'b': '#a3162a', 'c': '#d02432', 'd': '#ec3d3c', 't': '#cc8d4b', 's': '#a5652f', 'p': '#fff09a', 'A': '#16442e', 'B': '#23703c', 'C': '#3aa34a', 'D': '#74cc55', 'h': '#f08a24', 'O': '#cbe8ff' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const beads = [
    { x: 34, y: 20, r: 14, ramp: 'JLLMMN', kind: 'flower', pet: 'W', mid: 'o', off: 0 },
    { x: 20, y: 45, r: 14, ramp: 'abccde', kind: 'dots', pet: 'W', mid: 'p', off: 1.3 },
    { x: 48, y: 45, r: 14, ramp: 'ABBCCD', kind: 'flower', pet: 'p', mid: 'h', off: 2.6 }
  ];
  beads.forEach((b, n) => {
    const x = b.x + Math.round(1.4 * Math.sin(ph + n * 2.1));
    const y = b.y;
    part(() => {
      ell(x, y, b.r, b.r, b.ramp);
      const list = b.kind === 'dots'
        ? [[0, -0.5], [1.05, 0.35], [2.1, -0.15], [3.15, 0.55], [4.2, -0.45], [5.25, 0.2], [0.55, 0.75], [3.7, 0.05]]
        : [[0, -0.1], [2.1, 0.4], [4.2, -0.35]];
      for (const [lon, lat] of list) {
        const a = lon + ph + b.off, c = Math.cos(a);
        if (c < 0.12) continue;
        const px = x + Math.sin(a) * Math.cos(lat) * b.r * 0.9, py = y + Math.sin(lat) * b.r * 0.9;
        if (b.kind === 'dots') {
          ell(px, py, 0.8 + 2.2 * c, 2.4, b.pet, b.ramp);
          if (c > 0.6) dot(Math.round(px), Math.round(py), b.mid, 'W');
        } else {
          for (let k = 0; k < 5; k++) {
            const t = k * TAU / 5 - TAU / 4;
            ell(px + Math.cos(t) * 3.3 * c, py + Math.sin(t) * 3.3, 0.7 + 1.5 * c, 2.1, b.pet, b.ramp + b.pet + b.mid);
          }
          ell(px, py, 0.6 + 1.2 * c, 1.7, b.mid);
        }
      }
      ell(x - 6, y - 7, 2.6, 2, 'W', b.ramp + 'Wpoh');
      dot(x - 8, y - 3, 'O');
      dot(x - 3, y - 10, 'O');
      for (let k = 0; k < 9; k++) {
        const t = 0.35 + k * 0.13;
        dot(Math.round(x + Math.cos(t) * (b.r - 2)), Math.round(y + Math.sin(t) * (b.r - 2)), b.ramp[5]);
      }
    });
  });
  const tw = f % 16;
  if (tw < 6) sparkle(55, 14, tw < 3 ? tw + 1 : 6 - tw, 'o', 'W');
  if ((f + 8) % 16 < 4) sparkle(9, 22, 2, 'N', 'W');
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
return tombo_beads_16bit;
},
function(){
const fishing_boat_flags_16bit = (() => {
  const S = 70;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 't': '#cc8d4b', '6': '#3b3e58', 's': '#a5652f', 'u': '#ebbd7c', 'n': '#cf8d1e', 'W': '#ffffff', 'p': '#fff09a', 'b': '#a3162a', 'a': '#6e0f1e', 'd': '#ec3d3c', 'e': '#ff7a62', 'c': '#d02432', 'o': '#ffcb3d', 'N': '#7cbcf6', 'M': '#3f86e0', 'L': '#2a55b0', '4': '#e2e8f4', 'O': '#cbe8ff', '2': '#8b93ad', '1': '#5a5f78' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const by = Math.round(1.4 * Math.sin(ph * 2));
  xf(0, 0, 0, 0, by);
  // 帆柱
  part(() => { rect(44, 6, 2, 38, 't'); rect(24, 9, 2, 32, 't'); });
  line(45, 7, 58, 37, '6');
  line(24, 10, 9, 40, '6');
  const flag = (x1, y0, w, h, col, dark, mark, seed) => {
    part(() => {
      for (let i = 0; i < w; i++) {
        const x = x1 - i;
        const dy = Math.round(Math.sin(i * 0.55 - ph * 4 + seed) * Math.min(1.8, i * 0.2));
        const shade = Math.cos(i * 0.55 - ph * 4 + seed) > 0.35 ? dark : col;
        for (let j = 0; j < h; j++) {
          let c = shade;
          const mx = i - w / 2, my = j - (h - 1) / 2;
          if (mark === 'sun' && mx * mx + my * my < 9) c = mx * mx + my * my < 3 ? 'W' : 'p';
          if (mark === 'band' && Math.abs(my) < 1.6) c = 'W';
          if (mark === 'wave' && Math.abs(my - Math.round(2 * Math.sin(i * 0.8))) < 1) c = 'c';
          if (j === 0) c = col === 'o' ? 'p' : col === 'c' ? 'e' : 'N';
          dot(x, y0 + j + dy, c);
        }
      }
    });
  };
  flag(43, 8, 15, 11, 'c', 'b', 'sun', 0);
  flag(23, 12, 16, 10, 'o', 'n', 'wave', 2);
  flag(43, 22, 13, 9, 'M', 'L', 'band', 4);
  flag(23, 25, 13, 8, 'c', 'b', 'band', 1);
  part(() => { poly([[45, 5], [56, 6 + Math.round(Math.sin(ph * 4))], [45, 11]], 'o'); });
  // 操舵室
  part(() => {
    rrect(11, 35, 17, 12, 2, '4');
    rect(11, 35, 17, 3, 'M');
    rect(14, 40, 5, 4, 'N'); rect(21, 40, 5, 4, 'N');
    rect(14, 40, 2, 2, 'O'); rect(21, 40, 2, 2, 'O');
  });
  // 船体
  part(() => {
    poly([[6, 43], [30, 46], [46, 44], [62, 37], [57, 50], [52, 56], [14, 56], [9, 50]], (x, y) =>
      y >= 52 ? (y >= 54 ? 'a' : 'c') : y >= 50 ? 'L' : y >= 47 ? '4' : 'W');
    line(7, 43, 30, 46, '2'); line(30, 46, 46, 44, '2'); line(46, 44, 61, 37, '2');
    for (const x of [18, 27, 36]) ell(x, 48, 1.3, 1.3, '1');
  });
  xf();
  // 波
  part(() => {
    for (let x = 4; x <= 63; x++) {
      const top = Math.round(54 + 1.8 * Math.sin(x * 0.4 + ph * 4));
      for (let y = top; y <= 62 - (x < 7 || x > 60 ? 2 : 0); y++) {
        dot(x, y, y === top ? 'O' : y === top + 1 ? 'N' : y < 59 ? 'M' : 'L');
      }
    }
    for (let k = 0; k < 5; k++) {
      const x = 8 + ((k * 13 + f) % 48);
      rect(x, 59 + (k % 2), 4, 1, 'N');
    }
  });
  // 船首のしぶき
  for (let k = 0; k < 9; k++) {
    const t = ((f + k * 5) % 16) / 16;
    const x = 54 + t * (3 + (k % 4) * 2);
    const y = 53 - Math.sin(t * Math.PI) * (6 + (k % 3) * 4);
    part(() => ell(Math.min(61, x), y, t < 0.5 ? 1.6 : 1, t < 0.5 ? 1.6 : 1, 'NOW'), 'L');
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
return fishing_boat_flags_16bit;
},
function(){
const newsstand_kiosk_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '1': '#5a5f78', '2': '#8b93ad', '3': '#bcc4d8', '4': '#e2e8f4', 'B': '#23703c', 'C': '#3aa34a', 'A': '#16442e', 'p': '#fff09a', 'q': '#4a2416', 'o': '#ffcb3d', 'c': '#d02432', 'M': '#3f86e0', 'D': '#74cc55', 'X': '#d46ab8', 'h': '#f08a24', 'H': '#4fc9c8', 'd': '#ec3d3c', 'W': '#ffffff', 'Y': '#fff8e4', 's': '#a5652f', 't': '#cc8d4b', 'u': '#ebbd7c', 'Z': '#efe0bc', 'z': '#cdb694', '6': '#3b3e58', 'n': '#cf8d1e' };

  const scene = function (f) {
  const open = f < 30 ? 1 : f < 36 ? 1 - (f - 30) / 6 : f < 42 ? 0 : (f - 42) / 6;
  const lit = open > 0.8;
  // 台座と本体
  part(() => { cyl(11, 55, 46, 7, '12343', 2); });
  part(() => {
    rect(13, 22, 42, 34, 'B');
    rect(13, 22, 3, 34, 'C'); rect(52, 22, 3, 34, 'A');
    rect(17, 25, 34, 22, lit ? 'p' : 'q');
    rect(17, 25, 34, 2, lit ? 'o' : 'K');
  });
  // 雑誌の棚
  const cols = ['c', 'M', 'o', 'D', 'X', 'h', 'H', 'd'];
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k < 6; k++) {
      const x = 18 + k * 5 + (row ? 1 : 0), y = 30 + row * 9;
      const c = cols[(k + row * 3) % cols.length];
      part(() => {
        rect(x, y, 4, 7, c);
        rect(x + 1, y + 1, 2, 2, 'W');
        rect(x, y + 5, 4, 1, 'Y');
      });
    }
    rect(17, 37 + row * 9, 34, 2, 's');
  }
  // 前の台と紙束
  part(() => {
    rect(13, 47, 42, 3, 't'); rect(13, 47, 42, 1, 'u');
    rect(16, 50, 36, 6, 'A');
  });
  for (const [x, y, w] of [[15, 52, 13], [17, 49, 10], [41, 52, 12], [31, 54, 8]]) {
    part(() => {
      rect(x, y, w, 5, 'Z');
      rect(x, y, w, 1, 'Y');
      rect(x, y + 2, w, 1, 'z'); rect(x, y + 4, w, 1, 'z');
      rect(x + (w >> 1) - 1, y, 2, 5, 'c');
    });
  }
  // 雨よけ
  const h = Math.round(22 - 17 * open);
  const spread = Math.round(5 * open);
  part(() => {
    poly([[15, 23], [52, 23], [52 + spread, 23 + h], [15 - spread, 23 + h]], (x, y) =>
      Math.floor((x - 15 + spread * (x - 34) / -40) / 5) % 2 === 0 ? (y > 23 + h - 3 ? 'B' : 'C') : (y > 23 + h - 3 ? 'z' : 'Y'));
    for (let x = 16 - spread; x < 52 + spread; x += 5) ell(x + 2, 23 + h, 2.2, 1.6, 'C');
  });
  // 灯り
  if (lit) {
    part(() => { rect(33, 29, 2, 2, '6'); ell(34, 32, 2.4, 2.4, 'opW'); });
    const r = f % 8 < 4 ? 0 : 1;
    for (const [dx, dy] of [[-5, 0], [5, 0], [-4, 3], [4, 3]]) {
      dot(34 + dx, 32 + dy, 'W'); dot(34 + dx + Math.sign(dx) * r, 32 + dy + Math.sign(dy) * r, 'o');
    }
  }
  // 八角屋根
  part(() => {
    poly([[7, 22], [14, 14], [25, 10], [43, 10], [54, 14], [61, 22], [52, 25], [16, 25]], (x, y) => {
      const u = (x - 34) / (8 + (y - 10) * 1.5);
      return u < -0.62 ? 'D' : u < -0.2 ? 'C' : u < 0.25 ? 'B' : u < 0.65 ? 'B' : 'A';
    });
    for (const [a, b] of [[14, 27], [25, 31], [37, 43], [48, 54]]) line(b, 11, a, 24, 'A');
    rect(8, 22, 53, 2, 'D');
    rect(14, 24, 41, 1, 'A');
  });
  part(() => { ell(34, 9, 7, 2.6, 'ABCDD'); rect(33, 5, 3, 3, 'o'); ell(34, 5, 2.2, 2, 'nop'); });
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
return newsstand_kiosk_16bit;
},
function(){
const scan_document_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'W': '#ffffff', '3': '#bcc4d8', '2': '#8b93ad', '4': '#e2e8f4', '6': '#3b3e58', 'N': '#7cbcf6', 'C': '#3aa34a', 'o': '#ffcb3d', 'L': '#2a55b0', '1': '#5a5f78', 'M': '#3f86e0', 'O': '#cbe8ff', 'J': '#1c2f6e' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const sy = Math.round(34 + 20 * Math.sin(ph));
  const page = (dx, clean) => {
    rect(17 + dx, 11, 34, 46, clean ? 'W' : '3');
    rect(17 + dx, 55, 34, 2, clean ? '3' : '2');
    rect(49 + dx, 11, 2, 46, clean ? '4' : '2');
    const c = clean ? '6' : '2';
    rect(21 + dx, 15, 12, 8, clean ? 'N' : '2');
    if (clean) {
      poly([[21, 22], [25, 17], [28, 20], [30, 19], [32, 22]], 'C');
      rect(29, 16, 2, 2, 'o');
    }
    rect(36 + dx, 16, 11, 2, c); rect(36 + dx, 20, 8, 2, c);
    const widths = [26, 22, 26, 18, 26, 24, 14];
    for (let k = 0; k < widths.length; k++) {
      const jitter = clean ? 0 : (k % 3) - 1;
      rect(21 + dx + jitter, 27 + k * 4, widths[k], 2, k === 0 ? (clean ? 'L' : '2') : c);
    }
  };
  // 下側の未処理ページは少しずれてぎざぎざ
  part(() => {
    for (let y = sy; y < 57; y++) {
      const off = 2 + ((y >> 2) % 2);
      rect(17 + off, y, 34, 1, y > 54 ? '2' : '3');
      if (y >= 27 && y < 54 && (y - 27) % 4 < 2) rect(22 + off, y, [24, 20, 24, 16, 24, 22, 14][(y - 27) >> 2], 1, '2');
      if (y < 23 && y >= 15) rect(21 + off, y, 12, 1, '2');
    }
  }, '1');
  // 処理済み部分
  if (sy > 11) {
    part(() => {
      page(0, true);
      rect(17, sy, 36, 60 - sy, function () { return null; });
    }, '2');
  }
  // 走査線より下を描き直す
  part(() => {
    for (let y = Math.max(11, sy); y < 57; y++) {
      const off = 1 + ((y >> 2) % 2);
      rect(17 + off, y, 34, 1, y > 54 ? '2' : '3');
      if (y >= 27 && y < 54 && (y - 27) % 4 < 2) rect(22 + off + (y % 3), y, [24, 20, 24, 16, 24, 22, 14][(y - 27) >> 2], 1, '2');
      if (y < 23 && y >= 15) rect(21 + off, y, 12, 1, '2');
    }
  }, '1');
  // 青い光の線
  part(() => {
    rect(11, sy - 1, 46, 3, 'M');
    rect(11, sy, 46, 1, 'O');
    rect(13, sy - 2, 42, 1, 'N');
    rect(13, sy + 2, 42, 1, 'L');
  }, 'J');
  sparkle(11, sy, 2, 'N', 'W');
  sparkle(56, sy, 2, 'N', 'W');
  // 四隅の枠
  const pulse = f % 12 < 6 ? 'M' : 'N';
  for (const [x, y, dx, dy] of [[7, 6, 1, 1], [60, 6, -1, 1], [7, 61, 1, -1], [60, 61, -1, -1]]) {
    part(() => {
      rect(dx > 0 ? x : x - 11, dy > 0 ? y : y - 2, 12, 3, pulse);
      rect(dx > 0 ? x : x - 2, dy > 0 ? y : y - 11, 3, 12, pulse);
      rect(dx > 0 ? x : x - 11, dy > 0 ? y : y, 12, 1, dy > 0 ? 'O' : 'L');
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
return scan_document_16bit;
},
function(){
const tortilla_press_16bit = (() => {
  const S = 74;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'b': '#a3162a', 'a': '#6e0f1e', 'n': '#cf8d1e', 'o': '#ffcb3d', 'e': '#ff7a62', 'f': '#8a3a12', 't': '#cc8d4b', '5': '#262838', '6': '#3b3e58', '7': '#565b7e', '2': '#8b93ad', '1': '#5a5f78', 'z': '#cdb694', 'Z': '#efe0bc', 'Y': '#fff8e4', 'q': '#4a2416', 's': '#a5652f', 'r': '#73401f', '3': '#bcc4d8', '4': '#e2e8f4', 'u': '#ebbd7c', 'W': '#ffffff' };

  const scene = function (f) {
  let a, dough;
  if (f < 10) { a = 0.7; dough = 'ball'; }
  else if (f < 18) { a = 0.7 * (1 - (f - 9) / 9); dough = 'ball'; }
  else if (f < 27) { a = 0; dough = 'none'; }
  else if (f < 34) { a = 0.7 * (f - 26) / 8; dough = 'flat'; }
  else if (f < 45) { a = 0.7; dough = 'flat'; }
  else { a = 0.7; dough = 'ball'; }
  const push = f >= 18 && f < 26 && f % 4 < 2 ? 1 : 0;
  // 脚と下の鉄板
  part(() => { ell(16, 58, 4, 3, '567'); ell(46, 59, 4, 3, '567'); });
  part(() => {
    ell(31, 52, 23, 8, '6');
    rect(8, 48, 47, 5, x => x < 14 ? '2' : x < 24 ? '1' : x < 44 ? '7' : '6');
    ell(31, 47, 23, 8, '7');
    ell(31, 47, 20, 6, '12');
    ell(31, 47, 17, 5, '1');
  });
  if (dough === 'ball') part(() => { ell(31, 43, 7.5, 6.5, 'zzZZY'); dot(28, 44, 'z'); dot(34, 46, 'z'); }, 'q');
  if (dough === 'flat') {
    part(() => {
      ell(31, 47, 17, 5.4, 'Z');
      ell(27, 45.5, 9, 2.4, 'Y');
      for (const [x, y] of [[22, 47], [28, 49], [36, 45], [41, 48], [33, 50], [25, 44]]) { rect(x, y, 3, 1, 't'); dot(x + 1, y + 1, 's'); }
    }, 'r');
  }
  part(() => { rrect(3, 41, 8, 10, 2, '2'); rect(4, 42, 2, 7, '3'); ell(7, 45, 1.6, 1.6, '6'); });
  // 上の鉄板と柄
  xf(-a, 9, 44, 0, push);
  part(() => {
    ell(31, 43, 22, 6.5, '6');
    rect(9, 39, 45, 5, x => x < 15 ? '2' : x < 25 ? '1' : x < 45 ? '7' : '6');
    ell(31, 39, 22, 6.5, '6712');
    ell(31, 38.5, 13, 3.4, '721');
    ell(31, 38, 4, 1.8, '23');
  });
  part(() => {
    seg(46, 36, 57, 36, 2.6, 2.6, '2');
    line(46, 35, 57, 35, '4');
    seg(53, 36, 59, 36, 3.4, 3.4, 't');
    line(52, 34, 59, 34, 'u');
    line(52, 38, 59, 38, 's');
  });
  xf();
  if (f >= 18 && f < 23) {
    sparkle(58, 56, 2, 'o', 'W');
    sparkle(6, 57, 2, 'o', 'W');
    sparkle(34, 30, f - 17 > 3 ? 1 : 3, 'o', 'W');
  }
  if (f >= 34 && f < 46) {
    for (let k = 0; k < 3; k++) {
      const y = 40 - ((f + k * 4) % 12);
      const x = 22 + k * 10 + Math.round(Math.sin((f + k * 3) * 0.8));
      part(() => rect(x, y, 2, 3, '4'), '2');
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
return tortilla_press_16bit;
},
function(){
const antibody_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'J': '#1c2f6e', 'L': '#2a55b0', 'M': '#3f86e0', 'N': '#7cbcf6', 'F': '#1d5c66', 'G': '#2a92a0', 'H': '#4fc9c8', 'I': '#b4f2ea', 'o': '#ffcb3d', 'R': '#a2439c', 'P': '#3d1a52', 'Q': '#6e2c7e', 'X': '#d46ab8', 'W': '#ffffff' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const by = Math.round(1.8 * Math.sin(ph));
  const bx = Math.round(1.2 * Math.sin(ph * 2));
  xf(0, 0, 0, bx, by);
  const bead = (x0, y0, x1, y1, r, ramp) => {
    seg(x0, y0, x1, y1, r + 0.4, r + 0.4, ramp[1]);
    for (let k = 0; k <= 4; k++) {
      const x = x0 + (x1 - x0) * k / 4, y = y0 + (y1 - y0) * k / 4;
      ell(x, y, r, r, ramp);
    }
  };
  part(() => {
    bead(30, 56, 30, 41, 4.4, 'JLLMN');
    bead(30, 41, 17, 25, 4.4, 'JLLMN');
  });
  part(() => {
    bead(38, 56, 38, 41, 4.4, 'JLLMN');
    bead(38, 41, 51, 25, 4.4, 'JLLMN');
  });
  part(() => bead(10, 29, 21, 42, 3.4, 'FGHHI'));
  part(() => bead(58, 29, 47, 42, 3.4, 'FGHHI'));
  rect(30, 44, 9, 2, 'o'); rect(30, 49, 9, 2, 'o');
  xf();
  // 異物をつかまえる
  for (const [dir, lag] of [[-1, 0], [1, 24]]) {
    const t = (f + lag) % 48;
    const tipx = 34 + dir * 19 + bx, tipy = 19 + by;
    let x = tipx, y = tipy - 5, r = 6, show = true;
    if (t >= 24 && t < 30) { r = 6 - (t - 23) * 0.8; }
    else if (t >= 30 && t < 34) show = false;
    else if (t >= 34) {
      const k = (48 - t) / 14;
      x = tipx + dir * 3 * k; y = tipy - 5 + 16 * k; r = 5;
    }
    if (show) {
      part(() => {
        for (let k = 0; k < 7; k++) {
          const a = k * TAU / 7 + ph * 2 * dir;
          seg(x, y, x + Math.cos(a) * (r + 1.6), y + Math.sin(a) * (r + 1.6), 1.2, 0.9, 'R');
        }
        ell(x, y, r, r, 'PQRRX');
        if (r > 4) { dot(Math.round(x - 2), Math.round(y), 'K'); dot(Math.round(x + 2), Math.round(y), 'K'); rect(Math.round(x - 1), Math.round(y + 2), 3, 1, 'K'); }
      });
    }
    part(() => {
      seg(tipx - 7, tipy + 5, tipx - 6.5, tipy - 2, 2.4, 1.4, 'N');
      seg(tipx + 7, tipy + 5, tipx + 6.5, tipy - 2, 2.4, 1.4, 'N');
    });
    if (t < 8) {
      const s = 4 + t;
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + 0.3;
        const px = Math.max(3, Math.min(64, x + Math.cos(a) * s * 1.2)), py = Math.max(3, y + Math.sin(a) * s);
        sparkle(px, py, t < 5 ? 1 : 0, 'o', 'W');
      }
    }
    if (t >= 30 && t < 34) sparkle(tipx, tipy - 5, t - 28, 'H', 'W');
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
return antibody_16bit;
},
function(){
const space_suit_16bit = (() => {
  const S = 72;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '2': '#8b93ad', '3': '#bcc4d8', '1': '#5a5f78', '4': '#e2e8f4', 'W': '#ffffff', 'h': '#f08a24', 'o': '#ffcb3d', 'c': '#d02432', 'e': '#ff7a62', 'a': '#6e0f1e', 'E': '#b9ec7a', 'B': '#23703c', 'O': '#cbe8ff', 'L': '#2a55b0', 'm': '#8a5412', 'n': '#cf8d1e', 'p': '#fff09a', 'N': '#7cbcf6' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const a = 0.3 * Math.sin(ph);
  const by = Math.round(1.5 * Math.sin(ph * 2));
  xf(a, 34, 34, 0, by);
  // 背負い装置
  part(() => {
    rrect(17, 21, 34, 26, 4, '2');
    rect(19, 23, 4, 20, '3'); rect(46, 23, 3, 22, '1');
  });
  // 脚
  for (const s of [-1, 1]) {
    part(() => {
      seg(34 + s * 6, 44, 34 + s * 9, 54, 5.2, 4.6, s < 0 ? '4' : '3');
      seg(34 + s * 6, 43, 34 + s * 8, 52, 2, 2, s < 0 ? 'W' : '4');
      rect(34 + s * 8 - 4, 49, 9, 2, 'h');
    });
    part(() => { ell(34 + s * 10, 56, 5.5, 4, '12234'); rect(34 + s * 10 - 5, 58, 11, 2, '1'); });
  }
  // 胴
  part(() => {
    rrect(23, 28, 22, 21, 6, '4');
    rect(25, 31, 5, 15, 'W'); rect(40, 32, 4, 15, '3');
    rect(24, 44, 20, 3, '2'); rect(32, 44, 4, 3, 'o');
  });
  // 腕
  for (const s of [-1, 1]) {
    const wave = s > 0 ? Math.round(3 * Math.sin(ph * 2)) : -Math.round(2 * Math.sin(ph * 2));
    part(() => {
      seg(34 + s * 11, 33, 34 + s * 18, 39, 5, 4.4, s < 0 ? '4' : '3');
      seg(34 + s * 18, 39, 34 + s * 21, 33 + wave, 4.4, 3.8, s < 0 ? '4' : '3');
      seg(34 + s * 11, 31, 34 + s * 17, 36, 1.8, 1.8, 'W');
      seg(34 + s * 13, 38, 34 + s * 16, 33, 1.2, 1.2, 'c');
    });
    part(() => { ell(34 + s * 21.5, 30 + wave, 4.2, 4.4, '12344'); rect(34 + s * 21 - 3, 33 + wave, 7, 2, '1'); });
  }
  // 胸の装置
  const blink = (f >> 3) % 3;
  part(() => {
    rrect(27, 34, 14, 9, 2, '3');
    rect(29, 36, 2, 2, blink === 0 ? 'e' : 'a');
    rect(33, 36, 2, 2, blink === 1 ? 'E' : 'B');
    rect(37, 36, 2, 2, blink === 2 ? 'O' : 'L');
    rect(29, 40, 10, 1, '1');
  });
  if (blink === 0) dot(30, 36, 'W');
  // ヘルメット
  part(() => { cyl(26, 27, 16, 4, '1234', 1); });
  part(() => {
    ell(34, 17, 13, 12.5, '2344W');
    ell(34, 18, 10, 8.5, '1');
    ell(34, 18, 9, 7.6, 'mnnoop');
    ell(30.5, 15, 3, 2, 'p', 'mnop');
    rect(29, 14, 3, 2, 'W', 'mnopW');
    line(36, 23, 41, 19, 'p', 'mno');
  });
  part(() => { ell(21.5, 17, 2.2, 4, '123'); ell(46.5, 17, 2.2, 4, '123'); });
  xf();
  for (const [x, y, o] of [[8, 10, 0], [58, 55, 12], [59, 9, 24], [9, 56, 36]]) {
    const t = (f + o) % 48;
    if (t < 8) sparkle(x, y, t < 4 ? 2 : 1, 'N', 'W');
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
return space_suit_16bit;
},
function(){
const flight_stick_16bit = (() => {
  const S = 70;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '5': '#262838', '2': '#8b93ad', '1': '#5a5f78', '7': '#565b7e', '6': '#3b3e58', 'c': '#d02432', 'o': '#ffcb3d', 'W': '#ffffff', 'H': '#4fc9c8', 'I': '#b4f2ea', 'G': '#2a92a0', 'e': '#ff7a62', 'b': '#a3162a', '3': '#bcc4d8', 'd': '#ec3d3c', 'p': '#fff09a' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  const tilt = 0.26 * Math.sin(ph);
  const fb = Math.round(3 * Math.sin(ph * 2));
  // 台座
  part(() => {
    ell(34, 57, 27, 6, '5');
    rect(7, 50, 55, 7, x => x < 14 ? '2' : x < 24 ? '1' : x < 46 ? '7' : '6');
    ell(34, 50, 27, 8, '6712');
    ell(34, 49, 19, 5.5, '671');
  });
  for (const [x, c] of [[14, 'c'], [21, 'o']]) part(() => { ell(x, 56, 2.4, 1.8, c); dot(x - 1, 55, 'W'); });
  part(() => { rect(43, 55, 13, 3, '5'); rect(45 + ((f >> 2) % 9), 55, 2, 3, 'H'); });
  // 付け根の灯
  const dir = Math.atan2(Math.cos(ph * 2) * 0.8, Math.sin(ph));
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8;
    let d = Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir)));
    const c = d < 0.45 ? 'I' : d < 1.2 ? 'G' : '5';
    rect(Math.round(34 + Math.cos(a) * 16) - 1, Math.round(49 + Math.sin(a) * 4.5), 3, 2, c);
    if (d < 0.45) sparkle(34 + Math.cos(a) * 16, 49 + Math.sin(a) * 4.5, 2, 'H', 'W');
  }
  // じゃばら
  part(() => {
    ell(34, 48, 11, 4, '567');
    ell(34 + tilt * 8, 45, 8.5, 3.4, '567');
    ell(34 + tilt * 15, 42, 6.5, 2.8, '567');
  });
  xf(tilt, 34, 49, 0, fb);
  part(() => { cyl(31, 31, 7, 12, '56721', 1); });
  part(() => {
    poly([[27, 34], [42, 34], [40, 26], [43, 19], [44, 11], [38, 7], [29, 8], [25, 13], [27, 22], [28, 28]], (x, y) =>
      x < 29 ? '1' : x < 32 ? '7' : x < 39 ? '6' : '5');
    line(30, 11, 29, 20, '2'); line(30, 24, 31, 31, '2');
    for (let y = 22; y <= 30; y += 3) line(34, y + 1, 40, y - 1, '5');
  });
  part(() => { poly([[25, 17], [20, 19], [20, 24], [24, 28], [27, 26], [24, 22], [27, 20]], 'c'); line(21, 20, 24, 19, 'e'); line(21, 24, 24, 27, 'b'); });
  part(() => { ell(36, 11, 4.6, 3.6, '1233'); ell(36, 9.5, 2.2, 1.8, '56'); });
  part(() => { ell(30, 12, 2, 2, 'bcde'); });
  part(() => { rect(29, 33, 13, 3, 'o'); rect(29, 33, 13, 1, 'p'); });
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
return flight_stick_16bit;
},
function(){
const morning_kitchen_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', 'Z': '#efe0bc', 'z': '#cdb694', 't': '#cc8d4b', 'N': '#7cbcf6', 'O': '#cbe8ff', 'Y': '#fff8e4', 'p': '#fff09a', 'o': '#ffcb3d', 'W': '#ffffff', 'B': '#23703c', 'C': '#3aa34a', 'D': '#74cc55', 'u': '#ebbd7c', 'd': '#ec3d3c', 'b': '#a3162a', 'c': '#d02432', 'r': '#73401f', '2': '#8b93ad', '6': '#3b3e58', 'm': '#8a5412', 'n': '#cf8d1e', 's': '#a5652f', '3': '#bcc4d8', 'q': '#4a2416', '1': '#5a5f78', 'M': '#3f86e0', 'h': '#f08a24', 'a': '#6e0f1e', 'e': '#ff7a62', '4': '#e2e8f4' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  // 壁と床
  part(() => {
    rrect(5, 6, 58, 56, 3, 'Z');
    for (let y = 38; y < 46; y += 4) rect(5, y, 58, 1, 'z');
    for (let x = 9; x < 62; x += 6) rect(x, 35, 1, 12, 'z');
  });
  // 出窓
  part(() => {
    rect(17, 9, 30, 27, 't');
    rect(19, 11, 26, 23, (x, y) => y < 18 ? 'N' : y < 24 ? 'O' : y < 28 ? 'Y' : 'p');
    ell(38, 21, 4.5, 4.5, 'opW');
    ell(24, 31, 8, 5, 'BCD', 'NOYp');
    ell(42, 33, 7, 5, 'BCD', 'NOYpBCD');
    rect(31, 11, 2, 23, 't'); rect(19, 22, 26, 2, 't');
    rect(16, 35, 32, 2, 'u');
  });
  // カーテン
  for (const s of [-1, 1]) {
    part(() => {
      for (let y = 9; y < 33; y++) {
        const k = (y - 9) / 24;
        const sway = Math.round(2.5 * k * Math.sin(ph * 2 - k * 2.5 + (s > 0 ? 0.8 : 0)));
        const w = Math.round(8 - 3 * Math.sin(k * Math.PI) + 1);
        const x0 = s < 0 ? 14 : 50 - w + 1;
        for (let i = 0; i < w; i++) dot(x0 + i + sway, y, (i % 3 === 0) ? 'd' : (i % 3 === 2 ? 'b' : 'c'));
        if (y > 30) for (let i = 0; i < w; i++) dot(x0 + i + sway, y, 'o');
      }
    });
  }
  part(() => { rect(10, 8, 48, 2, 'r'); });
  // 吊り鍋
  part(() => { rect(48, 14, 14, 2, '2'); });
  const sw = Math.round(1.4 * Math.sin(ph));
  line(55, 16, 55 + sw, 24, '6');
  part(() => { ell(55 + sw, 29, 5.5, 5.5, 'mnop'); rect(50 + sw, 24, 11, 3, 'n'); rect(50 + sw, 24, 11, 1, 'p'); });
  // 流し台
  part(() => {
    rect(6, 48, 56, 13, 's');
    rect(6, 48, 56, 4, '3'); rect(6, 48, 56, 1, 'W');
    for (const x of [9, 26, 43]) { rect(x, 53, 16, 8, 't'); rect(x, 53, 16, 1, 'u'); rect(x + 7, 55, 2, 3, 'q'); }
  });
  part(() => { rect(11, 47, 18, 4, '1'); rect(12, 48, 16, 2, '2'); });
  // 蛇口
  part(() => { rect(17, 38, 3, 10, '3'); rect(17, 38, 9, 3, '3'); rect(24, 40, 2, 3, '2'); rect(17, 38, 9, 1, 'W'); });
  const dr = f % 12;
  if (dr < 5) { dot(24, 43 + dr, 'M'); dot(25, 43 + dr, 'N'); }
  // コンロと赤いやかん
  part(() => { rect(34, 47, 23, 3, '6'); rect(38, 46, 15, 1, 'h'); });
  part(() => {
    for (let k = 0; k <= 14; k++) {
      const a = Math.PI + k * Math.PI / 14;
      ell(45 + Math.cos(a) * 7, 38 + Math.sin(a) * 6, 1.2, 1.2, '6');
    }
  });
  part(() => {
    seg(39, 42, 33, 36, 2.4, 1.4, 'c');
    ell(45, 42, 9.5, 6, 'abccde');
    rect(37, 45, 17, 2, 'b');
    ell(42, 39.5, 2, 1.2, 'e');
    dot(41, 39, 'W');
  });
  part(() => { rect(42, 35, 7, 2, '6'); ell(45, 34, 1.8, 1.4, 'no'); });
  // 朝の光
  remap({ Z: 'Y', z: 'Z', t: 'u', s: 't', u: 'Z', '3': '4' }, (x, y) => {
    const d = x * 0.75 + y * -0.66;
    return y > 14 && ((d > -20 && d < -12) || (d > -8 && d < -4));
  });
  // 湯気
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 8) % 24) / 24;
    const x = 32 - t * 3 + Math.sin(t * TAU + k) * 2;
    const y = 33 - t * 17;
    part(() => ell(x, y, 1.4 + t * 1.6, 1.4 + t * 1.3, '34W'), '2');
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
return morning_kitchen_16bit;
},
function(){
const updraft_vent_16bit = (() => {
  const S = 68;
  const OFF = (S - 68) >> 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { 'K': '#251728', '1': '#5a5f78', '2': '#8b93ad', '3': '#bcc4d8', '4': '#e2e8f4', '6': '#3b3e58', '5': '#262838', 'C': '#3aa34a', 'D': '#74cc55', 'W': '#ffffff', 'O': '#cbe8ff', 'N': '#7cbcf6', 'G': '#2a92a0', 'e': '#ff7a62', 'a': '#6e0f1e', 'f': '#8a3a12', 'B': '#23703c', 't': '#cc8d4b', 'h': '#f08a24', 'r': '#73401f', 'g': '#c4601a', 'i': '#ffb347' };

  const scene = function (f) {
  const ph = f * TAU / 48;
  // 石の通気口
  part(() => {
    ell(34, 55, 26, 7, '1');
    rect(8, 49, 53, 6, '1');
    ell(34, 49, 26, 9, '2');
  });
  for (let k = 0; k < 11; k++) {
    const a = k * TAU / 11 + 0.15;
    part(() => ell(34 + Math.cos(a) * 20, 49 + Math.sin(a) * 6.4, 6.2, 3.6, k % 3 === 0 ? '12334' : '1223'), '6');
  }
  part(() => { ell(34, 49, 15, 4.6, '5'); ell(34, 50, 11, 3, 'K'); ell(34, 48, 12, 1.6, '6', '5K'); });
  for (const [x, y] of [[13, 56], [30, 59], [49, 57]]) { rect(x, y, 3, 2, 'C'); dot(x + 1, y - 1, 'D'); }
  // 風の筋
  for (let k = 0; k < 4; k++) {
    const bx = [24, 31, 38, 45][k];
    part(() => {
      const head = 48 - ((f * 2 + k * 13) % 48);
      for (let j = 0; j < 3; j++) {
        const h = head + j * 16 > 48 ? head + j * 16 - 48 : head + j * 16;
        for (let i = 0; i < 11; i++) {
          const y = h + i;
          if (y < 8 || y > 49) continue;
          const x = bx + Math.sin(y * 0.22 + k * 1.7) * 2.4 + (bx - 34) * (49 - y) / 80;
          seg(x, y, x, y + 1, i < 3 ? 1.5 : 0.8, i < 3 ? 1.5 : 0.8, i < 4 ? 'W' : i < 8 ? 'O' : 'N');
        }
      }
    }, 'G');
  }
  // 舞い上がる葉と羽根
  const items = [[0, 'leaf', 'BCD'], [0.2, 'feather', '34W'], [0.4, 'leaf', 'ghi'], [0.6, 'leaf', 'BCD'], [0.8, 'feather', 'NOW']];
  items.forEach(([off, kind, ramp], n) => {
    const t = (f / 48 + off) % 1;
    const y = 47 - t * 38;
    const x = 34 + Math.sin(t * TAU * 1.5 + n * 2) * (6 + t * 15);
    const a = t * TAU * 3 + n;
    const c = Math.cos(a), s = Math.sin(a), len = t < 0.08 || t > 0.93 ? 3 : 5;
    part(() => {
      if (kind === 'leaf') {
        poly([[x - c * len, y - s * len], [x - s * 3, y + c * 3], [x + c * len, y + s * len], [x + s * 3, y - c * 3]], ramp[1]);
        poly([[x - c * len, y - s * len], [x - s * 3, y + c * 3], [x + c * len, y + s * len]], ramp[2]);
        line(x - c * (len + 1), y - s * (len + 1), x + c * (len - 1), y + s * (len - 1), ramp[0]);
      } else {
        seg(x - c * len * 0.6, y - s * len * 0.6, x + c * len, y + s * len, 2.4, 0.8, ramp[2]);
        line(x - c * (len + 1), y - s * (len + 1), x + c * len, y + s * len, ramp[0]);
      }
    });
  });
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
return updraft_vent_16bit;
}
]);
