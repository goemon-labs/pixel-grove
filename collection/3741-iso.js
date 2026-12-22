window.pixelBatch("3741-iso",[
function(){
const juicer_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#881420", // 2 red deep
    "#ce2634", // 3 red mid
    "#f44c4e", // 4 red bright
    "#ff948a", // 5 red specular
    "#1c1e2c", // 6 black auger / trim deep
    "#3a4058", // 7 black auger ridge
    "#7ab8e0", // 8 clear drum shade
    "#b0e0f8", // 9 clear drum glass
    "#e2f6ff", // 10 glass reflection
    "#d67216", // 11 orange juice deep
    "#fa9e24", // 12 orange juice vivid
    "#ffe274", // 13 juice bright hi
    "#ffffff", // 14 pure specular white
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 62;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        pset(x, y, z1, cEdge && (x <= x0 + 0.6 || y <= y0 + 0.6) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x, y1, z, z >= z1 - 0.6 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Tall vivid red vertical slow-juicer body + dark base plinth
    box(-16.5, 2.5, -8.5, 8.5, 0, 3.8, 7, 6, 6);
    box(-15.5, 1.5, -7.8, 7.8, 3.8, 40.0, 4, 3, 2, 5);
    // Power switch on front-left face (+y=7.8)
    box(-10.0, -5.0, 7.7, 8.3, 11.0, 15.5, 6, 6, 6);
    pset(-7.5, 8.5, 13.2, 13);

    // Tall feed chute rising cleanly on top
    for (let z = 40.0; z <= 51.5; z += 0.38) {
      for (let s = 0; s < 64; s++) {
        const a = (s / 64) * Math.PI * 2;
        const dx = -7.0 + Math.cos(a) * 5.2, dy = Math.sin(a) * 5.2;
        pset(dx, dy, z, z > 50.5 ? 10 : Math.cos(a) < -0.3 ? 14 : Math.cos(a) > 0.4 ? 6 : 7);
      }
    }
    pset(-8.2, -1.5, 51.6, 14);

    // Horizontal clear juicing drum projecting rightward (x=1.5..18.5, z=18..34)
    for (let x = 1.5; x <= 18.0; x += 0.34) {
      for (let s = 0; s < 84; s++) {
        const a = (s / 84) * Math.PI * 2;
        const dy = Math.cos(a) * 7.8;
        const dz = Math.sin(a) * 7.8;
        const spiral = Math.sin(x * 0.85 - (t / N) * Math.PI * 4);
        const isFront = dy > -1.0 || dz > 1.0;
        let c = dz > 4.2 ? 10 : dz < -4.2 ? 8 : 9;
        if (dz < -2.2) c = 12; // pooled glowing orange juice
        if (Math.abs(x - 6.5) < 0.8 && isFront) c = dz < -2.2 ? 13 : 10;
        pset(x, dy, 26.0 + dz, c);
        // Rotating helical black auger screw visible through drum!
        if (x > 2.5 && x < 16.5 && Math.abs(dz) < 3.4 && dy > 2.0) {
          if (spiral > -0.25) pset(x, 4.0, 26.0 + dz * 0.85, spiral > 0.35 ? 7 : 6);
        }
      }
    }
    // End pulp exit cap on far right (x=18..22.5)
    box(18.0, 22.8, -3.5, 3.5, 22.0, 29.5, 7, 6, 6);

    // Downward juice spout beneath clear drum
    box(7.0, 12.2, -2.5, 2.5, 13.5, 19.0, 7, 6, 6);
    box(7.8, 11.4, -1.8, 1.8, 12.0, 13.5, 12, 12, 11);

    // Falling golden-orange juice droplet!
    const dropP = (t % 16) / 16;
    if (dropP < 0.78) {
      const dz = 11.0 - dropP * dropP * 11.5;
      pset(9.6, 0, dz + 0.8, 13);
      pset(9.6, 0, dz, 12);
      pset(9.0, 0.5, dz, 14);
      pset(10.2, -0.5, dz, 11);
      pset(9.6, 0, dz - 0.8, 11);
    } else {
      pset(9.6, 0, 11.6, 12);
      pset(9.6, 0, 10.8, 13);
    }

    pset(-14.5, -6.5, 40.3, 14);

    flush();
    return canvas;
  };
})();
return juicer_iso;
},
function(){
const sousvide_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#181220", // 1 outline
    "#1c1e2c", // 2 black deep
    "#343850", // 3 black mid
    "#586080", // 4 black hi
    "#76829e", // 5 steel deep
    "#bac8e2", // 6 steel mid
    "#e8f0fc", // 7 steel bright
    "#ffffff", // 8 pure white / water particles
    "#123e76", // 9 screen deep blue
    "#3ab6f8", // 10 screen cyan glow
    "#b8f2ff", // 11 screen cyan core
    "#282c3e", // 12 vent dark
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 38, cy = 67;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) pset(x, y, z1, cTop);
      for (let z = z0; z <= z1; z += 0.45) pset(x, y1, z, cLeft);
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) pset(x1, y, z, cRight);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    // Side pot mounting clamp arm extending off right-back (+x)
    box(7.0, 14.5, -2.5, 2.5, 30.0, 35.0, 4, 3, 2);
    box(11.5, 15.0, -2.2, 2.2, 16.0, 38.0, 4, 3, 2);
    box(10.5, 16.5, -2.8, 2.8, 15.0, 18.0, 4, 3, 2);

    // Lower brushed stainless steel protective immersion cylinder (z=0..28)
    for (let z = 0; z <= 28; z += 0.38) {
      const r = z < 1.5 ? 6.8 : 7.5;
      const isVent = z >= 6.0 && z <= 19.0 && (Math.round(z) % 3 === 0);
      for (let s = 0; s < 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        let c = dx > r * 0.42 || z < 2.2 ? 5 : dx < -r * 0.25 ? 7 : 6;
        if (dx < -r * 0.58 && dx > -r * 0.78 && z > 3) c = 8;
        if (isVent && dy > 2.2 && Math.abs(dx) < 4.5) c = 12;
        pset(dx, dy, z, c);
      }
    }

    // Chrome dividing collar ring
    for (let z = 27.5; z <= 31.0; z += 0.38) {
      for (let s = 0; s < 108; s++) {
        const a = (s / 108) * Math.PI * 2;
        pset(Math.cos(a) * 9.0, Math.sin(a) * 9.0, z, z > 30.2 ? 8 : Math.cos(a) > 0.35 ? 5 : 6);
      }
    }

    // Upper glossy black control cylinder head (z=31..55)
    for (let z = 31; z <= 55; z += 0.38) {
      const r = z > 53.5 ? 7.6 : 8.5;
      for (let s = 0; s < 108; s++) {
        const a = (s / 108) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        let c = dx > r * 0.42 ? 2 : dx < -r * 0.3 ? 4 : 3;
        if (dx < -r * 0.62 && dx > -r * 0.8 && z > 33 && z < 53) c = 8;
        pset(dx, dy, z, c);
      }
    }
    // Flat top angled glowing pale-blue display face!
    for (let dx = -7.6; dx <= 7.6; dx += 0.4) {
      for (let dy = -7.6; dy <= 7.6; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > 7.6) continue;
        let c = dy < -2 ? 4 : 3;
        if (Math.abs(dx) < 4.5 && Math.abs(dy + 0.5) < 3.6) {
          c = 9;
          const barC = pulse > 0.65 ? 11 : 10;
          if (Math.abs(dy + 1.5) < 1.1 && Math.abs(dx) < 3.0) c = barC;
          if (Math.abs(dy - 1.2) < 0.7 && Math.abs(dx) < 2.2) c = pulse > 0.4 ? 11 : 10;
        }
        pset(dx, dy, 55.2, c);
      }
    }
    // Tiny control ring dot on front face (+y)
    pset(0, 8.6, 38.5, pulse > 0.5 ? 11 : 10);
    pset(-0.8, 8.6, 38.5, 10);

    // Gentle fine white water flow particles drifting out of lower protective slots!
    for (let i = 0; i < 8; i++) {
      const p = ((t / N) + i * 0.125) % 1;
      const side = (i & 1) === 0 ? -1 : 1;
      const dist = 3.0 + p * 12.0;
      const sx = cx + side * (8.5 + dist);
      const sy = cy - 11.0 + Math.sin(p * Math.PI * 2 + i) * 3.5 + (i % 3 - 1) * 2.5;
      gset(sx, sy, p < 0.45 ? 8 : p < 0.78 ? 11 : 10);
      if (p < 0.35) gset(sx, sy + 1, 11);
    }

    flush();
    return canvas;
  };
})();
return sousvide_iso;
},
function(){
const shavedicemaker_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1422", // 1 outline
    "#4c86ae", // 2 retro cyan deep
    "#86c6e4", // 3 retro cyan mid
    "#bae8f8", // 4 retro cyan bright
    "#e2f6ff", // 5 icy clear chamber
    "#ffffff", // 6 pure white ice flakes
    "#76829e", // 7 silver blade shade
    "#c2d0e8", // 8 silver blade bright
    "#921c26", // 9 red switch deep
    "#e83e44", // 10 red switch bright
    "#ff928a", // 11 red switch glint
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 59;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        if ((x <= x0 + 0.7 || x >= x1 - 0.7) && (y <= y0 + 0.7 || y >= y1 - 0.7)) continue;
        pset(x, y, z1, cEdge && (x <= x0 + 0.7 || y <= y0 + 0.7) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x, y1, z, z >= z1 - 0.7 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    const pressed = t < 24 ? -1.4 : 0;

    // Wide retro pale-blue base pedestal
    box(-14, 15, -10, 10, 0, 5.5, 4, 3, 2, 5);
    // Rear vertical retro column
    box(3.5, 14.0, -7.5, 7.5, 5.5, 36.0, 4, 3, 2, 5);
    // Rounded retro cyan top dome head
    box(-13.5, 14.5, -9.0, 9.0, 35.0, 43.0, 4, 3, 2, 5);
    // Red push switch on top!
    box(-7.0, 3.0, -4.5, 4.5, 42.5, 47.0 + pressed, 10, 10, 9, 11);

    // Clear cylindrical ice chamber suspended beneath head (-4.5, 0, z=20..35)
    const iceSpin = (t / N) * Math.PI * 6;
    for (let z = 21.0; z <= 35.0; z += 0.4) {
      for (let s = 0; s < 88; s++) {
        const a = (s / 88) * Math.PI * 2;
        const dx = -4.5 + Math.cos(a) * 8.2, dy = Math.sin(a) * 8.2;
        const isFront = dx + dy > -5.5;
        if (isFront) {
          const shine = Math.cos(a) < -0.55;
          if (!shine && (s & 1) === 1 && Math.round(z) % 2 === 1 && z > 22 && z < 34) continue;
          pset(dx, dy, z, shine ? 6 : Math.cos(a) > 0.5 ? 2 : 5);
        } else {
          pset(dx, dy, z, 3);
        }
      }
      // Spinning frosty ice block inside transparent cylinder!
      if (z >= 24 && z <= 33) {
        const ca = Math.cos(iceSpin), sa = Math.sin(iceSpin);
        for (let u = -4.5; u <= 4.5; u += 0.9) {
          for (let v = -4.5; v <= 4.5; v += 0.9) {
            if (Math.abs(u) < 3.5 && Math.abs(v) < 3.5) continue;
            const px = -4.5 + u * ca - v * sa;
            const py = u * sa + v * ca;
            pset(px, py, z, u < 0 ? 6 : 4);
          }
        }
      }
    }

    // Gleaming silver shaver blade collar plate under chamber
    for (let dx = -8.6; dx <= 8.6; dx += 0.45) {
      for (let dy = -8.6; dy <= 8.6; dy += 0.45) {
        if (dx * dx + dy * dy <= 74) {
          for (let z = 18.2; z <= 21.0; z += 0.6) pset(-4.5 + dx, dy, z, z > 20.2 ? 6 : dx > 3 ? 7 : 8);
        }
      }
    }
    box(-7.0, -2.0, -1.5, 1.5, 16.5, 18.4, 8, 7, 7);

    // Pure white shaved ice flakes drifting continuously downward from blade!
    for (let i = 0; i < 12; i++) {
      const p = ((t / N) + i * 0.083) % 1;
      const sx = cx - 4.5 + ((i * 5) % 11) - 5.0 + Math.sin(p * Math.PI * 3 + i) * 2.0;
      const sy = cy - 17.5 + p * 12.0;
      gset(sx, sy, 6);
      if (p < 0.5 && (i & 1) === 0) gset(sx + 1, sy, 5);
    }

    pset(-11, -7, 43.3, 6);

    flush();
    return canvas;
  };
})();
return shavedicemaker_iso;
},
function(){
const icecreammaker_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#221822", // 1 outline
    "#ba9c58", // 2 cream deep
    "#e8ce7e", // 3 cream mid
    "#fcec9e", // 4 cream bright
    "#fffae0", // 5 cream hi
    "#7ab8e0", // 6 translucent lid shade
    "#b0e0f8", // 7 lid glass
    "#e2f6ff", // 8 lid sheen
    "#ffffff", // 9 pure white paddle / glint
    "#c2cce2", // 10 paddle shade
    "#164eae", // 11 blue lamp dim
    "#44c6ff", // 12 blue lamp bright
    "#cef8ff", // 13 blue lamp core
    "#927e52", // 14 base trim / handle shade
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 57;

  function pset(x, y, z, c) {
    const k = 1.18;
    const sx = Math.round(cx + (x - y) * k);
    const sy = Math.round(cy + (x + y) * 0.5 * k - z * k);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const rot = (t / N) * Math.PI * 2;
    const lamp = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);

    // Small base feet
    for (const [fx, fy] of [[-11, -9], [11, -9], [-11, 9], [11, 9]]) {
      for (let z = 0; z <= 2.0; z += 0.5) pset(fx, fy, z, 14);
    }

    // Rounded pale cream-yellow tabletop ice cream maker bucket body (z=2..28)
    for (let z = 2; z <= 28; z += 0.35) {
      const k = (z - 2) / 26;
      const r = 15.2 + k * 2.2 - (k < 0.14 ? (0.14 - k) * 14 : 0);
      for (let s = 0; s < 168; s++) {
        const a = (s / 168) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        if (dx < -r * 0.35 && dy < -r * 0.35) continue;
        let c = 3;
        if (dx > r * 0.42 || z < 5.0) c = 2;
        else if (dy > 0 && dx < r * 0.15) c = 4;
        if (dx < -r * 0.65 && z > 5 && z < 26) c = 5;
        if (z >= 6.5 && z <= 8.0) c = dx < 0 ? 3 : 14;
        pset(dx, dy, z, c);
      }
    }

    // Front switch bezel + cool blinking blue cooling lamp (+y front-left)
    for (let dx = -3.6; dx <= 3.6; dx += 0.45) {
      for (let z = 11.5; z <= 17.5; z += 0.45) {
        const edge = Math.abs(dx) > 2.8 || z < 12.3 || z > 16.7;
        pset(dx, 17.0, z, edge ? 14 : 2);
      }
    }
    const lc = lamp > 0.65 ? 13 : lamp > 0.3 ? 12 : 11;
    for (let dx = -1.6; dx <= 1.6; dx += 0.45) {
      for (let z = 13.0; z <= 16.0; z += 0.45) pset(dx, 17.4, z, lc);
    }
    if (lamp > 0.65) pset(-0.6, 17.6, 15.2, 9);

    // Side rounded pastel handles
    for (const side of [-1, 1]) {
      for (let z = 18; z <= 24; z += 0.45) {
        for (let dy = -2.8; dy <= 2.8; dy += 0.45) {
          pset(side * 19.2, dy, z, z > 22.8 ? 4 : side > 0 ? 2 : 3);
        }
      }
    }

    // Translucent dome top lid showing slowly rotating white churning paddle & cream swirls!
    const R = 17.6;
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dy = -R; dy <= R; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const rn = d / R;
        const domeZ = 28.0 + Math.sqrt(Math.max(0, 1 - rn * rn)) * 5.2;
        let c = 7;
        if (rn > 0.88) c = (dx < 0 && dy < 0) ? 8 : 6;
        else if (dx > 6 || dy > 6) c = 6;
        else if (dx < -4 && dy < -3) c = 8;

        const a = Math.atan2(dy, dx);
        const swirl = Math.sin(a * 2 - rot * 2 + rn * 4.5);
        if (rn > 0.22 && rn < 0.78 && swirl > 0.35) c = 9;

        const px = Math.cos(rot) * dx + Math.sin(rot) * dy;
        const py = -Math.sin(rot) * dx + Math.cos(rot) * dy;
        if (Math.abs(py) < 2.2 && Math.abs(px) < 12.8 && rn < 0.80) {
          c = px < 0 ? 9 : 10;
        }
        if (dy < -5 && dy > -10 && dx > -12 && dx < -3) c = 9;
        pset(dx, dy, domeZ, c);
      }
    }

    // Center white motor cap knob crowning top of dome
    for (let dx = -4.2; dx <= 4.2; dx += 0.4) {
      for (let dy = -4.2; dy <= 4.2; dy += 0.4) {
        if (dx * dx + dy * dy <= 17.5) {
          for (let z = 32.5; z <= 35.8; z += 0.5) {
            pset(dx, dy, z, z < 33.8 || dx > 2 ? 10 : 9);
          }
        }
      }
    }
    pset(-1.5, -1.5, 36.2, 9);

    flush();
    return canvas;
  };
})();
return icecreammaker_iso;
},
function(){
const takoyakimaker_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#881420", // 2 red deep
    "#ce2634", // 3 red mid
    "#f44c4e", // 4 red bright
    "#ff948a", // 5 red specular
    "#181a26", // 6 plate deep
    "#2e3246", // 7 plate mid
    "#525876", // 8 plate bevel hi
    "#0e101a", // 9 well cavity deep
    "#ffffff", // 10 white steam puff
    "#d6e0f0", // 11 soft steam shade
    "#ff5656", // 12 red power led
    "#ffd6c6", // 13 led core
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 47;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        if ((x <= x0 + 0.7 || x >= x1 - 0.7) && (y <= y0 + 0.7 || y >= y1 - 0.7)) continue;
        pset(x, y, z1, cEdge && (x <= x0 + 0.7 || y <= y0 + 0.7) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x, y1, z, z >= z1 - 0.7 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    // Compact red square base housing (x=-19..19, y=-14..14, z=0..8.5)
    box(-19, 19, -14, 14, 0, 8.5, 4, 3, 2, 5);
    // Glowing red power lamp & toggle switch on front-left (+y=14) face
    const ledLit = (t % 16) < 12;
    box(-13, -9.5, 13.8, 14.4, 2.5, 5.2, ledLit ? 12 : 2, ledLit ? 12 : 2, 2);
    if (ledLit) pset(-11.5, 14.6, 4.4, 13);
    box(-6.5, -1.0, 13.8, 14.4, 2.5, 5.2, 6, 6, 6);
    box(-5.5, -3.5, 14.2, 14.8, 3.0, 4.8, 8, 8, 6);

    // Black nonstick recessed 4x3 cast-iron takoyaki plate (12 round wells!)
    box(-16.5, 16.5, -11.5, 11.5, 8.0, 10.2, 7, 6, 6, 8);
    for (let row = 0; row < 3; row++) {
      const wy = -7.2 + row * 7.2;
      for (let col = 0; col < 4; col++) {
        const wx = -11.7 + col * 7.8;
        for (let dx = -3.0; dx <= 3.0; dx += 0.4) {
          for (let dy = -3.0; dy <= 3.0; dy += 0.4) {
            const d = Math.hypot(dx, dy) / 2.85;
            if (d <= 1.0) {
              const c = (dy > 0.3 && d < 0.72) ? 6 : (dy < -1.1 ? 8 : 9);
              pset(wx + dx, wy + dy, 10.5 - (1 - d * d) * 1.4, c);
            }
          }
        }
        // Subtle wispy white heat steam rising off the hot empty wells!
        const idx = row * 4 + col;
        if ((idx & 1) === 0 || row === 0) {
          const p = ((t / N) + idx * 0.17) % 1;
          const sx = cx + (wx - wy) + Math.sin(p * Math.PI * 2 + idx) * 1.8;
          const sy = cy + (wx + wy) * 0.5 - 14.0 - p * 14.0;
          if (sy >= 8) {
            gset(sx, sy, p < 0.55 ? 10 : 11);
            if (p < 0.45) gset(sx, sy - 1, 10);
          }
        }
      }
    }

    pset(-17.5, -12.5, 8.8, 5);

    flush();
    return canvas;
  };
})();
return takoyakimaker_iso;
},
function(){
const sandwichpress_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1e121e", // 1 outline
    "#881420", // 2 red deep
    "#ce2634", // 3 red mid
    "#f44c4e", // 4 red bright
    "#ff948a", // 5 red specular
    "#1c1e2c", // 6 black body deep
    "#363a52", // 7 black body mid
    "#5e6686", // 8 black hi
    "#7e8aa8", // 9 silver latch shade
    "#cedaf0", // 10 silver latch bright
    "#ffffff", // 11 pure white steam / glint
    "#d6e0f0", // 12 soft steam tint
    "#ffc65c", // 13 warm amber glow inside gap
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 48;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        if ((x <= x0 + 0.7 || x >= x1 - 0.7) && (y <= y0 + 0.7 || y >= y1 - 0.7)) continue;
        pset(x, y, z1, cEdge && (x <= x0 + 0.7 || y <= y0 + 0.7) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x, y1, z, z >= z1 - 0.7 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    let open = 0;
    if (t >= 4 && t < 10) open = ((t - 4) / 6) * 0.34;
    else if (t >= 10 && t < 18) open = 0.34;
    else if (t >= 18 && t < 24) open = (1 - (t - 18) / 6) * 0.34;

    // Lower black housing base (x=-18..18, y=-13..13, z=0..7.5)
    box(-18, 18, -13, 13, 0, 7.5, 7, 7, 6, 8);
    // Warm amber glow on grill surface when lid tilts open!
    if (open > 0.04) {
      box(-14, 14, -9, 10, 7.4, 8.2, 13, 6, 6);
    }
    // Lower protruding black front carry handle
    box(-11, 11, 12.8, 16.5, 2.0, 5.2, 8, 6, 6);

    // Hinged vivid red upper clamshell lid tilting around back hinge (y=-12, z=7.5)
    const ca = Math.cos(open), sa = Math.sin(open);
    function putLid(x, y, z, c) {
      const dy = y - (-12.5);
      const dz = z - 7.5;
      const ly = -12.5 + dy * ca - dz * sa;
      const lz = 7.5 + dy * sa + dz * ca;
      pset(x, ly, lz, c);
    }
    for (let x = -17.5; x <= 17.5; x += 0.45) {
      for (let y = -12.5; y <= 12.5; y += 0.45) {
        if ((x < -16.5 || x > 16.5) && (y < -11.5 || y > 11.5)) continue;
        const rib = (Math.abs(x + 8) < 0.8 || Math.abs(x) < 0.8 || Math.abs(x - 8) < 0.8) && y > -9 && y < 8;
        let c = rib ? 2 : (x < -16 || y < -11 ? 5 : 4);
        putLid(x, y, 15.2, c);
        if (y >= 11.9) {
          for (let z = 7.5; z <= 15.2; z += 0.5) putLid(x, y, z, z > 13.8 ? 4 : 3);
        }
        if (x >= 16.9) {
          for (let z = 7.5; z <= 15.2; z += 0.5) putLid(x, y, z, 2);
        }
      }
    }
    // Upper handle loop + power dot + vertical silver latch clasp
    for (let x = -11; x <= 11; x += 0.45) {
      for (let y = 12.5; y <= 16.2; y += 0.45) {
        for (let z = 8.0; z <= 11.2; z += 0.5) putLid(x, y, z, z > 10.2 ? 8 : 6);
      }
    }
    putLid(11.5, 4.0, 15.6, 11);
    putLid(12.2, 4.0, 15.6, 5);
    // Silver locking clasp at front center
    const clZ = 5.0 + open * 16.0;
    box(-2.4, 2.4, 15.8, 17.5, 3.0, clZ + 6.5, 11, 10, 9);

    // Two gentle warm white steam wisps curling upward out of the cracked gap!
    if (open > 0.12) {
      for (let s = 0; s < 2; s++) {
        const bx = s === 0 ? -9.5 : 8.5;
        const p = ((t - 4) / 20 + s * 0.3) % 1;
        if (p < 0 || p > 1) continue;
        for (let seg = 0; seg < 6; seg++) {
          const sx = cx + (bx - 12.0) + Math.sin(seg * 1.1 + t * 0.35 + s * 2) * 2.5;
          const sy = cy - 6.0 - seg * 3.8 - p * 4.5;
          if (sy >= 6) {
            gset(sx, sy, seg < 4 ? 11 : 12);
            gset(sx + 1, sy, seg < 3 ? 11 : 12);
          }
        }
      }
    }

    putLid(-15, -10.5, 15.6, 11);

    flush();
    return canvas;
  };
})();
return sandwichpress_iso;
},
function(){
const sodamaker_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1422", // 1 outline
    "#a4aec6", // 2 white deep
    "#d6deee", // 3 white mid
    "#f4f6fc", // 4 white bright
    "#ffffff", // 5 pure white bubble / glint
    "#282c3e", // 6 black drip tray / accent
    "#525874", // 7 accent hi
    "#58b0e4", // 8 water deep
    "#92d6f8", // 9 water mid
    "#cef2ff", // 10 clear glass / water hi
    "#76829e", // 11 silver nozzle
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 65;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        if ((x <= x0 + 0.6 || x >= x1 - 0.6) && (y <= y0 + 0.6 || y >= y1 - 0.6)) continue;
        pset(x, y, z1, cEdge && (x <= x0 + 0.6 || y <= y0 + 0.6) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x, y1, z, z >= z1 - 0.6 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    let press = 0;
    if (t >= 1 && t < 4) press = -1.5;
    else if (t >= 4 && t < 10) press = -2.4;
    else if (t >= 10 && t < 14) press = -0.8;

    // Slim white base plinth + dark recessed drip grid
    box(-11.5, 11.5, -8.5, 11.5, 0, 5.2, 4, 3, 2, 5);
    box(-7.5, 7.5, 1.5, 9.8, 5.0, 5.6, 6, 6, 6);
    for (let x = -5.5; x <= 5.5; x += 2.6) {
      for (let y = 2.5; y <= 8.5; y += 0.6) pset(x, y, 5.8, 7);
    }

    // Tall rear white tower column (back at y=-8..-0.5)
    box(-7.5, 7.5, -8.5, -0.2, 5.0, 49.0, 4, 3, 2, 5);
    // Overhanging white dispensing head extending forward (+y)
    box(-7.5, 7.5, -8.5, 9.8, 38.5, 49.0, 5, 4, 2, 5);
    // Top carbonation push button depressing cleanly!
    box(-4.2, 4.2, -3.5, 4.5, 48.5, 53.5 + press, 10, 7, 7, 5);

    // Silver nozzle cap & wand descending down into water inside bottle
    for (let z = 34.5; z <= 38.5; z += 0.38) {
      for (let s = 0; s < 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        pset(Math.cos(a) * 3.4, 4.8 + Math.sin(a) * 3.4, z, Math.cos(a) < 0 ? 5 : 11);
      }
    }
    for (let z = 16.0; z <= 34.5; z += 0.5) pset(0, 4.8, z, 11);

    // Clear docked bottle filled with pale sky-blue water + fizzing white bubbles!
    for (let z = 6.0; z <= 34.5; z += 0.38) {
      const k = (34.5 - z) / 28.5;
      const r = k < 0.22 ? 3.2 + (k / 0.22) * 3.4 : 6.6;
      const filled = z <= 28.5;
      for (let s = 0; s < 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        const dx = Math.cos(a) * r, dy = 4.8 + Math.sin(a) * r;
        let c = filled ? 9 : 10;
        if (z < 8.5) c = 6;
        else if (Math.abs(z - 28.5) < 0.6) c = 5;
        else if (dx > r * 0.48) c = filled ? 8 : 9;
        else if (dx < -r * 0.5 && dx > -r * 0.78) c = 5;
        else if (dx < -r * 0.4) c = filled ? 10 : 5;
        pset(dx, dy, z, c);
      }
    }

    // Lively white fizzy soda bubbles rising through the blue water!
    const fizzCount = press < 0 || t < 24 ? 12 : 6;
    for (let i = 0; i < fizzCount; i++) {
      const p = ((t / N) * 1.5 + i * 0.19) % 1;
      const bz = 9.0 + p * 18.5;
      const bx = Math.sin(p * Math.PI * 3 + i * 1.7) * 3.8;
      const by = 4.8 + Math.cos(p * Math.PI * 2 + i) * 3.8;
      if (by > 4.2) {
        pset(bx, by + 2.8, bz, 5);
        if (i % 3 === 0 && p > 0.3 && p < 0.85) pset(bx + 0.6, by + 2.8, bz, 10);
      }
    }

    pset(-6.0, -7.0, 49.4, 5);

    flush();
    return canvas;
  };
})();
return sodamaker_iso;
},
function(){
const stickvacuum_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1222", // 1 outline
    "#4c2480", // 2 purple deep
    "#8444c6", // 3 purple mid
    "#ba7af0", // 4 purple bright
    "#e8c2ff", // 5 purple hi
    "#76829e", // 6 silver wand deep
    "#bac8e2", // 7 silver wand mid
    "#eaf2ff", // 8 silver bright
    "#ffffff", // 9 pure white vortex / glint
    "#7ab8e0", // 10 clear dust bin shade
    "#b8e4fa", // 11 clear dust bin tint
    "#222230", // 12 brush head rubber dark
    "#f4b238", // 13 gold clip accent
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 60;

  function pset(x, y, z, c) {
    const k = 0.85;
    const sx = Math.round(cx + (x - y) * k);
    const sy = Math.round(cy + (x + y) * 0.5 * k - z * k);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        pset(x, y, z1, cEdge && (x <= x0 + 0.6 || y <= y0 + 0.6) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.45) pset(x, y1, z, cLeft);
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) pset(x1, y, z, cRight);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const glide = Math.sin((t / N) * Math.PI * 2) * 3.2;
    const spinAng = (t / N) * Math.PI * 6;
    const topX = -10.5 + glide * 0.35;

    // Wide low-profile motorized brush head gliding along floor (x=glide..glide+16)
    const hx = 4.0 + glide;
    box(hx - 4.0, hx + 13.0, -7.5, 7.5, 0.5, 4.8, 4, 3, 12, 5);
    // Side wheels
    for (const wy of [-8.0, 8.0]) {
      for (let dx = -2.2; dx <= 2.2; dx += 0.45) {
        for (let dz = 0; dz <= 4.6; dz += 0.45) {
          if (dx * dx + (dz - 2.3) ** 2 <= 5.2) pset(hx - 1.5 + dx, wy, dz, Math.hypot(dx, dz - 2.3) < 1.2 ? 7 : 12);
        }
      }
    }
    // Spinning brush bar peek along front nose
    for (let y = -6.0; y <= 6.0; y += 0.5) {
      pset(hx + 13.2, y, 2.0, ((Math.round(y * 2) + t) % 4 < 2) ? 4 : 2);
    }

    // Slanted glossy silver wand tube from motor down to cleaner head
    for (let i = 0; i <= 52; i++) {
      const s = i / 52;
      const wx = topX + (hx + 1.0 - topX) * s;
      const wz = 39.5 + (4.5 - 39.5) * s;
      const isClip = Math.abs(s - 0.14) < 0.035;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const r = isClip ? 2.4 : 1.9;
        pset(wx + Math.cos(ang) * r, Math.sin(ang) * r, wz, isClip ? 13 : (Math.cos(ang) < -0.2 ? 8 : Math.sin(ang) > 0.3 ? 6 : 7));
      }
    }

    // Pistol grip handle + lower battery block
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      box(topX - 10.5 - s * 3.0, topX - 7.5 - s * 3.0, -2.0, 2.0, 31.0 + s * 15.0, 33.5 + s * 15.0, 4, 3, 2);
    }
    box(topX - 15.0, topX - 7.0, -3.5, 3.5, 25.0, 32.5, 4, 3, 2, 5);

    // Purple cyclone motor barrel housing at top
    for (let dx = -7.0; dx <= 7.0; dx += 0.34) {
      const rScale = Math.sqrt(Math.max(0.1, 1 - (dx / 7.5) ** 2));
      for (let a = 0; a < 60; a++) {
        const ang = (a / 60) * Math.PI * 2;
        const dy = Math.cos(ang) * 5.2 * rScale;
        const dz = 45.5 + Math.sin(ang) * 5.2 * rScale;
        pset(topX - 2.0 + dx, dy, dz, Math.sin(ang) > 0.45 ? 5 : Math.sin(ang) > 0 ? 4 : Math.cos(ang) > 0.4 ? 2 : 3);
      }
    }

    // Clear cylindrical cyclone dust bin attached right under motor with swirling white vortex!
    for (let dx = -5.5; dx <= 5.5; dx += 0.34) {
      for (let a = 0; a < 60; a++) {
        const ang = (a / 60) * Math.PI * 2;
        const dy = Math.cos(ang) * 4.5;
        const dz = 37.5 + Math.sin(ang) * 4.5;
        const isFront = dy > -0.5;
        let c = isFront ? 11 : 10;
        if (Math.sin(ang) > 0.55) c = 9;
        else if (Math.sin(ang) < -0.5) c = 10;
        if (isFront && Math.abs(dx) < 4.0) {
          const sw = Math.sin(ang * 2 - spinAng + dx * 0.6);
          if (sw > 0.45) c = 9;
        }
        pset(topX + 2.5 + dx * 0.85, dy, dz - dx * 0.35, c);
      }
    }
    pset(topX - 2.5, -1.5, 49.8, 9);

    flush();
    return canvas;
  };
})();
return stickvacuum_iso;
},
function(){
const windowrobot_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1422", // 1 outline
    "#a4aec6", // 2 white deep shade
    "#d6deee", // 3 white mid
    "#f4f6fc", // 4 white bright
    "#ffffff", // 5 pure white glint
    "#222636", // 6 handle grip / pad dark
    "#444c66", // 7 grip highlight
    "#1858b2", // 8 blue lamp deep
    "#42c2ff", // 9 blue lamp bright
    "#cef8ff", // 10 blue lamp core
    "#90e2ff", // 11 soft blue glow trail
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 44;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    // Smooth vertical gliding motion along an upright glass plane (represented with depth in 2:1 iso)
    const slideZ = Math.sin((t / N) * Math.PI * 2) * 5.2;
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);
    const cz = slideZ;

    // Subtle soft blue trail lines below robot while sliding upward
    if (Math.cos((t / N) * Math.PI * 2) > 0) {
      for (const tx of [-10, 0, 10]) {
        const sx = cx + tx;
        const sy = cy + 16 - cz;
        gset(sx, sy, 11);
        gset(sx, sy + 2, 9);
      }
    }

    // Thick dark microfiber cleaning pad rim under rounded-square chassis
    for (let x = -16; x <= 16; x += 0.45) {
      for (let y = -16; y <= 16; y += 0.45) {
        const corner = Math.abs(x) > 10.5 && Math.abs(y) > 10.5 &&
                       Math.hypot(Math.abs(x) - 10.5, Math.abs(y) - 10.5) > 5.5;
        if (corner) continue;
        pset(x, y, cz + 0.8, 7);
        if (y >= 15.2 || x >= 15.2) {
          for (let z = -1.2; z <= 0.8; z += 0.5) pset(x, y, cz + z, z < -0.2 ? 6 : 7);
        }
      }
    }

    // Slim rounded-square glossy white robot housing (z=0.8..7.2)
    for (let x = -14.8; x <= 14.8; x += 0.45) {
      for (let y = -14.8; y <= 14.8; y += 0.45) {
        const corner = Math.abs(x) > 9.5 && Math.abs(y) > 9.5 &&
                       Math.hypot(Math.abs(x) - 9.5, Math.abs(y) - 9.5) > 5.2;
        if (corner) continue;
        let c = 4;
        if (x > 11.2 || y > 11.2) c = 3;
        else if (x < -12.0 || y < -12.0) c = 5;
        if ((Math.abs(Math.abs(x) - 10.5) < 0.5 && Math.abs(y) < 9.5) || (Math.abs(Math.abs(y) - 10.5) < 0.5 && Math.abs(x) < 9.5)) c = 2;
        pset(x, y, cz + 7.2, c);
        if (y >= 14.0 || corner) {
          for (let z = 0.8; z <= 7.2; z += 0.5) pset(x, y, cz + z, z > 5.8 ? 5 : 3);
        }
        if (x >= 14.0) {
          for (let z = 0.8; z <= 7.2; z += 0.5) pset(x, y, cz + z, 2);
        }
      }
    }

    // Raised dark ergonomic grip handle bar on top face
    for (let x = -7.0; x <= 7.0; x += 0.45) {
      for (let y = -8.5; y <= -4.2; y += 0.45) {
        for (let z = 7.2; z <= 10.8; z += 0.5) {
          if (Math.abs(x) < 4.5 && z < 9.2 && y > -8.0 && y < -4.7) continue;
          pset(x, y, cz + z, z > 10.0 ? 7 : 6);
        }
      }
    }

    // Glowing central blue circular power button!
    const lc = pulse > 0.65 ? 10 : pulse > 0.25 ? 9 : 8;
    for (let dx = -4.2; dx <= 4.2; dx += 0.4) {
      for (let dy = -4.2; dy <= 4.2; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let c = d > 2.9 ? lc : d > 1.8 ? 8 : (pulse > 0.5 ? 10 : 9);
        pset(dx, 3.8 + dy, cz + 7.6, c);
      }
    }
    pset(-0.8, 3.0, cz + 7.8, 5);

    // 4 tiny corner sensor dots
    for (const [sx, sy] of [[-8.5, -8.5], [8.5, -8.5], [-8.5, 8.5], [8.5, 8.5]]) {
      pset(sx, sy, cz + 7.5, 2);
    }
    pset(-12, -12, cz + 7.6, 5);

    flush();
    return canvas;
  };
})();
return windowrobot_iso;
},
function(){
const futoncleaner_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1422", // 1 outline
    "#a4aec6", // 2 white deep
    "#d6deee", // 3 white mid
    "#f4f6fc", // 4 white bright
    "#ffffff", // 5 pure white glint
    "#2c92cc", // 6 sky-blue deep
    "#62caf2", // 7 sky-blue mid
    "#b0ecff", // 8 sky-blue hi
    "#6622ac", // 9 uv purple deep
    "#b256ff", // 10 uv purple bright
    "#e8baff", // 11 uv purple core
    "#7ab8e0", // 12 clear dust box tint
    "#222636", // 13 roller / skirt dark
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 48;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.85;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function gset(sx, sy, c) {
    sx = Math.round(sx); sy = Math.round(sy);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    glow[sy * S + sx] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i];
      data[i] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);
    zbuf.fill(-1e9);

    const glideX = Math.sin((t / N) * Math.PI * 2) * 3.8;
    const uvPulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);

    // Soft glowing purple UV sanitizing light projection on floor beneath base!
    for (let dx = -15; dx <= 15; dx += 0.6) {
      for (let dy = -11; dy <= 14; dy += 0.6) {
        const d = Math.hypot(dx / 15, dy / 12.5);
        if (d > 1.0) continue;
        const dither = ((Math.round(dx * 2) + Math.round(dy * 2)) & 1) === 0;
        if (d > 0.68 && !dither) continue;
        const sx = cx + ((glideX + dx) - dy);
        const sy = cy + ((glideX + dx) + dy) * 0.5 + 4.5;
        let c = uvPulse > 0.55 ? 10 : 9;
        if (d < 0.45 && uvPulse > 0.4) c = 11;
        gset(sx, sy, c);
      }
    }

    // Lower dark suction head skirt (x=-15..16, y=-9..9, z=0..5.2)
    for (let x = -15; x <= 16; x += 0.45) {
      for (let y = -9; y <= 9; y += 0.45) {
        if (Math.hypot((x - 10) / 7, y / 9) > 1.15 && x > 10) continue;
        pset(glideX + x, y, 5.2, 8);
        if (y >= 8.4 || x >= 15.3) {
          for (let z = 0; z <= 5.2; z += 0.5) {
            let c = z > 3.8 ? (x > 9 ? 6 : 7) : 13;
            if (z < 1.8 && x > -9 && x < 9 && y >= 8.4) c = uvPulse > 0.5 ? 11 : 10;
            pset(glideX + x, y, z, c);
          }
        }
      }
    }

    // Sweeping aerodynamic white upper shell hood arching cleanly rightward!
    for (let x = -14.5; x <= 15.5; x += 0.32) {
      const u = (x + 14.5) / 30.0;
      const topZ = 5.2 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 14.5;
      const hwY = 8.4 * Math.sqrt(Math.max(0.18, Math.sin(Math.pow(u, 0.75) * Math.PI)));
      for (let y = -hwY; y <= hwY; y += 0.32) {
        const edgeY = Math.abs(y) / Math.max(1, hwY);
        const dropZ = topZ - edgeY * edgeY * (topZ - 5.2);
        let c = dropZ > topZ - 1.6 ? 5 : dropZ < 8.5 || u > 0.85 ? 2 : 4;
        if (dropZ >= 6.8 && dropZ <= 9.6 && u > 0.12 && u < 0.94) {
          c = dropZ > 8.8 ? 8 : dropZ < 7.4 ? 6 : 7;
        }
        pset(glideX + x, y, dropZ, c);
      }
    }

    // Raised arched ergonomic carry handle loop on top
    for (let i = 0; i <= 26; i++) {
      const p = i / 26;
      const hx = -13.5 + p * 18.0;
      const hz = 14.0 + Math.sin(p * Math.PI) * 8.5;
      for (let dx = -1.2; dx <= 1.2; dx += 0.5) {
        for (let dy = -2.2; dy <= 2.2; dy += 0.5) {
          for (let dz = -1.2; dz <= 1.2; dz += 0.5) {
            pset(glideX + hx + dx, dy, hz + dz, dz > 0.5 ? 5 : dz < -0.5 ? 2 : 4);
          }
        }
      }
    }

    // Translucent cyan round removable dust cup near right front nose!
    for (let dx = -4.2; dx <= 4.2; dx += 0.4) {
      for (let dy = -4.2; dy <= 4.2; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        pset(glideX + 5.8 + dx, dy, 13.8 + Math.sqrt(Math.max(0, 1 - (d / 4.2) ** 2)) * 2.5, d > 3.2 ? 6 : dx < -1 && dy < -1 ? 8 : 12);
      }
    }
    pset(glideX + 4.5, -1.5, 16.5, 5);

    // Small glowing blue power button on handle crest
    for (let dx = -1.5; dx <= 1.5; dx += 0.5) {
      for (let dy = -1.0; dy <= 1.0; dy += 0.5) pset(glideX - 4.5 + dx, dy, 23.8, 7);
    }
    pset(glideX - 4.8, -0.3, 24.1, 5);

    flush();
    return canvas;
  };
})();
return futoncleaner_iso;
}
]);
