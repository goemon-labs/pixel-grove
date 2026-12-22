window.pixelBatch("3701-iso",[
function(){
const synthesizer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#221626", // 1 outline
    "#1e2030", // 2 case deep (right)
    "#30344a", // 3 case mid (left)
    "#484e6a", // 4 case top
    "#6e7698", // 5 case edge hi
    "#885c36", // 6 wood deep
    "#ba8048", // 7 wood mid
    "#e0ae6c", // 8 wood top/hi
    "#0e3026", // 9 lcd deep bg
    "#18563e", // 10 lcd grid
    "#44e88a", // 11 lcd wave vivid
    "#c2ffd4", // 12 lcd wave core
    "#f8f6ee", // 13 white key top
    "#d6dae6", // 14 white key side
    "#9ca4ba", // 15 white key pressed
    "#e84454", // 16 red knob
    "#ff9294", // 17 red knob hi
    "#f8b234", // 18 amber knob
    "#ffe67e", // 19 amber knob hi
    "#3eacf6", // 20 cyan knob
    "#a4e2ff", // 21 cyan knob hi
    "#e45cc6", // 22 pink knob
    "#ffb2ee", // 23 pink knob hi
    "#fffffa", // 24 specular white
    "#121420", // 25 black key / recess
    "#444a66", // 26 black key hi
    "#f0d676", // 27 brass slider / accent
    "#8c2230", // 28 red knob dark
    "#a66c18", // 29 amber knob dark
    "#1c689e", // 30 cyan knob dark
    "#8e2c7c", // 31 pink knob dark
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 44;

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

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        let c = cTop;
        if (cEdge && (x <= x0 + 0.5 || y <= y0 + 0.5)) c = cEdge;
        pset(x, y, z1, c);
      }
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x, y1, z, z >= z1 - 0.5 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function cyl(bx, by, z0, z1, r, cTop, cHi, cSide, cDark) {
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const px = bx + dx * r, py = by + dy * r;
      if (dx + dy > -0.2) {
        const sc = dy > 0.35 ? cSide : dx > 0.35 ? cDark : cSide;
        for (let z = z0; z <= z1; z += 0.5) pset(px, py, z, sc);
      }
    }
    for (let dx = -r; dx <= r; dx += 0.4) {
      for (let dy = -r; dy <= r; dy += 0.4) {
        if (dx * dx + dy * dy <= r * r) {
          pset(bx + dx, by + dy, z1, dx < -0.2 && dy < 0.3 ? cHi : cTop);
        }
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

    // Classic angled analog synthesizer: x=-21..21 (left-to-right along front), y=-13..13 (back-to-front)
    // Lower dark chassis base
    box(-19, 19, -12, 12, 0, 6.5, 4, 3, 2, 5);

    // Side wooden cheeks (left x=-21..-19, right x=19..21)
    box(-21, -19, -12.5, 12.5, 0, 9.5, 8, 7, 6, 8);
    for (let y = -12.5; y <= 0; y += 0.5) {
      const zTop = 9.5 + (-y / 12.5) * 10.5;
      for (let x = -21; x <= -19; x += 0.5) {
        pset(x, y, zTop, 8);
        pset(x, y, zTop - 0.5, 7);
      }
      for (let z = 6.5; z <= zTop; z += 0.5) {
        pset(-21, y, z, 7);
        pset(-19, y, z, 6);
      }
    }
    box(19, 21, -12.5, 12.5, 0, 9.5, 8, 7, 6, 8);
    for (let y = -12.5; y <= 0; y += 0.5) {
      const zTop = 9.5 + (-y / 12.5) * 10.5;
      for (let x = 19; x <= 21; x += 0.5) {
        pset(x, y, zTop, 8);
      }
      for (let z = 6.5; z <= zTop; z += 0.5) {
        pset(21, y, z, 6);
        pset(19, y, z, 7);
      }
    }

    // Sloped rear upper control panel (y=-12..0, rising z=8..18.5)
    for (let x = -19; x <= 19; x += 0.5) {
      for (let y = -12; y <= 0; y += 0.5) {
        const z = 8.2 + (-y / 12) * 10.3;
        let c = 3;
        if (y <= -11) c = 5;
        else if (y <= -10) c = 4;
        else if (y >= -0.8) c = 2;
        else if (x <= -18 || x >= 18) c = 2;
        pset(x, y, z, c);
        if (y >= -0.5) {
          for (let zz = 6.5; zz <= z; zz += 0.5) pset(x, y, zz, 2);
        }
      }
    }
    // Back vertical rear wall closure
    box(-19, 19, -12.5, -11.5, 0, 18.5, 5, 3, 2, 5);
    // Front deck lip below keys
    box(-19, 19, 10.5, 12.5, 0, 4.5, 4, 3, 2, 5);

    // Pitch / mod wheels on far left of keyboard deck
    box(-17.8, -15.6, 1.5, 9.5, 4.0, 5.5, 25, 25, 25);
    const mw = (t % 6 < 3) ? 0 : 0.6;
    box(-17.4, -16.0, 2.5 + mw, 7.5 + mw, 5.0, 7.2, 5, 4, 2);
    box(-14.8, -12.6, 1.5, 9.5, 4.0, 5.5, 25, 25, 25);
    box(-14.4, -13.0, 3.0, 7.2, 5.0, 7.0, 26, 3, 2);

    // Green waveform screen on upper sloped panel (x=-15.5..0.5, y=-9.5..-2.2)
    const phase = (t / N) * Math.PI * 2;
    for (let x = -16; x <= 1; x += 0.5) {
      for (let y = -10.2; y <= -1.6; y += 0.5) {
        const z = 8.4 + (-y / 12) * 10.3;
        const border = (x < -15 || x > 0 || y < -9.2 || y > -2.6);
        let c = border ? 25 : 9;
        if (!border && (Math.abs((x + 15) % 4) < 0.3 || Math.abs(y + 5.9) < 0.35)) c = 10;
        pset(x, y, z + 0.15, c);
      }
    }
    let prevY = -5.9;
    for (let x = -14.5; x <= -0.5; x += 0.5) {
      const i = x + 14.5;
      const wy = -5.9 + Math.sin(phase * 2 + i * 0.62) * 2.1 * (0.78 + 0.22 * Math.cos(phase + i * 0.25));
      const yA = Math.min(prevY, wy), yB = Math.max(prevY, wy);
      for (let yy = yA; yy <= yB; yy += 0.4) {
        const z = 8.6 + (-yy / 12) * 10.3;
        pset(x, yy, z, Math.abs(yy - wy) < 0.35 ? 12 : 11);
      }
      prevY = wy;
    }
    pset(-14, -8.7, 8.6 + (8.7 / 12) * 10.3, 24);

    // Mini status LED dots
    pset(2.8, -9.0, 8.6 + (9.0 / 12) * 10.3, (t % 18) < 9 ? 11 : 10);
    pset(2.8, -6.0, 8.6 + (6.0 / 12) * 10.3, (t % 12) < 6 ? 17 : 16);
    pset(2.8, -3.0, 8.6 + (3.0 / 12) * 10.3, 27);

    // 6 color-coded rotary knobs on upper-right sloped panel
    const knobs = [
      [6.5, -8.0, 16, 17, 28],
      [11.2, -8.0, 18, 19, 29],
      [15.8, -8.0, 20, 21, 30],
      [6.5, -3.5, 22, 23, 31],
      [11.2, -3.5, 16, 17, 28],
      [15.8, -3.5, 20, 21, 30],
    ];
    for (let i = 0; i < knobs.length; i++) {
      const [kx, ky, cMid, cHi, cDk] = knobs[i];
      const kz = 8.2 + (-ky / 12) * 10.3;
      cyl(kx, ky, kz, kz + 2.3, 1.5, cMid, cHi, cMid, cDk);
      const wx = (i === 0 && (t % 12) < 6) ? 0.5 : -0.3;
      pset(kx + wx, ky - 0.5, kz + 2.5, 24);
    }

    // Keyboard recessed bed
    box(-11.8, 18.2, 0.2, 10.5, 3.8, 4.4, 25, 25, 25);

    // 8 chunky white keys; left three press down sequentially (36-frame cycle)
    const activeKey = Math.floor(t / 12);
    const local = t % 12;
    const pressDepth = (local >= 1 && local <= 8) ? 1.5 : 0;

    for (let k = 0; k < 8; k++) {
      const x0 = -11.2 + k * 3.65;
      const x1 = x0 + 2.95;
      const isDown = k === activeKey && pressDepth > 0;
      const zTop = isDown ? 5.1 : 6.7;
      box(x0, x1, 0.6, 10.2, 3.9, zTop, isDown ? 15 : 13, isDown ? 2 : 14, isDown ? 2 : 15, isDown ? 14 : 24);
    }

    // 5 raised black sharp keys between white keys
    for (const bk of [0, 1, 3, 4, 5]) {
      const bx = -11.2 + bk * 3.65 + 2.3;
      box(bx, bx + 1.85, 0.5, 5.6, 6.4, 8.6, 26, 25, 25, 5);
    }

    // Crisp rim highlight dots on front cheek corners
    pset(-19.5, 11.5, 9.6, 24);
    pset(19.5, 11.5, 9.6, 24);

    flush();
    return canvas;
  };
})();
return synthesizer_iso;
},
function(){
const keytar_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#221424", // 1 outline
    "#8a162a", // 2 red deep
    "#ce2638", // 3 red mid
    "#f4484a", // 4 red bright
    "#ff928a", // 5 red specular
    "#1c1e2e", // 6 black neck deep
    "#363a52", // 7 black neck mid
    "#5e6686", // 8 black neck hi
    "#f8f6f0", // 9 white key
    "#ccd2e2", // 10 white key shade
    "#9098b2", // 11 white key pressed
    "#164eac", // 12 blue lamp dim
    "#42c0ff", // 13 blue lamp bright
    "#d0f6ff", // 14 blue lamp core
    "#d6deee", // 15 silver trim
    "#fffffa", // 16 pure white spark
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 44;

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

    const bob = Math.sin((t / N) * Math.PI * 2) * 1.1;

    // Keytar aligned in 2:1 isometric space with neck going up-left (-x), body sweeping down-right (+x)
    // u along length (-25..22), v across width (-8..8), w thickness (0..6) tilted slightly toward camera
    function putKT(u, v, w, c) {
      const k = 1.24;
      const x = u * 0.96 * k;
      const y = v * k;
      const z = (bob + w * 0.85 - v * 0.25 + (u < -8 ? 0.5 : 0) + 1.5) * k;
      pset(x, y, z, c);
    }

    // Black control neck: u from -26 to -7
    for (let u = -26; u <= -7; u += 0.45) {
      const hw = u < -21 ? 3.4 : u < -15 ? 4.2 : 4.8;
      for (let v = -hw; v <= hw; v += 0.45) {
        const edgeV = v >= hw - 0.5;
        const edgeU = u <= -24.5;
        let topC = edgeU ? 15 : v < -1.8 ? 8 : 7;
        putKT(u, v, 5.2, topC);
        if (edgeV) {
          for (let w = 0; w <= 5.2; w += 0.5) putKT(u, v, w, 6);
        }
        if (edgeU) {
          for (let w = 0; w <= 5.2; w += 0.5) putKT(u, v, w, 7);
        }
      }
      for (let w = 0; w <= 5.2; w += 0.5) {
        putKT(u, -hw, w, 7);
      }
    }

    // Neck pitch strip & slider
    for (let u = -21; u <= -15; u += 0.5) putKT(u, -0.5, 5.6, 15);
    for (let u = -19; u <= -11; u += 0.5) putKT(u, -2.5, 5.5, 6);
    putKT(-14.5, -2.5, 6.4, 15);
    putKT(-14.0, -2.5, 6.4, 15);
    putKT(-11.5, 2.0, 5.8, 15);
    putKT(-10.5, 2.0, 5.8, 15);

    // Blinking blue LED lamp on left control neck
    const blink = Math.sin((t / N) * Math.PI * 6);
    const lc = blink > 0.35 ? 14 : blink > -0.2 ? 13 : 12;
    for (let du = -1; du <= 0.5; du += 0.5) {
      for (let dv = -0.5; dv <= 0.5; dv += 0.5) {
        putKT(-22.5 + du, -0.5 + dv, 5.8, lc);
      }
    }
    if (blink > 0.35) {
      putKT(-23.5, -1.5, 6.0, 13);
      putKT(-21.0, -1.5, 6.0, 13);
      putKT(-23.5, 0.8, 6.0, 13);
      putKT(-21.0, 0.8, 6.0, 13);
    }

    // Red streamlined angular body: u from -8 to 23
    for (let u = -8; u <= 23; u += 0.5) {
      let topV = -7.8;
      let botV = 7.8;
      if (u > 11) {
        const k = (u - 11) / 12;
        topV = -7.8 + k * 2.4;
        botV = 7.8 + k * 4.5;
        if (u > 19) botV -= (u - 19) * 1.5;
      } else if (u < -3) {
        const k = (-3 - u) / 5;
        topV = -7.8 + k * 3.0;
        botV = 7.8 - k * 2.8;
      }
      if (u > 16) topV += (u - 16) * 0.45;

      for (let v = topV; v <= botV; v += 0.5) {
        const isStripe = Math.abs(v - (u * 0.28 - 5.5)) < 0.75 && u > 11 && u < 21;
        const isHi = v < topV + 1.5 && u > -1 && u < 14;
        let c = isStripe ? 15 : isHi ? 5 : v < -2 ? 4 : v > botV - 1.5 ? 2 : 3;
        if (v < topV + 0.8 && u > 2 && u < 10) c = 16;
        putKT(u, v, 6.0, c);
      }
      // Front-left thickness skirt (+v edge)
      for (let w = 0; w <= 6.0; w += 0.5) {
        putKT(u, botV, w, w > 4.5 ? 4 : w > 2 ? 3 : 2);
      }
      // Rear-right thickness (-v edge) visible on top curve
      if (u > 19) {
        for (let w = 0; w <= 6.0; w += 0.5) putKT(u, topV, w, 2);
      }
    }
    // Far-right end face (u = 23)
    for (let v = -2.2; v <= 6.3; v += 0.5) {
      for (let w = 0; w <= 6.0; w += 0.5) putKT(23, v, w, 2);
    }

    // Recessed keyboard well on lower half of body
    for (let u = -4.5; u <= 17.5; u += 0.5) {
      for (let v = -1.6; v <= 6.0; v += 0.5) {
        putKT(u, v, 6.2, 6);
      }
    }

    // 7 white keys waving sequentially down the body
    for (let k = 0; k < 7; k++) {
      const wave = Math.sin((t / N) * Math.PI * 2 - k * 0.85);
      const pressed = wave > 0.55;
      const u0 = -3.8 + k * 3.0;
      const topW = pressed ? 6.5 : 7.8;
      for (let u = u0; u <= u0 + 2.3; u += 0.5) {
        for (let v = -1.2; v <= 5.5; v += 0.5) {
          putKT(u, v, topW, pressed ? 11 : (v < 0.2 ? 16 : 9));
        }
        for (let w = 6.2; w <= topW; w += 0.5) {
          putKT(u, 5.5, w, pressed ? 6 : 10);
        }
      }
      for (let v = -1.2; v <= 5.5; v += 0.5) {
        for (let w = 6.2; w <= topW; w += 0.5) putKT(u0 + 2.3, v, w, 10);
      }
    }

    // 5 black sharp keys
    for (const bk of [0, 1, 3, 4, 5]) {
      const u0 = -1.8 + bk * 3.0;
      for (let u = u0; u <= u0 + 1.45; u += 0.5) {
        for (let v = -1.4; v <= 2.4; v += 0.5) {
          putKT(u, v, 9.2, v < -0.2 ? 8 : 7);
        }
        for (let w = 7.6; w <= 9.2; w += 0.5) putKT(u, 2.4, w, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return keytar_iso;
},
function(){
const electricbass_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#161224", // 1 outline
    "#18224e", // 2 navy deep
    "#263a7e", // 3 navy mid
    "#4262b6", // 4 navy bright
    "#86aef0", // 5 navy gloss hi
    "#e8ecf6", // 6 white pickguard
    "#bac4da", // 7 pickguard shade
    "#92623a", // 8 maple deep
    "#ce985e", // 9 maple mid
    "#f0c88e", // 10 maple hi
    "#342220", // 11 rosewood deep
    "#58382e", // 12 rosewood mid
    "#8a96b0", // 13 silver shade
    "#d6e0f2", // 14 silver chrome / string
    "#ffffff", // 15 pure specular
    "#1e2030", // 16 pickup black
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39, cy = 41;

  // Isometric plane tilted up-right like resting on an invisible angle in 3D space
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

  // Transform instrument local (u=along neck toward headstock, v=across face, w=thickness off body)
  function putB(u, v, w, c) {
    const k = 0.86;
    const x = (u * 0.25 + v * 0.92) * k;
    const y = (-u * 0.92 + v * 0.25) * k;
    const z = (u * 0.58 + w) * k;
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

    function inBody(u, v) {
      const lower = ((u + 18) * (u + 18)) / 120 + (v * v) / 155 <= 1;
      const upper = ((u + 10) * (u + 10)) / 62 + ((v + 1.2) * (v + 1.2)) / 78 <= 1;
      const topHorn = ((u + 3.5) * (u + 3.5)) / 34 + ((v + 7.8) * (v + 7.8)) / 10.5 <= 1;
      const botHorn = ((u + 5.5) * (u + 5.5)) / 22 + ((v - 7.4) * (v - 7.4)) / 9 <= 1;
      const cutTop = ((u + 1.0) * (u + 1.0)) / 15 + ((v + 4.4) * (v + 4.4)) / 6 <= 1;
      const cutBot = ((u + 1.8) * (u + 1.8)) / 13 + ((v - 4.2) * (v - 4.2)) / 5.6 <= 1;
      return (lower || upper || topHorn || botHorn) && !cutTop && !cutBot;
    }

    // Thick 3D navy double-cutaway offset body (w from 0 to 5.0)
    for (let u = -29; u <= -1; u += 0.5) {
      for (let v = -14; v <= 14; v += 0.5) {
        if (!inBody(u, v)) continue;
        // Side extrusion only where boundary or bottom-right edge
        const isEdge = !inBody(u - 0.6, v) || !inBody(u + 0.6, v) || !inBody(u, v - 0.6) || !inBody(u, v + 0.6);
        let cTop = 3;
        if (v < -5.0 && u > -22) cTop = 4;
        if (v < -7.5 && u > -20 && u < -9) cTop = 5;
        if (v > 7.5 || u < -25) cTop = 2;
        putB(u, v, 5.0, cTop);
        if (isEdge) {
          for (let w = 0; w <= 4.5; w += 0.5) {
            putB(u, v, w, v > 2 || u < -20 ? 2 : 3);
          }
        }
      }
    }

    // White teardrop pickguard with travelling sheen!
    const sheenPos = -22 + (t / N) * 26;
    for (let u = -20; u <= -5; u += 0.5) {
      for (let v = -4.5; v <= 8.5; v += 0.5) {
        const d1 = ((u + 14) * (u + 14)) / 40 + ((v - 2.2) * (v - 2.2)) / 30 <= 1;
        const d2 = ((u + 9.5) * (u + 9.5)) / 24 + ((v - 1.2) * (v - 1.2)) / 20 <= 1;
        if (d1 || d2) {
          let c = (v > 6 || u < -18.5) ? 7 : 6;
          if (Math.abs((u + v * 0.55) - sheenPos) < 2.2) c = 15;
          putB(u, v, 5.6, c);
        }
      }
    }

    // Split-coil pickup + poles
    for (let u = -15.5; u <= -11.5; u += 0.5) {
      for (let v = -3.4; v <= 3.4; v += 0.5) {
        putB(u, v, 6.2, 16);
        putB(u, v, 5.8, 16);
      }
    }
    for (const [pu, pv] of [[-14.5, -2.0], [-14.5, 0.4], [-12.5, -0.4], [-12.5, 2.0]]) {
      putB(pu, pv, 6.6, 14);
    }

    // Raised silver bridge block
    for (let u = -23.5; u <= -20; u += 0.5) {
      for (let v = -3.8; v <= 3.8; v += 0.5) {
        putB(u, v, 6.3, v > 1.5 ? 13 : 14);
        putB(u, v, 5.5, 13);
      }
    }
    for (let v = -2.4; v <= 2.4; v += 1.6) putB(-21.8, v, 6.8, 15);

    // 3 chrome control knobs (tall cylinders)
    for (const [ku, kv] of [[-17.5, 7.6], [-13.0, 8.5], [-20.8, 5.6]]) {
      for (let w = 5.4; w <= 7.2; w += 0.5) {
        for (let du = -1.4; du <= 1.4; du += 0.5) {
          for (let dv = -1.4; dv <= 1.4; dv += 0.5) {
            if (du * du + dv * dv <= 2.0) putB(ku + du, kv + dv, w, w > 6.6 ? (du < 0 && dv < 0 ? 15 : 14) : 13);
          }
        }
      }
    }

    // Long slender 3D maple neck + rosewood fretboard
    for (let u = -6; u <= 23; u += 0.5) {
      const hw = 3.5 - ((u + 6) / 29) * 0.6;
      const isFret = Math.abs((u + 6) % 3.6) < 0.3 && u > -5 && u < 22;
      for (let v = -hw - 0.7; v <= hw + 0.7; v += 0.5) {
        if (Math.abs(v) > hw) {
          for (let w = 2.6; w <= 5.4; w += 0.5) putB(u, v, w, v < 0 ? 10 : 8);
        } else {
          putB(u, v, 6.1, isFret ? 13 : v > 1.0 ? 11 : 12);
          putB(u, v, 5.5, 11);
        }
      }
    }
    for (const du of [0, 6.5, 13, 19]) putB(du, 0, 6.35, 6);

    // Maple headstock + 4 big clover silver tuning pegs
    for (let u = 23; u <= 32.5; u += 0.5) {
      const top = -2.8 - (u > 25 ? 1.5 : 0);
      const bot = 2.4 + (u > 27 ? (32.5 - u) * 0.25 : 0);
      for (let v = top; v <= bot; v += 0.5) {
        const edge = ((u - 30.5) * (u - 30.5)) / 12 + ((v - 0.2) * (v - 0.2)) / 22;
        if (u > 30 && edge > 1) continue;
        putB(u, v, 5.4, v < -1 ? 10 : v > 1.6 ? 8 : 9);
        if (v >= bot - 0.6 || v <= top + 0.6 || u >= 31) {
          for (let w = 2.8; w <= 5.4; w += 0.5) putB(u, v, w, 8);
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const pu = 24.8 + i * 2.1;
      for (let v = -6.8; v <= -3.0; v += 0.5) putB(pu, v, 4.4, 13);
      for (let du = -0.9; du <= 0.9; du += 0.45) {
        for (let dv = -0.9; dv <= 0.9; dv += 0.45) {
          if (du * du + dv * dv <= 1.0) putB(pu + du, -7.2 + dv, 4.8, du < 0 ? 15 : 14);
        }
      }
      putB(pu, -2.0, 5.9, 14);
    }

    // 4 elevated vibrating silver bass strings
    const activeStr = Math.floor(t / 6);
    const strPhase = t % 6;
    for (let s = 0; s < 4; s++) {
      const baseV = -2.2 + s * 1.47;
      const isAct = s === activeStr;
      const amp = isAct ? Math.sin(strPhase * 2.1) * 1.0 : 0;
      for (let u = -21.5; u <= 24.5; u += 0.4) {
        const env = (u > -20 && u < 23) ? Math.sin(((u + 20) / 43) * Math.PI) : 0;
        const sc = (isAct && strPhase < 3) ? 15 : (s % 2 === 0 ? 14 : 13);
        putB(u, baseV + amp * env, 7.6, sc);
      }
    }

    flush();
    return canvas;
  };
})();
return electricbass_iso;
},
function(){
const djdeck_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#1a1426", // 1 outline
    "#1a1c2c", // 2 chassis deep
    "#2e3248", // 3 chassis mid
    "#4c5272", // 4 chassis top hi
    "#767ea2", // 5 bevel sheen
    "#10121c", // 6 vinyl dark
    "#262a3e", // 7 vinyl groove
    "#4e5674", // 8 vinyl glint
    "#2494ec", // 9 cyan jog ring
    "#90e0ff", // 10 cyan bright
    "#e242a4", // 11 pink jog ring
    "#ffa4de", // 12 pink bright
    "#d6e0f0", // 13 silver fader
    "#8a96b2", // 14 silver shade
    "#5cea86", // 15 green VU
    "#ffe058", // 16 yellow VU
    "#ff5662", // 17 red VU
    "#fffffc", // 18 pure white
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

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        pset(x, y, z1, cEdge && (x <= x0 + 0.5 || y <= y0 + 0.5) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x, y1, z, z >= z1 - 0.5 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function drawPlatter(px, py, zBase, rRing, rBright, spinAng) {
    const R = 7.4;
    for (let dx = -R; dx <= R; dx += 0.4) {
      for (let dy = -R; dy <= R; dy += 0.4) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const rn = d / R;
        let c = 6;
        if (rn >= 0.82) c = (dx + dy < 0) ? rBright : rRing;
        else if (rn >= 0.71) c = 14;
        else if (rn >= 0.34) {
          c = (Math.round(rn * 12) & 1) === 0 ? 7 : 6;
          const a = Math.atan2(dy, dx);
          const diff1 = Math.atan2(Math.sin(a - spinAng), Math.cos(a - spinAng));
          const diff2 = Math.atan2(Math.sin(a - spinAng - Math.PI), Math.cos(a - spinAng - Math.PI));
          if (Math.abs(diff1) < 0.28 && rn < 0.67) c = 8;
          if (Math.abs(diff2) < 0.18 && rn < 0.67) c = rBright;
        } else {
          c = (dx + dy < 0) ? rBright : rRing;
        }
        pset(px + dx, py + dy, zBase + 1.8, c);
        if (rn >= 0.88) {
          for (let z = zBase; z <= zBase + 1.8; z += 0.5) {
            pset(px + dx, py + dy, z, dx + dy < 0 ? rBright : rRing);
          }
        }
      }
    }
    const mx = Math.cos(spinAng) * 4.5, my = Math.sin(spinAng) * 4.5;
    pset(px + mx, py + my, zBase + 2.2, 18);
    pset(px + mx + 0.4, py + my, zBase + 2.2, 18);
    pset(px, py, zBase + 2.8, 13);
    pset(px, py, zBase + 3.4, 18);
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

    // Wide isometric DJ console chassis (x=-22..22, y=-11..11, z=0..6.8)
    box(-22, 22, -11, 11, 0, 6.8, 4, 3, 2, 5);
    // Front edge dark trim & headphone jack + blue accent bar
    box(-18, -14, 11, 11.4, 2.0, 3.6, 6, 6, 6);
    pset(-16, 11.5, 3.0, 13);
    box(13, 17, 11, 11.4, 2.0, 3.6, 10, 9, 9);

    // Center dark mixer recessed strip
    box(-5.5, 5.5, -9.8, 9.8, 6.5, 7.1, 2, 2, 2, 3);
    box(-4.6, 4.6, -9.0, 9.0, 6.8, 7.3, 3, 2, 2, 4);

    // Spinning blue left platter (x=-13.5) and pink right platter (x=13.5)
    const spinL = (t / N) * Math.PI * 2;
    const spinR = -(t / N) * Math.PI * 2 + 1.2;
    drawPlatter(-13.5, -1.0, 6.8, 9, 10, spinL);
    drawPlatter(13.5, -1.0, 6.8, 11, 12, spinR);

    // Cue pads beneath each platter
    for (let p = 0; p < 3; p++) {
      const litL = (t % 12 === p * 4);
      const litR = (t % 12 === ((p + 1) % 3) * 4);
      box(-19.5 + p * 4.2, -16.8 + p * 4.2, 7.0, 9.3, 6.8, litL ? 7.5 : 7.9, litL ? 10 : 9, 9, 9);
      box(7.8 + p * 4.2, 10.5 + p * 4.2, 7.0, 9.3, 6.8, litR ? 7.5 : 7.9, litR ? 12 : 11, 11, 11);
    }

    // Center vertical channel fader tracks & sliding silver caps
    box(-3.6, -2.8, -6.8, 3.8, 7.2, 7.4, 6, 6, 6);
    box(2.8, 3.6, -6.8, 3.8, 7.2, 7.4, 6, 6, 6);
    const fL = -1.5 + Math.sin((t / N) * Math.PI * 2) * 3.0;
    const fR = -1.5 - Math.sin((t / N) * Math.PI * 2) * 3.0;
    box(-4.2, -2.2, fL - 1.0, fL + 1.0, 7.4, 9.1, 18, 13, 14);
    box(2.2, 4.2, fR - 1.0, fR + 1.0, 7.4, 9.1, 18, 13, 14);

    // Horizontal crossfader at front center
    box(-3.5, 3.5, 6.5, 7.3, 7.2, 7.4, 6, 6, 6);
    const cf = Math.sin((t / N) * Math.PI * 2) * 2.2;
    box(cf - 0.9, cf + 0.9, 5.7, 8.1, 7.4, 9.0, 18, 13, 14);

    // Alternating LED VU meter bars in center
    const lvL = 2 + Math.round(2.5 + 2.5 * Math.sin((t / N) * Math.PI * 4));
    const lvR = 2 + Math.round(2.5 + 2.5 * Math.sin((t / N) * Math.PI * 4 + Math.PI));
    for (let i = 0; i < 6; i++) {
      const ly = 3.2 - i * 1.75;
      const col = i >= 5 ? 17 : i >= 3 ? 16 : 15;
      box(-1.6, -0.3, ly, ly + 0.9, 7.2, 7.6, i < lvL ? col : 6, 6, 6);
      box(0.3, 1.6, ly, ly + 0.9, 7.2, 7.6, i < lvR ? col : 6, 6, 6);
    }

    // Specular rim specks
    pset(-21, -10.5, 7.0, 18);
    pset(-20, -10.5, 7.0, 18);
    pset(21, -10.5, 7.0, 18);

    flush();
    return canvas;
  };
})();
return djdeck_iso;
},
function(){
const drummachine_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#201624", // 1 outline
    "#626878", // 2 retro gray deep
    "#989eae", // 3 retro gray mid
    "#c6ccda", // 4 retro gray bright
    "#e8ecf6", // 5 retro gray hi
    "#2a2c3a", // 6 dark strip
    "#1a1a26", // 7 recess / shadow
    "#d63436", // 8 step red
    "#ff867c", // 9 step red lit
    "#ec7e24", // 10 step orange
    "#ffc26c", // 11 step orange lit
    "#eec630", // 12 step yellow
    "#fff292", // 13 step yellow lit
    "#e0e2e8", // 14 step white
    "#ffffff", // 15 pure white
    "#921e26", // 16 led dim
    "#ff3844", // 17 led bright
    "#ffc6c4", // 18 led core
    "#2c6056", // 19 mini lcd
    "#6eecb2", // 20 lcd text
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 42;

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

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        pset(x, y, z1, cEdge && (x <= x0 + 0.5 || y <= y0 + 0.5) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x, y1, z, z >= z1 - 0.5 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x1, y, z, cRight);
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

    const active = Math.floor(t / 2) % 16;

    // Sloped wedge retro gray drum machine body (x=-22..22, y=-11..11)
    for (let x = -22; x <= 22; x += 0.5) {
      for (let y = -11; y <= 11; y += 0.5) {
        const zTop = 5.5 + ((11 - y) / 22) * 5.8;
        let c = y <= -10 ? 5 : y >= 10 ? 3 : 4;
        if (x <= -21.2 || x >= 21.2) c = 3;
        pset(x, y, zTop, c);
      }
      // Front face (y=11)
      for (let z = 0; z <= 5.5; z += 0.5) pset(x, 11, z, z > 4.5 ? 4 : 3);
    }
    // Right shaded side wall (x=22)
    for (let y = -11; y <= 11; y += 0.5) {
      const zTop = 5.5 + ((11 - y) / 22) * 5.8;
      for (let z = 0; z <= zTop; z += 0.5) pset(22, y, z, 2);
    }
    // Back closure
    for (let x = -22; x <= 22; x += 0.5) {
      for (let z = 0; z <= 11.3; z += 0.5) pset(x, -11, z, 2);
    }

    function onDeck(x, y, h, c) {
      const z = 5.5 + ((11 - y) / 22) * 5.8 + h;
      pset(x, y, z, c);
    }

    // Dark recessed control strip (TR-808 style header band)
    for (let x = -19.5; x <= 19.5; x += 0.5) {
      for (let y = -9.0; y <= -0.5; y += 0.5) {
        onDeck(x, y, 0.25, y > -1.3 ? 7 : 6);
      }
    }
    // Retro accent stripes
    for (let x = -18; x <= -11.5; x += 0.5) {
      onDeck(x, -7.2, 0.45, 8); onDeck(x, -6.7, 0.45, 8);
      onDeck(x, -5.2, 0.45, 10); onDeck(x, -4.7, 0.45, 10);
      onDeck(x, -3.2, 0.45, 12); onDeck(x, -2.7, 0.45, 12);
    }
    // Tempo LCD readout
    for (let x = -9.5; x <= -2.0; x += 0.5) {
      for (let y = -7.6; y <= -3.4; y += 0.5) {
        onDeck(x, y, 0.45, 19);
      }
    }
    const barEnd = -8.5 + (active % 4 + 1) * 1.4;
    for (let x = -8.5; x <= barEnd; x += 0.5) {
      onDeck(x, -5.8, 0.65, 20);
      onDeck(x, -5.1, 0.65, 20);
    }

    // 2 rows of 6 chunky little voice knobs
    for (let i = 0; i < 6; i++) {
      const kx = 0.5 + i * 3.2;
      for (const [ky, cap] of [[-7.0, i % 3 === 0 ? 10 : 14], [-3.2, i % 2 === 0 ? 8 : 12]]) {
        for (let dx = -0.9; dx <= 0.9; dx += 0.45) {
          for (let dy = -0.9; dy <= 0.9; dy += 0.45) {
            if (dx * dx + dy * dy <= 1.0) {
              for (let h = 0.3; h <= 1.9; h += 0.5) onDeck(kx + dx, ky + dy, h, h > 1.4 ? (dy < 0 ? 5 : cap) : 7);
            }
          }
        }
      }
    }

    // Label band & 16 step buttons (4 red, 4 orange, 4 yellow, 4 white)
    for (let i = 0; i < 16; i++) {
      const group = (i / 4) | 0;
      const bx = -20.0 + i * 2.38 + group * 1.05;
      const isLit = i === active;
      let baseC = 8, hiC = 9;
      if (group === 1) { baseC = 10; hiC = 11; }
      else if (group === 2) { baseC = 12; hiC = 13; }
      else if (group === 3) { baseC = 14; hiC = 15; }

      // Red running dot LED right above each step button
      onDeck(bx + 0.85, 1.4, 0.7, isLit ? 18 : 16);
      if (isLit) {
        onDeck(bx + 0.35, 1.4, 0.7, 17);
        onDeck(bx + 1.35, 1.4, 0.7, 17);
        onDeck(bx + 0.85, 0.8, 0.7, 17);
      }

      // Tall raised 3D step key
      const hKey = isLit ? 0.9 : 1.7;
      for (let dx = 0; dx <= 1.7; dx += 0.5) {
        for (let dy = 2.6; dy <= 8.6; dy += 0.5) {
          onDeck(bx + dx, dy, hKey, isLit ? (dy < 4.5 ? 15 : hiC) : (dy < 3.6 ? 15 : baseC));
        }
        for (let h = 0.2; h <= hKey; h += 0.5) onDeck(bx + dx, 8.6, h, 7);
      }
      for (let dy = 2.6; dy <= 8.6; dy += 0.5) {
        for (let h = 0.2; h <= hKey; h += 0.5) onDeck(bx + 1.7, dy, h, 7);
      }
    }

    // Start/play beat lamp on front face
    box(-18, -14, 11, 11.5, 1.5, 3.6, active % 4 === 0 ? 18 : 8, active % 4 === 0 ? 17 : 8, 8);

    pset(-21, -10.5, 11.5, 15);
    pset(21, -10.5, 11.5, 15);

    flush();
    return canvas;
  };
})();
return drummachine_iso;
},
function(){
const theremin_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#201422", // 1 outline
    "#522a18", // 2 wood deep
    "#884a26", // 3 wood mid
    "#ba703a", // 4 wood warm
    "#e4a662", // 5 wood hi
    "#7e8aa6", // 6 silver shade
    "#c2d0e8", // 7 silver mid
    "#ffffff", // 8 pure specular
    "#282a3a", // 9 faceplate dark
    "#e2ba4a", // 10 brass dial
    "#ffe884", // 11 brass hi
    "#4cc6f8", // 12 cyan aura outer
    "#a4eaff", // 13 pale cyan bright
    "#e2faff", // 14 wave peak
    "#e03a48", // 15 red jewel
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
  const cx = 42, cy = 54;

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

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        pset(x, y, z1, cEdge && (x <= x0 + 0.5 || y <= y0 + 0.5) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x, y1, z, z >= z1 - 0.5 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x1, y, z, cRight);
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

    // Subtle concentric cyan rings expanding around the vertical pitch antenna
    const antX = 11.5, antY = -2.5;
    const tipSX = cx + (antX - antY);
    const tipSY = cy + (antX + antY) * 0.5 - 30;
    for (let w = 0; w < 2; w++) {
      const p = ((t / N) + w * 0.5) % 1;
      const rx = 4.0 + p * 12.0;
      const ry = 3.2 + p * 9.5;
      const c = p < 0.35 ? 14 : p < 0.72 ? 13 : 12;
      for (let s = 0; s < 56; s++) {
        if (p > 0.72 && (s & 1) === 0) continue;
        if (p > 0.48 && (s & 3) === 0) continue;
        const a = (s / 56) * Math.PI * 2;
        gset(tipSX + Math.cos(a) * rx, tipSY + Math.sin(a) * ry, c);
      }
    }

    // Stubby rubber feet under walnut cabinet
    box(-13, -9.5, 4.5, 7.5, 0, 2.5, 9, 9, 9);
    box(9.5, 13, 4.5, 7.5, 0, 2.5, 9, 9, 9);
    box(9.5, 13, -7.5, -4.5, 0, 2.5, 9, 9, 9);
    box(-13, -9.5, -7.5, -4.5, 0, 2.5, 9, 9, 9);

    // Classic walnut wooden cabinet (x=-15..15, y=-9..9, z=2.5..16)
    box(-15, 15, -9, 9, 2.5, 16, 4, 3, 2, 5);
    // Subtle wood plank groove lines on top & front
    for (let x = -14; x <= 14; x += 0.5) {
      if ((Math.round(x + 20) % 6) === 0) {
        pset(x, 0, 16.05, 3);
      }
      pset(x, 9.05, 15.2, 5);
    }

    // Recessed dark vintage faceplate on front-left (+y=9) face
    box(-12, 12, 8.8, 9.6, 5.0, 13.0, 2, 9, 9);

    // 3 brass rotary tuning knobs sticking out of front-left faceplate
    for (const kx of [-7.5, 0, 7.5]) {
      for (let dy = 9.5; dy <= 11.4; dy += 0.5) {
        for (let dx = -1.8; dx <= 1.8; dx += 0.45) {
          for (let dz = -1.8; dz <= 1.8; dz += 0.45) {
            if (dx * dx + dz * dz <= 3.2) {
              const c = dy > 10.9 ? (dx < 0 && dz > 0 ? 11 : dz < -0.5 ? 2 : 10) : (dz > 0.5 ? 11 : 2);
              pset(kx + dx, dy, 8.8 + dz, c);
            }
          }
        }
      }
      pset(kx - 0.5, 11.6, 9.3, 8);
    }

    // Tiny glowing red power jewel on front faceplate corner
    const jC = (t % 18) < 9 ? 15 : 2;
    pset(-10.5, 9.8, 11.2, jC);
    pset(-10.5, 9.8, 10.3, 15);

    // Left horizontal silver loop volume antenna exiting left side (-x=-15)
    box(-21, -15, -1.5, 1.5, 9.0, 11.5, 8, 7, 6);
    const lcx = -25.5, lcy = 0, lcz = 10.2;
    for (let s = 0; s < 64; s++) {
      const a = (s / 64) * Math.PI * 2;
      for (const rOff of [-0.6, 0.4]) {
        const px = lcx + Math.cos(a) * (6.2 + rOff);
        const py = lcy + Math.sin(a) * (4.6 + rOff * 0.7);
        const c = Math.sin(a) < 0 ? 8 : Math.sin(a) > 0.4 ? 6 : 7;
        pset(px, py, lcz + 0.5, c);
        pset(px, py, lcz - 0.5, 6);
      }
    }

    // Vertical right silver pitch antenna rod + mount collar + ball tip
    box(9.0, 14.0, -5.0, 0.0, 16.0, 18.8, 8, 7, 6, 8);
    for (let z = 18.5; z <= 42.5; z += 0.5) {
      for (let dx = -1.0; dx <= 1.0; dx += 0.4) {
        for (let dy = -1.0; dy <= 1.0; dy += 0.4) {
          if (dx * dx + dy * dy <= 1.1) {
            pset(antX + dx, antY + dy, z, dx < -0.2 ? 8 : dy > 0.3 ? 7 : 6);
          }
        }
      }
    }
    // Rounded ball tip at top of antenna
    for (let dx = -2.2; dx <= 2.2; dx += 0.45) {
      for (let dy = -2.2; dy <= 2.2; dy += 0.45) {
        for (let dz = -2.2; dz <= 2.2; dz += 0.45) {
          if (dx * dx + dy * dy + dz * dz <= 4.8) {
            pset(antX + dx, antY + dy, 43.2 + dz, dz > 0.8 && dx < 0 ? 8 : dz < -0.8 ? 6 : 7);
          }
        }
      }
    }

    pset(-14.5, -8.5, 16.2, 8);
    pset(-13.5, -8.5, 16.2, 8);

    flush();
    return canvas;
  };
})();
return theremin_iso;
},
function(){
const samplerpad_iso = (() => {
  const S = 80;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#181224", // 1 outline
    "#1c1e2c", // 2 case deep
    "#30344a", // 3 case mid
    "#525876", // 4 case top hi
    "#828cae", // 5 rim specular
    "#565c72", // 6 pad off deep
    "#7e869e", // 7 pad off top
    "#a4acc6", // 8 pad off hi
    "#e2449e", // 9 pink base
    "#ffa2e0", // 10 pink lit
    "#2cb0f0", // 11 cyan base
    "#a2eaff", // 12 cyan lit
    "#f4c830", // 13 yellow base
    "#fff490", // 14 yellow lit
    "#36ce76", // 15 green base
    "#a4ffc4", // 16 green lit
    "#ffffff", // 17 pure white core
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const patterns = [
    [1,0,0,2, 0,3,4,0, 0,4,3,0, 2,0,0,1],
    [0,1,2,0, 3,0,0,4, 4,0,0,3, 0,2,1,0],
    [1,0,3,0, 0,2,0,4, 4,0,2,0, 0,3,0,1],
    [0,0,2,2, 1,1,0,0, 0,0,4,4, 3,3,0,0],
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40, cy = 43;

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

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        if ((x <= x0 + 0.5 || x >= x1 - 0.5) && (y <= y0 + 0.5 || y >= y1 - 0.5)) continue;
        pset(x, y, z1, cEdge && (x <= x0 + 0.6 || y <= y0 + 0.6) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x, y1, z, z >= z1 - 0.5 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x1, y, z, cRight);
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

    const patIdx = Math.floor(t / 8) % patterns.length;
    const local = t % 8;
    const pat = patterns[patIdx];

    // Thick square isometric desktop sampler chassis (-16.5..16.5, -16.5..16.5, z=0..6.5)
    box(-16.5, 16.5, -16.5, 16.5, 0, 6.5, 4, 3, 2, 5);

    // Top mini dark toolbar strip
    box(-14.0, 14.0, -14.8, -11.4, 6.4, 7.0, 2, 2, 2, 3);
    box(-12.2, -9.8, -14.0, -12.2, 7.0, 7.6, (t % 8) < 4 ? 12 : 11, 11, 11);
    box(-8.5, -6.1, -14.0, -12.2, 7.0, 7.6, 10, 9, 9);
    box(-4.8, -2.4, -14.0, -12.2, 7.0, 7.6, 16, 15, 15);
    box(6.5, 12.2, -14.0, -12.2, 7.0, 7.6, 7, 6, 6);

    // 4x4 rounded silicone pads on isometric top plane!
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x0 = -14.2 + col * 7.25;
        const y0 = -9.6 + row * 6.4;
        const pw = 6.0, ph = 5.2;
        const state = pat[row * 4 + col];
        const pressed = state > 0 && local < 6;

        // Well shadow
        box(x0 - 0.2, x0 + pw + 0.2, y0 - 0.2, y0 + ph + 0.2, 6.4, 6.8, 2, 2, 2);

        let darkC = 6, midC = 7, hiC = 8;
        if (pressed) {
          if (state === 1) { darkC = 9; midC = 10; hiC = 17; }
          else if (state === 2) { darkC = 11; midC = 12; hiC = 17; }
          else if (state === 3) { darkC = 13; midC = 14; hiC = 17; }
          else if (state === 4) { darkC = 15; midC = 16; hiC = 17; }
        }
        const zTop = pressed ? 7.6 : 8.7;
        box(x0, x0 + pw, y0, y0 + ph, 6.6, zTop, midC, darkC, darkC, hiC);
        if (pressed && local < 3) {
          pset(x0 + pw * 0.5, y0 + ph * 0.5, zTop + 0.2, 17);
          pset(x0 + pw * 0.5 - 0.5, y0 + ph * 0.5, zTop + 0.2, 17);
        }
      }
    }

    // Crisp rim specular dots on back corner
    pset(-15, -15, 6.8, 17);
    pset(-14, -15, 6.8, 17);
    pset(15, -15, 6.8, 5);

    flush();
    return canvas;
  };
})();
return samplerpad_iso;
},
function(){
const grandpiano_iso = (() => {
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#161020", // 1 outline
    "#181828", // 2 piano black deep
    "#2c2e46", // 3 piano black mid
    "#4c5274", // 4 glossy reflection
    "#8690b6", // 5 sharp highlight
    "#a47424", // 6 gold harp deep
    "#e0b03c", // 7 gold harp mid
    "#fce076", // 8 gold string bright
    "#f8f6ee", // 9 white key
    "#ced4e4", // 10 white key shade
    "#929cb6", // 11 white key pressed
    "#12121c", // 12 black key
    "#b02e3e", // 13 crimson felt
    "#fffffa", // 14 specular glint
    "#e8bc4e", // 15 brass pedal / prop
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 53;

  function pset(x, y, z, c) {
    const k = 1.32;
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

  function box(x0, x1, y0, y1, z0, z1, cTop, cLeft, cRight, cEdge) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        pset(x, y, z1, cEdge && (x <= x0 + 0.5 || y <= y0 + 0.5) ? cEdge : cTop);
      }
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x, y1, z, z >= z1 - 0.5 && cEdge ? cEdge : cLeft);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        pset(x1, y, z, cRight);
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      pset(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k, c);
    }
  }

  // Grand piano footprint: straight spine along y=-12 (back-right), curved bentside along +y side
  // Keyboard along x=13 (no: let's put keyboard along y=9 facing front-left, straight spine at x=-15, curved tail reaching back y=-16!)
  // Wait: to keep open lid gleaming toward camera: hinge on y=-11 (back-right straight spine), keyboard along x=-14? No, hidden!
  // Let's put keyboard along y=10 (front-left facing viewer!), straight spine at x=-14 (back-left), hinge on x=-14 lifting UP so lid opens right toward (+x,+y)!
  function inGrand(x, y) {
    if (x < -14 || y > 10 || y < -17) return false;
    // Wide straight body near keyboard (y in -2..10, x in -14..13)
    if (y >= -2) return x <= 13;
    // Classic sweeping curved tail narrowing to rounded back tip around (-6, -17)
    const k = (-2 - y) / 15; // 0 at keyboard side, 1 at tail tip
    if (k > 1) return false;
    const xMax = 13 - Math.pow(k, 0.72) * 19;
    // Rounded tail end
    if (y < -13) {
      const dy = (y + 13) / 4;
      const dx = (x + 8.5) / 5.5;
      return dx * dx + dy * dy <= 1.0 && x >= -14;
    }
    return x <= xMax;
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

    // 3 turned legs + brass casters
    const legs = [[-12, 8], [10.5, 8], [-8, -12.5]];
    for (const [lx, ly] of legs) {
      box(lx - 1.5, lx + 1.5, ly - 1.5, ly + 1.5, 1.5, 12.5, 4, 3, 2);
      box(lx - 1.2, lx + 1.2, ly - 1.2, ly + 1.2, 0, 1.5, 15, 15, 6);
    }
    // Pedal lyre + 3 brass pedals
    box(-2.5, -1.7, 7.5, 8.3, 2.2, 12.2, 3, 3, 2);
    box(0.5, 1.3, 7.5, 8.3, 2.2, 12.2, 3, 3, 2);
    box(-3.2, 2.0, 6.8, 9.2, 1.6, 2.7, 15, 15, 6, 8);
    pset(-2.0, 9.2, 2.8, 8);
    pset(1.0, 9.2, 2.8, 8);

    // Solid glossy black curved piano rim (z=12..18.5)
    const sparkIdx = (t * 1.4) % 28;
    for (let x = -14; x <= 13; x += 0.5) {
      for (let y = -17; y <= 10; y += 0.5) {
        if (!inGrand(x, y)) continue;
        const rim = !inGrand(x - 1.3, y) || !inGrand(x + 1.3, y) || !inGrand(x, y - 1.3) || !inGrand(x, y + 1.3);
        const outer = !inGrand(x - 0.6, y) || !inGrand(x + 0.6, y) || !inGrand(x, y - 0.6) || !inGrand(x, y + 0.6);
        if (rim) {
          pset(x, y, 18.5, outer ? 5 : 4);
          if (outer) {
            for (let z = 12; z <= 18.5; z += 0.5) {
              pset(x, y, z, x > 4 ? 2 : 3);
            }
          }
        } else {
          // Interior golden harp soundboard & gleaming diagonal strings
          let c = 7;
          if (y < -10 || x > 8) c = 6;
          else if (x < -4 && y < 0) c = 8;
          if (((Math.round(x * 2 + y * 2)) % 3) === 0 && x > -11 && y < 6) c = 8;
          const dist = Math.abs((x + 12) - sparkIdx);
          if (dist < 1.8 && ((Math.round(x + y)) & 1) === 0) c = 14;
          pset(x, y, 16.5, c);
        }
      }
    }

    // Protruding keyboard tray on front-left (+y=9..15) + crimson felt strip
    box(-14.5, 13.5, 8.5, 15.2, 11.2, 14.5, 2, 3, 2, 5);
    box(-14.5, -13.0, 8.5, 15.2, 11.2, 16.2, 4, 3, 2, 5);
    box(12.0, 13.5, 8.5, 15.2, 11.2, 16.2, 4, 3, 2, 5);
    box(-13.0, 12.0, 9.2, 10.2, 14.5, 15.4, 13, 13, 13);

    // 10 crisp white keys with subtle wave pressing near center
    for (let k = 0; k < 10; k++) {
      const x0 = -12.6 + k * 2.45;
      const distCenter = Math.abs(k - 4.5);
      const wave = Math.sin((t / N) * Math.PI * 2 - k * 0.7);
      const pressed = distCenter < 3.2 && wave > 0.5;
      const zTop = pressed ? 14.8 : 15.8;
      box(x0, x0 + 1.9, 10.2, 14.7, 13.8, zTop, pressed ? 11 : 9, pressed ? 2 : 10, 10, pressed ? 10 : 14);
    }
    for (const bk of [0, 1, 3, 4, 5, 7, 8]) {
      const bx = -12.6 + bk * 2.45 + 1.5;
      box(bx, bx + 1.15, 10.1, 12.6, 15.6, 16.8, 12, 12, 12, 5);
    }

    // Brass prop stick holding open lid
    line3(9.5, 4.0, 16.5, 8.2, 3.8, 29.5, 15);
    line3(9.9, 4.0, 16.5, 8.6, 3.8, 29.5, 6);

    // Raised open glossy black grand lid hinged along back-left straight spine (x = -14)
    // Tilted upward at ~42 degrees so we see the gleaming lid AND the golden harp beneath it!
    const cosA = Math.cos(0.76), sinA = Math.sin(0.76);
    for (let x = -14; x <= 13; x += 0.5) {
      for (let y = -17; y <= 10; y += 0.5) {
        if (!inGrand(x, y)) continue;
        const dx = x - (-14);
        const lx = -14 + dx * cosA;
        const lz = 18.8 + dx * sinA;
        const outer = !inGrand(x - 0.6, y) || !inGrand(x + 0.6, y) || !inGrand(x, y - 0.6) || !inGrand(x, y + 0.6);
        let c = outer ? 5 : 3;
        if (!outer) {
          const refl = Math.abs((y + 2) - (x * 0.7));
          if (refl < 1.2) c = 5;
          else if (refl < 3.4) c = 4;
          else if (dx > 20) c = 2;
        }
        pset(lx, y, lz, c);
        pset(lx, y, lz + 0.8, outer ? 5 : (Math.abs(y - x * 0.6) < 2.2 ? 4 : 3));
      }
    }
    pset(-3, -6, 18.8 + 11 * sinA + 1.0, 14);
    pset(9.5, 8.5, 17.5, 14);

    flush();
    return canvas;
  };
})();
return grandpiano_iso;
},
function(){
const ukulele_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#24141a", // 1 outline
    "#8a4818", // 2 honey deep
    "#c67a2c", // 3 honey mid
    "#eeae4e", // 4 honey bright
    "#ffe08e", // 5 honey hi
    "#422418", // 6 soundhole / fretboard deep
    "#6c3e26", // 7 fretboard mid
    "#d8ba90", // 8 ivory rosette / saddle
    "#e0e4ee", // 9 string normal
    "#fffff6", // 10 white glint / light
    "#bac2d6", // 11 silver tuning pegs
    "#fff2b0", // 12 warm soundhole rim glow
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39, cy = 41;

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

  function putU(u, v, w, c) {
    const k = 0.86;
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

    function inBody(u, v) {
      const lower = ((u + 17.5) * (u + 17.5)) / 115 + (v * v) / 160 <= 1;
      const upper = ((u + 5.8) * (u + 5.8)) / 64 + (v * v) / 92 <= 1;
      return lower || upper;
    }

    // Thick warm honey figure-eight ukulele body (w=0..6.5)
    for (let u = -28; u <= 2.5; u += 0.5) {
      for (let v = -14; v <= 14; v += 0.5) {
        if (!inBody(u, v)) continue;
        const edge = !inBody(u - 0.6, v) || !inBody(u + 0.6, v) || !inBody(u, v - 0.6) || !inBody(u, v + 0.6);
        let c = 3;
        if (edge) c = v < -2 ? 4 : 2;
        else if (v < -6 && u > -21 && u < -11) c = 5;
        else if (v < -3) c = 4;
        else if (v > 6 || u < -24) c = 2;
        putU(u, v, 6.5, c);
        if (edge) {
          for (let w = 0; w <= 6.2; w += 0.5) putU(u, v, w, v > 1 || u < -18 ? 2 : 3);
        }
      }
    }
    putU(-16, -8.5, 6.8, 10);
    putU(-15, -8.5, 6.8, 10);

    // Raised wooden bridge + ivory saddle
    for (let u = -20.5; u <= -17.5; u += 0.5) {
      for (let v = -4.5; v <= 4.5; v += 0.5) {
        putU(u, v, 7.2, 6);
        putU(u, v, 6.8, 6);
      }
    }
    for (let v = -3.6; v <= 3.6; v += 0.5) putU(-19.0, v, 7.6, 8);

    // Soundhole with softly pulsing warm light rim
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);
    for (let du = -5.2; du <= 5.2; du += 0.45) {
      for (let dv = -5.2; dv <= 5.2; dv += 0.45) {
        const d = Math.hypot(du, dv);
        if (d <= 3.5) putU(-8.8 + du, dv, 6.7, 6);
        else if (d <= 4.8) {
          let rc = 8;
          if (pulse > 0.45 && (du < 0 || dv < 0)) rc = 12;
          if (pulse > 0.78 && du < -1 && dv < -1) rc = 10;
          putU(-8.8 + du, dv, 6.85, rc);
        }
      }
    }

    // Neck + fretboard + ivory frets
    for (let u = -2.5; u <= 22.5; u += 0.5) {
      const hw = 2.5 - ((u + 2.5) / 25) * 0.35;
      const isFret = Math.abs((u + 2) % 3.4) < 0.3 && u > -1 && u < 21.5;
      for (let v = -hw - 0.6; v <= hw + 0.6; v += 0.5) {
        if (Math.abs(v) > hw) {
          for (let w = 3.6; w <= 6.8; w += 0.5) putU(u, v, w, v < 0 ? 5 : 2);
        } else {
          putU(u, v, 7.3, isFret ? 8 : v > 0.8 ? 6 : 7);
        }
      }
    }

    // Rounded headstock + 4 tuning pegs (2 each side)
    for (let u = 22.5; u <= 30.5; u += 0.5) {
      const hw = u > 28.5 ? 2.2 : 3.1;
      for (let v = -hw; v <= hw; v += 0.5) {
        putU(u, v, 6.8, v < -1.3 ? 4 : v > 1.3 ? 2 : 3);
        if (Math.abs(v) >= hw - 0.6 || u >= 29.8) {
          for (let w = 4.0; w <= 6.8; w += 0.5) putU(u, v, w, 2);
        }
      }
    }
    for (const pu of [24.8, 28.0]) {
      for (const side of [-1, 1]) {
        putU(pu, side * 3.8, 5.6, 11);
        putU(pu, side * 4.8, 5.6, 11);
        putU(pu, side * 5.6, 5.8, 10);
      }
    }

    // 4 lightly vibrating nylon strings elevated above soundhole
    for (let s = 0; s < 4; s++) {
      const bv = -1.6 + s * 1.06;
      const amp = Math.sin((t / N) * Math.PI * 8 + s * 1.3) * 0.8;
      for (let u = -18.8; u <= 23; u += 0.4) {
        const env = (u > -18 && u < 21.5) ? Math.sin(((u + 18) / 39.5) * Math.PI) : 0;
        const sc = (Math.abs(amp) > 0.45 && u > -14 && u < -2) ? 10 : 9;
        putU(u, bv + amp * env, 8.6, sc);
      }
    }

    flush();
    return canvas;
  };
})();
return ukulele_iso;
},
function(){
const doublebass_iso = (() => {
  const S = 82;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    null,
    "#20121c", // 1 outline
    "#581c16", // 2 mahogany deep
    "#903420", // 3 mahogany mid
    "#c2562e", // 4 mahogany bright
    "#ee9456", // 5 varnish hi
    "#22181e", // 6 ebony
    "#48363e", // 7 ebony hi
    "#d6c298", // 8 maple bridge
    "#8a96ae", // 9 silver shade
    "#e2eaf8", // 10 silver / hair bright
    "#fffffc", // 11 pure white sheen
    "#a46c38", // 12 wooden bow
    "#e0ac66", // 13 bow hi
  ];
  const PAL = HEX.map(h => {
    if (!h) return 0;
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42, cy = 70;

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

    // Silver endpin spike standing straight up from z=0..10
    for (let z = 0; z <= 10.5; z += 0.5) {
      for (let dx = -0.8; dx <= 0.8; dx += 0.4) {
        for (let dy = -0.8; dy <= 0.8; dy += 0.4) {
          if (dx * dx + dy * dy <= 0.8) pset(dx, dy, z, dx + dy < 0 ? 10 : 9);
        }
      }
    }
    // Ebony collar at bottom
    for (let z = 9.5; z <= 11.5; z += 0.5) {
      for (let dx = -2; dx <= 2; dx += 0.5) {
        for (let dy = -2; dy <= 2; dy += 0.5) {
          if (dx * dx + dy * dy <= 4.0) pset(dx, dy, z, 6);
        }
      }
    }

    // Upright sculpted 3D double bass body facing front-left (+y front, x width, y depth)
    for (let z = 11; z <= 47; z += 0.5) {
      let halfW = 0;
      if (z < 27) {
        const u = (z - 19.5) / 9.5;
        halfW = 13.8 * Math.sqrt(Math.max(0, 1 - u * u));
      } else if (z < 33) {
        const w = Math.abs(z - 30) / 3.0;
        halfW = 7.4 + w * 2.5;
      } else {
        const u = (z - 39) / 8.8;
        halfW = 10.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.92));
      }
      const depth = 6.2;
      for (let x = -halfW; x <= halfW; x += 0.5) {
        const arch = Math.sqrt(Math.max(0, 1 - (x / Math.max(1, halfW)) ** 2)) * 1.4;
        const yFront = depth * 0.5 + arch;
        const yBack = -depth * 0.5;
        let cFront = 3;
        if (x > halfW - 2.6 || z < 13.5) cFront = 2;
        else if (x < -halfW + 3.8 && z > 15) cFront = 4;
        if (x < -halfW + 1.5 && z > 15 && z < 44) cFront = 5;
        if (x < -halfW + 2.2 && (Math.abs(z - 22) < 0.8 || Math.abs(z - 39) < 0.8)) cFront = 11;
        pset(x, yFront, z, cFront);
        if (z >= 45.5 || x >= halfW - 0.8 || x <= -halfW + 0.8) {
          for (let y = yBack; y <= yFront; y += 0.5) {
            pset(x, y, z, x >= halfW - 0.8 ? 2 : 3);
          }
        }
      }
    }

    // F-holes on curved mahogany belly
    for (const side of [-1, 1]) {
      for (let z = 19; z <= 31; z += 0.5) {
        const fx = side * (6.5 + (z > 25 ? side * 0.8 : 0));
        pset(fx, 4.9, z, 1);
      }
      pset(side * 7.5, 4.9, 31, 1);
      pset(side * 5.8, 4.9, 19, 1);
    }

    // Raised maple bridge
    for (let x = -3.8; x <= 3.8; x += 0.5) {
      for (let z = 23.5; z <= 25.8; z += 0.5) {
        for (let y = 4.2; y <= 6.8; y += 0.5) {
          pset(x, y, z, z > 25.2 ? 11 : 8);
        }
      }
    }

    // Ebony tailpiece + long raised fingerboard
    for (let z = 11.5; z <= 22.0; z += 0.5) {
      const hw = z > 17 ? 2.6 : 1.7;
      for (let x = -hw; x <= hw; x += 0.5) {
        pset(x, 5.2, z, x < 0 ? 7 : 6);
        pset(x, 4.6, z, 6);
      }
    }
    for (let z = 29; z <= 56; z += 0.5) {
      for (let x = -2.0; x <= 2.0; x += 0.5) {
        for (let y = 1.5; y <= 5.4; y += 0.5) {
          pset(x, y, z, x < -0.5 ? 7 : 6);
        }
      }
    }
    // Neck backing wood
    for (let z = 45; z <= 57; z += 0.5) {
      for (let x = -1.8; x <= 1.8; x += 0.5) {
        for (let y = -1.5; y <= 1.8; y += 0.5) pset(x, y, z, x > 0.5 ? 2 : 3);
      }
    }

    // Scroll & tuning pegs at top (z=57..63)
    for (let dx = -2.8; dx <= 2.8; dx += 0.45) {
      for (let dy = -2.4; dy <= 2.4; dy += 0.45) {
        for (let dz = -3.0; dz <= 3.0; dz += 0.45) {
          if (dx * dx + dy * dy + dz * dz <= 8.2) {
            pset(dx, dy + 0.5, 60.5 + dz, dx < 0 && dz > 0 ? 5 : dx > 1 ? 2 : 3);
          }
        }
      }
    }
    for (const pz of [57.5, 60.0]) {
      for (let x = -5.5; x <= -2.0; x += 0.5) pset(x, 0.5, pz, 10);
      for (let x = 2.0; x <= 5.5; x += 0.5) pset(x, 0.5, pz, 9);
    }

    // 4 vibrating silver strings
    const vib = Math.sin((t / N) * Math.PI * 12);
    for (let s = 0; s < 4; s++) {
      const sx0 = -1.5 + s * 1.0;
      const shift = (s < 2 ? 0.65 : -0.65) * vib;
      for (let z = 22.0; z <= 55.5; z += 0.5) {
        const active = z > 26 && z < 44;
        const sc = (z > 27 && z < 30) ? 11 : (s % 2 === 0 ? 10 : 9);
        pset(sx0 + (active ? shift : 0), 6.9, z, sc);
      }
    }

    // White horsehair bow gliding left-right across front of strings
    const bowSlide = Math.sin((t / N) * Math.PI * 2) * 7.5;
    for (let x = -16 + bowSlide; x <= 16 + bowSlide; x += 0.5) {
      const bz = 28.0 + (x / 32) * 2.5;
      // Hair ribbon
      pset(x, 7.6, bz, 11);
      pset(x, 7.6, bz + 0.8, 10);
      // Wooden stick
      pset(x, 7.8, bz + 2.8, 12);
      pset(x, 7.8, bz + 3.4, 13);
    }
    // Frog & tip
    for (let x = -16.5 + bowSlide; x <= -13.5 + bowSlide; x += 0.5) {
      for (let z = 26.8; z <= 29.8; z += 0.5) pset(x, 7.8, z, 6);
    }
    for (let z = 29.2; z <= 32.0; z += 0.5) pset(16 + bowSlide, 7.8, z, 10);

    flush();
    return canvas;
  };
})();
return doublebass_iso;
}
]);
