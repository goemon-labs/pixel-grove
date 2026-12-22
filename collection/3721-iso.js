window.pixelBatch("3721-iso",[
function(){
const bugle_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#24141c", // 1 outline
    "#884c12", // 2 brass deep
    "#c27e1c", // 3 brass mid
    "#eeb62e", // 4 brass rich gold
    "#ffe062", // 5 brass bright
    "#fffac6", // 6 brass specular
    "#ffffff", // 7 pure white glint
    "#522a10", // 8 bell interior dark
    "#8e1622", // 9 red cord deep
    "#d62a34", // 10 red cord mid
    "#ff726c", // 11 red cord bright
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
  const cx = 40, cy = 40;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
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

    const lift = Math.max(0, Math.sin((t / N) * Math.PI * 2));
    const tilt = 0.14 + lift * 0.16;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    function putR(u, v, w, c) {
      const uu = u * ct - w * st;
      const ww = u * st + w * ct + 5.0;
      pset(uu * 0.92, v * 0.92, ww, c);
    }

    // Coiled brass loop beneath main bugle tube
    for (let s = 0; s < 48; s++) {
      const a = (s / 48) * Math.PI * 2;
      const lu = -3.0 + Math.cos(a) * 10.5;
      const lw = -4.5 + Math.sin(a) * 5.2;
      const isWrap = (Math.abs(lu) < 6.0 && (Math.round(lu + 12) % 3) === 0 && (lw < -7.5 || lw > -1.5));
      for (let b = 0; b < 14; b++) {
        const ba = (b / 14) * Math.PI * 2;
        const rv = Math.cos(ba) * 2.2;
        const rr = Math.sin(ba) * 2.2;
        let c = rr > 0.7 ? 5 : rr < -0.7 ? 2 : 4;
        if (isWrap) c = rr > 0 ? 11 : 10;
        putR(lu + Math.cos(a) * rr * 0.3, rv, lw + Math.sin(a) * rr, c);
      }
    }

    // Mouthpiece cup on left (u=-27..-22)
    for (let u = -27; u <= -22; u += 0.45) {
      const r = u < -24.8 ? 3.2 : 1.9;
      for (let b = 0; b < 16; b++) {
        const ba = (b / 16) * Math.PI * 2;
        putR(u, Math.cos(ba) * r, 2.0 + Math.sin(ba) * r, Math.sin(ba) > 0.4 ? 6 : Math.sin(ba) < -0.4 ? 2 : 4);
      }
    }

    // Main conical brass tube flaring rightward into a wide classic bell!
    for (let u = -22; u <= 25; u += 0.35) {
      let r = 2.4 + ((u + 22) / 47) * 2.0;
      if (u > 6) {
        const k = (u - 6) / 19;
        r = 4.0 + k * k * 10.5;
      }
      for (let b = 0; b < 48; b++) {
        const ba = (b / 48) * Math.PI * 2;
        const sv = Math.cos(ba) * r;
        const sw = Math.sin(ba) * r;
        let c = 4;
        if (sw < -r * 0.35) c = 2;
        else if (sw < -r * 0.1) c = 3;
        else if (sw > r * 0.42) c = 5;
        if (sw > r * 0.65 && u > -12 && u < 20) c = 6;
        if (u > 23) c = sw > 2 ? 6 : sw < -5 ? 3 : 5;
        putR(u, sv, 2.0 + sw, c);
      }
    }

    // Hollow dark bell opening facing right-down (+u=25)
    for (let v = -13; v <= 13; v += 0.5) {
      for (let w = -13; w <= 13; w += 0.5) {
        const d = Math.hypot(v, w) / 12.2;
        if (d <= 0.85) putR(25.2, v, 2.0 + w, d > 0.62 ? 2 : 8);
      }
    }

    // Swinging braided red silk cords + chunky red tassels hanging downward!
    const swing = Math.sin((t / N) * Math.PI * 2 - 0.8) * 3.0;
    for (let k = 0; k < 2; k++) {
      const x0 = -3 + (k === 0 ? -4.5 : 4.5);
      const len = k === 0 ? 11 : 14;
      for (let s = 0; s <= len; s += 0.5) {
        const q = s / len;
        putR(x0 + swing * q, 0.5, -10.0 - s, (Math.round(s) & 1) === 0 ? 10 : 9);
        putR(x0 + swing * q + 0.8, 0.5, -10.0 - s, 9);
      }
      const tx = x0 + swing, tz = -10.0 - len;
      for (let dz = 0; dz >= -4.8; dz -= 0.5) {
        const hw = dz > -1.8 ? 1.2 : 2.3;
        for (let dx = -hw; dx <= hw; dx += 0.5) {
          for (let dy = -1.2; dy <= 1.2; dy += 0.6) {
            putR(tx + dx, 0.5 + dy, tz + dz, dx < 0 && dz > -2.5 ? 11 : dz < -3.0 ? 9 : 10);
          }
        }
      }
    }

    // Sparkle glint on upper bell lip
    const gp = t % 16;
    if (gp < 6) {
      const uu = 24 * ct - 13 * st;
      const ww = 24 * st + 13 * ct + 5.0;
      const gx = cx + uu * 0.92;
      const gy = cy + uu * 0.46 - ww;
      gset(gx, gy, 7);
      if (gp >= 1 && gp <= 4) {
        gset(gx - 2, gy, 6); gset(gx + 2, gy, 6);
        gset(gx, gy - 2, 6); gset(gx, gy + 2, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return bugle_iso;
},
function(){
const didgeridoo_iso = (() => {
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
    "#442416", // 2 bark deep
    "#723e22", // 3 bark mid
    "#9e5c32", // 4 bark bright
    "#ce864e", // 5 bark warm hi
    "#f4f0e4", // 6 ochre white dot
    "#d63e2e", // 7 ochre red dot
    "#f6ca42", // 8 ochre yellow dot
    "#fffff2", // 9 light pulse core
    "#281612", // 10 mouth bore cavity
    "#e8c680", // 11 beeswax rim
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 41;

  function pset(x, y, z, c) {
    const sx = Math.round(cx + (x - y));
    const sy = Math.round(cy + (x + y) * 0.5 - z);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const depth = x + y + z * 0.9;
    const i = sy * S + sx;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function putD(u, v, w, c) {
    const k = 0.85;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.56 + w) * k;
    pset(x, y, z, c);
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

    const pulseU = 26 - (t / N) * 56;
    const lowVib = (t % 2 === 0 ? 1 : -1) * 0.7;

    // Long thick tapered wooden didgeridoo cylinder in 2:1 iso
    for (let u = -29; u <= 29; u += 0.45) {
      const k = (u + 29) / 58;
      const r = 7.8 - k * 3.4 + Math.sin(u * 0.14) * 0.4;
      const vib = k < 0.35 ? lowVib * (1 - k / 0.35) : 0;
      const band = Math.abs((u + 24) % 10);
      const nearPulse = Math.abs(u - pulseU) < 4.5;
      for (let s = 0; s < 68; s++) {
        const a = (s / 68) * Math.PI * 2;
        const v = Math.cos(a) * r + vib;
        const w = Math.sin(a) * r;
        let c = w > r * 0.4 ? 4 : v > r * 0.4 ? 2 : 3;
        if (w > r * 0.7) c = 5;
        if (u > 26.5) c = w > 1.2 ? 6 : v > 2.0 ? 2 : 11;
        else {
          if (band < 1.3 && (s & 1) === 0) c = nearPulse ? 9 : 6;
          else if (band >= 2.8 && band < 4.0) c = nearPulse ? 9 : 7;
          else if (band >= 5.5 && band < 6.8 && (s % 3 === 0)) c = nearPulse ? 9 : 8;
          else if (band >= 8.0 && band < 9.1 && (s & 1) === 0) c = nearPulse ? 9 : 6;
        }
        putD(u, v, w, c);
      }
    }

    // Hollow wide lower bore opening facing bottom-left (u=-29)
    for (let v = -7.8; v <= 7.8; v += 0.45) {
      for (let w = -7.8; w <= 7.8; w += 0.45) {
        const d = Math.hypot(v, w);
        if (d <= 5.2) putD(-29.2, v + lowVib, w, 10);
        else if (d <= 7.8) putD(-29.2, v + lowVib, w, w > 2 ? 5 : 3);
      }
    }
    // Small top mouthpiece hole (u=29)
    for (let v = -4.2; v <= 4.2; v += 0.45) {
      for (let w = -4.2; w <= 4.2; w += 0.45) {
        const d = Math.hypot(v, w);
        if (d <= 2.4) putD(29.2, v, w, 10);
        else if (d <= 4.2) putD(29.2, v, w, 11);
      }
    }

    flush();
    return canvas;
  };
})();
return didgeridoo_iso;
},
function(){
const bandoneon_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c1220", // 1 outline
    "#1a1c2a", // 2 black wood deep
    "#30344a", // 3 black wood mid
    "#525878", // 4 black wood sheen
    "#a47622", // 5 gold trim deep
    "#e8ba38", // 6 gold trim mid
    "#ffe87e", // 7 gold trim bright
    "#7a1622", // 8 red bellows deep
    "#c22a36", // 9 red bellows mid
    "#f45856", // 10 red bellows bright
    "#ffa294", // 11 red bellows hi
    "#e8ecf6", // 12 ivory button
    "#929cb6", // 13 button pressed
    "#fffffc", // 14 pure white glint
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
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

    // Expanding/contracting 3D bandoneon along x axis
    const stretch = Math.sin((t / N) * Math.PI * 2) * 3.8;
    const halfB = 9.0 + stretch;
    const folds = 6;
    const activeBtn = Math.floor((t / N) * 8);

    // Central crimson pleated 3D accordion bellows (-halfB..+halfB, y=-9..9, z=2..20)
    for (let x = -halfB; x <= halfB; x += 0.4) {
      const u = (x + halfB) / Math.max(1, halfB * 2);
      const wave = Math.sin(u * folds * Math.PI * 2);
      const amp = Math.abs(wave) * 1.1;
      const y0 = -8.5 - amp, y1 = 8.5 + amp;
      const z0 = 2.0 - amp, z1 = 20.0 + amp;
      // Top surface
      for (let y = y0; y <= y1; y += 0.45) {
        let c = wave < -0.25 ? 8 : wave > 0.35 ? 11 : 10;
        if (y <= y0 + 1.2 || y >= y1 - 1.2) c = wave > 0 ? 7 : 5;
        pset(x, y, z1, c);
      }
      // Front-left surface (y = y1)
      for (let z = z0; z <= z1; z += 0.45) {
        let c = wave < -0.25 ? 8 : wave > 0.35 ? 10 : 9;
        if (z <= z0 + 1.4 || z >= z1 - 1.4) c = wave > 0 ? 7 : 5;
        pset(x, y1, z, c);
      }
    }

    // Left & right black-and-gold square wooden endboxes
    for (const side of [-1, 1]) {
      const x0 = side === -1 ? -halfB - 9.0 : halfB;
      const x1 = side === -1 ? -halfB : halfB + 9.0;
      const y0 = -10.0, y1 = 10.0, z0 = 0.0, z1 = 22.0;

      // Top face (z=z1)
      for (let x = x0; x <= x1; x += 0.45) {
        for (let y = y0; y <= y1; y += 0.45) {
          const edge = x < x0 + 1.2 || x > x1 - 1.2 || y < y0 + 1.2 || y > y1 - 1.2;
          pset(x, y, z1, edge ? 7 : 4);
        }
      }
      // Front-left face (y=y1)
      for (let x = x0; x <= x1; x += 0.45) {
        for (let z = z0; z <= z1; z += 0.45) {
          const edge = x < x0 + 1.2 || x > x1 - 1.2 || z < z0 + 1.2 || z > z1 - 1.2;
          pset(x, y1, z, edge ? (z > z1 - 2 ? 7 : 6) : 3);
        }
      }
      // Right outer face (x=x1) — carries ivory buttons!
      for (let y = y0; y <= y1; y += 0.45) {
        for (let z = z0; z <= z1; z += 0.45) {
          const edge = y < y0 + 1.2 || y > y1 - 1.2 || z < z0 + 1.2 || z > z1 - 1.2;
          const trim = Math.abs(y) > 7.2 || z < 3.0 || z > 19.0;
          pset(x1, y, z, edge ? 6 : trim ? 5 : 2);
        }
      }
      // Left outer face (x=x0) visible slight edge
      for (let y = y0; y <= y1; y += 0.45) {
        for (let z = z0; z <= z1; z += 0.45) {
          if (side === -1) pset(x0, y, z, 3);
        }
      }

      // Ivory pearl buttons on front-right visible button plate (for side=1 on x1 face, for side=-1 on y1 face as well)
      if (side === 1) {
        let idx = 0;
        for (let r = 0; r < 3; r++) {
          for (let col = 0; col < 3; col++) {
            const by = -5.0 + col * 5.0;
            const bz = 5.5 + r * 5.5;
            const down = (idx % 8) === activeBtn;
            const bx = x1 + (down ? 0.1 : 0.7);
            for (let dy = -1.0; dy <= 1.0; dy += 0.5) {
              for (let dz = -1.0; dz <= 1.0; dz += 0.5) {
                if (dy * dy + dz * dz <= 1.1) pset(bx, by + dy, bz + dz, down ? 13 : (dz > 0 ? 14 : 12));
              }
            }
            idx++;
          }
        }
      } else {
        // Side buttons visible near front edge of left box
        let idx = 0;
        for (let r = 0; r < 3; r++) {
          for (let col = 0; col < 2; col++) {
            const bx = x0 + 2.5 + col * 3.8;
            const bz = 5.5 + r * 5.5;
            const down = ((idx + 4) % 8) === activeBtn;
            const by = y1 + (down ? 0.1 : 0.7);
            for (let dx = -0.9; dx <= 0.9; dx += 0.45) {
              for (let dz = -0.9; dz <= 0.9; dz += 0.45) {
                if (dx * dx + dz * dz <= 1.0) pset(bx + dx, by, bz + dz, down ? 13 : (dz > 0 ? 14 : 12));
              }
            }
            idx++;
          }
        }
      }
    }

    pset(-halfB - 8, -9, 22.3, 14);
    pset(halfB + 1, -9, 22.3, 14);

    flush();
    return canvas;
  };
})();
return bandoneon_iso;
},
function(){
const concertina_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c121e", // 1 outline
    "#522a18", // 2 walnut deep
    "#884a26", // 3 walnut mid
    "#ba703a", // 4 walnut bright
    "#e8a860", // 5 walnut hi
    "#181824", // 6 black bellows deep
    "#30344a", // 7 black bellows mid
    "#565c7a", // 8 black bellows ridge
    "#d8b248", // 9 brass trim
    "#ffe88a", // 10 brass hi
    "#f2eee0", // 11 ivory button
    "#fffffc", // 12 specular white
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 49;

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

  function inHex(y, z, r) {
    const ay = Math.abs(y), az = Math.abs(z);
    if (ay > r || az > r * 0.87) return false;
    return az + ay * 0.58 <= r * 1.15;
  }

  function drawHexSlab(x0, x1, r, isRight) {
    for (let y = -r; y <= r; y += 0.45) {
      for (let z = -r; z <= r; z += 0.45) {
        if (!inHex(y, z, r)) continue;
        const edge = !inHex(y, z, r - 1.4);
        const dist = Math.hypot(y, z) / r;
        let faceC = z > 3 ? 4 : z < -4 ? 2 : 3;
        if (edge) faceC = z > 3 ? 5 : 2;
        else if (dist > 0.65 && dist < 0.78) faceC = z > 0 ? 10 : 9;
        else if (dist < 0.42 && (Math.abs(y) < 1.1 || Math.abs(z) < 1.1 || Math.abs(Math.abs(y) - Math.abs(z)) < 1.1)) faceC = 2;
        if (isRight) pset(x1, y, 12.0 + z, faceC);
        else pset(x0, y, 12.0 + z, faceC);
        if (edge) {
          for (let x = x0; x <= x1; x += 0.45) {
            pset(x, y, 12.0 + z, z > 4 ? 5 : y > 4 ? 4 : 2);
          }
        }
      }
    }
    if (isRight) {
      const btns = [[-5, 4], [0, 7], [5, 4], [-5, -4], [0, -7], [5, -4]];
      for (const [by, bz] of btns) {
        pset(x1 + 0.8, by, 12.0 + bz, 12);
        pset(x1 + 0.8, by + 0.5, 12.0 + bz, 11);
        pset(x1 + 0.8, by, 11.4 + bz, 11);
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

    const stretch = Math.sin((t / N) * Math.PI * 2) * 4.2;
    const halfSpan = 9.5 + stretch;
    const folds = 5;

    // Pleated black hexagonal bellows stretching along x
    for (let x = -halfSpan; x <= halfSpan; x += 0.4) {
      const u = (x + halfSpan) / Math.max(1, halfSpan * 2);
      const wave = Math.sin(u * folds * Math.PI * 2);
      const r = 11.8 + wave * 1.1;
      for (let y = -r; y <= r; y += 0.45) {
        for (let z = -r; z <= r; z += 0.45) {
          if (!inHex(y, z, r)) continue;
          if (inHex(y, z, r - 1.1)) continue;
          let c = wave < -0.25 ? 6 : wave > 0.35 ? (z > 0 ? 8 : 7) : 7;
          if (Math.abs(z) > r * 0.80) c = 9;
          else if (Math.abs(z) < 0.7) c = wave > 0.2 ? 12 : 6;
          pset(x, y, 12.0 + z, c);
        }
      }
    }

    // Two dark walnut hexagonal wooden endplates
    drawHexSlab(-halfSpan - 3.6, -halfSpan, 13.0, false);
    drawHexSlab(halfSpan, halfSpan + 3.6, 13.0, true);

    pset(-halfSpan - 2.0, -5, 24.0, 12);
    pset(halfSpan + 2.0, -5, 24.0, 12);

    flush();
    return canvas;
  };
})();
return concertina_iso;
},
function(){
const timpani_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#682218", // 2 copper deep
    "#a43e22", // 3 copper mid
    "#e06c34", // 4 copper bright
    "#ffb270", // 5 copper gloss hi
    "#fff6e0", // 6 copper pure specular
    "#f4f0e8", // 7 white drumhead
    "#ced0de", // 8 drumhead shade / ripple
    "#9ca2ba", // 9 drumhead dimple
    "#1c1e2c", // 10 black frame deep
    "#383c54", // 11 black frame mid
    "#626886", // 12 frame hi
    "#d6b848", // 13 brass lug
    "#ffea90", // 14 brass lug bright
    "#ffffff", // 15 white spark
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

    const ringR = (t % 12) * 1.45;
    const bounce = t < 3 || (t >= 12 && t < 15) ? -0.9 : 0;
    const gleamShift = Math.sin((t / N) * Math.PI * 2) * 0.35;

    // 3 black iron tripod legs & horizontal lower base ring + pedal
    for (let s = 0; s < 3; s++) {
      const a = (s * Math.PI * 2) / 3 + 0.55;
      const lx = Math.cos(a) * 13.5, ly = Math.sin(a) * 13.5;
      for (let z = 0; z <= 18; z += 0.5) {
        const sc = 0.88 + (z / 18) * 0.12;
        for (let dx = -1.2; dx <= 1.2; dx += 0.6) {
          for (let dy = -1.2; dy <= 1.2; dy += 0.6) {
            pset(lx * sc + dx, ly * sc + dy, z, dx + dy < 0 ? 12 : 10);
          }
        }
      }
    }
    // Lower ring collar
    for (let s = 0; s < 48; s++) {
      const a = (s / 48) * Math.PI * 2;
      for (let z = 2.0; z <= 4.5; z += 0.5) {
        pset(Math.cos(a) * 12.2, Math.sin(a) * 12.2, z, z > 3.8 ? 12 : 10);
      }
    }
    // Foot pedal extending toward front-right (+y/+x)
    for (let x = 2; x <= 10; x += 0.45) {
      for (let y = 7; y <= 14; y += 0.45) {
        pset(x, y, 2.5, y > 13 || x > 9 ? 12 : 11);
        pset(x, y, 1.5, 10);
      }
    }

    // Gleaming 3D red-copper hemispherical kettle bowl (z=8..31)
    const R = 17.5;
    for (let z = 8; z <= 31; z += 0.36) {
      const k = (31 - z) / 23;
      const r = R * Math.sqrt(Math.max(0.05, 1 - k * k * 0.90));
      for (let s = 0; s < 144; s++) {
        const a = (s / 144) * Math.PI * 2;
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r;
        if (dx < -r * 0.35 && dy < -r * 0.35) continue;
        let c = 3;
        const angRel = Math.atan2(dy, dx);
        if (dx > r * 0.45 || k > 0.72) c = 2;
        else if (dy > 0 && dx < r * 0.2 && k < 0.72) c = 4;
        if (Math.abs(angRel - (2.1 + gleamShift)) < 0.28 && k < 0.72 && k > 0.08) c = 5;
        if (Math.abs(angRel - (2.1 + gleamShift)) < 0.12 && k < 0.56 && k > 0.14) c = 6;
        pset(dx, dy, z, c);
      }
    }

    // Thick black counterhoop rim + 6 brass T-handle lugs
    for (let s = 0; s < 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      const rx = Math.cos(a) * (R + 1.0);
      const ry = Math.sin(a) * (R + 1.0);
      for (let z = 28.5; z <= 32.0; z += 0.5) {
        pset(rx, ry, z + bounce, z > 31.2 ? 12 : Math.cos(a) > 0.4 ? 10 : 11);
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = -0.3 + i * 0.65;
      if (Math.sin(a) < -0.5) continue;
      const lx = Math.cos(a) * (R + 1.9);
      const ly = Math.sin(a) * (R + 1.9);
      for (let z = 24.5; z <= 30.8; z += 0.5) {
        pset(lx, ly, z + bounce, z > 29.8 ? 14 : 13);
        pset(lx + 0.5, ly, z + bounce, 13);
      }
      pset(lx - 0.6, ly + 0.6, 31.2 + bounce, 14);
      pset(lx + 0.6, ly - 0.6, 31.2 + bounce, 14);
    }

    // White calfskin circular drumhead rippling from center strike
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dy = -R; dy <= R; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const rn = d / R;
        let c = 7;
        if (rn > 0.87) c = 8;
        else if (bounce < 0 && rn < 0.28) c = 9;
        else if (Math.abs(d - ringR) < 1.5 && ringR < 15.5) c = 9;
        else if (Math.abs(d - (ringR - 2.4)) < 1.1 && ringR < 15.5) c = 8;
        if (dx < -4 && dy < -3 && c === 7) c = 15;
        pset(dx, dy, 32.0 + bounce, c);
      }
    }
    pset(-11, -9, 32.3 + bounce, 15);

    flush();
    return canvas;
  };
})();
return timpani_iso;
},
function(){
const marimba_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1e121c", // 1 outline
    "#4c2416", // 2 rosewood deep
    "#864224", // 3 rosewood mid
    "#ba6636", // 4 rosewood bright
    "#e8a260", // 5 rosewood hi
    "#76829e", // 6 silver pipe shade
    "#bccae4", // 7 silver pipe mid
    "#ffffff", // 8 specular white
    "#222230", // 9 black frame leg
    "#444a64", // 10 black frame hi
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 58;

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
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const activeBar = Math.floor((t / N) * 10);

    // End support legs & caster wheels + lower brace rail
    for (const lx of [-21, 19]) {
      box(lx, lx + 2.5, -9, -6.5, 2, 29, 10, 10, 9);
      box(lx, lx + 2.5, 6.5, 9, 2, 29, 10, 10, 9);
      box(lx - 0.5, lx + 3.0, -9.5, 9.5, 1.5, 4.0, 10, 9, 9);
      box(lx, lx + 2.5, -8.5, -5.5, 0, 2.0, 9, 9, 9);
      box(lx, lx + 2.5, 5.5, 8.5, 0, 2.0, 9, 9, 9);
    }
    box(-19, 19.5, -1.0, 1.0, 9.0, 11.2, 10, 9, 9);

    // Wooden rail frames running along x
    box(-21, 21.5, -9.5, -7.8, 25.5, 28.5, 4, 3, 2);
    box(-21, 21.5, 7.8, 9.5, 25.5, 28.5, 4, 3, 2);

    // Curved row of hanging silver resonator tubes underneath bars (longer left, shorter right)
    for (let i = 0; i < 10; i++) {
      const px = -17.5 + i * 3.85;
      const pipeLen = 22.0 - i * 1.55 + Math.sin(i * 0.5) * 0.9;
      const isLit = i === activeBar;
      for (let z = 26.0 - pipeLen; z <= 26.0; z += 0.5) {
        for (let a = 0; a < 14; a++) {
          const ang = (a / 14) * Math.PI * 2;
          const dx = Math.cos(ang) * 1.15;
          const dy = Math.sin(ang) * 1.15;
          pset(px + dx, dy, z, isLit ? 8 : (dy > 0.3 ? 7 : 6));
        }
      }
    }

    // Back upper tier of rosewood accidental tone bars
    for (let i = 0; i < 9; i++) {
      if (i === 2 || i === 6) continue;
      const bx = -16.8 + i * 3.85;
      const lit = i === activeBar && (t & 1) === 0;
      const dz = lit ? -0.6 : 0;
      box(bx, bx + 2.4, -10.5, -1.2, 29.5 + dz, 31.4 + dz, lit ? 5 : 4, 3, 2);
    }

    // Front main row of 10 rosewood tone bars vibrating sequentially!
    for (let i = 0; i < 10; i++) {
      const bx = -18.8 + i * 3.85;
      const len = 10.5 - i * 0.3;
      const isHit = i === activeBar;
      const dz = isHit ? ((t & 1) === 0 ? -0.8 : 0.7) : 0;
      box(bx, bx + 2.95, 0.2, len, 28.0 + dz, 29.8 + dz, isHit ? 5 : 4, 3, 2);
      pset(bx + 1.2, 2.0, 30.0 + dz, isHit ? 8 : 7);
      pset(bx + 1.2, len - 2.0, 30.0 + dz, 7);
    }

    flush();
    return canvas;
  };
})();
return marimba_iso;
},
function(){
const tubularbells_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1c121e", // 1 outline
    "#1c1e2c", // 2 black frame deep
    "#363a52", // 3 black frame mid
    "#5e6686", // 4 black frame hi
    "#885214", // 5 gold deep
    "#c68822", // 6 gold mid
    "#f2c238", // 7 gold bright
    "#ffec84", // 8 gold lit
    "#fffff4", // 9 pure white spark
    "#bac4d8", // 10 cord / caster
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
  const cx = 40, cy = 62;

  function pset(x, y, z, c) {
    const k = 0.84;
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

    // Tall black metal concert chime frame in 2:1 iso
    // Wide T-feet with tiny casters
    for (const lx of [-21.5, 19.0]) {
      box(lx - 0.5, lx + 3.0, -7.5, 7.5, 1.5, 4.0, 4, 3, 2);
      box(lx + 0.2, lx + 2.3, -6.5, -4.5, 0, 1.8, 10, 2, 2);
      box(lx + 0.2, lx + 2.3, 4.5, 6.5, 0, 1.8, 10, 2, 2);
      // Upright side posts
      box(lx, lx + 2.5, -1.5, 1.5, 4.0, 52.0, 4, 3, 2);
    }
    // Top crossbar beam & lower stabilizer bar
    box(-22.5, 22.5, -2.0, 2.0, 51.0, 54.5, 4, 3, 2);
    box(-20.0, 20.0, -1.4, 1.4, 6.0, 8.5, 3, 2, 2);

    // 8 descending-length golden tubular chime pipes swaying & glittering left-to-right!
    const wavePos = (t / N) * 8;
    for (let i = 0; i < 8; i++) {
      const dist = Math.abs(i - wavePos);
      const wrapDist = Math.min(dist, 8 - dist);
      const isLit = wrapDist < 1.25;
      const swayY = wrapDist < 1.4 ? Math.sin(t * 2.2 - i * 0.9) * 1.4 : 0;
      const px = -16.8 + i * 4.8;
      const pipeLen = 36.0 - i * 2.5;
      const topZ = 47.5;

      // Silver hanging cord
      for (let z = topZ; z <= 51.0; z += 0.5) pset(px, swayY * ((51 - z) / 3.5), z, 10);

      // Distinct golden cylinder pipe (slender radius so gaps show cleanly between all 8 chimes)
      for (let z = topZ - pipeLen; z <= topZ; z += 0.45) {
        const sTilt = ((topZ - z) / pipeLen) * swayY;
        const nearTop = z > topZ - 1.5;
        const nearFlash = isLit && Math.abs(z - (topZ - 9.0)) < 3.0;
        for (let a = 0; a < 14; a++) {
          const ang = (a / 14) * Math.PI * 2;
          const dx = Math.cos(ang) * 0.95;
          const dy = Math.sin(ang) * 0.95;
          let c = dy > 0.25 ? (isLit ? 8 : 7) : dx > 0.25 ? 5 : (isLit ? 7 : 6);
          if (nearTop || nearFlash) c = 9;
          pset(px + dx, sTilt + dy, z, c);
        }
      }

      if (wrapDist < 0.75) {
        const sz = topZ - 6 - (i % 3) * 3;
        const sx = cx + (px - swayY);
        const sy = cy + (px + swayY) * 0.5 - sz;
        gset(sx, sy - 2, 9);
        gset(sx - 2, sy, 8);
        gset(sx + 2, sy, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return tubularbells_iso;
},
function(){
const djembe_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#522a18", // 2 wood deep
    "#884a26", // 3 wood mid
    "#ba703a", // 4 wood bright
    "#e4a662", // 5 wood hi
    "#f4eee0", // 6 white goatskin
    "#cec6b8", // 7 skin shade / ripple
    "#a4988a", // 8 skin dimple
    "#e8e4da", // 9 braided tuning ropes
    "#fffff8", // 10 white glint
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

    const sway = (t >= 1 && t <= 3) ? -0.9 : (t >= 13 && t <= 15) ? 0.9 : 0;
    const hitCenter = t < 5;
    const hitRim = t >= 12 && t < 17;

    // 3D goblet carved wooden djembe body (z=0..43)
    for (let z = 0; z <= 43; z += 0.36) {
      let r = 8.0;
      if (z >= 23) {
        const k = (43 - z) / 20;
        r = 15.8 - k * k * 8.2;
      } else {
        const k = (23 - z) / 23;
        r = 7.6 + k * 4.4;
      }
      const ox = sway * (z / 43);
      for (let s = 0; s < 128; s++) {
        const a = (s / 128) * Math.PI * 2;
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r;
        if (dx < -r * 0.35 && dy < -r * 0.35) continue;
        let c = 3;
        if (dx > r * 0.45) c = 2;
        else if (dy > 0 && dx < r * 0.15) c = 4;
        if (dx < -r * 0.65 && dy > -2) c = 5;
        if (z >= 11 && z <= 17) {
          const zig = Math.abs(((s * 0.5) % 8) - 4);
          if (Math.abs(z - (12 + zig)) <= 0.7) c = dx > 2 ? 2 : 5;
        }
        if (z >= 3 && z <= 6 && (Math.round(s * 0.5) % 4 === 0)) c = 2;
        if (z <= 1.2) c = 2;
        if (z >= 22) {
          const p1 = Math.abs((((s * 0.5) + z * 0.8) % 8) - 0.8);
          const p2 = Math.abs((((s * 0.5) - z * 0.8 + 64) % 8) - 0.8);
          if (p1 < 0.8 || p2 < 0.8) c = dx > r * 0.45 ? 7 : 9;
          if (z >= 22 && z <= 23.6) c = ((s >> 1) & 1) === 0 ? 9 : 7;
        }
        pset(ox + dx, dy, z, c);
      }
    }

    // White goatskin circular drumhead alternating center & rim dimples
    const dzHead = hitCenter && t < 2 ? -0.9 : 0;
    const R = 15.8;
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dy = -R; dy <= R; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const rn = d / R;
        let c = 6;
        if (rn > 0.86) c = 9;
        if (hitCenter) {
          if (rn < 0.34 && t < 3) c = 8;
          else if (rn < 0.60 && t >= 2) c = 7;
        }
        if (hitRim) {
          const dr = Math.hypot(dx - 8.5, dy - 3.5);
          if (dr < 4.5 && t < 15) c = 8;
          else if (dr < 7.0 && t >= 14) c = 7;
        }
        if (dx < -4 && dy < -3 && c === 6) c = 10;
        pset(sway + dx, dy, 43.2 + dzHead, c);
      }
    }

    flush();
    return canvas;
  };
})();
return djembe_iso;
},
function(){
const bongo_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#663018", // 2 wood deep
    "#a45628", // 3 wood mid
    "#d8863e", // 4 wood bright
    "#f8c072", // 5 wood hi
    "#7e8aa8", // 6 silver hoop shade
    "#cedaf0", // 7 silver hoop mid
    "#ffffff", // 8 pure white glint
    "#f6f0e0", // 9 white drumhead
    "#d0c8b8", // 10 skin shade
    "#a4988a", // 11 skin dimple
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 50;

  function pset(x, y, z, c) {
    const k = 1.20;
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

  function drawDrum(bx, by, rTop, h, bounce, ringAge) {
    // Tapered cylindrical wooden shell
    for (let z = 0; z <= h; z += 0.36) {
      const k = 1 - z / h;
      const r = rTop * (1 - k * 0.14);
      for (let s = 0; s < 120; s++) {
        const a = (s / 120) * Math.PI * 2;
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r;
        if (dx < -r * 0.35 && dy < -r * 0.35) continue;
        let c = 3;
        if (dx > r * 0.42 || z < 1.2) c = 2;
        else if (dy > 0 && dx < r * 0.12) c = 4;
        if (dx < -r * 0.62 && z > 3 && z < h - 2) c = 5;
        if ((Math.round(s * 0.5) % 9 === 0) && z < h - 3) c = dx > r * 0.3 ? 2 : 3;
        // Lower silver rim band
        if (z <= 2.4) c = dx > r * 0.3 ? 6 : 7;
        // Upper silver hoop collar
        if (z >= h - 2.6) c = dx > r * 0.35 ? 6 : 7;
        pset(bx + dx, by + dy, z + bounce, c);
      }
    }
    // 4 silver tension lugs
    for (const a of [0.1, 1.0, 2.0, 2.9]) {
      const lx = Math.cos(a) * (rTop + 0.5);
      const ly = Math.sin(a) * (rTop + 0.5);
      for (let z = 4; z <= h - 2; z += 0.5) {
        pset(bx + lx, by + ly, z + bounce, z > h - 3.5 ? 7 : 6);
      }
    }
    // White circular drumhead with rippling bounce!
    for (let dx = -rTop; dx <= rTop; dx += 0.4) {
      for (let dy = -rTop; dy <= rTop; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > rTop) continue;
        const rn = d / rTop;
        let c = 9;
        if (rn > 0.85) c = 10;
        if (ringAge >= 0) {
          const rad = 0.22 + ringAge * 0.16;
          if (ringAge <= 1 && rn < 0.32) c = 11;
          else if (Math.abs(rn - rad) < 0.15 && rn < 0.86) c = 10;
        }
        if (dx < -rTop * 0.3 && dy < -rTop * 0.2 && c === 9) c = 8;
        pset(bx + dx, by + dy, h + bounce, c);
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

    const lAge = t < 5 ? t : (t >= 12 && t < 17 ? t - 12 : -1);
    const rAge = (t >= 6 && t < 11) ? t - 6 : (t >= 18 && t < 23 ? t - 18 : -1);
    const bL = (lAge === 0 || lAge === 1) ? -0.9 : 0;
    const bR = (rAge === 0 || rAge === 1) ? -0.9 : 0;

    // Connecting wooden bridge block between hembra & macho
    for (let x = -2.5; x <= 4.5; x += 0.45) {
      for (let y = -2.5; y <= 2.5; y += 0.45) {
        for (let z = 6.5; z <= 12.5; z += 0.45) {
          pset(x, y, z, z > 11.5 ? 4 : y > 1.8 ? 3 : 2);
        }
      }
    }

    // Larger left hembra & smaller right macho
    drawDrum(-11.5, 0, 11.8, 19.5, bL, lAge);
    drawDrum(11.8, 0, 8.8, 17.5, bR, rAge);

    pset(-17, -6, 19.8 + bL, 8);
    pset(7, -4, 17.8 + bR, 8);

    flush();
    return canvas;
  };
})();
return bongo_iso;
},
function(){
const cajon_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#663a1c", // 2 side wood deep
    "#9a6030", // 3 side wood mid
    "#ce9252", // 4 front tapa mid
    "#f0c27e", // 5 front tapa bright
    "#ffe4ae", // 6 top sheen
    "#1a1416", // 7 soundhole dark cavity
    "#482c1a", // 8 soundhole bevel
    "#fff4c4", // 9 soft warm light inside hole
    "#282630", // 10 rubber feet
    "#a4a8b8", // 11 corner screws
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 59;

  function pset(x, y, z, c) {
    const k = 0.88;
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
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-1e9);

    const thump = (t < 3 || (t >= 12 && t < 14)) ? -1.0 : 0;
    const vib = (t < 5) ? ((t & 1) === 0 ? 1 : -1) : 0;
    const lightPulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    // 4 short rubber feet
    for (const [fx, fy] of [[-12, -12], [9, -12], [-12, 9], [9, 9]]) {
      box(fx, fx + 3.5, fy, fy + 3.5, 0, 2.5, 10, 10, 10);
    }

    const z0 = 2.5 + thump, z1 = 44.5 + thump;
    const x0 = -13.5, x1 = 13.5, y0 = -13.5, y1 = 13.5;

    // Top warm wood face (z=z1)
    for (let x = x0; x <= x1; x += 0.45) {
      for (let y = y0; y <= y1; y += 0.45) {
        let c = 5;
        if (x < x0 + 1.4 || y < y0 + 1.4) c = 6;
        else if (Math.abs(Math.round(x + y) % 8) === 0) c = 4;
        pset(x, y, z1, c);
      }
    }

    // Front-left pale wood-grain striking face (tapa, y=y1)
    for (let x = x0; x <= x1; x += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        let c = 4;
        if (z > z1 - 1.2 || x < x0 + 1.2) c = 6;
        else if (x > x1 - 1.6 || z < z0 + 2.0) c = 3;
        else {
          const grain = Math.sin((x + Math.sin(z * 0.16) * 2.0) * 0.55);
          if (grain > 0.45) c = 5;
          else if (grain < -0.6) c = 3;
        }
        if (vib !== 0 && (x < x0 + 2.2 || x > x1 - 2.2 || z > z1 - 2.2)) c = 6;
        pset(x, y1, z, c);
      }
    }
    // Corner metallic screws on tapa face
    for (const [sx, sz] of [[-11, 42], [11, 42], [0, 42], [-11, 24], [11, 24], [-11, 5], [11, 5]]) {
      pset(sx, y1 + 0.15, sz + thump, 11);
    }

    // Right darker wood side panel (x=x1) with large round soundhole!
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) {
        let c = 3;
        if (y > y1 - 1.4 || z < z0 + 2.0) c = 2;
        else if (Math.round(z) % 7 === 0) c = 2;
        const d = Math.hypot(y / 6.8, (z - (25.5 + thump)) / 7.8);
        if (d <= 1.0) {
          c = 7;
          if (d > 0.78) c = y < 0 ? 8 : 2;
          else if (lightPulse > 0.55 && y < -1.0 && Math.abs(z - (25.5 + thump)) < 3.0) c = 9;
          else if (lightPulse > 0.35 && y < 0 && Math.abs(z - (25.5 + thump)) < 4.5) c = 8;
        }
        pset(x1, y, z, c);
      }
    }

    flush();
    return canvas;
  };
})();
return cajon_iso;
}
]);
