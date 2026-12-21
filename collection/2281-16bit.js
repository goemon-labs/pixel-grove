window.pixelBatch("2281-16bit",[
function(){
const paralysisstatus_16bit = (() => {
  // 麻痺状態　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 34, 10],      // 1: K crisp dark bronze outline
    [176, 108, 16],    // 2: deep amber edge
    [238, 182, 26],    // 3: rich golden bolt
    [255, 232, 68],    // 4: vivid electric yellow
    [255, 255, 236],   // 5: dazzling white center flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function drawZigBolt(pts, thick, bright) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(dist * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u;
        // Taper sharply at start & end tips
        const env = (i === 0 ? Math.min(1, u * 2.2) : 1) * (i === pts.length - 2 ? Math.min(1, (1 - u) * 2.2) : 1);
        const r = Math.max(0.8, thick * env);
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            let c = 3;
            if (d < r * 0.48) c = bright ? 5 : 4;
            else if (d < r * 0.80) c = 4;
            else c = 2;
            setPx(px + dx, py + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Quick left-right jitter simulating electric paralysis shock
    const j1 = [0, -2, 1, -1, 2, 0][t % 6];
    const j2 = [0, 2, -1, 1, -2, 0][(t + 2) % 6];
    const flash = (t % 9 < 3);

    // Bolt A: sharp diagonal zigzag from top-left to bottom-right
    const boltA = [
      [11 + j1, 13],
      [25 + j1, 21],
      [21 + j1, 28],
      [34, 34],
      [45 + j1, 41],
      [40 + j1, 49],
      [56 + j1, 56],
    ];
    // Bolt B: sharp diagonal zigzag from top-right to bottom-left
    const boltB = [
      [56 + j2, 12],
      [42 + j2, 22],
      [47 + j2, 28],
      [34, 34],
      [22 + j2, 41],
      [27 + j2, 48],
      [11 + j2, 56],
    ];

    drawZigBolt(boltA, 2.75, flash);
    drawZigBolt(boltB, 2.75, flash);

    // Sharp white intersection burst flashing repeatedly
    const cR = flash ? 8.2 : 4.2;
    for (let dy = -Math.ceil(cR); dy <= Math.ceil(cR); dy++) {
      for (let dx = -Math.ceil(cR); dx <= Math.ceil(cR); dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= cR) {
          setPx(34 + dx, 34 + dy, man < cR * 0.6 ? 5 : 4);
        }
      }
    }
    if (flash) {
      // Tiny spark spikes radiating off intersection
      for (let i = 1; i <= 9; i++) {
        setPx(34 + i, 34, i < 6 ? 5 : 4);
        setPx(34 - i, 34, i < 6 ? 5 : 4);
        setPx(34, 34 + i, i < 6 ? 5 : 4);
        setPx(34, 34 - i, i < 6 ? 5 : 4);
      }
    }

    // Crisp 1px dark bronze outline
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
    return canvas;
  };
})();
return paralysisstatus_16bit;
},
function(){
const regenstatus_16bit = (() => {
  // 継続回復　12fps・42コマ
  const S = 68;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 42, 24],      // 1: K crisp dark forest outline
    [22, 102, 48],     // 2: heart deep emerald shadow
    [44, 168, 78],     // 3: heart vivid soft green
    [104, 224, 118],   // 4: heart bright pale green
    [186, 250, 182],   // 5: heart luminous mint highlight
    [255, 255, 255],   // 6: pure white glossy glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawHeart(cx, cy, scale, pulse) {
    // Classic plump round-lobed 16bit RPG heart
    const s = 14.5 * scale;
    for (let y = 12; y <= 58; y++) {
      for (let x = 10; x <= 58; x++) {
        // Explicit classic twin-circle upper lobes + smooth tapered bottom triangle
        const dx = (x - cx) / s;
        const dy = (y - cy) / s;
        const inLeftLobe = Math.hypot(dx + 0.56, dy + 0.42) <= 0.62;
        const inRightLobe = Math.hypot(dx - 0.56, dy + 0.42) <= 0.62;
        // Curved bottom body connecting lobes smoothly down to plump point at dy=1.05
        let inBody = false;
        if (dy >= -0.35 && dy <= 1.05) {
          const u = (dy + 0.35) / 1.40;
          const hw = 1.18 * Math.pow(Math.max(0, 1 - u), 0.78);
          if (Math.abs(dx) <= hw) inBody = true;
        }
        if (!inLeftLobe && !inRightLobe && !inBody) continue;
        // Plump 3D bevel shading
        let c = 3;
        if (dx > 0.35 || dy > 0.52) c = 2;
        else if (dx < -0.15 && dy < 0.25) c = pulse > 0.55 ? 5 : 4;
        else if (pulse > 0.7 && Math.hypot(dx, dy) < 0.6) c = 4;
        // Glossy curved pill glint on upper-left lobe
        if (Math.hypot(dx + 0.68, dy + 0.52) <= 0.24) c = 6;
        else if (Math.hypot(dx + 0.62, dy + 0.46) <= 0.36) c = 5;
        setPx(x, y, c);
      }
    }
  }

  function drawCross(cx, cy, arm, lit) {
    const cMain = lit ? 5 : 4;
    setPx(cx, cy, lit ? 6 : 5);
    for (let i = 1; i <= arm; i++) {
      const col = i === arm ? 3 : cMain;
      setPx(cx + i, cy, col);
      setPx(cx - i, cy, col);
      setPx(cx, cy + i, col);
      setPx(cx, cy - i, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const scale = 0.94 + pulse * 0.08;
    drawHeart(33.5, 36.5, scale, pulse);

    // 3 green plus crosses floating cheerfully upward
    const crosses = [
      { ox: -20, y0: 48, rise: 34, off: 0.08, arm: 3 },
      { ox: 20,  y0: 46, rise: 34, off: 0.40, arm: 3 },
      { ox: 0,   y0: 21, rise: 11, off: 0.70, arm: 3 },
    ];
    for (const cr of crosses) {
      const u = (t / N + cr.off) % 1;
      const mx = 33.5 + cr.ox + Math.sin(u * TAU) * 1.2;
      const my = cr.y0 - u * cr.rise;
      if (my < 7 || my > 60) continue;
      drawCross(mx, my, u > 0.85 ? 2 : cr.arm, u < 0.65);
    }

    // Crisp 1px dark forest outline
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
    return canvas;
  };
})();
return regenstatus_16bit;
},
function(){
const criticon_16bit = (() => {
  // クリティカル印　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 10, 14],      // 1: K crisp dark crimson-black outline
    // Deep crimson back starburst layer
    [138, 16, 26],     // 2: crimson shadow
    [212, 34, 34],     // 3: rich crimson star body
    [248, 86, 56],     // 4: lit scarlet facet
    // Faceted golden inner 8-point emblem star
    [186, 118, 20],    // 5: gold shadow bevel
    [246, 188, 36],    // 6: bright rich gold
    [255, 236, 114],   // 7: pale lemon facet
    [255, 255, 245],   // 8: dazzling pure white core glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function insidePoly(px, py, pts) {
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
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    // Punchy swell + subtle twist
    const pop = Math.pow(Math.max(0, Math.sin(phase)), 1.5);
    const scale = 0.88 + pop * 0.14;
    const rot = Math.sin(phase) * 0.12;

    // 1. Crimson outer chunky 8-point star badge
    const outerPts = makeStarPts(cx, cy, 24.5 * scale, 12.2 * scale, rot);
    for (let y = 7; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!insidePoly(x, y, outerPts)) continue;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - rot;
        const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
        let c = wedge % 2 === 0 ? 4 : 3;
        if (dx + dy > 8) c = wedge % 2 === 0 ? 3 : 2;
        setPx(x, y, c);
      }
    }

    // 2. Faceted golden inner 8-point star offset by PI/8 or aligned crisply
    const innerPts = makeStarPts(cx, cy, 17.5 * scale, 8.2 * scale, rot + Math.PI / 8);
    // Internal dark border separating gold from crimson
    for (let y = 12; y <= 55; y++) {
      for (let x = 12; x <= 55; x++) {
        if (insidePoly(x, y, innerPts)) continue;
        if (insidePoly(x - 1, y, innerPts) || insidePoly(x + 1, y, innerPts) ||
            insidePoly(x, y - 1, innerPts) || insidePoly(x, y + 1, innerPts)) {
          setPx(x, y, 1);
        }
      }
    }
    for (let y = 12; y <= 55; y++) {
      for (let x = 12; x <= 55; x++) {
        if (!insidePoly(x, y, innerPts)) continue;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - (rot + Math.PI / 8);
        const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
        let c = wedge % 2 === 0 ? 7 : 6;
        if (dx + dy > 6) c = wedge % 2 === 0 ? 6 : 5;
        setPx(x, y, c);
      }
    }

    // 3. Sharp white flash core
    const cR = 4.5 + pop * 3.0;
    for (let dy = -Math.ceil(cR); dy <= Math.ceil(cR); dy++) {
      for (let dx = -Math.ceil(cR); dx <= Math.ceil(cR); dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= cR) setPx(cx + dx, cy + dy, 8);
      }
    }

    // 4. Tiny corner diamond sparks popping outward on the four corners
    if (pop > 0.15) {
      const spD = 20.5 + pop * 6.0;
      const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [sx, sy] of dirs) {
        const px = cx + sx * spD * 0.85;
        const py = cy + sy * spD * 0.85;
        setPx(px, py, 8);
        setPx(px - sx, py, 6);
        setPx(px + sx, py, 6);
        setPx(px, py - sy, 6);
        setPx(px, py + sy, 4);
      }
    }

    // Crisp 1px deep crimson-black outline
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
    return canvas;
  };
})();
return criticon_16bit;
},
function(){
const comboicon_16bit = (() => {
  // コンボ連鎖印　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 16, 12],      // 1: K crisp deep burnt-brown outline
    [156, 48, 18],     // 2: chevron deep burnt orange shadow
    [224, 92, 24],     // 3: bold fiery orange
    [252, 168, 38],    // 4: vivid amber-gold
    [255, 224, 84],    // 5: bright golden chevron
    [255, 255, 232],   // 6: pure white lit flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawRightChevron(tipX, cy, halfH, thick, glow, tier) {
    // Bold beveled right-pointing chevron arrow '>'
    const mask = new Uint8Array(S * S);
    for (let dy = -halfH; dy <= halfH; dy++) {
      const xRight = tipX - Math.abs(dy) * 0.78;
      const xLeft = xRight - thick;
      for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
        const ix = Math.round(x), iy = Math.round(cy + dy);
        if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) mask[iy * S + ix] = 1;
      }
    }
    // Internal dark separation line against overlapped chevron behind it
    for (let y = 8; y < S - 8; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
          if (grid[idx] !== 0) grid[idx] = 1;
        }
      }
    }
    for (let y = 8; y < S - 8; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const dy = y - cy;
        const topBevel = dy < -1 && !mask[idx - S];
        const botShade = dy > 2 && !mask[idx + S];
        const backEdge = !mask[idx - 1];
        const frontEdge = !mask[idx + 1];
        let c = tier === 0 ? 3 : (tier === 1 ? 4 : 5);
        if (glow > 0.55) {
          c = (frontEdge || topBevel || Math.abs(dy) < halfH * 0.55) ? 6 : 5;
        } else if (glow > 0.2) {
          c = Math.min(6, c + 1);
        } else {
          if (botShade || backEdge) c = Math.max(2, c - 1);
          else if (topBevel || frontEdge) c = Math.min(5, c + 1);
        }
        grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Subtle whole-group forward punch bounce to the right
    const punch = Math.pow(Math.max(0, Math.sin(phase - 1.1)), 2) * 3.0;
    const baseShift = Math.round(punch);

    // Sequential left -> center -> right white lighting wave
    const g0 = Math.max(0, Math.sin(phase + 0.5));
    const g1 = Math.max(0, Math.sin(phase - 0.55));
    const g2 = Math.max(0, Math.sin(phase - 1.6));

    // Three overlapping right-pointing sharp chevrons: orange -> amber -> bright gold
    drawRightChevron(28 + baseShift, 33.5, 19, 8.5, g0, 0);
    drawRightChevron(42 + baseShift, 33.5, 19, 8.5, g1, 1);
    drawRightChevron(56 + baseShift, 33.5, 19, 8.5, g2, 2);

    // Tiny speed trail ticks when punching forward
    if (punch > 1.2) {
      for (let k = -1; k <= 1; k++) {
        setPx(7, 33 + k * 9, 5);
        setPx(8, 33 + k * 9, 4);
      }
    }

    // Crisp 1px deep burnt-brown outline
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
    return canvas;
  };
})();
return comboicon_16bit;
},
function(){
const gachasummon_16bit = (() => {
  // ガチャ召喚　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 18, 42],      // 1: K crisp dark indigo-brown outline
    // Gold trim band & button & emerging star
    [138, 78, 16],     // 2: gold shadow
    [224, 164, 30],    // 3: rich gold mid
    [255, 224, 78],    // 4: bright gold bevel
    [255, 255, 234],   // 5: pure white specular glint
    // Upper capsule hemisphere
    [42, 28, 108],     // 6: top dark indigo
    [76, 52, 168],     // 7: top royal violet
    [122, 92, 222],    // 8: top glossy sheen
    // Lower capsule hemisphere
    [142, 152, 178],   // 9: lower silver shadow
    [206, 214, 232],   // 10: lower off-white
    [244, 248, 255],   // 11: lower bright rim
    // Rainbow burst beam stripes
    [248, 76, 98],     // 12: rainbow pink-red
    [255, 198, 56],    // 13: rainbow gold
    [78, 228, 132],    // 14: rainbow mint green
    [68, 184, 255],    // 15: rainbow azure blue
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function insidePoly(px, py, pts) {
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

  function drawStar(cx, cy, outerR, innerR, rot) {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rMax = Math.ceil(outerR + 2);
    for (let dy = -rMax; dy <= rMax; dy++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        if (insidePoly(cx + dx, cy + dy, pts)) continue;
        if (insidePoly(cx + dx - 1, cy + dy, pts) || insidePoly(cx + dx + 1, cy + dy, pts) ||
            insidePoly(cx + dx, cy + dy - 1, pts) || insidePoly(cx + dx, cy + dy + 1, pts)) {
          setPx(cx + dx, cy + dy, 1);
        }
      }
    }
    for (let dy = -rMax; dy <= rMax; dy++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        if (!insidePoly(cx + dx, cy + dy, pts)) continue;
        const d = Math.hypot(dx, dy);
        let c = 3;
        if (d < outerR * 0.35) c = 5;
        else if (dx + dy < 0) c = 4;
        else if (dy > outerR * 0.25) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 shows orb cleanly split open, lid tilted aside above left, rainbow beam shooting & star popping clearly!
    const u = ((t / N) + 0.36) % 1;
    grid.fill(0);

    const cx = 33.5;
    const baseCy = 40.5;
    const R = 16.0;

    let open = 0;
    if (u >= 0.14 && u < 0.80) {
      const p = (u - 0.14) / 0.66;
      open = Math.sin(p * Math.PI);
    }

    const gap = Math.round(open * 6.5);
    const botCy = baseCy + Math.round(gap * 0.55) - 1;
    const topCy = baseCy - gap - 3 - Math.round(open * 2.5);
    const tcx = cx - Math.round(open * 6.0);

    // 1. Back rainbow beam pillar shooting straight up through center split
    if (open > 0.10) {
      const beamTop = Math.round(baseCy - 16 - open * 19);
      const beamBot = botCy + 1;
      for (let y = beamTop; y <= beamBot; y++) {
        const bu = (beamBot - y) / Math.max(1, beamBot - beamTop);
        const hw = 6.5 + bu * 9.0 * open;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const band = (Math.floor((dx + hw) / 3.4) + Math.floor(t / 3)) % 4;
          let c = 12 + band;
          if (Math.abs(dx) < hw * 0.26) c = 5;
          setPx(cx + dx, y, c);
        }
      }
    }

    // 2. Lower silver-white hemisphere with sculpted gold rim
    for (let dy = 0; dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.6) / R;
        let c = 10;
        if (dy < 3.0) c = dx < -4 ? 4 : (dx > 5 ? 2 : 3);
        else if (lit > 0.22) c = 11;
        else if (lit < -0.25 || d > R - 1.8) c = 9;
        setPx(cx + dx, botCy + dy, c);
      }
    }

    // 3. Upper royal-violet hemisphere popping up-left so both lid and rising star are fully readable
    for (let dy = -Math.ceil(R); dy <= 0; dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        let c = 7;
        if (dy > -3.0) c = dx < -4 ? 4 : (dx > 5 ? 2 : 3);
        else if (lit > 0.32) c = 8;
        else if (lit < -0.3 || d > R - 1.6) c = 6;
        if (Math.abs(dx) + Math.abs(dy + 9) <= 2) c = 4;
        setPx(tcx + dx, topCy + dy, c);
      }
    }
    setPx(tcx - 7, topCy - 8, 5);
    setPx(tcx - 6, topCy - 8, 5);
    setPx(tcx - 7, topCy - 7, 5);

    // 4. Emerging golden star leaping out right side of rainbow pillar (clear separation from lid!)
    if (open > 0.12) {
      const sx = cx + open * 7.5;
      const sy = baseCy - 8 - open * 13.5;
      const sR = 5.4 + open * 3.4;
      drawStar(sx, sy, sR, sR * 0.48, open * 0.30);
    } else {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.2 && d > 3.2) setPx(cx + dx, baseCy + dy - 1, 1);
          else if (d <= 3.2) setPx(cx + dx, baseCy + dy - 1, d < 1.6 ? 5 : 4);
        }
      }
    }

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
    return canvas;
  };
})();
return gachasummon_16bit;
},
function(){
const achievementcup_16bit = (() => {
  // 実績トロフィー　12fps・42コマ
  const S = 68;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 22, 16],      // 1: K crisp dark bronze-olive outline
    // Golden trophy cup
    [136, 76, 14],     // 2: cup deep bronze shadow
    [206, 140, 26],    // 3: cup antique gold
    [248, 202, 54],    // 4: cup rich bright gold
    [255, 240, 142],   // 5: cup lemon highlight
    [255, 255, 240],   // 6: pure white flash glint
    // Green laurel wreath
    [20, 78, 36],      // 7: leaf deep forest shadow
    [42, 146, 62],     // 8: leaf emerald mid
    [108, 212, 92],    // 9: leaf sunlit highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      for (let s = -hw; s <= hw; s += 0.5) {
        const px = cx + ca * i + nx * s;
        const py = cy + sa * i + ny * s;
        let c = 8;
        if (s < -hw * 0.25) c = 9;
        else if (s > hw * 0.35 || u < 0.2) c = 7;
        setPx(px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;

    // 1. Curved green laurel wreath framing left and right sides
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const u = k / 4; // bottom to top
        const ang = side > 0
          ? Math.PI * 0.34 - u * 1.38
          : Math.PI * 0.66 + u * 1.38;
        const bx = cx + Math.cos(ang) * 20.0;
        const by = 34.5 + Math.sin(ang) * 18.5;
        // Branch stem dot
        setPx(bx, by, 7);
        // Outward and inward paired laurel leaves
        const outAng = ang + side * 0.45;
        const inAng = ang - side * 0.72;
        drawLeaf(bx, by, outAng, 6.2, 2.3);
        drawLeaf(bx, by, inAng, 5.4, 2.0);
      }
    }

    // 2. Small golden trophy cup gently lifting & flashing white
    const lift = Math.round(Math.max(0, Math.sin(phase)) * -3.0);
    const flash = Math.pow(Math.max(0, Math.sin(phase)), 3);
    const cy = 28 + lift;

    // Side handles
    for (let side of [-1, 1]) {
      for (let a = -1.2; a <= 1.2; a += 0.1) {
        const hx = cx + side * (10.5 + Math.cos(a) * 3.8);
        const hy = cy - 3 + Math.sin(a) * 5.2;
        setPx(hx, hy, side < 0 ? 4 : 3);
        setPx(hx + side * 0.8, hy, 2);
      }
    }

    // Cup bowl (tapered wide goblet)
    for (let dy = -11; dy <= 7; dy++) {
      const u = (dy + 11) / 18;
      const hw = 11.2 * (1 - Math.pow(u, 2.2) * 0.48);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 4;
        if (dy < -8.5) c = nx < 0.2 ? 5 : 3; // top rim bevel
        else if (nx > 0.35 || dy > 5) c = 2;
        else if (nx < -0.25) c = 5;
        else c = 4;
        if (flash > 0.55 && nx < 0.3) c = 6;
        else if (flash > 0.25 && nx < -0.1) c = 6;
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Engraved crisp star mark on cup belly
    setPx(cx, cy - 3, 6);
    setPx(cx, cy - 1, 6);
    setPx(cx, cy - 2, 6);
    setPx(cx - 2, cy - 2, 5);
    setPx(cx - 1, cy - 2, 6);
    setPx(cx + 1, cy - 2, 6);
    setPx(cx + 2, cy - 2, 5);
    setPx(cx - 1, cy, 5);
    setPx(cx + 1, cy, 5);

    // Stem & sculpted stepped pedestal base
    for (let dy = 8; dy <= 14; dy++) {
      for (let dx = -2; dx <= 2; dx++) setPx(cx + dx, cy + dy, dx < 0 ? 5 : (dx > 1 ? 2 : 3));
    }
    for (let dy = 15; dy <= 19; dy++) {
      const hw = dy < 17 ? 6 : 8;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, cy + dy, dy === 15 ? 5 : (dx > hw - 3 || dy === 19 ? 2 : 3));
      }
    }

    // 3. Tiny golden sparkles twinkling on left & right laurel leaves
    const gL = Math.pow(Math.max(0, Math.sin(phase + 0.8)), 3);
    const gR = Math.pow(Math.max(0, Math.sin(phase - 1.4)), 3);
    if (gL > 0.25) {
      setPx(12, 24, 6);
      setPx(11, 24, 5); setPx(13, 24, 5);
      setPx(12, 23, 5); setPx(12, 25, 5);
    }
    if (gR > 0.25) {
      setPx(55, 29, 6);
      setPx(54, 29, 5); setPx(56, 29, 5);
      setPx(55, 28, 5); setPx(55, 30, 5);
    }

    // Crisp 1px dark bronze-olive outline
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
    return canvas;
  };
})();
return achievementcup_16bit;
},
function(){
const skilltree_16bit = (() => {
  // スキルツリー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 20, 38],      // 1: K crisp dark indigo outline
    // Golden branching skill lines
    [142, 84, 18],     // 2: line deep bronze edge
    [226, 166, 36],    // 3: line rich gold
    [255, 224, 88],    // 4: line bright lit gold
    // Round skill orb nodes (blue glass with white highlight)
    [22, 58, 134],     // 5: orb deep cobalt shadow
    [38, 114, 218],    // 6: orb mid azure
    [98, 188, 255],    // 7: orb bright sky lit
    [255, 255, 255],   // 8: dazzling white pulse / spark
    // Unlit/dim slate orb rim for contrast when glowing sequentially
    [118, 132, 164],   // 9: silver bezel rim
    [214, 224, 244],   // 10: bright bezel rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, pulseU) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const isPulse = pulseU >= 0 && Math.abs(u - pulseU) < 0.14;
      const r = isPulse ? 2.4 : 2.0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r) continue;
          let c = 3;
          if (isPulse && dist < 1.5) c = 8;
          else if (dy < -0.3 || dx < -0.3) c = 4;
          else if (dist > 1.35) c = 2;
          setPx(x + dx, y + dy, c);
        }
      }
    }
  }

  function drawNode(cx, cy, R, litGlow) {
    const ri = Math.ceil(R + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.65) / R;
        let c = 6;
        if (d > R - 2.1) {
          c = lit > 0.15 ? 4 : (lit < -0.35 ? 2 : 3); // golden sculpted socket
        } else {
          if (litGlow > 0.5) {
            c = d < R * 0.48 ? 8 : 7;
          } else if (litGlow > 0.15) {
            c = d < R * 0.35 ? 8 : (lit > 0.2 ? 7 : 6);
          } else {
            if (lit > 0.22) c = 7;
            else if (lit < -0.28) c = 5;
            else c = 6;
          }
          if (Math.hypot(dx + R * 0.3, dy + R * 0.32) < R * 0.25) c = 8;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  const root = [33.5, 49.0];
  const tops = [
    [15.5, 22.0],
    [33.5, 16.0],
    [51.5, 22.0],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Three branches light sequentially left -> center -> right
    const pulses = [-1, -1, -1];
    const glows = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const start = i * 14;
      const dt = (t - start + N) % N;
      if (dt < 12) pulses[i] = dt / 12;
      if (dt >= 9 && dt < 22) glows[i] = Math.sin(((dt - 9) / 13) * Math.PI);
    }

    // 1. Golden branching skill lines
    for (let i = 0; i < 3; i++) {
      drawLine(root[0], root[1], tops[i][0], tops[i][1], pulses[i]);
    }

    // 2. Nodes: bottom root blue orb + 3 top orbs lighting sequentially
    drawNode(root[0], root[1], 8.6, t < 6 ? 0.6 : 0.25);
    for (let i = 0; i < 3; i++) {
      drawNode(tops[i][0], tops[i][1], 7.4, glows[i]);
    }

    // Crisp 1px dark indigo outline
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
    return canvas;
  };
})();
return skilltree_16bit;
},
function(){
const upgradehammer_16bit = (() => {
  // 強化ハンマー　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 22, 34],      // 1: K crisp dark charcoal outline
    // Steel hammer head
    [88, 98, 122],     // 2: steel shadow
    [146, 158, 186],   // 3: steel mid
    [212, 222, 240],   // 4: steel bright bevel
    // Gold trim bands & pommel & sparks
    [152, 92, 16],     // 5: gold shadow
    [232, 174, 34],    // 6: rich gold
    [255, 228, 88],    // 7: bright gold bevel
    [255, 255, 236],   // 8: crisp white spark core
    // Wooden handle
    [98, 52, 26],      // 9: wood shadow
    [158, 88, 42],     // 10: wood mid brown
    // Blue floating upgrade ring underneath
    [34, 88, 188],     // 11: ring cobalt shadow
    [88, 178, 252],    // 12: ring bright sky cyan
    [194, 244, 255],   // 13: ring ice glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  function drawStarSpark(cx, cy, arm) {
    if (arm < 1) return;
    setPx(cx, cy, 8);
    const aInt = Math.round(arm);
    for (let i = 1; i <= aInt; i++) {
      const col = i === 1 ? 8 : (i < aInt ? 7 : 6);
      setPx(cx + i, cy, col);
      setPx(cx - i, cy, col);
      setPx(cx, cy + i, col);
      setPx(cx, cy - i, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 shows energetic diagonal strike hitting the blue ring with 3 popping golden sparks!
    const u = ((t / N) + 0.50) % 1;
    grid.fill(0);

    // 1. Small blue floating upgrade ring near bottom-right
    const rcx = 40.0, rcy = 50.0;
    const hitPulse = (u >= 0.44 && u < 0.74) ? Math.sin(((u - 0.44) / 0.30) * Math.PI) : 0;
    const rx = 16.0 + hitPulse * 3.8;
    const ry = 5.4 + hitPulse * 0.8;
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const px = rcx + Math.cos(a) * rx;
      const py = rcy + Math.sin(a) * ry;
      const front = Math.sin(a) >= 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > 1) continue;
          setPx(px + dx, py + dy, hitPulse > 0.35 ? 13 : (front ? 12 : 11));
        }
      }
    }

    // 2. Right-facing steel & gold forge hammer held dynamically upward-diagonal
    const pivX = 15.0, pivY = 47.0;
    let ang;
    if (u < 0.34) {
      // Wind-up raised high diagonally
      ang = -0.82 - Math.sin((u / 0.34) * Math.PI * 0.5) * 0.34;
    } else if (u < 0.48) {
      // Crisp downward swing
      const p = (u - 0.34) / 0.14;
      ang = -1.16 + p * p * 0.90;
    } else {
      // Smooth rebound to proud raised angle
      const p = (u - 0.48) / 0.52;
      ang = -0.26 - Math.sin(p * Math.PI * 0.5) * 0.56;
    }

    // Wooden handle with golden pommel and head socket
    for (let lx = -2; lx <= 33; lx += 0.5) {
      for (let ly = -2.6; ly <= 2.6; ly += 0.5) {
        const [rxp, ryp] = rotPt(lx, ly, ang);
        let c = ly < 0 ? 10 : 9;
        if (lx < 3 || lx > 29) c = ly < 0 ? 7 : 6;
        setPx(pivX + rxp, pivY + ryp, c);
      }
    }

    // Big chunky steel & gold forge hammer head
    for (let lx = 22; lx <= 37; lx += 0.5) {
      for (let ly = -14; ly <= 14; ly += 0.5) {
        if (Math.abs(ly) > 12.2 && (lx < 23.8 || lx > 35.2)) continue;
        const [rxp, ryp] = rotPt(lx, ly, ang);
        let c = 3;
        if (Math.abs(ly) > 10.2) {
          c = lx < 27 ? 7 : (lx > 32 ? 5 : 6); // heavy golden faces
        } else if (Math.abs(ly) < 3.4) {
          c = lx < 27 ? 7 : 6; // golden center strap
        } else if (lx < 26.2) {
          c = 4; // bright upper steel facet
        } else if (lx > 32.8) {
          c = 2; // shaded steel underside
        }
        setPx(pivX + rxp, pivY + ryp, c);
      }
    }

    // 3. Three crisp golden star sparks flying outward above the strike ring
    if (u >= 0.45 && u < 0.86) {
      const su = (u - 0.45) / 0.41;
      const sx0 = 42, sy0 = 45;
      const sparks = [
        { dx: -16 * su - 3, dy: -22 * su - 4, arm: 4.0 * (1 - su * 0.42) },
        { dx: 11 * su + 4,  dy: -24 * su - 6, arm: 4.2 * (1 - su * 0.42) },
        { dx: 16 * su + 5,  dy: -7 * su - 2,  arm: 3.2 * (1 - su * 0.45) },
      ];
      for (const sp of sparks) {
        drawStarSpark(sx0 + sp.dx, sy0 + sp.dy, sp.arm);
      }
    }

    // Crisp 1px dark outline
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
    return canvas;
  };
})();
return upgradehammer_16bit;
},
function(){
const reroll_16bit = (() => {
  // 引き直しボタン　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 40, 26],      // 1: K crisp dark forest-slate outline
    // Two green curved reroll arrows
    [22, 98, 46],      // 2: arrow deep emerald shadow
    [42, 168, 72],     // 3: arrow vivid green
    [116, 232, 124],   // 4: arrow bright lime bevel
    // White 6-sided beveled cube die
    [146, 158, 182],   // 5: die 3D side shade
    [206, 216, 234],   // 6: die bevel mid off-white
    [255, 255, 255],   // 7: die crisp white top face
    [40, 46, 66],      // 8: dark pip dots (3,4,5)
    [220, 42, 50],     // 9: bold red center pip for 1
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  function drawCurvedArrow(cx, cy, R, aStart, aLen) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = aStart + u * aLen;
      for (let dr = -2.2; dr <= 2.2; dr += 0.5) {
        setPx(cx + Math.cos(a) * (R + dr), cy + Math.sin(a) * (R + dr), dr < -0.8 ? 4 : (dr > 1.0 ? 2 : 3));
      }
    }
    const aTip = aStart + aLen;
    const tx = -Math.sin(aTip), ty = Math.cos(aTip);
    const nx = Math.cos(aTip), ny = Math.sin(aTip);
    const hx = cx + nx * R;
    const hy = cy + ny * R;
    for (let f = -1.5; f <= 6.5; f += 0.5) {
      const hw = 5.4 * Math.max(0, 1 - (f + 1.5) / 8.0);
      for (let s = -hw; s <= hw; s += 0.5) {
        setPx(hx + tx * f + nx * s, hy + ty * f + ny * s, s < -1 ? 4 : (s > 2 ? 2 : 3));
      }
    }
  }

  function drawDie(cx, cy, ang, topFace) {
    const hs = 11.4;
    // Slight lower extruded 3D thickness edge for chunky die readability
    const mask = new Uint8Array(S * S);
    const ext = new Uint8Array(S * S);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const [lx, ly] = rotPt(dx, dy, -ang);
        const qx = Math.abs(lx) - (hs - 3.0);
        const qy = Math.abs(ly) - (hs - 3.0);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 3.0;
        if (sd <= 0) {
          const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
          if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) {
            mask[iy * S + ix] = 1;
            if (iy + 2 < S - 3) ext[(iy + 2) * S + ix] = 1;
            if (iy + 1 < S - 3) ext[(iy + 1) * S + ix] = 1;
          }
        }
      }
    }
    for (let y = 14; y < S - 14; y++) {
      for (let x = 14; x < S - 14; x++) {
        const idx = y * S + x;
        if (mask[idx] || ext[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
            ext[idx - 1] || ext[idx + 1] || ext[idx - S] || ext[idx + S]) grid[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) if (ext[i]) grid[i] = 5;
    for (let y = 14; y < S - 14; y++) {
      for (let x = 14; x < S - 14; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const [lx, ly] = rotPt(x - cx, y - cy, -ang);
        let c = 7;
        if (lx > hs - 2.4 || ly > hs - 2.4) c = 5;
        else if (lx > hs - 4.0 || ly > hs - 4.0) c = 6;
        else if (lx + ly > 10) c = 6;
        grid[idx] = c;
      }
    }

    const pipSets = {
      1: [[0, 0]],
      3: [[-5.2, -5.2], [0, 0], [5.2, 5.2]],
      5: [[-5.2, -5.2], [5.2, -5.2], [0, 0], [-5.2, 5.2], [5.2, 5.2]],
      4: [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]],
    };
    const pips = pipSets[topFace];
    const col = topFace === 1 ? 9 : 8;
    const pr = topFace === 1 ? 3.4 : 2.1;
    for (const [px, py] of pips) {
      const [rx, ry] = rotPt(px, py, ang);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) <= pr) setPx(cx + rx + dx, cy + ry + dy, col);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.0;

    drawCurvedArrow(cx, cy + 0.5, 22.8, phase - Math.PI * 0.85, 2.05);
    drawCurvedArrow(cx, cy + 0.5, 22.8, phase + Math.PI * 0.15, 2.05);

    const half = Math.floor(t / 24);
    const localU = (t % 24) / 24;
    const spin = localU < 0.55 ? Math.sin((localU / 0.55) * Math.PI * 0.5) * (Math.PI * 0.5) : 0;
    const faces = [5, 1, 4, 3];
    const fIdx = (half * 2 + (localU >= 0.55 ? 1 : 0)) % faces.length;
    drawDie(cx, cy, spin, faces[fIdx]);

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
    return canvas;
  };
})();
return reroll_16bit;
},
function(){
const battletimer_16bit = (() => {
  // 制限タイマー　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 18, 36],      // 1: K crisp dark navy outline
    // Dark navy outer watch rim
    [26, 38, 82],      // 2: rim shadow
    [42, 62, 126],     // 3: rim mid navy
    [82, 114, 192],    // 4: rim upper bevel
    [138, 172, 232],   // 5: rim specular sheen
    // Deep clock face dial
    [20, 26, 52],      // 6: recessed dark dial face
    [34, 44, 80],      // 7: dial tick marks
    // Remaining red countdown arc sector
    [146, 22, 32],     // 8: red arc shadow
    [224, 44, 48],     // 9: vivid red arc
    [255, 118, 96],    // 10: pulsing urgent red highlight
    // Crisp white clock hand & center pin
    [186, 202, 226],   // 11: hand cool edge
    [255, 255, 255],   // 12: crisp white pointer
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Start frame 0 around ~70% remaining so red arc looks bold and unmistakable!
    const u = ((t / N) + 0.28) % 1;
    grid.fill(0);

    const cx = 33.5;
    const cy = 35.5;
    const R = 24.5;

    // 1. Small crown stem & button on top of stopwatch bezel
    for (let dy = -3; dy <= 1; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        setPx(cx + dx, cy - R - 1 + dy, dx < 0 ? 4 : 2);
      }
    }
    for (let dx = -6; dx <= 6; dx++) {
      setPx(cx + dx, cy - R - 4, dx < 0 ? 5 : 3);
      setPx(cx + dx, cy - R - 3, dx < 0 ? 4 : 2);
    }

    // Progress clockwise: remaining red sector shrinks from 100% -> 10% then resets
    const remain = Math.max(0.08, 1.0 - u);
    const handAng = -Math.PI / 2 + u * TAU;
    const urgent = remain < 0.30 && (t % 4 < 2);

    // 2. Round dark-navy timer body & shrinking red sector arc
    for (let y = 9; y <= S - 6; y++) {
      for (let x = 7; x <= S - 8; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.52 + dy * 0.7) / R;
        let c = 6;
        if (d > R - 5.2) {
          if (d > R - 2.0 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.35) c = 2;
          else c = 3;
        } else if (d > R - 6.4) {
          c = 1;
        } else {
          // Angle clockwise starting from 12 o'clock (-PI/2)
          const a = (Math.atan2(dy, dx) + Math.PI / 2 + TAU) % TAU;
          const frac = a / TAU;
          // Remaining sector spans [u, 1.0)
          if (frac >= u && d > 3.2) {
            if (Math.abs(frac - u) < 0.015 || frac > 0.985) c = 8;
            else if (urgent) c = d > R - 9.5 ? 10 : 9;
            else c = d > R - 9.5 ? 10 : (dy > 5 ? 8 : 9);
          } else {
            c = 6;
          }
        }
        grid[y * S + x] = c;
      }
    }

    // 4 subtle cardinal tick marks (NO numbers!)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      for (let r = R - 9.2; r <= R - 7.0; r += 0.5) {
        setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 11);
      }
    }

    // 3. Crisp white pointer hand stepping clockwise
    const ca = Math.cos(handAng), sa = Math.sin(handAng);
    const nx = -sa, ny = ca;
    for (let r = -2; r <= R - 8.2; r += 0.5) {
      const hw = r > R - 11.5 ? 1.0 : 1.5;
      for (let s = -hw; s <= hw; s += 0.5) {
        setPx(cx + ca * r + nx * s, cy + sa * r + ny * s, Math.abs(s) < 0.9 ? 12 : 11);
      }
    }
    // Center pin
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.6) setPx(cx + dx, cy + dy, Math.hypot(dx, dy) < 1.6 ? 12 : 11);
      }
    }

    // Crisp 1px dark navy outline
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
    return canvas;
  };
})();
return battletimer_16bit;
}
]);
