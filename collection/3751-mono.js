window.pixelBatch("3751-mono",[
function(){
const tumbledryer_mono = (() => {
  // 衣類乾燥機 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  // Precompute static 3/4 cabinet body directly at 156px
  function buildBase() {
    ink.fill(0); part.fill(0);
    // rubber feet (part 1)
    const feet = [[28,42,130,138],[100,114,130,138],[118,128,128,136]];
    for (const [x0, x1, y0, y1] of feet) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = y < y0 + 2 ? 9 : (y === y0 + 2 ? 12 : 16);
          setPx(x, y, bd(x, y, d), 1);
        }
      }
    }
    // right side panel depth (part 2)
    for (let y = 26; y <= 130; y++) {
      for (let x = 119; x <= 135; x++) {
        if (x === 135 && (y === 26 || y === 130)) continue;
        const u = (x - 119) / 16;
        const v = (y - 26) / 104;
        let dens = 6.0 + u * 4.2 + v * 2.4;
        if (y < 30) dens = 1.5;
        else if (y > 124) dens += 3.0;
        if (x === 120 || x === 121) dens = 13;
        if (y === 56 || y === 57 || y === 117 || y === 118) dens = 14;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // top oblique lid bevel (part 3)
    for (let y = 18; y <= 26; y++) {
      const sh = (26 - y) * 1.45;
      const x0 = Math.round(23 + sh), x1 = Math.round(122 + sh);
      for (let x = x0; x <= Math.min(134, x1); x++) {
        let dens = y <= 20 ? 0 : (y <= 23 ? 0.6 : 1.8);
        if (x > 116) dens += (x - 116) * 0.25;
        if (y === 26) dens = 14;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // main front cabinet (part 4)
    for (let y = 26; y <= 131; y++) {
      for (let x = 21; x <= 119; x++) {
        const dx = Math.max(0, 26 - x, x - 114);
        const dy = Math.max(0, 31 - y, y - 126);
        if (Math.hypot(dx, dy) > 5.3) continue;
        const nx = (x - 21) / 98;
        const ny = (y - 26) / 105;
        let dens = 0.2 + nx * 1.3 + ny * 1.1;
        if (y <= 28 || x <= 23) dens = 0;
        else if (x >= 115) dens = 3.8 + (x - 115) * 1.1;
        if (y >= 119) dens = 3.2 + (y - 119) * 0.65;
        // plinth band seam & lower kick plate
        if (y === 117 || y === 118) dens = 16;
        else if (y === 119 || y === 120) dens = 0;
        // upper control bar horizontal groove
        if (y === 47 || y === 48) dens = 16;
        else if (y === 49 || y === 50) dens = 0;
        if (y === 29 || y === 30) dens = 0;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // detergent drawer handle (part 5)
    for (let y = 30; y <= 44; y++) {
      for (let x = 27; x <= 55; x++) {
        const onEdge = x === 27 || x === 55 || y === 30 || y === 44;
        if (onEdge) { setPx(x, y, 2, 5); continue; }
        let dens = y < 34 ? 1.0 : (y > 40 ? 4.5 : 2.2);
        if (y >= 36 && y <= 39 && x >= 31 && x <= 51) dens = y === 36 ? 13 : 9.0;
        if (x === 28 || y === 31) dens = 0;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // dark LED status panel (part 6)
    for (let y = 32; y <= 42; y++) {
      for (let x = 62; x <= 86; x++) {
        const border = x === 62 || x === 86 || y === 32 || y === 42;
        setPx(x, y, border ? 2 : bd(x, y, 14.5), 6);
      }
    }
    // rotary silver program dial + ticks (part 7)
    const dcx = 102, dcy = 37;
    for (let a = 0; a < 8; a++) {
      const ang = a * Math.PI * 0.25 - Math.PI * 0.5;
      const tx = Math.round(dcx + Math.cos(ang) * 9.5);
      const ty = Math.round(dcy + Math.sin(ang) * 9.5);
      if (tx >= 90 && tx <= 114 && ty >= 27 && ty <= 46) setPx(tx, ty, 2, 4);
    }
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.6) continue;
        let dens = 4.5 + (dx + dy) * 0.45;
        if (d > 6.2) dens = 16;
        else if (dx + dy < -3.5) dens = 0;
        else if (d < 4.5 && dx > 1 && dy > 1) dens = 8.5;
        setPx(dcx + dx, dcy + dy, bd(dcx + dx, dcy + dy, dens), 7);
      }
    }
    // dial pointer notch
    for (let y = dcy - 6; y <= dcy - 3; y++) setPx(dcx, y, 2, 7);
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ang = (t / N) * Math.PI * 2;
    ink.set(baseInk);
    part.set(basePart);

    // indicator LEDs in dark panel
    for (let y = 35; y <= 38; y++) {
      for (let x = 66; x <= 71; x++) setPx(x, y, 1, 6);
      const amberOn = (t % 12) < 8;
      for (let x = 76; x <= 81; x++) setPx(x, y, amberOn ? 1 : bd(x, y, 11), 6);
    }

    // big front circular silver door rim & tumbling drum
    const cx = 69, cy = 84;
    for (let dy = -35; dy <= 35; dy++) {
      for (let dx = -35; dx <= 35; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 34.5) continue;
        const px = cx + dx, py = cy + dy;
        if (d >= 26.6) {
          // sculpted chrome ring bevel
          let dens = 4.6 + (dx + dy) * 0.14;
          if (d > 32.8 || d < 28.0) dens = 16;
          else if (d > 31.2) dens = (dx + dy < -6) ? 1 : 9.5;
          else if (dx + dy < -14) dens = 0;
          else if (dx + dy < -4) dens = 1.6;
          else if (dx + dy > 16) dens = 9.0;
          // woodcut lathe ring accent
          if (Math.abs(d - 30.2) < 0.7 && dx + dy > -8) dens = 10.5;
          // door latch notch on right
          if (dx >= 26 && Math.abs(dy) <= 5) {
            dens = (dx >= 29 && dx <= 32 && Math.abs(dy) <= 3) ? 16 : 9;
          }
          // subtle left hinge block
          if (dx <= -28 && Math.abs(dy) <= 7) dens = dx <= -32 ? 16 : 11;
          setPx(px, py, bd(px, py, dens), 8);
        } else {
          // dark drum interior with rotating baffles
          let dens = d > 23.2 ? 15.2 : 13.4;
          const ribA = Math.atan2(dy, dx) - ang;
          if (d > 14 && d < 24.5 && Math.cos(ribA * 3) > 0.84) {
            dens = 9.0;
          }
          // subtle drum back perforation dots
          const rx = dx * Math.cos(-ang) - dy * Math.sin(-ang);
          const ry = dx * Math.sin(-ang) + dy * Math.cos(-ang);
          if (d < 22 && ((Math.round(rx + 40) % 6 === 0) && (Math.round(ry + 40) % 6 === 0))) {
            dens = 10.8;
          }
          setPx(px, py, bd(px, py, dens), 9);
        }
      }
    }

    // swirling two distinct soft cloth silhouettes (light cloth + mid-shaded cloth)
    for (let dy = -25; dy <= 25; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 24.6) continue;
        // cloth 1 (brighter sky-blue equivalent: airy light Bayer 1..4)
        const b1x = Math.cos(ang) * 11.2;
        const b1y = Math.sin(ang) * 11.2;
        const d1p = Math.hypot(dx - b1x, dy - b1y);
        const a1 = Math.atan2(dy - b1y, dx - b1x);
        const r1 = 13.6 + Math.sin(ang * 2 + a1 * 2) * 2.4;
        if (d1p < r1) {
          let dens = 2.0;
          if (d1p > r1 - 1.5) dens = 16;
          else if (d1p < 5.5 && dy < b1y + 1) dens = 0;
          else if (d1p > r1 - 4.5 || dy > b1y + 4) dens = 5.2;
          // fold line curve
          if (Math.abs(Math.sin(a1 * 3 + d1p * 0.25)) < 0.09 && d1p > 3 && d1p < r1 - 3) dens = 11;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 10);
        }
        // cloth 2 (warm yellow equivalent: mid woodcut tone 5..8, clearly separated from cloth 1)
        const b2x = Math.cos(ang + Math.PI) * 11.2;
        const b2y = Math.sin(ang + Math.PI) * 11.2;
        const d2p = Math.hypot(dx - b2x, dy - b2y);
        const a2 = Math.atan2(dy - b2y, dx - b2x);
        const r2 = 13.0 + Math.sin(ang * 2 + a2 * 2 + 1) * 2.3;
        if (d2p < r2) {
          let dens = 6.2;
          if (d2p > r2 - 1.5) dens = 16;
          else if (d2p < 5.0 && dy < b2y + 1) dens = 1.2;
          else if (d2p > r2 - 4.2 || dy > b2y + 4) dens = 10.0;
          if (Math.abs(Math.cos(a2 * 3 + d2p * 0.28)) < 0.09 && d2p > 3 && d2p < r2 - 3) dens = 13;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 11);
        }
      }
    }

    // fixed curved glass specular highlight arcs
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 17.8 && d < 22.8 && dx < -3 && dy < -3 && dx > -19) {
          const s = dx + dy;
          if (s < -13 && s > -27) {
            setPx(cx + dx, cy + dy, 1, 12);
          }
        }
        if (d > 19.6 && d < 22.2 && dx > 9 && dy > 9 && dx + dy > 21 && dx + dy < 29) {
          setPx(cx + dx, cy + dy, 1, 12);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return tumbledryer_mono;
},
function(){
const shoedryer_mono = (() => {
  // 靴乾燥機 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawNozzle(side, lid) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = 78 + side * (15 + u * 35 + Math.sin(u * 1.4) * 3.2);
      const cy = 96 - u * 46;
      const rad = 9.0 + (u > 0.84 ? (u - 0.84) * 18 : 0);
      const ribPhase = Math.sin(u * Math.PI * 16);
      const isPeak = ribPhase > 0.35;
      const isGroove = ribPhase < -0.58;
      const rUse = rad + (isPeak ? 1.1 : (isGroove ? -0.5 : 0));
      const ri = Math.ceil(rUse);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rUse) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          // blue hose mid-tone engraved woodcut shading (4..9)
          let dens = 5.4 + (dy / rad) * 2.8 + ((dx * side) / rad) * 2.2;
          if (isGroove) dens = 13.5;
          else if (isPeak) dens = Math.max(0, dens - 3.6);
          if (dy < -3 && dx * side < 0) dens = Math.min(dens, 1.0);
          setPx(px, py, bd(px, py, dens), lid);
        }
      }
    }
    // flared nozzle rim & dark oval bore
    const tx = Math.round(78 + side * 52.5);
    const ty = 48;
    for (let dy = -7; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 9.2, dy / 5.2);
        if (d <= 1.0) {
          const inner = Math.hypot(dx / 7.2, dy / 3.5) <= 1.0;
          const dens = inner ? (dy < -1 ? 10 : 16) : (dx * side < 0 || dy < -2 ? 1.5 : 8.5);
          setPx(tx + dx, ty + dy, bd(tx + dx, ty + dy, dens), lid + 1);
        }
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // hoses (left part 2, right part 4)
    drawNozzle(-1, 2);
    drawNozzle(1, 4);

    // base rubber feet (part 1)
    for (const [x0, x1] of [[50,62],[94,106]]) {
      for (let y = 133; y <= 139; y++) {
        for (let x = x0; x <= x1; x++) {
          setPx(x, y, bd(x, y, y < 135 ? 10 : 16), 1);
        }
      }
    }
    // rounded white compact unit (part 6)
    for (let y = 93; y <= 134; y++) {
      for (let x = 43; x <= 113; x++) {
        const dx = Math.max(0, 52 - x, x - 104);
        const dy = Math.max(0, 102 - y, y - 125);
        if (Math.hypot(dx, dy) > 9.8) continue;
        const nx = (x - 78) / 35;
        const ny = (y - 113.5) / 20.5;
        let dens = 0.5 + (nx + 0.3) * 1.4 + (ny + 0.3) * 1.8;
        if (y <= 97 || x <= 48) dens = 0;
        if (y >= 127) dens = 4.5 + (y - 127) * 0.9;
        if (y === 103 || y === 104) dens = 12;
        if (y === 105) dens = 0;
        setPx(x, y, bd(x, y, dens), 6);
      }
    }
    // lower intake grille slats
    for (let x = 54; x <= 102; x += 6) {
      for (let y = 119; y <= 127; y++) {
        setPx(x, y, 2, 6);
        setPx(x + 1, y, 2, 6);
        setPx(x + 2, y, 1, 6);
      }
    }
    // base blue port collar rings (part 7)
    for (const px0 of [62, 94]) {
      for (let y = 91; y <= 97; y++) {
        for (let x = px0 - 10; x <= px0 + 10; x++) {
          const dens = (y === 91 || y === 97) ? 14 : (x < px0 - 2 ? 2.5 : (x > px0 + 5 ? 9.5 : 5.5));
          setPx(x, y, bd(x, y, dens), 7);
        }
      }
    }
    // center rotary button (part 8)
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.6) {
          let dens = d > 4.2 ? 15 : (dx + dy < -1 ? 0 : (dx + dy > 2 ? 7 : 3));
          setPx(78 + dx, 110 + dy, bd(78 + dx, 110 + dy, dens), 8);
        }
      }
    }
    setPx(78, 107, 2, 8);
    setPx(78, 108, 2, 8);
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function drawHeatWave(side, phase) {
    const tx = 78 + side * 52.5;
    const baseY = 44;
    for (let w = 0; w < 3; w++) {
      const p = (phase + w * 0.33) % 1;
      if (p > 0.88) continue;
      const lift = p * 31;
      const cy = Math.round(baseY - lift);
      const sway = Math.round(Math.sin(p * Math.PI * 2.5 + w) * 4.8);
      const halfW = Math.round(5 + p * 8.5);
      const skipStep = p > 0.62 ? 2 : 1;
      for (let dx = -halfW; dx <= halfW; dx += skipStep) {
        const arc = Math.round(Math.cos((dx / Math.max(1, halfW)) * 1.45) * 3.0);
        const px = Math.round(tx + sway + dx);
        const py = cy - arc;
        if (py < 10 || px < 8 || px > S - 9) continue;
        // crisp inked wavy rib with bright white inner glow
        setPx(px, py - 1, 2, 210);
        setPx(px, py, 1, 210);
        if (p < 0.72) setPx(px, py + 1, 1, 210);
        setPx(px, py + 2, 2, 210);
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    ink.set(baseInk);
    part.set(basePart);

    // alternating warm air waves rising from nozzles
    drawHeatWave(-1, u);
    drawHeatWave(1, (u + 0.5) % 1);

    // glowing red operation light (left of button)
    const ledOn = (t % 18) < 13;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        if (d > 2.2) setPx(58 + dx, 110 + dy, 2, 9);
        else setPx(58 + dx, 110 + dy, ledOn ? 1 : bd(58 + dx, 110 + dy, 12), 9);
      }
    }
    if (ledOn) {
      // small crisp blink rays when lamp is on
      setPx(54, 110, 2, 9); setPx(62, 110, 2, 9);
      setPx(58, 106, 2, 9); setPx(58, 114, 2, 9);
    }

    flush();
    return canvas;
  };
})();
return shoedryer_mono;
},
function(){
const futondryer_mono = (() => {
  // 布団乾燥機 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // rubber feet (part 1)
    for (const [x0, x1] of [[24,35],[61,72]]) {
      for (let y = 120; y <= 125; y++) {
        for (let x = x0; x <= x1; x++) setPx(x, y, 2, 1);
      }
    }
    // right side panel depth (part 2)
    for (let y = 69; y <= 120; y++) {
      for (let x = 71; x <= 84; x++) {
        const u = (x - 71) / 13;
        const v = (y - 69) / 51;
        let dens = 5.0 + u * 4.5 + v * 2.0;
        if (y < 72) dens = 1.5;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // top oblique face with handle recess (part 3)
    for (let y = 55; y <= 69; y++) {
      const sh = 69 - y;
      for (let x = 19 + sh; x <= 71 + sh; x++) {
        let dens = y < 58 ? 0 : (y < 64 ? 0.5 : 1.8);
        if (y >= 59 && y <= 63 && x >= 39 && x <= 57) {
          dens = (y === 59 || y === 63 || x === 39 || x === 57) ? 16 : 9.0;
        }
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // front white box (part 4)
    for (let y = 69; y <= 120; y++) {
      for (let x = 17; x <= 71; x++) {
        if ((x === 17 || x === 71) && (y === 69 || y === 120)) continue;
        let dens = 0.4 + ((x - 17) / 54) * 1.4 + ((y - 69) / 51) * 1.4;
        if (y <= 71 || x <= 20) dens = 0;
        else if (y >= 115 || x >= 68) dens = 4.2;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // decorative wood-grain front panel with woodcut lines (part 5)
    for (let y = 79; y <= 109; y++) {
      for (let x = 25; x <= 62; x++) {
        const edge = x === 25 || x === 62 || y === 79 || y === 109;
        if (edge) { setPx(x, y, 2, 5); continue; }
        let dens = 3.8 + ((y - 79) / 30) * 1.8;
        // organic horizontal woodgrain lines
        const grain = Math.sin((y - 79) * 0.85 + Math.sin(x * 0.14) * 1.4);
        if (grain > 0.72) dens = 11.5;
        else if (grain < -0.78) dens = 1.0;
        if (y === 80 || x === 26) dens = 0;
        if (y === 108 || x === 61) dens = 9.0;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // top button row (part 6)
    for (let i = 0; i < 4; i++) {
      const bx = 29 + i * 7;
      for (let y = 73; y <= 76; y++) {
        for (let x = bx; x <= bx + 3; x++) setPx(x, y, 2, 6);
      }
    }
    // hose port collar on right side (part 7)
    for (let y = 81; y <= 101; y++) {
      for (let x = 76; x <= 86; x++) {
        const dens = y < 85 ? 1.0 : (y > 96 ? 8.5 : 4.2);
        setPx(x, y, bd(x, y, dens), 7);
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lift = Math.sin(u * Math.PI * 2) * 4.8;
    ink.set(baseInk);
    part.set(basePart);

    // indicator LED pulsing
    const ledOn = (t % 18) < 12;
    for (let y = 72; y <= 76; y++) {
      for (let x = 58; x <= 62; x++) {
        if (x === 58 || x === 62 || y === 72 || y === 76) setPx(x, y, 2, 6);
        else setPx(x, y, ledOn ? 1 : bd(x, y, 10), 6);
      }
    }

    // thick white corrugated flexible hose sweeping right and slightly upward
    const steps = 60;
    let tipX = 122, tipY = 63;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const cx = 83 + k * 40;
      const cy = 91 - Math.sin(k * 1.65) * 19.5 - k * (9.5 + lift);
      const rad = k > 0.84 ? 9.5 + (k - 0.84) * 20 : 8.9;
      const rib = Math.sin(k * Math.PI * 22);
      const isPeak = rib > 0.3;
      const isGroove = rib < -0.62;
      const rUse = rad + (isPeak ? 1.0 : (isGroove ? -0.4 : 0));
      const ri = Math.ceil(rUse);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > rUse) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let dens = 1.6 + (dy / rad) * 3.0;
          if (isGroove) dens = 13.0;
          else if (dy < -2.6 && !isGroove) dens = 0;
          else if (dy > 4.2) dens = 7.2;
          setPx(px, py, bd(px, py, dens), 8);
        }
      }
      if (i === steps) { tipX = cx; tipY = cy; }
    }

    // flared nozzle head opening on right
    const nx = Math.round(tipX + 4);
    const ny = Math.round(tipY);
    for (let dy = -11; dy <= 10; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 9.4);
        if (d <= 1.0) {
          const inner = Math.hypot((dx - 0.8) / 2.8, dy / 7.2) <= 1.0;
          const dens = inner ? (dx >= 1 ? 10 : 16) : (dy < -3 ? 0 : 6.5);
          setPx(nx + dx, ny + dy, bd(nx + dx, ny + dy, dens), 9);
        }
      }
    }

    // warm air puff particles floating right and up (crisp black-rimmed white beads/streaks)
    for (let p = 0; p < 8; p++) {
      const ph = (u + p * 0.125) % 1;
      const px = Math.round(nx + 7 + ph * 22 + (p % 2) * 2);
      const py = Math.round(ny - ph * 24 - (p % 3) * 3 + Math.sin(ph * Math.PI * 2 + p) * 3.4);
      if (px > S - 9 || py < 11) continue;
      const r = ph < 0.45 ? 3 : (ph < 0.75 ? 2 : 1);
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(px + dx, py + dy, ph < 0.6 ? 1 : 2, 210);
          else if (d <= r + 1.05 && r >= 2) setPx(px + dx, py + dy, 2, 210);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return futondryer_mono;
},
function(){
const automatedfeeder_mono = (() => {
  // 自動給餌器 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawPellet(cx, cy) {
    const px = Math.round(cx), py = Math.round(cy);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.9) {
          const col = d > 1.8 ? 2 : (dx < 0 && dy < 0 ? 1 : bd(px + dx, py + dy, 9));
          setPx(px + dx, py + dy, col, 12);
        }
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    ink.fill(0); part.fill(0);

    // clear cylindrical food tank on top (part 1)
    for (let y = 28; y <= 67; y++) {
      for (let x = 50; x <= 106; x++) {
        const nx = (x - 78) / 28;
        let dens = 0.6 + Math.abs(nx) * 2.2;
        if (x >= 55 && x <= 59) dens = 0; // crisp glass glare
        if (x > 96) dens = 4.6;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // shifting brown kibble mass inside tank (rendered as crisp pebble texture)
    const shift = Math.sin(u * Math.PI * 2) * 1.8;
    for (let y = 41; y <= 67; y++) {
      for (let x = 52; x <= 104; x++) {
        const wave = Math.sin((x - 52) * 0.25 + shift) * 2.2;
        if (y < 43 + wave) continue;
        // chunky kibble pebble grid
        const gx = x + Math.round(shift);
        const cx = ((gx % 7) - 3) / 3.2;
        const cy = (((y + ((gx / 7) | 0) * 3) % 6) - 2.5) / 2.8;
        const pd = cx * cx + cy * cy;
        let dens = pd > 0.72 ? 14.5 : (cx < -0.1 && cy < -0.1 ? 3.5 : 8.5);
        if (x > 96 || y > 62) dens += 3.5;
        // vertical glass specular stripe across pebbles
        if (x >= 56 && x <= 59 && y < 60) dens = 0;
        if (x === 61 && y % 3 === 0) dens = 0;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // white top snap lid & knob (part 2)
    for (let y = 19; y <= 28; y++) {
      const half = y <= 21 ? 20 : (y <= 24 ? 26 : 30);
      for (let x = 78 - half; x <= 78 + half; x++) {
        const nx = (x - 78) / half;
        let dens = y <= 21 || nx < -0.35 ? 0 : (nx > 0.55 || y === 28 ? 4.8 : 1.4);
        if (y === 27) dens = 13;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    for (let y = 16; y <= 19; y++) {
      for (let x = 74; x <= 82; x++) setPx(x, y, x > 80 ? 2 : 1, 2);
    }

    // rounded white vertical body (part 3)
    for (let y = 67; y <= 119; y++) {
      const w = 30.5 + (119 - y) * 0.17;
      for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
        const nx = (x - 78) / w;
        let dens = 0.6;
        if (nx < -0.45) dens = 0;
        else if (nx > 0.62) dens = 6.2;
        else if (nx > 0.25) dens = 3.0;
        if (y === 68 || y === 69) dens = 13;
        else if (y === 70 || y === 71) dens = 0;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // subtle curved panel line & control button + blinking LED
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) setPx(78 + dx, 79 + dy, d > 2.0 ? 2 : bd(78 + dx, 79 + dy, 6), 4);
      }
    }
    const ledOn = (t % 12) < 8;
    for (let y = 85; y <= 88; y++) {
      for (let x = 76; x <= 80; x++) {
        if (x === 76 || x === 80 || y === 85 || y === 88) setPx(x, y, 2, 4);
        else setPx(x, y, ledOn ? 1 : 2, 4);
      }
    }

    // dark dispensing chute arch (part 5)
    for (let y = 95; y <= 113; y++) {
      for (let x = 65; x <= 91; x++) {
        const dx = Math.max(0, 70 - x, x - 86);
        const dy = Math.max(0, 100 - y);
        if (Math.hypot(dx, dy) > 5.2) continue;
        setPx(x, y, bd(x, y, y < 100 ? 16 : 14), 5);
      }
    }

    // protruding round silver feeding bowl at bottom (part 6)
    for (let y = 110; y <= 137; y++) {
      for (let x = 35; x <= 121; x++) {
        const dx = x - 78;
        const dy = y - 119;
        if (y >= 121) {
          const w = 43 - (y - 121) * 1.85;
          if (Math.abs(dx) <= w) {
            const nx = dx / Math.max(1, w);
            let dens = 4.5 + nx * 3.8;
            if (nx < -0.45) dens = 1.2;
            else if (nx > -0.22 && nx < -0.05 && y < 131) dens = 0; // chrome highlight bar
            else if (nx > 0.45 || y >= 134) dens = 10.5;
            setPx(x, y, bd(x, y, dens), 6);
          }
        }
        const dRim = Math.hypot(dx / 43, dy / 9.2);
        if (dRim <= 1.0) {
          const dIn = Math.hypot(dx / 35.5, (dy - 0.8) / 6.2);
          if (dIn <= 1.0) {
            setPx(x, y, bd(x, y, dy < 0 ? 12.5 : 8.0), 6);
          } else {
            const dens = (dx < -12 || dy < -4) ? 0 : (dx > 16 ? 10 : 3.2);
            setPx(x, y, bd(x, y, dens), 6);
          }
        }
      }
    }

    // small resting mound of kibble inside bowl (part 7)
    for (let y = 116; y <= 123; y++) {
      for (let x = 58; x <= 98; x++) {
        if (Math.hypot((x - 78) / 20, (y - 120) / 4.8) <= 1.0) {
          const gx = (x % 5) - 2, gy = (y % 4) - 1.5;
          const dens = gx * gx + gy * gy > 3.6 ? 14 : (y < 119 ? 4.5 : 9.0);
          setPx(x, y, bd(x, y, dens), 7);
        }
      }
    }

    // 3 pellets dropping one after another out of chute into bowl
    for (let k = 0; k < 3; k++) {
      const p = (u + k * 0.24) % 1;
      if (p > 0.56) continue;
      const kp = p / 0.56;
      const px = 71 + k * 6 + Math.sin(kp * Math.PI) * (k - 1) * 3.2;
      let py = 100 + kp * kp * 22;
      if (kp > 0.84) py -= Math.sin(((kp - 0.84) / 0.16) * Math.PI) * 3.5;
      drawPellet(px, py);
    }

    flush();
    return canvas;
  };
})();
return automatedfeeder_mono;
},
function(){
const smartlock_mono = (() => {
  // スマートロック 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // 3/4 subtle side depth on right (part 1)
    for (let y = 21; y <= 135; y++) {
      for (let x = 108; x <= 120; x++) {
        const dy = Math.max(0, 36 - y, y - 120);
        const dx = Math.max(0, x - 104);
        if (Math.hypot(dx, dy) > 15.8) continue;
        setPx(x, y, bd(x, y, x > 115 ? 16 : 13.5), 1);
      }
    }
    // main vertical rounded matte-black housing (part 2) with crisp sculpted chamfers
    for (let y = 19; y <= 137; y++) {
      for (let x = 36; x <= 111; x++) {
        const dx = Math.max(0, 52 - x, x - 95);
        const dy = Math.max(0, 35 - y, y - 121);
        const cd = Math.hypot(dx, dy);
        if (cd > 16.0) continue;
        // rich dark matte charcoal body with clean white chamfer highlights
        let dens = 12.6 + ((x - 36) / 75) * 2.2 + ((y - 19) / 118) * 1.4;
        // crisp outer bevel highlight along top & left edges
        if ((y === 22 || y === 23) && x >= 47 && x <= 97) dens = 0;
        else if ((x === 39 || x === 40) && y >= 32 && y <= 121) dens = 0;
        else if (dx > 0 && dy > 0 && cd > 12.4 && cd < 14.0 && x < 70 && y < 70) dens = 0;
        else if (y <= 27 || x <= 44) dens = 8.5;
        else if (y >= 131 || x >= 104) dens = 15.5;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // subtle brushed horizontal accent groove near top
    for (let x = 58; x <= 89; x++) {
      setPx(x, 34, 1, 2);
      setPx(x, 35, 2, 2);
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.set(baseInk);
    part.set(basePart);

    const cx = 74, cy = 83;
    let ringSweep = 0, ringGlow = 0, turnAng = 0;
    if (t < 16) {
      ringSweep = t / 15;
      ringGlow = 1;
    } else if (t < 24) {
      ringSweep = 1;
      ringGlow = 1;
      turnAng = ease((t - 16) / 7) * (Math.PI / 2);
    } else if (t < 33) {
      ringSweep = 1;
      ringGlow = 0.75 + 0.25 * Math.sin(((t - 24) / 9) * Math.PI);
      turnAng = Math.PI / 2;
    } else {
      ringSweep = Math.max(0, 1 - (t - 33) / 14);
      ringGlow = 1 - (t - 33) / 15;
      turnAng = ease(1 - (t - 33) / 14) * (Math.PI / 2);
    }

    // top sensor dot flashes bright white
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3, dy / 2) <= 1) {
          setPx(74 + dx, 41 + dy, ringGlow > 0.35 ? 1 : bd(74 + dx, 41 + dy, 10), 3);
        }
      }
    }

    // glowing blue halo ring + silver bezel + dark recessed dish
    for (let dy = -35; dy <= 35; dy++) {
      for (let dx = -35; dx <= 35; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 34.5) continue;
        const px = cx + dx, py = cy + dy;
        if (d >= 28.0) {
          let ang = Math.atan2(dx, -dy);
          if (ang < 0) ang += Math.PI * 2;
          const frac = ang / (Math.PI * 2);
          if (frac <= ringSweep && ringGlow > 0.05) {
            const distLead = Math.abs(frac - ringSweep);
            let dens = ringGlow > 0.55 ? 1.5 : 4.5;
            if (distLead < 0.10 && t < 16) dens = 0;
            else if (d > 33.4 || d < 29.0) dens = 16;
            setPx(px, py, bd(px, py, dens), 4);
          } else {
            setPx(px, py, 2, 4);
          }
        } else if (d >= 22.8) {
          // silver metallic outer bezel
          let dens = 4.2 + (dx + dy) * 0.22;
          if (d > 26.8 || d < 23.9) dens = 16;
          else if (dx + dy < -18) dens = 0;
          else if (dx + dy < -8) dens = 1.6;
          setPx(px, py, bd(px, py, dens), 5);
        } else {
          // recessed dark interior dish with subtle gradient
          let dens = d > 20.5 ? 16 : 13.5;
          if (d < 19.0 && dx + dy < -4) dens = 10.5;
          setPx(px, py, bd(px, py, dens), 6);
        }
      }
    }

    // rotated thumbturn knob handle bar (part 7)
    const ca = Math.cos(turnAng), sa = Math.sin(turnAng);
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (Math.abs(ly) <= 20.0 && Math.abs(lx) <= 7.2) {
          if (Math.abs(ly) > 16.0 && Math.hypot(lx, Math.abs(ly) - 16.0) > 6.8) continue;
          let dens = 11.5;
          if (Math.abs(lx) > 5.2 || Math.abs(ly) > 17.6) dens = (dx + dy < 0) ? 0 : 9.0;
          else if (Math.abs(lx) <= 1.8 && Math.abs(ly) <= 13.5) dens = 2.0;
          else if (lx < -2.0) dens = 7.5;
          else if (lx > 2.4) dens = 14.0;
          if (Math.abs(lx) <= 1.2 && ly < -2 && ly > -12) dens = 0;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 7);
        }
      }
    }
    // bright indicator dot on knob tip
    const nx = Math.round(cx + sa * 14.2);
    const ny = Math.round(cy - ca * 14.2);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 1.8) setPx(nx + dx, ny + dy, 1, 7);
      }
    }

    flush();
    return canvas;
  };
})();
return smartlock_mono;
},
function(){
const dehumidifier_mono = (() => {
  // 除湿機 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // slim dark feet (part 1)
    for (const [x0, x1] of [[43,55],[92,105]]) {
      for (let y = 135; y <= 139; y++) {
        for (let x = x0; x <= x1; x++) setPx(x, y, 2, 1);
      }
    }
    // right 3/4 side panel (part 2)
    for (let y = 37; y <= 135; y++) {
      for (let x = 101; x <= 116; x++) {
        const u = (x - 101) / 15;
        let dens = 4.5 + u * 4.5 + ((y - 37) / 98) * 1.8;
        if (y < 40) dens = 1.0;
        if (y >= 82 && y <= 125 && (x === 108 || x === 109)) dens = 14;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // top slanted exhaust opening (part 3)
    for (let y = 28; y <= 37; y++) {
      const sh = 37 - y;
      for (let x = 41 + sh; x <= 98 + sh; x++) {
        const dens = (y === 28 || y === 37) ? 5 : 15;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // main tall slim white cabinet (part 4)
    for (let y = 37; y <= 135; y++) {
      for (let x = 38; x <= 101; x++) {
        if ((x === 38 || x === 101) && (y === 37 || y === 135)) continue;
        let dens = 0.2 + ((x - 38) / 63) * 1.4 + ((y - 37) / 98) * 1.4;
        if (y <= 39 || x <= 41) dens = 0;
        else if (x >= 96 || y >= 130) dens = 3.8;
        if (y === 82 || y === 83) dens = 16; // tank divider line
        else if (y === 84 || y === 85) dens = 0;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // control button bar & icons
    for (let x = 50; x <= 89; x++) {
      setPx(x, 50, 2, 4);
      setPx(x, 51, 2, 4);
      setPx(x, 52, 1, 4);
    }
    for (const bx of [54, 65, 76, 85]) {
      for (let y = 44; y <= 47; y++) {
        for (let x = bx - 2; x <= bx + 2; x++) {
          setPx(x, y, bx === 54 ? (x === bx && y === 45 ? 1 : 2) : 2, 4);
        }
      }
    }
    // carry slit recess on right front
    for (let y = 59; y <= 76; y++) {
      setPx(91, y, 2, 4);
      setPx(92, y, bd(92, y, 8), 4);
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const open = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    ink.set(baseInk);
    part.set(basePart);

    // lower transparent water tank with sloshing water + gliding glass sheen (part 5)
    const sheenPos = 55 + ((u * 32) % 32);
    for (let y = 89; y <= 126; y++) {
      for (let x = 47; x <= 92; x++) {
        if (x === 47 || x === 92 || y === 89 || y === 126) {
          setPx(x, y, 2, 5); continue;
        }
        const wave = Math.sin((x - 47) * 0.20 + u * Math.PI * 4) * 2.5;
        const surf = 104.5 + wave;
        let dens = 0.8;
        if (y >= surf) {
          // water body woodcut horizontal ripples
          const depth = (y - surf) / 22;
          if (y < surf + 2.2) dens = 0; // white crest highlight
          else if (y < surf + 4.0) dens = 13.5; // crisp meniscus line
          else dens = 5.0 + depth * 5.8 + (Math.sin(y * 0.9 + x * 0.1 + u * 6.28) > 0.72 ? 2.2 : 0);
        } else {
          // clear tank glass upper space
          dens = x > 82 ? 3.5 : 0.6;
        }
        // diagonal moving glass specular sheen band
        if (Math.abs((x - sheenPos) + (y - 100) * 0.55) < 2.6) {
          dens = y < surf ? 0 : 1.0;
        }
        // level gauge tick marks on right edge
        if (x >= 86 && x <= 90 && (y === 97 || y === 106 || y === 115)) dens = 16;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }

    // movable top louver flap vane opening widely upward (part 6)
    const vaneH = Math.max(5, Math.round(open * 22));
    const vaneTop = 35 - vaneH;
    for (let dy = 0; dy <= vaneH; dy++) {
      const y = vaneTop + dy;
      const tilt = Math.round((vaneH - dy) * 0.35);
      for (let x = 43 + tilt; x <= 96 + tilt; x++) {
        let dens = dy <= 1 ? 0 : (dy >= vaneH - 1 ? 6.5 : 1.6);
        if (open > 0.3 && dy > 2 && dy < vaneH - 2 && (x % 10 === 0)) dens = 5.5;
        setPx(x, y, bd(x, y, dens), 6);
      }
    }

    flush();
    return canvas;
  };
})();
return dehumidifier_mono;
},
function(){
const circulator_mono = (() => {
  // サーキュレーター 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const yaw = Math.sin(u * Math.PI * 2) * 0.55;
    const headX = 78 + Math.sin(yaw) * 9.5;
    const headY = 63;
    const bladeAng = u * Math.PI * 8;
    ink.fill(0); part.fill(0);

    // round pedestal base (part 1)
    for (let y = 111; y <= 137; y++) {
      for (let x = 37; x <= 119; x++) {
        const dx = x - 78, dy = y - 124;
        const dTop = Math.hypot(dx / 40, dy / 10.5);
        const dBot = Math.hypot(dx / 40, (dy - 3.5) / 11.2);
        if (dTop <= 1.0) {
          let dens = 11.5;
          if (dy < -3 && dx < 12) dens = 7.0;
          else if (dTop > 0.88) dens = 15;
          if (Math.abs(dTop - 0.82) < 0.08 && dy < 0) dens = 0;
          setPx(x, y, bd(x, y, dens), 1);
        } else if (dBot <= 1.0 && dy >= 0) {
          setPx(x, y, bd(x, y, dx < -12 ? 9.5 : 15), 1);
        }
      }
    }
    // base buttons & power dot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) setPx(78 + dx, 126 + dy, 1, 1);
      }
    }
    for (const bx of [66, 90]) {
      setPx(bx, 126, 1, 1); setPx(bx + 1, 126, 1, 1);
    }

    // stout neck stalk (part 2)
    for (let y = 95; y <= 119; y++) {
      for (let x = 70; x <= 86; x++) {
        const dens = x < 75 ? 7.5 : (x > 82 ? 15 : 11.5);
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // U-shaped pivoting yoke arms (part 3)
    const yokeShift = Math.round(Math.sin(yaw) * 3.2);
    for (let y = 63; y <= 105; y++) {
      const spread = 30 + Math.min(18, (105 - y) * 1.15);
      for (const s of [-1, 1]) {
        const ax = Math.round(78 + yokeShift + s * spread);
        for (let dx = -3; dx <= 3; dx++) {
          const dens = s === -1 && dx < 0 ? 7.0 : (dx > 1 ? 15 : 11.5);
          setPx(ax + dx, y, bd(ax + dx, y, dens), 3);
        }
      }
    }
    for (let x = 49 + yokeShift; x <= 107 + yokeShift; x++) {
      for (let y = 101; y <= 106; y++) {
        setPx(x, y, bd(x, y, y < 103 ? 7.5 : 14), 3);
      }
    }

    // barrel depth shifting opposite yaw (part 4)
    const cosY = Math.cos(yaw);
    const rxOuter = 43.5 * Math.max(0.76, cosY);
    const ryOuter = 41.2;
    const backShift = -Math.sin(yaw) * 19.5;
    for (let dy = -44; dy <= 44; dy++) {
      for (let dx = -52; dx <= 52; dx++) {
        const dBack = Math.hypot((dx - backShift) / (rxOuter * 0.94), (dy + 3.2) / (ryOuter * 0.96));
        if (dBack <= 1.0) {
          const px = Math.round(headX + dx), py = Math.round(headY + dy);
          setPx(px, py, bd(px, py, dy < -14 ? 7.0 : (dy > 18 ? 15 : 12)), 4);
        }
      }
    }

    // front circular black grille drum with 3 spinning angled blades (part 5)
    for (let dy = -42; dy <= 42; dy++) {
      for (let dx = -46; dx <= 46; dx++) {
        const nx = dx / rxOuter, ny = dy / ryOuter;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const px = Math.round(headX + dx), py = Math.round(headY + dy);

        // outer thick bezel ring with crisp white highlight edge
        if (d >= 0.85) {
          let dens = 12.0;
          if (ny < -0.25 && nx < 0.25 && d > 0.89 && d < 0.96) dens = 0;
          else if (nx + ny < -0.2) dens = 7.2;
          else if (nx + ny > 0.55) dens = 15.2;
          setPx(px, py, bd(px, py, dens), 5);
          continue;
        }

        // dark interior recess
        let dens = 15.0;
        const ang = Math.atan2(ny, nx);
        for (let b = 0; b < 3; b++) {
          let da = ang - (bladeAng + b * (Math.PI * 2 / 3));
          da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          const bw = 0.26 + d * 0.34;
          if (d > 0.14 && d < 0.82 && Math.abs(da) < bw) {
            // high-contrast spinning bright silver blade
            dens = da < -0.05 ? 1.0 : (da > bw * 0.65 ? 9.0 : 4.0);
          }
        }
        // crisp radial/spiral grille guard ribs overlaying blades
        const spokeA = ang + Math.sin(d * 2.5) * 0.26;
        const spokes = Math.abs(Math.sin(spokeA * 6));
        const ringHit = Math.abs(d - 0.58) < 0.045 || Math.abs(d - 0.34) < 0.04;
        if (spokes < 0.105 || ringHit) {
          dens = (nx + ny < 0 && d > 0.28) ? 7.0 : 14.5;
        }
        // center circular hub cap
        if (d < 0.22) {
          dens = d > 0.18 ? 16 : (nx < -0.03 && ny < -0.03 ? 0 : (d < 0.14 ? 7.5 : 13));
        }
        setPx(px, py, bd(px, py, dens), 5);
      }
    }

    flush();
    return canvas;
  };
})();
return circulator_mono;
},
function(){
const oilheater_mono = (() => {
  // オイルヒーター 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawCaster(cx) {
    for (let y = 122; y <= 125; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) setPx(x, y, bd(x, y, y === 122 ? 6 : 12), 1);
    }
    for (const wx of [cx - 6, cx + 6]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.8) continue;
          const dens = d > 3.6 ? 16 : (d < 1.8 ? 1 : (dx < 0 && dy < 0 ? 7 : 13));
          setPx(wx + dx, 130 + dy, bd(wx + dx, 130 + dy, dens), 1);
        }
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    drawCaster(39);
    drawCaster(115);

    // inner pipe bridges linking fins
    for (let x = 40; x <= 125; x++) {
      for (const py of [56, 112]) {
        for (let dy = 0; dy <= 3; dy++) setPx(x, py + dy, 2, 2);
      }
    }

    // 8 distinct vertical fluted white oil fins
    for (let f = 0; f < 8; f++) {
      const fx = 42 + f * 11;
      for (let y = 45; y <= 121; y++) {
        for (let dx = 0; dx < 9; dx++) {
          if ((y === 45 || y === 121) && (dx === 0 || dx === 8)) continue;
          let dens = 0.6;
          if (dx === 0 || dx === 1) dens = 0;
          else if (dx === 6) dens = 3.2;
          else if (dx === 7) dens = 7.2;
          else if (dx === 8) dens = 16;
          if (y === 45) dens = dx < 5 ? 0 : 2.5;
          if ((y === 67 || y === 68 || y === 91 || y === 92) && dx >= 2 && dx <= 6) dens = 8.0;
          if (y >= 117) dens += 2.8;
          setPx(fx + dx, y, bd(fx + dx, y, dens), 3 + f);
        }
      }
    }

    // left control housing column (part 12)
    for (let y = 45; y <= 121; y++) {
      for (let x = 21; x <= 41; x++) {
        if ((x === 21 || x === 41) && (y === 45 || y === 121)) continue;
        let dens = 0.6;
        if (x <= 24 || y <= 48) dens = 0;
        else if (x >= 37 || y >= 116) dens = 4.2;
        if (x === 41) dens = 16;
        setPx(x, y, bd(x, y, dens), 12);
      }
    }
    // handle cutout slot
    for (let y = 54; y <= 63; y++) {
      for (let x = 27; x <= 35; x++) {
        const edge = x === 27 || x === 35 || y === 54 || y === 63;
        setPx(x, y, edge ? 2 : bd(x, y, 11.5), 12);
      }
    }
    // thermostat dial knob (part 13)
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        const dens = d > 3.9 ? 16 : (dx + dy < -1 ? 0 : (dx + dy > 2 ? 7 : 3));
        setPx(31 + dx, 80 + dy, bd(31 + dx, 80 + dy, dens), 13);
      }
    }
    setPx(31, 77, 2, 13);
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    ink.set(baseInk);
    part.set(basePart);

    // red heating lamp glowing on control box
    const lampOn = (t % 18) < 12;
    for (let y = 95; y <= 101; y++) {
      for (let x = 28; x <= 34; x++) {
        const edge = x === 28 || x === 34 || y === 95 || y === 101;
        setPx(x, y, edge ? 2 : (lampOn ? 1 : bd(x, y, 12)), 14);
      }
    }

    // rising woodcut heat-shimmer waves from gaps between fins
    for (let g = 0; g < 6; g++) {
      const gx = 50 + g * 13;
      const p = (u + g * 0.19) % 1;
      for (let h = 0; h < 24; h++) {
        const py = 40 - h - Math.round((p * 6) % 4);
        if (py < 13) continue;
        if (h > 13 && ((h + Math.round(p * 8)) % 4 === 0)) continue;
        const sway = Math.round(Math.sin(p * Math.PI * 2 + h * 0.27 + g) * (2.0 + (h / 24) * 2.2));
        const px = gx + sway;
        // crisp black-white engraved shimmer line
        setPx(px - 1, py, 1, 210);
        setPx(px, py, 2, 210);
        if (h < 15) setPx(px + 1, py, 1, 210);
      }
    }

    flush();
    return canvas;
  };
})();
return oilheater_mono;
},
function(){
const towerfan_mono = (() => {
  // タワーファン 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const osc = Math.sin(u * Math.PI * 2);
    const bodyCx = 78 + osc * 3.0;
    const slitShift = osc * 7.5;
    ink.fill(0); part.fill(0);

    // circular black pedestal base (part 1)
    for (let y = 119; y <= 139; y++) {
      for (let x = 43; x <= 113; x++) {
        const dx = x - 78, dy = y - 128;
        const dTop = Math.hypot(dx / 33.6, dy / 9.2);
        const dBot = Math.hypot(dx / 33.6, (dy - 3.4) / 9.2);
        if (dTop <= 1.0) {
          let dens = 11.8;
          if (dx < -8 && dy < -2) dens = 6.2;
          if (dTop > 0.86) dens = 15.5;
          else if (Math.abs(dTop - 0.78) < 0.08 && dy < 0) dens = 0;
          setPx(x, y, bd(x, y, dens), 1);
        } else if (dBot <= 1.0 && dy >= 0) {
          setPx(x, y, bd(x, y, dx < -10 ? 9.5 : 15), 1);
        }
      }
    }

    // slender vertical silver & black cylinder column (part 2)
    const rCyl = 20.6;
    for (let y = 24; y <= 126; y++) {
      const w = y < 30 ? rCyl - (30 - y) * 0.55 : rCyl;
      const slitX = bodyCx + slitShift;
      for (let x = Math.round(bodyCx - w); x <= Math.round(bodyCx + w); x++) {
        const nx = (x - bodyCx) / w;
        // silver brushed cylindrical gradient
        let dens = 2.6 + (nx + 0.35) * 4.8;
        if (nx > -0.58 && nx < -0.25) dens = 0;
        else if (nx > 0.58) dens = 8.8;
        // dark front accent flank + louver airflow slit
        const ad = Math.abs(x - slitX);
        if (ad <= 9.2 && y >= 32 && y <= 117) {
          dens = ad > 7.8 ? 16 : 12.2;
          if (ad <= 6.2 && y >= 37 && y <= 111) {
            dens = (y % 5 === 0) ? 7.5 : 16;
          }
        }
        // top glossy bevel ring
        if (y === 27 || y === 28) dens = nx < 0 ? 1.5 : 8.5;
        if (y === 29) dens = 15;
        // bottom black collar above base
        if (y >= 119 && y <= 124) dens = Math.abs(nx) < 0.7 ? 11.5 : 15.5;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // slanted black top control cap ellipse (part 3)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx / 19, dy / 5.6);
        if (d <= 1.0) {
          const dens = d > 0.85 ? 16 : (dy < -1 ? 6.5 : 12.8);
          setPx(Math.round(bodyCx + dx), 22 + dy, bd(Math.round(bodyCx + dx), 22 + dy, dens), 3);
        }
      }
    }
    // power dot on upper cap
    const ledX = Math.round(bodyCx + slitShift * 0.5);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) setPx(ledX + dx, 22 + dy, 1, 3);
    }

    // airy woodcut airflow ribbon streams drifting from slit
    const dir = osc >= 0 ? 1 : -1;
    for (let s = 0; s < 5; s++) {
      const p = (u * 2 + s * 0.21) % 1;
      const baseY = 41 + s * 15.5;
      const dist = 13 + p * 34;
      const len = 13 + Math.sin(p * Math.PI) * 11;
      for (let i = 0; i < len; i++) {
        const px = Math.round(bodyCx + slitShift + dir * (dist + i));
        const py = Math.round(baseY + Math.sin((i + p * 12) * 0.34) * 2.4);
        if (px < 10 || px > S - 11) continue;
        setPx(px, py - 1, 1, 210);
        setPx(px, py, 2, 210);
        setPx(px, py + 1, 1, 210);
      }
    }

    flush();
    return canvas;
  };
})();
return towerfan_mono;
},
function(){
const facialsteamer_mono = (() => {
  // フェイススチーマー 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // rose-gold pedestal base (part 1)
    for (let y = 119; y <= 137; y++) {
      for (let x = 24; x <= 87; x++) {
        const dx = x - 55.2, dy = y - 128;
        if (Math.hypot(dx / 30.8, dy / 9.2) <= 1.0) {
          let dens = 5.2 + (dx / 30.8) * 3.6 + (dy / 9.2) * 2.5;
          if (dx < -8 && dy < -1) dens = 1.0;
          setPx(x, y, bd(x, y, dens), 1);
        }
      }
    }

    // elegant pearl-white dome/egg body (part 2)
    for (let y = 56; y <= 128; y++) {
      const ny = (y - 93.2) / 35.8;
      if (Math.abs(ny) > 1.0) continue;
      const halfW = (29.9 - ny * 3.0) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.72));
      for (let x = Math.round(55.2 - halfW); x <= Math.round(55.2 + halfW); x++) {
        const nx = (x - 55.2) / Math.max(1, halfW);
        let dens = 0.6 + (nx + 0.35) * 2.0 + Math.max(0, ny) * 2.2;
        if (nx < -0.45 && ny < 0.25) dens = 0;
        else if (nx > 0.55 || ny > 0.72) dens = 6.0;
        // decorative rose-gold horizontal collar band
        if (y >= 99 && y <= 104) {
          dens = (y === 99 || y === 104) ? 16 : (nx < -0.35 ? 1.2 : (nx > 0.45 ? 10.0 : 5.5));
        }
        // top rose-gold cap contour
        if (y <= 61) {
          dens = y === 61 ? 16 : (nx < -0.2 ? 1.2 : (nx > 0.4 ? 10.0 : 5.5));
        }
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // angled upward-right circular mist nozzle (part 3)
    for (let i = 0; i <= 26; i++) {
      const k = i / 26;
      const cx = 67 + k * 20.6;
      const cy = 76 - k * 17.8;
      const rad = 10.0 - k * 1.3;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > rad) continue;
          const isTip = k >= 0.76;
          let dens = isTip ? 5.6 : 1.0;
          if (dy < -3 && dx < 2) dens = isTip ? 1.2 : 0;
          else if (dy > 4) dens = isTip ? 10.2 : 4.6;
          if (Math.abs(k - 0.76) < 0.04) dens = 16;
          setPx(Math.round(cx + dx), Math.round(cy + dy), bd(Math.round(cx + dx), Math.round(cy + dy), dens), 3);
        }
      }
    }
    // dark round nozzle bore at tip
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.8) setPx(89 + dx, 56 + dy, d > 3.6 ? 2 : (dy < -1 ? 1 : 2), 4);
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    ink.set(baseInk);
    part.set(basePart);

    // pink glowing indicator lamp on lower front
    const glow = Math.sin(u * Math.PI * 2) > -0.2;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        if (d > 2.2) setPx(73 + dx, 112 + dy, 2, 5);
        else setPx(73 + dx, 112 + dy, glow ? 1 : bd(73 + dx, 112 + dy, 10), 5);
      }
    }

    // fine curving white mist puffs with delicate 1px ink outline/stipple for crisp legibility
    for (let p = 0; p < 12; p++) {
      const ph = (u + p * 0.0833) % 1;
      const sx = 92 + ph * 37 + Math.sin(ph * 5.2 + p * 0.5) * 4.2;
      const sy = 53 - Math.pow(ph, 0.78) * 34 + Math.cos(ph * 4 + p * 0.7) * 3.0;
      const rad = 3.0 + ph * 6.2;
      if (sx > S - 10 || sy < 11) continue;
      const ri = Math.ceil(rad + 1);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad - 0.8) {
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            if (ph > 0.78 && ((px + py) & 1) === 0) continue;
            setPx(px, py, 1, 210);
          } else if (d <= rad + 0.3) {
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            // delicate stippled ink rim fading with distance
            if (ph < 0.65 || ((px ^ py) & 1) === 0) setPx(px, py, 2, 210);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return facialsteamer_mono;
}
]);
