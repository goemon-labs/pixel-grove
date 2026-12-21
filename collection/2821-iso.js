window.pixelBatch("2821-iso",[
function(){
const sweatpants_iso = (() => {
  // スウェットパンツ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "g0", "g1", "g2", "g3", "w0", "w1"];
  const colors = {
    K: "#202230",
    g0: "#687286", g1: "#929cae", g2: "#bac4d2", g3: "#d8e0ea",
    w0: "#b4c2da", w1: "#fcfdff"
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
    return rx * -0.46 + ry * -0.52 + rz2 * 0.72;
  }
  function graySh(l, heth) {
    if (l > 0.44) return idx.g3;
    if (l > 0.08) return heth ? idx.g1 : idx.g2;
    if (l > -0.26) return idx.g1;
    return idx.g0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cordSway = Math.sin(ph) * 3.0;
    const kneeShift = Math.sin(ph - 0.9) * 1.6;

    // 1. Hollow dark waist cavity seen from above
    for (let r = 0; r <= 15.0; r += 1.0) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plot3(Math.cos(a) * r, -24.5, Math.sin(a) * r * 0.65, idx.g0);
      }
    }

    // 2. Gathered elastic waistband
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      const y = -28.0 + s * 8.0;
      const rx = 16.0 + s * 1.4;
      const rz = 10.4 + s * 0.9;
      for (let j = 0; j < 104; j++) {
        const a = (j / 104) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const gath = Math.sin(a * 24);
        const l = lightOf(ca, 0.05, sa);
        let c = (s > 0.88 || gath < -0.5) ? idx.g0 : graySh(l + (gath > 0.35 ? 0.14 : -0.06), false);
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 3. Hip section with angled slash pockets
    for (let i = 0; i <= 26; i++) {
      const s = i / 26;
      const y = -20.0 + s * 12.5;
      const rx = 17.5 + s * 1.4;
      const rz = 11.4 + s * 0.8;
      for (let j = 0; j < 108; j++) {
        const a = (j / 108) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const heth = ((i * 3 + j * 5) & 7) === 0;
        let c = graySh(lightOf(ca, 0.04, sa), heth);
        if (s > 0.65 && sa > 0.6 && Math.abs(ca) < 0.09) c = idx.g0;
        if (sa > 0.35 && Math.abs(Math.abs(ca) - (0.90 - s * 0.32)) < 0.045) c = idx.g0;
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 4. Two relaxed tapered jogger legs with knee creases & ribbed cuffs
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 76; i++) {
        const u = i / 76;
        const y = -8.0 + u * 37.5;
        const lx = side * (9.2 - u * 0.8) + (u > 0.25 && u < 0.65 ? kneeShift * 0.45 : 0);
        const puff = u > 0.78 && u < 0.90 ? Math.sin(((u - 0.78) / 0.12) * Math.PI) * 1.7 : 0;
        const rx = 8.4 - u * 2.5 + puff;
        const rz = 7.4 - u * 2.1 + puff * 0.8;
        const isCuff = u > 0.87;
        for (let j = 0; j < 56; j++) {
          const a = (j / 56) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca, 0.05, sa);
          let c;
          if (isCuff) {
            const rib = Math.sin(a * 14);
            c = u < 0.89 ? idx.g0 : (rib < -0.3 || l < -0.22 ? idx.g0 : (rib > 0.3 && l > 0.1 ? idx.g3 : idx.g1));
          } else {
            const heth = ((i * 3 + j * 7) & 7) === 0;
            c = graySh(l, heth);
            const ku = 0.42 + kneeShift * 0.03;
            if (sa > 0.35 && Math.abs(u - ku) < 0.03 && Math.abs(ca) < 0.6) c = idx.g0;
            else if (sa > 0.35 && Math.abs(u - (ku - 0.06)) < 0.025 && Math.abs(ca) < 0.5) c = idx.g3;
          }
          plot3(lx + ca * rx, y, sa * rz, c);
        }
      }
    }

    // 5. White waist eyelets + knot + swaying drawstring ends
    plot3(-2.4, -23.5, 11.2, idx.g0);
    plot3(2.4, -23.5, 11.2, idx.g0);
    plot3(-1.0, -23.5, 11.6, idx.w1);
    plot3(0.0, -23.5, 11.7, idx.w1);
    plot3(1.0, -23.5, 11.6, idx.w0);
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const lx = -1.6 - u * 3.0 + cordSway * Math.pow(u, 1.3);
      const rx = 1.6 + u * 2.8 + cordSway * Math.pow(u, 1.3) * 1.1;
      plot3(lx, -22.5 + u * 16.5, 12.2 + u * 0.8, idx.w1);
      plot3(lx + 0.8, -22.5 + u * 16.5, 12.1 + u * 0.8, idx.w0);
      if (u < 0.85) {
        plot3(rx, -22.5 + u * 16.5, 12.2 + u * 0.8, idx.w1);
        plot3(rx + 0.8, -22.5 + u * 16.5, 12.1 + u * 0.8, idx.w0);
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
return sweatpants_iso;
},
function(){
const chino_iso = (() => {
  // チノパン　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "b0", "b1", "b2", "b3", "b4", "bt"];
  const colors = {
    K: "#2c1e16",
    b0: "#866644", b1: "#b08c62", b2: "#d6b280", b3: "#eed2a4", b4: "#fcecc8", bt: "#5e402a"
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
    return rx * -0.46 + ry * -0.52 + rz2 * 0.72;
  }
  function beigeSh(l) {
    if (l > 0.56) return idx.b4;
    if (l > 0.22) return idx.b3;
    if (l > -0.08) return idx.b2;
    if (l > -0.34) return idx.b1;
    return idx.b0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swayR = Math.sin(ph) * 2.8;
    const lightShift = Math.sin(ph) * 0.10;

    // 1. Hollow dark waist cavity seen from above
    for (let r = 0; r <= 15.0; r += 1.0) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plot3(Math.cos(a) * r, -25.0, Math.sin(a) * r * 0.65, idx.b0);
      }
    }

    // 2. Clean waistband with raised empty belt loops (NO belt!) + button
    for (let i = 0; i <= 16; i++) {
      const s = i / 16;
      const y = -28.0 + s * 7.2;
      const rx = 16.0 + s * 0.8;
      const rz = 10.4 + s * 0.5;
      for (let j = 0; j < 104; j++) {
        const a = (j / 104) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, 0.05, sa);
        const loop = Math.abs(ca) < 0.06 || Math.abs(Math.abs(ca) - 0.52) < 0.055 || Math.abs(Math.abs(ca) - 0.88) < 0.055;
        let c = s > 0.88 ? idx.b0 : beigeSh(l + (loop && s > 0.12 ? 0.2 : 0));
        if (loop && s > 0.12 && s < 0.88) {
          plot3(ca * (rx + 0.6), y, sa * (rz + 0.5), c);
          continue;
        }
        plot3(ca * rx, y, sa * rz, c);
      }
    }
    const bp = proj(0, -24.6, 11.2);
    put(Math.round(bp[0]), Math.round(bp[1]), bp[2] + 1.6, idx.bt);
    put(Math.round(bp[0]), Math.round(bp[1]) + 1, bp[2] + 1.6, idx.bt);

    // 3. Hip section with J-stitch fly & slanted side pockets
    for (let i = 0; i <= 26; i++) {
      const s = i / 26;
      const y = -20.8 + s * 13.0;
      const rx = 17.0 + s * 0.8;
      const rz = 11.0 + s * 0.5;
      for (let j = 0; j < 108; j++) {
        const a = (j / 108) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = beigeSh(lightOf(ca, 0.04, sa));
        if (sa > 0.65 && s < 0.8 && Math.abs(ca) < 0.04) c = idx.b0;
        if (sa > 0.65 && s > 0.65 && s < 0.78 && ca > 0.04 && ca < 0.16) c = idx.b0;
        if (sa > 0.3 && s < 0.78 && Math.abs(Math.abs(ca) - (0.92 - s * 0.36)) < 0.04) c = idx.b0;
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 4. Straight tailored chino legs with crisp pressed center creases!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 78; i++) {
        const u = i / 78;
        const y = -8.2 + u * 38.0;
        const shX = side === 1 ? swayR * 0.5 * Math.pow(u, 1.45) : 0;
        const shZ = side === 1 ? swayR * 0.9 * Math.pow(u, 1.45) : 0;
        const lx = side * 8.9 + shX;
        const rx = 7.6 - u * 1.0, rz = 6.6 - u * 0.8;
        for (let j = 0; j < 54; j++) {
          const a = (j / 54) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const creaseOff = side === 1 ? lightShift : 0;
          const isCrease = sa > 0.75 && Math.abs(ca - creaseOff) < 0.14;
          let c = isCrease ? (side === -1 ? idx.b4 : idx.b3) : beigeSh(lightOf(ca, 0.04, sa));
          if (u > 0.93) c = idx.b0;
          plot3(lx + ca * rx, y, shZ + sa * rz, c);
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
return chino_iso;
},
function(){
const kneesocks_iso = (() => {
  // ハイソックス　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "w0", "w1", "w2", "w3", "r0", "r1", "r2", "in"];
  const colors = {
    K: "#1c182c",
    w0: "#7e94be", w1: "#b0c4e2", w2: "#e4eefa", w3: "#fffefc",
    r0: "#92182e", r1: "#d82a3e", r2: "#fc6872", in: "#62749a"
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
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 36, cy = 41;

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
    return rx * -0.46 + ry * -0.52 + rz2 * 0.72;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cuffStretch = Math.sin(ph * 2) * 1.4;
    const footSwing = Math.sin(ph) * 2.8;

    // 1. Hollow ribbed top cuff opening seen from above
    const cw = 11.4 + cuffStretch;
    for (let r = 0; r <= cw - 1.2; r += 0.9) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        plot3(-10.0 + Math.cos(a) * r, -23.5, Math.sin(a) * r * 0.76, r > cw - 2.6 ? idx.w0 : idx.in);
      }
    }

    // 2. Long vertical sock leg with ribbed cuff & TWO crisp crimson lines!
    for (let i = 0; i <= 92; i++) {
      const u = i / 92;
      const y = -26.0 + u * 45.0;
      const lx = -10.0 + (u > 0.6 ? footSwing * Math.pow((u - 0.6) / 0.4, 1.5) * 0.55 : 0);
      const rx = u < 0.3 ? (11.4 + cuffStretch * Math.max(0, 1 - u / 0.3)) : 10.6 - (u - 0.3) * 1.4;
      const rz = rx * 0.80;
      const stripe = (u > 0.12 && u < 0.19) || (u > 0.25 && u < 0.32);
      for (let j = 0; j < 82; j++) {
        const a = (j / 82) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rib = Math.sin(a * 16);
        const l = lightOf(ca, 0.05, sa);
        let c;
        if (stripe) c = l < -0.2 ? idx.r0 : (l > 0.38 ? idx.r2 : idx.r1);
        else if (u < 0.38) c = (rib < -0.35 || l < -0.28) ? idx.w0 : (rib > 0.32 && l > 0.12 ? idx.w3 : idx.w1);
        else c = l < -0.28 ? idx.w0 : (l < 0.05 || rib < -0.6 ? idx.w1 : (l > 0.42 ? idx.w3 : idx.w2));
        plot3(lx + ca * (rx + (u < 0.38 ? rib * 0.35 : 0)), y, sa * rz, c);
      }
    }

    // 3. Sculpted heel pocket + right-facing rounded foot swinging gently
    for (let u = 0; u <= 68; u++) {
      const s = u / 68; // 0 heel -> 1 toe tip
      const x = -20.5 + s * 46.5 + footSwing * Math.pow(s, 1.1);
      const rxEnd = s > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.82) / 0.18, 2))) * 8.4 : 8.4;
      const hRadY = s < 0.28 ? 8.8 - Math.pow(0.28 - s, 1.5) * 8.0 : 8.4 - Math.sin((s - 0.28) * 2.0) * 0.8;
      const ryH = s > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.82) / 0.18, 2))) * 6.8 : hRadY * 0.86;
      const cyF = 20.5 - (s > 0.82 ? 0 : Math.sin(s * Math.PI) * 0.5);
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const py = cyF + sa * ryH;
        const pz = ca * rxEnd;
        const l = lightOf(s > 0.82 ? 0.5 : 0, sa, ca);
        let c = l < -0.25 ? idx.w0 : (l < 0.08 ? idx.w1 : (l > 0.44 ? idx.w3 : idx.w2));
        if (s < 0.20 || s > 0.86) c = sa > 0.2 ? idx.w0 : idx.w1;
        plot3(x, py, pz, c);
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
return kneesocks_iso;
},
function(){
const loafers_iso = (() => {
  // ローファー　12fps・48コマ（アイソメトリック）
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
    b0: "#341a12", b1: "#582e1c", b2: "#82482a", b3: "#b06c42",
    s0: "#eac69e", s1: "#fffaf0", sl: "#241410", wl: "#44281c", in: "#281412"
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
  const cosP = Math.cos(0.36), sinP = Math.sin(0.36);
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

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const toeLift = -Math.max(0, Math.sin(ph)) * 0.11;
    const ct = Math.cos(toeLift), st = Math.sin(toeLift);
    const shineX = -16 + (((t + 26) % N) / N) * 54;

    function plot3(px, py, pz, c) {
      // Pivot on heel bottom (-18, 16) lifting toe upward!
      const dx = px + 18, dy = py - 16;
      const rx = -18 + dx * ct - dy * st;
      const ry = 16 + dx * st + dy * ct;
      const p = proj(rx, ry, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Low dark welt sole & compact heel block
    for (let u = 0; u <= 116; u++) {
      const x = -31 + (u / 116) * 63;
      const nx = x / 31.5;
      const halfW = nx > 0.35
        ? Math.sqrt(Math.max(0.0, 1 - Math.pow((nx - 0.35) / 0.65, 2))) * 12.2
        : 10.6 - Math.sin((nx + 0.5) * 3.1) * 1.1;
      const maxY = x < -10 ? 16.5 : 13.0;
      for (let y = 9.0; y <= maxY; y += 0.65) {
        for (let z = -halfW; z <= halfW; z += (Math.abs(z) > halfW - 1.4 || y < 10.0 || y > maxY - 0.8) ? 0.55 : 2.5) {
          plot3(x, y, z, y < 10.1 ? idx.wl : (y < 11.2 ? idx.b2 : idx.sl));
        }
      }
    }

    // 2. Slip-on penny loafer leather upper with raised moccasin apron seam!
    for (let x = -30; x <= 31; x += 0.6) {
      const nx = x / 31.5;
      const halfW = nx > 0.35
        ? Math.sqrt(Math.max(0.0, 1 - Math.pow((nx - 0.35) / 0.65, 2))) * 11.8
        : 10.2 - Math.sin((nx + 0.5) * 3.1) * 1.0;
      let topY;
      if (x < -22) topY = -10.5;
      else if (x < -2) topY = -6.0 + Math.pow((x + 12) / 11.0, 2) * -3.5;
      else if (x < 11) topY = -9.5 + ((x + 2) / 13) * 10.5;
      else topY = 1.0 + Math.pow((x - 11) / 20.5, 1.85) * 8.2;
      for (let j = 0; j < 52; j++) {
        const a = (j / 52) * Math.PI;
        const z = Math.cos(a) * halfW;
        const y = 9.8 - Math.sin(a) * (9.8 - topY);
        if (x > -24 && x < -1 && Math.abs(z) < 7.8 && y < -4.2) continue;

        let c = idx.b2;
        if (y > 7.6 || z < -5.5 || x < -25) c = idx.b0;
        else if (y > 4.2 || z < -1.5) c = idx.b1;
        else if (y < topY + 3.0 && z > -2) c = idx.b3;

        // Prominent rounded U-shaped moccasin apron seam on toe!
        if (x > 6 && x < 26) {
          const apR = Math.hypot((x - 10) / 14.5, z / 8.0);
          if (apR > 0.86 && apR < 1.02) c = idx.b0;
          else if (apR < 0.86 && y < topY + 2.5) c = idx.b3;
        }
        // Gliding glossy white highlight streak!
        const diag = x + y * 0.8;
        const dShine = Math.abs(diag - shineX);
        if (shineX > -8 && shineX < 34 && dShine < 4.2 && x > -2 && y < 7.5 && z > -3.5) {
          c = dShine < 1.8 ? idx.s1 : idx.s0;
        }
        plot3(x, y, z, c);
      }
    }

    // 3. Inside dark collar opening
    for (let x = -24; x <= -1; x += 0.8) {
      const rx = (x + 12.5) / 11.5;
      const hw = Math.sqrt(Math.max(0, 1 - rx * rx)) * 7.8;
      for (let z = -hw; z <= hw; z += 0.8) {
        plot3(x, -3.6 + Math.abs(z) * 0.25, z, idx.in);
      }
    }

    // 4. Iconic raised penny-loafer saddle strap & diamond slot across instep!
    for (let j = 0; j <= 44; j++) {
      const a = (j / 44) * Math.PI;
      const z = Math.cos(a) * 10.6;
      const sy = 8.6 - Math.sin(a) * 13.8;
      for (let dx = -3.2; dx <= 3.2; dx += 0.6) {
        const edge = Math.abs(dx) > 2.3;
        const slot = Math.abs(z) < 2.2 && Math.abs(dx) < 1.1;
        plot3(3.0 + dx, sy, z, slot ? idx.K : (edge ? idx.b0 : (dx < -0.5 ? idx.b3 : idx.b2)));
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
return loafers_iso;
},
function(){
const heelshoe_iso = (() => {
  // ハイヒール　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "r0", "r1", "r2", "r3", "g0", "g1", "n0", "n1", "sl"];
  const colors = {
    K: "#240c16",
    r0: "#6a0e22", r1: "#a81630", r2: "#e02c44", r3: "#ff7080",
    g0: "#ffe8ee", g1: "#fffefc", n0: "#b08c6c", n1: "#e4caaa", sl: "#26161a"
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

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const shineX = -12 + (((t + 36) % N) / N) * 56;

    function plot3(px, py, pz, c) {
      // Pivot gracefully on slender stiletto tip (-22, 26)
      const dx = px + 22, dy = py - 26;
      const rx = -22 + dx * ct - dy * st;
      const ry = 26 + dx * st + dy * ct;
      const p = proj(rx, ry, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Tall slender stiletto heel on the left
    for (let i = 0; i <= 52; i++) {
      const u = i / 52;
      const y = -6.0 + u * 31.5;
      const r = 3.2 - u * 1.7;
      const hx = -21.0 - u * 1.2;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const c = u > 0.91 ? idx.sl : (ca > 0.3 ? idx.r0 : (ca < -0.35 && sa > 0 ? idx.r3 : idx.r2));
        plot3(hx + ca * r, y, sa * r, c);
      }
    }

    // 2. Arched high-heel sole, beige curved inner insole, & sculpted red patent cup/toe!
    for (let i = 0; i <= 116; i++) {
      const u = i / 116; // 0 heel back -> 1 pointed toe tip
      const x = -29.0 + u * 60.0;
      const halfW = u > 0.72
        ? Math.max(0.8, Math.pow((1 - u) / 0.28, 0.72) * 9.8)
        : 8.6 + Math.sin(u * Math.PI * 1.2) * 1.6;
      // Sweeping sole arch profile
      let botY;
      if (u < 0.16) botY = -5.5 + (u / 0.16) * 2.5;
      else if (u < 0.62) botY = -3.0 + Math.sin(((u - 0.16) / 0.46) * Math.PI * 0.5) * 28.0;
      else botY = 25.0 - (u - 0.62) * 3.0;
      // Upper top edge profile (high back heel cup -> low scooped open vamp -> pointed toe)
      let topY;
      if (u < 0.24) topY = -23.5 + Math.pow(u / 0.24, 1.4) * 16.0;
      else if (u < 0.64) topY = -7.5 + Math.sin(((u - 0.24) / 0.40) * Math.PI * 0.65) * 23.0;
      else topY = 14.0 + Math.pow((u - 0.64) / 0.36, 1.2) * 9.5;

      // Dark thin sole + beige curved insole surface
      for (let z = -halfW; z <= halfW; z += 0.65) {
        plot3(x, botY + 0.6, z, idx.sl);
        plot3(x, botY - 0.6, z, Math.abs(z) > halfW - 1.2 ? idx.n0 : idx.n1);
      }

      // Red patent heel cup (back arc) & pointed toe vamp (front dome)
      const isBackCup = u < 0.30;
      const isToeDome = u > 0.58;
      const sideH = isBackCup ? (botY - topY) : Math.max(4.4, (botY - topY) * 0.62);
      for (let h = 0; h <= sideH; h += 0.6) {
        const y = botY - h;
        const diag = x + y * 0.6;
        const glossy = shineX > -20 && shineX < 36 && Math.abs(diag - shineX) < 3.6;
        const col = (glossy && h > 1.8) ? (Math.abs(diag - shineX) < 1.5 ? idx.g1 : idx.g0) : (h < 2.2 ? idx.r0 : (h > sideH - 1.8 ? idx.r3 : idx.r2));
        plot3(x, y, halfW, col);
        plot3(x, y, -halfW, idx.r1);
      }
      if (isBackCup) {
        for (let z = -halfW; z <= halfW; z += 0.65) {
          plot3(x, topY + 1.0, z, z > 0 ? idx.r3 : idx.r1);
        }
        if (u < 0.08) {
          for (let y = topY; y <= botY; y += 0.65) {
            for (let z = -halfW; z <= halfW; z += 0.7) plot3(x, y, z, idx.r0);
          }
        }
      }
      if (isToeDome) {
        for (let j = 0; j <= 32; j++) {
          const a = (j / 32) * Math.PI;
          const z = Math.cos(a) * halfW;
          const y = botY - Math.sin(a) * (botY - topY);
          const diag = x + y * 0.6;
          const glossy = shineX > -20 && shineX < 36 && Math.abs(diag - shineX) < 4.2 && z > -2;
          const col = glossy ? (Math.abs(diag - shineX) < 1.8 ? idx.g1 : idx.g0) : (z < -3 || y > botY - 2.2 ? idx.r0 : (Math.sin(a) > 0.7 ? idx.r3 : idx.r2));
          plot3(x, y, z, col);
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
return heelshoe_iso;
},
function(){
const geta_iso = (() => {
  // 下駄　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "w0", "w1", "w2", "w3", "w4", "r0", "r1", "r2"];
  const colors = {
    K: "#281814",
    w0: "#764e2e", w1: "#a47648", w2: "#cea26c", w3: "#eac694", w4: "#fae4ba",
    r0: "#8a162a", r1: "#d42a3e", r2: "#fc6c76"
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
  const cosP = Math.cos(0.38), sinP = Math.sin(0.38);
  const cx = 41, cy = 43;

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
    const tilt = -(Math.sin(ph) * 0.5 + 0.5) * 0.11;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const strapBounce = Math.sin(ph) * 1.8;

    function plot3(px, py, pz, c) {
      // Pivot cleanly on back wooden tooth (-13, 19) lifting front toe!
      const dx = px + 13, dy = py - 19;
      const rx = -13 + dx * ct - dy * st;
      const ry = 19 + dx * st + dy * ct;
      const p = proj(rx, ry, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    function drawBox(x0, x1, y0, y1, z0, z1, colFn) {
      for (let x = x0; x <= x1; x += 0.65) {
        for (let z = z0; z <= z1; z += 0.65) plot3(x, y0, z, colFn("top", x, y0, z));
        for (let y = y0; y <= y1; y += 0.65) plot3(x, y, z1, colFn("front", x, y, z1));
      }
      for (let z = z0; z <= z1; z += 0.65) {
        for (let y = y0; y <= y1; y += 0.65) {
          plot3(x1, y, z, colFn("right", x1, y, z));
          plot3(x0, y, z, colFn("left", x0, y, z));
        }
      }
    }

    // 1. Two sturdy low paulownia wooden teeth (ha) under the platform
    for (const tx of [-17.5, 9.0]) {
      drawBox(tx, tx + 7.2, 4.5, 19.5, -13.0, 13.0, (face, x, y, z) => {
        const grain = ((Math.round(y * 0.7)) % 3 === 0);
        if (y < 7.0) return idx.w0; // shadow under deck
        if (face === "right" || y > 17.5) return idx.w0;
        if (face === "left") return idx.w2;
        return grain ? idx.w0 : idx.w1;
      });
    }

    // 2. Thick rectangular paulownia wood deck (dai) with fine grain lines
    drawBox(-27.0, 27.0, -3.5, 5.2, -13.8, 13.8, (face, x, y, z) => {
      if (face === "top") {
        const grain = (Math.round(x + Math.sin(z * 0.3) * 2) % 6 === 0);
        if (x < -25.8 || z < -12.6) return idx.w4;
        return grain ? idx.w2 : idx.w3;
      }
      if (face === "right") return y > 3.2 ? idx.w0 : idx.w1;
      const grain = (Math.round(y * 0.8) % 3 === 0);
      if (y < -2.4) return idx.w4;
      if (y > 3.6 || x > 18) return idx.w0;
      return grain ? idx.w1 : idx.w2;
    });

    // 3. Bold crimson-red cloth thong straps (hanao) arching to front toe post (maetsubo)!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const sx = -12.0 + u * 31.0;
        const sz = side * (9.5 * (1 - u));
        const sy = -3.8 - Math.sin(u * Math.PI) * (12.5 + strapBounce * (side > 0 ? 1.0 : 0.75));
        for (let r = 0; r <= 2.4; r += 0.65) {
          for (let j = 0; j < 10; j++) {
            const a = (j / 10) * Math.PI * 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            plot3(sx, sy + sa * r, sz + ca * r * 1.15, sa < -0.25 ? idx.r2 : (sa > 0.45 ? idx.r0 : idx.r1));
          }
        }
      }
    }
    // Front crimson toe knot post (maetsubo)
    for (let dy = -3.5; dy <= 1.0; dy += 0.65) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.65) {
        for (let dz = -2.8; dz <= 2.8; dz += 0.65) {
          if (Math.hypot(dx, dy + 1, dz) <= 3.0) {
            plot3(19.0 + dx, -3.5 + dy - strapBounce * 0.4, dz, dy < -1.5 && dx < 0 ? idx.r2 : (dy > 0 ? idx.r0 : idx.r1));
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
return geta_iso;
},
function(){
const buckethat_iso = (() => {
  // バケットハット　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "k0", "k1", "k2", "k3", "k4", "in"];
  const colors = {
    K: "#222016",
    k0: "#4c482e", k1: "#76704a", k2: "#a49c6c", k3: "#c8c08c", k4: "#e2dcae", in: "#363422"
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

  const cosY = Math.cos(-0.26), sinY = Math.sin(-0.26);
  const cosP = Math.cos(0.42), sinP = Math.sin(0.42);
  const cx = 41, cy = 43;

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
    return rx * -0.46 + ry * -0.58 + rz2 * 0.67;
  }
  function khakiSh(l) {
    if (l > 0.54) return idx.k4;
    if (l > 0.22) return idx.k3;
    if (l > -0.08) return idx.k2;
    if (l > -0.34) return idx.k1;
    return idx.k0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 1. Flat circular top crown clearly visible from elevated quarter-view!
    for (let r = 0; r <= 17.6; r += 0.6) {
      for (let j = 0; j < 108; j++) {
        const a = (j / 108) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rim = r > 15.8;
        const l = lightOf(ca * 0.25, -0.95, sa * 0.25);
        plot3(ca * r, -18.5 + (rim ? 0.6 : 0), sa * r * 0.90, rim ? idx.k3 : khakiSh(l));
      }
    }

    // 2. Tapered cylindrical khaki crown with ventilation eyelets
    for (let i = 0; i <= 42; i++) {
      const u = i / 42;
      const y = -18.2 + u * 20.0;
      const r = 17.6 + u * 2.8;
      for (let j = 0; j < 124; j++) {
        const a = (j / 124) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, -0.1, sa);
        let c = khakiSh(l);
        if (u > 0.88) c = idx.k0; // hatband base seam
        else if (u < 0.08) c = idx.k3;
        plot3(ca * r, y, sa * r * 0.90, c);
      }
    }
    // Tiny metal vent eyelets on sides
    for (const ang of [0.35, 2.65]) {
      plot3(Math.cos(ang) * 19.3, -8.5, Math.sin(ang) * 17.4, idx.k0);
      plot3(Math.cos(ang) * 19.4, -7.8, Math.sin(ang) * 17.5, idx.k0);
    }

    // 3. Downward-angled wide circular stitched brim rippling left->right!
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const r = 20.4 + Math.pow(u, 0.88) * 10.6;
      const ringStitch = (i === 7 || i === 14 || i === 21 || i === 28);
      for (let j = 0; j < 164; j++) {
        const a = (j / 164) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const wave = Math.sin(ph - ca * 3.2 - sa * 0.5) * 2.4 * Math.pow(u, 1.3);
        const y = 1.6 + u * 13.5 + wave;
        const l = lightOf(ca * 0.72, -0.62, sa * 0.72);
        let c = khakiSh(l);
        if (ringStitch && (j & 1) === 0) c = l > 0.1 ? idx.k1 : idx.k0;
        if (u > 0.94) c = l > 0.0 ? idx.k4 : idx.k0;
        plot3(ca * r, y, sa * r * 0.90, c);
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
return buckethat_iso;
},
function(){
const sunvisor_iso = (() => {
  // サンバイザー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "w0", "w1", "w2", "w3", "b0", "b1", "b2", "b3"];
  const colors = {
    K: "#16182c",
    w0: "#889ec6", w1: "#baceea", w2: "#e8f0fc", w3: "#fffefc",
    b0: "#163a80", b1: "#2866c4", b2: "#4c98ee", b3: "#b0deff"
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

  // Right-forward elevated quarter view so open crown & long visor bill read clearly!
  const cosY = Math.cos(-0.54), sinY = Math.sin(-0.54);
  const cosP = Math.cos(0.46), sinP = Math.sin(0.46);
  const cx = 36, cy = 40;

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
    const bob = Math.sin(ph) * 2.2;
    const shineAng = -1.2 + (((t + 36) % N) / N) * 2.6;

    function plot3(px, py, pz, c) {
      const p = proj(px, py + bob, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Open-top white headband ring with cobalt blue stripe (inner dark visible!)
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const y = -8.5 + s * 10.5;
      for (let j = 0; j < 130; j++) {
        const a = (j / 130) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isBlue = s > 0.52 && s < 0.72;
        const glint = Math.abs(a - shineAng) < 0.25;
        let c;
        if (isBlue) c = glint ? idx.b3 : (ca < -0.3 ? idx.b0 : idx.b2);
        else c = (s < 0.12) ? idx.w3 : (ca < -0.3 || s > 0.88 ? idx.w0 : (sa > 0.2 ? idx.w2 : idx.w1));
        plot3(ca * 18.2, y, sa * 15.8, c);
        // Inner ring wall thickness
        if (s < 0.2 || s > 0.8 || ca < 0.2) plot3(ca * 16.8, y, sa * 14.5, idx.w0);
      }
    }

    // 2. Long curved visor bill projecting forward-right (+x axis) with bold cobalt blue trim!
    for (let i = 0; i <= 54; i++) {
      const u = i / 54; // 0 headband -> 1 tip
      const span = 1.0 - Math.pow(u, 2.2) * 0.35;
      const rBill = 17.5 + u * 22.0;
      for (let j = -44; j <= 44; j++) {
        const v = j / 44; // -1..1 across front bill arc
        const a = v * 0.92 * span;
        const ca = Math.cos(a), sa = Math.sin(a);
        const arch = (1 - v * v) * -3.8 + u * 8.2;
        const px = ca * rBill;
        const pz = sa * rBill * 0.92;
        const py = arch;
        const isTrim = u > 0.84 || Math.abs(v) > 0.89;
        const glint = Math.abs(v - (shineAng * 0.7)) < 0.22;
        let c;
        if (isTrim) c = glint ? idx.b3 : (v > 0.5 ? idx.b1 : idx.b2);
        else c = glint ? idx.w3 : (v > 0.45 ? idx.w1 : (u < 0.3 && v < 0 ? idx.w3 : idx.w2));
        plot3(px, py, pz, c);
        // Subtle blue rim thickness lip
        if (u > 0.92 || Math.abs(v) > 0.92) plot3(px, py + 1.5, pz, idx.b0);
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
return sunvisor_iso;
},
function(){
const earmuffs_iso = (() => {
  // イヤーマフ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "p0", "p1", "p2", "p3", "w0", "w1", "w2", "w3"];
  const colors = {
    K: "#281626",
    p0: "#a4486c", p1: "#e0769c", p2: "#fcb0ca", p3: "#ffe4ee",
    w0: "#8a9ec6", w1: "#c0d0e8", w2: "#eaf2fc", w3: "#fffefc"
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
    return rx * -0.46 + ry * -0.56 + rz2 * 0.68;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const squeeze = (Math.sin(ph) * 0.5 + 0.5) * 2.8;
    const puff = Math.sin(ph) * 0.9;

    // 1. Slender pastel-pink arched headband curving cleanly over top with 3D ribbon depth!
    const archRx = 23.0 - squeeze * 0.7;
    const archRy = 24.0 + squeeze * 0.4;
    for (let i = 0; i <= 92; i++) {
      const a = Math.PI + (i / 92) * Math.PI;
      const bx = Math.cos(a) * archRx;
      const by = 4.0 + Math.sin(a) * archRy;
      for (let z = -3.4; z <= 3.4; z += 0.6) {
        for (let th = -2.2; th <= 2.2; th += 0.65) {
          const px = bx + Math.cos(a) * th;
          const py = by + Math.sin(a) * th;
          const l = lightOf(Math.cos(a) * (th < 0 ? 1 : -1), Math.sin(a) * (th < 0 ? 1 : -1), z / 4.0);
          const c = l > 0.42 ? idx.p3 : (l > 0.08 ? idx.p2 : (l > -0.22 ? idx.p1 : idx.p0));
          plot3(px, py, z, c);
        }
      }
    }

    // 2. Plump scalloped fluffy white faux-fur boa ear pads + pink swivel brackets!
    for (const side of [-1, 1]) {
      const px0 = side * (20.2 - squeeze);
      const py0 = 10.0;
      const rx = 10.2 + puff * 0.6;
      const ry = 13.5 - puff * 0.5;
      const rz = 12.2 + puff * 0.5;
      // Pink swivel bracket cup on outer side
      for (let dy = -3.5; dy <= 3.5; dy += 0.65) {
        for (let dz = -3.5; dz <= 3.5; dz += 0.65) {
          if (dy * dy + dz * dz <= 12) plot3(px0 + side * 8.8, py0 - 7.5 + dy, dz, dy > 1 ? idx.p0 : idx.p2);
        }
      }
      // Volumetric scalloped boa cushion sphere!
      for (let i = 0; i <= 54; i++) {
        const th = (i / 54) * Math.PI;
        const sr = Math.sin(th), ct = Math.cos(th);
        for (let j = 0; j < 78; j++) {
          const a = (j / 78) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const fluff = 1.0 + 0.08 * Math.sin(a * 9 + side * ph) * Math.sin(th * 6);
          const nx = ca * sr, ny = -ct, nz = sa * sr;
          const l = lightOf(nx, ny, nz);
          const tuft = ((i * 3 + j * 5) & 7);
          let c = idx.w2;
          if (l < -0.28 || (side * nx < -0.55)) c = idx.w0;
          else if (l < 0.08) c = tuft === 0 ? idx.w0 : idx.w1;
          else if (l > 0.56 || (tuft === 1 && l > 0.3)) c = idx.w3;
          plot3(px0 + nx * rx * fluff, py0 + ny * ry * fluff, nz * rz * fluff, c);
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
return earmuffs_iso;
},
function(){
const bowtie_iso = (() => {
  // 蝶ネクタイ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "r0", "r1", "r2", "r3", "r4", "sp"];
  const colors = {
    K: "#280c18",
    r0: "#6a0e22", r1: "#a41830", r2: "#de2a42", r3: "#ff7280", r4: "#ffe0e8", sp: "#fffefc"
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
    const flap = Math.sin(ph) * 2.8;

    // 1. Symmetrical sculpted 3D satin butterfly wings curving backward at tips!
    for (const side of [-1, 1]) {
      const span = 27.5 + flap;
      for (let i = 0; i <= 48; i++) {
        const u = i / 48; // 0 knot -> 1 rounded wing loop edge
        const x = side * (4.8 + u * (span - 4.8));
        const halfH = 5.4 + Math.pow(u, 0.7) * (13.8 + flap * 0.45) - (u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2.0) * 6.4 : 0);
        const loopR = 2.8 + Math.sin(u * Math.PI) * 5.2;
        for (let j = 0; j < 64; j++) {
          const a = (j / 64) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const y = sa * halfH;
          const z = ca * loopR - u * 4.5;
          const ny = sa;
          const pleat = Math.abs(ny - 0.28) < 0.14 || Math.abs(ny + 0.34) < 0.12;
          const l = lightOf(side * 0.15, ny * 0.7, ca * 0.8);
          let c = idx.r2;
          if (u < 0.14 || l < -0.25 || (pleat && u < 0.65 && ca > 0)) c = idx.r0;
          else if (l < 0.08) c = idx.r1;
          else if (l > 0.62 && u > 0.18 && u < 0.82 && ca > 0.1) c = idx.r4;
          else if (l > 0.32) c = idx.r3;
          plot3(x, y, z, c);
        }
      }
    }

    // 2. Pinched central 3D satin wrap knot!
    for (let i = 0; i <= 26; i++) {
      const v = (i / 26) * 2 - 1;
      const y = v * 7.8;
      const rx = 5.8 - v * v * 0.9;
      const rz = 6.2 - v * v * 0.8;
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, v * 0.6, sa);
        const c = l > 0.60 ? idx.r4 : (l > 0.28 ? idx.r3 : (l > -0.05 ? idx.r2 : (l > -0.32 ? idx.r1 : idx.r0)));
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // Sparkle glint on center knot (visible on frame 0 and peak pulse!)
    const sp = (t + 6) % 24;
    if (sp >= 5 && sp <= 13) {
      const p = proj(-1.2, -2.6, 6.4);
      const gx = Math.round(p[0]), gy = Math.round(p[1]);
      put(gx, gy, 90, idx.sp);
      if (sp >= 6 && sp <= 11) {
        put(gx - 1, gy, 90, idx.sp); put(gx + 1, gy, 90, idx.sp);
        put(gx, gy - 1, 90, idx.sp); put(gx, gy + 1, 90, idx.sp);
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
return bowtie_iso;
}
]);
