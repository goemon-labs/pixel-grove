window.pixelBatch("3561-mono",[
function(){
const salt_crust_tile_mono = (() => {
  // 塩湖の六角塩床 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax * 0.866025 + ay * 0.5, ay);
  }
  const centers = [
    [0, 0], [38, 0], [-38, 0],
    [19, 32.9], [-19, 32.9], [19, -32.9], [-19, -32.9],
    [57, 32.9], [-57, 32.9], [57, -32.9], [-57, -32.9],
  ];
  const cx = 78, cy = 74, hw = 59, hh = 36;
  const cellEdge = new Float32Array(S * S);
  const cellD1 = new Float32Array(S * S);
  const onTop = new Uint8Array(S * S);

  // Precompute static cutaway slab and hex geometry for crisp speed
  for (let x = 19; x <= 137; x++) {
    const u = Math.abs(x - cx) / hw;
    const yRim = Math.round(cy + (1 - u) * hh);
    for (let y = yRim; y <= yRim + 15; y++) {
      const left = x < cx;
      let dens = left ? 6.0 : 11.4;
      if (y === yRim + 15) dens = 14.5;
      else if (y === yRim + 2 && left) dens = 2.6;
      else if (y % 5 === 0) dens += 2.2;
      setPx(x, y, bd(x, y, dens), left ? 1 : 2);
    }
  }
  for (let y = 36; y <= 112; y++) {
    for (let x = 19; x <= 137; x++) {
      const u = (x - cx) / hw;
      const v = (y - cy) / hh;
      if (Math.abs(u) + Math.abs(v) > 1.0) continue;
      const i = y * S + x;
      onTop[i] = 1;
      const px = x - cx;
      const py = (y - cy) * 1.65;
      let dA = 999, dB = 999;
      for (const [hx, hy] of centers) {
        const d = hexDist(px - hx, py - hy);
        if (d < dA) { dB = dA; dA = d; }
        else if (d < dB) { dB = d; }
      }
      cellEdge[i] = dB - dA;
      cellD1[i] = dA;
    }
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const sweep = -76 + (t / N) * 228;
    ink.set(baseInk); part.set(basePart);

    for (let y = 36; y <= 112; y++) {
      const v = (y - cy) / hh;
      const py = (y - cy) * 1.65;
      for (let x = 19; x <= 137; x++) {
        const i = y * S + x;
        if (!onTop[i]) continue;
        const u = (x - cx) / hw;
        const px = x - cx;
        const edge = cellEdge[i];
        const diag = (px * 0.9 + py * 0.45) - sweep;
        const onSheen = Math.abs(diag) < 9.5;

        let dens = 5.4;
        if (edge < 5.0) {
          if (onSheen) dens = 0.0;
          else if (edge < 2.2) dens = 0.0;
          else if (edge < 3.6) dens = 15.0; // crisp dark ridge bevel
          else dens = 1.6;
        } else {
          if (Math.abs(diag) < 4.2) dens = 0.0;
          else if (Math.abs(diag) < 10.5) dens = 1.2;
          else if (cellD1[i] < 10 && ((x + y) & 1)) dens = 2.6;
          else if (y > cy + 11) dens = 6.2;
        }
        if (Math.abs(u) + Math.abs(v) > 0.93) {
          dens = v < 0 ? 0.0 : 2.2;
        }
        ink[i] = bd(x, y, dens);
        part[i] = 3;
      }
    }

    // Crisp traveling glint star riding sweeping sheen
    const gx = Math.round(cx + sweep * 0.65);
    const gy = Math.round(cy + Math.sin((t / N) * Math.PI * 2) * 10);
    if (Math.abs((gx - cx) / hw) + Math.abs((gy - cy) / hh) < 0.85) {
      for (let k = -6; k <= 6; k++) {
        setPx(gx + k, gy - 1, 2, 200); setPx(gx + k, gy + 1, 2, 200);
        setPx(gx - 1, gy + k, 2, 200); setPx(gx + 1, gy + k, 2, 200);
      }
      for (let k = -5; k <= 5; k++) {
        setPx(gx + k, gy, 1, 200); setPx(gx, gy + k, 1, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return salt_crust_tile_mono;
},
function(){
const glacier_ice_arch_mono = (() => {
  // 氷洞の入口 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }

  // Static glacier ice arch base
  disc(78, 86, 57, 46, (dx, dy, d) => {
    if (dy > 34) return null;
    const facet = Math.sin(dx * 0.11 + dy * 0.05) * 0.07;
    if (d + facet > 0.99) return null;
    const px = 78 + dx, py = 86 + dy;
    let dens = 4.4;
    if (dy < -27) dens = 0.0;
    else if (dy < -14 && dx < 25) dens = 1.2;
    else if (dx < -23 && dy < 12) dens = 2.0;
    else if (dx > 27 || dy > 23) dens = 9.2;
    if (((px - py) & 15) < 3) dens = Math.max(0, dens - 2.4);
    return [bd(px, py, dens), 1];
  });
  disc(55, 46, 23, 11.5, (dx, dy) => [bd(55 + dx, 46 + dy, dy < -2 ? 0.0 : 1.4), 2]);
  disc(99, 46, 21, 11.5, (dx, dy) => [bd(99 + dx, 46 + dy, dy < -2 ? 0.0 : 2.8), 2]);
  disc(78, 40, 27, 13.0, (dx, dy) => [bd(78 + dx, 40 + dy, dy < -3 ? 0.0 : 1.2), 2]);
  disc(78, 118, 55, 13.0, (dx, dy, d) => [bd(78 + dx, 118 + dy, dy > 6 || d > 0.95 ? 8.8 : dy < -2 ? 0.8 : 3.2), 3]);
  // Dark rounded cave mouth interior
  disc(78, 91, 28.5, 28.5, (dx, dy, d) => {
    if (dy > 25) return null;
    const px = 78 + dx, py = 91 + dy;
    const dens = d > 0.85 ? (dy < 0 ? 10.6 : 13.4) : d > 0.56 ? 13.6 : 15.6;
    return [bd(px, py, dens), 4];
  });
  for (let y = 105; y <= 116; y++) {
    for (let x = 52; x <= 104; x++) {
      if (Math.hypot((x - 78) / 27, (y - 91) / 27.8) <= 1.0) {
        setPx(x, y, bd(x, y, y < 109 ? 8.6 : 2.6), 5);
      }
    }
  }
  baseInk.set(ink); basePart.set(part);

  const tips = [[59, 71, 17], [67, 65, 21], [78, 63, 23], [89, 65, 19], [97, 71, 15]];

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const twinkle = Math.floor((t / N) * tips.length) % tips.length;
    ink.set(baseInk); part.set(basePart);

    // Crisp hanging icicles with twinkling tips
    for (let i = 0; i < tips.length; i++) {
      const [cx, topY, len] = tips[i];
      for (let j = 0; j < len; j++) {
        const hw = Math.max(0.6, 3.8 * (1 - j / len));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          setPx(cx + dx, topY + j, dx < 0 ? 1 : dx === 0 ? 1 : 2, 7 + i);
        }
      }
      if (i === twinkle) {
        const ty = topY + len;
        for (let k = -4; k <= 4; k++) {
          setPx(cx + k, ty, 1, 200);
          setPx(cx, ty + k, 1, 200);
        }
      }
    }

    // Pale cold mist curling gently outward from cave opening
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = 78 + Math.sin(ph + i * 1.4) * (8 + p * 10) + (i % 2 === 0 ? -p * 12 : p * 12);
      const my = 103 + p * 17.0;
      disc(mx, my, 7.2 + p * 4.2, 4.2 + p * 2.1, (dx, dy, d) => {
        const px = Math.round(mx + dx), py = Math.round(my + dy);
        return [bd(px, py, dy < 0 || d < 0.62 ? 0.0 : 2.6), 15 + i];
      });
    }

    flush();
    return canvas;
  };
})();
return glacier_ice_arch_mono;
},
function(){
const mud_geyser_mound_mono = (() => {
  // 泥火山の丘 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }

  // Static conical mud volcano mound
  for (let y = 61; y <= 124; y++) {
    const k = (y - 61) / 63;
    const hw = 24 + Math.pow(k, 0.78) * 35;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      let dens = 7.4;
      if (nx < -0.68 && k < 0.72) dens = 1.6;
      else if (nx < -0.32) dens = 4.0;
      else if (nx > 0.3 || k > 0.88) dens = 12.2;
      // Dry cracked mud streaks running down slope
      if (Math.abs(Math.sin(nx * 5.2 + k * 0.5)) < 0.04 && k > 0.14 && k < 0.82) dens = 14.5;
      // Wet glossy overflow drips under front rim
      if (k < 0.24 && Math.abs(nx - 0.1) < 0.15) dens = 12.2;
      if (k < 0.34 && Math.abs(nx + 0.32) < 0.08) dens = 12.2;
      setPx(x, y, bd(x, y, dens), 2);
    }
  }
  disc(78, 120, 57, 13.2, (dx, dy, d) => {
    if (dy < -2) return null;
    const px = 78 + dx, py = 120 + dy;
    return [bd(px, py, d > 0.85 || dy > 5 ? 13.8 : 9.4), 2];
  });
  // Circular wet mud pool crater at top
  disc(78, 63, 25.5, 11.0, (dx, dy, d) => {
    const px = 78 + dx, py = 63 + dy;
    if (d > 0.86) return [bd(px, py, dy < 0 ? 1.6 : 13.8), 3];
    if (d > 0.65) return [bd(px, py, 13.0), 3];
    return [bd(px, py, 9.6), 3];
  });
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const u = t / N;
    ink.set(baseInk); part.set(basePart);

    // Rising pale white steam wisp curling upward from crater (behind dome rim)
    for (let i = 0; i < 5; i++) {
      const p = (u + i / 5) % 1;
      const sx = 78 + Math.sin(p * Math.PI * 2.5 + i * 1.2) * (3.4 + p * 7.2);
      const sy = 55 - p * 40;
      const r = 4.0 + Math.sin(p * Math.PI) * 5.2;
      if (sy > 13) {
        disc(sx, sy, r * 1.15, r * 0.9, (dx, dy, d) => {
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          return [bd(px, py, dy < -0.5 || d < 0.65 ? 0.0 : 2.6), 1];
        });
      }
    }

    // Mud bubble puffing up, bursting, and settling ripple
    if (u < 0.65) {
      const k = u / 0.65;
      const r = 3.4 + Math.sin(k * Math.PI * 0.55) * 10.2;
      disc(78, 62 - r * 0.38, r * 1.15, r * 0.92, (dx, dy, d) => {
        const px = Math.round(78 + dx), py = Math.round(62 - r * 0.38 + dy);
        if (dy < -r * 0.32 && dx < -r * 0.16) return [1, 5];
        if (d < 0.58 && dy < 0) return [bd(px, py, 3.2), 5];
        if (d > 0.78) return [bd(px, py, 13.6), 5];
        return [bd(px, py, 8.6), 5];
      });
    } else if (u < 0.84) {
      const k = (u - 0.65) / 0.19;
      const rr = 9.0 + k * 8.5;
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        setPx(78 + Math.cos(ang) * rr, 62 + Math.sin(ang) * rr * 0.42, 1, 200);
        setPx(78 + Math.cos(ang) * rr, 63 + Math.sin(ang) * rr * 0.42, 2, 200);
      }
      const dropY = Math.round(55 - Math.sin(k * Math.PI) * 10.5);
      disc(70 - k * 6, dropY, 2.5, 2.5, () => [1, 6]);
      disc(86 + k * 6, dropY + 2, 2.5, 2.5, () => [1, 7]);
      disc(78, dropY - 4, 2.2, 2.2, () => [1, 8]);
    } else {
      const k = (u - 0.84) / 0.16;
      const rr = 4.2 + k * 9.5;
      for (let i = 0; i < 22; i++) {
        const ang = (i / 22) * Math.PI * 2;
        setPx(78 + Math.cos(ang) * rr, 62.5 + Math.sin(ang) * rr * 0.4, 1, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return mud_geyser_mound_mono;
},
function(){
const alpine_scree_ridge_mono = (() => {
  // 岩稜の尾根道 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function ridgeTop(x) {
    const p1 = Math.max(0, 1 - Math.abs(x - 51) / 29.5) * 42;
    const p2 = Math.max(0, 1 - Math.abs(x - 95) / 33.8) * 59;
    const p3 = Math.max(0, 1 - Math.abs(x - 122) / 21.0) * 29.5;
    return 101 - Math.max(p1, p2, p3);
  }

  for (let x = 21; x <= 135; x++) {
    const top = ridgeTop(x);
    const bot = 124 - Math.max(0, Math.abs(x - 78) - 38) * 0.45;
    for (let y = Math.round(top); y <= Math.round(bot); y++) {
      const dy = y - top;
      const leftFace = (x < 51) || (x > 70 && x < 95) || (x > 110 && x < 122);
      let dens = leftFace ? 4.4 : 13.0;
      if (dy > 28 && !leftFace) dens = 14.2;
      else if (dy > 12 && leftFace && ((x + y) & 5) === 0) dens = 7.4;
      else if (!leftFace && dy < 8) dens = 10.6;
      // Crisp bright lingering snow streaks in upper gullies
      if (dy < 13 && x > 80 && x < 101 && Math.abs(x - 91) < 8) dens = dy < 7 ? 0.0 : 1.4;
      if (dy < 8 && x > 44 && x < 59) dens = dy < 4 ? 0.0 : 1.6;
      if (x > 61 && x < 80 && Math.abs(y - (82 + (x - 61) * 0.65)) < 3.6) dens = 0.0;
      // Scree pebble grain near bottom
      if (y > 107 && ((x * 7 + y * 5) & 11) === 0) dens = 3.2;
      setPx(x, y, bd(x, y, dens), 1);
    }
  }
  // Grounded rocky talus apron
  for (let x = 23; x <= 133; x++) {
    const u = Math.abs(x - 78) / 55;
    const yEnd = Math.round(128 - u * u * 10);
    for (let y = 109; y <= yEnd; y++) {
      setPx(x, y, bd(x, y, y > 120 ? 13.6 : ((x + y) & 5) === 0 ? 5.2 : 9.6), 2);
    }
  }
  // Winding narrow dirt climbing trail curving through saddle (part 3)
  for (let s = 0; s <= 80; s++) {
    const k = s / 80;
    const tx = 29 + k * 97;
    const ty = 116 - Math.sin(k * Math.PI) * 25 + Math.sin(k * Math.PI * 2.2) * 6.3;
    const hw = 4.2 + k * 1.6;
    for (let dy = -6; dy <= 6; dy++) {
      if (Math.abs(dy) <= hw) {
        const dens = dy < -1.2 ? 0.6 : dy > 1.8 ? 10.6 : 4.2;
        setPx(tx, ty + dy, bd(Math.round(tx), Math.round(ty + dy), dens), 3);
      }
    }
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const glint = Math.sin(ph * 2) > 0.25;
    ink.set(baseInk); part.set(basePart);

    // Flowing multi-lobe alpine mist wisps crossing left -> right over peaks
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4) % 1;
      const mx = 34 + p * 88;
      const my = 42 + (i % 2) * 19 + Math.sin(p * Math.PI * 2 + i) * 3.2;
      disc(mx, my, 9, 3.6, (dx, dy) => [dy < 0 ? 1 : bd(Math.round(mx + dx), Math.round(my + dy), 2.0), 5 + i]);
      disc(mx - 6.0, my + 0.8, 5.2, 2.2, (dx, dy) => [dy < 0 ? 1 : bd(Math.round(mx + dx), Math.round(my + dy), 2.0), 5 + i]);
      disc(mx + 6.5, my + 0.6, 5.6, 2.4, (dx, dy) => [dy < 0 ? 1 : bd(Math.round(mx + dx), Math.round(my + dy), 2.0), 5 + i]);
    }
    // Crisp sparkle on peak snowpatch
    if (glint) {
      for (let k = -4; k <= 4; k++) {
        setPx(91 + k, 49, 1, 200);
        setPx(91, 49 + k, 1, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return alpine_scree_ridge_mono;
},
function(){
const stone_terrace_vineyard_mono = (() => {
  // 石垣の段々ぶどう畑 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  const tiers = [
    { yTop: 38, xL: 34, xR: 122, wallH: 13, bedH: 15 },
    { yTop: 66, xL: 27, xR: 129, wallH: 13, bedH: 17 },
    { yTop: 95, xL: 21, xR: 135, wallH: 15, bedH: 15 },
  ];
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const sunX = 25 + (t / N) * 110;
    ink.fill(0); part.fill(0);

    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      const wallLid = 1 + ti * 2;
      // Sloped warm earth bed top
      for (let y = tr.yTop; y < tr.yTop + tr.bedH; y++) {
        const k = (y - tr.yTop) / tr.bedH;
        const xl = Math.round(tr.xL + (1 - k) * 4);
        const xr = Math.round(tr.xR - (1 - k) * 4);
        for (let x = xl; x <= xr; x++) {
          const dens = ((x + y * 2) & 7) === 0 ? 10.6 : 6.4;
          setPx(x, y, bd(x, y, dens), wallLid);
        }
      }
      // Sandy stone retaining wall below bed
      for (let y = tr.yTop + tr.bedH; y < tr.yTop + tr.bedH + tr.wallH; y++) {
        const row = y - (tr.yTop + tr.bedH);
        for (let x = tr.xL; x <= tr.xR; x++) {
          const sun = Math.abs(x - sunX) < 15;
          let dens = sun ? 0.6 : row < 2 ? 1.4 : 4.2;
          if (row === tr.wallH - 1 || row % 5 === 4 || ((x + row * 7) % 14 === 0)) dens = 13.8;
          setPx(x, y, bd(x, y, dens), wallLid + 1);
        }
      }
      // Neatly lined leafy grapevine trellises rippling in breeze
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        const vx = Math.round(tr.xL + 11 + r * ((tr.xR - tr.xL - 22) / (rows - 1)));
        const vyBase = tr.yTop + tr.bedH - 2;
        const wave = Math.round(Math.sin(ph - r * 0.85 - ti * 0.6) * 2.0);
        // Wooden stake post
        for (let dy = -4; dy <= 1; dy++) {
          setPx(vx - 1, vyBase + dy, 2, 10 + ti);
          setPx(vx, vyBase + dy, 1, 10 + ti);
          setPx(vx + 1, vyBase + dy, 2, 10 + ti);
        }
        // Lush leafy mound
        disc(vx + wave, vyBase - 8, 7.2, 5.5, (dx, dy, d) => {
          const px = Math.round(vx + wave + dx), py = Math.round(vyBase - 8 + dy);
          let dens = 6.8;
          if (dy < -2 && dx < 2) dens = 1.2;
          else if (dy < 0) dens = 3.6;
          else if (dx > 2 || dy > 2.5 || d > 0.82) dens = 13.4;
          return [bd(px, py, dens), 20 + ti * 6 + r];
        });
        // Small dark grape cluster hanging beneath
        if ((r + ti) % 2 === 0) {
          setPx(vx + wave, vyBase - 2, 2, 200);
          setPx(vx + wave + 1, vyBase - 2, 1, 200);
          setPx(vx + wave + 2, vyBase - 2, 2, 200);
          setPx(vx + wave + 1, vyBase - 1, 2, 200);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return stone_terrace_vineyard_mono;
},
function(){
const aegean_white_chapel_mono = (() => {
  // エーゲ海の青屋根教会 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const sunX = 25 + (t / N) * 110;
    const swing = Math.round(Math.sin(ph * 2) * 2.4);
    ink.fill(0); part.fill(0);

    // Stone terrace step foundation (part 1)
    for (let y = 116; y <= 129; y++) {
      for (let x = 27; x <= 129; x++) {
        setPx(x, y, bd(x, y, y < 120 ? 2.2 : y > 125 ? 10.6 : 5.2), 1);
      }
    }

    // Whitewashed chapel main cube body (part 2) & shaded side sanctuary wing (part 3)
    for (let y = 78; y <= 116; y++) {
      for (let x = 34; x <= 97; x++) {
        const sun = Math.abs(x + (y - 78) * 0.45 - sunX) < 11;
        let dens = sun ? 0.0 : 0.9;
        if (x > 86 || y > 112) dens = 4.6;
        else if (y <= 80 || x <= 36) dens = 0.0;
        setPx(x, y, bd(x, y, dens), 2);
      }
      for (let x = 99; x <= 120; x++) {
        setPx(x, y, bd(x, y, x > 112 || y > 112 ? 9.8 : 5.8), 3);
      }
    }
    // Lower white parapet edge lip across top (part 4)
    for (let x = 32; x <= 122; x++) {
      for (let y = 74; y <= 77; y++) {
        setPx(x, y, bd(x, y, x < 97 ? 0.4 : 4.2), 4);
      }
    }

    // Side wing dark blue barrel vault roof (part 5)
    disc(109, 72, 12.6, 9.5, (dx, dy) => [bd(109 + dx, 72 + dy, dy < -2 ? 4.2 : dx > 4 ? 13.6 : 9.8), 5]);

    // Upper octagonal white drum supporting main dome (part 6)
    for (let y = 55; y <= 74; y++) {
      for (let x = 48; x <= 91; x++) {
        const u = (x - 69.5) / 21.5;
        setPx(x, y, bd(x, y, u > 0.35 ? 4.6 : u < -0.35 ? 0.0 : 1.5), 6);
      }
    }
    // Tiny arched dark drum openings
    for (const wx of [57, 70, 82]) {
      for (let y = 61; y <= 70; y++) {
        for (let dx = -2; dx <= 2; dx++) setPx(wx + dx, y, 2, 200);
      }
    }

    // Vivid rounded blue Aegean dome (rich mid-dark woodcut shade with bright highlight, part 7)
    disc(70, 57, 27.5, 25.5, (dx, dy, d) => {
      if (dy > 2) return null;
      const px = 70 + dx, py = 57 + dy;
      let dens = 10.6;
      if (dy < -13 && dx < -2 && dx > -17) dens = 0.0;
      else if (dx < -2 && dy < -2) dens = 5.4;
      else if (dx > 10 || d > 0.88) dens = 14.2;
      return [bd(px, py, dens), 7];
    });
    // White trim collar ring under dome (part 8)
    for (let x = 42; x <= 98; x++) {
      setPx(x, 58, bd(x, 58, x > 84 ? 4.0 : 0.0), 8);
      setPx(x, 59, bd(x, 59, x > 84 ? 5.0 : 0.0), 8);
    }

    // Dome finial cross atop main dome (part 9)
    for (let y = 19; y <= 30; y++) {
      setPx(69, y, 1, 9); setPx(70, y, 1, 9); setPx(71, y, 2, 9);
    }
    for (let x = 65; x <= 75; x++) {
      setPx(x, 23, 1, 9); setPx(x, 24, 2, 9);
    }

    // Charming white bell-cote arch on left roof edge (part 10)
    for (let y = 44; y <= 74; y++) {
      for (let x = 29; x <= 51; x++) {
        if (y < 48 && Math.hypot(x - 40, y - 50) > 11.2) continue;
        setPx(x, y, bd(x, y, x > 46 ? 4.4 : 0.6), 10);
      }
    }
    // Arch hollow
    for (let y = 52; y <= 70; y++) {
      for (let x = 35; x <= 45; x++) {
        if (y < 56 && Math.hypot(x - 40, y - 56) > 5.2) continue;
        setPx(x, y, 2, 11);
      }
    }
    // Little swinging white bell inside dark arch hollow
    const bx = 40 + swing;
    setPx(40, 52, 1, 12);
    for (let y = 55; y <= 62; y++) {
      const hw = 1 + Math.floor((y - 55) * 0.45);
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(bx + dx, y, dx < 1 ? 1 : 2, 12);
      }
    }
    setPx(bx, 63, 1, 12);
    // Tiny cross atop bell arch
    for (let y = 36; y <= 40; y++) { setPx(40, y, 1, 10); }
    setPx(38, 38, 1, 10); setPx(39, 38, 1, 10); setPx(41, 38, 1, 10);

    // Vivid blue arched chapel front door (part 13)
    for (let y = 90; y <= 116; y++) {
      for (let x = 57; x <= 74; x++) {
        if (y < 97 && Math.hypot((x - 65.5) / 8.8, (y - 97) / 7.2) > 1.0) continue;
        const dens = Math.abs(x - 65.5) < 0.8 ? 16 : (x < 65 ? 7.6 : 11.4);
        setPx(x, y, bd(x, y, dens), 13);
      }
    }
    setPx(70, 105, 1, 200); setPx(71, 105, 1, 200); // handle
    // Side opening (part 14)
    for (let y = 93; y <= 103; y++) {
      for (let x = 105; x <= 113; x++) setPx(x, y, bd(x, y, 13.5), 14);
    }
    // Entry steps (part 15)
    for (let x = 53; x <= 78; x++) { setPx(x, 116, 1, 15); setPx(x, 117, 1, 15); }
    for (let x = 50; x <= 81; x++) { setPx(x, 118, 1, 15); setPx(x, 119, bd(x, 119, 3.5), 15); }

    flush();
    return canvas;
  };
})();
return aegean_white_chapel_mono;
},
function(){
const maya_step_temple_mono = (() => {
  // マヤの階段神殿 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  // Six steep stepped pyramid stone tiers
  for (let i = 0; i < 6; i++) {
    const yBot = 124 - i * 12.6;
    const yTop = yBot - 11.6;
    const hw = 57 - i * 7.2;
    for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        let dens = 7.4;
        if (y <= yTop + 1) dens = x < 82 ? 0.6 : 2.8;
        else if (y >= yBot - 1 || x > 78 + hw - 10) dens = 12.8;
        else if (x < 78 - hw + 8) dens = 3.6;
        if ((x + i * 7) % 12 === 0 && y > yTop + 2) dens = 14.8;
        setPx(x, y, bd(x, y, dens), 1 + i);
      }
    }
  }
  // Steep central grand staircase flanked by balustrades (part 10)
  for (let y = 50; y <= 126; y++) {
    const k = (y - 50) / 76;
    const hw = 8.8 + k * 9.2;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const edge = Math.abs(x - 78) > hw - 3.6;
      if (edge) setPx(x, y, bd(x, y, x < 78 ? 1.4 : 11.8), 10);
      else setPx(x, y, y % 4 < 2 ? 1 : 2, 11);
    }
  }
  // Temple sanctuary room at apex (part 12)
  for (let y = 29; y <= 51; y++) {
    for (let x = 59; x <= 97; x++) {
      let dens = 6.8;
      if (y <= 32) dens = x < 86 ? 0.8 : 3.0;
      else if (y <= 35) dens = 13.0;
      else if (x > 90) dens = 12.6;
      else if (x < 65) dens = 3.0;
      setPx(x, y, bd(x, y, dens), 12);
    }
  }
  for (let x = 57; x <= 99; x++) {
    setPx(x, 27, bd(x, 27, x < 84 ? 0.0 : 5.0), 12);
    setPx(x, 28, bd(x, 28, x < 84 ? 0.8 : 6.0), 12);
    setPx(x, 34, 1, 12);
    setPx(x, 36, 2, 12);
  }
  // Dark sanctuary doorway recess (part 13)
  for (let y = 38; y <= 51; y++) {
    for (let x = 72; x <= 84; x++) setPx(x, y, 2, 13);
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const sway = Math.round(Math.sin(ph) * 2.0);
    const flicker = Math.sin(ph * 3) + Math.cos(ph * 5) * 0.5;
    ink.set(baseInk); part.set(basePart);

    // Flickering warm flame inside sanctuary doorway
    const r = flicker > 0.35 ? 3.8 : 2.6;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) setPx(78 + dx, 46 + dy, 1, 200);
      }
    }
    if (flicker > 0.0) { setPx(78, 41, 1, 200); setPx(78, 42, 1, 200); }

    // Clinging jungle foliage tufts swaying gently along steps (part 14..19)
    const leaves = [
      [29, 112, 8.5], [40, 93, 7.4], [50, 70, 6.4],
      [124, 110, 8.5], [114, 87, 7.4], [103, 68, 6.4],
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [lx, ly, lr] = leaves[i];
      const dx = i % 2 === 0 ? sway : -sway;
      for (let py = -Math.ceil(lr * 0.72); py <= Math.ceil(lr * 0.72); py++) {
        for (let px = -Math.ceil(lr); px <= Math.ceil(lr); px++) {
          if (Math.hypot(px / lr, py / (lr * 0.72)) <= 1.0) {
            const dens = py < -1.5 ? 2.0 : py > 2 ? 12.6 : 7.4;
            setPx(lx + px + dx, ly + py, bd(lx + px + dx, ly + py, dens), 14 + i);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return maya_step_temple_mono;
},
function(){
const nordic_red_boathouse_mono = (() => {
  // 北欧の赤い木造艇庫 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const glow = Math.sin(ph * 2) > 0;
    ink.fill(0); part.fill(0);

    // Narrow fjord water strip beneath boathouse (part 1)
    for (let y = 107; y <= 126; y++) {
      const pad = y > 120 ? (y - 120) * 5.5 : 0;
      for (let x = Math.round(27 + pad); x <= Math.round(129 - pad); x++) {
        const wave = Math.sin(x * 0.2 + ph) > 0.2;
        let dens = wave ? 4.2 : 8.2;
        if (x > 40 && x < 108 && y > 110 && y < 123 && (x < 58 || x > 89)) {
          if (((x + Math.round(Math.sin(y * 0.45 + ph) * 2)) % 6) > 1) dens = 11.4;
        }
        if (Math.abs(x - 103) < 6 && y >= 111 && y <= 121 && ((y + (t >> 1)) % 3 === 0)) dens = 0.0;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // Timber dock pilings (part 2)
    for (const px of [34, 55, 93, 120]) {
      for (let y = 99; y <= 114; y++) {
        setPx(px, y, 1, 2); setPx(px + 1, y, bd(px + 1, y, 7), 2); setPx(px + 2, y, 2, 2); setPx(px + 3, y, 2, 2);
      }
    }

    // Vertical-plank gable front wall (part 3)
    for (let y = 34; y <= 107; y++) {
      const gableHalf = y < 63 ? (y - 29) * 1.15 : 38;
      const xL = Math.round(74 - gableHalf);
      const xR = Math.round(74 + gableHalf);
      for (let x = xL; x <= xR; x++) {
        let dens = x < 74 ? 7.6 : 10.6;
        if (x % 6 === 0) dens = 15.2; // crisp vertical plank seam
        if (y > 103) dens = 13.0;
        // White vertical corner trim boards
        if (y >= 63 && (x < xL + 4 || x > xR - 4)) dens = 0.0;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // Right side angled 3/4 wall (part 4)
    for (let y = 63; y <= 107; y++) {
      for (let x = 112; x <= 126; x++) {
        setPx(x, y, bd(x, y, x % 6 === 0 ? 15.4 : 11.4), 4);
      }
    }

    // Black slate gable roof overhanging front and side (part 5)
    for (let y = 27; y <= 65; y++) {
      const hw = (y - 27) * 1.25 + 6.5;
      const xL = Math.round(74 - hw);
      const xR = Math.round(74 + hw);
      for (let d = 0; d < 6; d++) {
        setPx(xL + d, y, bd(xL + d, y, d < 2 ? 0.0 : 14.5), 5);
        setPx(xR - d, y, bd(xR - d, y, d < 2 ? 0.0 : 14.5), 5);
      }
      if (y > 30 && y < 65) {
        const rx = Math.round(74 + (y - 27) * 1.15 + 6);
        for (let dx = 0; dx < 17; dx++) {
          if (rx + dx < 130) {
            const dens = y % 7 === 0 ? 15.5 : dx < 5 ? 9.4 : 13.4;
            setPx(rx + dx, y, bd(rx + dx, y, dens), 5);
          }
        }
      }
    }

    // Upper loft white-framed square gable opening (part 6)
    for (let y = 44; y <= 57; y++) {
      for (let x = 65; x <= 83; x++) {
        const rim = (y < 46 || y > 55 || x < 67 || x > 81 || Math.abs(x - 74) < 1 || Math.abs(y - 50.5) < 1);
        setPx(x, y, rim ? 1 : 2, 6);
      }
    }

    // Large dark boat slip entrance archway (part 7) + white border frame (part 8)
    for (let y = 76; y <= 107; y++) {
      for (let x = 57; x <= 91; x++) {
        if (y < 86 && Math.hypot((x - 74) / 17.2, (y - 86) / 11.0) > 1.0) continue;
        setPx(x, y, 2, 7);
      }
    }
    for (let y = 85; y <= 106; y++) {
      setPx(55, y, 1, 8); setPx(56, y, 1, 8);
      setPx(92, y, 1, 8); setPx(93, y, 1, 8);
    }
    for (let a = 0; a <= 40; a++) {
      const ang = Math.PI + (a / 40) * Math.PI;
      setPx(74 + Math.cos(ang) * 18.2, 86 + Math.sin(ang) * 11.8, 1, 8);
      setPx(74 + Math.cos(ang) * 19.2, 86 + Math.sin(ang) * 12.8, 1, 8);
    }

    // Warm glowing eave lantern beside doorway
    for (let y = 71; y <= 75; y++) setPx(101, y, 2, 200);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= (glow ? 3.2 : 2.3)) setPx(101 + dx, 78 + dy, 1, 200);
      }
    }
    if (glow) {
      setPx(96, 78, 1, 200); setPx(106, 78, 1, 200);
    }

    // White-trimmed side wall opening (part 9)
    for (let y = 76; y <= 91; y++) {
      for (let x = 116; x <= 122; x++) {
        const rim = (y < 78 || y > 89 || x === 116 || x === 122);
        setPx(x, y, rim ? 1 : 2, 9);
      }
    }

    flush();
    return canvas;
  };
})();
return nordic_red_boathouse_mono;
},
function(){
const half_timber_house_mono = (() => {
  // 木組みの三角屋根家 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function beam(x0, y0, x1, y1, lid) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = steps ? i / steps : 0;
      const x = Math.round(x0 + (x1 - x0) * k);
      const y = Math.round(y0 + (y1 - y0) * k);
      for (let d = -1; d <= 1; d++) setPx(x + d, y, 2, lid);
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const u = t / N;
    const pulse = Math.sin(u * Math.PI * 4) > 0;
    ink.fill(0); part.fill(0);

    // Rising crisp white chimney smoke wisps (part 1)
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 103 + p * 12 + Math.sin(p * Math.PI * 2 + i) * 3.2;
      const sy = 33 - p * 20;
      if (sy > 11) disc(sx, sy, 4.2 + p * 2.8, 3.0 + p * 1.8, (dx, dy) => [bd(Math.round(sx + dx), Math.round(sy + dy), dy > 1 ? 2.2 : 0.0), 1]);
    }

    // Small brick chimney behind right roof (part 2)
    for (let y = 34; y <= 55; y++) {
      for (let x = 97; x <= 110; x++) {
        const dens = y < 38 ? 13.0 : x < 103 ? 4.4 : (y % 5 === 0 ? 14.5 : 8.6);
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // Stone foundation plinth (part 3)
    for (let y = 116; y <= 126; y++) {
      for (let x = 32; x <= 120; x++) {
        const seam = y === 126 || (y - 116) % 5 === 0 || ((x + (y > 120 ? 5 : 0)) % 12 === 0);
        setPx(x, y, seam ? 2 : bd(x, y, 5.8), 3);
      }
    }

    // Cream plaster front gable + side wing (part 4)
    for (let y = 44; y <= 116; y++) {
      const half = y < 80 ? (y - 44) * 1.05 + 2 : 38;
      const xL = Math.round(70 - half);
      const xR = Math.round(70 + half);
      for (let x = xL; x <= xR; x++) {
        let dens = x < 72 ? 0.6 : 1.8;
        if (y === 80 || y === 81 || y === 97 || y === 98) dens = 16;
        if (y >= 80 && (x < xL + 4 || x > xR - 4)) dens = 16;
        if (x === 52 || x === 53 || x === 86 || x === 87) dens = 16;
        setPx(x, y, bd(x, y, dens), 4);
      }
      if (y >= 80) {
        for (let x = 108; x <= 118; x++) setPx(x, y, bd(x, y, x === 118 ? 1.5 : 5.4), 4);
      }
    }
    // Signature dark diagonal half-timber beams
    beam(36, 82, 52, 97, 200);
    beam(50, 99, 34, 115, 200);
    beam(88, 82, 104, 97, 200);
    beam(104, 99, 88, 115, 200);
    beam(55, 63, 69, 79, 200);
    beam(84, 63, 70, 79, 200);

    // Steep clay-tile gable roof overhang (part 5)
    for (let y = 36; y <= 82; y++) {
      const hw = (y - 36) * 1.02 + 5.2;
      const xL = Math.round(70 - hw);
      const xR = Math.round(70 + hw);
      for (let d = 0; d < 8; d++) {
        setPx(xL + d, y, bd(xL + d, y, d < 3 ? 3.0 : 14.0), 5);
        setPx(xR - d, y, bd(xR - d, y, d < 3 ? 7.0 : 14.0), 5);
      }
      if (y > 40) {
        const startX = Math.round(70 + (y - 36) * 1.02 + 2);
        for (let x = startX; x <= startX + 15; x++) {
          if (x < 124) {
            const tile = (y % 6 === 0) || ((x + (Math.floor(y / 6) * 3)) % 7 === 0);
            setPx(x, y, tile ? 2 : bd(x, y, x < startX + 6 ? 6.2 : 9.8), 5);
          }
        }
      }
    }

    // Warm flickering latticed openings + flowerboxes (part 6)
    const panes = [[63, 61, 76, 74], [40, 86, 51, 97], [89, 86, 99, 97]];
    for (const [x0, y0, x1, y1] of panes) {
      const mx = (x0 + x1) >> 1, my = (y0 + y1) >> 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const framePx = (x <= x0 + 1 || x >= x1 - 1 || y <= y0 + 1 || y >= y1 - 1 || x === mx || y === my);
          setPx(x, y, framePx ? 2 : (pulse || ((x + y) & 1) ? 1 : 2), 6);
        }
      }
      // Cute flowerbox with petals under opening
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        setPx(x, y1 + 1, (x & 3) === 0 ? 1 : 2, 7);
        setPx(x, y1 + 2, (x & 3) === 1 ? 1 : 2, 7);
        setPx(x, y1 + 3, 2, 7);
        setPx(x, y1 + 4, bd(x, y1 + 4, 8.2), 7);
      }
    }

    // Arched oak front door + bright knob (part 8)
    for (let y = 95; y <= 116; y++) {
      for (let x = 61; x <= 78; x++) {
        if (y < 101 && Math.hypot((x - 69.5) / 8.8, (y - 101) / 6.8) > 1.0) continue;
        const dens = (x === 61 || x === 78 || (x % 5 === 0)) ? 14.5 : (x < 70 ? 6.8 : 10.6);
        setPx(x, y, bd(x, y, dens), 8);
      }
    }
    setPx(74, 106, 1, 200); setPx(75, 106, 1, 200);

    flush();
    return canvas;
  };
})();
return half_timber_house_mono;
},
function(){
const blue_dome_mosque_mono = (() => {
  // 青タイルのドーム寺院 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function minaret(cx, lid) {
    for (let y = 36; y <= 124; y++) {
      const hw = y < 46 ? 3.8 : 4.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let dens = x < cx ? 1.4 : x > cx + 1 ? 8.2 : 4.0;
        if (y % 14 === 0) dens = 13.0;
        if (y >= 50 && y <= 55) dens = 0.0; // white balcony collar
        setPx(x, y, bd(x, y, dens), lid);
      }
    }
    disc(cx, 36, 6.8, 8.4, (dx, dy) => [bd(cx + dx, 36 + dy, dx < 0 && dy < 0 ? 1.2 : dx > 2 ? 12.6 : 6.4), lid + 1]);
    for (let y = 25; y <= 28; y++) setPx(cx, y, 1, lid + 1);
  }

  minaret(32, 1);
  minaret(124, 3);
  // Main mosque facade (part 5)
  for (let y = 82; y <= 124; y++) {
    for (let x = 40; x <= 116; x++) {
      let dens = y < 91 ? 7.6 : 2.6;
      if (y >= 84 && y <= 88 && ((x + y) & 3) < 2) dens = 1.2;
      if (y > 120 || x > 110) dens = 8.4;
      if (x < 46 && y > 91) dens = 0.6;
      setPx(x, y, bd(x, y, dens), 5);
    }
  }
  for (let x = 25; x <= 131; x++) {
    setPx(x, 126, 2, 5);
    setPx(x, 124, bd(x, 124, x < 95 ? 1.2 : 8.2), 5);
    setPx(x, 125, bd(x, 125, x < 95 ? 2.4 : 9.4), 5);
  }
  // Center raised portal frame iwan (part 6)
  for (let y = 78; y <= 124; y++) {
    for (let x = 61; x <= 95; x++) {
      const outer = (x < 64 || x > 92 || y < 81);
      setPx(x, y, bd(x, y, outer ? 1.8 : 9.2), 6);
    }
  }
  // Pointed arcade arches (part 7)
  const arches = [[78, 95, 124, 11.0], [51, 101, 124, 6.4], [105, 101, 124, 6.4]];
  for (const [ax, ay0, ay1, aw] of arches) {
    for (let y = ay0; y <= ay1; y++) {
      const k = y < ay0 + 11 ? (y - ay0) / 11 : 1;
      const hw = aw * Math.sqrt(k);
      for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) setPx(x, y, 2, 7);
    }
  }
  // Octagonal tiled drum (part 8)
  for (let y = 67; y <= 80; y++) {
    for (let x = 51; x <= 105; x++) {
      setPx(x, y, bd(x, y, x % 6 === 0 ? 13.8 : x < 72 ? 3.2 : 7.8), 8);
    }
  }
  // Bulbous onion dome coated in fine engraved tile ribs (part 9)
  for (let y = 29; y <= 72; y++) {
    const k = (y - 29) / 43;
    const hw = k < 0.25 ? 4.2 + k * 50 : Math.sin(Math.min(1, (k - 0.1) / 0.9) * Math.PI * 0.92) * 34.8;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / Math.max(1, hw);
      let dens = 6.2;
      if (nx < -0.45 && k > 0.2 && k < 0.58) dens = 0.0;
      else if (nx < -0.22 && k < 0.72) dens = 2.4;
      else if (nx > 0.35 || k > 0.88) dens = 12.6;
      if (Math.abs((x - 78) % 8) === 0 && k > 0.18 && nx > -0.35) dens = 14.0;
      if (y % 8 === 0 && k > 0.22) dens += 2.2;
      setPx(x, y, bd(x, y, dens), 9);
    }
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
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
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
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
    const glint = Math.sin(ph * 2) > 0.3;
    ink.set(baseInk); part.set(basePart);

    // Twinkling archway hanging lanterns
    for (let ai = 0; ai < arches.length; ai++) {
      const [ax, ay0] = arches[ai];
      const on = Math.sin(ph * 2 + ai * 2.1) > -0.15;
      if (on) {
        disc(ax, ay0 + 9, ai === 0 ? 3.2 : 2.1, ai === 0 ? 3.2 : 2.1, () => [1, 200]);
      } else {
        setPx(ax, ay0 + 9, 1, 200);
      }
    }
    // Gleaming crescent finial atop dome
    for (let y = 17; y <= 29; y++) { setPx(78, y, 1, 200); }
    setPx(76, 19, 1, 200); setPx(80, 19, 1, 200); setPx(77, 20, 1, 200); setPx(79, 20, 1, 200);
    if (glint) {
      for (let k = -5; k <= 5; k++) { setPx(78 + k, 18, 1, 200); setPx(78, 18 + k, 1, 200); }
    }

    flush();
    return canvas;
  };
})();
return blue_dome_mosque_mono;
}
]);
