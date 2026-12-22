window.pixelBatch("3771-hi",[
function(){
const guitaramp_hi = (() => {
  // ギターアンプ 12fps・24コマ
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rTolex = ramp(["#0d0f18", "#171a26", "#232737", "#31374c", "#444c66", "#606a86"]);
  const rGold = ramp(["#6b4c14", "#986f1c", "#c89828", "#e8be42", "#f9db68", "#fff0a8", "#ffffff"]);
  const rGrille = ramp(["#262b36", "#3d4554", "#586274", "#768296", "#98a4b8", "#bac4d6", "#d8e0ec", "#f2f6fc"]);
  const rRed = ramp(["#6b121c", "#ca2432", "#f4404a", "#ff8e92", "#ffdfdc"]);
  const rChrome = ramp(["#4e586e", "#76829c", "#a4b0c8", "#d4deee", "#ffffff"]);
  const outD = hex("#0b0c15"), outM = hex("#212435"), outL = hex("#454b62");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Top leatherette carry strap handle with gold end-brackets
  for (let x = 57; x <= 102; x++) {
    const k = (x - 79.5) / 22.5;
    const arch = Math.round(29 + k * k * 5);
    for (let dy = 0; dy <= 3; dy++) {
      setB(x, arch + dy, rTolex[dIdx(0.55 - dy * 0.16, rTolex.length, x, arch + dy)]);
    }
  }
  for (const [bx0, bx1] of [[55, 62], [97, 104]]) {
    for (let y = 32; y <= 38; y++) {
      for (let x = bx0; x <= bx1; x++) {
        setB(x, y, rGold[dIdx(0.68 - (y - 32) * 0.08 - (x - bx0) * 0.03, rGold.length, x, y)]);
      }
    }
  }

  // Rubber cabinet feet
  for (const fx of [28, 108, 129]) {
    for (let y = 134; y <= 141; y++) {
      for (let x = fx; x <= fx + 11; x++) {
        setB(x, y, rTolex[dIdx(y === 134 ? 0.45 : 0.12, rTolex.length, x, y)]);
      }
    }
  }

  // Right 3/4 cabinet side face with pebbled black tolex grain
  for (let y = 31; y <= 135; y++) {
    for (let x = 127; x <= 145; x++) {
      const k = (x - 127) / 18;
      const topY = 39 - k * 8;
      const botY = 135 - k * 6;
      if (y < topY || y > botY) continue;
      const pebble = (hash2(x >> 1, y >> 1) - 0.5) * 0.18;
      let v = 0.44 - k * 0.24 - (y - topY) / 100 * 0.14 + pebble;
      if (x === 127) v = 0.08;
      setB(x, y, rTolex[dIdx(v, rTolex.length, x, y)]);
    }
  }

  // Top cabinet bevel face
  for (let y = 31; y <= 39; y++) {
    const k = (39 - y) / 8;
    const xL = Math.round(23 + k * 15);
    const xR = Math.round(127 + k * 17);
    for (let x = xL; x <= xR; x++) {
      const pebble = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
      setB(x, y, rTolex[dIdx(0.56 + k * 0.14 - (x - xL) / 120 * 0.18 + pebble, rTolex.length, x, y)]);
    }
  }

  // Main black leatherette amp cabinet front
  for (let y = 39; y <= 135; y++) {
    for (let x = 21; x <= 127; x++) {
      const dx = Math.max(0, 24 - x, x - 124);
      const dy = Math.max(0, 42 - y, y - 132);
      if (Math.hypot(dx, dy) > 3.6) continue;
      const pebble = (hash2(x >> 1, y >> 1) - 0.5) * 0.16;
      let v = 0.42 - (x - 21) / 106 * 0.14 - (y - 39) / 96 * 0.14 + pebble;
      if (y <= 41 || x <= 23) v += 0.20;
      if (y >= 132 || x >= 124) v -= 0.18;
      // Brushed metal corner protectors
      const inCorner = (x <= 30 || x >= 118) && (y <= 48 || y >= 126);
      if (inCorner) {
        const cv = 0.56 - ((x - 21) / 106 * 0.16) - ((y - 39) / 96 * 0.16);
        setB(x, y, rChrome[dIdx(cv, rChrome.length, x, y)]);
        continue;
      }
      setB(x, y, rTolex[dIdx(v, rTolex.length, x, y)]);
    }
  }

  // Top brushed-gold control fascia panel
  for (let y = 46; y <= 63; y++) {
    for (let x = 30; x <= 118; x++) {
      const nx = (x - 30) / 88, ny = (y - 46) / 17;
      const sheen = Math.exp(-Math.pow((nx - 0.28) * 3.0, 2)) * 0.24;
      let v = 0.62 - ny * 0.26 - nx * 0.14 + sheen;
      if (y === 46) v = 0.88;
      if (y === 63) v = 0.20;
      setB(x, y, rGold[dIdx(v, rGold.length, x, y)]);
    }
  }
  // 5 black & gold vintage amp control knobs
  for (let i = 0; i < 5; i++) {
    const kx = 40 + i * 13;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        if (d < 2.1) setB(kx + dx, 55 + dy, rGold[dx + dy < 0 ? 5 : 2]);
        else setB(kx + dx, 55 + dy, rTolex[dIdx(0.45 - (dx + dy) * 0.10, rTolex.length, kx + dx, 55 + dy)]);
      }
    }
    setB(kx, 52, rGold[6]);
  }
  // Small dark input jack socket
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 2.2) setB(100 + dx, 55 + dy, d < 1.1 ? rTolex[0] : rChrome[2]);
    }
  }

  // Selective outline around static cabinet
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 140) ? outD : (y < 36 ? outL : outM);
      }
    }
  }
  for (let y = 135; y < 146; y++) {
    for (let x = 22; x < 146; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  const thumps = [0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0, 0];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const thump = thumps[t];
    data.set(bOut);

    // Bright glowing faceted red jewel power lamp pulsing with bass thump
    const lx = 109, ly = 54;
    if (thump > 0) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.1 && d <= 5.4 && ((lx + dx + ly + dy) & 1) === 0) {
            data[(ly + dy) * S + (lx + dx)] = rRed[3];
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.1) continue;
        const c = (dx <= -1 && dy <= -1) ? rRed[4] : d < 1.8 && thump > 0 ? rRed[3] : rRed[2];
        data[(ly + dy) * S + (lx + dx)] = c;
      }
    }

    // Large woven gray speaker grille cloth vibrating forward subtly on thumps
    const gcx = 74, gcy = 97;
    for (let y = 69; y <= 126; y++) {
      for (let x = 28; x <= 120; x++) {
        const idx = y * S + x;
        // Cream-gold piping trim border
        if (y <= 70 || y >= 125 || x <= 29 || x >= 119) {
          data[idx] = (y <= 70 || x <= 29) ? rGold[4] : rGold[1];
          continue;
        }
        const d = Math.hypot((x - gcx) / 31, (y - gcy) / 23.5);
        // Tight woven crosshatch speaker cloth texture
        const warp = ((x & 1) === 0 ? 0.08 : -0.06);
        const weft = ((y & 1) === 0 ? 0.08 : -0.06);
        const basket = (((x + y) & 3) === 0) ? 0.08 : 0;
        let v = 0.44 + warp + weft + basket - (y - 69) / 57 * 0.14;
        // Faint speaker driver cone silhouette behind cloth
        if (d > 0.72 && d < 0.96) v -= 0.14;
        else if (d < 0.34) v -= 0.18;
        // Dynamic acoustic ripple bulge highlight!
        if (thump > 0) {
          const ringR = thump === 2 ? 0.66 : 0.46;
          const distR = Math.abs(d - ringR);
          if (distR < 0.18) v += (1 - distR / 0.18) * (thump === 2 ? 0.34 : 0.22);
          if (d < 0.28 && thump === 2) v += 0.16;
          if (y === 71 || x === 30) v += 0.22;
        }
        data[idx] = rGrille[dIdx(v, rGrille.length, x, y, 0.25)];
      }
    }

    // Center vintage gold/silver script logo badge plate trembling with speaker
    const by = 78 - (thump === 2 ? 2 : thump === 1 ? 1 : 0);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const idx = (by + dy) * S + (gcx + dx);
        data[idx] = (dy === -2 || dx === -14) ? rGold[5] : (dy === 2 || dx === 14) ? rGold[0] : (dy === 0 && (dx & 3) !== 0 ? rGold[6] : rTolex[1]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guitaramp_hi;
},
function(){
const effectpedal_hi = (() => {
  // ギターエフェクターペダル 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rPurp = ramp(["#2c144a", "#431e72", "#5f2fa0", "#7c44c8", "#9860e0", "#b688ee", "#d4b4fa", "#eedcff"]);
  const rKnob = ramp(["#11131e", "#1e2232", "#2d3348", "#424a66", "#5e6888", "#e8eef8"]);
  const rSilver = ramp(["#475268", "#65748f", "#8a9ab5", "#b2c0d8", "#d8e2f0", "#f2f6fc", "#ffffff"]);
  const rRed = ramp(["#5a121c", "#a8202c", "#e83440", "#ff7278", "#ffc2c4", "#fff0f0"]);
  const outD = hex("#180d2c"), outM = hex("#3a225c"), outL = hex("#684896");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Input/output metallic hex jack nuts left & right sides
  for (const [jx0, jx1] of [[31, 36], [128, 133]]) {
    for (let y = 62; y <= 76; y++) {
      const ny = (y - 62) / 14;
      for (let x = jx0; x <= jx1; x++) {
        setB(x, y, rSilver[dIdx(0.76 - ny * 0.56 + (x === jx0 || x === jx1 ? -0.14 : 0), rSilver.length, x, y)]);
      }
    }
  }

  // 3/4 lower cast-metal base skirt shadow
  for (let y = 124; y <= 143; y++) {
    for (let x = 36; x <= 128; x++) {
      const dx = Math.max(0, 44 - x, x - 120);
      const dy = Math.max(0, y - 135);
      if (Math.hypot(dx, dy) > 8.4) continue;
      const v = 0.24 - (y - 124) / 19 * 0.18 - (x - 36) / 92 * 0.10;
      setB(x, y, rPurp[dIdx(v, rPurp.length, x, y)]);
    }
  }

  // Main vivid purple metallic stompbox enclosure top face
  for (let y = 23; y <= 130; y++) {
    for (let x = 36; x <= 128; x++) {
      const dx = Math.max(0, 44 - x, x - 120);
      const dy = Math.max(0, 31 - y, y - 122);
      if (Math.hypot(dx, dy) > 8.2) continue;
      const nx = (x - 36) / 92, ny = (y - 23) / 107;
      // Subtle metallic flake enamel sheen
      const flake = (hash2(x, y) - 0.5) * 0.08;
      let v = 0.62 - nx * 0.22 - ny * 0.24 + flake;
      if (y <= 27 || x <= 40) v = 0.86 - nx * 0.18;
      if (y === 24 && x >= 44 && x <= 118) v = 0.96;
      if (y >= 125 || x >= 124) v -= 0.24;
      // Crisp recessed graphic divider line between knobs and footswitch
      if (y === 66 && x >= 42 && x <= 122) v = 0.18;
      if (y === 67 && x >= 42 && x <= 122) v = 0.88;
      // Subtle pinstripe panel frame around lower switch deck
      if ((y === 120 && x >= 44 && x <= 120) || ((x === 44 || x === 120) && y >= 71 && y <= 120)) {
        v = (y === 71 || x === 44) ? 0.84 : 0.30;
      }
      setB(x, y, rPurp[dIdx(v, rPurp.length, x, y)]);
    }
  }

  // 4 Corner silver Phillips enclosure screws
  for (const [sx, sy] of [[44, 30], [120, 30], [44, 121], [120, 121]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.3) continue;
        setB(sx + dx, sy + dy, (dx === 0 || dy === 0) && d < 1.5 ? rKnob[1] : rSilver[dx + dy < 0 ? 5 : 2]);
      }
    }
  }

  // 3 Black knurled rotary control knobs across upper deck
  function drawKnob(cx, cy, angle) {
    for (let dy = -10; dy <= 11; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        const px = cx + dx, py = cy + dy;
        if (d > 7.6) {
          const knurl = Math.sin(Math.atan2(dy, dx) * 16) * 0.14;
          setB(px, py, rKnob[dIdx(0.28 - (dx + dy) * 0.04 + knurl, 5, px, py)]);
        } else {
          const v = 0.56 - (dx + dy) * 0.045;
          setB(px, py, rKnob[dIdx(v, 5, px, py)]);
        }
      }
    }
    // Crisp white indicator line pointing to knob setting
    for (let r = 2; r <= 7; r++) {
      const ix = Math.round(cx + Math.cos(angle) * r);
      const iy = Math.round(cy + Math.sin(angle) * r);
      setB(ix, iy, rKnob[5]);
      setB(ix + 1, iy, rSilver[4]);
    }
  }
  drawKnob(54, 46, -2.0);
  drawKnob(82, 46, -1.57);
  drawKnob(110, 46, -1.1);

  // Build selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 128 || x > 126) ? outD : (y < 28 ? outL : outM);
      }
    }
  }
  for (let y = 136; y < 148; y++) {
    for (let x = 34; x < 130; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pressed = (t >= 8 && t <= 22);
    const ledOn = (t >= 10 && t <= 27);
    const plungerDy = (t === 8 || t === 23) ? 2 : (pressed ? 5 : 0);
    data.set(bOut);

    // Upper center red indicator LED + glowing bloom halo on purple casing
    const lx = 82, ly = 79;
    if (ledOn) {
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.0 && d <= 9.2) {
            const px = lx + dx, py = ly + dy;
            if (((px + py) & 1) === 0 || d < 7.0) {
              data[py * S + px] = rRed[d < 7.0 ? 3 : 2];
            }
          }
        }
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        const px = lx + dx, py = ly + dy;
        if (d > 4.2) data[py * S + px] = rSilver[dx + dy < 0 ? 1 : 4];
        else if (ledOn) data[py * S + px] = rRed[dIdx(0.95 - d * 0.14 + (dx < 0 && dy < 0 ? 0.18 : 0), rRed.length, px, py)];
        else data[py * S + px] = rRed[dIdx(0.18 - (dx + dy) * 0.04, 3, px, py)];
      }
    }

    // Center prominent chrome hex-nut mounting washer
    const fx = 82, fy = 106;
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx / 13.8, dy / 9.2);
        if (d > 1.0 || d < 0.42) continue;
        const px = fx + dx, py = fy + dy;
        const hexFacet = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 6) & 1;
        const v = 0.56 - (dx + dy) * 0.03 + (hexFacet ? 0.12 : -0.10);
        data[py * S + px] = rSilver[dIdx(v, rSilver.length, px, py)];
      }
    }

    // Threaded steel plunger shaft under switch cap
    for (let y = 94 + plungerDy; y <= 106; y++) {
      for (let x = fx - 6; x <= fx + 6; x++) {
        const nx = (x - fx) / 6;
        const thread = (y & 1) === 0 ? 0.08 : -0.14;
        data[y * S + x] = rSilver[dIdx(0.54 - nx * 0.34 + thread, rSilver.length, x, y)];
      }
    }

    // Chrome mushroom footswitch cap depressing crisply
    const sy = 96 + plungerDy;
    for (let dy = -9; dy <= 8; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 11.4, dy / 7.8);
        if (d > 1.0) continue;
        const px = fx + dx, py = sy + dy;
        if (d > 0.88) {
          data[py * S + px] = outD;
        } else {
          const sheen = Math.exp(-Math.pow((dx + dy + 4) / 6, 2)) * 0.32;
          const v = 0.62 - (dx / 12) * 0.18 - (dy / 8) * 0.30 + sheen;
          data[py * S + px] = rSilver[dIdx(v, rSilver.length, px, py)];
        }
      }
    }

    // Click spark lines on switch press moment
    if (t === 8 || t === 9) {
      const sc = rSilver[6];
      for (let i = 0; i < 4; i++) {
        data[(97 - i) * S + (64 - i)] = sc;
        data[(97 - i) * S + (100 + i)] = sc;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return effectpedal_hi;
},
function(){
const capturecard_hi = (() => {
  // キャプチャーボード 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0d0f1a", "#171c2b", "#232a3e", "#323b54", "#455170", "#617092", "#8e9fc2"]);
  const rPort = ramp(["#0a0c14", "#1b2132", "#4e5a74", "#98a6c0"]);
  const outD = hex("#0a0c16"), outM = hex("#21273b"), outL = hex("#455070");

  function rgbGradient(pos, bright) {
    // Smooth cyclic blue -> violet -> magenta -> pink -> blue
    const stops = [
      [48, 174, 255],
      [118, 92, 255],
      [204, 72, 232],
      [255, 96, 178],
      [48, 174, 255]
    ];
    const p = ((pos % 1) + 1) % 1 * 4;
    const i = Math.floor(p), f = p - i;
    const a = stops[i], b = stops[i + 1];
    const r = Math.round(clamp(a[0] + (b[0] - a[0]) * f + bright * 90, 0, 255));
    const g = Math.round(clamp(a[1] + (b[1] - a[1]) * f + bright * 90, 0, 255));
    const bl = Math.round(clamp(a[2] + (b[2] - a[2]) * f + bright * 90, 0, 255));
    return rgb(r, g, bl);
  }

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Front rounded skirt of sleek external capture box
  for (let y = 93; y <= 122; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = Math.max(0, 32 - x, x - 132);
      const dy = Math.max(0, y - 108);
      if (Math.hypot(dx, dy) > 14.8) continue;
      const ny = (y - 93) / 29;
      let v = 0.28 - ny * 0.20 + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 95) v = 0.80 - (y - 93) * 0.16;
      else if (y >= 119) v = 0.06;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Recessed HDMI & USB-C ports along front edge
  for (const [px, pw, ph] of [[86, 18, 9], [112, 12, 7]]) {
    for (let y = 104; y < 104 + ph; y++) {
      for (let x = px; x < px + pw; x++) {
        const rim = y === 104 || y === 104 + ph - 1 || x === px || x === px + pw - 1;
        setB(x, y, rim ? rPort[2] : rPort[0]);
      }
    }
    // Tiny metallic inner contact pin line
    for (let x = px + 3; x < px + pw - 3; x++) setB(x, 104 + (ph >> 1), rPort[3]);
  }

  // Glossy oblique top slab
  const bandPts = [];
  for (let y = 45; y <= 94; y++) {
    const k = (y - 45) / 49;
    const xL = Math.round(32 - k * 14);
    const xR = Math.round(132 + k * 14);
    for (let x = xL; x <= xR; x++) {
      if (y <= 51 && (x < xL + 8 || x > xR - 8)) continue;
      const nx = (x - xL) / Math.max(1, xR - xL);
      const micro = (hash2(x, y) - 0.5) * 0.03;
      let v = 0.44 - nx * 0.12 - k * 0.12 + micro;
      if (y <= 47 || x <= xL + 2) v = 0.78 - nx * 0.24;
      if (y >= 91 || x >= xR - 3) v = 0.18;
      // Subtle angled anodized cooling vent grooves near rear-left corner
      if ((y === 56 || y === 60) && x > xL + 14 && x < xL + 38) v = 0.08;
      // Diagonal RGB light strip inset channel across top face
      const s = (x - 36) * 0.65 + (y - 45) * 1.45;
      const band = Math.abs(s - 71);
      if (band < 10.6 && x >= xL + 14 && x <= xR - 14 && y >= 50 && y <= 88) {
        if (band > 8.6) {
          v = 0.06;
        } else {
          bandPts.push(x, y, band / 8.6);
        }
      }
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Build selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 112 || x > 142) ? outD : (y < 52 ? outL : outM);
      }
    }
  }
  for (let y = 118; y < 128; y++) {
    for (let x = 18; x < 146; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 6) < 4;
    data.set(bOut);

    // Smooth flowing diagonal RGB light bar (blue -> violet -> pink)
    for (let k = 0; k < bandPts.length; k += 3) {
      const x = bandPts[k], y = bandPts[k + 1], r = bandPts[k + 2];
      const pos = (x - 36) / 88 - u * 2;
      const core = r < 0.28 ? 0.65 : r < 0.55 ? 0.18 : -r * 0.22;
      const pulse = Math.sin((pos * Math.PI * 6)) * 0.10;
      data[y * S + x] = rgbGradient(pos, core + pulse);
    }

    // Crisp blinking white status LED strip on front-left lip
    for (let y = 105; y <= 108; y++) {
      for (let x = 36; x <= 49; x++) {
        data[y * S + x] = ledOn ? (y === 105 ? rgb(255, 255, 255) : rgb(212, 238, 255)) : rBody[2];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capturecard_hi;
},
function(){
const greenscreen_hi = (() => {
  // クロマキー合成幕 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rStand = ramp(["#111520", "#1c2232", "#2b3348", "#3d4862", "#586688", "#8494b6"]);
  const rSilver = ramp(["#566278", "#8290a8", "#b2bfd4", "#e2e9f4"]);
  const rGreen = ramp(["#0e6f28", "#169436", "#22b846", "#3ad258", "#6be67e", "#b2f6b8", "#e2ffea", "#ffffff"]);
  const outD = hex("#0d151a"), outM = hex("#213830"), outL = hex("#3e644c");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Folding stand feet left/right
  for (let y = 136; y <= 143; y++) {
    for (let x = 27; x <= 48; x++) setB(x, y, rStand[dIdx(0.62 - (y - 136) * 0.08, rStand.length, x, y)]);
    for (let x = 116; x <= 137; x++) setB(x, y, rStand[dIdx(0.56 - (y - 136) * 0.08, rStand.length, x, y)]);
  }
  // Center vertical stand pole
  for (let y = 126; y <= 143; y++) {
    for (let x = 77; x <= 87; x++) {
      setB(x, y, rStand[dIdx(0.52 - (x - 77) * 0.04, rStand.length, x, y)]);
    }
  }
  // Wide anodized roll-up cassette base housing
  for (let y = 120; y <= 134; y++) {
    for (let x = 32; x <= 132; x++) {
      const ny = (y - 120) / 14;
      let v = 0.42 - ny * 0.28;
      if (y === 120 || y === 121) v = 0.72 - (x - 32) / 100 * 0.16;
      if (x <= 34 || x >= 130) v -= 0.14;
      setB(x, y, rStand[dIdx(v, rStand.length, x, y)]);
    }
  }
  // Silver end latches on cassette
  for (const lx of [39, 121]) {
    for (let y = 124; y <= 129; y++) {
      for (let x = lx; x <= lx + 4; x++) setB(x, y, rSilver[y === 124 || x === lx ? 3 : 1]);
    }
  }

  // Top crossbar & silver tension clip clamps
  for (let y = 19; y <= 25; y++) {
    for (let x = 34; x <= 130; x++) {
      setB(x, y, rStand[dIdx(0.68 - (y - 19) * 0.09, rStand.length, x, y)]);
    }
  }
  for (const cx of [43, 82, 121]) {
    for (let y = 21; y <= 27; y++) {
      for (let dx = -2; dx <= 2; dx++) setB(cx + dx, y, rSilver[dx < 0 ? 3 : 1]);
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bandPos = u * 210 - 38;

    occ.set(bOcc);
    col.set(bCol);

    // Taut vivid chroma-green backdrop fabric with fine vertical weave & diagonal soft light band
    for (let y = 25; y <= 120; y++) {
      const k = (y - 25) / 95;
      const flutter = Math.sin(u * Math.PI * 2 + k * 4.2) * Math.sin(k * Math.PI) * 2.1;
      const xL = Math.round(39 - flutter);
      const xR = Math.round(125 + flutter);
      for (let x = xL; x <= xR; x++) {
        const idx = y * S + x;
        occ[idx] = 1;
        const weave = ((x ^ y) & 1) === 0 ? 0.025 : -0.025;
        let v = 0.42 + weave - (x - xL) / 86 * 0.12 - k * 0.10;
        // Subtle sewn matte fabric hems along borders
        if (x <= xL + 4 || x >= xR - 4 || y >= 117) v -= 0.18;
        if (y <= 28) v -= 0.14;
        // Diagonal soft white studio light band gliding gently across screen
        const dBand = Math.abs((x - 39) * 0.85 + (y - 25) * 0.72 - bandPos);
        if (dBand < 16 && x > xL + 3 && x < xR - 3 && y > 27 && y < 118) {
          v = Math.max(v, 0.94 - (dBand / 16) * 0.56);
        }
        col[idx] = rGreen[dIdx(v, rGreen.length, x, y)];
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 128) ? outD : (y < 24 ? outL : outM);
        }
      }
    }
    for (let y = 136; y < 148; y++) {
      for (let x = 24; x < 140; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return greenscreen_hi;
},
function(){
const softboxlight_hi = (() => {
  // ソフトボックス照明 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rFrame = ramp(["#111420", "#1c2232", "#2b3348", "#3e4866", "#586688", "#8090b2"]);
  const rDiff = ramp(["#bac9df", "#cfdcf0", "#e2ebf8", "#f0f5fc", "#f9fbff", "#ffffff"]);
  const rHalo = ramp(["#d6e8ff", "#e8f2ff", "#f6faff", "#ffffff"]);
  const outD = hex("#0d101c"), outM = hex("#262e44"), outL = hex("#525e7a");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Tripod stand legs
  function drawLeg(x0, y0, x1, y1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          setB(Math.round(cx + dx), Math.round(cy + dy), rFrame[dIdx(0.46 - dx * 0.14, rFrame.length, Math.round(cx + dx), Math.round(cy + dy))]);
        }
      }
    }
  }
  drawLeg(82, 112, 43, 142);
  drawLeg(82, 112, 121, 142);
  drawLeg(82, 112, 82, 142);
  // Central telescoping tripod mast & locking collar
  for (let y = 93; y <= 118; y++) {
    for (let x = 79; x <= 85; x++) {
      setB(x, y, rFrame[dIdx(0.54 - (x - 79) * 0.08, rFrame.length, x, y)]);
    }
  }
  for (let y = 110; y <= 115; y++) {
    for (let x = 75; x <= 89; x++) {
      setB(x, y, rFrame[dIdx(0.58 - (y - 110) * 0.10, rFrame.length, x, y)]);
    }
  }

  // Rear black reflective hood cone behind softbox frame
  for (let y = 89; y <= 98; y++) {
    const half = 36 - (y - 89) * 5.8;
    for (let x = Math.round(82 - half); x <= Math.round(82 + half); x++) {
      setB(x, y, rFrame[dIdx(0.32 - (y - 89) * 0.025, rFrame.length, x, y)]);
    }
  }

  // Outer matte-black square softbox hood rim (x = 34..130, y = 23..93)
  const fx0 = 34, fx1 = 130, fy0 = 23, fy1 = 93;
  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const dx = Math.max(0, fx0 + 3 - x, x - (fx1 - 3));
      const dy = Math.max(0, fy0 + 3 - y, y - (fy1 - 3));
      if (Math.hypot(dx, dy) > 3.6) continue;
      const isRim = (x <= fx0 + 7 || x >= fx1 - 7 || y <= fy0 + 7 || y >= fy1 - 7);
      if (!isRim) continue;
      const bevel = Math.min(x - fx0, fx1 - x, y - fy0, fy1 - y);
      let v = 0.36 - (x - fx0) / 96 * 0.10 - (y - fy0) / 70 * 0.14;
      if (y <= fy0 + 3 || x <= fx0 + 3) v += 0.28;
      if (y >= fy1 - 3 || x >= fx1 - 3) v -= 0.18;
      if (bevel === 7) v = 0.12;
      setB(x, y, rFrame[dIdx(v, rFrame.length, x, y)]);
    }
  }

  // Build selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 128) ? outD : (y < 28 ? outL : outM);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    data.set(bOut);

    // Subtle outward white halo bloom around softbox (solid Bayer-dithered pixels, no black border)
    if (glow > 0.20) {
      const pad = Math.round(2 + glow * 9.5);
      for (let y = fy0 - pad; y <= fy1 + pad; y++) {
        for (let x = fx0 - pad; x <= fx1 + pad; x++) {
          if (x < 10 || x >= S - 10 || y < 10 || y >= S - 10) continue;
          if (data[y * S + x]) continue;
          const dx = Math.max(0, fx0 - x, x - fx1);
          const dy = Math.max(0, fy0 - y, y - fy1);
          const d = Math.hypot(dx, dy);
          if (d <= pad && d > 0) {
            const k = d / pad;
            if (k < 0.42 || (k < 0.72 && ((x + y) & 1) === 0) || (k >= 0.72 && ((x & 1) === 0 && (y & 1) === 0))) {
              data[y * S + x] = rHalo[dIdx(1.0 - k + glow * 0.25, rHalo.length, x, y)];
            }
          }
        }
      }
    }

    // Glowing milky-white fabric diffuser panel with soft woven texture & breathing core
    for (let y = fy0 + 8; y <= fy1 - 8; y++) {
      const ny = (y - 58) / 27;
      for (let x = fx0 + 8; x <= fx1 - 8; x++) {
        const nx = (x - 82) / 40;
        const d = Math.hypot(nx, ny);
        const weave = ((x ^ y) & 1) === 0 ? 0.015 : -0.015;
        const v = clamp(0.92 + glow * 0.34 - d * (0.68 - glow * 0.30) + weave, 0, 1);
        data[y * S + x] = rDiff[dIdx(v, rDiff.length, x, y)];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return softboxlight_hi;
},
function(){
const cameragimbal_hi = (() => {
  // カメラスタビライザー 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rBody = ramp(["#0f121e", "#1a2030", "#273046", "#37435e", "#4b5978", "#657598", "#8fa0c2"]);
  const rSilver = ramp(["#475268", "#687792", "#8e9eb8", "#b8c6db", "#e2eaf5", "#ffffff"]);
  const rLens = ramp(["#0d182e", "#16335e", "#22589a", "#3888d8", "#74c2ff", "#c8ebff", "#ffffff"]);
  const grnOn = hex("#46e07e"), grnHi = hex("#cbffe0");
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  function setP(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  function drawTube(x0, y0, x1, y1, r) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2);
    const ir = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const v = 0.44 - ((dx + dy) / (r * 2.2)) * 0.56;
          setP(px, py, rBody[dIdx(v, rBody.length, px, py)]);
        }
      }
    }
  }

  function drawMotor(cx, cy, r) {
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (d > r - 2.3) setP(px, py, rSilver[dIdx(0.68 - (dx + dy) / r * 0.36, rSilver.length, px, py)]);
        else if (d < r * 0.34) setP(px, py, rBody[0]);
        else setP(px, py, rBody[dIdx(0.42 - (dx + dy) / r * 0.22, rBody.length, px, py)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.42;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 82, pivY = 71;
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];

    occ.fill(0);

    // Handheld gimbal grip shaft rotating smoothly below pivot
    const [gx0, gy0] = rot(0, 14);
    const [gx1, gy1] = rot(0, 68);
    drawTube(gx0, gy0, gx1, gy1, 8.8);
    // Silver bottom tripod screw cap
    const [bx0, by0] = rot(0, 66);
    drawMotor(bx0, by0, 5.2);
    // Thumb joystick & glowing green power indicator dot
    const [jx, jy] = rot(0, 28);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.4) setP(Math.round(jx + dx), Math.round(jy + dy), rSilver[dx + dy < 0 ? 4 : 1]);
      }
    }
    const [lx, ly] = rot(0, 38);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) setP(Math.round(lx + dx), Math.round(ly + dy), dx === 0 && dy === 0 ? grnHi : grnOn);
    }

    // Tilted 3-axis motor drums & L-shaped gimbal arm cradling behind camera
    const [yx, yy] = rot(0, 12);
    drawMotor(yx, yy, 8.8);
    const [ax1, ay1] = rot(-25, 5);
    drawTube(yx, yy, ax1, ay1, 5.2);
    const [ax2, ay2] = rot(-30, -25);
    drawTube(ax1, ay1, ax2, ay2, 4.6);
    drawMotor(ax1, ay1, 7.2);
    drawMotor(ax2, ay2, 6.4);

    // Stabilized counter-rotating horizontal arm holding camera dead-level!
    drawTube(ax2, ay2, 52, 48, 4.2);
    drawTube(52, 48, 82, 59, 2.8);
    drawTube(82, 59, 109, 50, 2.8);

    // Mini compact camera staying DEAD HORIZONTAL & rock steady
    const cx = 82, cy = 46;
    // Viewfinder hump
    for (let y = 27; y <= 34; y++) {
      for (let x = 73; x <= 91; x++) {
        setP(x, y, rBody[dIdx(0.56 - (y - 27) * 0.05 - (x - 73) / 18 * 0.14, rBody.length, x, y)]);
      }
    }
    // Silver shutter button & hot-shoe edge
    for (let y = 31; y <= 34; y++) {
      for (let x = 97; x <= 103; x++) setP(x, y, rSilver[y === 31 ? 5 : 2]);
    }
    // Matte-black compact camera body
    for (let y = 34; y <= 60; y++) {
      for (let x = 57; x <= 107; x++) {
        const dx = Math.max(0, 60 - x, x - 104);
        const dy = Math.max(0, 37 - y, y - 57);
        if (Math.hypot(dx, dy) > 3.6) continue;
        let v = 0.42 - (y - 34) / 26 * 0.22 - (x - 57) / 50 * 0.14;
        if (y <= 36 || x <= 59) v += 0.24;
        if (y >= 57 || x >= 104) v -= 0.16;
        setP(x, y, rBody[dIdx(v, rBody.length, x, y)]);
      }
    }
    // Tiny green ready indicator on camera front
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) setP(63 + dx, 39 + dy, dx === 0 && dy === 0 ? grnHi : grnOn);
    }

    // Multi-coated optical camera lens facing viewer
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.6) continue;
        const px = cx + dx, py = cy + dy;
        if (d >= 8.8) {
          setP(px, py, rSilver[dIdx(0.66 - (dx + dy) / 14 * 0.36, rSilver.length, px, py)]);
        } else if (d >= 7.2) {
          setP(px, py, rBody[0]);
        } else {
          const g = 0.32 - (dx + dy) / 10 * 0.34 + (d < 2.2 ? -0.25 : 0);
          setP(px, py, rLens[dIdx(g, rLens.length, px, py)]);
        }
      }
    }
    setP(cx - 3, cy - 3, rLens[6]);
    setP(cx - 2, cy - 3, rLens[5]);

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 106) ? outD : (y < 34 ? outL : outM);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cameragimbal_hi;
},
function(){
const pendisplay_hi = (() => {
  // 液晶ペンタブレット 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rBezel = ramp(["#0f121e", "#1a1f30", "#272e44", "#37425c", "#4e5c7c", "#7484a6"]);
  const rScreen = ramp(["#111728", "#182138", "#222e4a", "#324368"]);
  const rSilver = ramp(["#566278", "#8696b0", "#b8c6db", "#e8eef8", "#ffffff"]);
  const rCyan = ramp(["#1f7ab8", "#3cb8ff", "#88e0ff", "#e8fbff"]);
  const rPink = ramp(["#b82b78", "#ff5cb2", "#ffaad8", "#fff0f8"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Rear folding easel stand behind tablet
  for (let y = 114; y <= 135; y++) {
    const xStart = Math.round(45 + (y - 114) * 0.9);
    for (let x = xStart; x <= 101; x++) {
      if (x > 58 && x < 89 && y > 123) continue;
      setB(x, y, rBezel[dIdx(0.32 - (y - 114) / 21 * 0.24, rBezel.length, x, y)]);
    }
  }

  // Thin angled black LCD pen display frame (oblique tilted)
  for (let y = 34; y <= 119; y++) {
    const k = (y - 34) / 85;
    const xL = Math.round(30 - k * 12);
    const xR = Math.round(126 - k * 7);
    for (let x = xL; x <= xR; x++) {
      const onBezel = (x <= xL + 10 || x >= xR - 5 || y <= 40 || y >= 112);
      if (onBezel) {
        let v = 0.34 - (x - xL) / 96 * 0.14 - k * 0.12;
        if (y <= 36 || x <= xL + 2) v += 0.30;
        else if (y >= 115 || x >= xR - 2) v -= 0.18;
        // Express shortcut buttons along left bezel
        if (x >= xL + 3 && x <= xL + 6 && (y === 55 || y === 56 || y === 67 || y === 68 || y === 79 || y === 80 || y === 91 || y === 92)) {
          v = 0.65;
        }
        setB(x, y, rBezel[dIdx(v, rBezel.length, x, y)]);
      } else {
        // Dark anti-glare laminated LCD glass surface with diagonal sheen
        const sheen = Math.exp(-Math.pow(((x - 48) + (y - 42) * 0.62) / 9, 2)) * 0.34;
        const sheen2 = Math.exp(-Math.pow(((x - 66) + (y - 48) * 0.62) / 4, 2)) * 0.18;
        const v = 0.24 - k * 0.14 + sheen + sheen2;
        setB(x, y, rScreen[dIdx(v, rScreen.length, x, y)]);
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  function drawStrokePt(cx, cy, r, rList) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 10 || px >= S - 10 || py < 10 || py >= S - 10) continue;
        col[py * S + px] = rList[d < r * 0.45 ? 3 : d < r * 0.78 ? 2 : 1];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const penSway = Math.sin(u * Math.PI * 2) * 3.2;

    occ.set(bOcc);
    col.set(bCol);

    // Vivid sky-blue & pink smooth curved brush strokes painted live on display
    const maxLen = Math.round(22 + Math.sin(u * Math.PI) * 62);
    for (let i = 0; i <= maxLen; i++) {
      const k = i / 84;
      const cx1 = 36 + k * 66;
      const cy1 = 79 - Math.sin(k * Math.PI * 2) * 18;
      drawStrokePt(cx1, cy1, i > maxLen - 5 ? 2.4 : 2.0, rCyan);

      const cx2 = 36 + k * 63;
      const cy2 = 72 + Math.sin(k * Math.PI * 2 + 0.6) * 20;
      drawStrokePt(cx2, cy2, i > maxLen - 5 ? 2.4 : 2.0, rPink);
    }

    // Active glowing white spark dot at leading drawing tip
    const tk = maxLen / 84;
    const tx = Math.round(36 + tk * 66), ty = Math.round(79 - Math.sin(tk * Math.PI * 2) * 18);
    col[ty * S + tx] = rSilver[4];
    col[(ty - 1) * S + tx] = rCyan[3]; col[(ty + 1) * S + tx] = rCyan[3];
    col[ty * S + (tx - 1)] = rCyan[3]; col[ty * S + (tx + 1)] = rCyan[3];

    // Black ergonomic stylus pen floating/bobbing softly on right side
    for (let i = 0; i <= 82; i++) {
      const k = i / 82;
      const px = 142 - k * 21 + penSway * (1 - k * 0.5);
      const py = 41 + k * 82;
      const r = k > 0.84 ? (1 - (k - 0.84) / 0.16) * 4.4 + 0.9 : 4.8;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const qx = Math.round(px + dx), qy = Math.round(py + dy);
          if (qx < 6 || qx >= S - 6 || qy < 6 || qy >= S - 6) continue;
          const idx = qy * S + qx;
          occ[idx] = 1;
          if (k > 0.92) col[idx] = rSilver[4];
          else if (k > 0.36 && k < 0.50 && Math.abs(dx) <= 1) col[idx] = rSilver[dx < 0 ? 3 : 1];
          else if (k < 0.08) col[idx] = rSilver[2];
          else col[idx] = rBezel[dIdx(0.46 - (dx / r) * 0.38, rBezel.length, qx, qy)];
        }
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 118 || x > 142) ? outD : (y < 40 ? outL : outM);
        }
      }
    }
    for (let y = 128; y < 140; y++) {
      for (let x = 40; x < 106; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pendisplay_hi;
},
function(){
const actioncamera_hi = (() => {
  // アクションカメラ 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2c", "#242b3f", "#333d56", "#485574", "#647498", "#8fa0c2"]);
  const rSilver = ramp(["#475268", "#6b7a96", "#96a5be", "#c2cedf", "#e8eef8", "#ffffff"]);
  const rLens = ramp(["#0b1424", "#152b4f", "#224d86", "#3a78bc", "#6cb4ef", "#b8e4ff", "#eef9ff", "#ffffff"]);
  const rRed = ramp(["#6a141e", "#c62432", "#f03c46", "#ff8488", "#ffdad8"]);
  const rLcd = ramp(["#122036", "#1d3556", "#2f537e", "#76c6f6"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Twin bottom folding mount fingers
  for (const mx of [64, 83]) {
    for (let y = 125; y <= 143; y++) {
      for (let x = mx; x <= mx + 10; x++) {
        if (Math.hypot((x - (mx + 5)) / 3.4, (y - 135) / 3.4) < 1.0) continue;
        setB(x, y, rBody[dIdx(0.45 - (x - mx) * 0.04, rBody.length, x, y)]);
      }
    }
  }

  // Top shutter button with red collar ring
  for (let y = 26; y <= 35; y++) {
    for (let x = 42; x <= 67; x++) {
      if (y <= 29) setB(x, y, rRed[y === 26 ? 3 : 2]);
      else setB(x, y, rBody[dIdx(0.46 - (y - 29) * 0.05, rBody.length, x, y)]);
    }
  }

  // Right 3/4 side depth with textured rubber grip ridges
  for (let y = 37; y <= 125; y++) {
    for (let x = 124; x <= 141; x++) {
      const k = (x - 124) / 17;
      const topY = 39 - k * 7;
      const botY = 125 - k * 6;
      if (y < topY || y > botY) continue;
      let v = 0.34 - k * 0.22;
      if (y % 7 === 0 && x > 126 && x < 138) v = 0.08;
      if (x === 124) v = 0.08;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Oblique top bevel surface
  for (let y = 32; y <= 39; y++) {
    const k = (39 - y) / 7;
    const xL = Math.round(25 + k * 12);
    const xR = Math.round(126 + k * 14);
    for (let x = xL; x <= xR; x++) {
      setB(x, y, rBody[dIdx(0.58 + k * 0.14 - (x - xL) / 110 * 0.20, rBody.length, x, y)]);
    }
  }

  // Main palm-sized matte-black cube front face
  for (let y = 39; y <= 125; y++) {
    for (let x = 23; x <= 126; x++) {
      const dx = Math.max(0, 32 - x, x - 117);
      const dy = Math.max(0, 48 - y, y - 116);
      if (Math.hypot(dx, dy) > 9.4) continue;
      const micro = (hash2(x, y) - 0.5) * 0.05;
      let v = 0.38 - (x - 23) / 103 * 0.14 - (y - 39) / 86 * 0.12 + micro;
      if (y <= 42 || x <= 26) v = 0.64 - (x - 23) / 103 * 0.16;
      if (y >= 121 || x >= 122) v -= 0.18;
      // Subtle molded square frame bezel around left front LCD
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Left monochrome status LCD panel
  for (let y = 62; y <= 92; y++) {
    for (let x = 32; x <= 60; x++) {
      if (y === 62 || x === 32) setB(x, y, rBody[0]);
      else if (y === 92 || x === 60) setB(x, y, rBody[5]);
      else {
        let c = rLcd[y < 74 ? 1 : 0];
        if (y >= 69 && y <= 72 && x >= 37 && x <= 53 && (x % 4 !== 0)) c = rLcd[3];
        if (y >= 80 && y <= 83 && x >= 37 && x <= 46) c = rSilver[3];
        setB(x, y, c);
      }
    }
  }
  // Mode badge emblem below screen
  for (let y = 102; y <= 106; y++) {
    for (let x = 39; x <= 52; x++) setB(x, y, rSilver[y === 102 ? 4 : 2]);
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 120 || x > 136) ? outD : (y < 40 ? outL : outM);
      }
    }
  }
  for (let y = 136; y < 148; y++) {
    for (let x = 58; x < 98; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  // Precompute wide-angle protruding glass lens coordinates
  const lx = 94, ly = 82;
  const lensPts = [];
  for (let dy = -30; dy <= 30; dy++) {
    for (let dx = -30; dx <= 30; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 29.6) continue;
      if (d >= 24.0) {
        const knurl = Math.sin(Math.atan2(dy, dx) * 28) * 0.08;
        bOut[(ly + dy) * S + (lx + dx)] = rSilver[dIdx(0.56 - (dx + dy) / 36 * 0.36 + knurl, rSilver.length, lx + dx, ly + dy)];
      } else if (d >= 20.6) {
        bOut[(ly + dy) * S + (lx + dx)] = rBody[dIdx(0.28 - (dx + dy) / 32 * 0.22, rBody.length, lx + dx, ly + dy)];
      } else {
        lensPts.push(dx, dy, d);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recOn = (t % 12) < 7;
    const glintPos = ((u * 2) % 1) * 72 - 36;
    data.set(bOut);

    // Blinking red recording indicator LED upper-left
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.5) continue;
        data[(51 + dy) * S + (41 + dx)] = recOn ? rRed[d < 1.0 ? 4 : dx + dy < 0 ? 3 : 2] : rRed[0];
      }
    }

    // Wide-angle multi-coated convex lens with gliding icy-blue reflection sweep
    for (let k = 0; k < lensPts.length; k += 3) {
      const dx = lensPts[k], dy = lensPts[k + 1], d = lensPts[k + 2];
      const px = lx + dx, py = ly + dy;
      const idx = py * S + px;
      let v;
      if (d > 15.2) v = 0.38 - (dx + dy) / 28 * 0.26;
      else if (d > 9.8) v = 0.14 - (dx + dy) / 30 * 0.16;
      else if (d > 5.0) v = 0.42 - (dx + dy) / 20 * 0.22;
      else v = 0.04;
      // Gliding diagonal blue-white specular streak
      const band = Math.abs((dx + dy) - glintPos);
      if (band < 2.6) v = 0.96;
      else if (band < 6.4) v = Math.max(v, 0.72 - (band - 2.6) * 0.08);
      data[idx] = rLens[dIdx(v, rLens.length, px, py)];
    }
    // Crisp tiny curved inner glint sparkle
    data[(ly - 11) * S + (lx - 9)] = rLens[7];
    data[(ly - 11) * S + (lx - 8)] = rLens[6];
    data[(ly - 10) * S + (lx - 9)] = rLens[6];

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return actioncamera_hi;
},
function(){
const teleprompter_hi = (() => {
  // テレプロンプター 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rHood = ramp(["#0e111b", "#181d2c", "#242b3f", "#333d56", "#485574", "#68789a"]);
  const rSilver = ramp(["#4e5970", "#7684a0", "#a6b4cc", "#dce5f2"]);
  const rGlass = ramp(["#2c557a", "#3e76a6", "#5ea0d2", "#88c2ec", "#b6e0fa", "#e0f4ff", "#ffffff"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Flat black base rail & display tray
  for (let y = 117; y <= 139; y++) {
    for (let x = 23; x <= 141; x++) {
      if ((x === 23 || x === 141) && y >= 137) continue;
      let v = 0.40 - (y - 117) / 22 * 0.28;
      if (y === 117 || y === 118) v = 0.72;
      // Sleek aluminum mounting rail stripe
      if (y >= 123 && y <= 126 && x >= 34 && x <= 130) {
        setB(x, y, rSilver[dIdx(0.76 - (y - 123) * 0.16, rSilver.length, x, y)]);
        continue;
      }
      setB(x, y, rHood[dIdx(v, rHood.length, x, y)]);
    }
  }
  // Side knurled mounting thumbscrew knobs
  for (const kx of [26, 132]) {
    for (let y = 123; y <= 132; y++) {
      for (let x = kx; x <= kx + 5; x++) {
        const knurl = (y & 1) === 0 ? 0.14 : -0.10;
        setB(x, y, rSilver[dIdx(0.58 - (x - kx) * 0.08 + knurl, rSilver.length, x, y)]);
      }
    }
  }

  // Tapered matte-black teleprompter hood back wall & outer shroud
  for (let y = 27; y <= 116; y++) {
    const k = (y - 27) / 89;
    const xL = Math.round(30 - k * 7);
    const xR = Math.round(134 + k * 7);
    for (let x = xL; x <= xR; x++) {
      if (y >= 36 && y <= 114 && x >= xL + 9 && x <= xR - 9) {
        setB(x, y, rHood[y < 52 || x > xR - 18 ? 1 : 0]);
      } else {
        let v = 0.42 - (x - xL) / 104 * 0.16 - k * 0.10;
        if (y <= 32 || x <= xL + 2) v += 0.28;
        if (x >= xR - 4) v -= 0.18;
        setB(x, y, rHood[dIdx(v, rHood.length, x, y)]);
      }
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 140) ? outD : (y < 32 ? outL : outM);
      }
    }
  }
  for (let y = 134; y < 144; y++) {
    for (let x = 20; x < 144; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scrollOff = u * 64;
    data.set(bOut);

    // 45-degree angled translucent half-mirror glass pane with smooth scrolling guide bars
    for (let y = 36; y <= 113; y++) {
      const k = (y - 36) / 77;
      const gxL = Math.round(52 - k * 18);
      const gxR = Math.round(128 - k * 18);
      for (let x = gxL; x <= gxR; x++) {
        const isEdge = (x === gxL || x === gxR || y === 36 || y === 113);
        const idx = y * S + x;
        if (isEdge) {
          data[idx] = (y === 36 || x === gxL) ? rGlass[6] : rGlass[0];
          continue;
        }
        const nx = (x - gxL) / Math.max(1, gxR - gxL);
        let v = 0.42 - nx * 0.24 - k * 0.14;
        if (nx < 0.08 || k < 0.08) v += 0.24;

        // Scrolling pale sky-blue horizontal text-guide stripe bands (bottom -> top, no actual text!)
        const localV = (y - 36 + scrollOff) % 16;
        if (localV >= 2.5 && localV < 8.0 && x > gxL + 10 && x < gxR - 10) {
          const lineIdx = Math.floor((y - 36 + scrollOff) / 16);
          const marginR = (lineIdx % 3) * 10;
          if (x < gxR - 12 - marginR) {
            v = Math.max(v, localV < 5.0 ? 0.88 : 0.72);
          }
        }
        // Subtle diagonal glass specular reflection fading smoothly across upper pane
        const sd = Math.abs((x - gxL) * 0.72 - (y - 36) * 1.05);
        if (sd < 3.6 && y < 86 && x < gxR - 14) {
          const fade = 1 - (y - 36) / 50;
          if (fade > 0.2 && ((x + y) & 1) === 0 || (sd < 1.6 && fade > 0.45)) {
            v = Math.max(v, 0.76 + fade * 0.20);
          }
        }

        data[idx] = rGlass[dIdx(v, rGlass.length, x, y)];
      }
    }

    // Crisp left hood chamfer edge overlapping glass corner
    for (let y = 27; y <= 116; y++) {
      const xL = Math.round(30 - ((y - 27) / 89) * 7);
      data[y * S + xL] = rHood[5];
      data[y * S + (xL + 1)] = rHood[4];
      data[y * S + (xL + 2)] = rHood[3];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return teleprompter_hi;
},
function(){
const videomixer_hi = (() => {
  // 映像スイッチャー 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2c", "#242b3f", "#333d56", "#485574", "#647498", "#8fa0c2"]);
  const rSilver = ramp(["#475268", "#6b7a96", "#96a5be", "#c2cedf", "#e8eef8", "#ffffff"]);
  const rRedOn = ramp(["#a81e2c", "#df303c", "#f85860", "#ff9ea2", "#ffe0e0"]);
  const rRedOff = ramp(["#3a141c", "#521d26", "#6b2832"]);
  const rGrnOn = ramp(["#187c3a", "#26b856", "#4ce078", "#a4f8be", "#e2ffea"]);
  const rGrnOff = ramp(["#122e1c", "#1b442a", "#265c3a"]);
  const rYel = ramp(["#785c18", "#f6c438", "#fff0a8"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Wide matte-black tabletop video switcher body (3/4 trapezoid)
  for (let y = 41; y <= 126; y++) {
    const k = (y - 41) / 85;
    const xL = Math.round(23 - k * 7);
    const xR = Math.round(141 + k * 7);
    for (let x = xL; x <= xR; x++) {
      const micro = (hash2(x, y) - 0.5) * 0.04;
      let v = 0.36 - k * 0.14 + micro;
      if (y <= 45 || x <= xL + 3) v += 0.24;
      else if (x >= xR - 3) v -= 0.12;
      if (y >= 111) v = 0.16 - (y - 111) / 15 * 0.08;
      if (y === 109) v = 0.72;
      if (y === 110) v = 0.24;
      // Seam dividing button bank & T-bar zone
      if (x === 112 && y > 45 && y < 109) v = 0.08;
      if (x === 113 && y > 45 && y < 109) v = 0.56;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Recessed dark vertical track slot for T-bar fader on right
  for (let y = 55; y <= 101; y++) {
    for (let x = 127; x <= 132; x++) setB(x, y, rBody[0]);
    if ((y - 55) % 6 === 0) {
      setB(120, y, rSilver[2]); setB(121, y, rSilver[2]); setB(122, y, rSilver[2]);
      setB(137, y, rSilver[2]); setB(138, y, rSilver[2]); setB(139, y, rSilver[2]);
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 112 || x > 144) ? outD : (y < 46 ? outL : outM);
      }
    }
  }
  for (let y = 124; y < 132; y++) {
    for (let x = 14; x < 150; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  function drawButton(x0, y0, w, h, lit, onR, offR) {
    if (lit) {
      // Subtle translucent glow border directly on matte panel
      for (let y = y0 - 2; y < y0 + h + 2; y++) {
        for (let x = x0 - 2; x < x0 + w + 2; x++) {
          if (x >= x0 && x < x0 + w && y >= y0 && y < y0 + h) continue;
          if (((x + y) & 1) === 0) data[y * S + x] = onR[0];
        }
      }
    }
    for (let y = y0; y < y0 + h; y++) {
      const ny = (y - y0) / (h - 1);
      for (let x = x0; x < x0 + w; x++) {
        const nx = (x - x0) / (w - 1);
        const rim = y === y0 || x === x0 ? 1 : (y === y0 + h - 1 || x === x0 + w - 1 ? -1 : 0);
        if (lit) {
          const v = 0.65 - (nx * 0.16 + ny * 0.24) + (rim === 1 ? 0.30 : rim === -1 ? -0.35 : 0);
          data[y * S + x] = onR[dIdx(v, onR.length, x, y)];
        } else {
          const v = 0.55 - (nx * 0.20 + ny * 0.30) + (rim === 1 ? 0.28 : rim === -1 ? -0.38 : 0);
          data[y * S + x] = offR[dIdx(v, offR.length, x, y)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let leverPos = 0, swapped = false;
    if (t < 14) { leverPos = t / 13; }
    else if (t < 24) { leverPos = 1; swapped = true; }
    else if (t < 38) { leverPos = 1 - (t - 24) / 13; swapped = true; }
    else { leverPos = 0; swapped = false; }

    data.set(bOut);

    // Top tiny status indicator pips
    for (let i = 0; i < 4; i++) {
      const lit = swapped ? i === 2 : i === 0;
      const sx = 35 + i * 20;
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          data[(50 + dy) * S + (sx + dx)] = lit ? rYel[dx === 0 && dy === 0 ? 2 : 1] : rSilver[1];
        }
      }
    }

    // Large square backlit Program RED & Preview GREEN switcher button banks
    for (let i = 0; i < 4; i++) {
      const bx = 29 + i * 20.5;
      const topLit = swapped ? (i === 2) : (i === 0);
      const botLit = swapped ? (i === 0) : (i === 2);
      drawButton(Math.round(bx), 62, 14, 14, topLit, rRedOn, rRedOff);
      drawButton(Math.round(bx), 84, 14, 14, botLit, rGrnOn, rGrnOff);
    }

    // Brushed chrome T-bar fader lever gliding front -> back -> front
    const handleY = Math.round(94 - leverPos * 34);
    const stemBaseY = 78;
    for (let y = Math.min(stemBaseY, handleY); y <= Math.max(stemBaseY, handleY); y++) {
      for (let x = 127; x <= 132; x++) {
        data[y * S + x] = rSilver[dIdx(0.68 - (x - 127) * 0.12, rSilver.length, x, y)];
      }
    }
    // Chunky sculpted brushed-silver T-bar handle crosspiece
    for (let y = handleY - 5; y <= handleY + 5; y++) {
      const ny = (y - (handleY - 5)) / 10;
      for (let x = 116; x <= 143; x++) {
        const nx = (x - 116) / 27;
        let v = 0.68 - ny * 0.48 + Math.exp(-Math.pow((ny - 0.24) * 3.8, 2)) * 0.30;
        if (x === 116 || x === 143) v -= 0.28;
        if (y === handleY - 5 || y === handleY + 5 || x === 115 || x === 144) v = y === handleY - 5 ? 0.96 : 0.08;
        data[y * S + x] = rSilver[dIdx(v, rSilver.length, x, y)];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return videomixer_hi;
}
]);
