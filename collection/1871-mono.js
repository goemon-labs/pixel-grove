window.pixelBatch("1871-mono",[
function(){
const fruitjelly_mono = (() => {
  // ゼリー　12fps・56コマ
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const wobble = 0.65 + 0.35 * Math.cos(a);
    const shiftFn = y => Math.max(0, 126 - y) * 0.085 * wobble * Math.sin(3 * a + (y - 126) * 0.012);

    const cx = 78;
    for (let y = 30; y <= 130; y++) {
      const sh = shiftFn(y);
      const v = clamp((y - 34) / 88, 0, 1);
      // Flared scalloped jelly mold silhouette (wider at bottom)
      const baseHW = 40 + v * 20;
      const scallopAmp = 2.6 + v * 3.0;
      const topCenterY = 44;
      const topRY = 15;
      const botCenterY = 114;
      const botRY = 16;

      for (let x = 10; x <= 146; x++) {
        const lx = x - cx - sh;
        const b = bayer[y & 3][x & 3];
        const idx = y * size + x;

        // Top flat glossy oval face
        const dTop = Math.hypot(lx / 41, (y - topCenterY) / topRY);
        if (dTop <= 1.02) {
          if (dTop > 0.90) {
            data[idx] = BLACK;
          } else {
            let d = 4.2 + (lx / 41) * 2.8 + ((y - topCenterY) / topRY) * 1.4;
            // Subtle fluted inner scallop hints along top edge
            if (Math.abs(dTop - 0.80) < 0.08 && y < topCenterY) d += 2.2;
            // Crisp lag-animated white gloss highlight on flat jelly top!
            const gx = lx + 12 - Math.cos(3 * a) * 4.5;
            const gy = y - (topCenterY - 2);
            if (Math.hypot(gx / 13, gy / 5.2) < 1.0) d = 0.0;
            else if (Math.hypot((lx - 14) / 8, (y - 45) / 2.6) < 1.0) d = 1.2;
            data[idx] = b < d ? BLACK : WHITE;
          }
          continue;
        }

        // Body vertical pleated dome
        if (y <= topCenterY - 1) continue;
        // Scalloped lower curve along front bottom edge
        const botDrop = Math.sqrt(Math.max(0, 1 - Math.min(1, (lx / baseHW) ** 2))) * botRY;
        const waveScallop = Math.cos((lx / baseHW) * Math.PI * 5.0);
        const effBot = botCenterY + botDrop + waveScallop * 2.2 * clamp(1 - Math.abs(lx / baseHW) * 0.4, 0, 1);
        const effHW = baseHW + scallopAmp * (0.4 + 0.6 * Math.sin(v * Math.PI * 0.5)) * (lx < 0 ? 1 : 1);

        if (y > effBot + 1 || Math.abs(lx) > effHW) continue;

        const isSideEdge = effHW - Math.abs(lx) < 2.9;
        const isBotEdge = effBot - y < 2.9;
        if (isSideEdge || isBotEdge) {
          data[idx] = BLACK;
          continue;
        }

        // Vertical wavy fluted jelly ribs alternating bright translucent & rich dark halftone!
        const angleF = Math.asin(clamp(lx / effHW, -1, 1));
        const pleatPhase = angleF * 6.0;
        const pleatVal = Math.cos(pleatPhase); // +1 ridge, -1 valley

        let d = 6.2 + (lx / effHW) * 2.8 + v * 1.4;
        // Sculpted wavy pleat contrast
        if (pleatVal < -0.35) d += 4.8; // dark vertical flute crease
        else if (pleatVal > 0.55) d -= 3.2; // bright translucent rib crest

        // Crisp inner specular window streaks glowing inside left translucent ribs!
        if (lx > -34 && lx < -23 && v > 0.16 && v < 0.72 && pleatVal > 0.25) {
          d = 0.0;
        }
        if (lx > -16 && lx < -8 && v > 0.20 && v < 0.52 && pleatVal > 0.35) {
          d = 0.6;
        }
        // Dark crisp rim line between top flat face and fluted side
        if (dTop < 1.12) d = 14;
        // Soft reflected translucent glow along lower base curve
        if (y > effBot - 9 && y < effBot - 4 && pleatVal > 0) d = Math.min(d, 3.0);

        data[idx] = b < d ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fruitjelly_mono;
},
function(){
const applepie_mono = (() => {
  // アップルパイ　12fps・68コマ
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

  // Right-pointing triangular pie slice matching studio/16bit/applepie.js
  const topPts = [[41, 48], [140, 86], [20, 104]];
  const sidePts = [[20, 104], [140, 86], [140, 99], [44, 134], [19, 124]];
  const crustBackPts = [[41, 42], [20, 100], [15, 118], [20, 126], [33, 122], [34, 99], [48, 52]];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const dTop = polyDist(x, y, topPts);
      const dSide = polyDist(x, y, sidePts);
      const dCrust = polyDist(x, y, crustBackPts);

      // Scalloped fluted left back crust ridge
      const flute = Math.sin((y - 48) * 0.45) * 3.0;
      const dCrustWavy = dCrust + flute * (x < 40 ? 0.8 : 0.3);

      // 1. Thick fluted back crust
      if (dCrustWavy > -0.2 && x < 52 && y > 44 && y < 126) {
        if (dCrustWavy < 2.6) base[idx] = 2;
        else {
          const ridge = Math.sin((y - 48) * 0.45);
          let d = 3.8 + (ridge < -0.2 ? 4.2 : -1.4) + (y > 95 ? 2.5 : 0);
          if (x < 28 && ridge > 0.3) d = 0.0;
          base[idx] = b < d ? 2 : 1;
        }
        continue;
      }

      // 2. Top woven lattice pie crust face
      if (dTop > -0.2) {
        if (dTop < 2.7) {
          base[idx] = 2;
          continue;
        }
        // Lattice grid coordinates along perspective surface
        const u = (x * 0.85 + y * 0.52) / 14;
        const v = (x * 0.55 - y * 0.83) / 14;
        const fu = u - Math.floor(u);
        const fv = v - Math.floor(v);
        const onU = fu < 0.62;
        const onV = fv < 0.62;
        const cellParity = (Math.floor(u) + Math.floor(v)) & 1;

        let d = 12.2; // deep jammy apple peek-through gap!
        if (onU && onV) {
          // Over/under woven lattice strip!
          const topIsU = cellParity === 0;
          const pos = topIsU ? fu / 0.62 : fv / 0.62;
          const cross = topIsU ? fv / 0.62 : fu / 0.62;
          d = 3.0 + Math.abs(pos - 0.5) * 4.5 + (cross < 0.16 || cross > 0.84 ? 4.5 : 0);
          if (pos > 0.2 && pos < 0.52) d = 0.5;
        } else if (onU) {
          const pos = fu / 0.62;
          if (pos < 0.12 || pos > 0.88) d = 14.5;
          else d = 3.4 + pos * 3.0;
        } else if (onV) {
          const pos = fv / 0.62;
          if (pos < 0.12 || pos > 0.88) d = 14.5;
          else d = 4.2 + pos * 3.2;
        } else {
          // Dark caramelized apple filling peeking through square lattice holes!
          d = 12.8;
        }
        base[idx] = b < d ? 2 : 1;
        continue;
      }

      // 3. Cutaway front side showing stewed apple slices & thick bottom crust!
      if (dSide > -0.2) {
        if (dSide < 2.8) {
          base[idx] = 2;
          continue;
        }
        const topEdgeY = 101 - ((x - 24) / 110) * 15;
        const botEdgeY = 130 - ((x - 46) / 88) * 32;
        const frac = clamp((y - topEdgeY) / Math.max(8, botEdgeY - topEdgeY), 0, 1);

        if (frac < 0.16) {
          // Thin upper crust lip
          base[idx] = b < 2.2 ? 2 : 1;
        } else if (frac > 0.72) {
          // Thick golden bottom pie crust!
          if (frac < 0.78) base[idx] = 2;
          else base[idx] = b < (4.2 + (frac - 0.78) * 10) ? 2 : 1;
        } else {
          // Stewed apple slice layers with glossy light chunks & dark cinnamon syrup!
          const chunk = Math.sin(x * 0.22 + Math.sin(frac * 5) * 1.4);
          const layer = Math.sin(frac * Math.PI * 3.0);
          let d = 5.5 + (chunk < -0.25 ? 5.8 : -2.0) + (layer > 0.6 ? 4.0 : 0);
          if (chunk > 0.45 && Math.abs(layer) < 0.5) d = 0.8;
          base[idx] = b < d ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 68;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Two slender rising steam wisps matching 16bit applepie timing
    for (const [sx, sy0, lag] of [[60, 74, 0], [88, 78, 22]]) {
      const age = (t + lag) % 34;
      if (age > 25) continue;
      const h = Math.round(24 * Math.sin(age * Math.PI / 26));
      for (let j = 0; j < h; j++) {
        const py = sy0 - Math.round(age * 0.75) - j;
        const px = sx + Math.round(Math.sin((j - age) * 0.28) * 4.5);
        plot(px - 2, py, BLACK);
        plot(px - 1, py, WHITE);
        plot(px, py, WHITE);
        if (j < h * 0.6) plot(px + 1, py, WHITE);
        plot(px + (j < h * 0.6 ? 2 : 1), py, BLACK);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return applepie_mono;
},
function(){
const peas_mono = (() => {
  // グリーンピース　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Draw crisp glossy 1-bit spherical pea with bright specular window and shaded belly
  function drawPea(cx, cy, r) {
    const ri = Math.ceil(r) + 1;
    for (let j = -ri; j <= ri; j++) {
      for (let i = -ri; i <= ri; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        const px = Math.round(cx + i), py = Math.round(cy + j);
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        if (d > r - 2.3) {
          data[py * size + px] = BLACK;
        } else {
          const nx = i / r, ny = j / r;
          const b = bayer[py & 3][px & 3];
          let den = 4.2 + (nx * 0.6 + ny * 0.8) * 5.2;
          // Glossy top-left highlight spot!
          const spec = Math.hypot(nx + 0.34, ny + 0.34);
          if (spec < 0.32) den = 0.0;
          else if (spec < 0.50) den = 1.6;
          // Subtle reflected rim bottom-right
          if (d > r - 4.0 && ny > 0.35 && nx > -0.3) den = Math.min(den, 2.5);
          data[py * size + px] = b < den ? BLACK : WHITE;
        }
      }
    }
  }

  // Upper pod half pivoting at hinge (124, 57)
  function drawUpperPod(angle) {
    const hx = 124, hy = 57;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let y = 16; y <= 118; y++) {
      for (let x = 14; x <= 144; x++) {
        const lx = (x - hx) * cos + (y - hy) * sin + hx;
        const ly = -(x - hx) * sin + (y - hy) * cos + hy;
        if (lx < 20 || lx > 138) continue;
        const u = (lx - 20) / 118;
        // Arched curved peapod upper lid tapering sharply at left tip & stem at right
        const spineY = 98 - Math.pow(u, 0.85) * 44 - Math.sin(u * Math.PI) * 18;
        const thickness = 15 + Math.sin(u * Math.PI) * 17;
        const dy = ly - spineY;
        if (dy > 2 || dy < -thickness) continue;
        // Taper stem tip at far right
        const distTop = dy + thickness;
        const distBot = 2 - dy;
        const b = bayer[y & 3][x & 3];
        if (distTop < 2.8 || distBot < 2.4 || u < 0.03 || u > 0.97) {
          data[y * size + x] = BLACK;
        } else {
          // Dark concave interior lip along bottom, light sunlit arch along top
          const v = distTop / (thickness + 2);
          let d = 2.0 + v * 7.2 + u * 1.4;
          if (v > 0.14 && v < 0.34 && u > 0.12 && u < 0.82) d = 0.4; // sunlit outer crease highlight
          if (v > 0.72) d += 3.5; // deep interior recess behind peas
          data[y * size + x] = b < d ? BLACK : WHITE;
        }
      }
    }
  }

  // Lower front peapod cup (static)
  const lower = new Uint8Array(size * size);
  for (let y = 40; y <= 132; y++) {
    for (let x = 14; x <= 144; x++) {
      if (x < 17 || x > 139) continue;
      const u = (x - 17) / 122;
      const topRim = 104 - u * 44 - Math.sin(u * Math.PI) * 4;
      const belly = 108 - u * 40 + Math.sin(u * Math.PI) * 32;
      if (y < topRim || y > belly) continue;
      const distTop = y - topRim;
      const distBot = belly - y;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (distTop < 2.8 || distBot < 3.0 || u < 0.025 || u > 0.975) {
        lower[idx] = 2;
      } else {
        const v = distTop / Math.max(4, belly - topRim);
        // Sculpted curved peapod ridge highlights & deep green underside hatching
        let d = 2.8 + v * 7.8;
        if (v < 0.22 && u > 0.08 && u < 0.86) d = 0.3; // crisp sunlit pod lip!
        // Faint rounded bump shading matching the 4 peas nestled inside!
        const bump = Math.sin(u * Math.PI * 4.2);
        if (v > 0.22 && v < 0.70) {
          d += bump < -0.35 ? 2.6 : (bump > 0.4 ? -1.8 : 0);
        }
        if (v > 0.76) d += 2.8;
        // Thin diagonal engraving lines near bottom curve
        if (v > 0.65 && ((x + y * 2) % 5 === 0) && v < 0.92) d += 2.2;
        lower[idx] = b < d ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const open = pulse(t, 4, 25, 41, 64);

    // 1. Open upper shell hinges upward from right stem
    drawUpperPod(0.18 * open + 0.03);

    // 2. Four plump glossy peas lined up diagonally along the open pod, rising in sequence!
    for (let j = 0; j < 4; j++) {
      const up = pulse(t - j * 4, 6, 18, 26, 47);
      const px = 47 + j * 21;
      const py = 86 - j * 8.5 - up * 9 - open * 3;
      drawPea(px, py, 13.5);
    }

    // 3. Front lower pod shell
    for (let i = 0; i < lower.length; i++) {
      if (lower[i]) data[i] = lower[i] === 2 ? BLACK : WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peas_mono;
},
function(){
const beetroot_mono = (() => {
  // ビーツ　12fps・72コマ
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

  // Helper to evaluate a veined leaf ellipse rotated at angle around stem attach
  function sampleLeaf(x, y, cx, cy, rx, ry, ang, veinSide) {
    const dx = x - cx, dy = y - cy;
    const c = Math.cos(ang), s = Math.sin(ang);
    const lx = dx * c + dy * s;
    const ly = -dx * s + dy * c;
    const d = Math.hypot(lx / rx, ly / ry);
    if (d > 1.02) return 0;
    if (d > 0.87) return 2; // crisp outline
    const b = bayer[y & 3][x & 3];
    // Central burgundy midrib vein (crisp dark line with thin pale edge!)
    const absV = Math.abs(ly);
    if (absV < 1.8 && lx > -rx * 0.8 && lx < rx * 0.85) return 2;
    if (absV < 3.0 && lx > -rx * 0.6 && lx < rx * 0.6) return 1;
    // Diagonal side veins
    if (absV < ry * 0.72 && Math.abs(((lx * 0.8 - absV * 0.85) % 10 + 10) % 10 - 5) < 1.1) {
      return 2;
    }
    let den = 3.2 + (ly / ry) * 3.6 + (lx / rx) * 1.4;
    if (ly < -ry * 0.25 && lx < 0) den = 1.0; // crisp sunlit upper leaf face
    if (veinSide < 0) den += 1.4;
    return b < den ? 2 : 1;
  }

  // Precompute static leaves & stems and bulb buffers for crisp fast playback
  const leafBuf = new Uint8Array(size * size);
  for (let y = 12; y <= 84; y++) {
    for (let x = 22; x <= 134; x++) {
      let px = sampleLeaf(x, y, 50, 42, 22, 13, 0.55, 1);
      if (!px) px = sampleLeaf(x, y, 108, 43, 21, 12, -0.58, -1);
      if (!px) px = sampleLeaf(x, y, 80, 32, 25, 14, -1.48, 1);
      if (!px && y >= 48 && y <= 76) {
        for (const [tx, bx, w] of [[59, 73, 4.0], [79, 78, 4.8], [97, 83, 4.0]]) {
          const u = clamp((y - 48) / 28, 0, 1);
          const sx = tx + (bx - tx) * u;
          const d = Math.abs(x - sx);
          if (d < w + 2.0) {
            px = d > w - 0.5 ? 2 : (x < sx ? (bayer[y & 3][x & 3] < 3 ? 2 : 1) : (bayer[y & 3][x & 3] < 9 ? 2 : 1));
            break;
          }
        }
      }
      if (px) leafBuf[y * size + x] = px;
    }
  }

  const bulbBuf = new Uint8Array(size * size);
  for (let y = 60; y <= 146; y++) {
    const ly = y - 92;
    for (let x = 36; x <= 120; x++) {
      const lx = x - 78;
      let inBulb = false, dRim = 0;
      if (ly >= -28 && ly <= 28) {
        const v = (ly + 28) / 56;
        const rX = Math.sin(Math.pow(v, 0.72) * Math.PI) * 38;
        if (Math.abs(lx) <= rX) {
          inBulb = true;
          dRim = Math.min(rX - Math.abs(lx), ly + 28, 28 - ly);
        }
      }
      if (!inBulb && ly >= 23 && ly <= 52) {
        const u = (ly - 23) / 29;
        const tailCx = u * u * 11;
        const tailHW = Math.max(1.2, (1 - u) * 9.0);
        if (Math.abs(lx - tailCx) <= tailHW) {
          inBulb = true;
          dRim = Math.min(tailHW - Math.abs(lx - tailCx), 52 - ly);
        }
      }
      if (!inBulb) continue;
      const b = bayer[y & 3][x & 3];
      if (dRim < 2.8) { bulbBuf[y * size + x] = 2; continue; }
      const nx = lx / 38, ny = ly / 28;
      let den = 8.4 + nx * 3.8 + ny * 2.8;
      if (Math.abs(Math.sin(ny * 10 + nx * 2)) > 0.90 && ly > -12 && ly < 22) den += 3.0;
      const spec = Math.hypot((nx + 0.36) / 0.28, (ny + 0.24) / 0.34);
      if (spec < 0.72) den = 0.0;
      else if (spec < 1.05) den = 2.0;
      if (Math.hypot(nx + 0.14, ny + 0.48) < 0.11) den = 0.0;
      if (dRim < 6.0 && nx > 0.3 && ny > -0.2 && ly < 24) den = 2.5;
      if (ly >= 26 && lx < 4) den = Math.min(den, 4.0);
      bulbBuf[y * size + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const roll = Math.sin(a) * 0.085;
    const pivotX = 78, pivotY = 92;
    const cR = Math.cos(roll), sR = Math.sin(roll);

    for (let y = 12; y <= 84; y++) {
      const lagShift = Math.round((92 - y) * roll + Math.sin(a - 1.1 + (y - 60) * 0.06) * Math.max(0, 62 - y) * 0.14);
      const row = y * size;
      for (let x = 22; x <= 134; x++) {
        const sx = x - lagShift;
        if (sx >= 22 && sx <= 134) {
          const v = leafBuf[row + sx];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    for (let y = 56; y <= 148; y++) {
      const dy = y - pivotY;
      const row = y * size;
      for (let x = 32; x <= 124; x++) {
        const dx = x - pivotX;
        const sx = (dx * cR + dy * sR + pivotX) | 0;
        const sy = (-dx * sR + dy * cR + pivotY) | 0;
        if (sx >= 36 && sx <= 120 && sy >= 60 && sy <= 146) {
          const v = bulbBuf[sy * size + sx];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beetroot_mono;
},
function(){
const shimeji_mono = (() => {
  // しめじ　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Pre-render each mushroom sprite into a tiny tight local array for blazing speed!
  function makeMushroom(len, stemW, capRx, capRy, tiltBias, spots) {
    const pad = 4;
    const hw = Math.ceil(capRx + Math.abs(tiltBias) + pad);
    const mw = hw * 2 + 1;
    const topY = -Math.ceil(len + capRy + pad);
    const botY = 12;
    const mh = botY - topY + 1;
    const buf = new Uint8Array(mw * mh);

    for (let j = 0; j < mh; j++) {
      const ly = topY + j;
      for (let i = 0; i < mw; i++) {
        const lx = i - hw;
        const b = bayer[(ly + 128) & 3][(lx + 128) & 3];
        const curve = Math.sin(clamp(-ly / len, 0, 1) * Math.PI) * tiltBias;

        if (ly >= -len && ly <= 10) {
          const w = stemW * (1 + clamp(ly / len, -1, 0) * 0.25 + (ly > -8 ? 0.20 : 0));
          const sx = Math.abs(lx - curve);
          if (sx <= w) {
            if (sx > w - 2.6 || ly > 8) buf[j * mw + i] = 2;
            else {
              const u = (lx - curve + w) / (2 * w);
              let d = 0.8 + u * 3.8;
              if (ly < -len + 10) d += 6.0;
              if (u < 0.36) d = 0.0;
              buf[j * mw + i] = b < d ? 2 : 1;
            }
          }
        }

        const cx = curve * 0.35;
        const cy = -len;
        const cdx = (lx - cx) / capRx;
        const cdy = (ly - cy) / capRy;
        const dCap = Math.hypot(cdx, cdy * (cdy < 0 ? 1.0 : 1.75));
        if (dCap > 1.03) continue;

        if (cdy > 0.22) {
          const gillD = Math.hypot(cdx / 0.96, (cdy - 0.1) / 0.45);
          if (gillD <= 1.02) {
            buf[j * mw + i] = gillD > 0.85 ? 2 : (((Math.round(lx) & 3) === 0 || b < 9.5) ? 2 : 1);
          }
          continue;
        }
        if (dCap > 0.87 || (cdy > 0.08 && cdy <= 0.22 && dCap < 1.0)) {
          buf[j * mw + i] = 2;
          continue;
        }
        let d = 6.2 + cdx * 4.4 + cdy * 2.8;
        for (const [spx, spy, sr] of spots) {
          if (Math.hypot((cdx - spx) / sr, (cdy - spy) / (sr * 0.85)) < 1.0) {
            d = Math.max(0.0, d - 6.8);
            break;
          }
        }
        buf[j * mw + i] = b < d ? 2 : 1;
      }
    }
    return { buf, mw, mh, hw, topY, botY };
  }

  function blitRot(m, bx, by, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const maxR = Math.ceil(Math.hypot(m.hw, Math.max(-m.topY, m.botY))) + 2;
    const x0 = Math.max(2, Math.floor(bx - maxR));
    const x1 = Math.min(size - 3, Math.ceil(bx + maxR));
    const y0 = Math.max(2, Math.floor(by - maxR));
    const y1 = Math.min(size - 3, Math.ceil(by + maxR));
    for (let y = y0; y <= y1; y++) {
      const dy = y - by;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const dx = x - bx;
        const i = Math.round(dx * c + dy * s + m.hw);
        const j = Math.round(-dx * s + dy * c - m.topY);
        if (i >= 0 && i < m.mw && j >= 0 && j < m.mh) {
          const v = m.buf[j * m.mw + i];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  const mRear = makeMushroom(72, 10.5, 23, 18, -2, [[-0.35, -0.35, 0.22], [0.22, -0.45, 0.16], [0.05, -0.15, 0.14]]);
  const mBackR = makeMushroom(62, 9.5, 21, 16, 2, [[-0.25, -0.35, 0.20], [0.30, -0.25, 0.18]]);
  const mLeft = makeMushroom(52, 9.5, 21, 16, -2, [[-0.32, -0.30, 0.22], [0.20, -0.42, 0.15]]);
  const mRight = makeMushroom(47, 9.0, 20, 15, 2, [[-0.28, -0.32, 0.22], [0.26, -0.26, 0.16]]);
  const mFront = makeMushroom(46, 10.5, 24, 18, -2, [[-0.38, -0.34, 0.22], [0.08, -0.48, 0.16], [0.34, -0.18, 0.14]]);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const oL = pulse(t, 2, 22, 26, 49);
    const oR = pulse(t, 10, 29, 34, 56);
    const oF = pulse(t, 18, 37, 41, 64);

    blitRot(mRear, 74, 124, -0.04);
    blitRot(mBackR, 88, 124, 0.20 + oR * 0.08);
    blitRot(mLeft, 66, 124, -0.44 - oL * 0.12);
    blitRot(mRight, 91, 124, 0.48 + oR * 0.13);
    blitRot(mFront, 76, 125, -0.07 - oF * 0.06);

    // Subtle joined base tuft (blending organically without covering the stems!)
    for (let y = 124; y <= 136; y++) {
      const v = (y - 124) / 12;
      const hw = 24 * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const ax = Math.abs(x - 78);
        if (ax > hw - 2.6 || y >= 134) data[y * size + x] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shimeji_mono;
},
function(){
const cornflakes_mono = (() => {
  // コーンフレーク　12fps・60コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute static blue deep bowl + smooth bright milk surface
  const base = new Uint8Array(size * size);
  const cx = 78, rimY = 58, rimRx = 62, rimRy = 22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const dRimOuter = Math.hypot((x - cx) / rimRx, (y - rimY) / rimRy);
      const dRimInner = Math.hypot((x - cx) / (rimRx - 6.5), (y - (rimY + 1)) / (rimRy - 4.8));

      // Rounded deep bowl exterior silhouette (below rim center)
      const bowlDrop = 62 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((x - cx) / rimRx) ** 2 * 0.96)));
      const bowlBot = rimY + 6 + bowlDrop;
      const inFoot = y >= 114 && y <= 125 && Math.abs(x - cx) <= 27 - (y - 114) * 0.35;

      // Bowl upper rim & interior milk oval
      if (dRimOuter <= 1.02) {
        if (dRimOuter > 0.93) {
          base[idx] = 2;
        } else if (dRimInner <= 1.0) {
          if (dRimInner > 0.90) {
            base[idx] = 2;
          } else {
            // Smooth bright white milk surface with delicate cool shadow near back rim!
            const v = (y - (rimY - 16)) / 34;
            let d = v < 0.28 ? 2.2 - v * 5 : 0.2;
            if (Math.abs(x - cx) > 42) d = Math.max(d, 1.5);
            base[idx] = b < d ? 2 : 1;
          }
        } else {
          // Crisp ceramic bowl lip band
          base[idx] = y > rimY ? (b < 2.5 ? 2 : 1) : (b < 1.2 ? 2 : 1);
        }
        continue;
      }

      // Deep rounded blue ceramic bowl belly
      if (y > rimY && y <= bowlBot && Math.abs(x - cx) <= rimRx - clamp((y - 70) * 0.28, 0, 26)) {
        const hw = rimRx - clamp((y - 68) * 0.34, 0, 32);
        const edgeDist = Math.min(hw - Math.abs(x - cx), bowlBot - y);
        if (edgeDist < 2.8) {
          base[idx] = 2;
          continue;
        }
        const nx = (x - cx) / rimRx;
        const v = clamp((y - rimY) / 62, 0, 1);
        // Classic blue ceramic gradient (rich dark halftone with bright glossy top-left sheen!)
        let d = 7.4 + nx * 4.4 + v * 3.8;
        // Bold curved ceramic glaze reflection streak on left!
        if (nx > -0.72 && nx < -0.44 && v > 0.22 && v < 0.72) d = 0.2;
        else if (nx > -0.38 && nx < -0.28 && v > 0.28 && v < 0.56) d = 1.6;
        // Crisp light band along bowl rim edge
        if (y < rimY + 12 && dRimOuter < 1.18) d = Math.min(d, 4.5);
        base[idx] = b < d ? 2 : 1;
        continue;
      }

      // Ceramic foot ring
      if (inFoot) {
        if (y >= 122 || Math.abs(x - cx) > 24.5 - (y - 114) * 0.35) base[idx] = 2;
        else base[idx] = b < (8.5 + (x - cx) * 0.14) ? 2 : 1;
      }
    }
  }

  // Crisp curled golden cornflake chip helper
  function drawFlake(fx, fy, rx, ry, ang, shadeShift) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    for (let j = -rr; j <= rr; j++) {
      for (let i = -rr; i <= rr; i++) {
        const lx = i * c + j * s;
        const ly = -i * s + j * c;
        const wobble = 0.14 * Math.sin(Math.atan2(ly, lx) * 3.0);
        const d = Math.hypot(lx / rx, ly / ry) + wobble;
        if (d > 1.04) continue;
        const px = Math.round(fx + i), py = Math.round(fy + j);
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        if (d > 0.80) {
          data[py * size + px] = BLACK;
        } else {
          const b = bayer[py & 3][px & 3];
          let den = 2.6 + shadeShift + (ly / ry) * 3.0 + (lx / rx) * 1.4;
          if (ly < -ry * 0.25 && lx < 0) den = 0.0;
          data[py * size + px] = b < den ? BLACK : WHITE;
        }
      }
    }
  }

  const staticFlakes = [
    [60, 48, 12, 7, -0.3, 1.4],
    [82, 46, 13, 7, 0.2, 1.8],
    [102, 50, 12, 7, 0.4, 2.2],
    [47, 54, 11, 6, -0.5, 0.8],
    [70, 52, 13, 7, 0.1, 0.2],
    [92, 53, 13, 7, -0.25, 0.8],
    [110, 58, 11, 6, 0.35, 1.4],
    [54, 61, 12, 6.5, 0.25, 0.0],
    [82, 59, 13, 7, -0.15, 0.4],
    [98, 62, 12, 6.5, 0.3, 1.0]
  ];

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Back & middle crisp layered cornflakes
    for (const f of staticFlakes) drawFlake(f[0], f[1], f[2], f[3], f[4], f[5]);

    // Front animated cornflake dipping gently into the milk + spreading ripple!
    const sink = pulse(t, 8, 20, 24, 42);
    drawFlake(69, 64 + sink * 4.5, 13.5, 7.5, -0.15 + sink * 0.28, -0.4);

    // Expanding milk ripple arc around dipping flake
    const spread = pulse(t, 16, 34, 36, 51);
    if (spread > 0.05) {
      const rx = 10 + spread * 18;
      const ry = 3 + spread * 5;
      for (let i = -Math.round(rx); i <= Math.round(rx); i++) {
        const yOff = Math.sqrt(Math.max(0, 1 - (i / rx) ** 2)) * ry;
        const px = Math.round(69 + i);
        const py = Math.round(66 + yOff);
        if (px >= 24 && px < 132 && py >= 48 && py < 77) {
          data[py * size + px] = BLACK;
          if (py - 1 >= 48) data[(py - 1) * size + px] = WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornflakes_mono;
},
function(){
const yogurt_mono = (() => {
  // ヨーグルト　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cup = new Uint8Array(size * size);
  const cx = 78, rimY = 58, rimRx = 56, rimRy = 19;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const dRimOuter = Math.hypot((x - cx) / rimRx, (y - rimY) / rimRy);
      const dRimInner = Math.hypot((x - cx) / (rimRx - 7.5), (y - rimY) / (rimRy - 5.5));

      if (dRimOuter <= 1.02) {
        if (dRimOuter > 0.92) cup[idx] = 2;
        else if (dRimInner <= 1.0) {
          if (dRimInner > 0.89) cup[idx] = 2;
          else {
            const u = (x - (cx - 48)) / 96;
            const d = u < 0.55 ? 0.0 : (y < rimY ? 1.5 : 0.6);
            cup[idx] = b < d ? 2 : 1;
          }
        } else {
          cup[idx] = b < (y > rimY + 2 ? 2.2 : 0.5) ? 2 : 1;
        }
        continue;
      }

      if (y > rimY + 3 && y <= 140) {
        const v = (y - (rimY + 3)) / 79;
        const hw = 51 - v * 10;
        const botDrop = 11 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((x - cx) / hw) ** 2)));
        const maxBot = 128 + botDrop;
        if (Math.abs(x - cx) > hw || y > maxBot) continue;
        const edgeDist = Math.min(hw - Math.abs(x - cx), maxBot - y);
        if (edgeDist < 2.8) { cup[idx] = 2; continue; }
        const nx = (x - cx) / hw;
        const waveLine = 102 - v * 15 + Math.sin(nx * Math.PI * 1.4 - 0.5) * 9.5;
        if (y < waveLine) {
          let d = nx > 0.25 ? 2.0 + (nx - 0.25) * 5.2 : 0.0;
          if (y < rimY + 18 && dRimOuter < 1.15) d = Math.max(d, 2.8);
          cup[idx] = b < d ? 2 : 1;
        } else if (y < waveLine + 2.6) {
          cup[idx] = 2;
        } else {
          let d = 7.8 + nx * 4.4 + v * 2.2;
          if (nx > -0.78 && nx < -0.46) d = 0.2;
          else if (nx > -0.40 && nx < -0.26) d = 2.0;
          if (y > maxBot - 9 && y < maxBot - 5 && nx > -0.2) d = Math.min(d, 3.2);
          cup[idx] = b < d ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < cup.length; i++) {
      const v = cup[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const peel = pulse(t, 4, 27, 34, 59);
    const sway = Math.sin((t - 6) * Math.PI / 18) * 6;

    // Creamy yogurt peak swirling beneath lifted foil corner
    for (let y = 39; y <= 65; y++) {
      const flex = clamp((65 - y) / 26, 0, 1);
      const peakX = cx + sway * flex * flex;
      const hw = 27 * Math.pow(clamp((y - 39) / 26, 0, 1), 0.72);
      for (let x = Math.floor(peakX - hw - 3); x <= Math.ceil(peakX + hw + 3); x++) {
        const d = Math.abs(x - peakX);
        if (d > hw + 1) continue;
        if (d > hw - 1.8) plot(x, y, BLACK);
        else plot(x, y, bayer[y & 3][x & 3] < (x > peakX + hw * 0.2 ? 3.2 : 0.0) ? BLACK : WHITE);
      }
    }

    // Peeled back silver foil lid curling cleanly toward top-left
    const lift = 18 + peel * 20;
    const lidTopY = 38 - peel * 18;
    const lidHW = 54 - peel * 3;
    for (let y = Math.floor(lidTopY - 2); y <= 57; y++) {
      const uY = clamp((y - lidTopY) / lift, 0, 1);
      const arch = Math.sin(uY * Math.PI * 0.68);
      const rx = lidHW * (0.45 + 0.55 * arch);
      const shiftX = (1 - uY) * -8 * peel;
      for (let x = Math.floor(cx + shiftX - rx - 3); x <= Math.ceil(cx + shiftX + rx + 3); x++) {
        const lx = x - (cx + shiftX);
        const normX = lx / rx;
        if (Math.abs(normX) > 1.0) continue;
        const frontCut = 49 + (1 - normX * normX) * (peel * 8 - 2);
        if (y > frontCut && uY > 0.72) continue;
        if (Math.abs(normX) > 0.94 || y < lidTopY + 2.0 || (y > frontCut - 2.6 && uY > 0.72)) {
          plot(x, y, BLACK);
        } else {
          const diag = ((lx + (y - lidTopY) * 1.35) + 140) % 30;
          let d = 5.4 + normX * 2.2;
          if (diag < 8) d = 0.0;
          else if (diag > 21) d = 9.0;
          if (uY > 0.76) d += 2.0;
          plot(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogurt_mono;
},
function(){
const bubbletea_mono = (() => {
  // タピオカミルクティー　12fps・72コマ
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
  const cx = 74;
  const rimY = 58, botY = 140;

  function drawPearl(px, py, r) {
    const ri = Math.ceil(r) + 1;
    for (let j = -ri; j <= ri; j++) {
      for (let i = -ri; i <= ri; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        const x = Math.round(px + i), y = Math.round(py + j);
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        if (d > r - 1.8) data[y * size + x] = BLACK;
        else {
          const spec = Math.hypot(i + r * 0.32, j + r * 0.32);
          if (spec < r * 0.30) data[y * size + x] = WHITE;
          else data[y * size + x] = bayer[y & 3][x & 3] < 13.5 ? BLACK : WHITE;
        }
      }
    }
  }

  // Straw helper: line from bottom (74, 128) to upper right (114, 16)
  function strawGeom(y) {
    const u = (128 - y) / 112;
    return { x: 74 + u * 36, hw: 7.5 };
  }

  const pearls = [
    [54, 122, 8], [71, 125, 8], [88, 123, 8], [62, 130, 7.5],
    [79, 131, 7.5], [96, 129, 7], [65, 117, 7], [83, 118, 7]
  ];

  // Static cup back & milk-tea body outline template
  const cupBack = new Uint8Array(size * size);
  for (let y = rimY - 12; y <= botY + 3; y++) {
    const v = clamp((y - rimY) / (botY - rimY), 0, 1);
    const hw = 43 - v * 12;
    for (let x = cx - 48; x <= cx + 48; x++) {
      const dRim = Math.hypot((x - cx) / 45, (y - rimY) / 12);
      if (dRim <= 1.02) {
        if (dRim > 0.90) cupBack[y * size + x] = 2;
        else cupBack[y * size + x] = y < rimY ? (bayer[y & 3][x & 3] < 2.2 ? 2 : 1) : 1;
        continue;
      }
      if (y <= rimY) continue;
      const botArc = 6 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((x - cx) / hw) ** 2)));
      const maxY = botY - 4 + botArc;
      if (Math.abs(x - cx) > hw || y > maxY) continue;
      const edge = Math.min(hw - Math.abs(x - cx), maxY - y);
      cupBack[y * size + x] = edge < 2.8 ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36;

    // 1. Cup silhouette base
    for (let i = 0; i < cupBack.length; i++) {
      if (cupBack[i]) data[i] = cupBack[i] === 2 ? BLACK : WHITE;
    }

    // 2. Wavy milk-tea liquid filling inside cup
    for (let y = 66; y <= botY - 3; y++) {
      const v = clamp((y - rimY) / (botY - rimY), 0, 1);
      const hw = 40 - v * 12;
      const botArc = 5 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((xClamp(cx) - cx) / hw) ** 2)));
      for (let x = Math.floor(cx - hw + 1); x <= Math.ceil(cx + hw - 1); x++) {
        const lx = x - cx;
        const surfY = 74 + Math.sin(a * 3) * lx * 0.08 + Math.sin(lx * 0.14 + a * 2) * 1.4;
        const bBot = botY - 5 + 5 * Math.sqrt(Math.max(0, 1 - Math.min(1, (lx / hw) ** 2)));
        if (y < surfY || y > bBot) continue;
        const b = bayer[y & 3][x & 3];
        if (y < surfY + 2.0) {
          data[y * size + x] = BLACK;
        } else if (y < surfY + 6.0) {
          data[y * size + x] = b < 1.8 ? BLACK : WHITE;
        } else {
          const u = (lx + hw) / (2 * hw);
          let d = 3.2 + u * 4.4 + clamp((y - 80) / 55, 0, 1) * 2.4;
          // Clear glass left highlight bar
          if (u > 0.08 && u < 0.21 && y > 78 && y < 126) d = 0.0;
          else if (u > 0.85 && u < 0.93 && y > 78 && y < 126) d = 1.6;
          data[y * size + x] = b < d ? BLACK : WHITE;
        }
      }
    }

    // 3. Thick diagonal purple straw extending top-right (submerged part lighter through milk!)
    for (let y = 14; y <= 128; y++) {
      const st = strawGeom(y);
      const sub = y > 74;
      for (let x = Math.floor(st.x - st.hw - 2); x <= Math.ceil(st.x + st.hw + 2); x++) {
        const lx = x - st.x;
        const ax = Math.abs(lx);
        if (ax > st.hw) continue;
        if (y < 20 && Math.hypot(lx / st.hw, (y - 18) / 4.2) > 1.0) continue;
        const b = bayer[y & 3][x & 3];
        if (y < 20 && Math.hypot(lx / st.hw, (y - 18) / 4.2) > 0.65) {
          data[y * size + x] = BLACK;
          continue;
        }
        if (ax > st.hw - 2.2) data[y * size + x] = sub ? (b < 9 ? BLACK : WHITE) : BLACK;
        else {
          let d = sub ? 5.0 : 8.5;
          if (lx > -5 && lx < -1.5) d = 0.5;
          else if (lx > 2) d += 2.5;
          data[y * size + x] = b < d ? BLACK : WHITE;
        }
      }
    }

    // 4. Two tapioca pearls rising cleanly up the straw!
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 36) % 72) / 72;
      const py = 122 - u * 96;
      const px = strawGeom(py).x;
      drawPearl(px, py, 5.2);
    }

    // 5. Crisp domed glass lid rim bar over cup mouth
    for (let y = rimY - 12; y <= rimY + 12; y++) {
      for (let x = cx - 45; x <= cx + 45; x++) {
        const dRim = Math.hypot((x - cx) / 45, (y - rimY) / 11);
        const dIn = Math.hypot((x - cx) / 38, (y - (rimY - 1)) / 7);
        if (dRim > 1.02) continue;
        if (dRim > 0.87 || (y >= rimY && dIn <= 1.0 && dIn > 0.85)) {
          data[y * size + x] = BLACK;
        } else if (dIn > 1.0) {
          data[y * size + x] = bayer[y & 3][x & 3] < (y > rimY + 2 ? 2.8 : 0.4) ? BLACK : WHITE;
        }
      }
    }

    // 6. Pile of glossy black tapioca pearls at the bottom of the cup!
    for (const [px, py, r] of pearls) drawPearl(px, py, r);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
  function xClamp(v) { return v; }
})();
return bubbletea_mono;
},
function(){
const cola_mono = (() => {
  // コーラ　12fps・60コマ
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
  const cx = 78;

  // Precompute tall straight glass frame
  const base = new Uint8Array(size * size);
  for (let y = 16; y <= 141; y++) {
    const v = (y - 16) / 125;
    const hw = 43 - v * 6;
    for (let x = 30; x <= 126; x++) {
      const dRim = Math.hypot((x - cx) / 43, (y - 25) / 10);
      if (y <= 34 && dRim <= 1.02) {
        base[y * size + x] = dRim > 0.87 ? 2 : (y < 25 ? (bayer[y & 3][x & 3] < 2.5 ? 2 : 1) : 1);
        continue;
      }
      if (y <= 25) continue;
      const botDrop = 7 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((x - cx) / hw) ** 2)));
      const maxY = 132 + botDrop;
      if (Math.abs(x - cx) > hw || y > maxY) continue;
      const edge = Math.min(hw - Math.abs(x - cx), maxY - y);
      if (edge < 2.8) { base[y * size + x] = 2; continue; }

      // Thick glass bottom slab
      if (y > 123) {
        if (y < 125.5) base[y * size + x] = 2;
        else {
          const u = (x - (cx - hw)) / (hw * 2);
          let d = 1.6 + u * 4.5 + clamp((y - 125) / 13, 0, 1) * 3.5;
          if (u > 0.14 && u < 0.45 && y < 133) d = 0.0;
          base[y * size + x] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
        continue;
      }

      // Thick glass side walls
      const wall = Math.abs(x - cx) > hw - 6.5;
      if (wall) {
        const isL = x < cx;
        base[y * size + x] = bayer[y & 3][x & 3] < (isL ? 1.0 : 4.8) ? 2 : 1;
        continue;
      }

      // Deep dark cola liquid with crisp amber-light edges & bright vertical glass glares!
      const u = (x - (cx - hw + 6.5)) / ((hw - 6.5) * 2);
      let d = 12.2 + (y - 46) * 0.02;
      if (u < 0.16) d = 6.8 + u * 26; // glowing translucent left cola edge!
      else if (u > 0.84) d = 7.4 + (1 - u) * 24; // right glowing edge!
      if (y > 116) d = Math.min(d, 7.6);
      // Bold crisp vertical glass reflection bar!
      if (u > 0.09 && u < 0.19 && y > 52 && y < 118) d = 0.0;
      else if (u > 0.22 && u < 0.26 && y > 56 && y < 104) d = 2.0;
      else if (u > 0.86 && u < 0.91 && y > 56 && y < 114) d = 1.2;
      base[y * size + x] = bayer[y & 3][x & 3] < d ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Rising carbonated fizz bubbles of mixed sizes!
    for (let i = 0; i < 18; i++) {
      const age = (t + 11 * i) % 30;
      const by = Math.round(120 - age * (i % 3 === 0 ? 2.5 : 2.1));
      if (by < 54 || by > 120) continue;
      const bx = cx + ((i * 17) % 52) - 26 + Math.round(Math.sin((age + i) * 0.45) * 2.5);
      const r = i % 5 === 0 ? 2.6 : (i % 2 === 0 ? 1.6 : 1.0);
      if (r >= 2.2) {
        for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
          const d = Math.hypot(k, j);
          if (d <= 2.4) plot(bx + k, by + j, WHITE);
          else if (d <= 3.1) plot(bx + k, by + j, BLACK);
        }
      } else {
        plot(bx, by, WHITE);
        if (r > 1.2) { plot(bx + 1, by, WHITE); plot(bx, by + 1, WHITE); }
      }
    }

    // Creamy bubbling white foam layer rocking gently along the top!
    for (let x = cx - 35; x <= cx + 35; x++) {
      const lx = x - cx;
      const topWave = 25 + Math.sin(lx * 0.22 + t * Math.PI / 15) * 1.8 - (1 - (lx / 36) ** 2) * 5;
      const botWave = 51 + Math.sin(lx * 0.28 - t * Math.PI / 10) * 2.4 + Math.cos(lx * 0.14) * 2.0;
      for (let y = Math.floor(topWave); y <= Math.ceil(botWave); y++) {
        if (y < topWave + 2.0 || y > botWave - 2.0) {
          plot(x, y, BLACK);
        } else {
          // Delicate stipple bubbles inside creamy foam
          const fizz = Math.sin(x * 0.55) * Math.cos(y * 0.65);
          plot(x, y, fizz > 0.75 || (y > botWave - 7 && bayer[y & 3][x & 3] < 4) ? BLACK : WHITE);
        }
      }
    }

    // Crisp rim outline redrawn across top edge
    for (let x = cx - 42; x <= cx + 42; x++) {
      const tRim = 1 - ((x - cx) / 43) ** 2;
      if (tRim < 0) continue;
      const yr = 25 - Math.sqrt(tRim) * 10;
      plot(x, yr, BLACK); plot(x, yr + 1, BLACK);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cola_mono;
},
function(){
const blacktea_mono = (() => {
  // 紅茶　12fps・72コマ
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

  // White porcelain teacup with right loop handle (no saucer)
  const base = new Uint8Array(size * size);
  const cx = 68, rimY = 66, rimRx = 52, rimRy = 18;

  for (let y = 44; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Right curved loop handle (donut arc centered at 114, 88)
      if (x >= 106) {
        const hx = (x - 112) / 26;
        const hy = (y - 88) / 22;
        const dH = Math.hypot(hx, hy);
        if (dH <= 1.05 && dH >= 0.54) {
          if (dH > 0.92 || dH < 0.66) base[idx] = 2;
          else base[idx] = b < (hy > 0.2 ? 5.5 : (hx > 0.7 ? 2.5 : 0.4)) ? 2 : 1;
        }
      }

      // Cup mouth rim & tea surface oval
      const dRimOuter = Math.hypot((x - cx) / rimRx, (y - rimY) / rimRy);
      const dRimInner = Math.hypot((x - cx) / (rimRx - 5.5), (y - rimY) / (rimRy - 4.2));
      if (dRimOuter <= 1.02) {
        if (dRimOuter > 0.93) base[idx] = 2;
        else if (dRimInner <= 1.0) {
          if (dRimInner > 0.89) base[idx] = 2;
          else {
            // Translucent reddish-amber tea surface: darker back depth, luminous front highlight!
            const u = (x - (cx - 46)) / 92;
            const v = (y - (rimY - 14)) / 28;
            let d = 9.2 - v * 4.2 + u * 2.4;
            if (u < 0.28 && v > 0.35 && v < 0.78) d = 1.6;
            else if (Math.hypot(u - 0.68, v - 0.55) < 0.22) d = 4.0;
            base[idx] = b < d ? 2 : 1;
          }
        } else {
          // Thin delicate white porcelain lip
          base[idx] = b < (y > rimY + 2 ? 2.0 : 0.2) ? 2 : 1;
        }
        continue;
      }

      // Graceful rounded porcelain teacup bowl
      if (y > rimY && y <= 122) {
        const v = (y - rimY) / 56;
        const hw = rimRx * Math.cos(v * Math.PI * 0.42);
        const bowlBot = rimY + 56 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((x - cx) / rimRx) ** 2 * 0.85)));
        if (Math.abs(x - cx) <= hw && y <= bowlBot) {
          const edge = Math.min(hw - Math.abs(x - cx), bowlBot - y);
          if (edge < 2.8) { base[idx] = 2; continue; }
          const nx = (x - cx) / hw;
          // Crisp porcelain white shading: snowy bright left, delicate cool halftone curve right!
          let d = 0.0 + clamp((nx + 0.1) * 5.2, 0, 5.2) + v * 2.6;
          if (nx < -0.15 && v < 0.72) d = 0.0;
          if (v > 0.82) d += 3.0;
          base[idx] = b < d ? 2 : 1;
          continue;
        }
      }

      // Porcelain foot ring
      if (y >= 118 && y <= 132) {
        const footHW = 29 - (y - 118) * 0.25;
        const botCurve = 128 + 3.5 * Math.sqrt(Math.max(0, 1 - Math.min(1, ((x - cx) / footHW) ** 2)));
        if (Math.abs(x - cx) <= footHW && y <= botCurve) {
          if (Math.abs(x - cx) > footHW - 2.6 || y > botCurve - 2.6 || y < 120) base[idx] = 2;
          else base[idx] = b < (2.5 + ((x - cx) / footHW) * 4.5) ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Gentle animated tea surface wavelets
    const drift = Math.sin(t * Math.PI / 36) * 6;
    for (let k = -10; k <= 10; k++) {
      const wx = Math.round(cx + k + drift * 0.5);
      const wy = Math.round(rimY + Math.sin(t * Math.PI / 18 + k * 0.35) * 1.3);
      plot(wx, wy, WHITE);
      if (k > -6 && k < 6) plot(wx, wy + 2, WHITE);
    }

    // Two slender curling steam wisps unwinding gracefully upward
    for (let i = 0; i < 2; i++) {
      const age = (t + i * 18) % 36;
      for (let j = 0; j < 26; j++) {
        const h = age - j * 0.7;
        if (h < 1 || h > 26) continue;
        const py = 58 - Math.round(h * 1.65);
        const px = 54 + 26 * i + Math.round(Math.sin(h * 0.32 - t * Math.PI / 18) * 5.0);
        if (py < 10) continue;
        plot(px - 2, py, BLACK);
        plot(px - 1, py, WHITE);
        plot(px, py, WHITE);
        if (h < 18) plot(px + 1, py, WHITE);
        plot(px + (h < 18 ? 2 : 1), py, BLACK);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blacktea_mono;
}
]);
