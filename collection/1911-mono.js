window.pixelBatch("1911-mono",[
function(){
const gasbottle_mono = (() => {
  // ガスボンベ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78;
  const base = new Uint8Array(size * size);

  for (let y = 14; y <= 142; y++) {
    for (let x = 32; x <= 124; x++) {
      const lx = x - cx;
      const ax = Math.abs(lx);
      const b = bayer[y & 3][x & 3];

      // 1. Protective steel guard shroud ring at top with front cutout window! (y: 16..48)
      if (y >= 16 && y <= 48 && ax <= 29) {
        const isCut = y >= 27 && y <= 45 && ax <= 19;
        if (isCut) {
          base[y * size + x] = 2; // dark recess inside collar window!
          continue;
        }
        if (ax > 26 || y < 19 || y > 46) base[y * size + x] = 2;
        else {
          let den = 3.8 + (lx / 29) * 4.2;
          if (y < 24 && lx < 12) den = 0.0;
          base[y * size + x] = b < den ? 2 : 1;
        }
        continue;
      }

      // 2. Plump squat silver propane cylinder body (y: 44..128)
      if (y >= 44 && y <= 128) {
        let hw = 43;
        if (y < 64) {
          const u = (64 - y) / 20;
          hw = 27 + 16 * Math.sqrt(Math.max(0, 1 - u * u));
        } else if (y > 112) {
          const u = (y - 112) / 16;
          hw = 33 + 10 * Math.sqrt(Math.max(0, 1 - u * u));
        }
        if (ax > hw) continue;
        if (ax > hw - 3.0 || y < 47 || y > 125.5) { base[y * size + x] = 2; continue; }

        const nx = lx / 43;
        // Clean brushed silver metallic vertical shading!
        let den = 3.6 + nx * 5.2;
        if (nx > -0.68 && nx < -0.34) den = 0.0; // wide crisp chrome reflection!
        else if (nx > -0.26 && nx < -0.14) den = 1.6;
        // Crisp mid-body weld seam band!
        if (Math.abs(y - 86) <= 1.8) den = 15;
        else if (Math.abs(y - 89) <= 1.4 && nx < 0.3) den = 0.0;
        if (y > 114) den += 2.6;
        base[y * size + x] = b < den ? 2 : 1;
        continue;
      }

      // 3. Round steel foot ring skirt at bottom (y: 126..139)
      if (y >= 126 && y <= 139 && ax <= 33) {
        const arc = 4 * Math.sqrt(Math.max(0, 1 - (lx / 33) ** 2));
        if (y > 134 + arc) continue;
        if (ax > 30 || y > 131 + arc) base[y * size + x] = 2;
        else base[y * size + x] = b < (8.5 + (lx / 33) * 3.5) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 42;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const turn = pulse(t, 3, 18, 21, 36);

    // 1. Brass valve assembly inside collar window!
    for (let y = 32; y <= 46; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const lx = x - cx;
        if (Math.abs(lx) > 8 || y <= 33 || y >= 45) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (lx < -1 ? 2.0 : 8.5) ? BLACK : WHITE;
      }
    }
    // Side brass nozzle outlet!
    for (let y = 35; y <= 43; y++) for (let x = cx + 6; x <= cx + 16; x++) {
      data[y * size + x] = (x >= cx + 14 || y <= 36 || y >= 42) ? BLACK : WHITE;
    }

    // 2. Red twist valve handle narrowing as it rotates!
    const kw = Math.round(16 * (1 - 0.55 * turn));
    for (let y = 27; y <= 35; y++) {
      for (let x = cx - kw; x <= cx + kw; x++) {
        const edge = Math.abs(x - cx) >= kw - 2 || y <= 28 || y >= 34;
        data[y * size + x] = edge ? BLACK : (bayer[y & 3][x & 3] < (y < 31 ? 3.5 : 10.5) ? BLACK : WHITE);
      }
    }

    // 3. Shifting shoulder specular glint band sweeping across curved tank shoulder!
    const gx = Math.round(cx - 22 + 16 * turn);
    for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
      if (Math.hypot(i / 5, j / 4) <= 1) data[(58 + j) * size + (gx + i)] = WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gasbottle_mono;
},
function(){
const gatevalve_mono = (() => {
  // 仕切り弁　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78;
  // Precompute static blue flanged pipe body!
  const body = new Uint8Array(size * size);
  for (let y = 58; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      const lx = x - cx, ax = Math.abs(lx);
      const b = bayer[y & 3][x & 3];

      // Horizontal pipe barrel (y: 79..117)
      if (y >= 79 && y <= 117 && ax <= 60) {
        // Left & right thick bolt flanges!
        const onFlange = ax >= 44 && ax <= 58;
        if (onFlange && y >= 72 && y <= 124) {
          if (ax >= 56 || ax <= 45 || y <= 74 || y >= 122) body[y * size + x] = 2;
          else body[y * size + x] = b < (y < 88 ? 1.2 : (y > 108 ? 11.2 : 6.2)) ? 2 : 1;
          continue;
        }
        if (y < 82 || y > 114 || ax > 58) body[y * size + x] = 2;
        else body[y * size + x] = b < (y < 92 ? 1.2 : (y > 106 ? 11.2 : 6.2)) ? 2 : 1;
      }

      // Left/right flange outer taller rims
      if (ax >= 44 && ax <= 58 && y >= 72 && y <= 124) {
        if (ax >= 56 || ax <= 45 || y <= 74 || y >= 122) body[y * size + x] = 2;
        else {
          const isBolt = Math.hypot(ax - 51, Math.abs(y - 98) - 18) < 2.8;
          body[y * size + x] = isBolt ? 2 : (b < (y < 86 ? 1.4 : (y > 110 ? 11.2 : 6.4)) ? 2 : 1);
        }
      }

      // Central bulbous round blue valve chamber!
      const dChamber = Math.hypot(lx / 32, (y - 98) / 30);
      if (dChamber <= 1.02) {
        if (dChamber > 0.90) body[y * size + x] = 2;
        else {
          let den = 6.2 + (lx / 32) * 3.8 + ((y - 98) / 30) * 3.2;
          if (Math.hypot((lx + 11) / 9, (y - 86) / 7) < 1.0) den = 0.0;
          body[y * size + x] = b < den ? 2 : 1;
        }
      }

      // Raised top neck collar flange above valve chamber (y: 62..76)
      if (y >= 62 && y <= 76 && ax <= 20) {
        if (ax > 17 || y < 65 || y > 74) body[y * size + x] = 2;
        else body[y * size + x] = b < (lx < -3 ? 2.0 : 8.5) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const lift = pulse(t, 3, 18, 26, 43);
    const wy = 42 - Math.round(lift * 12);

    // 1. Threaded vertical silver valve stem shaft rising with handle!
    for (let y = wy - 14; y <= 66; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        if (Math.abs(x - cx) >= 6 || y <= wy - 13) data[y * size + x] = BLACK;
        else {
          const thread = ((y % 5) === 0);
          data[y * size + x] = thread ? BLACK : (x < cx ? WHITE : (bayer[y & 3][x & 3] < 6 ? BLACK : WHITE));
        }
      }
    }

    // 2. Blue flanged pipe & chamber body
    for (let i = 0; i < body.length; i++) {
      if (body[i]) data[i] = body[i] === 2 ? BLACK : WHITE;
    }

    // 3. Rotating 3-spoke red valve wheel!
    const rx = 40, ry = 18;
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + lift * 3.3;
      const tx = Math.cos(a) * (rx - 6);
      const ty = Math.sin(a) * (ry - 4);
      const steps = 40;
      for (let s = 0; s <= steps; s++) {
        const px = cx + tx * s / steps;
        const py = wy + ty * s / steps;
        for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) {
          const d = Math.hypot(k, j);
          if (d <= 4.6) plot(px + k, py + j, d > 2.6 ? BLACK : (j < 0 ? WHITE : (bayer[(py + j) & 3][(px + k) & 3] < 8 ? BLACK : WHITE)));
        }
      }
    }

    // Thick elliptical wheel rim torus!
    for (let j = -ry - 6; j <= ry + 6; j++) {
      for (let i = -rx - 6; i <= rx + 6; i++) {
        const d = Math.hypot(i / rx, j / ry);
        if (d > 1.15 || d < 0.72) continue;
        const px = cx + i, py = wy + j;
        if (d > 1.07 || d < 0.80) plot(px, py, BLACK);
        else {
          let den = 7.4 + (j / ry) * 3.6 + (i / rx) * 2.2;
          if (j < -6 && i < 12 && d < 0.96) den = 0.2;
          plot(px, py, bayer[py & 3][px & 3] < den ? BLACK : WHITE);
        }
      }
    }

    // Center brass top lock nut!
    for (let j = -8; j <= 8; j++) for (let i = -9; i <= 9; i++) {
      const d = Math.hypot(i / 8.5, j / 6.8);
      if (d > 1.02) continue;
      if (d > 0.72) plot(cx + i, wy + j, BLACK);
      else plot(cx + i, wy + j, (i < 0 && j < 0) ? WHITE : (bayer[(wy + j) & 3][(cx + i) & 3] < 4 ? BLACK : WHITE));
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gatevalve_mono;
},
function(){
const piston_mono = (() => {
  // エンジンピストン　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Precompute connecting rod sprite (44x90) pivoting at wrist pin (22, 12)
  const rw = 46, rh = 86, rpx = 23, rpy = 12;
  const rod = new Uint8Array(rw * rh);
  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      const lx = x - rpx;
      // Top small-end boss (y=12)
      const dTop = Math.hypot(lx / 10, (y - 12) / 10) - 1.0;
      // Tapered I-beam connecting rod shaft (y: 12..64)
      const u = Math.max(0, Math.min(1, (y - 12) / 52));
      const shaftHW = 7.5 + u * 3.0;
      const dShaft = (y >= 12 && y <= 64) ? (Math.abs(lx) - shaftHW) / 10 : 99;
      // Bottom big-end crank ring boss (y=64) with crisp round crank hole!
      const dBot = Math.hypot(lx / 18, (y - 64) / 18) - 1.0;
      const dHole = Math.hypot(lx / 9.5, (y - 64) / 9.5) - 1.0;

      const d = Math.min(dTop, dShaft, dBot);
      if (d > 0.02 || dHole < 0.0) continue;
      if (d > -0.25 || (dBot < 0.02 && dHole < 0.28)) { rod[y * rw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      let den = 4.6 + (lx / 16) * 4.4;
      if (lx < -2 && y < 56) den = 0.2;
      // Recessed central I-beam flute channel down the rod!
      if (Math.abs(lx) < 3.6 && y > 24 && y < 48) den = 9.2;
      rod[y * rw + x] = b < den ? 2 : 1;
    }
  }

  // Precompute silver piston head cylinder sprite (80x76)
  const pw = 80, ph = 78;
  const head = new Uint8Array(pw * ph);
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const lx = x - 40;
      // Slight elliptical dome cap & bottom skirt curve
      const topY = 12 - 9 * Math.sqrt(Math.max(0, 1 - Math.min(1, (lx / 36) ** 2)));
      const botY = 66 + 7 * Math.sqrt(Math.max(0, 1 - Math.min(1, (lx / 36) ** 2)));
      if (Math.abs(lx) > 36 || y < topY || y > botY) continue;
      const isEdge = Math.abs(lx) > 33 || y < topY + 2.8 || y > botY - 2.8;
      if (isEdge) { head[y * pw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];

      // Flat oval top crown face
      const dCrown = Math.hypot(lx / 36, (y - 12) / 9);
      if (dCrown <= 1.0 && y < 21) {
        if (dCrown > 0.85) head[y * pw + x] = 2;
        else head[y * pw + x] = b < (2.4 + (lx / 36) * 3.8) ? 2 : 1;
        continue;
      }

      // Three crisp black piston compression ring grooves!
      if ((y >= 24 && y <= 27) || (y >= 33 && y <= 36) || (y >= 42 && y <= 45)) {
        head[y * pw + x] = 2;
        continue;
      }

      // Center round wrist-pin bore hole!
      const dPin = Math.hypot(lx / 10, (y - 59) / 10);
      if (dPin <= 1.02) {
        if (dPin > 0.72) head[y * pw + x] = 2;
        else head[y * pw + x] = dPin < 0.44 ? 2 : (lx < 0 && y < 59 ? 1 : 2);
        continue;
      }

      // Brushed silver cylindrical wall with bright vertical specular band!
      const nx = lx / 36;
      let den = 4.2 + nx * 4.8;
      if (nx > -0.70 && nx < -0.34) den = 0.0;
      else if (nx > -0.26 && nx < -0.14) den = 1.8;
      else if (nx > 0.70 && nx < 0.82) den = 2.8;
      head[y * pw + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 24;
    const ang = t * Math.PI / 12;
    const shift = Math.round(9 - 9 * Math.cos(ang));
    const pinY = 66 + shift;
    const rodAng = -0.30 * Math.sin(ang);
    const c = Math.cos(rodAng), s = Math.sin(rodAng);

    // 1. Connecting rod swinging around bottom-crank orbit
    const y0 = Math.max(4, pinY - 12), y1 = Math.min(size - 4, pinY + 86);
    for (let y = y0; y <= y1; y++) {
      const dy = y - pinY;
      for (let x = 42; x <= 114; x++) {
        const dx = x - 78;
        const i = Math.round(dx * c + dy * s + rpx);
        const j = Math.round(-dx * s + dy * c + rpy);
        if (i >= 0 && i < rw && j >= 0 && j < rh) {
          const v = rod[j * rw + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // 2. Vertical reciprocating piston cylinder head
    const hx = 38, hy = 12 + shift;
    for (let j = 0; j < ph; j++) {
      const py = hy + j;
      if (py < 2 || py >= size - 2) continue;
      for (let i = 0; i < pw; i++) {
        const v = head[j * pw + i];
        if (v) data[py * size + hx + i] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return piston_mono;
},
function(){
const woodscrew_mono = (() => {
  // 木ねじ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const twist = pulse(t, 4, 17, 23, 39);
    const shift = Math.round(6 * twist);
    const threadPhase = twist * 16;

    const ox = 78 - shift, oy = 78 + shift;
    const c = Math.SQRT1_2, s = Math.SQRT1_2;

    for (let y = 10; y <= 146; y++) {
      const ry = y - oy;
      for (let x = 10; x <= 146; x++) {
        const rx = x - ox;
        const u = rx * c - ry * s;
        const v = rx * s + ry * c;
        if (u < -75 || u > 72) continue;
        const av = Math.abs(v);
        if (av > 36) continue;
        const b = bayer[y & 3][x & 3];

        // 1. Flat countersunk round head face at top-right (u: +34..+70)
        const dHead = Math.hypot((u - 50) / 16.5, v / 34);
        if (dHead <= 1.02) {
          if (dHead > 0.87) { data[y * size + x] = BLACK; continue; }
          const angSlot = twist * Math.PI * 1.2;
          const cs = Math.cos(angSlot), ss = Math.sin(angSlot);
          const su = (u - 50) * cs - (v * 0.52) * ss;
          const sv = (u - 50) * ss + (v * 0.52) * cs;
          const onCross = (Math.abs(su) < 4.0 && Math.abs(sv) < 12.2) || (Math.abs(sv) < 4.0 && Math.abs(su) < 12.2);
          if (onCross) { data[y * size + x] = BLACK; continue; }
          let den = 2.8 + (v / 34) * 5.2 + ((u - 50) / 16.5) * 1.8;
          if (v < -9) den = 0.0;
          data[y * size + x] = b < den ? BLACK : WHITE;
          continue;
        }

        // 2. Tapered countersunk neck funnel (u: +18..+40)
        if (u > 18 && u <= 40) {
          const nu = (u - 18) / 22;
          const hw = 14.5 + nu * 19.5;
          if (av <= hw) {
            if (av > hw - 2.8) { data[y * size + x] = BLACK; continue; }
            let d = 3.8 + (v / hw) * 5.8;
            if (v < -hw * 0.25) d = 0.2;
            data[y * size + x] = b < d ? BLACK : WHITE;
            continue;
          }
        }

        // 3. Helical threaded shaft tapering sharply down to needle point! (u: -74..+18)
        if (u >= -74 && u <= 18) {
          const su = (u + 74) / 92;
          const coreHW = Math.max(0.8, 14.5 * Math.pow(su, 0.72));
          const spiral = Math.sin((u + v * 0.42 - threadPhase) * 0.44);
          const ridgeBoost = su > 0.05 && su < 0.90 ? Math.max(0, spiral) * 6.8 * Math.pow(su, 0.4) : 0;
          const effHW = coreHW + ridgeBoost;
          if (av > effHW) continue;
          if (av > effHW - 2.6 || u < -71.5) { data[y * size + x] = BLACK; continue; }

          let d = 4.6 + (v / effHW) * 5.6;
          if (spiral > 0.50 && su > 0.08 && su < 0.88) d = 0.0;
          else if (spiral < -0.54 && su > 0.08 && su < 0.88) d = 13.0;
          else if (v < -coreHW * 0.3) d = Math.min(d, 1.0);
          data[y * size + x] = b < d ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodscrew_mono;
},
function(){
const flatwasher_mono = (() => {
  // 平座金　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78, cy = 78;
  const rxOut = 60, rxIn = 27;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const rock = pulse(t, 3, 16, 20, 40);
    const ryScale = 1 - 0.36 * rock;
    const ryOut = 44 * ryScale;
    const ryIn = 19 * ryScale;
    const thick = 10;

    // 1. Extruded outer bottom metal rim thickness
    for (let y = cy; y <= Math.ceil(cy + ryOut + thick + 2); y++) {
      for (let x = cx - rxOut - 2; x <= cx + rxOut + 2; x++) {
        const dx = (x - cx) / rxOut;
        if (Math.abs(dx) > 1.0) continue;
        const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * ryOut;
        if (y < cy + arc || y > cy + arc + thick) continue;
        if (Math.abs(dx) > 0.95 || y > cy + arc + thick - 2.6) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (8.5 + dx * 4.0) ? BLACK : WHITE;
      }
    }

    // 2. Top brushed metallic flat ring face + visible inner bore edge wall!
    const sweepPos = t >= 5 && t < 31 ? -1.1 + (t - 5) * 0.088 : -99;
    const y0 = Math.floor(cy - ryOut - 2), y1 = Math.ceil(cy + ryOut + 2);
    for (let y = y0; y <= y1; y++) {
      const dyO = (y - cy) / ryOut;
      for (let x = cx - rxOut - 2; x <= cx + rxOut + 2; x++) {
        const dxO = (x - cx) / rxOut;
        const dOut = Math.hypot(dxO, dyO);
        if (dOut > 1.02) continue;

        const dIn = Math.hypot((x - cx) / rxIn, (y - cy) / ryIn);
        const dInRim = Math.hypot((x - cx) / rxIn, (y - (cy + thick)) / ryIn);

        // Inside central hole: show shaded rear thickness rim curve on top half!
        if (dIn < 1.0) {
          if (y < cy + 4 && dInRim >= 1.0) {
            data[y * size + x] = dIn > 0.88 ? BLACK : (bayer[y & 3][x & 3] < (8.8 - ((x - cx) / rxIn) * 3.5) ? BLACK : WHITE);
          }
          continue;
        }

        if (dOut > 0.95 || dIn < 1.11) { data[y * size + x] = BLACK; continue; }

        // Brushed chrome radial metallic reflections + gliding light band!
        const b = bayer[y & 3][x & 3];
        const ang = Math.atan2(dyO, dxO);
        const sheen = Math.sin(ang * 2.0 + 0.6);
        let den = 3.2 + sheen * 3.6 + (dyO * 1.4);
        if (sheen < -0.45) den = 0.2;
        // Crisp traveling light streak across washer surface!
        if (Math.abs((dxO * 0.9 + dyO * 0.4) - sweepPos) < 0.22) den = 0.0;
        else if (Math.abs((dxO * 0.9 + dyO * 0.4) - sweepPos) < 0.30) den = 1.6;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flatwasher_mono;
},
function(){
const whetstone_mono = (() => {
  // 砥石　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Isometric rectangular two-layer whetstone block pointing top-right!
  const topPts = [[16, 74], [94, 34], [140, 58], [62, 98]];
  const leftPts = [[16, 74], [62, 98], [62, 122], [16, 98]];
  const rightPts = [[62, 98], [140, 58], [140, 82], [62, 122]];

  const base = new Uint8Array(size * size);
  for (let y = 30; y <= 126; y++) {
    for (let x = 12; x <= 144; x++) {
      const dTop = polyDist(x, y, topPts);
      const dLeft = polyDist(x, y, leftPts);
      const dRight = polyDist(x, y, rightPts);
      const b = bayer[y & 3][x & 3];
      const grit = (hash2(x, y) - 0.5) * 2.8;

      if (dTop >= -0.2) {
        if (dTop < 2.8) { base[y * size + x] = 2; continue; }
        // Fine wet terracotta stone surface with subtle grit speckling!
        let den = 2.6 + ((x - 16) / 124) * 2.2 + ((y - 34) / 64) * 1.4 + grit;
        if (x < 68 && y < 74) den -= 1.2;
        base[y * size + x] = b < den ? 2 : 1;
      } else if (dLeft >= -0.2) {
        if (dLeft < 2.8) { base[y * size + x] = 2; continue; }
        const v = clamp((y - (74 + ((x - 16) / 46) * 24)) / 24, 0, 1);
        // Two-layer whetstone: finer upper brick layer + coarser lower grey stone layer!
        let den = v < 0.56 ? (6.4 + grit * 0.9) : (2.2 + grit * 0.8);
        if (Math.abs(v - 0.56) < 0.08) den = 14.5;
        base[y * size + x] = b < den ? 2 : 1;
      } else if (dRight >= -0.2) {
        if (dRight < 2.8) { base[y * size + x] = 2; continue; }
        const v = clamp((y - (98 - ((x - 62) / 78) * 40)) / 24, 0, 1);
        let den = v < 0.56 ? (10.2 + grit * 0.9) : (5.2 + grit * 0.8);
        if (Math.abs(v - 0.56) < 0.08) den = 14.5;
        base[y * size + x] = b < den ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 42;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Gliding wet water sheen streak sliding diagonally across the top whetstone face!
    if (t < 24) {
      const u = t / 23;
      const sx = 38 + u * 66;
      const sy = 76 - u * 26;
      for (let k = -10; k <= 10; k++) {
        const px = Math.round(sx + k * 0.8);
        const py = Math.round(sy + k * 0.45);
        for (let w = -2; w <= 2; w++) plot(px + w, py, WHITE);
      }
    }

    // Single glistening water drop swelling & trickling down the front edge!
    const sz = pulse(t, 6, 14, 26, 34);
    if (sz > 0.25) {
      const dx = 62, dy = Math.round(92 + 24 * pulse(t, 11, 30, 35, 41));
      const r = 4.2 * sz;
      for (let j = -Math.ceil(r) - 2; j <= Math.ceil(r) + 2; j++) {
        for (let i = -Math.ceil(r) - 2; i <= Math.ceil(r) + 2; i++) {
          const dropD = Math.hypot(i / r, (j + (j < 0 ? r * 0.3 : 0)) / (r * 1.15));
          if (dropD <= 1.0) {
            plot(dx + i, dy + j, dropD > 0.68 ? BLACK : WHITE);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return whetstone_mono;
},
function(){
const tweezers_mono = (() => {
  // ピンセット　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Draw one angled stainless steel tweezer arm pivoting at joined heel (24, 130)!
  function drawArm(pivotX, pivotY, ang, isTop) {
    const c = Math.cos(ang), s = Math.sin(ang);
    // Axis u goes from heel (0) toward pointed tip (136)
    for (let y = 14; y <= 140; y++) {
      const ry = y - pivotY;
      for (let x = 16; x <= 144; x++) {
        const rx = x - pivotX;
        const u = rx * c - ry * s;
        const v = rx * s + ry * c;
        if (u < -4 || u > 138) continue;
        // Slight bowing waist with tapered needle tip!
        const frac = u / 136;
        const hw = Math.max(1.2, 7.6 * (1 - frac * 0.72) + Math.sin(frac * Math.PI) * 1.4);
        const av = Math.abs(v);
        if (av > hw + 0.4) continue;
        const b = bayer[y & 3][x & 3];

        if (av > hw - 2.3 || u > 136) {
          data[y * size + x] = BLACK;
          continue;
        }
        // Horizontal grip serration grooves on middle section (u: 46..86)!
        if (u >= 44 && u <= 88 && (Math.round(u) % 7 === 0)) {
          data[y * size + x] = BLACK;
          continue;
        }
        let d = isTop ? (2.2 + (v / hw) * 4.5) : (5.4 + (v / hw) * 4.2);
        if (isTop && v < -1.0) d = 0.0; // crisp mirror steel glint!
        else if (!isTop && v < -1.8) d = 0.8;
        data[y * size + x] = b < d ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const squeeze = pulse(t, 3, 10, 12, 18) + pulse(t, 19, 24, 26, 35);
    const gap = 0.145 * (1 - squeeze * 0.62);

    // Lower arm slightly lower angle, upper arm slightly steeper angle pinching shut TWICE!
    drawArm(24, 130, Math.PI * 0.25 - gap, false);
    drawArm(24, 130, Math.PI * 0.25 + gap, true);

    // Joined rounded stainless steel tail cap covering pivot!
    for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) {
      const d = Math.hypot(i, j);
      if (d > 10.6) continue;
      const x = 24 + i, y = 130 + j;
      if (d > 7.8) data[y * size + x] = BLACK;
      else data[y * size + x] = (i < -1 && j < -1) ? WHITE : (bayer[y & 3][x & 3] < (5 + (i + j) * 0.5) ? BLACK : WHITE);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tweezers_mono;
},
function(){
const pipewrench_mono = (() => {
  // パイプレンチ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Heavy forged pipe wrench tilted diagonally from bottom-left handle to top-right C-jaw head!
  const ox = 72, oy = 84;
  const c = Math.SQRT1_2, s = Math.SQRT1_2;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const shift = Math.round(9 * pulse(t, 3, 16, 22, 37));

    // 1. Sliding silver L-hook upper movable jaw (fits tightly through red collar housing!)
    for (let y = 12; y <= 116; y++) {
      const ry = y - oy;
      for (let x = 50; x <= 146; x++) {
        const rx = x - ox;
        const u = rx * c - ry * s;  // +u toward top-right along handle axis
        const v = rx * s + ry * c;  // +v right-down across handle width
        const jU = u - (10 - shift);
        // Shank sliding through collar (v: -18..+24)
        const inShank = jU >= 30 && jU <= 46 && v >= -28 && v <= 26;
        // Overhanging upper toothed jaw arm pointing back-left over fixed jaw (jU: 12..46, v: -30..-12)
        const inJaw = jU >= 10 && jU <= 46 && v >= -30 && v <= -12;
        if (!inShank && !inJaw) continue;

        const isEdge = (inShank && (jU < 32.8 || jU > 43.2 || v > 23.2)) ||
          (inJaw && (jU < 12.8 || jU > 43.2 || v < -27.2 || (v > -14.8 && jU < 30)));
        if (isEdge) { data[y * size + x] = BLACK; continue; }

        // Sharp gripping teeth lining inside bottom edge of upper hook jaw
        if (inJaw && jU >= 13 && jU < 30 && v > -18.5 && (Math.round(jU) % 5 < 2)) {
          data[y * size + x] = BLACK; continue;
        }
        const b = bayer[y & 3][x & 3];
        let den = 3.0 + ((jU - 10) / 36) * 4.4;
        if (v < -21 && jU < 38) den = 0.0;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    // 2. Fixed red forged handle + hanging hole + sturdy rectangular jaw collar + lower silver fixed jaw!
    for (let y = 26; y <= 146; y++) {
      const ry = y - oy;
      for (let x = 10; x <= 136; x++) {
        const rx = x - ox;
        const u = rx * c - ry * s;
        const v = rx * s + ry * c;
        const b = bayer[y & 3][x & 3];

        // Long handle shaft (u: -64..+14)
        const hw = 10.5 + (u > -8 ? (u + 8) * 0.45 : 0);
        const inHandle = u >= -64 && u <= 14 && Math.abs(v) <= hw;
        // Sturdy red collar housing gripping movable jaw shank (u: 8..34, v: -6..28)
        const inCollar = u >= 8 && u <= 34 && v >= -6 && v <= 28;
        // Lower silver fixed jaw face pointing right-up toward movable jaw! (u: 10..28, v: -12..+2)
        const inFixed = u >= 12 && u <= 28 && v >= -11 && v <= 4;

        if (!inHandle && !inCollar && !inFixed) continue;

        if (Math.hypot(u + 53, v) < 4.5) continue;
        if (Math.hypot(u + 53, v) < 6.8) { data[y * size + x] = BLACK; continue; }

        if (inFixed && v <= -4) {
          if (v < -8.6 || u < 14.5 || u > 25.5) data[y * size + x] = BLACK;
          else data[y * size + x] = (Math.round(u) % 5 < 2 && v < -5.5) ? BLACK : (b < 2.0 ? BLACK : WHITE);
          continue;
        }

        const edge = (inHandle && (Math.abs(v) > hw - 2.6 || u < -61.5)) ||
          (inCollar && (u > 31.2 || v > 25.2 || (v < -3.4 && u < 30)));
        if (edge) { data[y * size + x] = BLACK; continue; }

        let den = 7.2 + (v / 16) * 3.8;
        if (v < -2.5) den = 0.6;
        if (Math.abs(v) < 3.6 && u > -44 && u < 8) den = 10.4;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    // 3. Dark knurled cylindrical thumb adjustment wheel embedded cleanly inside red collar slot!
    for (let y = 32; y <= 104; y++) {
      const ry = y - oy;
      for (let x = 52; x <= 122; x++) {
        const rx = x - ox;
        const u = rx * c - ry * s;
        const v = rx * s + ry * c;
        if (u < 21 || u > 37 || v < 6 || v > 23) continue;
        if (u < 23.2 || u > 34.8 || v < 8.2 || v > 20.8) data[y * size + x] = BLACK;
        else {
          const knurl = ((Math.round(v + shift) % 4) === 0);
          data[y * size + x] = knurl ? BLACK : (bayer[y & 3][x & 3] < 8.2 ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pipewrench_mono;
},
function(){
const staplegun_mono = (() => {
  // タッカー　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Precompute silver angular staple gun chassis body (with large finger grip cutout!)
  const body = new Uint8Array(size * size);
  for (let y = 50; y <= 132; y++) {
    for (let x = 16; x <= 140; x++) {
      const d = sdRoundedBox(x, y, 78, 92, 60, 34, 8);
      if (d > 0.2) continue;
      // Large hand grip cutout hole!
      const dHole = sdRoundedBox(x, y, 60, 88, 28, 13, 6);
      if (dHole < 0.0) continue;
      if (d > -2.8 || dHole < 2.8) { body[y * size + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      // Lower staple magazine channel (dark metallic rail along bottom)
      if (y > 110) {
        if (y < 113) body[y * size + x] = 2;
        else body[y * size + x] = b < (y > 120 ? 10.2 : 4.2) ? 2 : 1;
        continue;
      }
      // Small safety lock rivet & front staple slot indicator
      if (x > 106 && y > 72 && y < 104) {
        if (x > 124 && y > 82 && y < 98) {
          body[y * size + x] = b < (x < 130 ? 0.5 : 5.5) ? 2 : 1;
        } else {
          body[y * size + x] = b < (y < 82 ? 1.5 : 6.2) ? 2 : 1;
        }
        continue;
      }
      // Brushed silver chassis shading
      let den = 2.8 + ((y - 58) / 52) * 3.8 + ((x - 18) / 120) * 1.4;
      if (y < 66) den = 0.0;
      if (Math.hypot(x - 118, y - 102) < 4.5) den = 14.5; // pivot screw
      if (Math.hypot(x - 62, y - 106) < 4.2) den = 14.0;
      body[y * size + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const squeeze = pulse(t, 4, 12, 15, 23) + pulse(t, 24, 30, 32, 39);
    const kick = (t === 13 || t === 31) ? 5 : 0;

    // 1. Small bottom-right staple strike anvil plate popping on trigger fire!
    const ax0 = 114, ay0 = 123 + kick;
    for (let y = ay0; y <= ay0 + 13; y++) {
      for (let x = ax0; x <= ax0 + 22; x++) {
        const edge = x <= ax0 + 2 || x >= ax0 + 20 || y <= ay0 + 2 || y >= ay0 + 11;
        data[y * size + x] = edge ? BLACK : (bayer[y & 3][x & 3] < (x < ax0 + 10 ? 1.2 : 6.8) ? BLACK : WHITE);
      }
    }

    // 2. Red pivoted squeeze lever floating above body toward left!
    const pivX = 118, pivY = 58 - kick;
    const ang = 0.34 - 0.28 * squeeze;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 14; y <= 76; y++) {
      const ry = y - pivY;
      for (let x = 14; x <= 128; x++) {
        const rx = x - pivX;
        const u = -rx * c - ry * s; // 0 pivot .. 96 handle tip left
        const v = rx * s - ry * c;
        if (u < -4 || u > 98) continue;
        const hw = 7.0 + Math.sin(Math.min(1, u / 98) * Math.PI * 0.7) * 3.0;
        if (Math.abs(v) > hw) continue;
        if (Math.abs(v) > hw - 2.6 || u > 95 || u < -2) {
          data[y * size + x] = BLACK;
        } else {
          let d = 7.4 + (v / hw) * 3.8;
          if (v < -2.0) d = 0.6;
          data[y * size + x] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
        }
      }
    }

    // 3. Heavy silver staple gun body shifting slightly up on recoil!
    for (let y = 50; y <= 132; y++) {
      const py = y - kick;
      if (py < 2 || py >= size - 2) continue;
      for (let x = 16; x <= 140; x++) {
        const v = body[y * size + x];
        if (v) data[py * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return staplegun_mono;
},
function(){
const hosereel_mono = (() => {
  // ホースリール　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute static rear metal stand frame + wound green coiled hose + front blue disc flange!
  const base = new Uint8Array(size * size);
  for (let y = 18; y <= 140; y++) {
    for (let x = 16; x <= 132; x++) {
      const b = bayer[y & 3][x & 3];

      // Top tubular metal carry handle arc (x: 42..98, y: 20..38)
      if (y <= 46 && x >= 36 && x <= 102) {
        const dArc = Math.hypot((x - 68) / 28, (y - 36) / 14);
        if (dArc >= 0.72 && dArc <= 1.05 && y < 38) {
          base[y * size + x] = (dArc > 0.96 || dArc < 0.80) ? 2 : (b < (y < 28 ? 0.8 : 7.0) ? 2 : 1);
        }
      }

      // Horizontal base sled frame bars at bottom (y: 120..136)
      if (y >= 120 && y <= 136 && x >= 18 && x <= 122) {
        if (y <= 122 || y >= 134 || x <= 20 || x >= 120) base[y * size + x] = 2;
        else base[y * size + x] = b < (y < 126 ? 0.8 : (y > 130 ? 9.8 : 4.6)) ? 2 : 1;
        continue;
      }

      // Wound coils of green garden hose cylinder (x: 56..118, y: 40..122)
      const dHose = Math.hypot((x - 90) / 30, (y - 80) / 40);
      if (x >= 56 && dHose <= 1.02 && Math.abs(y - 80) <= 40) {
        if (dHose > 0.93 || Math.abs(y - 80) >= 38) { base[y * size + x] = 2; continue; }
        // Crisp repeating coiled vertical garden hose grooves!
        const coilX = ((x - 56) % 10);
        if (coilX === 0 || coilX === 9) base[y * size + x] = 2;
        else {
          let den = 4.6 + ((y - 40) / 80) * 4.4 + (coilX > 5 ? 3.2 : 0);
          if (coilX >= 2 && coilX <= 4 && y < 86) den = 0.2;
          base[y * size + x] = b < den ? 2 : 1;
        }
      }

      // Front circular blue reel flange disc centered at (62, 80)!
      const dx = (x - 62) / 42, dy = (y - 80) / 42;
      const dFlange = Math.hypot(dx, dy);
      if (dFlange <= 1.02) {
        if (dFlange > 0.92) { base[y * size + x] = 2; continue; }
        // Decorative cutout spoke slots inside flange
        const ang = Math.atan2(dy, dx);
        const spoke = Math.abs(Math.sin(ang * 2.5));
        if (dFlange > 0.36 && dFlange < 0.72 && spoke > 0.78) {
          base[y * size + x] = 2; // dark cutout rim showing hose depth
          continue;
        }
        let den = 6.2 + dx * 3.8 + dy * 3.2;
        if (dFlange < 0.36 && dFlange > 0.26) den = 14.5;
        if (dx < -0.25 && dy < -0.25) den = 0.4;
        base[y * size + x] = b < den ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const reelIn = pulse(t, 1, 20, 27, 47);

    // 1. Short protruding garden hose tail & brass spray nozzle extending right!
    const hoseLen = 28 - Math.round(14 * reelIn);
    const hx0 = 104, hy0 = 104;
    for (let y = hy0 - 5; y <= hy0 + 5; y++) {
      for (let x = hx0; x <= hx0 + hoseLen; x++) {
        const edge = y === hy0 - 5 || y === hy0 + 5;
        plot(x, y, edge ? BLACK : (y < hy0 ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE)));
      }
    }
    const nx = hx0 + hoseLen;
    for (let y = hy0 - 7; y <= hy0 + 7; y++) {
      for (let x = nx; x <= nx + 13; x++) {
        const edge = x <= nx + 1 || x >= nx + 11 || y <= hy0 - 6 || y >= hy0 + 6;
        plot(x, y, edge ? BLACK : (y < hy0 - 1 ? WHITE : (bayer[y & 3][x & 3] < 7.5 ? BLACK : WHITE)));
      }
    }

    // 2. Rotating crank arm & round hand grip spinning on front blue wheel!
    const ang = Math.PI * (1.3 + reelIn * 2.0);
    const kx = 62 + Math.cos(ang) * 23;
    const ky = 80 + Math.sin(ang) * 23;
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const px = 62 + (kx - 62) * s / steps;
      const py = 80 + (ky - 80) * s / steps;
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
        const d = Math.hypot(i, j);
        if (d <= 4.8) plot(px + i, py + j, d > 2.6 ? BLACK : (j < 0 ? WHITE : (bayer[(py + j) & 3][(px + i) & 3] < 4 ? BLACK : WHITE)));
      }
    }
    // Center axle bolt
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
      const d = Math.hypot(i, j);
      if (d <= 5.6) plot(62 + i, 80 + j, d > 3.2 ? BLACK : (i < 0 && j < 0 ? WHITE : BLACK));
    }
    // Round crank grip knob
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) {
      const d = Math.hypot(i, j);
      if (d <= 7.8) plot(kx + i, ky + j, d > 5.2 ? BLACK : (i < 0 && j < 0 ? WHITE : (bayer[(ky + j) & 3][(kx + i) & 3] < 8.5 ? BLACK : WHITE)));
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hosereel_mono;
}
]);
