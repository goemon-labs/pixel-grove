window.pixelBatch("1881-mono",[
function(){
const impact_mono = (() => {
  // 打撃の衝撃　12fps・20コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Precompute starburst silhouette mask (distance-from-center modulated by jagged spike angles!)
  const cx = 78, cy = 78;
  const spikes = [
    [0.0, 56], [0.48, 26], [0.85, 48], [1.22, 24], [1.62, 58],
    [2.05, 25], [2.45, 52], [2.85, 26], [3.22, 57], [3.62, 23],
    [4.05, 50], [4.48, 26], [4.90, 56], [5.32, 24], [5.72, 49]
  ];

  function spikeRadius(ang) {
    let a = ang % (Math.PI * 2);
    if (a < 0) a += Math.PI * 2;
    for (let i = 0; i < spikes.length; i++) {
      const [a0, r0] = spikes[i];
      const [a1, r1] = i === spikes.length - 1 ? [spikes[0][0] + Math.PI * 2, spikes[0][1]] : spikes[i + 1];
      if (a >= a0 && a <= a1) {
        const u = (a - a0) / (a1 - a0);
        // Sharp concave swoops between pointy tips!
        const s = u < 0.5 ? Math.pow(u * 2, 0.72) * 0.5 : 1 - Math.pow((1 - u) * 2, 0.72) * 0.5;
        return r0 + (r1 - r0) * s;
      }
    }
    return 40;
  }

  const base = new Uint8Array(size * size);
  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const maxR = spikeRadius(Math.atan2(dy, dx));
      if (dist > maxR) continue;
      const norm = dist / maxR;
      const b = bayer[y & 3][x & 3];
      if (dist > maxR - 3.2) {
        base[y * size + x] = 2; // crisp black comic ink edge
      } else if (norm < 0.42) {
        base[y * size + x] = 1; // blazing white explosive core!
      } else {
        // Radiating speed-line hatch + halftone transitioning white->dark toward tips!
        const ray = Math.abs(Math.sin(Math.atan2(dy, dx) * 14));
        let d = (norm - 0.36) * 16;
        if (ray > 0.72 && norm > 0.55) d += 3.5;
        base[y * size + x] = b < d ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  function drawShard(x0, y0, x1, y1, w) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= len; i++) {
      const px = x0 + (x1 - x0) * i / len;
      const py = y0 + (y1 - y0) * i / len;
      const hw = w * (1 - (i / len) * 0.5);
      for (let j = -Math.ceil(hw) - 1; j <= Math.ceil(hw) + 1; j++) {
        for (let k = -Math.ceil(hw) - 1; k <= Math.ceil(hw) + 1; k++) {
          const d = Math.hypot(k, j);
          if (d <= hw) plot(px + k, py + j, WHITE);
          else if (d <= hw + 1.4) plot(px + k, py + j, BLACK);
        }
      }
    }
  }

  const tips = [[-48, -18], [-30, -44], [4, -50], [38, -42], [49, -6], [42, 34], [10, 48], [-34, 42], [-48, 22]];

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 20;
    const age = (t + 4) % 20;
    const growth = [0.28, 0.56, 0.80, 0.94, 1.0, 1.0, 0.98, 0.96, 0.94, 0.92, 0.90][age] || 0;

    if (growth > 0) {
      const hole = Math.max(0, age - 5) * 9.5;
      const inv = 1 / growth;
      const rMax = Math.min(68, Math.ceil(64 * growth) + 2);
      for (let y = cy - rMax; y <= cy + rMax; y++) {
        const dy = y - cy;
        for (let x = cx - rMax; x <= cx + rMax; x++) {
          const dx = x - cx;
          const dist = Math.hypot(dx, dy);
          if (dist < hole) continue;
          const sx = Math.round(cx + dx * inv);
          const sy = Math.round(cy + dy * inv);
          if (sx >= 14 && sx < 142 && sy >= 14 && sy < 142) {
            const v = base[sy * size + sx];
            if (v) {
              if (hole > 0 && dist < hole + 2.8) data[y * size + x] = BLACK;
              else data[y * size + x] = v === 2 ? BLACK : WHITE;
            }
          }
        }
      }
    }

    // Sharp flying impact shards shooting outward
    tips.forEach(([u, v], i) => {
      const phase = age - ((i * 5) % 4);
      if (phase < 4 || phase > 16) return;
      const k = 0.86 + 0.032 * phase;
      const d = Math.min(0.24, (17 - phase) * 0.032);
      drawShard(cx + u * (k - d), cy + v * (k - d), cx + u * k, cy + v * k, phase < 10 ? 2.6 : 1.6);
    });

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return impact_mono;
},
function(){
const barrier_mono = (() => {
  // バリア　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Crisp hexagon tile edge distance helper
  function hexDist(px, py, r) {
    const q = Math.abs(px), p = Math.abs(py);
    return Math.max(q * 0.866025 + p * 0.5, p) - r;
  }

  // Hex centers inside the protective sphere
  const hexes = [];
  for (let j = -2; j <= 2; j++) {
    for (let i = -2; i <= 2; i++) {
      const hx = 22 * i;
      const hy = 25 * j + ((i & 1) ? 12.5 : 0);
      if (Math.hypot(hx, hy) <= 56) hexes.push([hx, hy, i, j]);
    }
  }

  const cx = 78, cy = 78;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const r = 62 - 2.6 * (1 - Math.cos(a * 2));
    const r2 = r * r;
    const minX = Math.floor(cx - r - 2), maxX = Math.ceil(cx + r + 2);
    const minY = Math.floor(cy - r - 2), maxY = Math.ceil(cy + r + 2);

    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > (r + 0.5) ** 2) continue;
        const dist = Math.sqrt(d2);
        const b = bayer[y & 3][x & 3];

        // Crisp spherical outer ink ring + bright inner glass halo!
        if (dist > r - 3.0) {
          data[y * size + x] = BLACK;
          continue;
        }
        if (dist > r - 7.5) {
          const innerRim = Math.atan2(dy, dx);
          // Translucent glowing rim: bright white highlight arc + halftone blue-energy rim!
          const isSpec = innerRim < -1.1 && innerRim > -2.5;
          data[y * size + x] = isSpec ? WHITE : (b < (dist > r - 5.2 ? 9.5 : 4.5) ? BLACK : WHITE);
          continue;
        }

        const nx = dx / r, ny = dy / r;
        // Airy transparent interior dome with faint bottom-right curve shading
        let d = 1.0 + Math.max(0, (nx * 0.5 + ny * 0.6)) * 5.2 + Math.pow(dist / r, 2.2) * 3.8;
        if (nx < -0.15 && ny < -0.15) d = 0.2;

        // Crisp top-left curved specular shield crescent!
        const specArc = Math.hypot(nx + 0.22, ny + 0.22);
        if (specArc > 0.42 && specArc < 0.60 && nx < -0.15 && ny < -0.10) d = 0.0;
        // Tiny bottom-right secondary glass glint
        if (nx > 0.46 && nx < 0.68 && ny > 0.42 && ny < 0.66 && dist < r - 9) d = 0.0;

        data[y * size + x] = b < d ? BLACK : WHITE;
      }
    }

    // Animated hexagonal energy lattice wave sweeping across the sphere!
    for (const [hx, hy, gi, gj] of hexes) {
      const phase = (t + 72 - 5 * gi - 3 * gj) % 36;
      if (phase >= 22) continue;
      const isPeak = phase < 6;
      const rHex = 10.5;
      const x0 = Math.floor(cx + hx - rHex - 2), x1 = Math.ceil(cx + hx + rHex + 2);
      const y0 = Math.floor(cy + hy - rHex - 2), y1 = Math.ceil(cy + hy + rHex + 2);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > (r - 8) ** 2) continue;
          const hd = hexDist(x - cx - hx, y - cy - hy, rHex);
          if (hd <= 0.4 && hd >= -1.8) {
            data[y * size + x] = isPeak ? BLACK : ((x + y) & 1 ? BLACK : WHITE);
          } else if (isPeak && hd < -1.8 && hd >= -3.1) {
            data[y * size + x] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barrier_mono;
},
function(){
const laserbeam_mono = (() => {
  // レーザー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  const cy = 78;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const age = (t + 12) % 36;
    const energy = pulse(age, 0, 8, 21, 33);
    const halfH = 7.0 + energy * 5.0;

    // Horizontal laser beam spanning ~80% width (x=16..140)
    for (let x = 16; x <= 140; x++) {
      const endTaper = Math.min(1, (x - 16) / 16, (140 - x) / 16);
      const localH = halfH * (0.45 + 0.55 * endTaper);
      const y0 = Math.floor(cy - localH - 2), y1 = Math.ceil(cy + localH + 2);
      for (let y = y0; y <= y1; y++) {
        const ay = Math.abs(y - cy);
        if (ay > localH) continue;
        if (ay > localH - 2.3 || x < 19 || x > 137) {
          plot(x, y, BLACK); // crisp outer energy ink edge
        } else if (ay < 2.5 + energy * 1.6) {
          plot(x, y, WHITE); // blazing white beam core!
        } else {
          // Layered halftone pink energy mantle
          const norm = ay / localH;
          const d = 4.5 + (norm - 0.3) * 14;
          plot(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        }
      }
    }

    // Traveling energy flare bulge racing left-to-right!
    const fx = Math.round(38 + 80 * Math.min(1, age / 23));
    const charge = pulse(age, 0, 6, 19, 27);
    if (charge > 0.05) {
      const rx = 20 * charge + 4;
      const ry = 18 * charge + 4;
      for (let j = -Math.ceil(ry) - 2; j <= Math.ceil(ry) + 2; j++) {
        for (let i = -Math.ceil(rx) - 2; i <= Math.ceil(rx) + 2; i++) {
          // Diamond-star lens flare silhouette
          const d = Math.pow(Math.abs(i / rx), 0.72) + Math.pow(Math.abs(j / ry), 0.72);
          if (d > 1.0) continue;
          if (d > 0.80) plot(fx + i, cy + j, BLACK);
          else if (d < 0.45) plot(fx + i, cy + j, WHITE);
          else plot(fx + i, cy + j, bayer[(cy + j) & 3][(fx + i) & 3] < d * 10 ? BLACK : WHITE);
        }
      }
    }

    // Crisp pure white core line right through the flare
    for (let x = 22; x <= 134; x++) {
      plot(x, cy, WHITE);
      if (energy > 0.45) { plot(x, cy - 1, WHITE); plot(x, cy + 1, WHITE); }
    }

    // Trailing sparkle dashes whipping past the beam
    for (let j = 0; j < 3; j++) {
      const pos = (t * 3 + j * 14) % 42;
      if (pos < 32) {
        const sx = 32 + pos * 2.8;
        const sy = cy + (j % 2 ? -1 : 1) * (15 + j * 4);
        const len = Math.min(14, pos * 2, (32 - pos) * 2);
        for (let k = 0; k < len; k++) {
          plot(sx + k, sy - 1, BLACK);
          plot(sx + k, sy, WHITE);
          plot(sx + k, sy + 1, BLACK);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return laserbeam_mono;
},
function(){
const confetti_mono = (() => {
  // 紙吹雪　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Different distinct 1-bit tones/patterns for the tumbling colorful strips (white, light stipple, diagonal hatch, mid Bayer, dark stipple, bold dark)!
  function shadeStrip(x, y, type, front) {
    const b = bayer[y & 3][x & 3];
    if (!front) return b < 1.5 ? BLACK : WHITE; // underside flashes bright paper white!
    if (type === 0) return b < 12.0 ? BLACK : WHITE; // red
    if (type === 1) return b < 2.2 ? BLACK : WHITE;  // yellow
    if (type === 2) return b < 8.0 ? BLACK : WHITE;  // blue
    if (type === 3) return ((x + y) % 3 === 0) ? BLACK : WHITE; // green diagonal hatch
    if (type === 4) return b < 5.5 ? BLACK : WHITE;  // purple
    return ((x - y + 64) % 4 === 0) ? BLACK : WHITE; // cyan stripe
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 84;
    for (let i = 0; i < 20; i++) {
      const lane = i % 5;
      const period = lane % 2 ? 42 : 84;
      const offset = [6, 10, 17, 4, 11][lane];
      const h = (t + offset + Math.floor(i / 5) * period / 4) % period;
      const u = h / period;
      const a = Math.PI * 2 * u;
      const spin = a * (i % 3 + 1) + i * 2;
      const cx = 31 + lane * 23.5 + 6.5 * Math.sin(a + 2 * i);
      const cy = 22 + 112 * u;
      const sc = Math.min(1, u * 10, (1 - u) * 10);
      if (sc < 0.35) continue;

      const front = Math.cos(spin) >= 0;
      const rw = Math.max(2.5, (3.2 + 5.2 * Math.abs(Math.cos(spin))) * sc);
      const rh = Math.max(4.5, (6.0 + 3.4 * Math.abs(Math.sin(spin))) * sc);
      const slope = 0.58 * Math.sin(spin * 2);
      const rx = Math.ceil(rw + 1), ry = Math.ceil(rh + 1);

      for (let j = -ry; j <= ry; j++) {
        for (let k = -rx; k <= rx; k++) {
          const px = Math.round(cx + k + j * slope);
          const py = Math.round(cy + j);
          if (px < 3 || px >= size - 3 || py < 3 || py >= size - 3) continue;
          const isEdge = Math.abs(k) >= rw - 1.5 || Math.abs(j) >= rh - 1.5;
          data[py * size + px] = isEdge ? BLACK : shadeStrip(px, py, i % 6, front);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return confetti_mono;
},
function(){
const springpad_mono = (() => {
  // ばね床　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function drawCoilSeg(x0, y0, x1, y1, r, isFront) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const ri = Math.ceil(r);
    for (let i = 0; i <= len; i++) {
      const px = x0 + (x1 - x0) * i / len;
      const py = y0 + (y1 - y0) * i / len;
      for (let j = -ri; j <= ri; j++) {
        for (let k = -ri; k <= ri; k++) {
          const d = Math.hypot(k, j);
          if (d > r) continue;
          const x = Math.round(px + k), y = Math.round(py + j);
          if (x < 0 || x >= size || y < 0 || y >= size) continue;
          if (d > r - 2.0) data[y * size + x] = BLACK;
          else if (isFront) {
            const u = (j + r) / (2 * r);
            data[y * size + x] = u < 0.55 ? WHITE : (bayer[y & 3][x & 3] < (u > 0.78 ? 9 : 2.5) ? BLACK : WHITE);
          } else {
            data[y * size + x] = bayer[y & 3][x & 3] < 7.8 ? BLACK : WHITE;
          }
        }
      }
    }
  }

  // Precompute bottom heavy black base pedestal
  const base = new Uint8Array(size * size);
  const cx = 78;
  for (let y = 104; y <= 140; y++) {
    for (let x = 20; x <= 136; x++) {
      const d = sdRoundedBox(x, y, cx, 121, 56, 15, 7);
      if (d > 0.2) continue;
      if (d > -2.9) { base[y * size + x] = 2; continue; }
      const u = (x - 22) / 112;
      const v = (y - 106) / 30;
      const b = bayer[y & 3][x & 3];
      let den = 10.2 + u * 2.5 + v * 2.5;
      // Crisp top beveled metal edge & specular highlight bar!
      if (v < 0.24) den = u < 0.45 ? 0.5 : 4.2;
      else if (v < 0.34) den = 14.5;
      // Center metal bolt plate accent
      if (Math.abs(x - cx) < 16 && v > 0.42 && v < 0.65) den = 2.5;
      // Side recessed dark mounting slots
      if ((Math.abs(x - 42) < 9 || Math.abs(x - 114) < 9) && v > 0.54 && v < 0.84) den = 15;
      base[y * size + x] = b < den ? 2 : 1;
    }
  }

  // Precompute thick red top bouncing plate
  const plateW = 126, plateH = 44;
  const plate = new Uint8Array(plateW * plateH);
  for (let j = 0; j < plateH; j++) {
    for (let i = 0; i < plateW; i++) {
      const x = i - plateW / 2, y = j - 16;
      const dTop = sdRoundedBox(x, y, 0, 0, 60, 14, 7);
      const dRim = sdRoundedBox(x, y, 0, 14, 42, 6, 4);
      const b = bayer[j & 3][i & 3];
      if (dTop <= 0.2) {
        if (dTop > -2.9) plate[j * plateW + i] = 2;
        else {
          const u = (x + 60) / 120;
          const v = (y + 14) / 28;
          let den = 6.2 + u * 3.8 + v * 4.2;
          // Bright top glossy lip!
          if (v < 0.26) den = u < 0.52 ? 0.0 : 2.8;
          // Two crisp diagonal/vertical yellow emblem accent stripes near left & right!
          if ((Math.abs(x + 36) < 6 || Math.abs(x - 36) < 6) && v > 0.38 && v < 0.78) {
            den = 0.8;
          }
          if (v > 0.74) den = 11.2;
          plate[j * plateW + i] = b < den ? 2 : 1;
        }
      } else if (dRim <= 0.2) {
        if (dRim > -2.5) plate[j * plateW + i] = 2;
        else plate[j * plateW + i] = b < (x < -12 ? 2.5 : 8.5) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const press = pulse(t, 0, 11, 13, 17);
    const bounce = pulse(t, 13, 17, 18, 22) - 0.53 * pulse(t, 20, 23, 24, 27) + 0.30 * pulse(t, 26, 29, 30, 34);
    const dy = Math.round(28 * press - 12 * bounce);

    // 1. Heavy black pedestal base
    for (let i = 0; i < base.length; i++) {
      if (base[i]) data[i] = base[i] === 2 ? BLACK : WHITE;
    }

    // 2. Compressing thick silver coil spring connecting base (y=108) to plate underside (y=56+dy)
    const topY = 58 + dy;
    const botY = 109;
    const span = Math.max(16, botY - topY);
    const coils = 3;
    // Draw back bars first
    for (let i = 0; i < coils; i++) {
      const yA = topY + (i + 0.5) * span / coils;
      const yB = topY + (i + 1.0) * span / coils;
      drawCoilSeg(cx + 30, yA, cx - 30, yB, 5.5, false);
    }
    // Draw bright front bars on top
    for (let i = 0; i < coils; i++) {
      const yA = topY + i * span / coils;
      const yB = topY + (i + 0.5) * span / coils;
      drawCoilSeg(cx - 30, yA, cx + 30, yB, 5.8, true);
    }

    // 3. Thick red bouncing plate
    const ox = Math.round(cx - plateW / 2);
    const oy = Math.round(26 + dy);
    for (let j = 0; j < plateH; j++) {
      const py = oy + j;
      if (py < 2 || py >= size - 2) continue;
      for (let i = 0; i < plateW; i++) {
        const v = plate[j * plateW + i];
        if (v) data[py * size + ox + i] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return springpad_mono;
},
function(){
const domino_mono = (() => {
  // ドミノ牌　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute crisp upright 3D domino tile (6 on top, 2 on bottom, thick right & bottom bevel side!)
  const w = 104, h = 132;
  const buf = new Uint8Array(w * h);
  const faceR = 6, fw = 68, fh = 114;
  const fx0 = 12, fy0 = 6;
  const fx1 = fx0 + fw, fy1 = fy0 + fh;
  const depthX = 16, depthY = 8;

  const pips = [
    [28, 24], [64, 24],
    [28, 39], [64, 39],
    [28, 54], [64, 54],
    [28, 82], [64, 104]
  ];

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const dx = Math.abs(x - cx) - (x1 - x0) / 2 + r;
    const dy = Math.abs(y - cy) - (y1 - y0) / 2 + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const b = bayer[y & 3][x & 3];
      const dFront = inRoundRect(x, y, fx0, fy0, fx1, fy1, faceR);
      const dBack = inRoundRect(x, y, fx0 + depthX, fy0 + depthY, fx1 + depthX, fy1 + depthY, faceR);

      // Front white ivory domino face
      if (dFront <= 0.2) {
        if (dFront > -2.8) { buf[idx] = 2; continue; }
        // Crisp center dividing groove line
        if (Math.abs(y - (fy0 + fh / 2)) <= 1.8 && x > fx0 + 6 && x < fx1 - 6) {
          buf[idx] = 2; continue;
        }
        // Dark recessed round pips with subtle white catch-light edge!
        let onPip = false;
        for (const [px, py] of pips) {
          const pd = Math.hypot(x - px, y - py);
          if (pd <= 6.8) {
            if (pd > 5.0 && y > py) buf[idx] = 1; // rim gleam inside bottom of pip!
            else if (pd > 4.6) buf[idx] = 2;
            else buf[idx] = (x - px < -1 && y - py < -1 && b < 7) ? 1 : 2;
            onPip = true;
            break;
          }
        }
        if (onPip) continue;
        // Clean snowy ivory face with delicate bottom-right corner bevel shade
        let d = 0.0;
        if (x > fx1 - 7 || y > fy1 - 6) d = 1.6;
        if (x < fx0 + 5 && y < fy0 + 36) d = 0.0;
        buf[idx] = b < d ? 2 : 1;
        continue;
      }

      // Thick 3D side extrusion (right side & bottom side)
      const inExtrude = (dBack <= 0.2) ||
        (x >= fx1 - 4 && x <= fx1 + depthX && y >= fy0 + depthY && y <= fy1 + depthY) ||
        (y >= fy1 - 4 && y <= fy1 + depthY && x >= fx0 + depthX && x <= fx1 + depthX) ||
        (x >= fx1 - 3 && x <= fx1 + depthX - 1 && y >= fy0 + 2 && y <= fy0 + depthY + 4 && (y - fy0) >= (x - fx1) * (depthY / depthX));
      if (!inExtrude) continue;
      // Avoid boxy empty gap at bottom-left corner
      if (x < fx0 + depthX - 1 && y > fy1 + (x - fx0) * (depthY / depthX) + 1) continue;
      // Avoid top-right triangle overhang
      if (x > fx1 && y < fy0 + (x - fx1) * (depthY / depthX) - 1) continue;

      const isOuter = dBack > -2.6 && (x > fx1 + depthX - 4 || y > fy1 + depthY - 4);
      if (isOuter || dBack > -2.6) { buf[idx] = 2; continue; }
      const isBottom = y > fy1;
      let d = isBottom ? 10.5 : 6.4;
      if (!isBottom && x < fx1 + 6) d = 2.6;
      if (!isBottom && Math.abs(y - (fy0 + fh / 2 + 4)) < 1.5) d = 14;
      buf[idx] = b < d ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 68;
    const lean = pulse(t, 4, 22, 28, 46) - 0.19 * pulse(t, 46, 50, 51, 56);
    const ang = 0.185 * lean;
    const c = Math.cos(ang), s = Math.sin(ang);

    // Rotate around bottom-right contact corner!
    const px = 98, py = 136; // world pivot
    const lpx = fx1 + depthX - 10, lpy = fy1 + depthY - 4; // local pivot

    for (let y = 6; y < size - 4; y++) {
      const dy = y - py;
      const row = y * size;
      for (let x = 16; x < size - 4; x++) {
        const dx = x - px;
        const i = Math.round(dx * c + dy * s + lpx);
        const j = Math.round(-dx * s + dy * c + lpy);
        if (i >= 0 && i < w && j >= 0 && j < h) {
          const v = buf[j * w + i];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return domino_mono;
},
function(){
const pokerchip_mono = (() => {
  // ポーカーチップ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, rx = 62, ry = 44, thick = 18;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const cy = Math.round(70 + Math.sin(a * 2) * 3.5);

    // 1. Thick extruded side wall (bottom half shifted down by thick)
    for (let y = cy; y <= cy + ry + thick + 2; y++) {
      for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const dx = (x - cx) / rx;
        if (Math.abs(dx) > 1.01) continue;
        const topEdge = cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        const botEdge = topEdge + thick;
        if (y < topEdge || y > botEdge) continue;
        const b = bayer[y & 3][x & 3];
        if (Math.abs(dx) > 0.96 || y > botEdge - 2.8) {
          data[y * size + x] = BLACK;
          continue;
        }
        // Rotating white/red edge stripes wrapping down the vertical chip rim!
        const theta = Math.acos(Math.max(-1, Math.min(1, dx))); // 0 right .. PI left
        const stripePhase = (((theta - a) / (Math.PI / 5)) % 2 + 2) % 2;
        const isWhite = stripePhase < 0.62;
        if (isWhite) {
          data[y * size + x] = b < (dx > 0.45 ? 3.0 : 0.2) ? BLACK : WHITE;
        } else {
          data[y * size + x] = b < (10.5 + dx * 2.5 + (y - topEdge) * 0.14) ? BLACK : WHITE;
        }
      }
    }

    // 2. Top circular face seen slightly from above with rotating white border stripes & recessed inner disc!
    for (let y = cy - ry - 2; y <= cy + ry + 2; y++) {
      const dy = (y - cy) / ry;
      for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const dx = (x - cx) / rx;
        const d = Math.hypot(dx, dy);
        if (d > 1.02) continue;
        const b = bayer[y & 3][x & 3];

        if (d > 0.94) { data[y * size + x] = BLACK; continue; }

        // Outer red ring with 10 evenly spaced rotating white wedge bands!
        if (d > 0.64) {
          const theta = Math.atan2(dy, dx);
          const sector = (((theta - a) / (Math.PI / 5)) % 2 + 2) % 2;
          const isWhite = sector < 0.62;
          if (Math.abs(sector - 0.62) < 0.06 || sector < 0.06 || sector > 1.94) {
            data[y * size + x] = BLACK;
          } else if (isWhite) {
            data[y * size + x] = b < (dy > 0.3 ? 1.8 : 0.0) ? BLACK : WHITE;
          } else {
            data[y * size + x] = b < (7.8 + dx * 2.6 + dy * 2.2) ? BLACK : WHITE;
          }
          continue;
        }

        // Recessed inner circle divider ridge!
        if (d > 0.59) { data[y * size + x] = BLACK; continue; }
        if (d > 0.53) { data[y * size + x] = dy < 0 ? BLACK : WHITE; continue; } // 3D recessed lip!

        // Recessed center red clay disc with crisp light sheen!
        let den = 7.4 + dx * 3.8 + dy * 2.8;
        if (Math.hypot(dx + 0.18, dy + 0.22) < 0.22) den = 1.6;
        if (Math.abs(d - 0.44) < 0.03) den += 2.5; // delicate decorative inner ring
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pokerchip_mono;
},
function(){
const shogipiece_mono = (() => {
  // 将棋の駒　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Crisp calligraphic 王 kanji strokes inside pentagon face
  function isKanjiOu(u, v) {
    if (v >= -14 && v <= -9 && u >= -11 && u <= 11) return true;
    if (v >= -2.2 && v <= 2.2 && u >= -9 && u <= 9.5) return true;
    if (v >= 9.5 && v <= 15 && u >= -14.5 && u <= 14.5) return true;
    if (u >= -2.8 && u <= 2.8 && v >= -11 && v <= 13) return true;
    return false;
  }

  // Precompute pentagon face sprite (92 x 92) -> ~80% occupancy with side thickness & slide
  const fw = 92, fh = 92;
  const facePts = [[46, 3], [80, 23], [88, 88], [4, 88], [12, 23]];
  const faceBuf = new Uint8Array(fw * fh);
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      const d = polyDist(x, y, facePts);
      if (d < -0.2) continue;
      if (d < 2.8) { faceBuf[y * fw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      if (isKanjiOu(x - 46, y - 52)) { faceBuf[y * fw + x] = 2; continue; }
      const grain = Math.sin(x * 0.44 + Math.sin(y * 0.06) * 2.0);
      let den = 1.6 + (x / fw) * 2.4 + (y / fh) * 1.4;
      if (grain > 0.72) den += 2.6;
      if (x < 30 && y < 52 && grain < 0.5) den = 0.0;
      faceBuf[y * fw + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const raise = pulse(t, 3, 14, 18, 23);
    const slide = pulse(t, 12, 21, 34, 53);
    const flick = pulse(t, 23, 25, 26, 30);
    const dy = -Math.round(9 * slide);

    const sideH = Math.round(20 * (1 + raise * 0.36));
    const faceSy = 1 - raise * 0.13 - flick * 0.025;
    const topY = Math.round(115 + dy - fh * faceSy);
    const faceBotY = Math.round(topY + fh * faceSy);
    const cx = 78;

    // 1. Thick sloped bottom wooden side showing thickness
    for (let y = faceBotY - 3; y <= faceBotY + sideH; y++) {
      const u = clamp((y - faceBotY) / Math.max(1, sideH), 0, 1);
      const hw = 42 - u * 1.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        if (Math.abs(x - cx) > hw - 2.6 || y >= faceBotY + sideH - 2.6 || y < faceBotY - 1) {
          data[y * size + x] = BLACK;
        } else {
          const b = bayer[y & 3][x & 3];
          let d = 6.2 + u * 5.2 + ((x - cx) / hw) * 2.8;
          if (Math.sin(x * 0.55) > 0.7) d += 2.2;
          data[y * size + x] = b < d ? BLACK : WHITE;
        }
      }
    }

    // 2. Pentagon wooden face with 王 character
    const drawH = Math.round(fh * faceSy);
    for (let j = 0; j < drawH; j++) {
      const py = topY + j;
      if (py < 2 || py >= size - 2) continue;
      const sy = Math.round(j * (fh - 1) / Math.max(1, drawH - 1));
      const rowOff = sy * fw;
      for (let i = 0; i < fw; i++) {
        const v = faceBuf[rowOff + i];
        if (v) data[py * size + (cx - 46 + i)] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shogipiece_mono;
},
function(){
const dart_mono = (() => {
  // ダーツの矢　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Dart oriented diagonally from bottom-left (26, 130) to top-right needle tip (134, 22)
  function renderDart(dx, dy, twist) {
    // Rotate coordinate into dart axis u (along dart toward tip), v (perpendicular)
    const ox = 78 + dx, oy = 78 + dy;
    const c = Math.SQRT1_2, s = Math.SQRT1_2; // 45 deg
    const wingOpen = 1.0 - 0.55 * Math.abs(Math.sin(twist));

    for (let y = 10; y < 146; y++) {
      for (let x = 10; x < 146; x++) {
        const rx = x - ox, ry = y - oy;
        const u = rx * c - ry * s;  // +u toward top-right tip
        const v = rx * s + ry * c;  // perpendicular
        const av = Math.abs(v);
        const b = bayer[y & 3][x & 3];

        // 1. Crossed red flights (tail feathers) u: -68..-16
        if (u >= -68 && u <= -14) {
          const fu = (u + 68) / 54;
          // Swept arrow wing profile peaking near u=-48
          const wingW = (fu < 0.35 ? 10 + fu * 52 : 28 - (fu - 0.35) * 44) * (0.45 + 0.55 * wingOpen);
          if (av <= wingW && av >= 2.2) {
            const isEdge = av > wingW - 2.6 || fu < 0.06 || fu > 0.94;
            if (isEdge) { data[y * size + x] = BLACK; continue; }
            // Top wing lighter bright highlight vs lower shaded wing!
            const isTop = v < 0;
            let den = isTop ? 5.2 + fu * 3.2 : 10.2 + (av / wingW) * 2.5;
            if (isTop && av > 6 && av < wingW - 6 && fu > 0.25 && fu < 0.65) den = 1.0; // crisp flight sheen stripe!
            // Diagonal wing fold creases
            if (Math.abs(av - wingW * 0.45) < 1.2) den = 13.5;
            data[y * size + x] = b < den ? BLACK : WHITE;
            continue;
          }
          // Thin central tail shaft running through flights
          if (av <= 4.2) {
            if (av > 2.4) data[y * size + x] = BLACK;
            else data[y * size + x] = v < 0 ? WHITE : (b < 8 ? BLACK : WHITE);
            continue;
          }
        }

        // 2. Thin dark shaft connecting flights to heavy silver barrel (u: -14..+6)
        if (u > -14 && u <= 6) {
          if (av <= 4.4) {
            if (av > 2.4) data[y * size + x] = BLACK;
            else data[y * size + x] = v < 0 ? WHITE : (b < 9 ? BLACK : WHITE);
            continue;
          }
        }

        // 3. Heavy grooved silver knurled dart barrel (u: +6..+44)
        if (u > 6 && u <= 44) {
          const bu = (u - 6) / 38;
          const bRad = 6.8 + Math.sin(bu * Math.PI) * 3.6;
          if (av <= bRad) {
            if (av > bRad - 2.3 || u < 8 || u > 42) {
              data[y * size + x] = BLACK;
              continue;
            }
            // Crisp metallic grip grooves wrapping across the barrel!
            const groove = ((Math.round(u) % 6) + 6) % 6;
            let d = 5.0 + (v / bRad) * 6.0;
            if (v < -bRad * 0.15) d = 0.2; // crisp steel specular streak!
            if (groove === 0 && bu > 0.15 && bu < 0.85) d = Math.max(d, 13.0);
            else if (groove === 1 && bu > 0.15 && bu < 0.85) d = Math.min(d, 1.4);
            data[y * size + x] = b < d ? BLACK : WHITE;
            continue;
          }
        }

        // 4. Slender tapering steel needle point (u: +44..+74)
        if (u > 44 && u <= 74) {
          const nu = (u - 44) / 30;
          const nRad = Math.max(1.1, 3.8 * (1 - nu));
          if (av <= nRad) {
            if (av > nRad - 1.4 || u > 72) data[y * size + x] = BLACK;
            else data[y * size + x] = v <= 0 ? WHITE : BLACK;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const throwDart = pulse(t, 9, 16, 23, 42);
    const d = Math.round(8 * throwDart);
    const turn = pulse(t, 2, 14, 18, 31);
    renderDart(d, -d, turn * 1.45);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dart_mono;
},
function(){
const poolball_mono = (() => {
  // ビリヤード球　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute base sphere sprite (116x116) for ultra-fast frames!
  const r = 56, bw = 116, bh = 116, bc = 58;
  const ball = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y++) {
    const dy = y - bc;
    for (let x = 0; x < bw; x++) {
      const dx = x - bc;
      const dist = Math.hypot(dx, dy);
      if (dist > r + 0.3) continue;
      if (dist > r - 3.0) { ball[y * bw + x] = 2; continue; }
      const nx = dx / r, ny = dy / r;
      const b = bayer[y & 3][x & 3];
      let d = 13.0 + nx * 2.5 + ny * 2.8;
      const sheen = Math.hypot(nx + 0.24, ny + 0.28);
      if (sheen < 0.58) d = 8.4 + sheen * 6.0;
      if (dist > r - 7.5 && nx > 0.15 && ny > 0.25) d = 3.2;
      if (dist > r - 5.5 && ny > 0.58) d = 5.5;
      ball[y * bw + x] = b < d ? 2 : 1;
    }
  }

  // Precompute crisp white "8" badge (52x52)
  const dw = 54, dh = 54, dc = 27;
  const disc = new Uint8Array(dw * dh);
  for (let y = 0; y < dh; y++) {
    const dy = y - dc;
    for (let x = 0; x < dw; x++) {
      const dx = x - dc;
      const d = Math.hypot(dx / 25, dy / 24);
      if (d > 1.02) continue;
      if (d > 0.90) { disc[y * dw + x] = 2; continue; }
      const topD = Math.hypot(dx / 8.2, (dy + 6.8) / 6.8);
      const topH = Math.hypot(dx / 3.5, (dy + 6.8) / 2.8);
      const botD = Math.hypot(dx / 9.6, (dy - 7.0) / 7.8);
      const botH = Math.hypot(dx / 4.2, (dy - 7.0) / 3.2);
      if ((topD <= 1.0 && topH >= 1.0) || (botD <= 1.0 && botH >= 1.0)) {
        disc[y * dw + x] = 2;
      } else {
        const dd = (dx > 9 || dy > 9) ? (d > 0.72 ? 3.5 : 1.0) : 0.0;
        disc[y * dw + x] = bayer[y & 3][x & 3] < dd ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const roll = pulse(t, 3, 28, 37, 65);
    const cx = Math.round(70 + 16 * roll);
    const cy = 78;
    const bx = cx - bc, by = cy - bc;

    for (let j = 0; j < bh; j++) {
      const row = (by + j) * size + bx;
      const srow = j * bw;
      for (let i = 0; i < bw; i++) {
        const v = ball[srow + i];
        if (v) data[row + i] = v === 2 ? BLACK : WHITE;
      }
    }

    // Draw moving rotated "8" badge clipped cleanly inside ball radius!
    const discX = Math.round(cx + 2 + roll * 14);
    const discY = Math.round(cy + 7);
    const ang = 0.42 * roll;
    const cA = Math.cos(ang), sA = Math.sin(ang);
    for (let j = -dc; j <= dc; j++) {
      const py = discY + j;
      const dyBall = py - cy;
      for (let i = -dc; i <= dc; i++) {
        const px = discX + i;
        const dxBall = px - cx;
        if (dxBall * dxBall + dyBall * dyBall > (r - 5) ** 2) continue;
        const si = Math.round(i * cA + j * sA + dc);
        const sj = Math.round(-i * sA + j * cA + dc);
        if (si >= 0 && si < dw && sj >= 0 && sj < dh) {
          const v = disc[sj * dw + si];
          if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Crisp separate fixed top-left specular gleam!
    const gx = cx - 23, gy = cy - 27;
    for (let j = -8; j <= 8; j++) for (let i = -11; i <= 11; i++) {
      const u = i * 0.8 + j * 0.6;
      const v = -i * 0.6 + j * 0.8;
      if ((u / 10.5) ** 2 + (v / 5.8) ** 2 <= 1) data[(gy + j) * size + (gx + i)] = WHITE;
    }
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      if (i * i + j * j <= 16) data[(cy - 10 + j) * size + (cx - 35 + i)] = WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poolball_mono;
}
]);
