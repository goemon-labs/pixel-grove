window.pixelBatch("2361-iso",[
function(){
const themetoggle_iso = (() => {
  // 明暗テーマ切替（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [18, 22, 42];
  const DAY_BG = [96, 194, 250];
  const DAY_TOP = [148, 224, 255];
  const DAY_SHAD = [48, 134, 214];
  const NIGHT_BG = [24, 34, 72];
  const NIGHT_TOP = [44, 58, 108];
  const NIGHT_SHAD = [12, 18, 42];
  const GOLD = [255, 218, 68];
  const GOLD_DK = [214, 138, 18];
  const GOLD_HI = [255, 252, 200];
  const WHITE = [252, 254, 255];
  const KNOB_MID = [226, 236, 248];
  const KNOB_SHAD = [148, 166, 198];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }
  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }
  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }
  function inCap(u, v, hLen, r) {
    const cu = Math.max(-hLen, Math.min(hLen, u));
    return Math.hypot(u - cu, v) <= r;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 44.5;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v * 0.65) * 1.06);
    const y = Math.round(cy + (u * 0.34 + v * 0.56) * 1.06 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.35 + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mode;
    if (u < 0.14) mode = 0;
    else if (u < 0.44) mode = ease((u - 0.14) / 0.30);
    else if (u < 0.64) mode = 1;
    else if (u < 0.94) mode = 1 - ease((u - 0.64) / 0.30);
    else mode = 0;

    colBuf.fill(0);
    zbuf.fill(-999);

    const hLen = 13.5, rad = 13.0;
    const bgBase = mix(DAY_BG, NIGHT_BG, mode);
    const bgTop = mix(DAY_TOP, NIGHT_TOP, mode);
    const bgShad = mix(DAY_SHAD, NIGHT_SHAD, mode);

    // 1a. Solid side walls of isometric stadium toggle housing
    for (let z = -8.5; z < 0; z += 0.9) {
      for (let v = -rad; v <= rad; v += 0.6) {
        for (let uu = -hLen - rad; uu <= hLen + rad; uu += 0.6) {
          if (!inCap(uu, v, hLen, rad) || inCap(uu, v, hLen, rad - 1.6)) continue;
          const rgb = (uu > hLen * 0.2 || z < -6.2) ? bgShad : mix(bgBase, bgShad, 0.45);
          pset(uu, v, z, rgb);
        }
      }
    }
    // 1b. Guaranteed solid top face at z = 0 (sky + clouds <-> night navy + stars)
    for (let v = -rad; v <= rad; v += 0.52) {
      for (let uu = -hLen - rad; uu <= hLen + rad; uu += 0.52) {
        if (!inCap(uu, v, hLen, rad)) continue;
        let rgb;
        if (!inCap(uu, v, hLen, rad - 2.1)) {
          rgb = v < 0 ? bgTop : bgShad;
        } else {
          rgb = v < -3.8 ? bgShad : (v > 7.2 ? bgTop : bgBase);
          if (mode < 0.55) {
            const ct = Math.min(1, (0.55 - mode) * 2.3);
            if (Math.hypot(uu - 9.5, v - 2.0) < 4.2 ||
                Math.hypot(uu - 14.5, v - 0.5) < 5.0 ||
                Math.hypot(uu - 18.5, v - 3.8) < 3.5) {
              rgb = mix(rgb, WHITE, ct);
            }
          }
          if (mode > 0.45) {
            const st = Math.min(1, (mode - 0.45) * 2.3);
            for (const [su, sv] of [[-16, -3], [-9, 3], [-14, 5], [-6, -4]]) {
              if (Math.hypot(uu - su, v - sv) < 1.3) rgb = mix(rgb, GOLD_HI, st);
            }
          }
        }
        pset(uu, v, 0, rgb);
      }
    }

    // 2a. Side walls of plump raised 3D white sliding puck knob
    const knobU = -12.8 + mode * 25.6;
    const kr = 9.6;
    for (let z = 0.2; z < 5.4; z += 0.9) {
      for (let v = -kr; v <= kr; v += 0.55) {
        for (let uu = -kr; uu <= kr; uu += 0.55) {
          const d = Math.hypot(uu, v);
          if (d > kr || d < kr - 1.6) continue;
          pset(knobU + uu, v, z, (uu > 2.5 || z < 1.6) ? KNOB_SHAD : KNOB_MID);
        }
      }
    }
    // 2b. Solid top face of knob with sun / crescent moon emblem
    for (let v = -kr; v <= kr; v += 0.48) {
      for (let uu = -kr; uu <= kr; uu += 0.48) {
        const d = Math.hypot(uu, v);
        if (d > kr) continue;
        let rgb = (uu < -2 && v < -2) ? WHITE : (uu > 3.8 || v > 3.8 ? KNOB_MID : WHITE);
        if (d > kr - 1.1 && (uu > 0 || v > 0)) rgb = KNOB_SHAD;
        if (mode < 0.5) {
          if (d <= 4.1) {
            rgb = d <= 2.0 ? GOLD_HI : (v > 1.4 ? GOLD_DK : GOLD);
          } else if (d >= 5.2 && d <= 7.0) {
            const ang = Math.atan2(v, uu);
            if (Math.abs(Math.sin(ang * 4)) < 0.30) rgb = GOLD;
          }
        } else {
          const dO = Math.hypot(uu + 0.6, v);
          const dC = Math.hypot(uu - 2.6, v + 1.2);
          if (dO <= 5.3 && dC >= 3.8) {
            rgb = (v > 1.7 || uu > 1.1) ? GOLD_DK : (uu < -2.2 ? GOLD_HI : GOLD);
          }
        }
        pset(knobU + uu, v, 5.5, rgb);
      }
    }

    outBuf.set(colBuf);
    const OUT32 = pack(K_OUT);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) continue;
        if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) outBuf[i] = OUT32;
      }
    }
    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return themetoggle_iso;
},
function(){
const toastnotice_iso = (() => {
  // トースト通知（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c101e", // 1 K outline
    "#121a34", // 2 navy right shaded wall
    "#202c52", // 3 navy top/left mid
    "#3a4c80", // 4 navy top bevel
    "#6880b8", // 5 corner glint
    "#168648", // 6 accent green dark
    "#3ed676", // 7 accent green bright
    "#10562e", // 8 badge dark wall
    "#20ae54", // 9 badge mid green
    "#62ee8a", // 10 badge bright green
    "#d6ffe0", // 11 badge white-green flash
    "#9ab0d2", // 12 bar lower/wall
    "#e4eefc", // 13 bar mid
    "#ffffff", // 14 pure white
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 48.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.72));
    const y = Math.round(cy + (u * 0.36 + v * 0.50) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.4 + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }
  function inRR(u, v, u0, v0, u1, v1, r) {
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cv = Math.max(v0 + r, Math.min(v1 - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }
  function easeOutBack(u) {
    const c1 = 1.7, c3 = c1 + 1;
    const x = Math.max(0, Math.min(1, u));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function ease(u) {
    const x = Math.max(0, Math.min(1, u));
    return x * x * (3 - 2 * x);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.42) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    let rise = 1, flash = 0;
    if (uA < 0.24) rise = easeOutBack(uA / 0.24);
    else if (uA < 0.62) {
      rise = 1;
      if (uA >= 0.28 && uA <= 0.56) flash = Math.sin(((uA - 0.28) / 0.28) * Math.PI);
    } else if (uA < 0.86) rise = 1 - ease((uA - 0.62) / 0.24);
    else rise = 0;

    const liftZ = rise * 12.0;

    // 1. Thick deep-navy isometric toast card floating in +z
    for (let z = -6.5; z <= 0; z += 0.5) {
      const top = z >= -0.4;
      for (let v = -11.5; v <= 11.5; v += 0.4) {
        for (let u = -21; u <= 21; u += 0.4) {
          if (!inRR(u, v, -21, -11.5, 21, 11.5, 3.2)) continue;
          let c = 3;
          if (!top) {
            if (u < -17.5) c = z > -2.5 ? 7 : 6; // emerald accent strip on left edge
            else c = (u > 17 || z < -4.5) ? 2 : 3;
          } else {
            if (!inRR(u, v, -20, -10.5, 20, 10.5, 2.5)) {
              c = (u + v < 0) ? 5 : 4;
            } else if (u < -17.2 && v > -8.5 && v < 8.5) {
              c = v < 0 ? 7 : 6;
            } else c = 3;
          }
          pset(u, v, liftZ + z, c);
        }
      }
    }

    // 2. Raised 3D green circular check medallion
    const bu = -9.5, bv = 0, br = 6.2;
    for (let z = 0; z <= 2.6; z += 0.5) {
      const top = z >= 2.1;
      for (let dv = -br; dv <= br; dv += 0.4) {
        for (let du = -br; du <= br; du += 0.4) {
          const d = Math.hypot(du, dv);
          if (d > br) continue;
          let c = 9;
          if (!top) c = 8;
          else if (flash > 0.55 && d < br - 1.2) c = 11;
          else if (d > br - 1.1) c = du + dv < 0 ? (flash > 0.3 ? 11 : 10) : 8;
          else if (du < -1 && dv < -1) c = 10;
          pset(bu + du, bv + dv, liftZ + z, c);
        }
      }
    }
    // Crisp white checkmark on top of medallion
    const ck = [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2]];
    for (const [ku, kv] of ck) {
      pset(bu + ku, bv + kv, liftZ + 3.0, 14);
      pset(bu + ku, bv + kv + 0.8, liftZ + 3.0, 14);
    }

    // 3. Two raised white pill bars on right (no text)
    for (const [u1, v0, v1] of [[15.5, -5.0, -1.6], [10.0, 1.8, 5.2]]) {
      for (let z = 0; z <= 1.6; z += 0.5) {
        const top = z >= 1.1;
        for (let v = v0; v <= v1; v += 0.4) {
          for (let u = 0.5; u <= u1; u += 0.4) {
            if (!inRR(u, v, 0.5, v0, u1, v1, 1.0)) continue;
            pset(u, v, liftZ + z, top ? (v < v0 + 1.0 ? 14 : 13) : 12);
          }
        }
      }
    }

    // Small crisp sparkle star peeking above check badge during flash
    if (flash > 0.35) {
      const su = -6, sv = -12, sz = liftZ + 5.5;
      pset(su, sv, sz, 14);
      pset(su - 1.5, sv, sz, 11); pset(su + 1.5, sv, sz, 11);
      pset(su, sv, sz + 1.8, 11); pset(su, sv, sz - 1.8, 11);
    }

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
return toastnotice_iso;
},
function(){
const spinnerdots_iso = (() => {
  // ドット読み込み（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#101a36", // 1 K dark outline
    "#12388a", // 2 blue shadow
    "#2072e0", // 3 blue mid
    "#4caefc", // 4 blue bright
    "#9ce2ff", // 5 aqua peak
    "#ffffff", // 6 pure white glint
    "#8ea2c6", // 7 shadow rim
    "#687ea6", // 8 shadow core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5, cy = 47.0;

  // 3 glossy 3D isometric spheres aligned along diagonal, NO outer frame!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const spots = [
      [-21, -7],
      [0, 0],
      [21, 7],
    ];
    const rad = 8.4;

    // Ground shadows first (so rising spheres never overwrite shadows badly)
    for (let i = 0; i < 3; i++) {
      let ph = (t / N) - i * 0.20;
      ph = ((ph % 1) + 1) % 1;
      const jump = ph < 0.46 ? Math.sin((ph / 0.46) * Math.PI) : 0;
      const sx = cx + spots[i][0];
      const sy = cy + spots[i][1] + 9.0;
      const rx = (rad + 0.6) * (0.95 - jump * 0.35);
      const ry = rx * 0.44;
      for (let y = Math.floor(sy - ry - 1); y <= Math.ceil(sy + ry + 1); y++) {
        for (let x = Math.floor(sx - rx - 1); x <= Math.ceil(sx + rx + 1); x++) {
          const nd = Math.hypot((x - sx) / rx, (y - sy) / ry);
          if (nd <= 1.0 && x >= 2 && x < S - 2 && y >= 2 && y < S - 2) {
            grid[y * S + x] = nd < 0.62 ? 8 : 7;
          }
        }
      }
    }

    // 3 plump glossy spheres bouncing sequentially left -> center -> right
    for (let i = 0; i < 3; i++) {
      let ph = (t / N) - i * 0.20;
      ph = ((ph % 1) + 1) % 1;
      let jump = 0, squash = 0;
      if (ph < 0.46) jump = Math.sin((ph / 0.46) * Math.PI);
      else if (ph < 0.56) squash = Math.sin(((ph - 0.46) / 0.10) * Math.PI) * 0.14;

      const ox = cx + spots[i][0];
      const oy = cy + spots[i][1] - jump * 20.0;
      const rx = rad * (1 + squash);
      const ry = rad * (1 - squash);
      const bright = jump > 0.4;
      const peak = jump > 0.76;

      for (let dy = -Math.ceil(ry + 1); dy <= Math.ceil(ry + 1); dy++) {
        for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = Math.hypot(nx, ny);
          if (d > 1.0) continue;
          const px = Math.round(ox + dx), py = Math.round(oy + dy);
          if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
          let c = bright ? 4 : 3;
          if (peak && d < 0.76) c = 5;
          if (d > 0.74 && (nx > 0.35 || ny > 0.35)) c = bright ? 3 : 2;
          else if (ny > 0.58) c = bright ? 3 : 2;
          else if (nx < -0.15 && ny < -0.15) c = peak ? 6 : 5;
          if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) c = 6;
          grid[py * S + px] = c;
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const n = grid[i - 1], s = grid[i + 1], u = grid[i - S], d = grid[i + S];
        if ((n && n < 7) || (s && s < 7) || (u && u < 7) || (d && d < 7)) out[i] = 1;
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
return spinnerdots_iso;
},
function(){
const spinnerorbit_iso = (() => {
  // 軌道スピナー（iso） 12fps・48コマ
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
    "#0c1020", // 1 K dark outline
    "#162244", // 2 navy shadow
    "#283e72", // 3 navy mid
    "#5270ae", // 4 navy top bevel
    "#125694", // 5 cyan deep
    "#2a9ee0", // 6 cyan mid
    "#80daff", // 7 cyan bright
    "#c2f0ff", // 8 glow halo
    "#ffffff", // 9 white orb core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.0;

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return d;
  }

  function pset(x, y, depth, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  function drawRing3D(R, tubeR, tiltX, tiltY, orbAng, dir, isInner) {
    const steps = 110;
    const baseD = isInner ? 5 : 2;
    const baseM = isInner ? 6 : 3;
    const baseH = isInner ? 7 : 4;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const rx = Math.cos(a) * R;
      const ry = Math.sin(a) * R;
      // Rotate ring in 3D for authentic crossed orbital iso tilt
      const px = rx * Math.cos(tiltY) - ry * Math.sin(tiltY) * 0.15;
      const py = ry * Math.cos(tiltX) + rx * Math.sin(tiltY) * 0.32;
      const pz = ry * Math.sin(tiltX) + rx * Math.sin(tiltY) * 0.55;

      const trail = dir > 0 ? angDiff(orbAng, a) : angDiff(a, orbAng);
      let cTop = baseH, cMid = baseM, cBot = baseD;
      if (trail >= 0 && trail < 1.2) {
        cTop = trail < 0.32 ? 9 : 8;
        cMid = trail < 0.45 ? 8 : 7;
        cBot = trail < 0.6 ? 7 : 6;
      }
      for (let dz = -tubeR; dz <= tubeR; dz += 0.55) {
        for (let dr = -tubeR; dr <= tubeR; dr += 0.55) {
          if (dr * dr + dz * dz > tubeR * tubeR) continue;
          const col = dz < -0.7 ? cTop : (dz > 0.7 ? cBot : cMid);
          pset(cx + px + dr * 0.6, cy + py + dz, pz + dr * 0.2 - dz * 0.3, col);
        }
      }
    }
    // Luminous white orbiting sphere
    const ox = Math.cos(orbAng) * R;
    const oy = Math.sin(orbAng) * R;
    const sx = cx + ox * Math.cos(tiltY) - oy * Math.sin(tiltY) * 0.15;
    const sy = cy + oy * Math.cos(tiltX) + ox * Math.sin(tiltY) * 0.32;
    const sz = oy * Math.sin(tiltX) + ox * Math.sin(tiltY) * 0.55;
    const oR = isInner ? 4.4 : 5.0;
    for (let dy = -oR; dy <= oR; dy += 0.45) {
      for (let dx = -oR; dx <= oR; dx += 0.45) {
        const d = Math.hypot(dx, dy);
        if (d <= oR) pset(sx + dx, sy + dy, sz + 6 + (oR - d), d <= oR - 1.5 ? 9 : 8);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);
    zbuf.fill(-999);

    const aOut = -Math.PI * 0.35 + ph;
    const aIn = Math.PI * 0.75 - ph;

    // 1. Center floating glowing anchor jewel
    for (let dy = -3.8; dy <= 3.8; dy += 0.45) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.45) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.8) pset(cx + dx, cy + dy, 0, d <= 1.5 ? 8 : (dx < 0 && dy < 0 ? 7 : 3));
      }
    }

    // 2. Two concentric counter-tilted 3D orbital rings
    drawRing3D(27.5, 2.2, 0.92, -0.30, aOut, 1, false);
    drawRing3D(17.5, 2.0, 0.85, 0.45, aIn, -1, true);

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
return spinnerorbit_iso;
},
function(){
const spinnerbars_iso = (() => {
  // バー読み込み（iso） 12fps・36コマ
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
    "#0e1834", // 1 K dark outline
    "#124886", // 2 bar right shaded wall
    "#208ad6", // 3 bar left mid wall
    "#4cc6f8", // 4 bar bright aqua top/lit
    "#aceeff", // 5 bar gleam
    "#ffffff", // 6 pure white peak flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.28 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.4 + v + z * 0.05;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }
  function inRR(a, b, r, hw) {
    const ca = Math.max(-hw + r, Math.min(hw - r, a));
    const cb = Math.max(-hw + r, Math.min(hw - r, b));
    return (a - ca) * (a - ca) + (b - cb) * (b - cb) <= r * r;
  }

  // 5 extruded 3D isometric vertical rounded pillars waving left -> right (~80% occ, NO frame!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-999);

    for (let i = 0; i < 5; i++) {
      let ph = (t / N) - i * 0.14;
      ph = ((ph % 1) + 1) % 1;
      const wave = Math.pow(0.5 + 0.5 * Math.cos(ph * TAU), 1.7);
      const hh = 7.5 + wave * 13.5;
      const cu = -20.0 + i * 10.0;
      const hw = 3.2;

      for (let z = -hh; z <= hh; z += 0.6) {
        const isTop = z >= hh - 0.6;
        for (let dv = -hw; dv <= hw; dv += 0.45) {
          for (let du = -hw; du <= hw; du += 0.45) {
            if (!inRR(du, dv, 1.0, hw)) continue;
            if (!isTop && Math.abs(du) < hw - 1.1 && Math.abs(dv) < hw - 1.1) continue;
            let c;
            if (isTop) c = wave > 0.5 ? 6 : 5;
            else if (du > hw - 1.2) c = wave > 0.65 ? 3 : 2;
            else if (dv < -hw + 1.1 || du < -hw + 1.0) c = wave > 0.62 ? 6 : 5;
            else if (z < -hh + 2.0) c = 2;
            else c = wave > 0.72 ? 5 : (wave > 0.42 ? 4 : 3);
            pset(cu + du, dv, z, c);
          }
        }
      }
    }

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
return spinnerbars_iso;
},
function(){
const spinnerpulse_iso = (() => {
  // パルス待機（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [14, 24, 52];
  const CORE_LO = [18, 56, 138];
  const CORE_MID = [36, 126, 232];
  const CORE_HI = [122, 206, 255];
  const WHITE = [255, 255, 255];

  const RING_BRIGHT = [56, 184, 248];
  const RING_MID = [96, 198, 244];
  const RING_FADE = [176, 212, 238];
  const RING_RIM_STRONG = [24, 72, 148];
  const RING_RIM_SOFT = [108, 152, 206];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }
  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }

  // Isometric flat expanding ripple rings encircling a pulsing glossy 3D blue core sphere
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cx = 39.5, cy = 44.5;
    const rings = [(t / N + 0.16) % 1, (t / N + 0.66) % 1];
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * TAU * 2);
    const coreR = 11.2 + pulse * 1.6;
    const coreY = 39.0 - pulse * 1.6;

    data.fill(0);

    // 1. Expanding 2:1 isometric elliptical aqua ripple rings on ground plane
    for (let y = 18; y <= 68; y++) {
      for (let x = 4; x <= 75; x++) {
        const dx = x - cx;
        const dy = (y - cy) * 1.85;
        const d = Math.hypot(dx, dy);
        let rgb = null;

        for (const p of rings) {
          const r = 13.0 + p * 19.5;
          const halfT = 2.9 - p * 1.2;
          if (Math.abs(d - r) <= halfT + 1.0) {
            const fillCol = mix(RING_BRIGHT, RING_FADE, p * 0.85);
            const rimCol = mix(RING_RIM_STRONG, RING_RIM_SOFT, p * 0.78);
            const isRim = Math.abs(d - r) > halfT;
            const c = isRim ? rimCol : (d < r - 0.3 && p < 0.4 ? mix(fillCol, WHITE, 0.42) : mix(fillCol, RING_MID, p * 0.5));
            rgb = rgb === null ? c : mix(rgb, c, 0.65);
          }
        }
        if (rgb !== null) data[y * S + x] = pack(rgb);
      }
    }

    // 2. Plump glossy 3D blue sphere core floating cleanly above the ripples
    for (let y = Math.floor(coreY - coreR - 2); y <= Math.ceil(coreY + coreR + 2); y++) {
      for (let x = Math.floor(cx - coreR - 2); x <= Math.ceil(cx + coreR + 2); x++) {
        const dx = x - cx, dy = y - coreY;
        const d = Math.hypot(dx, dy);
        if (d > coreR + 1.1) continue;
        let rgb;
        if (d > coreR) {
          rgb = K_OUT;
        } else {
          const nx = dx / coreR, ny = dy / coreR;
          if (d > coreR - 1.7 && (nx > 0.35 || ny > 0.35)) rgb = CORE_LO;
          else if (ny > 0.52) rgb = CORE_LO;
          else if (nx < -0.18 && ny < -0.18) rgb = CORE_HI;
          else rgb = CORE_MID;
          if (Math.hypot(nx + 0.36, ny + 0.36) < 0.25) rgb = WHITE;
        }
        data[y * S + x] = pack(rgb);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinnerpulse_iso;
},
function(){
const skeletonui_iso = (() => {
  // 骨格プレビュー（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [46, 58, 86];
  const CARD_RIGHT = [152, 168, 194];
  const CARD_LEFT = [184, 198, 220];
  const CARD_MID = [232, 238, 248];
  const CARD_HI = [248, 251, 255];

  const SK_RIGHT = [118, 134, 162];
  const SK_LEFT = [152, 166, 190];
  const SK_MID = [186, 198, 218];
  const SK_HI = [212, 222, 238];

  const SHIM_A = [236, 244, 255];
  const SHIM_B = [255, 255, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }
  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }
  function inRR(u, v, u0, v0, u1, v1, r) {
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cv = Math.max(v0 + r, Math.min(v1 - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 40.5;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v * 0.72));
    const y = Math.round(cy + (u * 0.36 + v * 0.50) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.4 + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  // Thick pale-slate 3D isometric placeholder card + raised square & 2 bars + diagonal white sheen!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const diagPos = -24 + ((t / N) + 0.35) % 1 * 56;
    colBuf.fill(0);
    zbuf.fill(-999);

    function applyShimmer(rgb, u, v, onShape) {
      const d = Math.abs((u - v * 0.65) - diagPos);
      if (d < 2.6) return SHIM_B;
      if (d < 5.6) return mix(rgb, onShape ? SHIM_B : SHIM_A, (5.6 - d) / 3.0 * 0.80);
      return rgb;
    }

    // 1. Thick extruded base card (u=-20..20, v=-11.5..11.5, z=-6..0)
    for (let z = -6.0; z <= 0; z += 0.5) {
      const top = z >= -0.4;
      for (let v = -11.5; v <= 11.5; v += 0.4) {
        for (let u = -20; u <= 20; u += 0.4) {
          if (!inRR(u, v, -20, -11.5, 20, 11.5, 3.2)) continue;
          let rgb;
          if (!top) rgb = (u > 16.5 || z < -4.5) ? CARD_RIGHT : CARD_LEFT;
          else {
            rgb = inRR(u, v, -18.8, -10.3, 18.8, 10.3, 2.4) ? CARD_MID : (u + v < 0 ? CARD_HI : CARD_LEFT);
            rgb = applyShimmer(rgb, u, v, false);
          }
          pset(u, v, z, rgb);
        }
      }
    }

    // 2. Raised rounded square placeholder block on left + 2 pill bars on right
    const shapes = [
      [-15.5, -6.5, -2.5, 6.5, 2.2],  // square
      [1.0, -5.8, 16.5, -1.0, 1.8],   // long top bar
      [1.0, 1.4, 11.5, 6.2, 1.8],     // shorter bottom bar
    ];
    for (const [u0, v0, u1, v1, r] of shapes) {
      for (let z = 0; z <= 2.4; z += 0.5) {
        const top = z >= 1.9;
        for (let v = v0; v <= v1; v += 0.4) {
          for (let u = u0; u <= u1; u += 0.4) {
            if (!inRR(u, v, u0, v0, u1, v1, r)) continue;
            let rgb;
            if (!top) rgb = u > u1 - 1.2 ? SK_RIGHT : SK_LEFT;
            else {
              rgb = (u < u0 + 1.1 || v < v0 + 1.1) ? SK_HI : SK_MID;
              rgb = applyShimmer(rgb, u, v, true);
            }
            pset(u, v, z, rgb);
          }
        }
      }
    }

    outBuf.set(colBuf);
    const OUT32 = pack(K_OUT);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) continue;
        if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) outBuf[i] = OUT32;
      }
    }
    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skeletonui_iso;
},
function(){
const commandpalette_iso = (() => {
  // コマンド検索窓（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c101e", // 1 K dark outline
    "#121a34", // 2 navy right shaded wall
    "#202c52", // 3 navy body
    "#3a4c80", // 4 navy bevel hi
    "#6882bc", // 5 corner glint
    "#0c1224", // 6 search well dark
    "#16203e", // 7 search well fill
    "#1860b2", // 8 lens shadow
    "#44bafa", // 9 lens aqua
    "#bcf0ff", // 10 lens spec
    "#ffffff", // 11 white flash
    "#526692", // 12 bar dim
    "#9cb0d6", // 13 bar normal
    "#1c4ea8", // 14 active band dark
    "#2c80e8", // 15 active bar blue
    "#76ceff", // 16 active bar bright
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 40.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }
  function inRR(u, v, u0, v0, u1, v1, r) {
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cv = Math.max(v0 + r, Math.min(v1 - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-999);

    let glassFlash = false, activeRow = -1;
    if (t < 10) { glassFlash = t < 7; activeRow = 0; }
    else if (t < 22) activeRow = 1;
    else if (t < 34) activeRow = 2;

    // 1. Thick deep-navy isometric command panel (u=-17..17, v=-16..16, z=-7..0)
    for (let z = -7.0; z <= 0; z += 0.5) {
      const top = z >= -0.4;
      for (let v = -16; v <= 16; v += 0.4) {
        for (let u = -17; u <= 17; u += 0.4) {
          if (!inRR(u, v, -17, -16, 17, 16, 3.0)) continue;
          let c = 3;
          if (!top) c = (u > 13.5 || z < -5.2) ? 2 : 3;
          else {
            if (!inRR(u, v, -15.8, -14.8, 15.8, 14.8, 2.2)) c = u + v < 0 ? 5 : 4;
            else if (inRR(u, v, -13.5, -13.0, 13.5, -5.0, 1.5)) {
              c = (v < -11.8 || u < -12.2) ? 6 : 7;
              // Blank search bar hint inside well
              if (u >= -1.5 && u <= 10.0 && v >= -10.0 && v <= -8.0) c = v < -9.2 ? 13 : 12;
            } else if (v > -3.6 && v < -2.6 && u > -15 && u < 15) {
              c = 1; // crisp divider line
            }
          }
          pset(u, v, z, c);
        }
      }
    }

    // 2. Raised cyan magnifying glass inside top search bar
    const mu = -7.5, mv = -9.2;
    for (let z = 0; z <= 1.8; z += 0.5) {
      for (let dv = -3.4; dv <= 3.4; dv += 0.4) {
        for (let du = -3.4; du <= 3.4; du += 0.4) {
          const d = Math.hypot(du, dv);
          if (d <= 3.2 && d >= 1.5) {
            pset(mu + du, mv + dv, z, glassFlash ? 11 : (du + dv < -0.5 ? 10 : (du > 1 ? 8 : 9)));
          } else if (d < 1.5 && glassFlash) {
            pset(mu + du, mv + dv, z, 10);
          }
        }
      }
      for (let k = 2.0; k <= 4.4; k += 0.45) {
        pset(mu + k * 0.72, mv + k * 0.72, z, glassFlash ? 10 : 9);
      }
    }

    // 3. Three raised horizontal command bars highlighting sequentially top -> bottom
    const rowVs = [-0.5, 5.2, 10.9];
    const rowLens = [20.5, 16.5, 12.5];
    for (let r = 0; r < 3; r++) {
      const rv = rowVs[r];
      const act = r === activeRow;
      if (act) {
        for (let v = rv - 1.9; v <= rv + 1.9; v += 0.4) {
          for (let u = -13.2; u <= 13.2; u += 0.4) {
            if (inRR(u, v, -13.2, rv - 1.9, 13.2, rv + 1.9, 1.0)) {
              pset(u, v, 0.4, v < rv - 1.0 ? 15 : 14);
            }
          }
        }
      }
      const u1 = -10.5 + rowLens[r];
      const h = act ? 2.2 : 1.3;
      for (let z = 0.5; z <= h; z += 0.5) {
        const top = z >= h - 0.4;
        for (let v = rv - 1.0; v <= rv + 1.0; v += 0.4) {
          for (let u = -10.5; u <= u1; u += 0.4) {
            let c;
            if (act) c = top ? (v < rv ? 11 : 16) : 15;
            else c = top ? 13 : 12;
            pset(u, v, z, c);
          }
        }
      }
    }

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
return commandpalette_iso;
},
function(){
const breadcrumb_iso = (() => {
  // パンくず階層（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162e", // 1 K dark outline
    "#123480", // 2 box right shaded wall
    "#206cd6", // 3 box left mid wall
    "#4caafa", // 4 box top bright
    "#a4e4ff", // 5 box lit glow rim
    "#ffffff", // 6 pure white flash
    "#2a3e68", // 7 chevron shadow
    "#7698ce", // 8 chevron mid
    "#cee8ff", // 9 chevron highlight
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 43.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.55));
    const y = Math.round(cy + (u * 0.34 + v * 0.58) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.4 + v + z * 0.9;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }
  function inRR(u, v, hw, hh, r) {
    const cu = Math.max(-hw + r, Math.min(hw - r, u));
    const cv = Math.max(-hh + r, Math.min(hh - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }
  function pulse(u, c, w) {
    let d = Math.abs(u - c);
    d = Math.min(d, 1 - d);
    return d >= w ? 0 : 0.5 * (1 + Math.cos((d / w) * Math.PI));
  }

  function drawBox(cu, lit) {
    const hw = 6.2, hh = 9.0, lift = lit * 4.5;
    for (let z = -3.2; z <= 3.2; z += 0.5) {
      const top = z >= 2.7;
      for (let v = -hh; v <= hh; v += 0.4) {
        for (let u = -hw; u <= hw; u += 0.4) {
          if (!inRR(u, v, hw, hh, 1.8)) continue;
          let c = lit > 0.3 ? 4 : 3;
          if (!top) c = u > hw - 1.5 ? 2 : (z < -1.8 ? 2 : 3);
          else {
            if (lit > 0.7) c = 5;
            if (!inRR(u, v, hw - 1.1, hh - 1.1, 1.1)) c = u + v < 0 ? (lit > 0.3 ? 6 : 5) : 3;
            else if (u < -2 && v < -3.5 && v > -6.5) c = 6;
          }
          pset(cu + u, v, z + lift, c);
        }
      }
    }
  }

  function drawChevron(cu, lit) {
    for (let s = -4.5; s <= 4.5; s += 0.4) {
      const du = 2.6 - Math.abs(s) * 0.72;
      for (let z = -1.8; z <= 2.4; z += 0.5) {
        const top = z >= 1.9;
        for (let w = -1.3; w <= 1.3; w += 0.45) {
          const c = lit > 0.4 ? 6 : (top ? 9 : (z < -0.5 ? 7 : 8));
          pset(cu + du + w, s * 1.15, z + lit * 2.5, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.72) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    const allGlow = pulse(uA, 0.74, 0.16);
    drawBox(-20.0, Math.max(pulse(uA, 0.14, 0.12), allGlow));
    drawChevron(-10.0, Math.max(pulse(uA, 0.28, 0.10), allGlow));
    drawBox(0.0, Math.max(pulse(uA, 0.42, 0.12), allGlow));
    drawChevron(10.0, Math.max(pulse(uA, 0.54, 0.10), allGlow));
    drawBox(20.0, Math.max(pulse(uA, 0.64, 0.12), allGlow));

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
return breadcrumb_iso;
},
function(){
const tabgroup_iso = (() => {
  // タブ見出し群（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10162a", // 1 K dark outline
    "#445680", // 2 inactive tab right/shadow
    "#768ab2", // 3 inactive tab mid
    "#a4b8da", // 4 inactive tab top hi
    "#c0e4ff", // 5 active tab right shadow
    "#e4f4ff", // 6 active tab mid face
    "#ffffff", // 7 active tab bright white
    "#2a3a62", // 8 bottom rail dark
    "#1860ce", // 9 underline dark
    "#36a2fa", // 10 underline mid blue
    "#a6e8ff", // 11 underline top glint
    "#526690", // 12 dim inner stripe
    "#2e7ada", // 13 active inner stripe
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 48.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.65));
    const y = Math.round(cy + (u * 0.34 + v * 0.45) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.25 + v + z * 0.15;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }
  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }
  function inRoundTop(u, z, u0, u1, zTop, r) {
    if (z > zTop || u < u0 || u > u1) return false;
    const cu = Math.max(u0 + r, Math.min(u1 - r, u));
    const cz = Math.min(zTop - r, z);
    return (u - cu) * (u - cu) + (z - cz) * (z - cz) <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = t / N;
    grid.fill(0);
    zbuf.fill(-999);

    let pos = 0;
    if (uA < 0.18) pos = 0;
    else if (uA < 0.34) pos = ease((uA - 0.18) / 0.16);
    else if (uA < 0.52) pos = 1;
    else if (uA < 0.68) pos = 1 + ease((uA - 0.52) / 0.16);
    else if (uA < 0.84) pos = 2;
    else pos = 2 * (1 - ease((uA - 0.84) / 0.16));

    // 1. Three standing thick isometric rounded-top folder tabs
    const tabUs = [-21.5, -5.5, 10.5];
    const tabW = 13.5;
    for (let i = 0; i < 3; i++) {
      const dist = Math.abs(pos - i);
      const act = Math.max(0, 1 - dist * 1.4);
      const zTop = 16.0 + act * 7.5;
      const u0 = tabUs[i], u1 = u0 + tabW;
      const v0 = -4.5, v1 = act > 0.4 ? 1.5 : 0.2;

      for (let v = v0; v <= v1; v += 0.45) {
        const front = v >= v1 - 0.5;
        for (let z = 0; z <= zTop; z += 0.5) {
          for (let u = u0; u <= u1; u += 0.4) {
            if (!inRoundTop(u, z, u0, u1, zTop, 3.2)) continue;
            let c;
            if (act > 0.5) {
              if (!front) c = u > u1 - 1.2 ? 5 : 7;
              else {
                c = 6;
                if (z > zTop - 1.6 || u < u0 + 1.0) c = 7;
                else if (u > u1 - 1.1) c = 5;
                if (z > zTop - 8.5 && z < zTop - 5.5 && u > u0 + 2.5 && u < u1 - 2.5) c = 13;
              }
            } else {
              if (!front) c = u > u1 - 1.2 ? 2 : 4;
              else {
                c = 3;
                if (z > zTop - 1.5) c = 4;
                else if (u > u1 - 1.1) c = 2;
                if (z > zTop - 7.5 && z < zTop - 5.0 && u > u0 + 2.5 && u < u1 - 2.5) c = 12;
              }
            }
            pset(u, v, z, c);
          }
        }
      }
    }

    // 2. Dark isometric bottom rail base slab beneath tabs
    for (let z = -3.8; z <= 0.2; z += 0.5) {
      for (let v = -5.5; v <= 6.5; v += 0.45) {
        for (let u = -23.5; u <= 25.5; u += 0.4) {
          let c = z >= -0.3 ? 4 : (u > 24.5 || z < -2.6 ? 8 : 2);
          if (v > 5.8 && z > -2.5) c = 8;
          pset(u, v, z, c);
        }
      }
    }

    // 3. Sliding glowing bright blue 3D underline bar along front rail!
    const uu0 = -21.5 + pos * 16.0;
    const uu1 = uu0 + tabW;
    for (let z = -1.2; z <= 2.4; z += 0.5) {
      for (let v = 3.2; v <= 7.2; v += 0.4) {
        for (let u = uu0; u <= uu1; u += 0.4) {
          let c = z >= 1.9 ? 11 : (z < -0.2 || u > uu1 - 0.9 ? 9 : 10);
          pset(u, v, z, c);
        }
      }
    }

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
return tabgroup_iso;
}
]);
