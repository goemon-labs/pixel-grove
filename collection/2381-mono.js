window.pixelBatch("2381-mono",[
function(){
const serverrack_mono = (() => {
  // サーバーラック　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static oblique vertical black server rack cabinet (y=17..138 -> 122px = 78.2% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Sturdy bottom feet
  for (let y = 131; y <= 137; y++) {
    for (let x = 36; x <= 49; x++) base[y * S + x] = 2;
    for (let x = 100; x <= 113; x++) base[y * S + x] = 2;
  }

  // Oblique top lid
  for (let y = 18; y <= 27; y++) {
    const shift = 27 - y;
    for (let x = 34 + shift; x <= 115 + shift; x++) {
      base[y * S + x] = (y <= 20) ? 1 : (bayer[y & 3][x & 3] < 9 ? 2 : 1);
    }
  }
  // Oblique right depth side wall
  for (let step = 0; step <= 9; step++) {
    const x = 115 + step;
    const yTop = 27 - step;
    const yBot = 129 - step;
    for (let y = yTop; y <= yBot; y++) {
      base[y * S + x] = (step >= 7 || y === yBot) ? 2 : (y === yTop ? 1 : (bayer[y & 3][x & 3] < 13 ? 2 : 1));
    }
  }

  // Front cabinet frame (x=34..114, y=27..130)
  for (let y = 27; y <= 130; y++) {
    for (let x = 34; x <= 114; x++) {
      const bv = bayer[y & 3][x & 3];
      let v = 2;
      if (x <= 38 || x >= 110 || y <= 29 || y >= 128) {
        v = bv < 12 ? 2 : 1;
        if (x === 34 || (y === 27 && x < 106)) v = 1;
      }
      base[y * S + x] = v;
    }
  }

  // Five slim horizontal server blades (18px tall each incl 2px seam)
  for (let u = 0; u < 5; u++) {
    const uy0 = 32 + u * 19;
    const uy1 = uy0 + 15;
    for (let y = uy0; y <= uy1; y++) {
      for (let x = 40; x <= 108; x++) {
        const bv = bayer[y & 3][x & 3];
        let v = bv < 10.5 ? 2 : 1;
        if (y === uy0) v = 1; // crisp white top edge bevel
        else if (y >= uy1 - 1) v = 2;
        // Left horizontal dark ventilation louver slots
        if (y >= uy0 + 4 && y <= uy0 + 10 && x >= 47 && x <= 79 && ((x % 4) < 2)) {
          v = 2;
        }
        // Tiny silver rack mounting screws on left & right ears
        if ((x === 43 || x === 44 || x === 104 || x === 105) && (y === uy0 + 7 || y === uy0 + 8)) {
          v = 1;
        }
        // LED bezel recess dark bar on right
        if (y >= uy0 + 5 && y <= uy0 + 10 && x >= 83 && x <= 101) {
          v = 2;
        }
        base[y * S + x] = v;
      }
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);

    // Blinking activity LEDs across all 5 units
    for (let u = 0; u < 5; u++) {
      const ly = 32 + u * 19 + 6;
      const p1 = ((t + u * 7) % 12) < 5;
      const p2 = ((t + u * 11 + 4) % 10) < 4;
      const p3 = ((t + u * 5 + 2) % 8) < 3;
      const states = [[85, p1], [91, p2], [97, p3]];
      for (const [lx, on] of states) {
        if (on) {
          for (let dy = 0; dy < 3; dy++) {
            for (let dx = 0; dx < 3; dx++) {
              buf[(ly + dy) * S + (lx + dx)] = 1;
            }
          }
        } else {
          buf[(ly + 1) * S + (lx + 1)] = 1;
        }
      }
    }

    // Crisp 3px outer outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return serverrack_mono;
},
function(){
const nasbox_mono = (() => {
  // NAS装置　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Oblique black 4-bay NAS enclosure (x=21..135, y=24..132 -> 115px = 73.7% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Rubber feet
  for (let y = 126; y <= 131; y++) {
    for (let x = 28; x <= 41; x++) base[y * S + x] = 2;
    for (let x = 98; x <= 111; x++) base[y * S + x] = 2;
  }

  // Oblique top lid
  for (let step = 0; step <= 19; step++) {
    const y = 44 - step;
    for (let x = 23 + step; x <= 113 + step; x++) {
      base[y * S + x] = (step === 19 || step === 0) ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1);
    }
  }
  // Oblique right side panel with vent dot grid
  for (let step = 1; step <= 19; step++) {
    const x = 113 + step;
    const yTop = 45 - step;
    const yBot = 125 - step;
    for (let y = yTop; y <= yBot; y++) {
      let v = bayer[y & 3][x & 3] < 13.5 ? 2 : 1;
      if (y === yTop) v = 1;
      else if (step <= 5 && (y % 8) < 2 && y > 58 && y < 102) v = 2;
      base[y * S + x] = v;
    }
  }
  // Front matte-black bezel face (x=23..113, y=45..125)
  for (let y = 45; y <= 125; y++) {
    for (let x = 23; x <= 113; x++) {
      const bv = bayer[y & 3][x & 3];
      let v = bv < 12 ? 2 : 1;
      if (y === 45 || x === 23) v = 1;
      else if (y >= 120) v = 2;
      base[y * S + x] = v;
    }
  }
  // Four vertical drive bays (width 18 each + 3px seam -> x=30..107)
  for (let b = 0; b < 4; b++) {
    const bx0 = 29 + b * 20;
    const bx1 = bx0 + 16;
    // LED recess well above tray
    for (let y = 51; y <= 57; y++) {
      for (let x = bx0 + 1; x <= bx1 - 1; x++) base[y * S + x] = 2;
    }
    // Vertical drive caddy tray
    for (let y = 62; y <= 116; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const bv = bayer[y & 3][x & 3];
        let v = bv < 10 ? 2 : 1;
        if (y === 62 || x === bx0) v = 1;
        else if (y === 116 || x === bx1) v = 2;
        // Horizontal ventilation louvers
        if (y >= 69 && y <= 94 && (y % 4) < 2 && x >= bx0 + 2 && x <= bx1 - 2) v = 2;
        // Bright silver eject latch near bottom
        if (y >= 103 && y <= 109 && x >= bx0 + 4 && x <= bx1 - 4) {
          v = (y === 109) ? 2 : 1;
        }
        base[y * S + x] = v;
      }
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);

    const activeBay = Math.floor((t / N) * 8) % 4;
    for (let b = 0; b < 4; b++) {
      const bx0 = 29 + b * 20;
      const gOn = b === activeBay || ((t + b * 9) % 16) < 4;
      const oOn = ((t + b * 6 + 3) % 12) < 3;
      if (gOn) {
        for (let dy = 52; dy <= 55; dy++) {
          for (let dx = bx0 + 3; dx <= bx0 + 6; dx++) buf[dy * S + dx] = 1;
        }
      } else {
        buf[53 * S + bx0 + 4] = 1;
      }
      if (oOn) {
        for (let dy = 52; dy <= 55; dy++) {
          for (let dx = bx0 + 10; dx <= bx0 + 13; dx++) buf[dy * S + dx] = 1;
        }
      } else {
        buf[53 * S + bx0 + 11] = 1;
      }
    }

    // Crisp 3px outer outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nasbox_mono;
},
function(){
const ultrawidemonitor_mono = (() => {
  // ウルトラワイドモニター　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Gently curved ultra-wide black monitor (x=14..141 -> 128px = 82.1% occ)
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activePane = Math.floor((t / N) * 3) % 3;
    buf.fill(0);

    // Slim silver stand shaft & wide minimal foot
    for (let y = 89; y <= 119; y++) {
      for (let x = 72; x <= 83; x++) {
        buf[y * S + x] = (x <= 73 || x >= 82) ? 2 : (x <= 76 ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
      }
    }
    for (let y = 115; y <= 125; y++) {
      const hw = y <= 118 ? 22 : 30;
      for (let x = 78 - hw; x <= 77 + hw; x++) {
        const border = y <= 116 || y >= 124 || Math.abs(x - 77.5) >= hw - 2;
        buf[y * S + x] = border ? 2 : (y <= 119 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1));
      }
    }

    // Concave curved ultra-wide monitor body
    for (let x = 14; x <= 141; x++) {
      const nx = (x - 77.5) / 63.5;
      const curve = nx * nx * 6.5;
      const yTop = Math.round(48 - curve);
      const yBot = Math.round(94 + curve * 0.72);

      for (let y = yTop - 2; y <= yBot + 2; y++) {
        const onBezel = x <= 16 || x >= 139 || y <= yTop || y >= yBot;
        if (onBezel) {
          buf[y * S + x] = (y === yTop + 1 && x > 16 && x < 139) ? 1 : 2;
          continue;
        }
        if (x >= 20 && x <= 135 && y >= yTop + 5 && y <= yBot - 7) {
          const bv = bayer[y & 3][x & 3];
          let v = 2; // crisp deep black glass screen

          // 3 split vertical workspace panes
          let pane = -1, px0 = 0, px1 = 0;
          if (x >= 24 && x <= 57) { pane = 0; px0 = 24; px1 = 57; }
          else if (x >= 61 && x <= 94) { pane = 1; px0 = 61; px1 = 94; }
          else if (x >= 98 && x <= 131) { pane = 2; px0 = 98; px1 = 131; }

          if (pane >= 0) {
            const pTop = yTop + 9;
            const pBot = yBot - 11;
            if (y >= pTop && y <= pBot) {
              const isAct = pane === activePane;
              if (isAct) {
                // Active pane gleams crisp pure white header + bright engraved fill
                if (y <= pTop + 6) v = 1;
                else if (x <= px0 + 1 || x >= px1 - 1 || y >= pBot - 1) v = 1;
                else {
                  v = bv < 4.5 ? 2 : 1;
                  if (y >= pTop + 11 && y <= pTop + 14 && x >= px0 + 5 && x <= px1 - 7) v = 2;
                  else if (y >= pTop + 18 && y <= pTop + 21 && x >= px0 + 5 && x <= px1 - 14) v = 2;
                }
              } else {
                // Idle pane: crisp dotted white wireframe so all 3 split panes read immediately
                if (y <= pTop + 4) v = ((x + y) & 1) === 0 ? 1 : 2;
                else if (x === px0 || x === px1 || y === pBot) v = ((x + y) & 1) === 0 ? 1 : 2;
                else if (y >= pTop + 11 && y <= pTop + 12 && x >= px0 + 5 && x <= px1 - 9 && (x & 1) === 0) v = 1;
                else if (y >= pTop + 18 && y <= pTop + 19 && x >= px0 + 5 && x <= px1 - 14 && (x & 1) === 0) v = 1;
              }
            }
          }
          buf[y * S + x] = v;
        } else {
          buf[y * S + x] = 2;
        }
      }
    }
    // Bottom center power indicator LED
    for (let dx = -2; dx <= 2; dx++) buf[91 * S + 77 + dx] = 1;

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ultrawidemonitor_mono;
},
function(){
const usbhub_mono = (() => {
  // USBドッキングハブ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static oblique aluminum docking hub body (x=16..139 -> 124px = 79.5% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Slanted brushed aluminum top lid
  for (let y = 52; y <= 75; y++) {
    const f = (y - 52) / 23;
    const lx = Math.round(28 - f * 12);
    const rx = Math.round(128 + f * 11);
    for (let x = lx; x <= rx; x++) {
      const bv = bayer[y & 3][x & 3];
      const diag = (x - lx) + (y - 52) * 1.4;
      let v = bv < 2.2 ? 2 : 1;
      if (y === 52 || y === 75 || (diag > 40 && diag < 58)) v = 1;
      else if (diag > 96) v = bv < 4.5 ? 2 : 1;
      base[y * S + x] = v;
    }
  }
  // Front vertical port fascia
  for (let y = 76; y <= 104; y++) {
    for (let x = 16; x <= 139; x++) {
      if (roundRectD(x, y, 16, 74, 139, 104, 5.5) > 0) continue;
      const bv = bayer[y & 3][x & 3];
      let v = bv < 6.5 ? 2 : 1;
      if (y === 76 || x <= 18) v = 1;
      else if (y >= 100 || x >= 137) v = bv < 11.5 ? 2 : 1;
      base[y * S + x] = v;
    }
  }
  // Four recessed rectangular USB ports across front
  const portXs = [41, 64, 87, 110];
  for (const px0 of portXs) {
    const px1 = px0 + 17;
    for (let y = 86; y <= 97; y++) {
      for (let x = px0; x <= px1; x++) {
        let v = 2;
        if (y === 89 && x >= px0 + 4 && x <= px1 - 4) v = 1; // crisp contact tongue
        if (y === 97 && x > px0 && x < px1) v = bayer[y & 3][x & 3] < 8 ? 2 : 1;
        base[y * S + x] = v;
      }
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;
    buf.set(base);

    // Left power LED lights first
    const blueOn = u >= 0.04 && u < 0.90;
    const cx = 28, cy = 91;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.0) buf[(cy + dy) * S + (cx + dx)] = d > 2.4 ? 2 : (blueOn ? 1 : 2);
      }
    }

    // Per-port activity LEDs illuminate sequentially left -> right
    for (let i = 0; i < 4; i++) {
      const px0 = portXs[i];
      const litT = 0.20 + i * 0.14;
      const on = u >= litT && u < 0.90;
      for (let dy = 80; dy <= 83; dy++) {
        for (let dx = px0 + 6; dx <= px0 + 11; dx++) {
          const border = dy === 80 || dy === 83 || dx === px0 + 6 || dx === px0 + 11;
          buf[dy * S + dx] = border ? 2 : (on ? 1 : 2);
        }
      }
    }

    // Crisp 3px outer outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return usbhub_mono;
},
function(){
const audiomixer_mono = (() => {
  // オーディオインターフェース　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static oblique black audio interface housing (x=18..137 -> 120px = 76.9% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  for (let y = 41; y <= 62; y++) {
    const f = (y - 41) / 21;
    const lx = Math.round(30 - f * 12);
    const rx = Math.round(126 + f * 11);
    for (let x = lx; x <= rx; x++) {
      base[y * S + x] = (y === 41 || y === 62) ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
    }
  }
  for (let y = 63; y <= 114; y++) {
    for (let x = 18; x <= 137; x++) {
      if (roundRectD(x, y, 18, 61, 137, 114, 7) > 0) continue;
      const bv = bayer[y & 3][x & 3];
      let v = bv < 12 ? 2 : 1;
      if (y === 63 || x === 18) v = 1;
      else if (y >= 109 || x === 137) v = 2;
      base[y * S + x] = v;
    }
  }
  // Recessed meter housing well on right
  for (let y = 69; y <= 106; y++) {
    for (let x = 105; x <= 128; x++) base[y * S + x] = 2;
  }

  const buf = new Uint8Array(S * S);

  function drawKnob(cx, cy, ang) {
    const r = 14.5;
    for (let dy = -16; dy <= 19; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        if (Math.hypot(dx, dy - 3.5) <= r + 1.5) buf[(cy + dy) * S + (cx + dx)] = 2;
      }
    }
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = cx + dx, py = cy + dy;
        const bv = bayer[py & 3][px & 3];
        if (d > r - 2.2) buf[py * S + px] = (dx > 1 || dy > 1) ? 2 : 1;
        else if (dx < -2 && dy < -2) buf[py * S + px] = 1;
        else buf[py * S + px] = bv < (dx > 4 || dy > 4 ? 7.5 : 2.5) ? 2 : 1;
      }
    }
    // Crisp dark pointer notch
    for (let k = 4; k <= 10; k++) {
      const nx = Math.round(cx + Math.cos(ang) * k);
      const ny = Math.round(cy + Math.sin(ang) * k);
      buf[ny * S + nx] = 2;
      buf[(ny + 1) * S + nx] = 2;
      buf[ny * S + nx + 1] = 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(base);

    // Two plump silver rotary knobs
    drawKnob(46, 87, -Math.PI * 0.75 + Math.sin(ph) * 0.5);
    drawKnob(83, 87, -Math.PI * 0.55 - Math.cos(ph) * 0.45);

    // Dual vertical animated VU LED level meters
    const l1 = Math.max(1, Math.min(6, Math.round(3.5 + 2.3 * Math.sin(ph * 2))));
    const l2 = Math.max(1, Math.min(6, Math.round(3.2 + 2.4 * Math.cos(ph * 3 + 0.8))));
    const levels = [l1, l2];
    const barXs = [108, 118];
    for (let b = 0; b < 2; b++) {
      const lv = levels[b];
      const bx = barXs[b];
      for (let s = 0; s < 6; s++) {
        const y0 = 99 - s * 5.5;
        const ry = Math.round(y0);
        const lit = s < lv;
        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 7; dx++) {
            buf[(ry + dy) * S + (bx + dx)] = lit ? 1 : ((dx & 1) === 0 && dy === 1 ? 1 : 2);
          }
        }
      }
    }

    // Crisp 3px outer outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return audiomixer_mono;
},
function(){
const condensermic_mono = (() => {
  // 卓上コンデンサーマイク　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static pedestal, U-yoke cradle, matte-black mic body & collar (y=20..136 -> 117px = 75.0% occ)
  const cx = 78;
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Heavy circular pedestal base
  for (let y = 117; y <= 135; y++) {
    for (let x = 41; x <= 115; x++) {
      const nd = Math.hypot((x - cx) / 35.5, (y - 125.5) / 9.5);
      if (nd <= 1.0) {
        const bv = bayer[y & 3][x & 3];
        let v = bv < 11.5 ? 2 : 1;
        if (y <= 120 && x > 54 && x < 98) v = 1;
        else if (y >= 130 || x > 98) v = 2;
        base[y * S + x] = v;
      }
    }
  }
  // Short silver stand stem
  for (let y = 103; y <= 122; y++) {
    for (let x = 71; x <= 85; x++) {
      base[y * S + x] = (x <= 75) ? 1 : (x >= 82 ? 2 : (bayer[y & 3][x & 3] < 5 ? 2 : 1));
    }
  }
  // U-yoke cradle arms
  for (let y = 78; y <= 110; y++) {
    if (y >= 104) {
      for (let x = 50; x <= 106; x++) base[y * S + x] = y >= 108 ? 2 : (bayer[y & 3][x & 3] < 11 ? 2 : 1);
    } else {
      for (let x = 48; x <= 54; x++) base[y * S + x] = x <= 49 ? 1 : 2;
      for (let x = 102; x <= 108; x++) base[y * S + x] = x <= 103 ? 1 : 2;
    }
  }
  // Side pivot knobs
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -3; dx <= 2; dx++) {
      base[(80 + dy) * S + (46 + dx)] = (dy < -1 || dx < -1) ? 1 : 2;
      base[(80 + dy) * S + (110 + dx)] = (dy < -1 || dx < -1) ? 1 : 2;
    }
  }
  // Cylindrical mic body (x=59..97, y=58..101)
  for (let y = 58; y <= 101; y++) {
    for (let x = 59; x <= 97; x++) {
      const bv = bayer[y & 3][x & 3];
      let v = bv < 12 ? 2 : 1;
      if (x >= 64 && x <= 68) v = 1; // crisp cylinder specular reflection bar
      else if (x >= 89 || y >= 99) v = 2;
      base[y * S + x] = v;
    }
  }
  // Chrome collar ring separating body & mesh head
  for (let y = 56; y <= 60; y++) {
    for (let x = 57; x <= 99; x++) {
      base[y * S + x] = (x < 72 || y === 56) ? 1 : (x > 90 ? 2 : (bayer[y & 3][x & 3] < 4 ? 2 : 1));
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(ph);
    const sheenX = 60 + Math.sin(ph) * 18;
    buf.set(base);

    // Rounded crosshatch wire-mesh capsule head (x=57..99, y=21..55)
    for (let y = 21; y <= 55; y++) {
      for (let x = 57; x <= 99; x++) {
        const dx = x - cx;
        const dy = Math.min(0, y - 42);
        if (y < 42 && Math.hypot(dx, dy) > 21.2) continue;
        const meshHole = ((x + y) % 4 === 0) || ((x - y + 160) % 4 === 0);
        const nx = dx / 21.2;
        const dSheen = Math.abs(x - sheenX);
        if (dSheen < 5.0) {
          buf[y * S + x] = ((x + y) % 6 === 0 && (x - y + 160) % 6 === 0) ? 2 : 1;
        } else if (nx > 0.45) {
          buf[y * S + x] = meshHole ? 2 : (bayer[y & 3][x & 3] < 10 ? 2 : 1);
        } else {
          buf[y * S + x] = meshHole ? 2 : 1;
        }
      }
    }

    // Pulsing white recording LED on mic front
    const r = 2.6 + pulse * 1.8;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.4) buf[(75 + dy) * S + (cx + dx)] = d > r - 0.3 ? 2 : 1;
      }
    }

    // Crisp 3px outer outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return condensermic_mono;
},
function(){
const ringlight_mono = (() => {
  // 卓上リングライト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static weighted base, slender vertical pole & mount collar (y=18..136 -> 119px = 76.3% occ)
  const cx = 77.5, cy = 56.5;
  const rOut = 38.0, rIn = 24.0;
  const base = new Uint8Array(S * S);

  // Base ellipse
  for (let y = 119; y <= 136; y++) {
    for (let x = 45; x <= 110; x++) {
      const nd = Math.hypot((x - cx) / 31.0, (y - 127.5) / 8.2);
      if (nd <= 1.0) {
        if (nd > 0.86) base[y * S + x] = 2;
        else if (y <= 122) base[y * S + x] = 1;
        else base[y * S + x] = bayer[y & 3][x & 3] < (y >= 131 ? 14 : 11) ? 2 : 1;
      }
    }
  }
  // Slender pole
  for (let y = 92; y <= 124; y++) {
    for (let x = 71; x <= 84; x++) {
      if (x <= 73 || x >= 82) base[y * S + x] = 2;
      else if (x === 74 || x === 75) base[y * S + x] = 1;
      else base[y * S + x] = bayer[y & 3][x & 3] < 11 ? 2 : 1;
    }
  }
  // Collar knob right under ring
  for (let y = 93; y <= 102; y++) {
    for (let x = 67; x <= 88; x++) {
      const border = y <= 94 || y >= 101 || x <= 68 || x >= 87;
      base[y * S + x] = border ? 2 : (y <= 96 ? 1 : (bayer[y & 3][x & 3] < 11 ? 2 : 1));
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Smooth warm stippled glow <-> pure radiant daylight white
    const temp = 0.5 - 0.5 * Math.cos(ph);
    buf.set(base);

    const midD = (rOut + rIn) * 0.5;
    for (let y = Math.floor(cy - rOut - 4); y <= Math.ceil(cy + rOut + 4); y++) {
      for (let x = Math.floor(cx - rOut - 4); x <= Math.ceil(cx + rOut + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOut + 2.8 || d < rIn - 2.8) continue;

        const bv = bayer[y & 3][x & 3];
        if (d > rOut || d < rIn) {
          buf[y * S + x] = 2; // crisp outer & inner ink rings
        } else if (d > rOut - 2.8 || d < rIn + 2.6) {
          buf[y * S + x] = dy < 0 ? 1 : (bv < 10 ? 2 : 1);
        } else {
          // Luminous diffuser tube: airy stipple at warm phase -> pure white at cool daylight phase
          const edge = Math.abs(d - midD) / ((rOut - rIn) * 0.5);
          const density = (1 - temp) * (edge * 5.2 + 0.6);
          buf[y * S + x] = bv < density ? 2 : 1;
        }
      }
    }

    // Subtle crisp radiating twinkle ticks around ring at brightest daylight peak
    if (temp > 0.72) {
      for (let k = 0; k < 8; k++) {
        const a = k * (Math.PI / 4) + Math.PI / 8;
        const r0 = rOut + 5, r1 = rOut + 9;
        for (let r = r0; r <= r1; r++) {
          const tx = Math.round(cx + Math.cos(a) * r);
          const ty = Math.round(cy + Math.sin(a) * r);
          buf[ty * S + tx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ringlight_mono;
},
function(){
const ssddrive_mono = (() => {
  // 外付けSSD　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Slim rounded dark-navy aluminum portable SSD (x=16..139, y=45..111 -> 124px = 79.5% occ)
  const x0 = 16, y0 = 45, x1 = 139, y1 = 111, rad = 18;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ledBlink = (t >= 0 && t < 3) || (t >= 6 && t < 9) || (t >= 12 && t < 15);
    const sweep = -22 + (((t / N) + 0.30) % 1) * 218;
    data.fill(0);

    for (let y = y0 - 3; y <= y1 + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = roundRectD(x, y, x0, y0, x1, y1, rad);
        if (d > 2.8) continue;
        const idx = y * S + x;
        if (d > -0.2) { data[idx] = BLACK; continue; }
        const bv = bayer[y & 3][x & 3];
        let v = bv < 10.2 ? 2 : 1; // dark engraved anodized navy aluminum

        if (y >= y1 - 10) {
          v = 2; // bottom thickness lip
        } else if (y >= y1 - 12 && x >= x0 + 14 && x <= x1 - 14) {
          v = 1; // crisp lower bevel catch-light
        } else if (d > -4.8 && (y < y0 + 22 || x < x0 + 22)) {
          v = 1; // Mac-style crisp white inner top-left highlight
        } else {
          // Machined horizontal grip grooves (crisp dark trench + white bottom ridge!)
          if ((y === 61 || y === 62 || y === 70 || y === 71 || y === 79 || y === 80 || y === 88 || y === 89) &&
              x >= 32 && x <= 98) {
            v = (y === 62 || y === 71 || y === 80 || y === 89) ? 1 : 2;
          }
          // Diagonal white metallic sheen ribbon sweeping across top surface
          const sd = Math.abs((x + (y - 74) * 0.6) - sweep);
          if (sd < 6.2) v = 1;
          else if (sd < 12.5 && bv < 2.2) v = 1;
        }

        // Recessed port notch on right rim
        if (x >= x1 - 4 && y >= 71 && y <= 84) v = 2;

        // Blinking communication LED near right end
        const ld = Math.hypot(x - 119, y - 75);
        if (ld <= 7.0) {
          v = ld > 4.6 ? 2 : (ledBlink ? 1 : 2);
        }

        data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ssddrive_mono;
},
function(){
const devboard_mono = (() => {
  // シングルボード計算機　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static oblique single-board computer PCB (x=18..137, y=36..120 -> 120px = 76.9% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  for (let y = 36; y <= 120; y++) {
    for (let x = 18; x <= 137; x++) {
      if (roundRectD(x, y, 18, 36, 137, 120, 9) > 0) continue;
      const bv = bayer[y & 3][x & 3];
      let v = bv < 8.5 ? 2 : 1; // engraved emerald PCB halftone
      if (y >= 112) v = 2; // slab thickness edge
      else if (y === 36 || y === 37 || x === 18 || x === 19 || y === 110) v = 1;
      base[y * S + x] = v;
    }
  }
  // Crisp white etched PCB trace lines
  for (let x = 36; x <= 106; x++) {
    if (x < 55 || x > 87) { base[75 * S + x] = 1; base[76 * S + x] = 1; }
  }
  for (let y = 59; y <= 101; y++) {
    if (y < 66 || y > 93) { base[y * S + 71] = 1; base[y * S + 72] = 1; }
  }
  for (let x = 41; x <= 60; x++) { base[96 * S + x] = 1; base[97 * S + x] = 1; }
  for (let x = 89; x <= 111; x++) { base[89 * S + x] = 1; base[90 * S + x] = 1; }

  // 4 corner punched mounting hole rings (actual transparent punched holes!)
  const holes = [[28, 46], [126, 46], [28, 101], [126, 101]];
  for (const [hx, hy] of holes) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.6 && d >= 2.8) base[(hy + dy) * S + (hx + dx)] = (dx < 0 && dy < 0) ? 1 : 2;
        else if (d < 2.8) base[(hy + dy) * S + (hx + dx)] = 0;
      }
    }
  }
  // Top GPIO double-row pin header
  for (let y = 41; y <= 54; y++) {
    for (let x = 41; x <= 100; x++) base[y * S + x] = 2;
  }
  for (let x = 44; x <= 97; x += 6) {
    for (const py of [44, 50]) {
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) base[(py + dy) * S + (x + dx)] = 1;
      }
    }
  }
  // Right brushed-silver I/O port blocks
  for (const [py0, py1, px1] of [[59, 83, 134], [89, 106, 131]]) {
    for (let y = py0; y <= py1; y++) {
      for (let x = 112; x <= px1; x++) {
        const border = y === py0 || y === py1 || x === 112 || x === px1;
        base[y * S + x] = border ? 2 : (y <= py0 + 4 ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1));
      }
    }
  }
  // Small left silver capacitor/connector
  for (let y = 59; y <= 72; y++) {
    for (let x = 25; x <= 40; x++) {
      const border = y === 59 || y === 72 || x === 25 || x === 40;
      base[y * S + x] = border ? 2 : 1;
    }
  }
  // Central black CPU IC chip with crisp gull-wing pins on all 4 sides
  for (let i = 60; i <= 87; i += 5) {
    for (let k = 0; k < 2; k++) {
      base[61 * S + (i + k)] = 1; base[62 * S + (i + k)] = 1;
      base[94 * S + (i + k)] = 1; base[95 * S + (i + k)] = 1;
    }
  }
  for (let i = 67; i <= 89; i += 5) {
    for (let k = 0; k < 2; k++) {
      base[(i + k) * S + 54] = 1; base[(i + k) * S + 55] = 1;
      base[(i + k) * S + 90] = 1; base[(i + k) * S + 91] = 1;
    }
  }
  for (let y = 63; y <= 93; y++) {
    for (let x = 56; x <= 89; x++) {
      let v = 2;
      if (y === 64 && x >= 59 && x <= 78) v = 1;
      else if (x === 57 && y >= 65 && y <= 88) v = 1;
      base[y * S + x] = v;
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gOn = (t % 8) < 4;
    const rOn = !gOn;
    buf.set(base);

    // Alternating status LEDs on left edge
    for (let dy = 86; dy <= 90; dy++) {
      for (let dx = 26; dx <= 33; dx++) {
        const b = dy === 86 || dy === 90 || dx === 26 || dx === 33;
        buf[dy * S + dx] = b ? 2 : (gOn ? 1 : 2);
      }
    }
    for (let dy = 78; dy <= 82; dy++) {
      for (let dx = 26; dx <= 33; dx++) {
        const b = dy === 78 || dy === 82 || dx === 26 || dx === 33;
        buf[dy * S + dx] = b ? 2 : (rOn ? 1 : 2);
      }
    }

    // Crisp 3px outer outline (leaving mounting holes cleanly transparent!)
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        // Skip interior of punched corner holes
        let inHole = false;
        for (const [hx, hy] of holes) {
          if (Math.hypot(x - hx, y - hy) < 3.0) { inHole = true; break; }
        }
        if (inHole) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return devboard_mono;
},
function(){
const ergomouse_mono = (() => {
  // 縦型エルゴマウス　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static sculpted right-facing vertical ergonomic mouse (y=20..136 -> 117px = 75.0% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ledMask = new Uint8Array(S * S);

  // Flat ergonomic base plate
  for (let y = 112; y <= 133; y++) {
    const f = (y - 112) / 21;
    const lx = Math.round(25 + (f > 0.7 ? 4 : 0));
    const rx = Math.round(126 + Math.sin(f * Math.PI) * 5 - (f > 0.7 ? 4 : 0));
    for (let x = lx; x <= rx; x++) {
      const bv = bayer[y & 3][x & 3];
      let v = bv < (y >= 124 ? 14 : 11) ? 2 : 1;
      if (y === 112 || (y === 113 && x < 64)) v = 1;
      base[y * S + x] = v;
    }
  }
  // Vertical handshake dome
  for (let y = 21; y <= 115; y++) {
    const vPos = (y - 21) / 94;
    const lx = Math.round(64 - Math.pow(vPos, 0.72) * 37 - Math.sin(vPos * Math.PI) * 8);
    const rx = Math.round(80 + Math.sin(Math.min(1, vPos * 1.15) * Math.PI * 0.5) * 41 + (vPos > 0.75 ? (vPos - 0.75) * 28 : 0));
    for (let x = lx; x <= rx; x++) {
      const u = (x - lx) / Math.max(1, rx - lx);
      const bv = bayer[y & 3][x & 3];
      let v = bv < 12 ? 2 : 1;

      // Contrasting pale-gray sculpted thumb scoop saddle on left face
      if (u > 0.08 && u < 0.44 && vPos > 0.14 && vPos < 0.90) {
        if (vPos > 0.46 && vPos < 0.74 && u > 0.18 && u < 0.38) v = bv < 7.5 ? 2 : 1;
        else v = bv < (vPos < 0.34 || u < 0.22 ? 2.5 : 5.0) ? 2 : 1;
      } else if (u <= 0.08) {
        v = vPos < 0.55 ? 1 : 2;
      } else if (u >= 0.86 || vPos > 0.90) {
        v = 2;
      }
      if (vPos < 0.12 && u > 0.25 && u < 0.82) v = 1;
      if (Math.abs(u - 0.74) < 0.025 && vPos > 0.08 && vPos < 0.88) v = 2;

      const ledCurve = 0.52 + Math.sin(vPos * Math.PI) * 0.07;
      if (Math.abs(u - ledCurve) < 0.05 && vPos > 0.06 && vPos < 0.94) {
        ledMask[y * S + x] = 1;
      }
      base[y * S + x] = v;
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.cos(ph);
    buf.set(base);

    // Pulsing curved LED strip sweeping along ridge
    for (let i = 0; i < ledMask.length; i++) {
      if (ledMask[i]) {
        const x = i % S, y = (i / S) | 0;
        buf[i] = glow > 0.55 ? 1 : (bayer[y & 3][x & 3] < (11 - glow * 9) ? 2 : 1);
      }
    }

    // Prominent spinning notched silver scroll wheel on upper-right slope
    const wShift = Math.floor((t / N) * 16) % 6;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -7; dx <= 9; dx++) {
        const d = Math.hypot((dx - 1) / 7.8, dy / 13.5);
        if (d <= 1.2 && d > 0.95) {
          buf[(57 + dy) * S + (112 + dx)] = 2;
        } else if (d <= 0.95) {
          const isGroove = ((dy + 18 + wShift) % 6) < 2;
          let v = isGroove ? 2 : 1;
          if (!isGroove && dx >= 6) v = 2;
          buf[(57 + dy) * S + (112 + dx)] = v;
        }
      }
    }

    // Crisp 3px outer outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ergomouse_mono;
}
]);
