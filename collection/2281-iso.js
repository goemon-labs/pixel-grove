window.pixelBatch("2281-iso",[
function(){
const paralysisstatus_iso = (() => {
  // 麻痺状態（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#36220a", // 1 K crisp dark bronze outline
    "#b06c10", // 2 deep amber edge / extrusion
    "#eeb61a", // 3 rich golden bolt
    "#ffe844", // 4 vivid electric yellow
    "#ffffec", // 5 dazzling white center flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setMax(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) {
      const i = yi * S + xi;
      if (c > grid[i]) grid[i] = c;
    }
  }
  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawZigBolt3D(pts, thick, bright) {
    // 3D extruded amber thickness shadow wall behind bolt
    for (let d = 3; d >= 1; d--) {
      const ox = d * 0.85, oy = d * 0.75;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(dist * 2));
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const px = x0 + (x1 - x0) * u + ox;
          const py = y0 + (y1 - y0) * u + oy;
          const env = (i === 0 ? Math.min(1, u * 2.2) : 1) * (i === pts.length - 2 ? Math.min(1, (1 - u) * 2.2) : 1);
          const r = Math.max(0.9, thick * env);
          const ri = Math.ceil(r);
          for (let dy = -ri; dy <= ri; dy++) {
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy <= r * r) setMax(px + dx, py + dy, 2);
            }
          }
        }
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(dist * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u;
        const env = (i === 0 ? Math.min(1, u * 2.2) : 1) * (i === pts.length - 2 ? Math.min(1, (1 - u) * 2.2) : 1);
        const r = Math.max(0.9, thick * env);
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            let c = 3;
            if (d < r * 0.48) c = bright ? 5 : 4;
            else if (d < r * 0.80) c = 4;
            else c = 2;
            setMax(px + dx, py + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const j1 = [0, -2, 1, -1, 2, 0][t % 6];
    const j2 = [0, 2, -1, 1, -2, 0][(t + 2) % 6];
    const flash = (t % 9 < 3);

    // 3/4 iso angled crossing zigzag lightning bolts
    const boltA = [
      [13 + j1, 14],
      [29 + j1, 24],
      [24 + j1, 32],
      [39, 39],
      [52 + j1, 47],
      [46 + j1, 56],
      [64 + j1, 64],
    ];
    const boltB = [
      [64 + j2, 13],
      [48 + j2, 25],
      [54 + j2, 32],
      [39, 39],
      [26 + j2, 47],
      [32 + j2, 55],
      [13 + j2, 64],
    ];

    drawZigBolt3D(boltA, 3.2, flash);
    drawZigBolt3D(boltB, 3.2, flash);

    // Dazzling intersection flash diamond & sparks
    const cR = flash ? 9.5 : 5.0;
    for (let dy = -Math.ceil(cR); dy <= Math.ceil(cR); dy++) {
      for (let dx = -Math.ceil(cR); dx <= Math.ceil(cR); dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= cR) setPx(39 + dx, 39 + dy, man < cR * 0.6 ? 5 : 4);
      }
    }
    if (flash) {
      for (let i = 1; i <= 11; i++) {
        setPx(39 + i, 39, i < 7 ? 5 : 4);
        setPx(39 - i, 39, i < 7 ? 5 : 4);
        setPx(39, 39 + i, i < 7 ? 5 : 4);
        setPx(39, 39 - i, i < 7 ? 5 : 4);
      }
    }

    // 1px dark bronze outline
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
return paralysisstatus_iso;
},
function(){
const regenstatus_iso = (() => {
  // 継続回復（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e2a18", // 1 K crisp dark forest outline
    "#166630", // 2 heart deep emerald shadow / wall
    "#2ca84e", // 3 heart vivid soft green
    "#68e076", // 4 heart bright pale green
    "#bafaB6", // 5 heart luminous mint highlight
    "#ffffff", // 6 pure white glossy glint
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function inHeart(lx, ly, s) {
    const dx = lx / s, dy = ly / s;
    if (Math.hypot(dx + 0.56, dy + 0.42) <= 0.62) return true;
    if (Math.hypot(dx - 0.56, dy + 0.42) <= 0.62) return true;
    if (dy >= -0.35 && dy <= 1.05) {
      const u = (dy + 0.35) / 1.40;
      const hw = 1.18 * Math.pow(Math.max(0, 1 - u), 0.78);
      if (Math.abs(dx) <= hw) return true;
    }
    return false;
  }

  function drawHeart3D(cx, cy, scale, pulse) {
    const s = 17.5 * scale;
    // Extruded plump 3D rear-right heart wall
    for (let d = 6; d >= 1; d--) {
      const ox = d * 0.9, oy = d * 0.65;
      for (let y = 12; y <= 70; y++) {
        for (let x = 12; x <= 70; x++) {
          const lx = (x - cx - ox) / 0.94;
          const ly = (y - cy - oy) - lx * 0.10;
          if (inHeart(lx, ly, s)) setPx(x, y, 2);
        }
      }
    }
    // Plump convex front heart face shaded top-left -> emerald lower-right
    for (let y = 10; y <= 68; y++) {
      for (let x = 10; x <= 68; x++) {
        const lx = (x - cx) / 0.94;
        const ly = (y - cy) - lx * 0.10;
        if (!inHeart(lx, ly, s)) continue;
        const dx = lx / s, dy = ly / s;
        let c = 3;
        if (dx > 0.35 || dy > 0.52) c = 2;
        else if (dx < -0.15 && dy < 0.25) c = pulse > 0.55 ? 5 : 4;
        else if (pulse > 0.7 && Math.hypot(dx, dy) < 0.6) c = 4;
        if (Math.hypot(dx + 0.68, dy + 0.52) <= 0.24) c = 6;
        else if (Math.hypot(dx + 0.62, dy + 0.46) <= 0.36) c = 5;
        setPx(x, y, c);
      }
    }
  }

  function drawCross3D(cx, cy, arm, lit) {
    // Subtle dark extrusion under floating cross
    setPx(cx + 1, cy + 1, 2);
    for (let i = 1; i <= arm; i++) {
      setPx(cx + i + 1, cy + 1, 2);
      setPx(cx + 1, cy + i + 1, 2);
    }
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
    drawHeart3D(37.5, 41.5, 0.94 + pulse * 0.08, pulse);

    // 3 green plus crosses floating upward in 3D space
    const crosses = [
      { ox: -25, y0: 56, rise: 38, off: 0.08, arm: 3 },
      { ox: 26,  y0: 53, rise: 38, off: 0.40, arm: 3 },
      { ox: -2,  y0: 23, rise: 12, off: 0.70, arm: 3 },
    ];
    for (const cr of crosses) {
      const u = (t / N + cr.off) % 1;
      const mx = 39.5 + cr.ox + Math.sin(u * TAU) * 1.4;
      const my = cr.y0 - u * cr.rise;
      if (my < 7 || my > 72) continue;
      drawCross3D(mx, my, u > 0.85 ? 2 : cr.arm, u < 0.65);
    }

    // 1px dark forest outline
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
return regenstatus_iso;
},
function(){
const criticon_iso = (() => {
  // クリティカル印（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#2e0a0e", // 1 K crisp dark crimson-black outline
    "#8a101a", // 2 crimson shadow / wall
    "#d42222", // 3 rich crimson star body
    "#f85638", // 4 lit scarlet facet
    "#ba7614", // 5 gold shadow bevel / wall
    "#f6bc24", // 6 bright rich gold
    "#ffec72", // 7 pale lemon facet
    "#fffff5", // 8 dazzling pure white core glint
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function makeIsoStar(cx, cy, outerR, innerR, rot) {
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = k % 2 === 0 ? outerR : innerR;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      pts.push([cx + px * 0.94 - py * 0.10, cy + py * 0.86 + px * 0.08]);
    }
    return pts;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 38.5;
    const cy = 38.5;
    const pop = Math.pow(Math.max(0, Math.sin(phase)), 1.5);
    const scale = 0.88 + pop * 0.14;
    const rot = Math.sin(phase) * 0.12;

    // 1. Thick extruded crimson outer 8-point badge star (precompute mask once for speed!)
    const outerPts = makeIsoStar(cx, cy, 28.0 * scale, 14.0 * scale, rot);
    const oMask = new Uint8Array(S * S);
    for (let y = 6; y <= 72; y++) {
      for (let x = 6; x <= 72; x++) {
        if (insidePoly(x, y, outerPts)) oMask[y * S + x] = 1;
      }
    }
    for (let d = 5; d >= 1; d--) {
      const ox = Math.round(d * 0.85), oy = Math.round(d * 0.72);
      const col = d > 2 ? 2 : 3;
      for (let y = 6; y <= 72; y++) {
        for (let x = 6; x <= 72; x++) {
          if (oMask[y * S + x]) setPx(x + ox, y + oy, col);
        }
      }
    }
    for (let y = 6; y <= 72; y++) {
      for (let x = 6; x <= 72; x++) {
        if (!oMask[y * S + x]) continue;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - rot;
        const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
        let c = wedge % 2 === 0 ? 4 : 3;
        if (dx + dy > 10) c = wedge % 2 === 0 ? 3 : 2;
        setPx(x, y, c);
      }
    }

    // 2. Raised 3D golden inner 8-point star stacked proud above crimson layer!
    const innerPts = makeIsoStar(cx - 1, cy - 1, 20.0 * scale, 9.5 * scale, rot + Math.PI / 8);
    const iMask = new Uint8Array(S * S);
    for (let y = 12; y <= 66; y++) {
      for (let x = 12; x <= 66; x++) {
        if (insidePoly(x, y, innerPts)) iMask[y * S + x] = 1;
      }
    }
    for (let d = 3; d >= 1; d--) {
      const ox = Math.round(d * 0.7), oy = Math.round(d * 0.65);
      const col = d > 1 ? 1 : 5;
      for (let y = 12; y <= 66; y++) {
        for (let x = 12; x <= 66; x++) {
          if (iMask[y * S + x]) setPx(x + ox, y + oy, col);
        }
      }
    }
    for (let y = 12; y <= 66; y++) {
      for (let x = 12; x <= 66; x++) {
        const idx = y * S + x;
        if (iMask[idx]) continue;
        if (iMask[idx - 1] || iMask[idx + 1] || iMask[idx - S] || iMask[idx + S]) setPx(x, y, 1);
      }
    }
    for (let y = 12; y <= 66; y++) {
      for (let x = 12; x <= 66; x++) {
        if (!iMask[y * S + x]) continue;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - (rot + Math.PI / 8);
        const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
        let c = wedge % 2 === 0 ? 7 : 6;
        if (dx + dy > 7) c = wedge % 2 === 0 ? 6 : 5;
        setPx(x, y, c);
      }
    }

    // 3. Sharp white flash core
    const cR = 5.0 + pop * 3.4;
    for (let dy = -Math.ceil(cR); dy <= Math.ceil(cR); dy++) {
      for (let dx = -Math.ceil(cR); dx <= Math.ceil(cR); dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= cR) setPx(cx - 1 + dx, cy - 1 + dy, 8);
      }
    }

    // 4. Tiny corner diamond sparks popping outward
    if (pop > 0.15) {
      const spD = 24.5 + pop * 6.0;
      const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [sx, sy] of dirs) {
        const px = cx + sx * spD * 0.85;
        const py = cy + sy * spD * 0.80;
        setPx(px, py, 8);
        setPx(px - sx, py, 6); setPx(px + sx, py, 6);
        setPx(px, py - sy, 6); setPx(px, py + sy, 4);
      }
    }

    // 1px dark crimson-black outline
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
return criticon_iso;
},
function(){
const comboicon_iso = (() => {
  // コンボ連鎖印（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#30100c", // 1 K crisp deep burnt-brown outline
    "#9c3012", // 2 chevron deep burnt orange shadow / wall
    "#e05c18", // 3 bold fiery orange
    "#fca826", // 4 vivid amber-gold
    "#ffe054", // 5 bright golden chevron
    "#ffffe8", // 6 pure white lit flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawRightChevron3D(tipX, cy, halfH, thick, glow, tier) {
    mask.fill(0);
    for (let dy = -halfH; dy <= halfH; dy++) {
      const xRight = tipX - Math.abs(dy) * 0.78;
      const xLeft = xRight - thick;
      for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
        // Gentle 3/4 iso shear sloping slightly right-up
        const ix = Math.round(x);
        const iy = Math.round(cy + dy - (x - tipX) * 0.14);
        if (ix >= 4 && ix < S - 6 && iy >= 4 && iy < S - 6) mask[iy * S + ix] = 1;
      }
    }
    // Thick extruded 3D side wall dropping lower-right behind chevron
    for (let d = 5; d >= 1; d--) {
      const ox = Math.round(d * 0.7), oy = Math.round(d * 0.85);
      for (let y = 6; y < S - 8; y++) {
        for (let x = 4; x < S - 8; x++) {
          if (mask[y * S + x]) setPx(x + ox, y + oy, d > 2 ? 2 : (tier === 0 ? 2 : 3));
        }
      }
    }
    // Crisp dark separator line against overlapping chevron behind
    for (let y = 6; y < S - 6; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          if (grid[i]) grid[i] = 1;
        }
      }
    }
    for (let y = 6; y < S - 6; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        const dy = y - cy;
        const topBevel = dy < -1 && !mask[i - S];
        const botShade = dy > 2 && !mask[i + S];
        const backEdge = !mask[i - 1];
        const frontEdge = !mask[i + 1];
        let c = tier === 0 ? 3 : (tier === 1 ? 4 : 5);
        if (glow > 0.55) {
          c = (frontEdge || topBevel || Math.abs(dy) < halfH * 0.55) ? 6 : 5;
        } else if (glow > 0.2) {
          c = Math.min(6, c + 1);
        } else {
          if (botShade || backEdge) c = Math.max(2, c - 1);
          else if (topBevel || frontEdge) c = Math.min(5, c + 1);
        }
        grid[i] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const punch = Math.pow(Math.max(0, Math.sin(phase - 1.1)), 2) * 3.5;
    const shift = Math.round(punch);

    const g0 = Math.max(0, Math.sin(phase + 0.5));
    const g1 = Math.max(0, Math.sin(phase - 0.55));
    const g2 = Math.max(0, Math.sin(phase - 1.6));

    // Three thick 3D overlapping right-pointing chevrons arranged in iso depth
    drawRightChevron3D(30 + shift, 37.5, 21, 9.8, g0, 0);
    drawRightChevron3D(46 + shift, 36.0, 21, 9.8, g1, 1);
    drawRightChevron3D(62 + shift, 34.5, 21, 9.8, g2, 2);

    if (punch > 1.2) {
      for (let k = -1; k <= 1; k++) {
        setPx(7, 38 + k * 10, 5);
        setPx(8, 38 + k * 10, 4);
      }
    }

    // 1px deep burnt-brown outline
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
return comboicon_iso;
},
function(){
const gachasummon_iso = (() => {
  // ガチャ召喚（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#1c122a", // 1 K crisp dark indigo-brown outline
    "#8a4e10", // 2 gold shadow
    "#e0a41e", // 3 rich gold mid
    "#ffe04e", // 4 bright gold bevel
    "#ffffea", // 5 pure white specular glint
    "#2a1c6c", // 6 top dark indigo
    "#4c34a8", // 7 top royal violet
    "#7a5cde", // 8 top glossy sheen
    "#8e98b2", // 9 lower silver shadow
    "#ced6e8", // 10 lower off-white
    "#f4f8ff", // 11 lower bright rim
    "#f84c62", // 12 rainbow pink-red
    "#ffc638", // 13 rainbow gold
    "#4ee484", // 14 rainbow mint green
    "#44b8ff", // 15 rainbow azure blue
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawStar3D(cx, cy, outerR, innerR, rot) {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rMax = Math.ceil(outerR + 4);
    for (let d = 2; d >= 1; d--) {
      for (let dy = -rMax; dy <= rMax; dy++) {
        for (let dx = -rMax; dx <= rMax; dx++) {
          if (insidePoly(cx + dx - d * 0.7, cy + dy - d * 0.7, pts)) setPx(cx + dx, cy + dy, 2);
        }
      }
    }
    for (let dy = -rMax; dy <= rMax; dy++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        if (insidePoly(cx + dx, cy + dy, pts)) continue;
        if (insidePoly(cx + dx - 1, cy + dy, pts) || insidePoly(cx + dx + 1, cy + dy, pts) ||
            insidePoly(cx + dx, cy + dy - 1, pts) || insidePoly(cx + dx, cy + dy + 1, pts)) setPx(cx + dx, cy + dy, 1);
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
    const u = ((t / N) + 0.36) % 1;
    grid.fill(0);

    const cx = 39.5;
    const baseCy = 49.0;
    const R = 19.0;

    let open = 0;
    if (u >= 0.14 && u < 0.80) open = Math.sin(((u - 0.14) / 0.66) * Math.PI);

    const gap = Math.round(open * 8.0);
    const botCy = baseCy + Math.round(gap * 0.45) - 1;
    const topCy = baseCy - gap - 4 - Math.round(open * 2.5);
    const tcx = cx - Math.round(open * 7.5);

    // 1. Lower silver-white hemisphere outer shell
    for (let dy = 0; dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.6) / R;
        let c = 10;
        if (dy < 3.4) c = dx < -5 ? 4 : (dx > 6 ? 2 : 3);
        else if (lit > 0.22) c = 11;
        else if (lit < -0.25 || d > R - 2.0) c = 9;
        setPx(cx + dx, botCy + dy, c);
      }
    }
    // True 2:1 isometric bowl opening ellipse showing recessed golden lip!
    if (open > 0.08) {
      for (let dy = -Math.ceil(R * 0.42); dy <= Math.ceil(R * 0.42); dy++) {
        for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
          const d = Math.hypot(dx / R, dy / (R * 0.42));
          if (d > 1.0) continue;
          if (d > 0.80) setPx(cx + dx, botCy + dy, dx + dy < 0 ? 4 : 3);
          else setPx(cx + dx, botCy + dy, 5); // dazzling bright light well inside!
        }
      }
    }

    // 2. Rainbow light beam shooting straight up from isometric bowl opening
    if (open > 0.10) {
      const beamTop = Math.round(baseCy - 20 - open * 20);
      const beamBot = botCy + 1;
      for (let y = beamTop; y <= beamBot; y++) {
        const bu = (beamBot - y) / Math.max(1, beamBot - beamTop);
        const hw = 8.0 + bu * 9.5 * open;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const band = (Math.floor((dx + hw) / 3.8) + Math.floor(t / 3)) % 4;
          let c = 12 + band;
          if (Math.abs(dx) < hw * 0.26) c = 5;
          setPx(cx + dx, y, c);
        }
      }
    }

    // 3. Upper royal-violet dome popping up-left with dark interior iso rim!
    if (open > 0.08) {
      for (let dy = -Math.ceil(R * 0.36); dy <= Math.ceil(R * 0.36); dy++) {
        for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
          const d = Math.hypot(dx / R, dy / (R * 0.36));
          if (d > 1.0) continue;
          setPx(tcx + dx, topCy + dy, d > 0.80 ? (dx < 0 ? 4 : 2) : 6);
        }
      }
    }
    for (let dy = -Math.ceil(R); dy <= 0; dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        let c = 7;
        if (dy > -3.2) c = dx < -5 ? 4 : (dx > 6 ? 2 : 3);
        else if (lit > 0.32) c = 8;
        else if (lit < -0.3 || d > R - 1.8) c = 6;
        if (Math.abs(dx) + Math.abs(dy + 11) <= 2.4) c = 4; // tiny embossed star crest on lid
        setPx(tcx + dx, topCy + dy, c);
      }
    }
    setPx(tcx - 8, topCy - 9, 5);
    setPx(tcx - 7, topCy - 9, 5);
    setPx(tcx - 8, topCy - 8, 5);

    // 4. Emerging 3D golden star leaping out right side of rainbow pillar
    if (open > 0.12) {
      drawStar3D(cx + open * 9.5, baseCy - 10 - open * 16.0, 6.2 + open * 4.2, (6.2 + open * 4.2) * 0.48, open * 0.30);
    } else {
      // Closed front clasp button with gold ring
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.8 && d > 3.6) setPx(cx + dx, baseCy + dy - 1, 1);
          else if (d <= 3.6) setPx(cx + dx, baseCy + dy - 1, d < 1.8 ? 5 : 4);
        }
      }
    }

    // 1px dark indigo-brown outline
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
return gachasummon_iso;
},
function(){
const achievementcup_iso = (() => {
  // 実績トロフィー（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#1c1610", // 1 K crisp dark bronze-olive outline
    "#884c0e", // 2 cup deep bronze shadow
    "#ce8c1a", // 3 cup antique gold
    "#f8ca36", // 4 cup rich bright gold
    "#fff08e", // 5 cup lemon highlight
    "#fffff0", // 6 pure white flash glint
    "#144e24", // 7 leaf deep forest shadow
    "#2a923e", // 8 leaf emerald mid
    "#6cd45c", // 9 leaf sunlit highlight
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      for (let s = -hw; s <= hw; s += 0.5) {
        let c = 8;
        if (s < -hw * 0.25) c = 9;
        else if (s > hw * 0.35 || u < 0.2) c = 7;
        setPx(cx + ca * i + nx * s, cy + sa * i + ny * s, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;

    // 1. Curved green laurel wreath framing trophy in slight iso arc
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const u = k / 4;
        const ang = side > 0
          ? Math.PI * 0.34 - u * 1.38
          : Math.PI * 0.66 + u * 1.38;
        const bx = cx + Math.cos(ang) * 23.8;
        const by = 41.0 + Math.sin(ang) * 21.0;
        setPx(bx, by, 7);
        drawLeaf(bx, by, ang + side * 0.45, 7.2, 2.7);
        drawLeaf(bx, by, ang - side * 0.72, 6.2, 2.3);
      }
    }

    // 2. Sculpted 3D golden trophy cup lifting & flashing white
    const lift = Math.round(Math.max(0, Math.sin(phase)) * -3.5);
    const flash = Math.pow(Math.max(0, Math.sin(phase)), 3);
    const cy = 33.5 + lift;

    // Isometric stepped circular gold pedestal base
    for (let z = 0; z < 2; z++) {
      const rx = z === 0 ? 11.2 : 8.5;
      const ry = rx * 0.44;
      const py = cy + 23 - z * 4;
      for (let h = 4; h >= 0; h--) {
        for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
          for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
            const d = Math.hypot(dx / rx, dy / ry);
            if (d > 1.0) continue;
            const nx = dx / rx;
            let c = 3;
            if (h === 0) c = nx < 0.2 ? 5 : 4;
            else if (nx > 0.35) c = 2;
            else if (nx < -0.35) c = 4;
            setPx(cx + dx, py + h + dy, c);
          }
        }
      }
    }

    // Turned stem
    for (let dy = 9; dy <= 19; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        setPx(cx + dx, cy + dy, dx < 0 ? 5 : (dx > 1 ? 2 : 3));
      }
    }

    // Twin curved 3D side handles
    for (const side of [-1, 1]) {
      for (let a = -1.2; a <= 1.2; a += 0.08) {
        const hx = cx + side * (12.2 + Math.cos(a) * 4.5);
        const hy = cy - 4 + Math.sin(a) * 6.0;
        setPx(hx, hy, side < 0 ? 4 : 3);
        setPx(hx + side * 0.9, hy + 0.5, 2);
      }
    }

    // 3D tapered chalice bowl
    for (let dy = -12; dy <= 9; dy++) {
      const u = (dy + 12) / 21;
      const hw = 13.0 * (1 - Math.pow(u, 2.2) * 0.48);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 4;
        if (nx > 0.35 || dy > 6) c = 2;
        else if (nx < -0.25) c = 5;
        if (flash > 0.55 && nx < 0.3) c = 6;
        else if (flash > 0.25 && nx < -0.1) c = 6;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // True 2:1 isometric open gold chalice rim revealing dark shaded interior!
    const rRx = 13.2, rRy = 5.2;
    for (let dy = -Math.ceil(rRy); dy <= Math.ceil(rRy); dy++) {
      for (let dx = -Math.ceil(rRx); dx <= Math.ceil(rRx); dx++) {
        const d = Math.hypot(dx / rRx, dy / rRy);
        if (d > 1.0) continue;
        if (d > 0.72) setPx(cx + dx, cy - 12 + dy, dx + dy < 0 ? 6 : 5);
        else setPx(cx + dx, cy - 12 + dy, dy < -1 ? 2 : 3);
      }
    }

    // Engraved crisp white star mark on cup belly
    setPx(cx, cy - 2, 6);
    setPx(cx, cy - 3, 6); setPx(cx, cy - 1, 6);
    setPx(cx - 2, cy - 2, 5); setPx(cx - 1, cy - 2, 6);
    setPx(cx + 1, cy - 2, 6); setPx(cx + 2, cy - 2, 5);
    setPx(cx - 1, cy, 5); setPx(cx + 1, cy, 5);

    // 3. Tiny golden sparkles twinkling on left & right laurel leaves
    const gL = Math.pow(Math.max(0, Math.sin(phase + 0.8)), 3);
    const gR = Math.pow(Math.max(0, Math.sin(phase - 1.4)), 3);
    if (gL > 0.25) {
      setPx(13, 28, 6);
      setPx(12, 28, 5); setPx(14, 28, 5);
      setPx(13, 27, 5); setPx(13, 29, 5);
    }
    if (gR > 0.25) {
      setPx(66, 33, 6);
      setPx(65, 33, 5); setPx(67, 33, 5);
      setPx(66, 32, 5); setPx(66, 34, 5);
    }

    // 1px dark bronze-olive outline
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
return achievementcup_iso;
},
function(){
const skilltree_iso = (() => {
  // スキルツリー（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#181426", // 1 K crisp dark indigo outline
    "#8e5412", // 2 line deep bronze edge / base wall
    "#e2a624", // 3 line rich gold
    "#ffe058", // 4 line bright lit gold
    "#163a86", // 5 orb deep cobalt shadow
    "#2672da", // 6 orb mid azure
    "#62bcff", // 7 orb bright sky lit
    "#ffffff", // 8 dazzling white pulse / spark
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawStrut3D(x0, y0, x1, y1, pulseU) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 2));
    // Lower extruded bronze strut shadow
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u + 3.2;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.0) setPx(x + dx, y + dy, 2);
        }
      }
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const isPulse = pulseU >= 0 && Math.abs(u - pulseU) < 0.14;
      const r = isPulse ? 2.8 : 2.3;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r) continue;
          let c = 3;
          if (isPulse && dist < 1.7) c = 8;
          else if (dy < -0.3 || dx < -0.3) c = 4;
          else if (dist > 1.55) c = 2;
          setPx(x + dx, y + dy, c);
        }
      }
    }
  }

  function drawNode3D(cx, cy, R, litGlow) {
    // 1. Thick extruded golden cylindrical socket pedestal
    const rx = R + 1.8, ry = rx * 0.56;
    for (let z = 5; z >= 0; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0) continue;
          let c = 3;
          if (z > 2 || dx > rx * 0.35) c = 2;
          else if (dx < -rx * 0.35 && z === 0) c = 4;
          setPx(cx + dx, cy + 4 + z + dy, c);
        }
      }
    }
    // 2. Plump glossy 3D blue glass orb sitting proud inside socket!
    const oy = cy - 2.0;
    const ri = Math.ceil(R + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.65) / R;
        let c = 6;
        if (d > R - 1.5 && dy > 1) c = 5;
        else if (litGlow > 0.5) c = d < R * 0.48 ? 8 : 7;
        else if (litGlow > 0.15) c = d < R * 0.35 ? 8 : (lit > 0.2 ? 7 : 6);
        else c = lit > 0.22 ? 7 : (lit < -0.28 ? 5 : 6);
        if (Math.hypot(dx + R * 0.3, dy + R * 0.32) < R * 0.26) c = 8;
        setPx(cx + dx, oy + dy, c);
      }
    }
  }

  // Isometric branching layout (lower root orb -> 3 elevated upper nodes!)
  const root = [39.5, 58.0];
  const tops = [
    [18.0, 26.5],
    [39.5, 19.0],
    [61.0, 26.5],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const pulses = [-1, -1, -1];
    const glows = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const dt = (t - i * 14 + N) % N;
      if (dt < 12) pulses[i] = dt / 12;
      if (dt >= 9 && dt < 22) glows[i] = Math.sin(((dt - 9) / 13) * Math.PI);
    }

    // 1. Thick extruded golden struts
    for (let i = 0; i < 3; i++) drawStrut3D(root[0], root[1], tops[i][0], tops[i][1], pulses[i]);

    // 2. Top 3 socketed 3D blue orbs (farther back drawn first!)
    drawNode3D(tops[1][0], tops[1][1], 8.2, glows[1]);
    drawNode3D(tops[0][0], tops[0][1], 8.2, glows[0]);
    drawNode3D(tops[2][0], tops[2][1], 8.2, glows[2]);
    // Hero bottom root orb
    drawNode3D(root[0], root[1], 9.4, t < 6 ? 0.6 : 0.25);

    // 1px dark indigo outline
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
return skilltree_iso;
},
function(){
const upgradehammer_iso = (() => {
  // 強化ハンマー（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#1c1622", // 1 K crisp dark charcoal outline
    "#58627a", // 2 steel shadow
    "#929eba", // 3 steel mid
    "#d4def0", // 4 steel bright bevel
    "#985c10", // 5 gold shadow
    "#e8ae22", // 6 rich gold
    "#ffe458", // 7 bright gold bevel
    "#ffffec", // 8 crisp white spark core
    "#62341a", // 9 wood shadow
    "#9e582a", // 10 wood mid brown
    "#2258bc", // 11 ring cobalt shadow
    "#58b2fc", // 12 ring bright sky cyan
    "#c2f4ff", // 13 ring ice glint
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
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
      setPx(cx + i, cy, col); setPx(cx - i, cy, col);
      setPx(cx, cy + i, col); setPx(cx, cy - i, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.50) % 1;
    grid.fill(0);

    // 1. Isometric glowing blue upgrade ring resting below strike point
    const rcx = 47.0, rcy = 58.0;
    const hitPulse = (u >= 0.44 && u < 0.74) ? Math.sin(((u - 0.44) / 0.30) * Math.PI) : 0;
    const rx = 19.5 + hitPulse * 4.2;
    const ry = rx * 0.42;
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * TAU;
      const px = rcx + Math.cos(a) * rx;
      const py = rcy + Math.sin(a) * ry;
      const front = Math.sin(a) >= 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 2.6) setPx(px + dx, py + dy, hitPulse > 0.35 && dy < 0 ? 13 : (front ? 12 : 11));
        }
      }
    }

    // 2. Chunky 3D extruded steel-and-gold forge hammer swinging dynamically
    const pivX = 16.0, pivY = 55.0;
    let ang;
    if (u < 0.34) ang = -0.82 - Math.sin((u / 0.34) * Math.PI * 0.5) * 0.34;
    else if (u < 0.48) { const p = (u - 0.34) / 0.14; ang = -1.16 + p * p * 0.90; }
    else { const p = (u - 0.48) / 0.52; ang = -0.26 - Math.sin(p * Math.PI * 0.5) * 0.56; }

    // 3D depth extrusion behind handle + chunky mallet head
    for (let d = 5; d >= 1; d--) {
      const ox = d * 0.85, oy = d * 0.55;
      for (let lx = -2; lx <= 38; lx += 0.7) {
        for (let ly = -3.0; ly <= 3.0; ly += 0.7) {
          const [rxp, ryp] = rotPt(lx, ly, ang);
          setPx(pivX + rxp + ox, pivY + ryp + oy, (lx < 3 || lx > 33) ? 5 : 9);
        }
      }
      for (let lx = 26; lx <= 43; lx += 0.7) {
        for (let ly = -16; ly <= 16; ly += 0.7) {
          if (Math.abs(ly) > 14 && (lx < 28 || lx > 41)) continue;
          const [rxp, ryp] = rotPt(lx, ly, ang);
          setPx(pivX + rxp + ox, pivY + ryp + oy, Math.abs(ly) > 11.5 || Math.abs(ly) < 3.6 ? 5 : 2);
        }
      }
    }

    // Front wooden handle
    for (let lx = -2; lx <= 38; lx += 0.5) {
      for (let ly = -3.0; ly <= 3.0; ly += 0.5) {
        const [rxp, ryp] = rotPt(lx, ly, ang);
        let c = ly < 0 ? 10 : 9;
        if (lx < 3 || lx > 33) c = ly < 0 ? 7 : 6;
        setPx(pivX + rxp, pivY + ryp, c);
      }
    }
    // Front beveled steel & gold mallet head
    for (let lx = 26; lx <= 43; lx += 0.5) {
      for (let ly = -16; ly <= 16; ly += 0.5) {
        if (Math.abs(ly) > 14 && (lx < 28 || lx > 41)) continue;
        const [rxp, ryp] = rotPt(lx, ly, ang);
        let c = 3;
        if (Math.abs(ly) > 11.5) c = lx < 31 ? 7 : (lx > 38 ? 5 : 6);
        else if (Math.abs(ly) < 3.6) c = lx < 31 ? 7 : 6;
        else if (lx < 30.5) c = 4;
        else if (lx > 38.5) c = 2;
        setPx(pivX + rxp, pivY + ryp, c);
      }
    }

    // 3. Three golden star sparks popping off the blue ring
    if (u >= 0.45 && u < 0.86) {
      const su = (u - 0.45) / 0.41;
      const sx0 = 49, sy0 = 51;
      const sparks = [
        { dx: -18 * su - 3, dy: -26 * su - 5, arm: 4.5 * (1 - su * 0.42) },
        { dx: 13 * su + 4,  dy: -28 * su - 7, arm: 4.8 * (1 - su * 0.42) },
        { dx: 18 * su + 6,  dy: -8 * su - 2,  arm: 3.6 * (1 - su * 0.45) },
      ];
      for (const sp of sparks) drawStarSpark(sx0 + sp.dx, sy0 + sp.dy, sp.arm);
    }

    // 1px dark charcoal outline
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
return upgradehammer_iso;
},
function(){
const reroll_iso = (() => {
  // 引き直しボタン（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10281a", // 1 K crisp dark forest-slate outline
    "#16622e", // 2 arrow deep emerald shadow
    "#2aa848", // 3 arrow vivid green
    "#74e87c", // 4 arrow bright lime bevel
    "#929eb6", // 5 die right shaded face
    "#ced8ea", // 6 die left mid face
    "#ffffff", // 7 die crisp white top face
    "#282e42", // 8 dark pip dots
    "#dc2a32", // 9 bold red center pip for 1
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawCurvedArrowIso(cx, cy, rx, ry, aStart, aLen, drawBack) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = aStart + u * aLen;
      const s = Math.sin(a);
      if (drawBack ? s >= 0 : s < 0) continue;
      const px = cx + Math.cos(a) * rx;
      const py = cy + s * ry;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.0) setPx(px + dx, py + dy, dy < -0.5 ? 4 : (dy > 1.2 ? 2 : 3));
        }
      }
    }
    const aTip = aStart + aLen;
    if (drawBack ? Math.sin(aTip) >= 0 : Math.sin(aTip) < 0) return;
    const tx = -Math.sin(aTip) * rx, ty = Math.cos(aTip) * ry;
    const tL = Math.hypot(tx, ty);
    const ux = tx / tL, uy = ty / tL;
    const nx = -uy, ny = ux;
    const hx = cx + Math.cos(aTip) * rx;
    const hy = cy + Math.sin(aTip) * ry;
    for (let f = -2; f <= 6.5; f += 0.5) {
      const hw = 5.6 * Math.max(0, 1 - (f + 2) / 8.5);
      for (let s = -hw; s <= hw; s += 0.5) {
        setPx(hx + ux * f + nx * s, hy + uy * f + ny * s, s < -1 ? 4 : (s > 2.2 ? 2 : 3));
      }
    }
  }

  // True 3D orthographic isometric cube die (size half-extent = 11.5)
  const PIPS = {
    1: [[0, 0]],
    2: [[-0.48, -0.48], [0.48, 0.48]],
    3: [[-0.5, -0.5], [0, 0], [0.5, 0.5]],
    4: [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]],
    5: [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]],
    6: [[-0.48, -0.52], [0.48, -0.52], [-0.48, 0], [0.48, 0], [-0.48, 0.52], [0.48, 0.52]],
  };

  function drawIsoDie(cx, cy, topN, leftN, rightN, yaw, bob) {
    const H = 11.0;
    const cy0 = cy + bob;
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const tiltX = 0.58; // classic iso downward pitch

    function proj(x, y, z) {
      const rx = x * cosY - y * sinY;
      const ry = x * sinY + y * cosY;
      return [cx + rx * 0.96, cy0 + ry * tiltX - z * 0.88];
    }

    // Face rasterizer via bilinear UV mapping so rotated 3D die & pips are razor crisp!
    function drawFace(p00, p10, p11, p01, baseCol, edgeCol, pipCount, isRedOne) {
      const steps = 42;
      for (let j = 0; j <= steps; j++) {
        const v = j / steps;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = (1 - u) * (1 - v) * p00[0] + u * (1 - v) * p10[0] + u * v * p11[0] + (1 - u) * v * p01[0];
          const y = (1 - u) * (1 - v) * p00[1] + u * (1 - v) * p10[1] + u * v * p11[1] + (1 - u) * v * p01[1];
          // Round outer cube edges subtly with edgeCol
          const e = Math.min(u, 1 - u, v, 1 - v);
          setPx(x, y, e < 0.08 ? edgeCol : baseCol);
        }
      }
      // Project circular pips onto face
      const list = PIPS[pipCount];
      const rad = pipCount === 1 && isRedOne ? 0.24 : 0.14;
      for (const [pu, pv] of list) {
        for (let dv = -rad; dv <= rad; dv += 0.025) {
          for (let du = -rad; du <= rad; du += 0.025) {
            if (du * du + dv * dv > rad * rad) continue;
            const u = 0.5 + pu + du;
            const v = 0.5 + pv + dv;
            const x = (1 - u) * (1 - v) * p00[0] + u * (1 - v) * p10[0] + u * v * p11[0] + (1 - u) * v * p01[0];
            const y = (1 - u) * (1 - v) * p00[1] + u * (1 - v) * p10[1] + u * v * p11[1] + (1 - u) * v * p01[1];
            setPx(x, y, (pipCount === 1 && isRedOne) ? 9 : 8);
          }
        }
      }
    }

    // 4 vertical faces: sort visible faces (average projected depth ry) back-to-front
    const vB = [[-H, -H, -H], [H, -H, -H], [H, H, -H], [-H, H, -H]];
    const vT = [[-H, -H, H], [H, -H, H], [H, H, H], [-H, H, H]];
    const faces = [];
    const facePips = [leftN, rightN, 2, 4];
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4;
      const mx = (vB[k][0] + vB[k2][0]) * 0.5;
      const my = (vB[k][1] + vB[k2][1]) * 0.5;
      const depth = mx * sinY + my * cosY;
      if (depth > -0.5) {
        faces.push({ k, k2, depth, pips: facePips[k], lit: (mx * cosY - my * sinY) < 0 });
      }
    }
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) {
      drawFace(proj(...vT[f.k]), proj(...vT[f.k2]), proj(...vB[f.k2]), proj(...vB[f.k]),
        f.lit ? 6 : 5, 5, f.pips, false);
    }
    // Top face always visible
    drawFace(proj(...vT[0]), proj(...vT[1]), proj(...vT[2]), proj(...vT[3]), 7, 6, topN, true);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 40.5;

    // 1. Back halves of two orbiting green iso curved arrows
    drawCurvedArrowIso(cx, cy, 25.0, 15.2, phase - Math.PI * 0.85, 2.05, true);
    drawCurvedArrowIso(cx, cy, 25.0, 15.2, phase + Math.PI * 0.15, 2.05, true);

    // 2. 3D isometric white die spinning smoothly & changing top face pips!
    const half = Math.floor(t / 24);
    const localU = (t % 24) / 24;
    const yaw = 0.72 + (localU < 0.6 ? Math.sin((localU / 0.6) * Math.PI * 0.5) * (Math.PI * 0.5) : 0);
    const bob = -Math.abs(Math.sin(phase * 2)) * 2.5;
    const faces = [1, 5, 4, 3];
    const topFace = faces[(half * 2 + (localU >= 0.6 ? 1 : 0)) % faces.length];
    drawIsoDie(cx, cy - 1.5, topFace, 3, 2, yaw, bob);

    // 3. Front halves of orbiting green iso curved arrows overlapping lower die rim
    drawCurvedArrowIso(cx, cy, 25.0, 15.2, phase - Math.PI * 0.85, 2.05, false);
    drawCurvedArrowIso(cx, cy, 25.0, 15.2, phase + Math.PI * 0.15, 2.05, false);

    // 1px dark forest-slate outline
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
return reroll_iso;
},
function(){
const battletimer_iso = (() => {
  // 制限タイマー（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e1224", // 1 K crisp dark navy outline
    "#1a2652", // 2 rim shadow
    "#2a3e7e", // 3 rim mid navy
    "#5272c0", // 4 rim upper bevel
    "#8aace8", // 5 rim specular sheen
    "#141a34", // 6 recessed dark dial face
    "#222c50", // 7 dial tick marks
    "#921620", // 8 red arc shadow
    "#e02c30", // 9 vivid red arc
    "#ff7660", // 10 pulsing urgent red highlight
    "#bacae2", // 11 hand cool edge
    "#ffffff", // 12 crisp white pointer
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
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.0;
    const rx = 28.5;
    const ry = 19.5; // steep readable 3/4 isometric stopwatch dial
    const depth = 10;

    // 1. Extruded dark-navy stopwatch cylinder wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.84 || dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2 || nx > 0.25) c = 2;
          else if (nx < -0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Sculpted stopwatch top button & stem on upper rim
    for (let dy = -5; dy <= 1; dy++) {
      for (let dx = -4; dx <= 4; dx++) setPx(cx + dx, cy - ry - 1 + dy, dx < 0 ? 4 : 2);
    }
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7, dy / 2.2);
        if (d <= 1.0) setPx(cx + dx, cy - ry - 5 + dy, dy < 0 ? 5 : (dx < 0 ? 4 : 2));
      }
    }

    const remain = Math.max(0.08, 1.0 - u);
    const handAng = -Math.PI / 2 + u * TAU;
    const urgent = remain < 0.30 && (t % 4 < 2);

    // 3. Top clock dial face + shrinking red countdown sector
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const lit = -(nx * 0.52 + ny * 0.7);
        let c = 6;
        if (d > 0.79) {
          if (d > 0.92 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.35) c = 2;
          else c = 3;
        } else if (d > 0.73) {
          c = 1;
        } else {
          const a = (Math.atan2(ny, nx) + Math.PI / 2 + TAU) % TAU;
          const frac = a / TAU;
          if (frac >= u && d > 0.14) {
            if (Math.abs(frac - u) < 0.015 || frac > 0.985) c = 8;
            else if (urgent) c = d > 0.62 ? 10 : 9;
            else c = d > 0.62 ? 10 : (ny > 0.2 ? 8 : 9);
          } else {
            c = 6;
          }
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 4 cardinal tick marks (no numbers!)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      for (let r = 0.62; r <= 0.71; r += 0.02) {
        setPx(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 11);
      }
    }

    // 4. Raised 3D white clock pointer hand & pin
    const ca = Math.cos(handAng), sa = Math.sin(handAng);
    for (let r = -0.08; r <= 0.66; r += 0.015) {
      const px = cx + ca * rx * r;
      const py = cy + sa * ry * r;
      setPx(px, py + 1.5, 2); // shadow under raised pointer
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= (r > 0.5 ? 0 : 1)) {
            setPx(px + dx, py + dy, dx === 0 && dy === 0 ? 12 : 11);
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.0) setPx(cx + dx, cy + dy, d < 1.8 ? 12 : 11);
      }
    }

    // 1px dark navy outline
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
return battletimer_iso;
}
]);
