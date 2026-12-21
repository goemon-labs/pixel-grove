window.pixelBatch("2281-mono",[
function(){
const paralysisstatus_mono = (() => {
  // 麻痺状態　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const mask = new Uint8Array(S * S); // 0=empty, 1=outer, 2=mid, 3=white core
  const buf = new Uint8Array(S * S);

  function drawZigBolt(pts, thick, bright) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(dist * 1.5));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u;
        const env = (i === 0 ? Math.min(1, u * 2.2) : 1) * (i === pts.length - 2 ? Math.min(1, (1 - u) * 2.2) : 1);
        const r = Math.max(1.8, thick * env);
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            const ix = Math.round(px + dx), iy = Math.round(py + dy);
            if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) continue;
            const val = d < r * (bright ? 0.65 : 0.45) ? 3 : (d < r * 0.80 ? 2 : 1);
            const idx = iy * S + ix;
            if (val > mask[idx]) mask[idx] = val;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    mask.fill(0);
    buf.fill(0);

    const j1 = [0, -4.5, 2.2, -2.2, 4.5, 0][t % 6];
    const j2 = [0, 4.5, -2.2, 2.2, -4.5, 0][(t + 2) % 6];
    const flash = (t % 9 < 3);

    const boltA = [
      [25 + j1, 30], [57 + j1, 48], [48 + j1, 64],
      [78, 78],
      [103 + j1, 94], [92 + j1, 112], [128 + j1, 128]
    ];
    const boltB = [
      [128 + j2, 28], [96 + j2, 50], [108 + j2, 64],
      [78, 78],
      [50 + j2, 94], [62 + j2, 110], [25 + j2, 128]
    ];

    drawZigBolt(boltA, 5.2, flash);
    drawZigBolt(boltB, 5.2, flash);

    // Intersection burst diamond
    const cR = flash ? 18.5 : 9.6;
    const ci = Math.ceil(cR);
    for (let dy = -ci; dy <= ci; dy++) {
      for (let dx = -ci; dx <= ci; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= cR) {
          const idx = (78 + dy) * S + (78 + dx);
          const val = man < cR * 0.65 ? 3 : 2;
          if (val > mask[idx]) mask[idx] = val;
        }
      }
    }
    if (flash) {
      for (let i = 1; i <= 21; i++) {
        const val = i < 14 ? 3 : 2;
        mask[78 * S + (78 + i)] = Math.max(mask[78 * S + (78 + i)], val);
        mask[78 * S + (78 - i)] = Math.max(mask[78 * S + (78 - i)], val);
        mask[(78 + i) * S + 78] = Math.max(mask[(78 + i) * S + 78], val);
        mask[(78 - i) * S + 78] = Math.max(mask[(78 - i) * S + 78], val);
        if (i < 11) {
          mask[77 * S + (78 + i)] = Math.max(mask[77 * S + (78 + i)], 2);
          mask[79 * S + (78 + i)] = Math.max(mask[79 * S + (78 + i)], 2);
          mask[77 * S + (78 - i)] = Math.max(mask[77 * S + (78 - i)], 2);
          mask[79 * S + (78 - i)] = Math.max(mask[79 * S + (78 - i)], 2);
          mask[(78 + i) * S + 77] = Math.max(mask[(78 + i) * S + 77], 2);
          mask[(78 + i) * S + 79] = Math.max(mask[(78 + i) * S + 79], 2);
          mask[(78 - i) * S + 77] = Math.max(mask[(78 - i) * S + 77], 2);
          mask[(78 - i) * S + 79] = Math.max(mask[(78 - i) * S + 79], 2);
        }
      }
    }

    // Render crisp 2.5px ink outline + beveled bolt core
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const idx = row + x;
        const m = mask[idx];
        if (m) {
          if (m === 3) buf[idx] = 1;
          else if (m === 2) buf[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
        } else if (
          mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
          mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
          mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paralysisstatus_mono;
},
function(){
const regenstatus_mono = (() => {
  // 継続回復　12fps・42コマ
  const S = 156;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  function drawHeart(cx, cy, scale, pulse) {
    const s = 33.2 * scale;
    for (let y = 26; y <= 134; y++) {
      const dy = (y - cy) / s;
      const row = y * S;
      for (let x = 22; x <= 134; x++) {
        const dx = (x - cx) / s;
        const inLeftLobe = Math.hypot(dx + 0.56, dy + 0.42) <= 0.62;
        const inRightLobe = Math.hypot(dx - 0.56, dy + 0.42) <= 0.62;
        let inBody = false;
        if (dy >= -0.35 && dy <= 1.05) {
          const u = (dy + 0.35) / 1.40;
          if (Math.abs(dx) <= 1.18 * Math.pow(Math.max(0, 1 - u), 0.78)) inBody = true;
        }
        if (!inLeftLobe && !inRightLobe && !inBody) continue;
        const idx = row + x;
        solid[idx] = 1;
        if (Math.hypot(dx + 0.68, dy + 0.52) <= 0.23) {
          buf[idx] = 1; // crisp white glossy specular pill
        } else if (Math.hypot(dx + 0.60, dy + 0.45) <= 0.37) {
          buf[idx] = bayer[y & 3][x & 3] < 1.2 ? 2 : 1;
        } else {
          let dens = 5.4;
          if (dx > 0.32 || dy > 0.50) dens = 10.6;
          else if (dx < -0.15 && dy < 0.25) dens = pulse > 0.55 ? 2.2 : 3.6;
          else if (pulse > 0.7 && Math.hypot(dx, dy) < 0.6) dens = 3.2;
          // Smooth radial engraving shadow bias
          dens += Math.max(0, (dx * 0.4 + dy * 0.55)) * 2.2;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function drawCross(cx, cy, arm, lit) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const thick = arm >= 6 ? 2 : 1;
    // Black halo first
    for (let dy = -arm - 2; dy <= arm + 2; dy++) {
      for (let dx = -arm - 2; dx <= arm + 2; dx++) {
        const hit = (Math.abs(dx) <= thick + 2 && Math.abs(dy) <= arm + 2) ||
                    (Math.abs(dy) <= thick + 2 && Math.abs(dx) <= arm + 2);
        if (hit && !(Math.abs(dx) === thick + 2 && Math.abs(dy) === arm + 2) &&
            !(Math.abs(dy) === thick + 2 && Math.abs(dx) === arm + 2)) {
          const px = ix + dx, py = iy + dy;
          if (px >= 5 && px < S - 5 && py >= 5 && py < S - 5) buf[py * S + px] = 2;
        }
      }
    }
    for (let dy = -arm; dy <= arm; dy++) {
      for (let dx = -arm; dx <= arm; dx++) {
        if (Math.abs(dx) <= thick || Math.abs(dy) <= thick) {
          const px = ix + dx, py = iy + dy;
          if (px >= 5 && px < S - 5 && py >= 5 && py < S - 5) {
            const inner = (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) || lit;
            buf[py * S + px] = inner ? 1 : (bayer[py & 3][px & 3] < 3.0 ? 2 : 1);
          }
        }
      }
    }
  }

  const crosses = [
    { ox: -46, y0: 110, rise: 78, off: 0.08, arm: 7 },
    { ox: 46,  y0: 106, rise: 78, off: 0.40, arm: 7 },
    { ox: 0,   y0: 48,  rise: 25, off: 0.70, arm: 7 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    buf.fill(0);

    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const scale = 0.94 + pulse * 0.08;
    drawHeart(77.5, 84.0, scale, pulse);

    // Crisp 2.6px outline around heart
    for (let y = 20; y < S - 16; y++) {
      const row = y * S;
      for (let x = 16; x < S - 16; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    for (const cr of crosses) {
      const u = (t / N + cr.off) % 1;
      const mx = 77.5 + cr.ox + Math.sin(u * TAU) * 2.8;
      const my = cr.y0 - u * cr.rise;
      if (my < 16 || my > 136) continue;
      drawCross(mx, my, u > 0.85 ? 5 : cr.arm, u < 0.65);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return regenstatus_mono;
},
function(){
const criticon_mono = (() => {
  // クリティカル印　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const solid = new Uint8Array(S * S);
  const innerMask = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function makeStarPts(cx, cy, outerR, innerR, rot) {
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    innerMask.fill(0);
    buf.fill(0);

    const cx = 77.5, cy = 77.5;
    const pop = Math.pow(Math.max(0, Math.sin(phase)), 1.5);
    const scale = 0.88 + pop * 0.14;
    const rot = Math.sin(phase) * 0.12;

    // 1. Outer chunky 8-point crimson-shaded star
    const outerPts = makeStarPts(cx, cy, 56.0 * scale, 28.0 * scale, rot);
    for (let y = 14; y <= 142; y++) {
      const row = y * S;
      for (let x = 14; x <= 142; x++) {
        if (!insidePoly(x, y, outerPts)) continue;
        const idx = row + x;
        solid[idx] = 1;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - rot;
        const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
        let dens = wedge % 2 === 0 ? 7.2 : 10.6;
        if (dx + dy > 18) dens += 2.6;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp outer 2.5px ink border
    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      for (let x = 10; x < S - 10; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // 2. Inner faceted bright gold star offset by PI/8
    const innerPts = makeStarPts(cx, cy, 40.0 * scale, 18.8 * scale, rot + Math.PI / 8);
    for (let y = 24; y <= 132; y++) {
      const row = y * S;
      for (let x = 24; x <= 132; x++) {
        if (insidePoly(x, y, innerPts)) innerMask[row + x] = 1;
      }
    }
    for (let y = 22; y <= 134; y++) {
      const row = y * S;
      for (let x = 22; x <= 134; x++) {
        const idx = row + x;
        if (innerMask[idx]) {
          const dx = x - cx, dy = y - cy;
          const relA = Math.atan2(dy, dx) - (rot + Math.PI / 8);
          const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
          let dens = wedge % 2 === 0 ? 1.2 : 4.2;
          if (dx + dy > 14) dens += 2.2;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (
          innerMask[idx - 1] || innerMask[idx + 1] || innerMask[idx - S] || innerMask[idx + S] ||
          innerMask[idx - 2] || innerMask[idx + 2] || innerMask[idx - S * 2] || innerMask[idx + S * 2]
        ) {
          buf[idx] = 2;
        }
      }
    }

    // 3. Sharp white flash diamond center
    const cR = 10.5 + pop * 6.8;
    const ci = Math.ceil(cR);
    for (let dy = -ci; dy <= ci; dy++) {
      for (let dx = -ci; dx <= ci; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= cR) {
          buf[Math.round(cy + dy) * S + Math.round(cx + dx)] = 1;
        }
      }
    }

    // 4. Four corner sparks popping outward
    if (pop > 0.15) {
      const spD = 47.0 + pop * 13.0;
      const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [sx, sy] of dirs) {
        const px = Math.round(cx + sx * spD * 0.85);
        const py = Math.round(cy + sy * spD * 0.85);
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const ad = Math.abs(dx) + Math.abs(dy);
            const ix = px + dx, iy = py + dy;
            if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
            if (ad <= 3) buf[iy * S + ix] = 1;
            else if (ad <= 5 && buf[iy * S + ix] === 0) buf[iy * S + ix] = 2;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return criticon_mono;
},
function(){
const comboicon_mono = (() => {
  // コンボ連鎖印　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function drawRightChevron(tipX, cy, halfH, thick, glow, tier) {
    mask.fill(0);
    for (let dy = -halfH; dy <= halfH; dy++) {
      const xRight = tipX - Math.abs(dy) * 0.78;
      const xLeft = xRight - thick;
      const iy = Math.round(cy + dy);
      if (iy < 12 || iy >= S - 12) continue;
      for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
        if (x >= 8 && x < S - 8) mask[iy * S + x] = 1;
      }
    }
    // Crisp 2.6px black outline & internal separation seam
    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const idx = row + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
            mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
            mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }
    const baseDens = tier === 0 ? 9.5 : (tier === 1 ? 6.2 : 3.2);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 8; x < S - 8; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        const dy = y - cy;
        const topBevel = dy < -2 && !mask[idx - S * 2];
        const botShade = dy > 3 && !mask[idx + S * 2];
        const frontEdge = !mask[idx + 2];
        const backEdge = !mask[idx - 2];
        let dens = baseDens;
        if (glow > 0.55) {
          dens = (frontEdge || topBevel || Math.abs(dy) < halfH * 0.58) ? 0 : 1.5;
        } else if (glow > 0.2) {
          dens = Math.max(0.5, baseDens - 3.6);
        } else {
          if (botShade || backEdge) dens = Math.min(13.2, baseDens + 3.4);
          else if (topBevel || frontEdge) dens = Math.max(0.5, baseDens - 2.8);
        }
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const punch = Math.pow(Math.max(0, Math.sin(phase - 1.1)), 2) * 6.8;
    const shift = Math.round(punch);

    const g0 = Math.max(0, Math.sin(phase + 0.5));
    const g1 = Math.max(0, Math.sin(phase - 0.55));
    const g2 = Math.max(0, Math.sin(phase - 1.6));

    drawRightChevron(64 + shift, 77.5, 43, 19.5, g0, 0);
    drawRightChevron(96 + shift, 77.5, 43, 19.5, g1, 1);
    drawRightChevron(128 + shift, 77.5, 43, 19.5, g2, 2);

    // Crisp speed ticks trailing left during punch
    if (punch > 2.6) {
      for (let k = -1; k <= 1; k++) {
        const ty = 77 + k * 21;
        for (let dx = 0; dx < 8; dx++) {
          buf[ty * S + 14 + dx] = 1;
          buf[(ty - 1) * S + 14 + dx] = 2;
          buf[(ty + 1) * S + 14 + dx] = 2;
        }
        buf[ty * S + 13] = 2;
        buf[ty * S + 22] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return comboicon_mono;
},
function(){
const gachasummon_mono = (() => {
  // ガチャ召喚　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function addOutline(src, dst, thick) {
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const idx = row + x;
        if (src[idx]) continue;
        if (src[idx - 1] || src[idx + 1] || src[idx - S] || src[idx + S] ||
            (thick >= 2 && (src[idx - 2] || src[idx + 2] || src[idx - S * 2] || src[idx + S * 2] ||
            src[idx - S - 1] || src[idx - S + 1] || src[idx + S - 1] || src[idx + S + 1]))) {
          dst[idx] = 2;
        }
      }
    }
  }

  function drawStar(cx, cy, outerR, innerR, rot) {
    mask.fill(0);
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rMax = Math.ceil(outerR + 3);
    const y0 = Math.max(5, Math.floor(cy - rMax));
    const y1 = Math.min(S - 6, Math.ceil(cy + rMax));
    const x0 = Math.max(5, Math.floor(cx - rMax));
    const x1 = Math.min(S - 6, Math.ceil(cx + rMax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (insidePoly(x, y, pts)) mask[y * S + x] = 1;
      }
    }
    addOutline(mask, buf, 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < outerR * 0.38) buf[idx] = 1;
        else if (dx + dy < 0) buf[idx] = bayer[y & 3][x & 3] < 1.5 ? 2 : 1;
        else if (dy > outerR * 0.25) buf[idx] = bayer[y & 3][x & 3] < 7.2 ? 2 : 1;
        else buf[idx] = bayer[y & 3][x & 3] < 4.0 ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.36) % 1;
    buf.fill(0);

    const cx = 77.5;
    const baseCy = 93.0;
    const R = 36.8;

    let open = 0;
    if (u >= 0.14 && u < 0.80) {
      open = Math.sin(((u - 0.14) / 0.66) * Math.PI);
    }

    const gap = Math.round(open * 15.0);
    const botCy = baseCy + Math.round(gap * 0.55) - 2;
    const topCy = baseCy - gap - 7 - Math.round(open * 5.8);
    const tcx = cx - Math.round(open * 13.8);

    // 1. Prismatic vertical light beam shooting up through capsule split
    if (open > 0.10) {
      mask.fill(0);
      const beamTop = Math.max(12, Math.round(baseCy - 36 - open * 42));
      const beamBot = Math.round(botCy + 2);
      for (let y = beamTop; y <= beamBot; y++) {
        const bu = (beamBot - y) / Math.max(1, beamBot - beamTop);
        const hw = 15.0 + bu * 20.5 * open;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const ix = Math.round(cx + dx);
          if (ix < 8 || ix >= S - 8) continue;
          const idx = y * S + ix;
          mask[idx] = 1;
          const band = (Math.floor((dx + hw) / 7.8) + Math.floor(t / 3)) % 4;
          const bDens = [8.2, 2.5, 5.2, 1.0][band];
          if (Math.abs(dx) < hw * 0.28) buf[idx] = 1;
          else buf[idx] = bayer[y & 3][ix & 3] < bDens ? 2 : 1;
        }
      }
      addOutline(mask, buf, 2);
    }

    // 2. Lower silver-white dome with gold rim band
    mask.fill(0);
    const rI = Math.ceil(R);
    for (let dy = 0; dy <= rI; dy++) {
      const py = Math.round(botCy + dy);
      if (py >= S - 6) continue;
      for (let dx = -rI; dx <= rI; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const px = Math.round(cx + dx);
        const idx = py * S + px;
        mask[idx] = 1;
        const lit = -(dx * 0.5 + dy * 0.6) / R;
        if (dy < 7.0) {
          // Gold rim band
          const dens = dx < -10 ? 1.8 : (dx > 12 ? 9.8 : 5.0);
          buf[idx] = dy > 5.5 ? 2 : (bayer[py & 3][px & 3] < dens ? 2 : 1);
        } else if (lit > 0.22) {
          buf[idx] = 1;
        } else if (lit < -0.25 || d > R - 4.2) {
          buf[idx] = bayer[py & 3][px & 3] < 7.8 ? 2 : 1;
        } else {
          buf[idx] = bayer[py & 3][px & 3] < 2.2 ? 2 : 1;
        }
      }
    }
    addOutline(mask, buf, 2);

    // 3. Upper royal-violet dome tilted up-left with glossy highlight & embossed star mark
    mask.fill(0);
    for (let dy = -rI; dy <= 0; dy++) {
      const py = Math.round(topCy + dy);
      if (py < 6) continue;
      for (let dx = -rI; dx <= rI; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const px = Math.round(tcx + dx);
        if (px < 6 || px >= S - 6) continue;
        const idx = py * S + px;
        mask[idx] = 1;
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        if (dy > -7.0) {
          const dens = dx < -10 ? 1.8 : (dx > 12 ? 9.8 : 5.0);
          buf[idx] = dy < -5.5 ? 2 : (bayer[py & 3][px & 3] < dens ? 2 : 1);
        } else if (Math.abs(dx) + Math.abs(dy + 21) <= 5.5) {
          buf[idx] = 1; // small embossed star emblem on lid
        } else if (Math.hypot(dx + 16, dy + 19) < 4.8) {
          buf[idx] = 1; // specular sheen
        } else if (lit > 0.32) {
          buf[idx] = bayer[py & 3][px & 3] < 6.4 ? 2 : 1;
        } else if (lit < -0.28 || d > R - 3.6) {
          buf[idx] = bayer[py & 3][px & 3] < 13.0 ? 2 : 1;
        } else {
          buf[idx] = bayer[py & 3][px & 3] < 10.2 ? 2 : 1;
        }
      }
    }
    addOutline(mask, buf, 2);

    // 4. Emerging golden star leaping up-right (or center lock button when closed)
    if (open > 0.12) {
      drawStar(cx + open * 17.5, baseCy - 18 - open * 31.0, 12.5 + open * 7.8, (12.5 + open * 7.8) * 0.48, open * 0.30);
    } else {
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx, dy);
          const idx = Math.round(baseCy - 2 + dy) * S + Math.round(cx + dx);
          if (d <= 10.0 && d > 7.4) buf[idx] = 2;
          else if (d <= 7.4) buf[idx] = d < 3.8 ? 1 : (bayer[(Math.round(baseCy + dy)) & 3][(Math.round(cx + dx)) & 3] < 3.2 ? 2 : 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gachasummon_mono;
},
function(){
const achievementcup_mono = (() => {
  // 実績トロフィー　12fps・42コマ
  const S = 156;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const wreath = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const cupMask = new Uint8Array(S * S);

  function drawLeaf(dst, cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      for (let s = -hw - 1.8; s <= hw + 1.8; s += 0.6) {
        const px = Math.round(cx + ca * i + nx * s);
        const py = Math.round(cy + sa * i + ny * s);
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const idx = py * S + px;
        if (Math.abs(s) > hw) {
          if (dst[idx] === 0) dst[idx] = 2;
        } else {
          let dens = 6.4;
          if (Math.abs(s) < 0.7 && u > 0.12 && u < 0.88) dens = 12.0; // leaf midrib vein
          else if (s < -hw * 0.25) dens = 2.4;
          else if (s > hw * 0.35 || u < 0.2) dens = 10.6;
          dst[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  // Precompute static symmetrical engraved laurel wreath
  const cx = 77.5;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const ang = side > 0 ? Math.PI * 0.34 - u * 1.38 : Math.PI * 0.66 + u * 1.38;
      const bx = cx + Math.cos(ang) * 46.0;
      const by = 79.0 + Math.sin(ang) * 42.5;
      drawLeaf(wreath, bx, by, ang + side * 0.45, 14.5, 5.2);
      drawLeaf(wreath, bx, by, ang - side * 0.72, 12.6, 4.6);
      wreath[Math.round(by) * S + Math.round(bx)] = 2;
    }
  }

  function sparkle(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let i = -arm; i <= arm; i++) {
      if (buf[(iy - 2) * S + ix + i] === 0) buf[(iy - 2) * S + ix + i] = 2;
      if (buf[(iy + 2) * S + ix + i] === 0) buf[(iy + 2) * S + ix + i] = 2;
      if (buf[(iy + i) * S + ix - 2] === 0) buf[(iy + i) * S + ix - 2] = 2;
      if (buf[(iy + i) * S + ix + 2] === 0) buf[(iy + i) * S + ix + 2] = 2;
    }
    for (let i = -arm; i <= arm; i++) {
      buf[iy * S + ix + i] = 1;
      buf[(iy + i) * S + ix] = 1;
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) buf[(iy + dy) * S + ix + dx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.set(wreath);
    cupMask.fill(0);

    const lift = Math.round(Math.max(0, Math.sin(phase)) * -6.8);
    const flash = Math.pow(Math.max(0, Math.sin(phase)), 3);
    const cy = 65 + lift;

    // 1. Curved side handles
    for (const side of [-1, 1]) {
      for (let a = -1.2; a <= 1.2; a += 0.05) {
        const hx = cx + side * (24.0 + Math.cos(a) * 8.8);
        const hy = cy - 7 + Math.sin(a) * 12.0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const ix = Math.round(hx + ox), iy = Math.round(hy + oy);
            if (Math.hypot(ox, oy) <= 2.3) {
              cupMask[iy * S + ix] = 1;
              const dens = (side < 0 && ox <= 0) ? 2.2 : (ox * side > 0 ? 10.2 : 5.2);
              buf[iy * S + ix] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
            }
          }
        }
      }
    }

    // 2. Sculpted goblet bowl
    for (let dy = -25; dy <= 16; dy++) {
      const u = (dy + 25) / 41;
      const hw = 25.8 * (1 - Math.pow(u, 2.2) * 0.48);
      const py = cy + dy;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = Math.round(cx + dx);
        const nx = dx / Math.max(1, hw);
        const idx = py * S + px;
        cupMask[idx] = 1;
        let dens = 4.5;
        if (dy < -19) dens = nx < 0.2 ? 0.5 : 5.5;
        else if (nx > 0.35 || dy > 11) dens = 10.2;
        else if (nx < -0.25) dens = 1.2;
        if (flash > 0.55 && nx < 0.32) dens = 0;
        else if (flash > 0.25 && nx < -0.1) dens = 0;
        buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Engraved star emblem on cup belly with crisp dark rim
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const adx = Math.abs(dx), ady = Math.abs(dy);
        if ((adx <= 2 && ady <= 7) || (ady <= 2 && adx <= 7) || (adx + ady <= 4)) {
          buf[(cy - 4 + dy) * S + Math.round(cx + dx)] = 2;
        }
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const adx = Math.abs(dx), ady = Math.abs(dy);
        if ((adx <= 1 && ady <= 6) || (ady <= 1 && adx <= 6) || (adx + ady <= 3)) {
          buf[(cy - 4 + dy) * S + Math.round(cx + dx)] = 1;
        }
      }
    }

    // Stem & stepped pedestal base
    for (let dy = 17; dy <= 32; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const px = Math.round(cx + dx), py = cy + dy;
        cupMask[py * S + px] = 1;
        const dens = dx < -1 ? 1.5 : (dx > 2 ? 10.2 : 5.5);
        buf[py * S + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
    for (let dy = 33; dy <= 43; dy++) {
      const hw = dy < 38 ? 14 : 19;
      for (let dx = -hw; dx <= hw; dx++) {
        const px = Math.round(cx + dx), py = cy + dy;
        cupMask[py * S + px] = 1;
        const dens = dy < 36 ? 1.2 : (dx > hw - 6 || dy >= 41 ? 10.8 : 5.8);
        buf[py * S + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Crisp 2.4px black outline hugging trophy cup over wreath
    for (let y = 20; y < S - 20; y++) {
      const row = y * S;
      for (let x = 25; x < S - 25; x++) {
        const idx = row + x;
        if (cupMask[idx]) continue;
        if (cupMask[idx - 1] || cupMask[idx + 1] || cupMask[idx - S] || cupMask[idx + S] ||
            cupMask[idx - 2] || cupMask[idx + 2] || cupMask[idx - S * 2] || cupMask[idx + S * 2] ||
            cupMask[idx - S - 1] || cupMask[idx - S + 1] || cupMask[idx + S - 1] || cupMask[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // Left & right laurel sparkles
    if (Math.pow(Math.max(0, Math.sin(phase + 0.8)), 3) > 0.25) sparkle(28, 55, 6);
    if (Math.pow(Math.max(0, Math.sin(phase - 1.4)), 3) > 0.25) sparkle(127, 67, 6);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return achievementcup_mono;
},
function(){
const skilltree_mono = (() => {
  // スキルツリー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function drawLine(x0, y0, x1, y1, pulseU) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const isPulse = pulseU >= 0 && Math.abs(u - pulseU) < 0.14;
      const r = isPulse ? 5.6 : 4.6;
      const ri = Math.ceil(r + 2.2);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r + 2.0) continue;
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (dist > r) {
            if (buf[idx] === 0) buf[idx] = 2;
          } else {
            let dens;
            if (isPulse && dist < 3.4) dens = 0;
            else if (dy < -0.8 || dx < -0.8) dens = 1.8;
            else if (dist > 3.1) dens = 9.5;
            else dens = 5.2;
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          }
        }
      }
    }
  }

  function drawNode(cx, cy, R, litGlow) {
    const ri = Math.ceil(R + 2.8);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R + 2.5) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
        const idx = iy * S + ix;
        if (d > R) { buf[idx] = 2; continue; }
        const lit = -(dx * 0.5 + dy * 0.65) / R;
        if (d > R - 4.8) {
          const dens = lit > 0.15 ? 1.5 : (lit < -0.35 ? 10.5 : 5.4);
          buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        } else if (d > R - 6.2) {
          buf[idx] = 2;
        } else {
          if (Math.hypot(dx + R * 0.28, dy + R * 0.30) < R * 0.24) {
            buf[idx] = 1; // crisp glass specular highlight
          } else if (litGlow > 0.5) {
            buf[idx] = d < R * 0.48 ? 1 : (bayer[iy & 3][ix & 3] < 2.2 ? 2 : 1);
          } else if (litGlow > 0.15) {
            buf[idx] = d < R * 0.35 ? 1 : (bayer[iy & 3][ix & 3] < (lit > 0.2 ? 3.5 : 6.8) ? 2 : 1);
          } else {
            const dens = lit > 0.22 ? 4.2 : (lit < -0.28 ? 11.8 : 8.0);
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          }
        }
      }
    }
  }

  const root = [77.5, 113.0];
  const tops = [
    [35.5, 50.5],
    [77.5, 36.5],
    [119.5, 50.5],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0);

    const pulses = [-1, -1, -1];
    const glows = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const dt = (t - i * 14 + N) % N;
      if (dt < 12) pulses[i] = dt / 12;
      if (dt >= 9 && dt < 22) glows[i] = Math.sin(((dt - 9) / 13) * Math.PI);
    }

    for (let i = 0; i < 3; i++) {
      drawLine(root[0], root[1], tops[i][0], tops[i][1], pulses[i]);
    }
    drawNode(root[0], root[1], 19.8, t < 6 ? 0.6 : 0.25);
    for (let i = 0; i < 3; i++) {
      drawNode(tops[i][0], tops[i][1], 17.0, glows[i]);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skilltree_mono;
},
function(){
const upgradehammer_mono = (() => {
  // 強化ハンマー　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  function addOutline(src, dst) {
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const idx = row + x;
        if (src[idx]) continue;
        if (src[idx - 1] || src[idx + 1] || src[idx - S] || src[idx + S] ||
            src[idx - 2] || src[idx + 2] || src[idx - S * 2] || src[idx + S * 2] ||
            src[idx - S - 1] || src[idx - S + 1] || src[idx + S - 1] || src[idx + S + 1]) {
          dst[idx] = 2;
        }
      }
    }
  }

  function drawStarSpark(cx, cy, arm) {
    if (arm < 2.2) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const ai = Math.round(arm);
    // Bold crisp ink halo around 4-point diamond star
    for (let dy = -ai - 2; dy <= ai + 2; dy++) {
      for (let dx = -ai - 2; dx <= ai + 2; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax <= ai + 2 && ay <= 3 && ax + ay <= ai + 3) || (ay <= ai + 2 && ax <= 3 && ax + ay <= ai + 3) || (ax + ay <= 5)) {
          buf[py * S + px] = 2;
        }
      }
    }
    for (let dy = -ai; dy <= ai; dy++) {
      for (let dx = -ai; dx <= ai; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax <= ai && ay <= 1) || (ay <= ai && ax <= 1) || (ax + ay <= 3)) {
          buf[py * S + px] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.50) % 1;
    buf.fill(0);
    mask.fill(0);

    // 1. Floating elliptical upgrade ring near bottom-right
    const rcx = 92.0, rcy = 115.0;
    const hitPulse = (u >= 0.44 && u < 0.74) ? Math.sin(((u - 0.44) / 0.30) * Math.PI) : 0;
    const rx = 36.8 + hitPulse * 8.6;
    const ry = 12.4 + hitPulse * 1.8;
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * TAU;
      const px = rcx + Math.cos(a) * rx;
      const py = rcy + Math.sin(a) * ry;
      const front = Math.sin(a) >= 0;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.4) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > 2.6) {
            if (buf[idx] === 0) buf[idx] = 2;
          } else {
            const dens = hitPulse > 0.35 ? 0 : (front ? 3.5 : 8.5);
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          }
        }
      }
    }

    // 2. Swinging steel & gold forge hammer
    const pivX = 34.5, pivY = 108.0;
    let ang;
    if (u < 0.34) {
      ang = -0.82 - Math.sin((u / 0.34) * Math.PI * 0.5) * 0.34;
    } else if (u < 0.48) {
      const p = (u - 0.34) / 0.14;
      ang = -1.16 + p * p * 0.90;
    } else {
      const p = (u - 0.48) / 0.52;
      ang = -0.26 - Math.sin(p * Math.PI * 0.5) * 0.56;
    }

    // Wooden handle
    for (let lx = -4; lx <= 76; lx += 0.8) {
      for (let ly = -6.0; ly <= 6.0; ly += 0.8) {
        const [rxp, ryp] = rotPt(lx, ly, ang);
        const ix = Math.round(pivX + rxp), iy = Math.round(pivY + ryp);
        if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) continue;
        const idx = iy * S + ix;
        mask[idx] = 1;
        let dens = ly < 0 ? 7.8 : 12.2;
        if (lx < 7 || lx > 66) dens = ly < 0 ? 2.2 : 6.2; // golden pommel & head collar
        buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
      }
    }
    // Chunky faceted steel & gold forge hammer head
    for (let lx = 50; lx <= 85; lx += 0.8) {
      for (let ly = -32; ly <= 32; ly += 0.8) {
        if (Math.abs(ly) > 28 && (lx < 54 || lx > 81)) continue;
        const [rxp, ryp] = rotPt(lx, ly, ang);
        const ix = Math.round(pivX + rxp), iy = Math.round(pivY + ryp);
        if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) continue;
        const idx = iy * S + ix;
        mask[idx] = 1;
        let dens = 5.8;
        if (Math.abs(ly) > 23.5) dens = lx < 62 ? 1.4 : (lx > 74 ? 9.5 : 4.2); // golden strike faces
        else if (Math.abs(ly) < 7.8) dens = lx < 62 ? 1.5 : 5.0; // golden center strap
        else if (lx < 60) dens = 2.0; // bright upper steel facet
        else if (lx > 75) dens = 10.6; // shaded steel underside
        buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
      }
    }
    addOutline(mask, buf);

    // 3. Three popping star sparks flying above ring
    if (u >= 0.45 && u < 0.86) {
      const su = (u - 0.45) / 0.41;
      const sx0 = 96, sy0 = 103;
      drawStarSpark(sx0 - 36 * su - 7, sy0 - 50 * su - 9, 9.2 * (1 - su * 0.42));
      drawStarSpark(sx0 + 25 * su + 9, sy0 - 54 * su - 13, 9.6 * (1 - su * 0.42));
      drawStarSpark(sx0 + 36 * su + 11, sy0 - 16 * su - 5, 7.2 * (1 - su * 0.45));
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return upgradehammer_mono;
},
function(){
const reroll_mono = (() => {
  // 引き直しボタン　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const ext = new Uint8Array(S * S);

  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  function addOutline(src, dst) {
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const idx = row + x;
        if (src[idx]) continue;
        if (src[idx - 1] || src[idx + 1] || src[idx - S] || src[idx + S] ||
            src[idx - 2] || src[idx + 2] || src[idx - S * 2] || src[idx + S * 2] ||
            src[idx - S - 1] || src[idx - S + 1] || src[idx + S - 1] || src[idx + S + 1]) {
          dst[idx] = 2;
        }
      }
    }
  }

  function drawCurvedArrow(cx, cy, R, aStart, aLen) {
    mask.fill(0);
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const a = aStart + (i / steps) * aLen;
      for (let dr = -5.0; dr <= 5.0; dr += 0.8) {
        const ix = Math.round(cx + Math.cos(a) * (R + dr));
        const iy = Math.round(cy + Math.sin(a) * (R + dr));
        if (ix >= 6 && ix < S - 6 && iy >= 6 && iy < S - 6) {
          const idx = iy * S + ix;
          mask[idx] = 1;
          const dens = dr < -1.8 ? 2.2 : (dr > 2.2 ? 10.6 : 6.2);
          buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }
    const aTip = aStart + aLen;
    const tx = -Math.sin(aTip), ty = Math.cos(aTip);
    const nx = Math.cos(aTip), ny = Math.sin(aTip);
    const hx = cx + nx * R, hy = cy + ny * R;
    for (let f = -3.5; f <= 15.0; f += 0.8) {
      const hw = 12.4 * Math.max(0, 1 - (f + 3.5) / 18.5);
      for (let s = -hw; s <= hw; s += 0.8) {
        const ix = Math.round(hx + tx * f + nx * s);
        const iy = Math.round(hy + ty * f + ny * s);
        if (ix >= 6 && ix < S - 6 && iy >= 6 && iy < S - 6) {
          const idx = iy * S + ix;
          mask[idx] = 1;
          const dens = s < -2.2 ? 2.0 : (s > 4.5 ? 10.8 : 6.0);
          buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }
    addOutline(mask, buf);
  }

  const pipSets = {
    1: [[0, 0]],
    3: [[-12.0, -12.0], [0, 0], [12.0, 12.0]],
    4: [[-12.0, -12.0], [12.0, -12.0], [-12.0, 12.0], [12.0, 12.0]],
    5: [[-12.0, -12.0], [12.0, -12.0], [0, 0], [-12.0, 12.0], [12.0, 12.0]],
  };

  function drawDie(cx, cy, ang, topFace) {
    mask.fill(0);
    ext.fill(0);
    const hs = 26.2;
    const rad = 6.8;
    for (let dy = -38; dy <= 38; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        const [lx, ly] = rotPt(dx, dy, -ang);
        const qx = Math.abs(lx) - (hs - rad);
        const qy = Math.abs(ly) - (hs - rad);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
        if (sd <= 0) {
          const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
          if (ix >= 6 && ix < S - 6 && iy >= 6 && iy < S - 6) {
            mask[iy * S + ix] = 1;
            if (iy + 4 < S - 6) ext[(iy + 4) * S + ix] = 1;
            if (iy + 3 < S - 6) ext[(iy + 3) * S + ix] = 1;
            if (iy + 2 < S - 6) ext[(iy + 2) * S + ix] = 1;
            if (iy + 1 < S - 6) ext[(iy + 1) * S + ix] = 1;
          }
        }
      }
    }
    // Combine outline of top + extruded thickness base
    for (let y = 32; y < S - 32; y++) {
      const row = y * S;
      for (let x = 32; x < S - 32; x++) {
        const idx = row + x;
        if (mask[idx] || ext[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
            mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
            ext[idx - 1] || ext[idx + 1] || ext[idx - S] || ext[idx + S] ||
            ext[idx - 2] || ext[idx + 2] || ext[idx - S * 2] || ext[idx + S * 2]) {
          buf[idx] = 2;
        }
      }
    }
    for (let y = 34; y < S - 34; y++) {
      const row = y * S;
      for (let x = 34; x < S - 34; x++) {
        const idx = row + x;
        if (ext[idx] && !mask[idx]) buf[idx] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
        if (!mask[idx]) continue;
        const [lx, ly] = rotPt(x - cx, y - cy, -ang);
        let dens = 0;
        if (lx > hs - 5.5 || ly > hs - 5.5) dens = 5.4;
        else if (lx > hs - 9.0 || ly > hs - 9.0) dens = 2.0;
        else if (lx + ly > 22) dens = 1.6;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    const pips = pipSets[topFace];
    const pr = topFace === 1 ? 7.8 : 4.8;
    const pi = Math.ceil(pr + 1);
    for (const [px, py] of pips) {
      const [rx, ry] = rotPt(px, py, ang);
      for (let dy = -pi; dy <= pi; dy++) {
        for (let dx = -pi; dx <= pi; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= pr) {
            const ix = Math.round(cx + rx + dx), iy = Math.round(cy + ry + dy);
            // Large center 1-pip gets crisp ring highlight for iconic red-dot read
            if (topFace === 1 && d < pr - 2.0) buf[iy * S + ix] = bayer[iy & 3][ix & 3] < 8.5 ? 2 : 1;
            else buf[iy * S + ix] = 2;
          }
        }
      }
    }
  }

  const faces = [5, 1, 4, 3];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const cx = 77.5, cy = 76.0;
    drawCurvedArrow(cx, cy + 1.0, 52.0, phase - Math.PI * 0.85, 2.05);
    drawCurvedArrow(cx, cy + 1.0, 52.0, phase + Math.PI * 0.15, 2.05);

    const half = Math.floor(t / 24);
    const localU = (t % 24) / 24;
    const spin = localU < 0.55 ? Math.sin((localU / 0.55) * Math.PI * 0.5) * (Math.PI * 0.5) : 0;
    drawDie(cx, cy, spin, faces[(half * 2 + (localU >= 0.55 ? 1 : 0)) % faces.length]);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reroll_mono;
},
function(){
const battletimer_mono = (() => {
  // 制限タイマー　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 77.5, cy = 81.5, R = 56.0;
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const dialDist = new Float32Array(S * S);
  const dialFrac = new Float32Array(S * S);

  // Crown stem & push button on top
  for (let y = 13; y <= 26; y++) {
    const isCap = y < 20;
    const hw = isCap ? 15 : 8;
    for (let dx = -hw - 2; dx <= hw + 2; dx++) {
      const px = Math.round(cx + dx);
      if (Math.abs(dx) > hw || y < 15) base[y * S + px] = 2;
      else base[y * S + px] = bayer[y & 3][px & 3] < (dx < 0 ? 3.2 : 10.5) ? 2 : 1;
    }
  }

  for (let y = 21; y <= S - 12; y++) {
    const row = y * S;
    for (let x = 16; x <= S - 17; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 2.6) continue;
      const idx = row + x;
      if (d > R) { base[idx] = 2; continue; }
      const lit = -(dx * 0.52 + dy * 0.7) / R;
      if (d > R - 11.8) {
        const dens = (d > R - 4.4 && lit > 0.3) ? 1.5 : (lit > 0.1 ? 5.2 : (lit < -0.35 ? 12.6 : 8.8));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > R - 14.6) {
        base[idx] = 2;
      } else {
        dialDist[idx] = d;
        dialFrac[idx] = ((Math.atan2(dy, dx) + Math.PI / 2 + TAU) % TAU) / TAU;
        base[idx] = bayer[y & 3][x & 3] < 13.8 ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    buf.set(base);

    const remain = Math.max(0.08, 1.0 - u);
    const handAng = -Math.PI / 2 + u * TAU;
    const urgent = remain < 0.30 && (t % 4 < 2);

    // Remaining countdown sector arc (distinct bright/mid engraved slice)
    for (let y = 36; y <= 126; y++) {
      const row = y * S;
      for (let x = 32; x <= 123; x++) {
        const idx = row + x;
        const d = dialDist[idx];
        if (!d || d <= 7.0) continue;
        const frac = dialFrac[idx];
        if (frac >= u) {
          if (Math.abs(frac - u) < 0.014 || frac > 0.986) buf[idx] = 2;
          else if (urgent) buf[idx] = d > R - 21.5 ? 1 : (bayer[y & 3][x & 3] < 3.0 ? 2 : 1);
          else buf[idx] = d > R - 21.5 ? (bayer[y & 3][x & 3] < 2.2 ? 2 : 1) : (bayer[y & 3][x & 3] < (y > 92 ? 7.8 : 5.2) ? 2 : 1);
        }
      }
    }

    // 4 subtle cardinal tick marks (no numbers!)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      for (let r = R - 21.2; r <= R - 16.0; r += 0.8) {
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const px = Math.round(cx + Math.cos(a) * r + ox);
            const py = Math.round(cy + Math.sin(a) * r + oy);
            buf[py * S + px] = (ox === 0 && oy === 0) ? 1 : 2;
          }
        }
      }
    }

    // Crisp white pointer hand & center pin
    const ca = Math.cos(handAng), sa = Math.sin(handAng);
    const nx = -sa, ny = ca;
    for (let r = -4.5; r <= R - 18.8; r += 0.8) {
      const hw = r > R - 26.5 ? 2.2 : 3.2;
      for (let s = -hw - 1.8; s <= hw + 1.8; s += 0.6) {
        const px = Math.round(cx + ca * r + nx * s);
        const py = Math.round(cy + sa * r + ny * s);
        buf[py * S + px] = Math.abs(s) > hw ? 2 : 1;
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 7.2) buf[Math.round(cy + dy) * S + Math.round(cx + dx)] = d > 5.4 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return battletimer_mono;
}
]);
