window.pixelBatch("3851-16bit",[
function(){
const pothos_vine_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // 0 transparent, 1 dark plum outline
  const PAL = [
    [0,0,0],
    [31,20,38],       // 1 outline
    [138,150,174],    // 2 pot shadow cool gray
    [186,198,218],    // 3 pot mid
    [232,238,246],    // 4 pot light cream-white
    [255,255,255],    // 5 pure white highlight
    [82,52,42],       // 6 soil dark
    [118,78,56],      // 7 soil mid
    [22,82,48],       // 8 deep vine/leaf shadow
    [38,132,62],      // 9 leaf dark green
    [68,178,76],      // 10 leaf vivid green
    [122,214,88],     // 11 leaf bright lime
    [214,228,88],     // 12 yellow variegation mid
    [248,246,142],    // 13 bright yellow variegation
    [255,254,206],    // 14 leaf glossy highlight
    [184,126,96],     // 15 subtle terracotta rim band accent? no, keep pot white! soft shadow rim
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer(withOutline) {
    if (withOutline) {
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
            grid[i] = 1;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawHeartLeaf(cx, cy, size, ang, varPattern, sheen) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(size * 1.4) + 1;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = (dx * ca + dy * sa) / size;   // along leaf axis (0..1.1 toward tip)
        const v = (-dx * sa + dy * ca) / size;  // across leaf
        // Heart shape: rounded lobes at u in [-0.45..0.1], tapering to crisp point at u=1.05
        const t = u + 0.35; // 0..1.4
        if (t < 0 || t > 1.42) continue;
        let halfW;
        if (t < 0.42) {
          const av = Math.abs(v);
          const q = (av - 0.32) / 0.36;
          if (q * q + ((t - 0.30) / 0.30) ** 2 > 1.0) continue;
          if (av < 0.08 && t < 0.16) continue;
          halfW = 0.72;
        } else {
          const s = (t - 0.42) / 1.0;
          halfW = 0.68 * Math.pow(1 - s, 0.78);
          if (Math.abs(v) > halfW) continue;
        }
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        // Determine shading + yellow variegation
        let c = 10;
        if (u > 0.65 || v > 0.32) c = 9;
        if (dy > size * 0.35 || dx > size * 0.35) c = c === 9 ? 8 : 9;
        if (dx < -size * 0.1 && dy < -size * 0.05) c = 11;
        // Central vein crease
        if (Math.abs(v) < 0.08 && t > 0.22 && t < 1.15) {
          c = t < 0.7 ? 11 : 9;
        }
        // Variegation marbled golden patches
        const patch = Math.sin(u * 4.5 + varPattern * 1.7) * Math.cos(v * 5.2 - varPattern * 2.1);
        if (patch > 0.36 && t > 0.25 && t < 1.25) c = 12;
        if (patch > 0.62 && v < 0.25) c = 13;
        // Glossy specular sheen
        if (sheen && Math.abs((u - 0.2) + v * 0.7) < 0.16 && t > 0.25 && t < 0.95) c = 14;
        else if (u < 0.28 && v < -0.15 && v > -0.45 && t > 0.2) c = 14;
        px(layer, x, y, c);
      }
    }
    stampLayer(true);
  }

  function drawVineSeg(pts) {
    layer.fill(0);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const x = Math.round(x0 + (x1 - x0) * f);
        const y = Math.round(y0 + (y1 - y0) * f);
        px(layer, x, y, 9);
        px(layer, x, y + 1, 8);
      }
    }
    stampLayer(true);
  }

  function drawPot() {
    layer.fill(0);
    // White ceramic pot centered horizontally (x=22..45, y=14..38)
    for (let y = 17; y <= 38; y++) {
      const t = (y - 17) / 21;
      const hw = Math.round(11 - t * 3.2);
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        const nx = (x - 34) / hw;
        let c = 4;
        if (nx > 0.55) c = 2;
        else if (nx > 0.18 || y > 35) c = 3;
        else if (nx < -0.25 && nx > -0.68 && y > 20 && y < 34) c = 5;
        if (y === 19) c = nx > 0.35 ? 2 : 3; // shadow under rim
        if (y === 38 && (x === 34 - hw || x === 34 + hw)) continue;
        px(layer, x, y, c);
      }
    }
    // Thick rounded rim lip
    for (let y = 13; y <= 18; y++) {
      const hw = y === 13 || y === 18 ? 11 : 12;
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        const nx = (x - 34) / hw;
        let c = 4;
        if (y === 18 || nx > 0.58) c = 2;
        else if (y === 17 || nx > 0.22) c = 3;
        else if (y <= 15 && nx < -0.15) c = 5;
        px(layer, x, y, c);
      }
    }
    // Dark soil mound peeking slightly inside top opening
    for (let y = 11; y <= 13; y++) {
      const hw = y === 11 ? 8 : 10;
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        px(layer, x, y, ((x + y) % 3 === 0 || y === 11) ? 7 : 6);
      }
    }
    stampLayer(true);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 2.1;
    const swR = Math.sin(ph - 0.7) * 2.1;
    const swC = Math.sin(ph + 0.5) * 1.1;
    const sheenIdx = Math.floor((t / N) * 8);
    grid.fill(0);

    // Back crown leaves peeking behind rim
    drawHeartLeaf(28 + swC * 0.4, 11, 6.2, -2.0 + swC * 0.04, 1, sheenIdx === 1);
    drawHeartLeaf(41 + swC * 0.4, 11, 6.2, -1.1 + swC * 0.04, 2, sheenIdx === 2);

    // White ceramic pot
    drawPot();

    // Left trailing vine
    const vL = [
      [25, 16],
      [19 + swL * 0.25, 22],
      [14 + swL * 0.5, 31],
      [12 + swL * 0.8, 41],
      [14 + swL, 50],
      [18 + swL * 1.1, 56],
    ];
    drawVineSeg(vL);

    // Right trailing vine
    const vR = [
      [43, 16],
      [49 + swR * 0.25, 22],
      [54 + swR * 0.5, 32],
      [55 + swR * 0.8, 42],
      [52 + swR, 51],
      [48 + swR * 1.1, 57],
    ];
    drawVineSeg(vR);

    // Center short drape vine
    const vC = [
      [34, 16],
      [33 + swC * 0.4, 25],
      [34 + swC * 0.8, 34],
      [33 + swC, 42],
    ];
    drawVineSeg(vC);

    // Left vine heart leaves (layered nicely down the vine)
    drawHeartLeaf(18 + swL * 0.3, 24, 6.8, 2.35 + swL * 0.05, 3, sheenIdx === 3);
    drawHeartLeaf(12 + swL * 0.65, 35, 7.0, 1.95 + swL * 0.06, 4, sheenIdx === 4);
    drawHeartLeaf(15 + swL * 0.9, 45, 6.5, 1.4 + swL * 0.07, 5, false);
    drawHeartLeaf(19 + swL * 1.15, 55, 6.0, 1.15 + swL * 0.08, 6, sheenIdx === 5);

    // Right vine heart leaves
    drawHeartLeaf(50 + swR * 0.3, 24, 6.8, 0.78 + swR * 0.05, 7, sheenIdx === 2);
    drawHeartLeaf(56 + swR * 0.65, 35, 7.0, 1.18 + swR * 0.06, 8, sheenIdx === 6);
    drawHeartLeaf(52 + swR * 0.9, 46, 6.5, 1.72 + swR * 0.07, 9, false);
    drawHeartLeaf(47 + swR * 1.15, 56, 6.0, 1.98 + swR * 0.08, 10, sheenIdx === 7);

    // Center overflowing canopy leaves over pot lip
    drawHeartLeaf(27 + swC * 0.3, 18, 6.8, 2.15 + swC * 0.04, 11, false);
    drawHeartLeaf(41 + swC * 0.3, 18, 6.8, 0.95 + swC * 0.04, 12, false);
    drawHeartLeaf(34 + swC * 0.25, 12, 7.2, -1.57 + swC * 0.03, 13, sheenIdx === 0);
    drawHeartLeaf(34 + swC * 0.55, 29, 6.4, 1.62 + swC * 0.05, 14, sheenIdx === 4);
    drawHeartLeaf(33 + swC, 42, 6.0, 1.52 + swC * 0.07, 15, false);

    flush();
    return canvas;
  };
})();
return pothos_vine_16bit;
},
function(){
const fiddle_leaf_fig_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [28,20,34],       // 1 outline
    [104,68,46],      // 2 trunk shadow
    [152,106,70],     // 3 trunk mid warm brown
    [194,148,104],    // 4 trunk light
    [224,188,144],    // 5 trunk highlight
    [32,92,52],       // 6 leaf deep shade
    [60,148,72],      // 7 leaf mid green
    [108,196,94],     // 8 leaf light spring green
    [164,228,118],    // 9 leaf bright lime
    [222,250,178],    // 10 pale vein sheen glow
    [248,255,228],    // 11 peak sheen highlight
    [46,122,60],      // 12 vein dark shadow accent
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawTrunk() {
    // Graceful slender S-curve light-brown trunk from y=58 up to crown
    for (let y = 26; y <= 58; y++) {
      const t = (58 - y) / 32;
      const cx = 33 + Math.sin(t * Math.PI * 1.25 - 0.55) * 4.8;
      const r = y > 54 ? 2.6 + (y - 54) * 0.42 : (2.2 - t * 0.6);
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const nx = dx / Math.max(0.5, r);
        let c = nx > 0.45 ? 2 : nx < -0.35 ? 4 : 3;
        if (nx < -0.6 && y % 3 === 0) c = 5;
        px(layer, Math.round(cx + dx), y, c);
      }
    }
    // Gentle root flare at bottom (no pot)
    for (let dx = -5; dx <= 5; dx++) {
      const ry = 58 - Math.floor(Math.abs(dx) * 0.25);
      px(layer, 31 + dx, ry, dx > 1 ? 2 : dx < -2 ? 4 : 3);
      if (Math.abs(dx) <= 3) px(layer, 31 + dx, ry + 1, 2);
    }
    // Delicate forked side branches
    const branches = [
      [[32, 42], [24, 37], [19, 34]],
      [[36, 36], [44, 32], [49, 29]],
      [[35, 28], [29, 21]],
      [[37, 29], [44, 22]],
    ];
    for (const segs of branches) {
      for (let i = 0; i < segs.length - 1; i++) {
        const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
        for (let k = 0; k <= 14; k++) {
          const f = k / 14;
          px(layer, Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f), 4);
          px(layer, Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f) + 1, 2);
        }
      }
    }
    stampLayer();
  }

  function drawHeartLeaf(cx, cy, size, ang, sheenPos) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(size * 1.45) + 1;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = (dx * ca + dy * sa) / size;
        const v = (-dx * sa + dy * ca) / size;
        const t = u + 0.44;
        if (t < 0 || t > 1.38) continue;
        if (t < 0.48) {
          const av = Math.abs(v);
          const q = (av - 0.38) / 0.44;
          if (q * q + ((t - 0.38) / 0.38) ** 2 > 1.0) continue;
          if (av < 0.08 && t < 0.16) continue;
        } else {
          const s = (t - 0.48) / 0.9;
          const halfW = 0.82 * Math.pow(1 - s, 0.72);
          if (Math.abs(v) > halfW) continue;
        }
        let c = 8;
        if (dy > size * 0.28 || dx > size * 0.28) c = 7;
        if (dy > size * 0.62 || (u > 0.72 && v > 0.15)) c = 6;
        if (dx < -size * 0.15 && dy < -size * 0.12) c = 9;
        // Distinct light central vein + curved side heart veins
        const mainVein = Math.abs(v) < 0.075 && t > 0.18 && t < 1.2;
        const sideVein = t > 0.3 && t < 1.05 && Math.abs(Math.abs(v) - ((t - 0.24) % 0.28) * 1.8) < 0.06;
        if (mainVein || sideVein) {
          const dS = Math.abs((t / 1.3) - sheenPos);
          if (sheenPos >= 0 && sheenPos <= 1.2 && dS < 0.18) c = 11;
          else if (sheenPos >= 0 && sheenPos <= 1.2 && dS < 0.32) c = 10;
          else c = mainVein ? 9 : 12;
        } else if (sheenPos >= 0 && sheenPos <= 1.2 && Math.abs((t / 1.3) - sheenPos) < 0.09 && v < 0.1) {
          c = 10;
        }
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dy1 = Math.round(Math.sin(ph) * 1.2);
    const dy2 = Math.round(Math.sin(ph - 1.1) * 1.2);
    const dy3 = Math.round(Math.sin(ph + 1.1) * 1.2);
    const sheenWave = ((t / N) * 1.8) - 0.3;
    grid.fill(0);

    // Back canopy broad rounded heart leaves (natural asymmetry!)
    drawHeartLeaf(25, 22 + dy2, 10.6, -2.18, sheenWave - 0.2);
    drawHeartLeaf(44, 21 + dy3, 10.2, -0.78, sheenWave - 0.06);
    drawHeartLeaf(34, 17 + dy1, 10.8, -1.52, sheenWave);

    drawTrunk();

    // Lush front layered heart leaves gently bobbing & glowing along veins
    drawHeartLeaf(19, 34 + dy1, 9.8, 2.75, sheenWave - 0.28);
    drawHeartLeaf(49, 31 + dy2, 10.0, 0.28, sheenWave + 0.06);
    drawHeartLeaf(29, 30 + dy3, 8.8, 1.95, sheenWave - 0.14);
    drawHeartLeaf(41, 39 + dy1, 8.5, 0.72, sheenWave + 0.14);

    flush();
    return canvas;
  };
})();
return fiddle_leaf_fig_16bit;
},
function(){
const pachira_tree_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [30,20,34],       // 1 outline
    [98,58,38],       // 2 trunk deep shadow
    [146,96,60],      // 3 trunk mid warm brown
    [194,138,88],     // 4 trunk light tan
    [226,182,130],    // 5 trunk highlight
    [22,82,42],       // 6 leaf deep shade
    [42,134,58],      // 7 leaf dark green
    [76,182,76],      // 8 leaf vivid mid
    [134,218,98],     // 9 leaf light green
    [206,248,148],    // 10 glossy specular leaf highlight
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawBraidedTrunk() {
    // 3 intertwined light-brown trunk strands braided cleanly from y=59 up to y=30
    // Render strands segment-by-segment sorted back-to-front by z = cos(phase)
    for (let y = 59; y >= 31; y--) {
      const t = (59 - y) / 28; // 0 bottom -> 1 top
      const amp = 4.6 - t * 1.4;
      const freq = Math.PI * 3.1;
      const strands = [0, 1, 2].map(idx => {
        const a = t * freq + idx * (Math.PI * 2 / 3);
        return { x: 34 + Math.sin(a) * amp, z: Math.cos(a), idx };
      });
      strands.sort((a, b) => a.z - b.z);
      for (const st of strands) {
        const r = y > 55 ? 2.7 + (y - 55) * 0.25 : 2.3;
        const cx = Math.round(st.x);
        // Dark seam border on front-ish strands for unmistakable braid clarity
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const ad = Math.abs(dx);
          if (ad <= r) {
            let c = st.z < -0.15 ? 2 : 3;
            if (st.z >= -0.15) {
              if (dx < -0.5) c = 4;
              if (dx < -1.4 && st.z > 0.35) c = 5;
              if (dx > 1.2) c = 2;
            }
            px(grid, cx + dx, y, c);
          } else if (ad <= r + 1) {
            px(grid, cx + dx, y, 1);
          }
        }
      }
    }
    // Clean outline around bottom base and top collar
    for (let x = 25; x <= 43; x++) {
      if (grid[59 * S + x] && !grid[60 * S + x]) px(grid, x, 60, 1);
    }
    // Leafy collar stem base where palmate fronds fan out
    for (let y = 26; y <= 31; y++) {
      for (let x = 31; x <= 37; x++) {
        px(layer, x, y, x < 33 ? 8 : x > 35 ? 6 : 7);
      }
    }
    stampLayer();
  }

  function drawLeaflet(bx, by, len, wid, ang, shine) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 1;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa; // 0 base -> len tip
        const v = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const t = u / len;
        // Glossy slender lanceolate leaflet shape
        const halfW = wid * Math.sin(Math.pow(t, 0.72) * Math.PI);
        if (Math.abs(v) > halfW) continue;
        let c = 8;
        if (v > halfW * 0.32 || t > 0.85) c = 7;
        if (dy > 1 && v > 0.1) c = 6;
        if (v < -halfW * 0.15 && t > 0.18 && t < 0.78) c = 9;
        if (Math.abs(v) < 0.45 && t > 0.15 && t < 0.82) c = 9;
        if (shine && t > 0.25 && t < 0.62 && v < 0.1 && v > -halfW * 0.55) c = 10;
        px(layer, Math.round(bx + dx), Math.round(by + dy), c);
      }
    }
    stampLayer();
  }

  function drawPalmateCluster(cx, cy, baseAng, size, sway, shine) {
    // Petiole stem
    const px0 = 34, py0 = 28;
    for (let k = 0; k <= 12; k++) {
      const f = k / 12;
      const sx = Math.round(px0 + (cx - px0) * f);
      const sy = Math.round(py0 + (cy - py0) * f);
      px(layer, sx, sy, 7);
      px(layer, sx, sy + 1, 6);
    }
    stampLayer();
    // Five fanned palmate leaflets!
    const spread = [-1.22, -0.62, 0.0, 0.62, 1.22];
    const lens = [0.76, 0.94, 1.08, 0.94, 0.76];
    for (let i = 0; i < 5; i++) {
      const a = baseAng + spread[i] + sway * 0.08;
      drawLeaflet(cx, cy, size * lens[i], size * 0.22, a, shine && (i === 1 || i === 2));
    }
    // Tiny center hub dot
    px(grid, Math.round(cx), Math.round(cy), 9);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.4;
    const swR = Math.sin(ph - 0.8) * 1.4;
    const swT = Math.sin(ph + 0.6) * 1.1;
    const shine = Math.floor((t / N) * 6);
    grid.fill(0);

    // Back canopy palmate cluster (upward-left & upward-right)
    drawPalmateCluster(25 + swL * 0.5, 21, -2.05, 13.5, swL, shine === 1);
    drawPalmateCluster(43 + swR * 0.5, 21, -1.08, 13.5, swR, shine === 4);

    // Signature braided pachira trunk (no pot!)
    drawBraidedTrunk();

    // Wide left & right + top front 5-leaflet palmate fans
    drawPalmateCluster(18 + swL * 0.8, 30 + Math.abs(swL) * 0.4, 2.75, 12.8, swL, shine === 2);
    drawPalmateCluster(50 + swR * 0.8, 30 + Math.abs(swR) * 0.4, 0.38, 12.8, swR, shine === 5);
    drawPalmateCluster(34 + swT * 0.6, 23, -1.57, 14.5, swT, shine === 0);

    flush();
    return canvas;
  };
})();
return pachira_tree_16bit;
},
function(){
const staghorn_fern_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [28,20,30],       // 1 outline
    [68,38,24],       // 2 dark wood plank shadow
    [108,64,38],      // 3 wood plank mid
    [146,94,58],      // 4 wood grain light
    [176,124,80],     // 5 plank top bevel
    [82,92,48],       // 6 shield frond older olive shadow
    [130,136,78],     // 7 shield frond olive-tan
    [172,178,108],    // 8 shield frond light edge
    [54,102,78],      // 9 fertile frond deep silver-green
    [92,150,122],     // 10 fertile frond mid sage
    [146,198,168],    // 11 fertile frond silver-mint
    [206,238,218],    // 12 pale frosty sheen
    [244,255,248],    // 13 bright glint
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawPlank() {
    // Rich dark brown beveled wooden mounting plaque (rounded corners)
    for (let y = 10; y <= 46; y++) {
      for (let x = 19; x <= 49; x++) {
        const dx = Math.max(0, Math.abs(x - 34) - 12);
        const dy = Math.max(0, Math.abs(y - 28) - 15);
        if (dx * dx + dy * dy > 10) continue;
        let c = 3;
        if (x > 45 || y > 43) c = 2;
        else if (y <= 12) c = 5;
        else if (x <= 22 || ((x * 5 + Math.sin(y * 0.35) * 4) | 0) % 7 === 0) c = 4;
        if (((x * 3 + Math.cos(y * 0.25) * 3) | 0) % 9 === 0 && c === 3) c = 2;
        px(layer, x, y, c);
      }
    }
    // Small brass/dark nail hole at top
    px(layer, 34, 13, 1);
    px(layer, 33, 13, 2);
    px(layer, 34, 12, 5);
    stampLayer();
  }

  function drawShieldFronds() {
    // Overlapping rounded scalloped shield fronds hugging the board
    const shields = [
      { cx: 30, cy: 27, rx: 10.5, ry: 11.5, cBase: 7 },
      { cx: 39, cy: 27, rx: 10.2, ry: 11.0, cBase: 6 },
      { cx: 34, cy: 30, rx: 9.2, ry: 8.8, cBase: 8 },
    ];
    for (const sh of shields) {
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const ang = Math.atan2(dy, dx);
          const scallop = 1 + (dy < 0 ? 0.08 * Math.sin(ang * 5) : 0);
          const d = Math.hypot(dx / (sh.rx * scallop), dy / (sh.ry * scallop));
          if (d > 1.0) continue;
          let c = sh.cBase;
          if (d > 0.78 && dy > 0) c = 6;
          else if (d < 0.7 && dx < 0 && dy < 0) c = Math.min(8, sh.cBase + 1);
          // Delicate leaf veins radiating
          if (d > 0.2 && d < 0.9 && Math.abs(Math.sin(ang * 4)) < 0.14) c = 6;
          px(layer, Math.round(sh.cx + dx), Math.round(sh.cy + dy), c);
        }
      }
      stampLayer();
    }
  }

  function drawBranch(pts, wStart, wEnd, sheenT) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const gT = (i + f) / n;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        const r = wStart + (wEnd - wStart) * gT;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            let c = 10;
            if (dx > r * 0.35 || dy > r * 0.45) c = 9;
            else if (dx < -r * 0.25 && dy < r * 0.2) c = 11;
            const dS = Math.abs(gT - sheenT);
            if (dS < 0.10) c = 13;
            else if (dS < 0.22 && c >= 10) c = 12;
            px(layer, Math.round(x + dx), Math.round(y + dy), c);
          }
        }
      }
    }
  }

  function drawAntlerFrond(side, sw, sheenT) {
    layer.fill(0);
    const sx = side; // -1 left, +1 right
    const s1 = sw * 1.1;
    const s2 = sw * 1.8;
    // Main curving drooping stem
    drawBranch([
      [34 + sx * 3, 30],
      [34 + sx * 10, 34],
      [34 + sx * 16 + s1 * 0.5, 43],
      [34 + sx * 17 + s1, 52],
    ], 3.1, 2.2, sheenT);
    // Outer antler fork
    drawBranch([
      [34 + sx * 16 + s1 * 0.5, 43],
      [34 + sx * 21 + s2 * 0.7, 50],
      [34 + sx * 24 + s2, 57],
    ], 2.2, 1.4, sheenT);
    // Inner antler fork
    drawBranch([
      [34 + sx * 16 + s1 * 0.5, 43],
      [34 + sx * 12 + s2 * 0.6, 51],
      [34 + sx * 10 + s2 * 0.9, 59],
    ], 2.1, 1.3, sheenT);
    // Upper side staghorn tine
    drawBranch([
      [34 + sx * 10, 34],
      [34 + sx * 19 + s1 * 0.6, 36],
      [34 + sx * 25 + s1, 40],
    ], 2.0, 1.2, sheenT);
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.4;
    const swR = Math.sin(ph - 0.9) * 1.4;
    const swC = Math.sin(ph + 0.5) * 1.1;
    const sheenT = (t / N) * 1.5 - 0.25;
    grid.fill(0);

    drawPlank();
    drawShieldFronds();

    // Central smaller drooping antler frond
    layer.fill(0);
    drawBranch([
      [34, 31],
      [33 + swC * 0.5, 40],
      [31 + swC, 50],
      [29 + swC * 1.2, 57],
    ], 2.8, 1.5, sheenT);
    drawBranch([
      [33 + swC * 0.5, 41],
      [38 + swC * 0.8, 49],
      [40 + swC * 1.1, 56],
    ], 2.1, 1.3, sheenT);
    stampLayer();

    drawAntlerFrond(-1, swL, sheenT - 0.1);
    drawAntlerFrond(1, swR, sheenT + 0.1);

    flush();
    return canvas;
  };
})();
return staghorn_fern_16bit;
},
function(){
const lithops_plant_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,20,34],       // 1 outline
    // Grey-green lithops pebble
    [76,94,80],       // 2 sage deep shade
    [118,142,118],    // 3 sage mid
    [164,188,154],    // 4 sage top face light
    [206,222,190],    // 5 sage highlight
    [62,76,66],       // 6 sage crevice / spots
    // Red-brown lithops pebble
    [98,48,42],       // 7 terracotta deep shade
    [154,78,62],      // 8 terracotta mid
    [200,118,90],     // 9 terracotta top light
    [232,162,126],    // 10 terracotta highlight
    [74,34,32],       // 11 terracotta cleft / mottling
    // Vivid yellow daisy bloom
    [204,132,20],     // 12 petal deep orange-gold
    [244,196,38],     // 13 petal vivid yellow
    [255,238,108],    // 14 petal bright tip
    [255,254,200],    // 15 stamen center cream
    [194,104,22],     // 16 stamen core amber
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawPebble(cx, cy, rx, h, palBase, cleftGap) {
    // Tapered plump stone-like twin-lobed body
    for (let dy = 0; dy <= h; dy++) {
      const t = dy / h; // 0 top edge -> 1 rounded base
      const wScale = t < 0.72 ? 1.0 - t * 0.14 : Math.max(0.45, 0.90 - (t - 0.72) * 1.45);
      const hw = rx * wScale;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw;
        if (dy === 0 && Math.abs(nx) > 0.78) continue;
        let c = palBase + 1;
        if (nx > 0.45 || t > 0.78) c = palBase;
        else if (nx < -0.25 && t < 0.55) c = palBase + 2;
        if (dy < 3 && Math.abs(nx) < 0.65) c = palBase + 2;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    // Flat oval mottled top faces split by a central cleft!
    for (let dy = -8; dy <= 7; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / 6.8);
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy - 1);
        if (Math.abs(dx) <= cleftGap) {
          px(layer, x, y, Math.abs(dx) === 0 ? 1 : palBase + 4);
          continue;
        }
        const mottle = Math.sin(dx * 0.85 + palBase) * Math.cos(dy * 1.15 - dx * 0.35);
        let c = palBase + 2;
        if (mottle > 0.38) c = palBase + 4;
        else if (dy < -1 && dx < 0 && mottle < -0.1) c = palBase + 3;
        else if (d > 0.82) c = palBase + 1;
        px(layer, x, y, c);
      }
    }
    // Extend cleft slightly down front lip
    for (let dy = 0; dy <= 10; dy++) {
      px(layer, Math.round(cx), Math.round(cy + dy + 2), dy < 5 ? 1 : palBase + 4);
    }
    stampLayer();
  }

  function drawDaisy(cx, cy, openAmt) {
    // openAmt in [0.18 .. 1.0]
    // Short olive calyx stem peeking out of cleft
    for (let y = 0; y <= 6; y++) {
      px(layer, Math.round(cx), Math.round(cy + 3 + y), 2);
      px(layer, Math.round(cx - 1), Math.round(cy + 3 + y), 3);
    }
    stampLayer();

    const petalCount = 16;
    const spreadX = 4.5 + openAmt * 10.5;
    const spreadY = 3.0 + openAmt * 6.5;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const len = 3.8 + openAmt * 8.2;
      const dxDir = Math.cos(a), dyDir = Math.sin(a) * (0.62 + openAmt * 0.22) - (1 - openAmt) * 0.55;
      for (let k = 0; k <= 16; k++) {
        const f = k / 16;
        const pxX = cx + dxDir * len * f;
        const pxY = cy + dyDir * len * f - Math.sin(f * Math.PI) * 1.4 * (1 - openAmt);
        const w = f > 0.2 && f < 0.9 ? 1.2 : 0.7;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (Math.hypot(ox, oy) > w) continue;
            let c = 13;
            if (f > 0.65) c = 14;
            else if (f < 0.28 || i % 2 === 1 && dyDir > 0.2) c = 12;
            px(layer, Math.round(pxX + ox), Math.round(pxY + oy), c);
          }
        }
      }
    }
    // Crisp golden center cushion
    const cr = 2.2 + openAmt * 1.4;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / cr, dy / (cr * 0.78));
        if (d > 1.0) continue;
        let c = 16;
        if (d < 0.65 && dy < 1) c = 15;
        else if (dy < 0) c = 14;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
    // Guard against unused vars lint not needed
    void spreadX; void spreadY;
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const openAmt = 0.28 + 0.72 * (0.5 - 0.5 * Math.cos(ph)); // smoothly blooms open then tucks slightly closed
    grid.fill(0);

    // Rear-right terracotta pebble
    drawPebble(43, 35, 13, 18, 7, 1);

    // Front-left sage grey-green pebble (slightly larger, flower springs from its cleft!)
    drawPebble(25, 38, 14, 19, 2, 1 + (openAmt > 0.65 ? 1 : 0));

    // Blooming bright yellow daisy emerging from the central cleft of the front pebble
    drawDaisy(25, Math.round(28 - openAmt * 6), openAmt);

    flush();
    return canvas;
  };
})();
return lithops_plant_16bit;
},
function(){
const string_of_pearls_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,20,34],       // 1 outline
    [20,76,42],       // 2 stem/shadow deep forest
    [36,128,58],      // 3 pearl deep green
    [68,184,78],      // 4 pearl vivid green
    [130,224,102],    // 5 pearl bright lime
    [224,252,188],    // 6 glossy pearl sheen
    [255,255,244],    // 7 pure crisp pearl sparkle
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawPearl(cx, cy, r, gloss) {
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          let c = 4;
          if (dx > r * 0.25 || dy > r * 0.35) c = 3;
          if (dx + dy > r * 0.85) c = 2;
          if (dx < -r * 0.12 && dy < -r * 0.12 && d > r * 0.22) c = 5;
          if (d < r * 0.62 && dx < -r * 0.15 && dy < -r * 0.15) c = gloss ? 7 : 6;
          px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
    stampLayer();
  }

  function drawStrand(xTop, yTop, curveX, swayPh, lenCount, stepY, rBase, glossIdx) {
    const pts = [];
    for (let i = 0; i < lenCount; i++) {
      const f = i / (lenCount - 1);
      const sway = Math.sin(swayPh) * (f * f * 5.8);
      const arch = Math.sin(f * Math.PI * 0.85) * curveX;
      pts.push([xTop + arch + sway, yTop + i * stepY]);
    }
    // Delicate connecting stem line
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let k = 0; k <= 12; k++) {
        const g = k / 12;
        px(layer, Math.round(x0 + (x1 - x0) * g), Math.round(y0 + (y1 - y0) * g), 2);
      }
    }
    stampLayer();
    // Plump spherical jade-green pearls alternating gently on stem
    for (let i = 0; i < pts.length; i++) {
      const [bx, by] = pts[i];
      const r = rBase - (i === pts.length - 1 ? 1.0 : i === pts.length - 2 ? 0.35 : 0);
      const side = (i === 0 ? 0 : (i % 2 === 0 ? -1.4 : 1.4));
      drawPearl(bx + side, by, r, ((i + glossIdx) % 3 === 0));
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glossIdx = Math.floor((t / N) * 8);
    grid.fill(0);

    // Three cascading curved pearl strands fanning gently like a cradle (NO pot!)
    drawStrand(27, 15, -9.5, ph - 0.5, 6, 6.8, 4.4, glossIdx);
    drawStrand(41, 15, 9.5, ph + 0.5, 7, 6.5, 4.4, glossIdx + 2);
    drawStrand(34, 15, 2.5, ph, 8, 6.1, 4.6, glossIdx + 1);

    // Lush clustered top crown mound of plump pearls joining the three strands naturally!
    const topCluster = [
      [25, 16, 4.0], [43, 16, 4.0], [29, 12, 4.3], [39, 12, 4.3],
      [34, 11, 4.6], [34, 16, 4.2]
    ];
    for (let i = 0; i < topCluster.length; i++) {
      const [pxX, pyY, pr] = topCluster[i];
      drawPearl(pxX, pyY, pr, ((i + glossIdx) % 3 === 0));
    }

    flush();
    return canvas;
  };
})();
return string_of_pearls_16bit;
},
function(){
const air_plant_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [28,24,38],       // 1 outline
    [54,96,76],       // 2 base deep green
    [82,140,104],     // 3 leaf mid sage-green
    [130,178,144],    // 4 frosted green-silver
    [186,214,202],    // 5 silvery trichome sheen
    [232,246,244],    // 6 silver white tip frost
    [255,255,255],    // 7 pure silver glint
    [118,88,68],      // 8 tiny dry rootless bulb base brown
    [160,124,96],     // 9 dry bulb base light
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawCurvedLeaf(bx, by, len, startAng, curl, widthBase, sheenPos, tintShift) {
    layer.fill(0);
    const steps = 32;
    let x = bx, y = by;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = startAng + curl * f * f;
      const segLen = len / steps;
      x += Math.cos(a) * segLen;
      y += Math.sin(a) * segLen;
      const w = widthBase * Math.pow(1 - f, 0.85) + 0.35;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const iw = Math.ceil(w);
      for (let s = -iw; s <= iw; s++) {
        const sx = Math.round(x + nx * s);
        const sy = Math.round(y + ny * s);
        let c = 3;
        if (s > w * 0.35 || f < 0.16) c = 2;
        else if (f > 0.62) c = 5;
        else if (s < -w * 0.25) c = 4;
        if (tintShift && c === 3) c = 4;
        // Moving silver trichome luster band
        const dS = Math.abs(f - sheenPos);
        if (dS < 0.08 && s <= 0) c = 7;
        else if (dS < 0.20) c = Math.max(c, 5);
        if (f > 0.88) c = 6;
        px(layer, sx, sy, c);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.11;
    const sheenPos = (t / N) * 1.4 - 0.15;
    grid.fill(0);

    // Back upper radiating silver-frosted leaves
    drawCurvedLeaf(31, 44, 24, -2.05 - breath * 0.5, -0.50, 2.9, sheenPos - 0.2, false);
    drawCurvedLeaf(35, 44, 24, -1.08 + breath * 0.5, 0.50, 2.9, sheenPos - 0.1, false);
    drawCurvedLeaf(33, 44, 26, -1.58, 0.16 * Math.sin(ph), 3.3, sheenPos, true);

    // Outer curling left & right leaves (breathing open/close gently!)
    drawCurvedLeaf(29, 45, 22, -2.75 - breath * 1.0, -0.90 - breath, 2.8, sheenPos - 0.25, true);
    drawCurvedLeaf(37, 45, 22, -0.40 + breath * 1.0, 0.90 + breath, 2.8, sheenPos - 0.05, true);
    drawCurvedLeaf(29, 47, 19, 2.95 + breath * 0.7, -0.70, 2.5, sheenPos + 0.15, false);
    drawCurvedLeaf(37, 47, 19, 0.20 - breath * 0.7, 0.70, 2.5, sheenPos + 0.15, false);

    // Iconic bulbous rootless base (tiny tapered brown bottom, NO soil!)
    for (let dy = -6; dy <= 7; dy++) {
      const w = dy > 2 ? 6.5 - (dy - 2) * 1.15 : 6.0 + dy * 0.35;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        let c = dy > 3 ? 8 : 3;
        if (dx < -1 && dy > 2) c = 9;
        else if (dx > 2 && dy <= 3) c = 2;
        else if (dx < 0 && dy <= 2) c = 5;
        px(layer, 33 + dx, 46 + dy, c);
      }
    }
    stampLayer();

    // Front dramatic curling rosette leaves layering cleanly over the bulb base
    drawCurvedLeaf(30, 45, 22, -2.35 - breath * 0.75, -0.80 - breath * 0.45, 2.8, sheenPos - 0.15, true);
    drawCurvedLeaf(36, 45, 22, -0.80 + breath * 0.75, 0.80 + breath * 0.45, 2.8, sheenPos + 0.05, true);
    drawCurvedLeaf(32, 45, 18, -1.85 - breath * 0.4, -0.48, 2.6, sheenPos - 0.05, true);
    drawCurvedLeaf(34, 45, 18, -1.30 + breath * 0.4, 0.48, 2.6, sheenPos + 0.12, true);

    flush();
    return canvas;
  };
})();
return air_plant_16bit;
},
function(){
const baobab_tree_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [34,20,28],       // 1 outline
    [94,46,36],       // 2 trunk deep red-brown shade
    [144,74,50],      // 3 trunk mid red-brown
    [186,112,72],     // 4 trunk warm terracotta light
    [216,152,106],    // 5 trunk sunlit rim
    [28,88,42],       // 6 canopy deep green shade
    [54,142,58],      // 7 canopy mid green
    [102,192,76],     // 8 canopy bright green
    [164,228,104],    // 9 canopy sunlit highlight
    [232,238,236],    // 10 white flower shade
    [255,254,242],    // 11 white flower petal
    [255,212,84],     // 12 white flower golden stamen center
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawTrunkAndBranches() {
    // Massive iconic bottle-shaped reddish-brown baobab trunk (y=26..60)
    for (let y = 26; y <= 60; y++) {
      const t = (60 - y) / 34; // 0 base -> 1 shoulder
      // Bulges stoutly in middle, flares slightly at root bottom
      const baseFlare = t < 0.16 ? (0.16 - t) * 20 : 0;
      const bottle = 10.5 - t * 2.2 + Math.sin(t * Math.PI * 0.9) * 1.6 + baseFlare;
      const hw = Math.round(bottle);
      for (let dx = -hw; dx <= hw; dx++) {
        const nx = dx / hw;
        if (y === 60 && Math.abs(nx) > 0.88) continue;
        let c = 3;
        if (nx > 0.42 || y > 58) c = 2;
        else if (nx < -0.28) c = 4;
        if (nx < -0.58 && y > 30 && y < 56) c = 5;
        // Subtle vertical furrowed bark grooves
        if (Math.abs(dx) === 3 && (y % 4 !== 0) && y < 55) c = nx < 0 ? 3 : 2;
        if (dx === -1 && y > 34 && y < 50 && y % 2 === 0) c = 2;
        px(layer, 34 + dx, y, c);
      }
    }
    // Upside-down-root-like gnarled branches spreading wide at crown
    const branches = [
      [[27, 29], [20, 24], [15, 21]],
      [[22, 26], [20, 18]],
      [[31, 27], [28, 18], [26, 15]],
      [[35, 27], [38, 17], [40, 15]],
      [[41, 29], [48, 24], [53, 21]],
      [[46, 26], [48, 18]],
    ];
    for (const segs of branches) {
      for (let i = 0; i < segs.length - 1; i++) {
        const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
        const steps = 16;
        for (let k = 0; k <= steps; k++) {
          const f = k / steps;
          const r = 2.6 - ((i + f) / segs.length) * 1.5;
          const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy > r * r) continue;
              px(layer, Math.round(bx + dx), Math.round(by + dy), dy < 0 && dx < 0 ? 4 : dy > 0 ? 2 : 3);
            }
          }
        }
      }
    }
    stampLayer();
  }

  function drawLeafPuff(cx, cy, rx, ry, sw) {
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const ang = Math.atan2(dy, dx);
        const bump = 1 + 0.14 * Math.sin(ang * 5 + cx * 0.4);
        const d = Math.hypot(dx / (rx * bump), dy / (ry * bump));
        if (d > 1.0) continue;
        let c = 7;
        if (dy > ry * 0.35 || (dx > rx * 0.35 && dy > 0)) c = 6;
        else if (dy < -ry * 0.15) c = 8;
        if (dy < -ry * 0.45 && dx < rx * 0.25) c = 9;
        px(layer, Math.round(cx + dx + sw), Math.round(cy + dy), c);
      }
    }
  }

  function drawBlossom(cx, cy) {
    // Small hanging white baobab blossom gently swinging
    px(layer, Math.round(cx), Math.round(cy - 3), 6);
    px(layer, Math.round(cx), Math.round(cy - 2), 6);
    const petals = [[0, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 0]];
    for (const [ox, oy] of petals) {
      px(layer, Math.round(cx + ox), Math.round(cy + oy), oy > 0 ? 10 : 11);
    }
    px(layer, Math.round(cx), Math.round(cy + 1), 12);
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(ph) * 1.3);
    const sw2 = Math.round(Math.sin(ph + 1.2) * 1.2);
    grid.fill(0);

    // Back canopy leaves behind crown twigs
    layer.fill(0);
    drawLeafPuff(23, 14, 8.5, 5.5, sw2);
    drawLeafPuff(45, 14, 8.5, 5.5, sw1);
    drawLeafPuff(34, 12, 10.5, 5.8, sw1);
    stampLayer();

    // Thick iconic reddish-brown trunk + gnarled root-like branches
    drawTrunkAndBranches();

    // Front bright green leaf canopy puffs swaying gently
    layer.fill(0);
    drawLeafPuff(17, 20, 6.8, 4.6, sw1);
    drawLeafPuff(51, 20, 6.8, 4.6, sw2);
    drawLeafPuff(26, 17, 6.8, 4.4, sw1);
    drawLeafPuff(42, 17, 6.8, 4.4, sw2);
    drawLeafPuff(34, 15, 7.6, 4.5, sw1);
    stampLayer();

    // Single cute white baobab blossom hanging & gently swaying under right-side branch
    drawBlossom(47 + Math.round(Math.sin(ph - 0.6) * 1.4), 28);

    flush();
    return canvas;
  };
})();
return baobab_tree_16bit;
},
function(){
const agave_plant_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,20,34],       // 1 outline
    [24,72,78],       // 2 deep blue-green shade
    [38,118,120],     // 3 mid teal agave
    [68,166,158],     // 4 light blue-green
    [122,210,196],    // 5 crisp pale aqua highlight
    [226,246,242],    // 6 pale white sheen sweep
    [255,255,250],    // 7 crisp white marginal teeth
    [76,42,38],       // 8 dark reddish-brown terminal spine tip
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawSwordLeaf(bx, by, len, wid, ang, curve, sheenPos, isYoung) {
    layer.fill(0);
    const steps = 34;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const cx = bx + Math.cos(a) * (len * f);
      const cy = by + Math.sin(a) * (len * f);
      const nx = -Math.sin(a), ny = Math.cos(a);
      // Thick succulent sword blade swelling mid-blade then tapering to needle point
      const halfW = wid * (f < 0.28 ? 0.72 + f : Math.pow(1 - (f - 0.28) / 0.72, 0.85));
      const iw = Math.ceil(halfW);
      for (let s = -iw; s <= iw; s++) {
        const sx = Math.round(cx + nx * s);
        const sy = Math.round(cy + ny * s);
        let c = 3;
        if (s > halfW * 0.35 || f < 0.14) c = 2;
        else if (s < -halfW * 0.2) c = 4;
        else if (Math.abs(s) < 0.7 && f > 0.22 && f < 0.75) c = isYoung ? 5 : 4;
        const dS = Math.abs(f - sheenPos);
        if (dS < 0.08 && s <= halfW * 0.2) c = 6;
        else if (dS < 0.18 && s < 0) c = 5;
        if (f > 0.90) c = 8; // dark spine tip
        px(layer, sx, sy, c);
      }
      // Crisp tiny white marginal teeth lining outer blade edges
      if (k > 5 && k < steps - 4 && k % 6 === 0 && halfW >= 1.8) {
        px(layer, Math.round(cx + nx * (halfW + 0.9)), Math.round(cy + ny * (halfW + 0.9)), 7);
        px(layer, Math.round(cx - nx * (halfW + 0.9)), Math.round(cy - ny * (halfW + 0.9)), 7);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rise = (0.5 - 0.5 * Math.cos(ph)) * 2.2;
    const sheenPos = (t / N) * 1.6 - 0.3;
    grid.fill(0);

    const bx = 33, by = 49;
    // Lower back broad splayed rosette blades
    drawSwordLeaf(bx - 2, by, 23, 5.0, -2.92, 0.08, sheenPos - 0.25, false);
    drawSwordLeaf(bx + 2, by, 23, 5.0, -0.22, -0.08, sheenPos - 0.2, false);

    // Mid tier layered sword leaves fanning radially
    drawSwordLeaf(bx - 3, by - 1, 23, 5.2, -2.42, -0.10, sheenPos - 0.15, false);
    drawSwordLeaf(bx + 3, by - 1, 23, 5.2, -0.72, 0.10, sheenPos - 0.1, false);

    // Upper angled sword leaves
    drawSwordLeaf(bx - 2, by - 2, 26, 5.0, -1.96, -0.06, sheenPos - 0.05, true);
    drawSwordLeaf(bx + 2, by - 2, 26, 5.0, -1.18, 0.06, sheenPos + 0.02, true);

    // Central spear-like young leaf rising subtly!
    drawSwordLeaf(bx, by - 3 - rise, 28 + rise * 0.5, 4.8, -1.57, 0.0, sheenPos, true);

    // Front cupped overlapping short plump blades completing full rosette symmetry
    drawSwordLeaf(bx - 3, by + 1, 18, 5.0, -2.62, -0.16, sheenPos + 0.05, false);
    drawSwordLeaf(bx + 3, by + 1, 18, 5.0, -0.52, 0.16, sheenPos + 0.08, false);
    drawSwordLeaf(bx, by + 2, 14, 5.5, -1.57, 0.0, sheenPos + 0.15, false);

    // Clean rosette base rounding (no pot/ground)
    for (let dy = 0; dy <= 5; dy++) {
      const hw = 10 - dy * 1.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        px(grid, bx + dx, by + dy, dy > 3 || dx > 3 ? 2 : 3);
      }
    }
    for (let y = by; y <= by + 6; y++) {
      for (let x = bx - 12; x <= bx + 12; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S])) grid[i] = 1;
      }
    }

    flush();
    return canvas;
  };
})();
return agave_plant_16bit;
},
function(){
const rafflesia_flower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,14,24],       // 1 outline
    [88,20,30],       // 2 deep cavity crimson-maroon
    [138,34,42],      // 3 petal dark red-brown shade
    [186,58,52],      // 4 petal rich brick-red mid
    [220,90,68],      // 5 petal warm fleshy light
    [238,144,116],    // 6 raised rim highlight
    [232,216,192],    // 7 pale creamy wart spot shade
    [255,248,228],    // 8 bright white mottled spot
    [255,232,166],    // 9 pale floating spore particle
    [214,174,104],    // 10 spore halo warm dot
    [52,10,18],       // 11 deepest central abyss
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  // Deterministic raised pale spots on each petal
  const spots = [];
  for (let p = 0; p < 5; p++) {
    const arr = [];
    for (let k = 0; k < 7; k++) {
      const u = 0.24 + ((k * 0.13 + p * 0.05) % 0.62);
      const v = Math.sin(k * 2.4 + p * 1.9) * 0.48;
      const r = (k % 3 === 0) ? 1.8 : 1.15;
      arr.push([u, v, r]);
    }
    spots.push(arr);
  }

  function drawPetal(pIdx, ang, openAmt) {
    layer.fill(0);
    const cx = 34, cy = 36;
    const len = 24.0 + openAmt * 3.2;
    const wid = 15.8 + openAmt * 0.9;
    const ySquash = 0.86; // oblique top-down foreshortening
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = 31;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const sx = dx, sy = dy / ySquash;
        const u = (sx * ca + sy * sa) / len;
        const v = (-sx * sa + sy * ca) / wid;
        if (u < 0.05 || u > 1.0) continue;
        const t = (u - 0.05) / 0.95;
        // Thick rounded fleshy heart-ovate petal
        const halfW = Math.sin(Math.pow(t, 0.56) * Math.PI * 0.96) * 0.98;
        if (Math.abs(v) > halfW) continue;
        let c = 4;
        if (dy > 6 || (u > 0.7 && v > 0.15)) c = 3;
        else if (u > 0.2 && u < 0.72 && dy < 4) c = 5;
        if (dy < -4 && Math.abs(v) < 0.55) c = 6;
        if (u < 0.26) c = 3;
        // Raised creamy mottled white wart spots!
        for (const [su, sv, sr] of spots[pIdx]) {
          const dist = Math.hypot((u - su) * len, (v - sv) * wid);
          if (dist <= sr) {
            c = dist < sr * 0.65 ? 8 : 7;
            break;
          }
        }
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const openAmt = 0.5 + 0.5 * Math.sin(ph); // breathing petals open/shut smoothly
    grid.fill(0);

    // 5 thick fleshy petals ordered back-to-front so oblique view reads powerfully!
    const angles = [
      { idx: 0, a: -Math.PI * 0.5 },         // top-back
      { idx: 1, a: -Math.PI * 0.5 - 1.26 },  // upper-left
      { idx: 2, a: -Math.PI * 0.5 + 1.26 },  // upper-right
      { idx: 3, a: -Math.PI * 0.5 - 2.52 },  // lower-left
      { idx: 4, a: -Math.PI * 0.5 + 2.52 },  // lower-right
    ];
    for (const pt of angles) {
      drawPetal(pt.idx, pt.a, openAmt);
    }

    // Thick ribbed central diaphragm collar ring + deep dark red abyssal hole
    const cx = 34, cy = 36;
    layer.fill(0);
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx / (12.5 + openAmt * 0.8), dy / (10.0 + openAmt * 0.6));
        if (d > 1.0) continue;
        let c = 5;
        if (d > 0.78) c = dy > 1 ? 3 : 6;
        else if (d > 0.58) c = dy > 0 ? 2 : 3;
        else if (d > 0.42) c = 2;
        else c = 11; // deep central cavity
        // Pale speckles around inner rim
        if (d > 0.72 && d < 0.90 && ((dx * 3 + dy * 5) & 7) === 0) c = 8;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    // Subtle pale glowing spore specks rising gracefully from the deep cavity
    const spores = [
      { x0: 31, phOff: 0.0 },
      { x0: 36, phOff: 0.35 },
      { x0: 33, phOff: 0.70 },
    ];
    for (const sp of spores) {
      const f = ((t / N) + sp.phOff) % 1;
      const sx = Math.round(sp.x0 + Math.sin(f * Math.PI * 4) * 2.2);
      const sy = Math.round(33 - f * 20);
      if (sy >= 8 && sy <= 34) {
        const c = f < 0.75 ? 9 : 10;
        px(grid, sx, sy, c);
        if (f > 0.15 && f < 0.55) px(grid, sx + 1, sy, 10);
      }
    }

    flush();
    return canvas;
  };
})();
return rafflesia_flower_16bit;
}
]);
