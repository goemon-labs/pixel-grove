window.pixelBatch("2331-16bit",[
function(){
const rollback_16bit = (() => {
  // バージョン戻し　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 20, 42],      // 1: dark outline
    // Two stacked blue plates
    [20, 56, 144],     // 2: blue deep side / shadow
    [34, 112, 220],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright top
    [176, 236, 255],   // 5: cyan flash highlight
    // Vivid orange counterclockwise curved arrow
    [156, 56, 14],     // 6: orange deep shadow
    [228, 102, 22],    // 7: orange mid
    [255, 166, 48],    // 8: orange bright bevel
    [255, 228, 146],   // 9: orange specular glint
    [255, 255, 255],   // 10: pure white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inDiamond(px, py, cx, cy, rx, ry) {
    return (Math.abs(px - cx) / rx + Math.abs(py - cy) / ry) <= 1.0;
  }

  function drawPlate(cx, cy, glow) {
    const rx = 24.5, ry = 10.5, thick = 6;
    // Lower side thickness skirt
    for (let y = cy; y <= cy + thick; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        if (!inDiamond(x, y - thick, cx, cy, rx, ry) && !inDiamond(x, y, cx, cy, rx, ry)) continue;
        // Fill full vertical drop from diamond midline down to bottom diamond edge
        const dx = Math.abs(x - cx) / rx;
        const bottomEdge = cy + (1 - dx) * ry;
        if (y < bottomEdge - 0.5 || y > bottomEdge + thick) continue;
        let c = x < cx ? 3 : 2;
        if (glow > 0.35 && x < cx) c = 4;
        if (y >= bottomEdge + thick - 1.2) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Top beveled diamond surface
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (!inDiamond(x, y, cx, cy, rx, ry)) continue;
        const edge = !inDiamond(x - 1, y, cx, cy, rx, ry) || !inDiamond(x + 1, y, cx, cy, rx, ry) ||
                     !inDiamond(x, y - 1, cx, cy, rx, ry) || !inDiamond(x, y + 1, cx, cy, rx, ry);
        let c = 4;
        if (glow > 0.25) c = glow > 0.6 && x < cx + 6 ? 10 : 5;
        else if (x > cx + 5 && y > cy) c = 3;
        else if (edge && y < cy) c = 5;
        grid[y * S + x] = c;
      }
    }
    // Thin crisp seam below front diamond lip
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const dx = Math.abs(x - cx) / rx;
      const seamY = Math.round(cy + (1 - dx) * ry);
      if (seamY >= 2 && seamY < S - 2) grid[seamY * S + x] = 1;
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows bold orange arc arrow sweeping back over rich stacked plates
    const p = ((t + 16) % N) / N;
    grid.fill(0);

    // Lower plate lights up brightly when orange arrow completes rewind arc!
    const lowGlow = (p >= 0.48 && p < 0.86) ? Math.sin(((p - 0.48) / 0.38) * Math.PI) : 0;

    // Stacked blue plates (bottom first, then top)
    drawPlate(33.5, 45, lowGlow);
    drawPlate(33.5, 31, 0);

    // Orange counterclockwise rewind arrow sweeping from right -> over top -> down-left
    const angMax = p < 0.56 ? (0.45 + 0.55 * (p / 0.56)) : 1.0;
    const cx = 34.0, cy = 27.0, rx = 19.5, ry = 14.5;
    const arrowMask = new Uint8Array(S * S);

    // Shaft sweeping from right (ang = 0.05*PI) counterclockwise up over top (-PI/2) to left (-PI*0.92)
    const totalSpan = Math.PI * 0.92;
    const endAng = 0.02 - totalSpan * angMax;
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = 0.02 - u * (totalSpan * angMax);
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      const r = 3.5;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          if (Math.hypot(x - px, y - py) <= r && x >= 3 && x < S - 3 && y >= 3 && y < S - 3) {
            arrowMask[y * S + x] = 1;
          }
        }
      }
    }
    // Crisp triangular arrowhead pointing down-left at endAng
    const tipX = cx + Math.cos(endAng - 0.16) * rx;
    const tipY = cy + Math.sin(endAng - 0.16) * ry + 3;
    const baseX = cx + Math.cos(endAng + 0.16) * rx;
    const baseY = cy + Math.sin(endAng + 0.16) * ry;
    const vx = tipX - baseX, vy = tipY - baseY;
    const vLen = Math.hypot(vx, vy) || 1;
    const ux = vx / vLen, uy = vy / vLen;
    const nx = -uy, ny = ux;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const px = baseX + dx, py = baseY + dy;
        const along = (px - baseX) * ux + (py - baseY) * uy;
        const perp = (px - baseX) * nx + (py - baseY) * ny;
        if (along >= -1 && along <= vLen + 2) {
          const hw = (1 - Math.max(0, along) / (vLen + 2)) * 7.5;
          if (Math.abs(perp) <= hw) {
            const ix = Math.round(px), iy = Math.round(py);
            if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) arrowMask[iy * S + ix] = 1;
          }
        }
      }
    }

    // Stamp 1px dark separator seam behind orange arrow where it covers plates
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (!arrowMask[idx]) continue;
        for (const off of [-1, 1, -S, S]) {
          if (!arrowMask[idx + off] && grid[idx + off] !== 0) grid[idx + off] = 1;
        }
      }
    }
    // Fill orange arrow with glossy bevel & sweep highlight
    const sweepAng = 0.02 - (p * 1.3) * totalSpan;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (!arrowMask[idx]) continue;
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
        let c = 7;
        if (y < cy - 10) c = 8;
        if (y < cy - 13) c = 9;
        if (y > cy + 2 || x > cx + 18) c = 6;
        if (Math.abs(a - sweepAng) < 0.25) c = lowGlow > 0.3 ? 10 : 9;
        grid[idx] = c;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return rollback_16bit;
},
function(){
const sandboxenv_16bit = (() => {
  // 検証サンドボックス　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 42],      // 1: dark outline
    // Dashed cyan outer wireframe cube
    [24, 118, 198],    // 2: back strut deep cyan
    [72, 206, 255],    // 3: front strut vivid cyan
    [176, 242, 255],   // 4: bright highlight
    [255, 255, 255],   // 5: pure white traveling light
    // Inner floating green rotating mini cube
    [14, 88, 48],      // 6: cube dark shaded face
    [28, 166, 82],     // 7: cube mid emerald face
    [78, 228, 116],    // 8: cube bright lit face
    [176, 255, 190],   // 9: cube top bevel highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function isoProj(x, y, z, cx, cy, scale) {
    // Classic clean isometric projection
    return [
      cx + (x - z) * 0.866 * scale,
      cy + (x + z) * 0.5 * scale - y * scale
    ];
  }

  function stampDashedEdge(a, b, front, pulseU) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      // Clean bold dashes with clear gaps
      const dash = Math.sin(u * Math.PI * 3.4);
      if (dash < -0.1) continue;
      const px = a[0] + dx * u;
      const py = a[1] + dy * u;
      const r = front ? 1.35 : 1.05;
      let col = front ? 3 : 2;
      if (pulseU >= 0 && Math.abs(u - pulseU) < 0.22) {
        col = Math.abs(u - pulseU) < 0.1 ? 5 : 4;
      }
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= r) {
            const ix = Math.round(px + ox), iy = Math.round(py + oy);
            if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) {
              grid[iy * S + ix] = col;
            }
          }
        }
      }
    }
  }

  function pointInQuad(px, py, q) {
    let pos = false, neg = false;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr > 0) pos = true;
      else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  // Outer dashed cube corners
  const outerV = [
    [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1],
    [-1,  1, -1], [1,  1, -1], [1,  1, 1], [-1,  1, 1],
  ];
  const outerBackEdges = [[0, 1], [0, 3], [0, 4]];
  const outerFrontEdges = [[1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4], [1, 5], [2, 6], [3, 7]];
  const ringOrder = [[4, 5], [5, 6], [6, 7], [7, 4], [3, 7], [2, 3], [1, 2], [1, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rotY = p * (Math.PI / 2); // seamless 90deg rotation for identical cube loop!
    const bob = Math.sin(p * Math.PI * 2) * 1.6;
    grid.fill(0);

    const cx = 33.5, cy = 33.5;
    const oScale = 12.6;
    const oPts = outerV.map(v => isoProj(v[0], v[1], v[2], cx, cy, oScale));

    // Active white comet cruising around outer wireframe loop
    const edgePos = p * ringOrder.length;
    const activeRingIdx = Math.floor(edgePos) % ringOrder.length;
    const activeU = edgePos - Math.floor(edgePos);
    const activePair = ringOrder[activeRingIdx];

    function pulseFor(e) {
      if ((e[0] === activePair[0] && e[1] === activePair[1]) || (e[0] === activePair[1] && e[1] === activePair[0])) {
        return activeU;
      }
      return -1;
    }

    // 1. Back outer dashed edges
    for (const e of outerBackEdges) {
      stampDashedEdge(oPts[e[0]], oPts[e[1]], false, -1);
    }

    // 2. Floating rotating green mini cube in exact center
    const cr = Math.cos(rotY), sr = Math.sin(rotY);
    const mScale = 6.6;
    const rawC = [
      [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1],
      [-1,  1, -1], [1,  1, -1], [1,  1, 1], [-1,  1, 1],
    ];
    const m3 = rawC.map(([x, y, z]) => [x * cr - z * sr, y, x * sr + z * cr]);
    const m2 = m3.map(([x, y, z]) => isoProj(x, y, z, cx, cy + bob, mScale));
    const faces = [
      { idx: [4, 5, 6, 7], n: [0, 1, 0] }, // top
      { idx: [0, 1, 5, 4], n: [sr, 0, -cr] },
      { idx: [1, 2, 6, 5], n: [cr, 0, sr] },
      { idx: [2, 3, 7, 6], n: [-sr, 0, cr] },
      { idx: [3, 0, 4, 7], n: [-cr, 0, -sr] },
    ];
    const visFaces = faces
      .map(f => {
        const avgDepth = f.idx.reduce((s, vi) => s + m3[vi][0] + m3[vi][2], 0) / 4;
        return { ...f, depth: avgDepth };
      })
      .sort((a, b) => a.depth - b.depth);

    for (const f of visFaces) {
      // Back-face cull in iso view (camera sits at +x, +z, +y)
      const facing = f.n[0] * 0.65 + f.n[2] * 0.65 + f.n[1] * 0.5;
      if (facing < -0.05) continue;
      const q = f.idx.map(vi => m2[vi]);
      let col = 7;
      if (f.n[1] > 0.5) col = 9;
      else if (f.n[0] < f.n[2] - 0.1) col = 8;
      else col = 6;
      const minX = Math.max(4, Math.floor(Math.min(...q.map(v => v[0]))));
      const maxX = Math.min(S - 5, Math.ceil(Math.max(...q.map(v => v[0]))));
      const minY = Math.max(4, Math.floor(Math.min(...q.map(v => v[1]))));
      const maxY = Math.min(S - 5, Math.ceil(Math.max(...q.map(v => v[1]))));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (pointInQuad(x, y, q)) {
            const onEdge = !pointInQuad(x - 1, y, q) || !pointInQuad(x + 1, y, q) ||
                           !pointInQuad(x, y - 1, q) || !pointInQuad(x, y + 1, q);
            grid[y * S + x] = onEdge ? 1 : col;
          }
        }
      }
    }

    // 3. Front outer dashed cyan cube frame edges (with white light traveling around!)
    for (const e of outerFrontEdges) {
      stampDashedEdge(oPts[e[0]], oPts[e[1]], true, pulseFor(e));
    }

    flushWithOutline();
    return canvas;
  };
})();
return sandboxenv_16bit;
},
function(){
const apitest_16bit = (() => {
  // 疎通テスト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 46],      // 1: dark outline
    // Blue round-bottom glass test tube
    [22, 68, 152],     // 2: glass deep blue shadow
    [54, 134, 224],    // 3: glass mid blue
    [134, 204, 250],   // 4: glass bright sheen
    [228, 248, 255],   // 5: glass specular streak
    [18, 34, 68],      // 6: interior dark glass bg
    // Cyan sloshing liquid inside bulb
    [22, 138, 208],    // 7: liquid deep shade
    [68, 208, 255],    // 8: liquid bright cyan
    [176, 246, 255],   // 9: liquid surface meniscus / bubbles
    // Floating green circular check badge
    [16, 86, 48],      // 10: badge shadow
    [32, 174, 86],     // 11: badge vivid green
    [98, 240, 132],    // 12: badge bright highlight
    [255, 255, 255],   // 13: crisp white checkmark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const cx = 33.5;

    // 1. Blue round-bottom flask / test tube: bulb center (33.5, 45) r=14, neck y=27..35, lip rim y=26..29
    const bCy = 45, bR = 14.2;
    // Neck tube & flared lip
    for (let y = 27; y <= 39; y++) {
      for (let x = 27; x <= 40; x++) {
        const isWall = x <= 28 || x >= 39;
        grid[y * S + x] = isWall ? (x <= 28 ? 4 : 2) : 6;
      }
    }
    // Flared top glass lip
    for (let y = 26; y <= 29; y++) {
      for (let x = 24; x <= 43; x++) {
        if (!inRoundRect(x, y, 24, 26, 43, 29, 1)) continue;
        grid[y * S + x] = y === 26 ? 5 : (y === 29 ? 2 : (x < cx ? 4 : 3));
      }
    }
    // Bulb shell + dark inner backing + sloshing cyan liquid
    const sloshSlope = Math.sin(u) * 0.14;
    const sloshY = 42.5 + Math.cos(u * 2) * 0.9;
    for (let y = 30; y <= 60; y++) {
      for (let x = 18; x <= 49; x++) {
        const dx = x - cx, dy = y - bCy;
        const d = Math.hypot(dx, dy);
        if (d > bR) continue;
        if (d > bR - 2.3) {
          // Glossy blue glass outer wall
          grid[y * S + x] = dx < -4 ? 4 : (dx > 5 || dy > 8 ? 2 : 3);
        } else {
          const surfaceY = sloshY + dx * sloshSlope;
          if (y >= surfaceY) {
            let c = 8;
            if (y - surfaceY < 2.0) c = 9;
            else if (y > 51 || dx > 5) c = 7;
            grid[y * S + x] = c;
          } else {
            grid[y * S + x] = 6;
          }
        }
        // Bright curved vertical specular reflection highlight on left glass face
        if (dx > -11.5 && dx < -8.0 && dy > -6 && dy < 6) {
          grid[y * S + x] = 5;
        }
      }
    }
    // Small rising bubbles inside liquid
    const bub1Y = 54 - ((t * 0.8) % 10);
    const bub2Y = 50 - (((t + 20) * 0.8) % 9);
    for (const [bx, by] of [[30, Math.round(bub1Y)], [38, Math.round(bub2Y)]]) {
      grid[by * S + bx] = 9;
      grid[by * S + bx + 1] = 13;
    }

    // 2. Floating green circular checkmark badge popping upward cleanly above mouth!
    const bounce = Math.round(Math.abs(Math.sin(u)) * 3.8);
    const badgeCy = 17 - bounce;
    const badgeR = 8.4;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy) / badgeR;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / badgeR;
        let c = 11;
        if (d > 0.78 && dy > 0.1) c = 10;
        else if (lit > 0.35) c = 12;
        else if (lit < -0.35) c = 10;
        grid[(badgeCy + dy) * S + Math.round(cx + dx)] = c;
      }
    }
    // Bold crisp white checkmark inside floating green badge
    const chk = [
      [-4, 0], [-3, 1], [-2, 2], [-1, 3],
      [0, 2], [1, 1], [2, 0], [3, -1], [4, -2]
    ];
    for (const [ox, oy] of chk) {
      grid[(badgeCy + oy) * S + Math.round(cx + ox)] = 13;
      grid[(badgeCy + oy - 1) * S + Math.round(cx + ox)] = 13;
    }

    flushWithOutline();
    return canvas;
  };
})();
return apitest_16bit;
},
function(){
const schematable_16bit = (() => {
  // データ構造図　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: dark outline
    // White table bodies
    [128, 148, 186],   // 2: table bottom lip shade
    [198, 214, 238],   // 3: row divider / cool tint
    [240, 246, 255],   // 4: paper bright
    [255, 255, 255],   // 5: pure white highlight
    // Blue table header bands
    [22, 60, 148],     // 6: blue shadow
    [36, 118, 226],    // 7: blue mid
    [82, 182, 255],    // 8: blue bright bevel
    // Cyan orthogonal elbow connector & active row glow
    [24, 134, 206],    // 9: link shadow
    [76, 214, 255],    // 10: link vivid cyan
    [186, 246, 255],   // 11: lit row highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawTable(x0, y0, w, h, activeRow) {
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 3)) continue;
        let c = 4;
        if (y <= y0 + 8) {
          c = y <= y0 + 2 ? 8 : (y === y0 + 8 ? 1 : 7);
          if (y === y0 + 1 && x >= x1 - 3) c = 6;
        } else if (y >= y1 - 2) {
          c = 2;
        } else if (x >= x1 - 1) {
          c = 3;
        }
        grid[y * S + x] = c;
      }
    }
    // Three clean blank row bands inside white table (NO text!)
    const rowYs = [y0 + 12, y0 + 21, y0 + 30];
    for (let r = 0; r < 3; r++) {
      const ry = rowYs[r];
      const lit = r === activeRow;
      if (lit) {
        for (let y = ry - 2; y <= ry + 4; y++) {
          for (let x = x0 + 2; x <= x1 - 2; x++) {
            grid[y * S + x] = y === ry - 2 ? 10 : 11;
          }
        }
      }
      // Subtle short abstract bar stub inside row
      for (let x = x0 + 4; x <= x1 - 6; x++) {
        grid[ry * S + x] = lit ? 7 : 3;
        grid[(ry + 1) * S + x] = lit ? 8 : 3;
      }
      // Subtle horizontal row border
      if (r < 2) {
        for (let x = x0 + 2; x <= x1 - 2; x++) {
          grid[(ry + 6) * S + x] = 3;
        }
      }
    }
  }

  function linkPt(u) {
    // Orthogonal elbow link from left table row 0 (27,26) -> (34,26) -> (34,42) -> right table row 1 (40,42)
    if (u < 0.25) return [27 + (u / 0.25) * 7, 26];
    if (u < 0.75) return [34, 26 + ((u - 0.25) / 0.50) * 16];
    return [34 + ((u - 0.75) / 0.25) * 6, 42];
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows white spark traversing elbow bend between tables!
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    const leftActive = p < 0.35 || p > 0.85 ? 0 : -1;
    const rightActive = p >= 0.55 && p < 0.94 ? 1 : -1;

    // 1. Cyan orthogonal connector line linking the two tables
    for (let i = 0; i <= 50; i++) {
      const [px, py] = linkPt(i / 50);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.0) continue;
          grid[Math.round(py + dy) * S + Math.round(px + dx)] = dy < 0 || dx < 0 ? 10 : 9;
        }
      }
    }

    // Traveling bright white spark racing left row -> right row
    if (p >= 0.12 && p <= 0.72) {
      const u = (p - 0.12) / 0.60;
      for (let lag = 0; lag < 8; lag++) {
        const lu = Math.max(0, u - lag * 0.03);
        const [px, py] = linkPt(lu);
        const col = lag < 4 ? 5 : 11;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            grid[Math.round(py + dy) * S + Math.round(px + dx)] = col;
          }
        }
      }
    }

    // 2. Two tables (left slightly higher, right slightly lower)
    drawTable(6, 13, 22, 39, leftActive);
    drawTable(40, 17, 22, 39, rightActive);

    // Anchor node dots at both connector endpoints
    for (const [ax, ay] of [[27, 26], [40, 42]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.3) grid[(ay + dy) * S + (ax + dx)] = 10;
        }
      }
      grid[ay * S + ax] = 5;
    }

    flushWithOutline();
    return canvas;
  };
})();
return schematable_16bit;
},
function(){
const ratethrottle_16bit = (() => {
  // 通信制限　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 46],      // 1: dark outline
    // Blue pinched hourglass pipe walls
    [20, 56, 146],     // 2: blue deep underside wall
    [36, 114, 224],    // 3: blue wall mid
    [82, 180, 255],    // 4: blue upper bevel rim
    [172, 232, 255],   // 5: blue top glint
    // Inner dark glass channel
    [14, 26, 56],      // 6: channel bg
    [22, 42, 86],      // 7: channel lower highlight
    // Four cyan luminous traveling beads
    [42, 178, 242],    // 8: bead halo
    [128, 236, 255],   // 9: bead bright cyan
    [255, 255, 255],   // 10: pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function halfPipe(x) {
    // Smooth pinched neck at center x=33.5
    const d = Math.abs(x - 33.5) / 26.0;
    const pinch = 1.0 - Math.exp(-d * d * 8.5);
    return 6.8 + pinch * 10.6; // center half-h ~6.8 (14px), ends half-h ~17.4 (35px)
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cy = 33.5;
    grid.fill(0);

    // 1. Horizontal blue bottleneck pipe body (x=8..59) + flared flange cuffs
    for (let x = 8; x <= 59; x++) {
      const hh = halfPipe(x);
      const yTop = Math.round(cy - hh);
      const yBot = Math.round(cy + hh);
      for (let y = yTop; y <= yBot; y++) {
        const distTop = y - yTop;
        const distBot = yBot - y;
        let c = 6;
        if (distTop <= 3) c = distTop === 1 ? 5 : (distTop === 0 ? 4 : 3);
        else if (distBot <= 3) c = distBot === 0 ? 2 : 3;
        else if (distBot <= 5) c = 7;
        grid[y * S + x] = c;
      }
    }
    // Chunky flared flange rings at both ends (x=6..9 and x=58..61)
    for (const [fx0, fx1] of [[6, 9], [58, 61]]) {
      for (let y = 14; y <= 53; y++) {
        for (let x = fx0; x <= fx1; x++) {
          let c = 3;
          if (y <= 19) c = 5;
          else if (y <= 24) c = 4;
          else if (y >= 46) c = 2;
          else if (x === fx0) c = 4;
          grid[y * S + x] = c;
        }
      }
    }

    // 2. Four glowing cyan beads flowing left -> right continuously
    // Clustered entering on the left, straightened evenly spaced after passing center neck!
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N; // 4 beads evenly paced across 48-frame cycle
      let bx, by;
      if (p < 0.42) {
        // Left chamber: gently staggered cluster funneling toward neck
        const lp = p / 0.42;
        bx = 10 + lp * 22;
        const spread = (i % 2 === 0 ? -1 : 1) * (1 - lp) * 6.5;
        by = cy + spread;
      } else {
        // Center bottleneck & right exit: strictly centered & evenly spaced!
        const rp = (p - 0.42) / 0.58;
        bx = 32 + rp * 27;
        by = cy;
      }
      const ix = Math.round(bx), iy = Math.round(by);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.7) continue;
          const px = ix + dx, py = iy + dy;
          if (px >= 10 && px <= 57 && grid[py * S + px] !== 0) {
            if (grid[py * S + px] === 6 || grid[py * S + px] === 7 || d < 2.5) {
              grid[py * S + px] = d < 1.6 ? 10 : (d < 2.7 ? 9 : 8);
            }
          }
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return ratethrottle_16bit;
},
function(){
const apikey_16bit = (() => {
  // 認証キー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 18, 10],      // 1: dark warm outline
    // Rich sculpted gold electronic key
    [138, 74, 12],     // 2: bronze deep shadow
    [206, 134, 22],    // 3: antique gold mid
    [248, 200, 52],    // 4: vivid bright gold
    [255, 240, 134],   // 5: gold specular bevel
    // Glowing blue round gem set in key bow (NO keyhole!)
    [16, 62, 152],     // 6: gem deep blue
    [36, 146, 242],    // 7: gem vivid cyan-blue
    [118, 226, 255],   // 8: gem glowing cyan
    [255, 255, 255],   // 9: pure white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 shows glowing blue stone + bright white gleam slicing across shaft!
    const p = ((t + 10) % N) / N;
    grid.fill(0);

    const gemGlow = p < 0.34 ? Math.sin((p / 0.34) * Math.PI) : 0;
    const glintX = p >= 0.16 && p <= 0.68 ? 22 + ((p - 0.16) / 0.52) * 39 : -20;

    // 1. Sleek horizontal golden shaft (x=27..59, y=28..35)
    for (let y = 28; y <= 35; y++) {
      for (let x = 27; x <= 59; x++) {
        let c = 4;
        if (y <= 29) c = 5;
        else if (y >= 34) c = 2;
        else if (y >= 32) c = 3;
        if (Math.abs((x + (y - 31) * 0.8) - glintX) < 3.2) c = 9;
        grid[y * S + x] = c;
      }
    }
    // Subtle decorative collar ring between bow & shaft
    for (let y = 26; y <= 37; y++) {
      for (let x = 28; x <= 31; x++) {
        grid[y * S + x] = y <= 28 ? 5 : (y >= 35 ? 2 : (x === 28 ? 3 : 4));
      }
    }

    // 2. Stepped circuit-style electronic teeth underneath right shaft end
    const teeth = [
      [38, 41, 41],
      [43, 46, 46],
      [49, 52, 43],
      [54, 58, 47],
    ];
    for (const [tx0, tx1, ty1] of teeth) {
      for (let y = 35; y <= ty1; y++) {
        for (let x = tx0; x <= tx1; x++) {
          let c = x === tx0 ? 4 : (x === tx1 || y >= ty1 - 1 ? 2 : 3);
          if (Math.abs((x + (y - 36) * 0.6) - glintX) < 3.0) c = 9;
          grid[y * S + x] = c;
        }
      }
    }
    // Tiny circuit trace line / notch dot along middle teeth
    grid[38 * S + 44] = 8;
    grid[39 * S + 44] = 7;

    // 3. Rounded octagonal golden bow/head on left (cx=18, cy=32, r=12)
    const bx = 18.5, by = 31.5;
    for (let y = 19; y <= 44; y++) {
      for (let x = 6; x <= 30; x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > 12.2) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / 12.2;
        let c = 4;
        if (d > 10.2 && dy > 2) c = 2;
        else if (lit > 0.45) c = 5;
        else if (lit < -0.3) c = 2;
        else if (lit < 0.05) c = 3;
        grid[y * S + x] = c;
      }
    }

    // 4. Faceted round BLUE gem inlaid in center of golden bow (NOT a keyhole!)
    for (let y = 25; y <= 38; y++) {
      for (let x = 12; x <= 25; x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > 6.4) continue;
        if (d > 5.4) {
          grid[y * S + x] = 1; // crisp bezel ring
          continue;
        }
        let c = 7;
        if (gemGlow > 0.35) {
          c = d < 3.0 ? 9 : 8;
        } else {
          if (dx < -1 && dy < -1 && d < 3.5) c = 9;
          else if (dx + dy < 0.5) c = 8;
          else if (d > 3.6) c = 6;
        }
        grid[y * S + x] = c;
      }
    }

    // Crisp white flash tick at right tooth tip when glint arrives
    if (p >= 0.58 && p <= 0.74) {
      grid[31 * S + 62] = 9;
      grid[28 * S + 60] = 8;
      grid[34 * S + 60] = 8;
    }

    flushWithOutline();
    return canvas;
  };
})();
return apikey_16bit;
},
function(){
const twofactorauth_16bit = (() => {
  // 二段階認証　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 16, 32],      // 1: dark outline
    // Dark-navy compact phone frame
    [22, 28, 56],      // 2: casing deep bottom lip
    [38, 48, 86],      // 3: casing mid navy
    [68, 84, 134],     // 4: casing top bevel
    // Inner dark phone screen
    [14, 22, 46],      // 5: screen bg
    [24, 38, 72],      // 6: unlit dot / UI stub
    // Blue heraldic shield overlapping lower-right
    [20, 56, 146],     // 7: shield deep blue shadow
    [36, 114, 224],    // 8: shield vivid blue mid
    [82, 180, 255],    // 9: shield bright bevel
    [176, 232, 255],   // 10: cyan dot lit / shield sheen
    // Vivid green checkmark inside shield
    [30, 178, 88],     // 11: check green shadow
    [98, 246, 138],    // 12: check bright mint-green
    [255, 255, 255],   // 13: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 11.5 + v * 12;
    if (v < 0.50) return 13.0;
    return 13.0 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows all 3 dots lit & vivid green checkmark gleaming in shield!
    const p = ((t + 26) % N) / N;
    grid.fill(0);

    // 1. Compact dark-navy smartphone casing (x=10..42, y=8..58)
    const x0 = 10, y0 = 8, x1 = 42, y1 = 58;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 6)) continue;
        let c = 3;
        if (y <= y0 + 2) c = 4;
        if (x <= x0 + 1) c = 4;
        if (y >= y1 - 3) c = 2;
        if (x >= x1 - 1) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Inner phone display screen (x=14..38, y=14..49)
    for (let y = 14; y <= 49; y++) {
      for (let x = 14; x <= 38; x++) {
        if (!inRoundRect(x, y, 14, 14, 38, 49, 2)) continue;
        grid[y * S + x] = 5;
      }
    }
    // Top speaker notch bar & bottom home indicator pill
    for (let x = 22; x <= 30; x++) grid[11 * S + x] = 6;
    for (let x = 22; x <= 30; x++) grid[53 * S + x] = 4;

    // 2. Three sequential login code dots inside screen (NO digits!)
    const litCount = p < 0.14 ? 0 : p < 0.28 ? 1 : p < 0.42 ? 2 : p < 0.86 ? 3 : 0;
    const dotXs = [19, 26, 33];
    for (let i = 0; i < 3; i++) {
      const lit = i < litCount;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.2) continue;
          grid[(26 + dy) * S + (dotXs[i] + dx)] = lit ? (Math.hypot(dx, dy) < 1.1 ? 13 : 10) : 6;
        }
      }
    }
    // Subtle decorative horizontal bar lines under dots
    for (let x = 17; x <= 34; x++) grid[35 * S + x] = 6;
    for (let x = 17; x <= 29; x++) grid[40 * S + x] = 6;

    // 3. Blue beveled heraldic shield overlapping lower-right corner (cx=44, y=28..58)
    const scx = 44.5, sTop = 28, sH = 30;
    const shieldMask = new Uint8Array(S * S);
    for (let y = sTop; y <= sTop + sH; y++) {
      const hw = shieldHW((y - sTop) / sH);
      for (let x = Math.ceil(scx - hw); x <= Math.floor(scx + hw); x++) {
        if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) shieldMask[y * S + x] = 1;
      }
    }
    // Stamp crisp 1px dark separator seam behind shield
    for (let y = sTop - 1; y <= sTop + sH + 1; y++) {
      for (let x = 28; x <= 60; x++) {
        const idx = y * S + x;
        if (!shieldMask[idx]) continue;
        for (const off of [-1, 1, -S, S]) {
          if (!shieldMask[idx + off] && grid[idx + off] !== 0) grid[idx + off] = 1;
        }
      }
    }
    // Fill shield surface
    for (let y = sTop; y <= sTop + sH; y++) {
      const v = (y - sTop) / sH;
      const hw = shieldHW(v);
      for (let x = Math.ceil(scx - hw); x <= Math.floor(scx + hw); x++) {
        const dx = x - scx;
        let c = 8;
        if (Math.abs(dx) > hw - 2.2 || v < 0.09) c = dx < 0 ? 9 : 7;
        else if (dx < 0) c = v < 0.35 ? 10 : 9;
        else if (dx > 4 || v > 0.72) c = 7;
        grid[y * S + x] = c;
      }
    }

    // 4. Vivid green checkmark pops inside shield once all 3 dots light!
    if (litCount === 3) {
      const checkPulse = p >= 0.42 && p < 0.72 ? Math.sin(((p - 0.42) / 0.30) * Math.PI) : 0;
      const chkPts = [
        [-6, 0], [-5, 1], [-4, 2], [-3, 3], [-2, 4],
        [-1, 3], [0, 2], [1, 1], [2, 0], [3, -1], [4, -2], [5, -3], [6, -4]
      ];
      // Crisp dark backing rim so bright green check pops cleanly off blue shield
      for (const [ox, oy] of chkPts) {
        const px = Math.round(scx + ox), py = 43 + oy;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 1.8) grid[(py + dy) * S + (px + dx)] = 1;
          }
        }
      }
      for (const [ox, oy] of chkPts) {
        const px = Math.round(scx + ox), py = 43 + oy;
        grid[py * S + px] = checkPulse > 0.5 ? 13 : 12;
        grid[(py - 1) * S + px] = 13;
        grid[(py + 1) * S + px] = 11;
      }
      if (checkPulse > 0.4) {
        grid[33 * S + 50] = 13;
        grid[35 * S + 54] = 12;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return twofactorauth_16bit;
},
function(){
const ssopass_16bit = (() => {
  // 統合ログイン　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: dark outline
    // Left silver key
    [98, 114, 142],    // 2: silver deep shadow
    [176, 194, 220],   // 3: silver mid
    [232, 240, 252],   // 4: silver bright bevel
    [255, 255, 255],   // 5: pure white gleam
    // Three right blue mini panels -> turn green on auth!
    [20, 58, 148],     // 6: blue shadow
    [36, 114, 224],    // 7: blue mid
    [82, 180, 255],    // 8: blue bright / ray cyan
    // Green unlocked panel glow
    [16, 98, 52],      // 9: green shadow
    [36, 188, 94],     // 10: green mid
    [118, 248, 152],   // 11: green bright flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function stampRay(x0, y0, x1, y1, lit) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u);
      grid[py * S + px] = lit ? 5 : 8;
      grid[(py + 1) * S + px] = lit ? 11 : 7;
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows key turned slightly & all 3 right panels gleaming green!
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    const turnWave = p >= 0.16 && p <= 0.68 ? Math.sin(((p - 0.16) / 0.52) * Math.PI) : 0;
    const isGreen = turnWave > 0.35;
    const keyAng = -Math.PI / 2 + turnWave * 0.36; // slight upright turn/rock

    // 1. Fanning rays from key right edge to 3 stacked rounded mini panels
    const panelYs = [[12, 23], [28, 39], [44, 55]];
    for (const [py0, py1] of panelYs) {
      stampRay(23, 33, 41, Math.round((py0 + py1) * 0.5), isGreen);
    }

    // 2. Left sculpted silver key rotating subtly
    const kCx = 16, kCy = 39;
    const ca = Math.cos(keyAng), sa = Math.sin(keyAng);
    for (let y = 11; y <= 55; y++) {
      for (let x = 5; x <= 29; x++) {
        // Transform relative to key pivot
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        // Local horizontal key centered at bow (lx=-6, ly=0), shaft along +lx up to +22
        const dBow = Math.hypot(lx + 6, ly);
        const inBow = dBow <= 8.8 && dBow >= 3.6;
        const inShaft = Math.abs(ly) <= 2.4 && lx >= 1 && lx <= 21;
        const inT1 = lx >= 13 && lx <= 15.8 && ly >= 2 && ly <= 7.2;
        const inT2 = lx >= 18 && lx <= 20.8 && ly >= 2 && ly <= 8.4;
        if (!inBow && !inShaft && !inT1 && !inT2) continue;
        let c = 3;
        if (ly < -0.6 || (inBow && dBow > 6.5 && lx < -3)) c = 4;
        if (turnWave > 0.4 && inShaft && lx > 10) c = 5;
        if (ly > 1.4 || (inBow && dyCheck(ly))) c = 2;
        grid[y * S + x] = c;
      }
    }
    function dyCheck(v) { return v > 4.5; }

    // 3. Right three stacked rounded blue mini panels (all turn bright green simultaneously!)
    for (const [py0, py1] of panelYs) {
      const x0 = 42, x1 = 60;
      const base = isGreen ? 9 : 6;
      for (let y = py0; y <= py1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inRoundRect(x, y, x0, py0, x1, py1, 3)) continue;
          let c = base + 1;
          if (y <= py0 + 2) c = base + 2;
          else if (y >= py1 - 2) c = base;
          if (isGreen && y === py0 + 1 && x >= x0 + 3 && x <= x1 - 4) c = 5;
          grid[y * S + x] = c;
        }
      }
      // Small bright indicator dot inside each panel
      grid[(py0 + 5) * S + (x0 + 4)] = 5;
      grid[(py0 + 6) * S + (x0 + 4)] = base + 2;
      for (let x = x0 + 8; x <= x1 - 4; x++) {
        grid[(py0 + 6) * S + x] = isGreen ? 5 : 8;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return ssopass_16bit;
},
function(){
const encryptionlock_16bit = (() => {
  // 通信暗号化　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 46],      // 1: dark outline
    // Blue padlock body
    [20, 56, 146],     // 2: blue deep underside
    [36, 114, 224],    // 3: blue vivid mid
    [82, 180, 255],    // 4: blue upper bevel
    [176, 232, 255],   // 5: cyan pulse sheen
    // Silver metallic shackle
    [102, 118, 148],   // 6: silver shade
    [186, 204, 228],   // 7: silver mid
    [244, 248, 255],   // 8: silver bright
    // Eight orbiting cyan dots
    [28, 142, 224],    // 9: dot outer blue
    [92, 218, 255],    // 10: dot bright cyan
    [255, 255, 255],   // 11: pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(u * 2);
    grid.fill(0);

    const cx = 33.5, cy = 33.5;

    // 1. Silver curved padlock shackle arch (centered cleanly above blue body)
    const shR_out = 9.5, shR_in = 5.6;
    const shCy = 30.5;
    for (let y = 18; y <= 37; y++) {
      for (let x = 23; x <= 44; x++) {
        const dx = x - cx, dy = y - shCy;
        if (y <= shCy) {
          const d = Math.hypot(dx, dy);
          if (d >= shR_in && d <= shR_out) {
            grid[y * S + x] = dx < -1 ? 8 : (d > shR_out - 1.4 && dx > 3 ? 6 : 7);
          }
        } else if (Math.abs(dx) >= shR_in && Math.abs(dx) <= shR_out) {
          grid[y * S + x] = dx < 0 ? 8 : (dx > 7 ? 6 : 7);
        }
      }
    }

    // 2. Central rounded beveled blue padlock body (x=21..46, y=32..50)
    const bx0 = 21, by0 = 32, bx1 = 46, by1 = 50;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, 4)) continue;
        let c = 3;
        if (y <= by0 + 2) c = pulse > 0.55 ? 5 : 4;
        else if (x <= bx0 + 2) c = 4;
        else if (y >= by1 - 3) c = 2;
        else if (x >= bx1 - 2) c = 2;
        // Subtle glowing cyan shield core strip / pulse highlight
        if (pulse > 0.65 && Math.hypot(x - cx, y - 41) < 5.5) c = 5;
        grid[y * S + x] = c;
      }
    }
    // Crisp dark vertical keyhole emblem inside padlock body
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) grid[(39 + dy) * S + Math.round(cx + dx)] = 1;
      }
    }
    for (let y = 41; y <= 45; y++) {
      grid[y * S + 33] = 1;
      grid[y * S + 34] = 1;
    }

    // 3. Eight cyan dots orbiting continuously clockwise at radius 24.5px
    const orbR = 24.5;
    for (let i = 0; i < 8; i++) {
      const a = u * 0.25 * 4 + (i * Math.PI * 2) / 8; // seamless 8-dot step rotation
      const ox = Math.round(cx + Math.cos(a) * orbR);
      const oy = Math.round(cy + Math.sin(a) * orbR);
      const bright = (i % 2 === 0);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.8) continue;
          let c = d < 1.3 ? 11 : (bright ? 10 : 9);
          grid[(oy + dy) * S + (ox + dx)] = c;
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return encryptionlock_16bit;
},
function(){
const permissionrole_16bit = (() => {
  // 権限管理　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: dark outline
    // Blue sculpted user silhouette
    [20, 58, 146],     // 2: blue deep shadow
    [36, 114, 224],    // 3: blue vivid mid
    [82, 180, 255],    // 4: blue upper bevel
    [176, 236, 255],   // 5: cyan rim glow highlight
    // Golden role key overlapping lower-right
    [152, 84, 12],     // 6: gold bronze shadow
    [228, 162, 24],    // 7: gold mid
    [255, 224, 72],    // 8: gold bright
    [255, 255, 232],   // 9: pure white sparkle flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows crisp tilted golden key gleaming + bright cyan silhouette rim!
    const p = ((t + 10) % N) / N;
    grid.fill(0);

    const glow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const tiltAng = -0.35 + glow * 0.30; // gentle rock tilt

    const cx = 27.5;
    // 1. Blue sculpted user bust silhouette: head circle + rounded broad shoulders
    for (let y = 11; y <= 34; y++) {
      for (let x = 15; x <= 40; x++) {
        const dx = x - cx, dy = y - 22.5;
        const d = Math.hypot(dx, dy) / 10.8;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / 10.8;
        let c = 3;
        if (d > 0.80 && glow > 0.3) c = 5;
        else if (d > 0.84 && dy > 0.2) c = 2;
        else if (lit > 0.42) c = 5;
        else if (lit > 0.1) c = 4;
        else if (lit < -0.35) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Rounded shoulders torso arch (y=34..56)
    for (let y = 34; y <= 56; y++) {
      for (let x = 8; x <= 47; x++) {
        const dx = (x - cx) / 19.0;
        const dy = (y - 54.0) / 19.5;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (y > 54) continue;
        let c = 3;
        if (d > 0.86 && glow > 0.3) c = 5;
        else if (y >= 51) c = 2;
        else if (dx < -0.35 && dy < -0.3) c = 4;
        else if (dx > 0.35) c = 2;
        // Thin dark neck separation groove under head
        if (y === 34 && Math.abs(x - cx) <= 6) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 2. Small golden key nestled at lower-right corner (pivot around bow 43,47)
    const kCx = 44, kCy = 46;
    const ca = Math.cos(tiltAng), sa = Math.sin(tiltAng);
    const keyPts = [];
    for (let y = 32; y <= 60; y++) {
      for (let x = 32; x <= 62; x++) {
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        const dBow = Math.hypot(lx, ly);
        const inBow = dBow <= 7.0 && dBow >= 2.8;
        const inShaft = Math.abs(ly) <= 2.1 && lx >= 5 && lx <= 16.5;
        const inT1 = lx >= 11 && lx <= 13 && ly >= 2 && ly <= 5.5;
        const inT2 = lx >= 14.5 && lx <= 16.5 && ly >= 2 && ly <= 6.5;
        if (!inBow && !inShaft && !inT1 && !inT2) continue;
        let c = 7;
        if (ly < -0.5) c = glow > 0.55 ? 9 : 8;
        else if (ly > 1.2) c = 6;
        keyPts.push([x, y, c]);
      }
    }
    // Stamp crisp 1px dark separator seam behind key over blue silhouette
    for (const [kx, ky] of keyPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = kx + ox, ny = ky + oy;
        if (nx >= 1 && nx < S - 1 && ny >= 1 && ny < S - 1 && grid[ny * S + nx] !== 0) {
          grid[ny * S + nx] = 1;
        }
      }
    }
    for (const [kx, ky, col] of keyPts) {
      if (kx >= 2 && kx < S - 2 && ky >= 2 && ky < S - 2) {
        grid[ky * S + kx] = col;
      }
    }

    // Sparkle star glint above key bow during gleam
    if (glow > 0.4) {
      grid[35 * S + 50] = 9;
      grid[34 * S + 50] = 9;
      grid[36 * S + 50] = 9;
      grid[35 * S + 49] = 8;
      grid[35 * S + 51] = 8;
    }

    flushWithOutline();
    return canvas;
  };
})();
return permissionrole_16bit;
}
]);
