window.pixelBatch("3801-hi",[
function(){
const spinosaurus_hi = (() => {
  // スピノサウルス 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // Staggered reptile scale bevel value -1..1
  const scaleTex = (u, v, sx, sy) => {
    const gx = u * sx, gy = v * sy;
    const row = Math.floor(gy);
    const fx = gx + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5;
    const cy = gy - row - 0.5;
    const d = Math.hypot(cx * 1.15, cy * 1.0);
    if (d > 0.52) return -0.18;
    return 0.14 - (cx * 0.14 + cy * 0.24) - d * 0.12;
  };

  // Rich olive-brown reptile, tan belly, vivid orange-amber sail
  const INK = hex("#1b131d");
  const rBody = ramp(["#1e291b", "#2a3823", "#3a4d30", "#4d643d", "#637b47", "#7d9355", "#9aaf68", "#b9cb82"], 10);
  const rBodyD = ramp(["#172015", "#222e1d", "#2e3d26", "#3d4e31", "#4e613b", "#617545"], 8);
  const rBand = ramp(["#182016", "#232d1d", "#313b25", "#424e30", "#54623b"], 7);
  const rBelly = ramp(["#564331", "#735a40", "#967a54", "#b89b6e", "#d4ba8b", "#e8d3ab", "#f3e5c5"], 9);
  const rSail = ramp(["#4e1d12", "#742815", "#9e3817", "#c94f1c", "#e66f24", "#f89432", "#ffbb4d", "#ffd876", "#ffeca8"], 11);
  const rSpine = ramp(["#2c1b15", "#46281c", "#663a24", "#8a4d2c", "#ad6538"], 7);
  const rMouth = ramp(["#4e141c", "#7a202c", "#a8303d", "#ce4a54", "#e47272"], 6);
  const rIvory = ramp(["#887e6c", "#b8ae96", "#ddd4be", "#f2ecdc", "#fffdf4"], 6);
  const rEye = ramp(["#7a3608", "#c46810", "#f0a420", "#ffd44c", "#fff49c"], 6);

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, zSpan, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const cx = a[0] + dx * u, cy = a[1] + dy * u;
          const ex = px - cx, ey = py - cy;
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const side = (ex * -dy + ey * dx) / L / (r || 1);
          const nx = ex / (r || 1), ny = ey / (r || 1);
          const z = zBase + tt * zSpan * 0.05 + nz * r * 0.9;
          const c = colFn(tt, side, nx, ny, nz, x, y);
          if (c) put(x, y, z, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function skinShade(tt, nx, ny, nz, x, y, dark, bellyOn) {
    const sc = scaleTex(x * 0.16, y * 0.18, 1.8, 1.8);
    const L = clamp(0.46 - nx * 0.24 - ny * 0.42 + nz * 0.26 + sc * 0.55, 0, 1);
    if (bellyOn && ny > 0.36 && tt > 0.10 && tt < 0.88) {
      const scute = Math.sin(x * 0.85) * 0.06;
      const bL = clamp(0.56 - ny * 0.34 + nz * 0.25 + scute, 0, 1);
      if (ny < 0.46 && (BY[(y & 3) * 4 + (x & 3)] < 7)) {
        return pick(dark ? rBodyD : rBody, L * 0.85, x, y);
      }
      return pick(rBelly, dark ? bL * 0.72 : bL, x, y);
    }
    const bandWave = Math.sin(x * 0.22 + y * 0.07 + Math.sin(y * 0.18) * 1.1);
    if (bandWave > 0.56 && ny < 0.22) {
      return pick(rBand, clamp(L * 0.88, 0, 1), x, y);
    }
    return pick(dark ? rBodyD : rBody, L, x, y);
  }

  function drawClaw(x0, y0, x1, y1, r0, zBase, part) {
    tube([[x0, y0], [(x0 + x1) * 0.5 + (y1 - y0) * 0.18, (y0 + y1) * 0.5 - 1.5], [x1, y1]],
      t => r0 * (1 - t * 0.84) + 0.45, zBase, 0, part,
      (t, s, nx, ny, nz, x, y) => pick(rIvory, clamp(0.35 + t * 0.32 - ny * 0.35 + nz * 0.25, 0, 1), x, y, 0.5));
  }

  function drawLeg(hx, hy, kx, ky, ax, ay, fx, fy, zBase, partBase, dark) {
    tube([[hx, hy], [kx, ky]], t => 10.6 - t * 3.8, zBase, 0, partBase,
      (t, s, nx, ny, nz, x, y) => {
        const sc = scaleTex(x * 0.16, y * 0.16, 1.8, 1.8);
        const L = clamp(0.45 - nx * 0.22 - ny * 0.42 + nz * 0.28 + sc * 0.55, 0, 1);
        return pick(dark ? rBodyD : rBody, L, x, y);
      });
    tube([[kx, ky], [ax, ay]], t => 6.4 - t * 2.0, zBase - 0.1, 0, partBase,
      (t, s, nx, ny, nz, x, y) => {
        const sc = scaleTex(x * 0.18, y * 0.18, 2.0, 2.0);
        const L = clamp(0.42 - nx * 0.28 - ny * 0.34 + nz * 0.28 + sc * 0.5, 0, 1);
        return pick(dark ? rBodyD : rBody, L, x, y);
      });
    tube([[ax, ay], [fx, fy]], t => 4.2 - t * 0.8, zBase + 0.1, 0, partBase,
      (t, s, nx, ny, nz, x, y) => pick(dark ? rBodyD : rBody, clamp(0.42 - ny * 0.38 + nz * 0.25, 0, 1), x, y));
    // Sculpted 3-toed foot + curved ivory claws
    ell(fx + 5, fy + 2, 9.2, 4.4, zBase + 0.4, partBase,
      (nx, ny, nz, x, y) => pick(dark ? rBodyD : rBody, clamp(0.42 - ny * 0.45 + nz * 0.22, 0, 1), x, y));
    drawClaw(fx + 10, fy + 1, fx + 17, fy + 4, 2.0, zBase + 2, partBase + 4);
    drawClaw(fx + 8, fy + 3, fx + 15, fy + 6, 1.9, zBase + 3, partBase + 4);
    drawClaw(fx + 3, fy + 4, fx + 9, fy + 7, 1.8, zBase + 2, partBase + 4);
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          // Selective tinted 1px outer silhouette
          let nz = -1e9, nc = 0, dx = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dx = -1; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dx = 1; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dx = 0; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dx = 0; dy = 1; }
          if (nc) {
            const topLit = dy > 0 || (dx > 0 && y < 78);
            out[i] = mix(nc, INK, topLit ? 0.62 : 0.80);
          }
          continue;
        }
        // Subtle colored ambient occlusion / internal seam crease between distinct parts
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        const nbrs = [i - 1, i + 1, i - S, i + S];
        for (let k = 0; k < 4; k++) {
          const j = nbrs[k];
          if (pBuf[j] && pBuf[j] !== p && zBuf[j] > z + 2.2) ao += 0.17;
        }
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.55, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tailW = Math.sin(ph) * 6.8;
    const jawOpen = Math.max(0, Math.sin(ph - 0.6)) * 6.4;
    const bob = Math.sin(ph * 2) * 1.3;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far hind leg & far forearm
    drawLeg(69, 92 + bob, 61, 108 + bob, 65, 118 + bob * 0.5, 66, 126, 4, 2, true);
    tube([[94, 92 + bob], [101, 102 + bob], [106, 107 + bob]], r => 3.5 - r * 0.8, 5, 0, 8,
      (u, s, nx, ny, nz, x, y) => pick(rBodyD, clamp(0.4 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    drawClaw(106, 107 + bob, 111, 112 + bob, 1.3, 6, 9);
    drawClaw(107, 106 + bob, 112, 108 + bob, 1.2, 6, 9);

    // 2. Massive vivid orange-brown dorsal sail with fibrous neural spines & glowing rim!
    const sailLeft = 40, sailRight = 97;
    for (let x = sailLeft; x <= sailRight; x++) {
      const u = (x - sailLeft) / (sailRight - sailLeft);
      const waveShape = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const spineFreq = (x - sailLeft) / 5.4;
      const spineDist = Math.abs(spineFreq - Math.round(spineFreq));
      const bump = Math.max(0, 1 - spineDist * 2.3) * 1.6;
      const topY = Math.round(79 + bob - waveShape * 47 - (u > 0.35 && u < 0.72 ? 2.5 : 0) - bump);
      const botY = Math.round(84 + bob + Math.sin(u * Math.PI) * 5);
      for (let y = topY; y <= botY; y++) {
        const v = (botY - y) / Math.max(1, botY - topY);
        const rimGlow = Math.pow(v, 2.2) * 0.42;
        const spineIdx = spineFreq - Math.round(spineFreq);
        const isSpine = Math.abs(spineIdx) < 0.16 && v < 0.96;
        const isSpineSide = Math.abs(spineIdx) < 0.26 && v < 0.94;
        const z = 14 + (isSpine ? 2.2 : Math.sin(v * Math.PI) * 1.2) - Math.abs(u - 0.5) * 1.2;
        let c;
        if (isSpine) {
          const spL = clamp(0.28 + v * 0.46 + (spineIdx < 0 ? 0.16 : -0.14), 0, 1);
          c = pick(rSpine, spL, x, y, 0.6);
        } else {
          // Fibrous membrane striation + dark diagonal bands matching 16bit
          const band = Math.sin(x * 0.18 + y * 0.08 + u * 2.2);
          const fiber = hash2(x, (y >> 1)) * 0.06;
          let sL = 0.20 + v * 0.56 + rimGlow + fiber;
          if (band > 0.45 && v > 0.16 && v < 0.80) sL -= 0.26;
          if (isSpineSide) sL -= 0.14;
          if (v > 0.87) sL = Math.max(sL, 0.88);
          if (v < 0.18) sL *= 0.65;
          c = pick(rSail, clamp(sL, 0, 1), x, y, 0.9);
        }
        put(x, y, z, 20, c);
      }
    }

    // 3. Long undulating crocodilian tail tapering smoothly to the left edge
    const tailPts = [
      [58, 86 + bob],
      [42, 85 + bob + tailW * 0.30],
      [27, 83 + bob + tailW * 0.65],
      [14, 80 + bob + tailW * 1.05]
    ];
    tube(tailPts, t => 11.4 * Math.pow(1 - t * 0.78, 1.05) + 1.4, 22, -4, 30,
      (t, s, nx, ny, nz, x, y) => {
        if (ny > 0.46) return pick(rBelly, clamp(0.55 - ny * 0.30 + nz * 0.22, 0, 1), x, y);
        return skinShade(t, nx, ny, nz, x, y, false, false);
      });
    // Dorsal crest ridge continuing onto tail base
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const sx = Math.round(45 - u * 26);
      const sy = Math.round(74 + bob + tailW * (u * 0.48) + u * 2);
      tube([[sx, sy + 3], [sx - 1, sy - 2 + u * 1.5]], r => 2.2 - r * 1.3, 21, 0, 31,
        (r, s, nx, ny, nz, x, y) => pick(rSail, clamp(0.32 + r * 0.35 - ny * 0.2, 0, 1), x, y));
    }

    // 4. Muscular torso & curving neck
    const bodyPts = [
      [55, 86 + bob],
      [73, 86 + bob],
      [88, 83 + bob],
      [99, 73 + bob],
      [106, 63 + bob]
    ];
    tube(bodyPts, t => {
      if (t < 0.32) return 14.0 + t * 13;
      if (t < 0.62) return 17.6 - (t - 0.32) * 18;
      return 12.2 - (t - 0.62) * 8.2;
    }, 24, 6, 40, (t, s, nx, ny, nz, x, y) => skinShade(t, nx, ny, nz, x, y, false, true));

    // Neck dorsal ridge spines
    for (let i = 0; i < 4; i++) {
      const nx0 = 96 + i * 3.5, ny0 = 70 - i * 4.5 + bob;
      tube([[nx0 - 1, ny0 + 2], [nx0 - 4, ny0 - 4]], r => 2.1 - r * 1.2, 23, 0, 41,
        (r, s, nx, ny, nz, x, y) => pick(rSail, clamp(0.35 + r * 0.42, 0, 1), x, y));
    }

    // 5. Foreground muscular hind leg with thigh crease & claws
    drawLeg(73, 91 + bob, 66, 108 + bob, 72, 118 + bob * 0.5, 76, 128, 36, 50, false);

    // 6. Foreground armored arm with 3 sharp scythe claws
    tube([[94, 88 + bob], [100, 96 + bob], [104, 102 + bob]], r => 4.4 - r * 1.0, 38, 0, 60,
      (u, s, nx, ny, nz, x, y) => skinShade(u, nx, ny, nz, x, y, false, false));
    drawClaw(104, 101 + bob, 113, 99 + bob, 1.8, 39, 61);
    drawClaw(105, 102 + bob, 114, 104 + bob, 1.8, 40, 61);
    drawClaw(103, 103 + bob, 110, 109 + bob, 1.7, 39, 61);

    // 7. Long iconic crocodile-like skull, notched snout, hinged jaw & sharp teeth!
    const hx = 107, hy = 61 + bob;
    const jDrop = jawOpen;
    // Crimson mouth cavity when jaw opens
    if (jDrop > 0.8) {
      const mPts = [[hx + 4, hy + 4], [hx + 18, hy + 5.5 + jDrop * 0.35], [hx + 30, hy + 6.5 + jDrop * 0.45]];
      tube(mPts, r => 2.2 + jDrop * 0.28 * (1 - r * 0.4), 31, 0, 70,
        (r, s, nx, ny, nz, x, y) => pick(rMouth, clamp(0.28 + nz * 0.45 - ny * 0.15, 0, 1), x, y));
    }
    // Hinged lower jaw
    tube([[hx + 2, hy + 6], [hx + 18, hy + 7.5 + jDrop * 0.55], [hx + 34, hy + 7.2 + jDrop]],
      t => 4.8 - t * 2.3, 33, 2, 71,
      (t, s, nx, ny, nz, x, y) => {
        if (ny > 0.22) return pick(rBelly, clamp(0.55 - ny * 0.35 + nz * 0.2, 0, 1), x, y);
        return skinShade(t, nx, ny, nz, x, y, false, false);
      });
    // Lower conical teeth
    if (jDrop > 0.7) {
      for (let k = 0; k < 6; k++) {
        const tx = hx + 11 + k * 4.1;
        const ty = hy + 5.2 + jDrop * (0.28 + k * 0.11);
        drawClaw(tx, ty + 2, tx + 0.6, ty - 2.6, 1.15, 34, 72);
      }
    }
    // Upper skull + long narrow snout with mid-notch
    tube([[hx - 2, hy], [hx + 10, hy + 0.4], [hx + 24, hy + 2.5], [hx + 36, hy + 2.2]],
      t => {
        if (t < 0.32) return 8.8 - t * 6.5;
        if (t < 0.68) return 6.6 - (t - 0.32) * 5.2;
        return 4.8 - (t - 0.68) * 1.4;
      }, 36, 3, 75,
      (t, s, nx, ny, nz, x, y) => {
        const sc = scaleTex(x * 0.2, y * 0.2, 1.9, 1.9);
        const L = clamp(0.46 - nx * 0.22 - ny * 0.48 + nz * 0.28 + sc * 0.48, 0, 1);
        return pick(rBody, L, x, y);
      });
    // Rosette snout tip bump
    ell(hx + 35, hy + 2.8, 4.6, 3.8, 37, 75,
      (nx, ny, nz, x, y) => pick(rBody, clamp(0.48 - ny * 0.42 + nz * 0.28, 0, 1), x, y));
    // Nostril slit
    ell(hx + 31, hy + 0.8, 1.8, 1.0, 44, 76, () => INK);
    // Iconic small orange brow crest
    tube([[hx + 2, hy - 7], [hx + 7, hy - 9.5], [hx + 11, hy - 5]],
      t => 2.8 * Math.sin(t * Math.PI * 0.85 + 0.2), 38, 0, 77,
      (t, s, nx, ny, nz, x, y) => pick(rSail, clamp(0.48 - ny * 0.35 + nz * 0.2, 0, 1), x, y));
    // Upper conical white teeth overlapping jawline
    for (let k = 0; k < 7; k++) {
      const tx = hx + 9 + k * 4.1;
      const ty = hy + (k === 3 ? 5.2 : 5.8);
      drawClaw(tx, ty - 1, tx + 0.4, ty + (k === 5 ? 4.4 : 3.2), k === 5 ? 1.35 : 1.1, 41, 78);
    }
    // Fierce amber eye + slit pupil + crisp white catchlight
    ell(hx + 4.8, hy - 2.0, 3.2, 2.2, 46, 79, () => INK);
    ell(hx + 4.8, hy - 2.0, 2.4, 1.5, 47, 80,
      (nx, ny, nz, x, y) => pick(rEye, clamp(0.55 - ny * 0.3 + nz * 0.2, 0, 1), x, y, 0.4));
    put(Math.round(hx + 5), Math.round(hy - 2), 49, 80, INK);
    put(Math.round(hx + 5), Math.round(hy - 1), 49, 80, INK);
    put(Math.round(hx + 4), Math.round(hy - 3), 50, 80, rIvory[5]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinosaurus_hi;
},
function(){
const parasaurolophus_hi = (() => {
  // パラサウロロフス 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  const scaleTex = (u, v) => {
    const row = Math.floor(v);
    const fx = u + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = v - row - 0.5;
    const d = Math.hypot(cx, cy);
    return d > 0.5 ? -0.14 : 0.12 - cx * 0.12 - cy * 0.22 - d * 0.1;
  };

  // Bright olive-green body + cream belly + reddish-brown tubular crest
  const INK = hex("#1d1620");
  const rOlive = ramp(["#253318", "#344620", "#4b652d", "#6a8839", "#87a446", "#a4c05a", "#c1d875", "#dce8a2"], 10);
  const rOliveD = ramp(["#1e2914", "#2b3b1c", "#3c5125", "#516b30", "#69843b", "#829d48"], 8);
  const rStripe = ramp(["#243018", "#354522", "#485c2d", "#5e7437"], 6);
  const rBelly = ramp(["#6c5f40", "#908056", "#b8a876", "#d6c896", "#ece0b8", "#f7efd4"], 8);
  const rCrest = ramp(["#3a1414", "#581c18", "#7e2a20", "#a63d28", "#c85532", "#e27844", "#f4a266", "#fbd09d"], 10);
  const rBeak = ramp(["#665438", "#947d54", "#c2aa76", "#e4ce9c", "#f4e5c0"], 6);
  const rHoof = ramp(["#241d19", "#3c3228", "#5a4d3d", "#7a6955"], 5);
  const WHITE = hex("#fffbf0");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function oliveShade(nx, ny, nz, x, y, dark, belly) {
    const sc = scaleTex(x * 0.34, y * 0.36);
    const L = clamp(0.46 - nx * 0.24 - ny * 0.44 + nz * 0.26 + sc * 0.52, 0, 1);
    if (belly && ny > 0.38) {
      if (ny < 0.48 && BY[(y & 3) * 4 + (x & 3)] < 7) return pick(dark ? rOliveD : rOlive, L * 0.88, x, y);
      return pick(rBelly, clamp((0.55 - ny * 0.28 + nz * 0.24) * (dark ? 0.72 : 1), 0, 1), x, y);
    }
    const band = Math.sin(x * 0.28 + y * 0.08) > 0.55 && ny > -0.62 && ny < 0.16;
    if (band) return pick(rStripe, clamp(L * 0.86, 0, 1), x, y);
    return pick(dark ? rOliveD : rOlive, L, x, y);
  }

  function drawLeg(hx, hy, kx, ky, ax, ay, fx, fy, zBase, pBase, dark) {
    tube([[hx, hy], [kx, ky]], t => 11.4 - t * 3.8, zBase, pBase,
      (t, nx, ny, nz, x, y) => oliveShade(nx, ny, nz, x, y, dark, false));
    tube([[kx, ky], [ax, ay]], t => 6.6 - t * 1.8, zBase - 0.1, pBase,
      (t, nx, ny, nz, x, y) => oliveShade(nx, ny, nz, x, y, dark, false));
    tube([[ax, ay], [fx, fy]], t => 4.6 - t * 0.7, zBase + 0.1, pBase,
      (t, nx, ny, nz, x, y) => oliveShade(nx, ny, nz, x, y, dark, false));
    ell(fx + 5, fy + 2, 9.0, 4.6, zBase + 0.4, pBase,
      (nx, ny, nz, x, y) => ny > 0.05 || nx > 0.55
        ? pick(rHoof, clamp(0.42 - ny * 0.32 + nz * 0.25, 0, 1), x, y)
        : oliveShade(nx, ny, nz, x, y, dark, false));
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.79);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.2) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.2) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.2) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.2) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const headBob = Math.sin(ph) * 6.2;
    const tailSway = Math.sin(ph - 1.1) * 5.2;
    const bodyBob = Math.sin(ph) * 1.4;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far hind leg & far forearm
    drawLeg(64, 88 + bodyBob, 57, 108 + bodyBob, 61, 120 + bodyBob * 0.4, 62, 128, 4, 2, true);
    tube([[92, 89 + bodyBob], [103, 101 + bodyBob], [108, 111]], r => 4.2 - r * 0.8, 6, 8,
      (r, nx, ny, nz, x, y) => r > 0.84 ? pick(rHoof, 0.35, x, y) : oliveShade(nx, ny, nz, x, y, true, false));

    // 2. Long counterbalancing gently swaying tail
    tube([
      [56, 80 + bodyBob],
      [41, 84 + bodyBob + tailSway * 0.30],
      [27, 86 + bodyBob + tailSway * 0.65],
      [14, 84 + bodyBob + tailSway]
    ], t => 12.6 * Math.pow(1 - t * 0.78, 1.02) + 1.5, 18, 20,
      (t, nx, ny, nz, x, y) => {
        if (ny < -0.58 && t > 0.08 && Math.sin(x * 0.45) > 0.35) {
          return pick(rCrest, clamp(0.42 + nz * 0.3, 0, 1), x, y);
        }
        return oliveShade(nx, ny, nz, x, y, false, t < 0.8);
      });

    // 3. Pear-shaped torso & graceful arching neck
    tube([
      [54, 80 + bodyBob],
      [74, 80 + bodyBob],
      [92, 79 + bodyBob],
      [104, 65 + headBob * 0.55],
      [113, 50 + headBob]
    ], t => {
      if (t < 0.34) return 16.5 + t * 14;
      if (t < 0.62) return 19.6 - (t - 0.34) * 23;
      return 12.2 - (t - 0.62) * 8.2;
    }, 22, 30, (t, nx, ny, nz, x, y) => oliveShade(nx, ny, nz, x, y, false, true));

    // Warm reddish-brown dorsal ridge spots matching 16bit
    for (let i = 0; i < 8; i++) {
      const mx = 52 + i * 6.5;
      const my = 62 + bodyBob + Math.sin(i * 0.45) * 1.8;
      ell(mx, my, 3.2, 1.9, 25, 31,
        (nx, ny, nz, x, y) => pick(rCrest, clamp(0.42 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    }

    // Soft cream chest & belly highlight patch
    ell(80, 93 + bodyBob, 18, 7.2, 27, 32,
      (nx, ny, nz, x, y) => pick(rBelly, clamp(0.68 - ny * 0.42 + nz * 0.20, 0, 1), x, y));

    // 4. Foreground muscular hind leg
    drawLeg(70, 90 + bodyBob, 66, 111 + bodyBob, 71, 121 + bodyBob * 0.4, 75, 130, 34, 40, false);

    // 5. Foreground arm
    tube([[94, 85 + bodyBob], [100, 96 + bodyBob], [105, 109]], r => 4.8 - r * 0.9, 36, 50,
      (r, nx, ny, nz, x, y) => r > 0.85 ? pick(rHoof, clamp(0.48 - ny * 0.25, 0, 1), x, y) : oliveShade(nx, ny, nz, x, y, false, false));

    // 6. Iconic long curved reddish-brown tubular crest sweeping backwards!
    const hx = 115, hy = 48 + headBob;
    tube([
      [hx + 6, hy - 2],
      [hx - 6, hy - 14 - headBob * 0.2],
      [hx - 23, hy - 22 - headBob * 0.45],
      [hx - 41, hy - 24 - headBob * 0.65]
    ], t => 6.6 - t * 2.1, 35, 60,
      (t, nx, ny, nz, x, y) => {
        const ring = Math.sin(t * 28) * 0.08;
        const stripe = Math.sin(t * 18) > 0.65 ? -0.18 : 0;
        const L = clamp(0.48 - ny * 0.48 + nz * 0.30 + ring + stripe - (t > 0.86 ? 0.22 : 0), 0, 1);
        return pick(rCrest, L, x, y);
      });

    // 7. Expressive rounded hadrosaur head & duckbill
    ell(hx + 2, hy + 1, 11.4, 8.6, 38, 65,
      (nx, ny, nz, x, y) => oliveShade(nx, ny, nz, x, y, false, ny > 0.4));
    // Sweeping duckbill snout
    tube([[hx + 9, hy + 2], [hx + 22, hy + 7]], t => 6.6 - t * 1.4, 39, 66,
      (t, nx, ny, nz, x, y) => {
        if (t > 0.65) return pick(rBeak, clamp(0.55 - ny * 0.36 + nz * 0.25, 0, 1), x, y);
        return oliveShade(nx, ny, nz, x, y, false, ny > 0.38);
      });
    // Smile line & nostril
    for (let x = Math.round(hx + 11); x <= Math.round(hx + 25); x++) {
      const y = Math.round(hy + 7 + (x - hx - 11) * 0.16);
      put(x, y, 47, 67, INK);
    }
    ell(hx + 18, hy + 3, 1.8, 1.0, 47, 67, () => INK);
    // Warm cheek accent
    ell(hx + 8, hy + 5, 3.0, 1.6, 46, 68, (nx, ny, nz, x, y) => pick(rCrest, 0.72, x, y, 0.4));
    // Gentle dark expressive eye with crisp white glint
    ell(hx + 5, hy - 1, 3.0, 2.8, 48, 69, () => INK);
    ell(hx + 5, hy - 1, 2.0, 1.9, 49, 70, (nx, ny, nz, x, y) => pick(rCrest, clamp(0.45 + ny * 0.25, 0, 1), x, y, 0.3));
    ell(hx + 5.3, hy - 1, 1.2, 1.3, 50, 70, () => INK);
    put(Math.round(hx + 4), Math.round(hy - 2), 51, 70, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parasaurolophus_hi;
},
function(){
const mosasaurus_hi = (() => {
  // モササウルス 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  const scaleTex = (u, v) => {
    const row = Math.floor(v);
    const fx = u + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = v - row - 0.5;
    const d = Math.hypot(cx * 1.15, cy);
    return d > 0.5 ? -0.1 : 0.1 - cy * 0.18 - d * 0.1;
  };

  // Deep blue-gray streamlined sea reptile + bright countershaded white belly
  const INK = hex("#111728");
  const rSkin = ramp(["#162238", "#1e3050", "#2c466e", "#3d618f", "#537cad", "#719bc9", "#98bde2", "#c4dcf2", "#e4f2ff"], 10);
  const rSkinD = ramp(["#101a2c", "#192842", "#243a5c", "#32507a", "#456896"], 7);
  const rBand = ramp(["#121d30", "#1b2b46", "#273e62", "#35537d"], 6);
  const rBelly = ramp(["#8ea4be", "#b2c4d8", "#d2e0ed", "#ebf3fa", "#ffffff"], 7);
  const rMouth = ramp(["#4a1420", "#762032", "#a23044", "#ca4c5c"], 5);
  const rEye = ramp(["#804208", "#c87818", "#f4b838", "#ffea8a"], 5);
  const WHITE = hex("#f8fcff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function paddle(pts, rFn, zBase, part, dark) {
    tube(pts, rFn, zBase, part, (t, nx, ny, nz, x, y) => {
      const ray = Math.sin(nx * 5.2 + t * 2.5) * 0.08;
      const L = clamp(0.46 - ny * 0.36 - nx * 0.16 + nz * 0.28 + ray - t * 0.14, 0, 1);
      if (ny > 0.42 && !dark && t < 0.6) return pick(rBelly, clamp(0.4 + nz * 0.35, 0, 1), x, y);
      return pick(dark ? rSkinD : rSkin, L, x, y);
    });
  }

  function bodyShade(tt, nx, ny, nz, x, y) {
    const sc = scaleTex(x * 0.34, y * 0.36);
    if (ny > 0.26 && tt > 0.14) {
      const edge = (ny - 0.26) / 0.22;
      if (edge < 1 && (BY[(y & 3) * 4 + (x & 3)] / 16) > edge) {
        return pick(rSkin, clamp(0.32 + nz * 0.22 - ny * 0.18 + sc * 0.3, 0, 1), x, y);
      }
      const bL = clamp(0.86 - (ny - 0.26) * 0.90 + nz * 0.14, 0, 1);
      return pick(rBelly, bL, x, y);
    }
    let L = clamp(0.46 - ny * 0.54 + nz * 0.28 + sc * 0.35, 0, 1);
    if (ny < -0.58 && nz > 0.42) L += 0.20;
    const band = Math.sin(x * 0.17 + Math.sin(y * 0.14) * 1.4) + Math.sin(x * 0.09 - y * 0.08) * 0.4;
    if (band > 0.92 && ny < -0.02 && tt > 0.2 && tt < 0.84) {
      return pick(rBand, clamp(L * 0.86, 0, 1), x, y);
    }
    return pick(rSkin, clamp(L, 0, 1), x, y);
  }

  function drawTooth(x0, y0, x1, y1, zBase, part) {
    tube([[x0, y0], [x1, y1]], t => 1.45 * (1 - t * 0.78) + 0.3, zBase, part,
      (t, nx, ny, nz) => t > 0.3 ? WHITE : rBelly[2]);
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.2) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.2) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.2) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.2) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.55, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const wave1 = Math.sin(ph) * 6.0;
    const wave2 = Math.sin(ph - 1.1) * 9.5;
    const jaw = Math.max(0, Math.sin(ph - 0.5)) * 5.8;
    const by = 78 + Math.sin(ph) * 3.0;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far-side flippers (darker, tucked deeper)
    paddle([[94, by + 6], [87, by + 25], [81, by + 31]], r => 6.8 - r * 3.4, 8, 2, true);
    paddle([[62, by + 6], [56, by + 21], [50, by + 26]], r => 5.6 - r * 2.8, 7, 3, true);

    // 2. Sweeping crescent vertical tail fluke fin
    const tx = 20, ty = by + wave2;
    for (let dy = -26; dy <= 24; dy++) {
      const v = Math.abs(dy) / 26;
      const w = Math.max(2, Math.round(9.5 * (1 - Math.pow(v, 0.85) * 0.72)));
      const back = Math.round(Math.pow(v, 1.35) * 10);
      for (let dx = -back; dx <= w - back; dx++) {
        const u = (dx + back) / Math.max(1, w);
        const ray = Math.sin(v * 20 + u * 3) * 0.08;
        const L = clamp(0.46 - (dy / 26) * 0.25 + u * 0.24 + ray - (u < 0.22 ? 0.22 : 0), 0, 1);
        put(Math.round(tx + dx), Math.round(ty + dy), 16 + Math.sin(u * Math.PI) * 3, 10, pick(rSkin, L, tx + dx, ty + dy));
      }
    }

    // 3. Streamlined sinuous body
    const spine = [
      [25, by + wave2 * 0.84],
      [41, by + wave1 * 0.88],
      [59, by + wave1 * 0.24],
      [81, by - 1],
      [101, by - 2.5],
      [115, by - 2.0]
    ];
    tube(spine, t => {
      if (t < 0.22) return 4.8 + t * 18;
      if (t < 0.65) return 8.8 + Math.sin(((t - 0.22) / 0.43) * Math.PI * 0.78) * 9.8;
      return 16.5 - (t - 0.65) * 18;
    }, 20, 20, bodyShade);

    // Subtle scalloped dorsal ridge fin along spine
    for (let x = 44; x <= 98; x += 4) {
      const arch = Math.sin(((x - 44) / 54) * Math.PI);
      const ry = by - 10 - arch * 7.8;
      tube([[x, ry + 5], [x - 3, ry - 1]], r => 2.2 - r * 1.4, 21, 21,
        (r, nx, ny, nz, px, py) => pick(rSkin, clamp(0.62 + r * 0.28, 0, 1), px, py));
    }

    // 4. Foreground powerful sweeping paddle flippers
    paddle([[90, by + 7], [79, by + 27], [66, by + 36]], r => 8.4 - r * 4.8, 34, 30, false);
    paddle([[60, by + 6], [49, by + 22], [38, by + 30]], r => 6.4 - r * 3.6, 33, 31, false);

    // 5. Predatory elongated skull, crimson mouth cavity, hinged jaw & sharp white teeth
    const hx = 112, hy = by - 3;
    if (jaw > 0.7) {
      tube([[hx + 5, hy + 4], [hx + 20, hy + 5.5 + jaw * 0.35], [hx + 31, hy + 6.5 + jaw * 0.45]],
        r => 2.8 + jaw * 0.32 * (1 - r * 0.35), 27, 40,
        (r, nx, ny, nz, x, y) => pick(rMouth, clamp(0.32 + nz * 0.45, 0, 1), x, y));
    }
    // Lower hinged jaw
    tube([[hx + 2, hy + 5.5], [hx + 31, hy + 7.2 + jaw]], t => 5.0 - t * 2.0, 29, 41,
      (t, nx, ny, nz, x, y) => ny > 0.1
        ? pick(rBelly, clamp(0.8 - ny * 0.4 + nz * 0.2, 0, 1), x, y)
        : pick(rSkin, clamp(0.35 - ny * 0.3 + nz * 0.25, 0, 1), x, y));
    if (jaw > 0.8) {
      for (let k = 0; k < 5; k++) {
        const tx2 = hx + 11 + k * 4.2;
        const ty2 = hy + 5.0 + jaw * (0.28 + k * 0.14);
        drawTooth(tx2, ty2 + 1.6, tx2 + 0.5, ty2 - 2.6, 30, 42);
      }
    }
    // Upper skull & tapered snout
    tube([[hx - 2, hy - 1], [hx + 16, hy - 0.5], [hx + 34, hy + 1.5]],
      t => 9.6 - t * 5.4, 33, 45,
      (t, nx, ny, nz, x, y) => bodyShade(t * 0.5 + 0.3, nx, ny, nz, x, y));
    // Upper sharp needle teeth
    for (let k = 0; k < 6; k++) {
      const tx2 = hx + 9 + k * 4.2;
      drawTooth(tx2, hy + 3.6 + k * 0.25, tx2 + 0.4, hy + 7.0 + k * 0.22, 37, 46);
    }
    // Closed mouth dark crease if shut
    if (jaw <= 0.7) {
      for (let x = Math.round(hx + 7); x <= Math.round(hx + 34); x++) {
        put(x, Math.round(hy + 4.4 + (x - hx - 7) * 0.04), 38, 47, INK);
      }
    }
    // Nostril slit
    put(Math.round(hx + 27), Math.round(hy - 0.5), 42, 47, INK);
    put(Math.round(hx + 28), Math.round(hy - 0.5), 42, 47, INK);
    // Fierce brow ridge + amber eye + white glint
    tube([[hx + 4, hy - 6.2], [hx + 11, hy - 5.2]], () => 1.8, 41, 48,
      (r, nx, ny, nz, x, y) => pick(rSkinD, 0.25, x, y));
    const ex = hx + 8, ey = hy - 3;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d2 = (dx / 3) ** 2 + (dy / 2.2) ** 2;
      if (d2 <= 1) put(Math.round(ex + dx), Math.round(ey + dy), 43, 49, d2 > 0.52 ? INK : pick(rEye, 0.75 - dy * 0.15, dx, dy, 0.4));
    }
    put(Math.round(ex + 1), Math.round(ey), 45, 49, INK);
    put(Math.round(ex - 1), Math.round(ey - 1), 46, 49, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mosasaurus_hi;
},
function(){
const archaeopteryx_hi = (() => {
  // シソチョウ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Reddish-brown & cream wings, dark flight tips, teal-slate head & neck
  const INK = hex("#1b131c");
  const rRust = ramp(["#3a1612", "#5d2219", "#873322", "#b84a2a", "#d96a38", "#ee9254", "#f8be82"], 9);
  const rCream = ramp(["#786652", "#9e8c70", "#c2b08e", "#ded0b0", "#f2e7cc", "#fcf5e4"], 8);
  const rDarkTip = ramp(["#161218", "#241d24", "#382c34", "#4d3e46"], 5);
  const rTeal = ramp(["#1e312a", "#2e493e", "#446a57", "#628e73", "#8ab294", "#b4d2b6"], 8);
  const rGold = ramp(["#765224", "#b07c36", "#dcab52", "#f5ce74", "#ffea9c"], 6);
  const WHITE = hex("#fffdf2");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  // Individual scalloped feather blade with rachis shaft & diagonal barb texture
  function feather(x0, y0, x1, y1, w, zBase, part, mode) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const nxv = -dy / L, nyv = dx / L;
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - w - 1));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + w + 1));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - w - 1));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + w + 1));
    const ux = dx / L2, uy = dy / L2;
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5 - y0;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5 - x0;
        const t = px * ux + py * uy;
        if (t < 0 || t > 1) continue;
        const perp = px * nxv + py * nyv;
        if (perp > w || perp < -w) continue;
        const hw = w * Math.sin(t * 2.82 + 0.14);
        const s = perp / (hw || 1);
        if (s > 1 || s < -1) continue;
        const nz = Math.sqrt(1 - s * s);
        const barb = ((x + y) & 3) === 0 ? -0.05 : 0.03;
        const shaft = s < 0.13 && s > -0.13 && t < 0.9;
        const val = nz * 0.27 - s * (mode ? 0.15 : 0.04) + barb - (shaft ? 0.14 : 0);
        let c;
        if (t > 0.76) c = pick(rDarkTip, clamp(0.42 + val, 0, 1), x, y, 0.5);
        else if (mode === 0) c = pick(t < 0.42 ? rRust : rCream, clamp(0.35 + val, 0, 1), x, y);
        else if (mode === 1) c = pick(t < 0.38 ? rRust : rCream, clamp(0.54 + val, 0, 1), x, y);
        else c = pick(t < 0.48 ? rRust : rCream, clamp(0.50 + val, 0, 1), x, y);
        put(x, y, zBase + nz * hw * 0.55 + t * 0.2, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 1.8) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 1.8) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 1.8) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 1.8) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.50, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const flap = Math.sin(ph);
    const lift = -Math.sin(ph) * 4.8;
    const tailWave = Math.sin(ph - 0.9) * 6.5;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 86, cy = 83 + lift;

    // 1. Far wing lifted UP-LEFT behind body
    const fwx = cx - 4, fwy = cy - 7;
    const fwAng = -2.25 + flap * 0.36;
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const a = fwAng + u * 0.85;
      const len = 46 - u * 11;
      feather(fwx, fwy, fwx + Math.cos(a) * len, fwy + Math.sin(a) * len, 4.9, 6 + (6 - k) * 0.6, 10 + k, 0);
    }
    const fwWX = fwx + Math.cos(fwAng - 0.16) * 26;
    const fwWY = fwy + Math.sin(fwAng - 0.16) * 26;
    tube([[fwx, fwy], [fwWX, fwWY]], r => 4.8 - r * 1.4, 13, 18,
      (r, nx, ny, nz, x, y) => pick(rRust, clamp(0.45 - ny * 0.3 + nz * 0.2, 0, 1), x, y));
    // Far wrist claws
    tube([[fwWX, fwWY], [fwWX + 2, fwWY - 7]], r => 1.5 - r * 0.8, 14, 19, () => rGold[3]);
    tube([[fwWX + 2, fwWY], [fwWX + 8, fwWY - 5]], r => 1.4 - r * 0.8, 14, 19, () => rGold[4]);

    // 2. Long iconic feathered frond tail sweeping down-left!
    for (let k = 0; k < 8; k++) {
      const u = (k + 1) / 9;
      const fx = cx - 10 - u * 54;
      const fy = cy + 9 + u * 36 + tailWave * u;
      feather(fx, fy, fx - 14 + u * 2, fy - 11, 4.2 - u * 0.5, 16 + k * 0.3, 20 + k, 2);
      feather(fx, fy, fx + 3, fy + 15 - u * 2, 4.2 - u * 0.5, 16 + k * 0.3, 30 + k, 2);
    }
    tube([
      [cx - 8, cy + 7],
      [cx - 32, cy + 22 + tailWave * 0.45],
      [cx - 64, cy + 44 + tailWave]
    ], u => 4.4 - u * 2.1, 21, 39,
      (u, nx, ny, nz, x, y) => pick(rRust, clamp(0.5 - ny * 0.32 + nz * 0.26, 0, 1), x, y));

    // 3. Tucked feathered legs & golden talons
    for (const [ox, z] of [[-5, 19], [7, 25]]) {
      tube([[cx - 4 + ox, cy + 12], [cx - 9 + ox, cy + 27], [cx - 2 + ox, cy + 39]],
        u => 3.5 - u * 0.9, z, 40 + ox,
        (u, nx, ny, nz, x, y) => u < 0.35
          ? pick(rCream, clamp(0.5 + nz * 0.25, 0, 1), x, y)
          : pick(rGold, clamp(0.45 - nx * 0.2 + nz * 0.3, 0, 1), x, y));
      tube([[cx - 2 + ox, cy + 39], [cx + 5 + ox, cy + 42]], r => 1.5 - r * 0.7, z + 1, 42, () => rGold[3]);
      tube([[cx - 2 + ox, cy + 39], [cx - 8 + ox, cy + 41]], r => 1.4 - r * 0.7, z + 1, 42, () => rGold[2]);
    }

    // 4. Sleek feathered torso & teal-slate arched neck
    tube([
      [cx - 12, cy + 7],
      [cx, cy + 2],
      [cx + 15, cy - 6],
      [cx + 26, cy - 19]
    ], u => {
      if (u < 0.48) return 12.6 + Math.sin(u * 3) * 1.4;
      return 11.4 - (u - 0.48) * 9.0;
    }, 26, 50, (u, nx, ny, nz, x, y) => {
      const tuft = Math.sin(x * 0.55 + y * 0.4) * 0.08;
      if (u > 0.62) return pick(rTeal, clamp(0.48 - ny * 0.34 - nx * 0.14 + nz * 0.26 + tuft, 0, 1), x, y);
      if (ny > 0.26) return pick(rCream, clamp(0.62 - ny * 0.28 + nz * 0.22 + tuft, 0, 1), x, y);
      return pick(rRust, clamp(0.52 - ny * 0.38 + nz * 0.26 + tuft, 0, 1), x, y);
    });

    // 5. Expressive Archaeopteryx head, crest feathers & toothed snout
    const hx = cx + 28, hy = cy - 23;
    // Spiky crest plumes at back of skull
    feather(hx - 6, hy - 3, hx - 16, hy - 12, 3.0, 29, 53, 1);
    feather(hx - 4, hy - 5, hx - 12, hy - 16, 2.8, 30, 54, 1);
    ell(hx, hy, 11.4, 9.2, 31, 55,
      (nx, ny, nz, x, y) => pick(rTeal, clamp(0.48 - ny * 0.42 + nz * 0.28, 0, 1), x, y));
    // Slender toothed dino-bird snout
    tube([[hx + 7, hy], [hx + 23, hy + 3.2]], u => 5.4 - u * 3.0, 32, 56,
      (u, nx, ny, nz, x, y) => pick(rTeal, clamp(0.46 - ny * 0.38 + nz * 0.25, 0, 1), x, y));
    for (let x = Math.round(hx + 8); x <= Math.round(hx + 23); x++) {
      put(x, Math.round(hy + 3.6 + (x - hx - 8) * 0.08), 40, 57, INK);
    }
    // Tiny white dino-bird teeth along snout
    for (let k = 0; k < 4; k++) {
      put(Math.round(hx + 11 + k * 3.5), Math.round(hy + 4.8 + k * 0.25), 40, 58, WHITE);
    }
    // Bright golden amber eye with pupil & glint
    ell(hx + 3, hy - 2, 3.2, 2.9, 42, 59, () => INK);
    ell(hx + 3, hy - 2, 2.3, 2.1, 43, 60, (nx, ny, nz, x, y) => pick(rGold, 0.72 - ny * 0.2, x, y, 0.4));
    ell(hx + 3.4, hy - 2, 1.3, 1.3, 44, 60, () => INK);
    put(Math.round(hx + 2), Math.round(hy - 3), 45, 60, WHITE);

    // 6. Near foreground sweeping wing with wrist claws!
    const nwx = cx + 2, nwy = cy + 2;
    const nwAng = 0.78 - flap * 0.48;
    for (let k = 0; k < 8; k++) {
      const u = k / 7;
      const a = nwAng + u * 0.78;
      const len = 41 + (1 - u) * 11;
      feather(nwx, nwy, nwx + Math.cos(a) * len, nwy + Math.sin(a) * len, 5.2, 36 + (7 - k) * 0.8, 70 + k, 1);
    }
    // Layered upper wing covert feathers
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const a = nwAng + u * 0.65;
      feather(nwx, nwy, nwx + Math.cos(a) * 24, nwy + Math.sin(a) * 24, 4.4, 44 + (4 - k) * 0.4, 80 + k, 1);
    }
    const nwWX = nwx + Math.cos(nwAng - 0.16) * 23;
    const nwWY = nwy + Math.sin(nwAng - 0.16) * 23;
    tube([[nwx, nwy], [nwWX, nwWY]], r => 5.0 - r * 1.4, 46, 86,
      (r, nx, ny, nz, x, y) => pick(rRust, clamp(0.55 - ny * 0.35 + nz * 0.25, 0, 1), x, y));
    // 3 visible foreground wrist claws
    tube([[nwWX, nwWY], [nwWX + 8, nwWY - 2]], r => 1.6 - r * 0.9, 47, 87, () => rGold[4]);
    tube([[nwWX, nwWY + 1], [nwWX + 10, nwWY + 3]], r => 1.6 - r * 0.9, 47, 87, () => rGold[3]);
    tube([[nwWX - 1, nwWY + 2], [nwWX + 5, nwWY + 7]], r => 1.5 - r * 0.9, 47, 87, () => rGold[2]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archaeopteryx_hi;
},
function(){
const trilobite_hi = (() => {
  // 三葉虫 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  // Glossy chestnut armored shell, dark crescent eyes, slender antennae, rippling legs
  const INK = hex("#1b1218");
  const rShell = ramp(["#2c1612", "#47241a", "#673623", "#8b4d2e", "#b06a3c", "#d18e4f", "#e8b66f", "#f6d79b", "#fff0cb"], 10);
  const rLeg = ramp(["#2a1a16", "#4a2f24", "#6e4735", "#946248", "#ba835f"], 6);
  const rEye = ramp(["#161214", "#282226", "#463e44", "#706872"], 5);
  const GLINT = hex("#fff5dc");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.82);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 1.4) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 1.4) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 1.4) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 1.4) ao += 0.16;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.55, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 74, cy = 83;

    // 1. Two long slender antennae swaying gently in front
    for (const side of [-1, 1]) {
      const sway = Math.sin(ph + (side > 0 ? 0.9 : 0)) * 6.0;
      const bx = cx + 38, by = cy + side * 10;
      tube([
        [bx, by],
        [bx + 15, by + side * 4 + sway * 0.25],
        [bx + 29, by + side * 11 + sway * 0.6],
        [bx + 41, by + side * 17 + sway]
      ], u => 2.2 - u * 1.15, 14, side > 0 ? 2 : 3,
        (u, nx, ny, nz, x, y) => {
          const seg = Math.sin(u * 38) > 0.72 ? -0.2 : 0;
          return pick(rLeg, clamp(0.45 + u * 0.32 - ny * 0.22 + seg, 0, 1), x, y);
        });
    }

    // 2. Tiny rippling biramous legs peeking from under both edges (traveling wave!)
    for (let s = 0; s < 9; s++) {
      const u = s / 8;
      const lx = cx - 40 + u * 70;
      const wScale = Math.sin(Math.pow(u, 0.78) * Math.PI * 0.88 + 0.14);
      const wave = Math.sin(ph * 2 - s * 0.8) * 4.2;
      // Near/lower row (more visible from oblique top view)
      const yb = cy + wScale * 31 + 1;
      tube([[lx, yb - 2], [lx + wave * 0.55 + 2.5, yb + 9], [lx + wave * 0.9 + 5.5, yb + 14]],
        r => 1.9 - r * 0.8, 8, 10 + s,
        (r, nx, ny, nz, x, y) => pick(rLeg, clamp(0.28 + r * 0.42 + nz * 0.18, 0, 1), x, y));
      // Far/upper row tips
      const yt = cy - wScale * 29 - 1;
      const tip = Math.sin(ph * 2 - s * 0.8 + Math.PI) * 2.5;
      tube([[lx, yt + 1], [lx + tip + 1.5, yt - 7]],
        r => 1.7 - r * 0.7, 6, 20 + s,
        (r, nx, ny, nz, x, y) => pick(rLeg, clamp(0.22 + r * 0.38, 0, 1), x, y));
    }

    // 3. Pygidium (tail shield) + 9 curved 3-lobed armored thoracic segments!
    for (let s = 0; s < 10; s++) {
      const u = s / 9;
      const sx = cx - 46 + u * 74;
      const hw = 33.5 * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.76 + 0.28);
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const v = dy / hw;
        const absV = Math.abs(v);
        const curve = -(absV * absV) * 9.5;
        const inGroove = Math.abs(absV - 0.34) < 0.065;
        const isCenter = absV < 0.34;
        const dome = isCenter
          ? Math.sqrt(Math.max(0, 1 - (absV / 0.34) ** 2))
          : Math.sqrt(Math.max(0, 1 - ((absV - 0.34) / 0.66) ** 2)) * 0.78;
        for (let dx = -3; dx <= 5; dx++) {
          const px = Math.round(sx + dx + curve);
          const py = Math.round(cy + dy);
          const ribU = (dx + 3) / 8;
          const ribArch = Math.sin(ribU * Math.PI);
          const pit = (hash2(px, py) > 0.88 ? -0.09 : 0);
          let L;
          if (inGroove) {
            L = 0.09 + ribArch * 0.08;
          } else {
            L = 0.24 + dome * 0.42 + ribArch * 0.24 + (v < 0 ? 0.14 : -0.10) + pit;
            if (isCenter && v < -0.02 && v > -0.22 && ribU > 0.35 && ribU < 0.82) L += 0.20;
            if (dx === -3) L *= 0.45;
            if (absV > 0.90) L *= 0.68;
          }
          const z = 20 + s * 0.8 + dome * 12 + ribArch * 4 - (inGroove ? 4.5 : 0);
          put(px, py, z, 40 + s, pick(rShell, clamp(L, 0, 1), px, py));
        }
      }
      // Sharp backward-pointing pleural spine tips
      for (const side of [-1, 1]) {
        const py0 = cy + side * (hw - 1);
        const px0 = sx - 9.5;
        tube([[px0 + 1, py0], [px0 - 5.5, py0 + side * 2.5]], r => 1.9 - r * 1.1, 19 + s * 0.4, 40 + s,
          (r, nx, ny, nz, x, y) => pick(rShell, clamp(0.45 - side * 0.15 + r * 0.12, 0, 1), x, y));
      }
    }

    // 4. Sculpted crescent cephalon (head shield) with glabella dome & cheek spines
    const hx = cx + 26;
    for (let dy = -35; dy <= 35; dy++) {
      const v = dy / 35;
      const frontX = Math.sqrt(Math.max(0, 1 - v * v)) * 28;
      for (let dx = -3; dx <= Math.ceil(frontX); dx++) {
        const u = dx / Math.max(1, frontX);
        const absV = Math.abs(v);
        const isGlab = absV < 0.33 && u < 0.80;
        const groove = Math.abs(absV - 0.33) < 0.06 && u < 0.82;
        const dome = isGlab
          ? Math.sqrt(Math.max(0, 1 - (absV / 0.33) ** 2)) * Math.sqrt(Math.max(0, 1 - ((u - 0.36) / 0.48) ** 2))
          : Math.sqrt(Math.max(0, 1 - (u * 0.88) ** 2)) * 0.65;
        const rim = u > 0.86 || absV > 0.88;
        let L = groove ? 0.10 : (0.25 + dome * 0.48 + (v < 0 ? 0.14 : -0.10));
        if (rim) L = u > 0.90 && v < 0.25 && v > -0.65 ? 0.78 : 0.28;
        if (isGlab && v < 0.05 && v > -0.22 && u > 0.22 && u < 0.68) L += 0.22;
        const px = Math.round(hx + dx), py = Math.round(cy + dy);
        if (hash2(px, py) > 0.89) L -= 0.09;
        put(px, py, 30 + dome * 16 - (groove ? 4 : 0), 60, pick(rShell, clamp(L, 0, 1), px, py));
      }
    }
    // Sweeping genal spines at rear corners of head shield
    for (const side of [-1, 1]) {
      tube([
        [hx - 2, cy + side * 32],
        [hx - 14, cy + side * 38],
        [hx - 26, cy + side * 41]
      ], r => 3.0 * (1 - r * 0.72) + 0.5, 29, 61,
        (r, nx, ny, nz, x, y) => pick(rShell, clamp(0.42 - side * 0.15 + nz * 0.28, 0, 1), x, y));
    }
    // Glossy crescent compound eyes on cephalon cheeks
    for (const side of [-1, 1]) {
      const ex = hx + 9, ey = cy + side * 14;
      tube([[ex - 2, ey - side * 3], [ex + 2, ey], [ex - 2, ey + side * 3]],
        r => 2.8, 42, 65 + side,
        (r, nx, ny, nz, x, y) => pick(rEye, clamp(0.32 + nz * 0.55 - ny * 0.2, 0, 1), x, y, 0.4));
      put(Math.round(ex + 1), Math.round(ey - 1), 46, 65 + side, GLINT);
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trilobite_hi;
},
function(){
const anomalocaris_hi = (() => {
  // アノマロカリス 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Red-orange segmented body, undulating translucent lateral flaps, stalked compound eyes, 2 spiny appendages
  const INK = hex("#1d1019");
  const rBody = ramp(["#421210", "#6c1f16", "#9a301a", "#c84620", "#e6662c", "#f79244", "#ffc272", "#ffe6b0"], 10);
  const rFlap = ramp(["#5a2024", "#8a3630", "#bd543c", "#df7c54", "#f2a87a", "#fad4ab"], 9);
  const rEye = ramp(["#161a2a", "#26324c", "#3e587d", "#668db6", "#9cc4e6"], 7);
  const GLINT = hex("#fff5dc");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.58 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 1.5) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 1.5) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 1.5) ao += 0.16;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 1.5) ao += 0.16;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.52, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.sin(ph) * 3.5;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cy = 82 + bob;

    // 1. Fan-shaped 3-pair tail fluke at back left
    for (let k = 0; k < 3; k++) {
      const ang = -0.72 + k * 0.72 + Math.sin(ph - 2.0) * 0.14;
      const fx = 34 - Math.cos(ang) * 21;
      const fy = cy + Math.sin(ang) * 29;
      tube([[36, cy], [fx, fy]], r => 3.5 + Math.sin(r * Math.PI) * 5.2, 12 + k, 2 + k,
        (r, nx, ny, nz, x, y) => {
          const vein = Math.sin(r * 14 + nx * 3.5) * 0.08;
          return pick(rFlap, clamp(0.42 - ny * 0.25 + nz * 0.25 + vein - (r > 0.76 ? 0.22 : 0), 0, 1), x, y);
        });
    }

    // 2. 10 pairs of undulating lateral swimming flaps (wave front-to-back!)
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const x = 38 + u * 66;
      const wave = Math.sin(ph * 2 - (1 - u) * 5.2);
      const len = 18 + Math.sin(u * Math.PI * 0.86) * 16;

      // Upper flaps (far edge)
      const uTip = cy - 9 - len + wave * 7.2;
      tube([[x, cy - 8], [x - 3, uTip]], r => 6.4 - r * 1.9, 10 + i * 0.4 + wave * 0.8, 10 + i,
        (r, nx, ny, nz, px, py) => {
          const vein = Math.sin(nx * 5.8) * 0.07;
          const L = clamp(0.40 + wave * 0.18 + r * 0.16 + nz * 0.22 + vein - (r > 0.85 ? 0.18 : 0), 0, 1);
          return pick(r > 0.52 ? rFlap : rBody, L, px, py);
        });
      // Lower flaps (near edge)
      const lTip = cy + 9 + len + wave * 7.6;
      tube([[x, cy + 8], [x - 3, lTip]], r => 6.8 - r * 2.0, 14 + i * 0.4 + wave * 0.9, 22 + i,
        (r, nx, ny, nz, px, py) => {
          const vein = Math.sin(nx * 5.8) * 0.07;
          const L = clamp(0.44 + wave * 0.20 + r * 0.12 + nz * 0.22 + vein - (r > 0.85 ? 0.22 : 0), 0, 1);
          return pick(r > 0.48 ? rFlap : rBody, L, px, py);
        });
    }

    // 3. Segmented glossy red-orange flattened central body (11 overlapping plates!)
    for (let s = 0; s < 11; s++) {
      const u = s / 10;
      const sx = 36 + u * 78;
      const hh = Math.max(5.5, 16.5 * Math.sin(Math.pow(u, 0.7) * Math.PI * 0.82 + 0.2));
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const v = dy / hh;
        const dome = Math.sqrt(Math.max(0, 1 - v * v));
        for (let dx = -4; dx <= 4; dx++) {
          const px = Math.round(sx + dx), py = Math.round(cy + dy);
          const plate = Math.sin(((dx + 4) / 8) * Math.PI);
          let L = 0.28 + dome * 0.42 + plate * 0.18 - v * 0.22;
          if (v < -0.18 && v > -0.45 && u > 0.2 && u < 0.9) L += 0.18;
          if (dx === -4) L *= 0.48;
          put(px, py, 24 + s * 0.5 + dome * 12 + plate * 2.5, 40 + s, pick(rBody, clamp(L, 0, 1), px, py));
        }
      }
    }

    // 4. Stalked faceted compound eyes
    for (const side of [-1, 1]) {
      const ex = 114 + (side > 0 ? 2 : -2);
      const ey = cy + side * 19;
      tube([[110, cy + side * 7], [ex, ey]], () => 3.1, 27, 55 + side,
        (r, nx, ny, nz, x, y) => pick(rBody, clamp(0.32 + nz * 0.25 - ny * 0.2, 0, 1), x, y));
      ell(ex, ey, 6.2, 5.4, 32, 58 + side, (nx, ny, nz, x, y) => {
        const facet = ((x ^ y) & 1) ? 0.06 : -0.04;
        return pick(rEye, clamp(0.32 - nx * 0.32 - ny * 0.35 + nz * 0.38 + facet, 0, 1), x, y, 0.5);
      });
      put(Math.round(ex - 2), Math.round(ey - 2), 39, 58 + side, GLINT);
      put(Math.round(ex - 1), Math.round(ey - 2), 39, 58 + side, GLINT);
    }

    // 5. Pair of curved segmented spiny grasping frontal appendages!
    for (const side of [-1, 1]) {
      const flex = Math.sin(ph + side * 0.4) * 3.8;
      const p1 = [115, cy + side * 5];
      const p2 = [130, cy + side * 8.5 + flex * 0.4];
      const p3 = [142, cy + side * 5.0 + flex * 0.9];
      const p4 = [147, cy + side * 12.8 + flex * 1.2];
      tube([p1, p2, p3, p4], u => 4.6 - u * 1.9, side > 0 ? 31 : 28, 65 + side,
        (u, nx, ny, nz, x, y) => {
          const seg = Math.abs(((u * 8) % 1) - 0.5) > 0.38 ? -0.26 : 0;
          return pick(rBody, clamp(0.50 - ny * 0.28 + nz * 0.24 + seg, 0, 1), x, y);
        });
      // Sharp ventral grasping spines along each appendage
      for (let k = 0; k < 4; k++) {
        const sx = 123 + k * 6.5;
        const sy = cy + side * (7.2 + (k === 3 ? 2.5 : 0)) + flex * (0.2 + k * 0.22);
        tube([[sx, sy], [sx + 1, sy + side * (7 - k * 0.8)]], r => 1.5 - r * 0.9, 30, 68 + side,
          (r, nx, ny, nz, x, y) => pick(rFlap, clamp(0.55 + r * 0.32, 0, 1), x, y));
      }
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anomalocaris_hi;
},
function(){
const dimetrodon_hi = (() => {
  // ディメトロドン 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const scaleTex = (u, v) => {
    const row = Math.floor(v);
    const fx = u + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = v - row - 0.5;
    const d = Math.hypot(cx, cy);
    return d > 0.5 ? -0.14 : 0.12 - cx * 0.1 - cy * 0.22 - d * 0.1;
  };

  // Sandy brown quadruped + deep crimson red & golden-ochre dorsal sail
  const INK = hex("#1d131a");
  const rSand = ramp(["#3c281a", "#583a24", "#7e5633", "#a87948", "#cb9a60", "#e3ba7c", "#f3d59c", "#fcedc5"], 10);
  const rSandD = ramp(["#2c1d13", "#432c1c", "#5e3f27", "#7d5634", "#9c6f42"], 7);
  const rBelly = ramp(["#8a7452", "#b29a70", "#d4be90", "#ead9b0", "#f8ecd0"], 7);
  const rSailRed = ramp(["#3a0e14", "#5c1618", "#88221e", "#b43422", "#d65229", "#ed7a3b", "#f8a858"], 9);
  const rSailOchre = ramp(["#6a3c16", "#9a5d22", "#c88632", "#e8b048", "#f7cf6a", "#ffea9d"], 8);
  const rSpine = ramp(["#2c1214", "#481c1a", "#6e2a20", "#943b28"], 6);
  const rIvory = ramp(["#9c927d", "#cac0a8", "#e8e0cc", "#fffbf0"], 5);
  const rEye = ramp(["#7a3808", "#c86c10", "#f6b228", "#ffea78"], 5);

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function sandShade(nx, ny, nz, x, y, dark, belly) {
    const sc = scaleTex(x * 0.34, y * 0.36);
    if (belly && ny > 0.42) {
      return pick(rBelly, clamp((0.68 - ny * 0.35 + nz * 0.22) * (dark ? 0.72 : 1), 0, 1), x, y);
    }
    const band = Math.sin(x * 0.25 + y * 0.08) > 0.55 && ny < 0.14;
    let L = clamp(0.48 - nx * 0.2 - ny * 0.44 + nz * 0.26 + sc * 0.48, 0, 1);
    if (band) L -= 0.20;
    return pick(dark ? rSandD : rSand, clamp(L, 0, 1), x, y);
  }

  function drawLeg(sx, sy, stepX, liftY, zBase, part, dark) {
    const fx = sx + stepX, fy = 123 - liftY;
    tube([[sx, sy], [sx + stepX * 0.5, sy + 12 - liftY * 0.5], [fx, fy]],
      r => 7.8 - r * 1.8, zBase, part,
      (r, nx, ny, nz, x, y) => sandShade(nx, ny, nz, x, y, dark, false));
    ell(fx + 5, fy + 2, 8.2, 4.0, zBase + 0.5, part,
      (nx, ny, nz, x, y) => sandShade(nx, ny, nz, x, y, dark, false));
    // Claws
    for (let k = 0; k < 3; k++) {
      tube([[fx + 8 - k * 2, fy + 2 + k], [fx + 14 - k * 2, fy + 4 + k]],
        r => 1.5 - r * 0.8, zBase + 1.5, part + 2, () => rIvory[dark ? 1 : 3]);
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.55, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 5.2;
    const walk = Math.sin(ph);
    const bodyBob = Math.abs(Math.sin(ph)) * 2.5;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const by = 100 - bodyBob;

    // 1. Far legs (alternating phase)
    drawLeg(61, by + 6, -walk * 7.2, Math.max(0, -walk) * 5.2, 6, 2, true);
    drawLeg(104, by + 4, walk * 7.2, Math.max(0, walk) * 5.2, 7, 5, true);

    // 2. Iconic semicircular deep crimson & ochre dorsal sail tilting with step!
    const sL = 44, sR = 112;
    for (let x = sL; x <= sR; x++) {
      const u = (x - sL) / (sR - sL);
      const h = Math.sin(Math.pow(u, 0.90) * Math.PI) * 62;
      const ribF = (x - sL) / 6.2;
      const ribD = Math.abs(ribF - Math.round(ribF));
      const bump = Math.max(0, 1 - ribD * 2.5) * 2.0;
      const topY = Math.round(by - 5 - h - bump);
      const botY = Math.round(by - 1);
      for (let y = topY; y <= botY; y++) {
        const v = (botY - y) / Math.max(1, botY - topY);
        const shiftX = Math.round(tilt * v);
        const isRib = ribD < 0.16 && v < 0.97;
        const px = x + shiftX;
        const z = 14 + (isRib ? 2.4 : Math.sin(v * Math.PI) * 1.1);
        let c;
        if (isRib) {
          c = pick(rSpine, clamp(0.28 + v * 0.50, 0, 1), px, y, 0.5);
        } else {
          const fiber = hash2(px, y >> 1) * 0.06;
          const ochreGrad = v * 0.72 + Math.sin(u * 15 + v * 2.2) * 0.16 + (BY[(y & 3) * 4 + (px & 3)] / 16 - 0.5) * 0.16;
          const ochreZone = ochreGrad > 0.44;
          const L = clamp(0.24 + v * 0.64 + fiber - (ribD < 0.25 ? 0.14 : 0), 0, 1);
          c = pick(ochreZone ? rSailOchre : rSailRed, L, px, y);
        }
        put(px, y, z, 20, c);
      }
    }

    // 3. Long tapering tail dragging left
    tube([
      [51, by + 3],
      [33, by + 9 + Math.sin(ph - 0.8) * 3.5],
      [15, by + 15 + Math.sin(ph - 1.5) * 5.2]
    ], r => 10.2 * Math.pow(1 - r * 0.78, 1.05) + 1.2, 20, 30,
      (r, nx, ny, nz, x, y) => sandShade(nx, ny, nz, x, y, false, true));

    // 4. Powerful squat quadruped torso
    tube([
      [50, by + 3],
      [75, by + 1],
      [100, by + 1.5],
      [117, by - 1]
    ], r => {
      if (r < 0.25) return 12.6 + r * 10;
      if (r < 0.75) return 15.0;
      return 15.0 - (r - 0.75) * 14;
    }, 22, 40, (r, nx, ny, nz, x, y) => sandShade(nx, ny, nz, x, y, false, true));

    // 5. Foreground muscular legs (opposite walk phase)
    drawLeg(56, by + 7, walk * 7.8, Math.max(0, walk) * 5.5, 34, 50, false);
    drawLeg(99, by + 5, -walk * 7.8, Math.max(0, -walk) * 5.5, 35, 55, false);

    // 6. Massive boxy synapsid skull + sharp protruding canines
    const hx = 116, hy = by - 4;
    tube([[hx - 2, hy], [hx + 14, hy + 1.5], [hx + 27, hy + 6]],
      r => 10.8 - r * 3.4, 34, 60,
      (r, nx, ny, nz, x, y) => sandShade(nx, ny, nz, x, y, false, false));
    // Distinct curved jawline + prominent interlocking white teeth
    for (let x = Math.round(hx + 6); x <= Math.round(hx + 30); x++) {
      const u = (x - (hx + 6)) / 24;
      put(x, Math.round(hy + 8.8 - Math.sin(u * Math.PI) * 1.4 + u * 1.4), 43, 61, INK);
    }
    for (let k = 0; k < 5; k++) {
      const tx = hx + 11 + k * 4.2;
      const len = k === 1 ? 4.4 : 2.8;
      tube([[tx, hy + 8.0], [tx + 0.4, hy + 8.5 + len]], r => 1.25 - r * 0.75, 44, 62,
        () => rIvory[3]);
    }
    // Nostril
    ell(hx + 25, hy + 5, 1.8, 1.1, 45, 63, () => INK);
    // Fierce brow ridge + amber eye + glint
    tube([[hx + 3, hy - 6.8], [hx + 10, hy - 5.8]], () => 2.1, 45, 64,
      (r, nx, ny, nz, x, y) => pick(rSandD, 0.25, x, y));
    ell(hx + 6.5, hy - 3, 3.4, 2.5, 46, 65, () => INK);
    ell(hx + 6.5, hy - 3, 2.5, 1.7, 47, 66,
      (nx, ny, nz, x, y) => pick(rEye, 0.72 - ny * 0.2, x, y, 0.4));
    put(Math.round(hx + 7), Math.round(hy - 3), 49, 66, INK);
    put(Math.round(hx + 5.5), Math.round(hy - 3.5), 50, 66, rIvory[4]);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dimetrodon_hi;
},
function(){
const dodo_bird_hi = (() => {
  // ドードー 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  // Soft overlapping downy feather scallops (diagonal offset avoids scanlines)
  const featherTex = (x, y, sx = 0.14, sy = 0.14) => {
    const gy = (y + x * 0.25) * sy, row = Math.floor(gy);
    const fx = x * sx + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = gy - row - 0.5;
    const d = Math.hypot(cx, cy);
    return d > 0.44 ? -0.07 : (0.04 - d * 0.10);
  };

  // Blue-gray plump dodo, fluffy white curly tail, pale face skin, golden hooked beak
  const INK = hex("#1b1623");
  const rPlum = ramp(["#252c3e", "#364056", "#4d5b76", "#6a7b99", "#899bb8", "#aabacf", "#cbd6e4", "#e6edf4"], 10);
  const rWhite = ramp(["#9ea8b8", "#c2cad4", "#dce2e8", "#f0f2f4", "#ffffff"], 7);
  const rFace = ramp(["#8b6050", "#b2826c", "#d2a288", "#e8c0a6"], 6);
  const rBeak = ramp(["#764b14", "#ae721c", "#d99d28", "#f4c23e", "#ffe27a", "#fff4b8"], 8);
  const rHook = ramp(["#262022", "#3f3636", "#5c504e", "#7d6f6a"], 5);
  const rFoot = ramp(["#7c5224", "#ae7938", "#d6a04c", "#f0c26a"], 6);
  const WHITE = hex("#ffffff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.52, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const headShift = Math.sin(ph) * 4.8;
    const flap = Math.sin(ph * 2) * 6.8;
    const bob = Math.sin(ph * 2) * 1.4;
    const tailSway = Math.sin(ph) * 2.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    const cx = 74, cy = 91 + bob;

    // 1. Sturdy scaly golden legs & splayed clawed feet
    for (const [lx, z, dark] of [[68, 12, true], [83, 18, false]]) {
      tube([[lx, 114 + bob], [lx + 1, 134]], r => 4.2 - r * 0.4, z, dark ? 2 : 5,
        (r, nx, ny, nz, x, y) => {
          const sc = Math.sin(y * 1.1) * 0.08;
          return pick(rFoot, clamp((dark ? 0.32 : 0.56) - nx * 0.28 + nz * 0.25 + sc, 0, 1), x, y);
        });
      // 3 forward toes + 1 rear toe
      tube([[lx + 1, 134], [lx + 13, 136]], r => 2.6 - r * 0.9, z + 1, dark ? 3 : 6,
        (r, nx, ny, nz, x, y) => r > 0.85 ? rHook[2] : pick(rFoot, clamp(dark ? 0.34 : 0.58 - ny * 0.2, 0, 1), x, y));
      tube([[lx + 1, 134], [lx + 10, 139]], r => 2.5 - r * 0.9, z + 1.5, dark ? 3 : 6,
        (r, nx, ny, nz, x, y) => r > 0.85 ? rHook[2] : pick(rFoot, clamp(dark ? 0.32 : 0.52 - ny * 0.2, 0, 1), x, y));
      tube([[lx + 1, 134], [lx - 6, 136]], r => 2.2 - r * 0.8, z + 0.5, dark ? 3 : 6,
        (r, nx, ny, nz, x, y) => r > 0.85 ? rHook[2] : pick(rFoot, clamp(dark ? 0.28 : 0.48, 0, 1), x, y));
    }

    // 2. Fluffy curly white tail plumes on rear left!
    const tx = 36, ty = 74 + bob + tailSway;
    ell(tx, ty + 4, 13.5, 10.5, 14, 10, (nx, ny, nz, x, y) => {
      const f = featherTex(x, y, 0.22, 0.22);
      return pick(rWhite, clamp(0.68 - ny * 0.35 + nz * 0.25 + f * 0.6, 0, 1), x, y);
    });
    ell(tx - 6, ty - 7, 9.2, 8.2, 16, 11, (nx, ny, nz, x, y) =>
      pick(rWhite, clamp(0.76 - ny * 0.32 + nz * 0.22 + featherTex(x, y, 0.22, 0.22) * 0.5, 0, 1), x, y));
    ell(tx + 5, ty - 11, 8.2, 7.2, 17, 12, (nx, ny, nz, x, y) =>
      pick(rWhite, clamp(0.80 - ny * 0.3 + nz * 0.22, 0, 1), x, y));

    // 3. Plump pear-round blue-gray feathered body
    ell(cx, cy, 37.5, 32.0, 20, 20, (nx, ny, nz, x, y) => {
      const f = featherTex(x, y, 0.14, 0.17);
      let L = 0.46 - nx * 0.28 - ny * 0.46 + nz * 0.28 + f * 0.55;
      if (ny > 0.34 && nx > -0.25) L += 0.22; // soft pale round chest/belly
      return pick(rPlum, clamp(L, 0, 1), x, y);
    });

    // 4. Curved neck rising to expressive dodo head (bobs forward/back)
    const hx = 96 + headShift, hy = 48 + Math.abs(headShift) * 0.4;
    tube([[86, 76 + bob], [91 + headShift * 0.5, 62], [hx, hy + 4]],
      r => 15.6 - r * 3.0, 23, 25, (r, nx, ny, nz, x, y) => {
        const f = featherTex(x, y, 0.20, 0.22);
        return pick(rPlum, clamp(0.50 - nx * 0.28 - ny * 0.32 + nz * 0.28 + f * 0.4, 0, 1), x, y);
      });

    // 5. Rounded dodo head + bare pale facial skin
    ell(hx, hy, 18.0, 16.0, 28, 30, (nx, ny, nz, x, y) => {
      if (nx > 0.18 && ny > -0.32 && ny < 0.48) {
        return pick(rFace, clamp(0.60 - ny * 0.32 + nz * 0.25, 0, 1), x, y);
      }
      const f = featherTex(x, y, 0.22, 0.22);
      return pick(rPlum, clamp(0.50 - nx * 0.22 - ny * 0.46 + nz * 0.28 + f * 0.35, 0, 1), x, y);
    });

    // 6. Iconic giant hooked golden-yellow beak with dark curved tip!
    tube([
      [hx + 12, hy - 2],
      [hx + 28, hy + 0.5],
      [hx + 36, hy + 9.5]
    ], r => {
      if (r < 0.55) return 8.6 + Math.sin(r * Math.PI) * 2.8;
      return 8.4 - (r - 0.55) * 11.4;
    }, 30, 35, (r, nx, ny, nz, x, y) => {
      if (r > 0.72) {
        return pick(rHook, clamp(0.45 - ny * 0.38 + nz * 0.28, 0, 1), x, y, 0.5);
      }
      const ridge = Math.sin(r * 16) * 0.04;
      return pick(rBeak, clamp(0.56 - ny * 0.52 + nz * 0.26 + ridge, 0, 1), x, y);
    });
    // Mouth crease line & nostril slit
    for (let x = Math.round(hx + 12); x <= Math.round(hx + 33); x++) {
      const u = (x - (hx + 12)) / 21;
      put(x, Math.round(hy + 4.8 + u * u * 3.0), 42, 36, INK);
    }
    ell(hx + 18, hy - 1.5, 2.2, 1.0, 42, 36, () => rBeak[1]);

    // 7. Expressive dark eye with white catchlight
    ell(hx + 5, hy - 3.5, 4.2, 4.2, 46, 38, () => rPlum[1]);
    ell(hx + 5, hy - 3.5, 3.1, 3.1, 47, 39, () => INK);
    put(Math.round(hx + 4), Math.round(hy - 5), 48, 39, WHITE);
    put(Math.round(hx + 5), Math.round(hy - 5), 48, 39, WHITE);

    // 8. Cute fluttering stubby wing with scalloped feather tips!
    const wx = 64, wy = 89 + bob - flap * 0.85;
    ell(wx, wy, 17.5, 10.6, 52, 45, (nx, ny, nz, x, y) => {
      const f = featherTex(x, y, 0.2, 0.22);
      return pick(rPlum, clamp(0.46 - ny * 0.48 - nx * 0.16 + nz * 0.28 + f * 0.65, 0, 1), x, y);
    });
    // Scalloped small wingtip feathers
    for (let k = 0; k < 5; k++) {
      const fx = wx - 11 + k * 5.2;
      ell(fx, wy + 7 - Math.abs(k - 2) * 0.8, 3.6, 4.8, 51, 46 + k, (nx, ny, nz, x, y) =>
        pick(rPlum, clamp(0.32 - ny * 0.25 + nz * 0.25, 0, 1), x, y));
    }

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dodo_bird_hi;
},
function(){
const pachycephalosaurus_hi = (() => {
  // パキケファロサウルス 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 10) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const scaleTex = (u, v) => {
    const row = Math.floor(v);
    const fx = u + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = v - row - 0.5;
    const d = Math.hypot(cx, cy);
    return d > 0.5 ? -0.14 : 0.12 - cx * 0.1 - cy * 0.22 - d * 0.1;
  };

  // Earthy brown body + rust dorsal stripes + thick gleaming ivory dome skull
  const INK = hex("#1e121b");
  const rBrown = ramp(["#2c1b14", "#442a1d", "#633c26", "#875434", "#ad7044", "#cb905c", "#e2b278", "#f2d0a0"], 10);
  const rBrownD = ramp(["#221510", "#352116", "#4d3020", "#69422b", "#865838"], 7);
  const rRust = ramp(["#3a1914", "#5c271d", "#803726", "#a24a30"], 6);
  const rBelly = ramp(["#887458", "#ae9876", "#d0bc96", "#eadcb8"], 6);
  const rDome = ramp(["#6c5d49", "#948268", "#beac8c", "#dcd0b0", "#f0e6cc", "#fcf6e6", "#ffffff"], 10);
  const rEye = ramp(["#823c08", "#cc7012", "#f6b428", "#ffea80"], 5);
  const WHITE = hex("#fffdf2");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  function bodyShade(nx, ny, nz, x, y, dark, belly) {
    const sc = scaleTex(x * 0.34, y * 0.36);
    if (belly && ny > 0.42) {
      return pick(rBelly, clamp((0.66 - ny * 0.32 + nz * 0.22) * (dark ? 0.72 : 1), 0, 1), x, y);
    }
    const band = Math.sin(x * 0.26 + y * 0.08) > 0.55 && ny < -0.18;
    const L = clamp(0.48 - nx * 0.22 - ny * 0.44 + nz * 0.26 + sc * 0.50, 0, 1);
    if (band) return pick(rRust, clamp(L * 0.85, 0, 1), x, y);
    return pick(dark ? rBrownD : rBrown, L, x, y);
  }

  function drawLeg(hx, hy, kx, ky, fx, fy, zBase, pBase, dark) {
    tube([[hx, hy], [kx, ky]], r => 11.4 - r * 3.8, zBase, pBase,
      (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, dark, false));
    tube([[kx, ky], [fx, fy]], r => 6.0 - r * 1.4, zBase - 0.1, pBase,
      (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, dark, false));
    ell(fx + 5, fy + 2, 9.0, 4.3, zBase + 0.4, pBase,
      (nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, dark, false));
    for (let k = 0; k < 3; k++) {
      tube([[fx + 9 - k * 2.5, fy + 1.5 + k], [fx + 15 - k * 2.5, fy + 3.5 + k]],
        r => 1.7 - r * 0.9, zBase + 1, pBase + 3, () => rDome[dark ? 2 : 5]);
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.62 : 0.80);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 2.0) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 2.0) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 2.0) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 2.0) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const lunge = Math.max(0, Math.sin(ph)) * 9.0;
    const lean = Math.sin(ph) * 2.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far leg & small far arm
    drawLeg(68, 90, 60, 111, 66, 128, 6, 2, true);
    tube([[94 + lean, 88], [104 + lean, 97]], r => 3.6 - r * 0.7, 7, 8,
      (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, true, false));

    // 2. Stiff counterbalancing straight tail extending left
    tube([
      [64, 83 - lean * 0.3],
      [40, 80 - lean * 0.8],
      [14, 77 - lean * 1.8]
    ], r => 11.4 * Math.pow(1 - r * 0.74, 1.0) + 1.4, 18, 20,
      (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, false, true));

    // 3. Horizontal ramming torso & forward-thrust neck
    tube([
      [62, 83],
      [81, 80 + lean * 0.2],
      [100 + lunge * 0.5, 76 + lean * 0.8],
      [114 + lunge * 0.9, 70 + lean * 1.1]
    ], r => {
      if (r < 0.35) return 15.2 + r * 3.8;
      if (r < 0.7) return 16.0 - (r - 0.35) * 9.2;
      return 12.2 - (r - 0.7) * 7.5;
    }, 22, 30, (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, false, true));

    // 4. Foreground muscular hind leg
    drawLeg(74, 90, 67, 111, 79, 130, 35, 40, false);

    // 5. Foreground tucked arm
    tube([[96 + lean * 0.5, 85], [103 + lean * 0.5, 96], [108 + lean * 0.5, 99]],
      r => 4.2 - r * 0.8, 37, 50, (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, false, false));
    tube([[108 + lean * 0.5, 99], [113 + lean * 0.5, 102]], r => 1.5 - r * 0.7, 38, 51, () => rDome[5]);

    // 6. Sculpted head + thick vaulted gleaming IVORY DOME with bony spikes!
    const hx = 114 + lunge, hy = 69 + lean * 1.1;
    // Lower face & pointed beak snout
    tube([[hx - 2, hy + 4], [hx + 18, hy + 9]], r => 9.6 - r * 3.4, 34, 60,
      (r, nx, ny, nz, x, y) => bodyShade(nx, ny, nz, x, y, false, ny > 0.4));
    for (let x = Math.round(hx + 7); x <= Math.round(hx + 22); x++) {
      put(x, Math.round(hy + 10 + (x - hx - 7) * 0.08), 44, 61, INK);
    }
    ell(hx + 17, hy + 6.5, 1.7, 1.0, 44, 61, () => INK);

    // Huge thick rounded ivory skull dome
    ell(hx + 1, hy - 7.5, 15.6, 12.6, 38, 65, (nx, ny, nz, x, y) => {
      const pit = hash2(x >> 1, y >> 1) > 0.88 ? -0.06 : 0;
      const spec = (nx < 0.0 && ny < -0.35 && nz > 0.55) ? 0.20 : 0;
      const L = clamp(0.46 - nx * 0.22 - ny * 0.54 + nz * 0.30 + pit + spec, 0, 1);
      return pick(rDome, L, x, y);
    });
    // Crown ring of bony osteoderm spikes & knobs around rim of dome!
    for (let k = 0; k < 5; k++) {
      const a = 2.0 + k * 0.42;
      const bx = hx - 1 + Math.cos(a) * 12;
      const by = hy - 2 + Math.sin(a) * 6;
      tube([[bx, by], [bx - 4.5 + k * 1.2, by + 2.5 - k * 0.5]],
        r => 2.8 - r * 1.4, 41 + k * 0.2, 66 + k,
        (r, nx, ny, nz, x, y) => pick(rDome, clamp(0.48 - ny * 0.3 + nz * 0.25, 0, 1), x, y));
    }
    // Fierce amber eye tucked under dome overhang
    ell(hx + 5.5, hy + 3.2, 3.0, 2.4, 47, 72, () => INK);
    ell(hx + 5.5, hy + 3.2, 2.1, 1.6, 48, 73, (nx, ny, nz, x, y) => pick(rEye, 0.72 - ny * 0.2, x, y, 0.4));
    put(Math.round(hx + 6), Math.round(hy + 3.5), 50, 73, INK);
    put(Math.round(hx + 4.5), Math.round(hy + 2.5), 51, 73, WHITE);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pachycephalosaurus_hi;
},
function(){
const therizinosaurus_hi = (() => {
  // テリジノサウルス 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const zBuf = new Float32Array(S * S);
  const pBuf = new Uint16Array(S * S);
  const cBuf = new Uint32Array(S * S);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(
    (a & 255) + ((b & 255) - (a & 255)) * t,
    ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t,
    ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t
  );
  const ramp = (stops, n = 9) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.13;
  const pick = (r, v, x, y, amt = 1) => r[clamp(Math.floor((v + dth(x, y) * amt) * r.length), 0, r.length - 1)];

  const tuftTex = (x, y) => {
    const gy = y * 0.16, row = Math.floor(gy);
    const fx = x * 0.22 + (row & 1 ? 0.5 : 0);
    const cx = fx - Math.floor(fx) - 0.5, cy = gy - row - 0.5;
    return 0.12 - Math.abs(cx) * 0.28 - cy * 0.14;
  };

  // Fluffy rust & cream feathered body, long neck, 3 gigantic white scythe claws per arm!
  const INK = hex("#1d131a");
  const rRust = ramp(["#3a1612", "#5d2218", "#883220", "#b64a2a", "#da6b38", "#f09456", "#fabf84"], 9);
  const rCream = ramp(["#7e6c54", "#a49276", "#c6b692", "#e2d6b8", "#f4ecd4", "#fff9ea"], 8);
  const rClaw = ramp(["#788492", "#a8b6c4", "#ced9e4", "#e8eff5", "#ffffff"], 7);
  const rClawD = ramp(["#566270", "#7c8a98", "#a4b2c0", "#c8d4de"], 5);
  const rLeg = ramp(["#4e3c28", "#745a3a", "#9c7b50", "#c29c6a"], 6);
  const rBeak = ramp(["#8a5a14", "#c88e24", "#f0be3c", "#ffe688"], 5);
  const WHITE = hex("#ffffff");

  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function put(x, y, z, p, c) {
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z <= zBuf[i]) return;
    zBuf[i] = z; pBuf[i] = p; cBuf[i] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }

  function tube(pts, rFn, zBase, part, colFn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const t0 = s / (pts.length - 1), t1 = (s + 1) / (pts.length - 1);
      const rm = Math.max(rFn(t0), rFn(t1)) + 2;
      const x0 = Math.max(3, Math.floor(Math.min(a[0], b[0]) - rm));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(a[0], b[0]) + rm));
      const y0 = Math.max(3, Math.floor(Math.min(a[1], b[1]) - rm));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(a[1], b[1]) + rm));
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1);
          const tt = t0 + (t1 - t0) * u;
          const r = rFn(tt);
          const ex = px - (a[0] + dx * u), ey = py - (a[1] + dy * u);
          const d2 = ex * ex + ey * ey;
          if (d2 > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const c = colFn(tt, ex / (r || 1), ey / (r || 1), nz, x, y);
          if (c) put(x, y, zBase + nz * r * 0.9, part, c);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, zBase, part, colFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1)), x1 = Math.min(S - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1)), y1 = Math.min(S - 4, Math.ceil(cy + ry + 1));
    const mr = Math.max(rx, ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) continue;
        const nz = Math.sqrt(1 - d2);
        const c = colFn(nx, ny, nz, x, y);
        if (c) put(x, y, zBase + nz * mr, part, c);
      }
    }
  }

  // Three gigantic razor-curved ivory scythe claws with dark separation!
  function drawClaws(hx, hy, lift, zBase, partBase, dark) {
    for (let k = 0; k < 3; k++) {
      const a = -0.58 + k * 0.46 - lift * 0.14;
      const len = 37 - k * 2.5;
      const mx = hx + Math.cos(a) * len * 0.55;
      const my = hy + Math.sin(a) * len * 0.55 - 4.0;
      const ex = hx + Math.cos(a + 0.34) * len;
      const ey = hy + Math.sin(a + 0.34) * len + 6.5;
      tube([[hx, hy + k * 2.8], [mx, my], [ex, ey]],
        r => 2.9 * Math.pow(1 - r * 0.85, 1.05) + 0.3, zBase + (2 - k) * 0.8, partBase + k,
        (r, nx, ny, nz, x, y) => {
          const stri = Math.sin(nx * 5) * 0.05;
          return pick(dark ? rClawD : rClaw, clamp(0.42 - ny * 0.50 + r * 0.28 + nz * 0.22 + stri, 0, 1), x, y, 0.5);
        });
    }
  }

  function finish() {
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(S - 2, bx1 + 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const c = cBuf[i];
        if (!c) {
          let nz = -1e9, nc = 0, dy = 0;
          if (zBuf[i - 1] > nz) { nz = zBuf[i - 1]; nc = cBuf[i - 1]; dy = 0; }
          if (zBuf[i + 1] > nz) { nz = zBuf[i + 1]; nc = cBuf[i + 1]; dy = 0; }
          if (zBuf[i - S] > nz) { nz = zBuf[i - S]; nc = cBuf[i - S]; dy = -1; }
          if (zBuf[i + S] > nz) { nz = zBuf[i + S]; nc = cBuf[i + S]; dy = 1; }
          if (nc) out[i] = mix(nc, INK, dy > 0 ? 0.60 : 0.78);
          continue;
        }
        const p = pBuf[i], z = zBuf[i];
        let ao = 0;
        if (pBuf[i - 1] && pBuf[i - 1] !== p && zBuf[i - 1] > z + 1.8) ao += 0.16;
        if (pBuf[i + 1] && pBuf[i + 1] !== p && zBuf[i + 1] > z + 1.8) ao += 0.16;
        if (pBuf[i - S] && pBuf[i - S] !== p && zBuf[i - S] > z + 1.8) ao += 0.18;
        if (pBuf[i + S] && pBuf[i + S] !== p && zBuf[i + S] > z + 1.8) ao += 0.14;
        out[i] = ao > 0 ? mix(c, INK, Math.min(0.54, ao)) : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const neckSway = Math.sin(ph) * 6.5;
    const armL = Math.max(0, Math.sin(ph)) * 1.8;
    const armR = Math.max(0, Math.sin(ph + Math.PI)) * 1.8;

    zBuf.fill(-1e9); pBuf.fill(0); cBuf.fill(0); out.fill(0);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;

    // 1. Far arm + 3 huge scythe claws rising behind chest
    const baX = 100, baY = 80 - armR * 8.5;
    tube([[84, 78], [baX, baY]], r => 5.2 - r * 1.0, 10, 2,
      (r, nx, ny, nz, x, y) => pick(rRust, clamp(0.32 - ny * 0.25 + nz * 0.2, 0, 1), x, y));
    drawClaws(baX + 2, baY, armR, 12, 4, true);

    // 2. Far feathered thigh & scaly avian foot
    tube([[65, 104], [63, 121], [67, 136]], r => 9.0 - r * 3.4, 14, 10,
      (r, nx, ny, nz, x, y) => r > 0.62
        ? pick(rLeg, clamp(0.38 - nx * 0.2 + nz * 0.22, 0, 1), x, y)
        : pick(rRust, clamp(0.30 + nz * 0.2, 0, 1), x, y));
    ell(71, 137, 8.6, 3.6, 15, 11, (nx, ny, nz, x, y) => pick(rLeg, clamp(0.38 - ny * 0.25, 0, 1), x, y));

    // 3. Fluffy shaggy tail fan sweeping left
    tube([[56, 98], [34, 106], [19, 110]], r => 12.2 * (1 - r * 0.56) + 2.0, 18, 15,
      (r, nx, ny, nz, x, y) => {
        const tf = tuftTex(x, y);
        return pick(r > 0.52 ? rCream : rRust, clamp(0.50 - ny * 0.35 + nz * 0.25 + tf * 0.6, 0, 1), x, y);
      });
    // Jagged feather tail plumes
    for (let k = 0; k < 4; k++) {
      tube([[28 - k * 3, 103 + k * 2.5], [16 - k * 2, 99 + k * 5.2]],
        r => 2.8 - r * 1.4, 19, 16 + k,
        (r, nx, ny, nz, x, y) => pick(k < 2 ? rRust : rCream, 0.58 - r * 0.15, x, y));
    }

    // 4. Rotund upright pot-bellied feathered torso
    ell(71, 94, 25.5, 27.5, 22, 20, (nx, ny, nz, x, y) => {
      const tf = tuftTex(x, y);
      const border = nx + ny * 0.12 - 0.08 + Math.sin(y * 0.22) * 0.08;
      if (border > 0 && ny > -0.55) {
        if (border < 0.18 && (BY[(y & 3) * 4 + (x & 3)] / 16) > border / 0.18) {
          return pick(rRust, clamp(0.46 - ny * 0.35 + nz * 0.25 + tf * 0.55, 0, 1), x, y);
        }
        return pick(rCream, clamp(0.68 - ny * 0.35 + nz * 0.22 + tf * 0.55, 0, 1), x, y);
      }
      return pick(rRust, clamp(0.50 - nx * 0.22 - ny * 0.42 + nz * 0.26 + tf * 0.65, 0, 1), x, y);
    });

    // 5. Tall graceful upright feathered S-neck
    const hx = 92 + neckSway, hy = 31;
    tube([
      [78, 72],
      [83 + neckSway * 0.4, 51],
      [hx, hy + 5]
    ], r => 10.6 - r * 3.0, 25, 25, (r, nx, ny, nz, x, y) => {
      const tf = tuftTex(x, y);
      if (nx > 0.24) return pick(rCream, clamp(0.66 - nx * 0.22 + nz * 0.24 + tf * 0.45, 0, 1), x, y);
      return pick(rRust, clamp(0.50 - nx * 0.26 + nz * 0.28 + tf * 0.5, 0, 1), x, y);
    });

    // 6. Small refined head, swept feathery crest, slender beak & amber eye
    for (let k = 0; k < 3; k++) {
      tube([[hx - 5, hy - 2 - k * 2], [hx - 14 - k, hy - 7 - k * 3]],
        r => 2.8 - r * 1.4, 28, 28 + k, () => pick(rRust, 0.55 + k * 0.08, k, 0, 0.3));
    }
    ell(hx + 2, hy, 10.8, 8.6, 30, 32, (nx, ny, nz, x, y) => {
      const tf = tuftTex(x, y);
      return pick(ny > 0.45 ? rCream : rRust, clamp(0.52 - ny * 0.38 + nz * 0.28 + tf * 0.35, 0, 1), x, y);
    });
    tube([[hx + 9, hy], [hx + 20, hy + 3.5]], r => 4.2 - r * 2.1, 31, 33,
      (r, nx, ny, nz, x, y) => pick(rBeak, clamp(0.58 - ny * 0.36 + nz * 0.24, 0, 1), x, y));
    ell(hx + 4.5, hy - 1.5, 2.7, 2.5, 39, 34, () => INK);
    ell(hx + 4.5, hy - 1.5, 1.8, 1.7, 40, 35, (nx, ny, nz, x, y) => pick(rBeak, 0.72, x, y, 0.3));
    put(Math.round(hx + 5), Math.round(hy - 1.5), 41, 35, INK);
    put(Math.round(hx + 3.5), Math.round(hy - 2.5), 42, 35, WHITE);

    // 7. Foreground sturdy leg & scaled foot
    tube([[73, 105], [73, 122], [80, 138]], r => 9.8 - r * 3.8, 34, 40,
      (r, nx, ny, nz, x, y) => r > 0.62
        ? pick(rLeg, clamp(0.56 - nx * 0.24 + nz * 0.24 + Math.sin(y * 1.1) * 0.06, 0, 1), x, y)
        : pick(rRust, clamp(0.46 - nx * 0.25 + nz * 0.26, 0, 1), x, y));
    ell(84, 139, 9.2, 3.8, 34.4, 40, (nx, ny, nz, x, y) => pick(rLeg, clamp(0.52 - ny * 0.28 + nz * 0.22, 0, 1), x, y));

    // 8. Foreground muscular arm holding 3 GIGANTIC razor-like white scythe claws!
    const faX = 96, faY = 86 - armL * 9.0;
    tube([[74, 83], [86, 87 - armL * 4.6], [faX, faY]],
      r => 6.8 - r * 1.4, 38, 50,
      (r, nx, ny, nz, x, y) => pick(rRust, clamp(0.52 - ny * 0.35 + nz * 0.26 + tuftTex(x, y) * 0.4, 0, 1), x, y));
    drawClaws(faX + 2, faY, armL, 41, 52, false);

    finish();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return therizinosaurus_hi;
}
]);
