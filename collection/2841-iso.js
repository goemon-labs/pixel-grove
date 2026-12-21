window.pixelBatch("2841-iso",[
function(){
const headband_iso = (() => {
  // カチューシャ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n0", "n1", "n2", "n3", "w0", "w1", "w2", "w3"];
  const colors = {
    K: "#141226",
    n0: "#141e44", n1: "#22346c", n2: "#365098", n3: "#6886ca",
    w0: "#889ec6", w1: "#bccee8", w2: "#e8f0fc", w3: "#fffefc"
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

  const cosY = Math.cos(-0.42), sinY = Math.sin(-0.42);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 49;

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
    const bowBounce = Math.sin(ph * 2) * 1.4;
    const sheenAng = 155 + ((t / N) * 230);

    // 1. Navy fabric-wrapped horseshoe headband arch with 3D ribbon width!
    for (let a = 148; a <= 392; a += 0.85) {
      const rad = (a * Math.PI) / 180;
      const distTop = Math.abs(a - 270) / 122;
      const halfT = 3.5 - distTop * 1.5;
      const bandW = 6.2 - distTop * 2.0;
      const bx = Math.cos(rad) * 28.4;
      const by = Math.sin(rad) * 31.2;
      for (let z = -bandW; z <= bandW; z += 0.7) {
        for (let th = -halfT; th <= halfT; th += 0.65) {
          const px = bx + Math.cos(rad) * th;
          const py = by + Math.sin(rad) * th;
          let c = idx.n1;
          if (th > halfT * 0.35 || a > 330 || z < -bandW * 0.4) c = idx.n0;
          else if (th < -halfT * 0.35 && a < 310) c = idx.n2;
          if (Math.abs(a - sheenAng) < 16 && th < halfT * 0.25 && z > -1) {
            c = Math.abs(a - sheenAng) < 7 ? idx.n3 : idx.n2;
          }
          plot3(px, py, z, c);
        }
      }
    }

    // 2. Cute crisp white ribbon bow perched on upper-right of arch!
    const bcx = 16.8, bcy = -26.5 + bowBounce, bcz = 3.2;
    const ang = 0.62;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (const side of [-1, 1]) {
      for (let u = 2.2; u <= 15.2; u += 0.55) {
        const k = (u - 2.2) / 13.0;
        const hh = 2.8 + Math.sin(Math.pow(k, 0.72) * Math.PI * 0.9) * 6.2;
        const depth = 2.4 + Math.sin(k * Math.PI) * 2.8;
        for (let v = -hh; v <= hh; v += 0.55) {
          const lx = side * u, ly = v;
          const wx = bcx + (lx * ca - ly * sa);
          const wy = bcy + (lx * sa + ly * ca);
          let c = idx.w2;
          if (v > hh * 0.45) c = idx.w0;
          else if (v > 1.4) c = idx.w1;
          else if (v < -hh * 0.4 && side === -1) c = idx.w3;
          plot3(wx, wy, bcz + depth * 0.5, c);
          plot3(wx, wy, bcz - depth * 0.5, idx.w0);
        }
      }
    }
    for (let dy = -2.8; dy <= 2.8; dy += 0.6) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.6) {
        if (Math.abs(dx) + Math.abs(dy) <= 3.6) {
          plot3(bcx + dx, bcy + dy, bcz + 2.8, dx + dy > 1.2 ? idx.w0 : (dx < 0 && dy < 0 ? idx.w3 : idx.w2));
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
return headband_iso;
},
function(){
const scrunchie_iso = (() => {
  // シュシュ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "p0", "p1", "p2", "p3", "p4"];
  const colors = {
    K: "#281c38",
    p0: "#7e62a8", p1: "#a486ce", p2: "#ccb2ec", p3: "#e8d6f8", p4: "#fcf4ff"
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

  const cosP = Math.cos(0.56), sinP = Math.sin(0.56);
  const cx = 41, cy = 41;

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
    const expand = Math.sin(ph) * 2.2;

    // 3D ruffled pastel-lavender fabric scrunchie torus tilted in elevated quarter-view!
    const R = 19.2 + expand;
    for (let i = 0; i < 156; i++) {
      const u = (i / 156) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const ruffle = Math.sin(u * 12 + ph * 0.5) * 2.2 + Math.sin(u * 7 - ph) * 1.1;
      const fold = Math.cos(u * 12 + ph * 0.25);
      for (let j = 0; j < 46; j++) {
        const v = (j / 46) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rTube = 9.0 + ruffle * (0.55 + cv * 0.45);
        const rr = R + cv * rTube;
        const px = cu * rr;
        const pz = su * rr;
        const py = sv * (rTube * 0.85);
        // Project elevated quarter view
        const sy = py * cosP + pz * sinP;
        const sz = -py * sinP + pz * cosP;
        // Lighting
        const nx = cu * cv, nz = su * cv, ny = sv;
        const l = nx * -0.45 + ny * -0.60 + nz * 0.65;
        let c = idx.p2;
        if (fold < -0.52 || ny > 0.55 || l < -0.25) c = idx.p0;
        else if (fold < -0.05 || l < 0.08) c = idx.p1;
        else if (fold > 0.42 && l > 0.42) c = idx.p4;
        else if (l > 0.22) c = idx.p3;
        put(Math.round(cx + px), Math.round(cy + sy), sz, c);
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
return scrunchie_iso;
},
function(){
const pearlnecklace_iso = (() => {
  // 真珠のネックレス　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "p0", "p1", "p2", "p3", "p4", "g0", "g1", "g2"];
  const colors = {
    K: "#262032",
    p0: "#8894b2", p1: "#bac6de", p2: "#e4e8f2", p3: "#f8f6f2", p4: "#ffffff",
    g0: "#986816", g1: "#e8b636", g2: "#fff4b0"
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

  // Elevated quarter-view laying pearl strand on subtle diagonal slope!
  const cosP = Math.cos(0.42), sinP = Math.sin(0.42);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const ry = py * cosP + pz * sinP;
    const rz = -py * sinP + pz * cosP;
    return [cx + px, cy + ry, rz];
  }

  function stampPearl3D(px, py, pz, r, glow) {
    const p = proj(px, py, pz);
    const sx = Math.round(p[0]), sy = Math.round(p[1]);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.5) continue;
        const d = Math.sqrt(d2);
        const dz = Math.sqrt(Math.max(0, r * r - d2));
        let c = idx.p2;
        if (dx + dy > r * 0.65 || d > r - 0.55) c = idx.p0;
        else if (dx + dy > 0.35) c = idx.p1;
        else if (dx < 0 && dy < 0) c = idx.p3;
        if (glow) c = dx + dy < 1.0 ? idx.p4 : idx.p3;
        put(sx + dx, sy + dy, p[2] + dz, c);
      }
    }
    put(sx - 1, sy - 1, p[2] + r + 1.0, idx.p4);
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const count = 19;
    const relayPos = (t / N) * (count + 4);

    // 1. Gold clasp joining top rear ends
    const cp = proj(0, -14.0, -20.5);
    const gx = Math.round(cp[0]), gy = Math.round(cp[1]);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx / 5.0) ** 2 + (dy / 2.6) ** 2 <= 1.0) {
          put(gx + dx, gy + dy, cp[2] + 3.0, (dx > 1 || dy > 1) ? idx.g0 : (dx < 0 && dy < 0 ? idx.g2 : idx.g1));
        }
      }
    }

    // 2. Graduated 3D spherical lustrous pearls curving gracefully forward/down!
    let sparkPt = null;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const deg = 248 - u * 316;
      const rad = (deg * Math.PI) / 180;
      const px = Math.cos(rad) * 26.8;
      const pz = Math.sin(rad) * 24.5;
      const py = Math.sin(rad) * 14.5;
      const r = 3.5 + (Math.sin(rad) * 0.5 + 0.5) * 1.3;
      const glow = Math.abs(i - relayPos) < 1.35;
      stampPearl3D(px, py, pz, r, glow);
      if (Math.floor(relayPos) === i) {
        const sp = proj(px, py, pz);
        sparkPt = [Math.round(sp[0]) - 1, Math.round(sp[1]) - 1];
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

    // Sparkle star above active glistening pearl
    if (sparkPt) {
      const [sx, sy] = sparkPt;
      const spI = sy * size + sx;
      data[spI] = pal32[idx.p4];
      if (t % 2 === 0) {
        data[spI - 1] = pal32[idx.p4]; data[spI + 1] = pal32[idx.p4];
        data[spI - size] = pal32[idx.p4]; data[spI + size] = pal32[idx.p4];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pearlnecklace_iso;
},
function(){
const dropearring_iso = (() => {
  // 揺れるピアス　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "g0", "g1", "g2", "g3", "b0", "b1", "b2", "b3", "sp"];
  const colors = {
    K: "#18162a",
    g0: "#8a5c14", g1: "#ce9828", g2: "#f8ce4c", g3: "#fff4ae",
    b0: "#123080", b1: "#225ac6", b2: "#4c9ef8", b3: "#a8e0ff", sp: "#ffffff"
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

  function drawEarring(hx, hy, hz, ang, sparkle) {
    // 1. Slender gold hoop loop at top
    for (let i = 0; i < 64; i++) {
      const rad = (i / 64) * Math.PI * 2;
      const px = hx + Math.cos(rad) * 8.2;
      const py = hy + Math.sin(rad) * 8.2;
      const c = (rad > 0.35 && rad < 2.8) ? idx.g0 : ((rad > 3.3 && rad < 5.2) ? idx.g3 : idx.g2);
      plot3(px, py, hz, c);
      plot3(px + Math.cos(rad) * 1.1, py + Math.sin(rad) * 1.1, hz + 0.6, c === idx.g3 ? idx.g2 : idx.g1);
      plot3(px + Math.cos(rad) * 0.5, py + Math.sin(rad) * 0.5, hz - 0.8, idx.g0);
    }

    // 2. Swinging jump link & faceted 3D sapphire teardrop gemstone!
    const pivY = hy + 8.6;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let ly = 0; ly <= 7.0; ly += 0.65) {
      plot3(hx - ly * sa, pivY + ly * ca, hz, ly % 2 < 1 ? idx.g3 : idx.g1);
    }
    for (let i = 0; i <= 54; i++) {
      const u = i / 54;
      const ly = 5.5 + u * 29.5;
      const r = u < 0.65 ? Math.pow(u / 0.65, 0.85) * 9.8 : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 9.8;
      // Faceted hexagonal-ish cross-section!
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        const facet = Math.floor((a / (Math.PI * 2)) * 8);
        const snap = 0.90 + 0.12 * Math.cos((a * 8) % (Math.PI * 2) - Math.PI);
        const lx = Math.cos(a) * r * snap;
        const lz = Math.sin(a) * r * 0.85 * snap;
        let c = idx.b2;
        if (u < 0.16) c = lx > 0 ? idx.g0 : idx.g3; // gold cap bezel
        else if (u > 0.86 || facet === 1 || facet === 6) c = idx.b0;
        else if (u < 0.50 && lx < 2.2 && lz > 0) c = idx.b3;
        else if (facet === 2 || facet === 3) c = idx.b1;
        else if (facet === 4 || facet === 5 || lz > r * 0.3) c = idx.b2;
        const wx = hx + (lx * ca - ly * sa);
        const wy = pivY + (lx * sa + ly * ca);
        plot3(wx, wy, hz + lz, c);
      }
    }
    if (sparkle) {
      const sp = proj(hx + (-3.2 * ca - 20.5 * sa), pivY + (-3.2 * sa + 20.5 * ca), hz + 8.2);
      const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
      put(sx, sy, 90, idx.sp);
      put(sx - 1, sy, 90, idx.sp); put(sx + 1, sy, 90, idx.sp);
      put(sx, sy - 1, 90, idx.sp); put(sx, sy + 1, 90, idx.sp);
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    drawEarring(-16.5, -18.5, 2.0, Math.sin(ph) * 0.22, (t % 24 >= 3 && t % 24 <= 9));
    drawEarring(16.5, -18.5, -2.0, Math.sin(ph + Math.PI) * 0.22, (t % 24 >= 15 && t % 24 <= 21));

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
return dropearring_iso;
},
function(){
const silverbracelet_iso = (() => {
  // 銀のバングル　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "s0", "s1", "s2", "s3", "sp"];
  const colors = {
    K: "#1c1e2e",
    s0: "#525e76", s1: "#8896b2", s2: "#c0cce0", s3: "#e8f0fa", sp: "#ffffff"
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

  const cosP = Math.cos(0.56), sinP = Math.sin(0.56);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function angDiff(a, b) {
    return Math.abs(((a - b) % 360 + 540) % 360 - 180);
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    // Start bright sheen nicely on front-left edge at frame 0!
    const glintAng = (160 + (t / N) * 360) % 360;
    const startA = 104, endA = 412;
    const R = 28.8;

    for (let a = startA; a <= endA; a += 0.65) {
      const na = a % 360;
      const rad = (na * Math.PI) / 180;
      const ca = Math.cos(rad), sa = Math.sin(rad);
      const gd = angDiff(na, glintAng);
      const isCap = a < startA + 5 || a > endA - 5;

      // Cross-section of wide thick silver cuff band!
      for (let h = -6.2; h <= 6.2; h += 0.65) {
        for (let w = -2.4; w <= 2.4; w += 0.7) {
          const isOuter = w > 0.8;
          const isTop = h < -4.2;
          const rr = R + w;
          const px = ca * rr;
          const pz = sa * rr;
          const sy = h * cosP + pz * sinP;
          const sz = -h * sinP + pz * cosP;
          let c = idx.s2;
          if (isCap) {
            c = h < -2.0 ? idx.sp : (h > 3.0 ? idx.s0 : idx.s2);
          } else if (isTop) {
            c = idx.s3;
          } else if (isOuter) {
            c = h > 3.2 ? idx.s0 : (h > 1.0 ? idx.s1 : (h < -1.5 ? idx.s3 : idx.s2));
          } else {
            // Inner concave wall seen clearly on back curve!
            c = h > 2.2 ? idx.s0 : (h < -2.0 ? idx.s2 : idx.s1);
          }
          if (gd < 24) c = gd < 11 ? idx.sp : idx.s3;
          put(Math.round(cx + px), Math.round(cy + sy), sz, c);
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

    // Crisp glint cross on active highlight spot
    if (glintAng > 106 || glintAng < 52) {
      const grad = (glintAng * Math.PI) / 180;
      const gx = Math.round(cx + Math.cos(grad) * (R + 1.5));
      const gy = Math.round(cy + Math.sin(grad) * (R + 1.5) * sinP - 1.5);
      if (gx > 2 && gx < size - 2 && gy > 2 && gy < size - 2) {
        const gi = gy * size + gx;
        data[gi] = pal32[idx.sp];
        data[gi - 1] = pal32[idx.sp]; data[gi + 1] = pal32[idx.sp];
        data[gi - size] = pal32[idx.sp]; data[gi + size] = pal32[idx.sp];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silverbracelet_iso;
},
function(){
const corsage_iso = (() => {
  // コサージュ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "p0", "p1", "p2", "p3", "g0", "g1", "g2", "w0", "w1", "w2"];
  const colors = {
    K: "#28161e",
    p0: "#8a2a4a", p1: "#ce587c", p2: "#f8a2ba", p3: "#ffd4e2",
    g0: "#26623c", g1: "#44985c", g2: "#7ac684",
    w0: "#a4b2d0", w1: "#e8eef8", w2: "#ffffff"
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

  function leaf(lx, ly, lz, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.65) {
      const k = u / len;
      const hw = Math.sin(k * Math.PI) * wid;
      const curl = -k * k * 2.5;
      for (let v = -hw; v <= hw; v += 0.65) {
        let c = idx.g1;
        if (Math.abs(v) < 0.65 || v > hw * 0.45 || k > 0.8) c = idx.g0;
        else if (v < -hw * 0.25 && k < 0.72) c = idx.g2;
        plot3(lx + u * ca - v * sa, ly + u * sa + v * ca, lz + curl, c);
      }
    }
  }

  function pearl(px, py, pz, glow) {
    for (let dy = -2.8; dy <= 2.8; dy += 0.55) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.55) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 7.8) continue;
        const dz = Math.sqrt(7.8 - d2);
        const c = glow ? idx.w2 : (dx + dy > 1.5 ? idx.w0 : (dx < 0 && dy < 0 ? idx.w2 : idx.w1));
        plot3(px + dx, py + dy, pz + dz, c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const petalSway = Math.sin(ph) * 1.2;
    const ribWave = Math.sin(ph - 0.6) * 2.8;

    // 1. Two slender trailing white satin V-notched ribbons waving below!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const rx = side * (3.2 + u * 8.2) + ribWave * Math.pow(u, 1.3);
        const ry = -2.0 + u * 31.5;
        const rz = -2.0 + Math.sin(u * Math.PI) * 2.5;
        for (let w = -2.8; w <= 2.8; w += 0.6) {
          if (u > 0.80 && Math.abs(w) < (u - 0.80) * 14.0) continue;
          plot3(rx + w, ry, rz, w > 0.6 ? idx.w0 : (w < -0.7 ? idx.w2 : idx.w1));
        }
      }
    }

    // 2. Emerald green veined leaves fanning around blossom!
    leaf(-6, -6, -1.0, 2.55, 19.5, 6.4);
    leaf(6, -6, -1.0, 0.58, 19.5, 6.4);
    leaf(-3, -15, -1.5, -2.25, 17.0, 5.2);
    leaf(7, -14, -1.5, -0.55, 17.0, 5.2);

    // 3. Soft layered 3D sakura-pink rose rosette dome!
    const rx0 = petalSway, ry0 = -10.5;
    for (let dy = -15.5; dy <= 15.5; dy += 0.55) {
      for (let dx = -15.5; dx <= 15.5; dx += 0.55) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const lobe = 13.8 + Math.sin(a * 5 + ph * 0.25) * 1.6;
        if (d > lobe) continue;
        const domeZ = Math.sqrt(Math.max(0, 1 - (d / lobe) ** 2)) * 9.5;
        const spiral = Math.sin(d * 1.3 - a * 2.5);
        let c = idx.p2;
        if (d < 3.4) c = spiral > 0 ? idx.p1 : idx.p0;
        else if (spiral < -0.52) c = idx.p0;
        else if (spiral < -0.05) c = idx.p1;
        else if ((d > lobe - 2.6 && dx + dy < 4) || (spiral > 0.48 && dx + dy < 2)) c = idx.p3;
        plot3(rx0 + dx, ry0 + dy, domeZ, c);
      }
    }

    // 4. Three glistening white pearls nestled around rose!
    const p1 = (t % 24 >= 3 && t % 24 <= 9);
    const p2 = (t % 24 >= 14 && t % 24 <= 20);
    pearl(-11.8, 0.5, 4.0, p1);
    pearl(13.2, -17.5, 3.0, p2);
    pearl(11.8, -1.0, 4.0, p1);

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
return corsage_iso;
},
function(){
const choker_iso = (() => {
  // チョーカー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "v0", "v1", "v2", "g0", "g1", "r0", "r1", "r2", "r3", "sp"];
  const colors = {
    K: "#12101a",
    v0: "#1c1c2a", v1: "#2e2e42", v2: "#4c4e66",
    g0: "#a88630", g1: "#f4ce56",
    r0: "#761024", r1: "#c21e38", r2: "#f84860", r3: "#ffc6d0", sp: "#ffffff"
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

  const cosP = Math.cos(0.48), sinP = Math.sin(0.48);
  const cx = 41, cy = 40;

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
    const tilt = Math.sin(ph) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;

    function plot3(px, py, pz, c) {
      const tx = px * ct - py * st;
      const ty = px * st + py * ct;
      const sy = ty * cosP + pz * sinP;
      const sz = -ty * sinP + pz * cosP;
      put(Math.round(cx + tx), Math.round(cy + sy), sz, c);
    }

    // 1. Sleek 3D black velvet ribbon collar ellipse (inner & outer walls!)
    const R = 27.5;
    for (let i = 0; i < 168; i++) {
      const a = (i / 168) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let h = -5.4; h <= 5.4; h += 0.65) {
        for (let w = -1.6; w <= 1.6; w += 0.8) {
          const isOuter = w > 0;
          let c = idx.v1;
          if (h < -4.2) c = idx.v2;
          else if (isOuter) {
            if (h > 3.2 || Math.abs(ca) > 0.88) c = idx.v0;
            else if (h > -2.4 && h < -0.6 && sa > 0.3 && Math.abs(ca) < 0.72) c = idx.v2;
          } else {
            c = h > 2.2 ? idx.v0 : idx.v1;
          }
          plot3(ca * (R + w), h, sa * (R * 0.82 + w), c);
        }
      }
    }

    // 2. Central glowing round crimson ruby cabochon in slender gold bezel!
    for (let dy = -8.0; dy <= 8.0; dy += 0.5) {
      for (let dx = -8.0; dx <= 8.0; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d > 8.0) continue;
        if (d > 6.0) {
          plot3(dx, dy, 24.4, dx + dy > 2.5 ? idx.g0 : idx.g1);
        } else {
          const dz = Math.sqrt(Math.max(0, 36 - d * d)) * 0.55;
          let c = idx.r1;
          if (d > 4.6) c = idx.r0;
          else if (d < 2.8) c = pulse > 0.35 ? idx.r3 : idx.r2;
          else if (pulse > 0.65) c = idx.r2;
          plot3(dx, dy, 24.4 + dz, c);
        }
      }
    }
    plot3(-2.4, -2.4, 28.4, idx.sp);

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
return choker_iso;
},
function(){
const tiara_iso = (() => {
  // ティアラ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "s0", "s1", "s2", "s3", "a0", "a1", "a2", "sp"];
  const colors = {
    K: "#1c1e30",
    s0: "#5e6c86", s1: "#98a6c2", s2: "#cedaee", s3: "#fafcff",
    a0: "#2268a8", a1: "#48a8e4", a2: "#9ce0ff", sp: "#ffffff"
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
  const cx = 41, cy = 48;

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
  function drawPearl(px, py, pz, glow) {
    for (let dy = -2.4; dy <= 2.4; dy += 0.6) {
      for (let dx = -2.4; dx <= 2.4; dx += 0.6) {
        if (dx * dx + dy * dy <= 5.6) {
          plot3(px + dx, py + dy, pz + 1.0, glow ? idx.sp : (dx + dy > 1.2 ? idx.s0 : (dx < 0 ? idx.s3 : idx.s2)));
        }
      }
    }
  }
  function spark(px, py, pz, r) {
    const p = proj(px, py, pz);
    const sx = Math.round(p[0]), sy = Math.round(p[1]);
    put(sx, sy, 90, idx.sp);
    for (let i = 1; i <= r; i++) {
      put(sx - i, sy, 90, idx.sp); put(sx + i, sy, 90, idx.sp);
      put(sx, sy - i, 90, idx.sp); put(sx, sy + i, 90, idx.sp);
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const shineAng = -1.35 + (t / N) * 2.7;
    const R = 31.8;

    // 1. Curved horseshoe silver tiara base band wrapping back in 3D!
    for (let i = 0; i <= 128; i++) {
      const a = -1.38 + (i / 128) * 2.76; // centered around front (+z = 0 rad)
      const px = Math.sin(a) * R;
      const pz = Math.cos(a) * R * 0.78;
      const gl = Math.abs(a - shineAng) < 0.16;
      for (let h = 0; h <= 4.4; h += 0.65) {
        const c = gl ? (h < 2.2 ? idx.sp : idx.s3) : (h > 3.0 ? idx.s0 : (a > 0.4 ? idx.s1 : (h < 1.5 ? idx.s3 : idx.s2)));
        plot3(px, 7.0 + h, pz, c);
        plot3(px * 0.94, 7.0 + h, pz * 0.94, idx.s0);
      }
    }

    // 2. Delicate scrolling filigree silver arches curving along the horseshoe!
    function arch(a0, spanA, height) {
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const a = a0 + (u * 2 - 1) * spanA;
        const py = 7.0 - Math.sin(u * Math.PI) * height;
        const px = Math.sin(a) * R;
        const pz = Math.cos(a) * R * 0.78;
        const c = u > 0.65 ? idx.s1 : idx.s3;
        plot3(px, py, pz, c);
        plot3(px, py + 1.4, pz, u > 0.55 ? idx.s0 : idx.s2);
      }
    }
    arch(0, 0.36, 33.5);
    arch(-0.56, 0.28, 21.0);
    arch(0.56, 0.28, 21.0);
    arch(-0.98, 0.20, 12.5);
    arch(0.98, 0.20, 12.5);

    // 3. Central tall sky-blue teardrop gemstone bezel!
    for (let ly = -12.5; ly <= 12.5; ly += 0.55) {
      const u = (ly + 12.5) / 25.0;
      const hw = u < 0.65 ? Math.pow(u / 0.65, 0.85) * 8.4 : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 8.4;
      for (let lx = -hw; lx <= hw; lx += 0.55) {
        let c = idx.a1;
        if (Math.abs(lx) > hw - 1.3) c = lx > 0 ? idx.a0 : idx.a2;
        else if (u < 0.42 && lx < 1.4) c = idx.a2;
        else if (u > 0.74) c = idx.a0;
        plot3(lx, -12.5 + ly, R * 0.78 + 1.4, c);
      }
    }

    // 4. Sequentially twinkling small milky-white pearls & apex sparkle!
    const seq = t % 48;
    const gL = (seq >= 0 && seq <= 14);
    const gC = (seq >= 15 && seq <= 30);
    const gR = (seq >= 31 && seq <= 46);
    drawPearl(0, -27.5, R * 0.78, gC);
    drawPearl(Math.sin(-0.56) * R, -14.2, Math.cos(-0.56) * R * 0.78, gL);
    drawPearl(Math.sin(0.56) * R, -14.2, Math.cos(0.56) * R * 0.78, gR);
    drawPearl(Math.sin(-0.98) * R, -5.8, Math.cos(-0.98) * R * 0.78, gL);
    drawPearl(Math.sin(0.98) * R, -5.8, Math.cos(0.98) * R * 0.78, gR);
    drawPearl(Math.sin(-0.30) * R, 2.8, Math.cos(-0.30) * R * 0.78, Math.abs(-0.30 - shineAng) < 0.2);
    drawPearl(Math.sin(0.30) * R, 2.8, Math.cos(0.30) * R * 0.78, Math.abs(0.30 - shineAng) < 0.2);

    if (gC && seq >= 18 && seq <= 25) spark(-1.4, -16.0, R * 0.78 + 2.5, 2);
    if (gL && seq >= 0 && seq <= 9) spark(Math.sin(-0.56) * R, -14.2, Math.cos(-0.56) * R * 0.78 + 2.0, 2);
    if (gR && seq >= 35 && seq <= 42) spark(Math.sin(0.56) * R, -14.2, Math.cos(0.56) * R * 0.78 + 2.0, 2);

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
return tiara_iso;
},
function(){
const penlight_iso = (() => {
  // ペンライト　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function rgb32(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function lerpRgb(a, b, u) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * u),
      Math.round(a[1] + (b[1] - a[1]) * u),
      Math.round(a[2] + (b[2] - a[2]) * u)
    ];
  }
  function colorForPhase(u) {
    const red = [248, 56, 82];
    const blue = [56, 146, 255];
    const yellow = [255, 224, 52];
    if (u < 1 / 3) return lerpRgb(red, blue, u * 3);
    if (u < 2 / 3) return lerpRgb(blue, yellow, (u - 1 / 3) * 3);
    return lerpRgb(yellow, red, (u - 2 / 3) * 3);
  }

  const fixed = [
    0,
    rgb32(26, 24, 42),     // 1 K
    rgb32(134, 154, 194),  // 2 w0
    rgb32(186, 206, 232),  // 3 w1
    rgb32(232, 240, 252),  // 4 w2
    rgb32(255, 254, 252),  // 5 w3
    rgb32(126, 138, 166),  // 6 s0
    rgb32(212, 224, 240)   // 7 s1
  ];
  const pal32 = new Uint32Array(12);
  for (let i = 0; i < fixed.length; i++) pal32[i] = fixed[i];

  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  // Subtle elevated quarter-view tilt waving cheerfully from base!
  const cosP = Math.cos(0.30), sinP = Math.sin(0.30);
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
    const uCol = t / N;
    const base = colorForPhase(uCol);
    pal32[8] = rgb32(Math.round(base[0] * 0.62), Math.round(base[1] * 0.62), Math.round(base[2] * 0.68));
    pal32[9] = rgb32(base[0], base[1], base[2]);
    pal32[10] = rgb32(Math.min(255, Math.round(base[0] + (255 - base[0]) * 0.48)), Math.min(255, Math.round(base[1] + (255 - base[1]) * 0.48)), Math.min(255, Math.round(base[2] + (255 - base[2]) * 0.48)));
    pal32[11] = rgb32(Math.min(255, Math.round(base[0] + (255 - base[0]) * 0.85)), Math.min(255, Math.round(base[1] + (255 - base[1]) * 0.85)), Math.min(255, Math.round(base[2] + (255 - base[2]) * 0.85)));

    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.30;
    const cw = Math.cos(wave), sw = Math.sin(wave);

    function plot3(px, py, pz, c) {
      const dy = py - 24.0;
      const rx = px * cw - dy * sw;
      const ry = 24.0 + px * sw + dy * cw;
      const sy = ry * cosP + pz * sinP;
      const sz = -ry * sinP + pz * cosP;
      put(Math.round(cx + rx), Math.round(cy + sy), sz, c);
    }

    // 1. White sculpted grip handle + metallic collar ring + power button!
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const y = 3.0 + u * 26.5;
      const r = 6.6 - Math.sin(u * Math.PI * 0.8) * 0.6;
      const isRing = u < 0.14 || u > 0.88;
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c;
        if (isRing) c = ca > 0.25 ? 6 : 7;
        else c = ca > 0.45 ? 2 : (ca > 0.12 ? 3 : (ca < -0.35 && sa > 0.1 ? 5 : 4));
        plot3(ca * r, y, sa * r, c);
      }
    }
    // Small glowing push button on handle front
    for (let dy = -1.6; dy <= 1.6; dy += 0.6) {
      for (let dx = -1.4; dx <= 1.4; dx += 0.6) {
        plot3(dx, 13.0 + dy, 6.8, dy > 0.5 ? 8 : 9);
      }
    }

    // 2. Cylindrical glowing transparent acrylic wand barrel (100% opaque RGB!)
    for (let i = 0; i <= 76; i++) {
      const u = i / 76;
      const y = -34.0 + u * 37.5;
      const r = u < 0.16 ? 5.6 + Math.sin((u / 0.16) * Math.PI * 0.5) * 2.2 : 7.8;
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = 9;
        if (Math.abs(ca) > 0.78) c = 8;
        else if (Math.abs(ca) < 0.28) c = 11;
        else if (Math.abs(ca) < 0.58) c = 10;
        if (ca > -0.68 && ca < -0.44 && sa > 0.35 && u > 0.14 && u < 0.90) c = 5;
        plot3(ca * r, y, sa * r, c);
      }
    }
    // Glowing rounded top dome cap clearly seen in quarter-view!
    for (let r = 0; r <= 5.8; r += 0.7) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -34.0 - Math.sqrt(Math.max(0, 34 - r * r)) * 0.32, Math.sin(a) * r, r < 3.0 ? 11 : 10);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = 1;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return penlight_iso;
},
function(){
const cheerfan_iso = (() => {
  // 応援うちわ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "b0", "b1", "b2", "w0", "w1", "w2", "w3", "y0", "y1", "y2", "p0", "p1", "p2"];
  const colors = {
    K: "#181624",
    b0: "#20202e", b1: "#303042", b2: "#4a4a60",
    w0: "#8a9ec6", w1: "#c0d0e8", w2: "#eaf2fc", w3: "#fffefc",
    y0: "#c49216", y1: "#fad236", y2: "#fff69a",
    p0: "#c04472", p1: "#f8729e", p2: "#ffc2d6"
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
  const cosP = Math.cos(0.30), sinP = Math.sin(0.30);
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

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.22;
    const cw = Math.cos(wave), sw = Math.sin(wave);
    const starGlint = ((t + 7) % 24 >= 5 && (t + 7) % 24 <= 12);

    function plot3(px, py, pz, c) {
      // Cheerfully wave left-right around bottom handle grip (0, 26)
      const dy = py - 26.0;
      const rx = px * cw - dy * sw;
      const ry = 26.0 + px * sw + dy * cw;
      const p = proj(rx, ry, pz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Sturdy black uchiwa fan handle pointing straight down with 3D thickness!
    for (let y = 12.0; y <= 31.0; y += 0.65) {
      const hw = y >= 28.0 ? 4.4 : 3.6;
      for (let x = -hw; x <= hw; x += 0.6) {
        plot3(x, y, 1.2, x > 0.6 ? idx.b0 : (x < -1.0 ? idx.b2 : idx.b1));
        plot3(x, y, -1.2, idx.b0);
      }
    }

    // 2. Plump scalloped pleated WHITE FRILL border framing the round fan!
    const fcy = -7.0;
    for (let dy = -26.5; dy <= 26.5; dy += 0.52) {
      for (let dx = -27.5; dx <= 27.5; dx += 0.52) {
        const d = Math.hypot(dx / 1.04, dy / 0.96);
        const ang = Math.atan2(dy, dx);
        const scallop = 24.0 + Math.sin(ang * 18) * 2.1;
        if (d <= scallop && d >= 18.0) {
          const fold = Math.cos(ang * 18);
          let c = idx.w2;
          if (dy > 11 || fold < -0.45 || d < 19.6) c = idx.w0;
          else if (fold < 0.05 || dy > 4.5) c = idx.w1;
          else if (fold > 0.4 && dy < 4.5) c = idx.w3;
          const ruffleZ = Math.sin(ang * 18) * 1.4;
          plot3(dx, fcy + dy, ruffleZ, c);
          plot3(dx, fcy + dy, ruffleZ - 1.5, idx.w0);
        }
      }
    }

    // 3. Round matte-black cheer fan face with crisp 3D thickness (NO text!)
    for (let dy = -20.0; dy <= 20.0; dy += 0.6) {
      for (let dx = -21.0; dx <= 21.0; dx += 0.6) {
        const d = Math.hypot(dx / 1.04, dy / 0.96);
        if (d <= 19.4) {
          let c = idx.b1;
          if (d > 17.8) c = idx.K;
          else if (dx + dy > 11) c = idx.b0;
          else if (dx + dy < -11) c = idx.b2;
          plot3(dx, fcy + dy, 0.8, c);
          plot3(dx, fcy + dy, -1.6, idx.b0);
        }
      }
    }

    // 4. Sticker 1: Bright yellow 5-point star (upper-left of black face!)
    const sx = -6.8, sy = fcy - 4.5;
    for (let dy = -9.0; dy <= 9.0; dy += 0.55) {
      for (let dx = -9.0; dx <= 9.0; dx += 0.55) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + Math.PI / 2;
        if (d <= 6.0 + Math.cos(a * 5) * 3.5) {
          const c = (dx + dy > 3.8) ? idx.y0 : ((starGlint || (dx < -1.2 && dy < -1.2)) ? idx.y2 : idx.y1);
          plot3(sx + dx, sy + dy, 1.5, c);
        }
      }
    }

    // 5. Sticker 2: Vivid pastel-pink heart (lower-right of black face!)
    const hx = 6.8, hy = fcy + 5.5;
    for (let dy = -8.0; dy <= 8.0; dy += 0.55) {
      for (let dx = -8.0; dx <= 8.0; dx += 0.55) {
        const x = dx / 5.4, y = -(dy - 0.5) / 5.0;
        const v = x * x + y * y - 1;
        if (v * v * v - x * x * y * y * y <= 0) {
          const c = (dx + dy > 3.5) ? idx.p0 : ((dx < -1.2 && dy < -1.2) ? idx.p2 : idx.p1);
          plot3(hx + dx, hy + dy, 1.5, c);
        }
      }
    }

    // Star sparkle cross when glinting!
    if (starGlint) {
      const sp = proj((sx * cw - (sy - 26.0) * sw), 26.0 + (sx * sw + (sy - 26.0) * cw), 2.5);
      const gx = Math.round(sp[0]), gy = Math.round(sp[1]);
      put(gx, gy, 90, idx.w3);
      put(gx - 1, gy, 90, idx.y2); put(gx + 1, gy, 90, idx.y2);
      put(gx, gy - 1, 90, idx.y2); put(gx, gy + 1, 90, idx.y2);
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
return cheerfan_iso;
}
]);
