window.pixelBatch("2801-hi",[
function(){
const varsityjacket_hi = (() => {
  // スタジャン　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.34) {
    const n = ramp.length - 1;
    const i = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[i];
  }
  const mk = (a) => a.map(hex);

  const navy = mk(["#10152e","#18234a","#22356d","#304994","#4362b8","#5c7ed4","#81a2ea","#afc8f7"]);
  const white = mk(["#7184a8","#93a6c9","#b7c7e2","#d3def0","#e7eef9","#f4f7fc","#ffffff"]);
  const red = mk(["#4f0c1d","#7a1329","#a81b35","#d1293f","#ea4652","#f87074","#ffa2a2"]);
  const gold = mk(["#592e0d","#945214","#cc7e1b","#f2b12d","#ffd75c","#fff0a8"]);
  const silver = mk(["#3c4663","#606f91","#8999bd","#b5c4de","#dce6f5","#ffffff"]);
  const outNavy = hex("#111328"), outNavyL = hex("#2f3e70");
  const outSlate = hex("#2b334f"), outSlateL = hex("#617096");
  const outRed = hex("#380a16"), outRedL = hex("#7a2232");
  const seamDark = hex("#0f142b");
  const sparkW = hex("#ffffff"), sparkC = hex("#fff5c8");

  const cx = 82;
  const bodyCol = new Uint32Array(size * size);
  const bodyOcc = new Uint8Array(size * size);
  // Separate sleeve layers so cuffs sway cleanly!
  const slvColL = new Uint32Array(size * size);
  const slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size);
  const slvOccR = new Uint8Array(size * size);

  function setBuf(col, occ, x, y, c, tag) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x;
    col[i] = c; occ[i] = tag;
  }

  // Build white leather raglan sleeves with ribbed striped cuffs
  function buildSleeve(side, col, occ) {
    for (let y = 34; y <= 122; y++) {
      const u = (y - 34) / 88;
      const topX = cx + side * 26;
      const baseCx = cx + side * (32 + Math.sin(u * Math.PI * 0.54) * 16.5);
      const centerX = u < 0.14 ? topX + (baseCx - topX) * (u / 0.14) : baseCx;
      const hw = 13.8 - u * 2.4 + Math.sin(u * Math.PI) * 2.0;
      const x0 = Math.floor(centerX - hw), x1 = Math.ceil(centerX + hw);
      for (let x = x0; x <= x1; x++) {
        const lx = (x - centerX) / hw;
        const grain = (hash2(x, y) - 0.5) * 0.04;
        if (y >= 108) {
          // Ribbed cuff with red-white stripes
          const cu = (y - 108) / 14;
          const rib = Math.sin((x - centerX) * 1.15);
          const isWhiteBand = (y >= 111 && y <= 113) || (y >= 116 && y <= 118);
          const base = 0.54 - lx * 0.24 - (side > 0 ? 0.10 : 0) + rib * 0.17 - cu * 0.06;
          if (y === 108) {
            setBuf(col, occ, x, y, side > 0 ? outRed : seamDark, 3);
          } else if (isWhiteBand) {
            setBuf(col, occ, x, y, pick(white, base + 0.12, x, y, 0.28), 2);
          } else {
            setBuf(col, occ, x, y, pick(red, base, x, y, 0.26), 3);
          }
        } else {
          // Supple white leather shading + smooth specular streak
          let lum = 0.68 - lx * 0.26 - (side > 0 ? 0.12 : 0) - u * 0.07 + grain;
          const z = Math.sqrt(Math.max(0, 1 - lx * lx));
          lum += (z - 0.5) * 0.18;
          // Crisp vertical-curved leather sheen on lit shoulder/arm
          const sheenDist = Math.abs(lx + (side < 0 ? 0.42 : 0.34));
          if (sheenDist < 0.22 && u > 0.08 && u < 0.78) {
            lum += (1 - sheenDist / 0.22) * 0.22;
          }
          // Natural elbow horizontal leather creases
          const e1 = Math.abs(y - 74 - lx * side * 3.2);
          const e2 = Math.abs(y - 80 + lx * side * 2.2);
          const e3 = Math.abs(y - 98 - lx * 1.8);
          if (e1 < 1.6 && Math.abs(lx - side * 0.1) < 0.65) lum -= 0.22 * (1 - e1 / 1.6);
          if (e2 < 1.4 && Math.abs(lx + side * 0.15) < 0.58) lum -= 0.18 * (1 - e2 / 1.4);
          if (e3 < 1.3 && Math.abs(lx) < 0.75) lum -= 0.16 * (1 - e3 / 1.3);
          if (y === 107) lum -= 0.24;
          setBuf(col, occ, x, y, pick(white, lum, x, y, 0.26), 2);
        }
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // 1. Ribbed U-neck collar
  for (let y = 22; y <= 43; y++) {
    const u = (y - 22) / 21;
    const hw = 18.5 + u * 10.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const innerHalf = Math.max(0, 14.2 - Math.pow(Math.max(0, (y - 25) / 16), 1.35) * 14.0);
      const topArch = 22 + (dx * dx) / 165;
      if (y < topArch) continue;
      if (y >= 26 && y <= 38 && adx < innerHalf) {
        // Dark inside collar back wall with woven lining shadow
        const nLum = 0.08 + (y - 26) * 0.012 + ((x + y) & 1) * 0.025;
        setBuf(bodyCol, bodyOcc, x, y, pick(navy, nLum, x, y, 0.22), 1);
        continue;
      }
      if (y < 43) {
        const rib = Math.sin(dx * 0.92 + (y - 22) * 0.05);
        const distRim = y - topArch;
        const isStripe = (distRim > 3.2 && distRim < 5.6) || (distRim > 7.8 && distRim < 10.0);
        const lum = 0.56 - dx * 0.008 + rib * 0.16;
        if (y === 42) setBuf(bodyCol, bodyOcc, x, y, seamDark, 1);
        else if (isStripe) setBuf(bodyCol, bodyOcc, x, y, pick(white, lum + 0.16, x, y, 0.24), 2);
        else setBuf(bodyCol, bodyOcc, x, y, pick(red, lum, x, y, 0.24), 3);
      }
    }
  }

  // 2. Navy wool melton torso + striped ribbed waist hem
  for (let y = 34; y <= 141; y++) {
    const u = (y - 34) / 107;
    let hw;
    if (y < 48) hw = 27.5 + (y - 34) * 0.55;
    else if (y > 124) hw = 34.0 - (y - 124) * 0.16;
    else hw = 35.2 - Math.sin(((y - 48) / 76) * Math.PI) * 1.1;
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const nx = dx / hw;
      // Preserve upper neck opening
      if (y < 38 && Math.abs(dx) < Math.max(0, 14.0 - Math.pow((y - 25) / 13, 1.3) * 14.0)) continue;
      if (y >= 125) {
        // Red-and-white striped ribbed bottom hem
        const rib = Math.sin(dx * 0.85);
        const isWhite = (y >= 129 && y <= 132) || (y >= 135 && y <= 137);
        const lum = 0.52 - nx * 0.24 + rib * 0.16 - ((y - 125) / 16) * 0.10;
        if (y === 125) setBuf(bodyCol, bodyOcc, x, y, outRed, 3);
        else if (isWhite) setBuf(bodyCol, bodyOcc, x, y, pick(white, lum + 0.18, x, y, 0.26), 2);
        else setBuf(bodyCol, bodyOcc, x, y, pick(red, lum, x, y, 0.24), 3);
        continue;
      }
      // Melton wool texture (soft felted directional noise)
      const wool = (hash2(x, y) - 0.5) * 0.08 + ((x + y) & 1) * 0.02;
      const fold = Math.sin(dx * 0.18 + y * 0.03) * 0.06 + Math.cos(nx * 4.5) * 0.05;
      let lum = 0.46 - nx * 0.22 - u * 0.06 + fold + wool;
      if (y < 58 && nx < 0.2) lum += (58 - y) * 0.005;
      // Raglan shoulder & side shadow seam
      if (y < 68 && Math.abs(dx) > hw - 3.0) lum -= 0.20;
      if (Math.abs(Math.abs(dx) - hw) < 1.8 && y < 108) {
        setBuf(bodyCol, bodyOcc, x, y, seamDark, 1);
        continue;
      }
      // Drape shadow lines near waist
      if (y > 68 && y < 123 && (Math.abs(dx - 20) < 1.6 || Math.abs(dx + 20) < 1.6)) {
        lum -= 0.14;
      }
      setBuf(bodyCol, bodyOcc, x, y, pick(navy, lum, x, y, 0.30), 1);

      // Slanted leather-piped slash welt pockets on waist
      for (const side of [-1, 1]) {
        const py = 92 + (108 - y) * 0.0;
        if (y >= 91 && y <= 113) {
          const pxCenter = cx + side * 25.5 - side * (y - 102) * 0.44;
          const dist = x - pxCenter;
          if (Math.abs(dist) < 2.2) {
            setBuf(bodyCol, bodyOcc, x, y, pick(white, 0.62 - side * 0.14 - Math.abs(dist) * 0.12, x, y, 0.22), 2);
          } else if (dist * side >= -4.2 && dist * side < -2.0) {
            setBuf(bodyCol, bodyOcc, x, y, navy[0], 1);
          } else if (Math.abs(dist) < 3.4) {
            setBuf(bodyCol, bodyOcc, x, y, navy[1], 1);
          }
        }
      }

      // Varsity diamond-star chenille emblem patch on viewer's right chest (NO text!)
      const ex = dx - 16.5, ey = y - 66;
      const manh = Math.abs(ex) + Math.abs(ey);
      if (manh <= 11.2 && Math.abs(ex) <= 9.2 && Math.abs(ey) <= 9.2) {
        if (manh > 9.0) {
          setBuf(bodyCol, bodyOcc, x, y, pick(white, 0.72 - (ex + ey) * 0.025, x, y, 0.15), 2);
        } else if (manh > 6.6) {
          setBuf(bodyCol, bodyOcc, x, y, pick(red, 0.58 - (ex + ey) * 0.025, x, y, 0.22), 3);
        } else {
          // Plush fuzzy gold chenille inner diamond
          const tuft = (hash2(x, y) - 0.5) * 0.12;
          setBuf(bodyCol, bodyOcc, x, y, pick(gold, 0.66 - (ex + ey) * 0.03 + tuft, x, y, 0.24), 4);
        }
      }
      // Subtle top stitch framing the inner waist hem
      if (y === 124) setBuf(bodyCol, bodyOcc, x, y, navy[0], 1);
    }
  }

  // Center front wool placket seam & shadow ridge
  for (let y = 41; y <= 124; y++) {
    for (let dx = -3; dx <= 4; dx++) {
      const lum = dx === -1 || dx === 0 ? 0.54 : dx === 1 ? 0.44 : dx >= 2 ? 0.16 : 0.24;
      setBuf(bodyCol, bodyOcc, cx + dx, y, pick(navy, lum - (y - 41) * 0.001, cx + dx, y, 0.2), 1);
    }
  }

  // Base static snap buttons
  const btns = [50, 65, 80, 95, 110, 121];
  for (const by of btns) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        if (d > 2.4) setBuf(bodyCol, bodyOcc, cx + dx, by + dy, outNavy, 1);
        else {
          const lum = 0.64 - dx * 0.14 - dy * 0.14;
          setBuf(bodyCol, bodyOcc, cx + dx, by + dy, pick(silver, lum, cx + dx, by + dy, 0.18), 1);
        }
      }
    }
  }

  function outlineBuf(srcCol, srcOcc, doubleBot) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (srcOcc[i]) {
          out[i] = srcCol[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
          continue;
        }
        const n = srcOcc[i - 1] || srcOcc[i + 1] || srcOcc[i - size] || srcOcc[i + size];
        if (!n) continue;
        const lit = (srcOcc[i + 1] || srcOcc[i + size]) && !(srcOcc[i - 1] && srcOcc[i - size]);
        const c = n === 3 ? (lit ? outRedL : outRed) : n === 2 ? (lit ? outSlateL : outSlate) : (lit ? outNavyL : outNavy);
        out[i] = c;
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (doubleBot) {
      for (let y = 118; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && srcOcc[i - size] && !srcOcc[i + size]) {
            const n = srcOcc[i - size];
            out[i] = n === 3 ? outRed : n === 2 ? outSlate : outNavy;
          }
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = outlineBuf(slvColL, slvOccL, false);
  const spR = outlineBuf(slvColR, slvOccR, false);
  const spB = outlineBuf(bodyCol, bodyOcc, true);

  function blitWave(src, swayAmt, side) {
    for (let y = src.y0; y <= src.y1; y++) {
      const u = clamp((y - 34) / 88, 0, 1);
      const dx = Math.round(swayAmt * Math.pow(u, 1.45) * (side > 0 ? 1.0 : 0.85));
      const sr = y * size;
      for (let x = src.x0; x <= src.x1; x++) {
        const c = src.col[sr + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[sr + tx] = c;
      }
    }
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? sparkW : sparkC;
      plot(px + i, py, c); plot(px, py + i, c);
    }
    if (r >= 3) {
      plot(px - 1, py - 1, sparkW); plot(px + 1, py - 1, sparkW);
      plot(px - 1, py + 1, sparkW); plot(px + 1, py + 1, sparkW);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sway = Math.sin((t / N) * Math.PI * 2) * 3.8;

    blitWave(spL, sway, -1);
    blitWave(spR, sway, 1);

    for (let y = spB.y0; y <= spB.y1; y++) {
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        const c = spB.col[sr + x];
        if (c) data[sr + x] = c;
      }
    }

    // Sequential snap button glint wave
    const shineIdx = ((t / N) * 10) % 10;
    for (let i = 0; i < btns.length; i++) {
      const d = Math.abs(shineIdx - i);
      if (d < 1.05) {
        const by = btns[i];
        const r = Math.round((1 - d / 1.05) * 5.2);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 2.3) plot(cx + dx, by + dy, dy + dx < 0 ? sparkW : silver[4]);
          }
        }
        if (r >= 2) shine(cx - 1, by - 1, r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return varsityjacket_hi;
},
function(){
const trenchcoat_hi = (() => {
  // トレンチコート　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.32) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const beige = mk(["#4f3422","#734f32","#996e46","#bd8e5e","#d6ab78","#e8c493","#f4dcb2","#fff0d1"]);
  const horn = mk(["#281410","#47261a","#6e3f28","#965e3a","#bd8354","#e0b480"]);
  const gold = mk(["#5e3410","#965a1a","#cc8a2a","#f0b844","#ffdc7d","#fff7c9"]);
  const outD = hex("#261614"), outM = hex("#4d2f22"), outL = hex("#7a4f34");

  const cx = 78;
  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const skirtOcc = new Uint8Array(size * size);
  const skirtCol = new Uint32Array(size * size);
  const tailOcc = new Uint8Array(size * size);
  const tailCol = new Uint32Array(size * size);

  function setP(cBuf, oBuf, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x;
    cBuf[i] = c; oBuf[i] = tag;
  }

  // Lower flared trench skirt (separately sheared rightward!)
  for (let y = 72; y <= 146; y++) {
    const su = (y - 72) / 74;
    const hw = 24.5 + Math.pow(su, 1.15) * 23.0;
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const waveHem = Math.sin(nx * 5.2 - 0.3) * 2.2 * Math.pow(su, 1.2);
      if (y > 144 + waveHem) continue;
      // Gabardine fine diagonal twill weave
      const twill = (((x + y) % 3) === 0 ? 0.04 : -0.015) + (hash2(x, y) - 0.5) * 0.035;
      const fold = Math.sin(nx * 9.6 - 0.25) * 0.16 + Math.cos(nx * 5.0 + 0.5) * 0.08;
      let lum = 0.56 - nx * 0.22 + fold * (0.45 + 0.55 * su) - su * 0.08 + twill;
      // Under-belt cast shadow
      if (y < 82) lum -= (82 - y) * 0.038;
      // Center double-breasted overlap front seam + stitch
      if (Math.abs(dx - 3.6) < 1.2) { setP(skirtCol, skirtOcc, x, y, outM, 1); continue; }
      if (dx > 1.2 && dx < 3.0) lum += 0.12;
      if (dx > 4.4 && dx < 7.8) lum -= 0.10;
      // Subtle topstitch along bottom hem
      if (Math.abs(y - (139 + waveHem)) < 0.9 && ((x % 4) < 2)) lum -= 0.18;
      if (y > 141 + waveHem) lum -= 0.12;
      // Hip side welt pockets with slanted flaps
      if (y >= 88 && y <= 104) {
        const pL = Math.abs((dx + 21) - (y - 96) * 0.35);
        const pR = Math.abs((dx - 22) + (y - 96) * 0.35);
        if (pL < 1.3 || pR < 1.3) lum -= 0.28;
        else if (pL < 2.6 || pR < 2.6) lum += 0.10;
      }
      setP(skirtCol, skirtOcc, x, y, pick(beige, lum, x, y), 1);
    }
  }
  // Bottom horn buttons on skirt overlap
  for (const bx of [cx - 7, cx + 10]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        setP(skirtCol, skirtOcc, bx + dx, 90 + dy, d > 2.4 ? outD : pick(horn, 0.56 - dx * 0.14 - dy * 0.16, bx + dx, 90 + dy, 0.18), 1);
      }
    }
  }

  // Sleeves with belted cuff straps & buckles
  for (const side of [-1, 1]) {
    for (let y = 26; y <= 108; y++) {
      const u = (y - 26) / 82;
      const sx = cx + side * (26.5 + u * 21.5);
      const hw = 10.8 - u * 1.4 + Math.sin(u * Math.PI) * 1.2;
      for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
        const lx = (x - sx) / hw;
        const twill = (((x + y) % 3) === 0 ? 0.035 : -0.015);
        const crease = Math.sin(y * 0.28 + lx * 1.5) * 0.05;
        let lum = 0.56 - lx * 0.26 - (side > 0 ? 0.10 : 0) + crease + twill;
        if (y >= 92 && y <= 98) {
          // Belted cuff strap
          if (y === 92 || y === 98) setP(col, occ, x, y, outM, 1);
          else {
            setP(col, occ, x, y, pick(beige, 0.62 - lx * 0.26 - (side > 0 ? 0.08 : 0), x, y, 0.24), 1);
          }
          // Small gold buckle on strap center
          if (Math.abs(lx) < 0.26 && y >= 93 && y <= 97) {
            const isRim = y === 93 || y === 97 || Math.abs(lx) > 0.17;
            setP(col, occ, x, y, isRim ? gold[3] : horn[1], 1);
          }
          continue;
        }
        if (y > 98) lum -= 0.08;
        setP(col, occ, x, y, pick(beige, lum, x, y), 1);
      }
    }
  }

  // Inside dark neck cavity
  for (let y = 16; y <= 34; y++) {
    for (let x = cx - 16; x <= cx + 16; x++) {
      const hw = 13.5 + (y - 16) * 0.45;
      if (Math.abs(x - cx) <= hw) {
        setP(col, occ, x, y, pick(beige, 0.12 + (y - 16) * 0.01, x, y, 0.2), 1);
      }
    }
  }

  // Upper bodice (waist cinches into belt at y=72)
  for (let y = 24; y <= 75; y++) {
    let hw;
    if (y < 58) hw = 24.5 + (y - 24) * 0.16;
    else hw = 29.8 - (y - 58) * 0.36;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const twill = (((x + y) % 3) === 0 ? 0.035 : -0.015) + (hash2(x, y) - 0.5) * 0.03;
      let lum = 0.58 - nx * 0.24 + twill;
      if (y > 64) lum -= (y - 64) * 0.018;
      // Armhole seam
      if (Math.abs(dx) > hw - 1.8 && y > 32 && y < 62) lum -= 0.22;
      // Double-breasted center seam
      if (y > 50 && Math.abs(dx - 4.8) < 1.0) { setP(col, occ, x, y, outM, 1); continue; }
      setP(col, occ, x, y, pick(beige, lum, x, y), 1);
      // Right chest gun/storm flap
      if (y >= 34 && y <= 52 && dx >= 4 && dx <= 25) {
        if (y === 52 || y === 51) setP(col, occ, x, y, pick(beige, 0.26, x, y, 0.2), 1);
        else if (y === 49 && ((x % 4) < 2)) setP(col, occ, x, y, outM, 1);
        else setP(col, occ, x, y, pick(beige, 0.62 - nx * 0.20 + twill, x, y), 1);
      }
    }
  }

  // Shoulder epaulettes with horn button
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 18; i++) {
      const ex = cx + side * (16 + i);
      const ey = Math.round(24 + i * 0.34);
      for (let t = 0; t <= 4; t++) {
        setP(col, occ, ex, ey + t, t === 0 ? beige[6] : t === 4 ? outM : pick(beige, (side < 0 ? 0.66 : 0.52) - t * 0.08, ex, ey + t), 1);
      }
    }
    const bx = cx + side * 19, by = 27;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.2) setP(col, occ, bx + dx, by + dy, horn[dy + dx < 0 ? 4 : 1], 1);
    }
  }

  // Classic wide notched lapels
  for (let y = 21; y <= 56; y++) {
    const k = (y - 21) / 35;
    const span = 5 + k * 14;
    // Viewer's left lapel (on top)
    const lx0 = Math.floor(cx - span - 4);
    const lx1 = Math.ceil(cx - k * 2 + 2);
    for (let x = lx0; x <= lx1; x++) {
      const notch = y >= 33 && y <= 37 && x < lx0 + 4;
      if (notch) continue;
      const isEdge = x === lx0 || x === lx1 || y === 56;
      setP(col, occ, x, y, isEdge ? outM : pick(beige, 0.72 - (x - lx0) / Math.max(1, lx1 - lx0) * 0.16, x, y, 0.24), 1);
    }
    // Viewer's right lapel
    const rx0 = Math.floor(cx + 2);
    const rx1 = Math.ceil(cx + span + 5);
    for (let x = rx0; x <= rx1; x++) {
      const notch = y >= 33 && y <= 37 && x > rx1 - 4;
      if (notch) continue;
      const isEdge = x === rx0 || x === rx1 || y === 56;
      setP(col, occ, x, y, isEdge ? outM : pick(beige, 0.56 - (x - rx0) / Math.max(1, rx1 - rx0) * 0.22, x, y, 0.24), 1);
    }
  }

  // Upper double-breasted horn buttons (2x2)
  for (const by of [53, 64]) {
    for (const bx of [cx - 7, cx + 10]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.3) continue;
          const lum = 0.62 - dx * 0.14 - dy * 0.16 + ((dx === 0 && dy === 0) ? -0.2 : 0);
          setP(col, occ, bx + dx, by + dy, d > 2.5 ? outD : pick(horn, lum, bx + dx, by + dy, 0.16), 1);
        }
      }
    }
  }

  // Tied waist belt band + brass/horn buckle
  for (let y = 70; y <= 79; y++) {
    for (let x = cx - 28; x <= cx + 28; x++) {
      const nx = (x - cx) / 28;
      if (y === 70 || y === 79) { setP(col, occ, x, y, outM, 1); continue; }
      const lum = (y === 71 || y === 72 ? 0.72 : y >= 77 ? 0.34 : 0.54) - nx * 0.22;
      setP(col, occ, x, y, pick(beige, lum, x, y, 0.24), 1);
    }
  }
  // Ornate rectangular gold-tan buckle knot
  for (let y = 68; y <= 81; y++) {
    for (let x = cx - 8; x <= cx + 8; x++) {
      const edge = x <= cx - 6 || x >= cx + 6 || y <= 70 || y >= 79;
      if (edge) setP(col, occ, x, y, pick(gold, 0.66 - (x - cx) * 0.035 - (y - 74) * 0.04, x, y, 0.18), 1);
      else setP(col, occ, x, y, pick(beige, 0.25 + (cx + 6 - x) * 0.02, x, y, 0.18), 1);
    }
  }
  setP(col, occ, cx - 5, 71, gold[5], 1);
  setP(col, occ, cx - 6, 71, gold[5], 1);

  // Two dangling waist belt tails (separate layer for lag sway!)
  for (let j = 0; j < 44; j++) {
    const u = j / 43;
    const t1 = cx - 2 + Math.pow(u, 1.3) * 6;
    const t2 = cx + 6 + Math.pow(u, 1.2) * 12;
    const y = 78 + j;
    for (let w = -3; w <= 4; w++) {
      const isEdge = w === -3 || w === 4 || j === 43;
      setP(tailCol, tailOcc, Math.round(t1 + w), y, isEdge ? outM : pick(beige, 0.66 - (w + 3) * 0.06 - u * 0.08, Math.round(t1 + w), y, 0.22), 1);
    }
    if (j < 36) {
      for (let w = -3; w <= 4; w++) {
        const isEdge = w === -3 || w === 4 || j === 35;
        setP(tailCol, tailOcc, Math.round(t2 + w), y, isEdge ? outM : pick(beige, 0.50 - (w + 3) * 0.06 - u * 0.10, Math.round(t2 + w), y, 0.22), 1);
      }
    }
  }

  function makeOutlined(cBuf, oBuf, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oBuf[i]) {
          out[i] = cBuf[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
          continue;
        }
        if (oBuf[i - 1] || oBuf[i + 1] || oBuf[i - size] || oBuf[i + size]) {
          const lit = (oBuf[i + 1] || oBuf[i + size]) && !(oBuf[i - 1] && oBuf[i - size]);
          out[i] = lit ? outL : (y > 95 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 128; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oBuf[i - size] && !oBuf[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spSkirt = makeOutlined(skirtCol, skirtOcc, true);
  const spBody = makeOutlined(col, occ, false);
  const spTail = makeOutlined(tailCol, tailOcc, false);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = (Math.sin(ph) * 0.5 + 0.5) * 9.5;
    const swayTail = (Math.sin(ph - 0.55) * 0.5 + 0.5) * 11.5;

    // Blit flared skirt billowing rightward
    for (let y = spSkirt.y0; y <= spSkirt.y1; y++) {
      const su = clamp((y - 72) / 74, 0, 1);
      const dx = Math.round(sway * Math.pow(su, 1.4));
      const sr = y * size;
      for (let x = spSkirt.x0; x <= spSkirt.x1; x++) {
        const c = spSkirt.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }
    // Blit static upper bodice & subtly swaying cuffs
    for (let y = spBody.y0; y <= spBody.y1; y++) {
      const su = y > 60 ? clamp((y - 60) / 48, 0, 1) : 0;
      const sleeveDx = Math.round(sway * 0.25 * su * su);
      const sr = y * size;
      for (let x = spBody.x0; x <= spBody.x1; x++) {
        const c = spBody.col[sr + x];
        if (!c) continue;
        const isSleeve = Math.abs(x - cx) > 31;
        data[sr + x + (isSleeve ? sleeveDx : 0)] = c;
      }
    }
    // Blit dangling belt tails
    for (let y = spTail.y0; y <= spTail.y1; y++) {
      const u = clamp((y - 78) / 44, 0, 1);
      const dx = Math.round(swayTail * Math.pow(u, 1.25));
      const sr = y * size;
      for (let x = spTail.x0; x <= spTail.x1; x++) {
        const c = spTail.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return trenchcoat_hi;
},
function(){
const downjacket_hi = (() => {
  // ダウンジャケット　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const orange = mk(["#5c1b0a","#8c2a10","#bd4214","#e0601c","#f5822a","#ffa647","#ffc975","#ffe5ad","#fff8db"]);
  const zipDark = mk(["#1e1e2b","#323447","#4f536e","#787f9e"]);
  const metal = mk(["#505870","#8b96b3","#c4cde0","#f5f8ff"]);
  const outD = hex("#2e1214"), outM = hex("#592018"), outL = hex("#8a341c");

  const cx = 82;
  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const slvOcc = new Uint8Array(size * size);
  const slvCol = new Uint32Array(size * size);
  // Precompute breathing puff factor per row so animation is blazingly fast (<0.2ms/frame)!
  const puffMask = new Float32Array(size);

  function setP(cBuf, oBuf, x, y, c, tag = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    cBuf[i] = c; oBuf[i] = tag;
  }

  // Record baffle puffiness along y for breathing expansion
  for (let y = 26; y <= 137; y++) {
    if (y >= 38 && y <= 132) {
      const bf = ((y - 38) / 94) * 5;
      puffMask[y] = Math.sin((bf - Math.floor(bf)) * Math.PI);
    } else if (y < 38) {
      puffMask[y] = Math.sin(((y - 24) / 22) * Math.PI) * 0.65;
    }
  }

  // 1. Puffy stand-up quilted collar
  for (let y = 22; y <= 46; y++) {
    const v = Math.sin(((y - 22) / 24) * Math.PI);
    const hw = 25.5 + v * 3.8;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      if (y <= 32 && Math.abs(dx) < 16.5) {
        // Inner dark plush collar cavity
        const iLum = 0.08 + ((y - 22) / 10) * 0.14;
        setP(col, occ, x, y, pick(orange, iLum, x, y, 0.22), 1);
        continue;
      }
      const rip = ((x % 4 === 0 || y % 4 === 0) ? -0.025 : 0.015);
      let lum = 0.30 + v * 0.50 - nx * 0.22 + rip;
      if (y > 41) lum -= (y - 41) * 0.05;
      if (nx < -0.15 && v > 0.72) lum += 0.16;
      setP(col, occ, x, y, pick(orange, lum, x, y, 0.26), 1);
    }
  }

  // 2. Plump quilted sleeves (5 puffy baffles each)
  for (const side of [-1, 1]) {
    for (let y = 38; y <= 122; y++) {
      const u = (y - 38) / 84;
      const bPos = u * 5;
      const bFrac = bPos - Math.floor(bPos);
      const bump = Math.sin(bFrac * Math.PI);
      const isSeam = bFrac < 0.085 || bFrac > 0.915;
      const armCx = cx + side * (32.5 + u * 13.5);
      const hw = (12.6 - u * 1.8) + bump * 3.2;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const rip = ((x % 4 === 0 || y % 4 === 0) ? -0.025 : 0.012);
        let lum = 0.24 + bump * 0.58 - lx * 0.26 - (side > 0 ? 0.10 : 0) + rip;
        if (y >= 114) {
          // Elastic gathered cuff
          const gather = Math.sin(x * 1.3) * 0.10;
          lum = 0.26 - lx * 0.18 + gather;
        } else if (isSeam && y > 40) {
          lum = 0.07;
        } else if (lx < 0.18 && bFrac > 0.20 && bFrac < 0.44 && bump > 0.65) {
          lum += 0.18;
        }
        setP(slvCol, slvOcc, x, y, pick(orange, lum, x, y, 0.24), 1);
      }
    }
  }

  // 3. Short boxy horizontal quilted torso (5 plush tubes)
  for (let y = 38; y <= 137; y++) {
    const u = (y - 38) / 99;
    const bPos = u * 5;
    const bFrac = bPos - Math.floor(bPos);
    const bump = Math.sin(bFrac * Math.PI);
    const isSeam = bFrac < 0.075 || bFrac > 0.925;
    const baseW = y < 52 ? 31.0 + (y - 38) * 0.35 : (y > 126 ? 35.2 - (y - 126) * 0.22 : 36.2);
    const hw = baseW + bump * 3.1;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const rip = ((x % 4 === 0 || y % 4 === 0) ? -0.024 : 0.012);
      // Cylindrical baffle shading with glossy nylon top band
      const tubeProfile = Math.sin(bFrac * Math.PI * 0.92 + 0.12);
      let lum = 0.20 + tubeProfile * 0.56 - nx * 0.22 + rip;
      if (y >= 132) {
        // Elastic hem band
        lum = 0.24 - nx * 0.18 + Math.sin(dx * 1.1) * 0.08;
      } else if (isSeam && y > 41 && y < 131) {
        lum = Math.abs(nx) > 0.72 ? 0.02 : 0.08;
      } else {
        // Glossy specular strip along upper-front curve of every baffle
        if (bFrac > 0.20 && bFrac < 0.39 && nx < 0.38) {
          lum += (1 - Math.abs(bFrac - 0.29) / 0.10) * (nx < 0 ? 0.28 : 0.18);
        }
        // Dark seam shadow just beneath every seam line
        if (bFrac >= 0.075 && bFrac < 0.14) lum -= 0.16;
        // Side raglan divide shadow
        if (Math.abs(Math.abs(dx) - (baseW - 1.2)) < 1.2 && y > 48 && y < 120) lum -= 0.22;
        // Recessed vertical pocket slits on lower baffles
        if (y >= 94 && y <= 118 && Math.abs(Math.abs(dx) - 25.5) < 1.8) {
          lum = Math.abs(dx) > 25.5 ? 0.06 : 0.18;
        }
      }
      setP(col, occ, x, y, pick(orange, lum, x, y, 0.24), 1);
    }
  }

  // 4. Center matte-charcoal waterproof zipper
  for (let y = 40; y <= 136; y++) {
    setP(col, occ, cx - 2, y, outD, 1);
    setP(col, occ, cx - 1, y, zipDark[(y & 1) ? 2 : 1], 1);
    setP(col, occ, cx, y, zipDark[(y & 1) ? 1 : 2], 1);
    setP(col, occ, cx + 1, y, zipDark[0], 1);
  }

  function makeOutlined(cBuf, oBuf, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oBuf[i]) {
          out[i] = cBuf[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
          continue;
        }
        if (oBuf[i - 1] || oBuf[i + 1] || oBuf[i - size] || oBuf[i + size]) {
          const lit = (oBuf[i + 1] || oBuf[i + size]) && !(oBuf[i - 1] && oBuf[i - size]);
          out[i] = lit ? outL : (y > 95 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 126; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oBuf[i - size] && !oBuf[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spSlv = makeOutlined(slvCol, slvOcc, false);
  const spBody = makeOutlined(col, occ, true);

  // Horizontal breathing stretch blit per scanline (nearest-neighbor inverse mapping, zero gaps!)
  function blitExpand(src, scaleAmt, extraShift) {
    for (let y = src.y0; y <= src.y1; y++) {
      const puff = puffMask[y];
      const sc = 1.0 + puff * scaleAmt;
      if (sc === 1.0 && !extraShift) {
        const sr = y * size;
        for (let x = src.x0; x <= src.x1; x++) {
          const c = src.col[sr + x]; if (c) data[sr + x] = c;
        }
        continue;
      }
      const sr = y * size;
      const dStart = Math.max(2, Math.floor(cx + (src.x0 - cx) * sc) - 2);
      const dEnd = Math.min(size - 3, Math.ceil(cx + (src.x1 - cx) * sc) + 2);
      for (let x = dStart; x <= dEnd; x++) {
        const sx = Math.round(cx + (x - cx) / sc);
        if (sx < src.x0 || sx > src.x1) continue;
        const c = src.col[sr + sx];
        if (!c) continue;
        const ty = y + extraShift;
        if (ty >= 2 && ty < size - 2) data[ty * size + x] = c;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const breath = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    const bob = -Math.round(breath * 1.4);

    blitExpand(spSlv, 0.045 * breath, bob);
    blitExpand(spBody, 0.068 * breath, bob);

    // Metallic zipper pull tab bouncing slightly + shimmer when inflated
    const py = 46 + bob + Math.round(breath * 1.0);
    for (let dy = 0; dy < 7; dy++) {
      for (let dx = -2; dx <= 1; dx++) {
        const edge = dy === 0 || dy === 6 || dx === -2 || dx === 1;
        data[(py + dy) * size + (cx + dx)] = edge ? outD : (dy < 3 && dx <= 0 ? (breath > 0.6 ? metal[3] : metal[2]) : metal[1]);
      }
    }
    if (breath > 0.55) {
      data[(py + 1) * size + (cx - 1)] = metal[3];
      data[(py + 2) * size + (cx - 1)] = metal[3];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return downjacket_hi;
},
function(){
const yukata_hi = (() => {
  // 浴衣　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const indigo = mk(["#0f1530","#17234d","#203470","#2d4996","#3e62b8","#5981d4","#82a8eb"]);
  const petal = mk(["#8fa8d4","#b8cbe8","#dbe6f7","#eef4fc","#ffffff"]);
  const yellow = mk(["#b88218","#ebb62d","#ffe066","#fff6bd"]);
  const leaf = mk(["#1f5946","#318262","#4eb082","#84d6a8"]);
  const red = mk(["#520b1f","#82132e","#b51d3a","#dc3148","#f55862","#ff8e8e"]);
  const gold = mk(["#a36a14","#de9c26","#ffcf54","#fff0a8"]);
  const outInd = hex("#101228"), outIndL = hex("#2e3e73");
  const outRed = hex("#380818"), outRedL = hex("#7d1f36");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const tailCol = new Uint32Array(size * size), tailOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = tag;
  }

  function stampMorningGlory(cB, oB, fx, fy, r, leafSide) {
    // Heart-shaped teal leaves peeking behind
    if (leafSide !== 0) {
      for (let dy = -4; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx * 0.9, dy * 1.15);
          if (d < r * 0.56) {
            const lx = Math.round(fx + leafSide * (r * 0.95) + dx);
            const ly = Math.round(fy + 2 + dy);
            setP(cB, oB, lx, ly, pick(leaf, 0.58 - (dx + dy) * 0.08, lx, ly, 0.2), 1);
          }
        }
      }
      // Subtle small curling vine
      for (let k = 0; k < 7; k++) {
        setP(cB, oB, Math.round(fx + leafSide * (r + 1 + k * 0.8)), Math.round(fy + 4 + Math.sin(k * 0.9) * 2.2), leaf[2], 1);
      }
    }
    // Delicate 5-lobed trumpet morning glory flower
    const R = Math.ceil(r + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const lobe = 0.82 + 0.22 * Math.cos(ang * 5);
        if (d > r * lobe) continue;
        const px = Math.round(fx + dx), py = Math.round(fy + dy);
        if (d < r * 0.24) {
          setP(cB, oB, px, py, pick(yellow, 0.82 - d / r, px, py, 0.16), 1);
        } else if (d < r * 0.52) {
          const ray = Math.abs(Math.sin(ang * 2.5));
          setP(cB, oB, px, py, pick(petal, 0.20 + ray * 0.24 + d / r * 0.28, px, py, 0.2), 1);
        } else {
          const star = Math.pow(Math.abs(Math.cos(ang * 2.5)), 3);
          const lum = 0.72 + star * 0.25 - (dx + dy) / (r * 3.5);
          setP(cB, oB, px, py, pick(petal, lum, px, py, 0.22), 1);
        }
      }
    }
  }

  // Long rectangular kimono sleeves (tamoto)
  function buildSleeve(side, cB, oB) {
    for (let y = 24; y <= 92; y++) {
      const u = (y - 24) / 68;
      const xStart = cx + side * 24;
      const xEnd = cx + side * 61;
      const x0 = Math.min(xStart, xEnd), x1 = Math.max(xStart, xEnd);
      for (let x = x0; x <= x1; x++) {
        const edgeDist = side > 0 ? x1 - x : x - x0;
        const innerDist = Math.abs(x - xStart);
        // Rounded lower outer corner of kimono sleeve
        if (y >= 78 && edgeDist < 14) {
          const rc = Math.hypot(14 - edgeDist, y - 78);
          if (rc > 14.2) continue;
        }
        const slub = (hash2(x, y * 2) - 0.5) * 0.045 + ((y & 1) * 0.015);
        const fold = Math.sin(innerDist * 0.18 + u * 2.2) * 0.08;
        let lum = 0.44 - (side > 0 ? 0.14 : 0) - innerDist * 0.002 + fold + slub;
        if (innerDist < 4) lum -= 0.18;
        if (y > 76) lum -= (y - 76) * 0.012;
        if (y < 32 && side < 0) lum += 0.10;
        // Subtle wrist cuff edge opening dark trim
        if (y >= 26 && y <= 52 && edgeDist < 2.2) lum -= 0.22;
        setP(cB, oB, x, y, pick(indigo, lum, x, y), 1);
      }
    }
    stampMorningGlory(cB, oB, cx + side * 43, 48, 8.2, side);
    stampMorningGlory(cB, oB, cx + side * 46, 72, 6.2, -side);
    // Tiny scattered white buds/dots
    for (const [bx, by] of [[33, 35], [53, 60], [34, 80]]) {
      setP(cB, oB, cx + side * bx, by, petal[4], 1);
      setP(cB, oB, cx + side * bx + 1, by, petal[3], 1);
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Back neck inner cavity
  for (let y = 16; y <= 34; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      setP(bodyCol, bodyOcc, x, y, indigo[0], 1);
    }
  }

  // Long straight yukata torso & skirt
  for (let y = 19; y <= 148; y++) {
    const u = Math.max(0, (y - 72) / 76);
    const hw = y < 72 ? 25.5 : 25.5 + u * 5.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const slub = (hash2(x, y * 2) - 0.5) * 0.045 + ((y & 1) * 0.015);
      const fold = Math.sin(dx * 0.16 + u * 1.4) * 0.07;
      let lum = 0.45 - nx * 0.22 - u * 0.07 + fold + slub;
      if (y > 142) lum -= 0.10;
      if (Math.abs(Math.abs(dx) - hw) < 1.8 && y < 86) lum -= 0.22;
      // Right-over-left skirt wrap overlap line (viewer's left panel on top!)
      if (y >= 78) {
        const lineX = 5.5 + u * 4.5;
        if (Math.abs(dx - lineX) < 1.1) { setP(bodyCol, bodyOcc, x, y, outInd, 1); continue; }
        if (dx > lineX && dx < lineX + 3.2) lum -= 0.14;
        if (dx < lineX && dx > lineX - 2.6) lum += 0.08;
      }
      setP(bodyCol, bodyOcc, x, y, pick(indigo, lum, x, y), 1);
    }
  }

  // Morning glory pattern across lower skirt
  stampMorningGlory(bodyCol, bodyOcc, cx - 11, 102, 7.6, -1);
  stampMorningGlory(bodyCol, bodyOcc, cx + 12, 114, 7.2, 1);
  stampMorningGlory(bodyCol, bodyOcc, cx - 9, 128, 7.4, 1);
  stampMorningGlory(bodyCol, bodyOcc, cx + 13, 136, 5.6, -1);
  for (const [dx, dy] of [[-18, 118], [3, 97], [1, 120], [18, 96], [-17, 139], [2, 139]]) {
    setP(bodyCol, bodyOcc, cx + dx, dy, petal[4], 1);
    setP(bodyCol, bodyOcc, cx + dx + 1, dy, petal[2], 1);
    setP(bodyCol, bodyOcc, cx + dx, dy + 1, petal[3], 1);
  }

  // Proper traditional Japanese Y-collar (右前: viewer's left goes ON TOP!)
  for (let y = 17; y <= 62; y++) {
    const k = (y - 17) / 45;
    // Viewer's right collar (under)
    if (y <= 49) {
      const rx = cx + 14 - k * 21.5;
      for (let w = -3; w <= 3; w++) {
        const isRim = w === -3 || w === 3;
        setP(bodyCol, bodyOcc, Math.round(rx + w), y, isRim ? outInd : pick(indigo, 0.50 - w * 0.05, Math.round(rx + w), y, 0.2), 1);
      }
    }
    // Viewer's left collar (ON TOP crossing to right)
    const lx = cx - 14 + k * 22.5;
    for (let w = -4; w <= 4; w++) {
      const isRim = w === -4 || w === 4;
      setP(bodyCol, bodyOcc, Math.round(lx + w), y, isRim ? outInd : pick(indigo, 0.62 - w * 0.06, Math.round(lx + w), y, 0.2), 1);
    }
  }

  // Crimson-red obi sash with woven crepe grain & thin gold obijime cord
  for (let y = 58; y <= 79; y++) {
    for (let x = cx - 27; x <= cx + 27; x++) {
      const dx = x - cx;
      const nx = dx / 27;
      if (y === 58 || y === 79) { setP(bodyCol, bodyOcc, x, y, outRed, 2); continue; }
      const crepe = (Math.sin(y * 1.4) * 0.05) + (hash2(x, y) - 0.5) * 0.04;
      if (y >= 67 && y <= 69) {
        // Golden obijime cord
        const cordLum = (y === 67 ? 0.78 : y === 69 ? 0.30 : 0.62) - nx * 0.16;
        setP(bodyCol, bodyOcc, x, y, pick(gold, cordLum, x, y, 0.18), 2);
      } else {
        const lum = 0.58 - nx * 0.24 - Math.abs((y - 68) / 11) * 0.14 + crepe;
        setP(bodyCol, bodyOcc, x, y, pick(red, lum, x, y, 0.22), 2);
      }
    }
  }

  // Separate swaying red obi tails + knot bow
  for (let j = 0; j < 34; j++) {
    const u = j / 33;
    const lx = cx - 5.5 - u * 7.5;
    const rx = cx + 4.8 + u * 8.0;
    const y = 73 + j;
    for (let w = -4; w <= 4; w++) {
      const edge = Math.abs(w) === 4 || j === 33;
      setP(tailCol, tailOcc, Math.round(lx + w), y, edge ? outRed : pick(red, 0.68 - (w + 4) * 0.06 - u * 0.08, Math.round(lx + w), y, 0.22), 2);
      setP(tailCol, tailOcc, Math.round(rx + w), y, edge ? outRed : pick(red, 0.54 - (w + 4) * 0.06 - u * 0.10, Math.round(rx + w), y, 0.22), 2);
    }
  }
  // Center bow knot lobes
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      const lobe = Math.abs(dx) > 2 ? Math.hypot((Math.abs(dx) - 6) / 5.2, dy / 5.0) : Math.hypot(dx / 4.2, dy / 4.2);
      if (lobe > 1.0) continue;
      if (lobe > 0.85) setP(tailCol, tailOcc, cx + dx, 69 + dy, outRed, 2);
      else if (Math.abs(dx) <= 2 && Math.abs(dy) <= 3) setP(tailCol, tailOcc, cx + dx, 69 + dy, pick(gold, 0.72 - dy * 0.06 - dx * 0.04, cx + dx, 69 + dy, 0.18), 2);
      else setP(tailCol, tailOcc, cx + dx, 69 + dy, pick(red, 0.66 - dx * 0.025 - dy * 0.05, cx + dx, 69 + dy, 0.22), 2);
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          continue;
        }
        const n = oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size];
        if (!n) continue;
        const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
        out[i] = n === 2 ? (lit ? outRedL : outRed) : (lit ? outIndL : outInd);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (dbl) {
      for (let y = 136; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outInd;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL, false);
  const spR = makeOutlined(slvColR, slvOccR, false);
  const spB = makeOutlined(bodyCol, bodyOcc, true);
  const spT = makeOutlined(tailCol, tailOcc, false);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.8;
    const tailSway = Math.sin(ph - 0.65) * 5.2;

    // Sleeves
    for (const [sp, mult] of [[spL, 0.85], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 24) / 68, 0, 1);
        const dx = Math.round(sway * mult * Math.pow(u, 1.35));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) {
          const c = sp.col[sr + x];
          if (c) data[sr + x + dx] = c;
        }
      }
    }
    // Body & skirt gentle sway
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 72) / 76, 0, 1);
      const dx = Math.round(sway * 0.45 * Math.pow(u, 1.4));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        const c = spB.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }
    // Obi knot & swaying red tails
    for (let y = spT.y0; y <= spT.y1; y++) {
      const u = clamp((y - 72) / 34, 0, 1);
      const dx = Math.round(tailSway * Math.pow(u, 1.3));
      const sr = y * size;
      for (let x = spT.x0; x <= spT.x1; x++) {
        const c = spT.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yukata_hi;
},
function(){
const furisode_hi = (() => {
  // 振袖　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.26) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const crimson = mk(["#42091b","#6e0f27","#9e1735","#c92241","#e63850","#f7606c","#ff969c"]);
  const gold = mk(["#5e340e","#995b14","#cc8b1d","#f0b833","#ffdc66","#fff2a6","#fffde3"]);
  const sakura = mk(["#bf587c","#eb89ab","#ffb8d2","#ffdfeb","#fff5f9"]);
  const ivory = mk(["#8c98b5","#bcc6db","#e6eaf2","#ffffff"]);
  const jade = mk(["#1f5c3a","#389159","#68bf7d","#a6e8ae"]);
  const outD = hex("#2e0a1a"), outL = hex("#7d2236");
  const sparkW = hex("#ffffff"), sparkY = hex("#fff5a8");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = tag;
  }

  function stampBlossom(cB, oB, fx, fy, r, isGold) {
    const rp = isGold ? gold : sakura;
    // Tiny jade leaves behind
    for (let k = -3; k <= 4; k++) {
      setP(cB, oB, Math.round(fx + r * 0.85 + k), Math.round(fy + r * 0.35 + Math.abs(k) * 0.25), jade[k > 0 ? 2 : 1], 1);
      setP(cB, oB, Math.round(fx + r * 0.85 + k), Math.round(fy + r * 0.35 + 1.5), jade[0], 1);
    }
    const R = Math.ceil(r + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const lobe = 0.78 + 0.26 * Math.cos(a * 5);
        if (d > r * lobe) continue;
        const px = Math.round(fx + dx), py = Math.round(fy + dy);
        if (d < r * 0.24) {
          setP(cB, oB, px, py, isGold ? crimson[3] : gold[4], 1);
        } else {
          const seam = Math.abs(Math.sin(a * 2.5));
          const lum = 0.45 + (d / r) * 0.35 - (dx + dy) / (r * 3.8) - (seam < 0.14 ? 0.28 : 0);
          setP(cB, oB, px, py, pick(rp, lum, px, py, 0.2), 1);
        }
      }
    }
  }

  // Extra-long sweeping furisode sleeves (y: 22..126)
  function buildSleeve(side, cB, oB) {
    for (let y = 22; y <= 126; y++) {
      const u = (y - 22) / 104;
      const xStart = cx + side * 24;
      const xEnd = cx + side * Math.round(58 + Math.sin(u * 0.9) * 3.5);
      const x0 = Math.min(xStart, xEnd), x1 = Math.max(xStart, xEnd);
      for (let x = x0; x <= x1; x++) {
        const edgeDist = side > 0 ? x1 - x : x - x0;
        const innerDist = Math.abs(x - xStart);
        // Sweeping rounded bottom outer tip
        if (y >= 106 && edgeDist < 16) {
          if (Math.hypot(16 - edgeDist, (y - 106) * 0.82) > 16.2) continue;
        }
        const silk = Math.sin(innerDist * 0.16 + u * 2.8) * 0.10;
        let lum = 0.56 - (side > 0 ? 0.12 : 0) + silk - u * 0.12;
        if (innerDist < 5) lum -= 0.22;
        if (y > 110) lum -= (y - 110) * 0.012;
        // Flowing diagonal gold wave ribbon band near lower half
        const waveLine = 94 - side * innerDist * 0.36 + Math.sin(innerDist * 0.18) * 2.2;
        if (Math.abs(y - waveLine) < 3.4) {
          const gLum = 0.68 - Math.abs(y - waveLine) * 0.08 - (side > 0 ? 0.08 : 0);
          setP(cB, oB, x, y, pick(gold, gLum, x, y, 0.22), 1);
        } else {
          setP(cB, oB, x, y, pick(crimson, lum, x, y, 0.24), 1);
        }
      }
    }
    stampBlossom(cB, oB, cx + side * 42, 46, 8.2, false);
    stampBlossom(cB, oB, cx + side * 45, 76, 8.6, true);
    stampBlossom(cB, oB, cx + side * 39, 108, 7.6, false);
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Back neck inner cavity
  for (let y = 14; y <= 32; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) setP(bodyCol, bodyOcc, x, y, crimson[0], 1);
  }

  // Long kimono torso & skirt (y: 16..148)
  for (let y = 16; y <= 148; y++) {
    const u = Math.max(0, (y - 78) / 70);
    const hw = y < 78 ? 25.0 : 25.0 + u * 5.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const silk = Math.sin(dx * 0.18 + u * 1.5) * 0.09;
      let lum = 0.56 - nx * 0.22 - u * 0.10 + silk;
      if (y >= 140) {
        // Opulent gold bottom hem border
        const gLum = 0.68 - nx * 0.18 + ((x + y) & 1) * 0.05;
        setP(bodyCol, bodyOcc, x, y, pick(gold, gLum, x, y, 0.22), 1);
        continue;
      }
      if (Math.abs(Math.abs(dx) - hw) < 1.8 && y < 110) lum -= 0.24;
      if (y >= 78) {
        const lineX = 5.5 + u * 4.5;
        if (Math.abs(dx - lineX) < 1.1) { setP(bodyCol, bodyOcc, x, y, outD, 1); continue; }
        if (dx > lineX && dx < lineX + 3.2) lum -= 0.14;
      }
      setP(bodyCol, bodyOcc, x, y, pick(crimson, lum, x, y, 0.24), 1);
    }
  }

  // Floral cluster across lower skirt
  stampBlossom(bodyCol, bodyOcc, cx - 10, 101, 7.6, true);
  stampBlossom(bodyCol, bodyOcc, cx + 10, 114, 7.8, false);
  stampBlossom(bodyCol, bodyOcc, cx - 9, 129, 7.4, false);
  stampBlossom(bodyCol, bodyOcc, cx + 13, 134, 6.2, true);

  // White & gold inner han-eri collar + crimson overlap collar (右前)
  for (let y = 16; y <= 56; y++) {
    const k = (y - 16) / 40;
    if (y <= 44) {
      const rx = cx + 14 - k * 21.5;
      for (let w = -4; w <= 4; w++) {
        const px = Math.round(rx + w);
        if (w === -4 || w === 4) setP(bodyCol, bodyOcc, px, y, outD, 1);
        else if (w === 2 || w === 3) setP(bodyCol, bodyOcc, px, y, gold[3], 1);
        else setP(bodyCol, bodyOcc, px, y, pick(ivory, 0.72 - w * 0.06, px, y, 0.18), 1);
      }
    }
    const lx = cx - 14 + k * 22.0;
    for (let w = -5; w <= 4; w++) {
      const px = Math.round(lx + w);
      if (w === -5 || w === 4) setP(bodyCol, bodyOcc, px, y, outD, 1);
      else if (w === -3 || w === -2) setP(bodyCol, bodyOcc, px, y, gold[4], 1);
      else setP(bodyCol, bodyOcc, px, y, pick(ivory, 0.80 - w * 0.05, px, y, 0.18), 1);
    }
  }

  // Opulent golden brocade obi sash with diamond pattern + crimson obijime cord
  for (let y = 55; y <= 78; y++) {
    for (let x = cx - 27; x <= cx + 27; x++) {
      const dx = x - cx, nx = dx / 27;
      if (y === 55 || y === 78) { setP(bodyCol, bodyOcc, x, y, gold[0], 1); continue; }
      if (y >= 65 && y <= 68) {
        const cLum = (y === 65 ? 0.68 : y === 68 ? 0.25 : 0.54) - nx * 0.18;
        setP(bodyCol, bodyOcc, x, y, pick(crimson, cLum, x, y, 0.18), 1);
        continue;
      }
      const dm = Math.abs(((x + y) % 8) - 4) + Math.abs(((x - y + 200) % 8) - 4);
      const brocade = dm < 2.2 ? 0.16 : dm > 5.5 ? -0.10 : 0;
      const lum = 0.58 - nx * 0.22 + brocade - Math.abs((y - 66.5) / 12) * 0.12;
      setP(bodyCol, bodyOcc, x, y, pick(gold, lum, x, y, 0.22), 1);
    }
  }
  // Ornate gold bow & crimson obidome jewel clasp
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const m = Math.abs(dx) * 0.65 + Math.abs(dy);
      if (m <= 8.2 && Math.abs(dx) > 2) {
        const isEdge = m > 7.0;
        setP(bodyCol, bodyOcc, cx + dx, 66 + dy, isEdge ? gold[0] : pick(gold, 0.72 - dy * 0.05 - dx * 0.02, cx + dx, 66 + dy, 0.22), 1);
      }
    }
  }
  // Obidome jewel
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.1) {
        setP(bodyCol, bodyOcc, cx + dx, 66 + dy, d > 3.1 ? gold[1] : (dx + dy < -1 ? sparkW : pick(crimson, 0.68 - dx * 0.08 - dy * 0.08, cx + dx, 66 + dy, 0.16)), 1);
      }
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          continue;
        }
        if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 136; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL, false);
  const spR = makeOutlined(slvColR, slvOccR, false);
  const spB = makeOutlined(bodyCol, bodyOcc, true);

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? sparkW : sparkY;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (const [sp, pOff] of [[spL, 0.38], [spR, 0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 22) / 104, 0, 1);
        const dx = Math.round(Math.sin(ph - u * 1.9 + pOff) * 6.4 * Math.pow(u, 1.3));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) {
          const c = sp.col[sr + x];
          if (c) data[sr + x + dx] = c;
        }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 78) / 70, 0, 1);
      const dx = Math.round(Math.sin(ph - u * 0.9) * 2.1 * u);
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        const c = spB.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }

    const sp = t % 24;
    if (sp >= 4 && sp <= 10) {
      const r = sp >= 6 && sp <= 8 ? 5 : 3;
      shine(cx - 14, 60, r);
      if (sp >= 6 && sp <= 8) shine(cx, 66, 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return furisode_hi;
},
function(){
const pleatedskirt_hi = (() => {
  // プリーツスカート　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const navy = mk(["#0f142b","#172145","#213266","#31478a","#4562ad","#6381cf"]);
  const green = mk(["#103328","#1a543f","#2a7a5a","#3ea376","#60cc98","#94eab9"]);
  const white = mk(["#7e90b3","#aebed9","#d5e0f0","#f2f6fc","#ffffff"]);
  const metal = mk(["#4f5773","#828fae","#bdc9de","#f2f6ff"]);
  const outD = hex("#101024"), outL = hex("#2f3c6b");

  const cx = 82;
  const pleats = 8;
  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  // Precompute waistband static + animated skirt pixel map per wave phase!
  const wbCol = new Uint32Array(size * size);
  const wbOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Fitted waistband (y: 28..48) with slight arch + side metal adjuster button
  for (let y = 28; y <= 46; y++) {
    const hw = 38.5 + (y - 28) * 0.25;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const curve = Math.round(nx * nx * 4.5);
      const py = y + curve;
      const weave = ((x + y) & 1) * 0.03;
      let lum = 0.50 - nx * 0.24 - ((y - 28) / 18) * 0.14 + weave;
      const isGreenH = y >= 35 && y <= 38;
      if (y === 45 || y === 46) lum -= 0.20;
      if (isGreenH) setP(wbCol, wbOcc, x, py, pick(green, lum + 0.06, x, py, 0.24));
      else setP(wbCol, wbOcc, x, py, pick(navy, lum, x, py, 0.24));
      // Subtle topstitch line
      if (y === 31 && ((x % 4) < 2)) setP(wbCol, wbOcc, x, py, navy[0]);
      // Side buckle button
      if (dx >= 26 && dx <= 31 && y >= 34 && y <= 39) {
        const d = Math.hypot(dx - 28.5, y - 36.5);
        if (d <= 2.8) setP(wbCol, wbOcc, x, py, d > 2.1 ? outD : metal[dx + y < 65 ? 3 : 1]);
      }
    }
  }

  // Base static pleated skirt rendered cleanly once, plus per-frame billowing shear & highlight shift
  const baseSkirt = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  for (let y = 44; y <= 136; y++) {
    const u = (y - 44) / 92;
    const hw = 40.5 + u * 20.5;
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    for (let x = x0; x <= x1; x++) {
      const nx = (x - x0) / Math.max(1, x1 - x0);
      const pPos = nx * pleats;
      const pFrac = pPos - Math.floor(pPos);
      // Hem notch silhouette between pleats
      const arch = Math.round(Math.pow((nx - 0.5) * 2, 2) * 5.0);
      const notch = pFrac < 0.14 ? -1.5 : Math.sin(pFrac * Math.PI) * 1.4;
      if (y > 132 + arch + notch * u) continue;

      const isCrease = pFrac < 0.11;
      const isDeepSide = pFrac < 0.34;
      const wool = ((x + y) & 1) * 0.03;

      // Crisp tartan plaid horizontal bands (repeating)
      const hGreen = (y >= 56 && y <= 63) || (y >= 88 && y <= 96) || (y >= 117 && y <= 123);
      const hWhite = (y === 75 || y === 76) || (y === 106 || y === 107) || (y === 128);
      // Vertical tartan stripes locked cleanly per pleat face
      const vGreen = pFrac > 0.46 && pFrac < 0.64;
      const vWhite = Math.abs(pFrac - 0.76) < 0.048;

      let lum = (isDeepSide ? 0.24 : (0.50 + Math.sin((pFrac - 0.32) * 2.2) * 0.20)) - (nx - 0.35) * 0.24 + wool;
      if (y < 52) lum -= (52 - y) * 0.025;
      if (isCrease) {
        setP(baseSkirt, baseOcc, x, y, outD);
      } else if (hWhite || vWhite) {
        setP(baseSkirt, baseOcc, x, y, pick(white, isDeepSide ? lum + 0.08 : lum + 0.28, x, y, 0.22));
      } else if (hGreen || vGreen) {
        setP(baseSkirt, baseOcc, x, y, pick(green, lum + (vGreen && hGreen ? -0.10 : 0.06), x, y, 0.24));
      } else {
        setP(baseSkirt, baseOcc, x, y, pick(navy, lum, x, y, 0.24));
      }
      if (y > 130 + arch + notch * u && !isCrease) {
        setP(baseSkirt, baseOcc, x, y, isDeepSide ? navy[0] : white[2]);
      }
    }
  }

  // Outline static waistband
  const wbOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (wbOcc[i]) wbOut[i] = wbCol[i];
      else if (wbOcc[i - 1] || wbOcc[i + 1] || wbOcc[i - size] || wbOcc[i + size]) {
        const lit = (wbOcc[i + 1] || wbOcc[i + size]) && !(wbOcc[i - 1] && wbOcc[i - size]);
        wbOut[i] = lit ? outL : outD;
      }
    }
  }

  // Outline static skirt
  const skOut = new Uint32Array(size * size);
  let sx0 = size, sy0 = size, sx1 = -1, sy1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseOcc[i]) {
        skOut[i] = baseSkirt[i];
        if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        const lit = (baseOcc[i + 1] || baseOcc[i + size]) && !(baseOcc[i - 1] && baseOcc[i - size]);
        skOut[i] = lit ? outL : outD;
        if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
      }
    }
  }
  for (let y = 128; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!skOut[i] && baseOcc[i - size] && !baseOcc[i + size]) skOut[i] = outD;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // Blit billowing skirt with smooth left-to-right wave fan (inverse mapped per pixel? Fast column/row offset!)
    for (let y = sy0; y <= sy1; y++) {
      const u = clamp((y - 44) / 92, 0, 1);
      const u2 = u * u;
      const expand = 1.0 + (Math.sin(ph - u * 0.6) * 0.5 + 0.5) * 0.08 * u2;
      const sr = y * size;
      const dStart = Math.max(2, Math.floor(cx + (sx0 - cx) * expand) - 2);
      const dEnd = Math.min(size - 3, Math.ceil(cx + (sx1 - cx) * expand) + 2);
      for (let x = dStart; x <= dEnd; x++) {
        const nx = (x - cx) / 62;
        const sx = Math.round(cx + (x - cx) / expand);
        if (sx < sx0 || sx > sx1) continue;
        const c = skOut[sr + sx];
        if (!c) continue;
        const dy = -Math.round((Math.sin(ph - nx * 3.8) * 0.5 + 0.5) * 3.6 * u2);
        const ty = y + dy;
        if (ty >= 40 && ty < size - 2) data[ty * size + x] = c;
      }
    }

    // Blit waistband on top cleanly
    for (let y = 26; y <= 54; y++) {
      const sr = y * size;
      for (let x = 38; x <= 126; x++) {
        const c = wbOut[sr + x];
        if (c) data[sr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pleatedskirt_hi;
},
function(){
const hightops_hi = (() => {
  // ハイカットスニーカー　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const red = mk(["#4a0b1d","#781228","#a81d34","#d42c40","#eb4c57","#f77b80","#ffb2b2"]);
  const white = mk(["#7083a6","#94a8cc","#b9c9e3","#d8e2f2","#edf2fa","#ffffff"]);
  const metal = mk(["#4a5370","#7e8aa8","#bcc6de","#f2f6ff"]);
  const liner = mk(["#282f47","#3f4b6e","#5b6991"]);
  const outD = hex("#260c1a"), outM = hex("#521528"), outL = hex("#8a2b3f");
  const outSlate = hex("#2e3652");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function setP(x, y, c, tag = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = tag;
  }

  // Right-facing classic canvas high-top sneaker (base coords centered nicely, pivot at toe-ball)
  // 1. White curved canvas tongue peeking at top-front
  for (let y = 26; y <= 50; y++) {
    for (let x = 68; x <= 90; x++) {
      const dx = x - 77, dy = y - 40;
      if (Math.hypot(dx / 10, dy / 14) <= 1.0 && x > 68 + (y - 26) * 0.2) {
        const lum = 0.72 - dx * 0.025 - dy * 0.015;
        setP(x, y, pick(white, lum, x, y, 0.24), 2);
      }
    }
  }

  // 2. High-top ankle cuff & canvas shaft (y: 34..118, smoothly tapering to rounded heel)
  for (let y = 34; y <= 118; y++) {
    const u = (y - 34) / 84;
    const xL = 29 + Math.sin(u * Math.PI * 0.6) * -3.5 + (y > 106 ? (y - 106) * 0.25 : 0);
    const xR = 76 + Math.pow(u, 0.9) * 20.5;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const weave = ((x + y) & 1) * 0.028 - ((x - y) & 1) * 0.015;
      if (y <= 43) {
        const inner = (x > 34 && x < 74 && y < 42 - Math.abs(x - 54) * 0.05);
        if (inner) {
          setP(x, y, pick(liner, 0.25 + (74 - x) * 0.012, x, y, 0.2), 1);
          continue;
        }
        setP(x, y, pick(white, 0.65 - (x - 30) * 0.008, x, y, 0.2), 2);
        continue;
      }
      const nx = (x - xL) / Math.max(1, xR - xL);
      let lum = 0.56 - (1 - nx) * 0.16 - u * 0.10 + weave;
      if (x < xL + 9) lum -= 0.18;
      if (y < 60 && x > 50 && x < 75) lum += 0.14;
      // Vertical white contrast heel stay stripe & double stitch!
      if (Math.abs(x - (xL + 8)) < 1.1 && y > 44 && y < 114 && ((y % 5) < 3)) {
        setP(x, y, white[4], 2); continue;
      }
      if (Math.abs(x - (xL + 11)) < 1.0 && y > 44 && y < 114) lum -= 0.16;
      setP(x, y, pick(red, lum, x, y, 0.26), 1);
    }
  }

  // 3. Classic white ankle emblem patch with red star (NO text!)
  const px = 54, py = 68;
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 11.2) continue;
      if (d > 9.8) setP(px + dx, py + dy, white[1], 2);
      else {
        const ang = Math.atan2(dy, dx) + Math.PI / 2;
        const starR = 5.4 * (0.45 + 0.55 * Math.pow(Math.abs(Math.cos(ang * 2.5)), 2.2));
        if (d < starR) {
          setP(px + dx, py + dy, pick(red, 0.62 - (dx + dy) * 0.04, px + dx, py + dy, 0.18), 1);
        } else {
          const lum = 0.86 - (dx + dy) * 0.025;
          setP(px + dx, py + dy, pick(white, lum, px + dx, py + dy, 0.2), 2);
        }
      }
    }
  }

  // 4. Lower red vamp & sculpted rounded white rubber toe cap facing RIGHT
  for (let y = 84; y <= 119; y++) {
    const u = (y - 84) / 35;
    const xL = 26 + (y > 106 ? (y - 106) * 0.25 : 0);
    const xR = 88 + Math.pow(u, 0.58) * 52;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const weave = ((x + y) & 1) * 0.026;
      const capBoundary = 114 - (1 - u) * 5.0 + Math.sin(u * Math.PI) * 2.5;
      if (x >= capBoundary) {
        const cu = (x - capBoundary) / Math.max(1, xR - capBoundary);
        let lum = 0.82 - u * 0.26 - cu * 0.14;
        if (Math.hypot(cu - 0.35, u - 0.32) < 0.28) lum = 0.99;
        if (Math.abs(x - capBoundary) < 2.2) lum = 0.28;
        setP(x, y, pick(white, lum, x, y, 0.22), 2);
      } else {
        let lum = 0.56 - u * 0.16 + weave;
        if (x < 40) lum -= 0.18;
        else if (y < 94) lum += 0.12;
        const stitchArc = 76 + Math.pow(Math.max(0, y - 84) / 32, 1.3) * 26;
        if (Math.abs(x - stitchArc) < 1.0 && y > 88 && y < 116 && ((y % 5) < 3)) {
          setP(x, y, white[4], 2); continue;
        }
        let hitGrommet = false;
        for (const gx of [68, 82]) {
          const gd = Math.hypot(x - gx, y - 109);
          if (gd < 3.0) {
            setP(x, y, gd < 1.4 ? outD : metal[x + y < gx + 109 ? 3 : 1], 1);
            hitGrommet = true;
          }
        }
        if (!hitGrommet) setP(x, y, pick(red, lum, x, y, 0.24), 1);
      }
    }
  }

  // 5. Metallic eyelets & crisp criss-cross white laces
  const eyelets = [[74, 48],[79, 58],[84, 68],[89, 78],[96, 86],[104, 92]];
  for (const [ex, ey] of eyelets) {
    // White lace flat ribbon going up-forward to tongue edge
    for (let k = 0; k < 12; k++) {
      const lx = ex + 2 + k * 0.8;
      const ly = ey - 1 + Math.sin((k / 11) * Math.PI) * -1.4 + k * 0.22;
      for (let t = -1; t <= 1; t++) {
        setP(Math.round(lx), Math.round(ly + t), t === 1 ? white[2] : (t === 0 ? white[5] : white[4]), 2);
      }
    }
    // Silver eyelet ring
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.1) continue;
        setP(ex + dx, ey + dy, d < 1.3 ? outD : pick(metal, 0.72 - dx * 0.14 - dy * 0.14, ex + dx, ey + dy, 0.16), 1);
      }
    }
  }

  // 6. Thick iconic white vulcanized rubber sole with red foxing stripe & toe bumper grip!
  for (let y = 117; y <= 135; y++) {
    const xL = 24 + (y > 131 ? (y - 131) * 1.1 : 0);
    const xR = 141 - (y > 131 ? (y - 131) * 1.4 : 0);
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      if (y === 117) { setP(x, y, outSlate, 2); continue; }
      if (y === 121 || y === 122) {
        setP(x, y, pick(red, x > 100 ? 0.54 : 0.34, x, y, 0.2), 1);
        continue;
      }
      if (y === 132) { setP(x, y, outSlate, 2); continue; }
      const bumper = x > 122 && ((x + y) % 3 === 0) && y < 131 ? -0.16 : 0;
      const lum = (y >= 133 ? 0.34 : y >= 129 ? 0.52 : y <= 120 ? 0.90 : 0.78) - (x > 126 ? 0.12 : 0) + bumper;
      setP(x, y, pick(white, lum, x, y, 0.22), 2);
    }
  }

  // Outline static base shoe
  const baseOut = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        baseOut[i] = col[i];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        continue;
      }
      const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
      if (!n) continue;
      const lit = (occ[i + 1] || occ[i + size]) && !(occ[i - 1] && occ[i - size]);
      baseOut[i] = n === 2 ? (lit ? white[1] : outSlate) : (lit ? outL : (y > 95 ? outD : outM));
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 0.5 + 0.5;
    const tilt = -bounce * 0.095;
    const bobY = -Math.round(bounce * 5.2);
    const px0 = 122, py0 = 126;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    // Inverse-rotated crisp nearest-neighbor blit around toe-ball
    const dx0 = Math.max(2, bx0 - 10), dx1 = Math.min(size - 3, bx1 + 10);
    const dy0 = Math.max(2, by0 - 14), dy1 = Math.min(size - 3, by1 + 10);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - (py0 + bobY);
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - px0;
        const sx = Math.round(px0 + rx * ca + ry * sa);
        const sy = Math.round(py0 - rx * sa + ry * ca);
        if (sx < bx0 || sx > bx1 || sy < by0 || sy > by1) continue;
        const c = baseOut[sy * size + sx];
        if (c) data[dr + x] = c;
      }
    }

    // Swaying loose white shoelace tails attached near top eyelet
    const laceSway = Math.sin(ph - 0.8) * 6.5;
    const lx0 = 86, ly0 = 46 + bobY - Math.round(3.5 * bounce);
    for (let s = 0; s < 22; s++) {
      const u = s / 21;
      const x1 = Math.round(lx0 + s * 1.1 + laceSway * u);
      const y1 = Math.round(ly0 + s * 0.72 + Math.sin(u * 3.1) * 3.0);
      const x2 = Math.round(lx0 - 2 + s * 0.85 - laceSway * u * 0.65);
      const y2 = Math.round(ly0 + 1 + s * 1.05 + Math.cos(u * 2.4) * 1.5);
      for (const [ax, ay] of [[x1, y1], [x2, y2]]) {
        plot(ax, ay - 1, outSlate);
        plot(ax, ay, u > 0.82 ? metal[2] : white[5]);
        plot(ax, ay + 1, u > 0.82 ? metal[1] : white[3]);
        plot(ax, ay + 2, outSlate);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hightops_hi;
},
function(){
const leathershoe_hi = (() => {
  // 革靴　12fps・48コマ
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

  const leather = mk(["#21100e","#361a14","#54291b","#783d25","#9c5733","#bf7446","#de9964","#f2cca0","#fff4e3"]);
  const sole = mk(["#170d0c","#291815","#422821","#633f30"]);
  const lace = mk(["#140d0c","#261816","#452f29"]);
  const glossW = hex("#fffdf7"), glossM = hex("#f0d3b5");
  const outD = hex("#1a0e0e"), outM = hex("#3b2018"), outL = hex("#613624");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const glossMask = new Uint8Array(size * size);

  function setP(x, y, c, g = 0) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; glossMask[i] = g;
  }

  // Right-facing polished dark brown Oxford dress shoe (x: 18..146, y: 48..126)
  for (let y = 48; y <= 114; y++) {
    let xL = 20, xR = 142;
    if (y < 68) {
      const u = (y - 48) / 20;
      xL = 22 + (1 - u) * 4.0;
      xR = 60 + u * 21.0;
    } else if (y < 86) {
      const u = (y - 68) / 18;
      xL = 20;
      xR = 81 + u * 40.5;
    } else {
      const u = (y - 86) / 28;
      xL = 20 + (u > 0.72 ? (u - 0.72) * 14 : 0);
      xR = 121.5 + Math.sin(u * Math.PI * 0.65) * 23.0;
    }
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      // Concave ankle collar opening cutout
      if (y < 65 && x > 32 && x < 62 && y < 49 + Math.sin(((x - 32) / 30) * Math.PI) * 15.0) continue;
      // Shadowed leather lining inside collar
      if (y < 70 && x > 29 && x < 60 && y < 54 + Math.sin(((x - 29) / 31) * Math.PI) * 14.5) {
        setP(x, y, pick(leather, 0.12 + (y - 48) * 0.01, x, y, 0.2), 0);
        continue;
      }
      const ny = (y - 48) / 66;
      const nx = (x - xL) / Math.max(1, xR - xL);
      // Deep glossy sculpted calfskin lighting
      let lum = 0.44 + (1 - ny) * 0.16 + nx * 0.14;
      if (y > 98 || x < 34 || x > 138) lum -= 0.20;
      if (y < 84 && x > 56 && x < 105) lum += 0.10;
      // Mirror-polished toe-cap curved ridge highlight
      if (y >= 80 && y <= 98 && x >= 94 && x <= 135) {
        const dToe = Math.hypot((x - 118) / 20, (y - 88) / 7.5);
        if (dToe < 1.0) lum += (1 - dToe) * 0.28;
      }
      // Brogue curved cap-toe seam & tiny decorative perforations
      const capSeamX = 106 - (y - 85) * 0.34;
      if (y >= 78 && y <= 112 && Math.abs(x - capSeamX) < 1.2) {
        lum = 0.08;
      } else if (y >= 82 && y <= 110 && Math.abs(x - (capSeamX - 3.6)) < 1.2 && (y % 5 < 2)) {
        lum = 0.06;
      }
      // Quarter diagonal stitch seam
      const qSeam = 56 + (y - 68) * 0.68;
      if (y >= 68 && y <= 104 && Math.abs(x - qSeam) < 1.0) lum = 0.12;
      if (y >= 68 && y <= 104 && Math.abs(x - (qSeam + 2.8)) < 0.8 && (y % 4 < 2)) lum -= 0.18;
      // Heel counter stitch curve
      if (x < 48 && y > 68 && Math.abs(Math.hypot((x - 20) * 0.72, y - 108) - 24) < 1.0) lum = 0.12;
      // Thin edge highlight along ankle rim
      if (y < 68 && x >= 26 && x <= 63 && Math.abs(y - (53 + Math.sin(((x - 29) / 31) * Math.PI) * 14.5)) < 1.6) {
        lum = Math.max(lum, 0.54);
      }

      const canGloss = x > 82 && y < 107 && y > 74 ? 1 : 0;
      setP(x, y, pick(leather, lum, x, y), canGloss);
    }
  }

  // Neat waxed Oxford laces across the vamp instep
  for (let i = 0; i < 4; i++) {
    const lx = 70 + i * 7.5;
    const ly = 66 + i * 5.2;
    for (let k = -2; k <= 5; k++) {
      const px = Math.round(lx + k * 0.9);
      const py = Math.round(ly + k * 0.35);
      setP(px, py - 1, leather[5], 0);
      setP(px, py, lace[2], 0);
      setP(px, py + 1, lace[0], 0);
      setP(px, py + 2, leather[1], 0);
    }
  }

  // Stacked leather welt sole & sculpted block heel (y: 110..126)
  for (let y = 110; y <= 126; y++) {
    // Heel block left
    for (let x = 20; x <= 56; x++) {
      if (y === 110) setP(x, y, sole[3], 0);
      else if (y === 113 || y === 116 || y === 120) setP(x, y, sole[1], 0);
      else if (y >= 123) setP(x, y, sole[0], 0);
      else setP(x, y, pick(sole, x > 48 ? 0.25 : 0.55 - (y - 110) * 0.03, x, y, 0.2), 0);
    }
    // Forefoot thin welt sole right
    if (y <= 119) {
      for (let x = 56; x <= 143 - (y > 117 ? 2 : 0); x++) {
        if (y === 110 && ((x % 4) < 2)) setP(x, y, leather[4], 0);
        else if (y === 110) setP(x, y, sole[3], 0);
        else if (y >= 117) setP(x, y, sole[0], 0);
        else setP(x, y, pick(sole, 0.48 - (y - 111) * 0.05, x, y, 0.2), 0);
      }
    }
  }

  // Precompute selective outline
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
        sprite[i] = lit ? outL : (y > 105 ? outD : outM);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  for (let y = 114; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && occ[i - size] && !occ[i + size]) sprite[i] = outD;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.4);
    const shinePos = ((t + 42) % N) / N * 165 + 48;

    for (let y = y0; y <= y1; y++) {
      const ty = y + bob;
      if (ty < 1 || ty >= size - 1) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        let c = sprite[sr + x];
        if (!c) continue;
        if (glossMask[sr + x] && shinePos > 90 && shinePos < 168) {
          const dist = Math.abs((x + (y - 84) * 0.85) - shinePos);
          if (dist < 7.0) c = dist < 3.0 ? glossW : glossM;
        }
        data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leathershoe_hi;
},
function(){
const knitbeanie_hi = (() => {
  // ニット帽　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const green = mk(["#0b1f1a","#13362c","#1d5240","#2b7056","#3f9170","#5cb38c","#87d4ad","#bcf0d2","#ebfff2"]);
  const outD = hex("#0d1a19"), outM = hex("#18362e"), outL = hex("#2e614e");

  const cx = 82;
  const pomCol = new Uint32Array(size * size), pomOcc = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const sheenMask = new Float32Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // 1. Fluffy yarn pom-pom perched on crown (separate layer for wobble!)
  const pcy = 34;
  for (let dy = -19; dy <= 19; dy++) {
    for (let dx = -19; dx <= 19; dx++) {
      const ang = Math.atan2(dy, dx);
      const fluff = 16.5 + Math.sin(ang * 9) * 1.6 + Math.cos(ang * 15) * 0.9;
      const d = Math.hypot(dx, dy);
      if (d > fluff) continue;
      // Radial soft yarn strand texture
      const strand = Math.sin(ang * 18 + d * 0.35) * 0.14;
      const light = -dx * 0.032 - dy * 0.036;
      const tuft = (hash2(dx + 100, dy + 100) - 0.5) * 0.12;
      const lum = 0.52 + light + strand + tuft - (d / fluff > 0.85 ? 0.18 : 0);
      setP(pomCol, pomOcc, cx + dx, pcy + dy, pick(green, lum, cx + dx, pcy + dy, 0.28));
    }
  }

  // 2. Plump cable-knit dome crown (y: 48..104)
  for (let y = 48; y <= 104; y++) {
    const u = (y - 48) / 56;
    const hw = 16 + Math.sin(u * Math.PI * 0.58) * 48.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      // Curved converging vertical knit ribs + interlocking V-stitch chevron!
      const ribPos = nx * 11.5;
      const ribWave = Math.cos(ribPos * Math.PI * 2);
      const frac = ribPos - Math.floor(ribPos) - 0.5;
      // Real V-shaped knitted stitch shading per column
      const vRow = (y + Math.abs(frac) * 9.0) * 0.55;
      const stitch = Math.sin(vRow * Math.PI * 2) * 0.09;
      const fuzzy = (hash2(x, y) - 0.5) * 0.06;
      const lum = 0.44 - nx * 0.22 + ribWave * 0.20 + stitch + fuzzy + (u < 0.2 ? 0.06 : 0);
      setP(bodyCol, bodyOcc, x, y, pick(green, lum, x, y, 0.28));
      if (ribWave > 0.25 && y < 98) sheenMask[y * size + x] = ribWave;
    }
  }

  // 3. Thick folded vertical-ribbed brim cuff (y: 96..140)
  for (let y = 96; y <= 140; y++) {
    const u = (y - 96) / 44;
    const hw = 64.0 + Math.sin(u * Math.PI) * 3.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / hw;
      const arch = Math.round(nx * nx * -8.5);
      const py = y + arch;
      if (py > 142) continue;
      // Chunky raised vertical cuff ribs with fine knit V texture
      const ribPos = dx / 6.2;
      const rib = Math.cos(ribPos * Math.PI * 2);
      const stitch = Math.sin((y + Math.abs((ribPos - Math.floor(ribPos) - 0.5)) * 6.0) * 0.9) * 0.08;
      let lum = 0.42 - nx * 0.22 + rib * 0.22 + stitch;
      if (y <= 99) lum -= 0.24; // deep fold crease beneath dome
      else if (y >= 100 && y <= 106) lum += 0.10; // plush top folded lip
      if (y > 135) lum -= (y - 135) * 0.04;
      setP(bodyCol, bodyOcc, x, py, pick(green, lum, x, py, 0.28));
      if (rib > 0.3 && y > 100 && y < 128) sheenMask[py * size + x] = rib;
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : (y > 110 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 128; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spPom = makeOutlined(pomCol, pomOcc, false);
  const spBody = makeOutlined(bodyCol, bodyOcc, true);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pomDx = Math.round(Math.sin(ph) * 6.5);
    const pomDy = Math.round(Math.abs(Math.sin(ph)) * 2.2);
    const shineX = 14 + (t / N) * 140;

    // Blit beanie body + moving soft light sheen caught across raised knit ribs
    for (let y = spBody.y0; y <= spBody.y1; y++) {
      const sr = y * size;
      for (let x = spBody.x0; x <= spBody.x1; x++) {
        let c = spBody.col[sr + x];
        if (!c) continue;
        const sh = sheenMask[sr + x];
        if (sh > 0.25) {
          const dist = Math.abs((x + y * 0.25) - shineX);
          if (dist < 10.5) c = dist < 4.5 && sh > 0.65 ? green[8] : green[7];
        }
        data[sr + x] = c;
      }
    }

    // Blit swaying fluffy pom-pom on top
    for (let y = spPom.y0; y <= spPom.y1; y++) {
      const ty = y + pomDy;
      const sr = y * size, dr = ty * size;
      for (let x = spPom.x0; x <= spPom.x1; x++) {
        const c = spPom.col[sr + x];
        if (c) data[dr + x + pomDx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return knitbeanie_hi;
},
function(){
const beret_hi = (() => {
  // ベレー帽　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const enji = mk(["#2b0b18","#4a1226","#6e1b37","#96294b","#ba3e60","#d65c7a","#eb889d","#f7bcc6"]);
  const outD = hex("#260a16"), outM = hex("#4f172b"), outL = hex("#822c46");

  const cx = 82, cy = 86;
  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = 1;
  }

  // 1. Underside recessed wool headband opening
  for (let dy = -12; dy <= 27; dy++) {
    for (let dx = -48; dx <= 48; dx++) {
      const d = (dx / 47) ** 2 + ((dy - 14.5) / 16.5) ** 2;
      if (d <= 1.0) {
        const fuzzy = (hash2(dx + 90, dy + 90) - 0.5) * 0.08;
        const lum = dy > 18 ? 0.08 : 0.22 - dx * 0.002 + fuzzy;
        setP(cx + dx, cy + dy, pick(enji, lum, cx + dx, cy + dy, 0.24));
      }
    }
  }

  // 2. Plump flat wool-felt beret disc with characteristic diagonal slouch
  for (let dy = -42; dy <= 34; dy++) {
    for (let dx = -65; dx <= 65; dx++) {
      const nx = dx / 63.5;
      const ny = (dy + 3.5 - nx * 6.5) / 33.5;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const z = Math.sqrt(Math.max(0, 1 - d));
      // Soft matte felted wool fiber texture
      const felt = (hash2(dx + 200, dy + 200) - 0.5) * 0.11 + ((dx * 2 + dy * 5) & 3 === 0 ? -0.025 : 0.015);
      // Warm velvet/felt rim light
      let lum = 0.28 + z * 0.34 - nx * 0.24 - ny * 0.28 + felt;
      // Soft natural slouching felt creases radiating across right side
      const crease1 = Math.exp(-Math.pow((dx - 18 - dy * 0.35) / 4.2, 2)) * (dy > -4 && dy < 26 ? 1 : 0);
      const crease2 = Math.exp(-Math.pow((dx + 16 + dy * 0.25) / 3.8, 2)) * (dy > 6 && dy < 24 ? 1 : 0);
      lum -= crease1 * 0.22 + crease2 * 0.12;
      if (ny > 0.62) lum -= (ny - 0.62) * 0.42;
      if (d > 0.85 && ny < -0.1 && nx < 0.2) lum += 0.08; // fuzzy rim backlit catch
      setP(cx + dx, cy + dy, pick(enji, lum, cx + dx, cy + dy, 0.32));
    }
  }

  // Selective outline of base beret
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
        sprite[i] = lit ? outL : (y > 96 ? outD : outM);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  for (let y = 104; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && occ[i - size] && !occ[i + size]) sprite[i] = outD;
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.08 + Math.sin(ph) * 0.08;
    const stemLag = Math.sin(ph - 0.85) * 6.0;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    const dx0 = Math.max(2, x0 - 12), dx1 = Math.min(size - 3, x1 + 12);
    const dy0 = Math.max(2, y0 - 12), dy1 = Math.min(size - 3, y1 + 12);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - cy;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - cx;
        const sx = Math.round(cx + rx * ca + ry * sa);
        const sy = Math.round(cy - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const c = sprite[sy * size + sx];
        if (c) data[dr + x] = c;
      }
    }

    // Little signature chobo wool stem on crown with delayed wobble!
    const bx = cx + 4 + Math.sin(tilt) * 32;
    const by = cy - 33;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const sx = Math.round(bx + u * stemLag);
      const sy = Math.round(by - i);
      const hw = i < 3 ? 3 : i > 11 ? 2 : 2;
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        if (Math.abs(dx) === hw + 1 || i === 14) plot(sx + dx, sy, i > 8 ? outM : outD);
        else plot(sx + dx, sy, pick(enji, 0.56 - dx * 0.12 + u * 0.14, sx + dx, sy, 0.22));
      }
    }
    // Rounded crown tip cap outline
    const tx = Math.round(bx + stemLag), ty = Math.round(by - 15);
    for (let dx = -2; dx <= 2; dx++) plot(tx + dx, ty, outM);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beret_hi;
}
]);
