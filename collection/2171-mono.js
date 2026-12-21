window.pixelBatch("2171-mono",[
function(){
const beluga_mono = (() => {
  // シロイルカ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Two-pass rasterizer into fast byte buffer (1=white, 2=black, 0=empty) then 2px outer ink contour
  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i] !== 0) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  const sc = 2.22; // 72 -> 160 scale factor

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const tailBeat = Math.sin(phase) * 7.5 * sc;
    const midWave = Math.sin(phase - 0.7) * 2.4 * sc;
    const smile = 0.5 + 0.5 * Math.sin(phase - 0.3);
    const bodyBob = Math.sin(phase + 0.4) * 1.2 * sc;
    const blinking = (t >= 34 && t <= 37);

    buf.fill(0);

    // Far back flipper behind chest
    capsule(42 * sc, 41 * sc + bodyBob, 37 * sc, 49 * sc + bodyBob + Math.sin(phase) * 3.3, 4.2 * sc, 2.2 * sc, (u, nx, ny) => ny > 0.1 ? 8.2 : 5.0);

    // Wide horizontal tail fluke swinging smoothly up & down
    const tx = 14.5 * sc;
    const ty = 40 * sc + tailBeat + bodyBob;
    const tilt = Math.cos(phase) * 0.25;
    capsule(tx, ty, tx - 13 + tilt * 8, ty - 16.5 + tailBeat * 0.15, 3.8 * sc, 1.8 * sc, (u, nx, ny) => ny > 0.4 ? 4.2 : (ny < -0.25 ? 0.0 : 1.2));
    capsule(tx, ty, tx - 11 - tilt * 6, ty + 16 + tailBeat * 0.15, 3.8 * sc, 1.8 * sc, (u, nx, ny) => ny > 0.25 ? 8.5 : (ny < -0.3 ? 2.5 : 5.2));
    capsule(tx + 2, ty, tx - 9, ty + tailBeat * 0.08, 3.2 * sc, 1.5 * sc, (u, nx, ny) => ny > 0.2 ? 5.2 : 0.4);

    // Smooth dorsal-less white beluga spine
    const pts = [
      [14.5 * sc, 40 * sc + tailBeat + bodyBob, 2.5 * sc],
      [21.5 * sc, 39 * sc + tailBeat * 0.55 + midWave * 0.4 + bodyBob, 4.4 * sc],
      [29.5 * sc, 36 * sc + midWave * 0.8 + bodyBob, 7.6 * sc],
      [38.5 * sc, 33 * sc + bodyBob, 10.6 * sc],
      [47.5 * sc, 32 * sc + bodyBob, 11.4 * sc]
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      capsule(a[0], a[1], b[0], b[1], a[2], b[2], (u, nx, ny) => {
        if (ny > 0.62) return 7.4;
        if (ny > 0.28) return 3.6;
        if (ny > 0.0) return 1.1;
        return 0.0;
      });
    }

    // Iconic prominent rounded melon forehead facing right
    const hx = 52.8 * sc, hy = 31.5 * sc + bodyBob;
    const hrx = 10.5 * sc, hry = 10.2 * sc;
    for (let dy = -Math.ceil(hry); dy <= Math.ceil(hry); dy++) {
      const py = Math.round(hy + dy);
      const ny = dy / hry;
      for (let dx = -Math.ceil(hrx); dx <= Math.ceil(hrx); dx++) {
        const nx = dx / hrx;
        if (nx * nx + ny * ny > 1.0) continue;
        const px = Math.round(hx + dx);
        const dens = ny > 0.60 ? 7.4 : (ny > 0.25 ? 3.4 : (ny > -0.1 ? 0.8 : 0.0));
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Cute stubby rostrum/beak projecting slightly forward-right
    capsule(56 * sc, 35.5 * sc + bodyBob, 63.5 * sc, 36.5 * sc + bodyBob, 5.2 * sc, 3.0 * sc, (u, nx, ny) => ny > 0.5 ? 7.2 : (ny > 0.15 ? 3.2 : 0.0));

    // Flexible neck crease & front paddle flipper with crisp ink inner border
    for (let k = -9; k <= 12; k++) {
      const nx = Math.round(46 * sc + Math.sin(k * 0.2) * 2.4);
      const ny = Math.round(37 * sc + k + bodyBob);
      buf[ny * size + nx] = 2;
      buf[ny * size + nx + 1] = 2;
    }
    const flipSwing = Math.sin(phase + 0.9) * 4.4;
    const fx0 = 44 * sc, fy0 = 39 * sc + bodyBob;
    const fx1 = 36 * sc + flipSwing * 0.5, fy1 = 48 * sc + bodyBob + flipSwing * 0.4;
    capsule(fx0, fy0, fx1, fy1, 4.6 * sc + 2, 2.3 * sc + 2, () => 16);
    capsule(fx0, fy0, fx1, fy1, 4.6 * sc, 2.3 * sc, (u, nx, ny) => ny > 0.46 ? 6.8 : (ny < -0.3 ? 0.0 : 1.8));
    // Re-open shoulder blend into white chest
    capsule(44.5 * sc, 38 * sc + bodyBob, 42 * sc, 39.5 * sc + bodyBob, 4.6 * sc, 3.6 * sc, () => 0.4);

    // Smiling mouth crease lifting slightly at corner
    const mouthLift = smile * 3.0;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const mx = Math.round(57.5 * sc + u * 6.0 * sc);
      const my = Math.round((36.2 * sc + bodyBob) - (1 - u) * mouthLift);
      buf[my * size + mx] = 2;
      buf[(my + 1) * size + mx] = 2;
    }

    // Expressive dark eye with white catchlight (blinks cleanly!)
    const ex = Math.round(55.2 * sc), ey = Math.round(32 * sc + bodyBob);
    if (blinking) {
      for (let dx = -3; dx <= 3; dx++) { buf[(ey + 1) * size + ex + dx] = 2; buf[(ey + 2) * size + ex + dx] = 2; }
    } else {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5.5) buf[(ey + dy) * size + ex + dx] = 2;
        }
      }
      buf[(ey - 1) * size + ex - 1] = 1;
      buf[(ey - 1) * size + ex] = 1;
    }

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beluga_mono;
},
function(){
const aardvark_mono = (() => {
  // ツチブタ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const sc = 2.18;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r, px, py);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const breathe = Math.sin(phase) * 0.85 * sc;
    const sniff = pulse(t, 6, 16, 26, 38);
    const twitch = pulse(t, 18, 22, 24, 29);
    const tailWag = Math.sin(phase) * 1.4 * sc;

    buf.fill(0);
    const ox = 2, oy = 4;

    // Far-side agile darker legs (slimmer silhouette)
    capsule(ox + 27 * sc, oy + 42 * sc, ox + 25 * sc, oy + 55 * sc, 2.5 * sc, 1.6 * sc, (u, nx, ny) => ny > 0.2 ? 11.5 : 8.5);
    capsule(ox + 42 * sc, oy + 41 * sc, ox + 44 * sc, oy + 55 * sc, 2.3 * sc, 1.5 * sc, (u, nx, ny) => ny > 0.2 ? 11.5 : 8.5);
    // Pale far claws
    capsule(ox + 26 * sc, oy + 56 * sc, ox + 29 * sc, oy + 56.5 * sc, 1.5, 0.9, () => 0.4);
    capsule(ox + 45 * sc, oy + 56 * sc, ox + 48 * sc, oy + 56.5 * sc, 1.5, 0.9, () => 0.4);

    // Far long ear standing cleanly separated behind head
    capsule(ox + 46 * sc, oy + 29 * sc, ox + 43.5 * sc, oy + 12.5 * sc, 3.0 * sc, 1.4 * sc, (u, nx) => (nx > -0.15 && u > 0.2 && u < 0.85) ? 9.5 : 7.0);

    // Thick kangaroo-like tapering tail sloping down-left
    capsule(ox + 22 * sc, oy + 39 * sc + breathe * 0.3, ox + 8 * sc, oy + 53 * sc + tailWag, 5.8 * sc, 1.5 * sc, (u, nx, ny) => ny > 0.45 ? 10.5 : (ny < -0.45 && u < 0.75 ? 1.8 : 5.4));

    // Arched rounded dusty hide torso with woodcut fur texture lines
    const backPts = [
      [ox + 23 * sc, oy + 39 * sc + breathe * 0.4, 7.8 * sc],
      [ox + 30 * sc, oy + 34 * sc + breathe * 0.7, 11.2 * sc],
      [ox + 38 * sc, oy + 35 * sc + breathe * 0.7, 10.2 * sc],
      [ox + 44 * sc, oy + 37 * sc + breathe * 0.4, 7.8 * sc]
    ];
    for (let s = 0; s < backPts.length - 1; s++) {
      const a = backPts[s], b = backPts[s + 1];
      capsule(a[0], a[1], b[0], b[1], a[2], b[2], (u, nx, ny, px, py) => {
        let dens = 4.6 + ny * 4.4;
        if (ny < -0.52) dens = 0.8;
        else if (ny > 0.58) dens = 10.8;
        else if ((px + py) % 6 === 0 && ny > -0.1) dens += 2.6;
        return dens;
      });
    }

    // Near muscular hind & front legs with ink separation seam on upper thigh
    capsule(ox + 24 * sc, oy + 41 * sc + breathe * 0.3, ox + 21.5 * sc, oy + 49 * sc, 4.4 * sc, 3.0 * sc, (u, nx) => nx > 0.45 ? 9.5 : (nx < -0.35 ? 1.2 : 4.5));
    capsule(ox + 21.5 * sc, oy + 49 * sc, ox + 21.5 * sc, oy + 56 * sc, 2.8 * sc, 2.2 * sc, (u, nx) => nx > 0.4 ? 9.5 : (nx < -0.3 ? 1.2 : 4.8));
    capsule(ox + 39 * sc, oy + 41 * sc + breathe * 0.3, ox + 40 * sc, oy + 56 * sc, 3.4 * sc, 2.2 * sc, (u, nx) => nx > 0.4 ? 9.5 : (nx < -0.35 ? 1.2 : 4.6));
    capsule(ox + 22 * sc, oy + 56 * sc, ox + 25.5 * sc, oy + 57 * sc, 1.8, 0.9, () => 0.2);
    capsule(ox + 41 * sc, oy + 56 * sc, ox + 44.5 * sc, oy + 57 * sc, 1.8, 0.9, () => 0.2);

    // Head tilting slightly downward while sniffing
    const headDrop = sniff * 3.4 * sc;
    const headX = ox + 48.5 * sc;
    const headY = oy + 33.5 * sc + breathe * 0.3 + headDrop * 0.35;
    capsule(ox + 42 * sc, oy + 36 * sc + breathe * 0.3, headX, headY, 6.4 * sc, 5.2 * sc, (u, nx, ny) => ny > 0.48 ? 8.2 : (ny < -0.45 ? 0.8 : 4.6));

    // Long straight tubular cylindrical snout dipping down smoothly with pale nose disc tip
    const snoutAng = 0.22 + sniff * 0.36;
    const snoutLen = 14.5 * sc;
    const tipX = headX + Math.cos(snoutAng) * snoutLen;
    const tipY = headY + Math.sin(snoutAng) * snoutLen;
    capsule(headX, headY + 1, tipX, tipY, 4.5 * sc, 2.8 * sc, (u, nx, ny) => {
      if (u > 0.82) return ny > 0.3 ? 6.5 : 1.0; // pale pink-white nose tip
      if (ny > 0.48) return 8.2;
      if (ny < -0.42) return 0.6;
      return 3.8;
    });
    buf[Math.round(tipY) * size + Math.round(tipX + 2)] = 2;
    buf[Math.round(tipY + 1) * size + Math.round(tipX + 2)] = 2;

    // Large long front tubular ear (perks straighter during twitch!)
    const earAng = -2.02 + twitch * 0.48;
    const earBaseX = headX - 2.5 * sc, earBaseY = headY - 3.5 * sc;
    const earTipX = earBaseX + Math.cos(earAng) * 16.2 * sc;
    const earTipY = earBaseY + Math.sin(earAng) * 16.2 * sc;
    capsule(earBaseX, earBaseY, earTipX, earTipY, 3.8 * sc + 1.5, 1.8 * sc + 1.5, () => 16);
    capsule(earBaseX, earBaseY, earTipX, earTipY, 3.8 * sc, 1.8 * sc, (u, nx) => {
      if (nx > -0.1 && u > 0.16 && u < 0.84) return 1.0; // crisp pale inner ear groove
      if (nx < -0.45) return 0.4;
      return 6.8;
    });

    // Small alert dark eye with crisp catchlight
    const ex = Math.round(headX + 1.5 * sc), ey = Math.round(headY - 1.5 * sc + sniff * 0.8);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5.5) buf[(ey + dy) * size + ex + dx] = 2;
      }
    }
    buf[(ey - 1) * size + ex - 1] = 1;

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return aardvark_mono;
},
function(){
const palmcivet_mono = (() => {
  // ハクビシン　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.15;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r, px, py);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const headBob = Math.sin(phase) * 0.85 * sc;
    const blinking = (t >= 30 && t <= 33);
    const ox = 2, oy = 3;

    buf.fill(0);

    // 1. Long sleek black-brown curving tail waving up-left (with crisp white sheen top edge!)
    const segs = 22;
    let prevX = ox + 26 * sc, prevY = oy + 39 * sc;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const tx = ox + (26 - u * 18.5 + Math.sin(u * Math.PI * 1.5 - phase) * (2.4 * u)) * sc;
      const ty = oy + (39 - u * 17.5 + Math.cos(u * Math.PI * 1.6 - phase) * (3.4 * u)) * sc;
      const r = (3.6 * (1 - u * 0.52) + 0.55) * sc;
      capsule(prevX, prevY, tx, ty, r, r, (s, nx, ny) => ny < -0.45 ? 1.5 : (ny > 0.3 ? 14.5 : 10.6));
      prevX = tx; prevY = ty;
    }

    // 2. Far slim dark legs
    capsule(ox + 30 * sc, oy + 42 * sc, ox + 29 * sc, oy + 55 * sc, 2.2 * sc, 1.5 * sc, (u) => u > 0.4 ? 13.5 : 9.8);
    capsule(ox + 46 * sc, oy + 42 * sc, ox + 47 * sc, oy + 55 * sc, 2.2 * sc, 1.5 * sc, (u) => u > 0.4 ? 13.5 : 9.8);

    // 3. Sleek arched elongated gray-brown torso
    const spine = [
      [ox + 26 * sc, oy + 40 * sc, 5.2 * sc],
      [ox + 33 * sc, oy + 37.8 * sc, 6.2 * sc],
      [ox + 40 * sc, oy + 38.2 * sc, 6.0 * sc],
      [ox + 47 * sc, oy + 37.5 * sc, 5.6 * sc]
    ];
    for (let s = 0; s < spine.length - 1; s++) {
      const a = spine[s], b = spine[s + 1];
      capsule(a[0], a[1], b[0], b[1], a[2], b[2], (u, nx, ny, px, py) => {
        if (ny < -0.52) return 0.6;
        if (ny > 0.55) return 9.6;
        if ((px + py) % 6 === 0 && ny > -0.1) return 8.2;
        return ny < -0.16 ? 2.4 : 4.8;
      });
    }

    // 4. Near slim legs fading into dark paws
    capsule(ox + 27.5 * sc, oy + 41.5 * sc, ox + 26.5 * sc, oy + 55.5 * sc, 2.0 * sc, 1.2 * sc, (u, nx) => u > 0.55 ? (nx < -0.2 ? 7.5 : 13.5) : (nx < -0.2 ? 1.5 : 5.2));
    capsule(ox + 43.5 * sc, oy + 41.5 * sc, ox + 44 * sc, oy + 55.5 * sc, 1.9 * sc, 1.2 * sc, (u, nx) => u > 0.55 ? (nx < -0.2 ? 7.5 : 13.5) : (nx < -0.2 ? 1.5 : 5.2));
    capsule(ox + 27 * sc, oy + 56 * sc, ox + 29 * sc, oy + 56 * sc, 2.2, 1.8, () => 14.0);
    capsule(ox + 44.5 * sc, oy + 56 * sc, ox + 47 * sc, oy + 56 * sc, 2.2, 1.8, () => 14.0);

    // 5. Sleek neck & rounded cute masked head facing right
    const hx = ox + 53.5 * sc, hy = oy + 31.5 * sc + headBob;
    capsule(ox + 46.5 * sc, oy + 36.5 * sc, hx - 4, hy + 3, 4.8 * sc, 4.0 * sc, (u, nx, ny) => ny < -0.3 ? 1.8 : 6.0);

    // Rounded cute ears with crisp bright white ear rims
    capsule(hx - 4 * sc, hy - 4.5 * sc, hx - 5.2 * sc, hy - 8.2 * sc, 2.6 * sc, 1.5 * sc, (u, nx) => nx > 0.25 ? 0.0 : 12.2);
    capsule(hx + 0.5 * sc, hy - 4.8 * sc, hx + 1.2 * sc, hy - 8.0 * sc, 2.2 * sc, 1.3 * sc, (u, nx) => nx > 0.25 ? 0.0 : 10.6);

    // Smooth dark charcoal round head & mask with crisp white cheek patch!
    const hrx = 7.3 * sc, hry = 5.9 * sc;
    for (let dy = -Math.ceil(hry); dy <= Math.ceil(hry); dy++) {
      const py = Math.round(hy + dy);
      const ny = dy / hry;
      for (let dx = -Math.ceil(hrx); dx <= Math.ceil(hrx); dx++) {
        const nx = dx / hrx;
        if (nx * nx + ny * ny > 1.0) continue;
        const px = Math.round(hx + dx);
        let dens = 12.4;
        if (ny < -0.45 && nx < 0.25) dens = 5.5;
        if (dx >= -6 && dx <= 3 && dy >= 4 && dy <= 10) dens = 0.0; // iconic bright white cheek patch
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Tapered dark muzzle projecting forward-right
    capsule(hx + 4 * sc, hy + 0.8 * sc, hx + 10.2 * sc, hy + 2.2 * sc, 3.3 * sc, 1.8 * sc, (u, nx, ny) => ny < -0.25 ? 9.5 : 13.5);

    // Unmistakable bright white central forehead-to-nose stripe ("haku-bi-shin")!
    capsule(hx - 1.8 * sc, hy - 5.4 * sc, hx + 8.8 * sc, hy + 1.0 * sc, 3.0, 2.3, () => 0.0);

    // Cute pale-rimmed nose tip
    capsule(hx + 10.2 * sc, hy + 2.1 * sc, hx + 10.8 * sc, hy + 2.2 * sc, 2.2, 1.8, () => 3.5);

    // Expressive eye with bright white glint inside dark mask (blinks cleanly!)
    const ex = Math.round(hx + 2.6 * sc), ey = Math.round(hy + 1.0 * sc);
    if (blinking) {
      for (let dx = -2; dx <= 2; dx++) buf[(ey + 1) * size + ex + dx] = 1;
    } else {
      buf[(ey - 1) * size + ex] = 1;
      buf[(ey - 1) * size + ex + 1] = 1;
      buf[ey * size + ex] = 1;
      buf[ey * size + ex + 1] = 2;
      buf[(ey + 1) * size + ex] = 2;
    }

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return palmcivet_mono;
},
function(){
const magpie_mono = (() => {
  // カササギ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.15;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r, px, py);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const tailAngle = -0.34 + Math.sin(phase) * 0.22;
    const headTilt = pulse(t, 12, 20, 28, 36);
    const bodyBob = Math.sin(phase) * 0.7 * sc;
    const ox = 4, oy = 3;

    buf.fill(0);

    // 1. Long graduated/stepped iridescent tail feathers rising & dipping!
    const pivotX = ox + 33 * sc, pivotY = oy + 42 * sc + bodyBob;
    const feathers = [
      { len: 29 * sc, off: -0.05, r0: 2.8 * sc, r1: 1.5 * sc },
      { len: 23 * sc, off: 0.07, r0: 2.6 * sc, r1: 1.4 * sc },
      { len: 17 * sc, off: 0.19, r0: 2.3 * sc, r1: 1.2 * sc }
    ];
    for (let f = feathers.length - 1; f >= 0; f--) {
      const fe = feathers[f];
      const ang = Math.PI + tailAngle + fe.off;
      const tx = pivotX + Math.cos(ang) * fe.len;
      const ty = pivotY + Math.sin(ang) * fe.len;
      capsule(pivotX, pivotY, tx, ty, fe.r0, fe.r1, (u, nx, ny) => {
        if (u > 0.84) return 14.5; // crisp dark tip
        if (ny < -0.38) return 1.8; // iridescent top sheen edge
        if (ny > 0.42) return 11.2;
        return 6.8;
      });
    }

    // 2. Crisp slender dark bird legs with splayed toes (no double outline bulk!)
    capsule(ox + 42 * sc, oy + 48 * sc, ox + 41 * sc, oy + 60 * sc, 1.3, 1.1, () => 16.0);
    capsule(ox + 47 * sc, oy + 48 * sc, ox + 47 * sc, oy + 60 * sc, 1.3, 1.1, () => 16.0);
    capsule(ox + 41 * sc, oy + 60 * sc, ox + 37 * sc, oy + 61.5 * sc, 1.0, 0.7, () => 16.0);
    capsule(ox + 41 * sc, oy + 60 * sc, ox + 44.5 * sc, oy + 61.5 * sc, 1.0, 0.7, () => 16.0);
    capsule(ox + 47 * sc, oy + 60 * sc, ox + 43.5 * sc, oy + 61.5 * sc, 1.0, 0.7, () => 16.0);
    capsule(ox + 47 * sc, oy + 60 * sc, ox + 50.5 * sc, oy + 61.5 * sc, 1.0, 0.7, () => 16.0);

    // 3. Plump magpie torso: glossy jet-black breast/back/rump, stark snowy white belly!
    const bx = ox + 42.5 * sc, by = oy + 39 * sc + bodyBob;
    const brx = 11.3 * sc, bry = 9.9 * sc;
    for (let dy = -Math.ceil(bry); dy <= Math.ceil(bry); dy++) {
      const py = Math.round(by + dy);
      const ny = dy / bry;
      for (let dx = -Math.ceil(brx); dx <= Math.ceil(brx); dx++) {
        const nx = dx / brx;
        if (nx * nx + ny * ny > 1.0) continue;
        const px = Math.round(bx + dx);
        const isBlackChest = ny < -0.20 || (nx > 0.42 && ny < 0.08);
        const isBlackRump = (nx < -0.58 && ny > 0.0) || (ny > 0.65 && nx < 0.1);
        let dens = 0.0;
        if (isBlackChest || isBlackRump) {
          dens = ny < -0.55 ? 8.2 : 14.2;
        } else {
          dens = (ny > 0.50 || nx < -0.35) ? 3.2 : 0.0;
        }
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 4. Pure-white scapular shoulder patch sweeping into rich iridescent engraved wing
    capsule(ox + 44 * sc, oy + 34 * sc + bodyBob, ox + 33 * sc, oy + 39 * sc + bodyBob, 4.4 * sc + 1.5, 2.8 * sc + 1.5, () => 16);
    capsule(ox + 44 * sc, oy + 34 * sc + bodyBob, ox + 33 * sc, oy + 39 * sc + bodyBob, 4.4 * sc, 2.8 * sc, (u, nx, ny) => {
      if (u < 0.36) return ny > 0.42 ? 2.5 : 0.0; // crisp white shoulder patch!
      if (u > 0.80) return 14.5;
      if (ny < -0.38) return 1.5;
      if (ny > 0.40) return 11.2;
      return 6.8;
    });
    for (let k = 0; k < 16; k++) {
      const fx = Math.round(ox + 39 * sc - k * 1.1);
      const fy = Math.round(oy + 37 * sc + k * 0.5 + bodyBob);
      buf[fy * size + fx] = 2;
      buf[(fy + 1) * size + fx] = 2;
    }

    // 5. Glossy jet-black head & straight pointed bill tilting inquisitively
    const hdx = headTilt * 2.4;
    const hdy = -headTilt * 3.0 + bodyBob;
    const hx = ox + 50 * sc + hdx, hy = oy + 27.5 * sc + hdy;
    capsule(ox + 47 * sc, oy + 32 * sc + bodyBob, hx - 2, hy + 4, 5.4 * sc, 4.9 * sc, (u, nx) => nx < -0.3 ? 10.0 : 14.2);

    const hrx = 6.6 * sc, hry = 6.1 * sc;
    for (let dy = -Math.ceil(hry); dy <= Math.ceil(hry); dy++) {
      const py = Math.round(hy + dy);
      for (let dx = -Math.ceil(hrx); dx <= Math.ceil(hrx); dx++) {
        if ((dx / hrx) ** 2 + (dy / hry) ** 2 > 1.0) continue;
        const px = Math.round(hx + dx);
        const dens = (dy < -4 && dx < 4) ? 5.8 : (dy < 1 && dx < 2 ? 10.4 : 14.6);
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Sleek straight pointed bill
    capsule(hx + 5.2 * sc, hy + 0.5 * sc, hx + 12.2 * sc, hy + 1.4 * sc - headTilt * 2.6, 2.3 * sc, 0.7 * sc, (u, nx, ny) => ny < -0.3 ? 5.5 : 14.2);

    // Bright alert eye catchlight ring inside dark head
    const ex = Math.round(hx + 2 * sc), ey = Math.round(hy - 1 * sc);
    buf[(ey - 1) * size + ex - 1] = 1;
    buf[(ey - 1) * size + ex] = 1;
    buf[ey * size + ex - 1] = 1;
    buf[ey * size + ex + 1] = 2;
    buf[(ey + 1) * size + ex] = 2;
    buf[(ey + 1) * size + ex - 2] = 1;

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magpie_mono;
},
function(){
const canary_mono = (() => {
  // カナリア　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.3;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r, px, py);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const breath = Math.sin(phase) * 0.65 * sc;
    const chirp1 = pulse(t, 6, 10, 12, 17);
    const chirp2 = pulse(t, 22, 26, 29, 35);
    const chirp = Math.max(chirp1, chirp2);
    const puff = chirp * 2.4 * sc + Math.max(0, breath) * 0.45;
    const headLift = chirp * 1.4 * sc + breath * 0.35;
    const tailDip = chirp * 2.2 * sc + breath * 0.9;
    const ox = 2, oy = 3;

    buf.fill(0);

    // 1. Delicate slim perched legs & splayed toes (no perch, no notes)
    capsule(ox + 34 * sc, oy + 48 * sc, ox + 33 * sc, oy + 56 * sc, 1.1, 0.9, () => 16.0);
    capsule(ox + 39 * sc, oy + 48 * sc, ox + 39 * sc, oy + 56 * sc, 1.1, 0.9, () => 16.0);
    capsule(ox + 33 * sc, oy + 56.5 * sc, ox + 29 * sc, oy + 57.5 * sc, 0.9, 0.7, () => 16.0);
    capsule(ox + 33 * sc, oy + 56.5 * sc, ox + 36.5 * sc, oy + 57.5 * sc, 0.9, 0.7, () => 16.0);
    capsule(ox + 39 * sc, oy + 56.5 * sc, ox + 35.5 * sc, oy + 57.5 * sc, 0.9, 0.7, () => 16.0);
    capsule(ox + 39 * sc, oy + 56.5 * sc, ox + 42.5 * sc, oy + 57.5 * sc, 0.9, 0.7, () => 16.0);

    // 2. Slender canary tail extending down-left
    capsule(ox + 27 * sc, oy + 42 * sc, ox + 10 * sc, oy + 52 * sc + tailDip, 3.6 * sc, 1.35 * sc, (u, nx, ny) => u > 0.72 ? 8.2 : (ny > 0.35 ? 4.8 : 0.8));

    // 3. Plump luminous canary yellow body (puffs forward when singing!)
    const bx = ox + 35.5 * sc + puff * 0.45;
    const by = oy + 37 * sc;
    const rx = 12.2 * sc + puff * 0.72;
    const ry = 12.3 * sc + puff * 0.22;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      const py = Math.round(by + dy);
      const ny = dy / ry;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx;
        if (nx * nx + ny * ny > 1.0) continue;
        const px = Math.round(bx + dx);
        let dens = 1.0;
        if (ny > 0.62 || nx < -0.62) dens = 6.2;
        else if (ny > 0.25 || nx < -0.25) dens = 2.8;
        else if (nx > 0.2) dens = 0.0;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 4. Neat folded wing with scalloped ink feather ticks
    capsule(ox + 36 * sc, oy + 35 * sc, ox + 22 * sc, oy + 43 * sc, 5.1 * sc + 1.5, 2.0 * sc + 1.5, () => 16);
    capsule(ox + 36 * sc, oy + 35 * sc, ox + 22 * sc, oy + 43 * sc, 5.1 * sc, 2.0 * sc, (u, nx, ny) => ny > 0.50 ? 8.4 : (ny < -0.35 ? 0.6 : 3.2));
    for (let k = 0; k < 4; k++) {
      const fx = Math.round(ox + (31 - k * 2.5) * sc);
      const fy = Math.round(oy + (38 + k * 1.1) * sc);
      buf[fy * size + fx] = 2;
      buf[fy * size + fx + 1] = 2;
      buf[(fy + 1) * size + fx + 1] = 2;
    }

    // 5. Sweet rounded yellow head facing right
    const hx = ox + 43.5 * sc, hy = oy + 23.5 * sc - headLift;
    capsule(ox + 40 * sc, oy + 29 * sc, hx - 2, hy + 4, 6.2 * sc, 5.8 * sc, (u, nx) => nx > 0.3 ? 0.0 : 1.6);
    const hrx = 8.5 * sc, hry = 8.2 * sc;
    for (let dy = -Math.ceil(hry); dy <= Math.ceil(hry); dy++) {
      const py = Math.round(hy + dy);
      const ny = dy / hry;
      for (let dx = -Math.ceil(hrx); dx <= Math.ceil(hrx); dx++) {
        const nx = dx / hrx;
        if (nx * nx + ny * ny > 1.0) continue;
        const px = Math.round(hx + dx);
        let dens = (ny > 0.58 || nx < -0.5) ? 3.2 : (ny < -0.3 ? 0.0 : 0.8);
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 6. Petite crisp pointed conical beak opening & closing twice!
    const open = chirp > 0.32 ? (chirp > 0.72 ? 5.8 : 3.4) : 0;
    capsule(hx + 7.2 * sc, hy - 0.8, hx + 12.6 * sc, hy - 0.8 - open * 0.65, 2.8, 0.9, (u, nx, ny) => ny < -0.2 ? 0.0 : 4.2);
    if (open > 1.2) {
      capsule(hx + 7.8 * sc, hy + 1.5, hx + 10.6 * sc, hy + 1.5, 2.2, 1.4, () => 16);
    }
    capsule(hx + 7.2 * sc, hy + 2.2, hx + 11.8 * sc, hy + 2.2 + open * 0.78, 2.2, 0.8, () => 9.8);

    // Glossy dark eye with crisp catchlight
    const ex = Math.round(hx + 3 * sc), ey = Math.round(hy - 2 * sc);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5.5) buf[(ey + dy) * size + ex + dx] = 2;
      }
    }
    buf[(ey - 1) * size + ex - 1] = 1;

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return canary_mono;
},
function(){
const arowana_mono = (() => {
  // アロワナ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.08;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const jawOpen = pulse(t, 12, 20, 26, 36);
    const bodyGlide = Math.sin(phase) * 2.2;
    const sheenX = 36 + (t / N) * 86;

    buf.fill(0);

    // 1. Long flowing dorsal & anal fins with carved fin rays
    for (let px = 38; px <= 82; px++) {
      const u = (px - 38) / 44;
      const wave = Math.sin(phase * 2 - px * 0.14) * (3.6 * (1 - u * 0.45));
      const spineY = 79 + bodyGlide + Math.sin(phase - px * 0.07) * (2.6 * (1 - u));
      const isRay = (px % 5 === 0);
      const dorsalH = (1 - u * 0.35) * 12.5;
      for (let k = 0; k <= dorsalH; k++) {
        const py = Math.round(spineY - 14.5 * (0.65 + 0.35 * u) - k + wave * (k / dorsalH));
        const dens = isRay ? 14.5 : (k > dorsalH - 2.6 ? 1.0 : 7.8);
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
      const analH = (1 - Math.abs(u - 0.35) * 0.55) * 14.2;
      for (let k = 0; k <= analH; k++) {
        const py = Math.round(spineY + 15 * (0.65 + 0.35 * u) + k + wave * (k / analH) * 0.9);
        const dens = isRay ? 14.5 : (k > analH - 2.6 ? 1.0 : 7.8);
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 2. Broad rounded undulating fan tail fin
    const tailY = 79 + bodyGlide + Math.sin(phase - 38 * 0.07) * 2.6;
    for (let dx = -20; dx <= 5; dx++) {
      const u = (5 - dx) / 25;
      const wave = Math.sin(phase * 2 + u * 2.2) * (4.6 * u);
      const halfH = 8.4 + u * 13.0;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        if (Math.hypot(dx / 21.5, dy / (halfH + 1.5)) > 1.0) continue;
        const px = 40 + dx;
        const py = Math.round(tailY + dy + wave);
        const ray = Math.sin(dy * 0.85) > 0.72;
        const dens = u > 0.80 ? 1.5 : (ray ? 14.5 : 8.0);
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 3. Sleek regal body with bold iconic crescent overlapping dragonfish scales!
    for (let px = 38; px <= 119; px++) {
      const u = (px - 38) / 81;
      const spineY = 79 + bodyGlide + Math.sin(phase - px * 0.07) * (2.6 * (1 - u));
      const topR = 7.5 + Math.sqrt(u) * 9.5 - (u > 0.88 ? (u - 0.88) * 33 : 0);
      const botR = 8.4 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 10.8 + (u > 0.75 ? (1 - u) * 10 : 0);
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const py = Math.round(spineY + dy);
        const ny = dy < 0 ? dy / Math.max(1, topR) : dy / Math.max(1, botR);
        let dens = 2.8;
        if (px < 99) {
          const rowH = 8.0, colW = 10.4;
          const ry = (dy + 17) / rowH;
          const rIdx = Math.floor(ry);
          const rx = (px - 38) / colW + (rIdx & 1) * 0.5;
          const fx = rx - Math.floor(rx);
          const fy = ry - rIdx - 0.5;
          const distCenter = Math.hypot((fx - 0.62) * 1.15, fy);
          if (Math.abs(distCenter - 0.52) < 0.115 && fx < 0.58) {
            dens = 16.0; // crisp woodblock crescent scale rim
          } else if (ny < -0.55) {
            dens = 6.2;
          } else if (ny > 0.66) {
            dens = 0.6;
          } else {
            dens = fx > 0.45 ? 1.0 : 4.2;
          }
          if (Math.abs(px - sheenX + dy * 0.42) < 5.5 && ny < 0.48 && dens < 15) dens = 0.0;
        } else {
          // Metallic gill operculum plates
          dens = ny < -0.45 ? 0.6 : (ny > 0.65 ? 7.2 : 3.2);
          if (Math.abs(px - 100) < 1.5 || (Math.abs(px - 107) < 1.2 && dy > -7 && dy < 8)) dens = 16.0;
        }
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 4. Upper head & iconic upturned lower jaw hinging smoothly open
    const hy = 77 + bodyGlide;
    capsule(112, hy - 6, 128, hy - 4 - jawOpen * 2.3, 8.2, 3.6, (u, nx, ny) => ny < -0.35 ? 0.0 : (ny > 0.4 ? 6.5 : 2.6));
    if (jawOpen > 0.18) {
      capsule(116, hy + 1.5, 126, hy + 2.5, 3.0, 2.0, () => 16.0);
    }
    const jawDrop = jawOpen * 8.0;
    capsule(113, hy + 6, 130, hy - 1 + jawDrop, 7.0, 3.1, (u, nx, ny) => ny > 0.4 ? 10.5 : (ny < -0.3 ? 1.0 : 4.5));

    // Two distinct chin barbels projecting forward-right
    const tipX = 130, tipY = hy - 0.5 + jawDrop;
    capsule(tipX - 1, tipY, tipX + 9, tipY - 5 + jawOpen, 2.0, 1.0, () => 12.0);
    capsule(tipX - 1, tipY + 2, tipX + 8, tipY + 2 + jawOpen * 2.4, 2.0, 1.0, () => 8.5);

    // Sweeping pointed pectoral fin
    const finSwing = Math.sin(phase + 0.8) * 3.0;
    capsule(100, hy + 10, 77, hy + 23 + finSwing, 5.4, 2.1, (u, nx, ny) => u > 0.68 ? 1.2 : (ny > 0.3 ? 11.2 : 6.0));

    // Sharp regal eye with bright iris ring
    const ex = 115, ey = Math.round(hy - 5);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 16) continue;
        buf[(ey + dy) * size + ex + dx] = d > 9 ? 1 : 2;
      }
    }
    buf[(ey - 1) * size + ex - 1] = 1;
    buf[(ey - 1) * size + ex] = 1;

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return arowana_mono;
},
function(){
const bettafish_mono = (() => {
  // ベタ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.15;

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  function plotFin(px, py, u, isRay) {
    const xi = Math.round(px), yi = Math.round(py);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    if (isRay && u > 0.14 && u < 0.92) {
      buf[yi * size + xi] = 2; // crisp woodcut fin ray!
      return;
    }
    // Delicate fan gradient: darker inner base, airy lacy middle, darker band near bright ruffled tip
    let dens = u < 0.25 ? 9.5 : (u < 0.56 ? 4.4 : (u < 0.85 ? 8.2 : 1.0));
    buf[yi * size + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const bloom = 0.72 + 0.28 * Math.sin(phase);
    const bob = Math.sin(phase + 0.6) * 2.4;
    const rootX = 88, rootY = 77 + bob;

    buf.fill(0);

    // 1. Giant spectacular fan tail fin opening & closing smoothly
    const fanHalfAng = 0.92 + bloom * 0.42;
    const fanLen = (27 + bloom * 3.8) * sc;
    const stepsA = 92;
    for (let ia = -stepsA; ia <= stepsA; ia++) {
      const f = ia / stepsA;
      const ang = Math.PI + f * fanHalfAng;
      const ruffle = Math.sin(f * 15.0 + phase) * 2.8;
      const maxR = fanLen * (0.86 + 0.14 * Math.cos(f * 1.3)) + ruffle;
      const isRay = Math.abs(Math.sin(f * 16.0)) < 0.13;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let r = 4; r <= maxR; r += 1.0) {
        const u = r / maxR;
        const swayY = Math.sin(phase - u * 2.1 + f * 1.8) * (5.6 * u);
        plotFin(rootX + ca * r, rootY + sa * r + swayY, u, isRay);
      }
    }

    // 2. Tall billowing dorsal fin sweeping upward-left
    for (let i = 0; i <= 54; i++) {
      const s = i / 54;
      const bx = 99 - s * 23.5;
      const by = 65 + bob + s * 2.6;
      const ang = -1.78 - s * 0.85;
      const len = (13.5 + Math.sin(s * Math.PI) * 5.2 + Math.sin(s * 12 + phase)) * sc;
      const isRay = i % 4 === 0;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let r = 0; r <= len; r += 1.0) {
        const u = r / len;
        const bxOff = Math.sin(phase - u * 2.0) * (3.8 * u);
        plotFin(bx + ca * r + bxOff, by + sa * r, u, isRay);
      }
    }

    // 3. Sweeping billowing anal fin underneath
    for (let i = 0; i <= 56; i++) {
      const s = i / 56;
      const bx = 101 - s * 28;
      const by = 89 + bob - s * 3.2;
      const ang = 1.65 + s * 0.82;
      const len = (14.0 + Math.sin(s * Math.PI) * 6.0 + Math.cos(s * 11 - phase)) * sc;
      const isRay = i % 4 === 0;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let r = 0; r <= len; r += 1.0) {
        const u = r / len;
        const bxOff = Math.sin(phase - u * 2.3 + 0.5) * (4.6 * u);
        plotFin(bx + ca * r + bxOff, by + sa * r, u, isRay);
      }
    }

    // 4. Two long slender pelvic ribbon fins streaming below chest
    for (let k = 0; k < 2; k++) {
      const ox = 112 - k * 5.4;
      const oy = 88 + bob;
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const px = Math.round(ox - u * (19 + k * 4.5) + Math.sin(phase - u * 3.8 + k * 1.1) * (6.0 * u));
        const py = Math.round(oy + u * (32 - k * 4));
        const w = u < 0.6 ? 2 : 1;
        for (let dx = 0; dx <= w; dx++) {
          buf[py * size + px + dx] = (u < 0.45 && dx === 0) ? 1 : 2;
        }
      }
    }

    // 5. Compact streamlined iridescent dark body with gleaming scale dots
    for (let px = 81; px <= 137; px++) {
      const u = (px - 81) / 56;
      const taper = Math.sin(Math.pow(u, 0.75) * Math.PI);
      const topR = 6.9 + taper * 9.4;
      const botR = 6.4 + taper * 8.8;
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const py = Math.round(rootY + dy);
        const ny = dy < 0 ? dy / topR : dy / botR;
        let dens = 9.2 + ny * 3.8;
        if (ny < -0.52) dens = 1.6;
        else if (px < 115 && ((px + dy * 2) % 8 === 0) && dy % 4 === 0 && ny < 0.25) dens = 0.0; // scale sparkle
        if (Math.abs(px - 115) < 1.6 && Math.abs(dy) < 9.5) dens = 16.0; // gill plate seam
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // Delicate rounded teardrop pectoral side fin
    for (let dy = -5; dy <= 6; dy++) {
      for (let dx = -10; dx <= 2; dx++) {
        const d = (dx + 3.5) * (dx + 3.5) * 0.14 + dy * dy * 0.25;
        if (d <= 5.5) {
          const px = 109 + dx, py = Math.round(rootY + 4 + dy + Math.sin(phase) * 1.6);
          buf[py * size + px] = d > 3.6 ? 2 : 1;
        }
      }
    }

    // Gleaming eye with bright ring
    const ex = 125, ey = Math.round(rootY - 3.2);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 11) continue;
        buf[(ey + dy) * size + ex + dx] = d > 6 ? 1 : 2;
      }
    }
    buf[(ey - 1) * size + ex - 1] = 1;

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bettafish_mono;
},
function(){
const nudibranch_mono = (() => {
  // ウミウシ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.26;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  const spots = [
    [28, 35, 2.5, 1.9],
    [36, 33, 2.9, 2.1],
    [44, 35, 2.4, 1.8],
    [31, 41, 2.2, 1.6],
    [40, 40, 2.5, 1.7],
    [50, 39, 1.9, 1.5],
    [22, 41, 2.0, 1.5],
    [15, 43, 1.6, 1.2]
  ];
  const plumeAngles = [-2.5, -2.0, -1.5, -1.0, -0.55];

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const baseY = 47 * sc;
    const ox = 1, oy = 1;

    buf.fill(0);

    // 1. Rear feathery branchial gill plume rosette fluttering gently
    const gx = ox + 19 * sc, gy = oy + 33.5 * sc;
    for (let i = 0; i < plumeAngles.length; i++) {
      const sway = Math.sin(phase - i * 0.7) * 0.16;
      const ang = plumeAngles[i] + sway;
      const len = (8.5 + (i === 2 ? 2.5 : (i === 1 || i === 3 ? 1.5 : 0))) * sc;
      capsule(gx, gy, gx + Math.cos(ang) * len, gy + Math.sin(ang) * len, 2.1 * sc, 1.0 * sc, (u, nx, ny) => u > 0.7 ? 0.6 : (ny > 0.25 ? 8.5 : 3.2));
    }

    // 2. Two cute swaying ringed rhinophore antennae on right head
    const swayF = Math.sin(phase) * 0.22;
    const swayB = Math.sin(phase + 0.8) * 0.18;
    capsule(ox + 51.5 * sc, oy + 31.5 * sc, ox + (55.5 + swayB * 6) * sc, oy + 19.5 * sc, 2.0 * sc, 1.1 * sc, (u) => u > 0.7 ? 0.5 : 7.5);
    capsule(ox + 48 * sc, oy + 32.5 * sc, ox + (50.5 + swayF * 7) * sc, oy + 19 * sc, 2.2 * sc, 1.2 * sc, (u) => u > 0.75 ? 0.4 : (Math.sin(u * 18) > 0.35 ? 1.5 : 9.8));

    // 3. Plump dark-blue sea slug dome so crisp white spots shine brightly!
    const xStart = Math.round(ox + 9 * sc), xEnd = Math.round(ox + 60 * sc);
    for (let px = xStart; px <= xEnd; px++) {
      const u = (px - xStart) / (xEnd - xStart);
      const arch = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const topY = oy + baseY - (4.0 + arch * 14.5) * sc;
      const footY = oy + baseY + sc;
      for (let py = Math.round(topY); py <= Math.round(footY); py++) {
        const v = (py - topY) / Math.max(1, footY - topY);
        const dens = v > 0.78 ? 13.0 : (v > 0.5 ? 10.6 : (v < 0.2 ? 5.2 : 8.6));
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 4. Crisp snowy-white ink-rimmed oval dorsal spots
    for (const [sx0, sy0, rx0, ry0] of spots) {
      const sx = ox + sx0 * sc, sy = oy + sy0 * sc;
      const rx = rx0 * sc, ry = ry0 * sc;
      for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
        const py = Math.round(sy + dy);
        for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (d <= 1.25) buf[py * size + Math.round(sx + dx)] = d > 0.82 ? 2 : 1;
        }
      }
    }

    // 5. Vivid luminous white wavy undulating mantle skirt border along entire bottom edge
    const skStart = Math.round(ox + 8 * sc), skEnd = Math.round(ox + 61 * sc);
    for (let px = skStart; px <= skEnd; px++) {
      const u = (px - skStart) / (skEnd - skStart);
      const wave = Math.sin(u * Math.PI * 6.5 - phase) * 2.2 * sc;
      const skirtMidY = oy + baseY + wave * 0.85;
      const skirtH = (3.2 + Math.sin(u * Math.PI) * 1.4) * sc;
      // Crisp dark seam separating blue dome from yellow-white skirt
      const topSeam = Math.round(skirtMidY - skirtH);
      buf[topSeam * size + px] = 2;
      buf[(topSeam - 1) * size + px] = 2;
      for (let dy = -Math.floor(skirtH) + 1; dy <= Math.ceil(skirtH); dy++) {
        const py = Math.round(skirtMidY + dy);
        if (py >= size - 4) continue;
        const dens = dy > skirtH - 2.6 ? 5.2 : 0.0;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nudibranch_mono;
},
function(){
const seacucumber_mono = (() => {
  // ナマコ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.2;

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  const bumps = [
    [0.14, -0.76, 2.0], [0.29, -0.86, 3.2], [0.45, -0.82, 2.3], [0.60, -0.87, 3.1], [0.76, -0.76, 2.1], [0.87, -0.62, 1.8],
    [0.21, -0.34, 2.7], [0.38, -0.36, 2.0], [0.54, -0.32, 3.0], [0.70, -0.28, 2.3], [0.82, -0.20, 1.9],
    [0.26, 0.14, 2.1], [0.45, 0.18, 2.6], [0.63, 0.15, 2.0]
  ];

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const stretch = Math.sin(phase);
    const leftX = (9 + (stretch < 0 ? -stretch * 3.0 : 0)) * sc;
    const rightX = (60 + (stretch > 0 ? stretch * 4.5 : -stretch * 0.5)) * sc;
    const len = rightX - leftX;
    const midY = (39 - stretch * 1.4) * sc;
    const baseFootY = 48.5 * sc;

    buf.fill(0);

    // 1. Row of cute pale rippling tube feet (kankaku) along belly
    for (let i = 0; i < 9; i++) {
      const u = 0.14 + (i / 8) * 0.72;
      const fx = leftX + u * len;
      const footWave = Math.sin(phase * 2 - i * 0.95);
      const stepX = footWave * 2.8;
      const footLen = (4.2 - Math.max(0, footWave) * 1.1) * sc;
      const yTop = baseFootY - 3;
      const yBot = yTop + footLen;
      for (let py = Math.round(yTop); py <= Math.round(yBot); py++) {
        const vv = (py - yTop) / Math.max(1, yBot - yTop);
        const cx = Math.round(fx + stepX * vv);
        for (let dx = -2; dx <= 2; dx++) {
          buf[py * size + cx + dx] = Math.abs(dx) === 2 ? 2 : 1;
        }
      }
    }

    // 2. Plump thick curved cylindrical sea cucumber torso with peristalsis wrinkles
    for (let px = Math.round(leftX); px <= Math.round(rightX); px++) {
      const u = (px - leftX) / Math.max(1, len);
      const endRound = Math.pow(Math.max(0.02, Math.sin(u * Math.PI)), 0.34);
      const hump = stretch < 0 ? -stretch * 3.0 * Math.sin(u * Math.PI) : 0;
      const topR = (10.5 + hump) * endRound * sc;
      const botR = (9.2 - stretch * 0.6) * endRound * sc;
      const cy = midY - Math.sin(u * Math.PI) * (2.6 + hump * 0.45) * sc;
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const py = Math.round(cy + dy);
        const ny = dy < 0 ? dy / Math.max(1, topR) : dy / Math.max(1, botR);
        let dens = 7.4;
        if (ny > 0.72) dens = 1.6; // pale underside rim
        else if (ny > 0.45) dens = 11.4;
        else if (ny < -0.58) dens = 3.2;
        if (stretch < -0.25 && Math.sin(u * 26) > 0.75 && ny > -0.3 && ny < 0.5) dens += 3.5;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 3. Tactile rounded fleshy papillae bumps studding back & sides
    for (const [bu, bv, br0] of bumps) {
      const bx = leftX + bu * len;
      const hump = stretch < 0 ? -stretch * 3.0 * Math.sin(bu * Math.PI) : 0;
      const cy = midY - Math.sin(bu * Math.PI) * (2.6 + hump * 0.45) * sc;
      const by = cy + bv * (10.5 + hump) * sc;
      const br = br0 * sc;
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(by + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy * 0.92);
          if (d > br) continue;
          const px = Math.round(bx + dx);
          if (d > br - 1.7 && (dy > 0 || dx > 0)) buf[py * size + px] = 2; // dark base shadow
          else if (dy < -br * 0.15 && dx < br * 0.2) buf[py * size + px] = 1; // crisp wet highlight tip
          else buf[py * size + px] = bayer[py & 3][px & 3] < (bv > 0 ? 7.8 : 4.8) ? 2 : 1;
        }
      }
    }

    // 4. Recessed oral mouth ring on right front tip
    const mx = Math.round(rightX - 3.5), my = Math.round(midY + 3);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) buf[(my + dy) * size + mx + dx] = 2;
      }
    }

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seacucumber_mono;
},
function(){
const waterbug_mono = (() => {
  // タガメ　12fps・48コマ
  const size = 160;
  const N = 48;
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
  const out = new Uint8Array(size * size);
  const sc = 2.18;

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          const dens = shadeFn(u, dx / r, dy / r);
          buf[row + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function applyOutline() {
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2] ||
          buf[i - size - 1] || buf[i - size + 1] || buf[i + size - 1] || buf[i + size + 1]
        ) {
          out[i] = 2;
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const kick = Math.sin(phase);
    const snap = pulse(t, 10, 15, 22, 30);
    const cx = 75 + kick * 2.4;
    const cy = 80;

    buf.fill(0);

    // 1. Slender middle walking legs splayed clearly sideways
    for (const side of [-1, 1]) {
      const kx = cx + 4.5 * sc, ky = cy + side * 16.5 * sc;
      capsule(cx + sc, cy + side * 9 * sc, kx, ky, 1.8 * sc, 1.3 * sc, (u, nx, ny) => ny * side < 0 ? 1.4 : 9.6);
      capsule(kx, ky, cx - 10.5 * sc, cy + side * 22.0 * sc, 1.3 * sc, 0.8 * sc, (u) => u > 0.7 ? 13.0 : 5.8);
    }

    // 2. Broad oar-like hind swimming legs kicking back in unison (with crisp fringe ticks!)
    const oarSweep = kick * 0.42;
    for (const side of [-1, 1]) {
      const hipX = cx - 7 * sc, hipY = cy + side * 8 * sc;
      const ang1 = side * (2.15 + oarSweep * 0.7);
      const kneeX = hipX + Math.cos(ang1) * 9.5 * sc;
      const kneeY = hipY + Math.sin(ang1) * 9.5 * sc;
      capsule(hipX, hipY, kneeX, kneeY, 2.2 * sc, 1.8 * sc, (u, nx, ny) => ny * side < 0 ? 2.0 : 9.0);

      const ang2 = side * (2.42 + oarSweep * 1.0);
      const footX = kneeX + Math.cos(ang2) * 10.5 * sc;
      const footY = kneeY + Math.sin(ang2) * 10.5 * sc;
      capsule(kneeX, kneeY, footX, footY, 2.4 * sc, 1.0 * sc, (u, nx, ny) => (Math.abs(ny) > 0.62 && u > 0.25) ? 1.2 : (ny * side < 0 ? 2.2 : 9.4));
    }

    // 3. Large dramatic sickle-shaped raptorial front grasping claws
    const clawClose = snap * 0.44;
    for (const side of [-1, 1]) {
      const sx = cx + 9.5 * sc, sy = cy + side * 5.5 * sc;
      const eAng = side * (0.68 - clawClose * 0.55);
      const ex = sx + Math.cos(eAng) * 10.5 * sc;
      const ey = sy + Math.sin(eAng) * 10.5 * sc;
      capsule(sx, sy, ex, ey, 3.3 * sc, 2.6 * sc, (u, nx, ny) => ny * side < -0.25 ? 1.0 : (ny * side > 0.42 ? 12.2 : 6.4));

      const midX = ex + Math.cos(side * (0.04 - clawClose * 0.55)) * 6.0 * sc;
      const midY = ey + Math.sin(side * (0.04 - clawClose * 0.55)) * 6.0 * sc;
      const tipX = midX + Math.cos(side * (-0.56 - clawClose * 0.62)) * 5.8 * sc;
      const tipY = midY + Math.sin(side * (-0.56 - clawClose * 0.62)) * 5.8 * sc;
      capsule(ex, ey, midX, midY, 1.85 * sc, 1.3 * sc, () => 2.5);
      capsule(midX, midY, tipX, tipY, 1.3 * sc, 0.7 * sc, (u) => u > 0.55 ? 15.0 : 4.2);
    }

    // 4. Broad flattened oval chitin carapace & overlapping hemelytra wings!
    const x0 = Math.round(cx - 19 * sc), x1 = Math.round(cx + 9 * sc);
    for (let px = x0; px <= x1; px++) {
      const u = (px - x0) / (x1 - x0);
      const halfW = 11.8 * sc * Math.pow(Math.max(0.02, Math.sin(u * Math.PI * 0.88 + 0.12)), 0.55);
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        const py = Math.round(cy + dy);
        const v = dy / Math.max(1, halfW);
        let dens = v < -0.25 ? 4.4 : (v > 0.35 ? 9.8 : 7.0);
        if (Math.abs(v) > 0.86) dens = 1.0; // pale ochre rim bevel
        else if (Math.abs(v) > 0.72) dens = 11.4;
        // Entomological engraved wing seams
        if (u > 0.15 && u < 0.72 && Math.abs(dy) < 1.6) dens = 16.0;
        if (Math.abs(u - 0.34 - Math.abs(v) * 0.18) < 0.04) dens = 16.0;
        if (u > 0.34 && u < 0.78 && Math.abs(Math.abs(v) - 0.38) < 0.045) dens = 13.5;
        if (u > 0.62 && Math.abs(Math.abs(v) - (u - 0.62) * 1.45) < 0.085) dens = 16.0; // triangular scutellum
        if (u > 0.45 && u < 0.72 && v > -0.58 && v < -0.32) dens = 0.0; // chitin highlight
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 5. Trapezoidal pronotum armor plate
    const px0 = Math.round(cx + 5 * sc), px1 = Math.round(cx + 13.5 * sc);
    for (let px = px0; px <= px1; px++) {
      const u = (px - px0) / (px1 - px0);
      const halfW = (9.8 - u * 3.8) * sc;
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        const py = Math.round(cy + dy);
        const v = dy / Math.max(1, halfW);
        let dens = v < -0.25 ? 4.2 : 8.2;
        if (u < 0.16 || Math.abs(dy) < 1.2) dens = 16.0;
        else if (Math.abs(v) > 0.84) dens = 1.0;
        else if (u > 0.35 && u < 0.7 && v > -0.6 && v < -0.3) dens = 0.0;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }

    // 6. Small triangular head & glossy bead-like compound eyes
    capsule(cx + 13 * sc, cy, cx + 18.5 * sc, cy, 3.8 * sc, 1.3 * sc, (u, nx, ny) => ny < -0.2 ? 3.8 : 9.4);
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + 15 * sc), ey = Math.round(cy + side * 3.0 * sc);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) buf[(ey + dy) * size + ex + dx] = 2;
      }
      if (side < 0) buf[(ey - 1) * size + ex - 1] = 1;
    }

    // Tiny breathing siphon nub at rear tip
    capsule(cx - 20.5 * sc, cy, cx - 18.5 * sc, cy, 1.8, 1.5, () => 15.0);

    applyOutline();
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return waterbug_mono;
}
]);
