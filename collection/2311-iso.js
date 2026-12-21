window.pixelBatch("2311-iso",[
function(){
const promptmagic_iso = (() => {
  // AI自動生成（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1228", // 1 dark outline
    "#161c3a", // 2 shaft deep shadow wall
    "#26305c", // 3 shaft mid navy
    "#4c5e94", // 4 shaft upper bevel
    "#7a8aae", // 5 tip metal shade
    "#cedef6", // 6 tip metal bright
    "#ffffff", // 7 pure white flash
    "#1c76d4", // 8 cyan star shadow wall
    "#4acaff", // 9 cyan vivid
    "#b0f2ff", // 10 cyan ice highlight
    "#a66010", // 11 gold star bronze wall
    "#eeae1c", // 12 gold mid
    "#ffe456", // 13 gold bright
    "#ffffdc", // 14 gold flash core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function drawStarGem(cx, cy, rx, ry, depth, palBase, flash) {
    const whiteIdx = palBase === 11 ? 14 : 7;
    for (let d = depth; d >= 0; d--) {
      const ox = d * 0.78, oy = d * 0.48;
      for (let ly = Math.floor(-ry - 1); ly <= Math.ceil(ry + 1); ly++) {
        for (let lx = Math.floor(-rx - 1); lx <= Math.ceil(rx + 1); lx++) {
          const u = lx / rx, v = ly / ry;
          const dd = Math.pow(Math.abs(u), 0.58) + Math.pow(Math.abs(v), 0.58);
          if (dd > 1.0) continue;
          let c;
          if (d > 0) c = palBase;
          else {
            const r = Math.hypot(u, v);
            c = palBase + 1;
            if (r < 0.25 + flash * 0.16) c = whiteIdx;
            else if (u + v < 0.05) c = palBase + 2;
            else if (dd > 0.72) c = palBase;
            if (flash > 0.5 && (Math.abs(u) < 0.11 || Math.abs(v) < 0.11) && r < 0.85) c = 7;
          }
          setPx(cx + lx * 0.94 + ox, cy + ly + lx * 0.14 + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const flick = Math.sin(Math.min(1, Math.max(0, (t - 4) / 14)) * Math.PI) * (t >= 4 && t <= 18 ? 1 : 0);
    const tipShiftX = flick * 2.5;
    const tipShiftY = -flick * 2.6;

    // 1. Thick 3D hexagonal dark-navy magic wand angling diagonally upward-right
    const x0 = 13, y0 = 64, x1 = 44 + tipShiftX, y1 = 33 + tipShiftY;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    for (let d = 5; d >= 0; d--) {
      const ox = d * 0.72, oy = d * 0.52;
      for (let along = -2.5; along <= len + 2.2; along += 0.55) {
        const w = 4.2 - (Math.max(0, along) / len) * 0.7;
        for (let perp = -w; perp <= w; perp += 0.55) {
          const px = x0 + ux * along + nx * perp + ox;
          const py = y0 + uy * along + ny * perp + oy;
          let c;
          if (along > len - 9.0) {
            c = d > 1 ? 5 : (perp > 0.8 ? 7 : (perp < -1.2 ? 5 : 6));
            if (d === 0 && along < len - 8.2) c = 1;
          } else {
            if (d > 1) c = 2;
            else c = perp > 1.0 ? 4 : (perp < -1.2 ? 2 : 3);
            if (along < 4.0 && d === 0 && perp > -1.2) c = 5;
          }
          setPx(px, py, c);
        }
      }
    }

    // 2. Three extruded 3D diamond-cut 4-point stars popping sequentially from wand tip
    const f0 = Math.pow(Math.max(0, Math.sin(u + 0.5)), 2);
    const f1 = Math.pow(Math.max(0, Math.sin(u - 1.1)), 2);
    const f2 = Math.pow(Math.max(0, Math.sin(u - 2.6)), 2);

    drawStarGem(38.0 - f2 * 0.6, 15.0 - f2 * 1.0, 6.2 + f2 * 1.6, 6.8 + f2 * 1.6, 4, 8, f2);
    drawStarGem(53.5 + f0 * 1.4, 24.5 - f0 * 1.2, 9.8 + f0 * 1.9, 10.6 + f0 * 1.9, 5, 8, f0);
    drawStarGem(62.5 + f1 * 1.0, 41.0 + f1 * 0.8, 7.0 + f1 * 1.6, 7.6 + f1 * 1.6, 4, 11, f1);

    if (flick > 0.3) {
      setPx(46, 28, 7);
      setPx(48, 20, 13);
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return promptmagic_iso;
},
function(){
const aibrain_iso = (() => {
  // 学習モデル（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1630", // 1 dark outline
    "#163a94", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#4eaeff", // 4 blue bright bevel
    "#a4e4ff", // 5 cyan glow
    "#ffffff", // 6 pure white pulse core
    "#2a8ad6", // 7 spoke mid blue
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Isometric horizontal hexagon constellation
  function iso(u, v, z) {
    return [39.5 + u * 0.94 - v * 0.24, 44.5 + u * 0.14 + v * 0.68 - z];
  }

  const hexR = 25.0;
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    nodes.push([Math.cos(a) * hexR, Math.sin(a) * hexR]);
  }

  function stampBeam(u0, v0, z0, u1, v1, z1, r, cTop, cSide) {
    const steps = 42;
    for (let zOff = 0; zOff <= 3; zOff++) {
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const u = u0 + (u1 - u0) * s;
        const v = v0 + (v1 - v0) * s;
        const z = z0 + (z1 - z0) * s + zOff;
        const [px, py] = iso(u, v, z);
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (Math.hypot(dx, dy) <= r) setPx(px + dx, py + dy, zOff === 3 ? cTop : cSide);
          }
        }
      }
    }
  }

  function drawPuck(cu, cv, rad, h, glow) {
    for (let z = 0; z < h; z++) {
      for (let dv = -rad; dv <= rad; dv += 0.6) {
        for (let du = -rad; du <= rad; du += 0.6) {
          if (Math.hypot(du, dv) > rad) continue;
          const [px, py] = iso(cu + du, cv + dv, z);
          setPx(px, py, (du < -rad * 0.2 && z > 1) ? 3 : 2);
        }
      }
    }
    for (let dv = -rad; dv <= rad; dv += 0.55) {
      for (let du = -rad; du <= rad; du += 0.55) {
        const d = Math.hypot(du, dv) / rad;
        if (d > 1.0) continue;
        const [px, py] = iso(cu + du, cv + dv, h);
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = 3;
        if (d > 0.80 && dv > 0.2) c = 2;
        else if (lit > 0.45) c = 5;
        else if (lit > 0.08) c = 4;
        else if (lit < -0.35) c = 2;
        if (glow > 0.25) {
          if (d < 0.40 + glow * 0.22) c = 6;
          else if (d < 0.78) c = 5;
          else c = 4;
        } else if (Math.hypot(du + rad * 0.28, dv + rad * 0.3) < rad * 0.22) {
          c = 6;
        }
        setPx(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    // 1. Hexagonal perimeter 3D links
    for (let i = 0; i < 6; i++) {
      const a = nodes[i], b = nodes[(i + 1) % 6];
      stampBeam(a[0], a[1], 1, b[0], b[1], 1, 1.5, 4, 2);
    }

    // 2. Slanted radial spokes rising slightly toward taller center node
    for (let i = 0; i < 6; i++) {
      stampBeam(0, 0, 4, nodes[i][0], nodes[i][1], 1, 1.5, 7, 2);
    }

    // 3. Traveling cyan radial pulses
    for (let i = 0; i < 6; i++) {
      const lp = (p - i * (1 / 6) + 2) % 1;
      if (lp < 0.48) {
        const dist = lp / 0.48;
        const pu = nodes[i][0] * dist, pv = nodes[i][1] * dist, pz = 7.5 - dist * 3.0;
        const tailD = Math.max(0, dist - 0.22);
        stampBeam(nodes[i][0] * tailD, nodes[i][1] * tailD, 7.5 - tailD * 3.0, pu, pv, pz, 1.4, 5, 5);
        const [bx, by] = iso(pu, pv, pz + 3.0);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 2.3) setPx(bx + dx, by + dy, 6);
          }
        }
      }
    }

    // 4. Depth-sorted outer pucks + elevated central hub puck
    const order = [0, 1, 5, -1, 2, 4, 3]; // back (-v) to front (+v); -1 = center
    for (const idx of order) {
      if (idx === -1) {
        const cGlow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 4));
        drawPuck(0, 0, 9.6, 12.0, cGlow);
      } else {
        const lp = (p - idx * (1 / 6) + 2) % 1;
        const glow = (lp >= 0.44 && lp < 0.72) ? Math.sin(((lp - 0.44) / 0.28) * Math.PI) : 0;
        drawPuck(nodes[idx][0], nodes[idx][1], 6.8, 7.5, glow);
      }
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aibrain_iso;
},
function(){
const voiceprompt_iso = (() => {
  // 音声入力指示（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e182e", // 1 dark outline
    "#1656b2", // 2 bar deep wall
    "#2496e8", // 3 bar mid blue-cyan
    "#52d4ff", // 4 bar vivid cyan
    "#baf6ff", // 5 bar top cap sheen
    "#a45c0e", // 6 gold star shadow wall
    "#eaa818", // 7 gold mid
    "#ffe048", // 8 gold bright
    "#ffffe6", // 9 pure white flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function iso(u, v, z) {
    return [37.5 + u * 0.90 - v * 0.60, 44.0 + u * 0.28 + v * 0.45 - z];
  }

  function drawIsoCapsule(cu, cv, r, halfH) {
    // 3D vertical rounded pill cylinder centered around z=0
    for (let z = -halfH; z <= halfH; z += 0.65) {
      const capDist = Math.abs(z) - (halfH - r);
      const rad = capDist > 0 ? Math.sqrt(Math.max(0, r * r - capDist * capDist)) : r;
      if (rad < 0.4) continue;
      for (let dv = -rad; dv <= rad; dv += 0.6) {
        for (let du = -rad; du <= rad; du += 0.6) {
          if (Math.hypot(du, dv) > rad) continue;
          const [px, py] = iso(cu + du, cv + dv, z);
          let c = 3;
          if (z > halfH - 2.2) c = (du < 0 && dv < 0) ? 5 : 4;
          else if (du < -rad * 0.35 && dv <= 1.0) c = 4;
          else if (du < -rad * 0.55 && z > -halfH + 4 && z < halfH - 4) c = 5;
          else if (du > rad * 0.35 || z < -halfH + 3.0) c = 2;
          setPx(px, py, c);
        }
      }
    }
  }

  function drawStarGem(cx, cy, r, flash) {
    for (let d = 4; d >= 0; d--) {
      const ox = d * 0.72, oy = d * 0.45;
      for (let ly = Math.floor(-r - 1); ly <= Math.ceil(r + 1); ly++) {
        for (let lx = Math.floor(-r - 1); lx <= Math.ceil(r + 1); lx++) {
          const u = lx / r, v = ly / (r + 0.8);
          const dd = Math.pow(Math.abs(u), 0.56) + Math.pow(Math.abs(v), 0.56);
          if (dd > 1.0) continue;
          let c = d > 0 ? 6 : 8;
          if (d === 0) {
            if (Math.hypot(u, v) < 0.28 + flash * 0.16) c = 9;
            else if (u + v > 0.15 || dd > 0.72) c = 6;
            else if (u + v > -0.1) c = 7;
          }
          setPx(cx + lx * 0.94 + ox, cy + ly + lx * 0.14 + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Four 3D rounded cyan waveform bars aligned neatly along the iso baseline
    const us = [-21, -7, 7, 21];
    const baseH = [12, 20, 15, 11];
    const phases = [0.2, 1.3, 2.5, 3.8];
    for (let i = 0; i < 4; i++) {
      const wave = 0.5 + 0.5 * Math.sin(u * 2 + phases[i]);
      const halfH = Math.min(24.0, baseH[i] * 0.55 + wave * 9.0);
      drawIsoCapsule(us[i], 0, 4.6, halfH);
    }

    // Small raised 3D golden 4-point star twinkling at upper-right
    const sFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.8)), 2);
    drawStarGem(60.5, 18.5, 8.2 + sFlash * 2.1, sFlash);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return voiceprompt_iso;
},
function(){
const contextmemory_iso = (() => {
  // 記憶コンテキスト（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162e", // 1 dark outline
    "#163c94", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#52b4ff", // 4 blue bright bevel
    "#b0e8ff", // 5 blue top highlight
    "#8096bc", // 6 white card deep wall
    "#c6d6ee", // 7 white card cool mid
    "#f0f6ff", // 8 white card bright
    "#ffffff", // 9 pure white gleam
    "#3e9cee", // 10 pale bar on white card
    "#a4e0ff", // 11 pale bar on blue card
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Thick upright 3/4 isometric card slab receding along (+d, +d*0.56)
  function drawIsoCard(cx, cy, hw, hh, isBlue, gleam) {
    const base = isBlue ? 2 : 6;
    const thick = 4;

    function map(lx, ly, d) {
      return [cx + lx * 0.88 + d * 0.90, cy + ly + lx * 0.17 + d * 0.54];
    }

    // Dark separator outline behind card edge
    for (let ly = -hh - 1; ly <= hh + 1; ly++) {
      for (let lx = -hw - 1; lx <= hw + 1; lx++) {
        if (!inRR(lx, ly, -hw - 1, -hh - 1, hw + 1, hh + 1, 5.5)) continue;
        const [px, py] = map(lx, ly, thick + 0.5);
        setPx(px, py, 1);
      }
    }

    // Extruded card thickness walls
    for (let d = thick; d >= 1; d--) {
      for (let ly = -hh; ly <= hh; ly++) {
        for (let lx = -hw; lx <= hw; lx++) {
          if (!inRR(lx, ly, -hw, -hh, hw, hh, 4.5)) continue;
          const [px, py] = map(lx, ly, d);
          setPx(px, py, d > 2 ? base : base + 1);
        }
      }
    }

    // Front card face
    for (let ly = -hh; ly <= hh; ly++) {
      for (let lx = -hw; lx <= hw; lx++) {
        if (!inRR(lx, ly, -hw, -hh, hw, hh, 4.5)) continue;
        const [px, py] = map(lx, ly, 0);
        let c = base + 1;
        if (ly <= -hh + 2) c = gleam > 0.3 ? 9 : base + 2;
        if (ly === -hh + 1 && lx >= -hw + 4 && lx <= hw - 5) c = base + 3;
        if (ly >= hh - 2 || lx >= hw - 2) c = base;
        else if (lx <= -hw + 2) c = base + 2;
        if (gleam > 0.45 && Math.abs((lx + hw) + (ly + hh) - gleam * 44) < 4.8) c = 9;
        setPx(px, py, c);
      }
    }

    // Abstract horizontal memory bars (NO text)
    const barCol = isBlue ? 11 : 10;
    const barSpecs = [[-hw + 6, -hh + 9, hw - 8], [-hw + 6, -hh + 16, hw - 12], [-hw + 6, -hh + 23, hw - 6]];
    for (const [bx0, by, bx1] of barSpecs) {
      if (by < hh - 5) {
        for (let lx = bx0; lx <= bx1; lx++) {
          const [px, py] = map(lx, by, 0);
          setPx(px, py, barCol);
          setPx(px, py + 1, gleam > 0.5 ? 9 : barCol);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const slots = [
      { cx: 50, cy: 25, hw: 17, hh: 16 },
      { cx: 38, cy: 38, hw: 19, hh: 17 },
      { cx: 26, cy: 50, hw: 20, hh: 18 },
    ];
    const isBlue = [true, false, true];

    const step = Math.floor(t / 16);
    const local = (t % 16) / 16;
    const ease = local < 0.7 ? 0.5 * (1 - Math.cos((local / 0.7) * Math.PI)) : 1;

    const list = [];
    for (let i = 0; i < 3; i++) {
      const cur = (i + step) % 3, nxt = (cur + 1) % 3;
      const a = slots[cur], b = slots[nxt];
      let cx = a.cx + (b.cx - a.cx) * ease;
      let cy = a.cy + (b.cy - a.cy) * ease;
      let hw = a.hw + (b.hw - a.hw) * ease;
      let hh = a.hh + (b.hh - a.hh) * ease;
      let depth = cur + (nxt - cur) * ease;
      let gleam = 0;
      if (cur === 2) {
        cx += Math.sin(ease * Math.PI) * 6;
        cy -= Math.sin(ease * Math.PI) * 5;
        depth = ease < 0.5 ? 2.5 : -0.5;
      } else if (cur === 1) {
        gleam = ease > 0.35 ? Math.sin(((ease - 0.35) / 0.65) * Math.PI) : 0;
        depth = 1.0 + ease * 1.1;
      } else {
        depth = ease;
      }
      list.push({ depth, cx, cy, hw: Math.round(hw), hh: Math.round(hh), isBlue: isBlue[i], gleam });
    }
    list.sort((a, b) => a.depth - b.depth);

    grid.fill(0);
    for (const c of list) drawIsoCard(c.cx, c.cy, c.hw, c.hh, c.isBlue, c.gleam);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return contextmemory_iso;
},
function(){
const tokenmeter_iso = (() => {
  // 使用量メーター（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1224", // 1 dark outline
    "#1a223e", // 2 bezel deep wall
    "#303c66", // 3 bezel mid
    "#586c9e", // 4 bezel bevel highlight
    "#10162c", // 5 dial recessed bg
    "#167e3e", // 6 green dim
    "#36d462", // 7 green bright
    "#a2fcb2", // 8 green flash
    "#b08616", // 9 yellow dim
    "#f8d230", // 10 yellow bright
    "#fff6a4", // 11 yellow flash
    "#ac4812", // 12 orange dim
    "#fa8022", // 13 orange bright
    "#ffce80", // 14 orange flash
    "#92a4c6", // 15 needle cool shadow
    "#ffffff", // 16 pure white needle
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // 3/4 tilted standing gauge casing extruded backward along (+d, +d*0.52)
  function map(lx, ly, d) {
    return [37.0 + lx * 0.90 + d * 0.92, 51.0 + ly + lx * 0.14 + d * 0.56];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    let val;
    if (p < 0.62) val = 0.5 * (1 - Math.cos((p / 0.62) * Math.PI));
    else val = 0.5 * (1 + Math.cos(((p - 0.62) / 0.38) * Math.PI));

    grid.fill(0);
    const outerR = 30.5, bandOut = 26.2, bandIn = 15.2;

    // 1. Thick extruded dark-slate semicircular housing
    for (let d = 9; d >= 1; d--) {
      for (let ly = -31; ly <= 7; ly++) {
        for (let lx = -31; lx <= 31; lx++) {
          const r = Math.hypot(lx, ly);
          const inSemi = ly <= 0 && r <= outerR;
          const inBase = ly > 0 && ly <= 6.5 && Math.abs(lx) <= outerR - 0.5;
          if (!inSemi && !inBase) continue;
          const [px, py] = map(lx, ly, d);
          let c = d > 4 ? 2 : 3;
          if (ly < -14 && lx < -8 && d < 3) c = 4;
          setPx(px, py, c);
        }
      }
    }

    // 2. Front dial face + three crisp color arc bands (NO numbers)
    for (let ly = -31; ly <= 7; ly++) {
      for (let lx = -31; lx <= 31; lx++) {
        const r = Math.hypot(lx, ly);
        const [px, py] = map(lx, ly, 0);
        if (ly > 0 && ly <= 6.5 && Math.abs(lx) <= outerR - 0.5) {
          setPx(px, py, ly >= 4.5 ? 2 : (ly <= 1.5 ? 4 : 3));
          continue;
        }
        if (ly > 0 || r > outerR) continue;
        let c = 3;
        if (r > outerR - 2.2 && ly < -8) c = 4;
        else if (r > outerR - 2.2) c = 2;
        else if (r < bandOut + 0.5) {
          if (r >= bandIn && r <= bandOut) {
            const angNorm = 1 - Math.atan2(-ly, lx) / Math.PI;
            if (Math.abs(angNorm - 0.333) < 0.018 || Math.abs(angNorm - 0.666) < 0.018) {
              c = 1;
            } else {
              const active = val >= angNorm - 0.06;
              let base = 6, bright = 7;
              if (angNorm >= 0.666) { base = 12; bright = 13; }
              else if (angNorm >= 0.333) { base = 9; bright = 10; }
              c = active ? bright : base;
              if (active && r > bandOut - 2.2) c = bright + 1;
              else if (!active && r > bandOut - 1.6) c = base + 1;
            }
          } else c = 5;
        }
        setPx(px, py, c);
      }
    }

    // 3. Raised 3D white needle slightly forward from dial face (d=-1.8)
    const nAng = Math.PI - val * (Math.PI - 0.24) - 0.12;
    const ux = Math.cos(nAng), uy = -Math.sin(nAng);
    const nx = -uy, ny = ux;
    const nLen = 22.8;

    for (let ly = -30; ly <= 6; ly += 0.6) {
      for (let lx = -26; lx <= 26; lx += 0.6) {
        const along = lx * ux + ly * uy;
        const perp = lx * nx + ly * ny;
        if (along < -2 || along > nLen + 1.5) continue;
        const hw = (1 - Math.max(0, along) / (nLen + 1.5)) * 3.1 + 1.3;
        if (Math.abs(perp) <= hw) {
          const [px, py] = map(lx, ly, -0.6);
          setPx(px, py, 1);
        }
      }
    }
    for (let ly = -30; ly <= 6; ly += 0.55) {
      for (let lx = -26; lx <= 26; lx += 0.55) {
        const along = lx * ux + ly * uy;
        const perp = lx * nx + ly * ny;
        if (along < -1 || along > nLen) continue;
        const hw = (1 - Math.max(0, along) / nLen) * 2.6 + 0.5;
        if (Math.abs(perp) <= hw) {
          const [px, py] = map(lx, ly, -1.8);
          setPx(px, py, perp > 0.6 ? 15 : 16);
        }
      }
    }

    // 4. Raised cylindrical pivot hub cap
    for (let d = 0; d >= -3; d--) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const rr = Math.hypot(dx, dy);
          if (rr > 6.5) continue;
          const [px, py] = map(dx, dy, d);
          let c;
          if (d > -3) c = rr > 5.0 ? 1 : 2;
          else if (rr > 5.0) c = 1;
          else if (rr > 3.2) c = dy < 0 ? 4 : 2;
          else c = dx < 0 && dy < 0 ? 16 : 15;
          setPx(px, py, c);
        }
      }
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tokenmeter_iso;
},
function(){
const branchfork_iso = (() => {
  // ブランチ分岐（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c182a", // 1 dark outline
    "#163c94", // 2 blue deep wall
    "#2472e0", // 3 blue mid
    "#52b4ff", // 4 blue bevel
    "#b0e8ff", // 5 blue specular
    "#0e522e", // 6 green deep wall
    "#1a9c4e", // 7 green mid
    "#4ce270", // 8 green bevel
    "#aefcbc", // 9 green bright sheen
    "#ffffff", // 10 pure white
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Isometric plane tilted back for strong vertical fork read
  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.36, 44.5 + u * 0.22 + v * 0.62 - z];
  }

  function branchPt(s) {
    const u0 = -15, v0 = 20, u1 = -15, v1 = -2, u2 = 19, v2 = 8, u3 = 19, v3 = -18;
    const ip = 1 - s;
    return [
      ip * ip * ip * u0 + 3 * ip * ip * s * u1 + 3 * ip * s * s * u2 + s * s * s * u3,
      ip * ip * ip * v0 + 3 * ip * ip * s * v1 + 3 * ip * s * s * v2 + s * s * s * v3,
    ];
  }

  function drawPuck(cu, cv, rad, h, base, glow) {
    const step = 0.72;
    for (let dv = -rad; dv <= rad; dv += step) {
      for (let du = -rad; du <= rad; du += step) {
        const d = Math.hypot(du, dv);
        if (d > rad) continue;
        const sx = 39.5 + (cu + du) * 0.90 - (cv + dv) * 0.36;
        const syBase = 44.5 + (cu + du) * 0.22 + (cv + dv) * 0.62;
        if (d > rad - step * 1.5 && dv > -rad * 0.3) {
          for (let z = 0; z < h; z++) setPx(sx, syBase - z, (du < -rad * 0.25 && z > 1) ? base + 1 : base);
        }
        const nd = d / rad;
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = base + 1;
        if (nd > 0.80 && dv > 0.2) c = base;
        else if (lit > 0.46) c = base + 3;
        else if (lit > 0.1) c = base + 2;
        else if (lit < -0.35) c = base;
        if (glow > 0.2) {
          if (nd < 0.36 + glow * 0.24) c = 10;
          else if (nd < 0.76) c = base + 3;
          else c = base + 2;
        } else if (Math.hypot(du + 2.8, dv + 2.8) < 2.1) c = 10;
        setPx(sx, syBase - h, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    // 1. Thick extruded blue trunk beam running back -> front on left
    for (let z = 0; z <= 5; z++) {
      for (let v = -21; v <= 20; v += 0.65) {
        for (let u = -18; u <= -12; u += 0.65) {
          const [px, py] = iso(u, v, z);
          setPx(px, py, z < 4 ? 2 : (u < -16 ? 4 : (u > -13 ? 2 : 3)));
        }
      }
    }

    // 2. Curved 3D green branch pipe splitting off to upper-right puck
    for (let z = 0; z <= 5; z++) {
      for (let i = 0; i <= 85; i++) {
        const [u, v] = branchPt(i / 85);
        const r = z === 5 ? 2.8 : 3.2;
        for (let dv = -3; dv <= 3; dv += 0.75) {
          for (let du = -3; du <= 3; du += 0.75) {
            if (Math.hypot(du, dv) > r) continue;
            const [px, py] = iso(u + du, v + dv, z);
            setPx(px, py, z < 4 ? 6 : (dv < -0.9 ? 8 : 7));
          }
        }
      }
    }

    // 3. White traveling spark gliding trunk bottom -> green branch -> right puck
    let botGlow = 0, rightGlow = 0;
    if (p < 0.16) botGlow = 1 - p / 0.16;
    if (p >= 0.06 && p <= 0.72) {
      const s = (p - 0.06) / 0.66;
      for (let lag = 0; lag < 12; lag++) {
        const ls = Math.max(0, s - lag * 0.018);
        const [u, v] = branchPt(ls);
        const r = lag < 4 ? 2.5 : 1.7;
        const col = lag < 5 ? 10 : 9;
        for (let dv = -r; dv <= r; dv += 0.65) {
          for (let du = -r; du <= r; du += 0.65) {
            if (Math.hypot(du, dv) <= r) {
              const [px, py] = iso(u + du, v + dv, 6.2);
              setPx(px, py, col);
            }
          }
        }
      }
    }
    if (p >= 0.68 && p < 0.96) rightGlow = Math.sin(((p - 0.68) / 0.28) * Math.PI);

    // Sparkle ticks around upper-right green puck
    if (rightGlow > 0.35) {
      const [sx1, sy1] = iso(19, -30, 10);
      const [sx2, sy2] = iso(31, -24, 10);
      const [sx3, sy3] = iso(32, -16, 10);
      setPx(sx1, sy1, 10); setPx(sx2, sy2, 9); setPx(sx3, sy3, 10);
    }

    // Depth-sorted 3D pucks (back -> front)
    drawPuck(-15, -21, 9.4, 9.5, 2, 0);
    drawPuck(19, -18, 9.4, 9.5, 6, rightGlow);
    drawPuck(-15, 20, 9.6, 10.0, 2, botGlow);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return branchfork_iso;
},
function(){
const branchmerge_iso = (() => {
  // ブランチ合流（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c182a", // 1 dark outline
    "#163c94", // 2 blue deep wall
    "#2472e0", // 3 blue mid
    "#52b4ff", // 4 blue bevel
    "#b0e8ff", // 5 blue specular
    "#0e522e", // 6 green deep wall
    "#1a9c4e", // 7 green mid
    "#4ce270", // 8 green bevel
    "#aefcbc", // 9 green bright sheen
    "#ffffff", // 10 pure white
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.36, 44.5 + u * 0.22 + v * 0.62 - z];
  }

  function leftPt(s) {
    return [-15, 20 - s * 41];
  }

  function rightPt(s) {
    const u0 = 19, v0 = 19, u1 = 19, v1 = -4, u2 = -15, v2 = 6, u3 = -15, v3 = -21;
    const ip = 1 - s;
    return [
      ip * ip * ip * u0 + 3 * ip * ip * s * u1 + 3 * ip * s * s * u2 + s * s * s * u3,
      ip * ip * ip * v0 + 3 * ip * ip * s * v1 + 3 * ip * s * s * v2 + s * s * s * v3,
    ];
  }

  function drawPuck(cu, cv, rad, h, base, glow) {
    for (let z = 0; z < h; z++) {
      for (let dv = -rad; dv <= rad; dv += 0.6) {
        for (let du = -rad; du <= rad; du += 0.6) {
          if (Math.hypot(du, dv) > rad) continue;
          const [px, py] = iso(cu + du, cv + dv, z);
          setPx(px, py, (du < -rad * 0.25 && z > 1) ? base + 1 : base);
        }
      }
    }
    for (let dv = -rad; dv <= rad; dv += 0.55) {
      for (let du = -rad; du <= rad; du += 0.55) {
        const d = Math.hypot(du, dv) / rad;
        if (d > 1.0) continue;
        const [px, py] = iso(cu + du, cv + dv, h);
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = base + 1;
        if (d > 0.80 && dv > 0.2) c = base;
        else if (lit > 0.46) c = base + 3;
        else if (lit > 0.1) c = base + 2;
        else if (lit < -0.35) c = base;
        if (glow > 0.2) {
          if (d < 0.36 + glow * 0.28) c = 10;
          else if (d < 0.76) c = base + 3;
          else c = base + 2;
        } else if (Math.hypot(du + 2.8, dv + 2.8) < 2.1) c = 10;
        setPx(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 20) % N) / N;
    grid.fill(0);

    // 1. Thick extruded blue trunk beam
    for (let z = 0; z <= 5; z++) {
      for (let v = -21; v <= 20; v += 0.65) {
        for (let u = -18; u <= -12; u += 0.65) {
          const [px, py] = iso(u, v, z);
          setPx(px, py, z < 4 ? 2 : (u < -16 ? 4 : (u > -13 ? 2 : 3)));
        }
      }
    }

    // 2. Curved 3D green merging pipe from lower-right to upper-left
    for (let z = 0; z <= 5; z++) {
      for (let i = 0; i <= 85; i++) {
        const [u, v] = rightPt(i / 85);
        const r = z === 5 ? 2.8 : 3.2;
        for (let dv = -3; dv <= 3; dv += 0.75) {
          for (let du = -3; du <= 3; du += 0.75) {
            if (Math.hypot(du, dv) > r) continue;
            const [px, py] = iso(u + du, v + dv, z);
            setPx(px, py, z < 4 ? 6 : (dv < -0.9 ? 8 : 7));
          }
        }
      }
    }

    // 3. Twin ascending white sparks converging simultaneously
    let topGlow = 0;
    if (p >= 0.06 && p <= 0.68) {
      const s = (p - 0.06) / 0.62;
      for (let lag = 0; lag < 11; lag++) {
        const ls = Math.max(0, s - lag * 0.018);
        const r = lag < 4 ? 2.5 : 1.7;
        for (const [fn, tailCol] of [[leftPt, 5], [rightPt, 9]]) {
          const [u, v] = fn(ls);
          const col = lag < 5 ? 10 : tailCol;
          for (let dv = -r; dv <= r; dv += 0.65) {
            for (let du = -r; du <= r; du += 0.65) {
              if (Math.hypot(du, dv) <= r) {
                const [px, py] = iso(u + du, v + dv, 6.2);
                setPx(px, py, col);
              }
            }
          }
        }
      }
    }
    if (p >= 0.64 && p < 0.96) topGlow = Math.sin(((p - 0.64) / 0.32) * Math.PI);

    if (topGlow > 0.35) {
      const [sx1, sy1] = iso(-15, -33, 11);
      const [sx2, sy2] = iso(-28, -26, 10);
      const [sx3, sy3] = iso(-2, -26, 10);
      setPx(sx1, sy1, 10); setPx(sx2, sy2, 5); setPx(sx3, sy3, 9);
    }

    // Back-to-front 3D pucks
    drawPuck(-15, -21, 10.2, 10.5, 2, topGlow);
    drawPuck(-15, 20, 9.2, 9.0, 2, 0);
    drawPuck(19, 19, 9.2, 9.0, 6, 0);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return branchmerge_iso;
},
function(){
const mergerequest_iso = (() => {
  // 変更統合リクエスト（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c182a", // 1 dark outline
    "#163c94", // 2 blue deep wall
    "#2472e0", // 3 blue mid
    "#52b4ff", // 4 blue bevel
    "#b0e8ff", // 5 blue specular
    "#0e522e", // 6 green deep wall
    "#1a9c4e", // 7 green mid
    "#4ce270", // 8 green bevel
    "#aefcbc", // 9 green flash
    "#ffffff", // 10 pure white
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.36, 44.5 + u * 0.22 + v * 0.62 - z];
  }

  function arrowPath(s) {
    if (s < 0.44) return [19, 19 - (s / 0.44) * 28];
    if (s < 0.74) {
      const ang = ((s - 0.44) / 0.30) * (Math.PI / 2);
      return [7 + Math.cos(ang) * 12, -9 - Math.sin(ang) * 12];
    }
    return [7 - ((s - 0.74) / 0.26) * 12, -21];
  }

  function drawPuck(cu, cv, rad, h, base, glow) {
    for (let z = 0; z < h; z++) {
      for (let dv = -rad; dv <= rad; dv += 0.6) {
        for (let du = -rad; du <= rad; du += 0.6) {
          if (Math.hypot(du, dv) > rad) continue;
          const [px, py] = iso(cu + du, cv + dv, z);
          setPx(px, py, (du < -rad * 0.25 && z > 1) ? base + 1 : base);
        }
      }
    }
    for (let dv = -rad; dv <= rad; dv += 0.55) {
      for (let du = -rad; du <= rad; du += 0.55) {
        const d = Math.hypot(du, dv) / rad;
        if (d > 1.0) continue;
        const [px, py] = iso(cu + du, cv + dv, h);
        const lit = -(du * 0.45 + dv * 0.72) / rad;
        let c = base + 1;
        if (d > 0.80 && dv > 0.2) c = base;
        else if (lit > 0.46) c = base + 3;
        else if (lit > 0.1) c = base + 2;
        else if (lit < -0.35) c = base;
        if (glow > 0.25) {
          if (d < 0.42 + glow * 0.24) c = 10;
          else if (d < 0.76) c = base + 3;
          else c = base + 2;
        } else if (Math.hypot(du + 2.5, dv + 2.5) < 2.0) c = 10;
        setPx(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 28) % N) / N;
    grid.fill(0);

    // 1. Thick extruded blue trunk beam
    for (let z = 0; z <= 5; z++) {
      for (let v = -21; v <= 20; v += 0.65) {
        for (let u = -19; u <= -13; u += 0.65) {
          const [px, py] = iso(u, v, z);
          setPx(px, py, z < 4 ? 2 : (u < -17 ? 4 : (u > -14 ? 2 : 3)));
        }
      }
    }

    let ext = 1.0, nodeGlow = 0;
    if (p < 0.45) ext = 0.52 + 0.48 * (p / 0.45);
    else if (p < 0.78) {
      ext = 1.0;
      nodeGlow = Math.sin(((p - 0.45) / 0.33) * Math.PI);
    } else ext = 1.0 - 0.48 * ((p - 0.78) / 0.22);

    // 2. Extruded 3D bent green ribbon arrow extending toward top-left node
    const shaftMax = Math.max(0.1, ext - 0.08);
    const steps = 80;
    for (let z = 0; z <= 5; z++) {
      for (let i = 0; i <= Math.floor(steps * shaftMax); i++) {
        const [u, v] = arrowPath(i / steps);
        const r = z === 5 ? 2.8 : 3.2;
        for (let dv = -3; dv <= 3; dv += 0.75) {
          for (let du = -3; du <= 3; du += 0.75) {
            if (Math.hypot(du, dv) > r) continue;
            const [px, py] = iso(u + du, v + dv, z);
            let c = z < 4 ? 6 : (dv < -1 || du < -1 ? 8 : 7);
            if (z === 5 && nodeGlow > 0.65 && i > steps * 0.7) c = 9;
            setPx(px, py, c);
          }
        }
      }
      if (ext > 0.68) {
        const [tu, tv] = arrowPath(ext);
        for (let d = 0; d <= 7.0; d += 0.6) {
          for (let dv = -d; dv <= d; dv += 0.6) {
            const [px, py] = iso(tu + d, tv + dv, z);
            const c = z < 4 ? 6 : (nodeGlow > 0.7 ? 9 : (dv < -1 ? 8 : (dv > 2 ? 6 : 7)));
            setPx(px, py, c);
          }
        }
      }
    }

    // Back-to-front 3D pucks
    drawPuck(-16, -21, 9.6, 10.0, 2, nodeGlow);
    drawPuck(-16, 20, 9.2, 9.0, 2, 0);
    drawPuck(19, 19, 9.2, 9.0, 6, 0);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mergerequest_iso;
},
function(){
const commitnode_iso = (() => {
  // 変更コミット（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162e", // 1 dark outline
    "#163a94", // 2 blue deep wall
    "#2472e0", // 3 blue rich mid
    "#52b4ff", // 4 blue bright bevel
    "#44ceff", // 5 cyan ripple
    "#b0f0ff", // 6 ice cyan highlight
    "#b0cae8", // 7 core cool shadow
    "#e8f2ff", // 8 core bright
    "#ffffff", // 9 pure white core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Isometric plane tilted toward viewer
  function iso(u, v, z) {
    return [39.5 + u * 0.90 - v * 0.56, 44.5 + u * 0.28 + v * 0.56 - z];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    grid.fill(0);

    // 1. Expanding elliptical cyan ripple ring floating on iso plane
    if (p < 0.78) {
      const rp = p / 0.78;
      const rr = 16.5 + rp * 11.5;
      const col = rp < 0.35 ? 6 : 5;
      const thick = rp < 0.5 ? 2.2 : 1.5;
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const cu = Math.cos(a) * rr, cv = Math.sin(a) * rr;
        for (let dr = -thick * 0.5; dr <= thick * 0.5; dr += 0.6) {
          const [px, py] = iso(cu + Math.cos(a) * dr, cv + Math.sin(a) * dr, 3.0);
          setPx(px, py, col);
        }
      }
    }

    // 2. Thick 3D rounded pill blue trunk bar running diagonally along v axis
    for (let z = 0; z <= 6; z++) {
      for (let v = -29; v <= 29; v += 0.6) {
        for (let u = -6.0; u <= 6.0; u += 0.6) {
          if (!inRR(u, v, -6.0, -29, 6.0, 29, 5.5)) continue;
          const [px, py] = iso(u, v, z);
          let c;
          if (z < 6) c = (z < 2 || u > 3.0) ? 2 : 3;
          else {
            c = u < -2.2 ? 4 : (u > 3.0 ? 2 : 3);
            if (u >= -4.2 && u <= -3.0 && Math.abs(v) < 25) c = 6;
          }
          setPx(px, py, c);
        }
      }
    }

    // 3. Raised 3D plump blue outer ring collar & white spherical core puck
    const puff = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const outerR = 13.8 + puff * 2.2;
    const innerR = 8.0 + puff * 1.4;
    for (let z = 2; z <= 11; z++) {
      for (let dv = -outerR; dv <= outerR; dv += 0.6) {
        for (let du = -outerR; du <= outerR; du += 0.6) {
          const d = Math.hypot(du, dv);
          if (d > outerR) continue;
          const [px, py] = iso(du, dv, z);
          if (z < 11) {
            setPx(px, py, (du < -outerR * 0.25 && z > 4) ? 3 : 2);
          } else if (d <= innerR) {
            const lit = -(du * 0.42 + dv * 0.68) / innerR;
            setPx(px, py, lit > 0.1 ? 9 : (lit > -0.35 ? 8 : 7));
          } else if (d <= innerR + 1.3) {
            setPx(px, py, 1);
          } else {
            const lit = -(du * 0.45 + dv * 0.72) / outerR;
            setPx(px, py, lit > 0.45 ? 6 : (lit > 0.12 ? 4 : (lit < -0.35 ? 2 : 3)));
          }
        }
      }
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return commitnode_iso;
},
function(){
const codediff_iso = (() => {
  // コード差分（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162a", // 1 dark outline
    "#7a90b8", // 2 card 3D wall shade
    "#c0d0e8", // 3 card cool mid
    "#eef4ff", // 4 card bright paper
    "#ffffff", // 5 pure white top bevel
    "#445680", // 6 slate header bar
    "#a4b6d4", // 7 faint neutral line
    "#9e2430", // 8 red shadow / dim
    "#e0444c", // 9 red vivid mid
    "#ff8688", // 10 red faded / highlight
    "#106c38", // 11 green deep shadow
    "#24ba5c", // 12 green rich mid
    "#6cf28e", // 13 green bright highlight
    "#ceffd6", // 14 green glow flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function mapDoc(cx, cy, lx, ly, d) {
    return [cx + lx * 0.88 + d * 0.86, cy + ly + lx * 0.17 + d * 0.50];
  }

  function drawDoc(cx, cy, isRight, diffPulse) {
    const hw = 13.5, hh = 22.5;
    for (let d = 5; d >= 1; d--) {
      for (let ly = -hh; ly <= hh; ly++) {
        for (let lx = -hw; lx <= hw; lx++) {
          if (!inRR(lx, ly, -hw, -hh, hw, hh, 4.0)) continue;
          const [px, py] = mapDoc(cx, cy, lx, ly, d);
          setPx(px, py, d > 2 ? 2 : 3);
        }
      }
    }
    for (let ly = -hh; ly <= hh; ly++) {
      for (let lx = -hw; lx <= hw; lx++) {
        if (!inRR(lx, ly, -hw, -hh, hw, hh, 4.0)) continue;
        const [px, py] = mapDoc(cx, cy, lx, ly, 0);
        let c = 4;
        if (ly <= -hh + 1.5) c = 5;
        else if (ly >= hh - 2.5) c = 2;
        else if (lx >= hw - 1.5) c = 3;
        if (ly >= -hh + 2 && ly <= -hh + 7 && inRR(lx, ly, -hw + 2, -hh + 2, hw - 2, -hh + 10, 2)) c = 6;
        setPx(px, py, c);
      }
    }

    function bar(x0, y0, x1, y1, cT, cB) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          const [px, py] = mapDoc(cx, cy, lx, ly, 0);
          setPx(px, py, ly === y0 ? cT : cB);
        }
      }
    }

    // Neutral code bars
    bar(-9.5, -11, 4.5, -9, 7, 7);
    bar(-9.5, 11, 2.5, 13, 7, 7);

    if (!isRight) {
      const rFade = diffPulse > 0.55;
      const rT = rFade ? 10 : 9, rB = rFade ? 10 : 8;
      const shrink = Math.round(diffPulse * 2.5);
      bar(-9.5, -5, 8.5 - shrink, -2, rT, rB);
      bar(-9.5, 2, 6.5 - shrink, 6, rT, rB);
    } else {
      const ext = Math.round(diffPulse * 4.5);
      const gT = diffPulse > 0.6 ? 14 : 13, gB = diffPulse > 0.4 ? 13 : 12;
      bar(-9.5, -5, Math.min(9.5, 4.0 + ext), -2, gT, gB);
      bar(-9.5, 2, Math.min(9.5, 3.0 + ext), 6, gT, gB);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const diffPulse = 0.5 + 0.5 * Math.sin(u);
    grid.fill(0);

    // Draw right doc slightly behind/lower, bridge connector, left doc forward/higher
    drawDoc(52.5, 41.0, true, diffPulse);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) setPx(38 + dx, 39 + dy, dy < 0 ? 6 : 3);
    }
    drawDoc(22.5, 36.0, false, diffPulse);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return codediff_iso;
}
]);
