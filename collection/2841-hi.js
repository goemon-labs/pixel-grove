window.pixelBatch("2841-hi",[
function(){
const headband_hi = (() => {
  // カチューシャ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const navy = mk(["#0d142b","#16224a","#223570","#344f9e","#4f71c7","#80a2eb","#bfd4ff"]);
  const white = mk(["#6e82a6","#94a8cc","#b9cae3","#d7e2f2","#edf3fc","#ffffff"]);
  const outNavy = hex("#101126"), outSlate = hex("#2d3652"), outL = hex("#3b528c");

  const cx = 80, cy = 104;
  const archCol = new Uint32Array(size * size), archOcc = new Uint8Array(size * size);
  const archAng = new Float32Array(size * size);

  // Navy cloth-wrapped horseshoe headband arch (padded crown tapering to ear tips)
  for (let a = 148; a <= 392; a += 0.28) {
    const rad = (a * Math.PI) / 180;
    const distTop = Math.abs(a - 270) / 122;
    const halfT = 8.4 - distTop * 3.8;
    const bx = cx + Math.cos(rad) * 51.5;
    const by = cy + Math.sin(rad) * 57.5;
    for (let th = -halfT; th <= halfT; th += 0.6) {
      const px = Math.round(bx + Math.cos(rad) * th);
      const py = Math.round(by + Math.sin(rad) * th);
      if (px < 3 || px >= size - 3 || py < 3 || py >= size - 3) continue;
      const i = py * size + px;
      const nt = th / halfT;
      const lum = 0.48 - nt * 0.28 - (a > 325 ? 0.16 : 0) + (a < 285 && nt < -0.2 ? 0.14 : 0);
      archCol[i] = pick(navy, lum, px, py, 0.24);
      archOcc[i] = 1;
      archAng[i] = a;
    }
  }
  const archOut = new Uint32Array(size * size);
  let ax0 = size, ay0 = size, ax1 = -1, ay1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (archOcc[i]) {
        archOut[i] = archCol[i];
        if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; if (y < ay0) ay0 = y; if (y > ay1) ay1 = y;
      } else if (archOcc[i - 1] || archOcc[i + 1] || archOcc[i - size] || archOcc[i + size]) {
        const lit = (archOcc[i + 1] || archOcc[i + size]) && !(archOcc[i - 1] && archOcc[i - size]);
        archOut[i] = lit ? outL : outNavy;
        if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; if (y < ay0) ay0 = y; if (y > ay1) ay1 = y;
      }
    }
  }

  // Cute crisp white satin ribbon bow perched on upper-right curve!
  const bowCol = new Uint32Array(size * size), bowOcc = new Uint8Array(size * size);
  const bcx = 108, bcy = 50, bAng = 0.62;
  const ca = Math.cos(bAng), sa = Math.sin(bAng);
  for (const side of [-1, 1]) {
    for (let u = 4; u <= 28; u += 0.4) {
      const k = (u - 4) / 24;
      const hh = 5.0 + Math.sin(Math.pow(k, 0.72) * Math.PI * 0.9) * 11.2;
      for (let v = -hh; v <= hh; v += 0.4) {
        const lx = side * u, ly = v;
        const wx = Math.round(bcx + (lx * ca - ly * sa));
        const wy = Math.round(bcy + (lx * sa + ly * ca));
        if (wx < 3 || wx >= size - 3 || wy < 3 || wy >= size - 3) continue;
        const nv = v / Math.max(1, hh);
        const fold = Math.abs(nv) < 0.16 && k > 0.25 && k < 0.8 ? -0.22 : 0;
        const lum = 0.76 - nv * 0.28 - (side > 0 ? 0.08 : 0) + fold;
        bowCol[wy * size + wx] = pick(white, lum, wx, wy, 0.22);
        bowOcc[wy * size + wx] = 1;
      }
    }
  }
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 6.2) {
      bowCol[(bcy + dy) * size + (bcx + dx)] = pick(white, 0.80 - dx * 0.06 - dy * 0.06, bcx + dx, bcy + dy, 0.2);
      bowOcc[(bcy + dy) * size + (bcx + dx)] = 1;
    }
  }
  const bowOut = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bowOcc[i]) {
        bowOut[i] = bowCol[i];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      } else if (bowOcc[i - 1] || bowOcc[i + 1] || bowOcc[i - size] || bowOcc[i + size]) {
        bowOut[i] = outSlate;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bowBob = Math.round(Math.sin(ph * 2) * 2.8);
    const sheenAng = 152 + (t / N) * 240;

    for (let y = ay0; y <= ay1; y++) {
      const sr = y * size;
      for (let x = ax0; x <= ax1; x++) {
        const si = sr + x;
        let c = archOut[si];
        if (!c) continue;
        if (archOcc[si]) {
          const da = Math.abs(archAng[si] - sheenAng);
          if (da < 16) c = da < 7 ? navy[6] : navy[5];
        }
        data[si] = c;
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ty = y + bowBob;
      if (ty < 2 || ty >= size - 2) continue;
      const sr = y * size, dr = ty * size;
      for (let x = bx0; x <= bx1; x++) {
        const c = bowOut[sr + x];
        if (c) data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return headband_hi;
},
function(){
const scrunchie_hi = (() => {
  // シュシュ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const lav = mk(["#4e3873","#6e529c","#9172bf","#b498de","#cfb9f0","#e6d8fa","#f8f2ff","#ffffff"]);
  const outD = hex("#261a3b"), outL = hex("#61478a");

  const cx = 82, cy = 82;
  const baseCol = new Uint32Array(size * size), baseOcc = new Uint8Array(size * size);
  for (let y = 14; y <= 150; y++) {
    const dy = y - cy;
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const ruffle = Math.sin(ang * 11) * 4.5 + Math.sin(ang * 7) * 2.4;
      const innerR = 20.5 + Math.cos(ang * 11) * 1.8;
      const outerR = 57.5 + ruffle;
      if (d < innerR || d > outerR) continue;
      const rFrac = (d - innerR) / Math.max(1, outerR - innerR);
      // Soft pillowy chiffon-satin radial folds gathering around elastic ring!
      const fold = Math.cos(ang * 11 + Math.sin(rFrac * 2.6) * 0.45);
      const light = -Math.cos(ang - Math.PI * 0.75) * 0.26 + (1 - Math.abs(rFrac - 0.50) * 1.9) * 0.30;
      const lum = 0.46 + fold * 0.26 + light - (rFrac < 0.16 ? 0.22 : 0) - (rFrac > 0.88 ? 0.14 : 0);
      baseCol[y * size + x] = pick(lav, lum, x, y, 0.24);
      baseOcc[y * size + x] = 1;
    }
  }
  const sprite = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseOcc[i]) {
        sprite[i] = baseCol[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        const lit = (baseOcc[i + 1] || baseOcc[i + size]) && !(baseOcc[i - 1] && baseOcc[i - size]);
        sprite[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sc = 1.0 + Math.sin(ph) * 0.068;
    const rot = Math.sin(ph - 0.5) * 0.055;
    const ca = Math.cos(rot) / sc, sa = Math.sin(rot) / sc;

    const d0 = Math.max(4, Math.floor(cx - 72)), d1 = Math.min(size - 5, Math.ceil(cx + 72));
    for (let y = d0; y <= d1; y++) {
      const ry = y - cy;
      const dr = y * size;
      for (let x = d0; x <= d1; x++) {
        const rx = x - cx;
        const sx = Math.round(cx + rx * ca + ry * sa);
        const sy = Math.round(cy - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scrunchie_hi;
},
function(){
const pearlnecklace_hi = (() => {
  // 真珠のネックレス　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  // Subtle iridescent rose-ivory-slate pearl nacre ramp!
  const pearl = mk(["#67718f","#929cb8","#bcc4d6","#dae0eb","#edeae6","#faf6f2","#ffffff"]);
  const gold = mk(["#59340e","#965e1a","#cc8c23","#f2c044","#ffe082","#fff9d4"]);
  const outD = hex("#262138"), outL = hex("#595678");
  const sparkW = hex("#ffffff");

  const cx = 82, cy = 82;
  const count = 19;
  const pearls = [];
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const deg = 248 - u * 316;
    const rad = (deg * Math.PI) / 180;
    const px = cx + Math.cos(rad) * 53.0;
    const py = cy + Math.sin(rad) * 53.0;
    const r = 6.8 + (Math.sin(rad) * 0.5 + 0.5) * 2.4;
    pearls.push({ x: px, y: py, r, i });
  }

  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);
  function setP(x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    col[y * size + x] = c; occ[y * size + x] = 1;
  }

  // Ornate gold clasp joining top ends
  for (let dy = -6; dy <= 6; dy++) for (let dx = -11; dx <= 11; dx++) {
    const d = (dx / 10.5) ** 2 + (dy / 5.8) ** 2;
    if (d <= 1.0) {
      const lum = 0.68 - dx * 0.03 - dy * 0.06 + (d < 0.35 ? 0.14 : 0);
      setP(cx + dx, 31 + dy, pick(gold, lum, cx + dx, 31 + dy, 0.18));
    }
  }

  // Draw lustrous milky spheres with nacre iridescence & catchlights
  for (const p of pearls) {
    const R = Math.ceil(p.r + 1);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > p.r) continue;
      const nx = dx / p.r, ny = dy / p.r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), 16);
      const rim = d / p.r > 0.72 && nx + ny > 0.35 ? 0.18 : 0; // delicate reflected bounce!
      const lum = clamp(0.16 + diff * 0.64 + spec * 0.55 + rim, 0, 1);
      setP(Math.round(p.x + dx), Math.round(p.y + dy), pick(pearl, lum, Math.round(p.x + dx), Math.round(p.y + dy), 0.22));
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = col[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = (occ[i + 1] || occ[i + size]) ? outL : outD;
      }
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const relayPos = (t / N) * (count + 4);

    // Lustrous white sparkle relay traveling gracefully left -> right across pearls!
    for (const p of pearls) {
      const dist = Math.abs(p.i - relayPos);
      if (dist < 1.35) {
        const k = 1 - dist / 1.35;
        const r = Math.round(p.r * 0.62);
        const px = Math.round(p.x - 2), py = Math.round(p.y - 2);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r) plot(px + dx, py + dy, k > 0.5 ? sparkW : pearl[5]);
        }
        if (k > 0.45) {
          const sp = Math.round(3 + k * 4);
          for (let j = -sp; j <= sp; j++) {
            plot(px + j, py, sparkW); plot(px, py + j, sparkW);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pearlnecklace_hi;
},
function(){
const dropearring_hi = (() => {
  // 揺れるピアス　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const gold = mk(["#54340d","#8a5815","#bd8222","#e3ac3d","#f7d36d","#fff2a8","#fffde3"]);
  const gem = mk(["#0c1e59","#14348f","#1f52bf","#327be3","#5eabfa","#a3d8ff","#e3f5ff","#ffffff"]);
  const outD = hex("#181630"), outW = hex("#362412");

  // Pre-render one detailed faceted teardrop sapphire gem with gold bezel cap
  const DW = 56, DH = 80, ocx = 28, topPiv = 4;
  const dCol = new Uint32Array(DW * DH), dOcc = new Uint8Array(DW * DH);
  // Jump ring & bezel bail
  for (let ly = 0; ly <= 14; ly++) {
    const w = ly < 6 ? 2.6 : 4.5;
    for (let lx = -Math.ceil(w); lx <= Math.ceil(w); lx++) {
      if (Math.abs(lx) > w) continue;
      if (ly >= 1 && ly <= 5 && Math.abs(lx) < 1.2) continue;
      dCol[(ly + topPiv) * DW + (ocx + lx)] = pick(gold, 0.70 - lx * 0.12 - ly * 0.02, lx, ly, 0.18);
      dOcc[(ly + topPiv) * DW + (ocx + lx)] = 2;
    }
  }
  // Faceted sapphire teardrop jewel
  for (let ly = 12; ly <= 71; ly++) {
    const u = (ly - 12) / 59;
    const hw = u < 0.65 ? Math.pow(u / 0.65, 0.85) * 20.0 : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 20.0;
    for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
      if (Math.abs(lx) > hw) continue;
      const nx = lx / Math.max(1, hw);
      const px = ocx + lx, py = ly + topPiv;
      if (u < 0.14) {
        dCol[py * DW + px] = pick(gold, 0.68 - nx * 0.25, px, py, 0.18);
        dOcc[py * DW + px] = 2;
        continue;
      }
      // Sharp multi-facet jewel shading
      let lum = 0.44 - nx * 0.24 - (u - 0.4) * 0.26;
      const innerTable = Math.abs(nx) < 0.48 && u > 0.32 && u < 0.76;
      if (innerTable) lum += 0.16;
      else if (nx < -0.25 && u < 0.62) lum += 0.24;
      else if (nx > 0.32 && u > 0.45) lum -= 0.22;
      // Bright internal bounce glow near bottom-right rim
      if (u > 0.72 && nx > -0.1 && nx < 0.55 && Math.abs(lx) < hw - 2) lum = Math.max(lum, 0.66);
      // Facet edge highlight ridges
      if (Math.abs(Math.abs(nx) - 0.48) < 0.08 && u > 0.3 && u < 0.78) lum += 0.20;
      if (Math.hypot(nx + 0.32, u - 0.42) < 0.18) lum = 0.99;
      dCol[py * DW + px] = pick(gem, lum, px, py, 0.2);
      dOcc[py * DW + px] = 1;
    }
  }
  const dropOut = new Uint32Array(DW * DH);
  for (let y = 1; y < DH - 1; y++) {
    for (let x = 1; x < DW - 1; x++) {
      const i = y * DW + x;
      if (dOcc[i]) dropOut[i] = dCol[i];
      else if (dOcc[i - 1] || dOcc[i + 1] || dOcc[i - DW] || dOcc[i + DW]) {
        const n = dOcc[i - 1] || dOcc[i + 1] || dOcc[i - DW] || dOcc[i + DW];
        dropOut[i] = n === 2 ? outW : outD;
      }
    }
  }

  // Static slender gold hoops
  const hCol = new Uint32Array(size * size), hOcc = new Uint8Array(size * size);
  for (const hx of [48, 116]) {
    const hy = 44;
    for (let a = 0; a < 360; a += 0.6) {
      const rad = (a * Math.PI) / 180;
      for (let t = -3.0; t <= 3.0; t += 0.6) {
        const px = Math.round(hx + Math.cos(rad) * (17.5 + t));
        const py = Math.round(hy + Math.sin(rad) * (17.5 + t));
        const lum = 0.62 - t * 0.12 - (a > 20 && a < 150 ? 0.22 : 0) + (a > 195 && a < 295 ? 0.2 : 0);
        hCol[py * size + px] = pick(gold, lum, px, py, 0.18);
        hOcc[py * size + px] = 1;
      }
    }
  }
  const hoopOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (hOcc[i]) hoopOut[i] = hCol[i];
      else if (hOcc[i - 1] || hOcc[i + 1] || hOcc[i - size] || hOcc[i + size]) hoopOut[i] = outW;
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }
  function blitDrop(px0, py0, ang, sparkle) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx0 = Math.max(2, px0 - 38), dx1 = Math.min(size - 3, px0 + 38);
    const dy0 = Math.max(2, py0 - 8), dy1 = Math.min(size - 3, py0 + 82);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - py0;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - px0;
        const sx = Math.round(ocx + rx * ca + ry * sa);
        const sy = Math.round(topPiv - rx * sa + ry * ca);
        if (sx < 0 || sx >= DW || sy < 0 || sy >= DH) continue;
        const c = dropOut[sy * DW + sx];
        if (c) data[dr + x] = c;
      }
    }
    if (sparkle) {
      const sx = Math.round(px0 + (-7 * ca - 40 * sa));
      const sy = Math.round(py0 + (-7 * sa + 40 * ca));
      for (let k = -6; k <= 6; k++) {
        const c = Math.abs(k) <= 2 ? gem[7] : gem[5];
        plot(sx + k, sy, c); plot(sx, sy + k, c);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(hoopOut);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    blitDrop(48, 62, Math.sin(ph) * 0.21, t % 24 >= 3 && t % 24 <= 9);
    blitDrop(116, 62, Math.sin(ph + Math.PI) * 0.21, t % 24 >= 15 && t % 24 <= 21);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dropearring_hi;
},
function(){
const silverbracelet_hi = (() => {
  // 銀のバングル　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.2) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const silver = mk(["#2d334d","#4c5778","#7584a8","#a6b4cf","#ccd6e8","#ebf0fa","#ffffff"]);
  const outD = hex("#1b1f33"), outL = hex("#58688c");

  const cx = 82, cy = 77;
  const rx = 56.0, ry = 35.0;
  const startA = 104, endA = 414;

  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);
  const angBuf = new Float32Array(size * size);
  const edgeMask = new Uint8Array(size * size);

  function setP(x, y, c, na, isFront) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x;
    col[i] = c; occ[i] = 1; angBuf[i] = na; edgeMask[i] = isFront ? 2 : 1;
  }

  // Render back curve first then front curve so metallic perspective depth pops!
  for (let layer = 0; layer < 2; layer++) {
    for (let a = startA; a <= endA; a += 0.18) {
      const na = a % 360;
      const isFront = na >= 0 && na <= 180;
      if ((layer === 0 && isFront) || (layer === 1 && !isFront)) continue;
      const rad = (na * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * rx;
      const by = cy + Math.sin(rad) * ry;
      const bandH = isFront ? 21.0 : 15.5;
      const isCap = a < startA + 5 || a > endA - 5;
      for (let h = -4.5; h <= bandH; h += 0.65) {
        const nh = (h + 4.5) / (bandH + 4.5);
        for (let w = -4.2; w <= 4.2; w += 0.65) {
          const px = Math.round(bx + Math.cos(rad) * w);
          const py = Math.round(by + h);
          let lum;
          if (isCap) {
            lum = 0.72 - nh * 0.42;
          } else if (!isFront) {
            // Concave brushed inner surface
            lum = h < -1.0 ? 0.80 : (0.28 + Math.sin(nh * Math.PI) * 0.22 - (na > 270 ? 0.08 : -0.06));
          } else {
            // Convex mirror-polished cylindrical cuff wall with crisp horizon reflection!
            if (h < 0.8) lum = 0.88;
            else {
              const cyl = Math.sin(nh * Math.PI);
              lum = 0.24 + cyl * 0.44 + (h > 4 && h < 8 ? 0.26 : 0) + (h > bandH - 4.5 ? -0.14 : 0);
            }
          }
          setP(px, py, pick(silver, lum, px, py, 0.2), na, isFront);
        }
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const lit = (occ[i + 1] || occ[i + size]) && !(occ[i - 1] && occ[i - size]);
        sprite[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  function angDiff(a, b) {
    return Math.abs(((a - b) % 360 + 540) % 360 - 180);
  }
  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const glintAng = (t / N) * 360;

    for (let y = y0; y <= y1; y++) {
      const sr = y * size;
      for (let x = x0; x <= x1; x++) {
        const si = sr + x;
        let c = sprite[si];
        if (!c) continue;
        if (occ[si]) {
          const d = angDiff(angBuf[si], glintAng);
          if (d < 24) c = d < 10 ? silver[6] : silver[5];
        }
        data[si] = c;
      }
    }

    if (glintAng > 180 || glintAng < 50 || glintAng > 106) {
      const grad = (glintAng * Math.PI) / 180;
      const gx = Math.round(cx + Math.cos(grad) * rx);
      const gy = Math.round(cy + Math.sin(grad) * ry + 5);
      for (let k = -7; k <= 7; k++) {
        plot(gx + k, gy, silver[6]); plot(gx, gy + k, silver[6]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silverbracelet_hi;
},
function(){
const corsage_hi = (() => {
  // コサージュ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const rose = mk(["#6b1d3b","#a3365e","#cf5882","#eb84a6","#f7afc6","#ffd6e2","#fff2f6"]);
  const leaf = mk(["#153d27","#23633d","#388c56","#5ab574","#8cd698"]);
  const pearl = mk(["#6c7a9c","#a1b0cc","#d0dae8","#edf2fa","#ffffff"]);
  const outD = hex("#26121d"), outG = hex("#11261a"), outS = hex("#2e3752");

  const cx = 82, cy = 61;
  const baseCol = new Uint32Array(size * size), baseOcc = new Uint8Array(size * size);
  const ribLCol = new Uint32Array(size * size), ribLOcc = new Uint8Array(size * size);
  const ribRCol = new Uint32Array(size * size), ribROcc = new Uint8Array(size * size);
  const roseCol = new Uint32Array(size * size), roseOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = tag;
  }

  // Trailing slender satin ribbons below corsage
  function buildRibbon(side, cB, oB) {
    for (let j = 0; j < 68; j++) {
      const u = j / 67;
      const rx = cx + side * (6.5 + u * 16.5);
      const ry = 78 + j;
      const hw = 5.4 + u * 1.4;
      for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
        if (Math.abs(w) > hw) continue;
        if (j >= 56 && Math.abs(w) < (j - 55) * 0.55) continue;
        const lum = 0.72 - (w / hw) * 0.24 - (j < 10 ? 0.24 : 0);
        setP(cB, oB, Math.round(rx + w), ry, pick(pearl, lum, Math.round(rx + w), ry, 0.2), 3);
      }
    }
  }
  buildRibbon(-1, ribLCol, ribLOcc);
  buildRibbon(1, ribRCol, ribROcc);

  // Fanning emerald green leaves with crisp midrib veins
  function drawLeaf(lx, ly, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.45) {
      const k = u / len;
      const hw = Math.sin(k * Math.PI) * wid;
      for (let v = -hw; v <= hw; v += 0.45) {
        const px = Math.round(lx + u * ca - v * sa);
        const py = Math.round(ly + u * sa + v * ca);
        let lum = 0.54 - (v / Math.max(1, hw)) * 0.26 - k * 0.14;
        if (Math.abs(v) < 1.1) lum -= 0.26;
        else if (Math.abs(Math.sin(u * 0.45 - Math.abs(v) * 0.4)) < 0.15) lum -= 0.10;
        setP(baseCol, baseOcc, px, py, pick(leaf, lum, px, py, 0.22), 2);
      }
    }
  }
  drawLeaf(cx - 12, cy + 10, 2.55, 42, 13.5);
  drawLeaf(cx + 12, cy + 10, 0.58, 42, 13.5);
  drawLeaf(cx - 6, cy - 10, -2.25, 36, 11.5);
  drawLeaf(cx + 14, cy - 8, -0.55, 36, 11.5);

  // Delicate layered sakura-pink spiral rose rosette petals!
  for (let dy = -35; dy <= 35; dy++) {
    for (let dx = -35; dx <= 35; dx++) {
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const lobe = 29.0 + Math.sin(a * 5) * 3.4 + Math.cos(a * 8) * 1.4;
      if (d > lobe) continue;
      // Rich concentric swirling rose petal layers
      const spiral = Math.sin(d * 0.56 - a * 2.5);
      const rimGlow = d > lobe - 5.5 && dx + dy < 12 ? 0.20 : 0;
      let lum = 0.52 + spiral * 0.26 - (dx + dy) * 0.008 + rimGlow;
      if (d < 8.5) lum = 0.22 + (spiral > 0 ? 0.18 : -0.06);
      else if (spiral < -0.58) lum = 0.08;
      setP(roseCol, roseOcc, cx + dx, cy + dy, pick(rose, lum, cx + dx, cy + dy, 0.24), 1);
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const n = oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size];
          out[i] = n === 3 ? outS : n === 2 ? outG : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spRL = makeOutlined(ribLCol, ribLOcc);
  const spRR = makeOutlined(ribRCol, ribROcc);
  const spLeaves = makeOutlined(baseCol, baseOcc);
  const spRose = makeOutlined(roseCol, roseOcc);

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }
  function drawPearl(px, py, glow) {
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.2) continue;
      if (d > 5.0) plot(px + dx, py + dy, outS);
      else {
        const nx = dx / 5.2, ny = dy / 5.2;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let lum = 0.22 + clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1) * 0.68 + (glow ? 0.25 : 0);
        plot(px + dx, py + dy, pick(pearl, lum, px + dx, py + dy, 0.18));
      }
    }
    plot(px - 2, py - 2, pearl[4]);
    if (glow) {
      for (let k = -6; k <= 6; k++) { plot(px - 1 + k, py - 1, pearl[4]); plot(px - 1, py - 1 + k, pearl[4]); }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const petalSway = Math.round(Math.sin(ph) * 2.4);
    const ribWave = Math.sin(ph - 0.6) * 5.6;

    for (const [sp, pOff] of [[spRL, 0], [spRR, 0.35]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 78) / 68, 0, 1);
        const dx = Math.round(ribWave * Math.pow(u, 1.3) * Math.cos(pOff));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }
    for (let y = spLeaves.y0; y <= spLeaves.y1; y++) {
      const sr = y * size;
      for (let x = spLeaves.x0; x <= spLeaves.x1; x++) { const c = spLeaves.col[sr + x]; if (c) data[sr + x] = c; }
    }
    for (let y = spRose.y0; y <= spRose.y1; y++) {
      const sr = y * size;
      for (let x = spRose.x0; x <= spRose.x1; x++) { const c = spRose.col[sr + x]; if (c) data[sr + x + petalSway] = c; }
    }

    const g1 = t % 24 >= 3 && t % 24 <= 9;
    const g2 = t % 24 >= 14 && t % 24 <= 20;
    drawPearl(cx - 25, cy + 23, g1);
    drawPearl(cx + 27, cy - 14, g2);
    drawPearl(cx + 25, cy + 20, g1);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return corsage_hi;
},
function(){
const choker_hi = (() => {
  // チョーカー　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const velvet = mk(["#12111f","#1e1e30","#2e2e47","#444566","#61638a","#888bb5"]);
  const gold = mk(["#5e380e","#a36b1c","#db9c30","#f7cd63","#fff2b2"]);
  const ruby = mk(["#420718","#750e28","#ab1838","#d92849","#f74d6c","#ff94a8","#ffd9e0","#ffffff"]);
  const outD = hex("#0e0d18"), outL = hex("#3a3c5c");

  const cx = 82, cy = 74;
  const rx = 57.0, ry = 26.5;

  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);
  const gemMask = new Uint8Array(size * size);

  function setP(x, y, c, isGem = 0) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; gemMask[i] = isGem;
  }

  // Back inner velvet collar arc
  for (let a = 180; a <= 360; a += 0.25) {
    const rad = (a * Math.PI) / 180;
    const bx = cx + Math.cos(rad) * rx;
    const by = cy + Math.sin(rad) * ry;
    for (let h = 0; h <= 18; h++) {
      const px = Math.round(bx), py = Math.round(by + h);
      const plush = (hash2(px, py) - 0.5) * 0.08;
      const lum = (h <= 1 ? 0.68 : h > 11 ? 0.16 : 0.34) + plush;
      setP(px, py, pick(velvet, lum, px, py, 0.24), 0);
    }
  }
  // Front lush black velvet ribbon band
  for (let a = 0; a <= 180; a += 0.20) {
    const rad = (a * Math.PI) / 180;
    const bx = cx + Math.cos(rad) * rx;
    const by = cy + Math.sin(rad) * ry;
    for (let h = 0; h <= 22; h++) {
      const px = Math.round(bx), py = Math.round(by + h);
      const plush = (hash2(px, py) - 0.5) * 0.08;
      let lum = 0.42 - (h > 14 ? (h - 14) * 0.04 : 0) - (a < 28 || a > 152 ? 0.20 : 0) + plush;
      if (h <= 2) lum = 0.72;
      else if (h >= 4 && h <= 8 && a > 45 && a < 130) lum += 0.24;
      setP(px, py, pick(velvet, lum, px, py, 0.24), 0);
    }
  }
  // Center round glowing ruby cabochon in sculpted gold bezel
  const gx = cx, gy = cy + 34;
  for (let dy = -16; dy <= 16; dy++) for (let dx = -16; dx <= 16; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 15.6 && d > 11.4) {
      setP(gx + dx, gy + dy, pick(gold, 0.68 - dx * 0.03 - dy * 0.03, gx + dx, gy + dy, 0.18), 0);
    } else if (d <= 11.4) {
      setP(gx + dx, gy + dy, pick(ruby, 0.36 - d * 0.025, gx + dx, gy + dy, 0.2), 1);
    }
  }

  const sprite = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = (occ[i + 1] || occ[i + size]) ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.068;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    const dx0 = Math.max(2, x0 - 12), dx1 = Math.min(size - 3, x1 + 12);
    const dy0 = Math.max(2, y0 - 12), dy1 = Math.min(size - 3, y1 + 12);
    for (let y = dy0; y <= dy1; y++) {
      const ry0 = y - cy;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx0 = x - cx;
        const sx = Math.round(cx + rx0 * ca + ry0 * sa);
        const sy = Math.round(cy - rx0 * sa + ry0 * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (gemMask[si]) {
          const gdx = sx - gx, gdy = sy - gy;
          const gd = Math.hypot(gdx, gdy);
          const lum = clamp(0.28 + (1 - gd / 11.4) * (0.42 + pulse * 0.34) - gdx * 0.02 - gdy * 0.02, 0, 1);
          c = Math.hypot(gdx + 4, gdy + 4) < 2.6 ? ruby[7] : pick(ruby, lum, sx, sy, 0.2);
        }
        data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return choker_hi;
},
function(){
const tiara_hi = (() => {
  // ティアラ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.2) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const silver = mk(["#353d59","#596587","#8695b8","#b5c2db","#dbe4f2","#f5f8fc","#ffffff"]);
  const aqua = mk(["#103e73","#1b69ab","#2e96de","#63c3fa","#b0e6ff","#ebfbff","#ffffff"]);
  const pearl = mk(["#6e7a9c","#a1b0cc","#d2dceb","#eff4fc","#ffffff"]);
  const outD = hex("#1b1f33"), outL = hex("#586891");

  const cx = 82;
  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);
  const silverMask = new Uint8Array(size * size);

  function setP(x, y, c, isSil = 0) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; silverMask[i] = isSil;
  }

  // Curved slender silver tiara base band
  for (let x = 18; x <= 146; x++) {
    const nx = (x - cx) / 64;
    const by = Math.round(120 - (1 - nx * nx) * 12.0);
    for (let h = 0; h < 8; h++) {
      setP(x, by + h, pick(silver, 0.72 - h * 0.08 - nx * 0.20, x, by + h, 0.18), 1);
    }
  }

  // Delicate symmetrical scrolling silver filigree arches!
  function drawArch(acx, ay, rx, ry, thick, litBias) {
    for (let a = 180; a <= 360; a += 0.22) {
      const rad = (a * Math.PI) / 180;
      const px = acx + Math.cos(rad) * rx;
      const py = ay + Math.sin(rad) * ry;
      for (let t = -thick; t <= thick; t += 0.6) {
        const ix = Math.round(px + Math.cos(rad) * t);
        const iy = Math.round(py + Math.sin(rad) * t);
        setP(ix, iy, pick(silver, 0.68 - t * 0.08 - (a > 290 ? 0.18 : 0) + litBias, ix, iy, 0.18), 1);
      }
    }
  }
  // Center crown heart-scroll arch + side wings
  drawArch(cx, 108, 22.0, 62.0, 2.8, 0.06);
  drawArch(cx, 111, 14.5, 42.0, 2.0, 0.04);
  for (const side of [-1, 1]) {
    drawArch(cx + side * 31, 112, 16.5, 38.0, 2.4, side < 0 ? 0.06 : -0.06);
    drawArch(cx + side * 49, 116, 11.5, 22.0, 2.1, side < 0 ? 0.04 : -0.08);
    // Tiny filigree connecting curls
    drawArch(cx + side * 20, 100, 7.0, 12.0, 1.5, 0);
  }

  // Central tall sky-blue teardrop gemstone bezel!
  const gx = cx, gy = 79;
  for (let ly = -24; ly <= 24; ly++) {
    const u = (ly + 24) / 48;
    const hw = u < 0.65 ? Math.pow(u / 0.65, 0.85) * 15.0 : Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 15.0;
    for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
      if (Math.abs(lx) > hw) continue;
      const nx = lx / Math.max(1, hw);
      if (Math.abs(lx) > hw - 2.4 || u < 0.06 || u > 0.94) {
        setP(gx + lx, gy + ly, pick(silver, 0.72 - nx * 0.25, gx + lx, gy + ly, 0.16), 1);
      } else {
        let lum = 0.48 - nx * 0.22 - (u - 0.4) * 0.26;
        if (Math.abs(nx) < 0.45 && u > 0.32 && u < 0.75) lum += 0.16;
        else if (nx < -0.2 && u < 0.6) lum += 0.24;
        else if (nx > 0.3 && u > 0.45) lum -= 0.20;
        if (u > 0.72 && Math.abs(nx - 0.2) < 0.4) lum = Math.max(lum, 0.70);
        if (Math.hypot(nx + 0.3, u - 0.4) < 0.18) lum = 0.99;
        setP(gx + lx, gy + ly, pick(aqua, lum, gx + lx, gy + ly, 0.2), 0);
      }
    }
  }

  // Milky pearl finials around tiara crown
  const pearls = [
    { x: cx, y: 40, r: 6.2, g: 'C' },
    { x: cx - 31, y: 69, r: 5.2, g: 'L' },
    { x: cx + 31, y: 69, r: 5.2, g: 'R' },
    { x: cx - 49, y: 89, r: 4.6, g: 'L' },
    { x: cx + 49, y: 89, r: 4.6, g: 'R' },
    { x: cx - 18, y: 102, r: 4.2, g: 'L' },
    { x: cx + 18, y: 102, r: 4.2, g: 'R' }
  ];
  for (const p of pearls) {
    const R = Math.ceil(p.r + 1);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > p.r) continue;
      const nx = dx / p.r, ny = dy / p.r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lum = 0.22 + clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1) * 0.72;
      setP(p.x + dx, p.y + dy, pick(pearl, lum, p.x + dx, p.y + dy, 0.18), 0);
    }
  }

  const sprite = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = (occ[i + 1] || occ[i + size]) ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }
  function spark(px, py, r) {
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.45) ? aqua[6] : aqua[4];
      plot(px + k, py, c); plot(px, py + k, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const shineX = 12 + (t / N) * 145;

    for (let y = y0; y <= y1; y++) {
      const sr = y * size;
      for (let x = x0; x <= x1; x++) {
        const si = sr + x;
        let c = sprite[si];
        if (!c) continue;
        if (silverMask[si] && Math.abs(x - shineX) < 7.5) c = Math.abs(x - shineX) < 3.2 ? silver[6] : silver[5];
        data[si] = c;
      }
    }

    const seq = t % 48;
    if (seq >= 0 && seq <= 12) { spark(cx - 31, 69, seq >= 4 && seq <= 8 ? 7 : 4); spark(cx - 49, 89, 4); }
    if (seq >= 15 && seq <= 29) { spark(cx - 3, 72, seq >= 19 && seq <= 25 ? 8 : 5); spark(cx, 40, 5); }
    if (seq >= 32 && seq <= 45) { spark(cx + 31, 69, seq >= 36 && seq <= 40 ? 7 : 4); spark(cx + 49, 89, 4); }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tiara_hi;
},
function(){
const penlight_hi = (() => {
  // ペンライト　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb32(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp3(a, b, u) {
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  }
  function ledColor(u) {
    const red = [248, 56, 82], blue = [56, 146, 255], yellow = [255, 224, 52];
    if (u < 1 / 3) return lerp3(red, blue, u * 3);
    if (u < 2 / 3) return lerp3(blue, yellow, (u - 1 / 3) * 3);
    return lerp3(yellow, red, (u - 2 / 3) * 3);
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const white = mk(["#6e82a6","#96a9cc","#bacbe3","#d8e3f2","#eef3fa","#ffffff"]);
  const silver = mk(["#4c5673","#828fae","#bfc9de","#f2f6ff"]);
  const outD = hex("#181930"), outL = hex("#586891");

  const cx = 82, pivY = 136;
  // Precompute local unrotated shape tags: 0=empty, 1=white grip, 2=silver collar, 3=acrylic LED barrel, 4=button, 5=specular streak
  const occ = new Uint8Array(size * size);
  const lxBuf = new Float32Array(size * size);
  const baseCol = new Uint32Array(size * size);

  // White sculpted ergonomic grip handle (y: 94..142)
  for (let y = 94; y <= 142; y++) {
    const u = (y - 94) / 48;
    const hw = 13.0 - Math.sin(u * Math.PI * 0.8) * 1.4;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const lx = (x - cx) / hw;
      const i = y * size + x;
      if (y <= 99 || y >= 136) {
        occ[i] = 2;
        baseCol[i] = pick(silver, 0.72 - lx * 0.34, x, y, 0.2);
      } else {
        occ[i] = 1;
        baseCol[i] = pick(white, 0.74 - lx * 0.32, x, y, 0.22);
      }
      lxBuf[i] = lx;
    }
  }
  // Small subtle glowing mode push-button on front grip
  for (let dy = -3; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (Math.hypot(dx / 3.2, dy / 3.8) <= 1.0) {
      const i = (111 + dy) * size + (cx + dx);
      occ[i] = 4; lxBuf[i] = dx / 3.2;
    }
  }
  // Tall rounded cylindrical transparent acrylic LED wand barrel (y: 18..93)
  for (let y = 18; y <= 93; y++) {
    const hw = y < 32 ? 12.2 + Math.sin(((y - 18) / 14) * Math.PI * 0.5) * 3.8 : 16.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const lx = (x - cx) / hw;
      const i = y * size + x;
      // Crisp glossy vertical acrylic highlight stripe on left edge
      const isGloss = lx > -0.70 && lx < -0.45 && y > 28 && y < 88;
      occ[i] = isGloss ? 5 : 3;
      lxBuf[i] = lx;
    }
  }

  // Outline mask tag = 9
  const mask = new Uint8Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        mask[i] = occ[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        mask[i] = (occ[i + 1] || occ[i + size]) ? 8 : 9;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const uCol = t / N;
    const b = ledColor(uCol);
    const ledRamp = [
      rgb32(b[0] * 0.58, b[1] * 0.58, b[2] * 0.65),
      rgb32(b[0] * 0.85, b[1] * 0.85, b[2] * 0.88),
      rgb32(b[0], b[1], b[2]),
      rgb32(b[0] + (255 - b[0]) * 0.45, b[1] + (255 - b[1]) * 0.45, b[2] + (255 - b[2]) * 0.45),
      rgb32(b[0] + (255 - b[0]) * 0.82, b[1] + (255 - b[1]) * 0.82, b[2] + (255 - b[2]) * 0.82),
      hex("#ffffff")
    ];

    const wave = Math.sin(uCol * Math.PI * 2) * 0.24;
    const ca = Math.cos(wave), sa = Math.sin(wave);

    const dx0 = Math.max(2, x0 - 32), dx1 = Math.min(size - 3, x1 + 32);
    const dy0 = Math.max(2, y0 - 10), dy1 = Math.min(size - 3, y1 + 10);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - pivY;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - cx;
        const sx = Math.round(cx + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const si = sy * size + sx;
        const m = mask[si];
        if (!m) continue;
        if (m === 9) data[dr + x] = outD;
        else if (m === 8) data[dr + x] = outL;
        else if (m === 1 || m === 2) data[dr + x] = baseCol[si];
        else if (m === 5) data[dr + x] = ledRamp[5];
        else if (m === 4) data[dr + x] = lxBuf[si] < 0 ? ledRamp[3] : ledRamp[1];
        else {
          const absX = Math.abs(lxBuf[si]);
          const lum = clamp(1.0 - absX * 0.92 + (absX < 0.28 ? 0.14 : 0), 0, 1);
          data[dr + x] = pick(ledRamp, lum, sx, sy, 0.2);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return penlight_hi;
},
function(){
const cheerfan_hi = (() => {
  // 応援うちわ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const matte = mk(["#151521","#202030","#2e2e42","#42435c","#5c5e7d"]);
  const frill = mk(["#6e82a6","#96a9cc","#bacbe3","#d8e3f2","#edf3fa","#ffffff"]);
  const starR = mk(["#8c5d0f","#c98f18","#f2c42c","#ffe366","#fff8c2"]);
  const heartR = mk(["#802348","#b83c6b","#eb6795","#ffa3c2","#ffdce8"]);
  const outD = hex("#141321"), outL = hex("#454c6b");

  const cx = 82, fcy = 70, pivX = cx, pivY = 138;
  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);

  function setP(x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1;
  }

  // Sturdy black uchiwa handle
  for (let y = 108; y <= 146; y++) {
    const hw = y >= 140 ? 9.2 : 7.6;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const lx = (x - cx) / hw;
      setP(x, y, pick(matte, 0.52 - lx * 0.34, x, y, 0.18));
    }
  }

  // Plump pleated scalloped white lace frill framing round fan!
  for (let dy = -56; dy <= 56; dy++) {
    for (let dx = -58; dx <= 58; dx++) {
      const d = Math.hypot(dx / 1.04, dy / 0.96);
      const ang = Math.atan2(dy, dx);
      const scallop = 51.0 + Math.sin(ang * 18) * 4.4;
      if (d <= scallop && d >= 38.0) {
        const fold = Math.cos(ang * 18);
        const lum = 0.68 + fold * 0.24 - dy * 0.004 - (d < 42.5 ? 0.18 : 0);
        setP(cx + dx, fcy + dy, pick(frill, lum, cx + dx, fcy + dy, 0.22));
      }
    }
  }

  // Round matte-black cheer fan face (NO text!)
  for (let dy = -44; dy <= 44; dy++) {
    for (let dx = -46; dx <= 46; dx++) {
      const d = Math.hypot(dx / 1.04, dy / 0.96);
      if (d <= 41.2) {
        const rim = d > 38.5;
        const lum = rim ? 0.05 : 0.44 - (dx + dy) * 0.006;
        setP(cx + dx, fcy + dy, pick(matte, lum, cx + dx, fcy + dy, 0.2));
      }
    }
  }

  // Sticker 1: Bright yellow glossy 5-point star (upper-left)
  const sx = cx - 14, sy = fcy - 9;
  for (let dy = -20; dy <= 20; dy++) for (let dx = -20; dx <= 20; dx++) {
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx) + Math.PI / 2;
    const starRad = 12.6 + Math.cos(a * 5) * 7.2;
    if (d <= starRad) {
      const lum = d > starRad - 1.5 ? 0.12 : 0.62 - (dx + dy) * 0.022;
      setP(sx + dx, sy + dy, pick(starR, lum, sx + dx, sy + dy, 0.18));
    }
  }

  // Sticker 2: Cute vivid pastel-pink heart (lower-right)
  const hx = cx + 14, hy = fcy + 12;
  for (let dy = -18; dy <= 18; dy++) for (let dx = -18; dx <= 18; dx++) {
    const x = dx / 11.4, y = -(dy - 1.2) / 10.6;
    const v = x * x + y * y - 1;
    if (v * v * v - x * x * y * y * y <= 0) {
      const lum = 0.62 - (dx + dy) * 0.025 + (Math.hypot(dx + 4, dy + 4) < 3.4 ? 0.25 : 0);
      setP(hx + dx, hy + dy, pick(heartR, lum, hx + dx, hy + dy, 0.18));
    }
  }

  const sprite = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = (occ[i + 1] || occ[i + size]) ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.21;
    const ca = Math.cos(wave), sa = Math.sin(wave);

    const dx0 = Math.max(2, x0 - 24), dx1 = Math.min(size - 3, x1 + 24);
    const dy0 = Math.max(2, y0 - 10), dy1 = Math.min(size - 3, y1 + 10);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - pivY;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - pivX;
        const srcX = Math.round(pivX + rx * ca + ry * sa);
        const srcY = Math.round(pivY - rx * sa + ry * ca);
        if (srcX < x0 || srcX > x1 || srcY < y0 || srcY > y1) continue;
        const c = sprite[srcY * size + srcX];
        if (c) data[dr + x] = c;
      }
    }

    // Sparkling star glint!
    const sp = t % 24;
    if (sp >= 5 && sp <= 12) {
      const gx = Math.round(pivX + ((sx - pivX) * ca - (sy - pivY) * sa));
      const gy = Math.round(pivY + ((sx - pivX) * sa + (sy - pivY) * ca));
      const r = sp >= 7 && sp <= 10 ? 8 : 4;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) <= 2 ? frill[5] : starR[4];
        plot(gx + k, gy, c); plot(gx, gy + k, c);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cheerfan_hi;
}
]);
