window.pixelBatch("2011-mono",[
function(){
const stalactite_mono = (() => {
  // 鍾乳石　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Pre-bake sculpted hanging limestone stalactite cluster
  const base = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Slight natural horizontal mineral ripple
      const w = Math.sin(y * 0.24) * 1.1 + (hash2(x >> 2, y >> 2) - 0.5) * 1.3;
      const topRidge = sdCap(x, y, 26, 26, 134, 26, 13.5, 13.0);
      const p1 = sdCap(x, y, 36, 30, 38, 66, 15.0, 5.2);   // left medium-short
      const p2 = sdCap(x, y, 60, 30, 57, 94, 15.0, 3.8);   // mid-left medium
      const p3 = sdCap(x, y, 87, 30, 86, 114, 17.5, 4.2);  // center-right LONGEST dripper
      const p4 = sdCap(x, y, 119, 30, 121, 80, 16.0, 4.4); // far right medium-short

      const d = smin(topRidge, Math.min(smin(p1, p2, 6), smin(p3, p4, 6)), 7) + w * 0.45;
      if (d > 0) continue;
      // Clean flattish cave-ceiling roof edge
      if (y < 18 + Math.sin(x * 0.14) * 3.0) continue;

      const idx = y * size + x;
      if (d > -2.7 || y < 21 + Math.sin(x * 0.14) * 3.0) {
        base[idx] = 2;
        continue;
      }

      // Compute shading per prong (cylindrical light from upper-left + vertical brown striations)
      const prongs = [
        [36 + (y - 30) * 0.05, 15 - clamp((y - 30) / 36, 0, 1) * 10],
        [60 - (y - 30) * 0.04, 15 - clamp((y - 30) / 64, 0, 1) * 11],
        [87 - (y - 30) * 0.02, 17.5 - clamp((y - 30) / 84, 0, 1) * 13],
        [119 + (y - 30) * 0.04, 16 - clamp((y - 30) / 50, 0, 1) * 11.5]
      ];
      let cx = 87, rad = 16, best = 999;
      for (const [pcx, prad] of prongs) {
        const dist = Math.abs(x - pcx) / Math.max(2, prad);
        if (dist < best) { best = dist; cx = pcx; rad = prad; }
      }
      const nx = clamp((x - cx) / Math.max(2.5, rad), -1, 1);
      // Light milky white left side, delicate engraved brown vertical shading right side
      let dens = (nx + 0.55) * 4.8 + clamp((y - 36) / 90, 0, 1) * 1.4;
      // Crisp bright milky specular rib slightly left of center
      if (nx > -0.58 && nx < -0.18) dens = Math.min(dens, 0.3);
      // Pale vertical limestone mineral streaks
      const streak = Math.sin(x * 0.95 + Math.sin(y * 0.12) * 1.5);
      if (streak > 0.78 && nx > -0.15) dens += 3.2;
      // Subtle recessed vertical crease between adjacent stalactites
      if (Math.abs(x - 48) < 2.2 && y > 32 && y < 56) dens += 5.5;
      if (Math.abs(x - 71) < 2.4 && y > 32 && y < 60) dens += 6.0;
      if (Math.abs(x - 104) < 2.4 && y > 32 && y < 58) dens += 5.8;
      // Deep subtle drip-tip shine right at longest point
      if (y > 106 && x > 82 && x < 88) dens = Math.max(0, dens - 2.0);
      base[idx] = tone(x, y, clamp(dens, 0, 13.5));
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawDrop(cx, cy, sx, sy) {
    const rx = Math.max(1, 7.5 * sx), ry = Math.max(1, 10.5 * sy);
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry * 1.3 - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // Teardrop equation (narrow top, plump bottom)
        const ny = (y - cy) / ry;
        if (ny < -1.15 || ny > 1.0) continue;
        const taper = ny < 0 ? clamp(1 + ny * 0.68, 0.15, 1) : 1;
        const nx = (x - cx) / (rx * taper);
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;
        if (r > 0.72 || ny > 0.8) plot(x, y, BLACK);
        else {
          // Bright glossy white droplet with tiny dark bottom meniscus
          if (ny > 0.45 && nx > 0.1) plot(x, y, bayer[y & 3][x & 3] < 8 ? BLACK : WHITE);
          else plot(x, y, WHITE);
        }
      }
    }
  }
  function glint(cx, cy) {
    for (let i = -3; i <= 3; i++) {
      plot(cx + i, cy, BLACK);
      plot(cx, cy + i, BLACK);
    }
    for (let i = -2; i <= 2; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = frame % 54;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const fill = pulse(t, 2, 29, 42, 43);
    if (fill > 0.12) {
      const fall = Math.max(0, t - 33);
      const scale = 1 - pulse(t, 37, 43, 44, 45);
      const dy = Math.round(fall * fall * 0.34);
      const cy = 117 + Math.round(fill * 6) + dy;
      if (cy < 145) {
        drawDrop(86, cy, (0.35 + fill * 0.65) * scale, fill * scale);
      }
    }
    if (t >= 21 && t <= 25) {
      glint(84, 52);
      glint(54, 48);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stalactite_mono;
},
function(){
const pitfall_mono = (() => {
  // 落とし穴　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Pre-bake craggy stratified pitfall earth rim & deep black pit mouth
  const base = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ang = Math.atan2(y - 80, x - 80);
      const bump = Math.sin(ang * 7) * 0.045 + Math.cos(ang * 13 + 0.8) * 0.025 + Math.sin(ang * 5 - 1.2) * 0.03;
      const rOut = Math.hypot((x - 80) / 62, (y - 82) / 40) - bump;
      if (rOut > 1.0) continue;

      const idx = y * size + x;
      if (rOut > 0.945) { base[idx] = 2; continue; }

      // Inner dark mouth opening (shifted down-slightly for oblique view showing back earth wall)
      const inBump = Math.sin(ang * 8 + 1.1) * 0.04 + Math.cos(ang * 11) * 0.022;
      const rWall = Math.hypot((x - 80) / 45, (y - 86) / 27) - inBump;
      const rVoid = Math.hypot((x - 80) / 36, (y - 95) / 19) - inBump * 0.5;

      if (rWall > 1.0) {
        // Outer lumpy soil mound rim (sunlit top-left, shaded lower-right)
        const dirLight = Math.cos(ang + 2.35);
        let dens = 2.0 + (1 - dirLight) * 2.8 + (rOut > 0.84 ? 3.0 : 0);
        // Soil clod stippling / pebble dots
        const blk = hash2(Math.floor(x / 3), Math.floor(y / 3));
        if (blk > 0.85) dens += 4.2;
        if (blk < 0.14 && dirLight > 0) dens = 0.0;
        // Crisp bright lip catching light right along front edge of pit
        if (rWall < 1.12 && y < 78) dens = 0.2;
        base[idx] = tone(x, y, clamp(dens, 0, 12));
      } else if (rVoid > 1.0) {
        // Steep stratified interior pit walls (horizontal geological soil layers darkening with depth!)
        const depth = clamp((1.0 - rWall) / 0.28 + (y > 86 ? 0.5 : 0), 0, 1);
        const strata = Math.sin((y + Math.sin(x * 0.12) * 3) * 0.72);
        let dens = 5.4 + clamp((y - 60) / 46, 0, 1) * 5.8 + (strata > 0.45 ? 3.5 : -1.4);
        // Vertical engraved dirt fissure cracks
        if (Math.abs(Math.sin(x * 0.34 + y * 0.04)) > 0.96 && y < 94) dens += 4.8;
        // Rim drop-lip shadow right under back edge
        if (rWall > 0.91 && y < 86) dens = 14.5;
        // Bright sunlit lip inside front bottom wall
        if (y > 106 && rWall > 0.82) dens -= 3.8;
        base[idx] = tone(x, y, clamp(dens, 1.5, 14.8));
      } else {
        // Abyssal pit bottom (rich black with ultra-subtle receding speck edges)
        const dEdge = clamp((rVoid - 0.75) / 0.25, 0, 1);
        base[idx] = dEdge > 0.3 ? tone(x, y, 13.5 + (1 - dEdge) * 3) : 2;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawClod(cx, cy, s) {
    if (s <= 0.15) return;
    const r = Math.max(1, Math.round(4.5 * s));
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j * 1.15);
        if (d > r + 0.2) continue;
        if (d > r - 1.2) plot(cx + i, cy + j, BLACK);
        else plot(cx + i, cy + j, (i + j < 0) ? WHITE : (bayer[(cy + j) & 3][(cx + i) & 3] < 8 ? BLACK : WHITE));
      }
    }
  }
  function drawDust(cx, cy) {
    const pts = [[0, -2], [-2, 0], [0, 0], [2, 0], [0, 2], [-1, -1], [1, 1]];
    for (const [dx, dy] of pts) plot(cx + dx, cy + dy, (dx === 0 && dy === 0) ? WHITE : BLACK);
  }

  return function(frame = 0) {
    const t = frame % 54;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const falls = [[52, 62, 6, 1], [104, 64, 24, -1], [44, 74, 37, 1]];
    for (const [sx, sy, delay, dir] of falls) {
      const a = (t + 54 - delay) % 54;
      if (a > 17) continue;
      const s = pulse(a, -1, 4, 11, 16);
      const cx = sx + Math.round(dir * a * 0.72);
      const cy = sy + Math.round(a * a * 0.14);
      // Clip gently inside hole area
      if (cy < 104) drawClod(cx, cy, s);
      if (a >= 7 && a < 14 && cy < 106) drawDust(cx + 2, cy - 4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pitfall_mono;
},
function(){
const icefloe_mono = (() => {
  // 浮氷　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdSeg(px, py, ax, ay, bx, by) {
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Polygonal flat ice floe (top snowy face + thick vertical fractured cliff sides)
  const topPts = [[22, 69], [52, 46], [96, 42], [134, 60], [138, 76], [108, 92], [54, 94], [24, 82]];
  const fullPts = [
    [22, 69], [52, 46], [96, 42], [134, 60], [138, 76],
    [136, 98], [106, 118], [54, 120], [26, 102]
  ];
  const spW = 128, spH = 92, spOX = 16, spOY = 36;
  const spBuf = new Uint8Array(spW * spH);
  const topMask = new Uint8Array(spW * spH);

  for (let j = 0; j < spH; j++) {
    for (let i = 0; i < spW; i++) {
      const x = spOX + i, y = spOY + j;
      const df = polyDist(x, y, fullPts);
      if (df < 0) continue;
      const idx = j * spW + i;
      if (df < 2.8) { spBuf[idx] = 2; continue; }

      const dt = polyDist(x, y, topPts);
      if (dt >= 0) {
        topMask[idx] = 1;
        // Flat snowy top surface: crisp white edge lip + airy pale icy sheen + subtle cracks
        let dens = 1.6 + clamp((x - 36) / 96, 0, 1) * 1.4;
        if (dt < 5.5) dens = 0.0; // crisp snowy rim
        const crack1 = sdSeg(x, y, 86, 52, 104, 72);
        const crack2 = sdSeg(x, y, 104, 72, 92, 92);
        const crack3 = sdSeg(x, y, 50, 68, 74, 75);
        if (crack1 < 1.1 || crack2 < 1.1 || crack3 < 0.9) dens = 14.0;
        spBuf[idx] = tone(x, y, dens);
      } else {
        // Thick vertical ice cliff side facing viewer with engraved vertical fracture facets
        const isEdge = dt > -2.4;
        if (isEdge) { spBuf[idx] = 2; continue; }
        let dens = 7.2 + clamp((x - 30) / 100, 0, 1) * 3.8 + clamp((y - 84) / 36, 0, 1) * 2.2;
        // Facet planes matching polygon bottom corners
        if (x < 54) dens -= 2.8; // left sunlit ice wall facet!
        else if (x > 106) dens += 1.6;
        // Vertical engraved fracture hatching & bright icy ridges
        const frac1 = sdSeg(x, y, 54, 94, 54, 120);
        const frac2 = sdSeg(x, y, 92, 92, 90, 118);
        const frac3 = sdSeg(x, y, 108, 92, 106, 118);
        const frac4 = sdSeg(x, y, 71, 93, 73, 113);
        const frac5 = sdSeg(x, y, 124, 83, 122, 105);
        if (frac1 < 1.2 || frac2 < 1.2 || frac3 < 1.2 || frac4 < 0.9 || frac5 < 0.9) dens = 15.0;
        else if (x % 6 === 0 && dens < 12) dens += 2.2;
        else if (x % 6 === 3 && x < 104) dens -= 1.8;
        spBuf[idx] = tone(x, y, clamp(dens, 1.5, 15.0));
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }

  return function(frame = 0) {
    const t = frame % 60;
    const angle = t * Math.PI / 30;
    const bob = Math.round(3.0 * Math.sin(angle));
    const inc = 0.08 * Math.cos(angle);
    const c = Math.cos(inc), s = Math.sin(inc);
    const sweep = pulse(t, 7, 17, 25, 37);
    const sweepX = 32 + (t - 7) * 3.1;

    data.fill(0);
    const cx = 80, cy = 80;
    for (let y = 26; y < 134; y++) {
      for (let x = 14; x < 146; x++) {
        const dx = x - cx, dy = y - (cy + bob);
        const si = Math.round(c * dx + s * dy + cx - spOX);
        const sj = Math.round(-s * dx + c * dy + cy - spOY);
        if (si < 0 || si >= spW || sj < 0 || sj >= spH) continue;
        const idx = sj * spW + si;
        const v = spBuf[idx];
        if (!v) continue;
        // Sweeping diagonal bright sheen passing across the top ice face
        if (topMask[idx] && sweep > 0) {
          const sx = spOX + si, sy = spOY + sj;
          if (Math.abs((sx + sy * 0.6) - (sweepX + 44)) < 8 * sweep) {
            plot(x, y, WHITE);
            continue;
          }
        }
        plot(x, y, v === 2 ? BLACK : WHITE);
      }
    }
    if (t >= 31 && t < 37) sparkle(108, 60 + bob, t === 34 ? 5 : 2);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icefloe_mono;
},
function(){
const tumbleweed_mono = (() => {
  // 回転草　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  function hash(n) {
    let h = Math.imul(n, 374761393);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Pre-bake a rich multi-layered interwoven twig sphere (airy hollow gaps between dry branches!)
  const spS = 140;
  const spBuf = new Uint8Array(spS * spS);
  const cx = spS / 2, cy = spS / 2;

  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < spS && yi >= 0 && yi < spS) spBuf[yi * spS + xi] = v;
  }
  function disk(x, y, r, v) {
    const u = Math.round(x), w = Math.round(y);
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 0.35) setPx(u + i, w + j, v);
      }
    }
  }
  function drawTwig(x0, y0, mx, my, x1, y1, rOut, darkCore) {
    const steps = 44;
    // Draw black ink outline first
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * my + t * t * y1;
      disk(x, y, rOut, 2);
    }
    // Draw crisp white or stippled dry-branch core inside
    if (rOut >= 2) {
      for (let i = 1; i < steps; i++) {
        const t = i / steps, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
        const y = u * u * y0 + 2 * u * t * my + t * t * y1;
        const col = (darkCore && (i & 1) === 0) ? 2 : 1;
        disk(x, y, 1, col);
      }
    }
  }

  // Layer 1: far recessed twigs inside the hollow ball (slightly darker core)
  for (let k = 0; k < 18; k++) {
    const a1 = hash(k * 7 + 1) * Math.PI * 2;
    const a2 = a1 + 1.5 + hash(k * 7 + 2) * 2.2;
    const r1 = 16 + hash(k * 7 + 3) * 34;
    const r2 = 16 + hash(k * 7 + 4) * 34;
    const ma = (a1 + a2) * 0.5 + (hash(k * 7 + 5) - 0.5) * 0.8;
    const mr = 8 + hash(k * 7 + 6) * 22;
    drawTwig(cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1,
             cx + Math.cos(ma) * mr, cy + Math.sin(ma) * mr,
             cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2, 2, true);
  }
  // Layer 2: mid-sphere curving brambles weaving over the interior
  for (let k = 18; k < 36; k++) {
    const a1 = hash(k * 11 + 1) * Math.PI * 2;
    const a2 = a1 + 1.2 + hash(k * 11 + 2) * 2.0;
    const r1 = 36 + hash(k * 11 + 3) * 20;
    const r2 = 34 + hash(k * 11 + 4) * 22;
    const ma = (a1 + a2) * 0.5;
    const mr = 46 + hash(k * 11 + 5) * 14;
    drawTwig(cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1,
             cx + Math.cos(ma) * mr, cy + Math.sin(ma) * mr,
             cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2, 2, k < 25);
  }
  // Layer 3: outer thorny protruding twig spurs so rolling reads unmistakably!
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2 + (hash(k * 13 + 3) - 0.5) * 0.25;
    const rStart = 38 + hash(k * 13 + 1) * 10;
    const rEnd = 52 + (k % 3 === 0 ? 11 : 6);
    const bent = a + (hash(k * 13 + 2) - 0.5) * 0.45;
    drawTwig(cx + Math.cos(a) * rStart, cy + Math.sin(a) * rStart,
             cx + Math.cos(a + 0.12) * ((rStart + rEnd) * 0.5), cy + Math.sin(a + 0.12) * ((rStart + rEnd) * 0.5),
             cx + Math.cos(bent) * rEnd, cy + Math.sin(bent) * rEnd, 2, false);
  }
  // Layer 4: bright foreground highlight loops
  for (let k = 0; k < 8; k++) {
    const a1 = k * 0.78 + 0.2;
    const a2 = a1 + 1.45;
    drawTwig(cx + Math.cos(a1) * 44, cy + Math.sin(a1) * 44,
             cx + Math.cos(a1 + 0.72) * 53, cy + Math.sin(a1 + 0.72) * 53,
             cx + Math.cos(a2) * 43, cy + Math.sin(a2) * 43, 2, false);
  }

  return function(frame = 0) {
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const hop = Math.round(-7 * Math.abs(Math.sin(a * 2.5)));
    const c = Math.cos(a), s = Math.sin(a);
    const dstCY = 82 + hop;

    data.fill(0);
    for (let y = 10; y < size - 6; y++) {
      const dy = y - dstCY;
      if (dy < -72 || dy > 72) continue;
      for (let x = 10; x < size - 10; x++) {
        const dx = x - 80;
        const si = Math.round(c * dx + s * dy + cx);
        const sj = Math.round(-s * dx + c * dy + cy);
        if (si < 0 || si >= spS || sj < 0 || sj >= spS) continue;
        const v = spBuf[sj * spS + si];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tumbleweed_mono;
},
function(){
const cattail_plain_mono = (() => {
  // ガマの穂　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdCap(px, py, ax, ay, bx, by, r1, r2) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - (r1 + (r2 - r1) * h);
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Curved leaf blade rasterizer (sword-shaped leaf with midrib engraving!)
  function makeLeaf(pts, wBase, shadeBias) {
    const buf = new Uint8Array(size * size);
    for (let y = 14; y < 148; y++) {
      for (let x = 14; x < 146; x++) {
        let minD = 999, bestT = 0, side = 0;
        for (let k = 0; k < pts.length - 1; k++) {
          const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
          const dx = bx - ax, dy = by - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
          const gx = k + t;
          const u = gx / (pts.length - 1);
          // Taper gracefully from base to needle point
          const hw = wBase * Math.sin(clamp(u, 0, 1) * Math.PI * 0.85 + 0.35) * (1 - u * 0.85);
          const dist = Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
          const sd = dist - Math.max(1.2, hw);
          if (sd < minD) {
            minD = sd;
            bestT = u;
            side = (x - (ax + dx * t)) * (-dy) + (y - (ay + dy * t)) * dx;
          }
        }
        if (minD > 0) continue;
        const idx = y * size + x;
        if (minD > -2.3) { buf[idx] = 2; continue; }
        // Crisp central leaf midrib vein
        if (Math.abs(side) < 2.8 && bestT < 0.82 && minD < -3.0) { buf[idx] = 1; continue; }
        let dens = (side > 0 ? shadeBias : shadeBias + 3.6) + (y > 120 ? 2.8 : 0);
        // Subtle parallel botanical blade lines
        if (Math.abs(side) > 10 && Math.abs(Math.floor(Math.abs(side))) % 7 === 0) dens += 2.0;
        buf[idx] = tone(x, y, clamp(dens, 1.0, 12.5));
      }
    }
    return buf;
  }

  // Layer 1: Secondary slender background reed blades
  const reedsBuf = makeLeaf([[81, 141], [77, 108], [72, 74], [69, 44]], 6.8, 5.2);
  const reedsBuf2 = makeLeaf([[84, 141], [92, 112], [102, 78], [109, 52]], 6.4, 3.8);
  for (let i = 0; i < reedsBuf.length; i++) if (reedsBuf2[i]) reedsBuf[i] = reedsBuf2[i];

  // Layer 2: Main slender stalk + velvety cylindrical cattail head + slender tip spike
  const spikeBuf = new Uint8Array(size * size);
  for (let y = 14; y < 146; y++) {
    for (let x = 56; x < 104; x++) {
      const stem = sdCap(x, y, 80, 141, 80, 72, 4.0, 3.6);
      const tip = sdCap(x, y, 80, 36, 80, 18, 2.0, 0.9);
      const head = sdCap(x, y, 80, 74, 80, 40, 10.6, 10.2);
      const d = Math.min(stem, tip, head);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.5) { spikeBuf[idx] = 2; continue; }

      if (head < 0) {
        // Plush dark velvety brown cattail cylinder with crisp left highlight rib
        const nx = clamp((x - 80) / 10.5, -1, 1);
        let dens = 8.4 + nx * 4.8;
        if (nx > -0.6 && nx < -0.22) dens = 2.8; // bright sunlit velvet sheen
        // Fine horizontal velvety stipple bands
        if ((y % 3 === 0) && nx > -0.2) dens += 2.2;
        if (y > 68 || y < 44) dens += 1.6;
        spikeBuf[idx] = tone(x, y, clamp(dens, 1.8, 14.5));
      } else if (tip < 0) {
        spikeBuf[idx] = tone(x, y, x < 80 ? 4.5 : 10.5);
      } else {
        // Bright left-lit green stalk
        spikeBuf[idx] = tone(x, y, x < 79 ? 2.2 : (x < 81 ? 5.8 : 9.4));
      }
    }
  }

  // Layer 3 & 4: Two gracefully arching foreground sword leaves
  const leftBuf = makeLeaf([[78, 141], [67, 118], [52, 92], [38, 66], [30, 48]], 7.5, 2.0);
  const rightBuf = makeLeaf([[84, 141], [96, 116], [112, 94], [126, 78], [134, 66]], 7.2, 1.6);

  function blitBend(buf, shiftFn) {
    for (let y = 14; y < 146; y++) {
      const dx = Math.round(shiftFn(y));
      for (let x = 14; x < 146; x++) {
        const v = buf[y * size + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 2 && tx < size - 2) data[y * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    const wind = t * Math.PI / 36;
    data.fill(0);
    blitBend(reedsBuf, y => Math.sin(wind + 1.0) * (142 - y) * 0.11);
    blitBend(spikeBuf, y => Math.sin(wind) * Math.pow(Math.max(0, 142 - y), 2) / 1450);
    blitBend(leftBuf, y => Math.sin(wind - 0.4) * (142 - y) * 0.13);
    blitBend(rightBuf, y => Math.sin(wind - 0.9) * (142 - y) * 0.12);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cattail_plain_mono;
},
function(){
const stonearch_mono = (() => {
  // 石のアーチ　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Pre-bake classical cut-stone semicircular arch with prominent keystone & low plinth pedestals
  const base = new Uint8Array(size * size);
  const cx = 80, archCY = 76;
  const innerR = 34, outerR = 57;

  // Moss patches (subtle organic engraved moss clusters)
  function isMoss(x, y) {
    const m1 = Math.hypot((x - 42) / 10, (y - 39) / 6.5) < 1;
    const m2 = Math.hypot((x - 118) / 8, (y - 79) / 7) < 1;
    const m3 = Math.hypot((x - 31) / 8, (y - 125) / 5.5) < 1;
    return m1 || m2 || m3;
  }

  for (let y = 14; y < 146; y++) {
    for (let x = 16; x < 144; x++) {
      let inside = false, edgeD = 999, blockKey = 0, isKeystone = false, isInnerWall = false, isPlinth = false;

      if (y <= archCY) {
        const dx = x - cx, dy = y - archCY;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(-dy, dx); // 0 right .. PI left
        // Prominent raised trapezoidal keystone at apex!
        const keyTop = Math.abs(dx) < (11 + (archCY - y - 34) * 0.22) && r >= innerR - 3 && r <= outerR + 6;
        if (keyTop) {
          inside = true;
          isKeystone = true;
          const kLeft = Math.abs(dx + (11 + (archCY - y - 34) * 0.22));
          const kRight = Math.abs(dx - (11 + (archCY - y - 34) * 0.22));
          const kTop = Math.abs(r - (outerR + 6));
          const kBot = Math.abs(r - (innerR - 3));
          edgeD = Math.min(kLeft, kRight, kTop, kBot);
        } else if (r >= innerR && r <= outerR) {
          inside = true;
          // Radial voussoir stone joint angles
          const seg = 9;
          const step = Math.PI / seg;
          const aMod = ang % step;
          const jointAng = Math.min(aMod, step - aMod) * r;
          edgeD = Math.min(r - innerR, outerR - r, jointAng);
          blockKey = Math.floor(ang / step) + 10;
          if (r < innerR + 5) isInnerWall = true;
        }
      } else {
        // Side pillars + stepped wider plinth pedestals
        const leftOuter = y > 120 ? 19 : 23;
        const leftInner = y > 120 ? 50 : 46;
        const rightInner = y > 120 ? 110 : 114;
        const rightOuter = y > 120 ? 141 : 137;
        const inL = x >= leftOuter && x <= leftInner && y <= 138;
        const inR = x >= rightInner && x <= rightOuter && y <= 138;
        if (inL || inR) {
          inside = true;
          const ol = inL ? leftOuter : rightInner;
          const or = inL ? leftInner : rightOuter;
          // Horizontal masonry courses
          const courseY = y - archCY;
          const isCap = courseY < 10; // cornice capital band under arch springline
          if (y > 120) {
            isPlinth = true;
            edgeD = Math.min(x - ol, or - x, y - 120, 138 - y);
            blockKey = inL ? 1 : 2;
          } else if (isCap) {
            edgeD = Math.min(x - ol, or - x, courseY, 10 - courseY);
            blockKey = inL ? 3 : 4;
          } else {
            const row = Math.floor((courseY - 10) / 11);
            const ry = (courseY - 10) % 11;
            const dH = Math.min(ry, 11 - ry);
            edgeD = Math.min(x - ol, or - x, dH, 120 - y);
            // Alternate split vertical joint on odd rows
            if (row & 1) {
              const mid = (ol + or) * 0.5;
              edgeD = Math.min(edgeD, Math.abs(x - mid));
              blockKey = row * 4 + (x < mid ? 1 : 2) + (inL ? 20 : 40);
            } else {
              blockKey = row * 4 + (inL ? 20 : 40);
            }
          }
          if (inR && x < rightInner + 5) isInnerWall = true;
        }
      }

      if (!inside) continue;
      const idx = y * size + x;
      // Bold outer border / crisp recessed mortar joint lines
      const isOuterBoundary =
        (y <= archCY && !isKeystone && (Math.hypot(x - cx, y - archCY) < innerR + 2.5 || Math.hypot(x - cx, y - archCY) > outerR - 2.5)) ||
        (y <= archCY && isKeystone && edgeD < 2.6) ||
        (y > archCY && y >= 135.5);

      if (isOuterBoundary || edgeD < 1.35) {
        base[idx] = 2;
        continue;
      }

      // Moss patch texture (rich stippled dark moss with bright top-left highlight dots)
      if (isMoss(x, y)) {
        const mn = hash2(x >> 1, y >> 1);
        base[idx] = mn > 0.65 ? 1 : tone(x, y, y < 38 || x < 31 ? 7.8 : 11.8);
        continue;
      }

      // Per-block tone variance (cut stone look!)
      const bTone = (hash2(blockKey, 7) - 0.5) * 2.2;
      let dens = 2.6 + bTone + clamp((x - 32) / 105, 0, 1) * 3.4 + clamp((y - 24) / 114, 0, 1) * 1.8;
      if (isKeystone) {
        dens = (x < cx - 1 ? 1.4 : (x < cx + 5 ? 3.8 : 6.8));
        if (edgeD < 3.5 && x < cx) dens = 0.0;
      }
      if (isInnerWall) dens += 4.2; // deep shadow inside arch opening!
      if (isPlinth && y < 124) dens = Math.max(0, dens - 2.4); // sunlit plinth bevel ledge
      // Chisel pits & weathered stone speckles
      const pit = hash2(x, y);
      if (pit > 0.94) dens += 5.5;
      else if (pit < 0.06 && x < 95) dens -= 2.0;
      base[idx] = tone(x, y, clamp(dens, 0.2, 13.8));
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  // Animated sand trickling from mortar joints in upper arch
  const grains = [[12, 62, 50], [19, 64, 48], [22, 63, 50], [46, 94, 48], [50, 96, 48]];
  return function(frame = 0) {
    const t = frame % 84;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    for (const [start, sx, sy] of grains) {
      const k = t - start;
      if (k < 0 || k > 22) continue;
      const yy = sy + Math.round(k * k * 0.19);
      const xx = sx + Math.round(Math.sin(k * 0.35) * 1.8);
      if (yy > 134) continue;
      plot(xx, yy, BLACK);
      plot(xx + 1, yy, BLACK);
      plot(xx, yy + 1, k > 15 ? BLACK : WHITE);
      plot(xx + 1, yy + 1, BLACK);
      if (k < 12) plot(xx, yy - 1, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stonearch_mono;
},
function(){
const chimney_mono = (() => {
  // 煙突　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 3/4 oblique red-brown brick chimney stack + overhanging flared cornice + pitch-black flue opening
  const shaftPts = [[49, 77], [103, 77], [116, 68], [116, 128], [103, 140], [49, 140]];
  const capTopPts = [[42, 65], [105, 65], [122, 54], [60, 54]];
  const fluePts = [[55, 63], [98, 63], [110, 56], [67, 56]];
  const capFrontPts = [[42, 65], [105, 65], [122, 54], [122, 68], [105, 78], [42, 78]];

  const base = new Uint8Array(size * size);
  for (let y = 50; y < 146; y++) {
    for (let x = 36; x < 128; x++) {
      const dTop = polyDist(x, y, capTopPts);
      const dCapF = polyDist(x, y, capFrontPts);
      const dShaft = polyDist(x, y, shaftPts);
      const idx = y * size + x;

      if (dTop >= 0) {
        if (dTop < 2.6) { base[idx] = 2; continue; }
        const dFlue = polyDist(x, y, fluePts);
        if (dFlue >= 0) {
          // Recessed pitch-black chimney mouth with subtle inner brick rim
          if (dFlue < 2.0 && y > 58) base[idx] = tone(x, y, 10.5);
          else base[idx] = 2;
          continue;
        }
        // Bright sunlit cornice top bevel
        base[idx] = tone(x, y, y < 58 ? 2.8 : 0.8);
        continue;
      }

      if (dCapF >= 0) {
        if (dCapF < 2.6) { base[idx] = 2; continue; }
        if (Math.abs(x - 105) < 1.8) { base[idx] = 2; continue; }
        if (x < 105) {
          const isMortar = Math.abs(x - 73) < 1.0;
          base[idx] = isMortar ? 1 : tone(x, y, y > 74 ? 5.6 : 2.2);
        } else {
          base[idx] = tone(x, y, 10.8);
        }
        continue;
      }

      if (dShaft >= 0) {
        if (dShaft < 2.6) { base[idx] = 2; continue; }
        if (Math.abs(x - 103) < 1.8) { base[idx] = 2; continue; }

        if (x < 103) {
          // Sunlit front brick face: staggered masonry courses
          const row = Math.floor((y - 78) / 9);
          const ry = (y - 78) % 9;
          const stag = (row & 1) * 11;
          const cxB = (x - 49 + stag) % 22;
          const mortar = ry < 1.4 || cxB < 1.4;
          if (mortar) { base[idx] = 2; continue; }
          const bVar = (hash2(Math.floor((x - 49 + stag) / 22), row) - 0.5) * 2.4;
          // Deep shadow right beneath overhanging cap lip
          const underLip = y < 83 ? (83 - y) * 1.4 : 0;
          const dens = clamp(3.6 + bVar + underLip + (ry > 6.5 ? 1.8 : 0) + (y > 128 ? 1.8 : 0), 0.6, 13.5);
          base[idx] = tone(x, y, dens);
        } else {
          // Shaded right side brick face (sloping perspective mortar joints)
          const u = (x - 103) / 13;
          const sy = y + u * 9;
          const row = Math.floor((sy - 78) / 9);
          const ry = (sy - 78) % 9;
          if (ry < 1.5) { base[idx] = 2; continue; }
          const bVar = (hash2(row, 99) - 0.5) * 1.8;
          const dens = clamp(10.2 + bVar + (y < 84 ? 2.4 : 0), 7.8, 13.6);
          base[idx] = tone(x, y, dens);
        }
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  // Strictly opaque 2-color rising woodcut smoke tuft that dissolves delicately with ordered Bayer dither!
  function drawSmokePuff(cx, cy, r, fade) {
    const puffs = [
      [0, 0, r * 0.92], [-r * 0.55, r * 0.14, r * 0.65],
      [r * 0.52, r * 0.12, r * 0.62], [-r * 0.25, -r * 0.42, r * 0.62],
      [r * 0.28, -r * 0.32, r * 0.55]
    ];
    const x0 = Math.max(8, Math.floor(cx - r * 1.4));
    const x1 = Math.min(size - 8, Math.ceil(cx + r * 1.4));
    const y0 = Math.max(8, Math.floor(cy - r * 1.2));
    const y1 = Math.min(60, Math.ceil(cy + r * 0.9));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let minD = 999;
        for (const [ox, oy, rr] of puffs) {
          const d = Math.hypot(x - (cx + ox), y - (cy + oy)) - rr;
          if (d < minD) minD = d;
        }
        if (minD > 0) continue;
        // As smoke fades out, thin it via opaque Bayer cutout (no alpha!)
        if (fade > 0.05 && bayer[y & 3][x & 3] < fade * 15.5) continue;
        // Crisp 1-2px stippled outline rim fading into light puffy cloud interior
        if (minD > -1.9) {
          if (y > cy || bayer[y & 3][x & 3] < 13) plot(x, y, BLACK);
          else plot(x, y, WHITE);
        } else {
          // Billowing bright sunlit upper cloud, soft grey lower belly
          const light = (y - cy) / Math.max(1, r);
          const d = light > 0.22 ? 6.2 : light > -0.1 ? 2.6 : 0.4;
          plot(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 64;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    // Two rising tufts of chimney smoke matching 16bit cycle
    for (let j = 1; j >= 0; j--) {
      const k = (t + j * 32) % 64;
      if (k >= 62) continue;
      const rad = 5 + 14 * Math.sin(Math.PI * k / 64);
      const fade = k > 38 ? (k - 38) / 24 : 0;
      const sx = 82 + Math.round(k * 0.25 + 4.5 * Math.sin(k / 7.5));
      const sy = 55 - Math.round(k * 0.56);
      drawSmokePuff(sx, sy, rad, fade);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chimney_mono;
},
function(){
const doghouse_mono = (() => {
  // 犬小屋　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdSeg(px, py, ax, ay, bx, by) {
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // 3/4 oblique plank-sided wooden doghouse with red pitched gable roof & dark arched doorway
  const roofLeft = [[20, 74], [55, 29], [95, 26], [56, 78]];
  const roofRight = [[95, 26], [139, 75], [134, 82], [95, 36]];
  const gableFront = [[62, 74], [95, 33], [128, 74], [128, 128], [62, 128]];
  const wallLeft = [[30, 77], [62, 74], [62, 128], [30, 114]];
  const base = new Uint8Array(size * size);

  for (let y = 20; y < 138; y++) {
    for (let x = 14; x < 146; x++) {
      const dRL = polyDist(x, y, roofLeft);
      const dRR = polyDist(x, y, roofRight);
      const dGF = polyDist(x, y, gableFront);
      const dWL = polyDist(x, y, wallLeft);
      const idx = y * size + x;

      if (dRL >= 0) {
        if (dRL < 2.8) { base[idx] = 2; continue; }
        // Engraved red roof shingle rows sloping back toward ridge
        const row = (y - 28) % 9;
        const off = (Math.floor((y - 28) / 9) & 1) * 7;
        const seam = row < 1.3 || ((x + off + Math.round((y - 28) * 0.65)) % 14 < 1.1);
        if (seam) { base[idx] = 2; continue; }
        let dens = 4.2 + (y - 28) * 0.055 + (row > 6.5 ? 2.6 : 0);
        if (x > 84 && y < 35) dens = 1.6;
        base[idx] = tone(x, y, clamp(dens, 1.0, 11.8));
        continue;
      }

      if (dRR >= 0) {
        if (dRR < 2.6) { base[idx] = 2; continue; }
        base[idx] = tone(x, y, y < 38 ? 6.0 : 11.5);
        continue;
      }

      if (dGF >= 0) {
        if (dGF < 2.8) { base[idx] = 2; continue; }
        // Rounded dark arched doghouse entry doorway
        const dx = x - 95, dy = y - 92;
        const inArch = (y <= 92 && Math.hypot(dx, dy) < 19) || (y > 92 && Math.abs(dx) < 19 && y < 126);
        const archEdge = (y <= 92 && Math.hypot(dx, dy) < 21.8) || (y > 92 && Math.abs(dx) < 21.8 && y < 128);
        if (inArch) {
          // Subtle recessed wooden floor lip inside dark doorway
          if (y > 117) base[idx] = tone(x, y, 10.2 + (y - 117) * 0.5);
          else base[idx] = 2;
          continue;
        }
        if (archEdge) { base[idx] = 2; continue; }
        // Crisp sunlit front vertical planks
        const plank = Math.abs((x - 62) % 10);
        if (plank < 1.1) { base[idx] = 2; continue; }
        // Deep cast eave shadow beneath gable triangle
        const eave = sdSeg(x, y, 62, 74, 95, 33);
        const eave2 = sdSeg(x, y, 95, 33, 128, 74);
        let dens = 1.4 + (plank > 8.2 ? 1.8 : 0) + (y > 118 ? 1.8 : 0);
        if (Math.min(eave, eave2) < 6.5) dens += 6.2;
        base[idx] = tone(x, y, clamp(dens, 0.2, 12.2));
        continue;
      }

      if (dWL >= 0) {
        if (dWL < 2.8) { base[idx] = 2; continue; }
        // Left shaded horizontal weatherboard planks following perspective slope
        const u = (62 - x) / 32;
        const sy = y - u * 4;
        const row = (sy - 74) % 9;
        if (row < 1.4) { base[idx] = 2; continue; }
        const underRoof = (y - (74 + u * 3)) < 6.5 ? 5.2 : 0;
        let dens = 5.4 + u * 2.2 + underRoof + (row > 6.5 ? 2.0 : 0);
        base[idx] = tone(x, y, clamp(dens, 3.0, 13.8));
      }
    }
  }

  // Pre-bake hanging wooden blank nameplate sprite (pivots at 95, 48)
  const tagW = 36, tagH = 22, tagOX = 77, tagOY = 47;
  const tagBuf = new Uint8Array(tagW * tagH);
  for (let j = 0; j < tagH; j++) {
    for (let i = 0; i < tagW; i++) {
      const x = tagOX + i, y = tagOY + j;
      // Twin hanging cords from apex nail
      const c1 = sdSeg(x, y, 95, 48, 86, 56);
      const c2 = sdSeg(x, y, 95, 48, 104, 56);
      if ((c1 < 1.0 || c2 < 1.0) && y < 56) { tagBuf[j * tagW + i] = 2; continue; }
      // Nail dot at top
      if (Math.hypot(x - 95, y - 48) < 2.1) { tagBuf[j * tagW + i] = 2; continue; }
      // Blank wooden plaque
      if (x >= 80 && x <= 110 && y >= 55 && y <= 66) {
        const edge = x <= 82 || x >= 108 || y <= 57 || y >= 64;
        if (edge) tagBuf[j * tagW + i] = 2;
        else tagBuf[j * tagW + i] = tone(x, y, (y === 63 ? 3.5 : (y === 60 && x > 86 && x < 104 ? 2.2 : 0.4)));
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const breeze = Math.sin(t * Math.PI / 18) * (0.14 + 0.14 * Math.sin(t * Math.PI / 72));
    const c = Math.cos(breeze), s = Math.sin(breeze);
    const cx = 95, cy = 48;
    for (let y = 44; y < 74; y++) {
      for (let x = 74; x < 116; x++) {
        const dx = x - cx, dy = y - cy;
        const si = Math.round(c * dx + s * dy + cx - tagOX);
        const sj = Math.round(-s * dx + c * dy + cy - tagOY);
        if (si < 0 || si >= tagW || sj < 0 || sj >= tagH) continue;
        const v = tagBuf[sj * tagW + si];
        if (v) plot(x, y, v === 2 ? BLACK : WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return doghouse_mono;
},
function(){
const pyramid_mono = (() => {
  // ピラミッド　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdSeg(px, py, ax, ay, bx, by) {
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  // Crisp 3D sandstone pyramid: sunlit bright left face, deep engraved shadow right face
  const leftFace = [[80, 26], [19, 118], [94, 134]];
  const rightFace = [[80, 26], [94, 134], [141, 112]];
  const doorX0 = 56, doorX1 = 76, doorY0 = 104, doorY1 = 128;

  const base = new Uint8Array(size * size);
  for (let y = 22; y < 140; y++) {
    for (let x = 14; x < 146; x++) {
      const dL = polyDist(x, y, leftFace);
      const dR = polyDist(x, y, rightFace);
      const idx = y * size + x;

      if (dL >= 0) {
        if (dL < 2.8) { base[idx] = 2; continue; }
        // Carved sandstone doorway surround on lower sunlit face
        const inFrame = x >= doorX0 - 4 && x <= doorX1 + 4 && y >= doorY0 - 4 && y <= doorY1 + 2;
        if (inFrame) {
          const inDoor = x >= doorX0 && x <= doorX1 && y >= doorY0 && y <= doorY1;
          if (inDoor) base[idx] = 2; // pitch-black tomb interior behind sliding slab!
          else base[idx] = tone(x, y, (y < doorY0 || x < doorX0) ? 2.0 : 8.5);
          continue;
        }
        // Horizontal sandstone block courses sloping subtly
        const courseY = y - 26;
        const row = Math.floor(courseY / 9);
        const ry = courseY % 9;
        const stag = (row & 1) * 9;
        const mort = ry < 1.2 || ((x + stag) % 18 < 1.1 && hash2(Math.floor((x + stag) / 18), row) > 0.35);
        if (mort) { base[idx] = tone(x, y, 8.8); continue; }
        // Sunlit warm pyramid face (bright golden capstone top, subtle course variance)
        const bVar = (hash2(Math.floor((x + stag) / 18), row) - 0.5) * 1.8;
        let dens = (y < 42 ? 0.4 : 1.6) + bVar + clamp((y - 36) / 100, 0, 1) * 2.2;
        if (ry > 6.8) dens += 1.4;
        if (x < 34 && y > 100) dens += 1.8;
        base[idx] = tone(x, y, clamp(dens, 0.0, 9.5));
      } else if (dR >= 0) {
        if (dR < 2.8) { base[idx] = 2; continue; }
        // Deep shaded right face sloping perspective courses
        const u = (x - 80) / 61;
        const sy = y + u * 22;
        const row = Math.floor((sy - 26) / 9);
        const ry = (sy - 26) % 9;
        const mort = ry < 1.3 || ((x + (row & 1) * 8) % 16 < 1.1 && row > 2);
        if (mort) { base[idx] = 2; continue; }
        const bVar = (hash2(Math.floor(x / 16), row) - 0.5) * 1.8;
        let dens = (y < 42 ? 5.2 : 9.4) + bVar + u * 2.0;
        base[idx] = tone(x, y, clamp(dens, 4.5, 13.8));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    // Heavy carved stone slab door slowly slides upward and descends!
    const rise = Math.round(18 * pulse(t, 9, 29, 44, 65));
    for (let y = doorY0; y <= doorY1; y++) {
      const sy = y + rise;
      if (sy > doorY1) continue;
      for (let x = doorX0; x <= doorX1; x++) {
        const edge = x === doorX0 || x === doorX1 || y === doorY0 || sy === doorY1;
        if (edge) { data[y * size + x] = BLACK; continue; }
        const groove = ((sy - doorY0) % 6 === 0);
        const d = groove ? 9.5 : (x < doorX0 + 5 ? 1.5 : 4.2);
        data[y * size + x] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pyramid_mono;
},
function(){
const gazebo_mono = (() => {
  // あずまや　12fps・78コマ
  const canvas = document.createElement("canvas");
  const size = 160;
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
  function sdSeg(px, py, ax, ay, bx, by) {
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = sdSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }

  const roofPts = [[80, 26], [140, 62], [116, 68], [80, 72], [44, 68], [20, 62]];
  const basePts = [[32, 118], [128, 118], [128, 126], [112, 138], [48, 138], [32, 126]];
  const base = new Uint8Array(size * size);

  function rectPx(x0, y0, x1, y1, densFn, border = 2) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x < x0 + border || x > x1 - border || y < y0 + border || y > y1 - border;
        base[y * size + x] = edge ? 2 : tone(x, y, densFn(x, y));
      }
    }
  }

  // Background subtle recessed wooden back railing & inner floor shadow
  rectPx(46, 98, 114, 118, (x, y) => (Math.abs((x - 46) % 8) < 2 && y > 102 ? 12 : 7.5), 2);
  // Two slender far interior posts
  rectPx(52, 71, 60, 116, x => x < 55 ? 3.5 : 8.5, 2);
  rectPx(100, 71, 108, 116, x => x < 103 ? 4.5 : 9.8, 2);
  // Left & right low slatted balustrades (front center opening left wide clear!)
  rectPx(33, 98, 53, 118, (x, y) => (y < 103 ? 1.8 : ((x - 33) % 6 < 2 ? 11.5 : 3.2)), 2);
  rectPx(107, 98, 127, 118, (x, y) => (y < 103 ? 2.8 : ((x - 107) % 6 < 2 ? 13.0 : 5.8)), 2);
  // Two sturdy front outer wooden columns
  rectPx(30, 67, 40, 120, x => x < 34 ? 1.2 : 6.2, 2);
  rectPx(120, 67, 130, 120, x => x < 124 ? 2.5 : 8.6, 2);
  // Horizontal eave tie beam
  rectPx(29, 64, 131, 74, (_, y) => y < 68 ? 5.2 : 10.5, 2);

  // Octagonal elevated wooden deck platform with plank seams
  for (let y = 114; y < 142; y++) {
    for (let x = 28; x < 132; x++) {
      const d = polyDist(x, y, basePts);
      if (d < 0) continue;
      if (d < 2.6) { base[y * size + x] = 2; continue; }
      if (y < 124) {
        base[y * size + x] = tone(x, y, (y % 4 === 0) ? 7.5 : 1.6);
      } else {
        base[y * size + x] = tone(x, y, (x < 50 ? 6.8 : (x > 110 ? 12.2 : 9.4)) + (y > 133 ? 2.2 : 0));
      }
    }
  }

  // Pointed verdigris octagonal roof with radial hip ribs & finial ball on top
  for (let y = 14; y < 74; y++) {
    for (let x = 16; x < 144; x++) {
      // Ornamental ball finial apex
      const df = Math.hypot(x - 80, y - 20) - 6.0;
      const dStem = sdSeg(x, y, 80, 23, 80, 29) - 2.6;
      if (df <= 0 || dStem <= 0) {
        const dd = Math.min(df, dStem);
        base[y * size + x] = dd > -1.9 ? 2 : tone(x, y, x < 79 && y < 20 ? 0.5 : 7.8);
        continue;
      }
      const d = polyDist(x, y, roofPts);
      if (d < 0) continue;
      if (d < 2.8) { base[y * size + x] = 2; continue; }
      // Radial hip ribs dividing facets
      const rib1 = sdSeg(x, y, 80, 26, 44, 68);
      const rib2 = sdSeg(x, y, 80, 26, 80, 72);
      const rib3 = sdSeg(x, y, 80, 26, 116, 68);
      if (Math.min(rib1, rib2, rib3) < 1.5) { base[y * size + x] = 2; continue; }
      // Shaded facet panels (left bright sunlit -> right deeper woodcut verdigris)
      const dx = x - 80, t = (y - 26) / 46;
      const xR1 = -36 * t, xR2 = 0, xR3 = 36 * t;
      let dens;
      if (dx < xR1) dens = 2.6;
      else if (dx < xR2) dens = 5.4;
      else if (dx < xR3) dens = 8.4;
      else dens = 11.4;
      // Engraved roof shingle horizontal lines
      if ((y - 26) % 7 < 1.2) dens += 3.2;
      if (d < 5.5 && y > 62) dens += 2.2;
      base[y * size + x] = tone(x, y, clamp(dens, 0.8, 13.8));
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function drawDrop(cx, cy, s) {
    if (s <= 0.2) return;
    const rx = 4.2 * s, ry = 5.8 * s;
    for (let j = -Math.ceil(ry) - 1; j <= Math.ceil(ry) + 1; j++) {
      for (let i = -Math.ceil(rx) - 1; i <= Math.ceil(rx) + 1; i++) {
        const ny = j / ry, taper = ny < 0 ? clamp(1 + ny * 0.65, 0.2, 1) : 1;
        const r = Math.hypot(i / (rx * taper), ny);
        if (r > 1.0) continue;
        if (r > 0.65) plot(cx + i, cy + j, BLACK);
        else plot(cx + i, cy + j, WHITE);
      }
    }
  }

  const drips = [[26, 5], [134, 21], [44, 42]];
  return function(frame = 0) {
    const t = frame % 78;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    for (const [dx, offset] of drips) {
      const k = t - offset;
      if (k < 0 || k > 32) continue;
      const s = pulse(k, -1, 16, 27, 33);
      const y = (dx === 44 ? 73 : 66) + Math.round(Math.pow(Math.max(0, k - 17), 2) * 0.30);
      if (y < 142) drawDrop(dx, y, s);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gazebo_mono;
}
]);
