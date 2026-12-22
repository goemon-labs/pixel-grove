window.pixelBatch("3581-mono",[
function(){
const savannah_safari_lodge_mono = (() => {
  // サファリの高床ロッジ 1-bit木版調　12fps・48コマ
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

  // Tall sturdy log stilts (part 1)
  for (const px of [34, 61, 95, 122]) {
    for (let y = 97; y <= 124; y++) {
      for (let dx = 0; dx < 4; dx++) setPx(px + dx, y, bd(px + dx, y, dx < 2 ? 6.2 : 13.8), 1);
    }
  }
  // Cross timber diagonal bracing (part 1)
  for (let i = 0; i < 25; i++) {
    setPx(36 + i, 118 - i * 0.65, 2, 1); setPx(36 + i, 119 - i * 0.65, 2, 1);
    setPx(120 - i, 118 - i * 0.65, 2, 1); setPx(120 - i, 119 - i * 0.65, 2, 1);
  }
  // Ground shadow strip with dry grass tufts (part 2)
  for (let x = 25; x <= 131; x++) {
    setPx(x, 126, (x % 10 === 0) ? 1 : 2, 2);
    setPx(x, 127, 2, 2);
  }
  // Open elevated timber terrace deck + wooden handrail (part 3)
  for (let y = 90; y <= 97; y++) {
    for (let x = 23; x <= 133; x++) {
      let dens = y <= 91 ? 1.8 : y >= 96 ? 13.8 : 7.8;
      if (y === 92 && x % 10 === 0) dens = 14.5;
      setPx(x, y, bd(x, y, dens), 3);
    }
  }
  for (let x = 25; x <= 131; x += 12) for (let y = 82; y <= 90; y++) { setPx(x, y, 2, 4); setPx(x + 1, y, 2, 4); }
  for (let x = 25; x <= 131; x++) { setPx(x, 82, 1, 4); setPx(x, 83, 2, 4); }
  // Shaded lounge interior & back timber wall (part 5)
  for (let y = 63; y <= 89; y++) {
    for (let x = 40; x <= 116; x++) {
      const wall = (y < 69 || x < 50 || x > 106);
      setPx(x, y, wall ? bd(x, y, 7.6) : 2, 5);
    }
  }
  // Porch support log columns (part 6)
  for (const px of [32, 61, 95, 124]) {
    for (let y = 61; y <= 90; y++) {
      for (let dx = 0; dx < 4; dx++) setPx(px + dx, y, bd(px + dx, y, dx < 2 ? 4.4 : 13.8), 6);
    }
  }
  // Broad wide pitched savannah thatch roof (part 9)
  for (let y = 29; y <= 65; y++) {
    const k = (y - 29) / 36;
    const hw = 15.8 + Math.pow(k, 0.85) * 43.2;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      let dens = 6.2;
      if (y < 34 && nx < 0.3) dens = 0.6;
      else if (y < 38 || (nx < -0.3 && k < 0.7)) dens = 2.6;
      else if (nx > 0.32 || y > 61) dens = 12.6;
      if ((y === 44 || y === 55 || y === 63) && ((x & 3) < 2)) dens = 14.8;
      if (y % 6 < 4 && (x % 5 === 0)) dens += 2.4;
      setPx(x, y, bd(x, y, dens), 9);
    }
  }
  for (let x = 61; x <= 95; x++) { setPx(x, 29, 1, 9); setPx(x, 30, 1, 9); setPx(x, 31, bd(x, 31, 6.2), 9); }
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
    const sway = Math.sin(ph);
    const glow = Math.sin(ph * 2) > -0.15;
    ink.set(baseInk); part.set(basePart);

    // Billowing cream canvas shade curtains hanging on terrace sides (part 7, 8)
    for (const side of [0, 1]) {
      const bx = side === 0 ? 36 : 107;
      for (let j = 0; j < 21; j++) {
        const dx = Math.round(sway * (j / 20) * (side === 0 ? 3.2 : -3.2));
        for (let w = 0; w < 10; w++) {
          const dens = (w <= 1 || j % 6 === 0) ? 0.4 : 3.2;
          setPx(bx + w + dx, 63 + j, bd(bx + w + dx, 63 + j, dens), 7 + side);
        }
      }
    }
    // Warm flickering hanging lantern centered under porch beam
    for (let y = 63; y <= 67; y++) setPx(78, y, 2, 200);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= (glow ? 3.4 : 2.4)) setPx(78 + dx, 70 + dy, 1, 200);
      }
    }
    if (glow) { setPx(72, 70, 1, 200); setPx(84, 70, 1, 200); }

    flush();
    return canvas;
  };
})();
return savannah_safari_lodge_mono;
},
function(){
const angkor_lotus_tower_mono = (() => {
  // 密林の石造蓮華塔 1-bit木版調　12fps・48コマ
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
  function root(x0, y0, x1, y1, mx, my, thick, lid) {
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const u = 1 - k;
      const x = u * u * x0 + 2 * u * k * mx + k * k * x1;
      const y = u * u * y0 + 2 * u * k * my + k * k * y1;
      const r = thick * (1 - 0.35 * k);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r) {
            setPx(x + dx, y + dy, bd(Math.round(x + dx), Math.round(y + dy), dx < -0.6 ? 3.2 : dx > 0.8 ? 13.8 : 9.4), lid);
          }
        }
      }
    }
  }
  const tiers = [
    [86, 107, 36], [72, 86, 30.5], [57, 72, 25.2],
    [44, 57, 20.0], [34, 44, 14.3], [23, 34, 8.0],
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
    const sway = Math.round(Math.sin(ph) * 2.0);
    const dappleY = 38 + (t / N) * 72;
    ink.fill(0); part.fill(0);

    // Wide stepped square sandstone base plinth (part 1)
    for (let y = 107; y <= 126; y++) {
      const pad = y < 116 ? 6 : 0;
      for (let x = 29 + pad; x <= 127 - pad; x++) {
        const dens = y === 107 || y === 116 ? 1.8 : y > 122 ? 12.6 : 7.4;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // Stacked Khmer lotus-bud prang tower tiers with carved ribs & dappled sunlight (part 2..7)
    for (let i = 0; i < tiers.length; i++) {
      const [y0, y1, hw] = tiers[i];
      for (let y = y0; y <= y1; y++) {
        const bulge = Math.sin(((y - y0) / (y1 - y0)) * Math.PI) * 2.5;
        const w = hw + bulge;
        for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
          const nx = (x - 78) / Math.max(1, w);
          let dens = 6.8;
          if (y <= y0 + 1) dens = 1.6;
          else if (y >= y1 - 1 || nx > 0.36) dens = 12.6;
          else if (nx < -0.3) dens = 3.6;
          if (Math.abs((x - 78) % 8) === 0 && y > y0 + 1 && y < y1 - 1) dens = 14.8;
          if (Math.abs(y - dappleY) < 4.5 && (Math.abs(x - 70) < 4.5 || Math.abs(x - 86) < 3.8)) dens = 0.0;
          setPx(x, y, bd(x, y, dens), 2 + i);
        }
      }
    }
    // Apex lotus bud finial tip (part 8)
    for (let y = 17; y <= 23; y++) {
      const hw = Math.max(0.5, (y - 16) * 0.6);
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) setPx(x, y, x < 79 ? 1 : 2, 8);
    }
    // Tall recessed temple sanctuary doorway (part 9)
    for (let y = 89; y <= 116; y++) for (let x = 70; x <= 86; x++) setPx(x, y, 2, 9);

    // Giant jungle tree roots cascading across left & right shoulders (part 10..13)
    root(48, 57, 27, 124, 36, 86, 5.5, 10);
    root(55, 76, 42, 124, 53, 101, 4.6, 11);
    root(108, 59, 127, 124, 116, 93, 5.1, 12);
    root(101, 82, 110, 124, 103, 103, 4.2, 13);

    // Lush jungle leaf tufts clinging atop roots swaying gently (part 14..17)
    const foliage = [[42, 53, 12.6], [112, 55, 11.6], [34, 84, 9.5], [120, 89, 8.8]];
    for (let i = 0; i < foliage.length; i++) {
      const [fx, fy, fr] = foliage[i];
      const dx = i % 2 === 0 ? sway : -sway;
      for (let py = -9; py <= 9; py++) {
        for (let px = -13; px <= 13; px++) {
          if (Math.hypot(px / fr, py / (fr * 0.68)) <= 1.0) {
            const dens = py < -2 ? 1.8 : py > 2 ? 13.0 : 7.0;
            setPx(fx + px + dx, fy + py, bd(fx + px + dx, fy + py, dens), 14 + i);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return angkor_lotus_tower_mono;
},
function(){
const camp_cook_pavilion_mono = (() => {
  // キャンプ場の炊事棟 1-bit木版調　12fps・48コマ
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

  // Stone pavilion floor slab (part 2)
  for (let y = 116; y <= 126; y++) {
    for (let x = 23; x <= 133; x++) setPx(x, y, bd(x, y, y <= 117 ? 1.8 : y > 122 ? 12.2 : 6.4), 2);
  }
  // Rear timber support posts (part 3)
  for (const px of [40, 112]) {
    for (let y = 67; y <= 116; y++) for (let dx = 0; dx < 4; dx++) setPx(px + dx, y, bd(px + dx, y, dx < 2 ? 7.4 : 13.8), 3);
  }
  // Stone campfire cook-stoves kamado (part 4)
  for (let y = 93; y <= 116; y++) {
    for (let x = 38; x <= 80; x++) {
      const seam = y % 8 === 0;
      setPx(x, y, seam ? 2 : bd(x, y, y <= 94 ? 1.6 : y > 112 ? 11.4 : 6.2), 4);
    }
  }
  for (const fx of [48, 70]) {
    for (let y = 101; y <= 116; y++) for (let x = fx - 5; x <= fx + 5; x++) setPx(x, y, 2, 5);
    for (let x = fx - 7; x <= fx + 7; x++) { setPx(x, 92, 2, 200); setPx(x, 93, 2, 200); }
  }
  // Stainless steel camp water sink & dual faucets (part 6)
  for (let y = 97; y <= 116; y++) {
    for (let x = 89; x <= 116; x++) {
      setPx(x, y, bd(x, y, y < 101 ? 0.6 : y === 101 ? 12.6 : x < 101 ? 3.2 : 6.8), 6);
    }
  }
  for (const fx of [95, 108]) {
    for (let y = 90; y <= 96; y++) { setPx(fx, y, 1, 6); setPx(fx + 1, y, 2, 6); }
    setPx(fx + 2, 90, 1, 6); setPx(fx + 2, 91, 2, 6);
  }
  // Front timber support log columns (part 7)
  for (const px of [29, 122]) {
    for (let y = 67; y <= 116; y++) for (let dx = 0; dx < 5; dx++) setPx(px + dx, y, bd(px + dx, y, dx < 2 ? 3.2 : 12.6), 7);
  }
  // Wide corrugated triangular metal pavilion roof (part 9)
  for (let y = 34; y <= 70; y++) {
    const k = (y - 34) / 36;
    const hw = 11.6 + k * 48.5;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      let dens = 8.4;
      if (y <= 37) dens = 0.6;
      else if (y < 40 || nx < -0.3) dens = 4.2;
      else if (nx > 0.35 || y > 66) dens = 13.0;
      if (x % 6 === 0 && y > 38 && y < 68) dens = 15.2;
      setPx(x, y, bd(x, y, dens), 9);
    }
  }
  for (let x = 65; x <= 91; x++) { setPx(x, 34, 1, 9); setPx(x, 35, 1, 9); setPx(x, 36, 2, 9); }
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
    const lSwing = Math.round(Math.sin(ph) * 2.4);
    const u = t / N;
    ink.set(baseInk); part.set(basePart);

    // Rising white smoke wisps drifting out from left stone stove (part 1)
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 51 + Math.sin(p * Math.PI * 2 + i) * 4.2 + p * 5.2;
      const sy = 88 - p * 68;
      if (sy > 15) {
        disc(sx, sy, 3.8 + p * 3.0, 3.0 + p * 2.0, (dx, dy) => {
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (part[py * S + px] >= 4) return null;
          return [bd(px, py, dy > 1 ? 2.2 : 0.0), 1];
        });
      }
    }
    // Glowing embers inside left stove firebox
    const hot = Math.sin(ph * 3) > 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= (hot ? 2.8 : 2.0)) setPx(48 + dx, 112 + dy, 1, 200);
      }
    }
    // Gently swaying lantern under center eave (part 8)
    for (let y = 68; y <= 71; y++) setPx(78 + lSwing, y, 2, 200);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.0) setPx(78 + lSwing + dx, 74 + dy, 1, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return camp_cook_pavilion_mono;
},
function(){
const ropeway_summit_station_mono = (() => {
  // 山頂ロープウェイ駅舎 1-bit木版調　12fps・48コマ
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

  // Lower stacked-stone mountain station foundation (part 1)
  for (let y = 86; y <= 124; y++) {
    for (let x = 29; x <= 126; x++) {
      const seam = y > 120 || ((x + (Math.floor((y - 86) / 8) * 7)) % 14 === 0) || (y - 86) % 8 === 0;
      setPx(x, y, seam ? 2 : bd(x, y, y <= 88 ? 2.2 : 6.6), 1);
    }
  }
  // Wide arched gondola cable-bay exit doorway (part 2)
  for (let y = 95; y <= 124; y++) {
    for (let x = 89; x <= 120; x++) {
      if (y < 102 && Math.hypot((x - 104.5) / 16.5, (y - 102) / 7.5) > 1.0) continue;
      setPx(x, y, 2, 2);
    }
  }
  // Steel entry doors on left lower wall (part 3)
  for (let y = 99; y <= 124; y++) {
    for (let x = 40; x <= 59; x++) {
      const mid = Math.abs(x - 49.5) < 1;
      setPx(x, y, mid ? 2 : bd(x, y, y <= 101 ? 3.2 : 9.4), 3);
    }
  }
  // Slanted overhanging steel summit roof (part 5)
  for (let y = 42; y <= 55; y++) {
    for (let x = 23; x <= 118; x++) {
      setPx(x, y, bd(x, y, y <= 44 ? 2.0 : y >= 53 ? 13.8 : 9.6), 5);
    }
  }
  // Roof antenna beacon spire (part 6)
  for (let y = 25; y <= 42; y++) { setPx(50, y, 1, 6); setPx(51, y, 2, 6); }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= 2.2) setPx(50 + dx, 23 + dy, 1, 6);
  // Steel gantry bracket holding big red bullwheel pulley (part 7)
  for (let x = 112; x <= 124; x++) {
    setPx(x, 63, 2, 7); setPx(x, 64, 1, 7); setPx(x, 65, 2, 7);
    setPx(x, 76, 2, 7); setPx(x, 77, 1, 7); setPx(x, 78, 2, 7);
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
    const sheenX = 34 + (t / N) * 84;
    ink.set(baseInk); part.set(basePart);

    // Upper panoramic glass summit observation deck (part 4)
    for (let y = 55; y <= 84; y++) {
      for (let x = 27; x <= 112; x++) {
        const mullion = (x <= 28 || x >= 111 || Math.abs(x - 44) <= 1 || Math.abs(x - 61) <= 1 || Math.abs(x - 78) <= 1 || Math.abs(x - 95) <= 1 || y === 55 || y >= 83);
        if (mullion) setPx(x, y, 2, 4);
        else {
          const diag = (x + (y - 55) * 0.7) - sheenX;
          setPx(x, y, bd(x, y, Math.abs(diag) < 4.5 ? 0.0 : Math.abs(diag) < 9.5 ? 2.6 : 10.6), 4);
        }
      }
    }
    // Rotating side ropeway bullwheel pulley (part 8)
    const cx = 118, cy = 72, R = 17.2;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= R && d >= R - 4.8) {
          const dens = dy < -6 && dx < 0 ? 1.8 : dx > 6 || dy > 6 ? 13.6 : 8.4;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 8);
        }
      }
    }
    for (let s = 0; s < 6; s++) {
      const ang = ph + s * (Math.PI / 3);
      for (let r = 3.2; r <= R - 4.0; r += 0.6) {
        const px = Math.round(cx + Math.cos(ang) * r);
        const py = Math.round(cy + Math.sin(ang) * r);
        setPx(px, py, 1, 8);
        setPx(px + 1, py, 2, 8);
        setPx(px, py + 1, 2, 8);
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.6) setPx(cx + dx, cy + dy, d < 1.6 ? 2 : 1, 9);
      }
    }

    flush();
    return canvas;
  };
})();
return ropeway_summit_station_mono;
},
function(){
const colorful_hillside_casa_mono = (() => {
  // 彩り階段の丘の家 1-bit木版調　12fps・48コマ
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
  function casa(x0, y0, x1, y1, baseDens, doorX, lid) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let dens = baseDens;
        if (y <= y0 + 2 || x < x0 + 4) dens = Math.max(0, baseDens - 2.6);
        else if (x > x1 - 6 || y > y1 - 3) dens = Math.min(14.5, baseDens + 3.4);
        setPx(x, y, bd(x, y, dens), lid);
      }
    }
    // Flat white cornice roof lip
    for (let x = x0 - 2; x <= x1 + 2; x++) { setPx(x, y0 - 2, 1, lid); setPx(x, y0 - 1, 1, lid); }
    if (doorX) {
      for (let y = y1 - 15; y <= y1; y++) for (let x = doorX; x <= doorX + 9; x++) setPx(x, y, 2, lid + 1);
    }
    const wx = x0 + 6, wy = y0 + 11;
    if (wx + 9 < x1 && wy + 9 < y1 - 11) {
      for (let y = wy; y <= wy + 9; y++) {
        for (let x = wx; x <= wx + 9; x++) {
          const rim = (x === wx || x === wx + 9 || y === wy || y === wy + 9);
          setPx(x, y, rim ? 1 : 2, lid + 1);
        }
      }
    }
  }

  // Three staggered distinct-value hillside houses stepping upward
  casa(25, 72, 63, 122, 1.8, 32, 1);  // bright sunlit yellow house
  casa(55, 46, 97, 114, 5.8, 76, 3);  // mid-tone sky-blue house
  casa(89, 63, 131, 122, 10.6, 105, 5); // deeper vermilion house
  // Base plinth step
  for (let x = 23; x <= 133; x++) { setPx(x, 124, 1, 10); setPx(x, 125, 2, 10); setPx(x, 126, 2, 10); }
  baseInk.set(ink); basePart.set(part);

  const linePts = [[51, 67], [61, 72], [72, 72], [82, 69], [93, 65]];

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
    const sunX = 29 + (t / N) * 101;
    ink.set(baseInk); part.set(basePart);

    // Subtle sunlit shimmer moving across stepped roof terraces
    for (const [rx0, rx1, ry] of [[23, 65, 69], [53, 99, 43], [87, 133, 60]]) {
      for (let x = rx0; x <= rx1; x++) {
        if (Math.abs(x - sunX) < 10) setPx(x, ry, 1, 200);
      }
    }
    // Crisp white exterior diagonal staircase weaving up across houses (part 8)
    for (let s = 0; s < 10; s++) {
      const sx = 40 + s * 6.3;
      const sy = 120 - s * 4.2;
      for (let x = Math.round(sx); x <= Math.round(sx + 15); x++) {
        setPx(x, Math.round(sy), 1, 8);
        setPx(x, Math.round(sy + 1), 1, 8);
        setPx(x, Math.round(sy + 2), 1, 8);
        setPx(x, Math.round(sy + 3), bd(x, Math.round(sy + 3), 4.6), 8);
      }
      if (s < 9) {
        for (let dy = 1; dy <= 4; dy++) {
          setPx(Math.round(sx), Math.round(sy - dy), 1, 8);
          setPx(Math.round(sx + 1), Math.round(sy - dy), 1, 8);
        }
      }
    }
    // Fluttering laundry pennant flags strung across center blue house
    for (let i = 0; i < linePts.length - 1; i++) {
      const [x0, y0] = linePts[i];
      const [x1, y1] = linePts[i + 1];
      for (let k = 0; k <= 10; k++) {
        setPx(x0 + ((x1 - x0) * k) / 10, y0 + ((y1 - y0) * k) / 10, 1, 200);
      }
      const flap = Math.round(Math.sin(ph * 2 - i * 1.2) * 2.0);
      const fx = Math.round((x0 + x1) * 0.5);
      const fy = Math.round((y0 + y1) * 0.5) + 2;
      for (let dy = 0; dy <= 5; dy++) {
        const w = Math.max(1, 3 - Math.floor(dy * 0.45));
        for (let dx = 0; dx <= w; dx++) {
          setPx(fx + dx + (dy > 2 ? flap : 0), fy + dy, i === 1 ? 1 : 2, 200);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return colorful_hillside_casa_mono;
},
function(){
const overland_4x4_mono = (() => {
  // ルーフテント四駆車 1-bit木版調　12fps・48コマ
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
  function wheel(cx, cy, ph, lid) {
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 15.2) {
          const ang = Math.atan2(dy, dx) - ph * 2;
          let dens = 15.0;
          if (d > 8.8) dens = Math.sin(ang * 6) > 0.3 ? 6.8 : 15.2;
          else if (d > 3.6) dens = Math.sin(ang * 5) > 0.2 ? 0.6 : 11.4;
          else dens = 15.0;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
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
    const bounce = Math.round(Math.sin(ph * 4) * 1.8);
    const flap = Math.round(Math.sin(ph * 2) * 2.0);
    ink.fill(0); part.fill(0);

    // Spare tire mounted at rear left tailgate (part 1)
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -6; dx <= 4; dx++) {
        if (Math.hypot(dx / 5.8, dy / 13.0) <= 1.0) {
          setPx(25 + dx, 86 + bounce + dy, bd(25 + dx, 86 + bounce + dy, dx < -2 ? 7.4 : 14.8), 1);
        }
      }
    }
    // Pop-up folding rooftop overland tent on steel rack (part 2)
    for (let x = 38; x <= 93; x++) { setPx(x, 61 + bounce, 1, 2); setPx(x, 62 + bounce, 2, 2); }
    for (let y = 34; y <= 60; y++) {
      const k = (y - 34) / 26;
      const xL = Math.round(38 + (1 - k) * 1.2);
      const xR = Math.round(93 - (1 - k) * 42);
      for (let x = xL; x <= xR; x++) {
        let dens = 8.4;
        if (y < 40 || x < xL + 8) dens = 4.2;
        else if (y > 55 || x > xR - 6) dens = 12.6;
        // Tent side doorway flap rustling gently
        if (y > 42 && y < 59 && x > 46 && x < 65) {
          dens = Math.abs(x - (55 + flap)) < 1.2 ? 15.2 : 1.6;
        }
        setPx(x, y + bounce, bd(x, y + bounce, dens), 2);
      }
    }
    // Roof ladder down rear corner (part 3)
    for (let y = 61; y <= 97; y++) {
      setPx(36, y + bounce, 1, 3); setPx(37, y + bounce, 2, 3);
      if (y % 8 === 0) { setPx(38, y + bounce, 1, 3); setPx(39, y + bounce, 1, 3); }
    }
    // Boxy right-facing sand-beige 4x4 cabin & engine hood (part 4)
    for (let y = 63; y <= 101; y++) {
      for (let x = 32; x <= 126; x++) {
        if (y < 82 && x > 101) continue;
        if (y === 82 && x > 124) continue;
        let dens = 3.8;
        if (y <= 65 || (y <= 84 && x > 101)) dens = 0.0;
        else if (y < 70 || x < 42) dens = 1.4;
        else if (y > 95 || x > 120) dens = 9.2;
        if (x === 70 && y > 80 && y < 97) dens = 15.0; // door seam
        setPx(x, y + bounce, bd(x, y + bounce, dens), 4);
      }
    }
    // Side glass panes & windshield (part 5)
    for (let y = 67; y <= 80; y++) {
      for (let x = 40; x <= 61; x++) setPx(x, y + bounce, bd(x, y + bounce, ((x + y) % 10 < 2) ? 0.0 : 10.6), 5);
      for (let x = 67; x <= 93; x++) setPx(x, y + bounce, bd(x, y + bounce, ((x + y) % 12 < 2) ? 0.0 : 10.6), 5);
      setPx(95, y + bounce, 1, 5); setPx(96, y + bounce, 1, 5); setPx(97, y + bounce, 2, 5);
    }
    // Heavy black front bullbar bumper, rear bumper, headlights & taillight (part 6)
    for (let y = 95; y <= 103; y++) {
      for (let x = 120; x <= 131; x++) setPx(x, y + bounce, bd(x, y + bounce, y <= 96 ? 5.2 : 15.2), 6);
      for (let x = 27; x <= 36; x++) setPx(x, y + bounce, 2, 6);
    }
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) setPx(124 + dx, 86 + bounce + dy, 1, 200);
    for (let dy = 0; dy < 4; dy++) setPx(32, 88 + bounce + dy, 1, 200);
    // Dark wheel arch cutouts (part 7)
    for (const wx of [53, 107]) {
      for (let dy = -17; dy <= 0; dy++) {
        for (let dx = -17; dx <= 17; dx++) {
          if (Math.hypot(dx, dy) <= 17.8) setPx(wx + dx, 103 + dy + bounce, 2, 7);
        }
      }
    }
    // Spinning offroad block tires (part 8, 9)
    wheel(53, 105, ph, 8);
    wheel(107, 105, ph, 9);

    flush();
    return canvas;
  };
})();
return overland_4x4_mono;
},
function(){
const safari_jeep_mono = (() => {
  // サファリ探検ジープ 1-bit木版調　12fps・48コマ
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
  function wheel(cx, cy, ph, lid) {
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 14.8) {
          const ang = Math.atan2(dy, dx) - ph * 2;
          let dens = 15.0;
          if (d > 8.6) dens = Math.sin(ang * 6) > 0.3 ? 6.8 : 15.2;
          else if (d > 3.6) dens = Math.sin(ang * 5) > 0.15 ? 0.6 : 11.4;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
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
    const bounce = Math.round(Math.sin(ph * 4) * 1.7);
    const flex = Math.sin(ph * 2) * 4.6;
    ink.fill(0); part.fill(0);

    // Tall rear flexing radio whip antenna (part 1)
    for (let j = 0; j < 42; j++) {
      const k = j / 41;
      const ax = 36 - k * k * (5.2 - flex);
      setPx(ax, 80 + bounce - j, 1, 1);
      setPx(ax + 1, 80 + bounce - j, 2, 1);
    }
    const tx = 36 - (5.2 - flex);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= 2.1) setPx(tx + dx, 38 + bounce + dy, 1, 200);

    // Open-top steel roll cage bars (part 2)
    for (let y = 55; y <= 80; y++) {
      setPx(40, y + bounce, 2, 2); setPx(41, y + bounce, 2, 2); setPx(42, y + bounce, 1, 2);
      setPx(70, y + bounce, 2, 2); setPx(71, y + bounce, 2, 2); setPx(72, y + bounce, 1, 2);
    }
    for (let x = 40; x <= 93; x++) { setPx(x, 55 + bounce, 1, 2); setPx(x, 56 + bounce, 2, 2); setPx(x, 57 + bounce, 2, 2); }
    // Slanted upright front windshield frame (part 3)
    for (let j = 0; j <= 23; j++) {
      const wx = 93 + j * 0.28;
      const wy = 57 + j + bounce;
      setPx(wx, wy, 1, 3); setPx(wx + 1, wy, 1, 3); setPx(wx + 2, wy, 2, 3);
    }
    // Tan leather safari seats inside open cabin (part 4)
    for (const sx of [46, 74]) {
      for (let y = 70; y <= 80; y++) for (let x = sx; x <= sx + 12; x++) setPx(x, y + bounce, bd(x, y + bounce, x < sx + 4 ? 5.2 : 10.6), 4);
    }
    // Right-facing khaki jeep body with bold zebra stripe band (part 5)
    for (let y = 80; y <= 103; y++) {
      for (let x = 29; x <= 124; x++) {
        if (y === 80 && x > 118) continue;
        let dens = 4.2;
        if (y <= 83) dens = 0.4;
        else if (y > 97) dens = 9.4;
        else if (x < 42) dens = 1.8;
        if (y >= 86 && y <= 93 && x >= 36 && x <= 114) {
          const z = Math.floor((x + y * 0.55) / 6) % 2;
          dens = z === 0 ? 0.0 : 16.0;
        }
        setPx(x, y + bounce, bd(x, y + bounce, dens), 5);
      }
    }
    // Front bumper & large round safari expedition headlight pod (part 6)
    for (let y = 97; y <= 105; y++) for (let x = 120; x <= 131; x++) setPx(x, y + bounce, bd(x, y + bounce, y <= 98 ? 5.4 : 15.2), 6);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -4; dx <= 6; dx++) {
        if (Math.hypot(dx / 5.5, dy / 6.3) <= 1.0) setPx(124 + dx, 86 + bounce + dy, dx >= 1 ? 1 : bd(124 + dx, 86 + bounce + dy, 3.0), 6);
      }
    }
    for (let dy = 0; dy < 4; dy++) setPx(30, 88 + bounce + dy, 1, 200);
    // Wheel wells (part 7)
    for (const wx of [51, 105]) {
      for (let dy = -17; dy <= 0; dy++) for (let dx = -17; dx <= 17; dx++) if (Math.hypot(dx, dy) <= 17.3) setPx(wx + dx, 103 + dy + bounce, 2, 7);
    }
    // Rotating chunky offroad wheels (part 8, 9)
    wheel(51, 107, ph, 8);
    wheel(105, 107, ph, 9);

    flush();
    return canvas;
  };
})();
return safari_jeep_mono;
},
function(){
const travel_trailer_mono = (() => {
  // 銀の牽引トレーラー 1-bit木版調　12fps・48コマ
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
  function wheel(cx, cy, ph, lid) {
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 12.6) {
          const ang = Math.atan2(dy, dx) - ph * 2;
          const dens = d > 6.8 ? (Math.sin(ang * 6) > 0.35 ? 6.8 : 15.2) : (d < 3.4 ? 0.0 : 1.8);
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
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
    const bob = Math.round(Math.sin(ph * 2) * 2.4);
    const sheenX = 25 + (t / N) * 110;
    ink.fill(0); part.fill(0);

    // Steel tow hitch tongue on right (part 1)
    for (let x = 120; x <= 133; x++) { setPx(x, 99 + bob, 1, 1); setPx(x, 100 + bob, 2, 1); setPx(x, 101 + bob, 2, 1); }
    for (let y = 95; y <= 98; y++) { setPx(132, y + bob, 1, 1); setPx(133, y + bob, 2, 1); }

    // Streamlined riveted silver aluminum camper shell (part 2)
    for (let y = 51; y <= 105; y++) {
      for (let x = 23; x <= 124; x++) {
        const nx = (x - 74) / 51.6;
        const ny = (y - 80) / 30.6;
        const r4 = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
        if (r4 > 1.0 && y < 93) continue;
        if (y > 103 && (x < 29 || x > 118)) continue;
        if (y > 99 && (x < 25 || x > 122)) continue;
        let dens = 3.2;
        if (y < 61) dens = 1.0;
        else if (y > 97 || x > 114) dens = 7.4;
        else if (y === 80 || y === 81) dens = 14.2; // belt seam
        // Rivet dots along belt seam
        if (y === 78 && x % 8 === 0) dens = 13.0;
        const diag = (x + (y - 51) * 0.65) - sheenX;
        if (Math.abs(diag) < 5.5) dens = 0.0;
        else if (Math.abs(diag) < 10.5 && dens > 1.0) dens = 1.2;
        setPx(x, y + bob, bd(x, y + bob, dens), 2);
      }
    }
    // Rooftop vent hatch (part 3)
    for (let x = 61; x <= 80; x++) { setPx(x, 47 + bob, 1, 3); setPx(x, 48 + bob, 1, 3); setPx(x, 49 + bob, 2, 3); }
    // Striped rolled awning over side door (part 4)
    for (let y = 63; y <= 72; y++) {
      for (let x = 40; x <= 86; x++) {
        const stripe = Math.floor((x - 40) / 6) % 2;
        const dens = stripe === 0 ? (y > 68 ? 13.6 : 9.4) : (y > 68 ? 2.4 : 0.0);
        setPx(x, y + bob, bd(x, y + bob, dens), 4);
      }
    }
    // Camper entry door (part 5)
    for (let y = 74; y <= 103; y++) {
      for (let x = 46; x <= 63; x++) {
        if (y === 74 && (x === 46 || x === 63)) continue;
        const edge = (x <= 47 || x >= 62 || y <= 75);
        setPx(x, y + bob, edge ? 2 : bd(x, y + bob, 1.4), 5);
      }
    }
    setPx(59, 91 + bob, 2, 200); setPx(60, 91 + bob, 2, 200);
    // Round side porthole openings (part 6)
    for (const [wx, wy, r] of [[55, 82, 4.8], [86, 82, 7.6], [107, 82, 5.5]]) {
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 1.8 && d > r) setPx(wx + dx, wy + bob + dy, 2, 6);
          else if (d <= r) setPx(wx + dx, wy + bob + dy, dx + dy < -1.2 ? 1 : bd(wx + dx, wy + bob + dy, 10.6), 6);
        }
      }
    }
    // Marker dots
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
      setPx(117 + dx, 94 + bob + dy, 1, 200);
      setPx(25 + dx, 94 + bob + dy, 1, 200);
    }
    // Spinning trailer wheel (part 7)
    wheel(74, 107, ph, 7);

    flush();
    return canvas;
  };
})();
return travel_trailer_mono;
},
function(){
const amphibious_tour_bus_mono = (() => {
  // 水陸両用探検バス 1-bit木版調　12fps・48コマ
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
  function wheel(cx, cy, ph, lid) {
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 13.0) {
          const ang = Math.atan2(dy, dx) - ph * 2;
          const dens = d > 7.4 ? (Math.sin(ang * 6) > 0.3 ? 6.8 : 15.2) : (d < 3.2 ? 14.5 : 1.0);
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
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
    const bounce = Math.round(Math.sin(ph * 4) * 1.8);
    const blade = Math.sin(ph * 6);
    ink.fill(0); part.fill(0);

    // Rear boat screw propeller shaft spinning vigorously (part 1)
    for (let x = 21; x <= 30; x++) { setPx(x, 94 + bounce, 1, 1); setPx(x, 95 + bounce, 2, 1); }
    const bH = Math.round(Math.abs(blade) * 9.5 + 2);
    for (let dy = -bH; dy <= bH; dy++) {
      setPx(21, 95 + bounce + dy, dy === 0 ? 2 : 1, 1);
      setPx(22, 95 + bounce + dy, 2, 1);
    }
    // Upper bright yellow passenger tour cabin (part 2)
    for (let y = 55; y <= 80; y++) {
      const xR = y < 65 ? 114 - (65 - y) * 1.1 : 116;
      for (let x = 29; x <= Math.round(xR); x++) {
        let dens = 2.0;
        if (y < 61) dens = 0.0;
        else if (x > 107) dens = 5.4;
        setPx(x, y + bounce, bd(x, y + bounce, dens), 2);
      }
    }
    // Panoramic passenger glass side panes + front windshield (part 3)
    for (const wx of [38, 57, 76, 95]) {
      for (let y = 61; y <= 76; y++) {
        for (let x = wx; x <= wx + 12; x++) {
          if (wx === 95 && x > 105 && y < 65) continue;
          setPx(x, y + bounce, bd(x, y + bounce, ((x + y) % 10 < 2) ? 0.0 : 11.4), 3);
        }
      }
    }
    // Boat-hull-shaped darker blue amphibious lower chassis (part 4)
    for (let y = 80; y <= 103; y++) {
      const k = (y - 80) / 23;
      const xR = 131 - Math.pow(k, 1.5) * 13.6;
      const xL = 27 + (k > 0.65 ? (k - 0.65) * 17 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let dens = 9.4;
        if (y <= 83) dens = 0.8;
        else if (y > 97) dens = 13.8;
        if (x > 122 && y < 91) dens = 1.6;
        setPx(x, y + bounce, bd(x, y + bounce, dens), 4);
      }
    }
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 4; dx++) setPx(125 + dx, 84 + bounce + dy, 1, 200);
    for (let dy = 0; dy < 4; dy++) setPx(30, 86 + bounce + dy, 1, 200);
    // Wheel arches (part 5)
    for (const wx of [51, 103]) {
      for (let dy = -15; dy <= 0; dy++) for (let dx = -15; dx <= 15; dx++) if (Math.hypot(dx, dy) <= 15.2) setPx(wx + dx, 103 + dy + bounce, 2, 5);
    }
    // Spinning large black tires (part 6, 7)
    wheel(51, 107, ph, 6);
    wheel(103, 107, ph, 7);

    flush();
    return canvas;
  };
})();
return amphibious_tour_bus_mono;
},
function(){
const catamaran_yacht_mono = (() => {
  // 双胴ヨットカタマラン 1-bit木版調　12fps・48コマ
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
  function hull(x0, x1, yBase, dy, lid) {
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) / (x1 - x0);
      const yTop = yBase + dy;
      const yBot = yBase + dy + (k > 0.85 ? 10.5 - (k - 0.85) * 38 : 10.5);
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let dens = 2.0;
        if (y <= Math.round(yTop) + 1) dens = 0.0;
        else if (y >= Math.round(yBot) - 2) dens = 7.4;
        if (y === Math.round(yTop + 4) && x < x1 - 8) dens = 13.8; // crisp hull waterline stripe
        setPx(x, y, bd(x, y, dens), lid);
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
    const dy1 = Math.round(Math.sin(ph * 2) * 2.4);
    const dy2 = Math.round(Math.sin(ph * 2 + 0.7) * 2.4);
    const puff = Math.sin(ph * 2) * 3.8;
    ink.fill(0); part.fill(0);

    // Far twin pontoon hull (part 1)
    hull(32, 135, 93, dy2, 1);
    // Blue trampoline cross-net bridging twin hulls (part 2)
    for (let y = 99; y <= 105; y++) {
      for (let x = 40; x <= 120; x++) {
        setPx(x, y + dy1, ((x + y) & 3) < 2 ? 1 : 2, 2);
      }
    }
    // Sleek bridge cabin deck (part 3)
    for (let y = 86; y <= 97; y++) {
      for (let x = 42; x <= 86; x++) {
        setPx(x, y + dy1, bd(x, y + dy1, y <= 88 ? 0.0 : y >= 95 ? 7.8 : 2.2), 3);
      }
    }
    for (let x = 50; x <= 80; x++) {
      setPx(x, 90 + dy1, 2, 200); setPx(x, 91 + dy1, 2, 200); setPx(x, 92 + dy1, x < 65 ? 1 : 2, 200);
    }
    // Tall central aluminum mast + masthead pennant (part 4)
    for (let y = 17; y <= 86; y++) { setPx(76, y + dy1, 1, 4); setPx(77, y + dy1, 2, 4); setPx(78, y + dy1, 2, 4); }
    for (let i = 0; i < 13; i++) {
      const py = 19 + dy1 + Math.round(Math.sin(ph * 2 - i * 0.4) * 1.1);
      setPx(75 - i, py, 2, 200); setPx(75 - i, py + 1, i < 6 ? 1 : 2, 200);
    }
    // Main billowing white-and-orange triangular racing sail (part 5)
    for (let y = 21; y <= 80; y++) {
      const k = (y - 21) / 59;
      const billow = Math.sin(k * Math.PI) * (7.6 + puff);
      const xL = 74 - k * 44 - billow * 0.4;
      const xR = 74 - billow * 0.25;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const band = (y >= 42 && y <= 55) || (y >= 67 && y <= 74);
        let dens = band ? 9.8 : 0.6;
        if (x < xL + 6) dens = band ? 6.2 : 0.0;
        else if (x > xR - 4) dens = band ? 13.8 : 4.2;
        setPx(x, y + dy1, bd(x, y + dy1, dens), 5);
      }
    }
    // Front billowing jib sail ahead of mast (part 6)
    for (let y = 29; y <= 88; y++) {
      const k = (y - 29) / 59;
      const billow = Math.sin(k * Math.PI) * (6.3 + puff * 0.8);
      const xL = 80;
      const xR = 80 + k * 44 + billow;
      for (let x = xL; x <= Math.round(xR); x++) {
        const band = y >= 61 && y <= 72;
        let dens = band ? 9.8 : 0.6;
        if (x > xR - 6) dens = band ? 13.8 : 4.2;
        setPx(x, y + dy1, bd(x, y + dy1, dens), 6);
      }
    }
    // Near foreground sleek white catamaran hull (part 7)
    hull(21, 135, 107, dy1, 7);

    flush();
    return canvas;
  };
})();
return catamaran_yacht_mono;
}
]);
