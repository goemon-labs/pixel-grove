window.pixelBatch("3831-mono",[
function(){
const aye_aye_mono = (() => {
  // アイアイ 1-bit木版調　12fps・24コマ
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const tap = Math.sin(ph * 3) * 6.0;
    const earWig = Math.sin(ph) * 3.0;
    const tailSway = Math.sin(ph) * 3.8;
    reset();

    const K = 2.08, OX = 4, OY = 9;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Big shaggy bushy tail arcing up behind with silver guard-hair streaks!
    tube([
      [X(28), Y(45)],
      [X(18), Y(40)],
      [X(12) + tailSway, Y(30)],
      [X(15) + tailSway * 1.2, Y(20)]
    ], (u) => 8.8 + Math.sin(u * Math.PI * 0.85) * 5.4, (u, nx, ny, x, y) => {
      const guard = ((x + (y >> 1) * 3) % 7 === 0) && nx < 0.25;
      if (guard || nx < -0.68) return 1;
      return bayer(x, y, nx > 0.35 ? 14.0 : 10.2);
    }, 1);

    // 2: Rear foot & leaning shaggy dark body
    ell(X(31), Y(56), 8.8, 4.6, (nx, ny, x, y) => bayer(x, y, 13.5), 2);
    tube([[X(29), Y(44)], [X(36), Y(39)], [X(43), Y(33)]], (u) => 17.0 - u * 3.8, (u, nx, ny, x, y) => {
      if (ny < -0.65) return 1;
      const guard = ((x + y) % 8 === 0) && ny < 0.1;
      return bayer(x, y, guard ? 3.5 : (ny > 0.45 ? 14.0 : 10.5));
    }, 3);
    tube([[X(31), Y(46)], [X(36), Y(56)]], (u) => 7.2 - u * 1.6, (u, nx, ny, x, y) => bayer(x, y, nx < -0.45 ? 4.5 : 11.5), 4);
    ell(X(38), Y(56), 8.4, 4.2, (nx, ny, x, y) => bayer(x, y, ny < -0.3 ? 6 : 12.5), 4);

    // 3: Huge bat-like rounded ears & shaggy head!
    const hx = X(45), hy = Y(27);
    ell(hx - 8.5, hy - 21 + earWig * 0.6, 9.6, 13.0, (nx, ny, x, y) => Math.hypot(nx, ny) < 0.54 ? bayer(x, y, 6.0) : bayer(x, y, 13.2), 5);
    ell(hx, hy, 15.8, 14.6, (nx, ny, x, y) => {
      if (nx > 0.25 && ny > -0.15) return bayer(x, y, 4.5); // paler face mask
      if (ny < -0.58) return 1;
      return bayer(x, y, ny > 0.5 ? 13.8 : 10.5);
    }, 6);
    ell(hx - 15.6, hy - 12.5 + earWig, 9.6, 12.5, (nx, ny, x, y) => Math.hypot(nx, ny) < 0.54 ? bayer(x, y, 5.2) : bayer(x, y, 11.5), 7);

    // Pale snout, button nose & mouth
    ell(hx + 10.5, hy + 5.2, 7.6, 5.8, (nx, ny, x, y) => bayer(x, y, ny < 0 ? 1.5 : 5.5), 8);
    ell(hx + 16.5, hy + 3.2, 2.2, 1.8, () => 2, 201);
    line(hx + 14, hy + 6.8, hx + 16.5, hy + 6.8, 0.9, 2, 201);

    // Huge glowing amber-style ring eye!
    ell(hx + 5.2, hy - 2.2, 6.8, 6.6, () => 2, 202);
    ell(hx + 5.2, hy - 2.2, 5.0, 4.8, () => 1, 203);
    ell(hx + 5.4, hy - 2.0, 2.6, 2.6, () => 2, 204);
    ell(hx + 3.4, hy - 4.0, 1.4, 1.4, () => 1, 205);

    // 4: Extended forelimb + iconic ULTRA-LONG SKINNY tapping middle finger!
    tube([[X(41), Y(36)], [X(49), Y(41)], [X(52), Y(43)]], (u) => 5.2 - u * 1.6, (u, nx, ny, x, y) => bayer(x, y, ny < -0.3 ? 4.0 : 10.5), 9);
    // Short curled normal fingers
    line(X(52), Y(43), X(55), Y(46), 1.3, 1, 9);
    line(X(52), Y(42), X(56), Y(44), 1.2, 1, 9);
    // Iconic witchy ultra-long slender pale middle finger tapping!
    tube([[X(52), Y(42)], [X(58), Y(41) + tap * 0.5], [X(63), Y(44) + tap]], (u) => 2.1 - u * 0.6, () => 1, 10);
    if (tap > 3.5) {
      line(X(64.5), Y(45.5) + tap * 0.6, X(66.5), Y(43) + tap * 0.6, 0.9, 2, 201);
      line(X(65), Y(47.5) + tap * 0.6, X(67), Y(48.5) + tap * 0.6, 0.9, 2, 201);
    }

    flush();
    return canvas;
  };
})();
return aye_aye_mono;
},
function(){
const tarsier_mono = (() => {
  // メガネザル 1-bit木版調　12fps・24コマ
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const breathe = Math.sin(ph) * 1.8;
    const earBob = Math.sin(ph * 2) * 2.5;
    const blink = (t === 11 || t === 13) ? 0.4 : (t === 12 ? 0.1 : 1.0);
    reset();

    const K = 2.32, OY = 4;
    const cx = 74, cy = OY + 38 * K + breathe;

    // 1: Long slender curving tail on right bottom with tufted tip
    let px0 = cx + 14, py0 = cy + 37;
    for (let i = 1; i <= 24; i++) {
      const u = i / 24;
      const tx = cx + 14 + Math.sin(u * 3.1) * 32.5;
      const ty = cy + 37 - Math.pow(u, 1.3) * 34.8;
      line(px0, py0, tx, ty, u > 0.78 ? 2.6 : 1.6, u > 0.78 ? 2 : 1, 1);
      px0 = tx; py0 = ty;
    }

    // 2: Small crouching rounded fluffy body + crouched knees + clinging padded toes!
    ell(cx, cy + 16, 24.4, 22.2, (nx, ny, x, y) => {
      if (Math.abs(nx) < 0.55 && ny > -0.2) return bayer(x, y, 0.8);
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.55 ? 10.5 : 5.5);
    }, 2);
    ell(cx - 21, cy + 25.5, 10.4, 12.0, (nx, ny, x, y) => bayer(x, y, ny < -0.2 ? 5.5 : 10.5), 3);
    ell(cx + 21, cy + 25.5, 10.4, 12.0, (nx, ny, x, y) => bayer(x, y, ny < -0.2 ? 5.5 : 10.5), 3);
    for (const sx of [-1, 1]) {
      for (const fx of [-4.6, 0, 4.6]) {
        ell(cx + sx * 18.5 + fx, OY + 56 * K, 2.2, 3.0, () => 1, 4);
        ell(cx + sx * 9.2 + fx * 0.7, OY + 52 * K, 1.9, 2.6, () => 1, 4);
      }
    }

    // 3: Big thin delicate bat-like ears with horizontal ridges!
    for (const side of [-1, 1]) {
      const ex = cx + side * 32.5;
      const ey = cy - 39.5 + earBob * (side < 0 ? 1 : -0.7);
      ell(ex, ey, 14.4, 16.6, (nx, ny, x, y) => {
        if (Math.hypot(nx, ny) < 0.62) return bayer(x, y, 2.8);
        return bayer(x, y, ny < -0.2 ? 5.5 : 8.5);
      }, 5);
      line(ex - side * 5, ey - 4.5, ex + side * 3, ey - 4.5, 0.9, 2, 201);
      line(ex - side * 5, ey + 2.5, ex + side * 3, ey + 2.5, 0.9, 2, 201);
    }

    // 4: Wide adorable fluffy rounded head
    ell(cx, cy - 23.2, 35.2, 29.2, (nx, ny, x, y) => {
      if (ny < -0.58) return 1;
      if (ny > 0.62) return bayer(x, y, 10.5);
      return bayer(x, y, Math.abs(nx) > 0.72 ? 8.2 : 5.2);
    }, 6);

    // 5: GIGANTIC iconic round TARSIER EYES dominating the face!
    for (const side of [-1, 1]) {
      const ex = cx + side * 15.0, ey = cy - 24.4;
      if (blink < 0.25) {
        ell(ex, ey, 15.8, 14.4, (nx, ny, x, y) => bayer(x, y, ny < -0.2 ? 5.2 : 8.5), 202);
        line(ex - 11.5, ey + 2, ex + 11.5, ey + 2, 1.4, 2, 203);
      } else {
        const ry = 15.2 * blink;
        ell(ex, ey, 16.6, 15.8, () => 2, 202);
        ell(ex, ey, 14.8, ry, (nx, ny, x, y) => {
          const d = Math.hypot(nx, ny);
          if (d < 0.42) return 2; // huge dark pupil!
          if (d > 0.8) return bayer(x, y, 7.5);
          return ny < -0.15 ? 1 : bayer(x, y, 2.2);
        }, 203);
        // Sparkling double white catchlights!
        ell(ex - 5.2, ey - 5.5 * blink, 2.8, 2.8, () => 1, 204);
        ell(ex + 4.8, ey + 4.5 * blink, 1.5, 1.5, () => 1, 204);
      }
    }

    // Tiny cute button nose & soft calm smile
    ell(cx, cy - 8.2, 2.6, 1.8, () => 2, 205);
    line(cx - 4.2, cy - 3.0, cx + 4.2, cy - 2.6, 1.0, 2, 205);

    flush();
    return canvas;
  };
})();
return tarsier_mono;
},
function(){
const honey_badger_mono = (() => {
  // ラーテル 1-bit木版調　12fps・24コマ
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
  function drawLeg(sx, sy, step, lift, dark, lid) {
    const fx = sx + step, fy = 122 - lift;
    tube([[sx, sy], [fx, fy]], (u) => 8.0 - u * 1.3, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 14.5);
      return nx < -0.52 ? 1 : bayer(x, y, 12.2);
    }, lid);
    ell(fx + 4.2, fy + 2.2, 7.6, 3.8, (nx, ny, x, y) => bayer(x, y, dark ? 14.5 : 12.2), lid);
    // Iconic heavy gleaming white digging claws!
    line(fx + 9.5, fy + 2.0, fx + 15.0, fy + 2.5, 1.3, 1, lid);
    line(fx + 8.0, fy + 4.2, fx + 13.0, fy + 4.8, 1.1, 1, lid);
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const w = Math.sin(ph);
    const headBob = Math.sin(ph * 2) * 3.4;
    reset();

    const K = 2.08, OX = 5, OY = 12;
    const X = (v) => OX + v * K;
    const by = OY + 40 * K - Math.abs(w) * 2.0;

    // 1: Far legs marching
    drawLeg(X(23), by + 8, -w * 8.0, Math.max(0, -w) * 5.0, true, 1);
    drawLeg(X(43), by + 8, w * 8.0, Math.max(0, w) * 5.0, true, 1);

    // 2: Short proud upright tufted tail
    tube([[X(17), by - 2], [X(11), by - 12.5 + w * 1.6], [X(7), by - 18.8 + w * 2.8]], (u) => 6.2 - u * 1.2, (u, nx, ny, x, y) => {
      return ny < -0.05 ? 1 : bayer(x, y, 13.5);
    }, 2);

    // 3: Heavy low-slung muscular STARK TWO-TONE honey badger body!
    tube([
      [X(18), by],
      [X(30), by - 2],
      [X(42), by + 1],
      [X(50), by + 2 + headBob * 0.5]
    ], (u) => {
      if (u < 0.25) return 15.4 + u * 16.5;
      if (u < 0.72) return 20.0;
      return 19.2 - (u - 0.72) * 14.5;
    }, (u, nx, ny, x, y) => {
      if (ny < -0.18) return ny < -0.42 ? 1 : bayer(x, y, 2.2); // pure snowy white mantle!
      if (ny < 0.04) return 2; // razor-sharp stripe separation!
      // Sleek white hair sheen near mid-flank so black lower body reads sculpted
      const sheen = (ny > 0.14 && ny < 0.3 && (x % 3 === 0));
      return sheen ? 1 : bayer(x, y, 13.8);
    }, 3);

    // 4: Near sturdy swaggering marching legs
    drawLeg(X(21), by + 8, w * 8.8, Math.max(0, w) * 5.4, false, 4);
    drawLeg(X(41), by + 8, -w * 8.8, Math.max(0, -w) * 5.4, false, 5);

    // 5: Low broad fearless head with crisp white crown stripe & dark mask!
    const hx = X(52), hy = by + 2 + headBob;
    ell(hx, hy, 17.0, 12.8, (nx, ny, x, y) => {
      if (ny < -0.3 && nx < 0.65) return 1;
      if (ny < -0.14 && nx < 0.55) return 2;
      return bayer(x, y, ny > 0.45 ? 14.8 : 12.6);
    }, 6);
    ell(hx + 15.6, hy + 3.2, 8.0, 5.8, (nx, ny, x, y) => bayer(x, y, ny < -0.2 ? 11.5 : 14.8), 6);
    ell(hx + 21.8, hy + 2.0, 2.2, 1.8, () => 2, 201);
    line(hx + 16, hy + 6.4, hx + 19.5, hy + 6.0, 1.0, 1, 201); // fierce tiny fang glint
    ell(hx - 8.2, hy - 7.2, 4.2, 4.0, (nx, ny, x, y) => bayer(x, y, 13.5), 7);
    // Bright fearless eye
    ell(hx + 4.8, hy - 2.0, 2.6, 2.4, () => 1, 202);
    ell(hx + 5.2, hy - 1.8, 1.2, 1.2, () => 2, 203);

    flush();
    return canvas;
  };
})();
return honey_badger_mono;
},
function(){
const komodo_dragon_mono = (() => {
  // コモドドラゴン 1-bit木版調　12fps・24コマ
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
  function drawLeg(sx, sy, step, lift, dark, lid) {
    const fx = sx + step, fy = 104 - lift;
    tube([[sx, sy], [sx + 4 + step * 0.5, sy + 8], [fx, fy]], (u) => 6.8 - u * 1.6, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 12.8);
      return ny < -0.4 ? 1 : bayer(x, y, 8.0 + ny * 4.5);
    }, lid);
    ell(fx + 3, fy + 2, 6.2, 3.2, (nx, ny, x, y) => bayer(x, y, dark ? 13 : 9), lid);
    line(fx + 7, fy + 2.5, fx + 12.5, fy + 3.2, 1.0, 1, lid);
    line(fx + 5, fy + 4.2, fx + 10.5, fy + 5.0, 0.9, 1, lid);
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const walk = Math.sin(ph);
    const tailW = Math.sin(ph - 0.9) * 5.6;
    const tongue = Math.max(0, Math.sin(ph * 2 + 0.55)) * 12.8;
    const by = 81 + Math.sin(ph * 2) * 1.2;
    reset();

    const K = 1.98, OX = 5;
    const X = (v) => OX + v * K;

    // 1: Far legs
    drawLeg(X(28), by + 4, -walk * 5.0, Math.max(0, -walk) * 2.8, true, 1);
    drawLeg(X(43), by + 4, walk * 5.0, Math.max(0, walk) * 2.8, true, 1);

    // 2: Long heavy muscular tail with engraved scales
    tube([
      [X(25), by + 2],
      [X(16), by + 4 + tailW * 0.45],
      [X(8), by + 8 + tailW]
    ], (u) => 10.0 * (1 - u * 0.72) + 1.2, (u, nx, ny, x, y) => {
      if (ny < -0.58) return 1;
      const sc = (((x + (y >> 2) * 4) % 8 === 0) && (y % 5 === 0));
      return bayer(x, y, clamp(8.5 + ny * 4.5 + (sc ? 3.5 : 0), 2, 14.5));
    }, 2);

    // 3: Heavy bumpy armored lizard torso
    tube([
      [X(24), by],
      [X(34), by - 1],
      [X(44), by - 1],
      [X(51), by - 4]
    ], (u) => {
      if (u < 0.35) return 11.6 + u * 8.0;
      if (u < 0.72) return 14.2;
      return 13.2 - (u - 0.72) * 12.0;
    }, (u, nx, ny, x, y) => {
      if (ny < -0.6) return 1;
      const bump = ((x % 6 === 0) && (y % 6 === 0));
      return bayer(x, y, clamp(8.2 + ny * 5.2 + (bump ? 4.0 : 0), 2, 15));
    }, 3);

    // 4: Near sprawling clawed legs
    drawLeg(X(25), by + 6, walk * 5.6, Math.max(0, walk) * 3.2, false, 4);
    drawLeg(X(41), by + 4, -walk * 5.6, Math.max(0, -walk) * 3.2, false, 5);

    // 5: Flicking bright-white forked tongue!
    if (tongue > 2.0) {
      const tx0 = X(59), ty0 = by + 0.4;
      const wig = Math.sin(ph * 6) * 2.2;
      line(tx0, ty0, tx0 + tongue, ty0 + wig, 1.3, 1, 6);
      line(tx0 + tongue, ty0 + wig, tx0 + tongue + 4.5, ty0 + wig - 3.6, 0.9, 1, 6);
      line(tx0 + tongue, ty0 + wig, tx0 + tongue + 4.5, ty0 + wig + 3.6, 0.9, 1, 6);
    }

    // 6: Broad rectangular Komodo head
    const hx = X(52), hy = by - 4;
    tube([[hx - 2, hy], [hx + 18, hy + 2.4]], (u) => 8.4 - u * 2.6, (u, nx, ny, x, y) => {
      if (ny < -0.52) return 1;
      return bayer(x, y, clamp(7.8 + ny * 5.0, 2, 14.5));
    }, 7);
    line(hx + 4, hy + 5.6, hx + 20, hy + 6.0, 0.95, 2, 201);
    ell(hx + 16, hy + 1.2, 1.6, 1.2, () => 2, 201);
    line(hx + 4.5, hy - 3.5, hx + 9.5, hy - 3.5, 1.0, 2, 201);
    ell(hx + 7.2, hy - 1.2, 2.4, 2.0, () => 2, 202);
    setPx(hx + 6.4, hy - 1.8, 1, 203);

    flush();
    return canvas;
  };
})();
return komodo_dragon_mono;
},
function(){
const frilled_lizard_mono = (() => {
  // エリマキトカゲ 1-bit木版調　12fps・24コマ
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const flare = Math.sin(ph) * 0.14;
    const mouth = Math.max(0, Math.sin(ph - 0.3)) * 5.2;
    reset();

    const K = 2.08, OX = 6, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const cx = X(35), cy = Y(26);

    // 1: Long whip tail curving off left
    tube([[X(31), Y(47)], [X(20), Y(50)], [X(10), Y(44)], [X(6), Y(37)]], (u) => 5.0 - u * 2.9, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 4.5 : 10.5), 1);

    // 2: Upright slender hind legs & claws
    for (const [ox, dark] of [[-5, true], [7, false]]) {
      tube([[X(33 + ox), Y(44)], [X(34 + ox + (ox > 0 ? 3 : -3)), Y(51)], [X(35 + ox), Y(57)]], (u) => 4.4 - u * 1.0, (u, nx, ny, x, y) => bayer(x, y, dark ? 11.5 : 6.2), dark ? 2 : 3);
      line(X(35 + ox), Y(57), X(33 + ox), Y(59), 1.0, 1, 3);
      line(X(35 + ox), Y(57), X(37.5 + ox), Y(59), 1.0, 1, 3);
    }

    // 3: Slender upright body & outstretched threatening arms
    ell(cx, Y(41), 14.2, 19.2, (nx, ny, x, y) => {
      if (nx > -0.25 && nx < 0.65 && ny > -0.4) return 1;
      return bayer(x, y, nx < -0.4 ? 9.5 : 5.5);
    }, 4);
    for (const side of [-1, 1]) {
      tube([[cx + side * 10.5, Y(36)], [cx + side * 23, Y(41)], [cx + side * 29, Y(44)]], (u) => 3.2 - u * 0.6, (u, nx, ny, x, y) => bayer(x, y, side < 0 ? 9.0 : 5.2), 5);
      line(cx + side * 29, Y(44), cx + side * 33, Y(45), 0.9, 1, 5);
      line(cx + side * 29, Y(44), cx + side * 33, Y(42), 0.9, 1, 5);
    }

    // 4: HUGE flaring scalloped pleated neck frill with bold spots!
    const rx = 42.5 + flare * 30, ry = 36.4 + flare * 22;
    for (let dy = -Math.ceil(ry + 4); dy <= Math.ceil(ry + 4); dy++) {
      for (let dx = -Math.ceil(rx + 4); dx <= Math.ceil(rx + 4); dx++) {
        const ang = Math.atan2(dy, dx);
        const scallop = 1.0 + 0.085 * Math.cos(ang * 9);
        const r = Math.hypot(dx / rx, dy / ry);
        if (r > scallop) continue;
        const rib = Math.sin(ang * 9);
        const spot = (r > 0.45 && r < 0.85 && Math.abs(Math.sin(ang * 4.5 + r * 3)) > 0.82);
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        let col;
        if (spot) col = 2; // crisp dark warning spots!
        else if (r > 0.84) col = bayer(px, py, 10.5);
        else if (rib > 0.48) col = 1; // sunlit frill ridge
        else if (rib < -0.52) col = bayer(px, py, 11.5); // deep pleat valley
        else col = bayer(px, py, r < 0.45 ? 8.5 : 3.2);
        setPx(px, py, col, 6);
      }
    }

    // 5: Crisp dark halo behind central head so face pops vividly!
    const hx = cx + 4.2, hy = cy + 1.0;
    ell(hx, hy, 15.8, 12.8, () => 2, 7);
    if (mouth > 0.8) {
      ell(hx + 4.2, hy + 5.2 + mouth * 0.4, 9.2, 4.6 + mouth * 0.45, () => 2, 8);
      line(hx - 2, hy + 9.0 + mouth * 0.5, hx + 1, hy + 6.5 + mouth * 0.3, 0.9, 1, 201);
      line(hx + 9, hy + 9.0 + mouth * 0.5, hx + 7, hy + 6.5 + mouth * 0.3, 0.9, 1, 201);
    }
    ell(hx + 1.0, hy - 2.0, 13.8, 10.0, (nx, ny, x, y) => ny < -0.35 ? 1 : bayer(x, y, ny > 0.45 ? 9.5 : 5.2), 9);
    ell(hx + 6.2, hy + 1.0, 8.8, 5.4, (nx, ny, x, y) => bayer(x, y, ny < 0 ? 1.5 : 5.8), 9);
    if (mouth <= 0.8) line(hx, hy + 4.6, hx + 12.5, hy + 4.6, 1.0, 2, 201);
    for (const ex of [hx - 5.2, hx + 8.4]) {
      ell(ex, hy - 5.2, 2.6, 2.6, () => 2, 202);
      setPx(ex - 0.8, hy - 6.0, 1, 203);
    }

    flush();
    return canvas;
  };
})();
return frilled_lizard_mono;
},
function(){
const green_iguana_mono = (() => {
  // イグアナ 1-bit木版調　12fps・24コマ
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
  function drawLeg(sx, sy, step, lift, dark, lid) {
    const fx = sx + step, fy = 104 - lift;
    tube([[sx, sy], [sx + 4 + step * 0.5, sy + 10], [fx, fy]], (u) => 5.6 - u * 1.6, (u, nx, ny, x, y) => {
      return dark ? bayer(x, y, 12.2) : (ny < -0.35 ? 1 : bayer(x, y, 4.8 + ny * 4.2));
    }, lid);
    line(fx + 2, fy + 1, fx + 8.5, fy + 2.5, 1.1, 1, lid);
    line(fx + 1, fy + 3, fx + 7.5, fy + 4.5, 0.9, 1, lid);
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const walk = Math.sin(ph);
    const wave = Math.sin(ph - 0.8) * 6.0;
    const dewlap = Math.max(0, Math.sin(ph)) * 7.2;
    const by = 78 + Math.sin(ph * 2) * 1.0;
    reset();

    const K = 2.02, OX = 5;
    const X = (v) => OX + v * K;

    // 1: Far walking legs
    drawLeg(X(29), by + 6, -walk * 5.0, Math.max(0, -walk) * 2.8, true, 1);
    drawLeg(X(46), by + 6, walk * 5.0, Math.max(0, walk) * 2.8, true, 1);

    // 2: Tall comb-like dorsal crest spines from neck down onto tail!
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const sx = X(15 + i * 3.85);
      const sy = by - 9.0 - Math.sin(u * Math.PI * 0.85) * 3.6 + (u < 0.35 ? (0.35 - u) * 14 : 0);
      const h = (3.0 + Math.sin(u * Math.PI) * 3.6) * K;
      line(sx, sy, sx - h * 0.32, sy - h, 1.0, 2, 2);
      line(sx + 1.0, sy, sx - h * 0.32 + 0.6, sy - h + 1.8, 0.7, 1, 2);
    }

    // 3: Long banded tapering tail rippling smoothly!
    tube([
      [X(27), by + 2],
      [X(16), by + 4 + wave * 0.5],
      [X(5), by + 8 + wave]
    ], (u) => 8.5 * (1 - u * 0.78) + 1.0, (u, nx, ny, x, y) => {
      if (Math.floor(x / 7.2) % 2 === 0 && u > 0.25) return bayer(x, y, 13.5);
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.5 ? 9.5 : 3.8);
    }, 3);

    // 4: Emerald scaly torso & neck
    tube([
      [X(26), by],
      [X(37), by - 1],
      [X(47), by - 2],
      [X(54), by - 8]
    ], (u) => {
      if (u < 0.35) return 10.5 + u * 7.6;
      if (u < 0.75) return 12.5;
      return 10.9 - (u - 0.75) * 8.0;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.52) return 1;
      if (ny < -0.58) return 1;
      const sc = (((x + (y >> 2) * 3) % 7 === 0) && (y % 5 === 0));
      return bayer(x, y, clamp(4.2 + ny * 5.0 + (sc ? 3.5 : 0), 0.5, 13.5));
    }, 4);

    // 5: Signature puffing throat DEWLAP!
    const dx = X(54), dy = by + 2;
    const dRad = 9.3 + dewlap;
    for (let y = 0; y <= dRad; y++) {
      const v = y / dRad;
      const w = Math.sin(Math.pow(v, 0.7) * Math.PI) * (7.2 + dewlap * 0.4);
      for (let x = -w; x <= w; x++) {
        setPx(dx + x, dy + y, v > 0.78 ? bayer(dx + x, dy + y, 4.5) : 1, 5);
      }
    }

    // 6: Near walking legs
    drawLeg(X(27), by + 6, walk * 5.6, Math.max(0, walk) * 3.2, false, 6);
    drawLeg(X(44), by + 4, -walk * 5.6, Math.max(0, -walk) * 3.2, false, 7);

    // 7: Rounded Iguana head with big pale cheek shield & bright eye!
    const hx = X(56), hy = by - 10;
    tube([[hx - 2, hy], [hx + 14, hy + 2.4]], (u) => 8.5 - u * 3.6, (u, nx, ny, x, y) => {
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.45 ? 1.5 : 4.2);
    }, 8);
    // Iconic big pale subtympanic cheek scale shield!
    ell(hx + 2.8, hy + 5.0, 3.2, 3.0, () => 1, 201);
    line(hx + 4, hy + 4.4, hx + 16, hy + 4.6, 0.9, 2, 201);
    ell(hx + 6.5, hy - 2.0, 2.6, 2.4, () => 2, 202);
    setPx(hx + 5.8, hy - 2.8, 1, 203);

    flush();
    return canvas;
  };
})();
return green_iguana_mono;
},
function(){
const jerboa_mono = (() => {
  // トビネズミ 1-bit木版調　12fps・20コマ
  const S = 156;
  const N = 20;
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const hop = 0.5 - 0.5 * Math.cos(ph);
    const lift = hop * 19.5;
    const cy = 86 - lift;
    reset();

    const K = 2.08, OX = 8;
    const X = (v) => OX + v * K;

    // 1: Super-long thin tail ending in iconic BLACK & WHITE flag tuft!
    const td = hop * 9.4 + Math.sin(ph * 2) * 3.0;
    tube([
      [X(35), cy + 8.5],
      [X(25), cy + 12.5 + td * 0.4],
      [X(15), cy + 4.2 + td * 0.8],
      [X(11), cy - 6.2 + td]
    ], () => 2.1, (u, nx, ny, x, y) => bayer(x, y, 3.8), 1);
    ell(X(10), cy - 8.2 + td, 6.2, 4.6, () => 2, 2);
    ell(X(6.8), cy - 10.2 + td, 5.8, 4.6, () => 1, 3);

    // 2: Far giant jumping hind leg
    const kick = hop * 13.5;
    tube([[X(41), cy + 10], [X(35), cy + 25 + kick * 0.5], [X(46 + kick * 0.14), cy + 37 + kick * 0.6]], (u) => 3.5 - u * 0.8, (u, nx, ny, x, y) => bayer(x, y, 10.5), 4);

    // 3: Tiny round cotton-ball jerboa body!
    ell(X(43), cy, 18.4, 15.8, (nx, ny, x, y) => {
      if (ny > 0.3 && nx > -0.22) return 1;
      if (ny < -0.45) return 1;
      return bayer(x, y, nx < -0.4 ? 6.5 : 3.2);
    }, 5);

    // 4: Near giant kangaroo-like jumping hind leg & long springy foot!
    tube([[X(41), cy + 8], [X(36), cy + 25 + kick * 0.55], [X(48 + kick * 0.18), cy + 37 + kick * 0.6]], (u) => 4.4 - u * 1.2, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 1.5 : 4.5), 6);
    tube([[X(47 + kick * 0.18), cy + 37 + kick * 0.6], [X(54 + kick * 0.18), cy + 37 + kick * 0.6]], () => 2.9, () => 1, 7);

    // Tiny tucked front paws
    ell(X(51.5), cy + 7.2, 2.5, 2.0, () => 1, 8);

    // 5: Big adorable bunny-long ears!
    const hx = X(49), hy = cy - 9.4;
    const earTilt = hop * 5.2;
    for (const [ox, dark, lid] of [[-3.5, true, 9], [1.8, false, 10]]) {
      tube([[hx + ox * K, hy - 6], [hx + (ox - 2.5) * K - earTilt, hy - 29]], (u) => 5.2 - u * 0.8, (u, nx, ny, x, y) => {
        if (Math.abs(nx) < 0.42 && u > 0.2 && u < 0.85) return 1;
        return bayer(x, y, dark ? 7.5 : 3.8);
      }, lid);
    }

    // 6: Round cute head, whiskers & big shiny eye!
    ell(hx, hy, 13.0, 11.2, (nx, ny, x, y) => ny > 0.3 ? 1 : bayer(x, y, ny < -0.45 ? 0.8 : 3.4), 11);
    ell(hx + 12.2, hy + 1.2, 2.0, 1.6, () => 2, 201);
    line(hx + 13.2, hy + 2.8, hx + 18.0, hy + 1.8, 0.7, 2, 201);
    line(hx + 13.0, hy + 4.2, hx + 17.5, hy + 5.6, 0.7, 2, 201);
    ell(hx + 5.0, hy - 1.8, 3.2, 3.2, () => 2, 202);
    ell(hx + 4.0, hy - 2.8, 1.1, 1.1, () => 1, 203);

    flush();
    return canvas;
  };
})();
return jerboa_mono;
},
function(){
const tasmanian_devil_mono = (() => {
  // タスマニアデビル 1-bit木版調　12fps・24コマ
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const bark = (0.5 + 0.5 * Math.sin(ph)) * 7.8;
    const earTwitch = (t >= 10 && t <= 14) ? -3.0 : 0;
    const tailWag = Math.sin(ph) * 4.5;
    reset();

    const K = 2.02, OX = 5, OY = 12;
    const X = (v) => OX + v * K;
    const by = OY + 41 * K - (bark > 3.0 ? 1.6 : 0);

    // 1: Thick short tapering tail
    tube([[X(19), by + 4], [X(11), by + 8 + tailWag * 0.4], [X(6), by + 12 + tailWag]], (u) => 6.3 - u * 2.8, (u, nx, ny, x, y) => {
      return ny < -0.45 ? 1 : bayer(x, y, 13.5);
    }, 1);

    // 2: Far legs
    tube([[X(25), by + 8], [X(25), OY + 53 * K]], () => 6.0, (u, nx, ny, x, y) => bayer(x, y, 14.5), 2);
    tube([[X(43), by + 8], [X(43), OY + 53 * K]], () => 6.0, (u, nx, ny, x, y) => bayer(x, y, 14.5), 2);

    // 3: Stocky barrel-shaped jet-black body with crisp white glossy dorsal fur rim!
    tube([
      [X(19), by + 2],
      [X(30), by - 2],
      [X(42), by - 2],
      [X(49), by]
    ], (u) => {
      if (u < 0.3) return 14.2 + u * 16;
      if (u < 0.72) return 18.6;
      return 17.8 - (u - 0.72) * 16;
    }, (u, nx, ny, x, y) => {
      if (ny < -0.72) return 1; // crisp white back sheen!
      if (ny < -0.48) return bayer(x, y, 6.5);
      return bayer(x, y, 14.2);
    }, 3);

    // Iconic stark pure-WHITE chest chevron & rump patch!
    ell(X(46.5), by + 12, 6.2, 7.6, () => 1, 201);
    ell(X(23), by - 12.2, 4.6, 2.8, () => 1, 201);

    // 4: Near sturdy legs
    tube([[X(22), by + 8], [X(22), OY + 54 * K]], (u) => 6.5 - u * 0.8, (u, nx, ny, x, y) => nx < -0.5 ? 1 : bayer(x, y, 13.0), 4);
    tube([[X(41), by + 8], [X(40), OY + 54 * K]], (u) => 6.5 - u * 0.8, (u, nx, ny, x, y) => nx < -0.5 ? 1 : bayer(x, y, 13.0), 5);
    ell(X(24), OY + 54 * K, 6.5, 3.2, (nx, ny, x, y) => bayer(x, y, 13.5), 4);
    ell(X(42), OY + 54 * K, 6.5, 3.2, (nx, ny, x, y) => bayer(x, y, 13.5), 5);

    // 5: Stout snarling head + gleaming bright flushed round ears!
    const hx = X(52), hy = by - 2;
    ell(hx - 8, hy - 15.2 + earTwitch * 0.5, 7.2, 7.2, (nx, ny, x, y) => Math.hypot(nx, ny) < 0.62 ? bayer(x, y, 3.0) : bayer(x, y, 13.2), 6);
    if (bark > 1.2) {
      ell(hx + 14.2, hy + 5.0 + bark * 0.35, 10.6, 4.5 + bark * 0.45, () => 2, 7);
    }
    tube([[hx + 2, hy + 7.2], [hx + 22.5, hy + 8.2 + bark]], (u) => 5.6 - u * 1.6, (u, nx, ny, x, y) => bayer(x, y, 14.2), 8);
    if (bark > 1.6) {
      line(hx + 16, hy + 5.0 + bark * 0.8, hx + 16, hy + 1.5 + bark * 0.8, 1.0, 1, 202);
      line(hx + 20.5, hy + 4.8 + bark * 0.8, hx + 20.5, hy + 1.3 + bark * 0.8, 1.0, 1, 202);
    }
    ell(hx, hy - 1, 15.4, 12.5, (nx, ny, x, y) => ny < -0.65 ? 1 : bayer(x, y, 13.8), 9);
    tube([[hx + 6, hy - 2], [hx + 23.2, hy + 1]], (u) => 7.6 - u * 2.8, (u, nx, ny, x, y) => ny < -0.55 ? 1 : bayer(x, y, 13.2), 9);
    if (bark > 1.6) {
      line(hx + 14.5, hy + 4.5, hx + 14.5, hy + 8.5, 1.0, 1, 202);
      line(hx + 20.5, hy + 4.2, hx + 20.5, hy + 8.0, 1.0, 1, 202);
    } else {
      line(hx + 8, hy + 5.6, hx + 22, hy + 5.6, 0.9, 1, 202);
    }
    ell(hx + 24.4, hy + 0.5, 2.8, 2.2, () => 1, 203);
    // Near bright flushed round ear standing out sharply against dark head!
    ell(hx - 13, hy - 11.2 + earTwitch, 7.6, 7.2, (nx, ny, x, y) => Math.hypot(nx, ny) < 0.62 ? (bark > 2.5 ? 1 : bayer(x, y, 2.0)) : bayer(x, y, 13.0), 10);
    // Gleaming fierce eye
    ell(hx + 7.2, hy - 4.4, 2.4, 2.2, () => 1, 204);
    setPx(hx + 7.8, hy - 4.2, 2, 205);

    flush();
    return canvas;
  };
})();
return tasmanian_devil_mono;
},
function(){
const secretary_bird_mono = (() => {
  // ヘビクイワシ 1-bit木版調　12fps・24コマ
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const sway = Math.sin(ph) * 5.8;
    const stomp = Math.max(0, Math.sin(ph - 0.3)) * 12.2;
    const bob = Math.sin(ph * 2) * 1.2;
    reset();

    const K = 2.08, OX = 8, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Long slender standing & stomping legs
    tube([[X(33), Y(39) + bob], [X(32), Y(50)], [X(32), Y(62)]], () => 2.5, (u, nx, ny, x, y) => bayer(x, y, 4.5), 1);
    line(X(32), Y(62), X(35.8), Y(62.2), 1.4, 1, 1);
    const fx = X(38) + stomp * 0.8, fy = Y(62) - stomp;
    tube([[X(38), Y(39) + bob], [X(39) + stomp * 0.6, Y(49) - stomp * 0.3], [fx, fy]], () => 2.6, () => 1, 2);
    line(fx, fy, fx + 7.5, fy + 1.0, 1.4, 1, 2);

    // 2: Iconic jet-black feathered "cycling shorts" thighs!
    ell(X(33), Y(39) + bob, 7.6, 10.8, (nx, ny, x, y) => bayer(x, y, 14.5), 3);
    ell(X(38), Y(39) + bob, 7.6, 10.4, (nx, ny, x, y) => bayer(x, y, nx > 0.35 ? 9.5 : 14.5), 4);

    // 3: Elegant sweeping black & white tail feathers
    tube([[X(29), Y(34) + bob], [X(17), Y(39) + bob], [X(9), Y(44) + bob]], (u) => 5.8 - u * 2.9, (u) => u > 0.68 ? 2 : 1, 5);
    tube([[X(29), Y(35) + bob], [X(13), Y(45) + bob]], () => 2.9, () => 1, 6);

    // 4: Regal pure-WHITE body with crisp black primary wing edge
    ell(X(35), Y(31) + bob, 20.0, 12.8, (nx, ny, x, y) => {
      if (ny > 0.35 && nx < 0.2) return 2;
      return bayer(x, y, nx < -0.35 ? 2.5 : 0);
    }, 7);
    ell(X(32), Y(31) + bob, 17.0, 8.8, (nx, ny, x, y) => {
      if (nx < -0.25 || ny > 0.5) return bayer(x, y, 14.5);
      return bayer(x, y, ny < -0.2 ? 0.5 : 3.2);
    }, 8);

    // 5: Long proud white neck
    const hx = X(43), hy = Y(15) + bob;
    tube([[X(41), Y(28) + bob], [X(42), Y(21) + bob], [hx, hy + 4]], (u) => 7.2 - u * 1.6, (u, nx, ny, x, y) => bayer(x, y, nx > 0.2 ? 0 : 1.8), 9);

    // 6: Iconic radiating fan of 6 crisp separated black quill crest feathers!
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const ang = -2.95 + u * 1.45;
      const len = (14 + (k % 2) * 5.0) * K;
      const ex = hx - 6 + Math.cos(ang) * len - sway * (0.4 + u * 0.6);
      const ey = hy - 4 + Math.sin(ang) * len * 0.82 + Math.abs(sway) * 0.4;
      line(hx - 6, hy - 2, ex, ey, 0.85, 2, 10);
      ell(ex, ey, 1.6, 1.6, () => 2, 10);
    }

    // 7: Noble white head, shaded face mask, hooked beak & crisp eye!
    ell(hx + 2, hy, 9.6, 8.0, () => 1, 11);
    ell(hx + 6.2, hy + 0.5, 5.2, 4.2, (nx, ny, x, y) => bayer(x, y, ny < 0 ? 5.5 : 8.5), 11);
    tube([[hx + 10, hy], [hx + 18.5, hy + 3.2], [hx + 19.5, hy + 6.8]], (u) => 3.3 - u * 1.9, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 0.5 : 6.0), 12);
    ell(hx + 6.2, hy - 1.0, 2.2, 2.2, () => 2, 201);
    setPx(hx + 5.4, hy - 1.6, 1, 202);

    flush();
    return canvas;
  };
})();
return secretary_bird_mono;
},
function(){
const hoopoe_mono = (() => {
  // ヤツガシラ 1-bit木版調　12fps・24コマ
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
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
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
    const open = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.sin(ph * 2) * 1.5;
    reset();

    const K = 2.15, OX = 5, OY = 8;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const cx = X(33), cy = Y(40) + bob;

    // 1: Slender perched legs & toes
    for (const lx of [X(31), X(36)]) {
      line(lx, Y(49), lx + 2, Y(58), 1.8, 2, 1);
      line(lx - 2, Y(58), lx + 8, Y(58), 1.3, 2, 1);
    }

    // 2: Bold black-and-white banded tail
    tube([[X(25), cy + 4], [X(11), cy + 21.5]], (u) => 7.6 - u * 1.9, (u) => {
      return (u > 0.35 && u < 0.65) ? 1 : 2;
    }, 2);

    // 3: Plump salmon-peach breast & body (soft warm light stipple!)
    ell(cx, cy, 24.0, 18.8, (nx, ny, x, y) => {
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.55 ? 6.5 : 2.8);
    }, 3);

    // 4: Iconic bold black-and-white ZEBRA-STRIPED folded wing!
    ell(cx - 4.2, cy - 1.0, 22.8, 12.5, (nx, ny, x, y) => {
      const band = Math.floor((x - (cx - 27)) / 5.6) % 2 === 0;
      return band ? 2 : 1;
    }, 4);

    // 5: Graceful peach neck
    const hx = X(42), hy = Y(25) + bob;
    tube([[X(39), Y(34) + bob], [hx, hy + 4]], (u) => 11.6 - u * 1.7, (u, nx, ny, x, y) => bayer(x, y, nx < -0.35 ? 4.8 : 2.2), 5);

    // 6: ICONIC FANNING BLACK-TIPPED CROWN CREST!
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const closedAng = -2.95 + u * 0.4;
      const openAng = -2.75 + u * 1.95;
      const ang = closedAng + (openAng - closedAng) * open;
      const len = (11.5 + Math.sin(u * Math.PI) * 5.5) * K;
      const ex = hx + Math.cos(ang) * len;
      const ey = hy - 5.4 + Math.sin(ang) * len;
      tube([[hx + (u - 0.5) * 6.5, hy - 5.4], [ex, ey]], (r) => 3.7 - r * 0.7, (r, nx, ny, x, y) => {
        if (r > 0.78) return 2; // bold black tip!
        if (r > 0.6) return 1; // crisp white sub-terminal ring!
        return bayer(x, y, r < 0.3 ? 1.8 : 4.5);
      }, 6 + k);
    }

    // 7: Head & long slender downward-curved bill!
    ell(hx, hy, 12.5, 10.8, (nx, ny, x, y) => ny < -0.4 ? 1 : bayer(x, y, ny > 0.45 ? 6.2 : 2.8), 14);
    tube([[hx + 8.5, hy], [hx + 30, hy + 4.3], [hx + 45, hy + 13]], (u) => 3.8 * (1 - u * 0.72) + 0.6, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 5.5 : 11.5), 15);
    ell(hx + 5.2, hy - 1.8, 3.0, 3.0, () => 2, 201);
    setPx(hx + 4.3, hy - 2.6, 1, 202);

    flush();
    return canvas;
  };
})();
return hoopoe_mono;
}
]);
