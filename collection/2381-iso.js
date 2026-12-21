window.pixelBatch("2381-iso",[
function(){
const serverrack_iso = (() => {
  // サーバーラック（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0a0c16", // 1 K dark outline
    "#161a26", // 2 right shaded steel wall
    "#242a3c", // 3 left front frame
    "#424c68", // 4 top lid bevel
    "#6c7a9e", // 5 top corner glint
    "#0e121c", // 6 vent recess dark
    "#30384e", // 7 blade faceplate mid
    "#525e7c", // 8 blade top lip hi
    "#8a9ab8", // 9 rack screw silver
    "#125c34", // 10 green dim
    "#40f07e", // 11 green bright
    "#d0ffe0", // 12 green hot
    "#144aa2", // 13 blue dim
    "#4cbaff", // 14 blue bright
    "#d6f8ff", // 15 blue hot
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 58.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.2;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // Tall 2:1 isometric server rack cabinet with 5 stacked server blades & blinking LEDs
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 11.5, hd = 11.5, H = 42.0;

    // 1. Short rubber cabinet feet
    for (const [fu, fv] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
      for (let z = -2.2; z <= 0; z += 0.5) {
        for (let dv = -2; dv <= 2; dv += 0.5) {
          for (let du = -2; du <= 2; du += 0.5) pset(fu + du, fv + dv, z, 2);
        }
      }
    }

    // 2. Main steel rack enclosure
    for (let z = 0; z <= H; z += 0.45) {
      const top = z >= H - 0.45;
      for (let v = -hd; v <= hd; v += 0.4) {
        for (let u = -hw; u <= hw; u += 0.4) {
          const onTop = top;
          const onFrontLeft = v >= hd - 0.45;
          const onFrontRight = u >= hw - 0.45;
          if (!onTop && !onFrontLeft && !onFrontRight) continue;

          let c = 3;
          if (onTop) {
            c = (Math.abs(u) > hw - 1.2 || Math.abs(v) > hd - 1.2) ? 5 : 4;
            // Subtle top cooling vent slats
            if (Math.abs(u) < 7 && Math.abs(v) < 7 && Math.floor((u + 7) * 0.7) % 2 === 0) c = 6;
          } else if (onFrontRight) {
            c = (z < 2 || z > H - 1.5) ? 3 : 2;
            // Side mesh vent strip
            if (z > 6 && z < H - 6 && Math.abs(v) < 6 && Math.floor(z * 0.5) % 2 === 0) c = 6;
          } else {
            // Front-left face housing 5 slim horizontal server blade units!
            if (Math.abs(u) > hw - 1.6 || z < 2.0 || z > H - 2.0) {
              c = u < -hw + 1.1 ? 4 : 3;
            } else {
              const rel = z - 2.6;
              const bladeIdx = Math.floor(rel / 7.4);
              const localZ = rel - bladeIdx * 7.4;
              if (bladeIdx >= 0 && bladeIdx < 5 && localZ <= 6.2) {
                c = localZ > 5.2 ? 8 : (localZ < 0.9 ? 2 : 7);
                // Horizontal louver slots on left side of blade
                if (localZ >= 1.8 && localZ <= 4.3 && u >= -8.0 && u <= 0.5 && Math.floor(u + 10) % 2 === 0) {
                  c = 6;
                }
                // Silver mounting screws
                if (Math.abs(localZ - 3.1) < 0.6 && (Math.abs(u + 9.0) < 0.6 || Math.abs(u - 8.6) < 0.6)) c = 9;
                // Blinking green & blue status LEDs on right side of blade
                const pG = ((t + bladeIdx * 7) % 12) < 5;
                const pB = ((t + bladeIdx * 11 + 4) % 10) < 4;
                const p2 = ((t + bladeIdx * 5 + 2) % 8) < 3;
                if (Math.abs(localZ - 3.1) < 0.8) {
                  if (u >= 2.2 && u <= 3.6) c = pG ? (((t + bladeIdx * 7) % 12) === 1 ? 12 : 11) : 10;
                  else if (u >= 4.4 && u <= 5.8) c = pB ? (((t + bladeIdx * 11 + 4) % 10) === 1 ? 15 : 14) : 13;
                  else if (u >= 6.6 && u <= 7.6) c = p2 ? 11 : 10;
                }
              } else {
                c = 6; // dark gap between blades
              }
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
return serverrack_iso;
},
function(){
const nasbox_iso = (() => {
  // NAS装置（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0a0c16", // 1 K dark outline
    "#141824", // 2 right shaded wall
    "#222838", // 3 front matte mid
    "#364058", // 4 top lid highlight
    "#586686", // 5 top bevel edge glint
    "#0e121c", // 6 dark bay seam/vent
    "#2a3042", // 7 drive tray face
    "#444e66", // 8 tray top bevel
    "#7a88a6", // 9 silver eject latch
    "#125630", // 10 green dim
    "#44f284", // 11 green bright
    "#d6ffe2", // 12 green hot
    "#7c3a10", // 13 orange dim
    "#fc982a", // 14 orange bright
    "#ffe8b2", // 15 orange hot
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 53.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.25;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // Chunky 2:1 isometric 4-bay black desktop NAS storage enclosure
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBay = Math.floor((t / N) * 8) % 4;
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 14.5, hd = 13.5, H = 26.5;

    // 1. Small rubber feet
    for (const [fu, fv] of [[-11, -10], [11, -10], [-11, 10], [11, 10]]) {
      for (let z = -2.0; z <= 0; z += 0.5) {
        for (let dv = -2; dv <= 2; dv += 0.5) {
          for (let du = -2; du <= 2; du += 0.5) pset(fu + du, fv + dv, z, 2);
        }
      }
    }

    // 2. Main box faces
    for (let z = 0; z <= H; z += 0.45) {
      const top = z >= H - 0.45;
      for (let v = -hd; v <= hd; v += 0.4) {
        for (let u = -hw; u <= hw; u += 0.4) {
          const onFL = v >= hd - 0.45;
          const onFR = u >= hw - 0.45;
          if (!top && !onFL && !onFR) continue;

          let c = 3;
          if (top) {
            c = (Math.abs(u) > hw - 1.2 || Math.abs(v) > hd - 1.2) ? 5 : 4;
          } else if (onFR) {
            c = 2;
            // Side cooling vent slots near back edge
            if (v > -8 && v < 4 && z > 8 && z < 19 && Math.floor(z * 0.55) % 2 === 0) c = 6;
          } else {
            // Front-left face with 4 vertical drive bays + top green/orange LEDs
            if (z > H - 1.3) c = 5;
            else if (z < 1.8 || Math.abs(u) > hw - 1.8) c = z < 1.8 ? 2 : 3;
            else {
              const rel = u + 12.0;
              const bay = Math.floor(rel / 6.2);
              const lu = rel - bay * 6.2;
              if (bay >= 0 && bay < 4 && lu <= 5.2) {
                if (z >= 21.8 && z <= 23.6) {
                  // Sequential green & orange read/write LEDs above each bay
                  const gOn = bay === activeBay || ((t + bay * 9) % 16) < 4;
                  const oOn = ((t + bay * 6 + 3) % 12) < 3;
                  const hotG = bay === activeBay && (t % 6) < 2;
                  if (lu >= 0.8 && lu <= 2.2) c = gOn ? (hotG ? 12 : 11) : 10;
                  else if (lu >= 3.0 && lu <= 4.4) c = oOn ? (hotG ? 15 : 14) : 13;
                } else if (z >= 3.0 && z <= 20.5) {
                  // Vertical drive bay caddy tray
                  if (lu < 0.7 || z > 19.8) c = 8;
                  else if (lu > 4.5 || z < 3.7) c = 6;
                  else if (z >= 5.2 && z <= 7.8 && lu >= 1.4 && lu <= 3.8) c = 9; // silver latch
                  else if (z >= 10.5 && z <= 18.0 && Math.floor(z * 0.9) % 2 === 0) c = 6;
                  else c = 7;
                }
              } else {
                c = 6;
              }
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
return nasbox_iso;
},
function(){
const ultrawidemonitor_iso = (() => {
  // ウルトラワイドモニター（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0a0c16", // 1 K dark outline
    "#161a28", // 2 bezel dark
    "#2c344a", // 3 bezel mid
    "#546080", // 4 bezel curved top rim
    "#606e88", // 5 silver shadow
    "#a4b4ce", // 6 silver mid
    "#e6f0fc", // 7 silver bright
    "#0e162a", // 8 screen dark
    "#14203a", // 9 screen subtle
    "#184494", // 10 pane dim
    "#266cd4", // 11 pane active fill
    "#56b2ff", // 12 pane bright header
    "#baecff", // 13 pane flash highlight
    "#ffffff", // 14 white glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 53.5;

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
    return [cx + (u - v * 0.72), cy + (u * 0.36 + v * 0.45) - z, u * 0.35 + v + z * 0.05];
  }

  // Gently curved ultra-wide black monitor angled in 2:1 iso (~78% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activePane = Math.floor((t / N) * 3) % 3;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Minimal silver foot & slim vertical stand column
    for (let z = -2.0; z <= 0.4; z += 0.6) {
      for (let v = -6.0; v <= 6.0; v += 0.55) {
        for (let u = -10.5; u <= 10.5; u += 0.55) {
          const [sx, sy, sd] = proj(u, v, z);
          pset(sx, sy, sd, z >= -0.1 ? 7 : (u > 8.0 ? 5 : 6));
        }
      }
    }
    for (let z = 0; z <= 18.0; z += 0.6) {
      for (let v = -4.2; v <= -1.2; v += 0.55) {
        for (let u = -2.2; u <= 2.2; u += 0.55) {
          const [sx, sy, sd] = proj(u, v, z);
          pset(sx, sy, sd, u > 1.0 ? 5 : (u < -1.0 ? 7 : 6));
        }
      }
    }

    // 2. Concave curved ultra-wide screen shell facing viewer
    for (let s = -1.0; s <= 1.0; s += 0.015) {
      const u = s * 29.0;
      const v = -4.5 + s * s * 7.0;
      const z0 = 9.0 - s * s * 1.4;
      const z1 = 31.0 + s * s * 1.4;

      for (let z = z0; z <= z1; z += 0.5) {
        for (let b = 2.8; b >= 0.6; b -= 0.9) {
          const [bx, by, bd] = proj(u, v - b, z);
          pset(bx, by, bd - 0.5, z > z1 - 1.2 ? 4 : (b > 1.8 ? 2 : 3));
        }

        const edge = Math.abs(s) > 0.94 || z < z0 + 2.0 || z > z1 - 1.7;
        let c = 2;
        if (z > z1 - 1.0) c = 4;
        else if (!edge) {
          const fz = (z - (z0 + 2.0)) / (z1 - z0 - 3.7);
          c = fz < 0.5 ? 9 : 8;
          let pane = -1, s0 = 0, s1 = 0;
          if (s >= -0.88 && s <= -0.34) { pane = 0; s0 = -0.88; s1 = -0.34; }
          else if (s >= -0.26 && s <= 0.26) { pane = 1; s0 = -0.26; s1 = 0.26; }
          else if (s >= 0.34 && s <= 0.88) { pane = 2; s0 = 0.34; s1 = 0.88; }

          if (pane >= 0 && fz >= 0.12 && fz <= 0.88) {
            const act = pane === activePane;
            if (fz >= 0.72) c = act ? 13 : 12;
            else if (s < s0 + 0.05 || s > s1 - 0.05 || fz < 0.19) c = act ? 12 : 10;
            else {
              c = act ? 11 : 10;
              if (fz > 0.50 && fz < 0.58 && s > s0 + 0.08 && s < s1 - 0.12) c = act ? 14 : 12;
              else if (fz > 0.32 && fz < 0.40 && s > s0 + 0.08 && s < s1 - 0.20) c = act ? 13 : 12;
            }
          }
        }
        if (Math.abs(s) < 0.04 && z >= z0 + 0.5 && z <= z0 + 1.3) c = 7;
        const [sx, sy, sd] = proj(u, v, z);
        pset(sx, sy, sd + 0.4, c);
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
return ultrawidemonitor_iso;
},
function(){
const usbhub_iso = (() => {
  // USBドッキングハブ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#121828", // 1 K dark outline
    "#62708a", // 2 right shaded aluminum
    "#909eb8", // 3 left front silver
    "#b6c4dc", // 4 bevel rim
    "#dce8f6", // 5 top brushed lid
    "#fcfeff", // 6 edge sheen
    "#0e121c", // 7 port recessed dark
    "#30384c", // 8 port metal rim
    "#c0983a", // 9 brass tongue pin
    "#144aa2", // 10 blue dim
    "#48b8ff", // 11 blue bright
    "#dcf8ff", // 12 blue hot flash
    "#145630", // 13 green dim
    "#44ec80", // 14 green bright
    "#d6ffe2", // 15 green hot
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
    const depth = u + v + z * 0.35;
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

  // Sleek long brushed-aluminum isometric USB docking hub (strictly NO cables!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = ((t / N) + 0.72) % 1;
    const blueOn = uA >= 0.04 && uA < 0.90;
    const blueHot = uA >= 0.06 && uA < 0.24;
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 21.5, hh = 8.2, H = 9.0;

    for (let z = 0; z <= H; z += 0.45) {
      const top = z >= H - 0.45;
      for (let v = -hh; v <= hh; v += 0.4) {
        for (let u = -hw; u <= hw; u += 0.4) {
          if (!inRR(u, v, hw, hh, 2.0)) continue;
          let c = 5;
          if (top) {
            if (!inRR(u, v, hw - 0.9, hh - 0.9, 1.3)) c = 6;
            else {
              const diag = (u + hw) + (v + hh) * 1.4;
              if (diag > 16 && diag < 23) c = 6;
              else if (diag > 40) c = 4;
            }
          } else {
            const onFL = v >= hh - 0.55;
            const onFR = u >= hw - 0.55;
            if (!onFL && !onFR && z > 0.6) continue;
            if (onFR) c = 2;
            else {
              c = z < 1.3 ? 2 : (z > H - 1.4 ? 4 : 3);
              // Left blue power LED
              if (Math.hypot(u + 16.5, z - 4.8) <= 1.2) {
                c = blueHot ? 12 : (blueOn ? 11 : 10);
              }
              // 4 recessed USB ports + green activity LEDs left -> right
              for (let i = 0; i < 4; i++) {
                const pu0 = -11.5 + i * 7.8;
                const pu1 = pu0 + 5.6;
                const litT = 0.20 + i * 0.14;
                const gOn = uA >= litT && uA < 0.90;
                const gHot = uA >= litT && uA < litT + 0.10;
                if (z >= 6.4 && z <= 7.5 && u >= pu0 + 1.8 && u <= pu0 + 3.8) {
                  c = gOn ? (gHot ? 15 : 14) : 13;
                }
                if (z >= 2.2 && z <= 5.4 && u >= pu0 && u <= pu1) {
                  if (z < 2.9 || z > 4.7 || u < pu0 + 0.8 || u > pu1 - 0.8) c = 8;
                  else if (z > 3.7 && z < 4.5 && u > pu0 + 1.2 && u < pu1 - 1.2) c = 9;
                  else c = 7;
                }
              }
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
return usbhub_iso;
},
function(){
const audiomixer_iso = (() => {
  // オーディオインターフェース（iso） 12fps・48コマ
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
    "#0a0c16", // 1 K dark outline
    "#141826", // 2 right shaded wall
    "#22283a", // 3 left front charcoal
    "#3c4660", // 4 top anodized lid
    "#627092", // 5 top bevel edge
    "#0e121c", // 6 recessed well
    "#606e88", // 7 silver knob dark
    "#a4b4ce", // 8 silver knob mid
    "#e2ecf8", // 9 silver knob top
    "#ffffff", // 10 white pointer glint
    "#1c262c", // 11 unlit LED
    "#26cc60", // 12 green lit
    "#8af898", // 13 green peak
    "#f4d436", // 14 yellow lit
    "#ff842e", // 15 orange/red peak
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
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.35;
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

  function drawTopKnob(ku, kv, zBase, ang) {
    const r = 4.6, kh = 4.6;
    for (let z = zBase; z <= zBase + kh; z += 0.45) {
      const top = z >= zBase + kh - 0.45;
      for (let dv = -r; dv <= r; dv += 0.4) {
        for (let du = -r; du <= r; du += 0.4) {
          const d = Math.hypot(du, dv);
          if (d > r) continue;
          let c = top ? (du + dv < -1.5 ? 10 : 9) : (du > 1.8 ? 7 : 8);
          if (top && d > r - 0.9 && (du > 0 || dv > 0)) c = 7;
          pset(ku + du, kv + dv, z, c);
        }
      }
    }
    // Rotating dark pointer line on top face
    for (let s = 1.0; s <= 3.6; s += 0.4) {
      pset(ku + Math.cos(ang) * s, kv + Math.sin(ang) * s, zBase + kh + 0.3, 1);
    }
  }

  // Compact black isometric audio interface with 2 silver top knobs & dual green/yellow VU meters!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 18.0, hh = 11.5, H = 12.0;
    const l1 = Math.max(1, Math.min(6, Math.round(3.5 + 2.3 * Math.sin(ph * 2))));
    const l2 = Math.max(1, Math.min(6, Math.round(3.2 + 2.4 * Math.cos(ph * 3 + 0.8))));

    // 1. Main matte-black enclosure
    for (let z = 0; z <= H; z += 0.45) {
      const top = z >= H - 0.45;
      for (let v = -hh; v <= hh; v += 0.4) {
        for (let u = -hw; u <= hw; u += 0.4) {
          if (!inRR(u, v, hw, hh, 2.2)) continue;
          let c = 4;
          if (top) {
            if (!inRR(u, v, hw - 1.0, hh - 1.0, 1.5)) c = 5;
          } else {
            const onFL = v >= hh - 0.6;
            const onFR = u >= hw - 0.6;
            if (!onFL && !onFR && z > 0.6) continue;
            if (onFR) c = 2;
            else {
              c = z < 1.5 ? 2 : (z > H - 1.3 ? 4 : 3);
              // Front-left dual vertical VU LED meters recessed housing
              if (u >= 6.0 && u <= 14.5 && z >= 1.8 && z <= 10.6) {
                c = 6;
                for (let b = 0; b < 2; b++) {
                  const bu = b === 0 ? 7.6 : 11.6;
                  const lv = b === 0 ? l1 : l2;
                  if (u >= bu && u <= bu + 2.4) {
                    for (let s = 0; s < 6; s++) {
                      const sz = 2.6 + s * 1.3;
                      if (z >= sz && z <= sz + 0.85) {
                        if (s < lv) c = s <= 2 ? (s === lv - 1 ? 13 : 12) : (s <= 4 ? 14 : 15);
                        else c = 11;
                      }
                    }
                  }
                }
              }
              // Small front input jacks on left
              for (const ju of [-11.5, -4.5]) {
                if (Math.hypot(u - ju, z - 5.8) <= 2.1) {
                  c = Math.hypot(u - ju, z - 5.8) < 1.2 ? 6 : 8;
                }
              }
            }
          }
          pset(u, v, z, c);
        }
      }
    }

    // 2. Two plump silver cylindrical gain knobs mounted on top deck!
    drawTopKnob(-8.5, -0.5, H, -Math.PI * 0.75 + Math.sin(ph) * 0.55);
    drawTopKnob(5.5, -0.5, H, -Math.PI * 0.55 - Math.cos(ph) * 0.50);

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
return audiomixer_iso;
},
function(){
const condensermic_iso = (() => {
  // 卓上コンデンサーマイク（iso） 12fps・48コマ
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
    "#161a26", // 2 body deep shadow
    "#262c3e", // 3 body charcoal mid
    "#444e6c", // 4 body highlight
    "#6c7a9e", // 5 body bright rim
    "#525e76", // 6 mesh dark hole
    "#7e8eaa", // 7 mesh shadow silver
    "#b0c0da", // 8 mesh mid silver
    "#e2ecf8", // 9 mesh bright sheen
    "#ffffff", // 10 mesh pure white glint
    "#801620", // 11 red dim
    "#f23640", // 12 red bright
    "#ffc4c0", // 13 red peak glow
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 62.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.45 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.12;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // Fast hollow-shell isometric condenser mic with mesh head & pulsing red LED
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.cos(ph);
    const sheenAng = -0.8 + Math.sin(ph) * 0.7;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Short heavy circular isometric pedestal base (z=0..5.2, r=14.0)
    for (let z = 0; z <= 5.2; z += 0.65) {
      const top = z >= 4.55;
      const r = top ? 13.0 : 14.0;
      for (let v = -r; v <= r; v += 0.55) {
        for (let u = -r; u <= r; u += 0.55) {
          const d = Math.hypot(u, v);
          if (d > r) continue;
          if (!top && d < r - 1.5) continue;
          let c = top ? (u + v < -4 ? 5 : 4) : (u > 5 || z < 1.3 ? 2 : 3);
          if (top && d > r - 1.3) c = u + v < 0 ? 5 : 2;
          pset(u, v, z, c);
        }
      }
    }

    // 2. Short silver center stem + U-yoke cradle arms
    for (let z = 5.0; z <= 13.5; z += 0.7) {
      for (let v = -2.4; v <= 2.4; v += 0.6) {
        for (let u = -2.4; u <= 2.4; u += 0.6) {
          if (Math.hypot(u, v) <= 2.5) pset(u, v, z, u > 0.8 ? 7 : (u < -0.8 ? 9 : 8));
        }
      }
    }
    for (let s = -10.5; s <= 10.5; s += 0.6) {
      for (let z = 11.5; z <= 14.2; z += 0.7) {
        pset(s * 0.72, -s * 0.72, z, z > 13.4 ? 4 : 3);
        pset(s * 0.72 + 0.8, -s * 0.72 + 0.8, z, 2);
      }
    }
    for (const side of [-1, 1]) {
      const au = side * 7.6, av = -side * 7.6;
      for (let z = 13.0; z <= 27.0; z += 0.65) {
        pset(au, av, z, side < 0 ? 4 : 2);
        pset(au + 0.8, av + 0.8, z, side < 0 ? 3 : 2);
      }
      for (let dz = -1.6; dz <= 1.6; dz += 0.6) {
        pset(au + side * 1.4, av - side * 1.4, 25.0 + dz, 8);
      }
    }

    // 3. Matte-black cylindrical mic body (shell only!)
    const mr = 6.8;
    for (let z = 15.0; z <= 33.0; z += 0.6) {
      for (let a = 0; a < TAU; a += 0.08) {
        const u = Math.cos(a) * mr, v = Math.sin(a) * mr;
        let c = 3;
        if (a > 4.4 && a < 6.0) c = 5;
        else if (u < -1.5) c = 4;
        else if (u > 2.5 || v > 3.5) c = 2;
        if (v > mr - 2.6 && Math.hypot(u, z - 24.5) <= 1.9) {
          c = Math.hypot(u, z - 24.5) < 1.1 ? (pulse > 0.65 ? 13 : (pulse > 0.25 ? 12 : 11)) : (pulse > 0.55 ? 12 : 11);
        }
        pset(u, v, z, c);
      }
    }
    // Chrome collar ring
    for (let z = 33.0; z <= 35.2; z += 0.6) {
      for (let a = 0; a < TAU; a += 0.08) {
        const u = Math.cos(a) * 7.3, v = Math.sin(a) * 7.3;
        pset(u, v, z, u > 2.5 ? 7 : (u < -2.2 ? 10 : 9));
      }
    }

    // 4. Rounded silver wire-mesh capsule head (shell only!)
    const hr = 7.2;
    for (let z = 35.2; z <= 51.0; z += 0.5) {
      const capR = z > 44.0 ? Math.sqrt(Math.max(0, hr * hr - (z - 44.0) * (z - 44.0))) : hr;
      const topCap = z > 49.5;
      for (let a = 0; a < TAU; a += topCap ? 0.22 : 0.055) {
        const u = Math.cos(a) * capR, v = Math.sin(a) * capR;
        const ang = Math.atan2(v - u, u + v);
        const hole = (Math.floor(u + v + 40) % 2 === 0) && (Math.floor(z * 0.8) % 2 === 0);
        let da = ang - sheenAng;
        while (da > Math.PI) da -= TAU;
        while (da < -Math.PI) da += TAU;
        let c = 8;
        if (Math.abs(da) < 0.36) c = hole ? 9 : 10;
        else if (u > 2.2) c = hole ? 6 : 7;
        else if (u < -2.2) c = hole ? 8 : 9;
        else c = hole ? 6 : 8;
        pset(u, v, z, c);
      }
    }
    pset(0, 0, 51.0, 10);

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
return condensermic_iso;
},
function(){
const ringlight_iso = (() => {
  // 卓上リングライト（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [14, 16, 26];
  const POLE_DK = [24, 28, 42];
  const POLE_MID = [48, 56, 78];
  const POLE_HI = [98, 112, 146];
  const RING_RIM_DK = [58, 66, 86];
  const RING_RIM_HI = [128, 142, 174];

  const WARM_MID = [255, 206, 128];
  const WARM_HI = [255, 236, 186];
  const WARM_EDGE = [238, 162, 82];
  const COOL_MID = [244, 250, 255];
  const COOL_HI = [255, 255, 255];
  const COOL_EDGE = [194, 222, 248];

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

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 61.5;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.44 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.08;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  // Angled 3D isometric ring light standing on a slender black pole & weighted round base
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const temp = 0.5 - 0.5 * Math.cos((t / N) * TAU);
    const midCol = mix(WARM_MID, COOL_MID, temp);
    const hiCol = mix(WARM_HI, COOL_HI, temp);
    const edgeCol = mix(WARM_EDGE, COOL_EDGE, temp);

    colBuf.fill(0);
    zbuf.fill(-999);

    // 1. Round weighted black base (r=13.5, z=0..3.6)
    for (let z = 0; z <= 3.6; z += 0.45) {
      const top = z >= 3.1;
      for (let v = -13.5; v <= 13.5; v += 0.4) {
        for (let u = -13.5; u <= 13.5; u += 0.4) {
          if (Math.hypot(u, v) > 13.5) continue;
          pset(u, v, z, top ? (u + v < -4 ? POLE_HI : POLE_MID) : (u > 4 || z < 1.1 ? POLE_DK : POLE_MID));
        }
      }
    }

    // 2. Slender vertical stand pole + collar knob
    for (let z = 3.2; z <= 18.5; z += 0.5) {
      for (let v = -1.8; v <= 1.8; v += 0.45) {
        for (let u = -1.8; u <= 1.8; u += 0.45) {
          if (Math.hypot(u, v) <= 1.9) pset(u, v, z, u > 0.7 ? POLE_DK : (u < -0.7 ? POLE_HI : POLE_MID));
        }
      }
    }
    for (let z = 17.5; z <= 21.0; z += 0.5) {
      for (let v = -3.4; v <= 3.4; v += 0.45) {
        for (let u = -3.4; u <= 3.4; u += 0.45) {
          if (Math.hypot(u, v) <= 3.4) pset(u, v, z, z > 20.2 ? POLE_HI : (u > 1.2 ? POLE_DK : POLE_MID));
        }
      }
    }

    // 3. Standing luminous circular ring light angled in 2:1 iso (along u axis facing +v!)
    const R = 14.5, tubeR = 3.4, ringZ = 35.5;
    const steps = 110;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const ru = Math.cos(a) * R;
      const rz = ringZ + Math.sin(a) * R;
      for (let dv = -2.8; dv <= 2.2; dv += 0.5) {
        const front = dv >= 1.5;
        for (let dr = -tubeR; dr <= tubeR; dr += 0.45) {
          const nu = Math.cos(a) * (R + dr);
          const nz = ringZ + Math.sin(a) * (R + dr);
          let rgb;
          if (!front) {
            rgb = Math.sin(a) > 0.2 ? RING_RIM_HI : RING_RIM_DK;
          } else {
            const dTube = Math.abs(dr);
            if (dTube > tubeR - 0.9) rgb = Math.sin(a) > 0 ? RING_RIM_HI : RING_RIM_DK;
            else if (dTube < 1.1) rgb = hiCol;
            else if (dTube < 2.0) rgb = midCol;
            else rgb = edgeCol;
          }
          pset(nu, dv, nz, rgb);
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
return ringlight_iso;
},
function(){
const ssddrive_iso = (() => {
  // 外付けSSD（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [10, 14, 28];
  const RIGHT_WALL = [14, 22, 46];
  const LEFT_WALL = [20, 34, 68];
  const BASE = [30, 48, 92];
  const GROOVE = [18, 30, 62];
  const RIM_HI = [78, 108, 168];
  const SHEEN = [194, 224, 255];
  const WHITE = [255, 255, 255];
  const LED_OFF = [22, 46, 98];
  const LED_ON = [76, 188, 255];
  const LED_HOT = [228, 250, 255];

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
  function inRR(u, v, hw, hh, r) {
    const cu = Math.max(-hw + r, Math.min(hw - r, u));
    const cv = Math.max(-hh + r, Math.min(hh - r, v));
    return (u - cu) * (u - cu) + (v - cv) * (v - cv) <= r * r;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 43.0;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 0.35;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  // Slim rounded dark-navy aluminum portable SSD in crisp 2:1 iso (no cables!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ledBlink = (t >= 0 && t < 3) || (t >= 6 && t < 9) || (t >= 12 && t < 15);
    const ledHot = (t === 1 || t === 7 || t === 13);
    const sweep = -28 + ((t / N) + 0.30) % 1 * 58;
    colBuf.fill(0);
    zbuf.fill(-999);

    const hw = 19.5, hh = 11.2, H = 6.2;

    for (let z = 0; z <= H; z += 0.45) {
      const top = z >= H - 0.45;
      for (let v = -hh; v <= hh; v += 0.35) {
        for (let u = -hw; u <= hw; u += 0.35) {
          if (!inRR(u, v, hw, hh, 4.0)) continue;
          let rgb = BASE;
          if (top) {
            if (!inRR(u, v, hw - 1.0, hh - 1.0, 3.2)) rgb = u + v < 0 ? SHEEN : RIM_HI;
            else {
              // Subtle brushed grip grooves across top aluminum lid
              if (u >= -12 && u <= 7 && (Math.abs(v + 5.2) < 0.7 || Math.abs(v + 1.8) < 0.7 || Math.abs(v - 1.8) < 0.7 || Math.abs(v - 5.2) < 0.7)) {
                rgb = GROOVE;
              }
              // Diagonal metallic white sheen sweeping smoothly across top surface
              const d = Math.abs((u - v * 0.65) - sweep);
              if (d < 2.0) rgb = mix(rgb, WHITE, 0.86);
              else if (d < 5.0) rgb = mix(rgb, SHEEN, (5.0 - d) / 3.0 * 0.58);

              // Blue blinking communication LED near right end
              const ld = Math.hypot(u - 12.5, v - 0.0);
              if (ld <= 1.8) rgb = ledHot ? LED_HOT : (ledBlink ? LED_ON : LED_OFF);
              else if (ledBlink && ld <= 3.0) rgb = mix(rgb, LED_ON, 0.45);
            }
          } else {
            const onFR = u > hw - 1.2;
            const onFL = v > hh - 1.2;
            if (!onFR && !onFL && z > 0.6) continue;
            rgb = onFR ? RIGHT_WALL : LEFT_WALL;
            // Small recessed USB-C port seam on right side edge (no cable)
            if (onFR && Math.abs(v) < 2.8 && z > 2.0 && z < 4.2) rgb = K_OUT;
          }
          pset(u, v, z, rgb);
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
return ssddrive_iso;
},
function(){
const devboard_iso = (() => {
  // シングルボード計算機（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c1612", // 1 K dark outline
    "#12482a", // 2 PCB dark right wall
    "#1c7e42", // 3 PCB emerald top
    "#36ae5c", // 4 PCB bevel / left wall
    "#62d67e", // 5 bright copper trace
    "#ae7c18", // 6 gold dark
    "#f8ce48", // 7 gold bright
    "#121620", // 8 chip matte black
    "#30384c", // 9 chip top bevel
    "#525e7a", // 10 chip specular
    "#606e88", // 11 silver dark wall
    "#a8b8d2", // 12 silver mid
    "#e8f2ff", // 13 silver bright top
    "#14522c", // 14 green LED dim
    "#60ff8a", // 15 green LED bright
    "#7c181e", // 16 red LED dim
    "#ff4c52", // 17 red LED bright
    "#ffe8e0", // 18 LED hot flash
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
  function box(u0, v0, u1, v1, z0, z1, cT, cL, cR) {
    for (let z = z0; z <= z1; z += 0.5) {
      const top = z >= z1 - 0.45;
      for (let v = v0; v <= v1; v += 0.4) {
        for (let u = u0; u <= u1; u += 0.4) {
          if (!top && v < v1 - 0.5 && u < u1 - 0.5) continue;
          pset(u, v, z, top ? cT : (u >= u1 - 0.5 ? cR : cL));
        }
      }
    }
  }

  // True 2:1 isometric emerald green single-board computer PCB
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gOn = (t % 8) < 4;
    const rOn = !gOn;
    const hot = (t % 4) === 0;
    grid.fill(0);
    zbuf.fill(-999);

    const hw = 18.0, hh = 13.5, H = 3.2;

    // 1. Emerald green PCB slab with mounting hole rings & etched copper traces
    for (let z = 0; z <= H; z += 0.5) {
      const top = z >= H - 0.45;
      for (let v = -hh; v <= hh; v += 0.35) {
        for (let u = -hw; u <= hw; u += 0.35) {
          if (!inRR(u, v, hw, hh, 2.2)) continue;
          let punched = false;
          let c = top ? 3 : (u > hw - 1.5 ? 2 : 4);
          if (top) {
            if (!inRR(u, v, hw - 0.9, hh - 0.9, 1.5)) c = u + v < 0 ? 5 : 4;
            // Subtle copper trace lines
            if ((Math.abs(v) < 0.5 && (u < -6 || u > 6)) ||
                (Math.abs(u) < 0.5 && (v < -5 || v > 5)) ||
                (Math.abs(v - 6.5) < 0.4 && u > -10 && u < 10)) c = 5;
            // Gold corner mounting hole rings
            for (const [hu, hv] of [[-14.5, -10.0], [14.5, -10.0], [-14.5, 10.0], [14.5, 10.0]]) {
              const d = Math.hypot(u - hu, v - hv);
              if (d < 0.9) { punched = true; break; }
              if (d <= 2.0) c = u - hu + v - hv < 0 ? 7 : 6;
            }
          }
          if (!punched) pset(u, v, z, c);
        }
      }
    }

    // 2. Back GPIO silver pin header block
    box(-10.0, -11.5, 8.0, -8.2, H, H + 2.0, 8, 8, 8);
    for (let pu = -9.0; pu <= 7.0; pu += 2.2) {
      box(pu - 0.3, -10.9, pu + 0.3, -10.3, H + 2.0, H + 4.4, 13, 12, 11);
      box(pu - 0.3, -9.4, pu + 0.3, -8.8, H + 2.0, H + 4.4, 13, 12, 11);
    }

    // 3. Right-edge brushed silver I/O port housings
    box(11.0, -6.5, 18.2, 0.5, H, H + 5.8, 13, 12, 11);
    box(11.0, 2.2, 17.6, 8.2, H, H + 4.5, 13, 12, 11);

    // 4. Small silver capacitor block on left
    box(-14.5, -4.5, -9.5, 0.5, H, H + 3.2, 13, 12, 11);

    // 5. Central black square CPU IC chip with silver gull-wing pins
    for (let s = -4.2; s <= 4.2; s += 1.6) {
      box(s - 0.3, 4.6, s + 0.3, 6.0, H, H + 0.8, 12, 11, 11);
      box(s - 0.3, -6.0, s + 0.3, -4.6, H, H + 0.8, 12, 11, 11);
      box(4.6, s - 0.3, 6.0, s + 0.3, H, H + 0.8, 12, 11, 11);
      box(-6.0, s - 0.3, -4.6, s + 0.3, H, H + 0.8, 12, 11, 11);
    }
    box(-4.8, -4.8, 4.8, 4.8, H, H + 2.8, 9, 8, 1);
    box(-3.0, -3.0, 2.0, -1.8, H + 2.8, H + 3.1, 10, 10, 10);

    // 6. Alternating blinking green & red status LEDs on left edge
    box(-14.8, 4.2, -11.6, 6.4, H, H + 1.4, gOn ? (hot ? 18 : 15) : 14, 14, 14);
    box(-14.8, 1.0, -11.6, 3.2, H, H + 1.4, rOn ? (hot ? 18 : 17) : 16, 16, 16);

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
return devboard_iso;
},
function(){
const ergomouse_iso = (() => {
  // 縦型エルゴマウス（iso） 12fps・48コマ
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
    "#0a0c16", // 1 K dark outline
    "#161a26", // 2 deep shadow base
    "#262c3e", // 3 black grip body
    "#424c66", // 4 charcoal bevel
    "#7682a0", // 5 slate-gray thumb saddle
    "#aab8d4", // 6 gray highlight ridge
    "#52607a", // 7 wheel groove shadow
    "#b0c0da", // 8 wheel mid silver
    "#f4f8ff", // 9 wheel top specular
    "#144aa8", // 10 blue LED dim
    "#36a4ff", // 11 blue LED bright
    "#cef4ff", // 12 blue LED pulse peak
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 38.5, cy = 61.0;

  function pset(u, v, z, c) {
    const x = Math.round(cx + (u - v * 0.85));
    const y = Math.round(cy + (u * 0.44 + v * 0.44) - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u * 0.65 + v + z * 0.25;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      grid[i] = c;
    }
  }

  // Sculpted chunky vertical handshake ergonomic mouse (~78% occ, fast shell rendering)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.cos(ph);
    const wShift = Math.floor((t / N) * 12) % 3;
    grid.fill(0);
    zbuf.fill(-999);

    // 1. Wide ergonomic flat base plate
    for (let z = 0; z <= 4.2; z += 1.0) {
      const top = z >= 3.2;
      for (let v = -15.5; v <= 15.5; v += 0.7) {
        for (let u = -21.5; u <= 22.5; u += 0.7) {
          const nu = u / 22.0, nv = v / 15.5;
          const d2 = nu * nu + nv * nv;
          if (d2 > 1.0) continue;
          if (!top && d2 < 0.76) continue;
          pset(u, v, z, top ? 4 : (nu > 0.35 || z < 1.2 ? 2 : 3));
        }
      }
    }

    // 2. Asymmetrical vertical grip shell rising high with curved palm & sculpted thumb scoop
    const H = 45.0;
    for (let z = 3.6; z <= H; z += 0.65) {
      const vz = (z - 3.6) / (H - 3.6);
      const uMid = 3.0 + Math.sin(vz * Math.PI * 0.58) * 4.5;
      const uHalf = (1.0 - Math.pow(vz, 1.55) * 0.58) * 17.5;
      const vCenter = -1.0 - Math.sin(vz * Math.PI * 0.7) * 1.5;
      const vHalf = (1.0 - Math.pow(vz, 1.75) * 0.50) * 11.8;

      const cap = vz > 0.94;
      for (let a = 0; a < TAU; a += 0.06) {
        const nu = Math.cos(a), nv = Math.sin(a);
        const u = uMid + nu * uHalf;
        const v = vCenter + nv * vHalf;
        let c = 3;
        if (nv > 0.25 && nu < 0.35 && vz < 0.85) {
          c = (vz > 0.55 || nu < -0.35) ? 6 : 5;
          if (vz > 0.20 && vz < 0.50 && Math.abs(nu) < 0.38) c = 4;
        } else if (nu > 0.55) {
          c = 2;
        } else if (vz > 0.84) {
          c = 5;
        }
        if (Math.abs(nv - 0.1) < 0.09 && nu > 0.28 && vz > 0.1 && vz < 0.9) c = 2;
        const ledPos = 0.05 + Math.sin(vz * Math.PI) * 0.12;
        if (Math.abs(nu - ledPos) < 0.13 && nv > 0.1 && vz > 0.04 && vz < 0.96) {
          c = glow > 0.65 ? 12 : (glow > 0.25 ? 11 : 10);
        }
        pset(u, v, z, c);
        if (cap) pset(uMid + nu * uHalf * 0.5, vCenter + nv * vHalf * 0.5, z, 5);
      }
      if (vz > 0.97) pset(uMid, vCenter, z, 6);
    }

    // 3. Prominent silver notched scroll wheel on upper-right button slope
    for (let dz = -6.5; dz <= 6.5; dz += 0.6) {
      for (let du = -2.6; du <= 3.2; du += 0.6) {
        const d = Math.hypot((du - 0.3) / 3.0, dz / 6.5);
        if (d > 1.0) continue;
        const groove = ((Math.floor(dz + 8) + wShift) % 3) === 0;
        let c = groove ? 7 : 8;
        if (dz > 2.2 && !groove) c = 9;
        else if (du > 1.8) c = 7;
        for (let dv = -2.2; dv <= 2.2; dv += 0.8) {
          pset(17.5 + du, dv - 2.0, 27.5 + dz, c);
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
return ergomouse_iso;
}
]);
