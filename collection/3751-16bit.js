window.pixelBatch("3751-16bit",[
function(){
const tumbledryer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 42],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 249],   // 3: white body light
    [198, 210, 228],   // 4: white body shade
    [156, 171, 196],   // 5: side deep shade
    [120, 134, 158],   // 6: seam / dark steel
    [176, 188, 208],   // 7: silver mid
    [220, 230, 244],   // 8: silver hi
    [40, 48, 68],      // 9: drum dark
    [60, 74, 102],     // 10: drum mid
    [28, 34, 48],      // 11: rubber foot / slot
    [82, 184, 244],    // 12: cloth sky mid
    [146, 222, 255],   // 13: cloth sky hi
    [44, 130, 198],    // 14: cloth sky shade
    [248, 202, 62],    // 15: cloth yellow mid
    [255, 236, 132],   // 16: cloth yellow hi
    [206, 146, 30],    // 17: cloth yellow shade
    [208, 236, 255],   // 18: glass sheen
    [64, 218, 128],    // 19: green led
    [255, 168, 56],    // 20: amber led
    [108, 118, 140],   // 21: dial dark edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawStatic() {
    // rubber feet
    for (let y = 61; y <= 63; y++) {
      for (let x = 14; x <= 19; x++) setPx(x, y, y === 61 ? 6 : 11);
      for (let x = 47; x <= 52; x++) setPx(x, y, y === 61 ? 6 : 11);
      for (let x = 55; x <= 59; x++) setPx(x, y, 11);
    }
    // side panel depth (3/4 right)
    for (let y = 12; y <= 60; y++) {
      for (let x = 56; x <= 62; x++) {
        let c = x >= 60 ? 5 : 4;
        if (y === 12) c = 3;
        if (y >= 58) c = 5;
        if (x === 56) c = 6;
        setPx(x, y, c);
      }
    }
    // top lid bevel
    for (let y = 9; y <= 11; y++) {
      const shift = 11 - y;
      for (let x = 11 + shift * 2; x <= 56 + shift * 2; x++) {
        if (x > 62) continue;
        setPx(x, y, y === 9 ? 2 : 3);
      }
    }
    // main front cabinet
    for (let y = 12; y <= 60; y++) {
      for (let x = 10; x <= 55; x++) {
        if ((x === 10 || x === 55) && (y === 12 || y === 60)) continue;
        let c = 3;
        if (y === 12 || x === 11) c = 2;
        else if (y >= 58) c = 4;
        else if (x >= 53) c = 4;
        if (x === 10 || x === 55 || y === 60) c = 5;
        // subtle bottom plinth
        if (y === 55) c = 5;
        if (y >= 56 && y <= 59 && x > 11 && x < 54) c = 4;
        // top panel groove
        if (y === 21 && x >= 11 && x <= 54) c = 6;
        if (y === 22 && x >= 11 && x <= 54) c = 2;
        setPx(x, y, c);
      }
    }
    // control bar fill
    for (let y = 13; y <= 20; y++) {
      for (let x = 12; x <= 53; x++) {
        setPx(x, y, y === 13 ? 2 : 3);
      }
    }
    // left drawer pull handle
    for (let y = 14; y <= 19; y++) {
      for (let x = 14; x <= 25; x++) {
        let c = 4;
        if (y === 14 || x === 14) c = 5;
        if (y === 19 || x === 25) c = 2;
        if (y === 17 && x >= 16 && x <= 23) c = 6;
        setPx(x, y, c);
      }
    }
    // silver status panel
    for (let y = 15; y <= 18; y++) {
      for (let x = 29; x <= 38; x++) setPx(x, y, 9);
    }
    // silver rotary dial
    const dcx = 47, dcy = 16.5;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.3) {
          let c = 7;
          if (d > 2.4) c = 21;
          else if (dx < 0 && dy < 0) c = 2;
          else if (dx < 1 && dy < 1) c = 8;
          setPx(dcx + dx, Math.round(dcy + dy), c);
        }
      }
    }
    setPx(47, 14, 11);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ang = (t / N) * Math.PI * 2;
    grid.fill(0);
    drawStatic();

    // blinking leds
    setPx(31, 16, 19);
    setPx(32, 16, 19);
    setPx(35, 16, (t % 12 < 8) ? 20 : 10);
    setPx(36, 16, (t % 12 < 8) ? 20 : 10);

    // door silver rim & interior
    const cx = 32, cy = 39;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 16.3) continue;
        const px = cx + dx, py = cy + dy;
        if (d >= 12.6) {
          let c = 7;
          if (d > 15.2) c = (dx + dy > 4) ? 6 : 1;
          else if (dx < -4 && dy < -4) c = 2;
          else if (dx + dy < -6) c = 8;
          else if (dx + dy > 8) c = 5;
          // door latch notch on right
          if (dx >= 12 && Math.abs(dy) <= 2) c = 6;
          if (dx >= 13 && dx <= 14 && Math.abs(dy) <= 1) c = 11;
          setPx(px, py, c);
        } else {
          // dark drum interior with subtle back rim
          let c = d > 10.6 ? 11 : 9;
          // rotating drum baffle rib
          const ribA = Math.atan2(dy, dx) - ang;
          if (d > 6.5 && d < 11.2 && Math.cos(ribA * 3) > 0.88) c = 10;
          setPx(px, py, c);
        }
      }
    }

    // swirling soft sky-blue and yellow cloth blobs inside drum
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.5) continue;
        // sky blue blob
        const b1x = Math.cos(ang) * 5.2;
        const b1y = Math.sin(ang) * 5.2;
        const d1 = Math.hypot(dx - b1x, dy - b1y);
        const w1 = Math.sin(ang * 2 + Math.atan2(dy - b1y, dx - b1x) * 2) * 1.1;
        if (d1 < 6.4 + w1) {
          let c = 12;
          if (d1 < 2.8 && dy < b1y + 1) c = 13;
          else if (d1 > 4.6 + w1 || dy > b1y + 2) c = 14;
          setPx(cx + dx, cy + dy, c);
        }
        // warm yellow blob opposite
        const b2x = Math.cos(ang + Math.PI) * 5.2;
        const b2y = Math.sin(ang + Math.PI) * 5.2;
        const d2 = Math.hypot(dx - b2x, dy - b2y);
        const w2 = Math.sin(ang * 2 + Math.atan2(dy - b2y, dx - b2x) * 2 + 1) * 1.1;
        if (d2 < 6.1 + w2) {
          let c = 15;
          if (d2 < 2.6 && dy < b2y + 1) c = 16;
          else if (d2 > 4.4 + w2 || dy > b2y + 2) c = 17;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }

    // fixed curved glass specular highlight arcs
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.4 && d < 10.6 && dx < -1 && dy < -1 && dx > -9) {
          if (dx + dy < -6 && dx + dy > -13) setPx(cx + dx, cy + dy, dx + dy < -10 ? 2 : 18);
        }
        if (d > 9.0 && d < 10.4 && dx > 4 && dy > 4 && dx + dy > 10 && dx + dy < 14) {
          setPx(cx + dx, cy + dy, 18);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return tumbledryer_16bit;
},
function(){
const shoedryer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 42],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [232, 239, 249],   // 3: white light
    [194, 207, 226],   // 4: white shade
    [150, 166, 192],   // 5: white deep
    [42, 114, 176],    // 6: blue hose deep
    [76, 168, 228],    // 7: blue hose mid
    [138, 214, 255],   // 8: blue hose hi
    [198, 238, 255],   // 9: blue ridge shine
    [28, 52, 86],      // 10: nozzle dark bore
    [255, 134, 62],    // 11: warm orange wave deep
    [255, 186, 112],   // 12: warm orange wave mid
    [255, 228, 178],   // 13: warm orange wave pale
    [230, 48, 56],     // 14: red led on
    [120, 26, 34],     // 15: red led dim
    [255, 152, 148],   // 16: red led hi
    [98, 112, 138],    // 17: vent / button
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawNozzle(side) {
    // side = -1 left, +1 right, sweeping upward in V-shape
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = 36 + side * (7 + u * 16 + Math.sin(u * 1.4) * 1.5);
      const cy = 44 - u * 21;
      const rad = 4.2 + (u > 0.85 ? (u - 0.85) * 8 : 0);
      const rib = (i % 3 === 0) ? 1 : (i % 3 === 2 ? -1 : 0);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad + (rib === 1 ? 0.5 : 0)) {
            let c = 7;
            if (rib === 1 && d < rad - 0.2) c = (dx * side < 0 || dy < -1) ? 9 : 8;
            else if (rib === -1) c = 6;
            else if (dy < -1.5 || dx * side < -1.2) c = 8;
            else if (dy > 2.2 || dx * side > 2.2) c = 6;
            setPx(Math.round(cx + dx), Math.round(cy + dy), c);
          }
        }
      }
    }
    // flared tip dark opening
    const tx = Math.round(36 + side * 24.5);
    const ty = 22;
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 3.8, dy / 2.2) <= 1.0) {
          setPx(tx + dx, ty + dy, dy < -1 ? 11 : 10);
        }
      }
    }
  }

  function drawHeatWaves(side, phase) {
    // phase in [0..1), rises softly from nozzle opening
    const tx = 36 + side * 24.5;
    const baseY = 20;
    for (let w = 0; w < 3; w++) {
      const p = (phase + w * 0.33) % 1;
      const lift = p * 14;
      const alphaVis = p < 0.88;
      if (!alphaVis) continue;
      const cy = Math.round(baseY - lift);
      const sway = Math.round(Math.sin(p * Math.PI * 2.5 + w) * 2.2);
      const halfW = Math.round(2 + p * 3.5);
      const c = p < 0.32 ? 11 : (p < 0.64 ? 12 : 13);
      for (let dx = -halfW; dx <= halfW; dx++) {
        const arc = Math.round(Math.cos((dx / Math.max(1, halfW)) * 1.4) * 1.4);
        const px = Math.round(tx + sway + dx);
        const py = cy - arc;
        if (py >= 7 && px >= 7 && px <= 64) {
          setFx(px, py, c);
          if (Math.abs(dx) < halfW - 1 && p < 0.72) setFx(px, py + 1, c === 13 ? 12 : 11);
        }
      }
    }
  }

  function drawBase(ledOn) {
    // base back shadow & feet
    for (let x = 23; x <= 28; x++) { setPx(x, 62, 17); setPx(x, 63, 10); }
    for (let x = 44; x <= 49; x++) { setPx(x, 62, 17); setPx(x, 63, 10); }
    // rounded white compact unit
    for (let y = 43; y <= 61; y++) {
      for (let x = 20; x <= 52; x++) {
        const dx = Math.max(0, 24 - x, x - 48);
        const dy = Math.max(0, 47 - y, y - 57);
        if (Math.hypot(dx, dy) > 4.6) continue;
        let c = 3;
        if (y <= 45 || x <= 23) c = 2;
        else if (y >= 59) c = 5;
        else if (x >= 49 || y >= 56) c = 4;
        // top recessed base bevel
        if (y === 47 && x >= 24 && x <= 48) c = 4;
        setPx(x, y, c);
      }
    }
    // subtle intake grille lines on lower front
    for (let x = 25; x <= 47; x += 3) {
      for (let y = 55; y <= 58; y++) setPx(x, y, 17);
    }
    // dial button left-center
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(36 + dx, 50 + dy, dx + dy < 0 ? 2 : 5);
      }
    }
    setPx(36, 50, 4);
    // blue collar rings at base ports
    for (const px of [29, 43]) {
      for (let x = px - 4; x <= px + 4; x++) {
        setPx(x, 42, 6);
        setPx(x, 43, 7);
        setPx(x, 44, 6);
      }
    }
    // glowing red operation light
    const lc = ledOn ? 14 : 15;
    setPx(27, 50, ledOn ? 16 : 15);
    setPx(28, 50, lc);
    setPx(27, 51, lc);
    setPx(28, 51, lc);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);
    fx.fill(0);

    drawNozzle(-1);
    drawNozzle(1);

    // alternating gentle warm air waves rising from left & right nozzles
    const leftPhase = u;
    const rightPhase = (u + 0.5) % 1;
    drawHeatWaves(-1, leftPhase);
    drawHeatWaves(1, rightPhase);

    drawBase(t % 18 < 13);

    flush();
    return canvas;
  };
})();
return shoedryer_16bit;
},
function(){
const futondryer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [232, 238, 248],   // 3: white light
    [194, 206, 224],   // 4: white shade
    [152, 166, 188],   // 5: white deep
    [232, 202, 158],   // 6: pale wood hi
    [210, 174, 126],   // 7: pale wood mid
    [176, 138, 92],    // 8: pale wood grain
    [136, 102, 62],    // 9: wood deep rim
    [82, 90, 110],     // 10: vent dark
    [44, 50, 66],      // 11: dark slot / foot
    [255, 162, 82],    // 12: warm wind deep
    [255, 202, 136],   // 13: warm wind mid
    [255, 236, 198],   // 14: warm wind pale
    [244, 106, 62],    // 15: led on
    [128, 136, 154],   // 16: hose ring shadow
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawUnit(ledPulse) {
    // rubber feet
    for (let x = 11; x <= 16; x++) setPx(x, 56, 11);
    for (let x = 28; x <= 33; x++) setPx(x, 56, 11);
    // top oblique face
    for (let y = 26; y <= 31; y++) {
      const s = 31 - y;
      for (let x = 9 + s; x <= 32 + s; x++) {
        let c = y === 26 ? 2 : 3;
        if (y === 28 && x >= 18 && x <= 26) c = 5; // handle recess
        setPx(x, y, c);
      }
    }
    // side right housing panel (facing viewer right)
    for (let y = 32; y <= 55; y++) {
      for (let x = 33; x <= 38; x++) {
        let c = x >= 36 ? 5 : 4;
        if (y >= 52) c = 5;
        setPx(x, y, c);
      }
    }
    // front white box with wood-grain inset panel
    for (let y = 32; y <= 55; y++) {
      for (let x = 8; x <= 32; x++) {
        if ((x === 8 || x === 32) && (y === 32 || y === 55)) continue;
        let c = 3;
        if (y === 32 || x === 9) c = 2;
        else if (y >= 53 || x >= 31) c = 4;
        if (x === 8 || y === 55) c = 5;
        setPx(x, y, c);
      }
    }
    // pale wood decorative front panel
    for (let y = 36; y <= 50; y++) {
      for (let x = 12; x <= 28; x++) {
        let c = 7;
        if (y === 36 || x === 12) c = 6;
        else if (y === 50 || x === 28) c = 9;
        else if ((y + ((x * 3) >> 2)) % 4 === 0) c = 8;
        else if (y % 5 === 1 && x < 24) c = 6;
        setPx(x, y, c);
      }
    }
    // subtle top button row & warm led
    for (let x = 14; x <= 24; x += 3) {
      setPx(x, 34, 10);
      setPx(x + 1, 34, 10);
    }
    setPx(27, 34, ledPulse ? 15 : 12);
    setPx(28, 34, ledPulse ? 15 : 12);
    // hose port collar on right side
    for (let y = 38; y <= 46; y++) {
      for (let x = 35; x <= 39; x++) setPx(x, y, y < 40 ? 3 : (y > 44 ? 5 : 4));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lift = Math.sin(u * Math.PI * 2) * 2.2;
    grid.fill(0);
    fx.fill(0);

    drawUnit(t % 18 < 12);

    // thick white corrugated flexible hose sweeping right and tilting upward
    const steps = 26;
    let tipX = 56, tipY = 29;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const cx = 38 + k * 19;
      const cy = 42 - Math.sin(k * 1.65) * 9 - k * (4.5 + lift);
      const rad = k > 0.85 ? 4.4 + (k - 0.85) * 9 : 4.1;
      const rib = i % 3;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx, dy) > rad + (rib === 0 ? 0.5 : 0)) continue;
          let c = 3;
          if (rib === 2) c = 16;
          else if (dy < -1.3) c = 2;
          else if (dy > 1.8) c = 5;
          else if (rib === 1) c = 4;
          setPx(Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
      if (i === steps) { tipX = cx; tipY = cy; }
    }

    // flared nozzle head opening on right
    const nx = Math.round(tipX + 2);
    const ny = Math.round(tipY);
    for (let dy = -5; dy <= 4; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx / 2.2, dy / 4.2) <= 1.0) {
          setPx(nx + dx, ny + dy, dx >= 1 ? 12 : (dy < -1 ? 2 : 10));
        }
      }
    }

    // gentle warm orange wind particles floating right and up from nozzle
    for (let p = 0; p < 8; p++) {
      const phase = (u + p * 0.125) % 1;
      const px = Math.round(nx + 3 + phase * 10 + (p % 2));
      const py = Math.round(ny - phase * 11 - (p % 3) * 1.4 + Math.sin(phase * 6.28 + p) * 1.6);
      if (px > 65 || py < 8) continue;
      const c = phase < 0.35 ? 15 : (phase < 0.7 ? 12 : 13);
      setFx(px, py, c);
      if (phase < 0.72) {
        setFx(px + 1, py, phase < 0.45 ? 12 : 13);
        if (p % 2 === 0 && phase < 0.5) setFx(px, py - 1, 13);
      }
    }

    flush();
    return canvas;
  };
})();
return futondryer_16bit;
},
function(){
const automatedfeeder_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 248],   // 3: white light
    [194, 206, 224],   // 4: white shade
    [152, 166, 188],   // 5: white deep
    [206, 232, 248],   // 6: tank glass tint
    [158, 202, 228],   // 7: tank glass shade
    [122, 72, 34],     // 8: kibble dark
    [168, 102, 46],    // 9: kibble mid
    [214, 148, 76],    // 10: kibble hi
    [118, 130, 152],   // 11: silver deep
    [176, 190, 210],   // 12: silver mid
    [224, 234, 246],   // 13: silver hi
    [42, 48, 66],      // 14: chute dark
    [66, 208, 140],    // 15: led green
    [82, 174, 224],    // 16: button cyan
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawPellet(cx, cy) {
    const x = Math.round(cx), y = Math.round(cy);
    setPx(x, y, 10);
    setPx(x + 1, y, 9);
    setPx(x, y + 1, 9);
    setPx(x + 1, y + 1, 8);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // clear cylindrical food tank on top
    for (let y = 13; y <= 31; y++) {
      for (let x = 23; x <= 49; x++) {
        let c = (x < 28 || x > 44) ? 7 : 6;
        if (x === 25 || x === 26) c = 2;
        if (x === 46) c = 7;
        setPx(x, y, c);
      }
    }

    // brown kibble mass shifting slightly inside tank
    const shift = Math.sin(u * Math.PI * 2) * 0.8;
    for (let y = 19; y <= 31; y++) {
      for (let x = 24; x <= 48; x++) {
        const wave = Math.sin((x - 24) * 0.55 + shift) * 1.1;
        if (y < 20 + wave) continue;
        const cell = ((x + Math.round(shift)) * 7 + y * 13) % 11;
        let c = 9;
        if (cell < 3 && y < 29) c = 10;
        else if (cell > 7 || x > 44 || y > 29) c = 8;
        // glass vertical glare strip over kibble
        if ((x === 26 && y % 2 === 0) || (x === 27 && y < 27)) c = 2;
        setPx(x, y, c);
      }
    }

    // white top snap lid & knob
    for (let y = 9; y <= 13; y++) {
      const half = y === 9 ? 9 : (y === 10 ? 12 : 14);
      for (let x = 36 - half; x <= 36 + half; x++) {
        let c = 3;
        if (y === 9 || x < 33) c = 2;
        if (y === 13 || x > 44) c = 4;
        setPx(x, y, c);
      }
    }
    setPx(35, 8, 2); setPx(36, 8, 2); setPx(37, 8, 3);

    // rounded white vertical body
    for (let y = 31; y <= 55; y++) {
      const taper = (55 - y) * 0.08;
      const w = 14 + taper;
      for (let x = Math.round(36 - w); x <= Math.round(36 + w); x++) {
        const nx = (x - 36) / w;
        let c = 3;
        if (nx < -0.45) c = 2;
        else if (nx > 0.62) c = 5;
        else if (nx > 0.25) c = 4;
        if (y === 31) c = 5;
        if (y === 32 && Math.abs(nx) < 0.8) c = 2;
        setPx(x, y, c);
      }
    }

    // small control button & indicator on front upper body
    setPx(36, 36, 16); setPx(37, 36, 16);
    setPx(36, 37, 16); setPx(37, 37, 16);
    setPx(36, 40, t % 12 < 8 ? 15 : 14);
    setPx(37, 40, t % 12 < 8 ? 15 : 14);

    // dark dispensing chute arch
    for (let y = 44; y <= 52; y++) {
      for (let x = 30; x <= 42; x++) {
        if (y === 44 && (x === 30 || x === 42)) continue;
        setPx(x, y, y < 46 ? 1 : 14);
      }
    }

    // protruding round silver feeding bowl at bottom
    for (let y = 51; y <= 63; y++) {
      for (let x = 16; x <= 56; x++) {
        const dy = y - 55;
        const dx = x - 36;
        if (y >= 56) {
          // outer silver bowl skirt
          const w = 20 - (y - 56) * 0.85;
          if (Math.abs(dx) <= w) {
            let c = 12;
            if (dx < -8) c = 13;
            else if (dx < -2 && y < 60) c = 2;
            else if (dx > 9 || y >= 62) c = 11;
            setPx(x, y, c);
          }
        }
        // top metallic rim ellipse
        const dRim = Math.hypot(dx / 20, dy / 4.2);
        if (dRim <= 1.0) {
          const dIn = Math.hypot(dx / 16.5, (dy - 0.3) / 2.8);
          if (dIn <= 1.0) {
            setPx(x, y, dy < 0 ? 11 : 12);
          } else {
            setPx(x, y, (dx < -6 || dy < -2) ? 2 : (dx > 8 ? 11 : 13));
          }
        }
      }
    }

    // small resting mound of kibble inside bowl
    for (let y = 54; y <= 57; y++) {
      for (let x = 27; x <= 45; x++) {
        if (Math.hypot((x - 36) / 9, (y - 56) / 2.2) <= 1.0) {
          const hi = ((x * 5 + y * 9) % 5 === 0) && y < 56;
          setPx(x, y, hi ? 10 : ((x + y) % 3 === 0 ? 8 : 9));
        }
      }
    }

    // 3 pellets dropping one after another out of chute into bowl
    for (let k = 0; k < 3; k++) {
      const p = (u + k * 0.24) % 1;
      if (p > 0.55) continue;
      const kp = p / 0.55;
      const px = 33 + k * 2 + Math.sin(kp * 3.14) * (k - 1) * 1.4;
      let py = 46 + kp * kp * 10.5;
      if (kp > 0.85) py -= Math.sin(((kp - 0.85) / 0.15) * Math.PI) * 1.6;
      drawPellet(px, py);
    }

    flush();
    return canvas;
  };
})();
return automatedfeeder_16bit;
},
function(){
const smartlock_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 16, 30],      // 1: outline
    [32, 36, 50],      // 2: matte black body deep
    [48, 54, 72],      // 3: body mid
    [72, 82, 106],     // 4: body bevel hi
    [108, 120, 148],   // 5: chamfer crisp hi
    [118, 130, 152],   // 6: silver deep
    [176, 190, 212],   // 7: silver mid
    [224, 234, 248],   // 8: silver hi
    [255, 255, 255],   // 9: pure white spark
    [24, 96, 186],     // 10: blue ring dim
    [52, 174, 255],    // 11: blue ring mid
    [138, 224, 255],   // 12: blue ring bright
    [20, 24, 34],      // 13: dark groove
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function ease(x) {
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 3/4 subtle side depth on right
    for (let y = 10; y <= 62; y++) {
      for (let x = 50; x <= 55; x++) {
        const dy = Math.max(0, 17 - y, y - 55);
        const dx = Math.max(0, x - 48);
        if (Math.hypot(dx, dy) > 7.2) continue;
        setPx(x, y, x > 53 ? 13 : 2);
      }
    }

    // main vertical rounded-rect matte-black body
    for (let y = 9; y <= 63; y++) {
      for (let x = 17; x <= 51; x++) {
        const dx = Math.max(0, 24 - x, x - 44);
        const dy = Math.max(0, 16 - y, y - 56);
        if (Math.hypot(dx, dy) > 7.3) continue;
        let c = 3;
        if (y <= 11 || x <= 19) c = 4;
        if (y === 10 && x >= 22 && x <= 44) c = 5;
        if (x === 18 && y >= 15 && y <= 55) c = 5;
        if (y >= 61 || x >= 49) c = 2;
        if (dx > 0 && dy > 0 && Math.hypot(dx, dy) > 5.8 && x < 34 && y < 34) c = 5;
        setPx(x, y, c);
      }
    }

    // upper subtle metallic line & sensor dot
    for (let x = 27; x <= 41; x++) setPx(x, 16, x < 34 ? 4 : 2);
    setPx(34, 19, 10);

    const cx = 34, cy = 38;

    // determine ring sweep progress & thumbturn angle
    let ringSweep = 0; // 0..1
    let ringGlow = 0;  // 0..1
    let turnAng = 0;   // 0 (vertical) -> PI/2 (horizontal)

    if (t < 16) {
      ringSweep = t / 15;
      ringGlow = 1;
    } else if (t < 24) {
      ringSweep = 1;
      ringGlow = 1;
      turnAng = ease((t - 16) / 7) * (Math.PI / 2);
    } else if (t < 33) {
      ringSweep = 1;
      ringGlow = 0.75 + 0.25 * Math.sin(((t - 24) / 9) * Math.PI);
      turnAng = Math.PI / 2;
    } else {
      ringSweep = Math.max(0, 1 - (t - 33) / 14);
      ringGlow = 1 - (t - 33) / 15;
      turnAng = ease(1 - (t - 33) / 14) * (Math.PI / 2);
    }

    // top status indicator flashes bright when ring sweeps
    if (ringGlow > 0.25) {
      setPx(33, 19, 11); setPx(34, 19, ringGlow > 0.7 ? 12 : 11); setPx(35, 19, 11);
    }

    // circular glowing blue light ring & silver bezel
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 16.0) continue;
        const px = cx + dx, py = cy + dy;
        if (d >= 13.0) {
          // glowing blue halo ring
          let ang = Math.atan2(dx, -dy); // 0 at top, clockwise
          if (ang < 0) ang += Math.PI * 2;
          const frac = ang / (Math.PI * 2);
          if (frac <= ringSweep && ringGlow > 0.05) {
            const distLead = Math.abs(frac - ringSweep);
            let c = ringGlow > 0.5 ? 11 : 10;
            if (distLead < 0.09 && t < 16) c = 9;
            else if (distLead < 0.20 || ringGlow > 0.85) c = 12;
            setPx(px, py, c);
          } else {
            setPx(px, py, 13);
          }
        } else if (d >= 10.6) {
          // silver metallic outer bezel
          let c = 7;
          if (dx + dy < -5) c = 8;
          else if (dx + dy < -10) c = 9;
          else if (dx + dy > 6) c = 6;
          setPx(px, py, c);
        } else {
          // recessed dark interior dish
          let c = d > 9.4 ? 13 : 2;
          if (d < 8.8 && dx + dy < -2) c = 3;
          setPx(px, py, c);
        }
      }
    }

    // rotated thumbturn knob handle bar (centered at cx, cy)
    const ca = Math.cos(turnAng), sa = Math.sin(turnAng);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        // local coordinates aligned to bar
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // bar spans ly in [-9..9], half-width 3.2
        if (Math.abs(ly) <= 9.2 && Math.abs(lx) <= 3.3) {
          const cap = Math.abs(ly) > 7.4 && Math.hypot(lx, Math.abs(ly) - 7.4) > 3.1;
          if (cap) continue;
          let c = 3;
          if (Math.abs(lx) > 2.3 || Math.abs(ly) > 8.1) c = (dx + dy < 0) ? 8 : 6;
          else if (lx < -0.8) c = 4;
          else if (lx > 1.2) c = 2;
          // center glossy stripe
          if (Math.abs(lx) <= 0.8 && Math.abs(ly) <= 6.2) c = 7;
          if (Math.abs(lx) <= 0.6 && ly < -1.0 && ly > -5.5) c = 9;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }

    // tiny keyhole-free indicator notch on end of knob
    const nx = Math.round(cx + sa * 6.5);
    const ny = Math.round(cy - ca * 6.5);
    setPx(nx, ny, 12);

    flush();
    return canvas;
  };
})();
return smartlock_16bit;
},
function(){
const dehumidifier_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 249],   // 3: white light
    [194, 207, 226],   // 4: white shade
    [148, 162, 186],   // 5: white deep
    [42, 48, 66],      // 6: dark vent / inner groove
    [76, 86, 108],     // 7: handle / bezel
    [52, 152, 218],    // 8: water deep
    [102, 198, 248],   // 9: water mid
    [176, 232, 255],   // 10: water crest / hi
    [214, 240, 255],   // 11: tank glass tint
    [72, 224, 178],    // 12: cyan-green led
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const open = (1 - Math.cos(u * Math.PI * 2)) * 0.5; // 0 closed .. 1 wide open
    grid.fill(0);

    // slim dark base feet
    for (let x = 20; x <= 48; x++) {
      if (x > 25 && x < 43) continue;
      setPx(x, 63, 6);
    }

    // right 3/4 side panel
    for (let y = 17; y <= 62; y++) {
      for (let x = 47; x <= 53; x++) {
        let c = x >= 51 ? 5 : 4;
        if (y === 17) c = 3;
        if (y >= 38 && y <= 57 && x === 50) c = 7; // seam for removable tank
        setPx(x, y, c);
      }
    }

    // top slanted exhaust opening behind louver
    for (let y = 13; y <= 17; y++) {
      const s = 17 - y;
      for (let x = 19 + s; x <= 45 + s; x++) {
        setPx(x, y, (y === 13 || y === 17) ? 4 : 6);
      }
    }

    // main tall slim white cabinet
    for (let y = 17; y <= 62; y++) {
      for (let x = 18; x <= 46; x++) {
        if ((x === 18 || x === 46) && (y === 17 || y === 62)) continue;
        let c = 3;
        if (y === 17 || x === 19) c = 2;
        else if (x >= 44 || y >= 60) c = 4;
        if (x === 18 || y === 62) c = 5;
        // upper tank separation groove
        if (y === 38 && x >= 19 && x <= 45) c = 5;
        if (y === 39 && x >= 19 && x <= 45) c = 2;
        setPx(x, y, c);
      }
    }

    // subtle indicator dots & control button bar near top front
    for (let x = 23; x <= 41; x++) setPx(x, 23, 4);
    for (let x = 23; x <= 41; x++) setPx(x, 24, 3);
    setPx(25, 21, 12); setPx(26, 21, 12);
    setPx(30, 21, 7); setPx(35, 21, 7); setPx(39, 21, 7);

    // slim vertical recessed carry slit detail
    for (let y = 27; y <= 35; y++) setPx(42, y, 5);

    // lower transparent water tank cutout
    for (let y = 41; y <= 58; y++) {
      for (let x = 22; x <= 42; x++) {
        const wave = Math.sin((x - 22) * 0.42 + u * Math.PI * 2 * 2) * 1.15;
        const surf = 48.2 + wave;
        let c = 11;
        if (y === 41 || x === 22) c = 7;
        else if (y === 58 || x === 42) c = 5;
        else if (y >= Math.round(surf)) {
          if (y === Math.round(surf)) c = 10;
          else if (y < 52) c = 9;
          else c = 8;
        } else {
          // dry glass inside upper half
          c = x > 38 ? 4 : 11;
        }
        // moving specular highlight sheen band
        const sheenPos = 26 + ((u * 14) % 14);
        if (Math.abs((x - sheenPos) + (y - 46) * 0.55) < 1.15 && y > 41 && y < 57) {
          c = y < surf ? 2 : 10;
        }
        // gauge tick marks on right edge
        if (x === 40 && (y === 45 || y === 49 || y === 53)) c = 7;
        setPx(x, y, c);
      }
    }

    // movable top louver flap vane opening widely from y=17 upward to y=7
    const vaneH = Math.round(open * 10);
    const vaneTop = 16 - vaneH;
    for (let dy = 0; dy <= Math.max(2, vaneH); dy++) {
      const y = vaneTop + dy;
      const tilt = Math.round((Math.max(2, vaneH) - dy) * 0.35);
      for (let x = 20 + tilt; x <= 44 + tilt; x++) {
        let c = dy === 0 ? 2 : (dy === vaneH ? 5 : 3);
        if (open > 0.3 && dy > 0 && dy < vaneH && x % 5 === 0) c = 4;
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return dehumidifier_16bit;
},
function(){
const circulator_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 50],      // 2: matte black base deep
    [52, 58, 76],      // 3: black housing mid
    [82, 92, 118],     // 4: black highlight
    [122, 134, 162],   // 5: rim specular / grille hi
    [22, 26, 38],      // 6: deep cage interior
    [152, 166, 192],   // 7: blade silver mid
    [206, 218, 238],   // 8: blade silver hi
    [92, 102, 126],    // 9: blade shade
    [62, 196, 248],    // 10: cyan power dot
    [255, 255, 255],   // 11: crisp dot highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // slow head oscillation left -> right -> left
    const yaw = Math.sin(u * Math.PI * 2) * 0.55; // radians
    const headX = 36 + Math.sin(yaw) * 4.5;
    const headY = 29;
    const bladeAng = u * Math.PI * 2 * 4; // fast spin: 4 rotations per cycle
    grid.fill(0);

    // round pedestal base
    for (let y = 51; y <= 63; y++) {
      for (let x = 17; x <= 55; x++) {
        const dx = x - 36;
        const dy = y - 57;
        const dBot = Math.hypot(dx / 18.5, (dy - 1.5) / 5.2);
        const dTop = Math.hypot(dx / 18.5, dy / 4.8);
        if (dTop <= 1.0) {
          let c = 3;
          if (dy < -1.8 && dx < 6) c = 4;
          else if (dTop > 0.85) c = 2;
          setPx(x, y, c);
        } else if (dBot <= 1.0 && dy >= 0) {
          setPx(x, y, dx < -6 ? 3 : 2);
        }
      }
    }
    // subtle base button & cyan power led
    setPx(36, 58, 10); setPx(37, 58, 10);
    setPx(31, 58, 5); setPx(42, 58, 5);

    // stout center neck stalk
    for (let y = 44; y <= 55; y++) {
      for (let x = 32; x <= 40; x++) {
        setPx(x, y, x < 35 ? 4 : (x > 38 ? 2 : 3));
      }
    }

    // U-shaped pivoting yoke arms flanking head
    const yokeShift = Math.round(Math.sin(yaw) * 1.5);
    for (let y = 29; y <= 48; y++) {
      const spread = 14 + Math.min(8, (48 - y) * 0.55);
      for (const s of [-1, 1]) {
        const ax = Math.round(36 + yokeShift + s * spread);
        for (let dx = -1; dx <= 1; dx++) {
          setPx(ax + dx, y, s === -1 && dx < 0 ? 4 : 2);
        }
      }
    }
    for (let x = 23 + yokeShift; x <= 49 + yokeShift; x++) {
      setPx(x, 47, 3); setPx(x, 48, 2);
    }

    // barrel depth behind front face shifting opposite yaw
    const cosY = Math.cos(yaw);
    const rxOuter = 20 * Math.max(0.76, cosY);
    const ryOuter = 19;
    const backShift = -Math.sin(yaw) * 9;
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const dBack = Math.hypot((dx - backShift) / (rxOuter * 0.94), (dy + 1.5) / (ryOuter * 0.96));
        if (dBack <= 1.0) {
          const px = Math.round(headX + dx);
          const py = Math.round(headY + dy);
          setPx(px, py, dy < -6 ? 4 : (dy > 8 ? 2 : 3));
        }
      }
    }

    // front circular black grille drum with spinning 3 blades inside
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const nx = dx / rxOuter;
        const ny = dy / ryOuter;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const px = Math.round(headX + dx);
        const py = Math.round(headY + dy);

        // outer thick bezel ring
        if (d >= 0.85) {
          let c = 3;
          if (ny < -0.25 && nx < 0.2) c = 5;
          else if (nx + ny < -0.2) c = 4;
          else if (nx + ny > 0.6) c = 2;
          setPx(px, py, c);
          continue;
        }

        // dark interior recess
        let c = 6;
        // 3 spinning angled fan blades
        const ang = Math.atan2(ny, nx);
        for (let b = 0; b < 3; b++) {
          let da = ang - (bladeAng + b * (Math.PI * 2 / 3));
          da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          const bladeW = 0.25 + d * 0.32;
          if (d > 0.14 && d < 0.82 && Math.abs(da) < bladeW) {
            c = da < -0.05 ? 8 : (da > 0.14 ? 9 : 7);
          }
        }

        // crisp front spiral/radial grille guard ribs overlaying blades
        const spokeA = (ang + Math.sin(d * 2.5) * 0.25);
        const spokes = Math.abs(Math.sin(spokeA * 6));
        const ringHit = Math.abs(d - 0.56) < 0.05 || Math.abs(d - 0.32) < 0.04;
        if (spokes < 0.11 || ringHit) {
          c = (nx + ny < 0 && d > 0.3) ? 4 : 3;
        }
        // center circular hub cap
        if (d < 0.22) {
          c = (nx < -0.04 && ny < -0.04) ? 5 : (d < 0.14 ? 4 : 2);
        }
        setPx(px, py, c);
      }
    }
    setPx(Math.round(headX) - 1, Math.round(headY) - 1, 11);

    flush();
    return canvas;
  };
})();
return circulator_16bit;
},
function(){
const oilheater_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 248],   // 3: fin light
    [196, 208, 224],   // 4: fin shade
    [152, 166, 188],   // 5: fin deep groove
    [118, 130, 152],   // 6: seam shadow
    [34, 38, 52],      // 7: caster wheel dark
    [66, 74, 96],      // 8: wheel bracket
    [236, 48, 56],     // 9: red lamp on
    [146, 30, 38],     // 10: red lamp dim
    [255, 162, 156],   // 11: red lamp hi
    [255, 174, 92],    // 12: heat shimmer deep
    [255, 212, 152],   // 13: heat shimmer mid
    [255, 238, 202],   // 14: heat shimmer pale
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawCaster(cx) {
    // horizontal foot bracket
    for (let x = cx - 4; x <= cx + 4; x++) setPx(x, 57, 8);
    // tiny dual wheels left/right
    for (const wx of [cx - 3, cx + 3]) {
      for (let dy = 0; dy <= 4; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) === 1 && (dy === 0 || dy === 4)) continue;
          setPx(wx + dx, 58 + dy, dy < 2 && dx < 1 ? 8 : 7);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);
    fx.fill(0);

    // 2 small casters underneath
    drawCaster(18);
    drawCaster(53);

    // subtle inner pipe bridge linking fins near top/bottom
    for (let x = 18; x <= 57; x++) {
      setPx(x, 26, 6);
      setPx(x, 52, 6);
    }

    // 8 distinct vertical fluted white oil fins (x spans 19..59)
    for (let f = 0; f < 8; f++) {
      const fx = 20 + f * 5;
      for (let y = 21; y <= 56; y++) {
        for (let dx = 0; dx < 4; dx++) {
          if ((y === 21 || y === 56) && (dx === 0 || dx === 3)) continue;
          let c = 3;
          if (dx === 0) c = 2;
          else if (dx === 2) c = 4;
          else if (dx === 3) c = 5;
          // top cap highlight
          if (y === 21) c = dx < 2 ? 2 : 3;
          if (y === 22 && dx === 1) c = 2;
          // subtle horizontal crease indentations characteristic of oil fins
          if ((y === 31 || y === 42) && dx > 0 && dx < 3) c = 4;
          if (y >= 54) c = dx < 2 ? 4 : 5;
          setPx(fx + dx, y, c);
        }
      }
      // vertical shadow gap between adjacent fins
      if (f < 7) {
        for (let y = 23; y <= 54; y++) setPx(fx + 4, y, 6);
      }
    }

    // left control housing box
    for (let y = 21; y <= 56; y++) {
      for (let x = 10; x <= 19; x++) {
        if ((x === 10 || x === 19) && (y === 21 || y === 56)) continue;
        let c = 3;
        if (x === 10 || y === 21) c = 2;
        else if (x >= 17 || y >= 54) c = 4;
        if (x === 19) c = 6;
        setPx(x, y, c);
      }
    }
    // handle cutout slot on control column
    for (let y = 25; y <= 29; y++) {
      for (let x = 13; x <= 16; x++) setPx(x, y, 7);
    }
    // thermostat dial knob
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(14 + dx, 37 + dy, dx + dy < 0 ? 5 : 8);
      }
    }
    // red heating lamp glowing warmly
    const lampBright = t % 18 < 12;
    for (let y = 44; y <= 46; y++) {
      for (let x = 13; x <= 15; x++) {
        setPx(x, y, lampBright ? ((x === 13 && y === 44) ? 11 : 9) : 10);
      }
    }

    // warm pale-orange shimmering heat haze rising from gaps between fins
    for (let g = 0; g < 6; g++) {
      const gx = 23 + g * 6;
      const p = (u + g * 0.19) % 1;
      for (let h = 0; h < 11; h++) {
        const y = 19 - h;
        const life = h / 11;
        const sway = Math.round(Math.sin(p * Math.PI * 2 + h * 0.55 + g) * (0.9 + life * 0.9));
        if ((h + Math.round(p * 6)) % 3 === 0 && h > 5) continue;
        const c = life < 0.4 ? 12 : (life < 0.78 ? 13 : 14);
        const py = y - Math.round((p * 3) % 2);
        if (py >= 8) {
          setFx(gx + sway, py, c);
          if (h < 6 && (h & 1) === 0) setFx(gx + sway + 1, py, 13);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return oilheater_16bit;
},
function(){
const towerfan_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 20, 32],      // 1: outline
    [32, 36, 52],      // 2: matte black deep
    [54, 62, 82],      // 3: black mid
    [88, 98, 124],     // 4: black hi
    [122, 134, 158],   // 5: silver deep
    [176, 190, 212],   // 6: silver mid
    [224, 234, 248],   // 7: silver hi
    [255, 255, 255],   // 8: pure white gleam
    [120, 214, 255],   // 9: air stream sky mid
    [194, 240, 255],   // 10: air stream pale
    [56, 192, 248],    // 11: cyan power led
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const osc = Math.sin(u * Math.PI * 2); // -1..1 smooth oscillation
    const bodyCx = 36 + osc * 1.4;
    const slitShift = osc * 3.4;
    grid.fill(0);
    fx.fill(0);

    // circular black pedestal base
    for (let y = 55; y <= 64; y++) {
      for (let x = 20; x <= 52; x++) {
        const dx = x - 36;
        const dy = y - 59;
        const dTop = Math.hypot(dx / 15.5, dy / 4.2);
        const dBot = Math.hypot(dx / 15.5, (dy - 1.5) / 4.2);
        if (dTop <= 1.0) {
          let c = 3;
          if (dx < -4 && dy < -1) c = 4;
          if (dTop > 0.85) c = 2;
          setPx(x, y, c);
        } else if (dBot <= 1.0 && dy >= 0) {
          setPx(x, y, dx < -5 ? 3 : 2);
        }
      }
    }

    // slender vertical silver & black cylinder column
    const rCyl = 9.5;
    for (let y = 11; y <= 58; y++) {
      const w = y < 14 ? rCyl - (14 - y) * 0.25 : rCyl;
      for (let x = Math.round(bodyCx - w); x <= Math.round(bodyCx + w); x++) {
        const nx = (x - bodyCx) / w;
        // cylindrical metallic silver wrap with dark black front center band
        const slitX = bodyCx + slitShift;
        let c = 6;
        if (nx < -0.55) c = 7;
        else if (nx > 0.58) c = 5;
        else if (nx > -0.45 && nx < -0.22) c = 8;
        // dark inner accent flank
        if (Math.abs(x - slitX) <= 4.3 && y >= 15 && y <= 54) c = 3;
        if (Math.abs(x - slitX) <= 3.0 && y >= 17 && y <= 51) {
          // slender dark vertical airflow slit with louver bars
          c = (y % 3 === 0) ? 3 : 2;
        }
        // top glossy bevel ring
        if (y === 12 || y === 13) c = nx < 0 ? 7 : 5;
        // bottom silver collar above base
        if (y >= 55 && y <= 57) c = Math.abs(nx) < 0.7 ? 3 : 2;
        setPx(x, y, c);
      }
    }

    // slanted black top control cap ellipse
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.hypot(dx / 8.8, dy / 2.6) <= 1.0) {
          setPx(Math.round(bodyCx + dx), 10 + dy, dy < 0 ? 4 : 2);
        }
      }
    }
    // tiny glowing cyan power led on upper cap
    setPx(Math.round(bodyCx + slitShift * 0.5), 10, 11);
    setPx(Math.round(bodyCx + slitShift * 0.5) + 1, 10, 8);

    // delicate sky-blue air-stream ribbons flowing out from the vertical slit
    const dir = osc >= 0 ? 1 : -1;
    for (let s = 0; s < 5; s++) {
      const p = (u * 2 + s * 0.21) % 1;
      const baseY = 19 + s * 7.2;
      const dist = 6 + p * 16;
      const len = 6 + Math.sin(p * Math.PI) * 5;
      for (let i = 0; i < len; i++) {
        const px = Math.round(bodyCx + slitShift + dir * (dist + i));
        const wave = Math.sin((i + p * 6) * 0.7) * 1.1;
        const py = Math.round(baseY + wave);
        if (px < 10 || px > 62) continue;
        const c = (p > 0.72 || i === len - 1) ? 10 : (p < 0.25 && i < 2 ? 11 : 9);
        setFx(px, py, c);
      }
    }

    flush();
    return canvas;
  };
})();
return towerfan_16bit;
},
function(){
const facialsteamer_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white / mist
    [250, 240, 244],   // 3: pearl white light
    [224, 206, 214],   // 4: pearl shade
    [186, 166, 178],   // 5: pearl deep
    [255, 226, 216],   // 6: rose gold hi
    [234, 152, 138],   // 7: rose gold mid
    [184, 98, 90],     // 8: rose gold shade
    [66, 54, 68],      // 9: nozzle dark bore
    [255, 118, 178],   // 10: pink led on
    [176, 62, 112],    // 11: pink led dim
    [255, 206, 232],   // 12: pink led hi
    [228, 242, 255],   // 13: mist soft pale blue-white
    [194, 224, 248],   // 14: mist faint edge
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);
    fx.fill(0);

    // rounded rose-gold pedestal base
    for (let y = 55; y <= 63; y++) {
      for (let x = 11; x <= 40; x++) {
        const dx = x - 25.5;
        const dy = y - 59;
        if (Math.hypot(dx / 14.2, dy / 4.2) <= 1.0) {
          let c = 7;
          if (dx < -4 && dy < 0) c = 6;
          else if (dx > 5 || dy > 1.5) c = 8;
          setPx(x, y, c);
        }
      }
    }

    // elegant rounded egg/dome pearl-white body
    for (let y = 26; y <= 59; y++) {
      const ny = (y - 43) / 16.5;
      if (Math.abs(ny) > 1.0) continue;
      // wider bottom, smoothly tapered top
      const halfW = (13.8 - ny * 1.4) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.72));
      for (let x = Math.round(25.5 - halfW); x <= Math.round(25.5 + halfW); x++) {
        const nx = (x - 25.5) / Math.max(1, halfW);
        let c = 3;
        if (nx < -0.45 && ny < 0.25) c = 2;
        else if (nx > 0.55 || ny > 0.7) c = 5;
        else if (nx > 0.2 || ny > 0.45) c = 4;
        // decorative rose-gold horizontal collar band
        if (y === 46 || y === 47) {
          c = nx < -0.35 ? 6 : (nx > 0.45 ? 8 : 7);
        }
        // top rose-gold cap contour
        if (y <= 28) {
          c = nx < -0.2 ? 6 : (nx > 0.4 ? 8 : 7);
        }
        setPx(x, y, c);
      }
    }

    // angled upward-right circular mist nozzle protruding from upper front
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const cx = 31 + k * 9.5;
      const cy = 35 - k * 8.2;
      const rad = 4.6 - k * 0.6;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            let c = (i >= 8) ? 7 : 3;
            if (dy < -1.5 && dx < 1) c = i >= 8 ? 6 : 2;
            else if (dy > 2.0) c = i >= 8 ? 8 : 4;
            setPx(Math.round(cx + dx), Math.round(cy + dy), c);
          }
        }
      }
    }
    // dark round nozzle bore at tip
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) setPx(41 + dx, 26 + dy, dy < 0 ? 13 : 9);
      }
    }

    // glowing pink indicator light on body front
    const glow = Math.sin(u * Math.PI * 2) > -0.2;
    setPx(33, 51, glow ? 12 : 11);
    setPx(34, 51, glow ? 10 : 11);
    setPx(33, 52, glow ? 10 : 11);
    setPx(34, 52, glow ? 10 : 11);

    // fine curving pure-white mist puffs billowing up-right from nozzle (no harsh black border!)
    for (let p = 0; p < 14; p++) {
      const ph = (u + p * 0.071) % 1;
      const sx = 42 + ph * 17 + Math.sin(ph * 5.2 + p * 0.5) * 2.0;
      const sy = 25 - Math.pow(ph, 0.78) * 16 + Math.cos(ph * 4 + p * 0.7) * 1.4;
      const rad = 1.4 + ph * 3.0;
      if (sx > 64 || sy < 7) continue;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            if (ph > 0.72 && ((Math.round(sx + dx) + Math.round(sy + dy)) & 1) === 0) continue;
            if (d > rad - 0.85 && ph > 0.42 && ((p + dx + dy) & 1) === 0) continue;
            const c = d < rad * 0.58 ? 2 : (d > rad - 0.85 ? 14 : 13);
            setFx(Math.round(sx + dx), Math.round(sy + dy), c);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return facialsteamer_16bit;
}
]);
