window.pixelBatch("2291-mono",[
function(){
const bossmark_mono = (() => {
  // ボスマーク　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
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

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function addOutline(src, dst) {
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const idx = row + x;
        if (src[idx]) continue;
        if (src[idx - 1] || src[idx + 1] || src[idx - S] || src[idx + S] ||
            src[idx - 2] || src[idx + 2] || src[idx - S * 2] || src[idx + S * 2] ||
            src[idx - S - 1] || src[idx - S + 1] || src[idx + S - 1] || src[idx + S + 1]) {
          dst[idx] = 2;
        }
      }
    }
  }

  function drawHorn(side, cx, cy) {
    mask.fill(0);
    for (let i = 0; i <= 64; i++) {
      const u = i / 64;
      const hx = cx + side * (22.0 + u * 24.0 - Math.pow(u, 2.2) * 8.8);
      const hy = cy - 20.5 - u * 33.5 - Math.pow(u, 1.5) * 9.0;
      const hw = 10.6 * Math.pow(1 - u, 0.78);
      const ri = Math.ceil(hw);
      const ridge = (i % 7 === 0) ? 1 : 0;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > hw) continue;
          const ix = Math.round(hx + dx), iy = Math.round(hy + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          mask[idx] = 1;
          let dens = 4.6;
          if (ridge) dens = 11.2; // engraved horn growth ribs
          else if (dx * side > hw * 0.25 || dy > hw * 0.3) dens = 10.8;
          else if (dx * side < -hw * 0.25 && dy < 0.5) dens = 0.8;
          buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }
    addOutline(mask, buf);
  }

  const flameOffsets = [-41, -25, -9, 9, 25, 41];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const cx = 77.5;
    const cy = 85.0;

    // 1. Dark flickering aura flames rising behind oni mask
    mask.fill(0);
    for (let i = 0; i < flameOffsets.length; i++) {
      const fx = cx + flameOffsets[i];
      const h = 55 + (i === 2 || i === 3 ? 14 : 0) + Math.sin(phase * 3 + i * 1.4) * 10.0;
      const bw = 14.2;
      for (let j = 0; j <= h; j++) {
        const v = j / h;
        const y = Math.round(cy + 14 - j);
        if (y < 10 || y >= S - 10) continue;
        const sway = Math.sin(v * 4.0 - phase * 2 + i) * 5.0;
        const hw = bw * Math.pow(1 - v, 0.7);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const ix = Math.round(fx + sway + dx);
          if (ix < 8 || ix >= S - 8) continue;
          const d = Math.abs(dx) / Math.max(0.8, hw);
          const idx = y * S + ix;
          mask[idx] = 1;
          const dens = (d < 0.4 && v < 0.65) ? 6.2 : (d < 0.75 ? 10.5 : 13.6);
          buf[idx] = bayer[y & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }
    addOutline(mask, buf);

    // 2. Twin fierce curved horns
    drawHorn(-1, cx, cy);
    drawHorn(1, cx, cy);

    // 3. Sculpted menacing oni mask plate
    mask.fill(0);
    for (let dy = -37; dy <= 37; dy++) {
      const u = (dy + 37) / 74;
      const hw = u < 0.45
        ? 33.4 + Math.sin((u / 0.45) * Math.PI * 0.5) * 7.0
        : 40.4 * (1 - Math.pow((u - 0.45) / 0.55, 1.35) * 0.55);
      const py = Math.round(cy + dy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = Math.round(cx + dx);
        const nx = dx / Math.max(1, hw);
        const idx = py * S + px;
        mask[idx] = 1;
        let dens = 8.4 + Math.max(0, dy / 14);
        if (Math.abs(nx) < 0.25 && dy < -3) dens = 4.6; // center forehead crest ridge
        else if (dy < -18) dens = 5.4 + (dy + 37) * 0.14; // softly feathered upper brow bevel
        else if (Math.abs(nx) > 0.76 || dy > 25) dens = 13.0;
        else if (nx < -0.2 && dy < 9) dens = 5.8;
        if (dy > 11 && dy < 30 && Math.abs(dx) < 23) dens = 12.6; // jaw shadow
        buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
    addOutline(mask, buf);

    // Slanted dark angry brows carving over eyes
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 17; k++) {
        const bx = Math.round(cx + side * (7 + k));
        const by = Math.round(cy - 7 - k * 0.55);
        for (let oy = -2; oy <= 2; oy++) buf[(by + oy) * S + bx] = 2;
      }
    }

    // 4. Fierce glowing eyes flashing twice per cycle
    const eyeFlash = (t >= 6 && t < 13) || (t >= 18 && t < 25);
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 14; k++) {
        const ex = Math.round(cx + side * (8.0 + k));
        const ey = Math.round(cy - 1.2 - k * 0.52);
        buf[ey * S + ex] = 1;
        buf[(ey + 1) * S + ex] = 1;
        buf[(ey + 2) * S + ex] = eyeFlash ? 1 : (bayer[(ey + 2) & 3][ex & 3] < 4.5 ? 2 : 1);
        if (k >= 2 && k <= 10) {
          buf[(ey + 3) * S + ex] = 1;
          buf[(ey + 4) * S + ex] = eyeFlash ? 1 : 2;
        }
        buf[(ey - 1) * S + ex] = 2;
      }
      if (eyeFlash) {
        const gx = Math.round(cx + side * 15.0);
        const gy = Math.round(cy - 3.5);
        for (let s = -10; s <= 10; s++) {
          buf[gy * S + gx + s] = 1;
          if (Math.abs(s) <= 4) {
            buf[(gy - 1) * S + gx + s] = 1;
            buf[(gy + 1) * S + gx + s] = 1;
          }
        }
      }
    }

    // Grimacing dark mouth & 4 razor white fangs
    for (let dx = -19; dx <= 19; dx++) {
      const mx = Math.round(cx + dx);
      for (let dy = 20; dy <= 25; dy++) {
        if (dy === 20 && Math.abs(dx) < 7) continue;
        buf[(Math.round(cy) + dy) * S + mx] = 2;
      }
    }
    const fangs = [
      { ox: -11, y0: 17, y1: 23, up: true },
      { ox: 11,  y0: 17, y1: 23, up: true },
      { ox: -4,  y0: 21, y1: 26, up: false },
      { ox: 4,   y0: 21, y1: 26, up: false },
    ];
    for (const f of fangs) {
      for (let y = f.y0; y <= f.y1; y++) {
        const u = f.up ? (y - f.y0) / (f.y1 - f.y0) : (f.y1 - y) / (f.y1 - f.y0);
        const hw = Math.round(u * 2.4);
        for (let dx = -hw; dx <= hw; dx++) {
          buf[(Math.round(cy) + y) * S + Math.round(cx + f.ox + dx)] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bossmark_mono;
},
function(){
const minimapplayer_mono = (() => {
  // ミニマップ現在地　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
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

  const buf = new Uint8Array(S * S);
  const arrowMask = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);
    arrowMask.fill(0);

    const cx = 77.5;
    const cy = 79.5;

    // 1. Expanding outer radar ripple ring
    const ru = (t / N) % 1;
    const rRip = 45.0 + ru * 18.0;
    const rThick = ru > 0.72 ? 2.4 : 4.0;
    const steps = 220;
    for (let i = 0; i < steps; i++) {
      if (ru > 0.78 && i % 2 === 0) continue;
      const a = (i / steps) * TAU;
      const px = cx + Math.cos(a) * rRip;
      const py = cy + Math.sin(a) * rRip;
      const ri = Math.ceil(rThick + 2.0);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rThick + 1.8) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > rThick) {
            if (buf[idx] === 0) buf[idx] = 2;
          } else {
            buf[idx] = ru < 0.45 ? 1 : (bayer[iy & 3][ix & 3] < (ru < 0.72 ? 4.5 : 8.8) ? 2 : 1);
          }
        }
      }
    }

    // 2. Sculpted round 3D pedestal disc
    const R = 41.5;
    for (let dy = -R - 3; dy <= R + 9; dy++) {
      const py = Math.round(cy + dy);
      for (let dx = -R - 3; dx <= R + 3; dx++) {
        const px = Math.round(cx + dx);
        const dBot = Math.hypot(dx, dy - 6.0);
        const dTop = Math.hypot(dx, dy);
        if (dBot > R + 2.5 && dTop > R + 2.5) continue;
        const idx = py * S + px;
        if (dBot > R && dTop > R) { buf[idx] = 2; continue; }
        if (dTop > R && dBot <= R) {
          buf[idx] = bayer[py & 3][px & 3] < 12.2 ? 2 : 1; // lower 3D lip shadow
        } else {
          const lit = -(dx * 0.5 + dy * 0.65) / R;
          let dens = 7.4;
          if (dTop > R - 6.2) dens = lit > 0.15 ? 2.5 : 11.4;
          else if (lit > 0.25) dens = 3.8;
          else if (lit < -0.3) dens = 11.2;
          buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }

    // 3. White right-pointing navigation chevron arrow
    const pulse = Math.max(0, Math.sin(phase));
    const ax = cx + Math.round(pulse * 5.0) - 2;
    const pts = [
      [ax - 18.5, cy - 23.0],
      [ax + 27.5, cy],
      [ax - 18.5, cy + 23.0],
      [ax - 8.0,  cy],
    ];
    for (let y = 46; y <= 114; y++) {
      const row = y * S;
      for (let x = 44; x <= 122; x++) {
        if (insidePoly(x, y, pts)) arrowMask[row + x] = 1;
      }
    }
    for (let y = 44; y <= 116; y++) {
      const row = y * S;
      for (let x = 42; x <= 124; x++) {
        const idx = row + x;
        if (arrowMask[idx]) {
          buf[idx] = y > cy + 4.5 ? (bayer[y & 3][x & 3] < 4.5 ? 2 : 1) : (y > cy ? (bayer[y & 3][x & 3] < 1.5 ? 2 : 1) : 1);
        } else if (
          arrowMask[idx - 1] || arrowMask[idx + 1] || arrowMask[idx - S] || arrowMask[idx + S] ||
          arrowMask[idx - 2] || arrowMask[idx + 2] || arrowMask[idx - S * 2] || arrowMask[idx + S * 2]
        ) {
          buf[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapplayer_mono;
},
function(){
const minimapchest_mono = (() => {
  // ミニマップ宝箱印　12fps・42コマ
  const S = 156;
  const N = 42;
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

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.34) % 1;
    solid.fill(0);
    buf.fill(0);

    let hop = 0, crack = 0;
    if (u >= 0.16 && u < 0.68) {
      const p = (u - 0.16) / 0.52;
      hop = Math.sin(p * Math.PI) * 11.5;
      crack = Math.sin(p * Math.PI) * 11.5;
    }

    const cx = 77.5;
    const baseY = Math.round(122 - hop);
    const xL = 30, xR = 125;
    const boxTop = baseY - 44;
    const boxBot = baseY;

    // 1. Lower box body with planks & gold vertical straps
    for (let y = boxTop; y <= boxBot; y++) {
      const row = y * S;
      for (let x = xL; x <= xR; x++) {
        const idx = row + x;
        solid[idx] = 1;
        const isGoldBand = x <= xL + 10 || x >= xR - 10 || y >= boxBot - 7;
        if (isGoldBand) {
          const dens = (x < cx - 18 || y < boxTop + 7) ? 1.5 : (x > xR - 10 || y > boxBot - 4 ? 9.5 : 4.6);
          buf[idx] = (x === xL + 10 || x === xR - 10 || y === boxBot - 7) ? 2 : (bayer[y & 3][x & 3] < dens ? 2 : 1);
        } else {
          const plankEdge = (y - boxTop) % 14 === 0 || (y - boxTop) % 14 === 1;
          const woodGrain = ((x + Math.floor(y / 3) * 5) % 19 === 0) ? 1.6 : 0;
          const dens = plankEdge ? 14.5 : ((x < cx + 9 ? 8.2 : 11.2) + woodGrain);
          buf[idx] = (y === boxTop + 2 && x < xR - 11) ? 1 : (bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }

    // 2. Peeking warm golden light spilling out of lid gap
    if (crack > 1.4) {
      const cH = Math.round(crack);
      for (let y = boxTop - cH; y < boxTop; y++) {
        const row = y * S;
        for (let x = xL + 7; x <= xR - 7; x++) {
          const idx = row + x;
          solid[idx] = 1;
          const dC = Math.abs(x - cx) / 41;
          buf[idx] = dC < 0.56 ? 1 : (bayer[y & 3][x & 3] < (dC - 0.5) * 14 ? 2 : 1);
        }
      }
    }

    // 3. Arched red-and-gold domed lid
    const lidBot = boxTop - Math.round(crack);
    const lidH = 32;
    for (let j = 0; j <= lidH; j++) {
      const y = lidBot - j;
      const v = j / lidH;
      const inset = Math.round(Math.pow(v, 2.2) * 11.5);
      const lx0 = xL + inset - (j < 5 ? 2 : 0);
      const lx1 = xR - inset + (j < 5 ? 2 : 0);
      const row = y * S;
      for (let x = lx0; x <= lx1; x++) {
        const idx = row + x;
        solid[idx] = 1;
        const isGoldBand = x <= lx0 + 10 || x >= lx1 - 10 || j <= 5;
        if (isGoldBand) {
          const dens = (j >= lidH - 6 || (x < cx - 18 && j > 3)) ? 1.4 : (x > lx1 - 10 || j === 0 ? 9.5 : 4.8);
          buf[idx] = (x === lx0 + 10 || x === lx1 - 10 || j === 5) ? 2 : (bayer[y & 3][x & 3] < dens ? 2 : 1);
        } else {
          const dens = j === 16 ? 14.5 : (v > 0.62 ? 5.6 : (v < 0.25 ? 11.6 : 8.4));
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 4. Chunky front gold clasp & dark keyhole
    const kcy = boxTop + 5;
    for (let dy = -12; dy <= 12; dy++) {
      const py = kcy + dy;
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) === 12 && Math.abs(dy) === 12) continue;
        const px = Math.round(cx + dx);
        const idx = py * S + px;
        if (Math.abs(dx) >= 10 || Math.abs(dy) >= 10) {
          buf[idx] = 2;
        } else {
          const dens = (dy <= -5 || dx <= -5) ? 1.2 : (dy >= 5 || dx >= 5 ? 9.5 : 4.6);
          buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
    // Crisp dark keyhole slot
    for (let dy = -4; dy <= 6; dy++) {
      const hw = dy < 1 ? (Math.abs(dy + 2) <= 2 ? 3 : 2) : 1.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) <= hw) buf[(kcy + dy) * S + Math.round(cx + dx)] = 2;
      }
    }

    // Crisp outer 2.6px black outline
    for (let y = 12; y < S - 10; y++) {
      const row = y * S;
      for (let x = 20; x < S - 20; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // Twinkling sparkle cross on lid when cracked open
    if (crack > 6.0) {
      const sx = 54, sy = lidBot - lidH - 3;
      for (let i = -7; i <= 7; i++) {
        buf[sy * S + sx + i] = 1;
        buf[(sy + i) * S + sx] = 1;
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) buf[(sy + dy) * S + sx + dx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapchest_mono;
},
function(){
const minimapquest_mono = (() => {
  // クエスト目標印　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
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

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    buf.fill(0);

    const bounce = Math.sin(phase * 2) * 7.4;
    const cx = 77.5;
    const dy0 = Math.round(bounce);

    // 1. Chunky 3D sculpted exclamation bar
    const topY = 28 + dy0;
    const botY = 94 + dy0;
    for (let y = topY; y <= botY; y++) {
      const u = (y - topY) / (botY - topY);
      let hw;
      if (u < 0.16) hw = 20.6 * Math.sqrt(Math.max(0, 1 - Math.pow((0.16 - u) / 0.16, 2)));
      else if (u < 0.88) hw = 20.6 - ((u - 0.16) / 0.72) * 10.0;
      else hw = 10.6 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2)));
      if (hw < 0.8) continue;
      const row = y * S;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const idx = row + x;
        solid[idx] = 1;
        const nx = (x - cx) / Math.max(1, hw);
        if (nx > -0.68 && nx < -0.28 && u > 0.12 && u < 0.62) {
          buf[idx] = 1; // crisp glossy highlight bar
        } else {
          let dens = 4.2;
          if (nx > 0.36 || u > 0.90) dens = 10.8;
          else if (nx > 0.08) dens = 6.8;
          else if (nx < -0.35 && u < 0.72) dens = 1.4;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Chunky spherical bottom dot
    const dotY = 117 + dy0;
    const dR = 12.4;
    const ri = Math.ceil(dR);
    for (let dy = -ri; dy <= ri; dy++) {
      const py = dotY + dy;
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > dR) continue;
        const px = Math.round(cx + dx);
        const idx = py * S + px;
        solid[idx] = 1;
        if (Math.hypot(dx + 4.0, dy + 4.0) < 4.0) buf[idx] = 1;
        else {
          const lit = -(dx * 0.5 + dy * 0.65) / dR;
          const dens = lit < -0.32 ? 10.8 : (lit < 0.05 ? 6.6 : (lit > 0.3 ? 1.5 : 4.0));
          buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }

    // Crisp 2.6px outer black outline
    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      for (let x = 40; x < S - 40; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // 3. White star gleaming near top apex
    const flash = Math.pow(Math.max(0, Math.sin(phase - 0.4)), 4);
    if (flash > 0.25) {
      const gx = 64, gy = topY + 5;
      const arm = Math.round(3 + flash * 8.0);
      for (let i = -arm; i <= arm; i++) {
        for (let o = -1; o <= 1; o++) {
          if (Math.abs(i) < arm * 0.55 || o === 0) {
            buf[(gy + o) * S + gx + i] = 1;
            buf[(gy + i) * S + gx + o] = 1;
          }
        }
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) buf[(gy + dy) * S + gx + dx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapquest_mono;
},
function(){
const minimapshop_mono = (() => {
  // ミニマップ商店印　12fps・42コマ
  const S = 156;
  const N = 42;
  const TAU = Math.PI * 2;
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

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    buf.fill(0);

    const hop = Math.max(0, Math.sin(phase));
    const sx = 1.0 + 0.06 * Math.sin(phase * 2);
    const sy = 1.0 - 0.05 * Math.sin(phase * 2);
    const cx = 77.5;
    const cy = 87.5 - hop * 5.8;

    // 1. Flared ruffled pouch top
    for (let dy = -28; dy <= 0; dy++) {
      const u = (dy + 28) / 28;
      const hw = (26.5 - u * 11.5) * sx;
      const y = Math.round(cy - 36.5 + dy * sy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (dy < -23 && Math.sin(dx * 0.39) > 0.35) continue;
        const px = Math.round(cx + dx);
        const idx = y * S + px;
        solid[idx] = 1;
        const nx = dx / Math.max(1, hw);
        const pleat = Math.sin(dx * 0.50);
        let dens = pleat > 0.2 ? 4.4 : (pleat < -0.35 ? 11.2 : 7.6);
        if (nx < -0.3 && pleat > 0) dens = 1.6;
        if (nx > 0.45) dens = 11.8;
        buf[idx] = bayer[y & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 2. Plump green pouch body
    for (let dy = -39; dy <= 44; dy++) {
      const ny = dy / (42.5 * sy);
      if (Math.abs(ny) > 1.0) continue;
      const pear = 1.0 + 0.16 * ny;
      const hw = 44.0 * sx * Math.sqrt(Math.max(0, 1 - ny * ny)) * pear;
      const y = Math.round(cy + dy);
      const row = y * S;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = Math.round(cx + dx);
        const idx = row + px;
        solid[idx] = 1;
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.52 + ny * 0.65);
        let dens = 7.4;
        if (lit > 0.35) dens = 1.8;
        else if (lit > 0.05) dens = 4.6;
        else if (lit < -0.35 || ny > 0.72) dens = 11.8;
        if (ny < -0.55 && (Math.abs(dx) === 7 || Math.abs(dx) === 16 || Math.abs(dx) === 8 || Math.abs(dx) === 17)) dens = 14.5;
        buf[idx] = bayer[y & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 3. Drawstring tie cord around neck
    const neckY = Math.round(cy - 36.5 * sy);
    for (let dy = 0; dy <= 6; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const px = Math.round(cx + dx), py = neckY + dy;
        solid[py * S + px] = 1;
        buf[py * S + px] = dy >= 4 ? 2 : (bayer[py & 3][px & 3] < (dx < 4 ? 5.2 : 10.6) ? 2 : 1);
      }
    }
    // Dangling knotted cord tail on right
    for (let s = 0; s <= 12; s++) {
      const kx = Math.round(cx + 19 + s * 0.55);
      const ky = neckY + 3 + Math.round(s * 0.7);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.2) {
            solid[(ky + oy) * S + kx + ox] = 1;
            buf[(ky + oy) * S + kx + ox] = bayer[(ky + oy) & 3][(kx + ox) & 3] < 9.5 ? 2 : 1;
          }
        }
      }
    }

    // Crisp outer 2.6px black outline around bag
    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      for (let x = 18; x < S - 18; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // 4. Sculpted gold coin emblem with diamond crest & diagonal sliding white sheen
    const coinY = cy + 6.0;
    const cR = 21.6;
    const sheenPos = t < 24 ? -41 + (t / 24) * 82 : -999;

    for (let dy = -25; dy <= 25; dy++) {
      const py = Math.round(coinY + dy);
      for (let dx = -25; dx <= 25; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cR + 2.4) continue;
        const px = Math.round(cx + dx);
        const idx = py * S + px;
        if (d > cR) { buf[idx] = 2; continue; }
        if (Math.abs((dx + dy * 0.7) - sheenPos) < 4.2) {
          buf[idx] = 1; // sliding diagonal gloss highlight
          continue;
        }
        const lit = -(dx * 0.5 + dy * 0.65) / cR;
        if (d > cR - 4.8) {
          buf[idx] = bayer[py & 3][px & 3] < (lit > 0.15 ? 1.5 : 8.5) ? 2 : 1;
        } else if (d > cR - 7.0) {
          buf[idx] = lit > 0.25 ? 2 : 1;
        } else {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md <= 7.4 && md > 4.2) buf[idx] = 2;
          else if (md <= 4.2) buf[idx] = 1;
          else buf[idx] = bayer[py & 3][px & 3] < (lit > 0.2 ? 1.8 : 4.8) ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapshop_mono;
},
function(){
const minimapboss_mono = (() => {
  // ミニマップ強敵印　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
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

  const buf = new Uint8Array(S * S);
  const skullMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);
    skullMask.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const pulse = 0.5 + 0.5 * Math.cos(phase * 2);
    const R = 52.8 + pulse * 5.0;
    const eyesLit = Math.sin(phase * 2) > 0.05;

    // 1. Pulsing red warning outer circle ring
    for (let y = 14; y <= S - 15; y++) {
      const row = y * S;
      for (let x = 14; x <= S - 15; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 2.6) continue;
        const idx = row + x;
        if (d > R) { buf[idx] = 2; continue; }
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        if (d > R - 11.0) {
          let dens;
          if (pulse > 0.55) dens = lit > -0.15 ? 2.5 : 6.8;
          else dens = lit > 0.25 ? 2.8 : (lit < -0.35 ? 11.8 : 7.8);
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (d > R - 13.8) {
          buf[idx] = 2;
        } else {
          const dens = (eyesLit && d < R * 0.65) ? 12.2 : 14.2;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Curved white horns jutting from sides of skull
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 34; i++) {
        const u = i / 34;
        const hx = cx + side * (19.5 + u * 15.0 - u * u * 4.6);
        const hy = cy - 9.2 - u * 21.8;
        const hw = 6.4 * (1 - u * 0.78);
        const ri = Math.ceil(hw);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) > hw) continue;
            const ix = Math.round(hx + dx), iy = Math.round(hy + dy);
            skullMask[iy * S + ix] = 1;
            buf[iy * S + ix] = dx * side > 0 ? (bayer[iy & 3][ix & 3] < 4.5 ? 2 : 1) : 1;
          }
        }
      }
    }

    // 3. White skull cranium
    for (let dy = -25; dy <= 12; dy++) {
      const py = Math.round(cy + dy);
      for (let dx = -23; dx <= 23; dx++) {
        const d = Math.hypot(dx / 22.5, (dy + 5.8) / 20.2);
        if (d > 1.0) continue;
        const px = Math.round(cx + dx);
        skullMask[py * S + px] = 1;
        if (dy < -9 && dx < 7) buf[py * S + px] = 1;
        else if (dx > 9 || dy > 5) buf[py * S + px] = bayer[py & 3][px & 3] < 5.0 ? 2 : 1;
        else buf[py * S + px] = bayer[py & 3][px & 3] < 1.2 ? 2 : 1;
      }
    }
    // Lower jaw with 3 crisp bone teeth
    for (let dy = 12; dy <= 25; dy++) {
      const py = Math.round(cy + dy);
      for (let dx = -12; dx <= 12; dx++) {
        if (dy >= 19 && (Math.abs(dx - 4.5) <= 1.2 || Math.abs(dx + 4.5) <= 1.2)) continue;
        const px = Math.round(cx + dx);
        skullMask[py * S + px] = 1;
        buf[py * S + px] = dx > 5 ? (bayer[py & 3][px & 3] < 4.8 ? 2 : 1) : 1;
      }
    }

    // Crisp 2.4px black outline hugging skull against dark circle interior
    for (let y = 34; y <= 118; y++) {
      const row = y * S;
      for (let x = 34; x <= 122; x++) {
        const idx = row + x;
        if (skullMask[idx]) continue;
        if (skullMask[idx - 1] || skullMask[idx + 1] || skullMask[idx - S] || skullMask[idx + S] ||
            skullMask[idx - 2] || skullMask[idx + 2] || skullMask[idx - S * 2] || skullMask[idx + S * 2]) {
          buf[idx] = 2;
        }
      }
    }

    // 4. Deep dark eye sockets with flashing bright warning dots
    for (const side of [-1, 1]) {
      const ex = cx + side * 9.2;
      const ey = cy - 2.3;
      for (let dy = -7; dy <= 5; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (Math.hypot(dx / 6.4, dy / 6.0) <= 1.0) {
            buf[Math.round(ey + dy) * S + Math.round(ex + dx)] = 2;
          }
        }
      }
      if (eyesLit) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 3.0) {
              buf[Math.round(ey + dy) * S + Math.round(ex + dx)] = 1;
            }
          }
        }
      }
    }
    // Inverted triangle nose cavity
    for (let dy = 0; dy <= 5; dy++) {
      const hw = dy * 0.55;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        buf[Math.round(cy + 4 + dy) * S + Math.round(cx + dx)] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapboss_mono;
},
function(){
const deckcards_mono = (() => {
  // 手札デッキ　12fps・42コマ
  const S = 156;
  const N = 42;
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

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function drawCard(cx, cy, ang, litBorder) {
    const hw = 24.0, hh = 34.4;
    const c = Math.cos(-ang), s = Math.sin(-ang);
    mask.fill(0);
    const r = Math.ceil(Math.hypot(hw, hh) + 4);
    const y0 = Math.max(8, Math.floor(cy - r));
    const y1 = Math.min(S - 9, Math.ceil(cy + r));
    const x0 = Math.max(8, Math.floor(cx - r));
    const x1 = Math.min(S - 9, Math.ceil(cx + r));

    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const qx = Math.abs(lx) - (hw - 4.6);
        const qy = Math.abs(ly) - (hh - 4.6);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 4.6;
        if (sd <= 0) mask[row + x] = 1;
      }
    }
    // Crisp 2.6px black outline & overlap separation
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      const row = y * S;
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const idx = row + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
            mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
            mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        if (ax > hw - 5.0 || ay > hh - 5.0) {
          buf[idx] = litBorder ? 1 : ((lx > 13 || ly > 23) ? (bayer[y & 3][x & 3] < 3.8 ? 2 : 1) : 1);
        } else if (ax > hw - 7.4 || ay > hh - 7.4) {
          buf[idx] = 2; // crisp inner frame groove
        } else {
          // Geometric diamond lattice pattern (no text or numbers!)
          const dC = Math.abs(lx) / 12.6 + Math.abs(ly) / 18.4;
          if (dC < 0.42) buf[idx] = 1; // crisp center diamond
          else if (dC < 0.56) buf[idx] = 2;
          else if (Math.abs(dC - 0.88) < 0.16) buf[idx] = bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
          else if (((Math.round(lx + 40) + Math.round(ly + 40)) % 9) < 2) buf[idx] = bayer[y & 3][x & 3] < 4.2 ? 2 : 1;
          else buf[idx] = bayer[y & 3][x & 3] < (dC < 1.35 ? 10.6 : 13.0) ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.26) % 1;
    buf.fill(0);

    const slide = u < 0.72 ? Math.sin((u / 0.72) * Math.PI) : 0;
    const lift = Math.round(slide * 18.4);
    const lit = slide > 0.35;

    drawCard(50.0, 94.0, -0.34, false);
    drawCard(105.0, 94.0, 0.34, false);
    drawCard(77.5, 86.0 - lift, 0.0, lit);

    // Small white sparkle corner glint when center card raised highest
    if (slide > 0.72) {
      const gx = 55, gy = 50 - lift + 3;
      for (let i = -5; i <= 5; i++) {
        buf[gy * S + gx + i] = 1;
        buf[(gy + i) * S + gx] = 1;
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) buf[(gy + dy) * S + gx + dx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deckcards_mono;
},
function(){
const equipslot_mono = (() => {
  // 装備スロット　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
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

  function roundBoxDist(dx, dy, halfW, halfH, rad) {
    const qx = Math.abs(dx) - (halfW - rad);
    const qy = Math.abs(dy) - (halfH - rad);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  }

  const cx = 77.5, cy = 77.5;
  const base = new Uint8Array(S * S);
  const swordMask = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  for (let y = 14; y <= S - 15; y++) {
    const row = y * S;
    for (let x = 14; x <= S - 15; x++) {
      const dx = x - cx, dy = y - cy;
      const d = roundBoxDist(dx, dy, 57.5, 57.5, 17.2);
      if (d > 2.6) continue;
      const idx = row + x;
      if (d > 0) { base[idx] = 2; continue; }
      const lit = -(dx * 0.5 + dy * 0.7) / 57.5;
      if (d > -10.6) {
        const dens = (d > -4.2 && lit > 0.25) ? 1.2 : (lit > 0.1 ? 3.8 : (lit < -0.3 ? 11.4 : 6.8));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else if (d > -13.6) {
        base[idx] = 2; // crisp inner recessed lip
      } else {
        base[idx] = bayer[y & 3][x & 3] < (Math.hypot(dx, dy) < 36 ? 12.2 : 14.0) ? 2 : 1;
      }
    }
  }

  // Precompute diagonal pulsing empty-slot sword silhouette mask
  const ox = 47.0, oy = 107.0;
  const dirX = 0.7071, dirY = -0.7071;
  const prpX = -0.7071, prpY = -0.7071;
  for (let a = 25; a <= 87; a += 0.5) {
    const hw = a > 69 ? 8.0 * Math.max(0, 1 - (a - 69) / 19.5) : 8.0;
    for (let p = -hw; p <= hw; p += 0.5) {
      const ix = Math.round(ox + dirX * a + prpX * p), iy = Math.round(oy + dirY * a + prpY * p);
      swordMask[iy * S + ix] = Math.abs(p) < hw * 0.5 ? 2 : 1;
    }
  }
  for (let p = -16.5; p <= 16.5; p += 0.5) {
    for (let a = 19.5; a <= 25.2; a += 0.5) {
      const ix = Math.round(ox + dirX * a + prpX * p), iy = Math.round(oy + dirY * a + prpY * p);
      swordMask[iy * S + ix] = 2;
    }
  }
  for (let a = 4.6; a <= 19.5; a += 0.5) {
    for (let p = -4.2; p <= 4.2; p += 0.5) {
      const ix = Math.round(ox + dirX * a + prpX * p), iy = Math.round(oy + dirY * a + prpY * p);
      swordMask[iy * S + ix] = 1;
    }
  }
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx, dy) <= 5.3) swordMask[Math.round(oy + dy) * S + Math.round(ox + dx)] = 2;
    }
  }

  const rivets = [[35, 35], [120, 35], [120, 120], [35, 120]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const silPulse = 0.5 + 0.5 * Math.sin(phase);
    const dCore = silPulse > 0.65 ? 3.5 : (silPulse > 0.3 ? 6.5 : 9.5);
    const dEdge = silPulse > 0.65 ? 6.5 : 10.6;
    buf.set(base);

    // Subtle pulsing sword shadow icon inside empty slot
    for (let y = 36; y <= 118; y++) {
      const row = y * S;
      for (let x = 36; x <= 118; x++) {
        const idx = row + x;
        const m = swordMask[idx];
        if (!m) continue;
        buf[idx] = bayer[y & 3][x & 3] < (m === 2 ? dCore : dEdge) ? 2 : 1;
      }
    }

    // 4 decorative corner rivets gleaming clockwise one by one
    const activeCorner = Math.floor((t / N) * 4) % 4;
    for (let i = 0; i < 4; i++) {
      const [rx, ry] = rivets[i];
      const lit = i === activeCorner;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.8) continue;
          const ix = rx + dx, iy = ry + dy;
          if (d > 4.2) buf[iy * S + ix] = 2;
          else if (lit) buf[iy * S + ix] = 1;
          else buf[iy * S + ix] = bayer[iy & 3][ix & 3] < (dx + dy < 0 ? 2.5 : 8.5) ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equipslot_mono;
},
function(){
const levelupbadge_mono = (() => {
  // レベルアップ印　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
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

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function drawStar(cx, cy, rOut, rIn, twinkle) {
    const pts = [];
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 4;
      const r = (k % 2 === 0 ? rOut : rIn) * (0.75 + 0.35 * twinkle);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rm = Math.ceil(rOut * 1.2 + 3);
    for (let dy = -rm; dy <= rm; dy++) {
      for (let dx = -rm; dx <= rm; dx++) {
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        if (!insidePoly(px, py, pts)) continue;
        const idx = py * S + px;
        solid[idx] = 1;
        const d = Math.hypot(dx, dy);
        if (d < rIn * 0.7 || twinkle > 0.65) buf[idx] = 1;
        else if (dx + dy < 0) buf[idx] = bayer[py & 3][px & 3] < 1.8 ? 2 : 1;
        else buf[idx] = bayer[py & 3][px & 3] < (dy > 5 ? 9.5 : 4.5) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    buf.fill(0);

    const cx = 77.5;
    const boost = Math.pow(Math.max(0, Math.sin(phase)), 1.6);
    const tipY = Math.round(30 - boost * 9.0);
    const headBaseY = Math.round(71 - boost * 6.8);
    const shaftBot = 124;
    const halfHead = 38.0;
    const halfShaft = 18.4;

    // 1. Arrowhead
    for (let y = tipY; y <= headBaseY; y++) {
      const u = (y - tipY) / Math.max(1, headBaseY - tipY);
      const hw = halfHead * u;
      const row = y * S;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const idx = row + x;
        solid[idx] = 1;
        const nx = (x - cx) / Math.max(1, hw);
        let dens = 4.2;
        if (nx > 0.32 || y >= headBaseY - 1) dens = 10.6;
        else if (nx > 0.04) dens = 6.6;
        else if (nx < -0.3) dens = 1.4;
        if (boost > 0.45 && (nx < 0.25 || u < 0.45)) dens = 0;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Thick sculpted shaft with upward traveling specular band
    const sheenY = shaftBot - ((t / N) * 96);
    for (let y = headBaseY + 1; y <= shaftBot; y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - halfShaft); x <= Math.floor(cx + halfShaft); x++) {
        const idx = row + x;
        solid[idx] = 1;
        const nx = (x - cx) / halfShaft;
        if (Math.abs(y - sheenY) < 10.0 && nx < 0.45) {
          buf[idx] = 1;
        } else {
          let dens = 4.2;
          if (nx > 0.35 || y >= shaftBot - 2) dens = 10.6;
          else if (nx > 0.06) dens = 6.6;
          else if (nx < -0.45) dens = 1.2;
          buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 3. Flanking stars alternating twinkle left <-> right
    drawStar(33.5, 96.0, 14.2, 5.8, Math.max(0, Math.sin(phase * 2)));
    drawStar(120.5, 83.0, 14.2, 5.8, Math.max(0, Math.sin(phase * 2 + Math.PI)));

    // Crisp 2.6px black outline around arrow & stars
    for (let y = 14; y < S - 14; y++) {
      const row = y * S;
      for (let x = 10; x < S - 10; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return levelupbadge_mono;
},
function(){
const questcomplete_mono = (() => {
  // クエスト達成印　12fps・42コマ
  const S = 156;
  const N = 42;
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

  function shieldHalfWidth(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 34.4 + v * 142;
    if (v < 0.56) return 46.0;
    return 46.0 * Math.pow(Math.max(0, 1 - (v - 0.56) / 0.44), 0.72);
  }

  const solid = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const checkMask = new Uint8Array(S * S);

  const cx = 77.5, topY = 23, shH = 110;
  const p0 = [47.0, 77.0], p1 = [69.0, 99.0], p2 = [109.0, 50.5];
  const len1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const len2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const totalLen = len1 + len2;

  function drawCheckStroke(progress) {
    checkMask.fill(0);
    const drawn = progress * totalLen;
    const thick = 8.4;
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const d = (i / steps) * totalLen;
      if (d > drawn) break;
      let px, py;
      if (d <= len1) {
        const u = d / len1;
        px = p0[0] + (p1[0] - p0[0]) * u;
        py = p0[1] + (p1[1] - p0[1]) * u;
      } else {
        const u = (d - len1) / len2;
        px = p1[0] + (p2[0] - p1[0]) * u;
        py = p1[1] + (p2[1] - p1[1]) * u;
      }
      const ri = Math.ceil(thick + 2.6);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > thick + 2.4) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 10 || ix >= S - 10 || iy < 10 || iy >= S - 10) continue;
          const idx = iy * S + ix;
          if (dist > thick) {
            if (checkMask[idx] === 0) checkMask[idx] = 1;
          } else {
            checkMask[idx] = dy < -2.6 ? 4 : (dy > 2.8 || dx > 3.6 ? 3 : 2);
          }
        }
      }
    }
    for (let y = 36; y < 120; y++) {
      const row = y * S;
      for (let x = 32; x < 124; x++) {
        const idx = row + x;
        const m = checkMask[idx];
        if (!m) continue;
        if (m === 1) buf[idx] = 2;
        else if (m === 4) buf[idx] = 1;
        else if (m === 3) buf[idx] = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
        else buf[idx] = bayer[y & 3][x & 3] < 2.5 ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.56) % 1;
    solid.fill(0);
    buf.fill(0);

    let progress = 1.0, shieldFlash = 0;
    if (u < 0.42) progress = Math.min(1, u / 0.36);
    else if (u < 0.72) shieldFlash = Math.sin(((u - 0.42) / 0.30) * Math.PI);

    // 1. Broad sculpted shield-ribbon banner
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.8) continue;
      const row = y * S;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const idx = row + x;
        solid[idx] = 1;
        const dx = x - cx;
        const ad = Math.abs(dx);
        const rim = ad > hw - 8.2 || v < 0.085 || v > 0.90;
        let dens = 8.4;
        if (rim) {
          dens = (dx < 0 && v < 0.65) ? 4.2 : (dx > hw * 0.3 || v > 0.65 ? 12.2 : 8.2);
          if (shieldFlash > 0.4) dens = 1.2;
        } else if (Math.abs(ad - (hw - 10.6)) < 1.3 || Math.abs(v - 0.105) < 0.015) {
          dens = 1.2; // crisp bright inner stitching border
        } else if (Math.abs(ad - (hw - 8.2)) < 1.2) {
          dens = 15.0; // dark rim recess
        } else {
          dens = dx < 0 ? (shieldFlash > 0.35 ? 1.5 : 4.8) : (shieldFlash > 0.65 ? 4.8 : 9.0);
          if (v < 0.22 && dx < 14) dens = shieldFlash > 0.3 ? 0 : 2.0;
        }
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp outer 2.6px black outline
    for (let y = 16; y < S - 16; y++) {
      const row = y * S;
      for (let x = 22; x < S - 22; x++) {
        const idx = row + x;
        if (solid[idx]) continue;
        if (solid[idx - 1] || solid[idx + 1] || solid[idx - S] || solid[idx + S] ||
            solid[idx - 2] || solid[idx + 2] || solid[idx - S * 2] || solid[idx + S * 2] ||
            solid[idx - S - 1] || solid[idx - S + 1] || solid[idx + S - 1] || solid[idx + S + 1]) {
          buf[idx] = 2;
        }
      }
    }

    // 2. Thick golden checkmark drawn left -> right
    drawCheckStroke(progress);

    // 3. White sparkle flash above upper-right tip when complete
    if (shieldFlash > 0.35) {
      const gx = 110, gy = 41;
      for (let i = -7; i <= 7; i++) {
        buf[gy * S + gx + i] = 1;
        buf[(gy + i) * S + gx] = 1;
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) buf[(gy + dy) * S + gx + dx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return questcomplete_mono;
}
]);
