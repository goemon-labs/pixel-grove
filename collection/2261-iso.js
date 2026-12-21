window.pixelBatch("2261-iso",[
function(){
const elemfire_iso = (() => {
  // 火属性マーク（iso） 12fps・48コマ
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
    "#2a0c10", // 1 K deep garnet outline
    "#884e10", // 2 gold rim shadow
    "#ce8a1c", // 3 antique gold
    "#fcce3e", // 4 bright gold bevel
    "#fff8ba", // 5 gold specular sweep
    "#521016", // 6 recessed dark red base
    "#80181c", // 7 dark crimson frame
    "#ac221e", // 8 crimson mid sheen
    "#d63a16", // 9 outer fiery red-orange
    "#f87a1a", // 10 bright orange flame
    "#ffca2e", // 11 golden yellow flame
    "#fff8a8", // 12 white-gold flame core
    "#fffff6", // 13 pure white glint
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

  function drawFlameTongue(bx, by, h, bw, sway, ph, boost) {
    for (let j = 0; j <= h; j++) {
      const v = j / h;
      const y = Math.round(by - j);
      const xOff = Math.sin(v * 4.5 - ph * 2) * sway * v;
      const hw = bw * Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.52) * (v < 0.2 ? 0.8 + v : 1);
      if (hw < 0.4) continue;
      for (let x = Math.ceil(bx + xOff - hw); x <= Math.floor(bx + xOff + hw); x++) {
        const d = Math.abs(x - (bx + xOff)) / Math.max(0.5, hw);
        const heat = (1 - d * 0.85) * (1 - v * 0.65) + boost;
        let c = 9;
        if (heat > 0.78) c = 12;
        else if (heat > 0.55) c = 11;
        else if (heat > 0.30) c = 10;
        const idx = y * S + x;
        if (y > 3 && y < S - 3 && x > 3 && x < S - 3 && (c > grid[idx] || grid[idx] <= 8)) grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.5;
    const rx = 29.5;
    const ry = 17.5; // steep 3/4 isometric medallion slab
    const depth = 9;
    const glintAng = t < 30 ? -Math.PI * 0.75 + (t / 30) * TAU : -99;

    // 1. Extruded cylindrical golden-rimmed medallion wall dropping downward
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85) continue;
          if (dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2) c = 2;
          else if (nx < -0.45) c = 4;
          else if (nx > 0.25) c = 2;
          if (z === 4 && Math.abs(nx) < 0.85) c = 2; // carved side bevel line
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Sculpted top face: gold outer rim + dark crimson frame + recessed ruby basin
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.52 + dy / ry * 0.68);
        const ang = Math.atan2(dy / ry, dx / rx);
        let c = 6;
        if (d > 0.89) {
          c = lit > 0.30 ? 4 : (lit < -0.32 ? 2 : 3);
          let da = Math.abs(ang - glintAng);
          da = Math.min(da, TAU - da);
          if (da < 0.42) c = 5;
          if (da < 0.14) c = 13;
        } else if (d > 0.72) {
          c = lit > 0.22 ? 8 : (lit < -0.28 ? 6 : 7);
        } else if (d > 0.68) {
          c = lit > 0.2 ? 6 : 8; // crisp inner recess shadow edge
        } else {
          c = d < 0.45 && lit > -0.2 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Standing 3D three-pronged flame rising UP out of the medallion basin!
    const swayL = -2.4 + Math.sin(phase * 2 + 0.6) * 1.6;
    const swayR = 2.4 + Math.cos(phase * 2 + 0.2) * 1.6;
    const swayM = Math.sin(phase * 2) * 2.1;
    const baseY = cy + 3.0;

    // Warm base fire bed lying flat on basin floor
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx / 13.5, dy / 6.5);
        if (d > 1.0) continue;
        setPx(cx + dx, baseY + dy, d < 0.35 ? 12 : (d < 0.60 ? 11 : (d < 0.82 ? 10 : 9)));
      }
    }

    // Dark separation halo beneath flame rim? Subtle ruby base shadow
    drawFlameTongue(cx - 8.5, baseY - 1, 25 + Math.sin(phase * 2) * 2.4, 6.2, swayL, phase + 0.4, 0.0);
    drawFlameTongue(cx + 8.5, baseY - 1, 24 + Math.cos(phase * 2) * 2.4, 6.2, swayR, phase + 1.2, 0.0);
    drawFlameTongue(cx,       baseY + 1, 35 + Math.sin(phase * 2 + 0.5) * 2.6, 8.2, swayM, phase, 0.16);

    // Hot white-gold heart dot
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 3.8, dy / 4.2);
        if (d < 0.55) setPx(cx + dx, baseY + 1 + dy, 13);
        else if (d < 1.0) setPx(cx + dx, baseY + 1 + dy, 12);
      }
    }

    // 1px deep garnet outline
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
return elemfire_iso;
},
function(){
const elemwater_iso = (() => {
  // 水属性マーク（iso） 12fps・48コマ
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
    "#0c1430", // 1 K deep navy outline
    "#162e66", // 2 rim deep shadow
    "#224894", // 3 rim mid navy
    "#4076ce", // 4 rim bright bevel
    "#76aef0", // 5 rim upper sheen
    "#102456", // 6 basin dark floor
    "#163476", // 7 basin mid blue
    "#1860ce", // 8 drop deep blue shade
    "#2694f0", // 9 drop vivid azure
    "#62ceff", // 10 drop bright aqua
    "#c0f2ff", // 11 drop icy sheen / ripple
    "#ffffff", // 12 crisp white sliding gleam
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
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.5;
    const rx = 29.5;
    const ry = 17.5;
    const depth = 9;

    // 1. Thick extruded deep-navy cylindrical wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2 || nx > 0.25) c = 2;
          else if (nx < -0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Top sculpted basin disc
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.52 + dy / ry * 0.68);
        let c = 6;
        if (d > 0.78) {
          if (d > 0.92 && lit > 0.30) c = 5;
          else if (lit > 0.12) c = 4;
          else if (lit < -0.34) c = 2;
          else c = 3;
        } else if (d > 0.72) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = d < 0.48 && dy < 3 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Elliptical water ripple expanding once across the basin floor
    if (t >= 16 && t < 44) {
      const ru = (t - 16) / 28;
      const rRx = 7.0 + ru * 13.0;
      const rRy = rRx * 0.52;
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * TAU;
        const px = cx + Math.cos(a) * rRx;
        const py = cy + 2 + Math.sin(a) * rRy;
        if (Math.hypot((px - cx) / (rx * 0.72), (py - cy) / (ry * 0.72)) < 0.96) {
          setPx(px, py, ru < 0.55 ? 11 : 10);
          if (Math.sin(a) > 0) setPx(px, py + 1, ru < 0.35 ? 10 : 9);
        }
      }
    }

    // 4. Plump 3D glossy water droplet hovering upright above the basin!
    const sheenY = t < 28 ? 17 - (t / 28) * 34 : -99;
    const dropShift = t >= 14 && t < 26 ? Math.sin(((t - 14) / 12) * Math.PI) * -2.2 : 0;
    const dy0 = 33.5 + dropShift;
    const hDrop = 34.0;
    const maxW = 14.2;

    for (let y = Math.floor(dy0 - 20); y <= Math.ceil(dy0 + 16); y++) {
      const ny = (y - (dy0 - 20)) / hDrop;
      if (ny < 0 || ny > 1.04) continue;
      const hw = ny < 0.68
        ? maxW * Math.pow(ny / 0.68, 0.88)
        : maxW * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.68) / 0.36, 2)));
      if (hw < 0.35) continue;
      for (let x = Math.ceil(cx - hw - 1); x <= Math.floor(cx + hw + 1); x++) {
        const dx = x - cx, ad = Math.abs(dx);
        if (ad > hw + 0.9) continue;
        if (ad > hw) { setPx(x, y, 1); continue; }
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.52 + (ny - 0.55) * 0.65);
        let c = 9;
        if (lit < -0.35 || (ny > 0.85 && ad < hw * 0.55)) c = 8;
        else if (ny > 0.65 && nx > -0.6 && nx < 0.4 && Math.abs(Math.hypot(nx, ny - 0.68) - 0.72) < 0.16) c = 10;
        else if (lit > 0.24) c = 10;
        if (nx > -0.72 && nx < -0.22 && ny > 0.42 && ny < 0.78) c = 11;
        if (nx > -0.62 && nx < -0.36 && ny > 0.48 && ny < 0.66) c = 12;
        if (Math.abs((y - dy0) - sheenY) < 2.2 && nx < 0.55) {
          c = Math.abs((y - dy0) - sheenY) < 1.1 ? 12 : 11;
        }
        setPx(x, y, c);
      }
    }

    // 1px deep navy outline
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
return elemwater_iso;
},
function(){
const elemice_iso = (() => {
  // 氷属性マーク（iso） 12fps・48コマ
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
    "#122648", // 1 K deep glacial navy outline
    "#205ca2", // 2 frame shadow blue
    "#3e98e0", // 3 clear ice-blue frame
    "#7ed6fc", // 4 frost bevel highlight
    "#cef4ff", // 5 bright rim specular
    "#183e80", // 6 deep glacial recess
    "#245ea8", // 7 mid sapphire inner face
    "#94dcfa", // 8 crystal cool edge
    "#d8f6ff", // 9 icy pale body
    "#ffffff", // 10 pure white snowflake flash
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
  function setMax(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) {
      const i = yi * S + xi;
      if (c > grid[i]) grid[i] = c;
    }
  }

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  function drawLineIso(x0, y0, x1, y1, r, c) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setMax(x + dx, y + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 36.5;
    const outerH = 30.2;
    const squashY = 0.65; // crisp 3/4 iso tilted hex prism
    const depth = 11;

    // 1. Extruded faceted hexagonal side walls dropping straight down
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(outerH * 0.9); dy <= Math.ceil(outerH * 0.95); dy++) {
        for (let dx = -Math.ceil(outerH * 1.1); dx <= Math.ceil(outerH * 1.1); dx++) {
          const hd = hexDist(dx, dy / squashY);
          if (hd > outerH || hd < outerH - 2.6 || dy < -1) continue;
          let c = 3;
          if (z > depth - 2) c = 2;
          else if (dx < -10) c = 4;
          else if (dx > 10) c = 2;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Top sculpted hexagonal ice-blue emblem face
    for (let dy = -Math.ceil(outerH * 0.9); dy <= Math.ceil(outerH * 0.9); dy++) {
      for (let dx = -Math.ceil(outerH * 1.1); dx <= Math.ceil(outerH * 1.1); dx++) {
        const uy = dy / squashY;
        const hd = hexDist(dx, uy);
        if (hd > outerH) continue;
        const lit = -(dx * 0.52 + uy * 0.72) / outerH;
        let c = 6;
        if (hd > outerH - 5.2) {
          if (hd > outerH - 1.9 && lit > 0.25) c = 5;
          else if (lit > 0.14) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (hd > outerH - 6.6) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = hd < outerH * 0.52 && lit > -0.2 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Raised 3D white 6-pointed snowflake crystal resting slightly above recessed floor
    const tilt = Math.sin(phase) * 0.09;
    const activeTip = (t / N) * 6;
    const scy = cy - 2.0; // floating slightly above floor for 3D lift!

    // Dark drop shadow cast onto basin floor
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6 + tilt;
      drawLineIso(cx + 1, cy + 2, cx + 1 + Math.cos(a) * 18.0, cy + 2 + Math.sin(a) * 18.0 * squashY, 1.5, 1);
    }

    // Raised snowflake hub
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (hexDist(dx, dy / squashY) <= 3.1) setMax(cx + dx, scy + dy, 10);
        else if (hexDist(dx, dy / squashY) <= 4.1) setMax(cx + dx, scy + dy, 8);
      }
    }

    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6 + tilt;
      let diff = Math.abs(k - activeTip);
      diff = Math.min(diff, 6 - diff);
      const litTip = diff < 0.75;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tipX = cx + ca * 19.0;
      const tipY = scy + sa * 19.0 * squashY;
      // Thick extruded lower side edge
      drawLineIso(cx, scy + 2, tipX, tipY + 2, 1.3, 2);
      drawLineIso(cx, scy, tipX, tipY, 1.6, 8);
      drawLineIso(cx, scy, tipX, tipY, 0.9, litTip ? 10 : 9);

      const bx = cx + ca * 11.0;
      const by = scy + sa * 11.0 * squashY;
      for (const sgn of [-1, 1]) {
        const ba = a + sgn * 0.85;
        drawLineIso(bx, by, bx + Math.cos(ba) * 6.0, by + Math.sin(ba) * 6.0 * squashY, 1.1, 8);
        drawLineIso(bx, by, bx + Math.cos(ba) * 5.2, by + Math.sin(ba) * 5.2 * squashY, 0.65, litTip ? 10 : 9);
      }

      const tx = Math.round(tipX), ty = Math.round(tipY);
      if (litTip) {
        setPx(tx, ty, 10);
        setPx(tx, ty - 1, 10); setPx(tx, ty + 1, 10);
        setPx(tx - 1, ty, 10); setPx(tx + 1, ty, 10);
      } else {
        setPx(tx, ty, 9);
      }
    }

    // 1px deep glacial navy outline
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
return elemice_iso;
},
function(){
const elemthunder_iso = (() => {
  // 雷属性マーク（iso） 12fps・48コマ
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
    "#101026", // 1 K crisp dark midnight outline
    "#8e5410", // 2 gold shadow
    "#d6981c", // 3 antique gold
    "#ffd442", // 4 bright gold bevel
    "#121c48", // 5 navy recessed floor
    "#1c2e6c", // 6 navy frame mid
    "#304c9e", // 7 navy upper bevel
    "#c27612", // 8 bolt deep amber shade
    "#f8c622", // 9 bolt rich yellow
    "#fff066", // 10 bolt bright lemon
    "#fffff2", // 11 pure white flash
    "#44b2ff", // 12 bright sky-blue spark
    "#b0eeff", // 13 icy white-blue spark core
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

  // Standing 3D zigzag lightning bolt rising vertically above iso medallion!
  const BOLT = [
    [44, 10],
    [30, 31],
    [39, 31],
    [33, 50],
    [51, 27],
    [40, 27],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.5;
    const rx = 29.5;
    const ry = 17.5;
    const depth = 9;

    const flash1 = t >= 4 && t < 11;
    const flash2 = t >= 15 && t < 22;
    const isFlash = flash1 || flash2;

    // 1. Extruded gold-trimmed dark-navy cylindrical wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2 || nx > 0.25) c = 2;
          else if (nx < -0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Top sculpted dark-navy disc with gold bevel rim
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.52 + dy / ry * 0.68);
        let c = 5;
        if (d > 0.89) c = lit > 0.25 ? 4 : (lit < -0.34 ? 2 : 3);
        else if (d > 0.74) c = lit > 0.2 ? 7 : (lit < -0.3 ? 5 : 6);
        else c = (isFlash || d < 0.45) ? 6 : 5;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Thick extruded 3D yellow lightning bolt rising UP out of center!
    for (let d = 4; d >= 1; d--) {
      for (let y = 10; y <= 55; y++) {
        for (let x = 28; x <= 57; x++) {
          if (insidePoly(x - d * 0.8, y - d * 0.6, BOLT)) setPx(x, y, d > 1 ? 1 : 8);
        }
      }
    }
    for (let y = 8; y <= 52; y++) {
      for (let x = 28; x <= 53; x++) {
        if (insidePoly(x, y, BOLT)) continue;
        if (insidePoly(x - 1, y, BOLT) || insidePoly(x + 1, y, BOLT) ||
            insidePoly(x, y - 1, BOLT) || insidePoly(x, y + 1, BOLT)) setPx(x, y, 1);
      }
    }
    for (let y = 9; y <= 51; y++) {
      for (let x = 29; x <= 52; x++) {
        if (!insidePoly(x, y, BOLT)) continue;
        const inner = insidePoly(x - 1, y, BOLT) && insidePoly(x + 1, y, BOLT) &&
          insidePoly(x, y - 1, BOLT) && insidePoly(x, y + 1, BOLT);
        let c = 9;
        if (isFlash) c = inner ? 11 : 10;
        else if (inner) c = y < 32 ? 10 : 9;
        else if (x > 41 || y > 35) c = 8;
        else c = 10;
        setPx(x, y, c);
      }
    }

    // 4. Crackling blue electric sparks circling the elliptical gold rim
    for (let k = 0; k < 2; k++) {
      const a = (t / N) * TAU + k * Math.PI - 0.6;
      const sx = cx + Math.cos(a) * (rx - 1.4);
      const sy = cy + Math.sin(a) * (ry - 1.0);
      setPx(sx, sy, 13);
      setPx(sx, sy - 1, 13);
      const a2 = a - 0.14;
      setPx(cx + Math.cos(a2) * (rx - 3.0), cy + Math.sin(a2) * (ry - 2.0), 12);
      const a3 = a + 0.12;
      setPx(cx + Math.cos(a3) * (rx - 0.6), cy + Math.sin(a3) * (ry - 0.5), 12);
    }

    // 1px dark midnight outline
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
return elemthunder_iso;
},
function(){
const elemwind_iso = (() => {
  // 風属性マーク（iso） 12fps・48コマ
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
    "#0c2218", // 1 K crisp deep forest outline
    "#14442a", // 2 rim shadow
    "#227242", // 3 deep forest rim
    "#44ae62", // 4 vivid leaf bevel
    "#86e092", // 5 bright rim highlight
    "#103622", // 6 recessed dark green
    "#184e30", // 7 mid dark green
    "#60c676", // 8 wind streak edge
    "#a4f0ac", // 9 soft pale mint streak
    "#e4ffe2", // 10 crisp white-mint curl tip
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
  function setMax(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) {
      const i = yi * S + xi;
      if (c > grid[i]) grid[i] = c;
    }
  }

  function drawSwirlArmIso(cx, cy, baseAng, phase, squashY) {
    const steps = 76;
    const flow = 0.5 + 0.5 * Math.sin(phase);
    const head = (phase / TAU + 0.2) % 1;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const spiralR = 3.0 + Math.pow(u, 0.82) * 19.0;
      const ang = baseAng + u * 1.85 + phase * 0.25 - flow * 0.22;
      let ox = Math.cos(ang) * spiralR;
      let oy = Math.sin(ang) * spiralR;
      if (u > 0.72) {
        const cu = (u - 0.72) / 0.28;
        const curlA = ang + cu * 2.35 * (0.85 + 0.22 * flow);
        const curlR = 3.8 * (1 - cu * 0.45);
        ox += Math.cos(curlA) * curlR - Math.cos(ang) * 3.8;
        oy += Math.sin(curlA) * curlR - Math.sin(ang) * 3.8;
      }
      const zLift = 1.8 + Math.sin(u * Math.PI) * 3.2 + u * 2.6;
      const px = cx + ox;
      const py = cy + oy * squashY - zLift;
      const thick = 0.85 + 1.65 * Math.sin(u * Math.PI * 0.92);
      const ri = Math.ceil(thick);
      const lit = Math.abs(u - head) < 0.22;
      // Soft shadow ribbon on floor
      setPx(cx + ox, cy + oy * squashY + 1, 2);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          let c = d < thick * 0.52 ? 9 : 8;
          if (lit && d < thick * 0.68) c = 10;
          else if (u > 0.65 && d < thick * 0.45) c = 10;
          setMax(px + dx, py + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.0;
    const rx = 29.5;
    const ry = 17.5;
    const depth = 9;

    // 1. Extruded deep forest cylindrical wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2 || nx > 0.25) c = 2;
          else if (nx < -0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Sculpted emerald disc top
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.52 + dy / ry * 0.68);
        let c = 6;
        if (d > 0.78) {
          if (d > 0.92 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > 0.72) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = d < 0.48 && lit > -0.25 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Three raised 3D swirling pale-green wind ribbons curling upward off the disc!
    for (let k = 0; k < 3; k++) {
      drawSwirlArmIso(cx, cy, (k * TAU) / 3 - 0.5, phase + k * 0.4, ry / rx);
    }

    // Glowing vortex center hovering slightly above basin
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) setMax(cx + dx, cy - 3 + dy, 10);
      }
    }

    // 1px deep forest outline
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
return elemwind_iso;
},
function(){
const elemearth_iso = (() => {
  // 土属性マーク（iso） 12fps・48コマ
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
    "#22120c", // 1 K deep dark-brown outline
    "#442616", // 2 frame dark shadow
    "#6a3e22", // 3 deep roasted brown frame
    "#986234", // 4 bevel warm brown
    "#c28a4e", // 5 top-left rim glint
    "#341e12", // 6 recessed dark cave-brown
    "#4c2e1a", // 7 mid earth backing
    "#764822", // 8 rock deep shadow side
    "#a8702e", // 9 rock mid umber
    "#d6a244", // 10 ochre sunlit rock face
    "#f4d476", // 11 peak bright sandstone highlight
    "#fff6c8", // 12 crisp summit glint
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

  function roundBoxDist(dx, dy, hw, hh, r) {
    const qx = Math.abs(dx) - (hw - r);
    const qy = Math.abs(dy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Draw a true 3D pyramidal rocky peak rising vertically up out of the iso tablet
  function drawPeak(px, py, h, halfW, depthBack, glint) {
    for (let j = 0; j <= h; j++) {
      const u = j / h; // 0 = base, 1 = tip
      const y = Math.round(py - j);
      const w = halfW * (1 - u);
      const ridgeX = px + 1.5 * (1 - u);
      // Slight triangular base skirt following iso slope
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const x = Math.round(px + dx);
        const onEdge = Math.abs(dx) >= Math.floor(w) && j < h - 1;
        if (onEdge && j > 0) {
          setPx(x, y, 1);
          continue;
        }
        let c;
        if (x < ridgeX) {
          c = u > 0.72 ? 11 : (dx < -w * 0.65 ? 11 : 10);
          if (u > 0.85 && glint > 0.4) c = 12;
        } else {
          c = (x - ridgeX < 2.2 && u > 0.55) ? 9 : 8;
        }
        setPx(x, y + (j < 4 ? Math.round((4 - j) * depthBack * (Math.abs(dx) / Math.max(1, w))) : 0), c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.5;
    const hw = 27.5;
    const hh = 27.5;
    const squashY = 0.60;
    const depth = 10;

    // 1. Extruded isometric rounded-square brown tablet walls (diamond-oriented slightly!)
    // Actually 45deg diamond-ish iso tile looks SO good for earth!
    const cosA = 0.94, sinA = 0.34;
    function toSlab(x, y) {
      // inverse rotate then squash for rounded square slab
      return [x * 0.96, y / squashY];
    }
    void cosA; void sinA; void toSlab;

    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(hh * squashY + 2); dy <= Math.ceil(hh * squashY + 2); dy++) {
        for (let dx = -hw - 2; dx <= hw + 2; dx++) {
          const d = roundBoxDist(dx, dy / squashY, hw, hh, 8.0);
          if (d > 0 || d < -2.6 || dy < -2) continue;
          let c = 3;
          if (z > depth - 2 || dx > hw * 0.45) c = 2;
          else if (dx < -hw * 0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Top beveled scorched-brown tablet face
    for (let dy = -Math.ceil(hh * squashY + 2); dy <= Math.ceil(hh * squashY + 2); dy++) {
      for (let dx = -hw - 2; dx <= hw + 2; dx++) {
        const uy = dy / squashY;
        const d = roundBoxDist(dx, uy, hw, hh, 8.0);
        if (d > 0) continue;
        const lit = -(dx * 0.52 + uy * 0.70) / hw;
        let c = 6;
        if (d > -5.2) {
          if (d > -2.0 && lit > 0.22) c = 5;
          else if (lit > 0.12) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > -6.5) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = uy < -2 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Three overlapping 3D rocky peaks jutting vertically UP out of the tablet!
    const lift = Math.max(0, Math.sin(phase - 0.3)) * 3.2;
    const glint = Math.pow(Math.max(0, Math.sin(phase - 0.3)), 2);

    // Back side peaks
    drawPeak(cx - 11.5, cy + 2.5, 22, 11.5, 0.25, 0.0);
    drawPeak(cx + 11.5, cy + 3.0, 21, 11.0, 0.25, 0.0);
    // Hero center peak rising highest in front
    drawPeak(cx, cy + 7.5, 34 + lift, 15.5, 0.40, glint);

    // Summit sparkle glint
    if (glint > 0.55) {
      const gx = Math.round(cx), gy = Math.round(cy + 7.5 - (34 + lift));
      setPx(gx, gy, 12);
      setPx(gx, gy - 1, 11);
      setPx(gx - 1, gy, 11); setPx(gx + 1, gy, 11);
    }

    // 1px deep dark-brown outline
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
return elemearth_iso;
},
function(){
const elemlight_iso = (() => {
  // 光属性マーク（iso） 12fps・48コマ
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
    "#36220c", // 1 K deep bronze-brown outline
    "#8a5612", // 2 rim shadow amber
    "#ce921e", // 3 antique gold rim
    "#f8ce44", // 4 bright gold bevel
    "#fff6a8", // 5 gold specular highlight
    "#4a3416", // 6 recessed dark bronze-amber
    "#6c4c1e", // 7 warm inner recess mid
    "#e0b238", // 8 sun ray edge gold
    "#fce47e", // 9 soft platinum-gold
    "#fffff4", // 10 dazzling pure white sun core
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 41.5;
    const rx = 29.5;
    const ry = 18.0;
    const squash = ry / rx;
    const depth = 9;

    // 1. Extruded golden cylindrical wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2 || nx > 0.25) c = 2;
          else if (nx < -0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Sculpted golden medallion top face
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.52 + dy / ry * 0.68);
        let c = 6;
        if (d > 0.78) {
          if (d > 0.92 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.35) c = 2;
          else c = 3;
        } else if (d > 0.72) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          c = d < 0.50 ? 7 : 6;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Raised 3D alternating 8-pointed white-gold solar star on iso plane
    const sway = Math.sin(phase * 2);
    const longR = 17.8 + sway * 2.1;
    const shortR = 13.6 - sway * 2.1;
    const innerR = 7.4;
    const scy = cy - 3.0;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? longR : shortR);
      pts.push([cx + Math.cos(a) * r, scy + Math.sin(a) * r * squash]);
    }
    // Star extrusion dropping down to basin floor
    for (let z = 3; z >= 1; z--) {
      for (let y = Math.floor(scy - longR); y <= Math.ceil(scy + longR); y++) {
        for (let x = Math.floor(cx - longR); x <= Math.ceil(cx + longR); x++) {
          if (insidePoly(x, y - z, pts)) setPx(x, y, z === 3 ? 2 : 8);
        }
      }
    }
    for (let y = Math.floor(scy - longR); y <= Math.ceil(scy + longR); y++) {
      for (let x = Math.floor(cx - longR); x <= Math.ceil(cx + longR); x++) {
        if (!insidePoly(x, y, pts)) continue;
        const d = Math.hypot(x - cx, (y - scy) / squash);
        setPx(x, y, d < 6.0 ? 10 : (d > 13.5 ? 8 : 9));
      }
    }

    // 4. Raised glowing 3D solar sphere orb hovering in center
    const orbR = 7.2 + 0.9 * Math.sin(phase * 2 + 0.4);
    const orbY = scy - 2.5;
    for (let dy = -Math.ceil(orbR + 1); dy <= Math.ceil(orbR + 1); dy++) {
      for (let dx = -Math.ceil(orbR + 1); dx <= Math.ceil(orbR + 1); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > orbR + 0.8) continue;
        if (d > orbR) setPx(cx + dx, orbY + dy, 8);
        else if (d < orbR * 0.62 || (dx < -1 && dy < -1)) setPx(cx + dx, orbY + dy, 10);
        else setPx(cx + dx, orbY + dy, 9);
      }
    }

    // 1px dark bronze-brown outline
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
return elemlight_iso;
},
function(){
const elemdark_iso = (() => {
  // 闇属性マーク（iso） 12fps・48コマ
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
    "#120a1c", // 1 K near-black plum outline
    "#2a1644", // 2 rim shadow
    "#4c2876", // 3 deep violet rim
    "#7a4aae", // 4 rim bright bevel
    "#b286de", // 5 rim upper highlight
    "#0e0816", // 6 pure black vortex spiral
    "#201034", // 7 dark plum recess
    "#381e58", // 8 vortex mid dark purple
    "#946cc6", // 9 moon outer shade
    "#c6a6ee", // 10 pale lilac crescent
    "#f8eeff", // 11 eerie white inner edge glow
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
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 43.5;
    const rx = 29.5;
    const ry = 17.5;
    const depth = 9;
    const eeriePulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // 1. Extruded dark-violet cylindrical wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          const nx = dx / rx;
          let c = 3;
          if (z > depth - 2 || nx > 0.25) c = 2;
          else if (nx < -0.45) c = 4;
          setPx(cx + dx, cy + z + dy, c);
        }
      }
    }

    // 2. Sculpted disc with counter-clockwise swirling dark vortex in recessed floor
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.52 + dy / ry * 0.68);
        let c = 7;
        if (d > 0.78) {
          if (d > 0.92 && lit > 0.3) c = 5;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > 0.72) {
          c = lit > 0.2 ? 2 : 5;
        } else {
          const ang = Math.atan2(dy / ry, dx / rx) + phase;
          const sw = Math.sin(ang * 3 + d * 8.0);
          if (d < 0.24) c = 6;
          else if (sw > 0.25) c = 6;
          else if (sw > -0.35) c = 7;
          else c = 8;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Standing thick 3D extruded pale-lilac crescent moon hovering above vortex!
    const mcx = cx - 2.0;
    const mcy = 30.5;
    const outerR = 16.8;
    const cutX = mcx + 7.2;
    const cutY = mcy - 1.4;
    const cutR = 13.5;

    // 3D rear thickness extrusion
    for (let d = 4; d >= 1; d--) {
      for (let y = 12; y <= 52; y++) {
        for (let x = 18; x <= 62; x++) {
          const dOut = Math.hypot(x - d * 0.8 - mcx, y - d * 0.5 - mcy);
          const dCut = Math.hypot(x - d * 0.8 - cutX, y - d * 0.5 - cutY);
          if (dOut <= outerR && dCut >= cutR) setPx(x, y, d > 2 ? 2 : 9);
        }
      }
    }
    // Front moon face with eerie pulsing white inner curve
    for (let y = 12; y <= 50; y++) {
      for (let x = 18; x <= 58; x++) {
        const dOut = Math.hypot(x - mcx, y - mcy);
        const dCut = Math.hypot(x - cutX, y - cutY);
        if (dOut <= outerR && dCut >= cutR) {
          let c = 10;
          if (dCut < cutR + 1.8 + eeriePulse * 0.9) c = 11;
          else if (dOut > outerR - 2.2 || x < mcx - 11.2) c = 9;
          setPx(x, y, c);
        }
      }
    }
    // Eerie gliding white rim spark
    const glintAng = Math.PI * 0.65 + Math.sin(phase) * 0.65;
    const gx = Math.round(cutX + Math.cos(glintAng) * (cutR + 0.6));
    const gy = Math.round(cutY + Math.sin(glintAng) * (cutR + 0.6));
    if (Math.hypot(gx - mcx, gy - mcy) <= outerR) {
      setPx(gx, gy, 11);
      setPx(gx, gy - 1, 11);
      setPx(gx - 1, gy, 11);
    }

    // 1px near-black plum outline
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
return elemdark_iso;
},
function(){
const atkup_iso = (() => {
  // 攻撃力上昇（iso） 12fps・36コマ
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
    "#201018", // 1 K crisp dark charcoal-plum outline
    "#62708a", // 2 blade shadow steel
    "#9caeca", // 3 blade mid silver
    "#d6e4f6", // 4 blade bright edge
    "#ffffff", // 5 pure white glint / sparkle
    "#8a4c12", // 6 guard deep bronze
    "#e0a222", // 7 guard rich gold
    "#ffe058", // 8 guard specular gold
    "#582418", // 9 leather grip brown
    "#92141c", // 10 arrow deep crimson edge / wall
    "#d82626", // 11 arrow vivid red
    "#ff6044", // 12 arrow bright lit red
    "#ffc694", // 13 arrow glowing wave peak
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

  // Thick 3D extruded red upward chevron arrow
  function drawChevron3D(cx, cy, glow) {
    const cMain = glow > 0.65 ? 13 : (glow > 0.25 ? 12 : 11);
    const cTop = glow > 0.3 ? 5 : 12;
    for (let d = 4; d >= 0; d--) {
      const ox = d * 0.7;
      const oy = d * 0.8;
      for (let dx = -10; dx <= 10; dx++) {
        const topY = Math.round(cy + Math.abs(dx) * 0.82);
        for (let t = 0; t <= 4; t++) {
          let c = d > 0 ? 10 : cMain;
          if (d === 0) {
            if (t === 0) c = cTop;
            else if (t === 4) c = 10;
          }
          setPx(cx + dx + ox, topY + t + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // 1. Thick 3D isometric straight sword pointing up-right
    const dirX = 0.73, dirY = -0.68;
    const prpX = -0.68, prpY = -0.73;
    const ox = 11.5, oy = 63.0;

    // Blade thickness underside extrusion
    for (let d = 3; d >= 1; d--) {
      for (let a = 14; a <= 62; a += 0.5) {
        const hw = a > 48 ? 5.6 * Math.max(0, 1 - (a - 48) / 14.5) : 5.6;
        for (let p = -hw; p <= hw; p += 0.5) {
          setPx(ox + dirX * a + prpX * p + d * 0.8, oy + dirY * a + prpY * p + d * 0.8, 2);
        }
      }
    }
    // Blade beveled top faces
    for (let a = 14; a <= 62; a += 0.5) {
      const hw = a > 48 ? 5.6 * Math.max(0, 1 - (a - 48) / 14.5) : 5.6;
      for (let p = -hw; p <= hw; p += 0.5) {
        let c = 3;
        if (Math.abs(p) < 0.8 && a < 47) c = 2;
        else if (p > 0.8) c = p > hw - 1.4 ? 5 : 4;
        else if (p < -1.1) c = 2;
        if (a > 50 && p > -0.6) c = 5;
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, c);
      }
    }

    // Thick extruded golden crossguard
    for (let d = 3; d >= 0; d--) {
      for (let p = -11.5; p <= 11.5; p += 0.5) {
        for (let a = 11; a <= 14.8; a += 0.5) {
          const c = d > 0 ? 6 : (a > 13.5 ? 8 : (p < -6 || a < 12 ? 6 : 7));
          setPx(ox + dirX * a + prpX * p + d * 0.7, oy + dirY * a + prpY * p + d * 0.8, c);
        }
      }
    }

    // Wrapped leather grip (cylindrical shading)
    for (let a = 2; a <= 10.6; a += 0.5) {
      for (let p = -2.9; p <= 2.9; p += 0.5) {
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p,
          (Math.floor(a) % 2 === 0 && p > 0) ? 7 : (p < -1 ? 1 : 9));
      }
    }
    // 3D golden pommel sphere
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) <= 3.7) {
          setPx(ox + dx, oy + dy, dx + dy < -1 ? 8 : (dx + dy > 1 ? 6 : 7));
        }
      }
    }

    // Tip sparkle twinkle
    const tipFlash = Math.pow(Math.max(0, Math.sin(phase - 0.9)), 2.5);
    if (tipFlash > 0.15) {
      const tx = 56, ty = 21;
      const arm = Math.round(1 + tipFlash * 4.8);
      setPx(tx, ty, 5);
      for (let i = 1; i <= arm; i++) {
        setPx(tx + i, ty, i <= 2 ? 5 : 4);
        setPx(tx - i, ty, i <= 2 ? 5 : 4);
        setPx(tx, ty + i, i <= 2 ? 5 : 4);
        setPx(tx, ty - i, i <= 2 ? 5 : 4);
      }
    }

    // 2. Two thick 3D extruded red upward arrows pulsing bottom -> top
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.95));
    drawChevron3D(57, 50 - Math.round(wBot * 3.0), wBot);
    drawChevron3D(57, 35 - Math.round(wTop * 3.0), wTop);

    // 1px dark outline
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
return atkup_iso;
},
function(){
const defup_iso = (() => {
  // 防御力上昇（iso） 12fps・36コマ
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
    "#10162e", // 1 K crisp dark navy outline
    "#667694", // 2 rim shadow steel
    "#a6b8d6", // 3 silver mid
    "#e2ecfa", // 4 bright silver bevel
    "#ffffff", // 5 crisp white diagonal sheen
    "#183a8a", // 6 deep royal blue shadow
    "#2666ce", // 7 vivid heraldic blue
    "#4c98f0", // 8 bright blue crest sheen
    "#1876ba", // 9 arrow edge dark sky / wall
    "#44c6f8", // 10 arrow vivid cyan
    "#a6f2ff", // 11 arrow bright pale cyan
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

  function shieldHalfWidth(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 13.0 + v * 48;
    if (v < 0.42) return 16.8;
    const t = (v - 0.42) / 0.58;
    return 16.8 * Math.pow(Math.max(0, 1 - t), 0.72);
  }

  function drawChevron3D(cx, cy, glow) {
    const cMain = glow > 0.5 ? 11 : 10;
    const cTop = glow > 0.35 ? 5 : 11;
    for (let d = 4; d >= 0; d--) {
      const ox = d * 0.7;
      const oy = d * 0.75;
      for (let dx = -8; dx <= 8; dx++) {
        const topY = Math.round(cy + Math.abs(dx) * 0.85);
        for (let t = 0; t <= 4; t++) {
          let c = d > 0 ? 9 : cMain;
          if (d === 0) {
            if (t === 0) c = cTop;
            else if (t === 4) c = 9;
          }
          setPx(cx + dx + ox, topY + t + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // 3/4 isometric angled heater shield with thick extruded side wall
    const sx = 28.0;
    const topY = 14;
    const shH = 51;
    const sheenPos = t < 24 ? -34 + (t / 24) * 70 : -99;

    // 1. Thick extruded side rim behind shield (lower-right iso depth!)
    for (let d = 6; d >= 1; d--) {
      for (let y = topY; y <= topY + shH; y++) {
        const v = (y - topY) / shH;
        const hw = shieldHalfWidth(v);
        if (hw < 0.3) continue;
        const shearY = 0.16;
        for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
          const px = sx + lx * 0.90 + d * 0.95;
          const py = y + lx * shearY + d * 0.48;
          setPx(px, py, d > 2 ? 2 : 3);
        }
      }
    }

    // 2. Sculpted front shield face tilted gently in iso view
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.3) continue;
      for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
        const ad = Math.abs(lx);
        const rim = ad > hw - 3.6 || v < 0.085 || v > 0.90;
        let c;
        if (rim) {
          c = (lx < 0 && v < 0.65) ? 4 : (lx > hw * 0.3 || v > 0.65 ? 2 : 3);
        } else {
          if (lx < 0) c = lx > -2.8 ? 8 : 7;
          else c = 6;
          // Raised sculpted silver cross emblem
          if (Math.abs(lx) <= 1.8 && v > 0.16 && v < 0.72) c = lx < 0 ? 4 : 3;
          if (Math.abs(v - 0.36) < 0.055 && ad < 9.5) c = v < 0.36 ? 4 : 3;
        }
        if (Math.abs((lx + (y - 39) * 0.7) - sheenPos) < 2.4) c = 5;
        setPx(sx + lx * 0.90, y + lx * 0.16, c);
      }
    }

    // 3. Thick 3D sky-cyan upward double arrows beside shield
    const wBot = Math.max(0, Math.sin(phase));
    const wTop = Math.max(0, Math.sin(phase - 0.9));
    drawChevron3D(58, 48 - Math.round(wBot * 3.0), wBot);
    drawChevron3D(58, 33 - Math.round(wTop * 3.0), wTop);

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
return defup_iso;
}
]);
