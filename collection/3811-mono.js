window.pixelBatch("3811-mono",[
function(){
const ichthyosaurus_mono = (() => {
  // イクチオサウルス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bodyBob = Math.sin(ph) * 6.0;
    const wag = Math.sin(ph - 0.8) * 8.2;
    reset();

    const K = 2.15, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 78 + bodyBob;

    // 1: Far flipper
    tube([[X(39), cy + 11], [X(35), cy + 28], [X(32), cy + 34]], (u) => 5.4 - u * 3.0, (u, nx, ny, x, y) => bayer(x, y, 12.5), 1);

    // 2: Sleek curved dorsal fin
    for (let dy = 0; dy <= 22; dy++) {
      const v = dy / 22;
      const w = Math.max(2, Math.round(v * 14));
      const xs = Math.round(X(30) - (1 - v) * 8.2);
      for (let dx = 0; dx < w; dx++) {
        const x = xs + dx, y = Math.round(cy - 32 + dy);
        setPx(x, y, dx < 2 ? 1 : bayer(x, y, clamp(6.0 + (dx / w) * 6.5, 1, 13.5)), 2);
      }
    }

    // 3: Crescent vertical tail fluke
    const tx = X(10), ty = cy + wag * 0.85;
    for (let dy = -26; dy <= 26; dy++) {
      const v = Math.abs(dy) / 26;
      const w = Math.max(2.6, 8.2 * (1 - v * 0.7));
      const sx = Math.round(v * -9.0 + Math.abs(wag) * 0.25 * v);
      for (let dx = sx; dx <= sx + w; dx++) {
        const u = (dx - sx) / w;
        const x = Math.round(tx + dx), y = Math.round(ty + dy);
        setPx(x, y, u < 0.22 ? bayer(x, y, 12) : (dy < -6 && u > 0.65 ? 1 : bayer(x, y, 6.2 + u * 2.5)), 3);
      }
    }

    // 4: Sleek streamlined dolphin-like body with glossy wet rim & white belly
    tube([
      [X(12), cy + wag * 0.7],
      [X(21), cy + wag * 0.25],
      [X(33), cy - 1],
      [X(44), cy - 0.5],
      [X(51), cy + 2]
    ], (u) => {
      if (u < 0.22) return 4.8 + u * 30.0;
      if (u < 0.65) return 11.2 + Math.sin((u - 0.22) / 0.43 * Math.PI * 0.85) * 9.5;
      return 17.2 - (u - 0.65) * 24.5;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.24) return ny > 0.78 ? bayer(x, y, 4.5) : 1; // bright countershaded belly
      if (ny < -0.68) return 1; // glossy wet dorsal reflection band
      if (ny < -0.35) return bayer(x, y, 2.8);
      return bayer(x, y, clamp(7.2 + ny * 5.0, 1, 13));
    }, 4);

    // 5: Long pointed beak snout
    tube([[X(50), cy + 2], [X(61), cy + 6]], (u) => 6.9 - u * 4.2, (u, nx, ny, x, y) => {
      if (ny > 0.3) return 1;
      return ny < -0.38 ? 1 : bayer(x, y, 6.0);
    }, 5);
    line(X(50.5), cy + 5.8, X(60.5), cy + 7.4, 0.9, 2, 201);

    // 6: Big iconic round marine-reptile eye with crisp ring & catchlight!
    const ex = X(46), ey = cy - 3.2;
    ell(ex, ey, 6.8, 6.6, () => 2, 202);
    ell(ex, ey, 5.2, 5.0, () => 1, 203);
    ell(ex + 0.5, ey + 0.3, 3.6, 3.6, () => 2, 204);
    ell(ex - 1.2, ey - 1.4, 1.5, 1.5, () => 1, 205);

    // 7: Foreground pectoral flipper & small pelvic fin
    tube([[X(37), cy + 8.5], [X(31), cy + 28], [X(27), cy + 36.5]], (u) => 6.8 - u * 4.0, (u, nx, ny, x, y) => {
      if (ny < -0.38) return 1;
      return bayer(x, y, clamp(6.8 + ny * 5.5 + u * 2.5, 1, 13.5));
    }, 7);
    tube([[X(23), cy + 10.5], [X(20), cy + 21.5]], (u) => 4.5 - u * 2.4, (u, nx, ny, x, y) => bayer(x, y, 8.5 + ny * 3), 6);

    flush();
    return canvas;
  };
})();
return ichthyosaurus_mono;
},
function(){
const dunkleosteus_mono = (() => {
  // ダンクルオステウス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bite = Math.max(0, Math.sin(ph)) * 11.2;
    const tailW = Math.sin(ph - 0.8) * 6.5;
    const bob = Math.sin(ph) * 2.0;
    reset();

    const K = 2.15, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 78 + bob;

    // 1: Slender shark-like tail fin
    const tx = X(10), ty = cy + tailW;
    for (let dy = -24; dy <= 15; dy++) {
      const v = dy < 0 ? -dy / 24 : dy / 15;
      const w = Math.max(2.5, 9.0 * (1 - v * 0.72));
      const sx = Math.round(v * -8.5);
      for (let dx = sx; dx <= sx + w; dx++) {
        const x = Math.round(tx + dx), y = Math.round(ty + dy);
        setPx(x, y, dx <= sx + 1 ? bayer(x, y, 10) : (dy < -4 && dx > sx + w - 2 ? 1 : bayer(x, y, 5.5)), 1);
      }
    }

    // 2: Small dorsal fin
    for (let dy = 0; dy <= 13; dy++) {
      const w = Math.max(2, Math.round((dy / 13) * 13));
      for (let dx = 0; dx < w; dx++) {
        const x = Math.round(X(23) + dx - (13 - dy) * 0.4), y = Math.round(cy - 26 + dy);
        setPx(x, y, dx < 2 ? 1 : bayer(x, y, 6.2), 2);
      }
    }

    // 3: Unarmored slate-gray rear torso (lighter than dark heavy armor!)
    tube([
      [X(11), cy + tailW * 0.85],
      [X(21), cy + tailW * 0.3],
      [X(34), cy]
    ], (u) => 4.8 + u * 15.5, (u, nx, ny, x, y) => {
      if (ny < -0.58) return 1;
      if (ny > 0.45) return bayer(x, y, 9.2);
      return bayer(x, y, clamp(5.0 + ny * 3.8, 1, 11));
    }, 3);

    // 4: Armored pectoral fin
    tube([[X(37), cy + 17], [X(32), cy + 34], [X(28), cy + 39]], (u) => 6.8 - u * 3.4, (u, nx, ny, x, y) => {
      return ny < -0.35 ? 1 : bayer(x, y, 11.5);
    }, 4);

    // 5: Dark gaping mouth cavity behind bony shear blades
    if (bite > 1.2) {
      for (let y = Math.round(cy + 2); y <= Math.round(cy + 8 + bite); y++) {
        for (let x = Math.round(X(44)); x <= Math.round(X(57)); x++) setPx(x, y, 2, 5);
      }
    }

    // 6: Heavy lower armored jaw swinging open & shut with gleaming bone blade
    const jx1 = X(59), jy1 = cy + 10.5 + bite * 1.15;
    tube([[X(41), cy + 13], [X(51), cy + 14 + bite * 0.55], [jx1, jy1]], (u) => 9.0 - u * 2.6, (u, nx, ny, x, y) => {
      if (ny < -0.52 && u > 0.28) return 1; // crisp razor bone shear edge!
      if (ny > 0.48) return 2;
      const hatch = ((x + y) % 5 === 0) ? 2.5 : 0;
      return bayer(x, y, clamp(10.5 + ny * 3.5 + hatch, 4, 15));
    }, 6);
    // Lower jagged bone fang peak
    line(X(55.5), jy1 - 6, X(57), jy1 - 11.5, 2.2, 1, 6);
    line(X(58.5), jy1 - 6, X(57), jy1 - 11.5, 1.8, 1, 6);

    // 7: Heavy interlocking armored thoracic & cranial skull plates
    const ax0 = Math.round(X(31)), ax1 = Math.round(X(60));
    for (let x = ax0; x <= ax1; x++) {
      const u = (x - ax0) / (ax1 - ax0);
      const topH = (u < 0.72 ? 12.2 : 12.2 - (u - 0.72) * 26) * K;
      const botH = (u < 0.42 ? 9.5 : 3.5 - (u - 0.42) * 2) * K;
      for (let dy = -Math.ceil(topH); dy <= Math.ceil(botH); dy++) {
        const y = Math.round(cy + dy);
        const onSeam =
          (Math.abs(x - X(41)) < 1.2 && dy > -24 && dy < 15) ||
          (Math.abs(x - X(48)) < 1.2 && dy > -24 && dy < 0) ||
          (Math.abs(dy + 6.5) < 1.2 && x > X(41) && x < X(54));
        let col;
        if (onSeam) col = 2;
        else if (x < ax0 + 3) col = dy < 0 ? 1 : 2; // beveled rear armor edge
        else if (dy < -topH + 4.5) col = 1; // crisp metallic top sheen
        else if (dy < -topH + 8) col = bayer(x, y, 4.5);
        else if (dy > botH - 5) col = bayer(x, y, 14.0);
        else {
          const hatch = ((x - y) % 6 === 0 && dy > -4) ? 2.5 : 0;
          col = bayer(x, y, clamp(9.5 + (dy / topH) * 3.8 + hatch, 2, 14.5));
        }
        setPx(x, y, col, 7);
      }
    }
    // Crisp engraved bone-plate rivets
    for (const [rx, ry] of [[35, -7], [35, 0], [44, -7], [44, 0]]) {
      ell(X(rx), cy + ry * K, 1.8, 1.8, () => 1, 7);
    }
    // Razor-sharp overhanging pure white upper bone shear fangs!
    for (let x = Math.round(X(50)); x <= Math.round(X(60)); x++) {
      const lx = (x - OX) / K;
      const fang = lx > 57.5 && lx < 59.8 ? 8.2 : (lx > 53 && lx < 55 ? 4.8 : 2.6);
      for (let k = 0; k <= fang; k++) setPx(x, cy + 3 + k, k === 0 ? 2 : 1, 8);
    }
    // Armored eye socket + fierce glaring eye
    const ex = X(51), ey = cy - 8.5;
    ell(ex, ey, 4.8, 4.4, () => 2, 201);
    ell(ex, ey, 3.2, 2.8, () => 1, 202);
    ell(ex + 1.1, ey, 1.4, 1.4, () => 2, 203);

    flush();
    return canvas;
  };
})();
return dunkleosteus_mono;
},
function(){
const oarfish_mono = (() => {
  // リュウグウノツカイ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();

    const K = 2.08, OX = 6, OY = 4;
    const spine = [];
    for (let i = 0; i <= 96; i++) {
      const u = i / 96;
      const x = OX + (6 + u * 56) * K;
      const env = 0.35 + 0.65 * (1 - u * 0.6);
      const y = OY + (37 + Math.sin(u * Math.PI * 2.4 - ph) * 10.5 * env) * K;
      spine.push([x, y, u]);
    }

    // 1: Blazing crimson dorsal fin crest waving along full length (dark ink with bright rayed stripes!)
    for (let i = 0; i < spine.length - 1; i++) {
      const [x, y, u] = spine[i];
      const h = (4.5 + Math.sin(u * Math.PI * 0.9) * 3.5) * K;
      const isRay = (i % 4 < 2);
      for (let k = 1; k <= h; k++) {
        const v = k / h;
        const py = Math.round(y - 6 - k);
        const col = v > 0.85 ? 1 : (isRay ? bayer(x, py, 12.5) : bayer(x, py, 8.5 + (1 - v) * 4));
        setPx(x, py, col, 1);
      }
    }

    // 2: Long wispy oar-like pelvic filaments streaming under chin
    const [hx, hy] = spine[spine.length - 1];
    for (const dxOff of [0, -6]) {
      let px0 = hx - 6 + dxOff, py0 = hy + 10;
      for (let k = 1; k <= 14; k++) {
        const u = k / 14;
        const fx = hx - 6 + dxOff - u * 21 + Math.sin(ph - u * 3.2) * 5.0 * u;
        const fy = hy + 10 + u * 25;
        line(px0, py0, fx, fy, u > 0.78 ? 2.2 : 1.1, k % 2 ? 2 : 1, 2);
        px0 = fx; py0 = fy;
      }
    }

    // 3: Glossy metallic pure-silver ribbon body with crisp subtle bars
    for (let i = 0; i < spine.length; i++) {
      const [x, y, u] = spine[i];
      const halfH = Math.max(2.6, (1.5 + Math.pow(u, 0.55) * 4.4) * K);
      const stripe = ((i % 10 < 3) && u > 0.15 && u < 0.88);
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = dy / halfH;
        const py = Math.round(y + dy);
        let col;
        if (v < -0.35) col = 1; // dazzling silver mirror highlight!
        else if (v > 0.6) col = bayer(x, py, 8.5);
        else if (stripe && Math.abs(v) < 0.52) col = bayer(x, py, 7.5);
        else col = bayer(x, py, v > 0.2 ? 3.5 : 0.8);
        setPx(x, py, col, 3);
      }
    }

    // 4: Dramatic royal fiery crown plumes sweeping upward from head
    for (let k = 0; k < 5; k++) {
      const spread = (k - 2) * 0.26;
      const sway = Math.sin(ph - k * 0.35) * 5.8;
      const len = (13 + (k === 2 ? 5 : (Math.abs(k - 2) === 1 ? 3 : 0))) * K;
      let px0 = hx - 4, py0 = hy - 10;
      for (let s = 1; s <= 16; s++) {
        const u = s / 16;
        const cx = hx - 4 + u * (spread * 25 - 14.5) + sway * u * u;
        const cy = hy - 10 - u * len * 0.92;
        line(px0, py0, cx, cy, u > 0.72 ? 2.1 : 1.3, s % 3 === 0 ? 1 : 2, 4);
        px0 = cx; py0 = cy;
      }
    }

    // 5: Regal sculpted silver head with bright ring eye & upturned jaw
    ell(hx + 1, hy, 10.6, 10.8, (nx, ny, x, y) => {
      if (ny < -0.35) return 1;
      if (ny > 0.5) return bayer(x, y, 8.0);
      return bayer(x, y, nx > 0.45 && ny > 0.05 ? 4.5 : 1.2);
    }, 5);
    line(hx + 8, hy + 5.8, hx + 11.5, hy + 4.0, 1.0, 2, 201);
    ell(hx + 3.2, hy - 1.5, 3.2, 3.0, () => 2, 202);
    ell(hx + 3.2, hy - 1.5, 1.9, 1.8, () => 1, 203);
    setPx(hx + 3.8, hy - 1.2, 2, 204);

    flush();
    return canvas;
  };
})();
return oarfish_mono;
},
function(){
const vampiresquid_mono = (() => {
  // コウモリダコ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 2);
    const pulse = Math.sin(ph) * 3.8;
    const bob = Math.sin(ph) * 3.4;
    reset();

    const K = 2.15;
    const cx = 78, cy = 66 + bob;

    // 1: Flapping ear-fins on upper sides of mantle dome
    for (const side of [-1, 1]) {
      const ex = cx + side * 26;
      const ey = cy - 19 - flap * 8.2;
      tube([[cx + side * 15, cy - 17], [ex + side * 15, ey]], (u) => 4.8 + Math.sin(u * Math.PI) * 5.6, (u, nx, ny, x, y) => {
        if (u > 0.72) return 1;
        return bayer(x, y, clamp(9.5 + ny * 4.5, 2, 14));
      }, 1);
    }

    // 2: Scalloped dark velvet umbrella web connecting 8 arms
    for (let y = Math.round(cy + 6); y <= Math.round(cy + 56); y++) {
      const v = (y - (cy + 6)) / 50;
      const halfW = (10 + v * 15.5) * K + pulse * v;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        const hem = 56 + Math.sin((u + 1) * Math.PI * 3.5) * 5.5;
        if (y - (cy + 6) > hem) continue;
        const rib = Math.abs(Math.sin((u + 1) * Math.PI * 3.5));
        let col;
        if (rib > 0.92) col = bayer(x, y, u < 0 ? 4.0 : 9.0);
        else if (v > 0.72) col = bayer(x, y, 13.5);
        else col = bayer(x, y, clamp(9.5 + u * 2.8 + v * 2.2, 4, 14.5));
        setPx(x, y, col, 2);
      }
    }

    // 3: Eight curved fleshy arms + softly blinking white photophore pearls!
    for (let k = 0; k < 8; k++) {
      const u = (k / 7) * 2 - 1;
      const ax0 = cx + u * 19.5;
      const ax1 = cx + u * (51.5 + pulse);
      const ay1 = cy + 56 + (1 - Math.abs(u)) * 6.5;
      tube([[ax0, cy + 8.5], [cx + u * 36.5, cy + 34.5], [ax1, ay1]], (r) => 4.5 - r * 2.2, (r, nx, ny, x, y) => {
        if (nx < -0.55) return 1;
        return bayer(x, y, clamp(8.5 + u * 2.5 + r * 3.0, 3, 14));
      }, 3);
      const glow = Math.sin(ph * 2 + k * 0.9);
      const gr = glow > 0.3 ? 3.2 : (glow > -0.35 ? 2.1 : 1.1);
      ell(ax1, ay1 - 3, gr, gr, () => 1, 201);
    }

    // 4: Plump dark velvet mantle dome head with engraved highlight
    ell(cx, cy - 11, 24.8, 26.2, (nx, ny, x, y) => {
      const l = -nx * 0.32 - ny * 0.72;
      if (l > 0.65) return 1;
      if (l > 0.36) return bayer(x, y, 4.5);
      return bayer(x, y, clamp(10.5 - l * 5.0, 3, 15));
    }, 15);
    // Blinking top mantle photophores
    const tg = Math.sin(ph * 2 + 1.2) > 0.1 ? 2.8 : 1.6;
    ell(cx - 11, cy - 28, tg, tg, () => 1, 201);
    ell(cx + 11, cy - 28, tg, tg, () => 1, 201);

    // 5: Huge mesmerizing glowing bioluminescent circular eyes!
    for (const side of [-1, 1]) {
      const ex = cx + side * 11.2, ey = cy - 3.2;
      ell(ex, ey, 7.8, 7.4, () => 2, 202);
      ell(ex, ey, 6.0, 5.6, () => 1, 203);
      ell(ex, ey, 3.2, 3.0, (nx, ny, x, y) => bayer(x, y, 6.5), 204);
      ell(ex - 2.2, ey - 2.2, 1.8, 1.8, () => 1, 205);
    }

    flush();
    return canvas;
  };
})();
return vampiresquid_mono;
},
function(){
const giant_isopod_mono = (() => {
  // ダイオウグソクムシ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();

    const K = 2.04, OX = 8;
    const X = (v) => OX + v * K;
    const cy = 79;

    // 1: Two long swaying antennae sweeping right + short feeler
    for (const [yo, len, pOff] of [[-2, 18, 0], [3, 15, 0.8]]) {
      const w = Math.sin(ph + pOff) * 5.6;
      let px0 = X(48), py0 = cy + (2 + yo) * K;
      for (let i = 1; i <= 18; i++) {
        const u = i / 18;
        const ax = X(48 + u * len);
        const ay = cy + (2 + yo) * K + Math.sin(u * 2.2) * 7.2 + w * u;
        line(px0, py0, ax, ay, Math.max(0.9, 1.8 - u * 0.8), i % 3 === 0 ? 1 : 2, 1);
        px0 = ax; py0 = ay;
      }
    }
    line(X(48), cy + 14.5, X(57), cy + 24.5 + Math.sin(ph - 0.5) * 3.0, 1.2, 2, 1);

    // 2: Seven armored underside walking legs
    for (let k = 0; k < 7; k++) {
      const lx = X(14 + k * 4.8);
      const step = Math.sin(ph * 2 - k * 1.0) * 3.0;
      const ly = cy + 18.5;
      line(lx, ly, lx + 4 + step, ly + 13, 1.9, 2, 2);
      line(lx, ly, lx + 3 + step * 0.6, ly + 9, 0.85, 1, 2);
    }

    // 3: Rounded tail pleotelson shield
    ell(X(13), cy + 2, 15.2, 19.4, (nx, ny, x, y) => {
      if (ny < -0.52) return 1;
      return bayer(x, y, clamp(3.5 + ny * 7.0, 0, 12));
    }, 3);

    // 4..10: Seven interlocking domed glossy pale-gray armor plates!
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const px0 = X(17 + u * 23);
      const h = (11.5 + Math.sin(u * Math.PI) * 3.8) * K;
      const yMid = cy + 2 - Math.sin(u * Math.PI) * 3.6;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h * 0.72); dy++) {
        const v = dy / h;
        const backCurve = -Math.abs(v) * 4.5;
        for (let dx = -4; dx <= 6; dx++) {
          const x = Math.round(px0 + dx + backCurve), y = Math.round(yMid + dy);
          let col;
          if (dx === 6 && v < -0.15 && v > -0.82) col = 1; // crisp specular edge catchlight
          else if (v < -0.52) col = 1;
          else if (v > 0.45) col = bayer(x, y, 8.5);
          else col = bayer(x, y, clamp(2.8 + v * 5.2, 0, 11));
          setPx(x, y, col, 4 + i);
        }
      }
      // Flared armor skirt corner highlight
      ell(px0, yMid + h * 0.72, 2.8, 2.0, () => 1, 4 + i);
    }

    // 11: Domed rounded cephalon (head shield) facing front-right
    ell(X(43), cy + 4, 14.6, 18.0, (nx, ny, x, y) => {
      if (ny < -0.48) return 1;
      return bayer(x, y, clamp(3.2 + ny * 6.5, 0, 12));
    }, 11);
    // Big iconic triangular BLACK compound eye with crisp gleam!
    ell(X(46), cy + 4, 6.2, 5.2, () => 2, 201);
    ell(X(44.8), cy + 2.6, 1.8, 1.4, () => 1, 202);
    // Visor seam on front edge
    line(X(49), cy + 6, X(49.5), cy + 12, 0.9, 2, 201);

    flush();
    return canvas;
  };
})();
return giant_isopod_mono;
},
function(){
const goblin_shark_mono = (() => {
  // ミツクリザメ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wag = Math.sin(ph) * 5.8;
    const thrust = Math.pow(Math.max(0, Math.sin(ph - 0.5)), 1.6) * 10.6;
    const bob = Math.sin(ph) * 2.2;
    reset();

    const K = 2.02, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 80 + bob;

    // 1: Long asymmetric upper-lobe caudal tail fin
    const tx = X(14), ty = cy + wag;
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const fx = tx - u * 18.5, fy = ty - u * 16.5;
      const w = 6.5 * (1 - u * 0.65);
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        const x = Math.round(fx), y = Math.round(fy + dy);
        setPx(x, y, u > 0.72 ? bayer(x, y, 5.5) : (dy < 0 ? 1 : bayer(x, y, 6.2)), 1);
      }
    }
    line(tx, ty + 4, tx - 4, ty + 14.5, 2.2, 2, 1);

    // 2: Two distinctive low rounded dorsal fins
    for (const [dx0, w0, h0] of [[31, 12, 9], [20, 9, 6.5]]) {
      for (let dy = 0; dy <= h0; dy++) {
        const w = Math.max(2, Math.round((dy / h0) * w0));
        for (let dx = 0; dx < w; dx++) {
          const x = Math.round(X(dx0) + dx - (h0 - dy) * 0.4), y = Math.round(cy - 16.5 - h0 + dy);
          setPx(x, y, dx < 2 ? 1 : bayer(x, y, 5.0), 2);
        }
      }
    }

    // 3: Soft pale-pink body translated into crisp airy paper tones!
    tube([
      [X(14), cy + wag * 0.75],
      [X(25), cy + wag * 0.2],
      [X(37), cy - 1],
      [X(48), cy - 1]
    ], (u) => {
      if (u < 0.25) return 4.5 + u * 22;
      if (u < 0.7) return 10.0 + Math.sin((u - 0.25) / 0.45 * Math.PI * 0.85) * 6.3;
      return 15.0 - (u - 0.7) * 10.6;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.42) return bayer(x, y, ny > 0.82 ? 5.5 : 0.6);
      if (ny < -0.58) return 1;
      return bayer(x, y, clamp(2.8 + ny * 3.8, 0, 9));
    }, 3);
    // Crisp 5 gill slits along side
    for (let g = 0; g < 5; g++) {
      const gx = X(41 - g * 1.6);
      line(gx, cy - 2, gx - 1, cy + 6.5, 0.85, 2, 201);
    }

    // 4: Low broad pectoral & pelvic fins
    tube([[X(39), cy + 10], [X(34), cy + 24], [X(30), cy + 28]], (u) => 5.6 - u * 3.0, (u, nx, ny, x, y) => {
      return ny < -0.3 ? 1 : bayer(x, y, 6.2);
    }, 4);
    tube([[X(26), cy + 10], [X(23), cy + 20]], (u) => 4.2 - u * 2.2, (u, nx, ny, x, y) => bayer(x, y, 6.5), 4);

    // 5: Long flat sword-like pointed rostrum (snout)
    tube([[X(47), cy - 7], [X(58), cy - 7], [X(67), cy - 4.4]], (u) => 6.5 - u * 4.2, (u, nx, ny, x, y) => {
      return ny < -0.38 ? 1 : bayer(x, y, ny > 0.42 ? 7.0 : 2.5);
    }, 5);

    // 6: Extending menacing dark-lined goblin jaw & sharp white needle teeth!
    const jx = X(49) + thrust, jy = cy + 6.5;
    if (thrust > 1.2) {
      for (let x = Math.round(X(47)); x <= Math.round(jx + 4); x++) {
        for (let y = Math.round(cy - 2); y <= Math.round(jy + 4); y++) setPx(x, y, 2, 6);
      }
    }
    tube([[X(47) + thrust * 0.7, cy + 1], [jx + 15.2, cy + 2.8]], (u) => 4.0 - u * 1.6, (u, nx, ny, x, y) => ny < 0 ? 1 : 2, 7);
    for (let k = 0; k < 5; k++) {
      const tx2 = jx + 2 + k * 3.2;
      line(tx2, cy + 3.8, tx2, cy + 8.0 + (k % 2 ? 1.2 : 0), 0.75, 1, 202);
    }
    tube([[X(47) + thrust * 0.6, jy + 3], [jx + 13.8, jy + 4.8]], (u) => 3.6 - u * 1.4, (u, nx, ny, x, y) => bayer(x, y, ny > 0.35 ? 6.0 : 2.0), 8);
    for (let k = 0; k < 5; k++) {
      const tx2 = jx + 2 + k * 3.0;
      line(tx2, jy + 1.4, tx2, jy - 3.0, 0.75, 1, 203);
    }

    // Tiny eerie bead eye with catchlight
    ell(X(49.5), cy - 5.2, 2.2, 2.0, () => 2, 204);
    setPx(X(48.8), cy - 5.8, 1, 205);

    flush();
    return canvas;
  };
})();
return goblin_shark_mono;
},
function(){
const barreleye_fish_mono = (() => {
  // デメニギス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.2;
    const eyeTilt = Math.sin(ph) * 3.0;
    const finWave = Math.sin(ph * 2) * 5.0;
    reset();

    const K = 2.15, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 80 + bob;

    // 1: Translucent rayed broad tail fin
    const tx = X(13);
    for (let dy = -24; dy <= 24; dy++) {
      const v = Math.abs(dy) / 24;
      const w = 9 + v * 6.5;
      const sx = Math.round(finWave * 0.4 * v);
      for (let dx = -w; dx <= 0; dx++) {
        const x = Math.round(tx + dx + sx), y = Math.round(cy + dy);
        setPx(x, y, Math.abs(dy) % 5 === 0 ? 1 : bayer(x, y, 5.5), 1);
      }
    }
    // Dorsal & anal translucent fins
    for (let dx = 0; dx <= 17; dx++) {
      const h = Math.round(11 - dx * 0.35);
      for (let dy = 0; dy < h; dy++) {
        setPx(X(16) + dx, cy - 21 - dy, dx % 3 === 0 ? 1 : bayer(dx, dy, 6.5), 1);
        setPx(X(16) + dx, cy + 21 + dy, dx % 3 === 0 ? 1 : bayer(dx, dy, 6.5), 1);
      }
    }

    // 2: Dark chocolate-brown cylindrical fish body with crisp engraved scale arcs!
    ell(X(33), cy + 2, 46.2, 24.0, (nx, ny, x, y) => {
      if (nx > 0.25 && ny < 0.08) return 0; // cutout for glass dome
      const scale = (((x + (y >> 2) * 4) % 9 === 0) && (y % 6 === 0));
      if (ny < -0.68) return bayer(x, y, 6.0);
      return bayer(x, y, clamp(10.5 + ny * 3.8 + (scale ? -4.0 : 0), 2, 15));
    }, 2);

    // 3: Transparent GLASS DOME head (crisp dark chamber + bright white dome rim & reflection arcs!)
    const dxC = X(45), dyC = cy - 8.5;
    ell(dxC, dyC, 26.2, 22.8, (nx, ny, x, y) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.88) return 1; // crisp glowing glass rim inside outline!
      if (d > 0.72) return bayer(x, y, 3.0);
      return bayer(x, y, 12.2 + ny * 2.0); // dark translucent depth inside dome
    }, 3);

    // 4: Two glowing upward-facing BARREL EYES suspended inside dome!
    for (const [exOff, eyOff, sc] of [[-8.2, 2.2, 0.88], [7.8, 3.0, 0.82]]) {
      const ex = dxC + exOff + eyeTilt * 0.7;
      const ey = dyC + eyOff;
      for (let k = 0; k <= 11; k++) {
        const w = (6.4 - k * 0.2) * sc;
        for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
          setPx(ex + ox, ey + 9 - k, Math.abs(ox) > w - 1.2 ? 1 : bayer(ex + ox, ey - k, 6.5 - k * 0.3), 4);
        }
      }
      // Bright glowing upward lens!
      ell(ex, ey - 2.6, 6.8 * sc, 4.3 * sc, (nx, ny, x, y) => {
        if (ny < 0.25) return 1;
        return bayer(x, y, 3.5);
      }, 201);
    }

    // Crisp curved glass specular reflection arcs across dome!
    line(dxC - 16, dyC - 9, dxC - 9, dyC - 16, 1.8, 1, 202);
    line(dxC - 9, dyC - 16, dxC - 4, dyC - 17, 1.2, 1, 202);
    line(dxC + 17, dyC - 9, dxC + 19, dyC - 3, 1.4, 1, 202);

    // Snout nostrils & tiny frown mouth
    ell(X(55), cy + 6.5, 2.0, 1.5, () => 2, 201);
    line(X(52), cy + 13.5, X(57), cy + 13.5, 1.0, 2, 201);

    // 5: Broad delicate flapping translucent pectoral fin
    const fx = X(33), fy = cy + 13;
    for (let dx = -26; dx <= 0; dx++) {
      const u = -dx / 26;
      const spread = 6.5 + u * 14.0;
      const yShift = finWave * u;
      for (let dy = -2; dy <= spread; dy++) {
        const x = Math.round(fx + dx), y = Math.round(fy + dy + yShift);
        setPx(x, y, (dy > spread - 2 || dx < -24 || Math.abs(dy) % 4 === 0) ? 1 : bayer(x, y, 6.2), 5);
      }
    }

    flush();
    return canvas;
  };
})();
return barreleye_fish_mono;
},
function(){
const blobfish_mono = (() => {
  // ブロブフィッシュ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const jiggleX = Math.sin(ph) * 3.0;
    const jiggleY = -Math.sin(ph) * 2.6;
    const finFlap = Math.sin(ph * 2) * 5.2;
    reset();

    const K = 2.24, OX = 3;
    const X = (v) => OX + v * K;
    const cx = X(35), cy = 78 + jiggleY * 0.6;

    // 1: Rear rounded tadpole-like gelatinous tail
    ell(X(14), cy + 8.5 + Math.sin(ph - 0.8) * 2.6, 17.0, 14.5, (nx, ny, x, y) => {
      return ny < -0.35 ? 1 : bayer(x, y, clamp(3.5 + ny * 6.0, 0, 11));
    }, 1);

    // 2: Tiny jiggly side pectoral fins
    ell(cx - 36.5, cy + 19 - finFlap * 0.5, 11.2, 6.8, (nx, ny, x, y) => bayer(x, y, ny < -0.2 ? 1.5 : 6.0), 2);
    ell(cx + 32.5, cy + 17 + finFlap * 0.5, 9.5, 6.0, (nx, ny, x, y) => bayer(x, y, ny < -0.2 ? 2.5 : 7.5), 2);

    // 3: Soft squishy pale gelatinous dome head & melting jowls (airy clean woodcut stipple!)
    ell(cx, cy - 6.5, 39.8 + jiggleX, 35.5 + jiggleY, (nx, ny, x, y) => {
      const l = -nx * 0.25 - ny * 0.72;
      if (l > 0.35) return 1;
      return bayer(x, y, clamp(3.6 - l * 5.2, 0, 10.5));
    }, 3);
    ell(cx - 23.5, cy + 19 + jiggleY * 0.4, 22.5 + jiggleX * 0.5, 18.8 - jiggleY * 0.3, (nx, ny, x, y) => {
      return bayer(x, y, ny > 0.45 ? 8.5 : (nx < -0.3 ? 1.2 : 4.2));
    }, 3);
    ell(cx + 19.5, cy + 19 + jiggleY * 0.4, 22.0 + jiggleX * 0.5, 18.5 - jiggleY * 0.3, (nx, ny, x, y) => {
      return bayer(x, y, ny > 0.45 ? 9.0 : 4.8);
    }, 3);
    ell(cx, cy + 19, 28, 18, (nx, ny, x, y) => bayer(x, y, ny > 0.55 ? 8.0 : (ny < -0.3 ? 1.0 : 3.2)), 3);

    // 4: Wide downturned grumpy FROWN mouth!
    let mx0 = cx - 30, my0 = cy + 14 + 11.2 + jiggleY * 0.4;
    for (let dx = -29; dx <= 26; dx++) {
      const u = dx / 27.5;
      const mx = cx + dx, my = cy + 14 + u * u * 11.2 + jiggleY * 0.4;
      if (dx > -29) line(mx0, my0, mx, my, 1.3, 2, 201);
      mx0 = mx; my0 = my;
    }

    // 5: Huge droopy bulbous jelly nose resting over center of frown!
    ell(cx + 4.3, cy + 7.5 + jiggleY * 0.8, 13.4, 11.6, (nx, ny, x, y) => {
      const l = -nx * 0.35 - ny * 0.7;
      if (l > 0.25) return 1;
      return bayer(x, y, clamp(3.8 - l * 5.0, 0, 9.5));
    }, 5);
    // Soft underside nose crease
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.14) {
      setPx(cx + 4.3 + Math.cos(a) * 13.4, cy + 7.5 + jiggleY * 0.8 + Math.sin(a) * 11.6, 2, 202);
    }

    // 6: Tiny adorable blank dark bead eyes flanking the giant nose
    for (const ex of [cx - 15, cx + 21.5]) {
      const ey = cy - 5.2 + jiggleY * 0.4;
      ell(ex, ey, 3.4, 3.4, () => 2, 203);
      ell(ex - 1.0, ey - 1.0, 1.1, 1.1, () => 1, 204);
    }
    // Glossy forehead specular highlights
    ell(cx - 16, cy - 26, 4.2, 2.2, () => 1, 3);
    ell(cx - 21, cy - 23, 2.0, 1.6, () => 1, 3);

    flush();
    return canvas;
  };
})();
return blobfish_mono;
},
function(){
const leafy_seadragon_mono = (() => {
  // リーフィーシードラゴン 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function drawLeaf(bx, by, ang, len, sway, darkLeaf, lid) {
    const ex = bx + Math.cos(ang) * len + sway;
    const ey = by + Math.sin(ang) * len;
    line(bx, by, bx + Math.cos(ang) * len * 0.45 + sway * 0.4, by + Math.sin(ang) * len * 0.45, 1.4, 2, lid);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const lx = bx + (ex - bx) * (0.28 + u * 0.72);
      const ly = by + (ey - by) * (0.28 + u * 0.72);
      const w = Math.sin(u * Math.PI) * 6.5 * (0.8 + 0.35 * Math.sin(u * 12));
      for (let s = -w; s <= w; s += 0.9) {
        const x = Math.round(lx + nx * s), y = Math.round(ly + ny * s);
        let col;
        if (Math.abs(s) < 0.7) col = 2; // crisp leaf midrib vein!
        else if (darkLeaf) col = bayer(x, y, u > 0.75 ? 4.5 : (s < 0 ? 7.5 : 11.5));
        else col = bayer(x, y, u > 0.8 ? 1.0 : (s < -1 ? 1.5 : 5.2));
        setPx(x, y, col, lid);
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 3.2;
    reset();

    const K = 2.08, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 78 + bob;

    // 1..11: Lush drifting kelp-like leafy fronds blooming all around dragon
    const leaves = [
      [15, -3, -2.1, 14, 0.2, false],
      [21, -4, -1.7, 17, 0.8, true],
      [28, -5, -1.45, 19, 1.4, false],
      [35, -4, -1.2, 16, 2.0, false],
      [43, -6, -1.35, 13, 2.5, true],
      [20, 4, 2.0, 14, 0.5, false],
      [27, 5, 1.7, 18, 1.2, true],
      [35, 5, 1.5, 19, 1.8, false],
      [41, 4, 1.2, 14, 2.4, false],
      [48, 1, 0.9, 9, 2.9, true],
      [11, -1, -2.7, 10, -0.3, false]
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [lx, ly, ang, len, pOff, dark] = leaves[i];
      drawLeaf(X(lx), cy + ly * K, ang, len * K, Math.sin(ph + pOff) * 6.2, dark, 1 + i);
    }

    // 12: Slender S-arched armored ringed seadragon body
    tube([
      [X(10), cy + 6],
      [X(19), cy - 2],
      [X(29), cy - 6],
      [X(38), cy + 2],
      [X(46), cy - 8],
      [X(51), cy - 16.5]
    ], (u) => {
      if (u < 0.35) return 3.2 + u * 9.5;
      if (u < 0.65) return 8.0 + Math.sin((u - 0.35) / 0.3 * Math.PI) * 3.0;
      return 7.6 - (u - 0.65) * 6.6;
    }, (u, nx, ny, x, y) => {
      const ring = Math.floor(u * 14) % 2 === 0;
      if (ny < -0.45) return 1;
      if (ny > 0.45) return bayer(x, y, ring ? 12 : 9);
      return bayer(x, y, ring ? 10.5 : 3.5);
    }, 15);

    // 13: Slender tubular snout & leafy brow crests
    const hx = X(52), hy = cy - 18.8;
    tube([[hx, hy], [hx + 21, hy + 3.2]], (u) => 4.4 - u * 1.9, (u, nx, ny, x, y) => ny < -0.3 ? 1 : bayer(x, y, ny > 0.35 ? 9.5 : 4.5), 16);
    line(hx + 21, hy + 1.4, hx + 21, hy + 5.2, 1.3, 1, 16);
    line(hx - 2, hy - 5, hx + 1, hy - 10.5, 1.8, 1, 16);
    ell(hx + 3.2, hy - 2.0, 2.8, 2.6, () => 2, 201);
    ell(hx + 2.4, hy - 2.8, 1.0, 1.0, () => 1, 202);

    flush();
    return canvas;
  };
})();
return leafy_seadragon_mono;
},
function(){
const lionfish_mono = (() => {
  // ミノカサゴ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function drawSpine(x0, y0, ang, len, thick, lid) {
    const steps = Math.max(18, Math.ceil(len * 0.9));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = x0 + Math.cos(ang) * len * u;
      const sy = y0 + Math.sin(ang) * len * u;
      const r = thick * (1 - u * 0.72) + 0.5;
      const col = (Math.floor(u * 8) % 2 === 1) ? 1 : 2;
      const ri = Math.ceil(r), rr = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(sx + dx, sy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bloom = Math.sin(ph) * 0.14;
    const bob = Math.sin(ph) * 2.8;
    reset();

    const K = 1.98, OX = 11, OY = 9;
    const cx = OX + 35 * K, cy = OY + 36 * K + bob;

    // 1: Dramatic tall radiating fan of zebra-striped venomous dorsal spines!
    for (let k = 0; k < 8; k++) {
      const u = k / 7;
      const ang = -2.4 + u * 1.35 - bloom * (u - 0.5);
      const len = (22 + Math.sin(u * Math.PI) * 5) * K;
      drawSpine(cx + (-4 + u * 14) * K, cy - 12, ang, len, 2.7, 1 + k);
    }

    // 2: Speckled translucent rounded caudal tail fin with delicate rays
    for (let dy = -19; dy <= 19; dy++) {
      const v = Math.abs(dy) / 19;
      const w = 22 * Math.sqrt(Math.max(0.08, 1 - v * v * 0.82));
      for (let dx = 0; dx <= w; dx++) {
        const x = Math.round(cx - 22 - dx), y = Math.round(cy + dy);
        const spot = ((dx + dy + 60) % 7 === 0 && (dx - dy + 60) % 7 === 0);
        const ray = (Math.abs(dy) % 6 === 0 && dx > 4);
        setPx(x, y, spot ? 2 : (ray ? bayer(x, y, 5.0) : 1), 10);
      }
    }

    // 3: Lower ventral radiating spines
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const ang = 1.9 - u * 0.85 + bloom * 0.5;
      drawSpine(cx + (-4 + u * 10) * K, cy + 14, ang, (16 + Math.sin(u * Math.PI) * 3) * K, 2.5, 11 + k);
    }

    // 4: Bold zebra-striped oval lionfish torso!
    ell(cx + 4, cy + 2, 32.0, 19.4, (nx, ny, x, y) => {
      const band = Math.floor((x - (cx - 28)) / 6.2) % 2 === 0;
      if (band) {
        return ny < -0.5 ? bayer(x, y, 8.5) : (ny > 0.5 ? 2 : bayer(x, y, 13.5));
      }
      return ny > 0.6 ? bayer(x, y, 4.5) : 1;
    }, 18);

    // 5: Foreground fanning striped pectoral wing-fins!
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const ang = 2.65 - u * 1.65 - bloom * (1 - u * 0.5);
      const len = (18 + Math.sin(u * Math.PI) * 7) * K;
      drawSpine(cx + 10, cy + 6, ang, len, 3.0, 20 + k);
    }

    // 6: Proud face, brow plume, pouted jaw & sharp eye popping cleanly over stripes!
    const hx = cx + 28, hy = cy + 2;
    line(hx + 2, hy - 8, hx + 5, hy - 16, 2.0, 1, 30);
    line(hx + 4, hy + 8, hx + 10, hy + 8.5, 1.1, 2, 201);
    ell(hx - 1, hy - 3, 4.8, 4.4, () => 2, 202);
    ell(hx - 1, hy - 3, 3.2, 2.8, () => 1, 203);
    ell(hx - 0.3, hy - 2.8, 1.6, 1.6, () => 2, 204);
    setPx(hx - 2.0, hy - 4.0, 1, 205);

    flush();
    return canvas;
  };
})();
return lionfish_mono;
}
]);
