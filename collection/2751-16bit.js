window.pixelBatch("2751-16bit",[
function(){
const maritozzo_16bit = (() => {
  // マリトッツォ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 22, 22],      // 1: dark warm outline
    // Golden round brioche bun
    [102, 46, 20],     // 2: crust deep shadow
    [148, 74, 28],     // 3: crust rich brown
    [196, 112, 42],    // 4: crust golden mid
    [230, 152, 66],    // 5: crust warm lit
    [250, 194, 102],   // 6: crust highlight
    [255, 228, 160],   // 7: brioche glossy glint
    // Soft pale inner crumb lip
    [206, 162, 104],   // 8: crumb shade
    [244, 218, 168],   // 9: crumb light
    // Lush pure white whipped cream (cool slate shading for #dee5f0 legibility)
    [154, 168, 196],   // 10: cream deep shadow
    [192, 204, 226],   // 11: cream cool mid-shade
    [226, 232, 244],   // 12: cream light shade
    [246, 248, 254],   // 13: cream bright
    [255, 255, 255]    // 14: cream glossy highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawMaritozzo(t) {
    const phase = (t / N) * Math.PI * 2;
    const jiggleX = Math.sin(phase) * 0.7;
    const jiggleY = Math.cos(phase * 2) * 0.5;
    const shinePos = -0.68 + 1.36 * (0.5 + 0.5 * Math.sin(phase - Math.PI / 2));
    const cx = 34;

    // 1. Plump lower golden brioche half (slightly angled round cushion)
    for (let y = 36; y <= 60; y++) {
      for (let x = 8; x <= 60; x++) {
        const nx = (x - cx) / 25.0;
        const ny = (y - 45.0) / 13.5;
        const d = nx * nx + (ny < 0 ? ny * ny * 0.85 : ny * ny * 1.12);
        if (d > 1.0) continue;
        if (y > 57 && Math.abs(nx) < 0.65) continue;
        let c = 4;
        if (y > 52 || d > 0.86) c = 2;
        else if (y > 47 || nx > 0.48) c = 3;
        else if (ny < 0.1 && nx < 0.18) c = 5;
        if (d < 0.70 && y < 46 && nx < -0.15) c = 6;
        setPx(x, y, c);
      }
    }

    // 2. Huge smooth whipped cream mountain filling the wide deep cleft!
    const creamCx = cx + jiggleX;
    const creamCy = 32.5 + jiggleY;
    for (let y = 16; y <= 49; y++) {
      for (let x = 9; x <= 59; x++) {
        const nx = (x - creamCx) / 23.8;
        const ny = (y - creamCy) / 15.8;
        const frontArc = 43.2 + 4.4 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.90));
        if (y > frontArc + jiggleY * 0.35) continue;
        const d = nx * nx + ny * ny * (ny < 0 ? 1.12 : 0.92);
        if (d > 1.0) continue;
        let c = 13;
        if (y > frontArc - 2.3 || (nx > 0.58 && ny > -0.15)) c = 10;
        else if (y > frontArc - 5.2 || nx > 0.38 || ny > 0.34) c = 11;
        else if (ny > 0.06 || nx > 0.16 || d > 0.80) c = 12;
        else if (nx < -0.12 && ny < -0.22) c = 14;
        // Soft smooth spatula-swept highlight arc moving gently
        const glintD = Math.hypot((nx - shinePos) * 1.25, (ny + 0.14) * 1.55);
        if (glintD < 0.27) c = 14;
        else if (glintD < 0.45 && c < 13) c = 13;
        // Delicate bottom cream contact shadow line separating from bun
        if (y > frontArc - 0.9) c = 10;
        setPx(x, y, c);
      }
    }

    // Inner lower crumb edge peeking slightly below cream lip
    for (let x = 11; x <= 57; x++) {
      const u = (x - cx) / 24.0;
      if (Math.abs(u) > 0.96) continue;
      const by = Math.round(43.2 + 4.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.90)) + jiggleY * 0.35);
      setPx(x, by + 1, 2);
      setPx(x, by + 2, Math.abs(u) < 0.84 ? 9 : 8);
    }

    // 3. Plump rounded upper golden brioche hood (domed high like Italian bun!)
    const capY = (x) => {
      const u = (x - cx) / 24.8;
      // Curves smoothly upward in the middle to showcase huge cream belly
      return 27.0 - 5.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.95));
    };

    for (let y = 8; y <= 34; y++) {
      for (let x = 8; x <= 60; x++) {
        const nx = (x - cx) / 25.0;
        const ny = (y - 24.0) / 15.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const lip = capY(x);
        if (y > lip + 2.0) continue;
        if (y > lip + 0.6) {
          setPx(x, y, Math.abs(nx) < 0.9 ? 2 : 2);
          continue;
        }
        if (y > lip - 0.8) {
          setPx(x, y, Math.abs(nx) < 0.88 ? 9 : 8);
          continue;
        }
        let c = 5;
        if (d > 0.88 && ny < -0.1) c = 4;
        if (nx > 0.56 || (y > lip - 2.0 && nx > 0.3)) c = 3;
        else if (nx > 0.30 || ny > 0.1) c = 4;
        else if (ny < -0.45 && nx < 0.16) c = 6;
        // Crisp single smooth oval glossy brioche highlight on upper left dome
        if (Math.hypot((nx + 0.30) * 1.1, (ny + 0.62) * 2.0) < 0.24) c = 7;
        setPx(x, y, c);
      }
    }

    // Soft cast shadow on top of cream right beneath the upper brioche lip
    for (let x = 11; x <= 57; x++) {
      const u = (x - cx) / 24.8;
      if (Math.abs(u) > 0.95) continue;
      const ly = Math.round(capY(x));
      if (grid[(ly + 3) * S + x] >= 12) setPx(x, ly + 3, 11);
      if (grid[(ly + 4) * S + x] >= 13) setPx(x, ly + 4, 12);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawMaritozzo(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return maritozzo_16bit;
},
function(){
const egg_tart_16bit = (() => {
  // エッグタルト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 18],      // 1: dark chromatic outline
    // Flaky layered golden puff pastry crust
    [102, 48, 18],     // 2: crust deepest crevice
    [146, 76, 26],     // 3: crust dark amber
    [194, 114, 38],    // 4: crust golden mid
    [228, 156, 66],    // 5: crust flaky light
    [248, 198, 108],   // 6: crust bright flake ridge
    [255, 232, 168],   // 7: crust crisp rim sheen
    // Rich golden custard filling
    [188, 116, 16],    // 8: custard rim shadow
    [228, 160, 22],    // 9: custard warm deep yellow
    [250, 198, 44],    // 10: custard vivid gold
    [255, 226, 94],    // 11: custard bright cream-gold
    [255, 248, 186],   // 12: custard glossy specular
    // Soft caramelized baked patches (pastel de nata look)
    [82, 34, 14],      // 13: dark caramel scorch
    [136, 62, 18],     // 14: toasted amber edge
    [184, 96, 22]      // 15: warm golden blister blend
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawEggTart(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 34;
    const rimY = 29;
    const rxTop = 25.5;
    const ryTop = 14.5;
    const botY = 54;

    // 1. Tapered flaky multi-layered puff pastry cup body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rxTop * (1.0 - 0.33 * Math.pow(v, 1.05));
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 5.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const layerWave = Math.sin((y - rimY) * 1.65 + Math.cos(ang * 3.0) * 1.4 + u * 2.0);
        const pleat = Math.sin(ang * 9.0);
        let c = 4;
        if (v > 0.84) c = 2;
        else if (u > 0.56) c = layerWave > 0.45 ? 3 : 2;
        else if (u > 0.22) c = layerWave > 0.35 ? 4 : 3;
        else if (u < -0.35) c = layerWave > 0.4 ? 6 : (layerWave < -0.45 ? 3 : 5);
        else c = layerWave > 0.48 ? 5 : (layerWave < -0.5 ? 2 : 4);
        if (pleat > 0.65 && c < 6 && u < 0.35) c++;
        else if (pleat < -0.68 && c > 2) c--;
        setPx(x, y, c);
      }
    }

    // 2. Concentric crisp flaky golden rim edge at top of tart cup
    for (let y = Math.round(rimY - ryTop - 2); y <= Math.round(rimY + ryTop + 2); y++) {
      for (let x = Math.round(cx - rxTop - 2); x <= Math.round(cx + rxTop + 2); x++) {
        const nx = (x - cx) / rxTop;
        const ny = (y - rimY) / ryTop;
        const ang = Math.atan2(ny, nx);
        const ruff = 0.032 * Math.sin(ang * 14.0) + 0.02 * Math.cos(ang * 7.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + ruff) continue;
        if (d > 0.74) {
          const ring = Math.sin((d - 0.74) * 38.0 + Math.sin(ang * 6.0));
          let c = 5;
          if (d > 0.94 && ny > 0.1) c = 3;
          else if (ring > 0.45) c = ny < 0.15 && nx < 0.4 ? 7 : 6;
          else if (ring < -0.45) c = 3;
          else if (ny > 0.35 || nx > 0.55) c = 4;
          setPx(x, y, c);
        }
      }
    }

    // 3. Smooth golden custard pool with organic caramelized edge patches & soft ripple
    const rxC = rxTop * 0.76;
    const ryC = ryTop * 0.74;
    const shineX = -0.32 + Math.sin(phase) * 0.24;
    const shineY = -0.22 + Math.cos(phase) * 0.14;
    for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 1); y++) {
      for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
        const nx = (x - cx) / rxC;
        const ny = (y - (rimY + 0.6)) / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const ripple = Math.sin(Math.sqrt(d) * 9.5 - phase) * 0.5 + 0.5;
        let c = 10;
        if (d > 0.87) c = ny < 0.1 ? 8 : 9;
        else if (ripple > 0.60 && d < 0.58) c = 11;
        else if (ny > 0.34 || nx > 0.40) c = 9;

        // Organic caramelized patches hugging top-right & side edges (authentic Portuguese egg tart)
        const bx1 = (nx - 0.36) / 0.44, by1 = (ny + 0.32) / 0.38;
        const bx2 = (nx + 0.42) / 0.36, by2 = (ny - 0.28) / 0.30;
        const bx3 = (nx - 0.10) / 0.28, by3 = (ny - 0.48) / 0.25;
        const bField = Math.max(
          1 - (bx1 * bx1 + by1 * by1),
          1 - (bx2 * bx2 + by2 * by2),
          1 - (bx3 * bx3 + by3 * by3)
        ) + Math.sin(nx * 5.0 + ny * 4.0) * 0.14;
        if (bField > 0.52) c = 13;
        else if (bField > 0.26) c = 14;
        else if (bField > 0.06) c = 15;

        // Moving pudding gloss sheen
        const sd = Math.hypot((nx - shineX) * 0.85, (ny - shineY) * 1.15);
        if (sd < 0.22 && c !== 13) c = 12;
        else if (sd < 0.38 && c < 12 && c !== 13 && c !== 14) c = 11;
        const glint = Math.abs(nx + ny * 0.7 - Math.sin(phase) * 0.75);
        if (glint < 0.08 && c === 13) c = 12;
        setPx(x, y, c);
      }
    }

    for (let a = 0; a < 90; a++) {
      const ang = (a / 90) * Math.PI * 2;
      if (Math.sin(ang) < 0.15) {
        setPx(cx + Math.cos(ang) * (rxC + 0.5), rimY + 0.6 + Math.sin(ang) * (ryC + 0.3), 2);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawEggTart(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return egg_tart_16bit;
},
function(){
const lemon_tart_16bit = (() => {
  // レモンタルト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 18],      // 1: dark warm outline
    // Golden scalloped tart shell
    [104, 52, 22],     // 2: crust deep shadow
    [152, 82, 32],     // 3: crust shade
    [198, 122, 48],    // 4: crust golden mid
    [232, 166, 76],    // 5: crust light
    [252, 208, 124],   // 6: crust rim highlight
    // Vivid sunny yellow lemon curd
    [190, 132, 14],    // 7: curd deep edge
    [230, 178, 22],    // 8: curd shade
    [250, 214, 38],    // 9: curd vivid yellow
    [255, 236, 92],    // 10: curd bright
    [255, 250, 182],   // 11: curd diagonal gloss
    // Cute small plump swirled white meringue rosette garnish
    [156, 168, 194],   // 12: meringue deep cool shade
    [200, 208, 228],   // 13: meringue cool mid
    [240, 242, 250],   // 14: meringue soft white
    [255, 255, 255],   // 15: meringue peak sparkle
    [224, 168, 92],    // 16: slight toasted meringue swirl edge
    [186, 118, 48]     // 17: light golden tip toast
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawLemonTart(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 34;
    const rimY = 31;
    const rx = 27.0;
    const ry = 14.5;
    const botY = 53;

    // 1. Fluted scalloped golden-brown tart side wall
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx * (1.0 - 0.14 * v);
      for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.02) continue;
        const botArc = botY - 5.8 + 5.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const flute = Math.sin(ang * 13.0);
        let c = 4;
        if (v > 0.80) c = 2;
        else if (u > 0.50) c = flute > 0.4 ? 3 : 2;
        else if (flute > 0.35) c = u < 0.05 ? 6 : 5;
        else if (flute < -0.45) c = 2;
        else c = u < -0.25 ? 5 : 3;
        setPx(x, y, c);
      }
    }

    // 2. Scalloped wavy top crust ring
    for (let y = Math.round(rimY - ry - 3); y <= Math.round(rimY + ry + 3); y++) {
      for (let x = Math.round(cx - rx - 3); x <= Math.round(cx + rx + 3); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const ang = Math.atan2(ny, nx);
        const scallop = 0.068 * Math.sin(ang * 14.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + scallop) continue;
        if (d > 0.79) {
          let c = 5;
          if (ny > 0.25 || nx > 0.5) c = 3;
          else if (d > 0.92 && ny < 0.1) c = 6;
          else if (scallop > 0.03 && ny < 0.3) c = 6;
          else if (scallop < -0.03) c = 3;
          setPx(x, y, c);
        }
      }
    }

    // 3. Vivid yellow glossy lemon curd center with diagonal flowing sheen
    const rxC = rx * 0.81;
    const ryC = ry * 0.80;
    const sweep = -1.6 + ((t / N) * 3.2);
    for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 1); y++) {
      for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
        const nx = (x - cx) / rxC;
        const ny = (y - rimY) / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 9;
        if (d > 0.88) c = ny < 0 ? 7 : 8;
        else if (ny > 0.35 || nx > 0.45) c = 8;
        else if (nx < -0.15 && ny < 0.05) c = 10;
        const diag = (nx * 0.75 + ny * 0.65) - sweep;
        if (Math.abs(diag) < 0.16 && d < 0.85) c = 11;
        else if (Math.abs(diag + 0.32) < 0.09 && d < 0.82) c = 10;
        setPx(x, y, c);
      }
    }

    for (let a = 0; a < 90; a++) {
      const ang = (a / 90) * Math.PI * 2;
      setPx(cx + Math.cos(ang) * (rxC + 0.4), rimY + Math.sin(ang) * (ryC + 0.3), Math.sin(ang) < 0.1 ? 2 : 7);
    }

    // Soft cast shadow under plump meringue rosette
    for (let y = 29; y <= 35; y++) {
      for (let x = 25; x <= 44; x++) {
        const dx = (x - 35) / 9.0;
        const dy = (y - 32.5) / 3.0;
        if (dx * dx + dy * dy <= 1.0) setPx(x, y, 7);
      }
    }

    // 4. Cute small plump piped white meringue dollop (2 rounded tiers + soft curved kiss tip)
    const tiers = [
      { cy: 29.5, rx: 8.6, ry: 4.4 },
      { cy: 25.0, rx: 6.2, ry: 3.6 },
      { cy: 21.5, rx: 3.6, ry: 2.8 }
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let dy = -Math.ceil(tr.ry) - 1; dy <= Math.ceil(tr.ry) + 1; dy++) {
        for (let dx = -Math.ceil(tr.rx) - 1; dx <= Math.ceil(tr.rx) + 1; dx++) {
          const u = dx / tr.rx;
          const v = dy / tr.ry;
          const ruff = 0.09 * Math.sin(Math.atan2(v, u) * 6.0 + ti);
          const d = u * u + v * v;
          if (d > 1.0 + ruff) continue;
          const px = cx + dx;
          const py = Math.round(tr.cy + dy);
          let c = 14;
          if (d > 0.80 && (v > 0.0 || u > 0.2)) c = 12;
          else if (u > 0.40 || v > 0.38) c = 13;
          else if (u < -0.15 && v < -0.15) c = 15;
          // Delicate golden torched ridge on upper tier edge
          if (ti >= 1 && v < -0.45 && u > 0.0) c = ti === 2 ? 17 : 16;
          else if (ti === 0 && Math.sin(u * 5.0) > 0.72 && v < 0.1) c = 16;
          // Subtle inner bottom lip shade separating rosette tiers
          if (ti > 0 && v > 0.65) c = 12;
          setPx(px, py, c);
        }
      }
    }
    // Cute tiny curved kiss tip
    setPx(cx + 1, 18, 16);
    setPx(cx + 2, 17, 17);
    setPx(cx, 18, 15);
    setPx(cx - 1, 19, 14);

    // Crisp twinkle star sparkle at meringue tip
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 5);
    if (spark > 0.30) {
      const sx = cx + 2, sy = 16;
      setPx(sx, sy, 15);
      if (spark > 0.58) {
        setPx(sx - 1, sy, 15); setPx(sx + 1, sy, 15);
        setPx(sx, sy - 1, 15); setPx(sx, sy + 1, 15);
      }
      if (spark > 0.82) {
        setPx(sx - 2, sy, 14); setPx(sx + 2, sy, 14);
        setPx(sx, sy - 2, 14);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawLemonTart(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return lemon_tart_16bit;
},
function(){
const madeleine_cake_16bit = (() => {
  // マドレーヌ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 24, 18],      // 1: dark warm outline
    // Warm pale golden butter scallop madeleine sponge
    [134, 72, 26],     // 2: edge deep toasted brown
    [176, 108, 40],    // 3: ridge groove shadow
    [214, 148, 60],    // 4: warm baked amber mid
    [238, 186, 92],    // 5: pale golden sponge
    [250, 216, 132],   // 6: soft butter-yellow lit ridge
    [255, 240, 180],   // 7: moving silky rib sheen
    [255, 252, 224]    // 8: bright butter glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawMadeleine(t) {
    const phase = (t / N) * Math.PI * 2;
    const puff = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const scaleY = 1.0 + puff * 0.045;
    const scaleX = 1.0 - puff * 0.015;
    const sheenAng = -0.85 + (t / N) * 1.7;

    const cx = 34;
    const cy = 35;
    const ca = Math.cos(-0.24), sa = Math.sin(-0.24);

    // 1. Thick golden baked cake rim side beneath tilted scallop shell
    for (let y = 10; y <= 60; y++) {
      for (let x = 8; x <= 60; x++) {
        const dx = (x - cx) / scaleX;
        const dy = (y - (cy + 4.4)) / scaleY;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        const v = (20 - ly) / 39;
        if (v < 0 || v > 1.1) continue;
        const halfW = 5.2 + 21.8 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
        const fanAng = Math.atan2(lx, Math.max(1, 22 - ly));
        const scallop = v > 0.72 ? Math.max(0, Math.cos(fanAng * 10.6)) * 3.0 : 0;
        const topEdge = -16.5 - scallop + Math.pow(lx / 23, 2) * 8.5;
        if (Math.abs(lx) > halfW || ly < topEdge) continue;
        setPx(x, y, (ly > 10 || lx > 6) ? 2 : 3);
      }
    }

    // 2. Crisp scalloped fan shell with 7 unmistakable rounded ribs!
    for (let y = 8; y <= 57; y++) {
      for (let x = 8; x <= 60; x++) {
        const dx = (x - cx) / scaleX;
        const dy = (y - (cy - 0.6)) / scaleY;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        const v = (20 - ly) / 39;
        if (v < 0 || v > 1.1) continue;
        const halfW = 5.0 + 21.8 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
        const distFromHinge = Math.hypot(lx, 22.0 - ly);
        const fanAng = Math.atan2(lx, Math.max(1.5, 22.5 - ly));
        const rib = Math.cos(fanAng * 10.6);
        const scallop = v > 0.70 ? Math.max(0, rib) * 3.0 : 0;
        const topEdge = -16.5 - scallop + Math.pow(lx / 23, 2) * 8.2;
        if (Math.abs(lx) > halfW || ly < topEdge) continue;

        const isEdge = Math.abs(lx) > halfW - 1.9 || ly < topEdge + 1.5 || v < 0.06;
        const dome = Math.max(0, 1 - Math.pow(lx / halfW, 2) * 0.85 - Math.pow((v - 0.52) / 0.56, 2) * 0.65);

        let c = 5;
        if (isEdge) {
          c = (lx > 5 || v < 0.14) ? 2 : 3;
        } else {
          if (rib < -0.58) c = 3;
          else if (rib < -0.15) c = 4;
          else if (rib > 0.42 && dome > 0.20) c = 6;
          else if (lx > 10 || v < 0.18) c = 4;
          if (distFromHinge < 8.5) c = Math.min(c, 4);
        }

        const dSheen = Math.abs(fanAng - sheenAng);
        if (!isEdge && rib > 0.10 && dSheen < 0.22 && distFromHinge > 9) {
          c = dSheen < 0.10 && dome > 0.30 ? 8 : 7;
        } else if (!isEdge && rib > -0.12 && dSheen < 0.32 && c < 6) {
          c = 6;
        }
        setPx(x, y, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawMadeleine(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return madeleine_cake_16bit;
},
function(){
const financier_cake_16bit = (() => {
  // フィナンシェ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 16],      // 1: dark warm outline
    // Deep toasted caramelized gold-ingot crust edges
    [104, 48, 18],     // 2: edge darkest brown
    [152, 78, 26],     // 3: edge rich toasted amber
    [198, 118, 40],    // 4: toasted rim mid
    // Rich golden almond butter top & smooth crumb side
    [220, 156, 56],    // 5: golden mid shade
    [242, 192, 82],    // 6: golden butter body
    [254, 222, 124],   // 7: golden lit surface
    [255, 242, 178],   // 8: moist butter sheen
    [255, 253, 228]    // 9: crisp corner glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  const topN = [40, 15];
  const topE = [60, 26];
  const topS = [27, 45];
  const topW = [7,  34];
  const sideH = 12;

  function xyToUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    const det = 20 * 19 - 11 * (-33);
    const u = (dx * 19 - dy * (-33)) / det;
    const v = (20 * dy - 11 * dx) / det;
    return [u, v];
  }

  function drawFinancier(t) {
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = -0.35 + ((t / N) * 1.7);

    // 1. Left-front trapezoid wall (smooth baked clusters)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const f = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = topW[1] + (topS[1] - topW[1]) * f;
      for (let d = 0; d <= sideH; d++) {
        const taper = Math.round((d / sideH) * 2);
        const y = Math.round(yTop + d);
        const px = x + (f < 0.5 ? taper : -taper * 0.2);
        const wave = Math.sin(x * 0.7 + d * 0.9);
        let c = 4;
        if (d === 0) c = 5;
        else if (d >= sideH - 1) c = 2;
        else if (d > sideH - 4) c = 3;
        else if (d > 2 && d < sideH - 4 && wave > 0.1) c = 5;
        else if (wave < -0.65 && d > 2) c = 3;
        setPx(px, y, c);
      }
    }

    // 2. Right-front long trapezoid wall (darker shaded)
    for (let x = topS[0]; x <= topE[0]; x++) {
      const f = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = topS[1] + (topE[1] - topS[1]) * f;
      for (let d = 0; d <= sideH; d++) {
        const y = Math.round(yTop + d);
        const taper = Math.round((d / sideH) * 2 * f);
        const wave = Math.sin(x * 0.65 - d * 0.8);
        let c = 3;
        if (d === 0) c = 4;
        else if (d >= sideH - 2) c = 2;
        else if (wave < -0.55) c = 2;
        else if (wave > 0.65 && d < 6) c = 4;
        if (x <= topS[0] + 1) c = d === 0 ? 5 : 2;
        setPx(x - taper, y, c);
      }
    }

    // 3. Top flat caramelized golden almond ingot face
    for (let y = 13; y <= 47; y++) {
      for (let x = 6; x <= 61; x++) {
        const [u, v] = xyToUV(x, y);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const cornerCut = (Math.min(u, 1 - u) + Math.min(v, 1 - v));
        if (cornerCut < 0.08) continue;

        const edgeDist = Math.min(u, 1 - u, v, 1 - v);
        let c = 6;
        if (edgeDist < 0.07) {
          c = (u > 0.8 || v > 0.88) ? 2 : 3;
        } else if (edgeDist < 0.16) {
          c = (u > 0.72 || v > 0.8) ? 3 : 4;
        } else if (edgeDist < 0.24) {
          c = 5;
        } else {
          const cxDist = Math.hypot((u - 0.45) * 1.1, (v - 0.46) * 0.9);
          c = cxDist < 0.30 ? 7 : 6;
        }

        const dSheen = Math.abs(v - sheenPos + (u - 0.5) * 0.3);
        if (edgeDist > 0.12 && dSheen < 0.09) c = 8;
        else if (edgeDist > 0.10 && dSheen < 0.17 && c < 7) c = 7;

        setPx(x, y, c);
      }
    }

    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 - 0.8), 6);
    if (spark > 0.35) {
      const sx = 27, sy = 44;
      setPx(sx, sy, 9);
      if (spark > 0.65) {
        setPx(sx - 1, sy, 9); setPx(sx + 1, sy, 9);
        setPx(sx, sy - 1, 9); setPx(sx, sy + 1, 9);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawFinancier(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return financier_cake_16bit;
},
function(){
const french_toast_16bit = (() => {
  // フレンチトースト　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 16],      // 1: dark warm outline
    // Toasted eggy bread crust
    [98, 46, 18],      // 2: crust deep brown
    [146, 74, 26],     // 3: crust rich toast
    [194, 112, 42],    // 4: crust golden rim
    // Fluffy egg-soaked bread interior & top golden sear
    [212, 152, 62],    // 5: bread side shade
    [236, 188, 92],    // 6: bread eggy mid
    [250, 218, 134],   // 7: bread soft golden
    [255, 240, 178],   // 8: bread lit crumb
    // Rich amber maple syrup
    [116, 40, 10],     // 9: syrup deep edge
    [172, 74, 16],     // 10: syrup rich amber
    [224, 120, 28],    // 11: syrup glowing gold-amber
    [255, 216, 116],   // 12: syrup glossy glint
    // Crisp pale-yellow square butter pat
    [206, 160, 42],    // 13: butter shade edge
    [244, 216, 88],    // 14: butter pale yellow side
    [255, 244, 158],   // 15: butter bright top
    [255, 255, 226]    // 16: butter crisp specular
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  const topN = [35, 13];
  const topE = [62, 27];
  const topS = [35, 42];
  const topW = [8,  27];
  const sideH = 16;

  function xyToUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    const u = (dx / 27 + dy / 14.5) * 0.5;
    const v = (dy / 14.5 - dx / 27) * 0.5;
    return [u, v];
  }

  function drawFrenchToast(t) {
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const dripShift = t / N;

    // 1. Thick left-front bread wall (smooth fluffy crumb clusters)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const f = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const y = yTop + d;
        const pore = Math.sin(x * 0.9 + d * 0.8) * Math.cos(x * 0.45 - d * 1.1);
        let c = 6;
        if (d <= 1 || d >= sideH - 1 || x <= topW[0] + 1) c = d >= sideH - 1 ? 2 : 3;
        else if (d === 2 || d === sideH - 2) c = 4;
        else if (pore < -0.52) c = 5;
        else if (pore > 0.35) c = 7;
        setPx(x, y, c);
      }
    }

    // 2. Thick right-front bread wall (darker shaded)
    for (let x = topS[0]; x <= topE[0]; x++) {
      const f = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const y = yTop + d;
        const pore = Math.sin(x * 0.8 - d * 0.7);
        let c = 5;
        if (d <= 1 || d >= sideH - 1 || x >= topE[0] - 1) c = 2;
        else if (x === topS[0]) c = 3;
        else if (pore < -0.5) c = 4;
        else if (pore > 0.55) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Top golden-toasted eggy surface
    for (let y = 12; y <= 44; y++) {
      for (let x = 7; x <= 63; x++) {
        const [u, v] = xyToUV(x, y);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const eDist = Math.min(u, 1 - u, v, 1 - v);
        let c = 7;
        if (eDist < 0.08) c = (u > 0.85 || v > 0.85) ? 2 : 3;
        else if (eDist < 0.16) c = 4;
        else {
          const sear = Math.sin(u * 8.0 + v * 4.5) * Math.cos(v * 6.5 - u * 4.0);
          if (sear > 0.42) c = 5;
          else if (sear > 0.02) c = 6;
          else c = 7;
          if (sear < -0.5) c = 8;
        }
        setPx(x, y, c);
      }
    }

    // 4. Generous glossy amber maple syrup puddle spreading over top face
    for (let y = 15; y <= 44; y++) {
      for (let x = 12; x <= 58; x++) {
        const [u, v] = xyToUV(x, y);
        if (u < 0.04 || u > 0.98 || v < 0.04 || v > 0.98) continue;
        const d = Math.hypot((u - 0.52) * 1.05, (v - 0.52) * 1.05);
        const lobe = 0.07 * Math.sin(Math.atan2(v - 0.5, u - 0.5) * 4.0 + 0.5);
        if (d > 0.40 + lobe + melt * 0.03) continue;
        let c = 10;
        if (d > 0.34 + lobe) c = 9;
        else if (d < 0.28 && u < 0.65 && v < 0.65) c = 11;
        if (Math.abs(d - (0.18 + 0.16 * ((dripShift * 2) % 1))) < 0.04 && u < 0.68) c = 12;
        setPx(x, y, c);
      }
    }

    // Juicy thick amber syrup trails dripping down front-left & front-right walls
    const drips = [
      { side: 'L', f: 0.66, len: 7.0 + melt * 3.0 },
      { side: 'L', f: 0.88, len: 11.0 + melt * 2.5 },
      { side: 'R', f: 0.20, len: 9.0 + melt * 3.0 }
    ];
    for (const dr of drips) {
      let x0, y0;
      if (dr.side === 'L') {
        x0 = Math.round(topW[0] + (topS[0] - topW[0]) * dr.f);
        y0 = Math.round(topW[1] + (topS[1] - topW[1]) * dr.f);
      } else {
        x0 = Math.round(topS[0] + (topE[0] - topS[0]) * dr.f);
        y0 = Math.round(topS[1] + (topE[1] - topS[1]) * dr.f);
      }
      const lenI = Math.round(dr.len);
      for (let k = 0; k <= lenI; k++) {
        const w = k >= lenI - 2 ? 2 : 1;
        for (let dx = -1; dx <= w; dx++) {
          if (dx === w && k < lenI - 2) continue;
          let c = (dx === w || k === lenI) ? 9 : 10;
          if (dx === 0 && k < lenI) c = 11;
          const glintK = ((dripShift * 12) % (lenI + 2));
          if (dx === 0 && (Math.abs(k - glintK) < 1.2 || k === lenI - 1)) c = 12;
          setPx(x0 + dx, y0 + k, c);
        }
      }
    }

    // 5. Crisp pale-yellow square butter pat clearly separated on top!
    const bx = 35;
    const by = 24.5 + melt * 1.4;
    const bH = Math.round(5 - melt * 1.2);
    // Dark syrup contact outline under butter block
    for (let dy = -3; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const bu = (dx / 7.5 + dy / 4.2) * 0.5;
        const bv = (dy / 4.2 - dx / 7.5) * 0.5;
        if (Math.abs(bu) > 0.58 || Math.abs(bv) > 0.58) continue;
        setPx(bx + dx, by + dy + bH, 9);
      }
    }
    // Sides of butter square
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const bu = (dx / 7.5 + dy / 4.2) * 0.5;
        const bv = (dy / 4.2 - dx / 7.5) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        for (let h = 1; h <= bH; h++) {
          setPx(bx + dx, by + dy + h, bu > 0 ? 13 : 14);
        }
      }
    }
    // Flat square top of butter pat
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const bu = (dx / 7.5 + dy / 4.2) * 0.5;
        const bv = (dy / 4.2 - dx / 7.5) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        let c = 15;
        if (bu > 0.36 || bv > 0.36) c = 14;
        if (bu < -0.10 && bv < -0.10) c = 16;
        setPx(bx + dx, by + dy, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawFrenchToast(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return french_toast_16bit;
},
function(){
const creme_brulee_16bit = (() => {
  // クレームブリュレ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 34],      // 1: dark chromatic outline
    // White fluted porcelain ramekin dish (cool slate shades for #dee5f0 legibility)
    [122, 134, 164],   // 2: dish deep shadow rib
    [164, 176, 204],   // 3: dish mid cool shade
    [206, 214, 232],   // 4: dish light shade
    [240, 242, 248],   // 5: dish bright porcelain
    [255, 255, 255],   // 6: dish specular rim
    // Caramelized glassy dark amber burnt sugar crust
    [54, 18, 10],      // 7: burnt caramel deepest char
    [98, 34, 12],      // 8: caramel dark amber
    [150, 62, 16],     // 9: caramel rich red-amber
    [202, 104, 26],    // 10: caramel golden glass
    [238, 158, 52],    // 11: caramel bright amber
    [255, 224, 136],   // 12: glass sheen band
    [255, 252, 222]    // 13: sharp sparkle glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 89.3 + y * 241.9) * 43758.5453;
    return n - Math.floor(n);
  }

  function drawCremeBrulee(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 35;
    const rimY = 28;
    const rx = 26.2;
    const ry = 13.8;
    const botY = 55;

    // 1. White fluted porcelain ramekin cup body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx * (1.0 - 0.14 * Math.pow(v, 1.4));
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 6.0 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const rib = Math.sin(ang * 15.0);
        let c = 5;
        if (v > 0.84) c = 2;
        else if (u > 0.52) c = rib > 0.45 ? 3 : 2;
        else if (u > 0.18) c = rib > 0.35 ? 4 : (rib < -0.5 ? 2 : 3);
        else if (u < -0.35) c = rib > 0.35 ? 6 : (rib < -0.55 ? 3 : 5);
        else c = rib > 0.4 ? 5 : (rib < -0.45 ? 3 : 4);
        // Subtle thick upper lip roll band
        const frontRimArc = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y >= frontRimArc && y <= frontRimArc + 3.2) {
          c = u < -0.25 ? 6 : (u < 0.38 ? 5 : 4);
        } else if (y > frontRimArc + 3.2 && y <= frontRimArc + 4.4) {
          c = 2;
        }
        setPx(x, y, c);
      }
    }

    // 2. White ceramic rim oval ring
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.72) {
          let c = 6;
          if (ny > 0.25 && nx > 0.4) c = 4;
          else if (nx > 0.45 || (ny < -0.25 && d < 0.82)) c = 4;
          else if (ny < -0.45) c = 5;
          setPx(x, y, c);
        }
      }
    }

    // 3. Brim-full glassy caramelized amber sugar crust
    const rxC = rx * 0.85;
    const ryC = ry * 0.84;
    const sweep = -1.7 + (t / N) * 3.4;
    for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 1); y++) {
      for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
        const nx = (x - cx) / rxC;
        const ny = (y - rimY) / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const patch = Math.sin(nx * 5.2 + 0.8) * Math.cos(ny * 4.8 - 0.5) + Math.sin((nx - ny) * 3.4) * 0.5;
        let c = 9;
        if (d > 0.86) c = 7;
        else if (patch > 0.65) c = 7;
        else if (patch > 0.22) c = 8;
        else if (patch < -0.55) c = 11;
        else if (patch < -0.15) c = 10;
        if (hash(x, y) < 0.055 && c > 7) c--;

        // Diagonal glass-like specular shine sliding across caramelized surface
        const diag = (nx * 0.72 + ny * 0.68) - sweep;
        if (d < 0.90) {
          if (Math.abs(diag) < 0.13) c = 13;
          else if (Math.abs(diag) < 0.25) c = 12;
          else if (Math.abs(diag + 0.34) < 0.07) c = 12;
        }
        setPx(x, y, c);
      }
    }

    // Crisp rim inner groove around caramel crust
    for (let a = 0; a < 96; a++) {
      const ang = (a / 96) * Math.PI * 2;
      if (Math.sin(ang) < 0.08) {
        setPx(cx + Math.cos(ang) * (rxC + 0.4), rimY + Math.sin(ang) * (ryC + 0.2), 7);
      }
    }

    // Sharp sparkling star glint on caramel surface
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 6);
    if (spark > 0.42) {
      const sx = 28, sy = 25;
      setPx(sx, sy, 13);
      if (spark > 0.68) {
        setPx(sx - 1, sy, 13); setPx(sx + 1, sy, 13);
        setPx(sx, sy - 1, 13); setPx(sx, sy + 1, 13);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawCremeBrulee(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return creme_brulee_16bit;
},
function(){
const affogato_bowl_16bit = (() => {
  // アフォガート　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 22, 34],      // 1: dark chromatic outline
    // Clear glass small round bowl (cool ice-blue tones)
    [104, 130, 168],   // 2: glass deep shade edge
    [152, 180, 214],   // 3: glass mid blue-gray
    [198, 220, 244],   // 4: glass light tint
    [244, 250, 255],   // 5: glass bright reflection
    // Rich dark espresso & crema swirl
    [46, 22, 14],      // 6: espresso deepest dark brown
    [82, 40, 20],      // 7: espresso rich dark
    [126, 66, 32],     // 8: espresso warm mid
    [176, 108, 54],    // 9: golden crema edge
    [224, 168, 106],   // 10: espresso-cream marbling
    [252, 232, 192],   // 11: glossy liquid glint
    // White vanilla ice cream scoop (cool shade + tiny bean flecks)
    [166, 176, 198],   // 12: ice cream deep shade
    [206, 214, 232],   // 13: ice cream cool mid
    [242, 244, 250],   // 14: ice cream bright cream
    [255, 255, 252],   // 15: ice cream pure highlight
    [92, 66, 48]       // 16: vanilla bean speck
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawAffogato(t) {
    const phase = (t / N) * Math.PI * 2;
    const sink = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const cx = 35;
    const rimY = 27;
    const rx = 25.0;
    const ry = 10.2;
    const botY = 58;

    // 1. Small rounded glass foot ring
    for (let y = 52; y <= botY; y++) {
      const v = (y - 52) / 6;
      const hw = 11.2 + v * 2.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 2.0 + 2.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 3;
        if (y === Math.floor(botArc)) c = 2;
        else if (u < -0.35) c = 5;
        else if (u > 0.35) c = 2;
        else c = 4;
        setPx(x, y, c);
      }
    }

    // 2. Back inner glass rim edge behind ice cream
    for (let y = Math.round(rimY - ry); y <= rimY + 2; y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny < 0.15) {
          setPx(x, y, d > 0.80 ? (nx < 0 ? 5 : 4) : 3);
        }
      }
    }

    // 3. Round glass bowl body filled with dark espresso visible through clear glass wall
    const liquidLevel = 33.5 - sink * 0.8;
    for (let y = rimY; y <= 53; y++) {
      const v = (y - rimY) / (53 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.05)));
      const hw = Math.max(10.0, rx * (0.35 + 0.65 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 3;
        if (y > liquidLevel && y >= rimY + 1) {
          const swirl = Math.sin(u * 5.0 + v * 4.5 + phase) * 0.5 + 0.5;
          if (v > 0.80 || Math.abs(u) > 0.86) c = 6;
          else if (v < 0.45 && swirl > 0.58) c = 9;
          else if (swirl > 0.65) c = 8;
          else c = 7;
          // Subtle glass wall sheen strictly INSIDE the bowl body (never breaking rim!)
          if (u > -0.78 && u < -0.60 && v > 0.34 && v < 0.78) c = 5;
          else if (u > 0.68 && u < 0.82 && v > 0.36 && v < 0.70) c = 4;
        } else {
          c = u < -0.45 ? 5 : (u > 0.45 ? 2 : 4);
        }
        // Clear curved thick glass bottom wall
        if (v > 0.86 && Math.abs(u) < 0.82) c = u < 0 ? 4 : 3;
        setPx(x, y, c);
      }
    }

    // 4. Espresso surface pool rippling inside glass rim
    const rPoolX = rx * 0.90;
    const rPoolY = ry * 0.88;
    for (let y = Math.round(rimY - rPoolY + 1); y <= Math.round(rimY + rPoolY + 1); y++) {
      for (let x = Math.round(cx - rPoolX); x <= Math.round(cx + rPoolX); x++) {
        const nx = (x - cx) / rPoolX;
        const ny = (y - (rimY + 1.2)) / rPoolY;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 14.0 - phase * 2.0 + sink * 1.4);
        let c = 7;
        if (d > 0.86) c = 6;
        else if (d > 0.66 && rip > 0.15) c = 9;
        else if (rip > 0.45) c = 10;
        else if (rip > 0.15) c = 8;
        if (ny > 0.18 && nx < -0.15 && Math.abs(rip - 0.68) < 0.22) c = 11;
        setPx(x, y, c);
      }
    }

    // 5. Smooth plump white vanilla ice cream scoop bobbing gently with rich glossy espresso cascade
    const scoopY = 23.0 + sink * 2.0;
    const rxS = 14.5 + sink * 0.4;
    const ryS = 12.8 - sink * 0.5;
    for (let y = Math.round(scoopY - ryS - 1); y <= Math.round(scoopY + ryS + 2); y++) {
      for (let x = Math.round(cx - rxS - 1); x <= Math.round(cx + rxS + 1); x++) {
        const nx = (x - cx) / rxS;
        const ny = (y - scoopY) / ryS;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const poolEdge = rimY + 3.6 + 4.4 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.6));
        if (y > poolEdge) continue;

        let c = 14;
        if (ny > 0.35 || nx > 0.52) c = 12;
        else if (ny > 0.08 || nx > 0.28 || d > 0.80) c = 13;
        else if (nx < -0.12 && ny < -0.18) c = 15;

        // Smooth glossy espresso crown pouring neatly down 3 rounded lobes
        const lobe = -0.34
          + 0.42 * Math.exp(-Math.pow((nx + 0.48) / 0.22, 2))
          + 0.65 * Math.exp(-Math.pow((nx - 0.04) / 0.26, 2)) * (0.9 + 0.15 * sink)
          + 0.38 * Math.exp(-Math.pow((nx - 0.50) / 0.20, 2));
        if (ny < lobe - 0.14) {
          c = ny < -0.58 && nx < -0.05 ? 11 : (ny < -0.45 ? 8 : 7);
          if (Math.abs(nx + 0.12) < 0.09 && ny < -0.35) c = 11;
        } else if (ny < lobe - 0.02) {
          c = 6;
        } else if (ny < lobe + 0.08 && nx > -0.8 && nx < 0.8) {
          c = 9;
        }

        // Tiny clean vanilla bean flecks on exposed white scoop
        if (c >= 13 && c <= 14 && ((x === cx - 6 && y === Math.round(scoopY + 2)) || (x === cx + 6 && y === Math.round(scoopY + 1)) || (x === cx + 2 && y === Math.round(scoopY + 5)))) {
          c = 16;
        }
        setPx(x, y, c);
      }
    }

    // Crisp continuous translucent front glass lip band
    for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
      const u = (x - cx) / rx;
      const frontRim = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      setPx(x, frontRim - 1, u < 0.1 ? 5 : 4);
      setPx(x, frontRim, u < -0.25 ? 5 : 3);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawAffogato(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return affogato_bowl_16bit;
},
function(){
const gelato_cone_16bit = (() => {
  // 二段ジェラート　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 24],      // 1: dark chromatic outline
    // Golden-brown waffle cone crisscross grid
    [102, 52, 20],     // 2: cone deep shadow / groove
    [152, 84, 30],     // 3: cone shade
    [198, 126, 48],    // 4: cone mid
    [234, 170, 78],    // 5: cone light waffle ridge
    [252, 212, 130],   // 6: cone bright rim highlight
    // Lower pale green pistachio gelato scoop
    [62, 108, 48],     // 7: pistachio shadow
    [104, 162, 76],    // 8: pistachio mid shade
    [152, 208, 112],   // 9: pistachio pale green base
    [196, 236, 152],   // 10: pistachio light
    [234, 252, 202],   // 11: pistachio highlight
    [116, 74, 38],     // 12: crushed pistachio nut speck
    // Upper vivid red berry gelato scoop
    [122, 18, 42],     // 13: berry deep shadow
    [184, 30, 58],     // 14: berry rich red shade
    [234, 58, 84],     // 15: berry vivid red
    [252, 116, 136],   // 16: berry creamy light
    [255, 206, 216],   // 17: berry glossy specular
    [255, 246, 248]    // 18: crisp highlight spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 119.3 + y * 283.1) * 43758.5453;
    return n - Math.floor(n);
  }

  function drawGelatoCone(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36;

    // 1. Crisp tapered waffle cone with diagonal baked grid pattern
    const coneTop = 38;
    const coneBot = 66;
    for (let y = coneTop; y <= coneBot; y++) {
      const v = (y - coneTop) / (coneBot - coneTop);
      const hw = 14.5 * (1.0 - v * 0.90);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(0.8, hw);
        const g1 = Math.sin((x + y) * 1.15);
        const g2 = Math.sin((x - y) * 1.15);
        const isLine = g1 < -0.58 || g2 < -0.58;
        let c = 4;
        if (isLine) {
          c = u > 0.25 ? 2 : 3;
        } else {
          if (u > 0.45) c = 3;
          else if (u < -0.25) c = 5;
          else c = 4;
          if (g1 > 0.45 && g2 > 0.45 && u < 0.05) c = 6;
        }
        if (y < coneTop + 3) c = Math.min(c, 3);
        setPx(x, y, c);
      }
    }

    // Thick rolled golden waffle rim collar
    for (let y = coneTop - 2; y <= coneTop + 2; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const u = (x - cx) / 16.0;
        if (Math.abs(u) > 1.0) continue;
        const arc = coneTop + 3.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (Math.abs(y - arc) > 1.7) continue;
        const c = y < arc ? (u < 0.25 ? 6 : 5) : (u > 0.45 ? 2 : 3);
        setPx(x, y, c);
      }
    }

    // 2. Lower scoop: plump round pale-green pistachio gelato
    const py0 = 31.5;
    const rxP = 16.0, ryP = 12.6;
    for (let y = Math.round(py0 - ryP - 1); y <= Math.round(py0 + ryP + 1); y++) {
      for (let x = Math.round(cx - rxP - 1); x <= Math.round(cx + rxP + 1); x++) {
        const nx = (x - cx) / rxP;
        const ny = (y - py0) / ryP;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rimArc = coneTop + 1.8 + 2.4 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        if (y > rimArc) continue;
        let c = 9;
        if (ny > 0.45 || nx > 0.56 || d > 0.86) c = 7;
        else if (ny > 0.14 || nx > 0.28) c = 8;
        else if (nx < -0.18 && ny < -0.05) c = 10;
        if (nx < -0.32 && ny > -0.30 && ny < 0.05) c = 11;
        if (ny < -0.46) c = Math.min(c, 8);
        if (hash(x, y) < 0.036 && d < 0.78) c = 12;
        setPx(x, y, c);
      }
    }

    // Soft pistachio scoop skirt curls around rim
    for (let a = -3; a <= 3; a++) {
      const bx = cx + a * 4.5;
      const by = coneTop + 0.5 + (Math.abs(a) % 2) * 0.8;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            setPx(bx + dx, by + dy, dy > 0 ? 7 : (a < 0 ? 10 : 9));
          }
        }
      }
    }

    // 3. Upper scoop: plump spherical vivid red berry gelato
    const by0 = 18.2;
    const rxB = 14.5, ryB = 12.6;
    const sheenShift = Math.sin(phase) * 0.12;
    for (let y = Math.round(by0 - ryB - 1); y <= Math.round(by0 + ryB + 2); y++) {
      for (let x = Math.round(cx - rxB - 1); x <= Math.round(cx + rxB + 1); x++) {
        const nx = (x - cx) / rxB;
        const ny = (y - by0) / ryB;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 15;
        if (ny > 0.45 || nx > 0.55 || d > 0.87) c = 13;
        else if (ny > 0.15 || nx > 0.30) c = 14;
        else if (nx < -0.15 && ny < -0.15) c = 16;
        // Crisp compact curved glossy highlight arc (no oversized white blob)
        const hd = Math.hypot((nx + 0.36 - sheenShift) * 1.15, (ny + 0.42) * 1.45);
        if (hd < 0.18 && nx < -0.05) c = 18;
        else if (hd < 0.30 && ny < -0.05) c = 17;
        setPx(x, y, c);
      }
    }

    // Crisp rounded berry bottom lip separating scoops cleanly
    for (let x = cx - 14; x <= cx + 14; x++) {
      const u = (x - cx) / 14.2;
      if (Math.abs(u) > 0.96) continue;
      const sy = Math.round(by0 + ryB - 1.4 - 2.2 * u * u);
      setPx(x, sy + 1, 7);
    }

    // 4. Slow glossy melting berry drip stretching smoothly from upper scoop rim
    const meltCycle = t / N;
    const dripStretch = 3.0 + Math.pow(Math.sin(meltCycle * Math.PI), 0.8) * 6.5;
    const dx0 = cx - 5;
    const dy0 = 28;
    const lenI = Math.round(dripStretch);
    for (let k = 0; k <= lenI; k++) {
      const isTip = k >= lenI - 2;
      const w = isTip ? 1.8 : 1.1;
      for (let ox = -2; ox <= 2; ox++) {
        if (Math.abs(ox) > w) continue;
        let c = ox > 0 ? 13 : 15;
        if (ox === 0 && isTip) c = 17;
        else if (ox === -1 && isTip) c = 18;
        else if (ox === 0) c = 16;
        setPx(dx0 + ox, dy0 + k, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawGelatoCone(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return gelato_cone_16bit;
},
function(){
const cinnamon_roll_16bit = (() => {
  // シナモンロール　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 18],      // 1: dark warm outline
    // Golden baked sweet dough
    [126, 66, 26],     // 2: dough deep shadow
    [172, 100, 40],    // 3: dough baked edge
    [214, 144, 62],    // 4: dough golden mid
    [242, 184, 98],    // 5: dough soft lit
    [254, 218, 138],   // 6: dough highlight
    // Rich dark cinnamon-brown sugar swirl
    [56, 22, 12],      // 7: cinnamon deepest groove
    [94, 40, 18],      // 8: cinnamon dark brown
    [138, 66, 26],     // 9: cinnamon warm rim
    // Thick white icing glaze (cool blue-slate shade for #dee5f0 legibility)
    [146, 158, 188],   // 10: icing deep shadow
    [188, 198, 222],   // 11: icing cool shade
    [228, 232, 244],   // 12: icing light
    [252, 252, 255],   // 13: icing glossy white
    [255, 255, 255],   // 14: icing bright highlight
    // Faint warm steam (post-outline, opaque)
    [164, 188, 220],   // 15: steam cool rim
    [250, 252, 255]    // 16: steam bright core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawCinnamonRoll(t) {
    const phase = (t / N) * Math.PI * 2;
    const ooze = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const cx = 36;
    const topY = 38;
    const rx = 25.5;
    const ry = 15.0;
    const botY = 61;

    // 1. Round plump golden baked outer side wall
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = rx * (1.0 - 0.08 * v * v);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 6.0 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const fold = Math.sin(u * 4.5);
        let c = 4;
        if (v > 0.78 || u > 0.62) c = 2;
        else if (v > 0.52 || u > 0.28 || fold < -0.68) c = 3;
        else if (u < -0.25 && v < 0.45) c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Plump oval top face showcasing the bold unmistakable cinnamon spiral!
    for (let y = Math.round(topY - ry - 1); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const ang = Math.atan2(ny, nx);
        const sp = d * 18.0 - ang;
        const wave = Math.sin(sp);
        let c = 5;
        if (wave < -0.42) {
          c = wave < -0.76 ? 7 : 8;
        } else if (wave < -0.16) {
          c = 9;
        } else {
          if (ny > 0.35 || nx > 0.55) c = 3;
          else if (d > 0.80) c = 4;
          else if (ny < -0.15 && nx < 0.2) c = 6;
          else c = 5;
        }
        setPx(x, y, c);
      }
    }

    // 3. Delicate organic white icing glaze crown + 3 sleek curved ribbons letting spiral shine!
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const dTop = Math.hypot(nx, ny);
        if (dTop > 0.98) continue;
        // Organic S-curved glaze ribbons centered nicely so dark cinnamon swirls stay clearly visible!
        const r1 = Math.abs((nx * 0.82 - ny * 0.56) + 0.34 - Math.sin(ny * 3.8) * 0.08);
        const r2 = Math.abs((nx * 0.82 - ny * 0.56) - 0.04 + Math.cos(ny * 3.5) * 0.07);
        const r3 = Math.abs((nx * 0.82 - ny * 0.56) - 0.40 - Math.sin(ny * 3.4) * 0.06);
        const minR = Math.min(r1, r2, r3);
        const thick = 0.088 + 0.02 * Math.sin(nx * 6.0 - ny * 5.0);
        if (minR < thick && (ny > -0.82 && nx > -0.88 && nx < 0.88)) {
          let c = 13;
          if (minR > thick - 0.028) c = 10;
          else if (minR > thick - 0.052 && ny > 0.05) c = 11;
          else if (minR < 0.030 && ny < 0.3) c = 14;
          else c = 12;
          if (dTop < 0.6 && minR < 0.04 && Math.abs((nx + ny) - Math.sin(phase) * 0.55) < 0.28) c = 14;
          setPx(x, y, c);
        }
      }
    }

    // Glossy white drips gently oozing down front curved flank
    const frontDrips = [
      { x: cx - 12, baseLen: 6, phaseOff: 0.0 },
      { x: cx + 1,  baseLen: 9, phaseOff: 1.5 },
      { x: cx + 13, baseLen: 7, phaseOff: 3.1 }
    ];
    for (const fd of frontDrips) {
      const u = (fd.x - cx) / rx;
      const startY = Math.round(topY + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 2);
      const len = Math.round(fd.baseLen + (0.5 + 0.5 * Math.sin(phase + fd.phaseOff)) * 2.5 + ooze * 0.4);
      for (let k = 0; k <= len; k++) {
        const isTip = k >= len - 2;
        const w = isTip ? 1.8 : 1.3;
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) > w) continue;
          let c = 12;
          if (dx >= 1.5 || (isTip && k === len)) c = 10;
          else if (dx === 1) c = 11;
          else if (dx === 0 && k < len - 1) c = 13;
          else if (dx === -1 && isTip) c = 14;
          setPx(fd.x + dx, startY + k, c);
        }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const strands = [
      { bx: 28, by: 21, h: 15, off: 0.4, amp: 1.8 },
      { bx: 44, by: 20, h: 13, off: 3.0, amp: 1.6 }
    ];
    for (const st of strands) {
      const shift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy = st.by - Math.round(shift * 2);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 5) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.5 ? 15 : 16;
        if (u < 0.55 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.3 ? 16 : 15;
      }
    }
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    drawCinnamonRoll(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return cinnamon_roll_16bit;
}
]);
