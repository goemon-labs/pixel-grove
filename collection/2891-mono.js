window.pixelBatch("2891-mono",[
function(){
const capsuletoy_mono = (() => {
  // カプセルトイ　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function sdStar(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    return ((vx - p1x) * ey - (vy - p1y) * ex) / Math.hypot(ex, ey);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const rock = Math.sin(ph + 0.35) * 0.17;
    const capLift = Math.max(0, Math.sin(ph + 0.95)) * 16.0;
    const ca = Math.cos(rock), sa = Math.sin(rock);
    const cx = 78.0, cy = 83.0, R = 48.0;

    // 1. Inside cavity of bottom bowl + opaque sky-blue lower capsule half
    for (let y = 14; y <= 144; y++) {
      const row = y * size;
      for (let x = 14; x <= 142; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d = Math.hypot(lx, ly);

        // Dark back rim ellipse peeking inside open lower bowl
        if (Math.abs(ly) <= 9.5 && (lx * lx) / ((R - 3) * (R - 3)) + (ly * ly) / 96 <= 1.0) {
          buf[row + x] = bayer[y & 3][x & 3] < (ly < 0 ? 12.2 : 8.5) ? 2 : 1;
        }

        // Bottom opaque sky-blue plastic hemisphere
        if (ly >= 0 && d <= R) {
          const nx = lx / R, ny = ly / R;
          let dens = 7.4;
          if (d > R - 2.2) dens = 16;
          else if (ly < 5.0) dens = nx < 0.2 ? 3.2 : 10.6; // snap-fit rim ridge
          else if (ny > 0.62 || nx > 0.42) dens = 10.8;
          else if (nx < -0.25 && ny < 0.55) dens = 4.2;
          if (Math.hypot((nx + 0.48) * 1.15, (ny - 0.34) * 1.45) < 0.16) dens = 0.0;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }

        // Cute yellow 5-point star toy nestled inside capsule!
        const starLy = -19.0 - capLift * 0.30;
        const sDist = sdStar(lx, ly - starLy, 24.5, 10.8);
        if (sDist < 2.2) {
          if (sDist >= 0) buf[row + x] = 2;
          else {
            const sy = ly - starLy;
            let sd = 1.4;
            if (sy > 7 || lx > 8) sd = 5.4;
            else if (lx + sy < -7) sd = 0.0;
            buf[row + x] = bayer[y & 3][x & 3] < sd ? 2 : 1;
          }
        }

        // Upper clear transparent plastic dome lid lifting gently upward
        const uly = ly + capLift;
        const ud = Math.hypot(lx, uly);
        if (uly <= 2.0 && ud <= R) {
          const nx = lx / R, ny = uly / R;
          const onShellRim = ud > R - 4.4 || (uly > -2.8 && ud > R - 9.5);
          const onSpecArc = Math.hypot((nx + 0.48) * 1.25, (ny + 0.46) * 1.9) < 0.19;
          const onSpecDot = Math.hypot(nx + 0.18, ny + 0.72) < 0.08;
          const onDiag = Math.abs(nx * 0.72 + ny * 0.68 + 0.25) < 0.05;

          if (onSpecArc || onSpecDot) {
            buf[row + x] = 1;
          } else if (onShellRim && (sDist >= 0.8 || ud > R - 2.2)) {
            let dens = ud > R - 2.0 ? 16 : 3.6;
            if (ny < -0.55 || nx < -0.65) dens = Math.min(dens, 1.4);
            else if (nx > 0.55 || uly > -1.8) dens = Math.max(dens, 8.2);
            buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          } else if (onDiag && sDist >= 1.5) {
            if (((x + y) & 1) === 0) buf[row + x] = 1;
          }
        }
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capsuletoy_mono;
},
function(){
const woodenblocks_mono = (() => {
  // 積み木　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);
  const base = new Uint8Array(size * size);

  // kind: 0=blue (dark Bayer), 1=yellow (airy bright), 2=red (diagonal hatch)
  function shade(x, y, kind, role) {
    // role: 0=front, 1=top lit, 2=right shadow
    let dens = kind === 0 ? 8.6 : (kind === 1 ? 1.4 : 6.4);
    if (role === 1) dens -= kind === 0 ? 3.2 : (kind === 1 ? 1.2 : 2.6);
    else if (role === 2) dens += 3.2;
    if (kind === 2 && ((x + y) & 3) === 0) dens += 3.0;
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  }

  function drawBox(xL, xR, yT, yB, dxS, dyS, kind) {
    for (let d = 0; d <= dxS; d++) {
      const sy = yT + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        buf[sy * size + x] = (d === 0 || d === dxS || x === xL + d || x === xR + d) ? 2 : shade(x, sy, kind, 1);
      }
    }
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        buf[sy * size + xR + d] = (d === 1 || d === dxS || y === yT || y === yB) ? 2 : shade(xR + d, sy, kind, 2);
      }
    }
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        if (x <= xL + 1 || x >= xR - 1 || y <= yT + 1 || y >= yB - 1) buf[y * size + x] = 2;
        else if (y <= yT + 3 || x <= xL + 3) buf[y * size + x] = 1;
        else buf[y * size + x] = shade(x, y, kind, 0);
      }
    }
  }

  // Bake bottom blue cube + middle yellow cuboid
  drawBox(46, 94, 94, 130, 16, -9, 0);
  drawBox(28, 114, 67, 94, 16, -9, 1);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hopRaw = Math.sin(ph + 0.95);
    const hop = hopRaw > 0.2 ? Math.pow((hopRaw - 0.2) / 0.8, 0.85) * 19.0 : 0;
    const tilt = hop > 1.0 ? Math.sin(ph * 2) * 0.08 : 0;

    buf.set(base);

    // Top red wooden triangular prism hopping upward
    const baseLeftX = 41, baseRightX = 103, baseY = 67 - hop;
    const peakX = 72.0 + tilt * 24.0;
    const peakY = 29 - hop;
    const dxS = 16, dyS = -9;

    for (let s = 0; s <= 180; s++) {
      const u = s / 180;
      const fx = peakX + (baseRightX - peakX) * u;
      const fy = peakY + (baseY - peakY) * u;
      for (let d = 1; d <= dxS; d++) {
        const px = Math.round(fx + d);
        const py = Math.round(fy + (d / dxS) * dyS);
        buf[py * size + px] = (d <= 2 || d === dxS || s === 0 || s === 180) ? 2 : shade(px, py, 2, 2);
      }
    }
    const hSteps = Math.max(1, Math.ceil(baseY - peakY));
    for (let j = 0; j <= hSteps; j++) {
      const v = j / hSteps;
      const y = Math.round(peakY + j);
      const x0 = peakX + (baseLeftX - peakX) * v;
      const x1 = peakX + (baseRightX - peakX) * v;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x <= x0 + 2.0 || x >= x1 - 2.0 || j <= 1 || j >= hSteps - 1) buf[y * size + x] = 2;
        else if (x <= x0 + 4.5) buf[y * size + x] = 1;
        else buf[y * size + x] = shade(x, y, 2, 0);
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodenblocks_mono;
},
function(){
const rccar_mono = (() => {
  // ラジコンカー　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawWheel(cx, cy, R, rot) {
    const lim = Math.ceil(R) + 3;
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tread = Math.sin(ang * 8.0 - rot) > 0.35 ? 2.0 : 0;
        if (d > R + tread) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (d < R * 0.48) {
          const spoke = Math.sin(ang * 4.0 - rot);
          buf[py * size + px] = d < R * 0.20 ? 2 : (spoke > 0.15 ? 1 : (bayer[py & 3][px & 3] < 5.5 ? 2 : 1));
        } else if (d < R * 0.56 || d > R + tread - 1.5) {
          buf[py * size + px] = 2;
        } else {
          const dens = dy < -R * 0.3 && tread > 0 ? 7.8 : (tread > 0 ? 10.6 : 13.0);
          buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const bounce = Math.abs(Math.sin(ph * 4)) * -4.8;
    const rot = (t / N) * TAU * 4.0;
    const bend = 22.0 + Math.sin(ph * 4 - 0.6) * 8.2;
    const bodyY = bounce;

    // 1. Long slender flexible whip antenna bending backward
    const antBaseX = 63.0, antBaseY = 66.0 + bodyY;
    for (let i = 0; i <= 54; i++) {
      const u = i / 54;
      const ax = antBaseX - u * u * bend;
      const ay = antBaseY - u * 48.0;
      plot(ax - 1, ay, 2); plot(ax, ay, 1); plot(ax + 1, ay, 2);
    }
    const tipX = antBaseX - bend, tipY = antBaseY - 48.0;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.6) plot(tipX + dx, tipY + dy, d > 2.4 ? 2 : (dx + dy < 0 ? 1 : 2));
    }

    // 2. Rear sporty spoiler wing
    for (let j = 0; j <= 11; j++) {
      plot(26 + j * 0.3, 72 + bodyY + j, 2);
      plot(28 + j * 0.3, 72 + bodyY + j, 2);
    }
    for (let y = 67; y <= 73; y++) for (let x = 15; x <= 38; x++) {
      plot(x, y + bodyY, (y === 67 || y === 73 || x === 15 || x === 38) ? 2 : (y < 70 ? 1 : 2));
    }

    // 3. Aerodynamic red sporty RC chassis
    for (let y = 63; y <= 88; y++) {
      const u = (y - 63) / 25;
      const xL = 37.0 - u * 8.5, xR = 85.0 + u * 23.0;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const py = Math.round(y + bodyY);
        let dens = 6.2;
        if (y <= 65 || x <= xL + 1 || x >= xR - 1) dens = 16;
        else if (y <= 69) dens = 2.6;
        else if (x > 72 && y >= 67 && y <= 83) {
          // Dark tinted canopy windshield with bright diagonal gloss
          dens = (x > 78 && y < 77 && Math.abs((x - 86) + (y - 72)) < 5) ? 0.0 : (y < 77 ? 8.8 : 12.2);
        } else if (x > 46 && x < 67 && y >= 69 && y <= 81) {
          dens = y < 74 ? 1.8 : 11.4;
        } else if (((x + py) & 3) === 0) dens += 2.2;
        buf[py * size + x] = bayer[py & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Lower sculpted bumper & nose hood body
    for (let y = 83; y <= 107; y++) {
      const u = (y - 83) / 24;
      const xL = 18.0 + (u > 0.7 ? 4.5 : 0);
      const xR = 132.0 - Math.pow(u, 2.0) * 7.5;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const py = Math.round(y + bodyY);
        let dens = 6.4;
        if (y <= 84 || y >= 106 || x <= xL + 1 || x >= xR - 1) dens = 16;
        else if (y <= 88 && x > 82) dens = 2.2;
        else if (y >= 100) dens = 10.6;
        else if (y >= 91 && y <= 95) dens = 0.0; // crisp white racing stripe!
        else if (((x + py) & 3) === 0) dens += 2.0;
        if (x > 123 && y >= 89 && y <= 98) dens = 0.0; // bright headlight
        if (x >= 127 && y >= 99) dens = 13.0; // front rubber bumper
        buf[py * size + x] = bayer[py & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Recessed wheel arches
    for (const wx of [44, 107]) {
      for (let dy = -21; dy <= 4; dy++) for (let dx = -21; dx <= 21; dx++) {
        if (Math.hypot(dx, dy) <= 21.0 && Math.floor(107 + bodyY + dy) <= 107 + bodyY) {
          plot(wx + dx, 107 + bodyY + dy, 2);
        }
      }
    }

    // 4. Oversized knobby spinning RC tires
    drawWheel(44.0, 109.0, 17.8, rot);
    drawWheel(107.0, 109.0, 17.8, rot);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rccar_mono;
},
function(){
const slimejar_mono = (() => {
  // スライム壺　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);
  const cx = 78.0;

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // Lid lifts up slightly while slime puffs & jiggles joyfully upward (frame 0 active!)
    const open = Math.max(0, Math.sin(ph + 1.15)) * 19.5;
    const jiggle = Math.sin(ph * 3) * (1.4 + open * 0.12);

    // 1. Rear rim of clear jar mouth
    for (let x = 38; x <= 118; x++) {
      const nx = (x - cx) / 40.0;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * -7.5);
      plot(x, 65 + dy, 2); plot(x, 67 + dy, 1); plot(x, 68 + dy, 2);
    }

    // 2. Plump bulging lime-green jelly slime inside & puffing over mouth
    const domeH = 9.5 + open * 0.88 + jiggle * 0.6;
    const slimeW = 43.0 - open * 0.15;
    const bubbles = [
      [-0.45, 92 + Math.sin(ph) * 2.8, 4.4],
      [0.32, 104 - Math.sin(ph) * 2.2, 5.2],
      [0.08, 76 - open * 0.25, 3.6],
    ];
    for (let y = Math.floor(62 - domeH); y <= 134; y++) {
      for (let x = Math.floor(cx - slimeW); x <= Math.ceil(cx + slimeW); x++) {
        const nx = (x - cx) / slimeW;
        if (Math.abs(nx) > 1.0) continue;
        const botCurve = 126.0 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.8;
        if (y > botCurve) continue;
        const wobble = Math.sin(nx * 5.0 + ph * 2.0) * (open * 0.12);
        const topCurve = 65.5 - Math.sqrt(Math.max(0, 1 - nx * nx)) * domeH + wobble;
        if (y < topCurve) continue;

        const v = (y - topCurve) / Math.max(1, botCurve - topCurve);
        let dens = 5.4;
        if (y > 117 || nx > 0.56) dens = 9.8;
        else if (v < 0.24 && nx < 0.2) dens = 2.6;
        else if (nx < -0.25 && y < 105) dens = 2.8;
        if (y < topCurve + 2.0) dens = 16; // crisp top slime contour
        if (y < 71 && Math.hypot((nx + 0.36) * 1.1, (y - (topCurve + 7.5)) * 0.35) < 0.26) dens = 0.0;

        // Floating glossy bubbles suspended inside slime
        for (const [bx, by, br] of bubbles) {
          const bd = Math.hypot((nx - bx) * 38, y - by);
          if (bd <= br) dens = bd > br - 1.2 ? 15.0 : 0.0;
        }
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Clear plastic cylindrical jar walls & vertical specular stripes
    for (let y = 65; y <= 132; y++) {
      const v = (y - 65) / 67;
      const hw = 44.5 + (v < 0.12 ? (0.12 - v) * 18.0 : 0);
      plot(cx - hw, y, 2); plot(cx - hw + 1.5, y, 1); plot(cx - hw + 3.0, y, 1);
      plot(cx + hw - 3.0, y, 2); plot(cx + hw - 1.5, y, 1); plot(cx + hw, y, 2);
      if (y > 72 && y < 122) {
        plot(cx - 27, y, 1); plot(cx - 26, y, 1); plot(cx - 25, y, 1); plot(cx - 24, y, 1);
        plot(cx + 29, y, 1); plot(cx + 30, y, 1);
      }
    }
    for (let x = 33; x <= 123; x++) {
      const nx = (x - cx) / 44.0;
      if (Math.abs(nx) <= 1.0) {
        const dy = Math.round(Math.sqrt(1 - nx * nx) * 7.0);
        plot(x, 126 + dy, 2); plot(x, 127 + dy, 1); plot(x, 129 + dy, 2);
        const dyTop = Math.round(Math.sqrt(1 - nx * nx) * 6.5);
        plot(x, 65 + dyTop, 2); plot(x, 66 + dyTop, 1); plot(x, 68 + dyTop, 2);
      }
    }

    // 4. Rounded ribbed screw-on white lid lifting gently upward
    const ly = -open * 1.15 - 14.0;
    const lidTilt = Math.sin(ph + 0.45) > 0 ? Math.sin(ph * 2) * 0.08 : 0;
    const ca = Math.cos(lidTilt), sa = Math.sin(lidTilt);
    for (let j = -10; j <= 10; j += 0.6) {
      for (let i = -43.5; i <= 43.5; i += 0.6) {
        const nx = i / 43.5;
        const capCurve = j > 3.5 ? 5.8 * Math.sqrt(Math.max(0, 1 - nx * nx)) : 0;
        if (Math.abs(j) > 9.5 && capCurve === 0) continue;
        const px = Math.round(cx + i * ca - j * sa);
        const py = Math.round(65 + ly + i * sa + j * ca + capCurve * 0.25);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        let dens = 1.6;
        if (j <= -8.2 || j >= 8.2 || Math.abs(i) >= 41.8) dens = 16;
        else if (j < -4.5) dens = 0.0;
        else if (j > 5.0 || nx > 0.55) dens = 5.4;
        else if (nx < -0.35) dens = 0.4;
        // Ribbed vertical grip grooves on screw-on lid
        if (j >= -2.5 && j <= 5.8 && (Math.round(i + 50) % 9 === 0)) dens = 11.2;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slimejar_mono;
},
function(){
const bubblewand_mono = (() => {
  // シャボン玉ステッキ　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function sdStar(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    return ((vx - p1x) * ey - (vy - p1y) * ex) / Math.hypot(ex, ey);
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const sway = Math.sin(ph + 0.4) * 2.6;

    // 1. Diagonal yellow plastic handle with ribbed grip collars (2-pass outline + bright core!)
    const hx0 = 24.0, hy0 = 128.0 + sway * 0.4;
    const hx1 = 62.0, hy1 = 82.0 + sway * 0.8;
    const drawDisc = (cx0, cy0, r, fn) => {
      const lim = Math.ceil(r);
      for (let dy = -lim; dy <= lim; dy++) for (let dx = -lim; dx <= lim; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          const px = Math.round(cx0 + dx), py = Math.round(cy0 + dy);
          if (px >= 2 && px < size - 2 && py >= 2 && py < size - 2) buf[py * size + px] = fn(px, py, dx, dy);
        }
      }
    };
    for (let i = 0; i <= 88; i++) {
      const u = i / 88;
      const px = hx0 + (hx1 - hx0) * u;
      const py = hy0 + (hy1 - hy0) * u;
      const grip = Math.sin(u * 26.0) > 0.6 && u < 0.72 ? 1.8 : 0;
      const rad = (u < 0.14 ? 7.8 : 5.8 - u * 0.6) + grip;
      drawDisc(px, py, rad + 1.0, () => 2);
    }
    for (let i = 0; i <= 88; i++) {
      const u = i / 88;
      const px = hx0 + (hx1 - hx0) * u;
      const py = hy0 + (hy1 - hy0) * u;
      const grip = Math.sin(u * 26.0) > 0.6 && u < 0.72 ? 1.6 : 0;
      const rad = (u < 0.14 ? 6.4 : 4.5 - u * 0.4) + grip;
      drawDisc(px, py, rad, (tx, ty, dx, dy) => {
        const dens = dx + dy < -0.5 ? 0.0 : (dx + dy > 2.2 ? 4.8 : 1.0);
        return bayer[ty & 3][tx & 3] < dens ? 2 : 1;
      });
    }
    // Pommel eyelet hole
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) plot(hx0 + dx, hy0 + dy, 2);
    }

    // 2. Pink 5-point star-shaped bubble ring + iridescent soap film inside
    const scx = 66.0, scy = 60.0 + sway;
    const sheen = Math.sin(ph * 2.0) * 14.0;
    for (let dy = -40; dy <= 40; dy++) {
      for (let dx = -40; dx <= 40; dx++) {
        const dOut = sdStar(dx, dy, 37.0, 17.0);
        const dIn = sdStar(dx, dy, 25.0, 11.4);
        if (dOut <= 0 && dIn >= 0) {
          let dens = 5.4;
          if (dOut > -1.8 || dIn < 1.8) dens = 16;
          else if (dx + dy < -8.0) dens = 1.8;
          else if (dx + dy > 8.0) dens = 9.2;
          if (dOut > -4.5 && dx < 0 && dy < 0) dens = 0.0;
          plot(scx + dx, scy + dy, bayer[Math.round(scy + dy) & 3][Math.round(scx + dx) & 3] < dens ? 2 : 1);
        } else if (dIn < 0) {
          // Shimmering wavy soap film engraving
          const stripe = Math.sin((dx * 0.19 + dy * 0.15 + sheen * 0.25) * 1.1);
          const dens = stripe > 0.45 ? 0.0 : (stripe > -0.15 ? 2.4 : 5.2);
          plot(scx + dx, scy + dy, bayer[Math.round(scy + dy) & 3][Math.round(scx + dx) & 3] < dens ? 2 : 1);
        }
      }
    }

    // 3. One crisp small translucent soap bubble drifting right
    const u = ((t + 18) % N) / N;
    const bx = 86.0 + u * 42.0;
    const by = 56.0 - Math.sin(u * Math.PI) * 17.0 + Math.sin(u * TAU * 1.5) * 4.5;
    const br = u < 0.18 ? 8.0 + u * 56.0 : 18.2 + Math.sin(u * Math.PI) * 2.5;

    if (bx + br < size - 4) {
      const lim = Math.ceil(br) + 1;
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const r = d / br;
          const nx = dx / br, ny = dy / br;
          let dens = 0.0;
          if (r > 0.72) {
            const ang = Math.atan2(ny, nx);
            dens = Math.sin(ang * 2.0 + ph) * 2.2 + 3.6;
            if (r > 0.90) dens = 16;
          } else {
            dens = (nx > 0.25 && ny < 0.2) ? 2.0 : 0.6;
            if (Math.hypot((nx + 0.36) * 1.15, (ny + 0.36) * 1.45) < 0.28) dens = 0.0;
            else if (Math.hypot(nx - 0.34, ny - 0.36) < 0.15) dens = 0.0;
          }
          plot(bx + dx, by + dy, bayer[Math.round(by + dy) & 3][Math.round(bx + dx) & 3] < dens ? 2 : 1);
        }
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bubblewand_mono;
},
function(){
const toyrobot_mono = (() => {
  // ブリキロボット　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const row = y * size;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  function drawArm(sx, sy, swing, isBack) {
    const ang = Math.PI * 0.5 + swing * 0.42;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= 35; i++) {
      const rx = sx + ca * i, ry = sy + sa * i;
      const rib = (i % 8 < 4);
      for (let w = -5.0; w <= 5.0; w += 0.6) {
        const px = Math.round(rx - sa * w), py = Math.round(ry + ca * w);
        const dens = Math.abs(w) > 3.8 ? 16 : (w < -1.8 ? 0.0 : (rib ? (isBack ? 9.8 : 6.4) : 11.2));
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
    const hx = sx + ca * 38.0, hy = sy + sa * 38.0;
    for (let a = -1.6; a <= 1.6; a += 0.14) {
      for (let r = 4.2; r <= 7.8; r += 1.0) {
        plot(hx + Math.cos(ang + a) * r, hy + Math.sin(ang + a) * r, r > 6.5 || r < 5.0 ? 2 : (isBack ? 2 : 1));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const marchL = Math.max(0, Math.sin(ph * 2 + 0.4)) * 7.8;
    const marchR = Math.max(0, Math.sin(ph * 2 + 0.4 + Math.PI)) * 7.8;
    const bob = Math.abs(Math.sin(ph * 2 + 0.4)) * -3.0;
    const armSwing = Math.sin(ph * 2 + 0.4);
    const keyTurn = Math.abs(Math.cos(ph * 2 + 0.4));
    const cx = 81.0;

    // 1. Golden wind-up butterfly key on back-left
    const ky = 84.0 + bob;
    fillRect(42, ky - 3, 55, ky + 3, (x, y) => (y === Math.round(ky - 3) || y === Math.round(ky + 3)) ? 2 : (y < ky ? 1 : (bayer[y & 3][x & 3] < 6.4 ? 2 : 1)));
    const loopH = 6.5 + keyTurn * 15.0;
    for (const sgn of [-1, 1]) {
      const ly = ky + sgn * loopH * 0.65;
      const rad = Math.max(4.5, loopH * 0.45);
      for (let dy = -rad; dy <= rad; dy += 0.6) {
        for (let dx = -9.5; dx <= 9.5; dx += 0.6) {
          const d = Math.hypot(dx / 9.5, dy / rad);
          if (d >= 0.48 && d <= 1.0) {
            plot(32.0 + dx, ly + dy, (d < 0.60 || d > 0.88) ? 2 : (dy < 0 ? 1 : (bayer[Math.round(ly + dy) & 3][Math.round(32 + dx) & 3] < 4.5 ? 2 : 1)));
          }
        }
      }
    }

    // 2. Back arm
    drawArm(109, 69 + bob, -armSwing, true);

    // 3. Blocky legs & red tin feet stepping in place
    for (const [lx, lift] of [[63, marchL], [85, marchR]]) {
      const ly = Math.round(102 + bob - lift);
      fillRect(lx, ly, lx + 13, ly + 22, (x, y) => (x === lx || x === lx + 13 || y % 6 === 0) ? 2 : (x < lx + 4 ? 1 : (bayer[y & 3][x & 3] < 7.8 ? 2 : 1)));
      fillRect(lx - 3, ly + 19, lx + 17, ly + 30, (x, y) => (x === lx - 3 || x === lx + 17 || y === ly + 19 || y === ly + 30) ? 2 : (y < ly + 22 ? 1 : (bayer[y & 3][x & 3] < 8.4 ? 2 : 1)));
    }

    // 4. Square sky-blue tin body torso + red chest gauge meter
    const bx0 = 54, bx1 = 107, by0 = Math.round(62 + bob), by1 = Math.round(104 + bob);
    fillRect(bx0, by0, bx1, by1, (x, y) => {
      if (x <= bx0 + 1 || x >= bx1 - 1 || y <= by0 + 1 || y >= by1 - 1) return 2;
      if (x <= bx0 + 4 || y <= by0 + 4) return 1;
      return bayer[y & 3][x & 3] < (x > bx1 - 8 || y > by1 - 6 ? 8.2 : 4.2) ? 2 : 1;
    });
    for (const [rx, ry] of [[bx0 + 6, by0 + 6], [bx1 - 6, by0 + 6], [bx0 + 6, by1 - 6], [bx1 - 6, by1 - 6]]) {
      plot(rx, ry, 2); plot(rx - 1, ry - 1, 1);
    }
    // Red chest gauge meter panel
    fillRect(65, by0 + 9, 97, by0 + 31, (x, y) => (x <= 66 || x >= 96 || y <= by0 + 10 || y >= by0 + 30) ? 2 : (bayer[y & 3][x & 3] < 8.4 ? 2 : 1));
    fillRect(71, by0 + 13, 91, by0 + 21, (x, y) => (x === 71 || x === 91 || y === by0 + 13 || y === by0 + 21) ? 2 : 1);
    const needleX = Math.round(81 + Math.sin(ph * 4) * 5.5);
    for (let y = by0 + 14; y <= by0 + 20; y++) plot(needleX, y, 2);
    for (const [bx, r] of [[73, 1], [81, 0], [89, 1]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) plot(bx + dx, by0 + 25 + dy, r ? 1 : 2);
      }
    }

    // 5. Ribbed neck joint
    fillRect(72, 54 + bob, 90, 62 + bob, (x, y) => (y === Math.round(58 + bob) || x === 72 || x === 90) ? 2 : (bayer[y & 3][x & 3] < 5.5 ? 2 : 1));

    // 6. Antenna + square tin head + glowing round yellow eyes
    for (let y = 18; y <= 31; y++) { plot(cx - 1, y + bob, 2); plot(cx, y + bob, 1); plot(cx + 1, y + bob, 2); }
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.0) plot(cx + dx, 15 + bob + dy, d > 3.6 ? 2 : (dx + dy < 0 ? 1 : (bayer[Math.round(15 + bob + dy) & 3][Math.round(cx + dx) & 3] < 8.4 ? 2 : 1)));
    }
    const hx0 = 56, hx1 = 105, hy0 = Math.round(28 + bob), hy1 = Math.round(56 + bob);
    fillRect(hx0, hy0, hx1, hy1, (x, y) => {
      if (x <= hx0 + 1 || x >= hx1 - 1 || y <= hy0 + 1 || y >= hy1 - 1) return 2;
      if (x <= hx0 + 4 || y <= hy0 + 4) return 1;
      return bayer[y & 3][x & 3] < (x > hx1 - 7 ? 7.8 : 3.8) ? 2 : 1;
    });
    // Ear bolts
    fillRect(hx0 - 5, hy0 + 8, hx0, hy0 + 18, (x, y) => (x === hx0 - 5 || y === hy0 + 8 || y === hy0 + 18) ? 2 : (bayer[y & 3][x & 3] < 8.2 ? 2 : 1));
    fillRect(hx1, hy0 + 8, hx1 + 5, hy0 + 18, (x, y) => (x === hx1 + 5 || y === hy0 + 8 || y === hy0 + 18) ? 2 : (bayer[y & 3][x & 3] < 9.8 ? 2 : 1));
    // Glowing round yellow eyes
    for (const ex of [70.5, 91.5]) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) plot(ex + dx, hy0 + 12 + dy, d > 3.8 ? 2 : 1);
      }
    }
    // Retro slatted mouth grill
    fillRect(70, hy0 + 21, 91, hy0 + 25, (x, y) => (y === hy0 + 21 || y === hy0 + 25 || (x % 4 === 0)) ? 2 : 1);

    // 7. Front arm
    drawArm(52, 69 + bob, armSwing, false);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toyrobot_mono;
},
function(){
const jackinthebox_mono = (() => {
  // びっくり箱　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const row = y * size;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    // Frame 0 pops brightly UP showing jester + spring + striped box
    const popCycle = Math.sin(ph + 1.15);
    const pop = Math.max(0, Math.min(1, popCycle * 1.45 + 0.1));
    const springH = 11.0 + pop * 34.0;
    const bobX = pop > 0.2 ? Math.sin(ph * 4.0) * (pop * 6.0) : 0;
    const crankAng = ph * 2.0;

    const xL = 37, xR = 97, yT = 84, yB = 134;

    // 1. Hinged red box lid flipping wide open leftward (2-pass crisp edge + inner stripe!)
    const lidAng = 0.2 + pop * 1.75;
    const lidNx = Math.sin(lidAng), lidNy = Math.cos(Math.PI - lidAng);
    for (let i = 0; i <= 58; i += 0.6) {
      const lx = xL - Math.cos(Math.PI - lidAng) * i;
      const ly = yT - Math.sin(lidAng) * i;
      for (let w = -4.0; w <= 4.0; w += 0.8) plot(lx + lidNx * w, ly + lidNy * w, 2);
    }
    for (let i = 2; i <= 56; i += 0.6) {
      const lx = xL - Math.cos(Math.PI - lidAng) * i;
      const ly = yT - Math.sin(lidAng) * i;
      for (let w = -2.2; w <= 2.2; w += 0.7) {
        const stripe = w < 0 ? 1 : 2;
        plot(lx + lidNx * w, ly + lidNy * w, stripe);
      }
    }

    // 2. Dark interior opening cavity
    for (let d = 0; d <= 13; d++) {
      for (let x = xL + d; x <= xR + d - 4; x++) {
        buf[(yT - Math.round(d * 0.55)) * size + x] = 2;
      }
    }

    // 3. Coiled metallic spring & star-tipped jester head
    if (pop > 0.08) {
      const cx = 67.0;
      const coils = 3.5;
      for (let i = 0; i <= 150; i++) {
        const u = i / 150;
        const sx = cx + bobX * u + Math.sin(u * coils * TAU) * 15.5;
        const sy = yT - 2.0 - u * springH;
        const front = Math.cos(u * coils * TAU) > 0;
        plot(sx, sy - 2.0, 2);
        plot(sx, sy - 0.8, front ? 1 : 2);
        plot(sx, sy + 0.5, front ? 1 : 2);
        plot(sx, sy + 1.8, 2);
      }

      const hx = cx + bobX;
      const hy = yT - springH - 14.0;

      // Ruffled collar
      for (let i = -18; i <= 18; i++) {
        const wave = Math.abs(Math.sin(i * 0.36)) * 4.8;
        const striped = (Math.floor((i + 24) / 6) & 1) === 0;
        for (let j = 0; j <= 5.5 + wave; j += 0.8) {
          plot(hx + i, hy + 11.0 + j, j > 4.0 + wave ? 2 : (striped ? (bayer[Math.round(hy + 11 + j) & 3][Math.round(hx + i) & 3] < 8.4 ? 2 : 1) : 1));
        }
      }
      // Twin-point curved jester hat
      for (const side of [-1, 1]) {
        for (let s = 0; s <= 32; s++) {
          const u = s / 32;
          const lx = hx + side * (4.0 + u * 22.5) + bobX * u * 0.3;
          const ly = hy - 7.5 - Math.sin(u * Math.PI * 0.78) * 17.5 + u * 4.5;
          const hw = 9.0 * (1 - u * 0.72);
          for (let w = -hw; w <= hw; w += 0.7) {
            const dens = Math.abs(w) > hw - 1.3 ? 16 : (side < 0 ? (w < 0 ? 4.2 : 8.4) : (w < 0 ? 7.4 : 11.2));
            plot(lx, ly + w, bayer[Math.round(ly + w) & 3][Math.round(lx) & 3] < dens ? 2 : 1);
          }
        }
        // Star ornaments hanging at cap tips
        const tx = Math.round(hx + side * 26.5 + bobX * 0.3);
        const ty = Math.round(hy - 9.5);
        for (let i = -5; i <= 5; i++) {
          plot(tx + i, ty - 1, 2); plot(tx + i, ty + 1, 2);
          plot(tx - 1, ty + i, 2); plot(tx + 1, ty + i, 2);
        }
        for (let i = -4; i <= 4; i++) { plot(tx + i, ty, 1); plot(tx, ty + i, 1); }
      }

      // Cute round painted white jester face
      for (let dy = -15; dy <= 15; dy++) for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 14.8) continue;
        plot(hx + dx, hy + dy, d > 13.0 ? 2 : ((dx > 5.5 || dy > 7.0) ? (bayer[Math.round(hy + dy) & 3][Math.round(hx + dx) & 3] < 2.8 ? 2 : 1) : 1));
      }
      // Bead eyes, blush cheeks, red nose, happy smile
      for (const ex of [hx - 5, hx + 5]) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) plot(ex + dx, hy - 2 + dy, 2);
        }
      }
      for (const chx of [hx - 8, hx + 8]) plot(chx, hy + 3, 2);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.0) plot(hx + dx, hy + 1 + dy, dx < 0 && dy < 0 ? 1 : 2);
      }
      for (let i = -5; i <= 5; i++) plot(hx + i, hy + 7.5 - Math.abs(i) * 0.28, 2);
    }

    // 4. Right perspective side panel (striped)
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= 15; d++) {
        const sy = y - Math.round(d * 0.5);
        const stripe = (Math.floor(d / 5) & 1) === 0;
        buf[sy * size + xR + d] = (d === 15 || y === yT || y === yB) ? 2 : (bayer[sy & 3][(xR + d) & 3] < (stripe ? 10.6 : 4.2) ? 2 : 1);
      }
    }

    // 5. Front square tin box face with bold vertical red & yellow stripes
    fillRect(xL, yT, xR, yB, (x, y) => {
      if (x <= xL + 1 || x >= xR - 1 || y <= yT + 1 || y >= yB - 1) return 2;
      if (y <= yT + 5 || y >= yB - 5) return bayer[y & 3][x & 3] < (y === yT + 4 || y === yB - 4 ? 12 : 2.0) ? 2 : 1; // gold rim moldings
      const stripe = (Math.floor((x - xL) / 10) & 1) === 0;
      const dens = stripe ? (7.8 + (((x + y) & 3) === 0 ? 3.2 : 0)) : 1.0;
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    });

    // 6. Bent metallic rotating crank handle protruding RIGHT
    const kx0 = 110.0, ky0 = 106.0;
    const armY = ky0 - Math.sin(crankAng) * 17.5;
    const armX = kx0 + 11.0 + Math.cos(crankAng) * 5.0;
    fillRect(103, ky0 - 2, 114, ky0 + 2, (x, y) => (y === ky0 - 2 || y === ky0 + 2) ? 2 : 1);
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const px = 112 + (armX - 112) * u, py = ky0 + (armY - ky0) * u;
      plot(px, py - 2, 2); plot(px, py - 0.8, 1); plot(px, py + 0.8, 2); plot(px, py + 2, 2);
    }
    fillRect(armX, armY - 3, armX + 11, armY + 3, (x, y) => (y <= armY - 2.5 || y >= armY + 2.5 || x >= armX + 10) ? 2 : (bayer[y & 3][x & 3] < 6.4 ? 2 : 1));

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return jackinthebox_mono;
},
function(){
const plushbunny_mono = (() => {
  // ウサギのぬいぐるみ　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);
  const cx = 74.0;

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawEar(bx, by, side, perk) {
    const ang = side < 0 ? (1.92 + perk * 2.10) : (1.22 - perk * 2.10);
    const len = 38.0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    // Outer ink pass
    for (let i = 0; i <= len + 1; i += 0.8) {
      const u = Math.min(1, i / len);
      const hw = 9.8 * Math.sin(Math.pow(u, 0.65) * Math.PI * 0.90 + 0.14) + 1.5;
      const droop = (1 - perk) * u * u * 8.0;
      const px0 = bx + ca * i, py0 = by + sa * i + droop;
      for (let s = -hw; s <= hw; s += 0.8) plot(px0 + nx * s, py0 + ny * s, 2);
    }
    // Fluffy fur + pink inner ear lining
    for (let i = 0; i <= len; i += 0.65) {
      const u = i / len;
      const hw = 9.8 * Math.sin(Math.pow(u, 0.65) * Math.PI * 0.90 + 0.14);
      const droop = (1 - perk) * u * u * 8.0;
      const px0 = bx + ca * i, py0 = by + sa * i + droop;
      for (let s = -hw; s <= hw; s += 0.65) {
        const px = Math.round(px0 + nx * s), py = Math.round(py0 + ny * s);
        let dens = 1.2;
        if (Math.abs(s) < hw * 0.48 && u > 0.2 && u < 0.85) dens = u > 0.55 ? 3.8 : 6.0;
        else if ((side > 0 && s > hw * 0.35) || u > 0.85) dens = 4.2;
        else if (s < -hw * 0.25) dens = 0.0;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const perkL = Math.max(0, Math.sin(ph + 0.7));
    const perkR = Math.max(0, Math.sin(ph + 0.7 + Math.PI));

    // 1. Fluffy scalloped round tail peeking behind right hip
    for (let dy = -13; dy <= 13; dy++) for (let dx = -13; dx <= 13; dx++) {
      const ang = Math.atan2(dy, dx);
      const r = 11.4 + Math.sin(ang * 7.0) * 1.2;
      const d = Math.hypot(dx, dy);
      if (d > r) continue;
      plot(cx + 32.0 + dx, 110.0 + dy, d > r - 1.5 ? 2 : (dx + dy > 5 ? (bayer[Math.round(110 + dy) & 3][Math.round(cx + 32 + dx) & 3] < 4.5 ? 2 : 1) : 1));
    }

    // 2. Plump seated cream plush torso
    for (let y = 79; y <= 132; y++) {
      const u = (y - 79) / 53;
      const hw = 22.5 + Math.sin(u * Math.PI * 0.82) * 12.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (y > 123 && nx * nx + Math.pow((y - 123.0) / 9.0, 2) > 1.0) continue;
        let dens = 1.0;
        if (Math.abs(nx) > 0.93 || y === 132) dens = 16;
        else if (nx > 0.45 || u > 0.85) dens = 4.6;
        else if (nx > 0.1 || u > 0.65) dens = 2.0;
        else if (nx < -0.25 && u < 0.6) dens = 0.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Stubby hugging front arms
    for (const side of [-1, 1]) {
      for (let dy = -11; dy <= 11; dy++) for (let dx = -8; dx <= 8; dx++) {
        const ell = (dx * dx) / 54 + (dy * dy) / 116;
        if (ell > 1.0) continue;
        plot(cx + side * 24.5 + dx, 102.0 + dy, ell > 0.72 ? 2 : (dx * side > 2 ? (bayer[(102 + dy) & 3][Math.round(cx + side * 24.5 + dx) & 3] < 4.5 ? 2 : 1) : 1));
      }
    }
    // Seated bunny feet with pink paw pads
    for (const side of [-1, 1]) {
      const fx = cx + side * 17.5, fy = 125.0;
      for (let dy = -9; dy <= 9; dy++) for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx / 10.8, dy / 8.6);
        if (d > 1.0) continue;
        const dens = d > 0.80 ? 16 : (d < 0.45 ? 4.8 : (dy > 2.6 ? 4.0 : 0.6));
        plot(fx + dx, fy + dy, bayer[(fy + dy) & 3][Math.round(fx + dx) & 3] < dens ? 2 : 1);
      }
    }

    // 3. Blue neck ribbon bow
    const rY = 81.0;
    for (const side of [-1, 1]) {
      for (let dy = -7; dy <= 7; dy++) for (let dx = 2; dx <= 20; dx++) {
        const u = dx / 20;
        const h = 7.6 * Math.sin(u * Math.PI * 0.85 + 0.15);
        if (Math.abs(dy) <= h) {
          const isRim = Math.abs(dy) > h - 1.5 || dx >= 19;
          plot(cx + side * dx, rY + dy, isRim ? 2 : (bayer[(rY + dy) & 3][Math.round(cx + side * dx) & 3] < (dy < -2 ? 5.2 : (dy > 2.5 ? 11.4 : 8.4)) ? 2 : 1));
        }
      }
      for (let j = 2; j <= 15; j++) {
        const tx = Math.round(cx + side * (4.5 + j * 0.95));
        for (let w = -3; w <= 3; w++) {
          plot(tx + w, rY + j, Math.abs(w) === 3 || j === 15 ? 2 : (bayer[(rY + j) & 3][(tx + w) & 3] < 8.8 ? 2 : 1));
        }
      }
    }
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.8) plot(cx + dx, rY + dy, d > 3.2 ? 2 : (bayer[(rY + dy) & 3][Math.round(cx + dx) & 3] < 7.8 ? 2 : 1));
    }

    // 4. Long floppy ears alternating perk
    drawEar(cx - 26.0, 48.0, -1, perkL);
    drawEar(cx + 26.0, 48.0,  1, perkR);

    // 5. Big adorable plump round plush bunny head
    const hy = 56.0;
    for (let dy = -27; dy <= 25; dy++) for (let dx = -30; dx <= 30; dx++) {
      const nx = dx / 29.5, ny = dy / 25.0;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      let dens = 0.6;
      if (d2 > 0.87) dens = 16;
      else if (nx > 0.45 || ny > 0.62) dens = 4.6;
      else if (nx > 0.18 || ny > 0.35) dens = 1.8;
      buf[(hy + dy) * size + Math.round(cx + dx)] = bayer[(hy + dy) & 3][Math.round(cx + dx) & 3] < dens ? 2 : 1;
    }
    // Glossy dark button eyes with white catchlights
    for (const ex of [cx - 11.2, cx + 11.2]) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16.5) plot(ex + dx, hy + 1.0 + dy, 2);
      }
      plot(ex - 1.5, hy - 1.2, 1); plot(ex - 0.5, hy - 1.2, 1); plot(ex - 1.5, hy - 0.2, 1);
    }
    // Rosy stippled cheeks, cute nose, embroidered smile
    for (const chx of [cx - 18.0, cx + 18.0]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
        if ((dx * dx) / 9 + (dy * dy) / 4 <= 1.0) plot(chx + dx, hy + 8 + dy, bayer[(hy + 8 + dy) & 3][Math.round(chx + dx) & 3] < 4.5 ? 2 : 1);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if ((dx * dx) / 9 + (dy * dy) / 4 <= 1.0) plot(cx + dx, hy + 5.5 + dy, 2);
    }
    plot(cx, hy + 8, 2); plot(cx, hy + 9.5, 2);
    plot(cx - 2.5, hy + 11, 2); plot(cx - 4, hy + 10, 2);
    plot(cx + 2.5, hy + 11, 2); plot(cx + 4, hy + 10, 2);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plushbunny_mono;
},
function(){
const toytrain_mono = (() => {
  // 木の汽車おもちゃ　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const row = y * size;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) buf[row + x] = fn(x, y);
    }
  }

  function drawWheel(cx, cy, R, rot) {
    const lim = Math.ceil(R) + 1;
    for (let dy = -lim; dy <= lim; dy++) for (let dx = -lim; dx <= lim; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const px = Math.round(cx + dx), py = Math.round(cy + dy);
      if (d > R - 1.5) buf[py * size + px] = 2;
      else if (d < R * 0.65) {
        const ang = Math.atan2(dy, dx);
        const dot = Math.sin(ang * 2.0 - rot);
        buf[py * size + px] = d < R * 0.25 ? 2 : (dot > 0.35 ? 1 : (bayer[py & 3][px & 3] < 4.2 ? 2 : 1));
      } else {
        buf[py * size + px] = dy < 0 ? 1 : (bayer[py & 3][px & 3] < 11.4 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const rot = (t / N) * TAU * 4.0;
    const bob1 = Math.sin(ph * 4.0) * -2.8;
    const bob2 = Math.sin(ph * 4.0 - 1.1) * -2.8;
    const bob3 = Math.sin(ph * 4.0 - 2.2) * -3.0;

    // 1. Metallic peg couplers
    fillRect(46, 91 + (bob1 + bob2) * 0.5, 53, 94 + (bob1 + bob2) * 0.5, () => 2);
    fillRect(80, 91 + (bob2 + bob3) * 0.5, 87, 94 + (bob2 + bob3) * 0.5, () => 2);

    // 2. Rear LEFT car: YELLOW wooden cargo wagon (airy light!)
    const yx = 19, yy = Math.round(75 + bob1);
    fillRect(yx, yy + 14, yx + 28, yy + 20, (x, y) => (y === yy + 14 || y === yy + 20) ? 2 : (bayer[y & 3][x & 3] < 5.5 ? 2 : 1));
    fillRect(yx + 2, yy, yx + 26, yy + 16, (x, y) => {
      if (x <= yx + 3 || x >= yx + 25 || y <= yy + 1 || y >= yy + 15 || y === yy + 8) return 2;
      return bayer[y & 3][x & 3] < (x > yx + 20 ? 3.2 : 0.8) ? 2 : 1;
    });
    drawWheel(yx + 8, 99 + bob1 * 0.35, 7.6, rot);
    drawWheel(yx + 21, 99 + bob1 * 0.35, 7.6, rot);

    // 3. Middle car: BLUE wooden cargo wagon (dark Bayer halftone!)
    const bx = 53, by = Math.round(75 + bob2);
    fillRect(bx, by + 14, bx + 28, by + 20, (x, y) => (y === by + 14 || y === by + 20) ? 2 : (bayer[y & 3][x & 3] < 12.2 ? 2 : 1));
    fillRect(bx + 2, by, bx + 26, by + 16, (x, y) => {
      if (x <= bx + 3 || x >= bx + 25 || y <= by + 1 || y >= by + 15 || y === by + 8) return 2;
      return bayer[y & 3][x & 3] < (x < bx + 8 ? 5.8 : 9.4) ? 2 : 1;
    });
    drawWheel(bx + 8, 99 + bob2 * 0.35, 7.6, rot);
    drawWheel(bx + 21, 99 + bob2 * 0.35, 7.6, rot);

    // 4. Lead RIGHT car: Natural HONEY-WOOD locomotive engine with RED smokestack
    const ex = 87, ey = Math.round(61 + bob3);
    fillRect(ex, ey + 28, ex + 46, ey + 34, (x, y) => (y === ey + 28 || y === ey + 34) ? 2 : (bayer[y & 3][x & 3] < 9.4 ? 2 : 1));
    for (let i = 0; i <= 7; i++) {
      for (let y = ey + 24 + i; y <= ey + 34; y++) {
        buf[y * size + ex + 45 + i] = (i === 7 || y === ey + 24 + i || y === ey + 34) ? 2 : (bayer[y & 3][(ex + 45 + i) & 3] < 7.8 ? 2 : 1);
      }
    }
    // Tall driver cab
    fillRect(ex + 2, ey - 4, ex + 22, ey + 28, (x, y) => {
      if (x <= ex + 3 || x >= ex + 21 || y <= ey - 3 || y >= ey + 27) return 2;
      return bayer[y & 3][x & 3] < (x > ex + 16 ? 5.8 : 3.2) ? 2 : 1;
    });
    // Rounded red cab roof overhanging slightly
    fillRect(ex - 2, ey - 10, ex + 24, ey - 4, (x, y) => (y === ey - 10 || y === ey - 4 || x === ex - 2 || x === ex + 24) ? 2 : (bayer[y & 3][x & 3] < (7.8 + (((x + y) & 3) === 0 ? 2.5 : 0)) ? 2 : 1));
    // Bright cab opening cutout
    fillRect(ex + 6, ey + 2, ex + 18, ey + 13, (x, y) => (x === ex + 6 || x === ex + 18 || y === ey + 2 || y === ey + 13) ? 2 : 1);

    // Round wooden horizontal boiler drum
    fillRect(ex + 22, ey + 8, ex + 44, ey + 28, (x, y) => {
      if (y === ey + 8 || y === ey + 28 || x === ex + 44) return 2;
      if (y <= ey + 11) return 1;
      if (x >= ex + 40) return bayer[y & 3][x & 3] < (7.8 + (((x + y) & 3) === 0 ? 2.5 : 0)) ? 2 : 1; // red front face
      return bayer[y & 3][x & 3] < (y >= ey + 23 ? 5.8 : 2.6) ? 2 : 1;
    });
    // Wood steam dome
    fillRect(ex + 24, ey + 1, ex + 30, ey + 8, (x, y) => (x === ex + 24 || x === ex + 30 || y === ey + 1) ? 2 : (x < ex + 26 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1)));
    // Flared RED painted smokestack
    fillRect(ex + 35, ey - 4, ex + 42, ey + 8, (x, y) => (x === ex + 35 || x === ex + 42) ? 2 : (bayer[y & 3][x & 3] < (7.8 + (((x + y) & 3) === 0 ? 2.5 : 0)) ? 2 : 1));
    fillRect(ex + 33, ey - 8, ex + 44, ey - 4, (x, y) => (y === ey - 8 || y === ey - 4 || x === ex + 33 || x === ex + 44) ? 2 : (bayer[y & 3][x & 3] < 6.4 ? 2 : 1));

    // Locomotive wheels
    drawWheel(ex + 12, 98 + bob3 * 0.35, 9.2, rot);
    drawWheel(ex + 36, 99 + bob3 * 0.35, 7.6, rot);

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toytrain_mono;
},
function(){
const watergun_mono = (() => {
  // 水鉄砲　12fps・48コマ
  const size = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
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

  const buf = new Uint8Array(size * size);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function fillRoundRect(x0, y0, x1, y1, r, fn) {
    const ix0 = Math.max(2, Math.floor(x0)), ix1 = Math.min(size - 3, Math.ceil(x1));
    const iy0 = Math.max(2, Math.floor(y0)), iy1 = Math.min(size - 3, Math.ceil(y1));
    for (let y = iy0; y <= iy1; y++) {
      const row = y * size;
      for (let x = ix0; x <= ix1; x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) buf[row + x] = d > r - 1.9 ? 2 : fn(x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    buf.fill(0);

    const cycle = (t + 10) % 24;
    const squeeze = cycle < 10 ? Math.sin((cycle / 10) * Math.PI) * 6.5 : 0;
    const recoil = squeeze > 1.8 ? -2.2 : 0;
    const slosh = Math.sin(ph * 2.0) * 1.1;

    // 1. Chunky angled lime-green grip handle
    for (let j = 0; j <= 43; j++) {
      const u = j / 43;
      const hx = 40.0 - u * 9.5 + recoil;
      const hy = 83.0 + j;
      const hw = 10.5 + u * 2.2;
      for (let i = -hw; i <= hw; i += 0.6) {
        const ni = i / hw;
        let dens = 5.4;
        if (Math.abs(ni) > 0.85 || j >= 42) dens = 16;
        else if (ni < -0.35) dens = 2.0;
        else if (ni > 0.45) dens = 9.4;
        if (j > 6 && j < 36 && (j % 9 === 0) && Math.abs(ni) < 0.65) dens = 14.5; // grip ribs
        plot(hx + i, hy, bayer[Math.round(hy) & 3][Math.round(hx + i) & 3] < dens ? 2 : 1);
      }
    }

    // 2. Trigger guard loop & moving yellow-orange pull trigger
    for (let x = 49; x <= 72; x++) {
      plot(x + recoil, 104, 2); plot(x + recoil, 105, 1); plot(x + recoil, 106, 2); plot(x + recoil, 107, 2);
    }
    for (let y = 90; y <= 107; y++) { plot(71 + recoil, y, 2); plot(72 + recoil, y, 2); }
    const trigX = 59.0 - squeeze * 0.9 + recoil;
    for (let y = 89; y <= 100; y++) {
      const curve = (y - 94.5) * -0.4;
      plot(trigX + curve - 1.5, y, 2); plot(trigX + curve, y, 1); plot(trigX + curve + 1.5, y, 2);
    }

    // 3. Top clear orange plastic water tank bottle with sloshing waterline
    fillRoundRect(44 + recoil, 55, 64 + recoil, 64, 2.0, (x, y) => bayer[y & 3][x & 3] < (y < 59 ? 3.2 : 9.4) ? 2 : 1);
    const tx0 = 25 + recoil, tx1 = 91 + recoil, ty0 = 29, ty1 = 59;
    fillRoundRect(tx0, ty0, tx1, ty1, 12.0, (x, y) => {
      const u = (x - tx0) / (tx1 - tx0);
      const v = (y - ty0) / (ty1 - ty0);
      const waterline = 0.42 + slosh * (u - 0.5) * 0.28;
      let dens = v < waterline ? 1.4 : 7.4;
      if (Math.abs(v - waterline) < 0.05) dens = 15.0;
      else if (v > 0.78 || u > 0.88) dens = 10.6;
      if (v > 0.14 && v < 0.28 && u > 0.14 && u < 0.72) dens = 0.0; // crisp specular reflection
      if (Math.hypot(x - (53 + recoil), y - (46 - Math.sin(ph) * 1.8)) < 3.4) dens = 0.0; // air bubble
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    });

    // 4. Main lime-green barrel body
    fillRoundRect(19 + recoil, 62, 107 + recoil, 92, 8.5, (x, y) => {
      const v = (y - 62) / 30;
      if (y <= 66) return bayer[y & 3][x & 3] < 1.2 ? 2 : 1;
      if (y >= 86) return bayer[y & 3][x & 3] < 9.6 ? 2 : 1;
      if (v > 0.35 && v < 0.52 && x > 32 + recoil && x < 94 + recoil) return bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
      return bayer[y & 3][x & 3] < (x > 96 + recoil ? 9.4 : 5.4) ? 2 : 1;
    });
    // Pump collar & ribbed muzzle tip
    fillRoundRect(85 + recoil, 64, 100 + recoil, 90, 3.2, (x, y) => bayer[y & 3][x & 3] < (y < 70 ? 1.4 : (y > 84 ? 9.8 : 6.4)) ? 2 : 1);
    fillRoundRect(104 + recoil, 68, 120 + recoil, 86, 4.0, (x, y) => bayer[y & 3][x & 3] < (y < 72 ? 1.4 : (y > 81 ? 9.8 : 6.4)) ? 2 : 1);
    for (let y = 72; y <= 82; y++) { plot(119 + recoil, y, 2); plot(120 + recoil, y, 2); }

    // 5. Shooting glossy water droplets squirting right from muzzle
    if (cycle >= 2 && cycle < 20) {
      const drops = [
        { delay: 2, dx: 20.0, dy: -4.0, r: 4.5 },
        { delay: 5, dx: 16.0, dy:  2.4, r: 3.6 },
        { delay: 8, dx: 22.0, dy:  5.5, r: 3.0 },
      ];
      for (const dr of drops) {
        if (cycle < dr.delay) continue;
        const u = Math.min(1, (cycle - dr.delay) / 10);
        const px = 123.0 + u * dr.dx;
        const py = 77.0 + u * dr.dy + u * u * 7.5;
        if (px < size - 5 && py < size - 5) {
          for (let dy = -Math.ceil(dr.r); dy <= Math.ceil(dr.r); dy++) {
            for (let dx = -Math.ceil(dr.r); dx <= Math.ceil(dr.r); dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= dr.r) {
                plot(px + dx, py + dy, d > dr.r - 1.3 ? 2 : ((dx + dy < -0.5) ? 1 : (bayer[Math.round(py + dy) & 3][Math.round(px + dx) & 3] < 4.8 ? 2 : 1)));
              }
            }
          }
        }
      }
    }

    // Crisp 2px outer ink contour
    data.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) data[idx] = v === 2 ? BLACK : WHITE;
        else if (
          buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
          buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]
        ) data[idx] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return watergun_mono;
}
]);
