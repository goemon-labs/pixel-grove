window.pixelBatch("2181-16bit",[
function(){
const lotusleaf_16bit = (() => {
  // ハスの葉　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [15, 36, 32],      // 1: K crisp dark forest-teal outline
    [18, 66, 46],      // 2: underside curled lip shadow
    [22, 98, 56],      // 3: deep valley green
    [34, 138, 68],     // 4: rich lotus leaf shadow green
    [54, 178, 76],     // 5: mid vibrant emerald-green
    [94, 212, 88],     // 6: sunlit lime-green ridge
    [148, 238, 114],   // 7: crisp highlight / pale vein
    [198, 250, 152],   // 8: bright sunlit crest / rim glint
    [116, 152, 68],    // 9: center navel warm ochre-green
    [76, 110, 50],     // 10: center navel inner depression
  ];

  const mask = new Uint8Array(S * S);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const VEINS = 11;
  const TAU = Math.PI * 2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    mask.fill(0);
    grid.fill(0);

    const cx = 33.5;
    const cy = 32.0;
    const rxBase = 26.5;
    const ryBase = 20.5;
    const navelX = cx;
    const navelY = cy - 1.5;

    // 1. Build wavy circular lotus leaf top silhouette
    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const dx = (x - cx) / rxBase;
        const dy = (y - cy) / ryBase;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);

        // Outward traveling shallow ripple modifies scalloped wavy rim slightly
        const rimWave = Math.sin(phase - 3.6);
        const scallop =
          0.068 * Math.sin(ang * 9 + 0.4) +
          0.032 * Math.cos(ang * 13 - 0.8) +
          0.022 * Math.sin(phase - ang * 3.0);
        const maxR = 0.94 + scallop + 0.02 * rimWave * Math.sin(ang * 5);

        if (r <= maxR) {
          // Slight vertical flex displacement shifting top edge softly
          const flex = Math.round(1.1 * Math.sin(phase - r * 4.2) * r);
          const ty = y + flex;
          if (ty >= 3 && ty < S - 4) {
            mask[ty * S + x] = 1;
          }
        }
      }
    }

    // 2. Underside thick curled lip along bottom edge for 16bit 3D depth
    for (let y = 4; y <= S - 4; y++) {
      for (let x = 4; x <= S - 4; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        // Extend 3px downward on lower rim edge
        const isLowerHalf = y > cy + 2;
        if (isLowerHalf) {
          for (let k = 1; k <= 3; k++) {
            const ty = y + k;
            if (ty < S - 2 && !mask[ty * S + x]) {
              const ang = Math.atan2((y - cy) / ryBase, (x - cx) / rxBase);
              const lipShade = k === 1 ? 3 : 2;
              // Slightly brighter underside fold where scalloped rim curls upward
              grid[ty * S + x] = (k === 1 && Math.sin(ang * 9 + 0.4) > 0.35) ? 4 : lipShade;
            }
          }
        }
      }
    }

    // 3. Shade top surface with radiating pleated veins & outward traveling ripple
    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;

        const nx = (x - navelX) / rxBase;
        const ny = (y - navelY) / ryBase;
        const r = Math.hypot(nx, ny);
        const ang = Math.atan2(ny, nx);

        // Shallow outward-traveling circular wave
        const wave = Math.sin(phase - r * 5.6);
        const waveSlope = Math.cos(phase - r * 5.6);

        // Primary radiating vein pattern (slightly curved)
        const vCoord = ((ang + Math.PI) / TAU) * VEINS + 0.14 * Math.sin(r * 3.2) + 0.25;
        const vFrac = vCoord - Math.floor(vCoord);
        const vDist = Math.abs(vFrac - 0.5) * 2; // 0 = center between veins, 1 = on vein

        // Secondary forked veins near outer third of the leaf
        const vSubCoord = ((ang + Math.PI) / TAU) * (VEINS * 2) + 0.14 * Math.sin(r * 3.2) + 0.25;
        const vSubDist = Math.abs((vSubCoord - Math.floor(vSubCoord)) - 0.5) * 2;
        const subVein = r > 0.52 && vSubDist > 0.87 - r * 0.04;

        // Global light from upper-left (-0.65, -0.76)
        const sun = -(nx * 0.55 + ny * 0.65);

        // Height/slope shading for pleated lotus lobes
        const pleat = Math.sin((vFrac - 0.5) * TAU);
        let shade = 0.25 + sun * 0.55 + waveSlope * 0.42 * (0.35 + 0.65 * r) + pleat * 0.22;

        // Slightly deepen inner bowl depression
        if (r < 0.28) shade -= (0.28 - r) * 1.4;
        // Subtle crisp rim highlight around upper scalloped edge
        const isEdge = !mask[idx - 1] || !mask[idx + 1] || !mask[idx - S] || !mask[idx + S];
        if (isEdge) {
          if (ny < 0.15) shade += 0.55;
          else if (ny > 0.55) shade -= 0.35;
        }

        let c = 5;
        if (shade < -0.35) c = 3;
        else if (shade < 0.05) c = 4;
        else if (shade < 0.48) c = 5;
        else if (shade < 0.82) c = 6;
        else c = 7;

        // Crisp highlighted rim on sunlit wave crests
        if (wave > 0.72 && r > 0.22 && r < 0.88 && sun > -0.25) {
          c = Math.min(8, Math.max(c, 7));
        }

        // Draw crisp pale radiating veins from center depression toward edge
        const mainVeinWidth = 0.91 - (1 - r) * 0.05;
        if (r > 0.11 && r < 0.91 && vDist > mainVeinWidth) {
          c = wave > 0.2 || sun > 0 ? 7 : 6;
          if (wave > 0.65 && sun > -0.1) c = 8;
        } else if (r > 0.14 && r < 0.84 && vDist > mainVeinWidth - 0.12) {
          // Thin darker valley shadow beside each raised vein for 3D crispness
          if (c > 3) c -= 1;
        } else if (subVein && r < 0.88) {
          c = Math.max(c, 6);
        }

        // Center umbilicus/navel depression where veins meet
        if (r < 0.065) {
          c = 10;
        } else if (r < 0.125) {
          c = (ny < 0 && nx < 0.08) ? 9 : 4;
          if (r < 0.095 && ny > 0.01) c = 10;
        }

        // Scalloped upper rim bright highlight lip
        if (isEdge && !mask[idx - S] && ny < 0.35) {
          c = Math.max(c, 7);
          if (sun > 0.25) c = 8;
        }

        // Slight inner fold contour shadow along upper-left interior edge
        if (isEdge && mask[idx - S] && ny > 0.55) {
          c = 3;
        }

        grid[idx] = c;
      }
    }

    // 4. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lotusleaf_16bit;
},
function(){
const eucalyptus_16bit = (() => {
  // ユーカリ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [26, 26, 36],      // 1: K crisp dark slate-plum outline
    // Reddish-brown stem
    [82, 34, 34],      // 2: stem dark shadow
    [138, 56, 48],     // 3: stem mid reddish-brown
    [186, 86, 68],     // 4: stem sunlit highlight
    // Front silver-green leaf face
    [44, 86, 78],      // 5: front dark edge/shadow
    [72, 128, 114],    // 6: front mid silver-green
    [114, 174, 152],   // 7: front bright frosted sage
    [168, 218, 198],   // 8: front sunlit pale mint sheen
    [214, 244, 232],   // 9: front specular highlight
    // Underside pale blue-silver leaf back
    [68, 98, 116],     // 10: back deep cool shadow
    [108, 146, 166],   // 11: back mid pale blue-silver
    [156, 192, 208],   // 12: back bright frosted underside
    [198, 226, 238],   // 13: back raised midrib / rim highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function stemPt(u, phase) {
    // Base lower-left (16, 54) -> tip upper-right (50, 16), stronger sway near tip
    const sway = Math.sin(phase - u * 1.4) * (1.1 + u * u * 3.2);
    const bx = 16 + u * 34 + Math.sin(u * 2.2) * 1.6;
    const by = 54 - u * 38 - Math.sin(u * 2.0) * 1.1;
    return [bx + sway * 0.68, by + sway * 0.52];
  }

  function drawLeaf(cx, cy, ang, rx, ry, flipCos, showBackBias) {
    // flipCos in [-1..1]: negative = underside revealed, positive = front face
    const effectiveCos = flipCos;
    const isBack = effectiveCos < 0;
    const widthScale = Math.max(0.28, Math.abs(effectiveCos));
    const effRx = rx * widthScale;
    const effRy = ry;

    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(Math.max(effRx, effRy) + 2);
    const lMask = new Uint8Array((rad * 2 + 1) * (rad * 2 + 1));
    const w = rad * 2 + 1;

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        // Rotate into leaf local coords (x = across, y = along from base)
        const lx = dx * cA + dy * sA;
        const ly = -dx * sA + dy * cA;
        // Classic coin-shaped rounded eucalyptus leaf, slight heart/flat notch at stem base
        const u = lx / effRx;
        const v = ly / effRy;
        const baseIndent = v > 0.55 ? 0.14 * (1 - Math.min(1, Math.abs(u) * 2.2)) : 0;
        if (u * u + v * v <= 1.0 - baseIndent) {
          lMask[(dy + rad) * w + (dx + rad)] = 1;
        }
      }
    }

    // Stamp 1px internal separator outline around leaf before filling (for clear pair separation)
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (lMask[mi]) continue;
        if (
          (dx > -rad && lMask[mi - 1]) ||
          (dx < rad && lMask[mi + 1]) ||
          (dy > -rad && lMask[mi - w]) ||
          (dy < rad && lMask[mi + w])
        ) {
          setPx(cx + dx, cy + dy, 1);
        }
      }
    }

    // Fill leaf with frosted 16bit silver-green (front) or pale blue-silver (back)
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!lMask[mi]) continue;
        const lx = dx * cA + dy * sA;
        const ly = -dx * sA + dy * cA;
        const u = lx / effRx;
        const v = ly / effRy;

        const isEdge =
          dx === -rad || dx === rad || dy === -rad || dy === rad ||
          !lMask[mi - 1] || !lMask[mi + 1] || !lMask[mi - w] || !lMask[mi + w];
        const sun = -(dx * 0.55 + dy * 0.72) / Math.max(1, ry);
        const onMidrib = Math.abs(u) < (isBack ? 0.16 : 0.13) && v > -0.78 && v < 0.85;

        let c;
        if (!isBack) {
          c = 7;
          if (sun > 0.32) c = 8;
          else if (sun < -0.22) c = 6;
          if (isEdge) {
            c = sun > 0.25 ? 8 : (sun < -0.15 ? 5 : 6);
          }
          if (sun > 0.56 && !isEdge && v < 0.2) c = 9;
          if (onMidrib) c = sun > 0.1 ? 9 : 8;
          // Slight subtle rim glint when close to turning edge-on
          if (widthScale < 0.48 && sun > 0) c = 8;
        } else {
          // Pale cool blue-silver underside with slightly more prominent raised midrib
          c = 11;
          if (sun > 0.24) c = 12;
          else if (sun < -0.26) c = 10;
          if (isEdge) {
            c = sun > 0.2 ? 12 : 10;
          }
          if (onMidrib) c = 13;
          // Slight powdery glow along upper back half
          if (showBackBias > 0.5 && !isEdge && sun > 0.45) c = 13;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Precompute stem points
    const stemNodes = [];
    for (let i = 0; i <= 40; i++) {
      stemNodes.push(stemPt(i / 40, phase));
    }

    // Opposite pairs of round silver-green leaves along stem (base -> tip)
    const pairs = [
      { u: 0.20, rx: 7.4, ry: 8.2, angL: -2.05, angR: 0.92 },
      { u: 0.42, rx: 7.2, ry: 8.0, angL: -2.10, angR: 0.88 },
      { u: 0.64, rx: 6.5, ry: 7.3, angL: -2.16, angR: 0.82 },
      { u: 0.85, rx: 5.5, ry: 6.3, angL: -2.22, angR: 0.78 },
    ];

    // Draw leaves behind stem first? Slightly tuck pair bases around stem
    // Draw stem backbone first for pairs facing forward, or alternate left/right layering
    for (let p = 0; p < pairs.length; p++) {
      const pr = pairs[p];
      const [sx, sy] = stemPt(pr.u, phase);
      const [tx, ty] = stemPt(Math.min(1, pr.u + 0.04), phase);
      const stemAng = Math.atan2(ty - sy, tx - sx);
      const tiltWave = Math.sin(phase - pr.u * 1.4) * (0.04 + pr.u * pr.u * 0.28);

      // Wave flips each pair sequentially from base to tip so undersides peek in order!
      const flipValL = Math.cos(phase - p * 1.15 - 0.35);
      const flipValR = Math.cos(phase - p * 1.15 - 1.25);

      // Deeper turn amplitude toward tip, base tilts gently showing edge/back briefly
      const effCosL = (0.35 - pr.u * 0.15) + flipValL * (0.58 + pr.u * 0.36);
      const effCosR = (0.35 - pr.u * 0.15) + flipValR * (0.58 + pr.u * 0.36);

      const nLx = Math.cos(stemAng - 1.52);
      const nLy = Math.sin(stemAng - 1.52);
      const nRx = Math.cos(stemAng + 1.52);
      const nRy = Math.sin(stemAng + 1.52);

      // Draw short reddish-brown petiole stubs + left/right leaves flanking the node
      const offL = pr.ry * 0.88;
      const offR = pr.ry * 0.88;
      const lcx = sx + nLx * offL, lcy = sy + nLy * offL;
      const rcx = sx + nRx * offR, rcy = sy + nRy * offR;
      for (let s = 1; s <= 4; s++) {
        const f = s / 5;
        setPx(sx + (lcx - sx) * f, sy + (lcy - sy) * f, 3);
        setPx(sx + (rcx - sx) * f, sy + (rcy - sy) * f, 3);
      }
      drawLeaf(
        lcx, lcy,
        stemAng + pr.angL + tiltWave,
        pr.rx, pr.ry,
        Math.max(-1, Math.min(1, effCosL)),
        p / 3
      );
      drawLeaf(
        rcx, rcy,
        stemAng + pr.angR + tiltWave,
        pr.rx, pr.ry,
        Math.max(-1, Math.min(1, effCosR)),
        p / 3
      );
    }

    // Small sprouting tip leaves right at the apex
    const [tipX, tipY] = stemPt(0.99, phase);
    const [prevX, prevY] = stemPt(0.92, phase);
    const tipAng = Math.atan2(tipY - prevY, tipX - prevX);
    const tipFlip = Math.cos(phase - 4.2);
    drawLeaf(
      tipX + Math.cos(tipAng - 0.52) * 3.8,
      tipY + Math.sin(tipAng - 0.52) * 3.8,
      tipAng + 0.9, 3.6, 4.4, Math.max(-1, Math.min(1, -0.15 + tipFlip * 0.9)), 1
    );
    drawLeaf(
      tipX + Math.cos(tipAng + 0.52) * 3.8,
      tipY + Math.sin(tipAng + 0.52) * 3.8,
      tipAng - 0.9, 3.6, 4.4, Math.max(-1, Math.min(1, 0.25 + tipFlip * 0.85)), 1
    );

    // Draw slender reddish-brown stem cleanly across node centers
    for (let i = 0; i < stemNodes.length; i++) {
      const [sx, sy] = stemNodes[i];
      const u = i / 40;
      const thick = u < 0.38 ? 2 : 1;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > thick) continue;
          const c = (dx <= 0 && dy <= 0) ? 4 : ((dx >= 1 || dy >= 1) ? 2 : 3);
          setPx(sx + dx, sy + dy, c);
        }
      }
      // Core reddish-brown stroke
      setPx(sx, sy, u < 0.7 ? 3 : 4);
      setPx(sx - 1, sy, 4);
    }

    // Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eucalyptus_16bit;
},
function(){
const chameleonplant_16bit = (() => {
  // ドクダミ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 24, 34],      // 1: K crisp dark charcoal-plum outline
    // Reddish stem & subtle leaf rim tint
    [94, 32, 46],      // 2: stem dark crimson shadow
    [152, 54, 66],     // 3: stem mid reddish
    [206, 86, 92],     // 4: stem highlight
    // Deep green heart leaves
    [14, 52, 40],      // 5: leaf dark deep green
    [24, 88, 56],      // 6: leaf mid forest green
    [44, 134, 72],     // 7: leaf bright emerald green
    [92, 178, 96],     // 8: leaf sunlit vein / rim highlight
    // Pure creamy white 4 bracts (souhou)
    [154, 172, 198],   // 9: bract cool shadow crease
    [204, 218, 236],   // 10: bract soft blue-white mid shadow
    [238, 244, 252],   // 11: bract soft cream-white
    [255, 255, 255],   // 12: bract pure sunlit white
    // Central yellow spike (spadix)
    [164, 102, 22],    // 13: spike warm ochre shadow
    [224, 168, 30],    // 14: spike rich yellow
    [255, 220, 56],    // 15: spike bright sunny yellow
    [255, 248, 158],   // 16: spike cream-yellow highlight tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawHeartLeaf(cx, cy, scale, ang, swayY) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(16 * scale + 2);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        // Rotate so leaf tip points smoothly downward-outward (+y), twin rounded lobes at top (-y)
        const lx = (dx * cA + dy * sA) / (10.5 * scale);
        const ly = -((-dx * sA + dy * cA) / (10.5 * scale));
        // Classic plump rounded cordate heart curve: (x^2 + y^2 - 1)^3 - x^2*y^3 <= 0
        const hx = lx * 1.08;
        const hy = ly * 1.12 + 0.14;
        const a = hx * hx + hy * hy - 0.88;
        if (a * a * a - hx * hx * hy * hy * hy * 1.15 <= 0) {
          mask[(dy + rad) * w + (dx + rad)] = 1;
        }
      }
    }

    // Internal separator outline so overlapping stem/leaves stay crisp
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if (
          (dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) ||
          (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w])
        ) {
          setPx(cx + dx, cy + dy + swayY, 1);
        }
      }
    }

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const lx = (dx * cA + dy * sA) / (11.5 * scale);
        const ly = (-dx * sA + dy * cA) / (12.0 * scale);
        const isEdge =
          dx === -rad || dx === rad || dy === -rad || dy === rad ||
          !mask[mi - 1] || !mask[mi + 1] || !mask[mi - w] || !mask[mi + w];
        const sun = -(dx * 0.45 + dy * 0.75) / (12 * scale);

        let c = 6;
        if (sun > 0.25) c = 7;
        else if (sun < -0.3) c = 5;

        // Subtle reddish-burgundy leaf margin authentic to dokudami!
        if (isEdge) {
          c = (sun < -0.15) ? 2 : (Math.abs(lx) > 0.5 ? 3 : 5);
        } else {
          // Central vein & arching side veins
          const mainVein = Math.abs(lx) < 0.09 && ly > -0.35 && ly < 0.98;
          const sideVein =
            Math.abs(Math.abs(lx) - (0.36 + 0.16 * Math.sin(ly * 2.2))) < 0.075 &&
            ly > -0.25 && ly < 0.65;
          if (mainVein || sideVein) c = sun > -0.1 ? 8 : 7;
          else if (Math.abs(lx) < 0.18 && ly < 0.1 && ly > -0.35) c = 5;
        }
        setPx(cx + dx, cy + dy + swayY, c);
      }
    }
  }

  function drawBract(cx, cy, ang, len, wid, openAmt) {
    // Rounded ovate white petal-like bract radiating outward from flower center
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(Math.max(len, wid) + 3);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    const dist = 4.2 + openAmt * 2.6;
    const ox = cx + cA * dist;
    const oy = cy + sA * dist;

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = (dx * cA + dy * sA) / len;
        const v = (-dx * sA + dy * cA) / wid;
        // Plump softly rounded bract narrower slightly at inner base
        const widthMod = 1 - 0.18 * Math.max(0, -u);
        if (u * u + (v / widthMod) * (v / widthMod) <= 1.0) {
          mask[(dy + rad) * w + (dx + rad)] = 1;
        }
      }
    }

    // Internal dark outline separating the 4 overlapping bracts crisply
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if (
          (dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) ||
          (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w])
        ) {
          setPx(ox + dx, oy + dy, 1);
        }
      }
    }

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const u = (dx * cA + dy * sA) / len;
        const v = (-dx * sA + dy * cA) / wid;
        const isEdge =
          dx === -rad || dx === rad || dy === -rad || dy === rad ||
          !mask[mi - 1] || !mask[mi + 1] || !mask[mi - w] || !mask[mi + w];
        const sun = -(dx * 0.4 + dy * 0.72) / len;

        let c = 12;
        if (u < -0.45) c = 10; // shadow recessed toward spike center
        else if (u < -0.22) c = 11;
        else if (sun < -0.22) c = 11;

        if (isEdge) {
          c = (u < -0.2 || sun < -0.25) ? 9 : 10;
        } else if (Math.abs(v) < 0.08 && u > -0.55 && u < 0.65) {
          // Very faint cool mid crease
          c = u < 0 ? 10 : 11;
        }
        // Bright sunlit crescent at outer upper belly
        if (!isEdge && u > -0.1 && u < 0.68 && sun > 0.05 && Math.abs(v) < 0.7) c = 12;
        setPx(ox + dx, oy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Gentle open-and-close breathing of the 4 white bracts
    const open = 0.5 - 0.5 * Math.cos(phase);
    const leafFlex = Math.sin(phase - 0.6) * 1.4;
    const flowerBob = Math.sin(phase) * 0.8;

    const fx = 34;
    const fy = 22 + flowerBob;

    // 1. Lower stem behind leaves
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const sx = 34 + Math.sin(u * 2.2) * 2.2 - u * 1.5;
      const sy = 25 + flowerBob + u * 31;
      const w = u > 0.45 ? 1 : 1;
      setPx(sx - 1, sy, 4);
      setPx(sx, sy, 3);
      setPx(sx + w, sy, 2);
    }

    // 2. Two deep-green heart-shaped leaves flanking the reddish stem
    drawHeartLeaf(22, 46, 1.02, 0.42 + leafFlex * 0.05, leafFlex * 0.65);
    drawHeartLeaf(46, 48, 0.90, -0.46 - leafFlex * 0.05, -leafFlex * 0.45);

    // Foreground stem segment right where leaves attach
    for (let i = 4; i <= 22; i++) {
      const u = i / 32;
      const sx = 34 + Math.sin(u * 2.2) * 2.2 - u * 1.5;
      const sy = 25 + flowerBob + u * 31;
      setPx(sx - 1, sy, 4);
      setPx(sx, sy, 3);
      setPx(sx + 1, sy, 2);
    }

    // 3. Four rounded white bracts (back/top first, then sides, then bottom front!)
    const bractSpread = 0.94 + open * 0.13;
    drawBract(fx, fy, -Math.PI / 2, 7.6 * bractSpread, 7.0 * bractSpread, open);     // top
    drawBract(fx, fy, Math.PI, 8.2 * bractSpread, 7.0 * bractSpread, open);          // left
    drawBract(fx, fy, 0, 8.2 * bractSpread, 7.0 * bractSpread, open);                // right
    drawBract(fx, fy, Math.PI / 2, 7.6 * bractSpread, 6.9 * bractSpread, open * 0.9);// bottom

    // 4. Central upright yellow conical flower spike (spadix) rising prominently
    const spikeTopY = Math.round(fy - 7 - open * 1.6);
    const spikeBotY = Math.round(fy + 3);
    const spikeH = spikeBotY - spikeTopY;
    for (let y = spikeTopY - 1; y <= spikeBotY + 1; y++) {
      const u = (y - spikeTopY) / Math.max(1, spikeH);
      const halfW = y < spikeTopY || y > spikeBotY
        ? -1
        : Math.round(1.6 + Math.sin(Math.max(0, Math.min(1, u)) * Math.PI * 0.88) * 2.1);
      if (halfW < 0) continue;
      // Outline side pixels around spike so it pops crisply over pure white bracts
      setPx(fx - halfW - 1, y, 1);
      setPx(fx + halfW + 1, y, 1);
      if (y === spikeTopY) {
        for (let dx = -halfW; dx <= halfW; dx++) setPx(fx + dx, y - 1, 1);
      }
      if (y === spikeBotY) {
        for (let dx = -halfW; dx <= halfW; dx++) setPx(fx + dx, y + 1, 1);
      }
      for (let dx = -halfW; dx <= halfW; dx++) {
        // Textured golden yellow floret bumps
        const bump = ((dx + y) & 1) === 0;
        let c = 14;
        if (dx <= -1 && y <= spikeTopY + 3) c = 16;
        else if (dx <= 0) c = bump ? 16 : 15;
        else if (dx === halfW) c = 13;
        else c = bump ? 15 : 14;
        setPx(fx + dx, y, c);
      }
    }

    // 5. Crisp 1px outer chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chameleonplant_16bit;
},
function(){
const foxtailgrass_16bit = (() => {
  // エノコログサ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 36, 26],      // 1: K crisp dark olive-forest outline
    [22, 76, 40],      // 2: stem/leaf dark green shadow
    [40, 128, 52],     // 3: stem/leaf mid grass green
    [76, 178, 62],     // 4: stem/leaf sunlit green
    [122, 212, 78],    // 5: bright foxtail fur green
    [168, 236, 98],    // 6: sunlit fluffy bristle green
    [214, 250, 148],   // 7: soft bright bristle tip
    [244, 255, 206],   // 8: pale creamy bristle specular
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function quadPt(p0, p1, p2, u) {
    const v = 1 - u;
    return [
      v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
      v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]
    ];
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      setPx(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Stem sways progressively from base -> drooping foxtail head tip
    const swayTip = Math.sin(phase) * 4.4;
    const swayMid = Math.sin(phase - 0.55) * 1.6;
    // Outer soft bristles lag behind head motion!
    const hairLag = Math.sin(phase - 1.15);

    const p0 = [18, 59];
    const p1 = [14 + swayMid * 0.5, 34];
    const p2 = [25 + swayMid, 17];

    // 1. Two long slender arching grass blades off the lower stem
    const [laX, laY] = quadPt(p0, p1, p2, 0.24);
    const lSway = Math.sin(phase - 0.7) * 2.0;
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const [bx, by] = quadPt([laX, laY], [laX + 10, laY - 12], [laX + 27 + lSway, laY + 2 + lSway * 0.6], u);
      const thick = u < 0.4 ? 1.8 : (u < 0.75 ? 1.1 : 0.4);
      setPx(bx, by + 1, 2);
      setPx(bx, by, 3);
      if (thick >= 1.0) setPx(bx, by - 1, 4);
      if (thick >= 1.7) setPx(bx + 1, by - 1, 4);
    }

    const [lbX, lbY] = quadPt(p0, p1, p2, 0.42);
    const rSway = Math.sin(phase - 0.9) * 2.4;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const [bx, by] = quadPt([lbX, lbY], [lbX - 8, lbY - 10], [lbX - 11 + rSway * 0.5, lbY - 21 + rSway * 0.3], u);
      const thick = u < 0.45 ? 1.5 : 0.6;
      setPx(bx + 1, by, 2);
      setPx(bx, by, 3);
      if (thick >= 1.0) setPx(bx - 1, by, 4);
    }

    // 2. Slender curving green stem rising into the arching neck
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const [sx, sy] = quadPt(p0, p1, p2, u);
      setPx(sx + 1, sy, 2);
      setPx(sx, sy, 3);
      if (u < 0.75) setPx(sx - 1, sy, 4);
    }

    // 3. Arched cylindrical foxtail brush head curving rightward!
    const h0 = p2;
    const h1 = [38 + swayTip * 0.55, 11 + swayTip * 0.35];
    const h2 = [50 + swayTip, 26 + swayTip * 0.85];

    // Draw outer soft lagging bristles FIRST behind body core
    const bristlePairs = 20;
    for (let i = 0; i <= bristlePairs; i++) {
      const u = i / bristlePairs;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const [nxPt, nyPt] = quadPt(h0, h1, h2, Math.min(1, u + 0.04));
      const tx = nxPt - cx, ty = nyPt - cy;
      const tLen = Math.max(0.001, Math.hypot(tx, ty));
      const ux = tx / tLen, uy = ty / tLen;
      const nx = -uy, ny = ux;

      // Taper smoothly at both ends like a real cylindrical bristlegrass caterpillar
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const bLen = (5.0 + ((i * 7) % 3) * 0.8) * taper;

      // Delayed soft flutter tilts hairs backward/forward relative to tip sway
      const localLag = Math.sin(phase - 1.0 - u * 1.2) * (1.0 + u * 1.6);
      const hairSweepX = ux * (2.2 + localLag * 0.4);
      const hairSweepY = uy * (2.2 + localLag * 0.4) + hairLag * u * 1.0;

      for (const side of [-1, 1]) {
        const ex = cx + nx * side * bLen + hairSweepX;
        const ey = cy + ny * side * bLen + hairSweepY;
        const tipCol = side < 0 ? 7 : 5;
        drawLine(cx + nx * side * (bLen * 0.4), cy + ny * side * (bLen * 0.4), ex, ey, tipCol);
        // Compact bright tuft tip kept tightly anchored to the hair
        if (side < 0 && i % 3 === 0 && taper > 0.6) {
          setPx(ex, ey - 1, 8);
        }
      }
    }

    // Draw plump inner fuzzy cylindrical core over bristle bases
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const rad = 1.6 + 4.0 * taper;
      const rInt = Math.ceil(rad);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const sun = -(dx * 0.45 + dy * 0.8) / Math.max(1, rad);
          // Fluffy textured pixel dithering
          const grain = (((Math.round(cx + dx) * 3 + Math.round(cy + dy) * 5) ^ (i * 7)) & 3);
          let c = 5;
          if (sun > 0.42) c = grain < 2 ? 7 : 6;
          else if (sun > 0.0) c = grain === 0 ? 6 : 5;
          else if (sun > -0.45) c = grain === 0 ? 5 : 4;
          else c = grain < 2 ? 3 : 4;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }

    // Highlighted fluffy inner streaks sweeping softly across top face of the head
    for (let i = 3; i < 33; i += 2) {
      const u = i / 36;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const glint = Math.sin(phase - u * 4.0);
      setPx(cx - 1, cy - 2, glint > 0.25 ? 8 : 7);
      if (glint > 0.5) setPx(cx, cy - 3, 8);
    }

    // 4. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foxtailgrass_16bit;
},
function(){
const mapleseed_16bit = (() => {
  // カエデの種　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 22, 28],      // 1: K crisp dark burgundy-brown outline
    // Seed pods (two joined plump nuts)
    [98, 42, 34],      // 2: seed dark chestnut shadow
    [156, 76, 54],     // 3: seed warm terracotta mid
    [206, 122, 82],    // 4: seed bright sunlit tan-rose
    [244, 186, 134],   // 5: seed specular highlight
    // Pale red papery maple wings (samara)
    [152, 54, 66],     // 6: wing leading-edge dark rose vein
    [198, 86, 94],     // 7: wing warm muted coral shadow
    [232, 130, 132],   // 8: wing mid pale red
    [250, 178, 174],   // 9: wing light salmon-pink membrane
    [255, 222, 214],   // 10: wing crisp sunlit blush highlight
  ];

  const grid = new Uint8Array(S * S);
  const wMask = new Uint8Array(S * S);
  const wCol = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  // Fast inverse-mapped wing rasterizer (zero gaps, <0.3ms/frame!)
  function drawWing(baseX, baseY, side, yawCos, brightBias, tiltAng) {
    wMask.fill(0);
    const widthScale = Math.max(0.34, Math.abs(yawCos));
    const cT = Math.cos(-tiltAng), sT = Math.sin(-tiltAng);

    // Exact inverse of:
    //   lx = side * (u * 0.72 + v * 0.42) * widthScale
    //   ly = -u * 0.72 + v * 0.56
    const invDet = 1.0 / (0.72 * 0.56 + 0.42 * 0.72); // 1 / 0.7056
    const maxLen = 28.5;

    const xMin = Math.max(2, Math.floor(baseX - 30));
    const xMax = Math.min(S - 3, Math.ceil(baseX + 30));
    const yMin = Math.max(2, Math.floor(baseY - 30));
    const yMax = Math.min(S - 3, Math.ceil(baseY + 8));

    for (let py = yMin; py <= yMax; py++) {
      const dy = py - baseY;
      const row = py * S;
      for (let px = xMin; px <= xMax; px++) {
        const dx = px - baseX;
        const rx = dx * cT - dy * sT;
        const ry = dx * sT + dy * cT;

        const mx = (rx / widthScale) * side;
        const u = (0.56 * mx - 0.42 * ry) * invDet;
        if (u < 0 || u > maxLen) continue;
        const v = (0.72 * mx + 0.72 * ry) * invDet;

        const t = u / maxLen;
        const topEdge = -2.4 - Math.sin(t * Math.PI * 0.92) * 3.0;
        const botEdge = 1.8 + Math.pow(Math.sin(t * Math.PI), 0.7) * 8.8 * (0.4 + 0.6 * t);
        if (v < topEdge || v > botEdge) continue;

        const idx = row + px;
        wMask[idx] = 1;

        const edgeRatio = (v - topEdge) / Math.max(0.5, botEdge - topEdge);
        const vein1 = Math.abs(edgeRatio - 0.34 - Math.sin(t * 2.2) * 0.04) < 0.055 && t > 0.14 && t < 0.88;
        const vein2 = Math.abs(edgeRatio - 0.58 - Math.sin(t * 2.5) * 0.06) < 0.05 && t > 0.24 && t < 0.84;
        const vein3 = Math.abs(edgeRatio - 0.80) < 0.05 && t > 0.35 && t < 0.78;

        let c = 8;
        if (edgeRatio < 0.20) c = brightBias > 0 ? 7 : 6;
        else if (vein1 || vein2 || vein3) c = brightBias > 0 ? 7 : 6;
        else if (brightBias > 0.2) c = edgeRatio > 0.66 ? 10 : 9;
        else if (brightBias < -0.2) c = edgeRatio > 0.72 ? 8 : 7;
        else c = edgeRatio > 0.54 ? 9 : 8;

        if (edgeRatio < 0.10 && brightBias > 0.05 && t > 0.15 && t < 0.85) c = 8;
        wCol[idx] = c;
      }
    }

    // Internal dark outline separating wing cleanly from overlapping seed/other wing
    for (let y = yMin - 1; y <= yMax + 1; y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = xMin - 1; x <= xMax + 1; x++) {
        if (x < 2 || x >= S - 2) continue;
        const idx = y * S + x;
        if (wMask[idx]) continue;
        if (wMask[idx - 1] || wMask[idx + 1] || wMask[idx - S] || wMask[idx + S]) {
          grid[idx] = 1;
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * S;
      for (let x = xMin; x <= xMax; x++) {
        const idx = row + x;
        if (wMask[idx]) grid[idx] = wCol[idx];
      }
    }
  }

  function drawSeedPod(cx, cy, r) {
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx / r, dy / (r * 1.1));
        if (d > 1.0 && d <= 1.24) setPx(cx + dx, cy + dy, 1);
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx / r, dy / (r * 1.1));
        if (d > 1.0) continue;
        const sun = -(dx * 0.55 + dy * 0.72) / r;
        let c = 3;
        if (sun > 0.55) c = 5;
        else if (sun > 0.15) c = 4;
        else if (sun < -0.35) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const bobX = Math.round(Math.sin(phase) * 2.2);
    const bobY = Math.round(Math.sin(phase * 2) * 1.6);
    const tilt = Math.sin(phase) * 0.14;

    const turn = Math.sin(phase);
    const yawL = Math.cos(turn * 0.85 - 0.18);
    const yawR = Math.cos(turn * 0.85 + 0.18);
    const leftFront = turn >= 0;

    const cx = 33.5 + bobX;
    const cy = 44.0 + bobY;
    const seedSep = 5.2 * Math.max(0.65, Math.abs(Math.cos(turn * 0.55)));

    const lSeedX = cx - seedSep;
    const lSeedY = cy - Math.sin(tilt) * seedSep;
    const rSeedX = cx + seedSep;
    const rSeedY = cy + Math.sin(tilt) * seedSep;

    if (leftFront) {
      drawWing(rSeedX, rSeedY - 1, 1, yawR * 0.82, -0.35 - 0.35 * turn, tilt);
      drawSeedPod(rSeedX, rSeedY, 5.2);
      drawWing(lSeedX, lSeedY - 1, -1, 0.55 + 0.45 * yawL, 0.42 + 0.35 * turn, tilt);
      drawSeedPod(lSeedX, lSeedY, 5.9);
    } else {
      drawWing(lSeedX, lSeedY - 1, -1, yawL * 0.82, -0.35 + 0.35 * turn, tilt);
      drawSeedPod(lSeedX, lSeedY, 5.2);
      drawWing(rSeedX, rSeedY - 1, 1, 0.55 + 0.45 * yawR, 0.42 - 0.35 * turn, tilt);
      drawSeedPod(rSeedX, rSeedY, 5.9);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mapleseed_16bit;
},
function(){
const stunstatus_16bit = (() => {
  // 気絶状態　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 18, 42],      // 1: K crisp dark indigo-brown outline
    // Tilted blue elliptical orbit ring
    [18, 48, 118],     // 2: orbit back/shadow deep cobalt
    [32, 92, 198],     // 3: orbit mid royal blue
    [76, 162, 248],    // 4: orbit bright sky blue
    [156, 224, 255],   // 5: orbit crisp front highlight
    // 3D five-pointed yellow stars
    [136, 70, 14],     // 6: star lower facet bronze-amber
    [198, 120, 20],    // 7: star mid shadow orange-gold
    [244, 184, 34],    // 8: star warm rich gold
    [255, 226, 72],    // 9: star bright sunny yellow
    [255, 250, 178],   // 10: star top-left facet lemon highlight
    [255, 255, 244],   // 11: star crisp white specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function orbitPt(ang, cx, cy, rx, ry, tilt) {
    const lx = Math.cos(ang) * rx;
    const ly = Math.sin(ang) * ry;
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    return [cx + lx * cT - ly * sT, cy + lx * sT + ly * cT, Math.sin(ang)];
  }

  function drawOrbitHalf(cx, cy, rx, ry, tilt, frontHalf) {
    const steps = 160;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      // Subtle airy dash break on very back edge for kinetic depth while keeping continuous track readability
      const [px, py] = orbitPt(ang, cx, cy, rx, ry, tilt);
      const thick = frontHalf ? 2.1 : 1.5;
      const rInt = Math.ceil(thick);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          let c = frontHalf ? 3 : 2;
          if (frontHalf) {
            if (dy < -0.5) c = 5;
            else if (dy <= 0.6) c = 4;
            else c = 3;
          } else {
            if (dy < -0.4) c = 3;
            else c = 2;
          }
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawStar3D(cx, cy, outerR, rot, depthNorm, pulse) {
    // 5-pointed chunky star built with crisp radial wedge facet shading!
    const innerR = outerR * 0.48;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k % 2 === 0) ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }

    const rad = Math.ceil(outerR + 2);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    function insideStar(px, py) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1];
        const xj = pts[j][0], yj = pts[j][1];
        const hit = ((yi > py) !== (yj > py)) &&
          (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
        if (hit) inside = !inside;
      }
      return inside;
    }

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (insideStar(dx, dy)) mask[(dy + rad) * w + (dx + rad)] = 1;
      }
    }

    // Internal dark outline separating front star from orbit / back stars
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if (
          (dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) ||
          (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w])
        ) {
          setPx(cx + dx, cy + dy, 1);
        }
      }
    }

    // Beveled 3D facets radiating from star center
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const d = Math.hypot(dx, dy);
        const relAng = Math.atan2(dy, dx) - rot + Math.PI / 2;
        const normAng = ((relAng % TAU) + TAU) % TAU;
        const wedge = Math.floor((normAng / TAU) * 10);
        const facetLit = (wedge % 2 === 0) ? 0.25 : -0.22;
        const sun = -(dx * 0.45 + dy * 0.72) / Math.max(1, outerR) + facetLit;

        let c = 9;
        if (depthNorm < -0.25) {
          // Slightly dimmer warm gold when far away in the back
          if (sun > 0.38) c = 9;
          else if (sun > -0.1) c = 8;
          else c = 7;
        } else {
          // Crisp gleaming 3D faceted yellow star in front
          if (sun > 0.48) c = 10;
          else if (sun > 0.08) c = 9;
          else if (sun > -0.32) c = 8;
          else c = 7;
          if (d < outerR * 0.36 && sun > 0.1) c = 10;
        }

        // Bottom bevel facet shadow
        const isBotEdge = dy < rad && !mask[mi + w];
        const isTopEdge = dy > -rad && !mask[mi - w];
        if (isBotEdge && dy > 0) c = depthNorm < -0.2 ? 6 : 7;
        if (isTopEdge && depthNorm > 0.2) c = Math.max(c, 10);

        // Specular peak in front star
        if (depthNorm > 0.35 && pulse > 0.4 && d < outerR * 0.28) c = 11;
        else if (depthNorm > 0.3 && dx <= -1 && dy <= -1 && d < outerR * 0.4) c = 11;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // Crisp cross sparkle gleaming near frontmost star peak
    if (depthNorm > 0.55 && pulse > 0.5) {
      const gx = Math.round(cx - outerR * 0.25);
      const gy = Math.round(cy - outerR * 0.78);
      setPx(gx, gy, 11);
      if (pulse > 0.78) {
        setPx(gx - 1, gy, 10);
        setPx(gx + 1, gy, 10);
        setPx(gx, gy - 1, 10);
        setPx(gx, gy + 1, 10);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 34.0;
    const rx = 18.8;
    const ry = 8.0;
    const tilt = -0.24;

    const stars = [];
    for (let i = 0; i < 3; i++) {
      const ang = phase + (i * TAU) / 3 + 0.55;
      const [sx, sy, z] = orbitPt(ang, cx, cy, rx, ry, tilt);
      // z = -1 (far back, smaller) .. +1 (near front, larger & glowing)
      const outerR = 5.4 + (z + 1) * 1.9;
      const spin = Math.sin(phase * 2 + i * 2.1) * 0.16;
      const pulse = 0.5 + 0.5 * Math.max(0, z);
      stars.push({ sx, sy, z, outerR, spin, pulse });
    }
    stars.sort((a, b) => a.z - b.z);

    // 1. Back half of tilted blue elliptical orbit
    drawOrbitHalf(cx, cy, rx, ry, tilt, false);

    // 2. Back stars behind front orbit edge
    for (const s of stars) {
      if (s.z < 0) drawStar3D(s.sx, s.sy, s.outerR, s.spin, s.z, s.pulse);
    }

    // 3. Front half of tilted blue elliptical orbit
    drawOrbitHalf(cx, cy, rx, ry, tilt, true);

    // 4. Front gleaming stars clearly in front of the orbit ring
    for (const s of stars) {
      if (s.z >= 0) drawStar3D(s.sx, s.sy, s.outerR, s.spin, s.z, s.pulse);
    }

    // 5. Crisp 1px dark outline around entire composition
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stunstatus_16bit;
},
function(){
const silencestatus_16bit = (() => {
  // 沈黙状態　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 20, 42],      // 1: K crisp dark indigo outline
    // White glossy rounded speech bubble
    [138, 156, 186],   // 2: bubble 3D underside lip shadow
    [194, 208, 230],   // 3: bubble cool shaded lower edge
    [234, 240, 250],   // 4: bubble soft off-white
    [255, 255, 255],   // 5: bubble pure crisp white face
    // Speech ellipsis dots inside bubble
    [42, 50, 82],      // 6: dot deep navy shadow
    [76, 88, 132],     // 7: dot mid slate-navy
    [132, 148, 192],   // 8: dot top highlight glint
    // Bold diagonal red slash sealing speech
    [118, 20, 36],     // 9: slash 3D deep crimson lower bevel
    [192, 34, 48],     // 10: slash rich scarlet shadow
    [242, 62, 68],     // 11: slash vivid red main face
    [255, 138, 128],   // 12: slash coral-pink top bevel highlight
    [255, 224, 214],   // 13: slash crisp white-pink specular gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Cycle starts clearly sealed at frame=0 so thumbnail reads instantly!
    // t=0..7: sealed hold | t=7..18: slash retracts & dots pop up
    // t=18..25: unsealed speech dots pulse | t=25..39: slash extends & shrinks dots!
    // t=39..47: sealed hold with crisp specular sweep
    let slashFrac = 1.0;
    let dotScale = [0.46, 0.46, 0.46];
    let flashPos = -10;

    if (t >= 7 && t < 18) {
      const u = smoothStep((t - 7) / 11);
      slashFrac = 1.0 - 0.72 * u;
      dotScale = [0.46 + 0.54 * u, 0.46 + 0.54 * u, 0.46 + 0.54 * u];
    } else if (t >= 18 && t < 25) {
      slashFrac = 0.28;
      const b = Math.sin(((t - 18) / 7) * Math.PI);
      dotScale = [1.0 + 0.14 * b, 1.0 + 0.1 * Math.sin(((t - 19) / 7) * Math.PI), 1.0];
    } else if (t >= 25 && t < 39) {
      const u = smoothStep((t - 25) / 14);
      slashFrac = 0.28 + 0.72 * u;
      dotScale = [
        1.0 - 0.54 * smoothStep((t - 25) / 8),
        1.0 - 0.54 * smoothStep((t - 28) / 8),
        1.0 - 0.54 * smoothStep((t - 31) / 8),
      ];
      flashPos = u;
    } else if (t >= 39) {
      slashFrac = 1.0;
      flashPos = 0.5 + (t - 39) * 0.08;
    }

    // 1. Rounded white speech bubble (x=9..58, y=12..46, r=9) + bottom-left pointer tail
    const bMask = new Uint8Array(S * S);
    for (let y = 11; y <= 57; y++) {
      for (let x = 8; x <= 59; x++) {
        const inBody = inRoundRect(x, y, 9, 12, 58, 46, 9);
        const inTail = inTri(x, y, 18, 44, 28, 44, 15, 55);
        if (inBody || inTail) bMask[y * S + x] = 1;
      }
    }

    for (let y = 11; y <= 57; y++) {
      for (let x = 8; x <= 59; x++) {
        const idx = y * S + x;
        if (!bMask[idx]) continue;
        const isBot = !bMask[idx + S] || (y + 1 < S && !bMask[idx + 2 * S]) || (y + 2 < S && !bMask[idx + 3 * S]);
        const isLowEdge = !bMask[idx + S];
        const isRightEdge = !bMask[idx + 1];
        const isTopEdge = !bMask[idx - S];
        const isLeftEdge = !bMask[idx - 1];

        let c = 5;
        if (isLowEdge) c = 2;
        else if (isBot) c = 3;
        else if (isRightEdge && y > 22) c = 3;
        else if (y > 41 && !inRoundRect(x, y + 4, 9, 12, 58, 46, 9)) c = 4;
        if (isTopEdge || isLeftEdge) c = 5;
        // Subtle cool interior lip shadow near lower-right curve
        if (x > 52 && y > 35 && c === 5) c = 4;
        grid[idx] = c;
      }
    }

    // 2. Three rounded ellipsis dots inside the speech bubble
    const dotCenters = [20.5, 33.5, 46.5];
    const dotY = 29.5;
    for (let dIdx = 0; dIdx < 3; dIdx++) {
      const r = 4.1 * dotScale[dIdx];
      const cx = dotCenters[dIdx];
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r) continue;
          const px = Math.round(cx + dx);
          const py = Math.round(dotY + dy);
          let c = 7;
          if (dx <= -r * 0.25 && dy <= -r * 0.25) c = 8;
          else if (dy >= r * 0.35 || dx >= r * 0.45) c = 6;
          grid[py * S + px] = c;
        }
      }
    }

    // 3. Bold diagonal red slash extending top-left -> bottom-right across the bubble
    const sx0 = 13.0, sy0 = 10.0;
    const sx1 = 55.0, sy1 = 52.0;
    const ex = sx0 + (sx1 - sx0) * slashFrac;
    const ey = sy0 + (sy1 - sy0) * slashFrac;
    const vx = ex - sx0, vy = ey - sy0;
    const vLen2 = Math.max(0.001, vx * vx + vy * vy);
    const halfW = 3.6;

    const sMask = new Uint8Array(S * S);
    const sDist = new Float32Array(S * S);
    const sAlong = new Float32Array(S * S);

    for (let y = 5; y <= S - 5; y++) {
      for (let x = 5; x <= S - 5; x++) {
        const u = Math.max(0, Math.min(1, ((x - sx0) * vx + (y - sy0) * vy) / vLen2));
        const px = sx0 + u * vx;
        const py = sy0 + u * vy;
        const dist = Math.hypot(x - px, y - py);
        if (dist <= halfW) {
          const idx = y * S + x;
          sMask[idx] = 1;
          // Signed perpendicular offset (positive = upper-right / top bevel, negative = lower-left shadow)
          sDist[idx] = (x - px) * 0.707 - (y - py) * 0.707;
          sAlong[idx] = u;
        }
      }
    }

    // Stamp 1px dark separator outline directly around the red slash so it pops cleanly off white!
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (sMask[idx]) continue;
        if (sMask[idx - 1] || sMask[idx + 1] || sMask[idx - S] || sMask[idx + S]) {
          grid[idx] = 1;
        }
      }
    }

    // Shade red slash with crisp 3D crimson underside, bright scarlet face & coral highlight
    for (let y = 5; y < S - 5; y++) {
      for (let x = 5; x < S - 5; x++) {
        const idx = y * S + x;
        if (!sMask[idx]) continue;
        const pOff = sDist[idx];
        let c = 11;
        if (pOff > 1.7) c = 12;
        else if (pOff < -1.8) c = 9;
        else if (pOff < -0.6) c = 10;

        // Traveling bright flash glint when slash seals shut
        if (flashPos >= 0 && Math.abs(sAlong[idx] - flashPos) < 0.16 && pOff >= -0.6) {
          c = pOff > 0.6 ? 13 : 12;
        } else if (sAlong[idx] < 0.08 && pOff > 0.4) {
          c = 13;
        }
        grid[idx] = c;
      }
    }

    // 4. Crisp 1px chromatic dark outline around entire composition
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silencestatus_16bit;
},
function(){
const confusionstatus_16bit = (() => {
  // 混乱状態　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 12, 38],      // 1: K crisp dark eggplant outline
    [54, 24, 96],      // 2: 3D underside deep plum shadow
    [92, 42, 160],     // 3: tube shaded lower royal purple
    [136, 68, 214],    // 4: tube rich mid violet
    [176, 114, 242],   // 5: tube bright lavender highlight
    [126, 162, 255],   // 6: blue-violet traveling glossy sheen
    [194, 218, 255],   // 7: crisp periwinkle specular glint
    [244, 248, 255],   // 8: bright flash core
  ];

  const face = new Uint8Array(S * S);
  const alongBuf = new Float32Array(S * S);
  const normBuf = new Float32Array(S * S);
  const merged = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    face.fill(0);
    merged.fill(0);

    // Spiral winds slightly back and forth while blue-violet sheen sweeps inward along tube!
    const rockAng = Math.sin(phase) * 0.48;
    const breathe = 1.0 + Math.sin(phase * 2) * 0.04;
    const sheenU = ((t / N) * 1.35) % 1.0;

    const cx = 33.5;
    const cy = 33.5;
    const maxR = 23.2 * breathe;
    const turns = 2.45;
    const samples = 380;

    // 1. Rasterize thick chunky Archimedean spiral ribbon from outer tail (u=0) -> inner tip (u=1)
    for (let i = 0; i <= samples; i++) {
      const u = i / samples; // 0 = outer tail, 1 = inner center tip
      const r = (maxR * (1 - u) + 2.4 * u);
      const ang = -0.35 + rockAng + u * turns * TAU;
      const sx = cx + Math.cos(ang) * r;
      const sy = cy + Math.sin(ang) * r;
      // Thick bold ribbon tapering smoothly only near very inner tip
      const tubeR = 3.55 * (1 - 0.34 * Math.pow(u, 2.2));
      const rInt = Math.ceil(tubeR);

      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > tubeR) continue;
          const px = Math.round(sx + dx);
          const py = Math.round(sy + dy);
          if (px < 3 || px >= S - 3 || py < 3 || py >= S - 3) continue;
          const idx = py * S + px;
          // Store top-lit normalized surface bump height for crisp rounded tube shading
          const nLit = -(dx * 0.45 + dy * 0.72) / Math.max(1, tubeR);
          if (!face[idx] || u >= alongBuf[idx] - 0.02) {
            face[idx] = 1;
            alongBuf[idx] = u;
            normBuf[idx] = nLit;
          }
        }
      }
    }

    // 2. Crisp 3D extruded underside thickness (+2px down-right)
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (!face[y * S + x]) continue;
        for (let k = 1; k <= 2; k++) {
          const tx = x + Math.floor(k * 0.7);
          const ty = y + k;
          if (tx < S - 2 && ty < S - 2) merged[ty * S + tx] = 2;
        }
      }
    }

    // 3. Separate overlapping spiral coils cleanly with crisp 1px dark ridge seam
    // where adjacent pixels jump strongly along the spiral arc (`alongBuf` discontinuity)
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (!face[idx]) continue;

        const u = alongBuf[idx];
        const nearOuterEdge =
          !face[idx - 1] || !face[idx + 1] || !face[idx - S] || !face[idx + S];
        const nearCoilGap =
          (face[idx - 1] && Math.abs(alongBuf[idx - 1] - u) > 0.22) ||
          (face[idx + 1] && Math.abs(alongBuf[idx + 1] - u) > 0.22) ||
          (face[idx - S] && Math.abs(alongBuf[idx - S] - u) > 0.22) ||
          (face[idx + S] && Math.abs(alongBuf[idx + S] - u) > 0.22);

        const nLit = normBuf[idx];
        let c = 4;
        if (nLit > 0.45) c = 5;
        else if (nLit < -0.45) c = 2;
        else if (nLit < -0.1) c = 3;

        if (nearCoilGap && nLit < 0.2) c = 1;
        else if (nearOuterEdge && nLit < -0.25) c = 2;

        // Traveling blue-violet glossy highlight moving smoothly from outer tail inward!
        let dSheen = Math.abs(u - sheenU);
        dSheen = Math.min(dSheen, 1.0 - dSheen);
        if (dSheen < 0.14 && nLit > -0.25) {
          if (dSheen < 0.055 && nLit > 0.18) c = 8;
          else if (dSheen < 0.10 && nLit > 0.0) c = 7;
          else c = 6;
        } else if (u > 0.88 && nLit > 0.15) {
          // Slight icy glow near the tip
          c = Math.max(c, 6);
        }

        merged[idx] = c;
      }
    }

    // 4. Crisp 1px dark chromatic outline
    out.set(merged);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (merged[idx] !== 0) continue;
        if (
          merged[idx - 1] !== 0 || merged[idx + 1] !== 0 ||
          merged[idx - S] !== 0 || merged[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return confusionstatus_16bit;
},
function(){
const flee_16bit = (() => {
  // 逃走　12fps・24コマ
  const S = 68;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 28, 56],      // 1: K crisp dark navy outline
    // White running figure (front lit + cool sky-shadow for clear limb separation)
    [146, 174, 214],   // 2: back-limb cool shadow
    [194, 216, 242],   // 3: front-limb lower bevel shade
    [232, 242, 252],   // 4: body soft white mid
    [255, 255, 255],   // 5: crisp pure white sunlit highlight
    // Short cyan speed lines trailing left
    [26, 108, 186],    // 6: speed line cobalt shadow edge
    [68, 192, 252],    // 7: speed line vivid cyan-sky
    [182, 242, 255],   // 8: speed line ice-white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, isBack) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const mask = new Uint8Array(S * S);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const px = Math.round(cx + dx);
          const py = Math.round(cy + dy);
          if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3) {
            mask[py * S + px] = 1;
          }
        }
      }
    }
    // Thin dark crease outline when drawing foreground limbs over body/back limbs
    if (!isBack) {
      for (let y = 3; y < S - 3; y++) {
        for (let x = 3; x < S - 3; x++) {
          const idx = y * S + x;
          if (mask[idx]) continue;
          if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
            if (grid[idx] !== 0) grid[idx] = 1;
          }
        }
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const isTop = !mask[idx - S] || !mask[idx - 1];
        const isBot = !mask[idx + S] || !mask[idx + 1];
        let c;
        if (isBack) {
          c = isBot ? 2 : 3;
        } else {
          if (isBot && !isTop) c = 3;
          else if (isTop) c = 5;
          else c = 4;
        }
        grid[idx] = c;
      }
    }
  }

  function drawCircle(cx, cy, r) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) > r) continue;
        const sun = -(dx * 0.45 + dy * 0.65) / r;
        let c = 4;
        if (sun > 0.25) c = 5;
        else if (sun < -0.35) c = 3;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSpeedLine(xRight, y, len, thick, glint) {
    const xLeft = xRight - len;
    for (let dx = 0; dx <= len; dx++) {
      const px = Math.round(xLeft + dx);
      const u = dx / Math.max(1, len);
      const halfH = thick * Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5);
      const hi = Math.max(0, Math.round(halfH));
      for (let dy = -hi; dy <= hi; dy++) {
        let c = 7;
        if (dy === -hi && u > 0.2) c = glint ? 8 : 7;
        if (dy === hi && hi >= 1) c = 6;
        setPx(px, y + dy, c);
      }
    }
    if (glint) {
      setPx(xRight - 1, y - 1, 8);
      setPx(xRight - 2, y - 1, 8);
    }
  }

  function solveLimb(hipX, hipY, strideAng, isLeg, isNear) {
    const s = Math.sin(strideAng);
    const c = Math.cos(strideAng);
    if (isLeg) {
      // Dynamic sprinting leg with sharp forward drive & bent rear kick
      const kneeX = hipX + s * 10.5 + 2.5;
      const kneeY = hipY + 9.0 - Math.max(0, s) * 2.5 + (s < 0 ? 1.5 : 0);
      const footLift = s > 0 ? Math.max(0, s * 2.0) : (-s * 8.5);
      const footX = kneeX + (s > 0 ? 2.5 + s * 3.5 : -9.0 + c * 1.5);
      const footY = kneeY + 10.5 - footLift;
      capsule(hipX, hipY, kneeX, kneeY, 3.6, 2.9, !isNear);
      capsule(kneeX, kneeY, footX, footY, 2.8, 2.2, !isNear);
      // Small running foot tip
      capsule(footX, footY, footX + 3.2, footY + (s > 0 ? 0.5 : 1.5), 2.1, 1.5, !isNear);
    } else {
      // Energetic pumping bent arms
      const elbowX = hipX + s * 8.0 - 1.5;
      const elbowY = hipY + 7.5 - Math.abs(s) * 2.2;
      const handX = elbowX + 6.5 + s * 2.5;
      const handY = elbowY + (s > 0 ? -4.5 : 2.5);
      capsule(hipX, hipY, elbowX, elbowY, 2.7, 2.3, !isNear);
      capsule(elbowX, elbowY, handX, handY, 2.2, 1.9, !isNear);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Offset phase so frame=0 opens on an iconic dynamic mid-stride lunge!
    const phase = (t / N) * TAU + 1.15;
    grid.fill(0);

    // 1. Cyan speed lines darting leftward (kept clear of the kicking rear foot!)
    const sl1 = ((t + 4) % 12) / 12;
    const sl2 = ((t + 9) % 12) / 12;
    const sl3 = ((t + 1) % 12) / 12;
    const sl4 = ((t + 6) % 12) / 12;
    drawSpeedLine(20 - Math.round(sl1 * 4), 17, 7 + Math.round(Math.sin(sl1 * Math.PI) * 3), 1.3, sl1 < 0.45);
    drawSpeedLine(19 - Math.round(sl2 * 4), 25, 8 + Math.round(Math.sin(sl2 * Math.PI) * 3), 1.5, sl2 < 0.45);
    drawSpeedLine(18 - Math.round(sl3 * 3), 34, 7 + Math.round(Math.sin(sl3 * Math.PI) * 3), 1.3, sl3 < 0.45);
    drawSpeedLine(17 - Math.round(sl4 * 3), 43, 6 + Math.round(Math.sin(sl4 * Math.PI) * 2), 1.1, sl4 < 0.45);

    // 2. Forward-leaning running humanoid figure (centered cleanly around x=34..56)
    const bob = -Math.abs(Math.sin(phase)) * 2.4;
    const hipX = 35.0;
    const hipY = 36.5 + bob;
    // Strong forward sprint lean toward RIGHT
    const shX = hipX + 6.8;
    const shY = hipY - 12.8;
    const headX = shX + 3.2;
    const headY = shY - 7.2;

    // Back arm & back leg first (cool sky-shadow)
    solveLimb(shX, shY, phase + Math.PI, false, false);
    solveLimb(hipX, hipY, phase + Math.PI, true, false);

    // Leaning torso capsule
    capsule(hipX, hipY, shX, shY, 4.4, 5.2, false);
    // Crisp white head
    drawCircle(headX, headY, 5.4);

    // Front leg & front arm clearly overlapping in pure white!
    solveLimb(hipX, hipY, phase, true, true);
    solveLimb(shX, shY, phase, false, true);

    // 3. Crisp 1px dark navy chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flee_16bit;
},
function(){
const extralife_16bit = (() => {
  // 残機追加　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 20, 22],      // 1: K crisp dark bronze-charcoal outline
    // Gold medal rim & edge
    [116, 62, 16],     // 2: medal deep bronze side/shadow
    [178, 106, 22],    // 3: medal amber-gold bevel
    [232, 168, 34],    // 4: medal rich gold mid
    [255, 218, 76],    // 5: medal bright lemon gold
    [255, 248, 184],   // 6: medal pure gold specular
    // Deep teal-blue recessed enamel face
    [18, 62, 118],     // 7: enamel inner shadow lip
    [28, 102, 174],    // 8: enamel mid cobalt-teal
    [54, 146, 218],    // 9: enamel bright sky-blue sheen
    // White humanoid head & shoulders bust
    [156, 182, 214],   // 10: bust shadow edge
    [224, 236, 248],   // 11: bust soft white
    [255, 255, 255],   // 12: bust pure white highlight
    // Emerald green + badge (bottom-right)
    [12, 74, 42],      // 13: plus 3D deep forest underside
    [22, 134, 62],     // 14: plus mid green shadow
    [46, 198, 86],     // 15: plus vivid emerald face
    [128, 242, 132],   // 16: plus bright lime-mint bevel
    [226, 255, 218],   // 17: plus crisp white-mint glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  function drawPlusBadge(cx, cy, sx, sy, flash) {
    const halfArm = 9.0;
    const halfThick = 3.2;
    const pMask = new Uint8Array(S * S);

    for (let y = 26; y <= S - 3; y++) {
      for (let x = 26; x <= S - 3; x++) {
        const lx = (x - cx) / sx;
        const ly = (y - cy) / sy;
        const inH = Math.abs(lx) <= halfArm && Math.abs(ly) <= halfThick;
        const inV = Math.abs(ly) <= halfArm && Math.abs(lx) <= halfThick;
        if (inH || inV) pMask[y * S + x] = 1;
      }
    }

    // 3D deep green lip extrusion downward (+2px)
    const pExtr = new Uint8Array(S * S);
    for (let y = 26; y < S - 4; y++) {
      for (let x = 26; x < S - 4; x++) {
        if (!pMask[y * S + x]) continue;
        pExtr[(y + 1) * S + x] = 1;
        pExtr[(y + 2) * S + x] = 1;
        pExtr[(y + 2) * S + (x + 1)] = 1;
      }
    }

    // Stamp 1px crisp dark outline around green plus so it pops off gold rim!
    for (let y = 25; y < S - 2; y++) {
      for (let x = 25; x < S - 2; x++) {
        const idx = y * S + x;
        if (pMask[idx] || pExtr[idx]) continue;
        if (
          pMask[idx - 1] || pMask[idx + 1] || pMask[idx - S] || pMask[idx + S] ||
          pExtr[idx - 1] || pExtr[idx + 1] || pExtr[idx - S] || pExtr[idx + S]
        ) {
          grid[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      if (pExtr[i]) grid[i] = 13;
    }

    for (let y = 26; y < S - 3; y++) {
      for (let x = 26; x < S - 3; x++) {
        const idx = y * S + x;
        if (!pMask[idx]) continue;
        const isTop = !pMask[idx - S];
        const isLeft = !pMask[idx - 1];
        const isBot = !pMask[idx + S];
        let c = 15;
        if (isBot) c = 14;
        else if (isTop || isLeft) c = 16;
        if (flash > 0.35) {
          c = (isTop || isLeft || flash > 0.72) ? 17 : 16;
        }
        grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 31.0;
    const cy = 32.0;
    const R = 21.5;

    // 1. Medal spins once around vertical Y axis (t=8..28) -> snaps back front!
    let spinAng = 0;
    let sheenX = -40;
    if (t >= 8 && t < 28) {
      const u = smoothStep((t - 8) / 20);
      spinAng = u * Math.PI * 2;
    } else if (t >= 0 && t < 8) {
      sheenX = -18 + t * 5.5;
    }

    const cosA = Math.cos(spinAng);
    const sinA = Math.sin(spinAng);
    const faceSign = cosA >= 0 ? 1 : -1;
    const widthScale = Math.max(0.08, Math.abs(cosA));
    const edgeShift = sinA * 4.2;

    // 2. Draw extruded metallic gold coin edge thickness when turning
    const rx = R * widthScale;
    const ry = R;
    const edgeSteps = 6;
    for (let s = edgeSteps; s >= 1; s--) {
      const ox = (edgeShift * s) / edgeSteps;
      const ri = Math.ceil(ry + 1);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx / rx, dy / ry) <= 1.0) {
            const c = dy > 8 ? 2 : (dy < -8 ? 5 : (Math.abs(sinA) > 0.65 && dy < 0 ? 4 : 3));
            setPx(cx + dx + ox, cy + dy, c);
          }
        }
      }
    }

    // 3. Draw active medal face (front = blue enamel + white bust, back = gleaming gold star crest)
    const isFront = faceSign > 0;
    const rInt = Math.ceil(ry + 1);
    for (let dy = -rInt; dy <= rInt; dy++) {
      for (let dx = -rInt; dx <= rInt; dx++) {
        const nx = dx / rx;
        const ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const sun = -(nx * 0.55 + ny * 0.72);
        const glint = Math.abs((dx + dy * 0.6) - sheenX) < 3.0;

        let c = 4;
        if (d > 0.76) {
          // Outer sculpted gold rim bevel
          if (sun > 0.35) c = 5;
          else if (sun < -0.35) c = 2;
          else if (sun < 0.0) c = 3;
          else c = 4;
          if (d > 0.89 && d < 0.96 && sun > 0.1) c = 6;
          if (glint && sun > -0.2) c = 6;
        } else if (d > 0.69) {
          // Crisp recessed inner groove ring around enamel
          c = sun > 0.25 ? 2 : 5;
        } else if (isFront) {
          // Deep blue-teal enamel center disc
          c = sun > 0.25 ? 9 : (ny < -0.32 ? 7 : 8);
          if (glint && c >= 8) c = 9;

          // White humanoid head & rounded shoulders silhouette (NO numbers!)
          const lx = nx / 0.68;
          const ly = ny / 0.68;
          const inHead = Math.hypot(lx, ly + 0.28) <= 0.34;
          const inShoulders = ly >= 0.08 && ly <= 0.88 && Math.hypot(lx / 0.68, (ly - 0.86) / 0.74) <= 1.0;
          if (inHead || inShoulders) {
            c = (lx > 0.18 || ly > 0.72) ? 10 : (sun > 0.08 ? 12 : 11);
          }
        } else {
          // Simple gleaming brushed-gold back side while spinning
          c = sun > 0.25 ? 5 : (sun < -0.25 ? 3 : 4);
          if (Math.abs(nx) < 0.16 && Math.abs(ny) < 0.42) c = 5;
          if (Math.abs(ny) < 0.14 && Math.abs(nx) < 0.36) c = 5;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 4. Emerald-green `+` bounces cheerfully right after the medal faces front!
    let plusY = 47;
    let pSx = 1.0, pSy = 1.0;
    let pFlash = 0;
    if (t >= 28 && t < 43) {
      const u = (t - 28) / 15;
      const bounce = Math.sin(u * Math.PI);
      const sq = Math.sin(u * Math.PI * 2);
      plusY = 47 - Math.round(bounce * 5.0);
      pSx = 1.0 + 0.10 * sq;
      pSy = 1.0 - 0.10 * sq;
      pFlash = bounce;
    }
    drawPlusBadge(49, plusY, pSx, pSy, pFlash);

    // 5. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return extralife_16bit;
}
]);
