window.pixelBatch("3771-mono",[
function(){
const guitaramp_mono = (() => {
  // ギターアンプ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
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
    // top black carry handle strap + gold caps (part 1)
    for (let x = 54; x <= 95; x++) {
      const arch = x < 61 || x > 89 ? 30 : 26;
      for (let dy = 0; dy <= 4; dy++) setPx(x, arch + dy, bd(x, arch + dy, dy < 2 ? 7.0 : 14.5), 1);
      if (x <= 59 || x >= 90) {
        for (let y = 32; y <= 36; y++) setPx(x, y, bd(x, y, y < 34 ? 1.5 : 6.0), 1);
      }
    }
    // rubber feet under cabinet (part 2)
    for (const fx of [26, 104, 123]) {
      for (let y = 128; y <= 133; y++) {
        for (let x = fx; x <= fx + 9; x++) setPx(x, y, 2, 2);
      }
    }
    // right 3/4 side panel depth with subtle tolex grain (part 3)
    for (let y = 37; y <= 126; y++) {
      for (let x = 121; x <= 136; x++) {
        let dens = x >= 131 ? 15.2 : 12.2;
        if (y < 40) dens = 7.5;
        if (((x * 3 + y * 5) % 9) === 0) dens = 16;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // top cabinet bevel (part 4)
    for (let y = 30; y <= 37; y++) {
      const sh = (37 - y) * 1.8;
      for (let x = Math.round(24 + sh); x <= Math.min(135, Math.round(123 + sh)); x++) {
        setPx(x, y, bd(x, y, y <= 32 ? 6.5 : 11.5), 4);
      }
    }
    // main black leatherette amp body (part 5)
    for (let y = 37; y <= 127; y++) {
      for (let x = 20; x <= 121; x++) {
        const dx = Math.max(0, 23 - x, x - 118);
        const dy = Math.max(0, 40 - y, y - 124);
        if (Math.hypot(dx, dy) > 3.5) continue;
        let dens = 12.5;
        if (y <= 40 || x <= 23) dens = 7.0;
        if ((y === 39 && x >= 24 && x <= 116) || (x === 22 && y >= 41 && y <= 122)) dens = 0;
        else if (y >= 122 || x >= 117) dens = 15.5;
        // metal corner protectors
        if ((x <= 27 || x >= 114) && (y <= 44 || y >= 119)) dens = (x === 20 || y === 37) ? 0 : 6.0;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // gold control fascia panel (part 6)
    for (let y = 43; y <= 59; y++) {
      for (let x = 28; x <= 111; x++) {
        const border = x === 28 || x === 111 || y === 43 || y === 59;
        let dens = border ? 16 : (y <= 46 ? 0.5 : (y >= 56 ? 6.2 : 2.6));
        setPx(x, y, bd(x, y, dens), 6);
      }
    }
    // 5 rotary knobs on gold panel (part 7)
    for (let i = 0; i < 5; i++) {
      const kx = 37 + i * 13;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.2) continue;
          const dens = d > 3.1 ? 16 : (dx < 0 && dy < 0 ? 1.5 : 13.0);
          setPx(kx + dx, 51 + dy, bd(kx + dx, 51 + dy, dens), 7);
        }
      }
      setPx(kx, 48, 1, 7);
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
    const thump = [0,1,2,1,0,0,1,2,1,0,0,1,0,1,2,2,1,0,0,1,2,1,0,0][t];
    ink.set(baseInk);
    part.set(basePart);

    // red jewel power lamp glowing on right of gold strip
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        setPx(103 + dx, 51 + dy, d > 2.2 ? 2 : (thump > 0 || (dx < 1 && dy < 1) ? 1 : bd(103 + dx, 51 + dy, 9)), 8);
      }
    }

    // lower woven speaker grille cloth with vibrating cone bulge (part 9)
    const gcx = 70, gcy = 93;
    for (let y = 65; y <= 119; y++) {
      for (let x = 26; x <= 113; x++) {
        // crisp double piping trim border
        if (y <= 67 || y >= 117 || x <= 28 || x >= 111) {
          setPx(x, y, (y === 65 || x === 26 || y === 119 || x === 113) ? 2 : 1, 9);
          continue;
        }
        const d = Math.hypot((x - gcx) / 30.5, (y - gcy) / 22.8);
        // woven speaker grille crosshatch
        const wx = x & 3, wy = y & 3;
        const weave = (wx < 2 && wy < 2) || (wx >= 2 && wy >= 2);
        let dens = weave ? 5.2 : 9.6;
        // circular speaker cone ring behind cloth
        if (d > 0.72 && d < 0.96) dens += 3.0;
        else if (d < 0.34) dens += 3.4;
        // dynamic thump pulse ring outward highlight
        if (thump > 0) {
          const ringR = thump === 2 ? 0.65 : 0.45;
          if (Math.abs(d - ringR) < 0.16 && weave) dens = 0;
          if (d < 0.28 && thump === 2) dens = 2.0;
          if (thump === 2 && (y === 68 || x === 29)) dens = 0;
        }
        setPx(x, y, bd(x, y, dens), 9);
      }
    }
    // logo badge plate shifting slightly on thump
    const by = 74 - (thump === 2 ? 2 : 0);
    for (let y = by - 2; y <= by + 2; y++) {
      for (let x = 58; x <= 82; x++) {
        const edge = y === by - 2 || y === by + 2 || x === 58 || x === 82;
        setPx(x, y, edge ? 2 : 1, 10);
      }
    }

    flush();
    return canvas;
  };
})();
return guitaramp_mono;
},
function(){
const effectpedal_mono = (() => {
  // ギターエフェクターペダル 1-bit木版調　12fps・36コマ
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

  function drawKnob(cx, cy, tickX, tickY, lid) {
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.1) continue;
        let dens = 13.0;
        if (d > 7.2) dens = 16;
        else if (dy > 4.5) dens = 15.2;
        else if (dx < -2 && dy < -2) dens = 6.5;
        else dens = 11.2;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
      }
    }
    // bright white pointer indicator line
    for (let i = 0; i <= 5; i++) {
      setPx(cx + Math.round(tickX * i), cy + Math.round(tickY * i), 1, lid);
      setPx(cx + Math.round(tickX * i) + 1, cy + Math.round(tickY * i), 1, lid);
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // metallic input/output jack nuts left & right (part 1)
    for (let y = 58; y <= 72; y++) {
      for (let x = 29; x <= 34; x++) setPx(x, y, bd(x, y, y < 64 ? 1.5 : 8.5), 1);
      for (let x = 122; x <= 127; x++) setPx(x, y, bd(x, y, y < 64 ? 3.5 : 10.5), 1);
    }
    // deep stompbox underside bevel slab (part 2)
    for (let y = 119; y <= 135; y++) {
      for (let x = 35; x <= 121; x++) {
        if ((x === 35 || x === 121) && y >= 133) continue;
        setPx(x, y, bd(x, y, x > 106 || y >= 131 ? 15.8 : 13.0), 2);
      }
    }
    // main vivid purple metal stompbox top face (woodcut mid-dark tone 6..9, part 3)
    for (let y = 21; y <= 123; y++) {
      for (let x = 35; x <= 121; x++) {
        const dx = Math.max(0, 42 - x, x - 114);
        const dy = Math.max(0, 28 - y, y - 116);
        if (Math.hypot(dx, dy) > 7.4) continue;
        let dens = 7.4 + ((x - 35) / 86) * 2.2 + ((y - 21) / 102) * 1.4;
        if (y <= 25 || x <= 39) dens = 2.8;
        if ((y === 23 && x >= 42 && x <= 113) || (x === 37 && y >= 28 && y <= 115)) dens = 0;
        else if (y >= 117 || x >= 115) dens = 11.8;
        // crisp engraved divider band separating knobs & footswitch
        if (y === 62 || y === 63) dens = 16;
        else if (y === 64 || y === 65) dens = 0;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // 4 corner screw heads
    for (const sx of [42, 114]) {
      for (const sy of [28, 114]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 2.2) setPx(sx + dx, sy + dy, dy === 0 ? 2 : 1, 3);
          }
        }
      }
    }
    // 3 black rotary knobs across upper deck
    drawKnob(52, 43, -0.4, -1.2, 4);
    drawKnob(78, 43, 0, -1.2, 5);
    drawKnob(104, 43, 0.4, -1.2, 6);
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
    const pressed = (t >= 8 && t <= 22);
    const ledOn = (t >= 10 && t <= 27);
    const plungerDy = (t === 8 || t === 23) ? 2 : (pressed ? 5 : 0);
    ink.set(baseInk);
    part.set(basePart);

    // LED indicator + radiant rays when lit
    if (ledOn) {
      for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI * 0.25;
        for (let r = 7; r <= 10; r++) {
          setPx(Math.round(78 + Math.cos(ang) * r), Math.round(76 + Math.sin(ang) * r), 1, 7);
        }
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        if (d > 3.6) setPx(78 + dx, 76 + dy, 2, 7);
        else setPx(78 + dx, 76 + dy, ledOn ? 1 : bd(78 + dx, 76 + dy, 13), 7);
      }
    }

    // prominent silver hex-nut mounting washer (part 8)
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx / 13.0, dy / 9.1);
        if (d <= 1.0 && d >= 0.42) {
          const dens = d > 0.88 ? 16 : (dx + dy < -4 ? 0.5 : (dy > 4 ? 8.5 : 3.5));
          setPx(78 + dx, 100 + dy, bd(78 + dx, 100 + dy, dens), 8);
        }
      }
    }
    // plunger shaft under switch cap (part 9)
    for (let y = 89 + plungerDy; y <= 100; y++) {
      for (let x = 71; x <= 85; x++) {
        setPx(x, y, bd(x, y, x < 75 ? 1.5 : (x > 82 ? 9.5 : 4.5)), 9);
      }
    }
    // silver mushroom footswitch cap depressing smoothly (part 10)
    const sy = 91 + plungerDy;
    for (let dy = -9; dy <= 7; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx / 10.6, dy / 7.4);
        if (d <= 1.0) {
          let dens = 3.2;
          if (dy < -2 && dx < 2) dens = 0;
          else if (dy > 3 || dx > 4) dens = 9.0;
          setPx(78 + dx, sy + dy, bd(78 + dx, sy + dy, dens), 10);
        }
      }
    }
    // crisp motion click glint lines on press transition
    if (t === 8 || t === 9) {
      for (const sgn of [-1, 1]) {
        setPx(78 + sgn * 15, 93, 1, 210);
        setPx(78 + sgn * 17, 91, 1, 210);
        setPx(78 + sgn * 18, 95, 1, 210);
      }
    }

    flush();
    return canvas;
  };
})();
return effectpedal_mono;
},
function(){
const capturecard_mono = (() => {
  // キャプチャーボード 1-bit木版調　12fps・36コマ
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
    const ledOn = (t % 6) < 4;
    ink.fill(0); part.fill(0);

    // chunky rounded oblique front skirt (part 1)
    for (let y = 88; y <= 116; y++) {
      for (let x = 17; x <= 139; x++) {
        const dx = Math.max(0, 30 - x, x - 126);
        const dy = Math.max(0, y - 102);
        if (Math.hypot(dx, dy) > 14.0) continue;
        let dens = y >= 109 ? 15.8 : 13.0;
        if (y === 89 || y === 90) dens = 0;
        else if (y <= 93) dens = 7.0;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // HDMI / USB-C style port slits along front edge
    for (const [px, pw] of [[82, 16], [106, 11]]) {
      for (let y = 98; y <= 105; y++) {
        for (let x = px; x < px + pw; x++) {
          const border = x === px || x === px + pw - 1 || y === 98 || y === 105;
          setPx(x, y, border ? 1 : 2, 1);
        }
      }
    }
    // blinking white status lamp on front-left lip
    for (let y = 99; y <= 103; y++) {
      for (let x = 35; x <= 47; x++) {
        setPx(x, y, ledOn ? 1 : bd(x, y, 10), 1);
      }
    }

    // glossy flat top slab tilted obliquely backward (part 2)
    for (let y = 43; y <= 89; y++) {
      const k = (y - 43) / 46;
      const xL = Math.round(30 - k * 13);
      const xR = Math.round(126 + k * 13);
      for (let x = xL; x <= xR; x++) {
        if (y <= 48 && (x < xL + 6 || x > xR - 6)) continue;
        let dens = 11.4 + (x - xL) / (xR - xL) * 2.2;
        if (y <= 45 || x <= xL + 2) dens = 0;
        else if (y <= 50 || x <= xL + 6) dens = 6.5;
        else if (y >= 84 || x >= xR - 5) dens = 14.5;

        // diagonal flowing glowing light band sweeping across top deck
        const s = (x - 35) * 0.65 + (y - 43) * 1.45;
        const band = Math.abs(s - 67.5);
        if (band < 10.2 && x >= xL + 12 && x <= xR - 12 && y >= 48 && y <= 84) {
          if (band > 8.2) {
            dens = 16;
          } else {
            const gp = ((x - 35) / 82 - u * 2 + 4) % 1;
            // flowing tonal wave across band (white peak -> mid -> dark -> light)
            dens = 3.2 + Math.sin(gp * Math.PI * 2) * 3.0;
            if (band < 2.2 && (Math.sin(gp * Math.PI * 4) > 0.3)) dens = 0;
          }
        }
        // subtle vent groove recess
        if (y >= 55 && y <= 57 && x > xL + 13 && x < xL + 35) dens = 16;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    flush();
    return canvas;
  };
})();
return capturecard_mono;
},
function(){
const greenscreen_mono = (() => {
  // クロマキー合成幕 1-bit木版調　12fps・36コマ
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
    const bandPos = u * 208 - 35;
    ink.fill(0); part.fill(0);

    // folding black stand legs (part 1)
    for (const [x0, x1] of [[26,46],[110,130]]) {
      for (let y = 130; y <= 135; y++) {
        for (let x = x0; x <= x1; x++) setPx(x, y, bd(x, y, y <= 131 ? 6.5 : 14.5), 1);
      }
    }
    // central stand pillar
    for (let y = 119; y <= 134; y++) {
      for (let x = 73; x <= 83; x++) setPx(x, y, bd(x, y, x <= 75 ? 6.0 : 14.5), 1);
    }
    // wide rolled base cassette box (part 2)
    for (let y = 114; y <= 126; y++) {
      for (let x = 30; x <= 126; x++) {
        let dens = y <= 116 ? 5.5 : (y >= 123 ? 15.2 : 11.8);
        if (y === 115 && x > 33 && x < 123) dens = 1.0;
        if ((x >= 36 && x <= 39) || (x >= 117 && x <= 120)) {
          if (y >= 118 && y <= 122) dens = 2.0;
        }
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // taut vertical chroma screen cloth with gently breathing edge & diagonal white sheen (part 3)
    for (let y = 24; y <= 114; y++) {
      const k = (y - 24) / 90;
      const flutter = Math.sin(u * Math.PI * 2 + k * 4.2) * Math.sin(k * Math.PI) * 2.0;
      const xL = Math.round(37 - flutter);
      const xR = Math.round(119 + flutter);
      for (let x = xL; x <= xR; x++) {
        // vibrant mid-tone screen cloth texture
        let dens = 4.6 + ((x - xL) / (xR - xL)) * 1.4;
        if (x <= xL + 4 || x >= xR - 4 || y >= 109) dens = 8.4;
        else if (x <= xL + 10 && y < 82) dens = 3.0;
        // subtle vertical tension crease along left/right hem
        if (x === xL + 5 || x === xR - 5) dens = 6.8;
        // diagonal soft white light ribbon sweeping smoothly across screen
        const dBand = Math.abs((x - 37) * 0.85 + (y - 24) * 0.72 - bandPos);
        if (dBand < 5.0) dens = 0;
        else if (dBand < 10.5) dens = 1.0;
        else if (dBand < 15.0) dens = 2.6;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }

    // top black crossbar & silver clip clamps (part 4)
    for (let y = 17; y <= 24; y++) {
      for (let x = 32; x <= 124; x++) {
        let dens = y <= 18 ? 4.0 : (y >= 23 ? 15.5 : 11.8);
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    for (const cx of [41, 78, 115]) {
      for (let y = 20; y <= 26; y++) {
        for (let x = cx - 3; x <= cx + 3; x++) {
          setPx(x, y, bd(x, y, y < 22 ? 0.5 : 6.0), 5);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return greenscreen_mono;
},
function(){
const softboxlight_mono = (() => {
  // ソフトボックス照明 1-bit木版調　12fps・36コマ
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

  function drawLeg(x0, y0, x1, y1, lid) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const px = Math.round(x0 + (x1 - x0) * k), py = Math.round(y0 + (y1 - y0) * k);
      for (let dx = -2; dx <= 2; dx++) setPx(px + dx, py, bd(px + dx, py, dx < 0 ? 7.0 : 14.5), lid);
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
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    ink.fill(0); part.fill(0);

    // black tripod stand legs at bottom (part 1)
    drawLeg(78, 106, 41, 134, 1);
    drawLeg(78, 106, 115, 134, 1);
    for (let y = 110; y <= 135; y++) {
      for (let x = 75; x <= 81; x++) setPx(x, y, bd(x, y, x < 77 ? 7.0 : 14.5), 1);
    }
    // vertical pole & collar clamp
    for (let y = 89; y <= 112; y++) {
      for (let x = 75; x <= 81; x++) setPx(x, y, bd(x, y, x < 77 ? 4.5 : 14.0), 1);
    }
    for (let y = 105; y <= 110; y++) {
      for (let x = 71; x <= 85; x++) setPx(x, y, bd(x, y, y < 107 ? 6.0 : 14.5), 1);
    }

    // outward radiating engraved light rays around softbox when pulsing bright
    if (glow > 0.22) {
      const rayLen = Math.round(4 + glow * 8);
      for (let i = 0; i < 6; i++) {
        const rx = 40 + i * 15;
        for (let d = 0; d < rayLen; d += 2) {
          setPx(rx, 17 - d, 2, 210);
        }
      }
      for (let i = 0; i < 5; i++) {
        const ry = 27 + i * 14;
        for (let d = 0; d < rayLen; d += 2) {
          setPx(27 - d, ry, 2, 210);
          setPx(129 + d, ry, 2, 210);
        }
      }
    }

    // black rear cone silhouette behind frame (part 2)
    for (let y = 85; y <= 94; y++) {
      const half = 34 - (y - 85) * 5.2;
      for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
        setPx(x, y, bd(x, y, y === 85 ? 8.5 : 15.0), 2);
      }
    }

    // large square black outer softbox frame hood (part 3) + glowing milky diffuser (part 4)
    for (let y = 22; y <= 89; y++) {
      for (let x = 32; x <= 124; x++) {
        const isRim = (x <= 40 || x >= 116 || y <= 30 || y >= 81);
        if (isRim) {
          if ((x === 32 || x === 124) && (y === 22 || y === 89)) continue;
          let dens = 12.2;
          if (y <= 25 || x <= 35) dens = 5.5;
          if (y === 24 && x >= 37 && x <= 119) dens = 0;
          else if (y >= 84 || x >= 119) dens = 15.5;
          setPx(x, y, bd(x, y, dens), 3);
        } else {
          // glowing milky-white diffuser panel expanding core brightness
          const nx = (x - 78) / 38, ny = (y - 55.5) / 26;
          const d = Math.hypot(nx, ny);
          let dens = 0;
          if (d > 0.35 + glow * 0.55) dens = 0.6;
          if (d > 0.68 + glow * 0.38) dens = 2.0;
          if (d > 0.98 - glow * 0.14) dens = 4.2;
          // faint delicate cloth diffuser cross-seam
          if (d > 0.72 && (x === 78 || y === 55) && glow < 0.7) dens += 1.2;
          setPx(x, y, bd(x, y, dens), 4);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return softboxlight_mono;
},
function(){
const cameragimbal_mono = (() => {
  // カメラスタビライザー 1-bit木版調　12fps・48コマ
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

  function drawTube(x0, y0, x1, y1, r, lid) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    const ri = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            const dens = dx + dy < -r * 0.35 ? 2.5 : (dx + dy > r * 0.35 ? 15.0 : 11.2);
            setPx(px, py, bd(px, py, dens), lid);
          }
        }
      }
    }
  }

  function drawMotor(cx, cy, r, lid) {
    const ri = Math.ceil(r) + 1;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        let dens = 11.5;
        if (d > r - 2.3) dens = dx + dy < 0 ? 1.0 : 9.0;
        else if (d < 2.8) dens = 16;
        setPx(px, py, bd(px, py, dens), lid);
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
    const tilt = Math.sin(u * Math.PI * 2) * 0.42;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 78, pivY = 67;
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    ink.fill(0); part.fill(0);

    // tilting handheld grip handle underneath pivot (part 1)
    const [gx0, gy0] = rot(0, 13);
    const [gx1, gy1] = rot(0, 62);
    drawTube(gx0, gy0, gx1, gy1, 8.2, 1);
    // thumb joystick & LED dot
    const [jx, jy] = rot(0, 26);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.8) setPx(Math.round(jx + dx), Math.round(jy + dy), 1, 1);
      }
    }
    const [lx, ly] = rot(0, 36);
    setPx(Math.round(lx), Math.round(ly), 1, 1);
    setPx(Math.round(lx) + 1, Math.round(ly), 1, 1);

    // tilted yaw motor drum & lower L-arm (part 2)
    const [yx, yy] = rot(0, 11);
    drawMotor(yx, yy, 8.2, 2);
    const [ax1, ay1] = rot(-24, 4);
    drawTube(yx, yy, ax1, ay1, 4.8, 2);
    const [ax2, ay2] = rot(-28, -24);
    drawTube(ax1, ay1, ax2, ay2, 4.4, 2);
    drawMotor(ax1, ay1, 6.8, 3);
    drawMotor(ax2, ay2, 6.0, 3);

    // counter-stabilized arm holding camera dead-level (part 4)
    drawTube(ax2, ay2, 50, 45, 3.8, 4);
    drawTube(50, 45, 78, 56, 2.6, 4);
    drawTube(78, 56, 104, 48, 2.6, 4);

    // compact camera staying DEAD HORIZONTAL & rock steady (part 5)
    for (let y = 26; y <= 31; y++) {
      for (let x = 69; x <= 87; x++) setPx(x, y, bd(x, y, y <= 27 ? 5.5 : 12.2), 5);
    }
    for (let y = 32; y <= 56; y++) {
      for (let x = 54; x <= 102; x++) {
        const dx = Math.max(0, 58 - x, x - 98);
        const dy = Math.max(0, 36 - y, y - 52);
        if (Math.hypot(dx, dy) > 4.2) continue;
        let dens = 12.0;
        if (y <= 35 || x <= 57) dens = 5.0;
        else if (y >= 52 || x >= 98) dens = 15.2;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // ready LED & shutter button
    setPx(61, 37, 1, 5); setPx(62, 37, 1, 5);
    for (let x = 92; x <= 96; x++) { setPx(x, 30, 1, 5); setPx(x, 31, 2, 5); }
    // circular forward glass lens (part 6)
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.8) continue;
        let dens = 14.5;
        if (d >= 8.2) dens = dx + dy < -2 ? 0.5 : 7.5;
        else if (d >= 5.0) dens = 10.5;
        else if (dx < 0 && dy < 0) dens = 1.0;
        setPx(78 + dx, 44 + dy, bd(78 + dx, 44 + dy, dens), 6);
      }
    }
    setPx(75, 40, 1, 6); setPx(76, 40, 1, 6);

    flush();
    return canvas;
  };
})();
return cameragimbal_mono;
},
function(){
const pendisplay_mono = (() => {
  // 液晶ペンタブレット 1-bit木版調　12fps・36コマ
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
    // rear easel stand foot (part 1)
    for (let y = 108; y <= 128; y++) {
      const xStart = Math.round(43 + (y - 108) * 0.4);
      for (let x = xStart; x <= 95; x++) {
        if (x > 54 && x < 84 && y > 117) continue;
        setPx(x, y, bd(x, y, y >= 123 ? 15.5 : 11.8), 1);
      }
    }
    // thin angled black LCD pen display frame (part 2)
    for (let y = 32; y <= 113; y++) {
      const k = (y - 32) / 81;
      const xL = Math.round(28 - k * 10.8);
      const xR = Math.round(119 - k * 6.5);
      for (let x = xL; x <= xR; x++) {
        const onBezel = (x <= xL + 9 || x >= xR - 4 || y <= 37 || y >= 106);
        if (onBezel) {
          let dens = 12.2;
          if (y <= 34 || x <= xL + 2) dens = 5.0;
          else if (y >= 108 || x >= xR - 2) dens = 15.2;
          // 4 tiny express shortcut keys along left bezel strip
          if (x >= xL + 2 && x <= xL + 6 && ((y >= 52 && y <= 55) || (y >= 63 && y <= 66) || (y >= 74 && y <= 77) || (y >= 85 && y <= 88))) {
            dens = 1.5;
          }
          setPx(x, y, bd(x, y, dens), 2);
        } else {
          // dark glossy LCD surface
          const sheen = Math.abs((x - 48) + (y - 39) * 0.6) < 4.5;
          setPx(x, y, bd(x, y, sheen ? 10.2 : 14.8), 3);
        }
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
    const penSway = Math.sin(u * Math.PI * 2) * 3.0;
    ink.set(baseInk);
    part.set(basePart);

    // animated twin flowing brush curves (white bright + stippled grey-white)
    const maxLen = Math.round(22 + Math.sin(u * Math.PI) * 60);
    for (let i = 0; i <= maxLen; i++) {
      const k = i / 82;
      const cx1 = 35 + k * 61;
      const cy1 = 74 - Math.sin(k * Math.PI * 2) * 17.5;
      for (let dy = -1; dy <= 2; dy++) {
        setPx(Math.round(cx1), Math.round(cy1) + dy, 1, 3);
      }
      const cx2 = 35 + k * 59;
      const cy2 = 67 + Math.sin(k * Math.PI * 2 + 0.6) * 19.5;
      for (let dx = -1; dx <= 1; dx++) {
        setPx(Math.round(cx2) + dx, Math.round(cy2), bd(Math.round(cx2) + dx, Math.round(cy2), 3.5), 3);
      }
    }
    // stylus spark dot at tip
    const tk = maxLen / 82;
    const sx = Math.round(35 + tk * 61), sy = Math.round(74 - Math.sin(tk * Math.PI * 2) * 17.5);
    for (let d = -3; d <= 3; d++) { setPx(sx + d, sy, 1, 3); setPx(sx, sy + d, 1, 3); }

    // stylus pen gently bobbing on right side (part 4)
    for (let i = 0; i <= 76; i++) {
      const k = i / 76;
      const px = 134 - k * 19.5 + penSway * (1 - k * 0.5);
      const py = 39 + k * 78;
      const r = k > 0.85 ? (1 - (k - 0.85) / 0.15) * 4.2 + 0.8 : 4.5;
      const ri = Math.ceil(r) + 1;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          let dens = dx < 0 ? 5.5 : (dx > 2 ? 15.0 : 11.8);
          if (k > 0.38 && k < 0.52 && Math.abs(dx) < 1.5) dens = 1.0; // silver side button
          if (k > 0.91) dens = 0; // white-silver nib tip
          setPx(Math.round(px + dx), Math.round(py + dy), bd(Math.round(px + dx), Math.round(py + dy), dens), 4);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pendisplay_mono;
},
function(){
const actioncamera_mono = (() => {
  // アクションカメラ 1-bit木版調　12fps・36コマ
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
    // bottom twin mounting fingers (part 1)
    for (const mx of [61, 78]) {
      for (let y = 119; y <= 135; y++) {
        for (let x = mx; x <= mx + 10; x++) {
          if (Math.hypot((x - (mx + 5)) / 3.2, (y - 128) / 3.2) < 1.0) continue; // bolt hole
          setPx(x, y, bd(x, y, x <= mx + 2 ? 5.5 : 14.5), 1);
        }
      }
    }
    // top shutter button (part 2)
    for (let y = 26; y <= 33; y++) {
      for (let x = 41; x <= 63; x++) {
        setPx(x, y, bd(x, y, y <= 28 ? 1.5 : 12.0), 2);
      }
    }
    // right 3/4 side depth with grip ridges (part 3)
    for (let y = 37; y <= 117; y++) {
      for (let x = 119; x <= 133; x++) {
        let dens = x >= 128 ? 15.2 : 12.2;
        if (y % 8 < 3 && x > 120 && x < 130) dens = 16;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // top bevel surface (part 4)
    for (let y = 30; y <= 37; y++) {
      const sh = (37 - y) * 1.1;
      for (let x = Math.round(26 + sh); x <= Math.min(132, Math.round(121 + sh)); x++) {
        setPx(x, y, bd(x, y, y <= 32 ? 5.5 : 11.2), 4);
      }
    }
    // main palm-sized matte-black cube front face (part 5)
    for (let y = 37; y <= 117; y++) {
      for (let x = 22; x <= 120; x++) {
        const dx = Math.max(0, 31 - x, x - 111);
        const dy = Math.max(0, 46 - y, y - 108);
        if (Math.hypot(dx, dy) > 9.5) continue;
        let dens = 12.0;
        if (y <= 42 || x <= 27) dens = 6.5;
        if ((y === 40 && x >= 31 && x <= 110) || (x === 25 && y >= 47 && y <= 107)) dens = 0;
        else if (y >= 111 || x >= 113) dens = 15.5;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // left small monochrome status LCD screen (part 6)
    for (let y = 58; y <= 87; y++) {
      for (let x = 30; x <= 56; x++) {
        const border = x === 30 || x === 56 || y === 58 || y === 87;
        let dens = border ? 16 : 14.2;
        if (y >= 67 && y <= 70 && x >= 35 && x <= 51 && (x % 4 < 2)) dens = 1.0;
        if (y >= 77 && y <= 80 && x >= 35 && x <= 44) dens = 4.5;
        setPx(x, y, bd(x, y, dens), 6);
      }
    }
    // mode badge bar below screen
    for (let y = 96; y <= 99; y++) {
      for (let x = 37; x <= 48; x++) setPx(x, y, 1, 5);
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
    const recOn = (t % 12) < 7;
    const glintPos = ((u * 2) % 1) * 70 - 35;
    ink.set(baseInk);
    part.set(basePart);

    // upper-left blinking recording LED
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.0) setPx(39 + dx, 49 + dy, d > 2.0 ? 2 : (recOn ? 1 : bd(39 + dx, 49 + dy, 12)), 5);
      }
    }

    // prominent protruding wide-angle round glass lens (part 7)
    const lx = 89, ly = 78;
    for (let dy = -29; dy <= 29; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 28.4) continue;
        let dens = 14.2;
        if (d >= 23.0) dens = d > 26.8 ? 16 : (dx + dy < -9 ? 0.5 : 8.2);
        else if (d >= 19.5) dens = 13.5;
        else if (d >= 14.8) dens = 9.0;
        else if (d >= 9.2) dens = 14.0;
        else if (d >= 4.8) dens = 10.0;
        else dens = 16;
        // diagonal sweeping icy-white specular sheen across glass
        if (d < 19.2) {
          const band = Math.abs((dx + dy) - glintPos);
          if (band < 2.8) dens = 0;
          else if (band < 6.4) dens = 2.0;
        }
        setPx(lx + dx, ly + dy, bd(lx + dx, ly + dy, dens), 7);
      }
    }
    // static curved top-left glint dot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) setPx(lx - 9 + dx, ly - 11 + dy, 1, 7);
      }
    }

    flush();
    return canvas;
  };
})();
return actioncamera_mono;
},
function(){
const teleprompter_mono = (() => {
  // テレプロンプター 1-bit木版調　12fps・36コマ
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
    // bottom base rail + display tray housing (part 1)
    for (let y = 110; y <= 131; y++) {
      for (let x = 21; x <= 135; x++) {
        if ((x === 21 || x === 135) && y >= 129) continue;
        let dens = y <= 113 ? 5.5 : (y >= 125 ? 15.5 : 12.2);
        if (y === 117 || y === 118) dens = (x >= 32 && x <= 124) ? 1.5 : dens;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // side mounting thumbscrew knobs (part 2)
    for (const kx of [26, 125]) {
      for (let y = 116; y <= 124; y++) {
        for (let x = kx; x <= kx + 5; x++) setPx(x, y, bd(x, y, x <= kx + 2 ? 1.5 : 8.5), 2);
      }
    }
    // tapered matte-black teleprompter hood back wall & shroud (part 3)
    for (let y = 26; y <= 110; y++) {
      const k = (y - 26) / 84;
      const xL = Math.round(28 - k * 6.5);
      const xR = Math.round(128 + k * 6.5);
      for (let x = xL; x <= xR; x++) {
        if (y >= 34 && y <= 107 && x >= xL + 9 && x <= xR - 9) {
          setPx(x, y, bd(x, y, (y < 52 || x > xR - 18) ? 13.8 : 15.8), 3);
        } else {
          let dens = (y <= 30 || x <= xL + 2) ? 5.5 : (x >= xR - 5 ? 15.2 : 12.0);
          if (x === xL + 1 && y > 28) dens = 0;
          setPx(x, y, bd(x, y, dens), 3);
        }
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
    const scrollOff = u * 60;
    ink.set(baseInk);
    part.set(basePart);

    // 45-degree angled translucent half-mirror glass pane with scrolling horizontal guide bands (part 4)
    for (let y = 35; y <= 106; y++) {
      const k = (y - 35) / 71;
      const gxL = Math.round(50 - k * 17.3);
      const gxR = Math.round(121 - k * 17.3);
      for (let x = gxL; x <= gxR; x++) {
        const isEdge = (x <= gxL + 1 || x >= gxR - 1 || y <= 36 || y >= 105);
        if (isEdge) {
          setPx(x, y, (y <= 36 || x <= gxL + 1) ? 1 : 2, 4);
          continue;
        }
        // semi-transparent glass mid-light Bayer tone
        let dens = 4.6;
        if (x < gxL + 8 || y < 44) dens = 2.6;
        else if (x > gxR - 8) dens = 7.2;

        // scrolling horizontal text-guide stripe bands (bottom -> top)
        const localV = (y - 35 + scrollOff) % 15;
        if (localV >= 2 && localV < 7.2 && x > gxL + 8 && x < gxR - 8) {
          const lineIdx = Math.floor((y - 35 + scrollOff) / 15);
          const marginR = (lineIdx % 3) * 9;
          if (x < gxR - 11 - marginR) {
            dens = localV < 4.5 ? 0 : 1.2;
          }
        }
        // subtle crisp diagonal specular streak over mirror
        if (Math.abs((x - gxL) * 0.8 - (y - 35) * 0.9) < 2.2 && x < gxR - 30) dens = 0;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    flush();
    return canvas;
  };
})();
return teleprompter_mono;
},
function(){
const videomixer_mono = (() => {
  // 映像スイッチャー 1-bit木版調　12fps・48コマ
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
    // wide matte-black tabletop video switcher body (3/4 oblique, part 1)
    for (let y = 39; y <= 119; y++) {
      const k = (y - 39) / 80;
      const xL = Math.round(22 - k * 6.5);
      const xR = Math.round(134 + k * 6.5);
      for (let x = xL; x <= xR; x++) {
        let dens = 12.0;
        if (y <= 43) dens = 6.2;
        if (y === 41) dens = 0;
        else if (y >= 106) dens = 15.2;
        else if (x <= xL + 2 || x >= xR - 2) dens = 6.8;
        if (y === 104 || y === 105) dens = 0;
        // divider seam separating button bank from T-bar zone
        if ((x === 106 || x === 107) && y > 43 && y < 104) dens = 16;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // recessed vertical slot for T-bar fader lever + tick marks
    for (let y = 52; y <= 96; y++) {
      for (let x = 121; x <= 125; x++) setPx(x, y, 2, 1);
      if (y % 6 === 0) {
        for (let dx = 0; dx <= 2; dx++) {
          setPx(114 + dx, y, 1, 1);
          setPx(130 + dx, y, 1, 1);
        }
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function drawBtn(x0, y0, w, h, lit, rowType) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const border = x === x0 || x === x0 + w - 1 || y === y0 || y === y0 + h - 1;
        if (border) { setPx(x, y, 2, 2); continue; }
        let dens = 13.0;
        if (lit) {
          dens = (y < y0 + 4 || x < x0 + 4) ? 0 : 1.0;
        } else {
          // distinguish unlit top (program) vs bottom (preview) row slightly
          dens = rowType === 0 ? 8.2 : 10.6;
        }
        setPx(x, y, bd(x, y, dens), 2);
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
    let leverPos = 0, swapped = false;
    if (t < 14) { leverPos = t / 13; }
    else if (t < 24) { leverPos = 1; swapped = true; }
    else if (t < 38) { leverPos = 1 - (t - 24) / 13; swapped = true; }
    ink.set(baseInk);
    part.set(basePart);

    // small top status dots + big square program/preview buttons
    for (let i = 0; i < 4; i++) {
      const bx = 28 + i * 19.5;
      const ibx = Math.round(bx);
      const topLit = swapped ? (i === 2) : (i === 0);
      const botLit = swapped ? (i === 0) : (i === 2);
      for (let dy = 0; dy <= 2; dy++) {
        for (let dx = 0; dx <= 4; dx++) {
          setPx(ibx + 4 + dx, 47 + dy, topLit ? 1 : bd(ibx + dx, 47 + dy, 9), 2);
        }
      }
      drawBtn(ibx, 58, 13, 13, topLit, 0);
      drawBtn(ibx, 80, 13, 13, botLit, 1);
    }

    // silver T-bar lever sliding smoothly front -> back (part 3)
    const handleY = Math.round(89 - leverPos * 33);
    const stemBaseY = 73;
    for (let y = Math.min(stemBaseY, handleY); y <= Math.max(stemBaseY, handleY); y++) {
      for (let x = 121; x <= 125; x++) {
        setPx(x, y, bd(x, y, x <= 122 ? 1.5 : 8.5), 3);
      }
    }
    // chunky wide brushed-silver T-bar handle crosspiece (part 4)
    for (let y = handleY - 5; y <= handleY + 5; y++) {
      for (let x = 110; x <= 136; x++) {
        let dens = 3.2;
        if (y <= handleY - 3) dens = 0;
        else if (y >= handleY + 3) dens = 9.5;
        else if (x <= 112 || x >= 134) dens = 8.5;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    flush();
    return canvas;
  };
})();
return videomixer_mono;
}
]);
