window.pixelBatch("2801-iso",[
function(){
const varsityjacket_iso = (() => {
  // スタジャン　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n0", "n1", "n2", "n3", "w0", "w1", "w2", "w3", "r0", "r1", "r2", "s0", "s1", "g0", "cr"];
  const colors = {
    K: "#1c162a",
    n0: "#182248", n1: "#24366e", n2: "#385298", n3: "#5878c0",
    w0: "#889cc2", w1: "#bacce8", w2: "#e8f0fa", w3: "#fffefc",
    r0: "#98182e", r1: "#d82c3e", r2: "#fa6066",
    s0: "#c6d0e2", s1: "#fffce0",
    g0: "#f8c43a", cr: "#741224"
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

  const cosY = Math.cos(-0.38), sinY = Math.sin(-0.38);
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
    return rx * -0.50 + ry * -0.52 + rz2 * 0.69;
  }
  function navySh(l) {
    if (l > 0.45) return idx.n3;
    if (l > 0.14) return idx.n2;
    if (l > -0.22) return idx.n1;
    return idx.n0;
  }
  function whiteSh(l) {
    if (l > 0.46) return idx.w3;
    if (l > 0.14) return idx.w2;
    if (l > -0.22) return idx.w1;
    return idx.w0;
  }
  function redSh(l) {
    if (l > 0.30) return idx.r2;
    if (l > -0.15) return idx.r1;
    return idx.r0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const shineIdx = ((t / N) * 8) % 8;

    // 1. Ribbed stand collar (red-white striped ellipse + dark hollow neck)
    for (let i = 0; i <= 18; i++) {
      const s = i / 18; // 0 top -> 1 bottom
      const y = -26 + s * 8.5;
      const rx = 8.4 + s * 1.4;
      const rz = 6.2 + s * 1.2;
      const stripe = (s > 0.25 && s < 0.42) || (s > 0.58 && s < 0.76);
      for (let j = 0; j < 76; j++) {
        const a = (j / 76) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, -0.35, sa);
        const frontOpen = sa > 0.85 && Math.abs(ca) < 0.28 && s > 0.35;
        if (frontOpen) continue;
        const col = stripe ? whiteSh(l) : redSh(l);
        plot3(ca * rx, y, sa * rz, col);
      }
    }
    // Inner hollow neck cavity
    for (let r = 0; r <= 7.8; r += 0.6) {
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2;
        plot3(Math.cos(a) * r, -24.0, Math.sin(a) * r * 0.72, r > 6.4 ? idx.n1 : idx.n0);
      }
    }

    // 2. Navy wool 3D torso + red-white ribbed waist hem
    for (let i = 0; i <= 92; i++) {
      const s = i / 92; // 0 shoulder -> 1 hem
      const y = -20 + s * 46;
      let rx, rz;
      if (s < 0.16) {
        const k = s / 0.16;
        rx = 9.5 + k * 6.5;
        rz = 6.8 + k * 3.8;
      } else if (s > 0.85) {
        const k = (s - 0.85) / 0.15;
        rx = 16.0 - k * 1.4;
        rz = 10.6 - k * 1.0;
      } else {
        rx = 16.0 - Math.sin((s - 0.16) * 2.2) * 0.5;
        rz = 10.6;
      }
      const isHem = s >= 0.84;
      const stripe = (s >= 0.88 && s < 0.915) || (s >= 0.94 && s < 0.975);
      for (let j = 0; j < 116; j++) {
        const a = (j / 116) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, s < 0.12 ? -0.55 : 0.05, sa);
        const px = ca * rx;
        const pz = sa * rz;
        let c;
        if (isHem) {
          const rib = ((j % 4) === 0);
          if (s < 0.855) c = idx.cr;
          else if (stripe) c = rib ? idx.w1 : whiteSh(l);
          else c = rib ? idx.r0 : redSh(l);
        } else {
          c = navySh(l);
          // Front center placket
          if (sa > 0.82 && Math.abs(ca) < 0.14) {
            c = ca < 0 ? idx.n0 : idx.n2;
          }
          // Slash waist pockets with white leather welt trim
          if (s > 0.58 && s < 0.78 && sa > 0.32) {
            const pL = Math.abs((ca + 0.58) - (s - 0.68) * 1.1);
            const pR = Math.abs((ca - 0.58) + (s - 0.68) * 1.1);
            if (pL < 0.065 || pR < 0.065) c = idx.w2;
            else if (pL < 0.11 || pR < 0.11) c = idx.n0;
          }
          // Diamond varsity emblem patch on wearer's left chest (viewer right)
          if (sa > 0.45 && s > 0.22 && s < 0.46) {
            const ex = (ca - 0.42) * 14.5;
            const ey = (s - 0.34) * 38.0;
            const ed = Math.abs(ex) + Math.abs(ey);
            if (ed <= 4.3 && Math.abs(ex) <= 3.6 && Math.abs(ey) <= 3.6) {
              if (ed > 3.2) c = idx.w3;
              else if (ed > 2.0) c = idx.r1;
              else c = idx.g0;
            }
          }
          // Subtle raglan stitch edge
          if (Math.abs(ca) > 0.90 && s < 0.55) c = idx.n0;
        }
        plot3(px, y, pz, c);
      }
    }
    // Bottom hollow underside
    for (let r = 0; r <= 13.5; r += 1.0) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plot3(Math.cos(a) * r, 26.0, Math.sin(a) * r * 0.62, idx.n0);
      }
    }

    // 3. White leather raglan sleeves with red-white striped cuffs (swaying!)
    for (const side of [-1, 1]) {
      const shX = side * 14.0, shY = -14.5, shZ = 0.0;
      const swayS = sway * (side === 1 ? 1.0 : 0.85);
      for (let i = 0; i <= 54; i++) {
        const u = i / 54; // 0 shoulder -> 1 cuff
        const bend = Math.sin(u * Math.PI * 0.72);
        const ax = shX + side * (u * 9.5 + bend * 3.8) + swayS * u * u;
        const ay = shY + u * 35.0;
        const az = shZ + (u > 0.35 ? (u - 0.35) * 4.5 : 0);
        const rx = 6.2 - u * 1.3;
        const rz = 5.8 - u * 1.2;
        const isCuff = u >= 0.83;
        const cStripe = (u >= 0.88 && u < 0.92) || (u >= 0.95 && u < 0.985);
        for (let j = 0; j < 46; j++) {
          const a = (j / 46) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8 + side * 0.25, -0.15, sa * 0.85);
          let c;
          if (isCuff) {
            if (u < 0.85) c = idx.K;
            else c = cStripe ? whiteSh(l) : redSh(l);
          } else {
            c = whiteSh(l);
            if (Math.abs(u - 0.50) < 0.025 && sa > 0.2) c = idx.w0; // elbow crease
          }
          plot3(ax + ca * rx, ay + ca * (side * 1.4), az + sa * rz, c);
        }
      }
      // Dark sleeve cuff interior
      const cxEnd = shX + side * (9.5 + Math.sin(0.72 * Math.PI) * 3.8) + swayS;
      for (let r = 0; r <= 4.0; r += 0.65) {
        for (let j = 0; j < 24; j++) {
          const a = (j / 24) * Math.PI * 2;
          plot3(cxEnd + Math.cos(a) * r, 20.6, 2.9 + Math.sin(a) * r * 0.85, idx.n0);
        }
      }
    }

    // 4. Glowing silver snap buttons down front placket
    const btnS = [0.22, 0.36, 0.50, 0.64, 0.78];
    for (let i = 0; i < btnS.length; i++) {
      const s = btnS[i];
      const by = -20 + s * 46;
      const lit = Math.abs(shineIdx - i) < 1.15;
      const p = proj(0.4, by, 11.1);
      const bx = Math.round(p[0]), bby = Math.round(p[1]);
      put(bx, bby, p[2] + 1.5, lit ? idx.w3 : idx.s0);
      put(bx + 1, bby, p[2] + 1.5, lit ? idx.s1 : idx.w0);
      put(bx, bby + 1, p[2] + 1.5, idx.w0);
      put(bx + 1, bby + 1, p[2] + 1.5, idx.K);
      if (lit && t % 8 < 4) {
        put(bx - 1, bby, p[2] + 3, idx.s1);
        put(bx + 2, bby, p[2] + 3, idx.s1);
        put(bx, bby - 1, p[2] + 3, idx.s1);
        put(bx, bby + 2, p[2] + 3, idx.s1);
      }
    }

    // 1px dark chromatic outline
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
return varsityjacket_iso;
},
function(){
const trenchcoat_iso = (() => {
  // トレンチコート　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "b0", "b1", "b2", "b3", "b4", "h0", "h1", "lp", "bk", "gl", "fd"];
  const colors = {
    K: "#281a16",
    b0: "#7a5838", b1: "#a88056", b2: "#d0aa78", b3: "#eacc9c", b4: "#fae8c2",
    h0: "#523220", h1: "#7e5030", lp: "#c29666", bk: "#e0ba86", gl: "#fff6d0", fd: "#604228"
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

  const cosY = Math.cos(-0.36), sinY = Math.sin(-0.36);
  const cosP = Math.cos(0.30), sinP = Math.sin(0.30);
  const cx = 40, cy = 41;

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
    return rx * -0.48 + ry * -0.52 + rz2 * 0.70;
  }
  function beigeSh(l) {
    if (l > 0.56) return idx.b4;
    if (l > 0.25) return idx.b3;
    if (l > -0.05) return idx.b2;
    if (l > -0.34) return idx.b1;
    return idx.b0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = (Math.sin(ph) * 0.5 + 0.5) * 4.5;
    const swayBelt = (Math.sin(ph - 0.55) * 0.5 + 0.5) * 5.0;

    // 1. Stand neck collar & dark interior cavity
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      const y = -31 + s * 6.5;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (sa > 0.35) continue;
        plot3(ca * 8.2, y, sa * 5.8 - 0.5, beigeSh(lightOf(ca, -0.3, sa)));
      }
    }
    for (let r = 0; r <= 7.0; r += 0.65) {
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2;
        plot3(Math.cos(a) * r, -27.5, Math.sin(a) * r * 0.65, idx.fd);
      }
    }

    // 2. Long sculpted trench coat body + swaying flared skirt
    for (let i = 0; i <= 116; i++) {
      const s = i / 116; // 0 shoulder -> 1 hem
      const y = -26 + s * 57;
      let rx, rz, shiftX = 0;
      if (s < 0.42) {
        const u = s / 0.42;
        rx = 11.4 + u * 0.8 - (u > 0.7 ? (u - 0.7) * 5.5 : 0);
        rz = 7.4 + u * 0.4 - (u > 0.7 ? (u - 0.7) * 3.0 : 0);
      } else {
        const su = (s - 0.42) / 0.58;
        rx = 10.6 + Math.pow(su, 1.1) * 10.6;
        rz = 6.9 + Math.pow(su, 1.1) * 6.2;
        shiftX = sway * Math.pow(su, 1.45);
      }
      for (let j = 0; j < 118; j++) {
        const a = (j / 118) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const fold = s > 0.44 ? Math.sin(a * 7 + 0.3) * 0.9 * (s - 0.4) : 0;
        const px = ca * (rx + fold) + shiftX;
        const pz = sa * (rz + fold * 0.55);
        const hemWave = s > 0.96 ? Math.sin(a * 6 + ph) * 0.6 : 0;
        let l = lightOf(ca, s < 0.08 ? -0.4 : 0.06, sa);
        if (s > 0.44) l += Math.cos(a * 7 + 0.3) * 0.16;
        let c = beigeSh(l);

        // Storm flap on upper right chest
        if (s > 0.09 && s < 0.25 && sa > 0.42 && ca > 0.05 && ca < 0.88) {
          c = s > 0.23 ? idx.b0 : beigeSh(l + 0.16);
          plot3(px, y, pz + 0.65, c);
          continue;
        }
        // Center overlap seam
        if (sa > 0.88 && s > 0.26) {
          if (Math.abs(ca - 0.12) < 0.06) c = idx.K;
          else if (ca > 0.02 && ca < 0.12) c = idx.b3;
        }
        if (s > 0.94 && s < 0.97) c = idx.b1;
        plot3(px, y + hemWave, pz, c);
      }
    }
    // Hollow hem underside
    for (let r = 0; r <= 17.5; r += 1.2) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plot3(Math.cos(a) * r + sway, 31.2, Math.sin(a) * r * 0.56, idx.fd);
      }
    }

    // 3. Notched wide lapels on front chest
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const y = -26 + u * 16;
      const span = 2.0 + u * 5.6;
      for (let x = -span; x <= -0.2; x += 0.55) {
        const edge = x < -span + 0.9;
        plot3(x - 0.8, y, 8.2 + (edge ? 0.5 : 0.3), edge ? idx.b4 : (u > 0.92 ? idx.b0 : idx.b3));
      }
      for (let x = 0.2; x <= span + 0.5; x += 0.55) {
        const edge = x > span - 0.4;
        plot3(x + 0.8, y, 8.2 + (edge ? 0.5 : 0.3), edge ? idx.b1 : idx.lp);
      }
      // Crisp V lapel inner crease
      plot3(-0.2 + u * 0.8, y, 8.8, idx.K);
    }

    // 4. Shoulder epaulettes
    for (const side of [-1, 1]) {
      for (let u = 0; u <= 1; u += 0.1) {
        for (let w = -1.2; w <= 1.2; w += 0.6) {
          plot3(side * (6.8 + u * 6.5), -24.5 + u * 2.2, w, w < 0 ? idx.b4 : idx.b1);
        }
      }
      plot3(side * 7.8, -23.6, 0.0, idx.h0);
    }

    // 5. Sleeves with cuff buckle straps
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const ax = side * (12.2 + u * 11.2) + sway * 0.3 * u * u;
        const ay = -21 + u * 35.5;
        const az = u * 2.2;
        const rx = 4.6 - u * 0.5, rz = 4.3 - u * 0.4;
        const strap = u > 0.80 && u < 0.88;
        for (let j = 0; j < 40; j++) {
          const a = (j / 40) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.85, -0.1, sa * 0.85);
          let c = strap ? beigeSh(l + 0.25) : beigeSh(l);
          if (strap && sa > 0.7 && Math.abs(ca) < 0.28) c = idx.h0;
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
      for (let r = 0; r <= 3.5; r += 0.7) {
        for (let j = 0; j < 20; j++) {
          const a = (j / 20) * Math.PI * 2;
          plot3(side * 23.4 + sway * 0.3 + Math.cos(a) * r, 14.6, 2.2 + Math.sin(a) * r * 0.8, idx.fd);
        }
      }
    }

    // 6. Double-breasted horn buttons (2x3)
    const btnY = [-10, -4.5, 6.5];
    for (const by of btnY) {
      const offX = by > 0 ? sway * 0.14 : 0;
      const offZ = by > 0 ? 8.3 : 8.1;
      for (const bx of [-3.4, 3.8]) {
        const p = proj(bx + offX, by, offZ);
        const px = Math.round(p[0]), py = Math.round(p[1]);
        put(px, py, p[2] + 1.4, idx.h1);
        put(px + 1, py, p[2] + 1.4, idx.h0);
        put(px, py + 1, p[2] + 1.4, idx.h0);
        put(px + 1, py + 1, p[2] + 1.4, idx.K);
      }
    }

    // 7. Waist belt + rectangular buckle + swaying twin tails
    for (let i = 0; i <= 8; i++) {
      const y = -3.8 + (i / 8) * 3.8;
      for (let j = 0; j < 88; j++) {
        const a = (j / 88) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const c = (i === 0 || i === 8) ? idx.b0 : beigeSh(lightOf(ca, 0.1, sa) + 0.1);
        plot3(ca * 11.4, y, sa * 7.6, c);
      }
    }
    // Buckle front
    for (let dy = -2.4; dy <= 2.4; dy += 0.55) {
      for (let dx = -3.2; dx <= 3.2; dx += 0.55) {
        const edge = Math.abs(dx) > 2.2 || Math.abs(dy) > 1.5;
        plot3(dx, -1.9 + dy, 8.2, edge ? (dx + dy < -1 ? idx.gl : idx.bk) : idx.fd);
      }
    }
    // Dangling belt tails swaying right!
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const y = 0.0 + u * 21.5;
      const t1x = -1.2 + Math.pow(u, 1.3) * (3.0 + swayBelt * 1.1);
      const t2x = 2.4 + Math.pow(u, 1.2) * (6.2 + swayBelt * 1.4);
      for (let w = -1.3; w <= 1.3; w += 0.55) {
        plot3(t1x + w, y, 8.5 + u * 1.6, w < -0.5 ? idx.b4 : (w > 0.7 ? idx.b0 : idx.b2));
        if (u < 0.85) {
          plot3(t2x + w, y, 8.2 + u * 1.3, w < -0.5 ? idx.b3 : (w > 0.7 ? idx.b0 : idx.b1));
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
return trenchcoat_iso;
},
function(){
const downjacket_iso = (() => {
  // ダウンジャケット　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "o0", "o1", "o2", "o3", "o4", "o5", "z0", "z1", "z2"];
  const colors = {
    K: "#2c1618",
    o0: "#8a2a10", o1: "#c24816", o2: "#ea6c1e", o3: "#fc9838", o4: "#ffce72", o5: "#fff0be",
    z0: "#343444", z1: "#9ca4b8", z2: "#dce4f4"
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

  const cosY = Math.cos(-0.38), sinY = Math.sin(-0.38);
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
    return rx * -0.48 + ry * -0.56 + rz2 * 0.67;
  }
  function puffSh(l, hi) {
    if (hi && l > 0.78) return idx.o5;
    if (l > 0.52) return idx.o4;
    if (l > 0.22) return idx.o3;
    if (l > -0.10) return idx.o2;
    if (l > -0.38) return idx.o1;
    return idx.o0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.5 + 0.5;

    // 1. Puffy stand-up collar
    for (let i = 0; i <= 26; i++) {
      const s = i / 26;
      const y = -26 + s * 10.5;
      const bulge = Math.sin(s * Math.PI) * (1.8 + breath * 0.8);
      const rx = 10.8 + bulge;
      const rz = 8.4 + bulge * 0.7;
      for (let j = 0; j < 84; j++) {
        const a = (j / 84) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const ny = (s - 0.45) * 1.6;
        const l = lightOf(ca, ny, sa);
        const c = (s < 0.08 || s > 0.92) ? idx.o0 : puffSh(l, true);
        plot3(ca * rx, y, sa * rz, c);
      }
    }
    // Dark collar cavity
    for (let r = 0; r <= 8.8; r += 0.7) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plot3(Math.cos(a) * r, -25.0, Math.sin(a) * r * 0.74, r > 7.2 ? idx.o1 : idx.o0);
      }
    }

    // 2. Plump 5-baffle quilted torso (breathing puff!)
    for (let i = 0; i <= 96; i++) {
      const s = i / 96; // 0 top -> 1 bottom hem
      const y = -17 + s * 42;
      const bPos = s * 5;
      const bFrac = bPos - Math.floor(bPos);
      const bump = Math.sin(bFrac * Math.PI);
      const isSeam = bFrac < 0.08 || bFrac > 0.92;
      const baseRx = s < 0.14 ? 13.0 + (s / 0.14) * 3.8 : (s > 0.90 ? 16.5 - (s - 0.90) * 14 : 16.8);
      const baseRz = s < 0.14 ? 9.5 + (s / 0.14) * 2.5 : (s > 0.90 ? 11.8 - (s - 0.90) * 8 : 12.0);
      const rx = baseRx + bump * (1.8 + breath * 1.4);
      const rz = baseRz + bump * (1.6 + breath * 1.1);
      for (let j = 0; j < 116; j++) {
        const a = (j / 116) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const ny = (bFrac - 0.45) * 1.9;
        const l = lightOf(ca, ny, sa);
        let c;
        if (isSeam && s > 0.04 && s < 0.96) c = idx.o0;
        else if (s > 0.94) c = puffSh(l - 0.35, false);
        else c = puffSh(l, breath > 0.25 && bFrac > 0.2 && bFrac < 0.5);
        // Side pocket slit
        if (s > 0.56 && s < 0.80 && sa > 0.42 && Math.abs(Math.abs(ca) - 0.64) < 0.045) c = idx.o0;
        // Center zipper line
        if (sa > 0.92 && Math.abs(ca) < 0.06) c = idx.z0;
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 3. Plump 5-baffle quilted sleeves
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const bPos = u * 5;
        const bFrac = bPos - Math.floor(bPos);
        const bump = Math.sin(bFrac * Math.PI);
        const isSeam = bFrac < 0.09 || bFrac > 0.91;
        const ax = side * (15.0 + u * 9.5 + breath * 0.8);
        const ay = -12 + u * 33;
        const az = u * 3.5;
        const rx = (5.8 - u * 1.0) + bump * (1.3 + breath * 0.8);
        const rz = (5.4 - u * 0.9) + bump * (1.2 + breath * 0.7);
        for (let j = 0; j < 44; j++) {
          const a = (j / 44) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8 + side * 0.25, (bFrac - 0.45) * 1.8, sa * 0.8);
          let c;
          if (u > 0.90) c = puffSh(l - 0.35, false);
          else if (isSeam && u > 0.04) c = idx.o0;
          else c = puffSh(l, true);
          plot3(ax + ca * rx, ay + ca * side * 0.9, az + sa * rz, c);
        }
      }
      for (let r = 0; r <= 3.8; r += 0.7) {
        for (let j = 0; j < 20; j++) {
          const a = (j / 20) * Math.PI * 2;
          plot3(side * (24.5 + breath * 0.8) + Math.cos(a) * r, 21.2, 3.5 + Math.sin(a) * r * 0.8, idx.o0);
        }
      }
    }

    // 4. Center matte zipper pull tab
    const zp = proj(0, -13 + breath * 0.5, 13.6 + breath * 1.1);
    const zx = Math.round(zp[0]), zy = Math.round(zp[1]);
    put(zx, zy, zp[2] + 2, idx.z1);
    put(zx, zy + 1, zp[2] + 2, idx.z1);
    put(zx + 1, zy + 1, zp[2] + 2, idx.z2);
    put(zx, zy + 2, zp[2] + 2, idx.z2);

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
return downjacket_iso;
},
function(){
const yukata_iso = (() => {
  // 浴衣　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "i0", "i1", "i2", "i3", "f0", "f1", "f2", "fy", "g0", "g1", "r0", "r1", "r2", "gd"];
  const colors = {
    K: "#16122a",
    i0: "#14204c", i1: "#243a7e", i2: "#3856a6", i3: "#5e7ecc",
    f0: "#9cb6e0", f1: "#dceafa", f2: "#fffefc", fy: "#ffe26e",
    g0: "#44a276", g1: "#74cc98",
    r0: "#90182e", r1: "#d62c40", r2: "#fc626c", gd: "#ffd27c"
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
    return rx * -0.46 + ry * -0.48 + rz2 * 0.74;
  }
  function indSh(l) {
    if (l > 0.50) return idx.i3;
    if (l > 0.14) return idx.i2;
    if (l > -0.22) return idx.i1;
    return idx.i0;
  }
  function obiSh(l) {
    if (l > 0.30) return idx.r2;
    if (l > -0.15) return idx.r1;
    return idx.r0;
  }

  function morningGlory(x, y, z, r, leafSide) {
    if (leafSide) {
      plot3(x + leafSide * (r + 1.0), y + 0.8, z, idx.g0);
      plot3(x + leafSide * (r + 1.8), y + 0.8, z, idx.g1);
      plot3(x + leafSide * (r + 1.2), y + 1.6, z, idx.g0);
    }
    for (let dy = -r; dy <= r; dy += 0.65) {
      for (let dx = -r; dx <= r; dx += 0.65) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        const ang = Math.atan2(dy, dx);
        if (d > r * (0.8 + 0.24 * Math.cos(ang * 5)) + 0.2) continue;
        const c = d < 0.95 ? idx.fy : (d < 1.7 ? idx.f0 : (dx + dy > 0.9 ? idx.f1 : idx.f2));
        plot3(x + dx, y + dy, z + 0.45, c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    const tailSway = Math.sin(ph - 0.6) * 2.8;

    // 1. Inside dark neck cavity
    for (let r = 0; r <= 6.5; r += 0.65) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -27.5, Math.sin(a) * r * 0.66, idx.i0);
      }
    }

    // 2. Straight yukata torso & skirt in 3/4 view
    for (let i = 0; i <= 116; i++) {
      const s = i / 116; // 0 neck -> 1 hem
      const y = -28 + s * 59;
      const su = Math.max(0, (s - 0.46) / 0.54);
      const rx = 11.4 + su * 2.8;
      const rz = 7.4 + su * 1.9;
      const shiftX = sway * 0.55 * Math.pow(su, 1.4);
      for (let j = 0; j < 110; j++) {
        const a = (j / 110) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = indSh(lightOf(ca, s < 0.06 ? -0.4 : 0.04, sa));
        // Right-over-left skirt overlap (wearer's left / viewer's left goes on top!)
        if (s > 0.46 && sa > 0.85 && Math.abs(ca - (0.20 + su * 0.1)) < 0.05) c = idx.K;
        if (s > 0.96) c = idx.i0;
        plot3(ca * rx + shiftX, y, sa * rz, c);
      }
    }
    // Morning glory blossoms on skirt front
    const skOff = (y) => sway * 0.55 * Math.pow(Math.max(0, (y + 1) / 32), 1.4);
    morningGlory(-4.5 + skOff(10), 10, 8.6, 2.8, -1);
    morningGlory(4.8 + skOff(16), 16, 8.8, 2.6, 1);
    morningGlory(-3.6 + skOff(23), 23, 9.2, 2.6, 1);
    morningGlory(5.8 + skOff(25), 25, 8.7, 2.1, -1);

    // 3. Long rectangular kimono tamoto sleeves swaying gently
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 58; i++) {
        const u = i / 58; // 0 top -> 1 bottom of tamoto
        const y = -24.5 + u * 29.5;
        const sDx = sway * Math.pow(u, 1.35) * (side === 1 ? 1.0 : 0.82);
        const xEnd = side * 26.5 + sDx;
        for (let k = 0; k <= 30; k++) {
          const v = k / 30;
          const x = side * 11.2 + v * (xEnd - side * 11.2);
          if (u > 0.86 && v > 0.84 && (u - 0.86) + (v - 0.84) > 0.15) continue;
          const thick = 3.2 - v * 0.8;
          for (let h = -1; h <= 1; h += 0.5) {
            const z = h * thick;
            const c = indSh(lightOf(side * 0.3, h > 0 ? 0.0 : -0.2, h));
            plot3(x, y, z, v < 0.08 ? idx.K : c);
          }
        }
      }
      // Morning glories on tamoto front face
      const sm = sway * 0.45;
      morningGlory(side * 19.0 + sm, -13.5, 3.0, 2.7, side);
      morningGlory(side * 19.8 + sm * 1.4, -3.0, 2.8, 2.1, -side);
    }

    // 4. Proper Japanese Y-overlap collar (viewer left over right)
    for (let i = 0; i <= 36; i++) {
      const k = i / 36;
      const y = -28 + k * 19;
      if (k < 0.72) {
        const rx = 6.2 - k * 10.0;
        plot3(rx, y, 7.6, idx.i2);
        plot3(rx + 1.0, y, 7.5, idx.i3);
        plot3(rx + 1.9, y, 7.2, idx.i0);
      }
      const lx = -6.2 + k * 10.4;
      plot3(lx - 1.0, y, 7.9, idx.i0);
      plot3(lx, y, 8.1, idx.i3);
      plot3(lx + 1.0, y, 8.1, idx.i2);
      plot3(lx + 1.8, y, 7.9, idx.K);
    }

    // 5. Vibrant red obi sash + thin gold obijime + bow & swaying tails
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      const y = -8.5 + s * 9.5;
      const isCord = s > 0.42 && s < 0.56;
      for (let j = 0; j < 88; j++) {
        const a = (j / 88) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const c = isCord ? idx.gd : (i === 0 || i === 18 ? idx.r0 : obiSh(lightOf(ca, 0.1, sa)));
        plot3(ca * 12.1, y, sa * 8.1, c);
      }
    }
    // Front knot & twin hanging red tails
    for (let dy = -2.2; dy <= 2.2; dy += 0.55) {
      for (let dx = -3.4; dx <= 3.4; dx += 0.55) {
        if (Math.abs(dx) * 0.8 + Math.abs(dy) <= 3.4) {
          plot3(dx, -3.6 + dy, 8.9, Math.hypot(dx, dy) < 1.0 ? idx.gd : (dy < 0 ? idx.r2 : idx.r1));
        }
      }
    }
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const y = -1.0 + u * 13.5;
      const lx = -2.4 - u * 2.5 + tailSway * u;
      const rx = 2.0 + u * 2.8 + tailSway * u * 1.15;
      for (let w = -1.3; w <= 1.3; w += 0.55) {
        plot3(lx + w, y, 8.8 + u * 1.0, w < -0.4 ? idx.r2 : (w > 0.6 ? idx.r0 : idx.r1));
        plot3(rx + w, y, 8.6 + u * 0.9, w < -0.4 ? idx.r1 : idx.r0);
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
return yukata_iso;
},
function(){
const furisode_iso = (() => {
  // 振袖　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "c0", "c1", "c2", "c3", "g0", "g1", "g2", "g3", "p0", "p1", "w0", "w1", "lf"];
  const colors = {
    K: "#2a101c",
    c0: "#761026", c1: "#b01a34", c2: "#e23044", c3: "#fc666c",
    g0: "#9c6814", g1: "#d69e24", g2: "#face44", g3: "#fff4a2",
    p0: "#ffa8c6", p1: "#ffd6e8", w0: "#bac8e0", w1: "#fcfaf6", lf: "#58a868"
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
    return rx * -0.46 + ry * -0.48 + rz2 * 0.74;
  }
  function redSh(l) {
    if (l > 0.48) return idx.c3;
    if (l > 0.14) return idx.c2;
    if (l > -0.22) return idx.c1;
    return idx.c0;
  }
  function goldSh(l) {
    if (l > 0.55) return idx.g3;
    if (l > 0.18) return idx.g2;
    if (l > -0.20) return idx.g1;
    return idx.g0;
  }
  function flower(x, y, z, r, isGold) {
    const pCol = isGold ? idx.g2 : idx.p0;
    const hCol = isGold ? idx.g3 : idx.p1;
    const cCol = isGold ? idx.c2 : idx.g2;
    for (let dy = -r; dy <= r; dy += 0.65) {
      for (let dx = -r; dx <= r; dx += 0.65) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        const a = Math.atan2(dy, dx);
        if (d > r * (0.76 + 0.26 * Math.cos(a * 5)) + 0.2) continue;
        plot3(x + dx, y + dy, z + 0.5, d < 0.9 ? cCol : (dx + dy < 0.7 ? hCol : pCol));
      }
    }
    plot3(x + r + 0.6, y + 0.8, z + 0.3, idx.lf);
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 1. Dark inner neck cavity
    for (let r = 0; r <= 6.5; r += 0.65) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -27.5, Math.sin(a) * r * 0.66, idx.c0);
      }
    }

    // 2. Crimson kimono body & skirt + gold hem band
    for (let i = 0; i <= 116; i++) {
      const s = i / 116;
      const y = -28 + s * 59;
      const su = Math.max(0, (s - 0.48) / 0.52);
      const rx = 11.4 + su * 2.5;
      const rz = 7.4 + su * 1.7;
      const swaySk = Math.sin(ph - su * 0.9) * 1.2 * su;
      const isHem = s > 0.935;
      for (let j = 0; j < 110; j++) {
        const a = (j / 110) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, s < 0.06 ? -0.4 : 0.04, sa);
        let c = isHem ? goldSh(l) : redSh(l);
        if (s > 0.48 && sa > 0.85 && Math.abs(ca - (0.2 + su * 0.1)) < 0.045) c = idx.K;
        plot3(ca * rx + swaySk, y, sa * rz, c);
      }
    }
    // Skirt flowers
    flower(-4.5, 9.5, 8.6, 2.7, true);
    flower(4.4, 15.5, 8.8, 2.7, false);
    flower(-3.6, 22.0, 9.0, 2.7, false);
    flower(5.6, 24.5, 8.6, 2.1, true);

    // 3. Extra-long sweeping furisode sleeves (pendulum wave!)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 88; i++) {
        const u = i / 88;
        const y = -25 + u * 47.0;
        const wave = Math.sin(ph - u * 1.9 + (side === 1 ? 0 : 0.35)) * 3.8 * Math.pow(u, 1.35);
        const xEnd = side * (25.5 + Math.sin(u * 0.9) * 1.5) + wave;
        for (let k = 0; k <= 28; k++) {
          const v = k / 28;
          const x = side * 11.2 + v * (xEnd - side * 11.2);
          if (u > 0.88 && v > 0.84 && (u - 0.88) + (v - 0.84) > 0.15) continue;
          const goldBand = Math.abs((u - 0.72) + v * 0.22) < 0.042;
          const thick = 3.0 - v * 0.7;
          for (let h = -1; h <= 1; h += 0.5) {
            const c = goldBand ? idx.g2 : redSh(lightOf(side * 0.25, h > 0 ? 0.0 : -0.2, h));
            plot3(x, y, h * thick, v < 0.07 ? idx.K : c);
          }
        }
      }
      const w1 = Math.sin(ph - 0.5) * 1.0;
      const w2 = Math.sin(ph - 1.1) * 2.0;
      const w3 = Math.sin(ph - 1.6) * 3.0;
      flower(side * 18.2 + w1, -14.5, 2.8, 2.6, false);
      flower(side * 19.6 + w2, -1.5, 2.8, 2.6, true);
      flower(side * 17.5 + w3, 12.0, 2.8, 2.4, false);
    }

    // 4. White + gold han-eri inner collar
    for (let i = 0; i <= 34; i++) {
      const k = i / 34;
      const y = -28 + k * 17.5;
      if (k < 0.72) {
        const rx = 6.2 - k * 9.5;
        plot3(rx - 0.7, y, 7.6, idx.w0);
        plot3(rx, y, 7.7, idx.w1);
        plot3(rx + 0.9, y, 7.5, idx.g2);
      }
      const lx = -6.2 + k * 9.8;
      plot3(lx - 0.9, y, 7.9, idx.g2);
      plot3(lx, y, 8.1, idx.w1);
      plot3(lx + 0.9, y, 8.0, idx.w0);
      plot3(lx + 1.6, y, 7.8, idx.K);
    }

    // 5. Opulent golden obi + crimson obijime + bow & diamond obidome
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const y = -9.5 + s * 10.5;
      const isCord = s > 0.44 && s < 0.56;
      for (let j = 0; j < 92; j++) {
        const a = (j / 92) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pat = ((i + j) % 4 === 0);
        let c = isCord ? idx.c1 : goldSh(lightOf(ca, 0.1, sa) + (pat ? 0.25 : 0));
        if (i === 0 || i === 20) c = idx.g0;
        plot3(ca * 12.2, y, sa * 8.2, c);
      }
    }
    // Ornate bow + gem clasp
    for (let dy = -3.0; dy <= 3.0; dy += 0.55) {
      for (let dx = -5.2; dx <= 5.2; dx += 0.55) {
        if (Math.abs(dx) * 0.65 + Math.abs(dy) <= 3.6 && Math.abs(dx) > 1.2) {
          plot3(dx, -4.2 + dy, 8.9, dy < 0 ? idx.g3 : (dy > 1.2 ? idx.g0 : idx.g2));
        }
      }
    }
    plot3(0, -4.2, 9.6, idx.c3); plot3(-0.7, -4.2, 9.5, idx.c2); plot3(0.7, -4.2, 9.5, idx.c1);
    plot3(0, -4.9, 9.6, idx.g3); plot3(0, -3.5, 9.5, idx.g0);

    // Subtle sparkle on golden obi
    const sp = t % 24;
    if (sp >= 4 && sp <= 10) {
      const m = proj(-5.5, -7.2, 8.8);
      const gx = Math.round(m[0]), gy = Math.round(m[1]);
      put(gx, gy, 90, idx.w1);
      if (sp >= 6 && sp <= 8) {
        put(gx - 1, gy, 90, idx.g3); put(gx + 1, gy, 90, idx.g3);
        put(gx, gy - 1, 90, idx.g3); put(gx, gy + 1, 90, idx.g3);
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
return furisode_iso;
},
function(){
const pleatedskirt_iso = (() => {
  // プリーツスカート　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n0", "n1", "n2", "g0", "g1", "g2", "w0", "w1", "bt", "sh"];
  const colors = {
    K: "#161428",
    n0: "#161e3e", n1: "#223060", n2: "#344a88",
    g0: "#1a543e", g1: "#2e8a60", g2: "#52b884",
    w0: "#a8bada", w1: "#f4f8ff", bt: "#788098", sh: "#bacce8"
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
  const cosP = Math.cos(0.46), sinP = Math.sin(0.46);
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

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pleats = 16;

    // 1. Inside hollow waist ellipse (clearly seen from quarter-view above!)
    for (let i = 0; i <= 14; i++) {
      const y = -23 + i * 0.7;
      for (let j = 0; j < 110; j++) {
        const a = (j / 110) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Back inner wall shows dark tartan lining
        if (sa < 0.08) plot3(ca * 17.5, y, sa * 12.0, idx.n0);
      }
    }
    for (let r = 0; r <= 17.2; r += 1.0) {
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        plot3(Math.cos(a) * r, -13.5, Math.sin(a) * r * 0.68, idx.K);
      }
    }

    // 2. Fitted waistband with tartan stripe & side button
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const y = -23 + s * 8.5;
      const rx = 18.2 + s * 0.5;
      const rz = 12.6 + s * 0.35;
      for (let j = 0; j < 132; j++) {
        const a = (j / 132) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = ca < -0.25 ? idx.n2 : (ca > 0.45 ? idx.n0 : idx.n1);
        if (s > 0.42 && s < 0.58) c = ca > 0.45 ? idx.g0 : idx.g1;
        if (s > 0.88) c = idx.n0;
        if (sa > 0.4 && Math.abs(ca - 0.62) < 0.08 && s > 0.30 && s < 0.72) c = idx.bt;
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 3. Crisp fanned knife-pleated skirt with travelling wave billowing left->right
    for (let i = 0; i <= 104; i++) {
      const u = i / 104; // 0 waist -> 1 hem
      const yBase = -14.5 + u * 35.0;
      const hGreen = (u > 0.16 && u < 0.25) || (u > 0.52 && u < 0.61) || (u > 0.78 && u < 0.85);
      const hWhite = Math.abs(u - 0.39) < 0.022 || Math.abs(u - 0.70) < 0.022 || Math.abs(u - 0.90) < 0.022;
      for (let j = 0; j < 236; j++) {
        const a = (j / 236) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pPos = (j / 236) * pleats;
        const pFrac = pPos - Math.floor(pPos);
        // Sawtooth knife pleat radial relief
        const pleatOut = (pFrac < 0.26 ? (pFrac / 0.26) : (1 - (pFrac - 0.26) / 0.74)) * (0.7 + u * 2.1);
        // Wave travelling left -> right
        const wave = Math.sin(ph - ca * 2.5 - sa * 0.4) * u * u * 2.8;
        const rx = 18.2 + u * 8.8 + pleatOut + wave;
        const rz = 12.6 + u * 6.0 + pleatOut * 0.68 + wave * 0.5;
        const y = yBase - Math.abs(wave) * 0.32;

        const isCrease = pFrac < 0.10;
        const isShadow = pFrac < 0.34;
        const isLit = pFrac > 0.68 && pFrac < 0.92;
        const vGreen = pFrac > 0.48 && pFrac < 0.62;
        const vWhite = Math.abs(pFrac - 0.74) < 0.055;

        let c;
        if (isCrease) c = idx.K;
        else if (isShadow || ca > 0.52) {
          if (hWhite || vWhite) c = idx.w0;
          else if (hGreen || vGreen) c = idx.g0;
          else c = idx.n0;
        } else {
          if (hWhite || vWhite) c = idx.w1;
          else if (hGreen || vGreen) c = isLit ? idx.g2 : idx.g1;
          else c = (isLit && ca < 0.28) ? idx.n2 : idx.n1;
        }
        if (u > 0.96 && !isCrease) c = isShadow ? idx.n0 : idx.sh;
        plot3(ca * rx, y, sa * rz, c);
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
return pleatedskirt_iso;
},
function(){
const hightops_iso = (() => {
  // ハイカットスニーカー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "r0", "r1", "r2", "r3", "w0", "w1", "w2", "w3", "ey", "ln"];
  const colors = {
    K: "#24121e",
    r0: "#7a1222", r1: "#b62030", r2: "#e43442", r3: "#ff7276",
    w0: "#889cc2", w1: "#bccee8", w2: "#eaf2fc", w3: "#fffefc",
    ey: "#9ca6ba", ln: "#4c5672"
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

  // Rotate slightly so toe faces front-right & outer logo side faces viewer-left-front
  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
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

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 0.5 + 0.5;
    const tilt = -bounce * 0.10;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const bobY = -bounce * 2.4;
    const laceSway = Math.sin(ph - 0.8) * 3.4;

    function plotShoe(px, py, pz, c) {
      const dx = px - 16, dy = py - 22;
      const rx = 16 + dx * ct - dy * st;
      const ry = 22 + dx * st + dy * ct + bobY;
      const p = proj(rx, ry, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Thick sculpted white rubber outsole (x: -29..31)
    for (let u = 0; u <= 112; u++) {
      const x = -29 + (u / 112) * 60;
      const nx = x / 30.0;
      const halfW = nx > 0.32
        ? Math.sqrt(Math.max(0.0, 1 - Math.pow((nx - 0.32) / 0.68, 2))) * 12.6
        : 11.4 + Math.sin((nx + 1) * 1.4) * 1.0;
      for (let y = 14.5; y <= 23.0; y += 0.65) {
        const isTop = y < 15.6;
        const isFox = y > 16.9 && y < 18.5;
        for (let z = -halfW; z <= halfW; z += (Math.abs(z) > halfW - 1.4 || isTop || y > 22.1) ? 0.55 : 2.4) {
          let c = idx.w2;
          if (y > 21.6) c = idx.w0;
          else if (isFox) c = z > -2 ? idx.r2 : idx.r0;
          else if (isTop) c = idx.K;
          else if (y > 19.6 || z < -3) c = idx.w1;
          else if (y < 16.9 && x > 6) c = idx.w3;
          plotShoe(x, y, z, c);
        }
      }
    }

    // 2. Red canvas vamp & white rounded rubber toe cap
    for (let x = -29; x <= 30; x += 0.65) {
      const nx = x / 30.0;
      const halfW = nx > 0.32
        ? Math.sqrt(Math.max(0.0, 1 - Math.pow((nx - 0.32) / 0.68, 2))) * 11.8
        : 10.6 + Math.sin((nx + 1) * 1.4) * 0.9;
      let topY;
      if (x < -4) topY = 1.0;
      else if (x < 14) topY = 1.0 + (x + 4) * 0.42;
      else topY = 8.6 + Math.pow((x - 14) / 16.5, 1.85) * 6.0;
      for (let j = 0; j < 46; j++) {
        const a = (j / 46) * Math.PI;
        const z = Math.cos(a) * halfW;
        const y = 14.8 - Math.sin(a) * (14.8 - topY);
        if (x < -6 && y < 4) continue;
        const isToeCap = x > 14.0 - Math.abs(z) * 0.22;
        let c;
        if (isToeCap) {
          const seam = Math.abs(x - (14.0 - Math.abs(z) * 0.22)) < 0.9;
          c = seam ? idx.w0 : (y < 10.5 && z > -2 ? idx.w3 : (y > 13.5 || z < -3 ? idx.w1 : idx.w2));
        } else {
          c = (z < -4.5 || y > 13.2) ? idx.r0 : (y < topY + 2.8 && z > 0 ? idx.r3 : (z < 2 ? idx.r1 : idx.r2));
          if (Math.abs(x - -23) < 0.85 && z > 2) c = idx.w1;
        }
        plotShoe(x, y, z, c);
      }
    }

    // 3. Tall red canvas high-top ankle shaft
    for (let i = 0; i <= 54; i++) {
      const s = i / 54;
      const y = -23.5 + s * 34.0;
      const cxA = -15.5 + s * 3.6;
      const rx = 12.2 + s * 2.5;
      const rz = 9.8 + s * 1.1;
      for (let j = 0; j < 84; j++) {
        const a = (j / 84) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = cxA + ca * rx;
        const pz = sa * rz;
        let c;
        if (s < 0.10) c = sa < -0.2 ? idx.w1 : idx.w2;
        else if (sa < -0.35 || ca < -0.68) c = idx.r0;
        else if (s < 0.35 && sa > 0.25) c = idx.r3;
        else c = sa > 0.15 ? idx.r2 : idx.r1;
        if (ca > -0.78 && ca < -0.66 && sa > 0.2 && s > 0.16 && s < 0.8) c = idx.w1;
        plotShoe(px, y, pz, c);
      }
    }
    // Dark hollow ankle cavity interior
    for (let r = 0; r <= 9.6; r += 0.75) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plotShoe(-15.5 + Math.cos(a) * r, -21.2, Math.sin(a) * r * 0.78, idx.ln);
      }
    }

    // 4. White curved tongue peeking out front of ankle collar
    for (let i = 0; i <= 16; i++) {
      const s = i / 16;
      const tx = -4.2 + s * 3.6;
      const ty = -26.8 + s * 12.0;
      for (let z = -5.0; z <= 5.0; z += 0.65) {
        plotShoe(tx, ty, z, s < 0.25 || z > 1 ? idx.w3 : idx.w2);
      }
    }

    // 5. Round white ankle patch with red star dot on outer side (+z facing viewer)
    for (let dy = -5.2; dy <= 5.2; dy += 0.55) {
      for (let dx = -5.2; dx <= 5.2; dx += 0.55) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        const c = (d > 4.0) ? idx.w0 : ((Math.abs(dx) + Math.abs(dy) < 2.2) ? idx.r2 : (dx + dy > 1.4 ? idx.w1 : idx.w3));
        plotShoe(-14.2 + dx, -7.8 + dy, 11.4, c);
      }
    }

    // 6. Silver eyelets & criss-cross white laces + swaying loose tips
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const lx = -2.2 + u * 14.4;
      const ly = -17.5 + u * 23.0;
      plotShoe(lx, ly, 5.8, idx.ey);
      plotShoe(lx, ly, -5.8, idx.ey);
      for (let s = -5.4; s <= 5.4; s += 0.55) {
        plotShoe(lx + 0.7, ly - 0.5 + (s / 10.8) * 1.6, s, s > 0 ? idx.w3 : idx.w2);
        plotShoe(lx + 1.6, ly - 0.2 - (s / 10.8) * 1.6, s, idx.w1);
      }
    }
    for (let k = 0; k <= 14; k++) {
      const u = k / 14;
      plotShoe(-1.2 + u * 10.0 + laceSway * u, -17.5 + u * 5.8 + Math.sin(u * 4) * 1.4, 7.6 + u * 2.8, u > 0.7 ? idx.w1 : idx.w3);
      plotShoe(-2.6 + u * 8.6 - laceSway * u * 0.6, -18.5 + u * 7.6, 7.2 + u * 2.2, u > 0.7 ? idx.w0 : idx.w2);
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
return hightops_iso;
},
function(){
const leathershoe_iso = (() => {
  // 革靴　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "b0", "b1", "b2", "b3", "s0", "s1", "sl", "wl", "in"];
  const colors = {
    K: "#1c1010",
    b0: "#361c14", b1: "#58301e", b2: "#80482a", b3: "#b27044",
    s0: "#e8c298", s1: "#fffaf0", sl: "#261612", wl: "#4a2e20", in: "#281412"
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

  // Rotate slightly so right toe comes toward viewer-right-front & glossy side faces us!
  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.34), sinP = Math.sin(0.34);
  const cx = 41, cy = 40;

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

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    // Start sheen right on the instep/vamp on frame 0 as a polished showcase glint!
    const shineX = 8 + (((t + 26) % N) / N) * 58 - 22;

    function plot3(px, py, pz, c) {
      const p = proj(px, py + bob, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Dark wooden welt sole & block heel (x: -31..32)
    for (let u = 0; u <= 116; u++) {
      const x = -31 + (u / 116) * 63;
      const nx = x / 31.5;
      const halfW = nx > 0.35
        ? Math.sqrt(Math.max(0.0, 1 - Math.pow((nx - 0.35) / 0.65, 2))) * 12.2
        : 10.6 - Math.sin((nx + 0.5) * 3.1) * 1.1;
      const isHeel = x < -10;
      const maxY = isHeel ? 17.5 : 13.8;
      for (let y = 9.4; y <= maxY; y += 0.65) {
        for (let z = -halfW; z <= halfW; z += (Math.abs(z) > halfW - 1.4 || y < 10.4 || y > maxY - 0.8) ? 0.55 : 2.4) {
          plot3(x, y, z, y < 10.6 ? idx.wl : (y < 11.8 ? idx.b2 : idx.sl));
        }
      }
    }

    // 2. Sculpted glossy espresso oxford leather upper (right-facing)
    for (let x = -30; x <= 31; x += 0.6) {
      const nx = x / 31.5;
      const halfW = nx > 0.35
        ? Math.sqrt(Math.max(0.0, 1 - Math.pow((nx - 0.35) / 0.65, 2))) * 11.6
        : 10.1 - Math.sin((nx + 0.5) * 3.1) * 1.0;
      let topY;
      if (x < -22) topY = -12.0;
      else if (x < -6) topY = -6.8 + Math.pow((x + 14) / 9.0, 2) * -4.2;
      else if (x < 10) topY = -10.5 + ((x + 6) / 16) * 11.5;
      else topY = 1.0 + Math.pow((x - 10) / 21.5, 1.85) * 8.6;
      for (let j = 0; j < 52; j++) {
        const a = (j / 52) * Math.PI;
        const z = Math.cos(a) * halfW;
        const y = 10.2 - Math.sin(a) * (10.2 - topY);
        if (x > -24 && x < -5 && Math.abs(z) < 7.2 && y < -5.2) continue;

        let c = idx.b2;
        if (y > 8.0 || z < -5.5 || x < -25) c = idx.b0;
        else if (y > 4.2 || z < -1.5) c = idx.b1;
        else if (y < topY + 3.2 && z > -2) c = idx.b3;
        // Curved cap-toe brogue seam
        if (Math.abs(x - (13.8 - Math.abs(z) * 0.25)) < 0.85) c = idx.b0;
        // Quarter side stitch
        if (Math.abs(x - (-5.2 + (y + 7) * 0.6)) < 0.75 && y < 7.8) c = idx.b0;
        // Gliding glossy white reflection ribbon across instep->toe!
        const diag = x + y * 0.85;
        const dShine = Math.abs(diag - shineX);
        if (shineX > -8 && shineX < 34 && dShine < 4.2 && x > -5 && y < 7.8 && z > -3.5) {
          c = dShine < 1.9 ? idx.s1 : idx.s0;
        }
        plot3(x, y, z, c);
      }
    }

    // 3. Dark inside ankle collar cavity
    for (let x = -24; x <= -5; x += 0.8) {
      const rx = (x + 14.5) / 9.5;
      const hw = Math.sqrt(Math.max(0, 1 - rx * rx)) * 7.2;
      for (let z = -hw; z <= hw; z += 0.8) {
        plot3(x, -4.8 + Math.abs(z) * 0.22, z, idx.in);
      }
    }

    // 4. Neat dark laces across oxford vamp
    for (let i = 0; i < 4; i++) {
      const lx = -3.8 + i * 4.0;
      const ly = -7.2 + i * 2.5;
      for (let z = -3.8; z <= 3.8; z += 0.55) {
        plot3(lx, ly, z, z < 0 ? idx.K : idx.b3);
        plot3(lx + 0.9, ly + 0.35, z, idx.K);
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
return leathershoe_iso;
},
function(){
const knitbeanie_iso = (() => {
  // ニット帽　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "g0", "g1", "g2", "g3", "g4", "g5"];
  const colors = {
    K: "#141a1e",
    g0: "#12342a", g1: "#1e523e", g2: "#307a58", g3: "#54a676", g4: "#98d6a8", g5: "#e8f8e8"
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

  const cosY = Math.cos(-0.24), sinY = Math.sin(-0.24);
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
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.56 + rz2 * 0.67;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pomDx = Math.sin(ph) * 3.2;
    const pomDy = Math.abs(Math.sin(ph)) * 1.1;
    const shineX = -26 + (t / N) * 52;

    // 1. Inside hollow beanie rim underside
    for (let r = 0; r <= 23.0; r += 1.4) {
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        plot3(Math.cos(a) * r, 15.0, Math.sin(a) * r * 0.72, idx.g0);
      }
    }

    // 2. Plump dome knit body converging to crown
    for (let i = 0; i <= 62; i++) {
      const u = i / 62; // 0 top -> 1 cuff join
      const y = -20.5 + u * 26.0;
      const r = 4.8 + Math.sin(u * Math.PI * 0.56) * 21.8;
      const rz = r * 0.76;
      for (let j = 0; j < 138; j++) {
        const a = (j / 138) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rib = Math.cos(a * 16);
        const chev = ((Math.round(i * 0.45 + Math.abs(rib * 2))) & 1) === 0;
        const l = lightOf(ca * 0.85, -0.55 + u * 0.6, sa * 0.85);
        const px = ca * (r + rib * 0.65);
        const pz = sa * (rz + rib * 0.5);
        let c = idx.g1;
        if (rib < -0.45 || l < -0.35) c = idx.g0;
        else if (rib > 0.32 && l > 0.05) c = chev ? idx.g3 : idx.g2;
        else if (l > 0.15) c = idx.g2;
        // Soft light sweeping over knit stitches
        if (Math.abs(px - shineX) < 5.0 && rib > 0.2 && sa > -0.2) {
          c = Math.abs(px - shineX) < 2.2 ? idx.g5 : idx.g4;
        }
        plot3(px, y, pz, c);
      }
    }

    // 3. Thick folded vertical ribbed cuff brim
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      const y = 2.0 + s * 15.0;
      const bulge = Math.sin(s * Math.PI) * 1.4;
      const rx = 27.2 + bulge;
      const rz = 20.5 + bulge * 0.75;
      for (let j = 0; j < 150; j++) {
        const a = (j / 150) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rib = Math.sin(a * 22);
        const l = lightOf(ca, 0.05, sa);
        const px = ca * (rx + rib * 0.55);
        const pz = sa * (rz + rib * 0.42);
        let c = idx.g1;
        if (s < 0.08 || s > 0.92 || rib < -0.38 || l < -0.35) c = idx.g0;
        else if (rib > 0.32 && l > 0.1) c = s < 0.28 ? idx.g4 : idx.g3;
        else if (rib > 0.05 && l > -0.05) c = idx.g2;
        if (Math.abs(px - shineX) < 4.5 && rib > 0.28 && sa > 0.1 && s < 0.6) c = idx.g4;
        plot3(px, y, pz, c);
      }
    }

    // 4. Fluffy round pom-pom perched on crown, bobbing left-right!
    const pcx = pomDx, pcy = -25.0 + pomDy, pcz = 0;
    for (let dy = -8.5; dy <= 8.5; dy += 0.65) {
      for (let dx = -8.5; dx <= 8.5; dx += 0.65) {
        const r2 = dx * dx + dy * dy;
        if (r2 > 70) continue;
        const dz = Math.sqrt(Math.max(0, 70 - r2));
        const ang = Math.atan2(dy, dx);
        const fluff = 7.4 + Math.sin(ang * 7 + ph * 0.5) * 0.9;
        if (Math.hypot(dx, dy) > fluff) continue;
        const l = lightOf(dx / 8.5, dy / 8.5, dz / 8.5);
        let c = idx.g2;
        if (l < -0.15) c = idx.g0;
        else if (l < 0.15) c = idx.g1;
        else if (l > 0.58) c = idx.g4;
        else if (l > 0.32) c = idx.g3;
        if ((((dx + 10) | 0) + ((dy + 10) | 0) * 2) % 4 === 0 && l > 0.42) c = idx.g5;
        plot3(pcx + dx, pcy + dy, pcz + dz * 0.5, c);
        plot3(pcx + dx, pcy + dy, pcz - dz * 0.35, idx.g0);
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
return knitbeanie_iso;
},
function(){
const beret_iso = (() => {
  // ベレー帽　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "e0", "e1", "e2", "e3", "e4", "hd"];
  const colors = {
    K: "#240e18",
    e0: "#4c1426", e1: "#7a1e38", e2: "#a8304c", e3: "#d4526c", e4: "#f498a6", hd: "#340e1a"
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

  const cosP = Math.cos(0.36), sinP = Math.sin(0.36);
  const cx = 41, cy = 44;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.08 + Math.sin(ph) * 0.085;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const stemLag = Math.sin(ph - 0.85) * 3.0;

    function plot3(px, py, pz, c) {
      // Tilt gently right around base center
      const tx = px * ct - py * st;
      const ty = px * st + py * ct;
      const ry = ty * cosP + pz * sinP;
      const rz = -ty * sinP + pz * cosP;
      put(Math.round(cx + tx), Math.round(cy + ry), rz, c);
    }

    // 1. Recessed dark headband ellipse underneath
    for (let i = 0; i <= 14; i++) {
      const y = 7 + i * 0.6;
      for (let j = 0; j < 110; j++) {
        const a = (j / 110) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        plot3(ca * 21.5, y, sa * 18.0, i > 8 ? idx.hd : idx.e0);
      }
    }

    // 2. Plump flat felt disc body seen in elevated 3/4 view!
    for (let i = 0; i <= 62; i++) {
      const s = i / 62; // 0 top center -> 1 outer droop -> bottom tuck
      const th = s * Math.PI * 0.82;
      const rad = Math.sin(th) * 30.5;
      const y = -Math.cos(th) * 14.5 + (s > 0.6 ? (s - 0.6) * 10 : 0);
      for (let j = 0; j < 144; j++) {
        const a = (j / 144) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const droop = ca * 2.4; // slight stylish diagonal droop to right
        const px = ca * rad;
        const pz = sa * rad * 0.88;
        const py = y + droop;
        const nx = ca * Math.sin(th);
        const ny = -Math.cos(th);
        const nz = sa * Math.sin(th);
        const l = nx * -0.46 + ny * -0.68 + nz * 0.56;
        const speck = (((j + i * 3) & 3) === 0);
        let c = idx.e2;
        if (s > 0.72 || l < -0.25) c = idx.e0;
        else if (l < 0.14) c = speck ? idx.e0 : idx.e1;
        else if (l > 0.72) c = speck ? idx.e3 : idx.e4;
        else if (l > 0.42) c = idx.e3;
        // Soft crease fold on lower right rim
        if (s > 0.45 && s < 0.72 && Math.abs(ca - 0.55) < 0.08 && sa > 0.3) c = idx.e0;
        plot3(px, py, pz, c);
      }
    }

    // 3. Cute little chobo stem perched on crown with delayed wobble!
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const sx = stemLag * u;
      const sy = -13.5 - u * 10.2;
      const r = 2.0 - u * 0.3;
      for (let dx = -r; dx <= r; dx += 0.55) {
        for (let dz = -r; dz <= r; dz += 0.55) {
          plot3(sx + dx, sy, dz, u > 0.55 && dx < 0 ? idx.e4 : (dx > 0.4 ? idx.e0 : idx.e2));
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
return beret_iso;
}
]);
