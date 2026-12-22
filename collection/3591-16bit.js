window.pixelBatch("3591-16bit",[
function(){
const viking_longship_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [68, 40, 26],      // 2: oak hull deep
    [110, 66, 38],     // 3: oak hull mid
    [152, 98, 56],     // 4: oak hull bright
    [176, 32, 36],     // 5: red sail stripe deep
    [232, 58, 52],     // 6: red sail stripe vivid
    [226, 224, 214],   // 7: cream sail shade
    [252, 248, 236],   // 8: cream sail bright
    [186, 136, 36],    // 9: gold shield/dragon accent
    [248, 206, 74],    // 10: gold highlight
    [138, 100, 62],    // 11: oar shafts
    [46, 86, 146],     // 12: alternating blue shield
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const bob = Math.round(Math.sin(ph) * 1.1);
    const puff = Math.sin(ph * 2) * 1.6;
    const rowAng = Math.sin(ph * 2) * 0.45;
    grid.fill(0);

    // Tall wooden center mast & yardarm
    for (let y = 13; y <= 46; y++) {
      setPx(36, y + bob, 4);
      setPx(37, y + bob, 2);
    }
    for (let x = 22; x <= 51; x++) setPx(x, 19 + bob, 3);

    // Iconic red-and-white vertical striped billowing square Viking sail
    for (let y = 20; y <= 40; y++) {
      const k = (y - 20) / 20;
      const swell = Math.sin(k * Math.PI) * (4.0 + puff);
      const xL = Math.round(23 + swell * 0.35);
      const xR = Math.round(50 + swell);
      for (let x = xL; x <= xR; x++) {
        const stripe = Math.floor((x - xL) / 5) % 2;
        const hi = x < xL + (xR - xL) * 0.55;
        let c = stripe === 0 ? (hi ? 6 : 5) : (hi ? 8 : 7);
        if (y === 20 || y === 40) c = stripe === 0 ? 5 : 7;
        setPx(x, y + bob, c);
      }
    }

    // Sweeping dark-oak clinker-built longship hull + curved stern & dragon prow (right-facing)
    for (let x = 15; x <= 57; x++) {
      const u = (x - 36) / 21;
      const shear = u * u * 7.5;
      const yTop = 44 - shear + bob;
      const yBot = 53 - u * u * 2.5 + bob;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let c = 3;
        if (y === Math.round(yTop)) c = 4;
        else if ((y - Math.round(yTop)) % 3 === 0) c = 2;
        else if (y > yBot - 2) c = 2;
        setPx(x, y, c);
      }
    }
    // Swept carved dragon head prow curling boldly on right bow
    const neckPts = [[56, 37], [58, 34], [59, 31], [58, 28], [61, 27], [63, 28], [61, 30]];
    for (const [nx, ny] of neckPts) {
      setPx(nx, ny + bob, 4); setPx(nx + 1, ny + bob, 3);
      setPx(nx, ny + 1 + bob, 2);
    }
    setPx(60, 27 + bob, 10); setPx(62, 27 + bob, 9); setPx(59, 26 + bob, 10);
    // Curved rear dragon tail stern on left
    for (let j = 0; j < 8; j++) {
      setPx(15 - j * 0.4, 37 - j + bob, j > 5 ? 10 : 4);
      setPx(16 - j * 0.4, 37 - j + bob, 2);
    }

    // Row of 5 painted round Viking shields along gunwale
    const sxs = [22, 29, 36, 43, 50];
    for (let i = 0; i < sxs.length; i++) {
      const sx = sxs[i], sy = 45 + bob;
      const rim = i % 2 === 0 ? 6 : 12;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.5) {
            setPx(sx + dx, sy + dy, Math.hypot(dx, dy) < 1.0 ? 10 : (dx + dy < 0 ? 9 : rim));
          }
        }
      }
    }

    // Synchronized rowing wooden oars sweeping fore and aft
    for (const ox of [24, 31, 38, 45]) {
      const tipX = ox + Math.sin(rowAng) * 5.0;
      const tipY = 58 + bob - Math.cos(rowAng) * 1.4;
      for (let s = 0; s <= 10; s++) {
        const k = s / 10;
        const px = ox + (tipX - ox) * k;
        const py = 48 + bob + (tipY - (48 + bob)) * k;
        setPx(px, py, 11);
      }
      setPx(tipX, tipY, 4);
    }

    flush();
    return canvas;
  };
})();
return viking_longship_16bit;
},
function(){
const tropical_longtail_boat_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 28],      // 1: dark outline
    [82, 48, 28],      // 2: wood hull deep
    [130, 82, 44],     // 3: wood hull mid
    [176, 118, 66],    // 4: wood hull bright
    [224, 174, 112],   // 5: sunlit gunwale
    [234, 58, 72],     // 6: bright red ribbon
    [248, 198, 52],    // 7: bright gold ribbon
    [34, 168, 224],    // 8: bright turquoise ribbon
    [134, 146, 166],   // 9: silver drive shaft deep
    [216, 226, 240],   // 10: silver shaft bright
    [52, 138, 118],    // 11: canopy roof teal trim
    [244, 232, 206],   // 12: sun canopy cream canvas
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const bob = Math.round(Math.sin(ph) * 1.4);
    grid.fill(0);

    // Long silver outboard engine drive shaft trailing off rear left stern
    for (let s = 0; s <= 16; s += 0.5) {
      const sx = 24 - s * 0.85;
      const sy = 40 + s * 0.62 + bob;
      setPx(sx, sy, s % 2 < 1 ? 10 : 9);
      setPx(sx, sy + 1, 9);
    }
    // Engine block housing at rear pivot
    for (let y = 37; y <= 41; y++) {
      for (let x = 22; x <= 27; x++) setPx(x, y + bob, y < 39 ? 10 : 9);
    }

    // Small shaded sun canopy awning resting near mid-hull
    for (const px of [31, 46]) {
      for (let y = 32; y <= 43; y++) setPx(px, y + bob, 4);
    }
    for (let y = 30; y <= 33; y++) {
      for (let x = 29; x <= 48; x++) {
        setPx(x, y + bob, y === 33 ? 11 : y === 30 ? 12 : 11);
      }
    }

    // Graceful curved wooden tropical longtail boat hull (right-facing)
    for (let x = 20; x <= 57; x++) {
      const u = (x - 38) / 19;
      const yTop = 41 + (u < -0.5 ? (u + 0.5) * 4 : 0) + (u > 0.6 ? -(u - 0.6) * 9 : 0) + bob;
      const yBot = 48 - u * u * 3.5 + bob;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let c = 3;
        if (y === Math.round(yTop)) c = 5;
        else if (y === Math.round(yTop + 1)) c = 4;
        else if (y >= Math.round(yBot) - 1) c = 2;
        if (y === Math.round(yTop + 2) && x > 24 && x < 54) c = 11;
        setPx(x, y, c);
      }
    }

    // Iconic tall sweeping upward curved bow stem rising on right!
    for (let j = 0; j <= 19; j++) {
      const k = j / 19;
      const bx = 56 + k * 4.5 + Math.sin(k * 2.1) * 1.6;
      const by = 39 - j + bob;
      setPx(bx, by, 4);
      setPx(bx + 1, by, 3);
      if (j < 12) setPx(bx + 2, by, 2);
    }

    // Bright colorful silk ribbons tied to bow tip fluttering in sea breeze!
    const ribbonCols = [6, 7, 8];
    for (let r = 0; r < 3; r++) {
      const col = ribbonCols[r];
      const len = 11 + r * 2;
      for (let i = 0; i < len; i++) {
        const rx = 59 - i * 0.9;
        const ry = 24 + r * 2.6 + Math.sin(ph * 2 - i * 0.5 + r) * (0.6 + i * 0.14) + bob;
        setPx(rx, ry, col);
        setPx(rx, ry + 1, col);
      }
    }

    flush();
    return canvas;
  };
})();
return tropical_longtail_boat_16bit;
},
function(){
const scenic_glass_train_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 36],      // 1: dark outline
    [136, 26, 34],     // 2: red express deep
    [206, 46, 48],     // 3: red express vivid
    [244, 104, 92],    // 4: red highlight
    [202, 214, 228],   // 5: white stripe shade
    [248, 250, 255],   // 6: crisp white body
    [36, 86, 148],     // 7: panorama blue glass deep
    [76, 160, 224],    // 8: panorama blue glass mid
    [152, 224, 252],   // 9: panorama bright glass
    [255, 255, 255],   // 10: sliding white sheen streak
    [42, 46, 58],      // 11: bogie wheel/frame dark
    [118, 128, 148],   // 12: wheel steel rim
    [255, 240, 142],   // 13: warm front headlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function wheel(cx, cy, ph) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.3) {
          const ang = Math.atan2(dy, dx) - ph * 3;
          setPx(cx + dx, cy + dy, d < 1.6 ? 12 : Math.sin(ang * 4) > 0.2 ? 12 : 11);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const sheenX = 66 - (t / N) * 62; // glides backward across roof glass!
    grid.fill(0);

    // Sleek right-facing panoramic Alpine express train car
    for (let y = 26; y <= 48; y++) {
      const xR = y < 38 ? 63 - Math.pow((38 - y) / 12, 1.5) * 9 : 63;
      const xL = y < 30 ? 11 + (30 - y) * 0.5 : 10;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y <= 37) {
          // Tall curved sky-view panoramic blue glass roof & side panes!
          const pillar = (x === 21 || x === 33 || x === 45 || x === 55);
          if (pillar || y === 26) setPx(x, y, y === 26 ? 6 : 5);
          else {
            const diag = (x + (y - 26) * 0.7) - sheenX;
            let c = y < 30 ? 9 : 8;
            if (Math.abs(diag) < 2.3) c = 10;
            else if (Math.abs(diag) < 4.5) c = 9;
            else if (y > 35) c = 7;
            setPx(x, y, c);
          }
        } else if (y <= 41) {
          // Crisp white center racing stripe
          setPx(x, y, y === 38 ? 6 : 5);
        } else {
          // Vivid Alpine red lower coach body
          setPx(x, y, y === 42 ? 4 : y >= 47 ? 2 : 3);
        }
      }
    }
    // Warm front express nose headlight
    setPx(61, 41, 13); setPx(62, 41, 13);
    setPx(61, 42, 13); setPx(62, 42, 13);

    // Undercarriage dark bogie skirts & four spinning steel wheels
    for (let x = 14; x <= 57; x++) {
      setPx(x, 49, 11);
      setPx(x, 50, 1);
    }
    wheel(19, 51, ph);
    wheel(27, 51, ph);
    wheel(45, 51, ph);
    wheel(53, 51, ph);

    flush();
    return canvas;
  };
})();
return scenic_glass_train_16bit;
},
function(){
const polar_expedition_sled_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 32],      // 1: dark outline
    [98, 62, 34],      // 2: wood frame deep
    [154, 102, 54],    // 3: wood frame mid
    [206, 152, 92],    // 4: wood frame bright
    [146, 26, 34],     // 5: waterproof bag red deep
    [214, 48, 48],     // 6: waterproof bag vivid red
    [252, 118, 98],    // 7: bag highlight
    [42, 46, 62],      // 8: lashing strap dark
    [164, 182, 206],   // 9: steel runner bottom
    [232, 240, 250],   // 10: runner sheen highlight
    [248, 198, 52],    // 11: pennant yellow accent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const tilt = Math.sin(ph) * 0.045;
    const tx = (x, y) => [37 + (x - 37) - (y - 44) * tilt, 44 + (y - 44) + (x - 37) * tilt];
    const pset = (x, y, c) => {
      const [rx, ry] = tx(x, y);
      setPx(rx, ry, c);
    };
    grid.fill(0);

    // Tall rear wooden steering handle & fluttering red-yellow expedition flag
    for (let y = 17; y <= 46; y++) {
      pset(16, y, 3);
      pset(17, y, 2);
    }
    // Steering grip handle projecting slightly behind left side
    for (let x = 11; x <= 17; x++) {
      pset(x, 31, 4);
      pset(x, 32, 2);
    }
    // Small triangular expedition flag whipping behind pole top
    for (let i = 0; i < 11; i++) {
      const wy = 17 + Math.round(Math.sin(ph * 2 - i * 0.55) * (0.4 + i * 0.14));
      const h = Math.max(1, 5 - Math.floor(i * 0.42));
      for (let dy = 0; dy < h; dy++) {
        pset(18 + i, wy + dy, dy === 1 && i < 4 ? 11 : (dy === 0 ? 7 : 6));
      }
    }

    // Long curved wooden sled ski runners gliding toward the right
    for (let x = 13; x <= 57; x++) {
      pset(x, 49, 4);
      pset(x, 50, 3);
      pset(x, 51, 9);
      pset(x, 52, 10);
    }
    // Swept curled front upturned brush-bow ski tip (right-facing)
    for (let j = 0; j <= 13; j++) {
      const k = j / 13;
      const fx = 57 + Math.sin(k * 1.9) * 5.2;
      const fy = 50 - k * 15;
      pset(fx, fy, 4);
      pset(fx + 1, fy, 3);
      pset(fx + 1, fy + 1, 9);
    }

    // Wooden cargo deck slat platform + vertical stanchion ribs
    for (let x = 16; x <= 55; x++) {
      pset(x, 42, 4);
      pset(x, 43, 2);
    }
    for (const sx of [20, 29, 39, 48, 54]) {
      for (let y = 43; y <= 49; y++) {
        pset(sx, y, 3);
        pset(sx + 1, y, 2);
      }
    }
    // Front curved handrail joining deck to curled bow tip
    for (let j = 0; j <= 12; j++) {
      const k = j / 12;
      pset(52 + k * 7, 42 - k * 5, 3);
      pset(52 + k * 7, 43 - k * 5, 2);
    }

    // Plump red waterproof expedition duffel bag lashed onto sled deck
    for (let y = 29; y <= 41; y++) {
      for (let x = 20; x <= 50; x++) {
        const dx = (x - 35) / 15.5;
        const dy = (y - 35) / 6.8;
        if (Math.pow(Math.abs(dx), 2.8) + Math.pow(Math.abs(dy), 2.6) > 1.0) continue;
        let c = 6;
        if (y < 32 && x < 42) c = 7;
        else if (y > 39 || x > 45) c = 5;
        // Dark nylon lashing cinch straps holding bag tightly to frame
        if (x === 26 || x === 27 || x === 35 || x === 36 || x === 44 || x === 45) c = 8;
        pset(x, y, c);
      }
    }
    // Diagonal crossed tie ropes over front nose
    for (let s = 0; s <= 10; s++) pset(48 + s * 0.6, 36 + s * 0.5, 8);

    flush();
    return canvas;
  };
})();
return polar_expedition_sled_16bit;
},
function(){
const tandem_bicycle_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 30],      // 1: dark outline
    [32, 34, 42],      // 2: tire black rubber
    [82, 88, 102],     // 3: tire sheen / dark grip
    [186, 200, 218],   // 4: spoke/chain silver
    [244, 250, 255],   // 5: wheel hub specular
    [48, 134, 34],     // 6: lime frame deep
    [98, 202, 52],     // 7: lime frame vivid
    [176, 242, 102],   // 8: lime frame highlight
    [88, 52, 32],      // 9: leather saddle brown
    [142, 88, 52],     // 10: saddle highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function line(x0, y0, x1, y1, thick, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let dy = 0; dy < thick; dy++) {
        for (let dx = 0; dx < thick; dx++) setPx(x + dx, y + dy, c);
      }
    }
  }

  function wheel(cx, cy, ph) {
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 10.2 && d >= 7.8) {
          setPx(cx + dx, cy + dy, d < 8.6 && dy < -2 ? 3 : 2);
        } else if (d < 7.8 && d >= 7.0) {
          setPx(cx + dx, cy + dy, 4);
        }
      }
    }
    // Rotating spokes
    for (let s = 0; s < 6; s++) {
      const ang = ph * 2 + s * (Math.PI / 3);
      for (let r = 1.5; r < 7.2; r += 0.7) {
        setPx(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 4);
      }
    }
    setPx(cx, cy, 5); setPx(cx + 1, cy, 4);
  }

  function pedal(cx, cy, ph) {
    // Chainring sprocket
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.9) setPx(cx + dx, cy + dy, Math.hypot(dx, dy) < 1.3 ? 5 : 4);
      }
    }
    // Linked spinning crank arm + black foot pedal
    const ang = ph * 2;
    const px = cx + Math.cos(ang) * 4.8;
    const py = cy + Math.sin(ang) * 4.8;
    line(cx, cy, px, py, 1, 4);
    setPx(px - 1, py, 2); setPx(px, py, 2); setPx(px + 1, py, 2);
  }

  function saddle(cx, cy) {
    for (let x = cx - 4; x <= cx + 3; x++) {
      setPx(x, cy, x < cx ? 10 : 9);
      if (x < cx + 2) setPx(x, cy + 1, 9);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    grid.fill(0);

    // Front & rear spoked spinning bicycle wheels
    wheel(19, 44, ph);
    wheel(55, 44, ph);

    // Long bright lime-green tandem bicycle double-diamond frame
    // Connecting chain line between rear wheel & both crank gears
    line(19, 44, 42, 44, 1, 3);
    // Rear stay triangle -> rear BB (29, 44) & seat tube -> saddle (25, 29)
    line(19, 44, 29, 44, 2, 7);
    line(19, 44, 26, 33, 2, 6);
    line(29, 44, 25, 29, 2, 7);
    // Tandem boom & upper top tube linking rear & front rider seats
    line(29, 44, 42, 44, 2, 7);
    line(26, 33, 39, 33, 2, 8);
    line(26, 33, 42, 44, 2, 6);
    // Front triangle -> front BB (42, 44), seat tube (38, 29), head tube (50, 32)
    line(42, 44, 38, 29, 2, 7);
    line(39, 33, 50, 31, 2, 8);
    line(42, 44, 51, 34, 2, 7);
    // Front steering fork connecting right down to front hub (55, 44)
    line(50, 31, 55, 44, 2, 8);

    // Rear stoker handlebars clearly spaced behind front rider cockpit
    line(40, 29, 34, 24, 1, 4);
    line(34, 24, 30, 24, 2, 2);
    // Front captain handlebars
    line(50, 31, 50, 24, 2, 4);
    line(50, 24, 45, 24, 2, 2);

    // Twin clearly separated brown leather tandem saddles
    saddle(23, 27);
    saddle(39, 27);

    // Two synchronized rotating pedals / cranksets
    pedal(29, 44, ph);
    pedal(42, 44, ph);

    flush();
    return canvas;
  };
})();
return tandem_bicycle_16bit;
},
function(){
const touring_moto_bags_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [20, 46, 108],     // 2: tourer blue deep
    [36, 86, 178],     // 3: tourer blue vivid
    [98, 160, 238],    // 4: tourer blue highlight
    [138, 148, 168],   // 5: silver pannier deep
    [194, 204, 220],   // 6: silver pannier mid
    [238, 244, 252],   // 7: silver pannier bright
    [28, 30, 38],      // 8: tire black rubber
    [68, 74, 88],      // 9: tire tread / seat dark
    [164, 224, 252],   // 10: tall clear windshield glass
    [255, 255, 255],   // 11: windshield specular / bulb
    [255, 228, 114],   // 12: warm headlight amber glow
    [226, 54, 52],     // 13: taillight red
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function wheel(cx, cy, ph) {
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 9.0) {
          if (d > 5.4) {
            const ang = Math.atan2(dy, dx) - ph * 3;
            setPx(cx + dx, cy + dy, Math.sin(ang * 6) > 0.35 ? 9 : 8);
          } else {
            const ang = Math.atan2(dy, dx) - ph * 3;
            setPx(cx + dx, cy + dy, d < 2.0 ? 7 : Math.sin(ang * 5) > 0.25 ? 6 : 5);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const vib = Math.round(Math.sin(ph * 6) * 0.65);
    const beam = Math.sin(ph * 4) > 0;
    grid.fill(0);

    // Thick spinning front & rear touring wheels
    wheel(21, 47, ph);
    wheel(54, 47, ph);

    // Steel telescopic front fork connecting wheel to fairing
    for (let j = 0; j <= 15; j++) {
      setPx(54 - j * 0.3, 47 + vib - j, 6);
      setPx(55 - j * 0.3, 47 + vib - j, 5);
    }

    // Rear lower chrome exhaust pipe
    for (let x = 18; x <= 42; x++) {
      setPx(x, 46 + vib, 6);
      setPx(x, 47 + vib, 5);
    }

    // Deep-blue touring motorcycle chassis, fuel tank & front aerodynamic fairing
    for (let y = 30; y <= 45; y++) {
      for (let x = 22; x <= 55; x++) {
        if (y < 34 && x > 32 && x < 42) continue;
        if (y > 41 && x > 49) continue;
        if (y < 32 && x < 44) continue;
        let c = 3;
        if (y < 34 || (x > 33 && x < 43 && y < 37)) c = 4;
        else if (y > 42 || x > 52) c = 2;
        setPx(x, y + vib, c);
      }
    }
    // Engine metallic block underneath fuel tank
    for (let y = 39; y <= 45; y++) {
      for (let x = 32; x <= 43; x++) {
        setPx(x, y + vib, (x + y) % 3 === 0 ? 5 : 9);
      }
    }
    // Sculpted dark two-up touring saddle seat
    for (let y = 32; y <= 35; y++) {
      for (let x = 23; x <= 38; x++) setPx(x, y + vib, y === 32 ? 9 : 8);
    }
    // Handlebar stalk + black handgrip
    for (let x = 41; x <= 47; x++) setPx(x, 30 + vib, 6);
    setPx(41, 29 + vib, 8); setPx(42, 29 + vib, 8);

    // Tall clear curved touring windshield mounted atop front blue fairing
    for (let j = 0; j <= 10; j++) {
      const wx = 48 - j * 0.45;
      const wy = 30 - j + vib;
      setPx(wx, wy, 10);
      setPx(wx + 1, wy, j % 3 === 0 ? 11 : 10);
    }

    // Large silver aluminum side pannier travel case + top rear tour box!
    for (let y = 33; y <= 44; y++) {
      for (let x = 13; x <= 29; x++) {
        let c = 6;
        if (y === 33 || x === 13) c = 7;
        else if (y === 44 || x === 29 || y === 38) c = 5;
        setPx(x, y + vib, c);
      }
    }
    for (let y = 26; y <= 33; y++) {
      for (let x = 11; x <= 22; x++) {
        setPx(x, y + vib, y === 26 ? 7 : y === 33 ? 5 : 6);
      }
    }
    // Rear red reflector taillight
    setPx(12, 37 + vib, 13); setPx(12, 38 + vib, 13);

    // Glowing front headlight beam glint on right nose
    setPx(55, 34 + vib, 11);
    setPx(56, 34 + vib, beam ? 11 : 12);
    setPx(56, 35 + vib, 12);
    setPx(57, 34 + vib, 12);
    setPx(57, 35 + vib, beam ? 11 : 12);
    if (beam) {
      setPx(59, 34 + vib, 12);
      setPx(59, 35 + vib, 12);
    }

    flush();
    return canvas;
  };
})();
return touring_moto_bags_16bit;
},
function(){
const desert_dune_buggy_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [136, 26, 32],     // 2: red pipe cage deep
    [214, 48, 46],     // 3: red pipe cage vivid
    [252, 116, 98],    // 4: red pipe highlight
    [26, 28, 36],      // 5: block tire black
    [66, 72, 86],      // 6: block tire tread gray
    [176, 186, 206],   // 7: steel rim hub / pole
    [238, 242, 250],   // 8: rim glint
    [52, 54, 66],      // 9: engine / bucket seat
    [255, 224, 102],   // 10: buggy spotlight yellow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function line(x0, y0, x1, y1, thick, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let dy = 0; dy < thick; dy++) {
        for (let dx = 0; dx < thick; dx++) setPx(x + dx, y + dy, c);
      }
    }
  }

  function wheel(cx, cy, r, ph) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          if (d > r * 0.56) {
            const ang = Math.atan2(dy, dx) - ph * 3;
            setPx(cx + dx, cy + dy, Math.sin(ang * 7) > 0.25 ? 6 : 5);
          } else {
            const ang = Math.atan2(dy, dx) - ph * 3;
            setPx(cx + dx, cy + dy, d < 2.0 ? 8 : Math.sin(ang * 5) > 0.2 ? 7 : 6);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const bounce = Math.round(Math.sin(ph * 4) * 0.9);
    const flex = Math.sin(ph * 2) * 3.0;
    grid.fill(0);

    // Tall whipping rear desert safety flag whip pole + red pennant!
    for (let j = 0; j < 26; j++) {
      const k = j / 25;
      const fx = 18 - k * k * (4.0 - flex);
      const fy = 40 + bounce - j;
      setPx(fx, fy, 7);
    }
    const tipX = 18 - (4.0 - flex);
    const tipY = 14 + bounce;
    for (let i = 0; i < 8; i++) {
      const h = Math.max(1, 5 - Math.floor(i * 0.55));
      for (let dy = 0; dy < h; dy++) {
        setPx(tipX - i, tipY + dy + Math.round(Math.sin(ph * 3 - i * 0.6) * 0.6), dy === 0 ? 4 : 3);
      }
    }

    // Exposed rear engine block & bucket seat
    for (let y = 39; y <= 47; y++) {
      for (let x = 22; x <= 32; x++) setPx(x, y + bounce, (x + y) % 3 === 0 ? 7 : 9);
    }
    for (let y = 35; y <= 44; y++) {
      for (let x = 32; x <= 41; x++) {
        if (y < 41 && x > 35) continue;
        setPx(x, y + bounce, 9);
      }
    }

    // Exposed tubular red steel roll cage & chassis frame (right-facing)
    line(19, 46 + bounce, 57, 46 + bounce, 3, 3); // lower side rail
    line(22, 39 + bounce, 33, 31 + bounce, 2, 4); // rear angled cage brace
    line(33, 31 + bounce, 45, 31 + bounce, 2, 4); // roof bar
    line(45, 31 + bounce, 53, 41 + bounce, 2, 3); // windshield A-pillar
    line(53, 41 + bounce, 60, 44 + bounce, 2, 3); // sloped nose bumper
    line(33, 31 + bounce, 32, 46 + bounce, 2, 2); // center B-pillar
    line(22, 40 + bounce, 45, 31 + bounce, 1, 2); // cross brace
    line(45, 31 + bounce, 45, 45 + bounce, 2, 2); // front hoop

    // Twin red nose hood cowling plate & front round spotlight
    for (let x = 48; x <= 57; x++) {
      setPx(x, 42 + bounce, 4);
      setPx(x, 43 + bounce, 3);
    }
    setPx(54, 40 + bounce, 10); setPx(55, 40 + bounce, 10);
    setPx(54, 39 + bounce, 10); setPx(55, 39 + bounce, 10);

    // Oversized chunky rear sand block tire + smaller nimble front wheel!
    wheel(23, 48, 10.2, ph);
    wheel(54, 51, 7.0, ph);

    flush();
    return canvas;
  };
})();
return desert_dune_buggy_16bit;
},
function(){
const wooden_galleon_ship_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [68, 40, 26],      // 2: timber hull deep
    [114, 68, 38],     // 3: timber hull mid
    [160, 102, 56],    // 4: timber hull bright
    [186, 134, 32],    // 5: gold trim shade
    [248, 206, 68],    // 6: gold trim bright
    [255, 246, 166],   // 7: gold highlight
    [212, 198, 166],   // 8: unbleached sail shade
    [244, 234, 206],   // 9: unbleached cream sail mid
    [255, 252, 238],   // 10: cream sail bright
    [186, 40, 42],     // 11: pennant flag red
    [32, 28, 38],      // 12: gunport dark hole
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function sail(cx, topY, botY, hw, puff, bob) {
    for (let y = topY; y <= botY; y++) {
      const k = (y - topY) / (botY - topY);
      const swell = Math.sin(k * Math.PI) * (2.6 + puff);
      const xL = Math.round(cx - hw + swell * 0.25);
      const xR = Math.round(cx + hw + swell);
      for (let x = xL; x <= xR; x++) {
        let c = 9;
        if (x < xL + 3 || (k > 0.2 && k < 0.7 && x < cx)) c = 10;
        else if (x > xR - 2 || y === botY) c = 8;
        setPx(x, y + bob, c);
      }
    }
    // Yardarm spar across top edge of sail
    for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
      setPx(x, topY - 1 + bob, 2);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const bob = Math.round(Math.sin(ph) * 1.1);
    const puff = Math.sin(ph * 2) * 1.3;
    grid.fill(0);

    // Three towering timber masts (mizzen, main, fore)
    const masts = [[22, 20, 44], [35, 11, 46], [49, 17, 46]];
    for (const [mx, top, bot] of masts) {
      for (let y = top; y <= bot; y++) {
        setPx(mx, y + bob, 4);
        setPx(mx + 1, y + bob, 2);
      }
      // Red masthead pennant fluttering behind
      for (let i = 0; i < 6; i++) {
        setPx(mx - 1 - i, top + 1 + bob + Math.round(Math.sin(ph * 2 - i * 0.6) * 0.6), 11);
      }
    }

    // Long forward bowsprit spar on right bow
    for (let s = 0; s <= 10; s++) {
      setPx(54 + s, 43 - s * 0.5 + bob, 4);
      setPx(54 + s, 44 - s * 0.5 + bob, 2);
    }

    // Billowing cream square sails on all 3 masts
    sail(22, 25, 36, 5.2, puff, bob); // mizzen
    sail(35, 16, 26, 5.5, puff, bob); // main topsail
    sail(35, 29, 41, 7.2, puff, bob); // main course
    sail(49, 22, 31, 4.8, puff, bob); // fore topsail
    sail(49, 33, 42, 6.2, puff, bob); // fore course

    // Grand wooden galleon hull with high ornate stern castle (left)
    for (let x = 13; x <= 56; x++) {
      let yTop = 44;
      if (x < 25) yTop = 37;
      else if (x < 29) yTop = 41;
      else if (x > 50) yTop = 44 - (x - 50) * 0.5;
      const yBot = 58 - Math.pow((x - 34) / 23, 2) * 5.0;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        let c = 3;
        if (y === Math.round(yTop)) c = 4;
        else if ((y - Math.round(yTop)) % 3 === 0) c = 2;
        else if (y > yBot - 3) c = 2;
        // Rich gleaming gold trim bands along stern & waist!
        if ((y === 41 && x < 26) || y === 46 || (y === 49 && x > 22 && x < 53)) {
          c = x < 42 ? 6 : 5;
        }
        setPx(x, y + bob, c);
      }
    }
    // Stern castle tiny glowing lantern & cabin panes
    for (const wx of [15, 19, 22]) {
      setPx(wx, 43 + bob, 7); setPx(wx + 1, 43 + bob, 6);
    }
    setPx(12, 37 + bob, 7); setPx(12, 38 + bob, 6);
    // Dark cannon gunports aligned along hull side
    for (const gx of [29, 35, 41, 47]) {
      setPx(gx, 52 + bob, 12); setPx(gx + 1, 52 + bob, 12);
      setPx(gx, 53 + bob, 12); setPx(gx + 1, 53 + bob, 12);
    }

    flush();
    return canvas;
  };
})();
return wooden_galleon_ship_16bit;
},
function(){
const canal_narrowboat_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 28],      // 1: dark outline
    [20, 68, 46],      // 2: narrowboat green deep
    [36, 108, 68],     // 3: narrowboat green mid
    [72, 152, 92],     // 4: narrowboat green bright
    [146, 26, 34],     // 5: red trim deep
    [214, 52, 48],     // 6: red trim vivid
    [252, 118, 98],    // 7: red trim bright
    [244, 198, 64],    // 8: brass porthole rim
    [54, 118, 174],    // 9: porthole glass blue
    [164, 224, 250],   // 10: glass sheen
    [126, 68, 42],     // 11: terracotta flowerpot
    [238, 92, 134],    // 12: bright flower blossom
    [48, 52, 64],      // 13: black hull / stove chimney
    [244, 248, 255],   // 14: white puff smoke
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const bob = Math.round(Math.sin(ph) * 1.1);
    const u = t / N;
    grid.fill(0);

    // Rising cute round white smoke puffs popping from rooftop stove pipe
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 24 + Math.sin(p * Math.PI * 2 + i) * 2.0;
      const sy = 28 - p * 18;
      if (sy > 8) {
        const r = 2.0 + Math.sin(p * Math.PI) * 1.8;
        disc(sx, sy, r, r * 0.85, () => 14);
      }
    }

    // Slender iron stove chimney pipe rising from cabin roof
    for (let y = 27; y <= 34; y++) {
      setPx(23, y + bob, 13);
      setPx(24, y + bob, 13);
      setPx(25, y + bob, 13);
    }
    setPx(22, 27 + bob, 8); setPx(23, 27 + bob, 8); setPx(24, 27 + bob, 8); setPx(25, 27 + bob, 8);

    // Cute rooftop terracotta flowerpots & tiny flowering herbs
    for (const fx of [35, 42]) {
      setPx(fx, 33 + bob, 11); setPx(fx + 1, 33 + bob, 11); setPx(fx + 2, 33 + bob, 11);
      setPx(fx, 32 + bob, 4); setPx(fx + 1, 31 + bob, 12); setPx(fx + 2, 32 + bob, 4);
    }

    // Long vivid green narrowboat cabin with curved red painted roof
    for (let y = 34; y <= 46; y++) {
      for (let x = 16; x <= 51; x++) {
        if (y === 34 && (x === 16 || x === 51)) continue;
        let c = 3;
        if (y <= 36) c = y === 34 ? 7 : y === 35 ? 6 : 5;
        else if (y === 37) c = 8; // crisp brass coachline
        else if (x > 47) c = 2;
        else if (x < 22) c = 4;
        setPx(x, y + bob, c);
      }
    }
    // Red decorative side panel band + brass round portholes
    for (const px of [23, 33, 43]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.9 && d > 1.8) setPx(px + dx, 42 + bob + dy, 8);
          else if (d <= 1.8) setPx(px + dx, 42 + bob + dy, dx + dy < 0 ? 10 : 9);
        }
      }
    }

    // Long flat-bottomed British canal boat steel hull with red gunwale stripe
    for (let y = 46; y <= 52; y++) {
      const xL = 10 + (y > 49 ? (y - 49) * 1.5 : 0);
      const xR = 63 - (y > 49 ? (y - 49) * 2.0 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        setPx(x, y + bob, y === 46 ? 6 : y === 47 ? 5 : 13);
      }
    }
    // Brass tiller bar at rear left stern
    setPx(12, 43 + bob, 8); setPx(13, 44 + bob, 8); setPx(14, 45 + bob, 8);
    // Front curved right bow deck railing
    for (let x = 51; x <= 60; x++) setPx(x, 45 + bob, 6);
    setPx(61, 44 + bob, 7);

    flush();
    return canvas;
  };
})();
return canal_narrowboat_16bit;
},
function(){
const bush_tundra_plane_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 32],      // 1: dark outline
    [194, 136, 20],    // 2: bush yellow deep
    [244, 198, 42],    // 3: bush yellow vivid
    [255, 236, 126],   // 4: bush yellow highlight
    [176, 36, 36],     // 5: red accent stripe deep
    [232, 66, 54],     // 6: red accent stripe vivid
    [28, 30, 38],      // 7: giant tundra tire black
    [76, 82, 98],      // 8: tire highlight / strut
    [178, 190, 208],   // 9: aluminum rim / spinner
    [234, 242, 250],   // 10: prop blur disc highlight
    [52, 118, 174],    // 11: cockpit glass deep
    [142, 214, 246],   // 12: cockpit glass bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function line(x0, y0, x1, y1, thick, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let d = 0; d < thick; d++) setPx(x + d, y, c);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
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
    const hover = Math.round(Math.sin(ph * 2) * 1.6);
    const spin = t % 2;
    grid.fill(0);

    // Tall yellow tail vertical stabilizer fin rising on left tail
    for (let y = 19; y <= 37; y++) {
      const k = (y - 19) / 18;
      const xL = Math.round(13 + (1 - k) * 3.5);
      const xR = Math.round(23 - (1 - k) * 1.5);
      for (let x = xL; x <= xR; x++) {
        setPx(x, y + hover, y < 23 ? 6 : (x < xL + 3 ? 4 : 3));
      }
    }
    // Horizontal rear tailplane stabilizer
    for (let x = 10; x <= 20; x++) {
      setPx(x, 33 + hover, 2);
      setPx(x, 32 + hover, 4);
    }

    // Belly cargo pod tucked cleanly under cabin fuselage
    for (let y = 40; y <= 45; y++) {
      for (let x = 31; x <= 46; x++) {
        if (y === 45 && (x < 34 || x > 43)) continue;
        setPx(x, y + hover, y === 45 ? 8 : y === 40 ? 9 : 8);
      }
    }

    // Vivid yellow high-wing bush plane fuselage (right-facing)
    for (let y = 26; y <= 41; y++) {
      for (let x = 16; x <= 57; x++) {
        if (x < 28 && y < 31 + (28 - x) * 0.25) continue;
        if (x > 49 && (y < 29 || y > 39)) continue;
        if (x > 54 && (y < 31 || y > 38)) continue;
        if (y > 39 && x < 24) continue;
        let c = 3;
        if (y < 30 || (y === 31 && x < 48)) c = 4;
        else if (y > 37) c = 2;
        // Bold red expedition fuselage side stripe
        if (y === 35 || y === 36) c = x > 50 ? 5 : 6;
        setPx(x, y + hover, c);
      }
    }
    // Cockpit panoramic side & front windshield glass
    for (let y = 28; y <= 33; y++) {
      for (let x = 36; x <= 48; x++) {
        if (y < 30 && x > 46) continue;
        if (x === 42) setPx(x, y + hover, 3);
        else setPx(x, y + hover, (x + y) % 4 === 0 ? 12 : 11);
      }
    }

    // Thick strut-braced high wing profile spanning top of cabin
    for (let x = 29; x <= 48; x++) {
      setPx(x, 25 + hover, 4);
      setPx(x, 26 + hover, 3);
      setPx(x, 27 + hover, 2);
    }
    // Diagonal steel wing strut down to lower cabin
    line(41, 27 + hover, 34, 39 + hover, 1, 8);

    // Steel landing gear struts holding oversized fat black tundra bush wheels!
    line(43, 40 + hover, 46, 49 + hover, 2, 8);
    line(22, 39 + hover, 16, 44 + hover, 1, 8);
    // Oversized fat black balloon tundra bush tire
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.8) {
          setPx(46 + dx, 50 + hover + dy, d < 2.2 ? 9 : dy < -2 ? 8 : 7);
        }
      }
    }
    // Tiny rear tailwheel
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) setPx(15 + dx, 45 + hover + dy, 7);
      }
    }

    // Front red nose spinner & rapidly spinning propeller disc!
    setPx(58, 33 + hover, 6); setPx(58, 34 + hover, 6); setPx(58, 35 + hover, 5);
    setPx(59, 34 + hover, 6);
    for (let dy = -11; dy <= 11; dy++) {
      const show = spin === 0 ? Math.abs(dy) < 11 : (Math.abs(dy) % 2 === 0);
      if (show) {
        setPx(60, 34 + hover + dy, Math.abs(dy) > 7 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return bush_tundra_plane_16bit;
}
]);
