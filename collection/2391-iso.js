window.pixelBatch("2391-iso",[
function(){
const dotpattern_iso = (() => {
  // ドットパターンパネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [8, 12, 26];
  const BG_TOP = [18, 26, 56];
  const BG_BOT = [12, 18, 40];
  const WALL_L = [16, 26, 54];
  const WALL_R = [10, 16, 36];
  const DOT_DIM = [36, 108, 178];
  const DOT_MID = [74, 182, 242];
  const DOT_HI = [164, 232, 255];
  const DOT_PEAK = [248, 254, 255];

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
  const cx = 39.5, cy = 35.5;
  const H = 16.0, THICK = 9;

  // Frameless thick 2:1 isometric diamond panel with diagonal pulsing dot grid
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);

    // 1. Thick extruded side skirts (left-front & right-front)
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 14; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5;
          const v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) {
            colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
          }
        }
      }
    }

    // 2. Top isometric diamond face mapped via exact inverse coordinates
    for (let y = 14; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5;
        const v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        const vg = (u + v + 2 * H) / (4 * H);
        let rgb = mix(BG_TOP, BG_BOT, Math.floor(vg * 5) / 4);
        if (u > H - 0.9 || v > H - 0.9) rgb = mix(rgb, DOT_DIM, 0.45);
        colBuf[y * S + x] = pack(rgb);
      }
    }

    // 3. 6x6 undulating glowing aqua dots laid across diamond plane
    const count = 6;
    const pitch = (H * 2 - 6.0) / (count - 1);
    const start = -H + 3.0;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        const du = start + c * pitch;
        const dv = start + r * pitch;
        const wave = 0.5 + 0.5 * Math.cos(ph - (r + c) * 0.62);
        const w = Math.pow(wave, 1.5);
        const rad = 1.05 + w * 1.15;
        const col = w > 0.72 ? mix(DOT_HI, DOT_PEAK, (w - 0.72) / 0.28)
                  : (w > 0.35 ? mix(DOT_MID, DOT_HI, (w - 0.35) / 0.37)
                  : mix(DOT_DIM, DOT_MID, w / 0.35));

        const sx = cx + (du - dv);
        const sy = cy + (du + dv) * 0.5 - w * 1.6;
        const rx = rad * 1.25;
        const ry = rad * 0.78;
        for (let py = Math.floor(sy - ry - 1); py <= Math.ceil(sy + ry + 1); py++) {
          for (let px = Math.floor(sx - rx - 1); px <= Math.ceil(sx + rx + 1); px++) {
            const d = Math.hypot((px - sx) / rx, (py - sy) / ry);
            if (d <= 1.0 && px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
              const rgb = (px < sx && py < sy && w > 0.45) ? DOT_PEAK : col;
              colBuf[py * S + px] = pack(rgb);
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
return dotpattern_iso;
},
function(){
const gridspace_iso = (() => {
  // グリッド空間パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [8, 12, 28];
  const WALL_L = [14, 24, 58];
  const WALL_R = [8, 14, 34];
  const FLOOR_FAR = [18, 34, 82];
  const FLOOR_NEAR = [8, 14, 36];
  const GRID_FAR = [62, 162, 232];
  const GRID_NEAR = [118, 224, 255];
  const HORIZON = [214, 248, 255];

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
  const cx = 39.5, cy = 35.5;
  const H = 16.0, THICK = 9;

  // Thick isometric diamond slab displaying rushing perspective cyan grid toward back apex
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const scroll = (t / N) * 2;
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * TAU);
    colBuf.fill(0);

    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 14; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5;
          const v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) {
            let rgb = dx < 0 ? WALL_L : WALL_R;
            if (dz === 2 && ((Math.abs(x - cx) % 10) < 2)) rgb = GRID_FAR;
            colBuf[y * S + x] = pack(rgb);
          }
        }
      }
    }

    for (let y = 14; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5;
        const v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;

        // Normalized depth from back corner (u=-H,v=-H -> 0) to front corner (u=+H,v=+H -> 1)
        const fz = (u + v + 2 * H) / (4 * H);
        let rgb = mix(FLOOR_FAR, FLOOR_NEAR, fz);

        // Smooth scrolling isometric square grid moving forward along +u and +v!
        const fu = (((u / 5.4) - scroll * 0.5) % 1 + 1) % 1;
        const fv = (((v / 5.4) - scroll * 0.5) % 1 + 1) % 1;
        const du = Math.min(fu, 1 - fu);
        const dv = Math.min(fv, 1 - fv);
        const thick = 0.08 + fz * 0.035;
        if (du < thick || dv < thick) {
          rgb = mix(GRID_FAR, GRID_NEAR, fz);
        }

        // Back horizon glow pulsing near top apex (u=-H, v=-H)
        if (fz < 0.34) {
          const glow = (1 - fz / 0.34) * (0.45 + 0.35 * pulse);
          rgb = mix(rgb, HORIZON, glow);
        }
        colBuf[y * S + x] = pack(rgb);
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
return gridspace_iso;
},
function(){
const cybercircuit_iso = (() => {
  // サイバー回路パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c122a", // 1 base deep navy / outline
    "#121c3a", // 2 micro-grid tile
    "#125672", // 3 trace dark / right wall
    "#20a8bc", // 4 trace mid teal-cyan
    "#62e8f0", // 5 trace bright
    "#eeffff", // 6 white signal pulse
    "#16768a", // 7 pad rim dim
    "#4ce0e8", // 8 pad rim lit
    "#142046", // 9 slab left wall
    "#0a1026", // 10 slab right wall
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function expandPath(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [u, v] = pts[i];
      const [tu, tv] = pts[i + 1];
      const du = Math.sign(tu - u), dv = Math.sign(tv - v);
      while (u !== tu || v !== tv) {
        out.push([u, v]);
        if (u !== tu) u += du;
        else if (v !== tv) v += dv;
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // Orthogonal PCB traces in integer (u, v) space inside [-15, 15]
  const paths = [
    expandPath([[-15, -9], [-5, -9], [-5, -3], [5, -3], [5, -9], [11, -9]]),
    expandPath([[-15, 1], [-8, 1], [-8, 6], [2, 6], [2, 0], [10, 0]]),
    expandPath([[-8, 15], [-8, 11], [6, 11], [6, 8], [12, 8]]),
  ];
  const terms = [[11, -9], [10, 0], [12, 8]];
  const deco = [
    expandPath([[-15, -4], [-11, -4], [-11, -13], [0, -13], [0, -15]]),
    expandPath([[15, -5], [12, -5], [12, 4], [15, 4]]),
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5, cy = 35.5;
  const H = 16.0, THICK = 9;

  function drawIsoPt(u, v, z, c, w) {
    const sx = Math.round(cx + (u - v));
    const sy = Math.round(cy + (u + v) * 0.5 - z);
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > w) continue;
        const px = sx + dx, py = sy + dy;
        if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) grid[py * S + px] = c;
      }
    }
  }

  // Isometric PCB diamond slab with racing white signals across 3 orthogonal traces!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Thick extruded navy PCB side skirts
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 14; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5;
          const v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) {
            grid[y * S + x] = dx < 0 ? 9 : 10;
          }
        }
      }
    }

    // 2. Top diamond PCB surface with micro-grid
    for (let y = 14; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5;
        const v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        const mg = (Math.floor(u + 40) % 6 === 0) || (Math.floor(v + 40) % 6 === 0);
        grid[y * S + x] = mg ? 2 : 1;
      }
    }

    // 3. Dim edge traces + main teal-cyan circuit traces
    for (const dp of deco) for (const [u, v] of dp) drawIsoPt(u, v, 0, 3, 0);
    for (const path of paths) {
      for (const [u, v] of path) drawIsoPt(u, v, 0, 4, 1);
    }

    // 4. White signal pulses racing sequentially across the 3 traces
    const segLen = 16;
    const activeIdx = Math.floor(t / segLen) % 3;
    const localU = (t % segLen) / segLen;
    for (let p = 0; p < 3; p++) {
      const path = paths[p];
      let padLit = 0;
      if (p === activeIdx) {
        const head = Math.floor(localU * (path.length + 8));
        for (let k = 10; k >= 0; k--) {
          const i = head - k;
          if (i < 0 || i >= path.length) continue;
          const [u, v] = path[i];
          drawIsoPt(u, v, 0, k <= 2 ? 6 : (k <= 5 ? 5 : 4), k <= 2 ? 1 : 0);
        }
        if (head >= path.length - 2) padLit = 1;
      } else if (p === (activeIdx + 2) % 3 && localU < 0.35) {
        padLit = 1 - localU / 0.35;
      }

      // Circular via terminal pad on diamond surface
      const [tu, tv] = terms[p];
      const sx = cx + (tu - tv), sy = cy + (tu + tv) * 0.5;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx / 3.2, dy / 2.0);
          if (d <= 1.0) {
            let c;
            if (d <= 0.42) c = padLit > 0.3 ? 6 : 1;
            else if (padLit > 0.5) c = d <= 0.72 ? 6 : 8;
            else if (padLit > 0.15) c = 8;
            else c = d <= 0.72 ? 4 : 7;
            grid[Math.round(sy + dy) * S + Math.round(sx + dx)] = c;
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
return cybercircuit_iso;
},
function(){
const starrypanel_iso = (() => {
  // 星空パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [6, 8, 22];
  const SKY_BANDS = [
    [10, 14, 34],
    [14, 20, 48],
    [18, 28, 64],
    [24, 38, 82],
    [32, 50, 102],
  ];
  const WALL_L = [18, 26, 56];
  const WALL_R = [10, 14, 34];
  const WHITE = [255, 255, 255];
  const ICE = [184, 224, 255];
  const GOLD = [255, 218, 92];
  const GOLD_DIM = [194, 152, 62];
  const STAR_DIM = [118, 142, 188];

  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }

  const STARS = [
    { u: -10, v: -8, big: 2, gold: true, p: 0.0 },
    { u: 4, v: -11, big: 1, gold: false, p: 0.25 },
    { u: -3, v: 0, big: 1, gold: false, p: 0.55 },
    { u: 11, v: -2, big: 2, gold: false, p: 0.15 },
    { u: -11, v: 6, big: 1, gold: true, p: 0.72 },
    { u: 1, v: 7, big: 2, gold: true, p: 0.42 },
    { u: 8, v: 10, big: 1, gold: false, p: 0.85 },
    { u: -4, v: 12, big: 1, gold: false, p: 0.12 },
    { u: -13, v: -1, big: 0, gold: false, p: 0.3 },
    { u: -5, v: -12, big: 0, gold: false, p: 0.6 },
    { u: 0, v: -6, big: 0, gold: true, p: 0.1 },
    { u: 8, v: -6, big: 0, gold: false, p: 0.48 },
    { u: 13, v: -8, big: 0, gold: false, p: 0.8 },
    { u: -6, v: 4, big: 0, gold: false, p: 0.9 },
    { u: 5, v: 3, big: 0, gold: false, p: 0.22 },
    { u: 12, v: 4, big: 0, gold: true, p: 0.5 },
  ];

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const cx = 39.5, cy = 35.5;
  const H = 16.0, THICK = 9;

  function putStar(sx, sy, rgb) {
    const x = Math.round(sx), y = Math.round(sy);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const dx = x - cx, dy = y - cy;
    const u = dy + dx * 0.5, v = dy - dx * 0.5;
    if (Math.abs(u) <= H - 0.5 && Math.abs(v) <= H - 0.5) colBuf[y * S + x] = pack(rgb);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const uA = t / N;
    colBuf.fill(0);

    // 1. Thick extruded midnight-navy slab skirts
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 14; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
        }
      }
    }

    // 2. Banded dithered night sky diamond top
    for (let y = 14; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        const f = (u + v + 2 * H) / (4 * H) * (SKY_BANDS.length - 1);
        const bi = Math.min(SKY_BANDS.length - 2, Math.floor(f));
        const frac = f - bi;
        const useNext = frac > 0.7 || (frac > 0.3 && ((x + y) & 1) === 0);
        colBuf[y * S + x] = pack(SKY_BANDS[useNext ? bi + 1 : bi]);
      }
    }

    // 3. Gently twinkling white & golden stars on top diamond plane
    for (const st of STARS) {
      const sx = cx + (st.u - st.v);
      const sy = cy + (st.u + st.v) * 0.5;
      const tw = 0.5 + 0.5 * Math.cos((uA + st.p) * TAU);
      const bright = tw > 0.55;
      const peak = tw > 0.85;
      const core = st.gold ? (peak ? WHITE : (bright ? GOLD : GOLD_DIM)) : (bright ? WHITE : ICE);
      const arm = st.gold ? GOLD_DIM : STAR_DIM;
      if (st.big === 0) putStar(sx, sy, bright ? core : STAR_DIM);
      else if (st.big === 1) {
        putStar(sx, sy, core);
        if (bright) {
          putStar(sx - 1, sy, arm); putStar(sx + 1, sy, arm);
          putStar(sx, sy - 1, arm); putStar(sx, sy + 1, arm);
        }
      } else {
        putStar(sx, sy, peak ? WHITE : core);
        putStar(sx - 1, sy, core); putStar(sx + 1, sy, core);
        putStar(sx, sy - 1, core); putStar(sx, sy + 1, core);
        if (bright) {
          putStar(sx - 2, sy, arm); putStar(sx + 2, sy, arm);
          putStar(sx, sy - 2, arm); putStar(sx, sy + 2, arm);
        }
      }
    }

    // 4. Crisp shooting star streaking top-right -> bottom-left across diamond!
    const su = (uA + 0.16) % 1;
    if (su < 0.44) {
      const p = su / 0.44;
      const hu = 11 - p * 23;
      const hv = -12 + p * 23;
      for (let k = 10; k >= 0; k--) {
        const sx = cx + (hu + k * 0.72 - (hv - k * 0.72));
        const sy = cy + (hu + k * 0.72 + (hv - k * 0.72)) * 0.5;
        const col = k <= 2 ? WHITE : (k <= 5 ? ICE : STAR_DIM);
        putStar(sx, sy, col);
        if (k <= 1) putStar(sx + 1, sy, WHITE);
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
return starrypanel_iso;
},
function(){
const hexmesh_iso = (() => {
  // 六角格子パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [10, 18, 38];
  const WALL_L = [20, 42, 82];
  const WALL_R = [12, 24, 52];
  const CELL_BASE = [18, 34, 68];
  const CELL_LIT = [62, 134, 206];
  const WALL_BASE = [44, 118, 178];
  const WALL_LIT = [174, 232, 255];
  const PEAK = [242, 252, 255];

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

  const R = 4.6;
  const wHex = Math.sqrt(3) * R;
  const hHex = 1.5 * R;

  function nearestHex(px, py) {
    let bestD = Infinity, bestCx = 0, bestCy = 0;
    const row0 = Math.round(py / hHex);
    for (let r = row0 - 1; r <= row0 + 1; r++) {
      const hy = r * hHex;
      const off = (r & 1) ? wHex * 0.5 : 0;
      const col0 = Math.round((px - off) / wHex);
      for (let c = col0 - 1; c <= col0 + 1; c++) {
        const hx = c * wHex + off;
        const d = Math.hypot(px - hx, py - hy);
        if (d < bestD) { bestD = d; bestCx = hx; bestCy = hy; }
      }
    }
    const lx = Math.abs(px - bestCx);
    const ly = Math.abs(py - bestCy);
    const edgeDist = R * 0.866 - Math.max(lx, lx * 0.5 + ly * 0.866);
    return { edgeDist, centerDist: Math.hypot(bestCx, bestCy) };
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const cx = 39.5, cy = 35.5;
  const H = 16.0, THICK = 9;

  // Isometric diamond slab mapped with cyan honeycomb lattice & outward radial pulse wave!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rippleR = (t / N) * 26;
    colBuf.fill(0);

    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 14; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
        }
      }
    }

    for (let y = 14; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        const info = nearestHex(u, v);
        let dr = Math.abs(info.centerDist - rippleR);
        dr = Math.min(dr, Math.abs(info.centerDist - (rippleR - 26)), Math.abs(info.centerDist - (rippleR + 26)));
        const glow = dr < 6.2 ? Math.cos((dr / 6.2) * Math.PI * 0.5) : 0;

        const rgb = info.edgeDist < 0.72
          ? (glow > 0.65 ? PEAK : mix(WALL_BASE, WALL_LIT, glow))
          : mix(CELL_BASE, CELL_LIT, glow * 0.72);
        colBuf[y * S + x] = pack(rgb);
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
return hexmesh_iso;
},
function(){
const datarain_iso = (() => {
  // データ光流パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [6, 8, 18];
  const BG = [8, 12, 24];
  const BG_STRIPE = [14, 20, 36];
  const WALL_L = [12, 18, 34];
  const WALL_R = [6, 10, 22];
  const WHITE = [242, 255, 248];
  const G_STEPS = [[16, 72, 48], [28, 138, 82], [62, 218, 126], [148, 255, 184]];
  const C_STEPS = [[16, 68, 108], [28, 138, 188], [72, 212, 242], [172, 244, 255]];

  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }

  const COLS = [
    { u: -13, speed: 2, offset: 3,  cyan: false, tail: 6 },
    { u: -9,  speed: 1, offset: 14, cyan: true,  tail: 7 },
    { u: -5,  speed: 3, offset: 8,  cyan: false, tail: 5 },
    { u: -1,  speed: 2, offset: 22, cyan: true,  tail: 6 },
    { u: 3,   speed: 1, offset: 5,  cyan: false, tail: 7 },
    { u: 7,   speed: 3, offset: 17, cyan: false, tail: 5 },
    { u: 11,  speed: 2, offset: 11, cyan: true,  tail: 6 },
    { u: 14,  speed: 1, offset: 20, cyan: true,  tail: 6 },
  ];

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const cx = 39.5, cy = 35.5;
  const H = 16.0, THICK = 9;

  // Isometric obsidian-navy diamond slab with glowing falling green/cyan data streams!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.fill(0);

    // 1. Thick extruded side skirts
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 14; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
        }
      }
    }

    // 2. Top diamond surface
    for (let y = 14; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        colBuf[y * S + x] = pack((Math.floor(u + 40) % 4 === 0) ? BG_STRIPE : BG);
      }
    }

    // 3. Falling glowing square droplets marching along +v streams across the diamond
    const slots = 16;
    for (const col of COLS) {
      const steps = col.cyan ? C_STEPS : G_STEPS;
      const headIdx = Math.floor(((col.offset + (t * col.speed) / 3) % slots + slots) % slots);
      for (let k = col.tail; k >= 0; k--) {
        const s = (headIdx - k + slots) % slots;
        const pv = -H + s * (H * 2 / slots) + 1.0;
        const rgb = k === 0 ? WHITE : steps[Math.max(0, Math.min(3, Math.floor((1 - k / col.tail) * 4)))];
        const p32 = pack(rgb);
        const sx = Math.round(cx + (col.u - pv));
        const sy = Math.round(cy + (col.u + pv) * 0.5);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const px = sx + dx, py = sy + dy;
            if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
            const tu = (py - cy) + (px - cx) * 0.5;
            const tv = (py - cy) - (px - cx) * 0.5;
            if (Math.abs(tu) <= H - 0.3 && Math.abs(tv) <= H - 0.3) colBuf[py * S + px] = p32;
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
return datarain_iso;
},
function(){
const neonhorizon_iso = (() => {
  // ネオン地平線パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [12, 8, 28];
  const WALL_L = [26, 14, 58];
  const WALL_R = [14, 8, 34];
  const FLOOR_FAR = [28, 12, 62];
  const FLOOR_NEAR = [12, 10, 30];
  const GRID_CYAN = [72, 224, 248];
  const GRID_BRIGHT = [184, 248, 255];
  const SKY_HZ = [148, 44, 118];
  const SUN_TOP = [255, 228, 124];
  const SUN_MID = [255, 134, 96];
  const SUN_BOT = [228, 62, 118];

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
  const cx = 39.5, cy = 44.5;
  const H = 16.0, THICK = 9;

  // Isometric synthwave tile: rushing cyan neon floor + striped retro sunset rising behind the back ridge!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const scroll = (t / N) * 2;
    colBuf.fill(0);

    // 1. Floating striped retro peach-orange sunset sun rising behind back edge of diamond
    const sunCx = 39.5, sunCy = 27.5, sunR = 14.2;
    for (let y = Math.floor(sunCy - sunR); y <= Math.ceil(sunCy + sunR); y++) {
      for (let x = Math.floor(sunCx - sunR); x <= Math.ceil(sunCx + sunR); x++) {
        if (Math.hypot(x - sunCx, y - sunCy) > sunR) continue;
        const sv = (y - (sunCy - sunR)) / (sunR * 2);
        const waveOffset = Math.sin(ph) * 0.7;
        const stripeMod = ((y + waveOffset) % 3.6 + 3.6) % 3.6;
        const cutWidth = sv > 0.44 ? (sv - 0.44) * 3.1 : 0;
        if (stripeMod >= cutWidth) {
          const rgb = sv < 0.5 ? mix(SUN_TOP, SUN_MID, sv / 0.5) : mix(SUN_MID, SUN_BOT, (sv - 0.5) / 0.5);
          colBuf[y * S + x] = pack(rgb);
        }
      }
    }

    // 2. Thick extruded purple-navy isometric diamond slab skirts
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 24; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
        }
      }
    }

    // 3. Top isometric neon floor rushing toward viewer with magenta horizon reflection
    for (let y = 24; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        const fz = (u + v + 2 * H) / (4 * H);
        let rgb = fz < 0.25 ? mix(SKY_HZ, FLOOR_FAR, fz / 0.25) : mix(FLOOR_FAR, FLOOR_NEAR, (fz - 0.25) / 0.75);

        const fu = (((u / 5.4) - scroll * 0.5) % 1 + 1) % 1;
        const fv = (((v / 5.4) - scroll * 0.5) % 1 + 1) % 1;
        const du = Math.min(fu, 1 - fu);
        const dv = Math.min(fv, 1 - fv);
        if (du < 0.085 || dv < 0.085) {
          rgb = fz < 0.28 ? GRID_BRIGHT : GRID_CYAN;
        }
        colBuf[y * S + x] = pack(rgb);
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
return neonhorizon_iso;
},
function(){
const radargrid_iso = (() => {
  // レーダー網パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [8, 28, 18];
  const WALL_L = [14, 48, 28];
  const WALL_R = [8, 28, 18];
  const BG_DK = [10, 36, 22];
  const BG_MID = [16, 56, 34];
  const GRID_LN = [36, 134, 72];
  const BEAM = [118, 255, 152];
  const BEAM_HEAD = [226, 255, 234];
  const BLIP_HOT = [255, 255, 255];
  const BLIP_GLOW = [96, 255, 146];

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

  const BLIPS = [
    { u: 9.0, v: -8.0, ang: Math.atan2(-8.0, 9.0) },
    { u: -10.5, v: 6.5, ang: Math.atan2(6.5, -10.5) },
  ];

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const cx = 39.5, cy = 36.5;
  const R = 21.5, THICK = 9;

  // Thick circular 2:1 isometric deep-green radar disc slab!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAng = -Math.PI * 0.4 + (t / N) * TAU;
    colBuf.fill(0);

    // 1. Extruded dark-green cylinder skirt
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 16; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.hypot(u, v) <= R) {
            colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
          }
        }
      }
    }

    // 2. Top circular radar scope face mapped cleanly onto 2:1 iso plane
    for (let y = 16; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        const d = Math.hypot(u, v);
        if (d > R) continue;
        let rgb = d < R * 0.65 ? BG_MID : BG_DK;

        const a = Math.atan2(v, u);
        let delta = sweepAng - a;
        while (delta < 0) delta += TAU;
        while (delta >= TAU) delta -= TAU;
        if (delta < 1.25) {
          rgb = mix(rgb, BEAM, Math.pow(1 - delta / 1.25, 1.8) * 0.55);
        }
        if (Math.abs(d - 7.2) < 0.65 || Math.abs(d - 14.4) < 0.65 || Math.abs(u) < 0.55 || Math.abs(v) < 0.55) {
          rgb = mix(rgb, GRID_LN, 0.9);
        }
        if (d > R - 1.0) rgb = GRID_LN;
        if (delta < 0.08) rgb = delta < 0.03 ? BEAM_HEAD : BEAM;
        if (d < 1.7) rgb = BEAM;
        colBuf[y * S + x] = pack(rgb);
      }
    }

    // 3. Two bright glowing radar blips fading with phosphor afterglow
    for (const bp of BLIPS) {
      let delta = sweepAng - bp.ang;
      while (delta < 0) delta += TAU;
      while (delta >= TAU) delta -= TAU;
      const life = Math.max(0, 1 - delta / (Math.PI * 1.45));
      if (life <= 0.05) continue;

      const bx = cx + (bp.u - bp.v), by = cy + (bp.u + bp.v) * 0.5;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx / 1.3, dy);
          if (d > 2.4 + life) continue;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
          const prev = colBuf[py * S + px];
          if (!prev) continue;
          const bg = [prev & 255, (prev >> 8) & 255, (prev >> 16) & 255];
          const col = d <= 1.2 ? mix(bg, BLIP_HOT, Math.min(1, life * 1.4)) : mix(bg, BLIP_GLOW, life * 0.78);
          colBuf[py * S + px] = pack(col);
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
return radargrid_iso;
},
function(){
const pixelclouds_iso = (() => {
  // 青空雲パネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [24, 62, 118];
  const WALL_L = [48, 128, 206];
  const WALL_R = [30, 88, 162];
  const SKY_BANDS = [
    [62, 152, 232],
    [88, 178, 246],
    [122, 202, 255],
    [164, 224, 255],
  ];
  const SKY_SHAD = [58, 128, 198];
  const CL_HI = [255, 255, 255];
  const CL_MID = [226, 240, 255];
  const CL_SHAD = [156, 188, 226];

  function pack(rgb) {
    return (0xff000000 | rgb[0] | (rgb[1] << 8) | (rgb[2] << 16)) >>> 0;
  }

  const colBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S);
  const cx = 39.5, cy = 41.5;
  const H = 16.0, THICK = 9;
  const WRAP = 44.0;

  function pset(u, v, z, rgb) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const depth = u + v + z * 1.1;
    if (depth >= zbuf[i]) {
      zbuf[i] = depth;
      colBuf[i] = pack(rgb);
    }
  }

  function drawIsoCloud(baseU, baseV, zBase, scale, kind) {
    const puffs = kind === 0
      ? [[-3.5, 0, 5.2, 3.0, 2.8], [1.5, -0.5, 4.0, 2.8, 3.8]]
      : kind === 1
      ? [[-5.0, 0, 5.5, 3.6, 3.2], [0.0, -0.8, 4.8, 3.6, 4.8], [4.5, 0.5, 3.6, 2.8, 3.0]]
      : [[-6.5, 0.5, 6.2, 4.0, 3.6], [-0.5, -0.5, 5.8, 4.2, 5.6], [5.5, 0.2, 4.2, 3.2, 3.8]];

    for (const [pu, pv, ru, rv, rz] of puffs) {
      const cu = baseU + pu * scale;
      const cv = baseV + pv * scale;
      for (let dv = -rv; dv <= rv; dv += 0.55) {
        for (let du = -ru; du <= ru; du += 0.55) {
          const nu = du / ru, nv = dv / rv;
          if (nu * nu + nv * nv > 1.0) continue;
          const u = cu + du, v = cv + dv;
          if (Math.abs(u) > H - 0.8 || Math.abs(v) > H - 0.8) continue;
          pset(u, v, 0.1, SKY_SHAD);
          const h = Math.round(rz * Math.sqrt(Math.max(0, 1 - (nu * nu + nv * nv) * 0.65)));
          for (let dz = 0; dz <= h; dz += 0.7) {
            const rgb = dz >= h - 0.6 ? CL_HI : (dz < 1.5 || du > ru * 0.32 ? CL_SHAD : CL_MID);
            pset(u, v, zBase + dz, rgb);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.fill(0);
    zbuf.fill(-999);

    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 18; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) {
            colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
            zbuf[y * S + x] = -500;
          }
        }
      }
    }

    for (let y = 18; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        const f = (u + v + 2 * H) / (4 * H) * (SKY_BANDS.length - 1);
        const bi = Math.min(SKY_BANDS.length - 2, Math.floor(f));
        const frac = f - bi;
        const useNext = frac > 0.72 || (frac > 0.32 && ((x + y) & 1) === 0);
        colBuf[y * S + x] = pack(SKY_BANDS[useNext ? bi + 1 : bi]);
        zbuf[y * S + x] = u + v;
      }
    }

    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    const s3 = ((t * 3) / N) * WRAP;
    const wrapDraw = (startOff, bv, bz, sc, kind) => {
      const raw = startOff % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const bu = raw + sh - WRAP * 0.5;
        if (bu > -H - 8 && bu < H + 8) drawIsoCloud(bu, bv, bz, sc, kind);
      }
    };
    wrapDraw(10 + s1, -9.0, 2.2, 0.9, 0);
    wrapDraw(26 + s2, -0.5, 3.0, 0.95, 1);
    wrapDraw(8 + s3, 8.2, 3.8, 1.0, 2);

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
return pixelclouds_iso;
},
function(){
const prismwave_iso = (() => {
  // 光波グラデパネル（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const K_OUT = [18, 12, 42];
  const TOP_BG = [34, 24, 82];
  const WALL_L = [46, 32, 108];
  const WALL_R = [28, 18, 68];
  const WHITE = [255, 255, 255];

  const LAYERS = [
    { base: [86, 56, 178],  hi: [152, 128, 244], baseV: -9.0,  amp: 2.8, freq: 0.24, speed: 1, ph0: 0.4, h: 9.0 },
    { base: [42, 128, 224], hi: [122, 208, 255], baseV: -2.2,  amp: 3.1, freq: 0.20, speed: 2, ph0: 1.6, h: 7.5 },
    { base: [46, 202, 226], hi: [176, 248, 255], baseV: 4.4,   amp: 3.0, freq: 0.26, speed: 1, ph0: 2.9, h: 6.2 },
    { base: [242, 138, 188], hi: [255, 220, 238], baseV: 10.6, amp: 2.6, freq: 0.22, speed: 2, ph0: 4.1, h: 4.8 },
  ];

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
  const cx = 39.5, cy = 41.5;
  const H = 16.0, THICK = 9;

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

  // Thick isometric diamond tile with 4 raised undulating 3D aurora/prism wave ribbons!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    zbuf.fill(-999);

    // 1. Thick extruded deep-violet diamond slab skirts
    for (let dz = THICK; dz >= 1; dz--) {
      for (let y = 18; y < S - 2; y++) {
        const dy = y - (cy + dz);
        for (let x = 4; x < S - 4; x++) {
          const dx = x - cx;
          const u = dy + dx * 0.5, v = dy - dx * 0.5;
          if (Math.abs(u) <= H && Math.abs(v) <= H) {
            colBuf[y * S + x] = pack(dx < 0 ? WALL_L : WALL_R);
            zbuf[y * S + x] = -500;
          }
        }
      }
    }

    // 2. Top diamond surface backdrop
    for (let y = 18; y < S - 2; y++) {
      const dy = y - cy;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) > H || Math.abs(v) > H) continue;
        colBuf[y * S + x] = pack(TOP_BG);
        zbuf[y * S + x] = u + v;
      }
    }

    // 3. Four undulating 3D layered prism aurora wave ribbons rising across the tile
    for (let i = 0; i < LAYERS.length; i++) {
      const lay = LAYERS[i];
      for (let u = -H + 0.5; u <= H - 0.5; u += 0.35) {
        const wOff = Math.sin(u * lay.freq - ph * lay.speed + lay.ph0) * lay.amp
                   + Math.cos(u * 0.14 + ph) * 1.1;
        const zCrest = lay.h + Math.sin(u * lay.freq - ph * lay.speed + lay.ph0) * 2.1;
        const streak = 0.5 + 0.5 * Math.cos(u * 0.25 - ph * 2);
        const cv = Math.max(-H + 1.0, Math.min(H - 1.0, lay.baseV + wOff));
        for (let z = 0; z <= zCrest; z += 0.5) {
          const dTop = zCrest - z;
          const rgb = dTop < 1.1 ? (streak > 0.72 ? WHITE : lay.hi)
                    : (dTop < 2.6 ? mix(lay.hi, lay.base, (dTop - 1.1) / 1.5)
                    : mix(lay.base, WALL_R, Math.min(0.45, (dTop - 2.6) / 8)));
          for (let dv = -1.2; dv <= 1.2; dv += 0.55) {
            const pv = cv + dv;
            if (Math.abs(pv) <= H - 0.4) pset(u, pv, z, rgb);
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
return prismwave_iso;
}
]);
