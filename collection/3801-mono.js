window.pixelBatch("3801-mono",[
function(){
const spinosaurus_mono = (() => {
  // スピノサウルス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) {
    return B4[y & 3][x & 3] < dens ? 2 : 1;
  }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col;
    part[idx] = lid;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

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
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const dist = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(dist * 2));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t);
      const cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function drawClaw(x, y, dx, dy, len, lid) {
    line(x, y, x + dx * len, y + dy * len, 1.8, 2, lid);
    line(x, y, x + dx * (len - 1.2), y + dy * (len - 1.2) - 0.6, 0.9, 1, lid);
  }

  function bodyShade(t, nx, ny, x, y) {
    // Belly pale cream-white with subtle horizontal plate creases
    if (ny > 0.46 && t > 0.08 && t < 0.9) {
      if (ny > 0.78) return bayer(x, y, 7);
      const rib = ((x + 1) % 7 === 0) ? 4 : 0;
      return bayer(x, y, 1.5 + rib);
    }
    // Crisp lit dorsal rim
    const lit = -nx * 0.25 - ny * 0.85;
    if (lit > 0.62) return 1;
    // Crocodile armored stripe bands + subtle scale stipple
    const stripe = ((Math.floor(x * 0.65 + y * 0.25)) % 9 < 2) && ny < 0.35;
    const scale = ((x & 3) === 0 && ((y + (x >> 2) * 2) & 3) === 0);
    let d = 5.5 - lit * 6.5;
    if (stripe) d += 4.5;
    if (scale && d < 12) d += 3.0;
    return bayer(x, y, clamp(d, 0, 15));
  }

  function drawLeg(hx, hy, kx, ky, fx, fy, dark, lid) {
    tube([[hx, hy], [kx, ky]], (t) => 9.2 - t * 3.0, (t, nx, ny, x, y) => {
      if (dark) {
        const hatch = ((x + y) % 4 === 0) ? 4 : 0;
        return bayer(x, y, clamp(10.5 + ny * 3 + hatch, 8, 15.5));
      }
      if (ny < -0.55) return bayer(x, y, 1.5);
      const hatch = (ny > 0.2 && ((x - y) % 5 === 0)) ? 3.5 : 0;
      return bayer(x, y, clamp(6.0 + ny * 6.5 + hatch, 1, 14));
    }, lid);
    tube([[kx, ky], [fx, fy]], (t) => 5.6 - t * 1.4, (t, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 12.5 + nx * 2);
      if (nx < -0.45) return 1;
      return bayer(x, y, clamp(6.5 + nx * 5.5 + ny * 2.5, 1, 14));
    }, lid);
    ell(fx + 4, fy + 2, 7.6, 4.2, (nx, ny, x, y) => {
      if (dark) return bayer(x, y, 13);
      return bayer(x, y, ny < -0.25 ? 3 : 9);
    }, lid);
    drawClaw(fx + 9, fy + 3, 1, 0.2, 4.5, lid);
    drawClaw(fx + 7, fy + 4.5, 0.9, 0.35, 3.8, lid);
    drawClaw(fx + 3, fy + 5, 0.7, 0.45, 3.2, lid);
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    // 1-pixel ring around ink & inter-part seam detection
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    // Second outline pass for bold 2px woodcut ink silhouette (heavier underside)
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) {
          out[i] = 2;
        }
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
    const tailW = Math.sin(ph) * 6.0;
    const jawOpen = Math.max(0, Math.sin(ph - 0.6)) * 5.0;
    const bob = Math.round(Math.sin(ph * 2) * 1.2);
    ink.fill(0);
    part.fill(0);

    // Coordinate transform matching spinosaurus_16bit scaled cleanly to 156x156
    const K = 2.02, OX = 11, OY = 13;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Back leg & back arm (deep cross-hatched dark tones)
    drawLeg(X(30), Y(39) + bob, X(26), Y(46) + bob, X(28), Y(53), true, 1);
    tube([[X(41), Y(39) + bob], [X(44), Y(44) + bob], [X(46), Y(46) + bob]], (u) => 3.2 - u * 0.6, (u, nx, ny, x, y) => bayer(x, y, 13.5), 1);
    drawClaw(X(46), Y(46) + bob, 1, 0.4, 5, 1);

    // 2: Iconic huge ribbed dorsal sail with bold banded shading & crisp top rim
    const sx0 = Math.round(X(18)), sx1 = Math.round(X(41));
    for (let x = sx0; x <= sx1; x++) {
      const u = (x - sx0) / (sx1 - sx0);
      const arch = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const ribU = u * 8.0;
      const ribFrac = Math.abs(ribU - Math.round(ribU));
      // Subtle organic scallop between spine tips
      const scallop = (1 - ribFrac * ribFrac * 2) * 2.4;
      const topY = Math.round(Y(35) + bob - arch * 42.0 - scallop - (u > 0.4 && u < 0.7 ? 2 : 0));
      const baseY = Math.round(Y(34.5) + bob + Math.sin(u * Math.PI) * 4);
      const onSpine = ribFrac < 0.14 && u > 0.04 && u < 0.96;
      for (let y = topY; y <= baseY; y++) {
        const v = (baseY - y) / Math.max(1, baseY - topY);
        let col;
        if (y <= topY + 2) {
          col = 2; // crisp upper sail rim
        } else if (onSpine) {
          // Sculpted bony sail spine ray: white highlight on front, dark ink on rear
          col = ribU > Math.round(ribU) ? (v > 0.3 ? 1 : bayer(x, y, 5)) : 2;
        } else {
          // Rich orange-to-brown banding translated into crisp 1-bit tones
          const bandWave = Math.sin((u * 9 + v * 2.2) * Math.PI);
          let dens = 9.0 - v * 7.8; // dark base -> bright sunlit crest
          if (bandWave > 0.35 && v > 0.18 && v < 0.82) dens += 4.2;
          if (v > 0.86) dens = 0.0; // crisp white sunlit glow rim
          if (v < 0.16) dens = 13.5; // deep anchor shadow
          // Fine vertical membrane engraving lines
          if ((x % 3 === 0) && v > 0.25 && v < 0.82 && dens > 2) dens += 1.6;
          col = bayer(x, y, clamp(dens, 0, 15));
        }
        setPx(x, y, col, 2);
      }
    }

    // 3: Long undulating muscular tail
    const tailPts = [
      [X(25), Y(37) + bob],
      [X(18), Y(37) + bob + tailW * 0.35],
      [X(11), Y(36) + bob + tailW * 0.75],
      [X(5), Y(35) + bob + tailW * 1.15]
    ];
    tube(tailPts, (u) => 10.6 * (1 - u * 0.72) + 1.2, (u, nx, ny, x, y) => {
      if (ny > 0.55) return bayer(x, y, 2.0);
      if (ny < -0.58) return 1;
      return bodyShade(u, nx, ny, x, y);
    }, 3);
    // Tail ridge finlets
    for (let i = 0; i < 6; i++) {
      const rx = X(19 - i * 1.8), ry = Y(32.5) + bob + tailW * (i * 0.11);
      ell(rx, ry, 2.6, 2.4, (nx, ny, x, y) => bayer(x, y, ny < 0 ? 3 : 11), 3);
    }

    // 4: Main torso & arched neck
    const bodyPts = [
      [X(24), Y(37) + bob],
      [X(32), Y(37) + bob],
      [X(39), Y(36) + bob],
      [X(44), Y(31) + bob],
      [X(47), Y(27) + bob]
    ];
    tube(bodyPts, (u) => {
      if (u < 0.35) return 12.6 + u * 5.0;
      if (u < 0.65) return 14.4 - (u - 0.35) * 9.0;
      return 11.0 - (u - 0.65) * 7.6;
    }, bodyShade, 4);

    // Ribbed belly armor plates
    for (let x = Math.round(X(22)); x <= Math.round(X(41)); x++) {
      const u = (x - X(22)) / (X(41) - X(22));
      const by = Math.round(Y(41) + bob + Math.sin(u * Math.PI) * 4.5);
      const seam = (x % 6 === 0);
      setPx(x, by - 2, seam ? 2 : 1, 4);
      setPx(x, by - 1, seam ? 2 : 1, 4);
      setPx(x, by, seam ? 2 : bayer(x, by, 3), 4);
      setPx(x, by + 1, bayer(x, by + 1, 9), 4);
    }
    // Sail-to-back soft transition shadow ridge
    for (let x = Math.round(X(20)); x <= Math.round(X(40)); x++) {
      const ry = Math.round(Y(33.2) + bob);
      setPx(x, ry, 2, 4);
      if (x % 2 === 0) setPx(x, ry + 1, 2, 4);
    }

    // 5: Foreground thigh & hind leg
    drawLeg(X(32), Y(39) + bob, X(29), Y(46) + bob, X(33), Y(54), false, 5);

    // 6: Foreground muscular arm with 3 sharp claws
    tube([[X(41), Y(38) + bob], [X(44), Y(42) + bob], [X(46), Y(44) + bob]], (u) => 3.8 - u * 0.7, (u, nx, ny, x, y) => {
      return ny < -0.15 ? 1 : bayer(x, y, 8.5);
    }, 6);
    drawClaw(X(47), Y(43.5) + bob, 1, -0.1, 5.8, 6);
    drawClaw(X(47), Y(44.5) + bob, 0.9, 0.35, 5.6, 6);
    drawClaw(X(46), Y(45.5) + bob, 0.7, 0.7, 5.0, 6);

    // 7: Crocodile-like skull & hinged jaw with crisp teeth
    const hx = X(47), hy = Y(26) + bob;
    if (jawOpen > 1.0) {
      for (let x = Math.round(hx + 4); x <= Math.round(hx + 26); x++) {
        const u = (x - (hx + 4)) / 22;
        const my = Math.round(hy + 4 + jawOpen * u * 0.45);
        for (let dy = -2; dy <= 3; dy++) setPx(x, my + dy, 2, 7);
      }
    }
    // Lower jaw
    tube([
      [hx + 2, hy + 5],
      [hx + 14, hy + 6.4 + jawOpen * 0.5],
      [hx + 27, hy + 6.4 + jawOpen]
    ], (u) => 4.2 - u * 1.7, (u, nx, ny, x, y) => {
      if (ny > 0.3) return bayer(x, y, 10.5);
      return ny < -0.25 ? 1 : bayer(x, y, 4.5);
    }, 7);
    if (jawOpen > 1.2) {
      for (let k = 0; k < 5; k++) {
        const tx = hx + 9 + k * 3.8;
        const ty = hy + 3.2 + jawOpen * (0.3 + k * 0.16);
        line(tx, ty, tx, ty - 3.2, 0.85, 1, 7);
      }
    }
    // Upper skull & long narrow notched snout
    tube([
      [hx - 2, hy],
      [hx + 8, hy + 0.4],
      [hx + 20, hy + 2.4],
      [hx + 29, hy + 2.4]
    ], (u) => {
      if (u < 0.35) return 7.9 - u * 2.8;
      if (u < 0.72) return 5.8 - (u - 0.35) * 2.8;
      return 4.1;
    }, (u, nx, ny, x, y) => {
      if (ny < -0.58) return 1;
      if (ny < -0.05) return bayer(x, y, 3.5);
      return ny > 0.45 ? bayer(x, y, 10.5) : bayer(x, y, 6.8);
    }, 7);
    // Head crest bump
    ell(hx + 4, hy - 7.5, 4.5, 2.8, (nx, ny, x, y) => bayer(x, y, ny < -0.1 ? 1 : 9), 7);
    // Nostril near snout tip
    ell(hx + 24.5, hy + 0.6, 1.4, 1.0, () => 2, 7);
    // Upper row of sharp needle teeth
    for (let k = 0; k < 6; k++) {
      const tx = hx + 9 + k * 3.6;
      const ty = hy + 5.2;
      line(tx, ty, tx, ty + (k === 1 ? 3.5 : 2.6), 0.9, 1, 201);
    }
    if (jawOpen <= 1.0) {
      line(hx + 6, hy + 5.2, hx + 28, hy + 5.2, 0.9, 2, 202);
    }
    // Fierce expressive reptile eye with crisp white glint
    ell(hx + 4, hy - 2.2, 3.2, 2.4, () => 2, 202);
    ell(hx + 4, hy - 2.2, 2.0, 1.6, () => 1, 203);
    line(hx + 4.3, hy - 3.6, hx + 4.3, hy - 0.8, 0.65, 2, 204);
    setPx(hx + 2.8, hy - 2.9, 1, 205);
    // Neck dorsal ridge spikes
    for (let k = 0; k < 3; k++) {
      ell(X(42 + k * 1.5), Y(31 - k * 2.5) + bob, 2.0, 2.2, () => 2, 7);
    }

    flush();
    return canvas;
  };
})();
return spinosaurus_mono;
},
function(){
const parasaurolophus_mono = (() => {
  // パラサウロロフス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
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
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function oliveShade(t, nx, ny, x, y) {
    // Bright olive tone: light paper upper, crisp soft Bayer shading, clean pale belly
    if (ny > 0.5) return bayer(x, y, ny > 0.78 ? 5.0 : 1.0);
    const lit = -nx * 0.25 - ny * 0.8;
    if (lit > 0.55) return 1;
    const stripe = (Math.floor(x * 0.45) % 5 === 0) && ny < 0.08 && ny > -0.52;
    let d = 4.2 - lit * 5.0;
    if (stripe) d += 4.6;
    return bayer(x, y, clamp(d, 0, 14));
  }

  function drawLeg(hx, hy, kx, ky, fx, fy, dark, lid) {
    tube([[hx, hy], [kx, ky]], (u) => 9.8 - u * 3.2, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 9.5 + ny * 3.0);
      if (ny < -0.5) return 1;
      return bayer(x, y, clamp(4.8 + ny * 6.0, 0.5, 13));
    }, lid);
    tube([[kx, ky], [fx, fy]], (u) => 5.8 - u * 1.2, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 10.5 + nx * 2.5);
      if (nx < -0.45) return 1;
      return bayer(x, y, clamp(5.2 + nx * 5.0, 0.5, 13));
    }, lid);
    ell(fx + 4, fy + 2, 7.6, 4.3, (nx, ny, x, y) => {
      if (ny > 0.2) return 2; // dark hooves
      return bayer(x, y, dark ? 10 : 3.5);
    }, lid);
    ell(fx + 10.5, fy + 2.5, 2.6, 2.3, () => 2, lid);
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const headBob = Math.sin(ph) * 5.6;
    const tailSway = Math.sin(ph - 1.1) * 4.5;
    const bodyBob = Math.sin(ph) * 1.2;
    ink.fill(0); part.fill(0);

    const K = 2.02, OX = 12, OY = 13;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Back hind leg & front arm
    drawLeg(X(28), Y(37) + bodyBob, X(25), Y(47) + bodyBob, X(27), Y(56), true, 1);
    tube([[X(41), Y(38) + bodyBob], [X(46), Y(43) + bodyBob], [X(48), Y(47)]], (u) => 3.7 - u * 0.6, (u, nx, ny, x, y) => bayer(x, y, 12), 1);
    ell(X(49), Y(47.2), 2.0, 1.8, () => 2, 1);

    // 2: Long gently swaying tail with dark top chevron marks
    tube([
      [X(25), Y(34) + bodyBob],
      [X(18), Y(36) + bodyBob + tailSway * 0.3],
      [X(11), Y(37) + bodyBob + tailSway * 0.7],
      [X(5), Y(36) + bodyBob + tailSway]
    ], (u) => 11.4 * (1 - u * 0.74) + 1.2, (u, nx, ny, x, y) => {
      if (ny > 0.55) return bayer(x, y, 5.5);
      if (ny < -0.55) return 1;
      if (ny < -0.08 && Math.floor(x * 0.55) % 4 === 0) return bayer(x, y, 10);
      return oliveShade(u, nx, ny, x, y);
    }, 2);

    // 3: Main pear-shaped body & sweeping neck
    tube([
      [X(24), Y(34) + bodyBob],
      [X(33), Y(34) + bodyBob],
      [X(41), Y(34) + bodyBob],
      [X(46), Y(28) + headBob * 0.55],
      [X(50), Y(22) + headBob]
    ], (u) => {
      if (u < 0.35) return 15.0 + u * 4.5;
      if (u < 0.62) return 15.4 - (u - 0.35) * 12.2;
      return 10.6 - (u - 0.62) * 7.6;
    }, oliveShade, 3);

    // Clean bright cream belly patch
    ell(X(35), Y(40) + bodyBob, 15.2, 5.6, (nx, ny, x, y) => bayer(x, y, ny > 0.45 ? 4.5 : 0), 3);

    // Dorsal stripe accents along back
    for (let i = 0; i < 6; i++) {
      ell(X(23.5 + i * 3), Y(26.8 + i * 0.2) + bodyBob, 3.4, 2.0, (nx, ny, x, y) => bayer(x, y, 12.5), 3);
    }

    // 4: Foreground muscular thigh & leg
    drawLeg(X(31), Y(38) + bodyBob, X(29), Y(48) + bodyBob, X(33), Y(56), false, 4);

    // 5: Foreground small arm
    tube([[X(41), Y(36) + bodyBob], [X(44), Y(41) + bodyBob], [X(46), Y(46)]], (u) => 4.3 - u * 0.8, (u, nx, ny, x, y) => {
      return ny < -0.25 ? 1 : bayer(x, y, 6.5);
    }, 5);
    ell(X(46.8), Y(46.6), 2.8, 2.1, () => 2, 5);

    // 6: Iconic long sweeping tubular crest
    const hx = X(51), hy = Y(21) + headBob;
    tube([
      [hx + 4, hy - 2],
      [hx - 8, hy - 12 - headBob * 0.2],
      [hx - 24, hy - 20 - headBob * 0.45],
      [hx - 39, hy - 22 - headBob * 0.65]
    ], (u) => 6.4 - u * 1.9, (u, nx, ny, x, y) => {
      // Bold woodcut banded tubular crest
      if (ny < -0.62) return 1; // crisp glossy top rim
      if (ny > 0.42 || u > 0.86) return 2; // dark underside shadow
      const ring = Math.floor(u * 10) % 2 === 0;
      const d = ring ? 12.5 : 8.5;
      return bayer(x, y, d + ny * 3);
    }, 6);

    // 7: Head & rounded duckbill
    ell(hx + 2, hy + 1, 10.6, 8.2, (nx, ny, x, y) => {
      if (ny < -0.5) return 1;
      if (ny > 0.55) return bayer(x, y, 1.5);
      return bayer(x, y, clamp(3.8 + ny * 4.5, 0, 12));
    }, 7);
    tube([[hx + 8, hy + 2], [hx + 19.5, hy + 6.4]], (u) => 6.2 - u * 1.6, (u, nx, ny, x, y) => {
      if (u > 0.68) return ny > 0.15 ? bayer(x, y, 8) : 1; // pale beak tip
      return ny < -0.35 ? 1 : bayer(x, y, ny > 0.35 ? 2 : 4.5);
    }, 7);
    // Gentle smiling bill seam & nostril
    line(hx + 10, hy + 7.6, hx + 22, hy + 8.4, 0.9, 2, 201);
    ell(hx + 16, hy + 2.8, 1.5, 1.1, () => 2, 201);
    // Warm gentle eye with bright catchlight
    ell(hx + 4, hy - 0.5, 3.2, 3.0, () => 2, 202);
    setPx(hx + 2.8, hy - 1.6, 1, 203);
    setPx(hx + 3.8, hy - 1.6, 1, 203);
    setPx(hx + 2.8, hy - 0.6, 1, 203);
    // Cute shaded cheek mark
    ell(hx + 7.5, hy + 4, 2.2, 1.4, (nx, ny, x, y) => bayer(x, y, 6), 7);

    flush();
    return canvas;
  };
})();
return parasaurolophus_mono;
},
function(){
const mosasaurus_mono = (() => {
  // モササウルス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 76;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function paddle(pts, rFn, dark, lid) {
    tube(pts, rFn, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, ny < -0.25 ? 10 : 14);
      if (ny < -0.5) return 1;
      const ridge = (Math.floor(u * 6) % 2 === 0 && Math.abs(ny) < 0.25) ? 2.5 : 0;
      return bayer(x, y, clamp(7.5 + ny * 6.0 + u * 2.5 + ridge, 1, 14.5));
    }, lid);
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const wave1 = Math.sin(ph) * 5.6;
    const wave2 = Math.sin(ph - 1.1) * 8.8;
    const jaw = Math.max(0, Math.sin(ph - 0.5)) * 5.0;
    const bodyY = 34 + Math.sin(ph) * 1.4;
    ink.fill(0); part.fill(0);

    const K = 2.02, OX = 12, OY = 14;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const BY = Y(bodyY);

    // 1: Far-side flippers (darker cross-hatch)
    paddle([[X(41), BY + 6], [X(38), BY + 24], [X(35), BY + 30]], (u) => 6.4 - u * 3.2, true, 1);
    paddle([[X(27), BY + 6], [X(24), BY + 20], [X(21), BY + 24]], (u) => 5.1 - u * 2.6, true, 1);

    // 2: Crescent vertical tail fluke waving smoothly
    const tx = X(8), ty = BY + wave2;
    for (let dy = -23; dy <= 21; dy++) {
      const v = Math.abs(dy) / 22;
      const w = Math.max(2, Math.round(7.6 * (1 - v * 0.72)));
      const backShift = Math.round(v * 7.2);
      for (let dx = -backShift; dx <= w - backShift; dx++) {
        const u = (dx + backShift) / Math.max(1, w);
        const ray = (Math.abs(dy) % 4 === 0) && u > 0.2;
        let col;
        if (u < 0.22) col = bayer(tx + dx, ty + dy, 13);
        else if (dy < -7 && u > 0.6) col = 1;
        else col = bayer(tx + dx, ty + dy, clamp(7.2 + (ray ? 3.5 : 0) + dy * 0.14, 1, 14));
        setPx(tx + dx, ty + dy, col, 2);
      }
    }

    // 3: Powerful sinuous countershaded marine reptile torso
    const spine = [
      [X(10), BY + wave2 * 0.85],
      [X(17), BY + wave1 * 0.9],
      [X(25), BY + wave1 * 0.25],
      [X(35), BY - 1],
      [X(44), BY - 2.4],
      [X(50), BY - 2.0]
    ];
    tube(spine, (u) => {
      if (u < 0.2) return 4.5 + u * 16.0;
      if (u < 0.65) return 7.7 + Math.sin((u - 0.2) / 0.45 * Math.PI * 0.78) * 9.0;
      return 15.0 - (u - 0.65) * 16.5;
    }, (u, nx, ny, x, y) => {
      // Crisp bright white countershaded belly
      if (ny > 0.34 && u > 0.14) {
        if (ny > 0.76) return bayer(x, y, 5.5);
        return ny > 0.56 ? bayer(x, y, 1.5) : 1;
      }
      // Glossy wet specular ridge along back
      if (ny < -0.72) return 1;
      if (ny < -0.45) return bayer(x, y, 3.0);
      // Tiger-like marine dorsal bars
      const band = (Math.floor(x * 0.4) % 5 === 0) && ny < 0.15 && u > 0.18 && u < 0.82;
      let d = 9.0 + ny * 4.5;
      if (band) d += 4.5;
      return bayer(x, y, clamp(d, 0, 15));
    }, 3);

    // Small sculpted dorsal ridge crest
    for (let x = X(18); x <= X(44); x += 4.2) {
      const u = (x - X(18)) / (X(44) - X(18));
      const yR = BY - 10.5 - Math.sin(u * Math.PI) * 6.8;
      ell(x, yR, 1.8, 2.0, () => 1, 3);
    }

    // 4: Foreground sweeping paddle flippers
    paddle([[X(39), BY + 8], [X(34), BY + 26], [X(29), BY + 34]], (u) => 7.4 - u * 3.8, false, 4);
    paddle([[X(26), BY + 6], [X(21), BY + 22], [X(17), BY + 28]], (u) => 5.8 - u * 3.0, false, 5);

    // 6: Predator head & gaping toothed jaws
    const hx = X(48), hy = BY - 3.0;
    if (jaw > 0.8) {
      for (let x = Math.round(hx + 4); x <= Math.round(hx + 24); x++) {
        const u = (x - (hx + 4)) / 20;
        const my = Math.round(hy + 4 + jaw * u * 0.4);
        for (let dy = -2; dy <= 3; dy++) setPx(x, my + dy, 2, 6);
      }
    }
    // Lower jaw
    tube([[hx + 2, hy + 5], [hx + 26, hy + 6.5 + jaw]], (u) => 4.5 - u * 1.8, (u, nx, ny, x, y) => {
      return ny > 0.15 ? 1 : bayer(x, y, 10.5);
    }, 6);
    if (jaw > 1.0) {
      for (let k = 0; k < 5; k++) {
        const tx2 = hx + 9 + k * 3.6;
        const ty2 = hy + 3.2 + jaw * (0.3 + k * 0.18);
        line(tx2, ty2, tx2, ty2 - 3.0, 0.85, 1, 201);
      }
    }
    // Upper jaw & skull
    tube([[hx - 2, hy - 1], [hx + 14, hy - 0.4], [hx + 29.5, hy + 1.2]], (u) => 8.5 - u * 4.8, (u, nx, ny, x, y) => {
      if (ny < -0.58) return 1;
      if (ny < -0.1) return bayer(x, y, 4.0);
      return bayer(x, y, ny > 0.45 ? 11.5 : 8.5);
    }, 6);
    // Needle teeth on upper jaw
    for (let k = 0; k < 6; k++) {
      const tx2 = hx + 7 + k * 3.8;
      line(tx2, hy + 4.4, tx2, hy + 7.2, 0.85, 1, 202);
    }
    if (jaw <= 0.8) {
      line(hx + 6, hy + 3.8, hx + 28, hy + 3.8, 0.9, 2, 202);
    }
    // Nostril, brow ridge & fierce gleaming eye
    ell(hx + 24, hy - 0.4, 1.5, 1.0, () => 2, 202);
    line(hx + 4, hy - 4.8, hx + 9.5, hy - 4.4, 1.1, 2, 202);
    ell(hx + 7, hy - 2.3, 2.8, 2.2, () => 2, 203);
    ell(hx + 6.8, hy - 2.3, 1.6, 1.4, () => 1, 204);
    line(hx + 7.4, hy - 3.6, hx + 7.4, hy - 1.0, 0.65, 2, 205);

    flush();
    return canvas;
  };
})();
return mosasaurus_mono;
},
function(){
const archaeopteryx_mono = (() => {
  // シソチョウ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 56;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function feather(x0, y0, x1, y1, w, lightFeather, lid) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = w * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.9 + 0.16);
      const ri = Math.ceil(r);
      const ix0 = Math.round(cx), iy0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const x = ix0 + dx, y = iy0 + dy;
            let col;
            if (t > 0.78) col = 2; // dark wingtip band
            else if (d < 0.7) col = 2; // central feather shaft
            else if (lightFeather) col = bayer(x, y, t > 0.42 ? 1.0 : 5.5);
            else col = bayer(x, y, t > 0.42 ? 5.5 : 10.5);
            setPx(x, y, col, lid);
          }
        }
      }
    }
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const flap = Math.sin(ph);
    const lift = -Math.sin(ph) * 4.5;
    const tailWave = Math.sin(ph - 0.9) * 6.0;
    ink.fill(0); part.fill(0);

    const K = 2.08, OX = 5, OY = 5;
    const cx = OX + 36 * K;
    const cy = OY + 36 * K + lift;

    // 1: Far wing lifted cleanly up-left behind body
    const fwx = cx - 4, fwy = cy - 6;
    const fwAng = -2.2 + flap * 0.42;
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const a = fwAng + u * 0.72;
      const len = (18 - u * 4.5) * K;
      feather(fwx, fwy, fwx + Math.cos(a) * len, fwy + Math.sin(a) * len, 4.6, k % 2 === 1, 1 + k);
    }
    const fwWX = fwx + Math.cos(fwAng - 0.15) * 23;
    const fwWY = fwy + Math.sin(fwAng - 0.15) * 23;
    tube([[fwx, fwy], [fwWX, fwWY]], (u) => 4.2 - u * 1.0, (u, nx, ny, x, y) => bayer(x, y, 8), 6);
    line(fwWX, fwWY, fwWX - 2, fwWY - 5.5, 1.3, 2, 7);
    line(fwWX, fwWY, fwWX + 2.5, fwWY - 5, 1.2, 1, 7);

    // 2: Long feathered frond tail sweeping down-left
    for (let k = 0; k < 6; k++) {
      const u = (k + 1) / 7;
      const fx = cx - (5 + u * 22) * K;
      const fy = cy + (4 + u * 16) * K + tailWave * u;
      feather(fx, fy, fx - 11, fy - 9, 3.8, k % 2 === 0, 10 + k * 2);
      feather(fx, fy, fx + 2, fy + 13, 3.8, k % 2 === 1, 11 + k * 2);
    }
    tube([
      [cx - 8, cy + 6],
      [cx - 29, cy + 21 + tailWave * 0.45],
      [cx - 56, cy + 41 + tailWave]
    ], (u) => 4.0 - u * 1.6, (u, nx, ny, x, y) => ny < -0.2 ? 1 : bayer(x, y, 9), 26);

    // 3: Tucked feathered legs & sharp talons
    for (let i = 0; i < 2; i++) {
      const dx = i === 0 ? -4 : 6;
      tube([[cx - 4 + dx, cy + 12], [cx - 8 + dx, cy + 25], [cx - 2 + dx, cy + 35]], (u) => 3.0 - u * 0.6, (u, nx, ny, x, y) => bayer(x, y, i === 0 ? 9 : 4), 28 + i);
      line(cx - 2 + dx, cy + 35, cx + 4 + dx, cy + 37, 1.2, 2, 28 + i);
      line(cx - 2 + dx, cy + 35, cx - 5 + dx, cy + 37.5, 1.1, 1, 28 + i);
    }

    // 4: Sleek torso & teal-slate neck (rendered in rich engraved woodcut contrast)
    tube([
      [cx - 10, cy + 6],
      [cx, cy + 2],
      [cx + 12, cy - 4],
      [cx + 23, cy - 14.5]
    ], (u) => {
      if (u < 0.5) return 11.4;
      return 9.5 - (u - 0.5) * 7.8;
    }, (u, nx, ny, x, y) => {
      if (u > 0.65) {
        return ny < -0.45 ? 1 : bayer(x, y, clamp(9.5 + ny * 4.5, 2, 14));
      }
      if (ny > 0.3) return bayer(x, y, 1.0); // crisp pale cream chest/belly
      if (ny < -0.5) return 1;
      const barb = ((x + y) % 5 === 0) ? 3.5 : 0;
      return bayer(x, y, clamp(6.0 + ny * 5.0 + barb, 1, 13));
    }, 32);

    // 5: Expressive dino-bird head facing right with spiky crest & toothed beak
    const hx = cx + 25, hy = cy - 18.5;
    ell(hx, hy, 10.4, 8.8, (nx, ny, x, y) => {
      if (ny < -0.5) return 1;
      return bayer(x, y, clamp(8.2 + ny * 5.0, 2, 14));
    }, 35);
    // Spiky feather crest behind skull
    line(hx - 6, hy - 5, hx - 13, hy - 11, 2.2, 2, 34);
    line(hx - 4, hy - 6, hx - 9, hy - 13, 1.9, 1, 34);
    line(hx - 2, hy - 6, hx - 4, hy - 11, 1.5, 2, 34);
    // Pointed snout & tiny dino teeth
    tube([[hx + 6, hy], [hx + 19.5, hy + 2.8]], (u) => 5.4 - u * 2.9, (u, nx, ny, x, y) => {
      return ny < -0.35 ? 1 : bayer(x, y, 8.5 + ny * 4);
    }, 36);
    line(hx + 8, hy + 3.4, hx + 19, hy + 4.2, 0.9, 2, 201);
    setPx(hx + 12, hy + 4.6, 1, 202);
    setPx(hx + 15.5, hy + 4.6, 1, 202);
    // Crisp bright eye with catchlight
    ell(hx + 3, hy - 1.5, 3.0, 2.8, () => 1, 203);
    ell(hx + 3.6, hy - 1.2, 1.8, 1.8, () => 2, 204);
    setPx(hx + 2.5, hy - 2.4, 1, 205);

    // 6: Near foreground wing sweeping right/down with distinct feathered barbs & wing claws
    const nwx = cx + 2, nwy = cy + 2;
    const nwAng = 0.85 - flap * 0.58;
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const a = nwAng + u * 0.72;
      const len = (16 + (1 - u) * 5) * K;
      feather(nwx, nwy, nwx + Math.cos(a) * len, nwy + Math.sin(a) * len, 4.6, k < 3, 40 + k);
    }
    const nwWX = nwx + Math.cos(nwAng - 0.15) * 21;
    const nwWY = nwy + Math.sin(nwAng - 0.15) * 21;
    tube([[nwx, nwy], [nwWX, nwWY]], (u) => 4.6 - u * 1.0, (u, nx, ny, x, y) => ny < -0.2 ? 1 : bayer(x, y, 8.5), 48);
    line(nwWX + 1, nwWY, nwWX + 6, nwWY - 2, 1.4, 2, 49);
    line(nwWX + 2, nwWY + 1, nwWX + 8, nwWY + 1, 1.3, 1, 49);
    line(nwWX + 1, nwWY + 2, nwWX + 4, nwWY + 6, 1.2, 2, 49);

    flush();
    return canvas;
  };
})();
return archaeopteryx_mono;
},
function(){
const trilobite_mono = (() => {
  // 三葉虫 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function segCol(u, v, x, y) {
    const absV = Math.abs(v);
    // Two razor-clear longitudinal axial grooves dividing the 3 iconic lobes!
    if (Math.abs(absV - 0.34) < 0.065) return 2;
    const isCenter = absV < 0.34;
    const dome = isCenter ? 1 - absV / 0.34 : 1 - (absV - 0.34) / 0.66;
    const light = dome * 0.78 + (v < 0 ? 0.28 : -0.18) * (isCenter ? Math.sin(u * Math.PI) : 0.7);
    if (light > 0.84) return 1;
    // Fine engraved chitin cross-hatching on underside
    const hatch = (v > 0.2 && (x + y) % 5 === 0) ? 2.8 : 0;
    return bayer(x, y, clamp(12.5 - light * 12.2 + hatch, 0, 15));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0); part.fill(0);

    const K = 2.15;
    const cx = 68, cy = 78;

    // 1: Two long graceful swaying antennae in front
    for (const side of [-1, 1]) {
      const sway = Math.sin(ph + (side > 0 ? 0.9 : 0)) * 5.8;
      const bx = cx + 16 * K, by = cy + side * 4 * K;
      let px0 = bx, py0 = by;
      for (let i = 1; i <= 18; i++) {
        const u = i / 18;
        const ax = bx + u * 16.5 * K;
        const ay = by + side * (u * u * 7 * K) + sway * u * u;
        const r = Math.max(0.8, 2.0 - u * 1.1);
        line(px0, py0, ax, ay, r, i % 3 === 0 ? 1 : 2, 1);
        px0 = ax; py0 = ay;
      }
    }

    // 2: Rippling little segmented legs peeking from beneath carapace
    for (let s = 0; s < 8; s++) {
      const u = s / 7;
      const lx = cx + (-17 + u * 29) * K;
      const wave = Math.sin(ph * 2 - s * 0.85) * 3.5;
      const wScale = Math.sin(Math.pow(u, 0.78) * Math.PI * 0.88 + 0.12);
      const yB = cy + wScale * 13 * K + 2;
      line(lx, yB, lx + wave * 0.6 + 2.5, yB + 11, 1.5, 2, 2);
      line(lx, yB, lx + wave * 0.4 + 1.5, yB + 7, 0.7, 1, 2);
      const yT = cy - wScale * 12 * K - 2;
      const tip = Math.sin(ph * 2 - s * 0.85 + Math.PI) * 1.8;
      line(lx, yT, lx + tip, yT - 5.5, 1.2, 2, 2);
    }

    // 3..11: Pygidium tail shield & 8 interlocking curved 3-lobed thoracic plates!
    for (let s = 0; s < 9; s++) {
      const u = s / 8;
      const sx = cx + (-19 + u * 31) * K;
      const halfW = 13.8 * K * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.76 + 0.28);
      const segW = 8.2;
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        const v = dy / Math.max(1, halfW);
        const backCurve = -(v * v) * 7.6;
        for (let dx = -2; dx <= segW - 2; dx++) {
          const x = Math.round(sx + dx + backCurve);
          const y = Math.round(cy + dy);
          let col;
          if (dx === -2 || dx === -1) col = 2; // crisp overlapping plate seam
          else if (dx === segW - 2 && v < 0.15) col = 1; // crisp beveled plate rim light
          else col = segCol(u, v, x, y);
          setPx(x, y, col, 3 + s);
        }
      }
    }

    // 14: Rounded crescent cephalon (head shield) with central glabella bulge
    const hx = cx + 11 * K;
    const hRadY = Math.round(14.5 * K);
    for (let dy = -hRadY; dy <= hRadY; dy++) {
      const v = dy / hRadY;
      const frontX = Math.round(Math.sqrt(Math.max(0, 1 - v * v)) * 11.4 * K);
      for (let dx = -2; dx <= frontX; dx++) {
        const x = Math.round(hx + dx), y = Math.round(cy + dy);
        let col;
        if (Math.abs(Math.abs(v) - 0.34) < 0.06 && dx < frontX - 4) col = 2;
        else if (dx >= frontX - 2 && v < 0.25 && v > -0.78) col = 1; // glossy bevel rim
        else if (Math.abs(v) < 0.34 && dx > 2 && dx < frontX - 4) {
          col = bayer(x, y, clamp(6.0 + v * 10.0, 0, 13));
        } else {
          col = bayer(x, y, clamp(6.5 + v * 6.5 + (dx > frontX - 4 ? 2 : 0), 1, 14));
        }
        setPx(x, y, col, 14);
      }
    }
    // Sweeping genal spines at rear corners of head shield
    for (const side of [-1, 1]) {
      line(hx - 2, cy + side * 13.5 * K, hx - 15, cy + side * 16.5 * K, 1.9, 2, 14);
      line(hx - 2, cy + side * 13.2 * K, hx - 10, cy + side * 15.2 * K, 0.8, 1, 14);
    }
    // Crescent compound eyes with bright white glint
    for (const side of [-1, 1]) {
      const ex = hx + 7.5, ey = cy + side * 6 * K;
      ell(ex, ey, 3.0, 4.4, () => 2, 201);
      line(ex - 0.8, ey - 2.0, ex - 0.8, ey + 1.4, 0.8, 1, 202);
    }

    flush();
    return canvas;
  };
})();
return trilobite_mono;
},
function(){
const anomalocaris_mono = (() => {
  // アノマロカリス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const bob = Math.sin(ph) * 2.8;
    ink.fill(0); part.fill(0);

    const K = 2.08, OX = 8;
    const X = (v) => OX + v * K;
    const cy = 78 + bob;

    // 1: Fan-shaped 3-pair tail fluke at back left
    for (let k = 0; k < 3; k++) {
      const ang = -0.65 + k * 0.65 + Math.sin(ph - 2.0) * 0.14;
      const fx = X(14) - Math.cos(ang) * 19;
      const fy = cy + Math.sin(ang) * 25;
      tube([[X(15), cy], [fx, fy]], (u) => 3.0 + Math.sin(u * Math.PI) * 4.6, (u, nx, ny, x, y) => {
        if (u > 0.72) return bayer(x, y, 12.5);
        return bayer(x, y, clamp(5.0 + ny * 4.0 + u * 2.0, 1, 13));
      }, 1 + k);
    }

    // 2: 10 pairs of undulating lateral swimming flaps (wave travels front -> back!)
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const x = X(16 + u * 27);
      const wave = Math.sin(ph * 2 - (1 - u) * 5.2);
      const flapLen = (7.5 + Math.sin(u * Math.PI * 0.85) * 6.5) * K;
      // Upper flaps
      const uyTip = cy - 8 - flapLen + wave * 6.0;
      tube([[x, cy - 6], [x - 2, uyTip]], (r) => 5.2 - r * 1.4, (r, nx, ny, px, py) => {
        if (r > 0.82 && wave > 0.25) return 1;
        return bayer(px, py, clamp(7.5 - wave * 3.0 + r * 2.5, 1, 14));
      }, 5 + i);
      // Lower foreground flaps
      const lyTip = cy + 8 + flapLen + wave * 6.4;
      tube([[x, cy + 6], [x - 2, lyTip]], (r) => 5.6 - r * 1.5, (r, nx, ny, px, py) => {
        if (r > 0.84 && wave > 0.2) return 1;
        return bayer(px, py, clamp(8.5 - wave * 3.2 + r * 2.0, 1, 14.5));
      }, 15 + i);
    }

    // 3: Segmented flat central red-orange body translated to crisp woodcut rings
    const bx0 = Math.round(X(14)), bx1 = Math.round(X(48));
    for (let x = bx0; x <= bx1; x++) {
      const u = (x - bx0) / (bx1 - bx0);
      const halfH = Math.max(4.5, 14.2 * Math.sin(Math.pow(u, 0.7) * Math.PI * 0.82 + 0.2));
      const isSeam = ((x - bx0) % 8 === 0) && u > 0.08 && u < 0.86;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = dy / halfH;
        const y = Math.round(cy + dy);
        let col;
        if (isSeam) col = 2;
        else if (v < -0.58) col = 1; // crisp dorsal specular highlight band
        else if (v > 0.56) col = bayer(x, y, 13.5);
        else col = bayer(x, y, clamp(6.0 + v * 6.2, 0.5, 13));
        setPx(x, y, col, 30);
      }
    }
    // Glossy center ridge glint dots
    for (let x = Math.round(X(22)); x <= Math.round(X(44)); x += 8) {
      line(x + 2, cy - 5, x + 5, cy - 5, 1.0, 1, 31);
    }

    // 4: Stalked compound eyes on head
    for (const side of [-1, 1]) {
      const ex = X(47 + (side > 0 ? 1 : -1));
      const ey = cy + side * 15.8;
      tube([[X(46), cy + side * 6], [ex, ey]], () => 2.7, (u, nx, ny, x, y) => bayer(x, y, 11), 32);
      ell(ex, ey, 5.0, 4.8, (nx, ny, x, y) => {
        if (nx < -0.2 && ny < -0.2) return 1;
        return bayer(x, y, (x + y) % 2 === 0 ? 14 : 11); // compound facet texture!
      }, 201);
      setPx(ex - 2, ey - 2, 1, 202);
      setPx(ex - 1, ey - 2, 1, 202);
    }

    // 5: Two curved segmented grasping frontal appendages with inner spines
    for (const side of [-1, 1]) {
      const flex = Math.sin(ph + side * 0.4) * 2.8;
      const pts = [
        [X(48), cy + side * 4.5],
        [X(54), cy + side * 7.2 + flex * 0.4],
        [X(59), cy + side * 4.2 + flex * 0.9],
        [X(61), cy + side * 10.8 + flex * 1.2]
      ];
      tube(pts, (u) => 4.0 - u * 1.5, (u, nx, ny, x, y) => {
        if (Math.floor(u * 8) % 2 === 0 && u > 0.15 && Math.abs(ny) < 0.7) return 2;
        return ny < -0.3 ? 1 : bayer(x, y, 6.5);
      }, 36 + (side > 0 ? 1 : 0));
      // Grasping spines along underside
      for (let k = 0; k < 3; k++) {
        const sx = X(53.5 + k * 2.8);
        const sy = cy + side * (7.2 + k * 0.4) + flex * (0.4 + k * 0.25);
        line(sx, sy, sx - 1, sy + side * 5.2, 0.95, 1, 35);
      }
    }

    flush();
    return canvas;
  };
})();
return anomalocaris_mono;
},
function(){
const dimetrodon_mono = (() => {
  // ディメトロドン 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function drawLeg(sx, sy, stepX, liftY, dark, lid) {
    const fx = sx + stepX, fy = 120 - liftY;
    tube([[sx, sy], [sx + stepX * 0.5, sy + 10 - liftY * 0.5], [fx, fy]], (u) => 6.6 - u * 1.4, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 10.5 + ny * 3);
      if (ny < -0.45) return 1;
      return bayer(x, y, clamp(4.8 + ny * 5.0 + nx * 2.5, 0.5, 13));
    }, lid);
    ell(fx + 4, fy + 2.5, 6.2, 3.2, (nx, ny, x, y) => bayer(x, y, dark ? 11 : (ny > 0.2 ? 9 : 3)), lid);
    line(fx + 8, fy + 3, fx + 12.5, fy + 3.8, 1.0, 1, lid);
    line(fx + 6, fy + 4.5, fx + 10, fy + 5.5, 0.9, 1, lid);
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const tilt = Math.sin(ph) * 4.5;
    const walk = Math.sin(ph);
    const bob = Math.abs(Math.sin(ph)) * 2.2;
    ink.fill(0); part.fill(0);

    const K = 2.02, OX = 10, OY = 14;
    const X = (v) => OX + v * K;
    const BY = OY + 42 * K - bob;

    // 1: Back alternating legs
    drawLeg(X(25), BY + 6, -walk * 6.5, Math.max(0, -walk) * 4.4, true, 1);
    drawLeg(X(43), BY + 4, walk * 6.5, Math.max(0, walk) * 4.4, true, 1);

    // 2: Huge dramatic deep-red & ochre semicircular dorsal sail with tilting bony spines
    const sx0 = Math.round(X(18)), sx1 = Math.round(X(46));
    for (let x = sx0; x <= sx1; x++) {
      const u = (x - sx0) / (sx1 - sx0);
      const h = Math.sin(Math.pow(u, 0.92) * Math.PI) * 53.0;
      const ribU = u * 9.0;
      const ribFrac = Math.abs(ribU - Math.round(ribU));
      const scallop = (1 - ribFrac * ribFrac * 2) * 2.6;
      const topY = Math.round(BY - 4 - h - scallop);
      const baseY = Math.round(BY - 2);
      const onRib = ribFrac < 0.14 && u > 0.04 && u < 0.96;
      for (let y = topY; y <= baseY; y++) {
        const v = (baseY - y) / Math.max(1, baseY - topY);
        const shiftX = Math.round(tilt * v);
        const px = x + shiftX;
        let col;
        if (onRib) {
          col = ribU > Math.round(ribU) ? (v > 0.35 ? 1 : bayer(px, y, 6)) : 2;
        } else if (v > 0.87) {
          col = 1; // sunlit ochre rim highlight
        } else if (v > 0.68) {
          col = bayer(px, y, 3.0); // light ochre band
        } else if (v > 0.44) {
          const alt = Math.floor(ribU) % 2 === 0;
          col = bayer(px, y, alt ? 9.5 : 5.5); // crisp alternating sail ribs
        } else if (v > 0.18) {
          col = bayer(px, y, 11.5);
        } else {
          col = bayer(px, y, 14.0);
        }
        setPx(px, y, col, 2);
      }
    }

    // 3: Long tapering tail dragging gently left
    tube([
      [X(21), BY + 2],
      [X(13), BY + 8 + Math.sin(ph - 0.8) * 2.8],
      [X(5), BY + 12 + Math.sin(ph - 1.5) * 4.4]
    ], (u) => 8.6 * (1 - u * 0.76) + 1.0, (u, nx, ny, x, y) => {
      if (ny > 0.55) return 1;
      if (ny < -0.5) return 1;
      const band = Math.floor(x * 0.45) % 4 === 0 && ny < 0.05;
      return bayer(x, y, clamp(3.8 + ny * 5.0 + (band ? 4.5 : 0), 0.5, 13));
    }, 3);

    // 4: Squat muscular sandy-brown torso
    tube([[X(21), BY + 2], [X(31), BY], [X(42), BY + 1], [X(49), BY - 1]], (u) => {
      if (u < 0.25) return 10.6 + u * 8.0;
      if (u < 0.75) return 12.6;
      return 12.6 - (u - 0.75) * 12.0;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.52) return bayer(x, y, 1.0); // clean pale cream belly
      if (ny < -0.58) return 1;
      const stripe = Math.floor(x * 0.42) % 5 === 0 && ny < 0.12;
      return bayer(x, y, clamp(4.2 + ny * 5.5 + (stripe ? 4.8 : 0), 0.5, 13));
    }, 4);
    line(X(20), BY - 7.5, X(44), BY - 7.5, 1.3, 2, 4);

    // 5: Foreground alternating walking legs
    drawLeg(X(23), BY + 6, walk * 7.0, Math.max(0, walk) * 4.8, false, 5);
    drawLeg(X(41), BY + 4, -walk * 7.0, Math.max(0, -walk) * 4.8, false, 6);

    // 6: Heavy iconic head & protruding sharp fangs
    const hx = X(48), hy = BY - 4;
    tube([[hx - 2, hy], [hx + 12, hy + 1], [hx + 24, hy + 5]], (u) => 8.9 - u * 2.8, (u, nx, ny, x, y) => {
      if (ny < -0.52) return 1;
      if (ny > 0.5) return bayer(x, y, 10.0);
      return bayer(x, y, clamp(4.2 + ny * 4.5, 0.5, 12));
    }, 7);
    // Mouth line & sharp protruding dimetrodon fangs!
    line(hx + 6, hy + 7.6, hx + 26, hy + 8.4, 1.0, 2, 201);
    for (let k = 0; k < 4; k++) {
      const fx = hx + 11 + k * 3.8;
      line(fx, hy + 8.0, fx, hy + (k === 1 ? 12.0 : 10.8), 1.0, 1, 202);
    }
    // Nostril & fierce amber-style eye
    ell(hx + 24, hy + 4, 1.5, 1.1, () => 2, 201);
    line(hx + 3, hy - 4.2, hx + 8.5, hy - 4.0, 1.1, 2, 201);
    ell(hx + 5.5, hy - 2.0, 3.0, 2.3, () => 2, 202);
    ell(hx + 5.5, hy - 2.0, 1.8, 1.4, () => 1, 203);
    line(hx + 5.8, hy - 3.3, hx + 5.8, hy - 0.8, 0.65, 2, 204);

    flush();
    return canvas;
  };
})();
return dimetrodon_mono;
},
function(){
const dodo_bird_mono = (() => {
  // ドードー 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 56;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const headShift = Math.sin(ph) * 4.5;
    const flap = Math.sin(ph * 2) * 6.4;
    const bob = Math.sin(ph * 2) * 1.3;
    ink.fill(0); part.fill(0);

    const K = 2.15, OX = 6, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const cx = X(31), cy = Y(38) + bob;

    // 1: Sturdy legs & webbed/clawed feet
    for (let i = 0; i < 2; i++) {
      const lx = X(i === 0 ? 28 : 34);
      const dark = i === 0;
      tube([[lx, Y(49)], [lx + 1, Y(57)]], () => 3.2, (u, nx, ny, x, y) => {
        return bayer(x, y, dark ? 11.5 : (nx < -0.2 ? 3.5 : 7.5));
      }, 1 + i);
      ell(lx + 4.5, Y(57.2), 9.0, 3.2, (nx, ny, x, y) => bayer(x, y, ny > 0.25 ? 11 : (dark ? 9 : 4.5)), 1 + i);
    }

    // 2: Fluffy pure-white curly tail tuft
    const tailSway = Math.sin(ph) * 2.5;
    ell(X(14), Y(31) + bob + tailSway, 11.8, 9.0, (nx, ny, x, y) => bayer(x, y, ny > 0.55 ? 3.5 : 0), 3);
    ell(X(12), Y(27) + bob + tailSway, 7.8, 6.8, (nx, ny, x, y) => bayer(x, y, ny > 0.5 ? 2.5 : 0), 3);
    ell(X(16), Y(26) + bob + tailSway, 6.8, 6.0, () => 1, 3);
    line(X(11.5), Y(29.5) + bob + tailSway, X(14.5), Y(27.5) + bob + tailSway, 0.85, 2, 3);
    line(X(14.5), Y(29.5) + bob + tailSway, X(17), Y(28) + bob + tailSway, 0.85, 2, 3);

    // 3: Plump round blue-gray body with soft engraved plumage arcs
    ell(cx, cy, 33.4, 29.0, (nx, ny, x, y) => {
      if (ny > 0.4 && nx > -0.28) return bayer(x, y, ny > 0.78 ? 4.0 : 0.8); // plump pale belly
      const light = -nx * 0.35 - ny * 0.72;
      if (light > 0.62) return 1;
      const tuft = (((x + (y >> 2) * 3) % 10 === 0) && (y % 6 === 0) && ny > -0.15) ? 3.8 : 0;
      return bayer(x, y, clamp(6.0 - light * 6.5 + tuft, 0.5, 14));
    }, 4);

    // 4: Curved neck rising to round dodo head
    const hx = X(40) + headShift, hy = Y(20) + Math.abs(headShift) * 0.4;
    tube([[X(36), Y(32) + bob], [X(38) + headShift * 0.5, Y(26)], [hx, hy + 4]], (u) => 13.8 - u * 2.6, (u, nx, ny, x, y) => {
      if (nx < -0.4) return 1;
      return bayer(x, y, clamp(4.8 + nx * 6.5, 0.5, 13));
    }, 5);

    // 5: Round head with bare pale face patch
    ell(hx, hy, 16.4, 14.6, (nx, ny, x, y) => {
      if (nx > 0.25 && ny > -0.28 && ny < 0.48) return bayer(x, y, 0.8); // pale bare cheek mask
      if (ny < -0.55) return 1;
      return bayer(x, y, clamp(5.0 + ny * 6.0 - nx * 1.5, 0.5, 13));
    }, 6);

    // 6: Huge iconic hooked golden-yellow beak (clean bright paper with bold dark hooked tip!)
    tube([[hx + 10, hy - 2], [hx + 27, hy + 0.5], [hx + 33.5, hy + 9.0]], (u) => {
      if (u < 0.55) return 7.8 + Math.sin(u * Math.PI) * 2.5;
      return 7.4 - (u - 0.55) * 9.8;
    }, (u, nx, ny, x, y) => {
      if (u > 0.72) return bayer(x, y, 13.5); // dark hooked beak tip
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.42 ? 6.5 : 1.8);
    }, 7);
    line(hx + 11, hy + 4.8, hx + 28, hy + 5.0, 1.0, 2, 201);
    ell(hx + 18, hy - 1.2, 1.8, 1.2, () => 2, 201);

    // Friendly round eye with crisp white glint
    ell(hx + 5.4, hy - 2.6, 3.8, 3.8, () => 2, 202);
    ell(hx + 4.2, hy - 3.8, 1.3, 1.3, () => 1, 203);

    // 7: Cute stubby flapping wing with scalloped feather creases
    const wx = X(27), wy = Y(37) + bob - flap * 0.8;
    ell(wx, wy, 15.8, 9.8, (nx, ny, x, y) => {
      if (ny < -0.45) return 1;
      if (ny > 0.65) return bayer(x, y, 12);
      const ridge = (Math.floor((x - wx) / 6) % 2 === 0 && ny > 0.15) ? 3 : 0;
      return bayer(x, y, clamp(5.8 + ny * 4.5 + ridge, 1, 13));
    }, 8);
    for (let k = -2; k <= 2; k++) {
      line(wx + k * 5.2, wy + 2, wx + k * 5.8 - 2, wy + 7.5, 0.9, 2, 8);
    }

    flush();
    return canvas;
  };
})();
return dodo_bird_mono;
},
function(){
const pachycephalosaurus_mono = (() => {
  // パキケファロサウルス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 68;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function drawLeg(hx, hy, kx, ky, fx, fy, dark, lid) {
    tube([[hx, hy], [kx, ky]], (u) => 10.2 - u * 3.4, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 11.5 + ny * 2.5);
      if (ny < -0.45) return 1;
      return bayer(x, y, clamp(6.0 + ny * 5.8, 1, 13.5));
    }, lid);
    tube([[kx, ky], [fx, fy]], (u) => 5.4 - u * 1.2, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 12.0 + nx * 2.0);
      if (nx < -0.4) return 1;
      return bayer(x, y, clamp(6.5 + nx * 5.0, 1, 13.5));
    }, lid);
    ell(fx + 4.5, fy + 2, 8.2, 3.8, (nx, ny, x, y) => bayer(x, y, ny > 0.25 ? 11 : (dark ? 11 : 4.5)), lid);
    line(fx + 10, fy + 2.5, fx + 14.5, fy + 3.2, 1.0, 1, lid);
    line(fx + 8, fy + 4.0, fx + 12, fy + 5.0, 0.9, 1, lid);
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const lunge = Math.max(0, Math.sin(ph)) * 8.0;
    const lean = Math.sin(ph) * 2.6;
    ink.fill(0); part.fill(0);

    const K = 2.12, OX = 5, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Back leg & tiny arm
    drawLeg(X(30), Y(38), X(26), Y(47), X(29), Y(55), true, 1);
    tube([[X(41) + lean, Y(38)], [X(45) + lean, Y(42)]], () => 3.2, (u, nx, ny, x, y) => bayer(x, y, 13), 1);

    // 2: Stiff counterbalancing tail extending left
    tube([
      [X(28), Y(35) - lean * 0.3],
      [X(18), Y(34) - lean * 0.8],
      [X(6), Y(33) - lean * 1.8]
    ], (u) => 10.2 * (1 - u * 0.72) + 1.0, (u, nx, ny, x, y) => {
      if (ny > 0.52) return bayer(x, y, 1.5);
      if (ny < -0.52) return Math.floor(x * 0.45) % 4 === 0 ? 2 : 1;
      return bayer(x, y, clamp(6.5 + ny * 5.0, 1, 13));
    }, 2);

    // 3: Horizontal ramming torso & forward-thrust neck
    tube([
      [X(27), Y(35)],
      [X(35), Y(34) + lean * 0.2],
      [X(43) + lunge * 0.5, Y(32) + lean * 0.8],
      [X(49) + lunge * 0.9, Y(29) + lean * 1.1]
    ], (u) => {
      if (u < 0.35) return 13.6 + u * 3.4;
      if (u < 0.7) return 14.4 - (u - 0.35) * 8.5;
      return 10.8 - (u - 0.7) * 6.8;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.5) return bayer(x, y, ny > 0.78 ? 5.0 : 1.0);
      if (ny < -0.55) return Math.floor(x * 0.45) % 4 === 0 ? 2 : 1;
      const band = ((Math.floor(x * 0.5) % 5 === 0) && ny < 0.15) ? 3.5 : 0;
      return bayer(x, y, clamp(6.5 + ny * 5.0 + band, 1, 13.5));
    }, 3);

    // 4: Foreground powerful hind leg
    drawLeg(X(32), Y(38), X(29), Y(47), X(34), Y(56), false, 4);

    // 5: Foreground tucked arm
    tube([[X(41) + lean * 0.5, Y(36)], [X(44) + lean * 0.5, Y(41)], [X(46) + lean * 0.5, Y(42)]], (u) => 3.8 - u * 0.6, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 3.5 : 9), 5);
    line(X(46) + lean * 0.5, Y(42), X(48) + lean * 0.5, Y(44), 1.0, 1, 5);

    // 6: Head tilted low for ramming + huge gleaming ivory helmet dome!
    const hx = X(49) + lunge, hy = Y(29) + lean * 1.1;
    // Lower face / beak snout
    tube([[hx - 2, hy + 3], [hx + 16, hy + 7.4]], (u) => 8.5 - u * 3.0, (u, nx, ny, x, y) => {
      return ny > 0.45 ? bayer(x, y, 10) : bayer(x, y, ny < -0.15 ? 4.5 : 6.8);
    }, 6);
    line(hx + 6, hy + 8.6, hx + 19, hy + 9.0, 0.95, 2, 201);
    // Huge thick rounded IVORY DOME (brilliant clean white with delicate bottom curve stipple)
    ell(hx + 1, hy - 6.4, 13.6, 11.0, (nx, ny, x, y) => {
      const l = -nx * 0.25 - ny * 0.85;
      if (l > 0.28) return 1;
      if (l > -0.25) return bayer(x, y, 1.8);
      return bayer(x, y, 5.2);
    }, 7);
    // Bony rim knobs ringing the back edge of the dome
    for (let k = 0; k < 4; k++) {
      const a = 2.6 - k * 0.48;
      ell(hx + 1 + Math.cos(a) * 12.6, hy - 4.0 + Math.sin(a) * 6.0, 2.3, 2.0, (nx, ny, x, y) => bayer(x, y, ny > 0 ? 8 : 1), 8);
    }
    // Crisp dark base line separating dome from brow
    line(hx - 4, hy + 1.2, hx + 9, hy + 1.2, 0.9, 2, 201);
    // Bright alert eye under dome
    ell(hx + 5.5, hy + 4.2, 2.8, 2.5, () => 2, 202);
    setPx(hx + 4.5, hy + 3.2, 1, 203);

    flush();
    return canvas;
  };
})();
return pachycephalosaurus_mono;
},
function(){
const therizinosaurus_mono = (() => {
  // テリジノサウルス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bayer(x, y, dens) { return B4[y & 3][x & 3] < dens ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
  }

  function tube(pts, rFn, colFn, lid) {
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t);
      const ri = Math.ceil(r);
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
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
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }

  function drawScytheClaws(hx, hy, lift, dark, baseLid) {
    for (let k = 0; k < 3; k++) {
      const a = -0.55 + k * 0.48 - lift * 0.14;
      const len = (14.5 - k * 1.1) * 2.15;
      const mx = hx + Math.cos(a) * len * 0.55;
      const my = hy + Math.sin(a) * len * 0.55 - 2.5;
      const ex = hx + Math.cos(a + 0.28) * len;
      const ey = hy + Math.sin(a + 0.28) * len + 3.8;
      // Clean gleaming white curved scythe claws separated by bold part ink seams!
      tube([[hx, hy + k * 2.4], [mx, my], [ex, ey]], (u) => 2.5 * (1 - u * 0.72) + 0.6, (u, nx, ny, x, y) => {
        if (dark) return bayer(x, y, ny > 0.25 ? 4.5 : 1.0);
        return ny > 0.4 ? bayer(x, y, 4.0) : 1;
      }, baseLid + k);
    }
  }

  function flush() {
    out.set(ink);
    d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (ink[i] !== 0) {
          d1[i] = 1;
          const p = part[i];
          if (p > 0 && p < 200) {
            if (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p) {
              out[i] = 2;
            }
          }
        } else {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
              ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
            out[i] = 2;
            d1[i] = 2;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (out[i] !== 0) continue;
        if (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2) out[i] = 2;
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
    const neckSway = Math.sin(ph) * 6.0;
    const armL = Math.max(0, Math.sin(ph)) * 1.8;
    const armR = Math.max(0, Math.sin(ph + Math.PI)) * 1.8;
    ink.fill(0); part.fill(0);

    const K = 2.15, OX = 8, OY = 4;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Back arm & 3 scythe claws
    const baX = X(43), baY = Y(33 - armR * 3.5);
    tube([[X(36), Y(32)], [baX, baY]], (u) => 4.5 - u * 0.8, (u, nx, ny, x, y) => bayer(x, y, 11.5), 1);
    drawScytheClaws(baX + 2, baY, armR, true, 2);

    // 2: Back sturdy feathered leg
    tube([[X(28), Y(43)], [X(27), Y(50)], [X(29), Y(57)]], (u) => 8.2 - u * 3.0, (u, nx, ny, x, y) => {
      return bayer(x, y, u > 0.65 ? 10 : 13);
    }, 6);
    ell(X(31), Y(58), 7.8, 3.2, (nx, ny, x, y) => bayer(x, y, 11.5), 6);

    // 3: Fluffy feathered tail fan pointing left
    tube([[X(24), Y(41)], [X(15), Y(44)], [X(9), Y(46)]], (u) => 10.8 * (1 - u * 0.55) + 1.6, (u, nx, ny, x, y) => {
      if (u > 0.55) return bayer(x, y, ny < 0 ? 1.5 : 5.5);
      const fluff = ((x + y) % 5 === 0) ? 3 : 0;
      return bayer(x, y, clamp(7.2 + ny * 4.5 + fluff, 1, 13.5));
    }, 7);
    line(X(11), Y(43), X(7), Y(41), 1.6, 1, 7);
    line(X(9), Y(45), X(5.5), Y(45), 1.5, 1, 7);

    // 4: Large fluffy pear-shaped upright belly body
    ell(X(30), Y(39), 22.6, 24.0, (nx, ny, x, y) => {
      if (nx > 0.14 && ny > -0.35) return bayer(x, y, ny > 0.55 ? 4.5 : 0.8); // fluffy cream belly
      const fluff = ((x + (y >> 1) * 2) % 7 === 0 && ny > -0.3) ? 3.5 : 0;
      if (ny < -0.52) return 1;
      return bayer(x, y, clamp(7.2 + ny * 5.8 + fluff, 0.5, 14));
    }, 8);

    // 5: Long graceful upright feathered neck
    const hx = X(39) + neckSway, hy = Y(13);
    tube([
      [X(33), Y(30)],
      [X(35) + neckSway * 0.4, Y(21)],
      [hx, hy + 4]
    ], (u) => 9.0 - u * 2.5, (u, nx, ny, x, y) => {
      if (nx > 0.28) return bayer(x, y, nx > 0.65 ? 3.8 : 0.8);
      return nx < -0.45 ? 1 : bayer(x, y, 7.2);
    }, 9);

    // 6: Small feathered head with crest & beak
    ell(hx + 2, hy, 9.4, 7.8, (nx, ny, x, y) => {
      if (ny < -0.4) return 1;
      return bayer(x, y, ny > 0.35 ? 1.5 : 6.5);
    }, 10);
    // Feathered crest behind skull
    line(hx - 6, hy - 3, hx - 12, hy - 7, 1.8, 2, 10);
    line(hx - 4, hy - 5, hx - 9, hy - 10, 1.6, 1, 10);
    // Slender beak
    tube([[hx + 8, hy], [hx + 17, hy + 3.2]], (u) => 3.8 - u * 1.9, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 1.5 : 6.0), 11);
    ell(hx + 4.8, hy - 1.2, 2.4, 2.2, () => 2, 201);
    setPx(hx + 4.0, hy - 2.0, 1, 202);

    // 7: Foreground sturdy leg
    tube([[X(31), Y(43)], [X(31), Y(50)], [X(34), Y(57)]], (u) => 8.8 - u * 3.2, (u, nx, ny, x, y) => {
      return bayer(x, y, u > 0.65 ? (nx < 0 ? 4 : 9) : (nx < -0.35 ? 1 : 8.5));
    }, 12);
    ell(X(36), Y(58), 8.2, 3.4, (nx, ny, x, y) => bayer(x, y, ny > 0.25 ? 10 : 3.5), 12);

    // 8: Foreground arm holding 3 gigantic gleaming white scythe claws!
    const faX = X(41), faY = Y(36 - armL * 3.8);
    tube([[X(32), Y(34)], [X(37), Y(36 - armL * 2)], [faX, faY]], (u) => 6.0 - u * 1.3, (u, nx, ny, x, y) => {
      return ny < -0.25 ? 1 : bayer(x, y, 7.5);
    }, 13);
    drawScytheClaws(faX + 2, faY, armL, false, 15);

    flush();
    return canvas;
  };
})();
return therizinosaurus_mono;
}
]);
