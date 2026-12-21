window.pixelBatch("2681-iso",[
function(){
const pedestrian_signal_iso = (() => {
  // 歩行者用信号機（iso） 12fps・60コマ
  const S = 80;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(14, 14, 20);
  const BOX_D = pack(30, 32, 42);
  const BOX_M = pack(52, 56, 70);
  const BOX_H = pack(92, 98, 118);
  const LENS_BG = pack(18, 18, 24);
  const RED_OFF = pack(64, 24, 28);
  const RED_ON = pack(248, 56, 56);
  const RED_HI = pack(255, 178, 168);
  const GRN_OFF = pack(18, 52, 48);
  const GRN_ON = pack(48, 232, 188);
  const GRN_HI = pack(194, 255, 242);

  const standIcon = [
    "...OO...", "...OO...", "........", "..OOOO..", ".OOOOOO.", ".O.OO.O.",
    ".O.OO.O.", "...OO...", "..O..O..", "..O..O..", "..O..O..", "..O..O.."
  ];
  const walkIcon = [
    "...OO...", "...OO...", "........", "..OOOO..", ".OO.OO..", "O..OO.O.",
    "...OO.O.", "..OOOO..", ".OO..O..", ".O...O..", "O.....O.", "O.....O."
  ];

  const cx = 39.5, cy = 62.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u1, v, z, cR);
    }
  }

  function drawIsoIcon(pat, zTop, on, cOn, cHi, cOff) {
    for (let r = 0; r < pat.length; r++) {
      for (let c = 0; c < 8; c++) {
        if (pat[r][c] !== "O") continue;
        const u = -6.0 + c * 1.65;
        const z = zTop - r * 1.45;
        const col = on ? ((r < 2 || c === 3) ? cHi : cOn) : cOff;
        for (let du = -0.5; du <= 0.5; du += 0.5) {
          for (let dz = -0.45; dz <= 0.45; dz += 0.45) {
            psetWorld(u + du, 7.35, z + dz, col);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let greenOn = false, redOn = false;
    if (t < 18) greenOn = true;
    else if (t < 36) greenOn = (Math.floor((t - 18) / 3) % 2) === 0;
    else redOn = true;

    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Extruded 3D isometric black pedestrian signal cabinet (NO pole!)
    box(-11.8, 11.8, -7.2, 7.2, 2.0, 52.0, BOX_H, BOX_M, BOX_D);

    // Center divider molding
    box(-11.9, 11.9, 7.1, 7.8, 25.8, 28.0, BOX_H, BOX_M, BOX_D);

    // 2. Compact top visors overhanging recessed lens panels (clear icon legibility!)
    box(-9.8, 9.8, 7.0, 10.6, 46.8, 49.0, BOX_H, BOX_M, BOX_D);
    box(-9.8, 9.8, 7.0, 10.6, 22.0, 24.2, BOX_H, BOX_M, BOX_D);

    // 3. Dark recessed upper (red) and lower (green) square lens faces
    for (let u = -9.0; u <= 9.0; u += 0.45) {
      for (let z = 29.2; z <= 46.6; z += 0.45) psetWorld(u, 7.25, z, LENS_BG);
      for (let z = 4.6; z <= 21.8; z += 0.45) psetWorld(u, 7.25, z, LENS_BG);
    }

    drawIsoIcon(standIcon, 44.8, redOn, RED_ON, RED_HI, RED_OFF);
    drawIsoIcon(walkIcon, 20.0, greenOn, GRN_ON, GRN_HI, GRN_OFF);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_signal_iso;
},
function(){
const festival_stall_iso = (() => {
  // 縁日の露店（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(30, 18, 20);
  const WD_D = pack(92, 54, 30);
  const WD_M = pack(142, 88, 48);
  const WD_L = pack(188, 128, 72);
  const DARK_IN = pack(48, 26, 30);
  const RED_D = pack(164, 34, 36);
  const RED_M = pack(226, 56, 52);
  const RED_H = pack(255, 134, 118);
  const WHT = pack(252, 248, 238);
  const WHT_S = pack(214, 206, 194);
  const LANT_O = pack(252, 168, 56);
  const LANT_Y = pack(255, 232, 124);
  const LANT_W = pack(255, 252, 214);
  const CYAN = pack(86, 206, 232);
  const YEL = pack(252, 214, 68);
  const GRN = pack(86, 198, 92);
  const PNK = pack(248, 128, 178);

  const cx = 39.5, cy = 57.5, SC = 0.87;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v) * SC);
    const y = Math.round(cy + ((u + v) * 0.5 - z) * SC);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.5) {
      for (let v = v0; v <= v1; v += 0.5) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.5) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) psetWorld(u1, v, z, cR);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Dark back shadow backdrop & wooden side wall + corner posts
    for (let u = -16.5; u <= 16.5; u += 0.6) {
      for (let z = 0; z <= 32; z += 0.6) psetWorld(u, -10.5, z, DARK_IN);
    }
    for (let v = -10.5; v <= 10.5; v += 0.6) {
      for (let z = 0; z <= 32; z += 0.6) psetWorld(-16.5, v, z, WD_D);
      for (let z = 0; z <= 14; z += 0.6) psetWorld(16.5, v, z, WD_D);
    }
    for (const [pu, pv] of [[-16.5, 10.5], [16.5, 10.5], [16.5, -10.5], [-16.5, -10.5]]) {
      box(pu - 1.1, pu + 1.1, pv - 1.1, pv + 1.1, 0, 34, WD_L, WD_M, WD_D);
    }

    // 2. Wooden front counter with colorful festival goods on display (NO text/people!)
    box(-17.8, 17.8, 3.0, 12.2, 0, 13.5, WD_L, WD_M, WD_D);
    // Plank vertical seams on front-left counter face
    for (let u = -16; u <= 16; u += 5.5) {
      for (let z = 0; z <= 12.0; z += 0.55) psetWorld(u, 12.3, z, WD_D);
    }
    const goods = [[-12, CYAN], [-6, YEL], [0, RED_M], [6, GRN], [12, PNK]];
    for (const [gu, col] of goods) {
      box(gu - 2.0, gu + 2.0, 5.5, 9.8, 13.5, 17.5, WHT, col, RED_D);
    }

    // 3. Slanted red-and-white striped canopy roof
    for (let u = -19.5; u <= 19.5; u += 0.45) {
      const isRed = (Math.floor((u + 19.5) / 5.0) & 1) === 0;
      for (let v = -13.0; v <= 13.8; v += 0.45) {
        const slopeZ = 34.5 + (1 - (v + 13.0) / 26.8) * 10.5;
        const lit = v < 0;
        const c = isRed ? (lit ? RED_H : RED_M) : (lit ? WHT : WHT_S);
        psetWorld(u, v, slopeZ, c);
      }
    }

    // 4. Waving red-and-white curtain valance hanging along front-left eaves
    for (let u = -19.0; u <= 19.0; u += 0.45) {
      const wave = Math.sin(u * 0.45 + ph) * 1.3;
      const isRed = (Math.floor((u + 19.0) / 5.0) & 1) === 0;
      const zBot = 28.5 - wave;
      for (let z = zBot; z <= 34.5; z += 0.45) {
        const fold = wave > 0.3 && z < 31.0;
        const c = isRed ? (fold ? RED_D : RED_M) : (fold ? WHT_S : WHT);
        psetWorld(u, 13.8, z, c);
      }
      psetWorld(u, 13.8, zBot - 0.3, OUT);
    }

    // 5. Three warmly glowing paper lanterns hanging beneath front eaves
    const lanterns = [[-11.0, 0], [0, 16], [11.0, 32]];
    for (const [lu, off] of lanterns) {
      const glow = 0.5 + 0.5 * Math.sin(ph + off * 0.13);
      const cCore = glow > 0.55 ? LANT_W : LANT_Y;
      const cMid = glow > 0.35 ? LANT_O : RED_M;
      for (let z = 21.5; z <= 27.5; z += 0.5) {
        const f = Math.abs(z - 24.5) / 3.0;
        const r = f > 0.72 ? 1.8 : 2.8;
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * TAU;
          const u = lu + Math.cos(ang) * r;
          const v = 13.2 + Math.sin(ang) * r;
          const cap = z < 22.3 || z > 26.7;
          const rib = Math.abs(z - 24.5) < 0.45;
          psetWorld(u, v, z, cap ? OUT : rib ? RED_D : (Math.cos(ang) < 0.3 ? cCore : cMid));
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return festival_stall_iso;
},
function(){
const ev_charger_iso = (() => {
  // EV充電スタンド（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(28, 34, 48);
  const WH_D = pack(164, 176, 198);
  const WH_M = pack(224, 232, 244);
  const WH_HI = pack(255, 255, 255);
  const BLK = pack(22, 26, 36);
  const BLK_H = pack(52, 60, 76);
  const CAB_D = pack(34, 38, 48);
  const CAB_M = pack(62, 68, 84);
  const GRN_D = pack(26, 108, 62);
  const GRN_M = pack(52, 212, 114);
  const GRN_H = pack(166, 255, 186);
  const CYAN = pack(78, 218, 248);

  const cx = 37.5, cy = 60.5, SC = 0.84;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v) * SC);
    const y = Math.round(cy + ((u + v) * 0.5 - z) * SC);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u1, v, z, cR);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 20) % N; // frame 0 shows 3/5 bars brightly lit
    let litBars = 0;
    if (kt < 36) litBars = Math.min(5, Math.floor(kt / 6) + 1);
    else if (kt < 44) litBars = 5;

    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Dark weighted pedestal plinth base
    box(-13.5, 13.5, -10.5, 10.5, -2, 3.8, BLK_H, CAB_M, CAB_D);

    // 2. White sleek upright kiosk body
    box(-10.5, 10.5, -7.2, 7.2, 3.8, 52.0, WH_HI, WH_M, WH_D);

    // Accent vertical LED strip along front-left edge
    for (let z = 7.5; z <= 48.0; z += 0.5) {
      psetWorld(-8.6, 7.45, z, litBars === 5 ? GRN_H : CYAN);
      psetWorld(-7.8, 7.45, z, litBars === 5 ? GRN_H : CYAN);
    }

    // 3. Recessed black status screen with 5 stacked green charging bars
    for (let u = -6.0; u <= 7.2; u += 0.45) {
      for (let z = 25.5; z <= 46.5; z += 0.45) {
        const edge = u < -5.2 || u > 6.4 || z < 26.2 || z > 45.8;
        psetWorld(u, 7.45, z, edge ? OUT : BLK);
      }
    }
    for (let b = 0; b < 5; b++) {
      const z0 = 27.6 + b * 3.5;
      const isOn = b < litBars;
      const col = isOn ? ((litBars === 5 && (t & 2)) ? GRN_H : GRN_M) : GRN_D;
      for (let u = -4.2; u <= 5.4; u += 0.45) {
        for (let z = z0; z <= z0 + 2.0; z += 0.45) {
          psetWorld(u, 7.65, z, (isOn && u < -1.0) ? GRN_H : col);
        }
      }
    }

    // Lower front intake vent slats
    for (const gz of [11.5, 15.0, 18.5]) {
      for (let u = -5.5; u <= 6.5; u += 0.5) psetWorld(u, 7.45, gz, WH_D);
    }

    // 4. Charging nozzle holster & thick curved cable looping out on right flank (+u)
    box(10.5, 15.8, -3.2, 3.2, 30.5, 40.5, BLK_H, CAB_M, CAB_D);
    for (let s = 0; s <= 120; s++) {
      const rad = (s / 120) * Math.PI;
      const cu = 13.0 + Math.sin(rad) * 7.8;
      const cz = 18.5 + Math.cos(rad) * 14.5;
      for (let du = -1.2; du <= 1.2; du += 0.6) {
        for (let dv = -1.2; dv <= 1.2; dv += 0.6) {
          if (du * du + dv * dv <= 1.5) psetWorld(cu + du, dv, cz, du < 0 ? CAB_M : CAB_D);
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ev_charger_iso;
},
function(){
const ticket_machine_iso = (() => {
  // 券売機（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(14, 18, 32);
  const NV_D = pack(26, 38, 68);
  const NV_M = pack(42, 60, 102);
  const NV_H = pack(76, 104, 158);
  const SCR_BG = pack(34, 118, 168);
  const SCR_L = pack(86, 188, 232);
  const SCR_HI = pack(194, 244, 255);
  const BTN_OFF = pack(24, 74, 116);
  const BTN_ON = pack(255, 224, 106);
  const SIL_D = pack(88, 96, 114);
  const SIL_H = pack(184, 194, 212);
  const SLOT = pack(12, 14, 22);
  const TKT_W = pack(252, 248, 236);
  const TKT_T = pack(212, 128, 72);

  const cx = 39.5, cy = 60.5, SC = 0.85;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v) * SC);
    const y = Math.round(cy + ((u + v) * 0.5 - z) * SC);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u1, v, z, cR);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBtn = Math.floor(t / 6) % 6;
    const kt = (t + 16) % N;
    let outLen = 0;
    if (kt < 14) outLen = (kt / 14) * 5.8;
    else if (kt < 30) outLen = 5.8;
    else if (kt < 42) outLen = (1 - (kt - 30) / 12) * 5.8;

    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Navy metal 3D isometric cabinet body
    box(-14.5, 14.5, -10.0, 10.0, 0, 48.0, NV_H, NV_M, NV_D);
    // Horizontal control shelf ledge divider
    for (let u = -14.5; u <= 14.5; u += 0.45) psetWorld(u, 10.2, 17.5, NV_H);

    // 2. Top illuminated status header bar (NO text!)
    for (let u = -12.0; u <= 12.0; u += 0.45) {
      for (let z = 41.5; z <= 45.2; z += 0.45) {
        psetWorld(u, 10.25, z, z > 43.8 ? SCR_HI : SCR_L);
      }
    }

    // 3. Cyan touchscreen + 2x3 grid of blank square buttons
    for (let u = -12.0; u <= 3.5; u += 0.45) {
      for (let z = 20.5; z <= 38.5; z += 0.45) {
        const edge = u < -11.3 || u > 2.8 || z < 21.2 || z > 37.8;
        psetWorld(u, 10.25, z, edge ? OUT : (z > 36.8 ? SCR_HI : SCR_BG));
      }
    }
    for (let bi = 0; bi < 6; bi++) {
      const col = bi % 2, row = (bi / 2) | 0;
      const bu0 = -10.4 + col * 6.8;
      const bz0 = 33.0 - row * 5.2;
      const lit = bi === activeBtn;
      for (let u = bu0; u <= bu0 + 5.2; u += 0.45) {
        for (let z = bz0; z <= bz0 + 3.8; z += 0.45) {
          const edge = u < bu0 + 0.55 || u > bu0 + 4.65 || z < bz0 + 0.55 || z > bz0 + 3.25;
          psetWorld(u, 10.45, z, edge ? (lit ? SCR_HI : OUT) : (lit ? BTN_ON : BTN_OFF));
        }
      }
    }

    // 4. Right silver coin slot & card reader panel
    for (let u = 5.6; u <= 12.2; u += 0.45) {
      for (let z = 20.5; z <= 38.5; z += 0.45) {
        psetWorld(u, 10.25, z, u < 6.4 ? SIL_H : SIL_D);
      }
    }
    for (let z = 31.0; z <= 36.2; z += 0.45) psetWorld(9.0, 10.45, z, SLOT);
    for (let u = 7.0; u <= 11.0; u += 0.45) psetWorld(u, 10.45, 26.8, SLOT);
    psetWorld(9.0, 10.55, 23.0, (activeBtn & 1) === 0 ? BTN_ON : SCR_L);

    // 5. Lower recessed ticket pickup slot + sliding white orange-striped ticket
    for (let u = -8.5; u <= 8.5; u += 0.45) {
      for (let z = 4.5; z <= 12.5; z += 0.45) {
        const edge = u < -7.7 || u > 7.7 || z < 5.3 || z > 11.7;
        psetWorld(u, 10.25, z, edge ? OUT : (z > 9.5 ? SLOT : NV_D));
      }
    }
    if (outLen > 0.4) {
      for (let u = -4.2; u <= 4.2; u += 0.45) {
        for (let v = 10.2; v <= 10.2 + outLen; v += 0.45) {
          const stripe = Math.abs(v - (10.2 + outLen * 0.55)) < 0.7;
          psetWorld(u, v, 8.6, stripe ? TKT_T : TKT_W);
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ticket_machine_iso;
},
function(){
const neon_signboard_iso = (() => {
  // ネオン看板（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(14, 12, 22);
  const MET_D = pack(32, 34, 48);
  const MET_M = pack(58, 62, 82);
  const MET_H = pack(96, 102, 128);
  const BG = pack(16, 14, 28);
  const PNK_D = pack(122, 26, 78);
  const PNK_M = pack(238, 66, 152);
  const PNK_H = pack(255, 168, 218);
  const PNK_W = pack(255, 240, 250);
  const CY_D = pack(24, 96, 128);
  const CY_M = pack(48, 206, 242);
  const CY_H = pack(146, 244, 255);
  const CY_W = pack(242, 255, 255);

  const cx = 39.5, cy = 54.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u1, v, z, cR);
    }
  }

  function starDist(px, py, sx, sy, rOut, rIn) {
    let minD = 999;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i & 1) === 0 ? rOut : rIn;
      pts.push([sx + Math.cos(ang) * r, sy + Math.sin(ang) * r]);
    }
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 10];
      const vx = x1 - x0, vy = y1 - y0;
      const p = Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / (vx * vx + vy * vy)));
      minD = Math.min(minD, Math.hypot(px - (x0 + p * vx), py - (y0 + p * vy)));
    }
    return minD;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const starFlick = (t === 15 || t === 17) ? 0.35 : (t === 16 || t === 18) ? 1.25 : 1.0;
    const arrowWave = Math.floor(t / 4) % 4;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Two short top steel mounting brackets (no wall!)
    for (const bu of [-13.5, 13.5]) {
      box(bu - 2.0, bu + 2.0, -2.5, 2.5, 34.0, 42.5, MET_H, MET_M, MET_D);
    }

    // 2. Dark metal beveled projecting signboard box
    box(-21.5, 21.5, -5.0, 5.0, 4.0, 34.5, MET_H, MET_M, MET_D);

    // Dark recessed neon face facing front-left (v = +5.2)
    for (let u = -19.2; u <= 19.2; u += 0.45) {
      for (let z = 6.2; z <= 32.2; z += 0.45) {
        psetWorld(u, 5.25, z, BG);
      }
    }

    // 3. Pink neon 5-point star outline on left half
    for (let u = -18.5; u <= 1.0; u += 0.45) {
      for (let z = 7.5; z <= 31.0; z += 0.45) {
        const sd = starDist(u, -z, -9.2, -19.2, 8.8, 3.7);
        if (sd < 0.85) psetWorld(u, 5.5, z, starFlick < 0.5 ? PNK_D : starFlick > 1.1 ? PNK_W : PNK_H);
        else if (sd < 1.85 && starFlick > 0.5) psetWorld(u, 5.4, z, starFlick > 1.1 ? PNK_M : ((Math.floor(u + z) & 1) ? PNK_D : BG));
      }
    }

    // 4. Three chasing cyan right-pointing neon chevron arrows
    const chevs = [2.8, 8.8, 14.8];
    for (let ci = 0; ci < 3; ci++) {
      const bu = chevs[ci];
      const active = (arrowWave === ci) || (arrowWave === 3 && ci === 2);
      const trail = ((arrowWave - ci + 4) % 4 === 1);
      const cCore = active ? CY_W : trail ? CY_H : CY_D;
      const cGlow = active ? CY_M : trail ? CY_D : BG;
      for (let dz = -6.8; dz <= 6.8; dz += 0.45) {
        const u = bu + (6.8 - Math.abs(dz)) * 0.58;
        psetWorld(u, 5.5, 19.2 + dz, cCore);
        psetWorld(u + 0.8, 5.5, 19.2 + dz, cCore);
        if (cGlow !== BG) {
          psetWorld(u - 0.8, 5.4, 19.2 + dz, cGlow);
          psetWorld(u + 1.5, 5.4, 19.2 + dz, cGlow);
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_signboard_iso;
},
function(){
const bicycle_rack_iso = (() => {
  // 駐輪ラック（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(26, 30, 42);
  const ST_D = pack(84, 92, 112);
  const ST_M = pack(142, 152, 174);
  const ST_L = pack(202, 212, 232);
  const WHITE = pack(255, 255, 255);
  const BASE_D = pack(64, 70, 86);
  const BASE_M = pack(108, 116, 134);

  const cx = 39.5, cy = 53.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  // Smooth 3-arch wave tubular rack along the iso u axis
  const pts = [];
  for (let i = 0; i <= 240; i++) {
    const p = i / 240;
    const u = -25.0 + p * 50.0;
    const z = Math.pow(Math.abs(Math.sin(p * Math.PI * 3)), 0.72) * 26.0;
    pts.push([u, 0, z, p]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pp = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenU = pp * 1.15 - 0.08;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Bolted oval steel base anchor plates under each foot
    for (let fi = 0; fi < 4; fi++) {
      const fu = -25.0 + (fi / 3) * 50.0;
      for (let du = -3.2; du <= 3.2; du += 0.5) {
        for (let dv = -3.2; dv <= 3.2; dv += 0.5) {
          if (du * du + dv * dv <= 10.2) {
            psetWorld(fu + du, dv, 0.8, (du < 0 && dv < 0) ? ST_L : BASE_M);
            psetWorld(fu + du, dv, -0.5, BASE_D);
          }
        }
      }
      psetWorld(fu - 1.5, 0, 1.3, BASE_D);
      psetWorld(fu + 1.5, 0, 1.3, BASE_D);
    }

    // 2. Gleaming tubular 3-arch chrome steel pipe
    for (const [u, v, z, p] of pts) {
      const isSheen = Math.abs(p - sheenU) < 0.075;
      const near = Math.abs(p - sheenU) < 0.13;
      for (let du = -1.6; du <= 1.6; du += 0.55) {
        for (let dv = -1.6; dv <= 1.6; dv += 0.55) {
          for (let dz = -1.6; dz <= 1.6; dz += 0.55) {
            if (du * du + dv * dv + dz * dz <= 2.9) {
              const c = isSheen ? WHITE : dz > 0.65 ? (near ? WHITE : ST_L) : (dz < -0.5 || du > 0.6) ? ST_D : ST_M;
              psetWorld(u + du, v + dv, z + dz, c);
            }
          }
        }
      }
    }

    // Crisp star glint at middle arch peak when sheen passes center
    if (Math.abs(sheenU - 0.5) < 0.08) {
      const sx = Math.round(cx), sy = Math.round(cy - 27);
      for (let k = -2; k <= 2; k++) {
        colBuf[sy * S + sx + k] = WHITE;
        colBuf[(sy + k) * S + sx] = WHITE;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bicycle_rack_iso;
},
function(){
const coin_locker_iso = (() => {
  // コインロッカー（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(20, 26, 38);
  const BODY_D = pack(56, 70, 92);
  const BODY_M = pack(96, 116, 144);
  const BODY_L = pack(144, 166, 194);
  const DOOR_D = pack(74, 92, 118);
  const DOOR_M = pack(118, 140, 170);
  const DOOR_H = pack(174, 196, 222);
  const DARK_IN = pack(18, 22, 32);
  const LOCK_D = pack(86, 92, 108);
  const LOCK_H = pack(214, 224, 238);
  const GOLD = pack(248, 212, 92);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 59.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u1, v, z, cR);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 16) % N; // frame 0 ajar!
    let openAmt = 0;
    if (kt < 10) openAmt = kt / 10;
    else if (kt < 28) openAmt = 1.0;
    else if (kt < 38) openAmt = 1 - (kt - 28) / 10;

    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Blue-gray 3D isometric steel locker cabinet body
    box(-16.5, 16.5, -9.5, 9.5, 0, 39.0, BODY_L, BODY_M, BODY_D);

    // 2. Nine individual locker doors (3x3) on front-left face (v = +9.5)
    const du = 9.8, dz = 11.4;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const u0 = -15.2 + c * 10.3;
        const z0 = 2.0 + (2 - r) * 12.0;
        const isCenter = (r === 1 && c === 1);

        if (isCenter && openAmt > 0.05) {
          // Dark open interior recess
          for (let u = u0; u <= u0 + du; u += 0.45) {
            for (let z = z0; z <= z0 + dz; z += 0.45) {
              psetWorld(u, 9.7, z, (u < u0 + 0.6 || z > z0 + dz - 0.6) ? OUT : DARK_IN);
            }
          }
          // Swung-open angled door pivoted on its left hinge (u0, 9.8)
          const ang = openAmt * 1.15;
          const cosA = Math.cos(ang), sinA = Math.sin(ang);
          for (let s = 0; s <= du; s += 0.45) {
            const pu = u0 + s * cosA;
            const pv = 9.8 + s * sinA;
            for (let z = z0; z <= z0 + dz; z += 0.45) {
              const edge = s < 0.55 || s > du - 0.55 || z < z0 + 0.55 || z > z0 + dz - 0.55;
              psetWorld(pu, pv, z, edge ? OUT : (s < 1.5 ? DOOR_H : DOOR_M));
            }
          }
          // Gleaming gold/white keyhole on open door
          const ku = u0 + du * 0.78 * cosA;
          const kv = 9.8 + du * 0.78 * sinA + 0.25;
          const kz = z0 + 5.8;
          const flash = kt >= 14 && kt <= 24;
          psetWorld(ku, kv, kz, flash ? WHITE : GOLD);
          if (kt >= 17 && kt <= 21) {
            const kx = Math.round(cx + (ku - kv)), ky = Math.round(cy + (ku + kv) * 0.5 - kz);
            if (kx >= 3 && kx < S - 3 && ky >= 3 && ky < S - 3) {
              colBuf[ky * S + kx - 1] = WHITE; colBuf[ky * S + kx + 1] = WHITE;
              colBuf[(ky - 1) * S + kx] = WHITE; colBuf[(ky + 1) * S + kx] = WHITE;
            }
          }
        } else {
          // Closed beveled door
          for (let u = u0; u <= u0 + du; u += 0.45) {
            for (let z = z0; z <= z0 + dz; z += 0.45) {
              const edge = u < u0 + 0.5 || u > u0 + du - 0.5 || z < z0 + 0.5 || z > z0 + dz - 0.5;
              const hi = u < u0 + 1.3 || z > z0 + dz - 1.3;
              const sh = u > u0 + du - 1.3 || z < z0 + 1.3;
              psetWorld(u, 9.75, z, edge ? OUT : hi ? DOOR_H : sh ? DOOR_D : DOOR_M);
            }
          }
          // Bottom vent slits + blank label strip + tiny gold coin lock
          for (let u = u0 + 2.2; u <= u0 + 7.2; u += 0.5) {
            psetWorld(u, 9.95, z0 + 2.0, BODY_D);
            psetWorld(u, 9.95, z0 + 3.4, BODY_D);
            psetWorld(u, 9.95, z0 + 9.2, BODY_L);
          }
          psetWorld(u0 + 7.4, 9.95, z0 + 6.2, LOCK_H);
          psetWorld(u0 + 7.4, 9.95, z0 + 5.2, LOCK_D);
          psetWorld(u0 + 8.1, 9.95, z0 + 6.2, GOLD);
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coin_locker_iso;
},
function(){
const information_kiosk_iso = (() => {
  // 街角の案内板（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(22, 26, 36);
  const SIL_D = pack(92, 102, 120);
  const SIL_M = pack(152, 162, 180);
  const SIL_H = pack(212, 222, 236);
  const FRAME_D = pack(46, 54, 68);
  const MAP_BG = pack(238, 240, 226);
  const PARK = pack(122, 198, 112);
  const PARK_D = pack(76, 150, 74);
  const RIVER = pack(88, 178, 232);
  const ROAD = pack(252, 248, 212);
  const BLK_BL = pack(196, 206, 220);
  const BLK_PK = pack(238, 184, 188);
  const PIN_R = pack(236, 48, 52);
  const PIN_DIM = pack(140, 48, 52);
  const PIN_HI = pack(255, 196, 186);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 58.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let z = z0; z <= z1; z += 0.45) psetWorld(u1, v, z, cR);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const blinkOn = (t % 16) < 9;
    const sheenPos = ((t + 12) % N) / N * 72 - 36;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Two sturdy silver steel legs + base foot pads
    for (const lu of [-14.0, 14.0]) {
      box(lu - 2.8, lu + 2.8, -3.2, 3.2, 0, 2.0, SIL_H, SIL_M, SIL_D);
      box(lu - 1.6, lu + 1.6, -1.6, 1.6, 2.0, 18.0, SIL_H, SIL_M, SIL_D);
    }

    // 2. Wide horizontal glass-covered map board housing
    box(-21.5, 21.5, -3.8, 3.8, 17.5, 43.0, SIL_H, SIL_M, SIL_D);

    // Color-coded simplified city map face (ZERO text!) facing front-left (v=+4.0)
    for (let u = -19.0; u <= 19.0; u += 0.45) {
      for (let z = 19.8; z <= 40.6; z += 0.45) {
        if (u < -18.2 || u > 18.2 || z < 20.5 || z > 39.9) {
          psetWorld(u, 4.05, z, FRAME_D);
          continue;
        }
        let c = MAP_BG;
        const rivU = 11.2 + Math.sin(z * 0.25) * 2.2;
        if (Math.abs(u - rivU) < 2.1) c = RIVER;
        else if (u >= -17 && u <= -4 && z >= 31 && z <= 39) c = (((Math.floor(u) + Math.floor(z)) % 4) === 0 ? PARK_D : PARK);
        else if (u >= -1 && u <= 7.5 && z >= 31 && z <= 38) c = BLK_PK;
        else if (u >= -17 && u <= -4 && z >= 21 && z <= 27) c = BLK_BL;
        else if (u >= -1 && u <= 7.5 && z >= 21 && z <= 27) c = BLK_BL;
        else if (u >= 14.5 && u <= 18 && z >= 22 && z <= 38) c = PARK;

        if (Math.abs(z - 29.0) < 1.2 || Math.abs(u - (-2.5)) < 1.2) c = ROAD;

        // Crisp diagonal glass reflection sweeping across map face
        const dp = (u * 0.9 - z * 0.7) - sheenPos;
        if (Math.abs(dp) < 2.4) c = WHITE;
        psetWorld(u, 4.05, z, c);
      }
    }

    // 3. Flashing red "you are here" indicator lamp at crossroads (u=-2.5, z=29.0)
    for (let du = -1.8; du <= 1.8; du += 0.45) {
      for (let dz = -1.8; dz <= 1.8; dz += 0.45) {
        const r = Math.hypot(du, dz);
        if (r > 1.85) continue;
        psetWorld(-2.5 + du, 4.3, 29.0 + dz, r > 1.3 ? OUT : (blinkOn ? (du < 0 && dz > 0 ? WHITE : PIN_R) : PIN_DIM));
      }
    }
    if (blinkOn) {
      psetWorld(-5.0, 4.3, 29.0, PIN_HI); psetWorld(0.0, 4.3, 29.0, PIN_HI);
      psetWorld(-2.5, 4.3, 31.5, PIN_HI); psetWorld(-2.5, 4.3, 26.5, PIN_HI);
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return information_kiosk_iso;
},
function(){
const park_clock_iso = (() => {
  // 公園の柱時計（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(16, 26, 20);
  const GRN_D = pack(24, 58, 38);
  const GRN_M = pack(42, 96, 62);
  const GRN_H = pack(78, 146, 98);
  const GLD_D = pack(148, 102, 26);
  const GLD_M = pack(224, 174, 54);
  const GLD_H = pack(255, 228, 118);
  const FACE = pack(252, 250, 240);
  const FACE_S = pack(212, 214, 222);
  const HAND = pack(24, 26, 36);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 63.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function isoCyl(r0, r1, z0, z1, isGold) {
    for (let z = z0; z <= z1; z += 0.5) {
      const f = (z - z0) / Math.max(0.01, z1 - z0);
      const r = r0 + (r1 - r0) * f;
      for (let a = 0; a < 42; a++) {
        const ang = (a / 42) * TAU;
        const u = Math.cos(ang) * r, v = Math.sin(ang) * r;
        const c = isGold
          ? (u < -r * 0.25 ? GLD_H : u > r * 0.35 ? GLD_D : GLD_M)
          : (u < -r * 0.25 ? GRN_H : u > r * 0.35 ? GRN_D : GRN_M);
        psetWorld(u, v, z, c);
      }
    }
  }

  function drawHand(ang, len, col) {
    for (let s = 0; s <= 12; s++) {
      const f = s / 12;
      psetWorld(Math.cos(ang) * len * f, 4.4, 42.0 - Math.sin(ang) * len * f, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = t < 24 ? Math.floor(t / 6) : Math.floor((48 - t) / 6);
    const minAng = -Math.PI / 2 + 0.35 + step * 0.22;
    const hrAng = -Math.PI / 2 - 1.05;
    const sheenAng = -Math.PI * 0.8 + ((t + 10) % N) / N * 1.4;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Ornate green cast-iron flared pedestal & column with gold collars
    isoCyl(8.5, 6.2, -2, 4.0, false);
    isoCyl(6.2, 4.0, 4.0, 8.0, false);
    isoCyl(2.8, 2.2, 8.0, 29.0, false);
    isoCyl(3.8, 3.8, 17.5, 19.5, true);
    isoCyl(4.4, 3.5, 27.5, 30.0, true);

    // 2. Thick 3D round clock drum facing front-left (axis along v)
    for (let dv = -4.2; dv <= 4.2; dv += 0.5) {
      for (let a = 0; a < 72; a++) {
        const ang = (a / 72) * TAU;
        const u = Math.cos(ang) * 12.2;
        const z = 42.0 + Math.sin(ang) * 12.2;
        const lit = u < -3 || z > 46;
        const side = dv > 2.2 || dv < -2.2 ? GLD_M : (lit ? GRN_H : GRN_D);
        psetWorld(u, dv, z, side);
      }
    }
    // Gold top spire finial
    for (let dz = 0; dz <= 4.5; dz += 0.5) {
      const r = dz > 3 ? 0.5 : 1.5;
      for (let a = 0; a < 10; a++) psetWorld(Math.cos(a) * r, Math.sin(a) * r, 54.0 + dz, dz > 2 ? GLD_H : GLD_M);
    }

    // 3. Front-left circular brass rim & crisp white dial (NO digits!)
    for (let u = -12.4; u <= 12.4; u += 0.42) {
      for (let z = 29.6; z <= 54.4; z += 0.42) {
        const dz = z - 42.0;
        const r = Math.hypot(u, dz);
        if (r > 12.2) continue;
        if (r > 9.6) {
          const ang = Math.atan2(-dz, u);
          const glint = dz > 0 && Math.abs(ang - sheenAng) < 0.48;
          psetWorld(u, 4.15, z, glint ? WHITE : (u < -2 || dz > 4 ? GLD_H : u > 3 || dz < -4 ? GLD_D : GLD_M));
        } else if (r > 8.8) {
          psetWorld(u, 4.15, z, OUT);
        } else {
          const sh = (u > 2 && dz < -2) || (r > 7.6 && (u > 0 || dz < 0));
          psetWorld(u, 4.15, z, sh ? FACE_S : FACE);
        }
      }
    }

    // 12 non-numeric tick marks + hands
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TAU;
      psetWorld(Math.cos(ang) * 7.2, 4.35, 42.0 - Math.sin(ang) * 7.2, (i % 3 === 0) ? HAND : GRN_D);
    }
    drawHand(hrAng, 4.8, HAND);
    drawHand(minAng, 6.8, HAND);
    psetWorld(0, 4.5, 42.0, GLD_D);

    // Extra tiny sparkle on top gold rim
    if (t >= 18 && t <= 26) {
      const sx = Math.round(cx + (-5 - 4.2)), sy = Math.round(cy + (-5 + 4.2) * 0.5 - 51);
      if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) {
        colBuf[sy * S + sx] = WHITE;
        if (t >= 20 && t <= 24) {
          colBuf[sy * S + sx - 1] = GLD_H; colBuf[sy * S + sx + 1] = GLD_H;
          colBuf[(sy - 1) * S + sx] = WHITE; colBuf[(sy + 1) * S + sx] = GLD_H;
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_clock_iso;
},
function(){
const drain_grate_iso = (() => {
  // 側溝のグレーチング（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(20, 22, 30);
  const PIT_D = pack(14, 18, 28);
  const PIT_M = pack(24, 34, 48);
  const CON_D = pack(84, 86, 94);
  const CON_M = pack(124, 126, 134);
  const CON_H = pack(164, 166, 174);
  const CON_R = pack(66, 68, 76);
  const MET_D = pack(72, 78, 92);
  const MET_M = pack(126, 134, 150);
  const MET_H = pack(188, 198, 214);
  const WAT_D = pack(46, 136, 188);
  const WAT_L = pack(136, 222, 248);
  const WHITE = pack(244, 252, 255);

  const cx = 39.5, cy = 36.5;
  const U = 19.5, V = 10.5, THICK = 9;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= U && Math.abs(v) <= V) {
        kind[i] = 1; uMap[i] = u; vMap[i] = v; continue;
      }
      if (dx <= V && dx >= -U * 2 + V - 0.5) {
        const uw = dx + V;
        if (Math.abs(uw) <= U + 0.4) {
          const dz = y - (cy + (uw + V) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; zMap[i] = dz; continue; }
        }
      }
      if (dx >= U - V - 0.5 && dx <= U + V + 0.5) {
        const vw = U - dx;
        if (Math.abs(vw) <= V + 0.4) {
          const dz = y - (cy + (U + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; zMap[i] = dz; }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flowOff = (t / N) * 18;
    const sheenU = -U + ((t + 12) % N) / N * (U * 2.5) - 5;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const frameRim = Math.abs(u) > U - 2.3 || Math.abs(v) > V - 2.3;
        if (frameRim) {
          colBuf[i] = (u < -U + 1.1 || v < -V + 1.1) ? CON_H : (u > U - 1.1 || v > V - 1.1) ? CON_D : CON_M;
          continue;
        }
        const barU = Math.abs((((u + U - 2.3) % 3.6) + 3.6) % 3.6 - 1.8) > 1.15;
        const barV = Math.abs(v) < 0.7 || Math.abs(v) > V - 3.1;
        if (barU || barV) {
          const wet = Math.abs(u - sheenU) < 3.8;
          colBuf[i] = wet ? (Math.abs(u - sheenU) < 1.5 ? WHITE : MET_H) : (barV && Math.abs(v) < 0.7 ? MET_D : MET_M);
        } else {
          // Deep dark drain pit with falling clear blue rainwater streaks!
          const streak = ((v + V + flowOff) % 5.2 + 5.2) % 5.2;
          const isStream = Math.abs((((u + U - 2.3) % 3.6) + 3.6) % 3.6 - 1.8) < 0.65;
          if (isStream) colBuf[i] = streak < 0.85 ? WHITE : streak < 2.2 ? WAT_L : streak < 3.3 ? WAT_D : PIT_M;
          else colBuf[i] = v < -3 ? PIT_D : PIT_M;
        }
      } else if (k === 2) {
        const dz = zMap[i];
        colBuf[i] = (dz < 1.2 || dz > THICK - 1.8) ? CON_D : CON_M;
      } else {
        const dz = zMap[i];
        colBuf[i] = (dz < 1.2 || dz > THICK - 1.8) ? OUT : CON_R;
      }
    }

    // Subtle raindrop splash twinkle on upper grate rim
    const su = -12 + ((t * 7) % 24);
    if ((t & 3) < 2) {
      const px = Math.round(cx + su);
      const py = Math.round(cy + su * 0.5);
      if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3) colBuf[py * S + px] = WHITE;
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drain_grate_iso;
}
]);
