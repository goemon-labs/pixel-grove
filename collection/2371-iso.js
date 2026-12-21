window.pixelBatch("2371-iso",[
function(){
const modalpopup_iso = (() => {
  // ポップアップ窓（iso） 12fps・48コマ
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
    "#10162a", // 1 K dark outline
    "#7a869e", // 2 back rim dark
    "#b0bccf", // 3 back gray body
    "#ced6e4", // 4 back faint bar
    "#909eb6", // 5 back lower wall
    "#4c5876", // 6 cast shadow on backdrop
    "#9caeca", // 7 modal right/bottom wall
    "#e0eaf8", // 8 modal edge tint
    "#f8fbff", // 9 modal pure face
    "#163e94", // 10 header dark
    "#2470e2", // 11 header mid blue
    "#5eb2ff", // 12 header top hi
    "#ffc648", // 13 glowing dot gold
    "#ffffff", // 14 pure white flash
    "#acbcdc", // 15 content bar
    "#8298c0", // 16 content bar dark
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 44.0;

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
  function inRR(u, v, hw, hh, r) {
    const cu = Math.max(-hw + r, Math.min(hw - r, u));
    const cv = Math.max(-hh + r, Math.min(hh - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pop = 0.5 + 0.5 * Math.cos((t / N) * TAU);
    grid.fill(0);
    zbuf.fill(-999);

    const mw = 11.2 + pop * 2.8;
    const mh = 8.4 + pop * 2.2;
    const mz = 4.5 + pop * 5.0;

    // 1. Rear pale-gray dimmed isometric backdrop slab (z=-4..0)
    for (let z = -4.0; z <= 0; z += 0.5) {
      const top = z >= -0.4;
      for (let v = -15.5; v <= 15.5; v += 0.4) {
        for (let u = -17.0; u <= 17.0; u += 0.4) {
          if (!inRR(u, v, 17.0, 15.5, 2.8)) continue;
          let c = 3;
          if (!top) c = (u > 14.0 || z < -2.6) ? 2 : 5;
          else {
            if (!inRR(u, v, 15.8, 14.3, 2.0)) c = 2;
            else if (v < -10.5) c = 5;
            else if (inRR(u - 0.8, v - 0.8, mw, mh, 2.0)) c = 6; // shadow under floating modal
            else if (v > 9.5 && u < 0 && u > -12) c = 4;
          }
          pset(u, v, z, c);
        }
      }
    }

    // 2. Floating white 3D modal slab with blue header band & corner glowing dot
    for (let z = mz; z <= mz + 5.2; z += 0.5) {
      const top = z >= mz + 4.7;
      for (let v = -mh; v <= mh; v += 0.4) {
        for (let u = -mw; u <= mw; u += 0.4) {
          if (!inRR(u, v, mw, mh, 2.2)) continue;
          let c = 9;
          if (!top) {
            if (v < -mh + 4.6) c = u > mw - 1.4 ? 10 : 11;
            else c = u > mw - 1.4 ? 7 : 8;
          } else {
            if (!inRR(u, v, mw - 0.9, mh - 0.9, 1.5)) c = u + v < 0 ? 14 : 7;
            else if (v < -mh + 4.8) {
              if (v > -mh + 4.0) c = 10;
              else if (v < -mh + 1.8) c = 12;
              else c = 11;
            } else {
              if (v > -mh + 7.2 && v < -mh + 9.0 && u > -mw + 2.8 && u < mw - 3.6) c = 15;
              else if (v > -mh + 10.4 && v < -mh + 12.2 && u > -mw + 2.8 && u < mw - 6.8) c = 16;
              else if (v > mh - 4.4 && v < mh - 1.8 && u > mw - 7.8 && u < mw - 2.2) c = 11;
            }
          }
          pset(u, v, z, c);
        }
      }
    }

    // Glowing small amber/white dot on header upper-right corner
    const du0 = mw - 3.0, dv0 = -mh + 2.6;
    const dotC = pop > 0.55 ? 14 : 13;
    for (let dv = -1.6; dv <= 1.6; dv += 0.45) {
      for (let du = -1.6; du <= 1.6; du += 0.45) {
        if (Math.hypot(du, dv) <= 1.6) pset(du0 + du, dv0 + dv, mz + 5.7, dotC);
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
return modalpopup_iso;
},
function(){
const tooltipbubble_iso = (() => {
  // 補足ツールチップ（iso） 12fps・48コマ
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
    "#3a4c80", // 4 navy top bevel
    "#6a84bc", // 5 corner glint
    "#9aaed2", // 6 bar lower bevel
    "#e0ecfc", // 7 bar bright white
    "#ffffff", // 8 pure white
    "#8ea2c6", // 9 soft ground shadow
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 44.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.65));
    const y = Math.round(cy + (u * 0.34 + v * 0.50) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.35 + v + z * 1.1;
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
  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.56) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    let float = 0, bar1 = 0, bar2 = 0;
    if (uA < 0.25) { float = ease(uA / 0.25); bar1 = ease((uA - 0.08) / 0.16); }
    else if (uA < 0.72) {
      float = 1 + Math.sin(((uA - 0.25) / 0.47) * Math.PI) * 0.22;
      bar1 = 1; bar2 = ease((uA - 0.26) / 0.18);
    } else {
      const k = 1 - ease((uA - 0.72) / 0.28);
      float = k; bar1 = k; bar2 = k;
    }
    const liftZ = 6.0 + float * 5.5;
    const hw = 21.5, hh = 11.2;

    // 1. Soft isometric shadow oval on ground plane (z=-12)
    const shR = 7.5 - float * 1.6;
    for (let v = -shR * 0.65; v <= shR * 0.65; v += 0.6) {
      for (let u = -shR; u <= shR; u += 0.6) {
        if (Math.hypot(u / shR, v / (shR * 0.65)) <= 1.0) pset(u - 3, v + hh + 3.0, -11, 9);
      }
    }

    // 2. Thick extruded deep-navy isometric rounded tooltip bubble + CONNECTED 3D triangular tail!
    for (let z = -6.0; z <= 0; z += 0.6) {
      const top = z >= -0.45;
      for (let v = -hh; v <= hh; v += 0.45) {
        for (let u = -hw; u <= hw; u += 0.45) {
          if (!inRR(u, v, hw, hh, 3.0)) continue;
          let c = 3;
          if (!top) c = (u > hw - 3.5 || z < -4.2) ? 2 : 3;
          else if (!inRR(u, v, hw - 1.1, hh - 1.1, 2.2)) c = u + v < 0 ? 5 : 4;
          pset(u, v, liftZ + z, c);
        }
      }
      // Connected triangular speech pointer extending out front-left edge (v = hh..hh+8.5)!
      for (let dv = 0; dv <= 8.5; dv += 0.45) {
        const w = (1 - dv / 8.5) * 5.5;
        for (let du = -w; du <= w; du += 0.45) {
          let c = 3;
          if (!top) c = (du > 0.6 || z < -4.2) ? 2 : 3;
          else if (du > w - 1.0 || dv > 7.2) c = 4;
          pset(du, hh - 0.8 + dv, liftZ + z, c);
        }
      }
    }

    // 3. Two white raised horizontal bars revealing smoothly left -> right (no text)
    if (bar1 > 0.08) {
      const w1 = Math.max(2.5, 30.0 * bar1);
      for (let z = 0; z <= 1.6; z += 0.6) {
        for (let v = -5.2; v <= -1.6; v += 0.45) {
          for (let u = -15.0; u <= -15.0 + w1; u += 0.45) {
            pset(u, v, liftZ + z, z >= 1.1 ? (v < -4.0 ? 8 : 7) : 6);
          }
        }
      }
    }
    if (bar2 > 0.08) {
      const w2 = Math.max(2.5, 20.5 * bar2);
      for (let z = 0; z <= 1.6; z += 0.6) {
        for (let v = 1.6; v <= 5.2; v += 0.45) {
          for (let u = -15.0; u <= -15.0 + w2; u += 0.45) {
            pset(u, v, liftZ + z, z >= 1.1 ? (v < 2.8 ? 8 : 7) : 6);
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
        const n = grid[i - 1], s = grid[i + 1], u = grid[i - S], d = grid[i + S];
        if ((n && n !== 9) || (s && s !== 9) || (u && u !== 9) || (d && d !== 9)) out[i] = 1;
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
return tooltipbubble_iso;
},
function(){
const chipbadge_iso = (() => {
  // タグチップ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [14, 24, 52];
  const LIP = [18, 86, 152];
  const MID = [46, 168, 232];
  const HI = [122, 218, 255];
  const SHEEN = [214, 246, 255];
  const WHITE = [255, 255, 255];
  const X_SHAD = [18, 72, 126];
  const DOT_RING = [16, 76, 134];
  const BAR_SHAD = [26, 118, 184];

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
  function inCap(u, v, hLen, r) {
    const cu = Math.max(-hLen, Math.min(hLen, u));
    return Math.hypot(u - cu, v) <= r;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.5;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v * 0.65));
    const y = Math.round(cy + (u * 0.36 + v * 0.50) - z);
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
    const sweep = -34 + ((t / N) + 0.35) % 1 * 68;
    colBuf.fill(0);
    zbuf.fill(-999);

    const hLen = 17.5, rad = 11.2;
    // 1. Thick extruded 3D aqua capsule pill (~78% occ)
    for (let z = -7.6; z <= 0; z += 0.9) {
      const top = z >= -0.5;
      for (let v = -rad; v <= rad; v += 0.55) {
        for (let u = -hLen - rad; u <= hLen + rad; u += 0.55) {
          if (!inCap(u, v, hLen, rad)) continue;
          if (!top && inCap(u, v, hLen, rad - 1.5)) continue;
          let rgb;
          if (!top) {
            rgb = (u > hLen * 0.35 || z < -5.2) ? LIP : mix(MID, LIP, 0.45);
          } else {
            rgb = MID;
            if (!inCap(u, v, hLen, rad - 1.7)) rgb = v < 0 ? HI : LIP;
            else if (v < -rad + 3.8) rgb = SHEEN;

            if (v >= -2.1 && v <= 2.1 && u >= -8.0 && u <= 8.0) {
              rgb = v > 1.2 ? BAR_SHAD : WHITE;
            }
            const d = Math.abs((u - v * 0.45) - sweep);
            if (d < 2.5) rgb = mix(rgb, WHITE, 0.85);
            else if (d < 5.5) rgb = mix(rgb, SHEEN, (5.5 - d) / 3.0 * 0.55);
          }
          pset(u, v, z, rgb);
        }
      }
    }

    // 2. Left raised white circular dot indicator
    for (let z = 0; z <= 2.4; z += 0.8) {
      const top = z >= 1.8;
      for (let dv = -4.8; dv <= 4.8; dv += 0.55) {
        for (let du = -4.8; du <= 4.8; du += 0.55) {
          const d = Math.hypot(du, dv);
          if (d <= 4.6) pset(-16.5 + du, dv, z, top ? (d > 3.4 ? DOT_RING : WHITE) : DOT_RING);
        }
      }
    }

    // 3. Right raised white × close button
    for (let z = 0; z <= 2.2; z += 0.8) {
      const top = z >= 1.6;
      for (let dv = -4.6; dv <= 4.6; dv += 0.48) {
        for (let du = -4.6; du <= 4.6; du += 0.48) {
          if (Math.abs(du - dv) < 1.5 || Math.abs(du + dv) < 1.5) {
            pset(16.5 + du, dv, z, top ? WHITE : X_SHAD);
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
return chipbadge_iso;
},
function(){
const stepperbar_iso = (() => {
  // ステップ進行（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162c", // 1 K dark outline
    "#123886", // 2 blue wall dark
    "#2272de", // 3 blue mid
    "#5eb2ff", // 4 blue top bright
    "#0e562c", // 5 green wall dark
    "#20b256", // 6 green mid
    "#66ee8a", // 7 green top bright
    "#ceffda", // 8 green flash glow
    "#344872", // 9 track dim
    "#7a92ba", // 10 track highlight
    "#ffffff", // 11 white check / pip
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 42.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.55));
    const y = Math.round(cy + (u * 0.36 + v * 0.55) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.4 + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.44) % 1;
    grid.fill(0);
    zbuf.fill(-999);

    const done0 = uA >= 0.08 && uA < 0.90;
    const bar0 = Math.max(0, Math.min(1, (uA - 0.16) / 0.16));
    const done1 = uA >= 0.34 && uA < 0.90;
    const bar1 = Math.max(0, Math.min(1, (uA - 0.42) / 0.16));
    const done2 = uA >= 0.60 && uA < 0.90;
    const clear = uA >= 0.90;
    const allFlash = uA >= 0.64 && uA <= 0.80;

    // 1. Connecting 3D horizontal beams between the 3 discs
    const links = [
      { u0: -14.0, u1: -6.0, p: clear ? 0 : bar0 },
      { u0: 6.0, u1: 14.0, p: clear ? 0 : bar1 },
    ];
    for (const lk of links) {
      const litEnd = lk.u0 + lk.p * (lk.u1 - lk.u0);
      for (let z = -1.6; z <= 1.8; z += 0.5) {
        for (let v = -2.0; v <= 2.0; v += 0.45) {
          for (let u = lk.u0; u <= lk.u1; u += 0.4) {
            const lit = u <= litEnd && lk.p > 0.02;
            const c = lit ? (z >= 1.3 ? (allFlash ? 8 : 7) : 5) : (z >= 1.3 ? 10 : 9);
            pset(u, v, z, c);
          }
        }
      }
    }

    // 2. Three chunky 3D cylindrical step coin discs (NO numbers!)
    const pos = [-20.0, 0.0, 20.0];
    const states = [done0, done1, done2];
    const rad = 7.6;
    for (let i = 0; i < 3; i++) {
      const ok = states[i];
      const base = ok ? 5 : 2;
      const cu = pos[i];
      for (let z = -3.6; z <= 2.8; z += 0.5) {
        const top = z >= 2.3;
        for (let dv = -rad; dv <= rad; dv += 0.4) {
          for (let du = -rad; du <= rad; du += 0.4) {
            const d = Math.hypot(du, dv);
            if (d > rad) continue;
            let c;
            if (!top) c = (du > 2.2 || z < -2.0) ? base : base + 1;
            else if (ok && allFlash && d < rad - 1.2) c = 8;
            else if (d > rad - 1.2 && (du > 0 || dv > 0)) c = base;
            else if (du < -1 && dv < -1) c = base + 2;
            else c = base + 1;
            pset(cu + du, dv, z, c);
          }
        }
      }
      if (ok) {
        const pts = [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2]];
        for (const [pu, pv] of pts) {
          pset(cu + pu, pv, 3.2, 11);
          pset(cu + pu, pv + 0.9, 3.2, 11);
          pset(cu + pu + 0.6, pv, 3.2, 11);
        }
      } else {
        for (let dv = -2.0; dv <= 2.0; dv += 0.45) {
          for (let du = -2.0; du <= 2.0; du += 0.45) {
            if (Math.hypot(du, dv) <= 2.0) pset(cu + du, dv, 3.2, du <= 0 && dv <= 0 ? 11 : 4);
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
return stepperbar_iso;
},
function(){
const dragcard_iso = (() => {
  // カード移動（iso） 12fps・48コマ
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
    "#12182c", // 1 K dark outline
    "#687694", // 2 light shadow edge
    "#364462", // 3 deep shadow core
    "#9caecc", // 4 card right shaded wall
    "#e0eaf8", // 5 card left mid wall
    "#fcfcff", // 6 card crisp white top
    "#2c3a5c", // 7 grip dot dark
    "#62769c", // 8 grip dot glint
    "#2a7ee2", // 9 accent blue bar
    "#7ac6ff", // 10 accent blue hi
    "#a4b6d4", // 11 gray bar
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 46.5;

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
  function inRR(u, v, hw, hh, r) {
    const cu = Math.max(-hw + r, Math.min(hw - r, u));
    const cv = Math.max(-hh + r, Math.min(hh - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const lift = 0.5 + 0.5 * Math.cos((t / N) * TAU);
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 19.0, hh = 11.5;
    const liftZ = 2.0 + lift * 10.5;
    const shiftU = lift * 2.5;
    const shiftV = -lift * 1.8;

    // 1. Resting drop shadow on ground plane (z=-4) darkening as card lifts!
    for (let v = -hh; v <= hh; v += 0.45) {
      for (let u = -hw; u <= hw; u += 0.45) {
        if (!inRR(u, v, hw, hh, 2.8)) continue;
        const inner = inRR(u, v, hw - 1.8, hh - 1.8, 1.8);
        pset(u + 1.0, v + 1.0, -4.5, lift > 0.32 && inner ? 3 : 2);
      }
    }

    // 2. Crisp lifted white 3D isometric card
    for (let z = 0; z <= 4.4; z += 0.5) {
      const top = z >= 3.9;
      for (let v = -hh; v <= hh; v += 0.4) {
        for (let u = -hw; u <= hw; u += 0.4) {
          if (!inRR(u, v, hw, hh, 2.8)) continue;
          let c = 6;
          if (!top) c = (u > hw - 3.5 || z < 1.2) ? 4 : 5;
          else {
            if (!inRR(u, v, hw - 1.0, hh - 1.0, 2.1)) c = u + v < 0 ? 6 : 5;
            else if (u >= -4.5 && u <= 13.5 && v >= -5.5 && v <= -1.2) c = v < -4.2 ? 10 : 9;
            else if (u >= -4.5 && u <= 7.5 && v >= 1.5 && v <= 4.6) c = 11;
          }
          pset(shiftU + u, shiftV + v, liftZ + z, c);
        }
      }
    }

    // 3. Raised 6-dot drag grip handle on left end (2 cols x 3 rows)
    for (let r = 0; r < 3; r++) {
      for (let cCol = 0; cCol < 2; cCol++) {
        const gu = shiftU - 13.0 + cCol * 4.2;
        const gv = shiftV - 5.2 + r * 5.2;
        for (let dv = -1.1; dv <= 1.1; dv += 0.45) {
          for (let du = -1.1; du <= 1.1; du += 0.45) {
            if (Math.hypot(du, dv) <= 1.2) pset(gu + du, gv + dv, liftZ + 5.0, du < 0 && dv < 0 ? 8 : 7);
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
        const n = grid[i - 1], s = grid[i + 1], u = grid[i - S], d = grid[i + S];
        if ((n && n !== 2 && n !== 3) || (s && s !== 2 && s !== 3) ||
            (u && u !== 2 && u !== 3) || (d && d !== 2 && d !== 3)) out[i] = 1;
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
return dragcard_iso;
},
function(){
const minipc_iso = (() => {
  // ミニPC（iso） 12fps・48コマ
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
    "#161c2c", // 1 K dark outline
    "#627088", // 2 right shaded wall
    "#8a9ab4", // 3 left front metallic wall
    "#b0c0d8", // 4 rim bevel
    "#d6e2f0", // 5 top aluminum lid
    "#f4f8ff", // 6 top lid sheen
    "#ffffff", // 7 pure white edge glint
    "#121622", // 8 vent deep black
    "#2e3648", // 9 dark rubber foot / vent lip
    "#1862ba", // 10 LED dim halo
    "#4cb8ff", // 11 LED bright blue
    "#d6f8ff", // 12 LED white-cyan peak
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 44.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.4;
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

  // Sleek rounded square anodized aluminum mini PC in true 2:1 isometric view!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const breath = 0.5 + 0.5 * Math.cos((t / N) * TAU);
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 16.5, hh = 16.5, r = 4.6;

    // 1. Dark rubber base foot slightly inset underneath
    for (let z = -2.8; z <= -1.2; z += 0.8) {
      for (let v = -hh + 1.8; v <= hh - 1.8; v += 0.65) {
        for (let u = -hw + 1.8; u <= hw - 1.8; u += 0.65) {
          if (inRR(u, v, hw - 1.8, hh - 1.8, 3.6) && !inRR(u, v, hw - 3.6, hh - 3.6, 2.2)) {
            pset(u, v, z, 9);
          }
        }
      }
    }

    // 2. Extruded brushed silver aluminum enclosure (shell-only on side slices for high speed!)
    for (let z = -1.0; z <= 10.5; z += 0.6) {
      const top = z >= 9.9;
      for (let v = -hh; v <= hh; v += 0.52) {
        for (let u = -hw; u <= hw; u += 0.52) {
          if (!inRR(u, v, hw, hh, r)) continue;
          if (!top && inRR(u, v, hw - 1.2, hh - 1.2, r - 0.9)) continue;
          let c = 5;
          if (!top) {
            const isRight = u > v;
            c = isRight ? 2 : 3;
            if (z < 0.8) c = 2;
            else if (z > 9.0) c = isRight ? 3 : 4;
            if (v > hh - 1.3 && !isRight) {
              if (z >= 3.2 && z <= 5.4 && u >= -10.5 && u <= 3.5) c = z > 4.9 ? 9 : 8;
              else if (z >= 2.2 && z < 3.2 && u >= -10.5 && u <= 3.5) c = 4;
              const ld = Math.hypot(u - 8.2, z - 4.3);
              if (ld <= 1.3) c = breath > 0.62 ? 12 : (breath > 0.25 ? 11 : 10);
              else if (breath > 0.38 && ld <= 2.4) c = 10;
            }
            if (u > hw - 1.3 && isRight && z >= 3.0 && z <= 5.5 &&
                ((v >= -6 && v <= -2) || (v >= 2 && v <= 6))) {
              c = 8;
            }
          } else {
            if (!inRR(u, v, hw - 1.0, hh - 1.0, r - 0.8)) {
              c = u + v < 0 ? 7 : 6;
            } else {
              const diag = (u + hw) + (v + hh) * 1.4;
              if (diag > 26 && diag < 31) c = 7;
              else if (diag > 20 && diag < 38) c = 6;
              else if (diag > 56) c = 4;
              if (Math.hypot(u, v) < 2.2) c = 6;
            }
          }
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
return minipc_iso;
},
function(){
const dualmonitor_iso = (() => {
  // デュアルモニター（iso） 12fps・48コマ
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
    "#0c0e18", // 1 K dark outline
    "#181c2a", // 2 bezel deep charcoal
    "#2e364c", // 3 bezel mid
    "#525e7c", // 4 bezel top rim
    "#62708a", // 5 silver shadow
    "#a4b4ce", // 6 silver mid
    "#e2ecf8", // 7 silver bright
    "#0e162a", // 8 screen dark
    "#14203a", // 9 screen mid
    "#1a52b2", // 10 blue pane dim
    "#3494f2", // 11 blue pane bright
    "#9ce2ff", // 12 blue pane active hi
    "#146c3e", // 13 green wave dim
    "#30d470", // 14 green wave bright
    "#b6ffca", // 15 green wave active flash
    "#ffffff", // 16 pure white glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 33.5, cy = 54.0;

  function pset(x, y, depth, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }
  function proj(u, v, z) {
    return [cx + (u - v), cy + (u + v) * 0.45 - z, u + v + z * 0.04];
  }

  // Front screen faces forward (+v/+u toward viewer); back casing extrudes AWAY (-u/-v)!
  function drawIsoPanel(u0, v0, du, dv, z0, z1, thick, isLeft, act, ph) {
    const len = Math.hypot(du, dv);
    // Outward BACK normal points toward negative (u+v) side!
    let bnx = -dv / len, bny = du / len;
    if (bnx + bny > 0) { bnx = -bnx; bny = -bny; }

    for (let s = 0; s <= 1.0; s += 0.018) {
      const pu = u0 + du * s;
      const pv = v0 + dv * s;
      for (let z = z0; z <= z1; z += 0.5) {
        // Back extruded black bezel shell (always behind front face!)
        for (let b = thick; b >= 0.6; b -= 0.9) {
          const [bx, by, bd] = proj(pu + bnx * b, pv + bny * b, z);
          pset(bx, by, bd - 0.6, z > z1 - 1.2 ? 4 : (b > thick * 0.6 ? 2 : 3));
        }

        const edge = s < 0.08 || s > 0.92 || z < z0 + 2.2 || z > z1 - 1.9;
        let c = 2;
        if (z > z1 - 1.1) c = 4;
        else if (!edge) {
          const fz = (z - (z0 + 2.2)) / (z1 - z0 - 4.1);
          c = fz < 0.5 ? 9 : 8;
          if (isLeft) {
            const winC = act ? 11 : 10;
            const hiC = act ? 12 : 11;
            if (s >= 0.14 && s <= 0.74 && fz >= 0.22 && fz <= 0.84) {
              if (fz >= 0.68) c = hiC;
              else if (s < 0.20 || s > 0.68 || fz < 0.30) c = winC;
              else if (fz > 0.49 && fz < 0.57 && s > 0.24 && s < 0.58) c = act ? 12 : 10;
              else if (fz > 0.35 && fz < 0.42 && s > 0.24 && s < 0.48) c = winC;
            }
            if (s >= 0.58 && s <= 0.86 && fz >= 0.14 && fz <= 0.56) {
              c = fz > 0.47 ? 12 : winC;
            }
          } else {
            const wy = 0.5 + Math.sin(s * 14.0 - ph * 2) * (act ? 0.30 : 0.21);
            const dist = Math.abs(fz - wy);
            if (dist < 0.09) c = act ? 15 : 14;
            else if (dist < 0.16) c = act ? 14 : 13;
            else if (Math.abs(fz - 0.5) < 0.045 && (Math.floor(s * 24) % 2 === 0)) c = 13;
          }
        }
        if (Math.abs(s - 0.5) < 0.045 && z >= z0 + 0.6 && z <= z0 + 1.5) {
          c = act ? 16 : (isLeft ? 11 : 14);
        }
        const [sx, sy, sd] = proj(pu, pv, z);
        pset(sx, sy, sd + 0.5, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const leftAct = Math.cos(ph) >= 0;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Silver stand base & vertical column
    for (let z = -2.2; z <= 0.4; z += 0.6) {
      for (let v = -6.5; v <= 6.5; v += 0.55) {
        for (let u = -9.5; u <= 9.5; u += 0.55) {
          const [sx, sy, sd] = proj(u, v, z);
          pset(sx, sy, sd, z >= -0.1 ? 7 : (u > 7.5 ? 5 : 6));
        }
      }
    }
    for (let z = 0; z <= 18; z += 0.6) {
      for (let v = -4.8; v <= -1.8; v += 0.55) {
        for (let u = -2.2; u <= 2.2; u += 0.55) {
          const [sx, sy, sd] = proj(u, v, z);
          pset(sx, sy, sd, u > 1.0 ? 5 : (u < -1.0 ? 7 : 6));
        }
      }
    }

    // 2. Two slightly inward-angled wide monitors with crisp front screens facing viewer!
    drawIsoPanel(-23.0, -5.0, 21.0, 3.0, 9.0, 33.0, 2.8, true, leftAct, ph);
    drawIsoPanel(1.5, -1.5, 17.5, -14.0, 9.0, 33.0, 2.8, false, !leftAct, ph);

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
return dualmonitor_iso;
},
function(){
const mechkeyboard_iso = (() => {
  // メカニカルキーボード（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [14, 16, 26];
  const CASE_TOP = [66, 76, 102];
  const CASE_LEFT = [42, 48, 68];
  const CASE_RIGHT = [22, 26, 40];
  const KEY_SETS = [
    [[116, 128, 152], [156, 170, 194], [218, 228, 244]], // gray
    [[26, 38, 70], [42, 58, 98], [84, 108, 166]],        // navy
    [[146, 56, 14], [206, 98, 24], [255, 178, 78]],      // orange
  ];

  function rainbow(u) {
    const h = (((u % 1) + 1) % 1) * 6;
    const i = Math.floor(h), f = h - i, q = 1 - f;
    let r = 0, g = 0, b = 0;
    if (i === 0) { r = 1; g = f; b = 0.14; }
    else if (i === 1) { r = q; g = 1; b = 0.14; }
    else if (i === 2) { r = 0.14; g = 1; b = f; }
    else if (i === 3) { r = 0.14; g = q; b = 1; }
    else if (i === 4) { r = f; g = 0.22; b = 1; }
    else { r = 1; g = 0.22; b = q; }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }
  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 44.5;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.9;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  // True 2:1 isometric compact mechanical keyboard with vivid rainbow RGB underglow plate!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = t / N;
    colBuf.fill(0);
    zbuf.fill(-999);

    const U0 = -20.5, U1 = 20.5, V0 = -10.5, V1 = 10.5;

    // 1. Dark beveled chassis with glowing vivid rainbow RGB plate visible between all keys!
    for (let v = V0; v <= V1; v += 0.48) {
      const slope = (V1 - v) * 0.14;
      const zTop = 4.6 + slope;
      for (let u = U0; u <= U1; u += 0.48) {
        const edge = u < U0 + 1.4 || u > U1 - 1.4 || v < V0 + 1.3 || v > V1 - 1.3;
        if (edge) {
          for (let z = 0; z <= zTop; z += 0.8) {
            pset(u, v, z, z >= zTop - 0.7 ? CASE_TOP : (u > U1 - 1.5 ? CASE_RIGHT : CASE_LEFT));
          }
        } else {
          pset(u, v, zTop, rainbow(((u - U0) / (U1 - U0)) - shift));
          if (v > V1 - 1.5) for (let z = 0; z <= zTop; z += 0.8) pset(u, v, z, CASE_LEFT);
        }
      }
    }

    // 2. 4 rows of sculpted 3D isometric keycaps leaving crisp glowing rainbow gaps!
    const rows = [
      [[0, 0.13, 2], [0.16, 0.26, 0], [0.29, 0.39, 0], [0.42, 0.52, 0], [0.55, 0.65, 0], [0.68, 0.78, 0], [0.81, 1.0, 1]],
      [[0, 0.15, 1], [0.18, 0.28, 0], [0.31, 0.41, 0], [0.44, 0.54, 0], [0.57, 0.67, 0], [0.70, 0.80, 0], [0.83, 1.0, 2]],
      [[0, 0.19, 1], [0.22, 0.32, 0], [0.35, 0.45, 0], [0.48, 0.58, 0], [0.61, 0.71, 0], [0.74, 1.0, 2]],
      [[0, 0.15, 1], [0.18, 0.29, 1], [0.32, 0.69, 0], [0.72, 0.84, 1], [0.87, 1.0, 1]],
    ];
    const spanU = (U1 - U0) - 4.4;
    for (let r = 0; r < 4; r++) {
      const kv0 = V0 + 2.2 + r * 4.4;
      const kv1 = kv0 + 2.7;
      const zBase = 4.6 + (V1 - kv0) * 0.14;
      for (const [fs, fe, theme] of rows[r]) {
        const pal = KEY_SETS[theme];
        const ku0 = U0 + 2.2 + fs * spanU;
        const ku1 = U0 + 2.2 + fe * spanU;
        for (let z = zBase + 0.4; z <= zBase + 1.8; z += 0.7) {
          const top = z >= zBase + 1.3;
          for (let v = kv0; v <= kv1; v += 0.48) {
            for (let u = ku0; u <= ku1; u += 0.48) {
              const rgb = top ? pal[2] : (u > ku1 - 0.8 ? pal[0] : pal[1]);
              pset(u, v, z, rgb);
            }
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
return mechkeyboard_iso;
},
function(){
const trackball_iso = (() => {
  // トラックボール（iso） 12fps・48コマ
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
    "#0a0c14", // 1 K dark outline
    "#161a26", // 2 body deep shadow
    "#262c3e", // 3 body charcoal mid
    "#444e6a", // 4 body curved highlight
    "#7684a8", // 5 body top specular
    "#0e101a", // 6 socket dark rim
    "#680e18", // 7 ball deep red
    "#ae1822", // 8 ball dark red
    "#e43038", // 9 ball vibrant red
    "#ff726c", // 10 ball glossy upper
    "#ffe0da", // 11 ball pure glint
    "#1860c6", // 12 LED dim blue
    "#60ccff", // 13 LED bright cyan
    "#e8fcff", // 14 LED white peak
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 49.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.7;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // Right-facing sculpted isometric black trackball + silky-smooth analytic glossy red sphere!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const ledPulse = Math.max(0, Math.sin(ph - 0.8));
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Ergonomic curved matte-black isometric body
    for (let v = -14.5; v <= 14.5; v += 0.58) {
      for (let u = -22.5; u <= 25.0; u += 0.58) {
        const nu = u / 23.8;
        const nv = v / 14.5;
        const dFoot = nu * nu * (nu > 0 ? 1.05 : 0.92) + nv * nv;
        if (dFoot > 1.0) continue;
        const arch = Math.max(0, 1 - dFoot);
        const hump = 12.8 * Math.pow(arch, 0.56) * (nu < 0.2 ? 1.15 : 0.78);
        if (dFoot >= 0.74) {
          for (let z = -1.5; z < hump; z += 1.0) {
            pset(u, v, z, (nu > 0.35 || nv < 0) ? 2 : 3);
          }
        }
        const sd = Math.hypot(u + 5.5, v + 0.5);
        let ct = nu < -0.25 && nv < 0.35 ? 5 : (nu < 0.25 ? 4 : 3);
        if (nu > 0.25 && Math.abs(nv) < 0.06) ct = 6;
        if (nu > 0.60 && nu < 0.78 && Math.abs(nv) < 0.16) ct = ledPulse > 0.55 ? 14 : (ledPulse > 0.15 ? 13 : 12);
        if (sd < 12.8 && sd > 10.2) ct = 6;
        pset(u, v, hump, ct);
      }
    }

    // 2. Smooth analytic glossy crimson trackball sphere (zero voxel roughness, super fast!)
    const sx = cx + (-5.5 - (-0.5)); // 34.5
    const sy = cy + (-5.5 + (-0.5)) * 0.5 - 17.8; // 28.7
    const br = 14.2;
    for (let dy = -Math.ceil(br); dy <= Math.ceil(br); dy++) {
      for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const px = Math.round(sx + dx), py = Math.round(sy + dy);
        if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
        const nx = dx / br, ny = dy / br;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = -(nx * 0.55 + ny * 0.65) + nz * 0.45;
        let c = 9;
        if (lit < 0.16) c = 7;
        else if (lit < 0.46) c = 8;
        else if (lit > 0.84) c = 10;

        // Rotating meridian shimmer bands so rotation reads smoothly
        const ang = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const band = Math.sin(ang * 2) * Math.cos(lat * 2.2);
        if (band > 0.70 && c >= 8 && c <= 9) c = 10;
        else if (band < -0.74 && c >= 8) c = 7;

        // Crisp fixed curved reflection glint on upper-left
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.23) c = 11;
        else if (Math.hypot(nx + 0.22, ny + 0.52) < 0.16) c = 10;
        // Thin dark rim right along bottom socket seam
        if (ny > 0.88 && d > br - 1.3) c = 6;

        grid[py * S + px] = c;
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
return trackball_iso;
},
function(){
const macropad_iso = (() => {
  // ショートカットパッド（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c0e18", // 1 K dark outline
    "#161a28", // 2 body right shaded wall
    "#242c42", // 3 body left mid wall
    "#424e6c", // 4 body top bevel
    "#6e7ea2", // 5 corner glint
    "#0c101c", // 6 socket well dark
    "#123480", // 7 blue wall
    "#267ce8", // 8 blue mid
    "#6ac6ff", // 9 blue top
    "#e2f8ff", // 10 blue pressed flash
    "#0e522c", // 11 green wall
    "#24b85c", // 12 green mid
    "#72f498", // 13 green top
    "#e2ffe8", // 14 green pressed flash
    "#8e380e", // 15 orange wall
    "#ee7e1c", // 16 orange mid
    "#ffc05c", // 17 orange top
    "#fff6d4", // 18 orange pressed flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 44.5;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.85;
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

  // Tilted 3x5 illuminated shortcut macropad in true 2:1 isometric view!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeIdx = Math.floor((t / N) * 15) % 15;
    const waveShift = Math.floor((t / N) * 3);
    const bases = [7, 11, 15];
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 18.5, hh = 11.5;

    // 1. Wedge-slanted black tabletop console body
    for (let v = -hh; v <= hh; v += 0.4) {
      const zTop = 5.0 + (hh - v) * 0.28;
      for (let u = -hw; u <= hw; u += 0.4) {
        if (!inRR(u, v, hw, hh, 2.2)) continue;
        for (let z = 0; z <= zTop; z += 0.55) {
          let c;
          if (z >= zTop - 0.55) {
            c = !inRR(u, v, hw - 1.4, hh - 1.4, 1.4) ? (u + v < 0 ? 5 : 4) : 6;
          } else {
            c = u > hw - 1.5 ? 2 : 3;
          }
          pset(u, v, z, c);
        }
      }
    }

    // 2. 3 rows x 5 cols chunky backlit square keys sinking & flashing in sequence
    for (let r = 0; r < 3; r++) {
      const kv0 = -8.6 + r * 6.0;
      const kv1 = kv0 + 4.8;
      const zBase = 5.0 + (hh - kv0) * 0.28;
      for (let col = 0; col < 5; col++) {
        const idx = r * 5 + col;
        const pressed = idx === activeIdx;
        const base = bases[(r + col + waveShift) % 3];
        const ku0 = -15.6 + col * 6.4;
        const ku1 = ku0 + 5.2;
        const h = pressed ? 1.1 : 2.8;

        for (let z = zBase; z <= zBase + h; z += 0.5) {
          const top = z >= zBase + h - 0.45;
          for (let v = kv0; v <= kv1; v += 0.4) {
            for (let u = ku0; u <= ku1; u += 0.4) {
              let c;
              if (top) c = pressed ? base + 3 : base + 2;
              else c = u > ku1 - 0.9 ? base : base + 1;
              pset(u, v, z, c);
            }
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
return macropad_iso;
}
]);
