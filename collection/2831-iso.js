window.pixelBatch("2831-iso",[
function(){
const suspenders_iso = (() => {
  // サスペンダー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n0", "n1", "n2", "n3", "l0", "l1", "s0", "s1", "s2", "sp", "br"];
  const colors = {
    K: "#16162a",
    n0: "#162248", n1: "#243872", n2: "#38549c", n3: "#5c7ac0",
    l0: "#663820", l1: "#9c5c34",
    s0: "#68768c", s1: "#acb8ce", s2: "#e2ecf8", sp: "#fffefc", br: "#cea23a"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }

  function drawClip(x0, y0, z0, tilt, glint) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let ly = 0; ly <= 11.5; ly += 0.6) {
      const hw = ly < 3.0 ? 2.8 : (ly < 7.8 ? 3.8 : 3.2);
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        let c = idx.s1;
        if (ly < 2.2) c = idx.s0;
        else if (lx > 1.2 || ly > 9.5) c = idx.s0;
        else if (lx < -1.2 && ly < 7.5) c = idx.s2;
        if (glint && ly > 3.2 && ly < 6.2 && lx < 0.2) c = idx.sp;
        if (ly > 9.6 && Math.abs(Math.abs(lx) - 1.2) < 0.6) c = idx.K;
        const wx = x0 + (lx * ct - ly * st);
        const wy = y0 + (lx * st + ly * ct);
        plot3(wx, wy, z0 + 1.1, c);
        plot3(wx, wy, z0 - 0.6, idx.s0);
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stretch = Math.sin(ph) * 2.8;
    const sway = Math.sin(ph - 0.5) * 1.8;

    // 1. Curved top shoulder loops curving back in 3D space!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 38; i++) {
        const a = (i / 38) * Math.PI; // 0 front -> PI back
        const sy = -18.5 - Math.sin(a) * 10.5;
        const sz = Math.cos(a) * 8.5;
        for (let w = -2.6; w <= 2.6; w += 0.6) {
          plot3(side * 15.8 + w, sy, sz, sz < 0 ? idx.n0 : (w < -0.6 ? idx.n3 : (w > 1.2 ? idx.n0 : idx.n2)));
        }
      }
      // Subtle short rear strap stub visible behind front X
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const bx = side * 15.8 * (1 - u);
        const by = -18.5 + u * 19.0;
        for (let w = -2.2; w <= 2.2; w += 0.7) plot3(bx + w, by, -8.2, idx.n0);
      }
    }

    // 2. Front X-crossed navy elastic straps (thick 3D ribbons!)
    for (let i = 0; i <= 68; i++) {
      const u = i / 68;
      const sy = -19.0 + u * (38.0 + stretch);
      const rib = (i % 4 === 0);
      // Left-to-right (back)
      const lx = -15.8 + u * 31.6;
      for (let w = -2.6; w <= 2.6; w += 0.6) {
        plot3(lx + w, sy, 8.2, w > 1.2 ? idx.n0 : (w < -1.2 ? idx.n2 : (rib ? idx.n0 : idx.n1)));
        plot3(lx + w, sy, 7.2, idx.n0);
      }
      // Right-to-left (front overlapping!)
      const rx = 15.8 - u * 31.6;
      for (let w = -2.6; w <= 2.6; w += 0.6) {
        plot3(rx + w, sy, 9.0, w > 1.2 ? idx.n0 : (w < -1.2 ? idx.n3 : (rib ? idx.n1 : idx.n2)));
        plot3(rx + w, sy, 8.0, idx.n0);
      }
    }

    // 3. Stitched brown leather X-cross patch at center intersection + brass rivets!
    const py0 = -0.2 + stretch * 0.5;
    for (let dy = -5.2; dy <= 5.2; dy += 0.6) {
      for (let dx = -5.2; dx <= 5.2; dx += 0.6) {
        if (Math.abs(dx) + Math.abs(dy) <= 7.2) {
          const rim = Math.abs(dx) > 4.2 || Math.abs(dy) > 4.2;
          plot3(dx, py0 + dy, 9.9, rim ? idx.l0 : (dx + dy < 0 ? idx.l1 : idx.l0));
        }
      }
    }
    for (const [rx, ry] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
      plot3(rx, py0 + ry, 10.4, idx.br);
    }

    // 4. Brass adjuster buckles & gleaming silver alligator clips swaying!
    const adjY = 11.0 + stretch * 0.72;
    for (const side of [-1, 1]) {
      const ax = side * 9.8;
      for (let dx = -3.4; dx <= 3.4; dx += 0.6) {
        plot3(ax + dx, adjY, 9.8, idx.br);
        plot3(ax + dx, adjY + 1.4, 9.8, idx.l0);
      }
    }
    const clipY = 18.0 + stretch;
    const gL = (t % 24 >= 4 && t % 24 <= 11);
    const gR = (t % 24 >= 16 && t % 24 <= 23);
    drawClip(-15.8 + sway * 0.6, clipY, 8.8, sway * 0.09, gL);
    drawClip(15.8 - sway * 0.6, clipY, 8.8, -sway * 0.09, gR);

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return suspenders_iso;
},
function(){
const chefcoat_iso = (() => {
  // コックコート　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "w0", "w1", "w2", "w3", "b0", "b1", "gl"];
  const colors = {
    K: "#1c1c30",
    w0: "#869ac2", w1: "#bacce8", w2: "#e8f0fc", w3: "#fffefc",
    b0: "#586686", b1: "#a4b2cc", gl: "#fffff0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.50 + rz2 * 0.73;
  }
  function whiteSh(l) {
    if (l > 0.46) return idx.w3;
    if (l > 0.14) return idx.w2;
    if (l > -0.22) return idx.w1;
    return idx.w0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.8;
    const shineBtn = ((t / N) * 10) % 10;

    // 1. Hollow dark mandarin stand collar + opening cavity
    for (let r = 0; r <= 7.8; r += 0.7) {
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2;
        plot3(Math.cos(a) * r, -24.0, Math.sin(a) * r * 0.70, idx.b0);
      }
    }
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      const y = -27.2 + s * 6.4;
      for (let j = 0; j < 76; j++) {
        const a = (j / 76) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        plot3(ca * (8.4 + s * 1.2), y, sa * (6.2 + s * 0.9), (s < 0.12 || s > 0.88) ? idx.w0 : whiteSh(lightOf(ca, -0.2, sa)));
      }
    }

    // 2. Crisp double-breasted white chef jacket torso
    for (let i = 0; i <= 92; i++) {
      const s = i / 92;
      const y = -21.5 + s * 46.5;
      const sh = sway * 0.4 * Math.pow(Math.max(0, (s - 0.5) / 0.5), 1.4);
      const rx = s < 0.14 ? 12.6 + (s / 0.14) * 3.8 : 16.4;
      const rz = s < 0.14 ? 8.8 + (s / 0.14) * 1.8 : 10.6;
      for (let j = 0; j < 114; j++) {
        const a = (j / 114) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = whiteSh(lightOf(ca, s < 0.1 ? -0.45 : 0.05, sa));
        // Double-breasted diagonal front flap seam
        const flap = s < 0.2 ? 0.12 + s * 1.65 : 0.45;
        if (sa > 0.45) {
          if (Math.abs(ca - flap) < 0.04) c = idx.K;
          else if (ca > flap - 0.12 && ca < flap) c = idx.w3;
          else if (ca > flap && ca < flap + 0.10) c = idx.w1;
        }
        // Small breast welt pocket (viewer right)
        if (sa > 0.45 && s > 0.25 && s < 0.29 && ca > 0.52 && ca < 0.78) c = s < 0.27 ? idx.w3 : idx.w0;
        if (s > 0.94) c = idx.w0;
        plot3(ca * rx + sh, y, sa * rz, c);
      }
    }

    // 3. Turned-up / rolled cuff white sleeves swaying gently
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const ax = side * (15.4 + u * 8.4) + sway * 0.85 * Math.pow(u, 1.45);
        const ay = -17.5 + u * 33.5;
        const az = u * 2.5;
        const isCuff = u > 0.80;
        const rx = (5.4 - u * 0.7) + (isCuff ? 0.9 : 0);
        const rz = (5.0 - u * 0.6) + (isCuff ? 0.8 : 0);
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8);
          let c = (u > 0.79 && u < 0.83) ? idx.w0 : whiteSh(l);
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
    }

    // 4. Two parallel vertical columns of round chef buttons with shifting pale glow!
    const btnS = [0.22, 0.37, 0.52, 0.67, 0.82];
    for (let i = 0; i < btnS.length; i++) {
      const s = btnS[i];
      const by = -21.5 + s * 46.5;
      const sh = sway * 0.4 * Math.pow(Math.max(0, (s - 0.5) / 0.5), 1.4);
      for (const [bx0, lit] of [[-4.2 + sh, Math.abs(shineBtn - i) < 1.0], [4.0 + sh, Math.abs(shineBtn - (i + 0.5)) < 1.0]]) {
        const p = proj(bx0, by, 10.6);
        const bx = Math.round(p[0]), bby = Math.round(p[1]);
        put(bx, bby, p[2] + 1.8, lit ? idx.gl : idx.b1);
        put(bx + 1, bby, p[2] + 1.8, idx.b0);
        put(bx, bby + 1, p[2] + 1.8, idx.b0);
        put(bx + 1, bby + 1, p[2] + 1.8, idx.b0);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chefcoat_iso;
},
function(){
const labcoat_iso = (() => {
  // 白衣　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "w0", "w1", "w2", "w3", "in"];
  const colors = {
    K: "#1c1e32",
    w0: "#7e92bc", w1: "#b0c4e2", w2: "#e4eefa", w3: "#fffefc", in: "#62769e"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.30), sinP = Math.sin(0.30);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.50 + rz2 * 0.73;
  }
  function whiteSh(l) {
    if (l > 0.46) return idx.w3;
    if (l > 0.14) return idx.w2;
    if (l > -0.22) return idx.w1;
    return idx.w0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flare = (Math.sin(ph) * 0.5 + 0.5) * 4.8;

    // 1. Hollow inner back panel visible inside open front V & billowing lower gap!
    for (let i = 0; i <= 92; i++) {
      const s = i / 92;
      const y = -26.0 + s * 55.0;
      const gap = s < 0.34 ? 6.2 : 6.2 + (s - 0.34) * (10 + flare);
      for (let x = -gap * 0.85; x <= gap * 0.85; x += 0.9) {
        plot3(x, y, -7.2, s < 0.22 ? idx.in : idx.w0);
      }
    }

    // 2. Open-front long white lab coat body billowing smoothly outward!
    for (let i = 0; i <= 112; i++) {
      const s = i / 112;
      const y = -26.0 + s * 55.5;
      const skirtF = s > 0.36 ? Math.pow((s - 0.36) / 0.64, 1.3) * (5.2 + flare) : 0;
      const rx = 13.0 + (s < 0.16 ? s * 6.0 : 0) + skirtF;
      const rz = 8.4 + skirtF * 0.55;
      const openCa = s < 0.36 ? Math.max(0.16, (0.36 - s) * 0.9 + 0.16) : 0.16 + Math.pow((s - 0.36) / 0.64, 1.3) * (0.22 + flare * 0.045);
      for (let j = 0; j < 118; j++) {
        const a = (j / 118) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Open front gap!
        if (sa > 0.42 && Math.abs(ca) < openCa) continue;
        let c = whiteSh(lightOf(ca, s < 0.08 ? -0.4 : 0.04, sa));
        // Chest pocket (viewer right)
        if (sa > 0.42 && s > 0.25 && s < 0.39 && ca > 0.36 && ca < 0.72) {
          c = s < 0.27 ? idx.w0 : (ca < 0.40 || ca > 0.68 || s > 0.37 ? idx.w1 : c);
        }
        // Two big hip patch pockets!
        if (sa > 0.42 && s > 0.56 && s < 0.78 && Math.abs(Math.abs(ca) - 0.58) < 0.20) {
          c = s < 0.59 ? idx.w0 : (Math.abs(Math.abs(ca) - 0.58) > 0.17 || s > 0.75 ? idx.w1 : c);
        }
        if (s > 0.96) c = idx.w0;
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 3. Long clean white sleeves
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const ax = side * (13.8 + u * 10.6) + side * flare * 0.22 * u * u;
        const ay = -21.5 + u * 38.0;
        const az = u * 2.8;
        const rx = 5.0 - u * 0.65, rz = 4.6 - u * 0.55;
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          plot3(ax + ca * rx, ay, az + sa * rz, whiteSh(lightOf(ca * 0.8, -0.1, sa * 0.8)));
        }
      }
    }

    // 4. Notched tailored coat lapels & two subtle buttons
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 32; i++) {
        const k = i / 32;
        const y = -26.5 + k * 20.0;
        const x0 = side * Math.max(2.0, (1 - k) * 6.2);
        const x1 = side * (6.2 + (k < 0.5 ? k * 7.8 : (1 - k) * 8.2));
        for (let s = 0; s <= 1; s += 0.14) {
          const px = x0 + (x1 - x0) * s;
          plot3(px, y, 8.8 - Math.abs(px) * 0.14, s < 0.15 || s > 0.88 ? idx.w0 : (side === -1 ? idx.w3 : idx.w1));
        }
      }
    }
    plot3(-3.2, -3.5, 9.2, idx.w0);
    plot3(-3.6, 4.5, 10.2, idx.w0);

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return labcoat_iso;
},
function(){
const happicoat_iso = (() => {
  // 法被　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "i0", "i1", "i2", "r0", "r1", "r2", "w0", "w1", "w2"];
  const colors = {
    K: "#161228",
    i0: "#14204a", i1: "#223678", i2: "#3652a2",
    r0: "#92162a", r1: "#d8283c", r2: "#fc626c",
    w0: "#a4b8dc", w1: "#e8f0fc", w2: "#fffefc"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.32), sinY = Math.sin(-0.32);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.50 + rz2 * 0.73;
  }
  function indSh(l) {
    if (l > 0.25) return idx.i2;
    if (l > -0.22) return idx.i1;
    return idx.i0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 2.8;

    // 1. Hollow dark inner neck cavity
    for (let r = 0; r <= 7.8; r += 0.75) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -24.0, Math.sin(a) * r * 0.65, idx.i0);
      }
    }

    // 2. Square-cut indigo happi body with bold cresting white waves along bottom hem!
    for (let i = 0; i <= 98; i++) {
      const s = i / 98;
      const y = -25.0 + s * 51.0;
      const su = Math.max(0, (s - 0.56) / 0.44);
      const rx = 14.5 + su * 2.6;
      const rz = 9.0 + su * 1.6;
      const skSway = Math.sin(ph - su * 1.1) * 2.2 * su;
      for (let j = 0; j < 114; j++) {
        const a = (j / 114) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, s < 0.08 ? -0.4 : 0.04, sa);
        let c = indSh(l);
        // Rolling white festival waves along hem!
        const w1 = 0.72 + Math.sin(a * 6 + 0.5) * 0.055;
        const w2 = 0.85 + Math.sin(a * 6 - 1.1) * 0.05;
        if ((s > w1 && s < w1 + 0.052) || (s > w2 && s < w2 + 0.052) || s > 0.94) {
          c = l < -0.15 ? idx.w0 : (l > 0.3 ? idx.w2 : idx.w1);
        } else if (s > w1 + 0.052 && s < w2) {
          c = idx.i0;
        }
        if (s > 0.56 && sa > 0.86 && Math.abs(ca - 0.16) < 0.04) c = idx.K;
        plot3(ca * rx + skSway, y, sa * rz, c);
      }
    }

    // 3. Wide boxy festival sleeves flapping spiritedly with white wave arcs!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 52; i++) {
        const u = i / 52;
        const y = -22.5 + u * 26.5;
        const flDx = side * Math.sin(ph - u * 1.4) * 2.2 * u;
        const flDy = Math.sin(ph - (side === 1 ? 0 : 0.6)) * 2.0 * u;
        const xEnd = side * 29.0 + flDx;
        for (let k = 0; k <= 28; k++) {
          const v = k / 28;
          const x = side * 14.2 + v * (xEnd - side * 14.2);
          const wv = 0.72 + Math.sin(v * 5.0) * 0.08;
          const thick = 3.2 - v * 0.6;
          for (let h = -1; h <= 1; h += 0.5) {
            let c = indSh(lightOf(side * 0.2, h > 0 ? 0.0 : -0.2, h));
            if (u > wv && u < wv + 0.11) c = side === 1 ? idx.w0 : idx.w2;
            else if (u >= wv + 0.11) c = idx.i0;
            plot3(x, y + flDy * v, h * thick, v < 0.07 ? idx.K : c);
          }
        }
      }
    }

    // 4. Bold crimson-red festival collar lapels (left-over-right Y-overlap!)
    for (let j = 0; j < 64; j++) {
      const a = (j / 64) * Math.PI * 2;
      if (Math.sin(a) > 0.2) continue;
      plot3(Math.cos(a) * 8.4, -25.2, Math.sin(a) * 6.0, idx.r1);
      plot3(Math.cos(a) * 9.0, -24.0, Math.sin(a) * 6.4, idx.r2);
    }
    for (let i = 0; i <= 38; i++) {
      const k = i / 38;
      const y = -25.0 + k * 24.0;
      if (k < 0.72) {
        const rx = 6.8 - k * 11.0;
        for (let w = 0; w <= 3.2; w += 0.65) plot3(rx + w, y, 9.2, w < 0.8 ? idx.r2 : (w > 2.4 ? idx.r0 : idx.r1));
      }
      const lx = -6.8 + k * 11.2;
      for (let w = -1.0; w <= 3.0; w += 0.65) plot3(lx + w, y, 9.7, w > 2.4 ? idx.K : (w < 0.4 ? idx.r2 : (w > 1.6 ? idx.r0 : idx.r1)));
    }

    // 5. Crisp thin white waist sash (himo) with bow & fluttering tails!
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const y = -2.0 + s * 3.8;
      for (let j = 0; j < 92; j++) {
        const a = (j / 92) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        plot3(ca * 15.2, y, sa * 9.6, (s < 0.22 && ca < 0.3) ? idx.w2 : (s > 0.78 || ca > 0.5 ? idx.w0 : idx.w1));
      }
    }
    for (let dy = -2.2; dy <= 2.2; dy += 0.55) {
      for (let dx = -3.4; dx <= 3.4; dx += 0.55) {
        if (Math.abs(dx) * 0.8 + Math.abs(dy) <= 3.4) plot3(dx, 0.2 + dy, 10.2, dy < 0 ? idx.w2 : (dy > 1 ? idx.w0 : idx.w1));
      }
    }
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const lx = -2.0 - u * 4.0 + flap * u * 1.15;
      const rx = 2.0 + u * 4.4 + flap * u * 1.3;
      plot3(lx, 1.8 + u * 16.5, 10.5 + u * 1.5, idx.w2); plot3(lx + 1.0, 1.8 + u * 16.5, 10.4 + u * 1.5, idx.w1);
      plot3(rx, 1.8 + u * 16.5, 10.4 + u * 1.4, idx.w1); plot3(rx + 1.0, 1.8 + u * 16.5, 10.3 + u * 1.4, idx.w0);
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return happicoat_iso;
},
function(){
const parka_iso = (() => {
  // マウンテンパーカー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n0", "n1", "n2", "y0", "y1", "y2", "y3", "z0", "z1", "in"];
  const colors = {
    K: "#161626",
    n0: "#162248", n1: "#243872", n2: "#3a569c",
    y0: "#a46c12", y1: "#dea21c", y2: "#face36", y3: "#ffec80",
    z0: "#282c3a", z1: "#a2aec6", in: "#0e162e"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 42;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.50 + rz2 * 0.73;
  }
  function navySh(l) { return l > 0.25 ? idx.n2 : (l > -0.22 ? idx.n1 : idx.n0); }
  function yelSh(l) { return l > 0.45 ? idx.y3 : (l > 0.12 ? idx.y2 : (l > -0.22 ? idx.y1 : idx.y0)); }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 2.6;
    const cordSway = Math.sin(ph - 0.7) * 3.0;

    // 1. Sporty structured navy hood with dark hollow cavity
    for (let i = 0; i <= 36; i++) {
      const th = (i / 36) * Math.PI * 0.85;
      const r = Math.sin(th) * 12.2;
      const y = -19.5 - Math.cos(th) * 12.2;
      for (let j = 0; j < 76; j++) {
        const a = (j / 76) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (sa > 0.35 && y > -27.0 && Math.abs(ca * r) < 7.2) continue;
        plot3(ca * r, y, sa * r * 0.82 - 1.5, navySh(lightOf(ca, -Math.cos(th), sa)));
      }
    }
    for (let dy = -6.0; dy <= 5.5; dy += 0.75) {
      for (let dx = -7.0; dx <= 7.0; dx += 0.75) {
        if ((dx / 7.0) ** 2 + (dy / 6.0) ** 2 <= 1.0) plot3(dx, -22.0 + dy, 0.5, idx.in);
      }
    }

    // 2. Color-blocked navy yoke/hem + bright yellow body torso!
    for (let i = 0; i <= 96; i++) {
      const s = i / 96;
      const y = -18.0 + s * 46.0;
      const sh = flap * Math.pow(Math.max(0, (s - 0.42) / 0.58), 1.4);
      const rx = 15.8 + (s > 0.7 ? (s - 0.7) * 5.0 : 0);
      const rz = 10.2 + (s > 0.7 ? (s - 0.7) * 2.5 : 0);
      const isNavy = (s < 0.28) || (s > 0.78);
      const isSeam = Math.abs(s - 0.28) < 0.02 || Math.abs(s - 0.78) < 0.02;
      for (let j = 0; j < 114; j++) {
        const a = (j / 114) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, s < 0.08 ? -0.35 : 0.05, sa);
        let c = isSeam ? idx.K : (isNavy ? navySh(l) : yelSh(l));
        // Black waterproof zipper down front center
        if (sa > 0.90 && Math.abs(ca) < 0.065) c = idx.z0;
        // Side waterproof zipper pockets
        if (sa > 0.40 && s > 0.54 && s < 0.72 && Math.abs(Math.abs(ca) - (0.64 - (s - 0.54) * 0.4)) < 0.045) c = idx.z0;
        // Chest waterproof zipper pocket (viewer right)
        if (sa > 0.45 && s > 0.36 && s < 0.50 && Math.abs(ca - 0.52) < 0.042) c = idx.z0;
        plot3(ca * rx + sh, y, sa * rz, c);
      }
    }

    // 3. Color-blocked navy & yellow sleeves
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const ax = side * (15.4 + u * 9.8) + flap * 0.55 * u * u;
        const ay = -16.5 + u * 35.5;
        const az = u * 2.8;
        const rx = 5.6 - u * 0.9, rz = 5.2 - u * 0.8;
        const isNavy = u < 0.28 || u > 0.84;
        const isSeam = Math.abs(u - 0.28) < 0.03 || Math.abs(u - 0.84) < 0.03;
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8);
          plot3(ax + ca * rx, ay, az + sa * rz, isSeam ? idx.K : (isNavy ? navySh(l) : yelSh(l)));
        }
      }
    }

    // 4. Zipper pull + dangling fluttering hood drawstrings with silver toggles!
    const zp = proj(0, -13.0, 10.9);
    put(Math.round(zp[0]), Math.round(zp[1]), zp[2] + 2.0, idx.z1);
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const y = -16.5 + u * 15.0;
      const lx = -5.0 + cordSway * Math.pow(u, 1.3);
      const rx = 5.0 + cordSway * Math.pow(u, 1.3) * 1.1;
      const isStop = (i === 18 || i === 19 || i === 25 || i === 26);
      plot3(lx, y, 10.8 + u * 1.2, isStop ? idx.z1 : idx.z0);
      plot3(rx, y, 10.8 + u * 1.2, isStop ? idx.z1 : idx.z0);
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return parka_iso;
},
function(){
const roundglasses_iso = (() => {
  // 丸眼鏡　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "g0", "g1", "g2", "g3", "l0", "l1", "l2", "gl"];
  const colors = {
    K: "#281a16",
    g0: "#8a5e16", g1: "#c69428", g2: "#f4c648", g3: "#fff09e",
    l0: "#acceec", l1: "#cee4f8", l2: "#e8f4ff", gl: "#ffffff"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  // Elevated quarter-view clearly showing BOTH receding temple arms behind round lenses!
  const cosY = Math.cos(-0.42), sinY = Math.sin(-0.42);
  const cosP = Math.cos(0.46), sinP = Math.sin(0.46);
  const cx = 42, cy = 44;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    // Start diagonal glossy reflection right across left lens on frame 0!
    const shinePos = -22 + (((t + 14) % N) / N) * 74;

    // 1. Delicate gold temple arms receding cleanly backward into 3D space!
    for (const side of [-1, 1]) {
      const hx = side * 28.5;
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const z = 12.0 - u * 44.0;
        const curveDown = u > 0.72 ? Math.pow((u - 0.72) / 0.28, 1.8) * 11.5 : 0;
        const py = -1.5 + curveDown;
        const thick = u > 0.78 ? 1.4 : 1.0;
        for (let dy = -thick; dy <= thick; dy += 0.65) {
          plot3(hx, py + dy, z, dy < 0 ? idx.g3 : (dy > 0.5 ? idx.g0 : idx.g1));
        }
      }
      // Gold hinge stub connecting frame rim to arm
      for (let s = 0; s <= 2.6; s += 0.65) {
        plot3(side * (26.2 + s * 0.9), -1.5, 12.0, idx.g2);
        plot3(side * (26.2 + s * 0.9), -0.6, 12.0, idx.g0);
      }
    }

    // 2. Curved arched gold nose bridge & tiny nose pads
    for (let x = -4.8; x <= 4.8; x += 0.55) {
      const nx = x / 4.8;
      const by = -2.2 - (1 - nx * nx) * 2.8;
      plot3(x, by, 12.4, idx.g3);
      plot3(x, by + 1.0, 12.4, idx.g1);
      plot3(x, by + 1.8, 12.0, idx.g0);
    }
    plot3(-3.8, 2.2, 11.0, idx.g2); plot3(3.8, 2.2, 11.0, idx.g2);

    // 3. Round opaque icy-blue lenses & gleaming thin circular gold wire rims!
    for (const ccx of [-14.5, 14.5]) {
      for (let dy = -12.6; dy <= 12.6; dy += 0.55) {
        for (let dx = -12.6; dx <= 12.6; dx += 0.55) {
          const d = Math.hypot(dx, dy);
          if (d <= 10.1) {
            const wx = ccx + dx;
            const diag = wx + dy * 0.85;
            const sDist = Math.abs(diag - shinePos);
            const sThin = Math.abs(diag - (shinePos - 6.2));
            let c = idx.l1;
            if (d > 8.4 && dx + dy > 2) c = idx.l0;
            else if (dx + dy < -5.5) c = idx.l2;
            if (sDist < 2.4 || sThin < 0.95) c = idx.gl;
            plot3(wx, dy, 12.0, c);
          } else if (d <= 12.4) {
            let c = idx.g1;
            if (dx + dy > 5.5) c = idx.g0;
            else if (dx + dy < -6.5) c = idx.g3;
            else if (dx < 0 && dy < 2) c = idx.g2;
            plot3(ccx + dx, dy, 12.2, c);
            plot3(ccx + dx, dy, 10.6, idx.g0);
          }
        }
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundglasses_iso;
},
function(){
const totebag_iso = (() => {
  // トートバッグ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "c0", "c1", "c2", "c3", "c4", "in"];
  const colors = {
    K: "#30241a",
    c0: "#8e7a5c", c1: "#baa686", c2: "#e0ceae", c3: "#f4e8ce", c4: "#fff8e6", in: "#6a563e"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.48), sinY = Math.sin(-0.48);
  const cosP = Math.cos(0.36), sinP = Math.sin(0.36);
  const cx = 41, cy = 44;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const handleBob = Math.sin(ph) * 1.8;
    const sway = Math.sin(ph - 0.5) * 2.2;

    // 1. Sturdy heavy ecru canvas tote bag body (thick 3D box gusset + dark recessed top opening!)
    for (let y = -11.0; y <= 24.5; y += 0.65) {
      const u = (y + 11.0) / 35.5;
      const sh = sway * Math.pow(u, 1.5);
      const hw = 20.5 - u * 1.8;
      const hd = 9.2 - u * 1.2;
      // Front & Back panels
      for (let x = -hw; x <= hw; x += 0.65) {
        const weave = (((Math.round(x) + Math.round(y)) & 1) === 0);
        const rimStitch = y > -7.2 && y < -6.2 && ((Math.round(x) & 1) === 0);
        let c = weave ? idx.c2 : idx.c3;
        if (y > 21.5) c = idx.c0;
        else if (x > hw - 5.0 || y > 19.0) c = idx.c1;
        else if (x < -hw + 7.0 && y < 10.0) c = weave ? idx.c3 : idx.c4;
        if (rimStitch) c = idx.c0;
        plot3(x + sh, y, hd, c);
        plot3(x + sh, y, -hd, idx.c0);
      }
      // Thick side gusset walls!
      for (let z = -hd; z <= hd; z += 0.65) {
        const fold = Math.abs(z) < 1.2 ? idx.c0 : (z > 0 ? idx.c1 : idx.c0);
        plot3(hw + sh, y, z, fold);
        plot3(-hw + sh, y, z, y > 20 ? idx.c0 : idx.c2);
      }
    }
    // Dark recessed interior opening clearly visible from above!
    for (let x = -18.5; x <= 18.5; x += 0.75) {
      for (let z = -7.6; z <= 7.6; z += 0.75) {
        plot3(x, -9.2, z, Math.abs(z) > 6.2 ? idx.c1 : idx.in);
      }
    }
    // Thick canvas top rim lip
    for (let x = -20.5; x <= 20.5; x += 0.6) {
      plot3(x, -11.0, 9.2, idx.c4);
      plot3(x, -11.0, -9.2, idx.c2);
    }

    // 2. Cute small outer patch pocket on front face!
    const pSh = sway * 0.45;
    for (let y = 0.0; y <= 14.0; y += 0.6) {
      for (let x = -8.2; x <= 8.2; x += 0.6) {
        const edge = Math.abs(x) > 7.4 || y > 13.2;
        const c = y < 1.2 ? idx.c4 : (y < 2.2 || edge ? idx.c0 : (x > 2.5 ? idx.c2 : idx.c3));
        plot3(x + pSh, y, 9.6, c);
      }
    }

    // 3. Long arched canvas tote handles (back & front pairs) + box-X stitching tabs!
    for (const side of [-1, 1]) {
      const hz = side * 9.6;
      for (let i = 0; i <= 72; i++) {
        const a = Math.PI + (i / 72) * Math.PI;
        const hx = Math.cos(a) * 11.2;
        const hy = -10.5 + Math.sin(a) * 20.5 + handleBob;
        for (let w = -1.9; w <= 1.9; w += 0.6) {
          plot3(hx + w, hy, hz, side < 0 ? (w > 0.6 ? idx.c0 : idx.c1) : (w > 0.6 ? idx.c0 : (w < -0.7 ? idx.c4 : idx.c2)));
        }
      }
      // Anchor stitching tabs on front rim
      if (side > 0) {
        for (const sx of [-11.2, 11.2]) {
          for (let dy = 0; dy <= 5.5; dy += 0.65) {
            plot3(sx - 1.2, -10.2 + dy, 9.8, idx.c3);
            plot3(sx, -10.2 + dy, 9.8, dy > 4.2 ? idx.c0 : idx.c2);
            plot3(sx + 1.2, -10.2 + dy, 9.8, idx.c0);
          }
        }
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return totebag_iso;
},
function(){
const shoulderbag_iso = (() => {
  // ショルダーバッグ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "l0", "l1", "l2", "l3", "l4", "g0", "g1", "gl"];
  const colors = {
    K: "#2a1612",
    l0: "#663418", l1: "#985628", l2: "#cc8244", l3: "#eaae6c", l4: "#fcd498",
    g0: "#9c6c16", g1: "#ecba38", gl: "#fff8c6"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.48), sinY = Math.sin(-0.48);
  const cosP = Math.cos(0.36), sinP = Math.sin(0.36);
  const cx = 41, cy = 44;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const strapSway = Math.sin(ph) * 2.6;
    const bagSway = Math.sin(ph - 0.6) * 1.4;
    const isGlint = ((t + 6) % 24 >= 6 && (t + 6) % 24 <= 12);

    // 1. Long slender arched camel leather shoulder strap swaying gently!
    for (let i = 0; i <= 92; i++) {
      const a = Math.PI + (i / 92) * Math.PI;
      const topBias = Math.abs(Math.sin(a));
      const sx = Math.cos(a) * 22.8 + strapSway * topBias;
      const sy = 1.0 + Math.sin(a) * 32.8;
      for (let w = -1.9; w <= 1.9; w += 0.6) {
        for (let z = -1.2; z <= 1.2; z += 1.2) {
          plot3(sx + w, sy, z, w > 0.6 ? idx.l0 : (w < -0.7 ? idx.l3 : idx.l2));
        }
      }
    }

    // 2. Rounded structured camel leather bag body (thick 3D box gusset!)
    for (let y = -4.0; y <= 23.0; y += 0.65) {
      const u = (y + 4.0) / 27.0;
      const sh = bagSway * u;
      const corner = y > 16.5 ? (y - 16.5) * 0.95 : 0;
      const hw = 20.6 - corner;
      const hd = 9.0 - (y > 18 ? (y - 18) * 0.4 : 0);
      for (let x = -hw; x <= hw; x += 0.65) {
        let c = idx.l2;
        if (y > 20.5 || x > hw - 3.5) c = idx.l0;
        else if (x > 6.5 || y > 17.5) c = idx.l1;
        else if (x < -7.5) c = idx.l3;
        plot3(x + sh, y, hd, c);
        plot3(x + sh, y, -hd, idx.l0);
      }
      for (let z = -hd; z <= hd; z += 0.65) {
        plot3(hw + sh, y, z, z > 0 ? idx.l1 : idx.l0);
        plot3(-hw + sh, y, z, y > 19 ? idx.l0 : idx.l2);
      }
    }
    // Rounded leather top surface wrapping cleanly!
    for (let x = -20.6; x <= 20.6; x += 0.65) {
      for (let z = -9.0; z <= 9.0; z += 0.65) {
        const arch = (1 - (z / 9.0) ** 2) * 1.4;
        plot3(x, -4.0 - arch, z, z < -3 ? idx.l4 : (x > 10 ? idx.l1 : idx.l3));
      }
    }

    // 3. Curved front leather flap with neat stitched arc & drop shadow!
    for (let y = -3.5; y <= 12.2; y += 0.6) {
      const cut = y > 4.8 ? Math.pow((y - 4.8) / 7.4, 1.8) * 12.8 : 0;
      const hw = 20.8 - cut;
      for (let x = -hw; x <= hw; x += 0.6) {
        let c = idx.l2;
        if (y < -2.2) c = idx.l4;
        else if (y > 10.8 || x > hw - 3.0) c = idx.l0;
        else if (x > 6.5 || y > 8.6) c = idx.l1;
        else if (x < -6.5 && y < 4.5) c = idx.l4;
        else if (y < 4.5 && x < 4) c = idx.l3;
        if (y > 9.4 && y < 10.4 && ((Math.round(x) & 1) === 0)) c = idx.l0;
        plot3(x + bagSway * 0.25, y, 9.5, c);
      }
    }
    // Subtle dark drop shadow beneath flap rim
    for (let x = -11; x <= 11; x += 0.7) plot3(x + bagSway * 0.25, 13.0, 9.1, idx.l0);

    // 4. Brass side strap rings
    for (const side of [-1, 1]) {
      plot3(side * 21.2, -1.0, 0.0, idx.g1);
      plot3(side * 21.2, 0.4, 0.0, idx.g0);
    }

    // 5. Gleaming central gold turn-lock clasp with sparkle!
    const p = proj(bagSway * 0.25, 8.8, 10.2);
    const gx = Math.round(p[0]), gy = Math.round(p[1]);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && Math.abs(dy) === 2) continue;
        put(gx + dx, gy + dy, p[2] + 2.0, (dx > 1 || dy > 1) ? idx.g0 : (dx < 0 && dy < 0 && isGlint ? idx.gl : idx.g1));
      }
    }
    if (isGlint) {
      put(gx, gy, 90, idx.gl);
      put(gx - 1, gy, 90, idx.gl); put(gx + 1, gy, 90, idx.gl);
      put(gx, gy - 1, 90, idx.gl); put(gx, gy + 1, 90, idx.gl);
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoulderbag_iso;
},
function(){
const drawstringpouch_iso = (() => {
  // 巾着袋　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "p0", "p1", "p2", "p3", "p4", "r0", "r1", "r2"];
  const colors = {
    K: "#2c121e",
    p0: "#a4486c", p1: "#d67294", p2: "#f6a6c2", p3: "#ffd0e0", p4: "#ffecf4",
    r0: "#861226", r1: "#d42a40", r2: "#fc6c76"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.28), sinY = Math.sin(-0.28);
  const cosP = Math.cos(0.42), sinP = Math.sin(0.42);
  const cx = 41, cy = 44;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.54 + rz2 * 0.70;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pinch = Math.sin(ph) * 2.2;
    const sway = Math.sin(ph - 0.6) * 2.8;

    // 1. Dark recessed pouch mouth inside ruffled crown!
    for (let r = 0; r <= 7.2; r += 0.8) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -16.0, Math.sin(a) * r * 0.85, idx.p0);
      }
    }

    // 2. Ruffled pleated cloth crown opening above cord!
    for (let i = 0; i <= 32; i++) {
      const u = i / 32; // 0 top ruffle -> 1 cord cinch
      const r = (14.2 + pinch) * (1 - u * 0.42);
      for (let j = 0; j < 118; j++) {
        const a = (j / 118) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pleat = Math.cos(a * 9);
        const wave = Math.sin(a * 9) * (1.8 - u * 1.1);
        const y = -26.5 + u * 14.5 + wave;
        const rr = r + pleat * (1.4 - u * 0.8);
        const l = lightOf(ca, -0.3, sa);
        let c = idx.p2;
        if (pleat < -0.45 || l < -0.25) c = idx.p0;
        else if (pleat < 0.05) c = idx.p1;
        else if (pleat > 0.42 && l > 0.15) c = u < 0.35 ? idx.p4 : idx.p3;
        plot3(ca * rr, y, sa * rr * 0.88, c);
      }
    }

    // 3. Plump round pastel-pink cloth pouch belly with gathered folds!
    for (let i = 0; i <= 76; i++) {
      const u = i / 76;
      const y = -12.0 + u * 35.5;
      const baseR = Math.sin(Math.pow(u, 0.72) * Math.PI * 0.86) * 19.8 + (1 - u) * 7.6;
      const r = Math.max(5.0, baseR - (u > 0.88 ? (u - 0.88) * 30 : 0));
      for (let j = 0; j < 138; j++) {
        const a = (j / 138) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const fold = Math.sin(a * 9) * Math.max(0, 1 - u * 0.75);
        const l = lightOf(ca, (u - 0.45) * 1.1, sa);
        let c = idx.p2;
        if (l < -0.28 || fold < -0.58 || u > 0.90) c = idx.p0;
        else if (l < 0.08 || fold < -0.1) c = idx.p1;
        else if (l > 0.56 && fold > 0.15) c = idx.p4;
        else if (l > 0.25) c = idx.p3;
        plot3(ca * (r + fold * 0.9), y, sa * (r + fold * 0.9) * 0.88, c);
      }
    }

    // 4. Cinched crimson-red braided cord looped tightly around neck!
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const y = -13.5 + s * 3.8;
      for (let j = 0; j < 92; j++) {
        const a = (j / 92) * Math.PI * 2;
        const twist = ((i + j) & 1) === 0;
        const c = (Math.cos(a) < -0.2 && s < 0.3) ? idx.r2 : (twist ? idx.r1 : idx.r0);
        plot3(Math.cos(a) * 9.8, y, Math.sin(a) * 8.6, c);
      }
    }

    // 5. Swaying looped red braided cords + cute tiny knot beads!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const sx = side * (9.5 + Math.sin(u * Math.PI * 0.65) * 12.0) + sway * u;
        const sy = -11.5 + Math.pow(u, 1.05) * 18.5;
        const sz = 2.0 + Math.sin(u * Math.PI) * 5.0;
        plot3(sx, sy, sz, i % 3 === 0 ? idx.r2 : idx.r1);
        plot3(sx + side * 0.9, sy + 0.5, sz - 0.5, idx.r0);
      }
      const kx = side * 20.5 + sway, ky = 7.5, kz = 2.5;
      for (let dy = -1.6; dy <= 1.6; dy += 0.6) {
        for (let dx = -1.6; dx <= 1.6; dx += 0.6) {
          plot3(kx + dx, ky + dy, kz, dx + dy < -0.6 ? idx.r2 : (dx + dy > 0.8 ? idx.r0 : idx.r1));
        }
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drawstringpouch_iso;
},
function(){
const hairribbon_iso = (() => {
  // リボン飾り　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "r0", "r1", "r2", "r3", "r4"];
  const colors = {
    K: "#280c18",
    r0: "#6c1024", r1: "#a81a34", r2: "#e02e44", r3: "#ff7282", r4: "#ffe0e8"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.45 + ry * -0.54 + rz2 * 0.71;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ky = -11.5;

    // 1. Two long graceful swallowtail satin tails waving alternately!
    for (const side of [-1, 1]) {
      const pOff = side === -1 ? 0 : Math.PI;
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const wave = Math.sin(ph + pOff - u * 2.5) * 4.0 * Math.pow(u, 1.25);
        const tx = side * (4.6 + u * 10.6) + wave;
        const ty = ky + 5.0 + u * 35.0;
        const tz = -1.0 + Math.sin(u * Math.PI * 0.8) * 3.5;
        const hw = 4.2 + u * 1.8;
        for (let w = -hw; w <= hw; w += 0.55) {
          if (u > 0.78 && Math.abs(w) < (u - 0.78) * 20.0) continue;
          let c = idx.r2;
          if (u < 0.14) c = idx.r0;
          else if (w > 1.2 || (side === 1 && w >= 0)) c = w > 2.6 ? idx.r0 : idx.r1;
          else if (side === -1 && w < -1.8 && u > 0.22 && u < 0.65) c = idx.r4;
          else if (w < -1.0 && u < 0.75) c = idx.r3;
          plot3(tx + w, ty, tz, c);
          plot3(tx + w, ty, tz - 1.1, idx.r0);
        }
      }
    }

    // 2. Plump rounded 3D satin bow loops curving backward!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const x = side * (4.8 + u * 21.8);
        const halfH = 5.4 + Math.sin(Math.pow(u, 0.7) * Math.PI * 0.9) * 10.6;
        const loopR = 3.0 + Math.sin(u * Math.PI) * 5.0;
        for (let j = 0; j < 60; j++) {
          const a = (j / 60) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const foldIn = u > 0.26 && u < 0.76 && Math.abs(sa + 0.05) < 0.16 && ca > 0.2;
          const l = lightOf(side * 0.15, sa * 0.7, ca * 0.8);
          let c = idx.r2;
          if (foldIn || l < -0.25 || u < 0.14) c = idx.r0;
          else if (l < 0.08) c = idx.r1;
          else if (l > 0.62 && u > 0.18 && u < 0.80 && ca > 0.15) c = idx.r4;
          else if (l > 0.30) c = idx.r3;
          plot3(x, ky + sa * halfH, ca * loopR - u * 4.0, c);
        }
      }
    }

    // 3. Cute rounded central satin knot!
    for (let i = 0; i <= 24; i++) {
      const v = (i / 24) * 2 - 1;
      const y = ky + v * 6.5;
      const r = 5.8 - Math.abs(v) * 0.9;
      for (let j = 0; j < 52; j++) {
        const a = (j / 52) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, v * 0.6, sa);
        const c = l > 0.58 ? idx.r4 : (l > 0.28 ? idx.r3 : (l > -0.05 ? idx.r2 : (l > -0.32 ? idx.r1 : idx.r0)));
        plot3(ca * r, y, sa * r, c);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hairribbon_iso;
}
]);
