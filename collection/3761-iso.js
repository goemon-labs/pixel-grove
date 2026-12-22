window.pixelBatch("3761-iso",[
function(){
const facialroller_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white glint
    [222, 232, 246],   // 3: silver hi
    [176, 190, 212],   // 4: silver mid
    [126, 140, 166],   // 5: silver shade
    [84, 96, 122],     // 6: silver deep
    [32, 38, 56],      // 7: solar panel dark
    [52, 64, 90],      // 8: solar panel mid
    [102, 128, 168],   // 9: solar panel sheen
    [198, 220, 248],   // 10: solar white glide
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function drawTube3D(p0, p1, r0, r1, shadeFn) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k;
      const wy = y0 + (y1 - y0) * k;
      const wz = z0 + (z1 - z0) * k;
      const r = r0 + (r1 - r0) * k;
      const cx = ox + (wx - wy);
      const cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const rr = dx * dx + dy * dy;
          if (rr > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
          const d = wx + wy + wz + nz * r * 1.4;
          plot(Math.round(cx + dx), Math.round(cy + dy), d, shadeFn(dx / r, dy / r, nz, k));
        }
      }
    }
  }

  function drawFacetBall(wx, wy, wz, rad, spin) {
    const cx = ox + (wx - wy);
    const cy = oy + (wx + wy) * 0.5 - wz;
    const ir = Math.ceil(rad) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + spin;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const fLon = Math.floor((lon / Math.PI) * 3.5);
        const fLat = Math.floor((lat / Math.PI) * 3.5);
        const checker = (fLon + fLat) & 1;
        const lum = -nx * 0.55 - ny * 0.65 + nz * 0.55 + (checker ? 0.16 : -0.14);
        let c = 4;
        if (lum > 0.78) c = 2;
        else if (lum > 0.42) c = 3;
        else if (lum < 0.0) c = 6;
        else if (lum < 0.22) c = 5;
        const uFrac = Math.abs((((lon / Math.PI) * 3.5) % 1 + 1) % 1 - 0.5);
        const vFrac = Math.abs((((lat / Math.PI) * 3.5) % 1 + 1) % 1 - 0.5);
        if (uFrac > 0.45 || vFrac > 0.45) c = lum > 0.5 ? 3 : 6;
        plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + nz * rad * 1.4, c);
      }
    }
    plot(Math.round(cx - rad * 0.35), Math.round(cy - rad * 0.38), wx + wy + wz + rad * 1.6, 2);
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    const sheenPos = ((u * 2) % 1) * 1.5 - 0.25;
    grid.fill(0);
    zbuf.fill(-1e9);

    const silverShade = (nx, ny) => {
      const s = nx * 0.6 + ny * 0.7;
      if (s < -0.45) return 2;
      if (s < -0.05) return 3;
      if (s > 0.62) return 6;
      if (s > 0.25) return 5;
      return 4;
    };

    // Rounded silver handle resting diagonally in 2:1 isometric 3D space (bottom-left -> center-top)
    drawTube3D([-12, 14, -8], [4, -4, 4], 4.2, 5.4, silverShade);
    drawTube3D([-14, 16, -9.5], [-12, 14, -8], 3.0, 4.2, silverShade);

    // Small dark solar panel strip mounted cleanly on upper face of handle with gliding white reflection
    for (let i = 0; i <= 20; i++) {
      const k = i / 20;
      const wx = -8 + k * 9.5;
      const wy = 9.5 - k * 10.5;
      const wz = -4.2 + k * 7.2 + 4.3;
      const dist = Math.abs(k - sheenPos);
      const cellSep = (i % 5 === 0);
      for (let w = -2.2; w <= 2.2; w += 0.5) {
        const px = Math.round(ox + (wx + w * 0.72 - (wy + w * 0.65)));
        const py = Math.round(oy + (wx + w * 0.72 + wy + w * 0.65) * 0.5 - wz);
        let c = cellSep ? 8 : 7;
        if (dist < 0.08) c = 10;
        else if (dist < 0.17) c = 9;
        plot(px, py, wx + wy + wz + 7.5, c);
      }
    }

    // Y-fork branching arms rising toward twin polyhedral roller balls
    drawTube3D([4, -4, 4], [1, -13, 14], 3.6, 2.3, silverShade);
    drawTube3D([4, -4, 4], [16, -5, 11], 3.6, 2.3, silverShade);

    // Twin spinning multi-faceted polyhedral silver balls in 3D space
    drawFacetBall(-1, -16, 17, 10.5, spin);
    drawFacetBall(19, -5, 13, 10.5, -spin + 0.6);

    flush();
    return canvas;
  };
})();
return facialroller_iso;
},
function(){
const massagegun_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 52],      // 2: matte black deep
    [52, 58, 78],      // 3: black mid
    [82, 92, 118],     // 4: black hi
    [122, 134, 162],   // 5: metallic trim
    [192, 204, 224],   // 6: piston silver
    [98, 108, 128],    // 7: cushion gray deep
    [138, 148, 168],   // 8: cushion gray mid
    [182, 192, 210],   // 9: cushion gray hi
    [48, 174, 255],    // 10: blue battery led
    [146, 226, 255],   // 11: blue led bright
    [255, 255, 255],   // 12: crisp glint
    [22, 26, 38],      // 13: grip dark groove
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 40;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function drawTube3D(p0, p1, r0, r1, shadeFn) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(8, Math.ceil(len * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k;
      const wy = y0 + (y1 - y0) * k;
      const wz = z0 + (z1 - z0) * k;
      const r = r0 + (r1 - r0) * k;
      const cx = ox + (wx - wy);
      const cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const rr = dx * dx + dy * dy;
          if (rr > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
          const d = wx + wy + wz + nz * r * 1.4;
          plot(Math.round(cx + dx), Math.round(cy + dy), d, shadeFn(dx / r, dy / r, nz, k));
        }
      }
    }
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const stroke = [2, -2, 3, -1, 2, -2, 3, -2, 1, -2, 3, -1, 2, -2, 3, -2, 2, -1, 3, -2, 2, -2, 3, -1][t];
    const recoil = stroke > 1 ? -0.8 : 0;
    const pulse = Math.sin((t / N) * Math.PI * 2) > -0.1;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Vertical ergonomic matte-black grip handle angled slightly backward
    drawTube3D([-8 + recoil, 1, -18], [-3 + recoil, 0, 10], 5.6, 5.9, (nx, ny, nz, k) => {
      if (k > 0.14 && k < 0.78 && Math.abs((k * 16) % 1) < 0.25 && ny > -0.3) return 13;
      if (nx < -0.4) return 4;
      if (nx > 0.45 || ny > 0.55) return 2;
      return 3;
    });

    // Battery ring cap at bottom of grip
    drawTube3D([-9 + recoil, 1.3, -21], [-8 + recoil, 1, -18], 5.8, 5.6, (nx, ny, nz, k) => {
      if (k > 0.35 && k < 0.85) return pulse ? 11 : 10;
      return ny > 0.2 ? 2 : 3;
    });

    // Side blue battery bar LEDs along grip front-left face
    for (let i = 0; i < 3; i++) {
      const bz = -10 + i * 4.5;
      const bx = -6 + recoil + (i * 0.8);
      const px = Math.round(ox + bx - 5.5);
      const py = Math.round(oy + (bx + 5.5) * 0.5 - bz);
      const c = (pulse && i < 2) ? 11 : 10;
      plot(px, py, bx + 5.5 + bz + 12, c);
      plot(px + 1, py, bx + 5.5 + bz + 12, 10);
      plot(px, py + 1, bx + 5.5 + bz + 12, c);
    }

    // 2. Horizontal matte-black motor barrel angled along +x (toward right-front)
    drawTube3D([-18 + recoil, 0, 13], [8 + recoil, 0, 13], 7.8, 7.8, (nx, ny, nz, k) => {
      // silver trim collar rings near front and back
      if (k > 0.88 && k < 0.96) return ny < -0.15 ? 6 : 5;
      if (k > 0.04 && k < 0.12) return ny < -0.15 ? 5 : 2;
      // dark cooling vent slots near rear
      if (k > 0.22 && k < 0.45 && Math.abs(ny) < 0.38 && Math.abs((k * 28) % 1) < 0.32) return 13;
      if (ny < -0.58) return 4;
      if (ny < -0.35 && k > 0.15 && k < 0.85) return 5;
      if (ny > 0.48) return 2;
      return 3;
    });

    // 3. Reciprocating silver piston rod extending along +x
    drawTube3D([8 + recoil, 0, 13], [15.5 + stroke, 0, 13], 2.9, 2.9, (nx, ny) => {
      if (ny < -0.35) return 12;
      if (ny > 0.4) return 5;
      return 6;
    });

    // 4. Round gray foam cushion ball head vibrating rapidly along +x
    const hx = 22.5 + stroke, hy = 0, hz = 13;
    const hcx = ox + (hx - hy), hcy = oy + (hx + hy) * 0.5 - hz;
    const hr = 9.2;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > hr * hr) continue;
        const d = Math.sqrt(d2);
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (hr * hr)));
        let c = 8;
        if (dx < -2 && dy < -2 && d < 6.8) c = 9;
        else if (dx > 3 || dy > 3 || d > 7.6) c = 7;
        plot(Math.round(hcx + dx), Math.round(hcy + dy), hx + hy + hz + nz * hr * 1.4, c);
      }
    }
    plot(Math.round(hcx - 3.5), Math.round(hcy - 3.8), hx + hy + hz + hr * 1.6, 12);

    // Subtle vibration motion lines near head on peak forward stroke
    if (stroke >= 3) {
      const lx = Math.round(hcx + 11), ly = Math.round(hcy);
      plot(lx, ly - 5, 999, 9); plot(lx + 1, ly - 4, 999, 9);
      plot(lx + 1, ly + 4, 999, 9); plot(lx, ly + 5, 999, 9);
    }

    flush();
    return canvas;
  };
})();
return massagegun_iso;
},
function(){
const footmassager_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 22, 38],      // 1: outline
    [30, 44, 78],      // 2: navy shell deep
    [48, 70, 118],     // 3: navy shell mid
    [76, 104, 162],    // 4: navy shell hi
    [116, 146, 202],   // 5: navy specular
    [116, 126, 144],   // 6: gray trim shade
    [164, 174, 194],   // 7: gray trim mid
    [212, 220, 236],   // 8: gray trim hi
    [44, 50, 68],      // 9: liner dark recess
    [78, 88, 116],     // 10: cushion pouch mid
    [122, 134, 166],   // 11: cushion pouch swell hi
    [54, 188, 255],    // 12: blue power led
    [156, 232, 255],   // 13: led bright core
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const waveL = Math.sin(u * Math.PI * 2);
    const waveR = Math.sin(u * Math.PI * 2 + Math.PI);
    const ledHi = Math.sin(u * Math.PI * 4) > 0;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Sculpted 3D rounded navy-blue & gray foot massager dome shell (wider along x, depth along y)
    const rx = 22.8, ry = 15.8;
    for (let wz = -15.5; wz <= 15.5; wz += 0.42) {
      const k = (wz + 15.5) / 31; // 0 bottom .. 1 top
      const taper = k > 0.3 ? Math.sqrt(Math.max(0.06, 1 - Math.pow((k - 0.3) / 0.72, 2))) : (0.94 + k * 0.2);
      const crx = rx * taper;
      const cry = ry * taper;
      // Scan surface rim & top
      for (let a = -0.35; a <= Math.PI + 0.35; a += 0.03) {
        const wx = Math.cos(a) * crx;
        const wy = Math.sin(a) * cry;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        let c = 3;
        if (k > 0.80) c = wx < 6 ? 5 : 4;
        else if (k > 0.58 && wx < 4) c = 4;
        else if (k < 0.14 || wx > crx * 0.55) c = 2;
        // Gray outer base trim band
        if (wz >= -10 && wz <= -6.8) {
          c = wx < -4 ? 8 : (wx > 8 ? 6 : 7);
        }
        // Gray center ridge strip
        if (Math.abs(wx) < 2.6 && wy > 0 && wz >= -1) {
          c = wz > 8 ? 8 : (wz < 3 ? 6 : 7);
        }
        // Center blue power LED & button dots
        if (Math.abs(wx) < 1.8 && wy > 0 && wz >= 5.5 && wz <= 8.2) {
          c = ledHi ? 13 : 12;
        }
        if (Math.abs(wx) < 1.0 && wy > 0 && (Math.abs(wz - 2.6) < 0.9 || Math.abs(wz + 0.2) < 0.9)) {
          c = 6;
        }
        plot(px, py, wx + wy + wz, c);
      }
      // Back-top dome cap
      if (k > 0.86) {
        for (let wy = -cry; wy <= cry; wy += 0.5) {
          for (let wx = -crx; wx <= crx; wx += 0.5) {
            if ((wx * wx) / (crx * crx) + (wy * wy) / (cry * cry) > 1.0) continue;
            const px = Math.round(ox + (wx - wy));
            const py = Math.round(oy + (wx + wy) * 0.5 - wz);
            let c = wx < -2 && wy < 2 ? 5 : 4;
            if (Math.abs(wx) < 2.8) c = 8;
            plot(px, py, wx + wy + wz, c);
          }
        }
      }
    }

    // Subtle dark rubber feet under base
    for (const fx of [-13, 13]) {
      for (let wx = fx - 3.5; wx <= fx + 3.5; wx += 0.6) {
        for (let wy = 4; wy <= 9; wy += 0.6) {
          const px = Math.round(ox + (wx - wy));
          const py = Math.round(oy + (wx + wy) * 0.5 + 14.5);
          plot(px, py, wx + wy - 16, 9);
        }
      }
    }

    // Twin protruding recessed foot insertion bays on front-left (+y) sloped face
    const bays = [[-9.5, waveL], [9.5, waveR]];
    for (const [bx, wv] of bays) {
      for (let dz = -8.5; dz <= 8.5; dz += 0.42) {
        for (let dx = -7.0; dx <= 7.0; dx += 0.42) {
          const d = Math.hypot(dx / 6.8, dz / 8.2);
          if (d > 1.0) continue;
          const wx = bx + dx;
          const wz = -1.2 + dz;
          // Recessed bay opening slanted along top-front slope of shell
          const wy = ry * 0.94 - (dz > 0 ? dz * 0.35 : 0) + (d >= 0.76 ? 1.2 : 0.2);
          const px = Math.round(ox + (wx - wy));
          const py = Math.round(oy + (wx + wy) * 0.5 - wz);
          const depth = wx + wy + wz + (d >= 0.76 ? 3.5 : 1.5);
          if (d >= 0.76) {
            plot(px, py, depth, dz > 2 ? 8 : (dz < -3 ? 6 : 7));
          } else {
            // Deep liner bay + alternating kneading cushion mounds
            let c = 9;
            const swL = 1.1 + wv * 0.95;
            const swR = 1.1 - wv * 0.95;
            const dL = Math.hypot((dx + 3.6 - swL * 0.5) / (2.5 + swL * 0.4), (dz + 0.6) / 4.2);
            const dR = Math.hypot((dx - 3.6 + swR * 0.5) / (2.5 + swR * 0.4), (dz + 0.6) / 4.2);
            const dBot = Math.hypot(dx / 4.4, (dz + 4.4 - wv * 0.7) / (2.4 + Math.abs(wv) * 0.35));
            if (dL < 1.0) c = dL < 0.55 ? 11 : 10;
            if (dR < 1.0) c = dR < 0.55 ? 11 : 10;
            if (dBot < 1.0) c = dBot < 0.5 ? 11 : 10;
            plot(px, py, depth, c);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return footmassager_iso;
},
function(){
const ledbeautymask_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: glossy white hi
    [238, 240, 248],   // 3: pearl mask light
    [202, 208, 224],   // 4: mask mid shade
    [156, 166, 190],   // 5: mask deep shade
    [255, 118, 178],   // 6: pink glow mid
    [255, 192, 222],   // 7: pink glow bright
    [214, 64, 128],    // 8: pink glow deep
    [238, 56, 68],     // 9: red glow mid
    [255, 146, 146],   // 10: red glow bright
    [164, 30, 44],     // 11: red glow deep
    [46, 38, 58],      // 12: inner recessed cavity
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 41;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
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
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const isRed = u >= 0.5;
    const phase = (u * 2) % 1;
    const intensity = Math.sin(phase * Math.PI);
    const rimDeep = isRed ? 11 : 8;
    const rimMid = isRed ? 9 : 6;
    const rimBright = isRed ? 10 : 7;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 3D curved LED beauty mask shell oriented obliquely in 2:1 isometric view
    // u = left-to-right across face, v = bottom-chin to top-forehead
    for (let v = -27; v <= 27; v += 0.45) {
      const nv = v / 27; // -1 chin .. +1 top forehead
      if (nv < -0.98 || nv > 0.94) continue;
      const wMod = nv > 0 ? 1.0 : 1.0 - nv * nv * 0.36;
      const halfW = 22.0 * Math.sqrt(Math.max(0, 1 - nv * nv * 0.88)) * wMod;
      if (halfW < 1) continue;

      for (let u0 = -halfW; u0 <= halfW; u0 += 0.45) {
        const nu = u0 / halfW;
        // Hollow eye openings & mouth slit
        const dEyeL = Math.hypot((u0 + 9.0) / 6.0, (v - 5.4) / 3.4);
        const dEyeR = Math.hypot((u0 - 9.0) / 6.0, (v - 5.4) / 3.4);
        const dMouth = Math.hypot(u0 / 6.4, (v + 13.6) / 2.2);
        if (dEyeL < 0.88 || dEyeR < 0.88 || dMouth < 0.88) continue;

        // 3D convex mask dome bulge + sculpted nose bridge
        const dome = Math.sqrt(Math.max(0, 1 - nu * nu * 0.82 - nv * nv * 0.35)) * 10.5;
        const nose = Math.exp(-(u0 * u0) / 11) * (v > -6 && v < 8 ? Math.sin(((v + 6) / 14) * Math.PI) * 3.4 : 0);
        // Back inner shell wall (showing glowing LED rim thickness along 2:1 depth)
        for (let thick = 0; thick <= 4.2; thick += 1.4) {
          const fw = dome + nose - thick;
          // Mask tilted slightly upward-left facing viewer in 2:1 iso
          const wx = u0 * 0.86 + fw * 0.48;
          const wy = fw * 0.85 - u0 * 0.16;
          const wz = v * 0.92 + fw * 0.18;
          const px = Math.round(ox + (wx - wy));
          const py = Math.round(oy + (wx + wy) * 0.5 - wz);

          let c;
          if (thick > 0.5) {
            // Glowing inner LED edge depth wall
            const isRim = Math.abs(nu) > 0.82 || nv > 0.78 || nv < -0.82 || dEyeL < 1.28 || dEyeR < 1.28 || dMouth < 1.28;
            c = isRim ? (intensity > 0.6 ? rimBright : intensity > 0.25 ? rimMid : rimDeep) : 12;
          } else {
            // Glossy pearl white sculpted exterior shell
            c = 3;
            if (Math.abs(nu) < 0.25 && v > -4 && v < 6) c = 2;
            else if (nu < -0.35 && nv > -0.1) c = 2;
            else if (Math.abs(nu) > 0.72 || nv < -0.72) c = 5;
            else if (nu > 0.28 || nv < -0.4) c = 4;
            if (v >= 11 && v <= 18 && Math.abs(nu) < 0.55) c = 2;
            if (v >= -3 && v <= 2 && Math.abs(u0 + 11.5) < 3) c = 2;
            if ((Math.abs(Math.abs(u0) - 2.8) < 0.65) && v > -5 && v < 4) c = 4;
            if (Math.abs(v + 6.8) < 0.7 && Math.abs(u0) <= 2.2) c = 5;

            const nearOuterRim = Math.abs(nu) > 0.85 || nv > 0.80 || nv < -0.85;
            const nearEyeRim = (dEyeL >= 0.88 && dEyeL < 1.25) || (dEyeR >= 0.88 && dEyeR < 1.25);
            const nearMouthRim = (dMouth >= 0.88 && dMouth < 1.25);
            if (nearOuterRim || nearEyeRim || nearMouthRim) {
              c = intensity > 0.65 ? rimBright : (intensity > 0.28 ? rimMid : rimDeep);
            }
          }
          plot(px, py, wx + wy + wz, c);
        }
      }
    }

    // Sleek temple side strap tabs curving backward from sides of mask
    for (const side of [-1, 1]) {
      for (let back = 0; back <= 9; back += 0.6) {
        for (let vz = 3; vz <= 10; vz += 0.6) {
          const u0 = side * 21.4;
          const fw = -back;
          const wx = u0 * 0.86 + fw * 0.48;
          const wy = fw * 0.85 - u0 * 0.16;
          const wz = vz * 0.92 + fw * 0.18;
          const px = Math.round(ox + (wx - wy));
          const py = Math.round(oy + (wx + wy) * 0.5 - wz);
          plot(px, py, wx + wy + wz - 0.5, vz > 6 ? 4 : 5);
        }
      }
    }

    // Soft glowing pink/red beauty shimmer floating around mask contour
    if (intensity > 0.25) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const gx = Math.round(ox + Math.cos(a) * (20.5 + intensity * 2.4));
        const gy = Math.round(oy - 1 + Math.sin(a) * (26.5 + intensity * 1.4));
        if (gx >= 5 && gx <= S - 6 && gy >= 5 && gy <= S - 6) {
          if (intensity > 0.5 || (i & 1) === 0) setFx(gx, gy, intensity > 0.7 ? rimBright : rimMid);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return ledbeautymask_iso;
},
function(){
const heatedeyemask_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [36, 26, 48],      // 1: outline
    [244, 232, 255],   // 2: lavender hi
    [212, 192, 240],   // 3: lavender mid
    [172, 146, 210],   // 4: lavender shade
    [130, 106, 172],   // 5: lavender deep / strap
    [188, 170, 218],   // 6: stitched edge seam
    [255, 160, 86],    // 7: warm orange glow deep
    [255, 202, 134],   // 8: warm orange glow mid
    [255, 236, 186],   // 9: warm orange glow bright
    [255, 250, 232],   // 10: warm core
    [82, 72, 102],     // 11: power button bezel
    [255, 128, 72],    // 12: button tiny led
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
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
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // Elastic lavender head strap looping gracefully backward in 3D behind mask
    for (let a = 0; a <= Math.PI; a += 0.025) {
      const wx = Math.cos(a) * 24.5;
      const wy = -Math.sin(a) * 19.5 + 1.5;
      for (let dz = -2.2; dz <= 2.2; dz += 0.7) {
        const wz = dz + 2.0;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        plot(px, py, wx + wy + wz - 4, dz > 0.6 ? 4 : 5);
      }
    }

    // Plump quilted pale-lavender 3D curved eye mask facing front-left (+y)
    for (let vz = -12.5; vz <= 12.5; vz += 0.4) {
      for (let ux = -23.5; ux <= 23.5; ux += 0.4) {
        const nx = ux / 23.5;
        if (Math.abs(nx) > 1.0) continue;
        const top = 8.0 + Math.cos(nx * 1.45) * 3.8 + Math.cos(nx * 6.28) * 0.6;
        const noseDip = Math.exp(-nx * nx * 16) * 7.5;
        const bot = -9.5 + nx * nx * 5.2 + noseDip;
        if (vz > top || vz < bot) continue;

        const yNorm = (top - vz) / Math.max(0.5, top - bot); // 0 top .. 1 bot
        // Soft pillowy curve wrapping backward at edges
        const curveY = 6.5 * Math.cos(nx * 1.15);
        const bulge = Math.sin(Math.min(1, yNorm) * Math.PI) * 3.6 * (1 - nx * nx * 0.4);
        for (let thick = 0; thick <= 4.0; thick += 1.3) {
          const wx = ux;
          const wy = curveY + bulge - thick;
          const wz = vz;
          const px = Math.round(ox + (wx - wy));
          const py = Math.round(oy + (wx + wy) * 0.5 - wz);

          let c = 3;
          if (thick > 0.5) {
            c = vz > top - 2 ? 4 : 5;
          } else {
            if (yNorm < 0.22 || (nx < -0.35 && yNorm < 0.45)) c = 2;
            else if (yNorm > 0.78 || Math.abs(nx) > 0.85) c = 4;
            if (yNorm > 0.90) c = 5;
            if (vz > top - 1.4 || vz < bot + 1.4 || Math.abs(nx) > 0.93) {
              c = ((Math.round(ux) + Math.round(vz)) % 3 === 0) ? 5 : 6;
            }
            // Twin warm orange glow zones radiating outward over both eye cushions
            const dL = Math.hypot((ux + 9.2) / 9.0, (vz - 0.5) / 6.5);
            const dR = Math.hypot((ux - 9.2) / 9.0, (vz - 0.5) / 6.5);
            const dEye = Math.min(dL, dR);
            const reach = 0.42 + pulse * 0.65;
            if (dEye < reach) {
              if (dEye < reach * 0.35 && pulse > 0.6) c = 10;
              else if (dEye < reach * 0.6) c = 9;
              else if (dEye < reach * 0.82) c = 8;
              else c = 7;
            }
            // Small round power button module on right end
            const dBtn = Math.hypot(ux - 18.2, vz - 0.5);
            if (dBtn <= 3.1) {
              if (dBtn < 1.0) c = pulse > 0.4 ? 12 : 7;
              else if (dBtn > 2.1) c = 11;
              else c = (ux < 18.2 && vz > 0.5) ? 2 : 4;
            }
          }
          plot(px, py, wx + wy + wz, c);
        }
      }
    }

    // Soft floating warm shimmer arcs above both eye cushions at peak warmth
    if (pulse > 0.3) {
      const rOff = Math.round(pulse * 3);
      for (const ux of [-9.2, 9.2]) {
        const wy = 6.5 * Math.cos((ux / 23.5) * 1.15);
        const cx = Math.round(ox + ux - wy);
        const cy = Math.round(oy + (ux + wy) * 0.5 - 12);
        for (let dx = -3; dx <= 3; dx++) {
          const arc = Math.abs(dx) < 2 ? 0 : 1;
          setFx(cx + dx, cy - rOff + arc, pulse > 0.7 ? 9 : 7);
          setFx(cx + dx, cy + 25 + rOff - arc, pulse > 0.7 ? 8 : 7);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return heatedeyemask_iso;
},
function(){
const soundconsole_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: matte black deep
    [48, 54, 70],      // 3: console surface mid
    [72, 82, 104],     // 4: console rim hi
    [18, 22, 32],      // 5: fader track recess
    [176, 190, 212],   // 6: fader silver mid
    [232, 240, 252],   // 7: fader white cap hi
    [236, 62, 74],     // 8: red knob / meter
    [250, 206, 62],    // 9: yellow knob / meter
    [56, 184, 248],    // 10: cyan knob
    [66, 216, 106],    // 11: green knob / meter
    [108, 120, 146],   // 12: bevel edge
    [255, 160, 168],   // 13: red hi
    [182, 255, 196],   // 14: green hi
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
        }
      }
    }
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lvL = 3 + Math.round((Math.sin(u * Math.PI * 6) * 0.5 + 0.5) * 5);
    const lvR = 2 + Math.round((Math.sin(u * Math.PI * 6 + 1.1) * 0.5 + 0.5) * 6);
    grid.fill(0);
    zbuf.fill(-1e9);

    // Base chassis sloped gently (higher at back -y, lower at front +y)
    const x0 = -17.5, x1 = 17.5, y0 = -13.5, y1 = 13.5;
    const zBase = -10;
    const zSlope = (wy) => 4.2 + ((-wy - y0) / (y1 - y0)) * 4.8 - 1.5;

    // Front-left (+y) face and right (+x) side wedge
    for (let wx = x0; wx <= x1; wx += 0.45) {
      const zTop = zSlope(y1);
      for (let wz = zBase; wz <= zTop; wz += 0.45) {
        const px = Math.round(ox + (wx - y1));
        const py = Math.round(oy + (wx + y1) * 0.5 - wz);
        plot(px, py, wx + y1 + wz, wz > zTop - 1.2 ? 12 : (wz < zBase + 1.8 ? 5 : 2));
      }
    }
    for (let wy = y0; wy <= y1; wy += 0.45) {
      const zTop = zSlope(wy);
      for (let wz = zBase; wz <= zTop; wz += 0.45) {
        const px = Math.round(ox + (x1 - wy));
        const py = Math.round(oy + (x1 + wy) * 0.5 - wz);
        plot(px, py, x1 + wy + wz, wz > zTop - 1.3 ? 4 : (wz < zBase + 1.8 ? 5 : 2));
      }
    }

    // Sloped top console deck with crisp divider, channel lines, recessed tracks, and VU meter
    const faderBase = [0.45, 0.25, 0.35, 0.5, 0.15, 0.6];
    const knobColors = [8, 9, 10, 11, 8];

    for (let wy = y0; wy <= y1; wy += 0.42) {
      const wz = zSlope(wy);
      for (let wx = x0; wx <= x1; wx += 0.42) {
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        let c = 3;
        if (wy < y0 + 1.5 || wx < x0 + 1.5) c = 4;
        if (wy > y1 - 1.5) c = 12;
        // Horizontal seam separating knob section (back) and faders (front)
        if (Math.abs(wy - 0.5) < 0.7) c = 2;
        // Subtle channel divider lines
        for (let ch = 0; ch < 5; ch++) {
          const cx = -13.5 + ch * 5.4;
          if (Math.abs(wx - (cx + 2.7)) < 0.45 && wy > y0 + 2 && wy < y1 - 2) c = 2;
        }
        // Lower 6 fader slot tracks
        if (wy >= 2.6 && wy <= 11.4) {
          for (let i = 0; i < 6; i++) {
            const fx = -14 + i * 5.4 + (i >= 3 ? 1.0 : 0);
            if (Math.abs(wx - fx) < 0.85) c = 5;
            else if (Math.abs(wx - fx) < 2.0 && Math.abs(wx - fx) > 1.3 && (Math.round(wy) % 2 === 0)) c = 12;
          }
        }
        // Right-upper stereo VU LED meter matrix
        if (wy >= -11.6 && wy <= -1.0 && wx >= 10.6 && wx <= 15.8) {
          const idx = Math.floor((-1.0 - wy) / 1.3);
          if (idx >= 0 && idx < 8 && (Math.round(wy * 1.5) & 1) === 0) {
            const onC = idx < 4 ? 11 : (idx < 6 ? 9 : 8);
            const hiC = idx < 4 ? 14 : (idx < 6 ? 9 : 13);
            if (wx >= 11.0 && wx <= 12.8) c = idx < lvL ? (idx === lvL - 1 ? hiC : onC) : 5;
            if (wx >= 13.6 && wx <= 15.4) c = idx < lvR ? (idx === lvR - 1 ? hiC : onC) : 5;
          }
        }
        plot(px, py, wx + wy + wz, c);
      }
    }

    // Back-upper raised vertical rim rail
    isoBox(x0, y0, zSlope(y0) - 1, x1, y0 + 2.0, zSlope(y0) + 1.8, () => 4, () => 3, () => 2);

    // 2 rows × 5 color-coded raised 3D knobs
    for (let ch = 0; ch < 5; ch++) {
      const kx = -13.5 + ch * 5.4;
      for (const [row, ky] of [[0, -9.0], [1, -3.5]]) {
        const col = knobColors[(ch + row * 2) % 5];
        const kz = zSlope(ky);
        isoBox(kx - 1.5, ky - 1.5, kz, kx + 1.5, ky + 1.5, kz + 2.2,
          (x, y) => (x < kx && y < ky ? 7 : col),
          () => col,
          () => 2
        );
      }
    }

    // 6 raised silver/white fader slider caps; middle 2 glide smoothly up & down!
    for (let i = 0; i < 6; i++) {
      const fx = -14 + i * 5.4 + (i >= 3 ? 1.0 : 0);
      let frac = faderBase[i];
      if (i === 2) frac = 0.5 + Math.sin(u * Math.PI * 2) * 0.36;
      if (i === 3) frac = 0.5 - Math.sin(u * Math.PI * 2 + 0.6) * 0.36;
      const fy = 3.8 + frac * 6.4;
      const fz = zSlope(fy);
      isoBox(fx - 1.6, fy - 1.4, fz, fx + 1.6, fy + 1.4, fz + 2.4,
        (x, y) => (Math.abs(y - fy) < 0.5 ? 2 : (y < fy ? 7 : 6)),
        () => (i === 2 || i === 3 ? 7 : 6),
        () => 4
      );
    }

    flush();
    return canvas;
  };
})();
return soundconsole_iso;
},
function(){
const micboomarm_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: black arm deep
    [54, 62, 80],      // 3: black arm mid
    [88, 98, 122],     // 4: arm hi / metal
    [142, 156, 182],   // 5: silver screw / joint
    [208, 218, 236],   // 6: bright silver hi
    [24, 28, 38],      // 7: pop mesh dark
    [46, 54, 70],      // 8: pop mesh dot
    [242, 52, 60],     // 9: red rec led on
    [136, 28, 36],     // 10: red rec led dim
    [255, 166, 162],   // 11: red led bright core
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function drawTube3D(p0, p1, r, cHi, cLo) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k, wy = y0 + (y1 - y0) * k, wz = z0 + (z1 - z0) * k;
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r + 0.5);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const rr = dx * dx + dy * dy;
          if (rr > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
          plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + nz * r, dx + dy < 0 ? cHi : cLo);
        }
      }
    }
  }

  function drawJoint(p, r) {
    drawTube3D(p, p, r, 5, 2);
    const [wx, wy, wz] = p;
    plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + r + 2, 6);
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bounce = Math.sin(u * Math.PI * 2) * 2.0;
    const ledOn = Math.sin(u * Math.PI * 4) > -0.15;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Desk clamp mounting base on bottom-left
    isoBox(-22, 2, -16, -13, 10, -4, () => 4, () => 3, () => 2);
    // Silver clamp knob tab sticking out side
    drawTube3D([-24, 6, -10], [-20, 6, -10], 1.6, 6, 5);

    // Twin scissor lower boom struts rising to elbow joint
    const base = [-17.5, 6, -4];
    const elbow = [-6, 0, 29 + bounce * 0.4];
    drawTube3D([base[0] - 1.5, base[1], base[2]], [elbow[0] - 1.6, elbow[1], elbow[2]], 1.4, 3, 2);
    drawTube3D([base[0] + 1.5, base[1], base[2]], [elbow[0] + 1.6, elbow[1], elbow[2] - 2], 1.4, 4, 2);
    drawJoint(base, 3.0);
    drawJoint(elbow, 3.2);

    // Upper boom arm angling forward-right to mic mount tip
    const tip = [11, -3, 21 + bounce];
    drawTube3D(elbow, tip, 2.0, 4, 2);
    drawJoint(tip, 2.8);

    // Vertical drop stem & hanging studio condenser mic
    const micTop = [tip[0], tip[1], tip[2] - 5];
    const micBot = [tip[0], tip[1], tip[2] - 23];
    drawTube3D(tip, micTop, 1.2, 5, 3);
    // Condenser mic cylinder body + silver wire-mesh capsule on bottom
    for (let wz = micBot[2]; wz <= micTop[2]; wz += 0.45) {
      const k = (wz - micBot[2]) / (micTop[2] - micBot[2]);
      const r = 4.4;
      const scx = ox + (tip[0] - tip[1]);
      const yc = oy + (tip[0] + tip[1]) * 0.5 - wz;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u0 = (x - scx) / r;
        const v = Math.sqrt(Math.max(0, 1 - u0 * u0));
        const sy = Math.round(yc + v * r * 0.5);
        const d = tip[0] + tip[1] + wz + v * 5;
        let c = 3;
        if (k < 0.36) {
          c = ((x + Math.round(wz)) & 1) === 0 ? (u0 < 0.2 ? 6 : 4) : (u0 > 0.45 ? 2 : 5);
        } else {
          if (u0 < -0.45) c = 5;
          else if (u0 < -0.1) c = 4;
          else if (u0 > 0.42) c = 2;
          // Pulsing red recording LED
          if (k > 0.65 && k < 0.8 && u0 > 0.05 && u0 < 0.4) {
            c = ledOn ? (u0 < 0.2 ? 11 : 9) : 10;
          }
        }
        plot(x, sy, d, c);
      }
    }
    // 3D silver shock-mount cage ring encircling mic
    const ringZ = micTop[2] - 8.5;
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const wx = tip[0] + Math.cos(a) * 7.2;
      const wy = tip[1] + Math.sin(a) * 7.2;
      const px = Math.round(ox + (wx - wy));
      const py = Math.round(oy + (wx + wy) * 0.5 - ringZ);
      plot(px, py, wx + wy + ringZ + 0.5, Math.sin(a) > 0 ? 5 : 4);
      plot(px, py + 2, wx + wy + ringZ - 1.5, Math.sin(a) > 0 ? 4 : 2);
    }

    // Flexible gooseneck stem connecting arm to offset round black mesh pop guard
    const popC = [21, 9, -2 + bounce * 1.1];
    drawTube3D([tip[0] - 4, tip[1], tip[2] - 1], [tip[0] - 2, tip[1] + 5, -10 + bounce * 0.9], 1.1, 3, 2);
    drawTube3D([tip[0] - 2, tip[1] + 5, -10 + bounce * 0.9], [popC[0] - 4, popC[1] - 2, popC[2] - 3], 1.1, 3, 2);

    // Tilted 3D oval black mesh pop guard filter facing front-left (+y)
    for (let lz = -8.5; lz <= 8.5; lz += 0.45) {
      for (let lx = -8.5; lx <= 8.5; lx += 0.45) {
        const d = Math.hypot(lx, lz);
        if (d > 8.6) continue;
        const wx = popC[0] + lx * 0.78;
        const wy = popC[1] - lx * 0.42;
        const wz = popC[2] + lz;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        let c;
        if (d >= 7.0) c = lz - lx > 2 ? 5 : 2;
        else c = ((Math.round(lx) + Math.round(lz)) & 1) === 0 ? 8 : 7;
        plot(px, py, wx + wy + wz + 1.5, c);
      }
    }

    flush();
    return canvas;
  };
})();
return micboomarm_iso;
},
function(){
const shotgunmic_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 20, 32],      // 1: outline
    [32, 36, 50],      // 2: mount black deep
    [56, 62, 82],      // 3: mount black mid
    [94, 104, 128],    // 4: metal barrel hi
    [144, 156, 178],   // 5: silver ring / shoe
    [94, 102, 118],    // 6: fur dark shadow
    [134, 144, 160],   // 7: fur mid gray
    [178, 186, 202],   // 8: fur light gray
    [220, 226, 238],   // 9: fur silky sheen
    [56, 224, 108],    // 10: green status led
    [172, 255, 192],   // 11: green led core
    [24, 88, 46],      // 12: green led dim
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 44;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 18) < 11;
    const sheenX = -6 + ((u * 30) % 30);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Cold-shoe shock mount base + locking thumbscrew wheel
    isoBox(-14, -7, -14, 4, 7, -10, () => 4, () => 3, () => 2);
    isoBox(-9, -5, -10, -1, 5, -6,
      () => 4,
      (x) => ((Math.round(x) & 1) === 0 ? 4 : 2),
      (y) => ((Math.round(y) & 1) === 0 ? 3 : 2)
    );
    // Lyre suspension curved ribs rising to cradle the mic barrel
    for (const mx of [-11, 1]) {
      for (let wz = -6; wz <= 14; wz += 0.6) {
        const spread = Math.sin(((wz + 6) / 20) * Math.PI) * 3.8;
        for (const side of [-1, 1]) {
          const wy = side * (2 + spread);
          const px = Math.round(ox + (mx - wy));
          const py = Math.round(oy + (mx + wy) * 0.5 - wz);
          plot(px, py, mx + wy + wz, side === -1 ? 4 : 2);
          plot(px + 1, py, mx + wy + wz - 0.1, 3);
        }
      }
    }

    // 2. Rear dark cylindrical metal microphone body oriented along +x axis
    for (let wx = -26; wx <= -8; wx += 0.42) {
      const r = 4.6;
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const wy = Math.cos(a) * r;
        const wz = 12 + Math.sin(a) * r;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        let c = 3;
        if (Math.sin(a) > 0.42) c = 4;
        else if (Math.sin(a) < -0.45) c = 2;
        if (wx < -24.5 || (wx > -23 && wx < -21.5)) c = 5;
        // Blinking green status LED on front-left side of barrel
        if (wx >= -19 && wx <= -16.5 && wy > 3.2 && wz >= 10.5 && wz <= 13.5) {
          c = ledOn ? (wx < -17.8 && wz > 12 ? 11 : 10) : 12;
        }
        plot(px, py, wx + wy + wz, c);
      }
    }
    // Rear end cap disc
    for (let dy = -4.5; dy <= 4.5; dy += 0.5) {
      for (let dz = -4.5; dz <= 4.5; dz += 0.5) {
        if (dy * dy + dz * dz <= 20) {
          const px = Math.round(ox + (-26 - dy));
          const py = Math.round(oy + (-26 + dy) * 0.5 - (12 + dz));
          plot(px, py, -26 + dy + 12 + dz, dz > 0 ? 5 : 2);
        }
      }
    }
    // Black collar separating barrel and fluffy wind muff
    for (let wx = -9.5; wx <= -6.5; wx += 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const wy = Math.cos(a) * 6.5, wz = 12 + Math.sin(a) * 6.5;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, Math.sin(a) > 0.3 ? 4 : 2);
      }
    }

    // 3. Plush fluffy gray deadcat wind-muff extending right-front along +x
    for (let wx = -7; wx <= 24; wx += 0.45) {
      const k = (wx + 7) / 31;
      const cap = k > 0.78 ? Math.sqrt(Math.max(0.05, 1 - Math.pow((k - 0.78) / 0.22, 2))) : 1.0;
      const baseR = 9.4 * cap;
      for (let a = 0; a < Math.PI * 2; a += 0.065) {
        const wave = Math.sin(u * Math.PI * 2 + wx * 0.6 + a * 2) * 0.85;
        const tuft = (((Math.round(wx * 2) * 7 + Math.round(a * 5) * 11) % 5 + 5) % 5 < 2 ? 1.5 : 0) + wave;
        const r = Math.max(1.2, baseR + tuft * (k > 0.9 ? 0.4 : 1.0));
        const wy = Math.cos(a) * r;
        const wz = 12 + Math.sin(a) * r;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        const hash = ((Math.round(wx * 3) * 13 + Math.round(wz * 3) * 7) % 9 + 9) % 9;
        let c = 7;
        if (Math.sin(a) > 0.35 || (hash < 2 && Math.sin(a) > -0.2)) c = 8;
        if (Math.sin(a) < -0.45 || (hash > 6 && Math.sin(a) < 0)) c = 6;
        // Drifting silky fur sheen band
        if (Math.abs(wx - sheenX) < 3.4 && Math.sin(a) > -0.1 && Math.sin(a) < 0.85) c = 9;
        plot(px, py, wx + wy + wz, c);
      }
    }

    flush();
    return canvas;
  };
})();
return shotgunmic_iso;
},
function(){
const lavaliermic_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 30],      // 1: outline
    [30, 34, 48],      // 2: matte black deep
    [52, 58, 76],      // 3: body mid
    [82, 92, 118],     // 4: body hi
    [122, 134, 160],   // 5: silver clip / ring
    [206, 218, 238],   // 6: crisp silver hi
    [255, 255, 255],   // 7: white glint sparkle
    [48, 164, 255],    // 8: blue link led
    [156, 228, 255],   // 9: blue led bright
    [26, 56, 102],     // 10: led dim
    [34, 46, 68],      // 11: screen dark
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight, rad = 0) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    const ok = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const glint = Math.max(0, Math.sin(u * Math.PI * 4));
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Short vertical stub antenna on transmitter top
    isoBox(-18, -3, 14, -15, 0, 29, () => 4, () => 3, () => 2);

    // 2. Smooth thin curved cord looping in 3D from transmitter jack down & up to lapel mic clip
    for (let i = 0; i <= 90; i++) {
      const k = i / 90, ik = 1 - k;
      const wx = ik * ik * (-10) + 2 * ik * k * 4 + k * k * 14;
      const wy = ik * ik * 2 + 2 * ik * k * 15 + k * k * 2;
      const wz = ik * ik * 14 + 2 * ik * k * (-22) + k * k * 2;
      const px = Math.round(ox + (wx - wy));
      const py = Math.round(oy + (wx + wy) * 0.5 - wz);
      plot(px, py, wx + wy + wz + 1.5, 3);
      plot(px, py + 1, wx + wy + wz + 1.0, 2);
    }

    // 3. Metallic belt clip tab peeking on left-back side of transmitter
    isoBox(-23, -1, -6, -20.5, 2, 7, () => 6, () => 5, () => 5);

    // 4. Square matte-black wireless transmitter pack (3D iso box with rounded edges)
    isoBox(-21, -5, -14, -4, 7, 14,
      (x, y) => (x < -19 || y > 5 ? 4 : 3),
      (x, z) => {
        if (z > 12.2 || x < -19.2) return 4;
        if (z < -12.2 || x > -5.5) return 2;
        // Blinking blue wireless communication LED
        if (x >= -10 && x <= -7.5 && z >= 8.2 && z <= 10.6) {
          return ledOn ? ((x < -8.6 && z > 9.4) ? 9 : 8) : 10;
        }
        // Recessed tiny OLED status display with moving signal bar
        if (x >= -18 && x <= -7 && z >= -1 && z <= 6.5) {
          if (Math.abs(z - 2.6) < 0.8 && x > -16.5 && x < -8.5 && ((Math.round(x) + (t >> 2)) % 3 !== 0)) return 8;
          return 11;
        }
        // Power button dot
        if (x >= -13.5 && x <= -11.5 && z >= -8 && z <= -6) return 4;
        return 3;
      },
      (y, z) => (z > 12 ? 3 : 2),
      2.2
    );

    // 5. Clip-on lavalier microphone on right side with spring alligator clip + round capsule head
    isoBox(10, -2, -2, 18, 4, 3, () => 6, () => 5, () => 4);
    isoBox(9, 1, -7, 11.5, 4, 0, () => 6, () => 5, () => 5);
    isoBox(16.5, 1, -7, 19, 4, 0, () => 5, () => 4, () => 2);
    isoBox(12.5, -1, 2, 15.5, 3, 9, () => 4, () => 3, () => 2);

    // Small round black lavalier mic head capsule with fine silver ring & sparkling glint
    const mx = 14, my = 1, mz = 14.5;
    const mcx = ox + (mx - my), mcy = oy + (mx + my) * 0.5 - mz;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.4) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d * d) / 42));
        let c = 2;
        if (d >= 4.7) c = (dx + dy < -1) ? 6 : 5;
        else if (((dx + dy) & 1) === 0 && d < 3.6) c = 4;
        else if (d < 4.5) c = 3;
        plot(Math.round(mcx + dx), Math.round(mcy + dy), mx + my + mz + nz * 7, c);
      }
    }
    if (glint > 0.25) {
      const gx = Math.round(mcx - 4.5), gy = Math.round(mcy - 4.0);
      plot(gx, gy, 999, 7);
      if (glint > 0.65) {
        plot(gx - 1, gy, 999, 9); plot(gx + 1, gy, 999, 9);
        plot(gx, gy - 1, 999, 9); plot(gx, gy + 1, 999, 9);
      }
    }

    flush();
    return canvas;
  };
})();
return lavaliermic_iso;
},
function(){
const fieldrecorder_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 30],      // 1: outline
    [32, 36, 48],      // 2: matte black deep
    [52, 58, 76],      // 3: body mid
    [82, 92, 118],     // 4: body hi
    [118, 130, 156],   // 5: silver deep
    [176, 190, 214],   // 6: silver mid
    [228, 236, 250],   // 7: silver hi
    [26, 62, 108],     // 8: lcd blue dark
    [62, 174, 248],    // 9: lcd bar bright
    [166, 230, 255],   // 10: lcd bar peak
    [238, 48, 56],     // 11: red rec led / button
    [136, 26, 34],     // 12: red dim
    [255, 166, 162],   // 13: red hi
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight, rad = 0) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    const ok = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function drawMicCapsule(side) {
    // Twin V-crossed silver mesh capsule microphones angling upward from top bridge
    for (let i = 0; i <= 18; i++) {
      const k = i / 18;
      const wx = side * (4.0 + k * 12.2);
      const wy = -side * (1.2 + k * 3.0);
      const wz = 14.5 + k * 12.8;
      const r = i < 5 ? 3.3 : 4.2;
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r + 0.5);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let c = 6;
          if (i < 5) c = dx + dy < 0 ? 4 : 2;
          else {
            const mesh = ((px + py) & 1) === 0;
            if (d > r - 0.9) c = (dy < -1 || dx * side < 0) ? 7 : 5;
            else c = mesh ? (dy < 0 ? 7 : 6) : 5;
          }
          plot(px, py, wx + wy + wz + nz * r * 1.4, c);
        }
      }
    }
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
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recBlink = (t % 12) < 7;
    const barL = 3 + Math.round((Math.sin(u * Math.PI * 6) * 0.5 + 0.5) * 14);
    const barR = 4 + Math.round((Math.sin(u * Math.PI * 6 + 1.4) * 0.5 + 0.5) * 13);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Twin V-crossed silver mesh capsule microphones protruding upward
    drawMicCapsule(-1);
    drawMicCapsule(1);

    // 2. Silver mounting bridge bar between capsules on top of body
    isoBox(-8.5, -4, 12.5, 8.5, 4, 15.8, () => 7, () => 6, () => 5);

    // 3. Handheld matte-black 3D iso recorder body
    isoBox(-12, -6.5, -20, 12, 6.5, 12.8,
      (x, y) => (x < -10 || y > 4.5 ? 4 : 3),
      (x, z) => {
        if (z > 11.2 || x < -10.5) return 4;
        if (z < -18.5 || x > 10.5) return 2;
        // Glowing blue LCD screen displaying dancing stereo level bars
        if (x >= -9.2 && x <= 9.2 && z >= -1.5 && z <= 9.0) {
          if (z > 8.0 || x < -8.2) return 2;
          const bi = Math.floor(x + 7.2);
          if (bi >= 0 && bi < 15 && (bi % 2 === 0)) {
            if (z >= 4.2 && z <= 6.2 && bi < barL) return bi >= barL - 2 ? 10 : 9;
            if (z >= 0.8 && z <= 2.8 && bi < barR) return bi >= barR - 2 ? 10 : 9;
          }
          return 8;
        }
        // Blinking red recording indicator lamp
        if (Math.abs(x) < 1.8 && z >= -5.2 && z <= -3.0) {
          return recBlink ? (x < 0 && z > -4.0 ? 13 : 11) : 12;
        }
        // Round control pad button with red REC center
        const dp = Math.hypot(x, z + 10.5);
        if (dp <= 3.6) return dp < 1.4 ? 11 : (x < 0 && z > -10.5 ? 6 : 2);
        // Side function buttons
        if ((Math.abs(x + 6.8) < 1.2 || Math.abs(x - 6.8) < 1.2) && (Math.abs(z + 8.5) < 1.0 || Math.abs(z + 12.5) < 1.0)) return 5;
        // Speaker grille slots at bottom front
        if (z <= -15.5 && z >= -17.0 && x >= -5 && x <= 5 && ((Math.round(x) + 6) % 3 < 2)) return 2;
        return 3;
      },
      (y, z) => (z > 11 ? 3 : (z < -6 && z > -13 && y > -1 ? 5 : 2)),
      2.4
    );

    flush();
    return canvas;
  };
})();
return fieldrecorder_iso;
}
]);
