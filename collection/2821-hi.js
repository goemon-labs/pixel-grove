window.pixelBatch("2821-hi",[
function(){
const sweatpants_hi = (() => {
  // スウェットパンツ　12fps・48コマ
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

  const gray = mk(["#464e61","#667085","#8b95ab","#b0bac9","#cad2de","#e0e5ed","#f2f5f9"]);
  const cord = mk(["#93a5c4","#c2d0e6","#e6edf7","#ffffff"]);
  const outD = hex("#212433"), outL = hex("#58617a");

  const cx = 82;
  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);

  function setP(x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1;
  }
  function heather(x, y, base) {
    return base + (hash2(x, y) - 0.5) * 0.085 + (((x + y) & 1) * 0.02);
  }

  // Gathered elastic waistband (y: 20..38)
  for (let y = 20; y <= 38; y++) {
    const hw = 34 + (y - 20) * 0.24;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const gath = Math.sin(dx * 0.72) * 0.14;
      let lum = 0.56 - nx * 0.24 + gath;
      if (y === 20 || y === 38) lum -= 0.20;
      setP(x, y, pick(gray, heather(x, y, lum), x, y));
    }
  }
  // Drawstring metal eyelets
  for (const ex of [cx - 6, cx + 6]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.3) setP(ex + dx, 29 + dy, Math.hypot(dx, dy) < 1.2 ? outD : gray[5]);
    }
  }

  // Hip block & relaxed jogger legs with elastic ribbed ankle cuffs
  for (let y = 37; y <= 144; y++) {
    if (y <= 64) {
      const hw = 38.5 + (y - 37) * 0.14;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = x - cx, nx = dx / hw;
        let lum = 0.56 - nx * 0.24;
        if (y > 55 && Math.abs(dx) < 2.2) lum -= 0.24;
        if (y >= 40 && y <= 58 && Math.abs(Math.abs(dx) - (36 - (y - 40) * 0.8)) < 1.4) lum -= 0.28;
        setP(x, y, pick(gray, heather(x, y, lum), x, y));
      }
    } else {
      const u = (y - 64) / 80;
      for (const side of [-1, 1]) {
        const legCx = cx + side * (20.2 - u * 2.0);
        const puff = u > 0.78 && u < 0.90 ? Math.sin(((u - 0.78) / 0.12) * Math.PI) * 3.4 : 0;
        const hw = 17.6 - u * 5.2 + puff;
        for (let x = Math.floor(legCx - hw); x <= Math.ceil(legCx + hw); x++) {
          const lx = (x - legCx) / hw;
          if (y >= 131) {
            const rib = Math.cos(((x - legCx) / 3.8) * Math.PI * 2);
            const lum = 0.48 - lx * 0.22 - (side > 0 ? 0.10 : 0) + rib * 0.16;
            setP(x, y, y === 131 ? gray[0] : pick(gray, lum, x, y, 0.24));
          } else {
            let lum = 0.56 - lx * 0.26 - (side > 0 ? 0.10 : 0);
            setP(x, y, pick(gray, heather(x, y, lum), x, y));
          }
        }
      }
    }
  }

  const out = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        out[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const lit = (occ[i + 1] || occ[i + size]) && !(occ[i - 1] && occ[i - size]);
        out[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cordSway = Math.sin(ph) * 6.5;
    const kneeShift = Math.sin(ph - 0.9) * 2.8;

    for (let y = y0; y <= y1; y++) {
      const kneeZone = Math.exp(-Math.pow((y - 96) / 14, 2));
      const dx = Math.round(kneeShift * 0.45 * kneeZone);
      const sr = y * size;
      for (let x = x0; x <= x1; x++) {
        let c = out[sr + x];
        if (!c) continue;
        // Soft shifting knee wrinkle shadows
        if (y > 82 && y < 110 && c !== outD && c !== outL) {
          const ky = 96 + kneeShift;
          if (Math.abs(y - ky) < 1.8 && Math.abs(x - cx) < 34 && Math.abs(x - cx) > 6) c = gray[1];
          else if (Math.abs(y - (ky - 5.5)) < 1.5 && Math.abs(x - cx) < 32 && Math.abs(x - cx) > 8) c = gray[5];
        }
        data[sr + x + dx] = c;
      }
    }

    // Tied white drawstring knot & swaying dangling ends
    for (let dy = -2; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx, dy) <= 3.1) plot(cx + dx, 30 + dy, dx + dy < 0 ? cord[3] : cord[1]);
    }
    for (let j = 0; j < 32; j++) {
      const u = j / 31;
      const lx = Math.round(cx - 3.5 - u * 6.5 + cordSway * Math.pow(u, 1.3));
      const rx = Math.round(cx + 3.5 + u * 6.2 + cordSway * Math.pow(u, 1.3) * 1.1);
      const py = 31 + j;
      for (const [ax, len] of [[lx, 32], [rx, 27]]) {
        if (j >= len) continue;
        plot(ax - 1, py, outD);
        plot(ax, py, cord[3]);
        plot(ax + 1, py, cord[2]);
        plot(ax + 2, py, cord[0]);
        plot(ax + 3, py, outD);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sweatpants_hi;
},
function(){
const chino_hi = (() => {
  // チノパン　12fps・48コマ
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

  const beige = mk(["#59402a","#7d5b3c","#a37b54","#c79f72","#debc91","#f0d8b4","#fff0d4"]);
  const btn = mk(["#382114","#694228","#9e6b44"]);
  const outD = hex("#291b14"), outL = hex("#6b4f34");

  const cx = 82;
  const topCol = new Uint32Array(size * size), topOcc = new Uint8Array(size * size);
  const legLCol = new Uint32Array(size * size), legLOcc = new Uint8Array(size * size);
  const legRCol = new Uint32Array(size * size), legROcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Waistband with empty raised belt loops (NO belt!) + front J-stitch fly & hip pockets
  for (let y = 18; y <= 62; y++) {
    const hw = y <= 33 ? 34.0 + (y - 18) * 0.24 : 37.6 + (y - 33) * 0.08;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const twill = (((x + y) % 3) === 0 ? 0.032 : -0.015);
      let lum = 0.58 - nx * 0.24 + twill;
      if (y === 33 || y === 34) lum -= 0.20;
      if (y >= 20 && y <= 32) {
        // Raised belt loops
        const isLoop = Math.abs(dx) < 2.2 || Math.abs(Math.abs(dx) - 18) < 2.4 || Math.abs(Math.abs(dx) - 31) < 2.2;
        if (isLoop) {
          lum += (dx > 12 ? 0.04 : 0.14);
          if (Math.abs(dx) === 2 || Math.abs(Math.abs(dx) - 18) >= 1.8) lum -= 0.18;
        }
      }
      if (y > 34) {
        // J-stitch fly
        if (Math.abs(dx) < 1.2 && y <= 56) lum = 0.14;
        else if (dx > 1.2 && dx < 6.0 && Math.abs(y - 55) < 1.2 && (x % 4 < 2)) lum = 0.18;
        // Slanted slash hip pockets
        if (y <= 56 && Math.abs(Math.abs(dx) - (36 - (y - 34) * 0.7)) < 1.5) lum = 0.14;
      }
      setP(topCol, topOcc, x, y, pick(beige, lum, x, y));
    }
  }
  // Single horn waist button
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (Math.hypot(dx, dy) <= 2.9) setP(topCol, topOcc, cx + dx, 26 + dy, btn[dx + dy < 0 ? 2 : 0]);
  }

  // Straight pressed trouser legs with crisp vertical center creases!
  function buildLeg(side, cB, oB) {
    for (let y = 60; y <= 146; y++) {
      const u = (y - 60) / 86;
      const legCx = cx + side * 19.2;
      const hw = 16.0 - u * 2.2;
      for (let x = Math.floor(legCx - hw); x <= Math.ceil(legCx + hw); x++) {
        const lx = (x - legCx) / hw;
        const twill = (((x + y) % 3) === 0 ? 0.03 : -0.014);
        // Sharp pressed vertical center trouser crease highlight!
        const crease = Math.exp(-Math.pow(lx / 0.14, 2));
        let lum = 0.56 - lx * 0.24 - (side > 0 ? 0.10 : 0) + crease * 0.24 + twill;
        if (lx > 0.02 && lx < 0.22) lum -= 0.08;
        if (y >= 138) lum -= 0.14;
        if (y === 138 && (x % 4 < 2)) lum -= 0.18;
        setP(cB, oB, x, y, pick(beige, lum, x, y));
      }
    }
  }
  buildLeg(-1, legLCol, legLOcc);
  buildLeg(1, legRCol, legROcc);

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
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 138; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(legLCol, legLOcc, true);
  const spR = makeOutlined(legRCol, legROcc, true);
  const spT = makeOutlined(topCol, topOcc, false);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const swayR = Math.sin((t / N) * Math.PI * 2) * 5.2;

    for (let y = spL.y0; y <= spL.y1; y++) {
      const sr = y * size;
      for (let x = spL.x0; x <= spL.x1; x++) { const c = spL.col[sr + x]; if (c) data[sr + x] = c; }
    }
    // Right leg gently sways out & returns
    for (let y = spR.y0; y <= spR.y1; y++) {
      const u = clamp((y - 60) / 86, 0, 1);
      const dx = Math.round(swayR * Math.pow(u, 1.45));
      const sr = y * size;
      for (let x = spR.x0; x <= spR.x1; x++) { const c = spR.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }
    for (let y = spT.y0; y <= spT.y1; y++) {
      const sr = y * size;
      for (let x = spT.x0; x <= spT.x1; x++) { const c = spT.col[sr + x]; if (c) data[sr + x] = c; }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chino_hi;
},
function(){
const kneesocks_hi = (() => {
  // ハイソックス　12fps・48コマ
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

  const white = mk(["#677b9e","#8da1c4","#b5c6e0","#d4e0f0","#ebf1fa","#ffffff"]);
  const red = mk(["#590d22","#8f1530","#c4213a","#e33b4f","#f76874","#ffa6aa"]);
  const inner = hex("#4f6185");
  const outD = hex("#20243d"), outL = hex("#586891");

  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);

  function setP(x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1;
  }

  // Hollow top opening cavity (no leg!)
  for (let y = 18; y <= 24; y++) {
    for (let x = 39; x <= 83; x++) setP(x, y, inner);
  }

  // Tall ribbed knee-high white sock shaft with double crimson varsity lines!
  for (let y = 21; y <= 122; y++) {
    const u = (y - 21) / 101;
    const hw = y < 52 ? 23.5 : 21.8 - (u - 0.3) * 3.0;
    const legCx = 61;
    for (let x = Math.floor(legCx - hw); x <= Math.ceil(legCx + hw); x++) {
      const lx = (x - legCx) / hw;
      const rib = Math.cos(((x - legCx) / 4.2) * Math.PI * 2);
      const isStripe = (y >= 32 && y <= 39) || (y >= 46 && y <= 53);
      if (isStripe) {
        const lum = 0.56 - lx * 0.24 + rib * 0.14;
        setP(x, y, pick(red, lum, x, y, 0.22));
      } else if (y < 60) {
        const lum = 0.68 - lx * 0.24 + rib * 0.18;
        setP(x, y, pick(white, lum, x, y, 0.24));
      } else {
        const knit = ((x + y) & 1) * 0.024;
        const lum = 0.72 - lx * 0.26 + rib * 0.06 + knit;
        setP(x, y, pick(white, lum, x, y, 0.24));
      }
    }
  }

  // Sculpted heel pocket curving left + right-pointing knit foot!
  for (let y = 104; y <= 142; y++) {
    const u = (y - 104) / 38;
    const xL = 40 + (y > 130 ? (y - 130) * 1.4 : 0);
    const xR = 78 + Math.pow(u, 0.45) * 52.0;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      if (y === 142 && (x < 52 || x > xR - 10)) continue;
      if (y < 114 && x > 78 + (y - 104) * 4.2) continue;
      const heelArc = Math.hypot((x - 42) / 18, (y - 132) / 18) < 1.0 && x < 60 && y > 112;
      const toeCap = x > xR - 14 && y > 114;
      let lum = 0.72 - (y - 104) * 0.008 - ((x - xL) / (xR - xL)) * 0.10;
      if (heelArc || toeCap) lum -= 0.16;
      if (y > 134) lum -= 0.18;
      if (Math.abs(Math.hypot((x - 42) / 18, (y - 132) / 18) - 1.0) < 0.06 && x < 60 && y > 114) lum -= 0.16;
      setP(x, y, pick(white, lum, x, y, 0.24));
    }
  }

  const out = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        out[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const lit = (occ[i + 1] || occ[i + size]) && !(occ[i - 1] && occ[i - size]);
        out[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stretch = Math.sin(ph * 2) * 0.045;
    const footSwing = Math.sin(ph) * 5.2;

    for (let y = y0; y <= y1; y++) {
      const sr = y * size;
      if (y < 58) {
        // Ribbed top cuff gently expands/contracts horizontally!
        const w = clamp(1 - (y - 20) / 38, 0, 1);
        const sc = 1 + stretch * w;
        const dStart = Math.max(2, Math.floor(61 + (x0 - 61) * sc) - 2);
        const dEnd = Math.min(size - 3, Math.ceil(61 + (x1 - 61) * sc) + 2);
        for (let x = dStart; x <= dEnd; x++) {
          const sx = Math.round(61 + (x - 61) / sc);
          if (sx < x0 || sx > x1) continue;
          const c = out[sr + sx];
          if (c) data[sr + x] = c;
        }
      } else {
        // Ankle & foot gently sway right-left
        const u = clamp((y - 84) / 58, 0, 1);
        const dx = Math.round(footSwing * Math.pow(u, 1.35));
        for (let x = x0; x <= x1; x++) {
          const c = out[sr + x];
          if (c) data[sr + x + dx] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kneesocks_hi;
},
function(){
const loafers_hi = (() => {
  // ローファー　12fps・48コマ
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

  const leather = mk(["#21100e","#361913","#54271a","#783a23","#9e5331","#c27144","#e09863","#f2cba0","#fff3e0"]);
  const sole = mk(["#170d0c","#291815","#422821","#633f30"]);
  const glossW = hex("#fffdf7"), glossM = hex("#f0d3b5");
  const outD = hex("#1a0e0e"), outM = hex("#3b1e16"), outL = hex("#613524");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const glossMask = new Uint8Array(size * size);

  function setP(x, y, c, g = 0) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; glossMask[i] = g;
  }

  // Right-facing polished dark brown penny loafer (x: 20..146, y: 52..126)
  for (let y = 52; y <= 114; y++) {
    let xL = 20, xR = 142;
    if (y < 71) {
      const u = (y - 52) / 19;
      xL = 22 + (1 - u) * 3.0;
      xR = 72 + u * 21.0;
    } else if (y < 86) {
      const u = (y - 71) / 15;
      xL = 20;
      xR = 93 + u * 29.0;
    } else {
      const u = (y - 86) / 28;
      xL = 20 + (u > 0.72 ? (u - 0.72) * 12 : 0);
      xR = 122 + Math.sin(u * Math.PI * 0.65) * 23.0;
    }
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      // Sleek low scooped loafer opening
      if (y < 69 && x > 32 && x < 74 && y < 52 + Math.sin(((x - 32) / 42) * Math.PI) * 16.5) continue;
      if (y < 74 && x > 30 && x < 72 && y < 57 + Math.sin(((x - 30) / 42) * Math.PI) * 16.0) {
        setP(x, y, pick(leather, 0.12 + (y - 52) * 0.01, x, y, 0.2), 0);
        continue;
      }
      const ny = (y - 52) / 62;
      const nx = (x - xL) / Math.max(1, xR - xL);
      let lum = 0.44 + (1 - ny) * 0.16 + nx * 0.14;
      if (y > 99 || x < 34 || x > 138) lum -= 0.20;
      if (y < 84 && x > 74 && x < 118) lum += 0.12;
      // Raised moccasin apron toe seam
      if (x >= 92 && x <= 135 && y >= 78 && y <= 96) {
        const seamY = 86 + (x - 95) * 0.14;
        if (Math.abs(y - seamY) < 1.3) lum = 0.08;
        else if (y < seamY) lum += 0.18;
      }
      setP(x, y, pick(leather, lum, x, y), x > 82 && y > 72 && y < 107 ? 1 : 0);
    }
  }

  // Iconic penny-loafer saddle strap across instep with diamond penny slot cutout
  for (let y = 69; y <= 102; y++) {
    const k = (y - 69) / 33;
    const sx = 75 + k * 7.5;
    for (let w = -6; w <= 6; w++) {
      const px = Math.round(sx + w);
      let c;
      if (Math.abs(w) === 6 || y === 102) c = outD;
      else if (y >= 77 && y <= 88 && Math.abs(w) <= 2.2 - Math.abs(y - 82.5) * 0.28) c = leather[0];
      else c = pick(leather, 0.56 - w * 0.05 + (w < -2 ? 0.14 : 0), px, y, 0.2);
      setP(px, y, c, Math.abs(w) < 4 && y > 75 && y < 98 ? 1 : 0);
    }
  }

  // Stacked welt sole & compact heel block
  for (let y = 110; y <= 126; y++) {
    for (let x = 20; x <= 56; x++) {
      if (y === 110) setP(x, y, sole[3], 0);
      else if (y === 114 || y === 119) setP(x, y, sole[1], 0);
      else if (y >= 123) setP(x, y, sole[0], 0);
      else setP(x, y, pick(sole, x > 48 ? 0.24 : 0.52 - (y - 110) * 0.03, x, y, 0.2), 0);
    }
    if (y <= 119) {
      for (let x = 56; x <= 144 - (y > 117 ? 2 : 0); x++) {
        if (y === 110 && (x % 4 < 2)) setP(x, y, leather[4], 0);
        else if (y === 110) setP(x, y, sole[3], 0);
        else if (y >= 117) setP(x, y, sole[0], 0);
        else setP(x, y, pick(sole, 0.48 - (y - 111) * 0.05, x, y, 0.2), 0);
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
        sprite[i] = lit ? outL : (y > 105 ? outD : outM);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const toeLift = Math.max(0, Math.sin(ph)) * 0.088;
    const shinePos = ((t + 40) % N) / N * 165 + 48;
    const px0 = 36, py0 = 124;
    const ca = Math.cos(-toeLift), sa = Math.sin(-toeLift);

    const dx0 = Math.max(2, x0 - 10), dx1 = Math.min(size - 3, x1 + 10);
    const dy0 = Math.max(2, y0 - 16), dy1 = Math.min(size - 3, y1 + 8);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - py0;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - px0;
        const sx = Math.round(px0 + rx * ca + ry * sa);
        const sy = Math.round(py0 - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (glossMask[si] && shinePos > 90 && shinePos < 168) {
          const dist = Math.abs((sx + (sy - 80) * 0.85) - shinePos);
          if (dist < 7.0) c = dist < 3.0 ? glossW : glossM;
        }
        data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return loafers_hi;
},
function(){
const heelshoe_hi = (() => {
  // ハイヒール　12fps・48コマ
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

  const red = mk(["#420718","#700d24","#a11532","#cf2240","#eb445a","#fa7c8a","#ffc0c7","#fff2f4"]);
  const insole = mk(["#946b48","#bf9369","#e0bc91","#f5dcc0"]);
  const sole = mk(["#1f1014","#382026"]);
  const glossW = hex("#fffdf9"), glossM = hex("#ffd4dc");
  const outD = hex("#260a16"), outL = hex("#7d2238");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const glossMask = new Uint8Array(size * size);

  function setP(x, y, c, g = 0) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; glossMask[i] = g;
  }

  // Slender sculpted stiletto heel on left
  for (let y = 68; y <= 136; y++) {
    const u = (y - 68) / 68;
    const hw = 7.0 - u * 4.0;
    const hx = 41.5 - u * 2.5;
    for (let x = Math.floor(hx - hw); x <= Math.ceil(hx + hw); x++) {
      const lx = (x - hx) / hw;
      if (y >= 131) setP(x, y, sole[0], 0);
      else setP(x, y, pick(red, 0.54 - lx * 0.28 - u * 0.14, x, y, 0.2), 1);
    }
  }

  // Sweeping glossy red patent upper & pointed right-facing toe
  for (let x = 22; x <= 142; x++) {
    const u = (x - 22) / 120;
    let topY, botY;
    if (u < 0.25) topY = 34 + Math.pow(u / 0.25, 1.38) * 35;
    else if (u < 0.65) topY = 69 + Math.sin(((u - 0.25) / 0.4) * Math.PI * 0.72) * 38;
    else topY = 104 + Math.pow((u - 0.65) / 0.35, 1.25) * 24;

    if (u < 0.18) botY = 68 + (u / 0.18) * 5;
    else if (u < 0.62) botY = 73 + Math.sin(((u - 0.18) / 0.44) * Math.PI * 0.5) * 61;
    else botY = 134 - (u - 0.62) * 6;

    // Beige leather curved insole glimpsed inside low cut
    if (u >= 0.08 && u <= 0.67) {
      const innerTop = 39 + Math.pow(u / 0.67, 0.9) * 63;
      for (let y = Math.round(innerTop); y <= Math.round(topY + 3); y++) {
        if (y >= 34 && y < botY) {
          const lum = 0.72 - (y - innerTop) * 0.04;
          setP(x, y, pick(insole, lum, x, y, 0.22), 0);
        }
      }
    }

    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const ny = (y - topY) / Math.max(1, botY - topY);
      if (y >= botY - 3.2 && u > 0.2) { setP(x, y, sole[y >= botY - 1.4 ? 0 : 1], 0); continue; }
      let lum = 0.54 - ny * 0.34 - (x < 32 ? 0.16 : 0);
      if (ny < 0.25) lum += 0.16;
      if (u > 0.68 && ny < 0.4) lum += 0.18;
      // Crisp patent leather specular curve along upper vamp rim
      if (Math.abs(ny - 0.22) < 0.08 && u > 0.28 && u < 0.9) lum = 0.92;
      setP(x, y, pick(red, lum, x, y, 0.22), ny < 0.72 ? 1 : 0);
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

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const shinePos = 45 + (t / N) * 165;
    const px0 = 40, py0 = 135;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    const dx0 = Math.max(2, x0 - 12), dx1 = Math.min(size - 3, x1 + 12);
    const dy0 = Math.max(2, y0 - 14), dy1 = Math.min(size - 3, y1 + 10);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - py0;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - px0;
        const sx = Math.round(px0 + rx * ca + ry * sa);
        const sy = Math.round(py0 - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const si = sy * size + sx;
        let c = sprite[si];
        if (!c) continue;
        if (glossMask[si] && shinePos < 195) {
          const dist = Math.abs((sx + sy * 0.55) - shinePos);
          if (dist < 8.0) c = dist < 3.4 ? glossW : glossM;
        }
        data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return heelshoe_hi;
},
function(){
const geta_hi = (() => {
  // 下駄　12fps・48コマ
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

  const wood = mk(["#4f301a","#734828","#9e6b3f","#c48f5a","#deb078","#efd09e","#fce6be"]);
  const red = mk(["#4f0b1e","#82132e","#b51d3a","#de354b","#f7626e","#ffa1a6"]);
  const outW = hex("#261612"), outWL = hex("#613c24");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = 1;
  }

  // Two low paulownia wooden teeth (ha) under deck
  for (const tx of [44, 100]) {
    for (let y = 96; y <= 130; y++) {
      for (let x = tx; x <= tx + 18; x++) {
        const grain = Math.sin(y * 0.45 + Math.sin(x * 0.25)) * 0.08;
        let lum = 0.44 - ((x - tx) / 18) * 0.24 + grain;
        if (y <= 102) lum -= (102 - y) * 0.05;
        if (y >= 125) lum -= 0.14;
        setP(x, y, pick(wood, lum, x, y, 0.22));
      }
    }
  }

  // Top paulownia wood grain deck (3/4 view perspective)
  for (let y = 66; y <= 82; y++) {
    const k = (y - 66) / 16;
    const xL = 26 - k * 6.0;
    const xR = 136 + k * 6.0;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const grain = Math.sin(x * 0.14 + Math.sin(y * 0.4) * 1.4) * 0.10;
      const lum = (y === 66 ? 0.90 : 0.72) - ((x - xL) / (xR - xL)) * 0.12 + grain;
      setP(x, y, pick(wood, lum, x, y, 0.22));
    }
  }
  // Thick front side plank edge
  for (let y = 82; y <= 99; y++) {
    for (let x = 20; x <= 142; x++) {
      const grain = Math.sin(y * 0.55 + Math.sin(x * 0.08) * 2.5) * 0.08;
      let lum = 0.54 - ((x - 20) / 122) * 0.22 - ((y - 82) / 17) * 0.18 + grain;
      if (y === 82) lum = 0.88;
      setP(x, y, pick(wood, lum, x, y, 0.22));
    }
  }

  // Rear red fabric hanao strap peeking behind
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const sx = 56 + u * 62;
    const sy = 71 - Math.sin(u * Math.PI) * 25.0;
    for (let w = -4; w <= 4; w++) {
      setP(Math.round(sx), Math.round(sy + w), pick(red, 0.36 - w * 0.08, Math.round(sx), Math.round(sy + w), 0.2));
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
        sprite[i] = lit ? outWL : outW;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  // Foreground bold curved crimson hanao fabric strap + maetsubo toe post
  function buildStrap(bounce) {
    const sc = new Uint32Array(size * size);
    const so = new Uint8Array(size * size);
    for (let i = 0; i <= 64; i++) {
      const u = i / 64;
      const sx = 50 + u * 68;
      const sy = 76 - Math.sin(u * Math.PI) * (28.0 + bounce);
      for (let w = -6; w <= 6; w++) {
        const px = Math.round(sx), py = Math.round(sy + w);
        const lum = 0.56 - w * 0.08 + ((Math.abs(px + py) % 6 === 0) ? 0.08 : 0);
        sc[py * size + px] = pick(red, lum, px, py, 0.2);
        so[py * size + px] = 1;
      }
    }
    // Front toe knot post (maetsubo)
    const mx = 119, my = Math.round(74 - bounce * 0.35);
    for (let dy = -6; dy <= 9; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx / 5.5, dy / 8.0);
      if (d <= 1.0) {
        sc[(my + dy) * size + (mx + dx)] = pick(red, 0.62 - dx * 0.06 - dy * 0.05, mx + dx, my + dy, 0.2);
        so[(my + dy) * size + (mx + dx)] = 1;
      }
    }
    return { sc, so };
  }

  const outRed = hex("#380818");

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = -(Math.sin(ph) * 0.5 + 0.5) * 0.082;
    const bounce = Math.sin(ph) * 3.8;
    const { sc, so } = buildStrap(bounce);

    const px0 = 53, py0 = 130;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const dx0 = Math.max(2, x0 - 10), dx1 = Math.min(size - 3, x1 + 10);
    const dy0 = Math.max(2, 34), dy1 = Math.min(size - 3, y1 + 10);
    for (let y = dy0; y <= dy1; y++) {
      const ry = y - py0;
      const dr = y * size;
      for (let x = dx0; x <= dx1; x++) {
        const rx = x - px0;
        const sx = Math.round(px0 + rx * ca + ry * sa);
        const sy = Math.round(py0 - rx * sa + ry * ca);
        if (sx < 2 || sx >= size - 2 || sy < 2 || sy >= size - 2) continue;
        const si = sy * size + sx;
        let c = 0;
        if (so[si]) c = sc[si];
        else if (so[si - 1] || so[si + 1] || so[si - size] || so[si + size]) c = outRed;
        else c = sprite[si];
        if (c) data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return geta_hi;
},
function(){
const buckethat_hi = (() => {
  // バケットハット　12fps・48コマ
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
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const khaki = mk(["#302e1e","#4a472e","#696340","#8a8356","#ab9f6e","#c7bd8b","#dfd8ad","#f2eed0"]);
  const outD = hex("#1f1e14"), outL = hex("#575336");

  const cx = 82;
  const crCol = new Uint32Array(size * size), crOcc = new Uint8Array(size * size);
  const brCol = new Uint32Array(size * size), brOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Flat-topped tapered bucket crown (y: 34..86)
  for (let y = 34; y <= 84; y++) {
    const u = (y - 34) / 50;
    const hw = 37.5 + u * 6.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const curve = Math.round(nx * nx * 6.0);
      const py = y + curve;
      const twill = (((x + py) % 3) === 0 ? 0.032 : -0.015) + (hash2(x, py) - 0.5) * 0.04;
      let lum = 0.58 - nx * 0.28 + twill;
      if (y === 34 || y === 35) lum = 0.84 - nx * 0.16;
      else if (y >= 41 && y <= 43 && ((x % 4) < 2)) lum -= 0.18;
      else if (y >= 76) lum -= 0.24; // band seam
      else if (y === 75 && ((x % 4) < 2)) lum -= 0.18;
      setP(crCol, crOcc, x, py, pick(khaki, lum, x, py));
    }
  }
  // Tiny metal side ventilation eyelets
  for (const side of [-1, 1]) {
    const ex = cx + side * 26, ey = 61;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.0) setP(crCol, crOcc, ex + dx, ey + dy, d < 1.3 ? khaki[0] : khaki[d < 2.2 ? 5 : 1]);
    }
  }

  // Dark underside curve glimpsed beneath drooping brim
  for (let x = cx - 56; x <= cx + 56; x++) {
    const nx = (x - cx) / 56;
    const wy = Math.round(112 + (1 - nx * nx) * 10.5);
    for (let y = 96; y <= wy; y++) {
      const lum = Math.abs(nx) < 0.6 && y > 106 ? 0.06 : 0.20;
      setP(crCol, crOcc, x, y, pick(khaki, lum, x, y, 0.22));
    }
  }

  // Wide angled circular brim with fine concentric stitched rings!
  for (let y = 78; y <= 122; y++) {
    const u = (y - 78) / 44;
    const hw = 43.0 + Math.pow(u, 0.85) * 24.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const drop = Math.round((1 - nx * nx) * (10.5 * u));
      const py = y + drop;
      const twill = (((x + py) % 3) === 0 ? 0.03 : -0.014);
      let lum = 0.58 - nx * 0.28 + twill;
      const stitch = (y === 86 || y === 93 || y === 100 || y === 107 || y === 114);
      if (stitch && ((x % 4) < 2)) lum -= 0.24;
      if (y >= 119) lum += (nx < 0.2 ? 0.14 : -0.18);
      setP(brCol, brOcc, x, py, pick(khaki, lum, x, py));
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
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spCr = makeOutlined(crCol, crOcc);
  const spBr = makeOutlined(brCol, brOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (let y = spCr.y0; y <= spCr.y1; y++) {
      const sr = y * size;
      for (let x = spCr.x0; x <= spCr.x1; x++) {
        const c = spCr.col[sr + x]; if (c) data[sr + x] = c;
      }
    }
    // Gentle left-to-right billowing ripple along circular brim
    for (let y = spBr.y0; y <= spBr.y1; y++) {
      const u = clamp((y - 78) / 48, 0, 1);
      const sr = y * size;
      for (let x = spBr.x0; x <= spBr.x1; x++) {
        const c = spBr.col[sr + x];
        if (!c) continue;
        const nx = (x - cx) / 68;
        const dy = Math.round(Math.sin(ph - nx * 4.0) * 3.8 * Math.pow(u, 1.3));
        const ty = y + dy;
        if (ty >= 2 && ty < size - 2) data[ty * size + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return buckethat_hi;
},
function(){
const sunvisor_hi = (() => {
  // サンバイザー　12fps・48コマ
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

  const white = mk(["#677b9e","#8fa3c7","#b6c6e0","#d5e0f0","#ecf2fa","#ffffff"]);
  const blue = mk(["#102d6e","#19479c","#2868c7","#4791eb","#7cb9fc","#c2e3ff","#f5fbff"]);
  const outD = hex("#181f3b"), outL = hex("#4c6496");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const trimMask = new Uint8Array(size * size);

  function setP(x, y, c, isTrim = 0) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; trimMask[i] = isTrim;
  }

  // Open-top back headband curving behind hollow head cavity
  for (let x = 28; x <= 106; x++) {
    const nx = (x - 67) / 39;
    const yTop = 44 + Math.round(nx * nx * 12.0);
    for (let y = yTop; y <= yTop + 16; y++) {
      setP(x, y, pick(white, (y === yTop ? 0.62 : 0.34) - nx * 0.14, x, y, 0.22), 0);
    }
  }

  // 3/4 right-facing white headband wrapping front & left side with blue stripe!
  for (let a = 15; a <= 185; a += 0.35) {
    const rad = (a * Math.PI) / 180;
    const bx = 67 + Math.cos(rad) * 42.5;
    const by = 64 + Math.sin(rad) * 19.5;
    for (let h = -8; h <= 13; h++) {
      const px = Math.round(bx), py = Math.round(by + h);
      if (h >= 4 && h <= 7) {
        setP(px, py, pick(blue, a < 65 ? 0.28 : 0.62, px, py, 0.2), 1);
      } else {
        const lum = 0.72 - (h + 8) * 0.025 + (a > 120 ? 0.12 : -0.14);
        setP(px, py, pick(white, lum, px, py, 0.22), 0);
      }
    }
  }

  // Long sweeping curved visor bill projecting RIGHT-FORWARD with bold cobalt blue binding!
  for (let dy = -2; dy <= 41; dy++) {
    const u = clamp(dy / 41, 0, 1);
    const xL = 44 + Math.pow(u, 0.85) * 36.0;
    const xR = 104 + Math.sin(u * Math.PI * 0.78) * 40.5;
    const yRow = 73 + dy;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const nx = (x - xL) / Math.max(1, xR - xL);
      const isTrim = (xR - x) < 6.0 || dy >= 33 || (x - xL) < 5.0;
      if (isTrim) {
        const underLip = dy >= 38;
        const lum = underLip ? 0.20 : 0.58 - nx * 0.20 + (u > 0.75 ? 0.12 : 0);
        setP(x, yRow, pick(blue, lum, x, yRow, 0.22), 1);
      } else {
        const lum = 0.84 - nx * 0.24 - (dy < 3 ? 0.18 : 0);
        setP(x, yRow, pick(white, lum, x, yRow, 0.22), 0);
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

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4.2);
    const shineX = 36 + (t / N) * 124;

    for (let y = y0; y <= y1; y++) {
      const ty = y + bob;
      if (ty < 1 || ty >= size - 1) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        let c = sprite[sr + x];
        if (!c) continue;
        if (trimMask[sr + x]) {
          const dist = Math.abs(x - shineX);
          if (dist < 11.0) c = dist < 4.5 ? blue[6] : blue[5];
        }
        data[dr + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sunvisor_hi;
},
function(){
const earmuffs_hi = (() => {
  // イヤーマフ　12fps・48コマ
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

  const pink = mk(["#702b4b","#a84570","#d66c97","#f097ba","#fabfd6","#ffe3ee"]);
  const boa = mk(["#6e82a6","#92a6c9","#b7c7e2","#d5e0f0","#edf2fa","#ffffff"]);
  const outPink = hex("#381529"), outSlate = hex("#2d3652"), outL = hex("#7a4663");

  const cx = 82;

  function buildPad() {
    const LW = 76, LH = 84, ocx = 38, ocy = 42;
    const col = new Uint32Array(LW * LH), occ = new Uint8Array(LW * LH);
    for (let y = 0; y < LH; y++) {
      for (let x = 0; x < LW; x++) {
        const dx = x - ocx, dy = y - ocy;
        const ang = Math.atan2(dy, dx);
        const fluff = 1.0 + 0.085 * Math.sin(ang * 10) + 0.045 * Math.cos(ang * 17);
        const d = Math.hypot(dx / (26.0 * fluff), dy / (31.0 * fluff));
        if (d > 1.0) continue;
        // Plush faux-fur boa radial tufts
        const strand = Math.sin(ang * 16 + d * 4.5) * 0.12 + (hash2(x, y) - 0.5) * 0.12;
        const light = -dx * 0.02 - dy * 0.018;
        const lum = 0.68 + light + strand - (d > 0.84 ? 0.18 : 0);
        col[y * LH * 0 + y * LW + x] = pick(boa, lum, x, y, 0.28);
        occ[y * LW + x] = 1;
      }
    }
    const out = new Uint32Array(LW * LH);
    for (let y = 1; y < LH - 1; y++) {
      for (let x = 1; x < LW - 1; x++) {
        const i = y * LW + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - LW] || occ[i + LW]) out[i] = outSlate;
      }
    }
    return { out, LW, LH, ocx, ocy };
  }

  const pad = buildPad();

  function plot(x, y, c) {
    if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) data[y * size + x] = c;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const squeeze = (Math.sin(ph) * 0.5 + 0.5) * 5.8;
    const bounce = Math.sin(ph) * 0.04;

    // Temporary mask to outline arch cleanly
    const archRx = 50.0 - squeeze * 0.7;
    const archRy = 52.0 + squeeze * 0.35;
    const archOcc = new Uint8Array(size * size);
    const archCol = new Uint32Array(size * size);
    for (let a = 180; a <= 360; a += 0.35) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * archRx;
      const by = 84 + Math.sin(rad) * archRy;
      for (let th = -5.5; th <= 5.5; th += 0.6) {
        const px = Math.round(bx + Math.cos(rad) * th);
        const py = Math.round(by + Math.sin(rad) * th);
        if (px < 3 || px >= size - 3 || py < 3 || py >= size - 3) continue;
        const lum = 0.56 - (th / 5.5) * 0.28 - (a > 320 ? 0.16 : 0) + (a < 275 && th < -2 ? 0.16 : 0);
        archCol[py * size + px] = pick(pink, lum, px, py, 0.22);
        archOcc[py * size + px] = 1;
      }
    }
    // Small pink swivel brackets attaching to pads
    for (const side of [-1, 1]) {
      const brX = Math.round(cx + side * (44.0 - squeeze) + side * 12);
      for (let dy = -9; dy <= 9; dy++) for (let dx = -5; dx <= 5; dx++) {
        const px = brX + dx, py = 74 + dy;
        archCol[py * size + px] = pick(pink, 0.54 - dx * 0.08, px, py, 0.2);
        archOcc[py * size + px] = 1;
      }
    }
    // Blit outlined pink arch
    for (let y = 18; y < 98; y++) {
      for (let x = 20; x < 144; x++) {
        const i = y * size + x;
        if (archOcc[i]) data[i] = archCol[i];
        else if (archOcc[i - 1] || archOcc[i + 1] || archOcc[i - size] || archOcc[i + size]) {
          data[i] = (archOcc[i + 1] || archOcc[i + size]) ? outL : outPink;
        }
      }
    }

    // Blit plump white faux-fur boa ear pads squeezing softly inward/outward!
    const scX = 1 + bounce, scY = 1 - bounce * 0.8;
    for (const side of [-1, 1]) {
      const pcx = cx + side * (43.5 - squeeze);
      const pcy = 100;
      const dx0 = Math.max(2, Math.floor(pcx - 36)), dx1 = Math.min(size - 3, Math.ceil(pcx + 36));
      const dy0 = Math.max(2, Math.floor(pcy - 40)), dy1 = Math.min(size - 3, Math.ceil(pcy + 40));
      for (let y = dy0; y <= dy1; y++) {
        const sy = Math.round(pad.ocy + (y - pcy) / scY);
        if (sy < 0 || sy >= pad.LH) continue;
        for (let x = dx0; x <= dx1; x++) {
          const sx = Math.round(pad.ocx + (x - pcx) / scX);
          if (sx < 0 || sx >= pad.LW) continue;
          const c = pad.out[sy * pad.LW + sx];
          if (c) plot(x, y, c);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return earmuffs_hi;
},
function(){
const bowtie_hi = (() => {
  // 蝶ネクタイ　12fps・48コマ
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

  const satin = mk(["#420718","#700d24","#a11532","#cf2240","#eb445a","#fa7c8a","#ffc0c7","#fff2f4"]);
  const outD = hex("#260a16"), outL = hex("#7d2238");
  const sparkW = hex("#ffffff");

  const cx = 82, cy = 82;

  function buildWing(side) {
    const LW = 70, LH = 92;
    const col = new Uint32Array(LW * LH), occ = new Uint8Array(LW * LH);
    for (let y = 0; y < LH; y++) {
      const dy = y - 46;
      for (let x = 0; x < LW; x++) {
        const adx = x; // 0 = knot edge, 62 = wing tip
        if (adx < 4 || adx > 62) continue;
        const u = (adx - 4) / 58;
        const halfH = 11.0 + Math.pow(u, 0.72) * 28.0 - (u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2.0) * 14.0 : 0);
        if (Math.abs(dy) > halfH) continue;
        const ny = dy / Math.max(1, halfH);
        // Deep sculpted satin pleats radiating from central knot!
        const p1 = Math.exp(-Math.pow((ny - 0.28) / 0.14, 2)) * (1 - u * 0.45);
        const p2 = Math.exp(-Math.pow((ny + 0.34) / 0.12, 2)) * (1 - u * 0.45);
        let lum = 0.56 - ny * 0.26 - (side > 0 ? 0.08 : 0) - p1 * 0.38 - p2 * 0.30;
        if (ny < -0.25 && u > 0.15 && u < 0.85) lum += 0.24 * (1 - Math.abs(ny + 0.55) * 1.4);
        if (u < 0.14) lum -= (0.14 - u) * 2.2;
        col[y * LW + x] = pick(satin, lum, x, y, 0.22);
        occ[y * LW + x] = 1;
      }
    }
    const out = new Uint32Array(LW * LH);
    for (let y = 1; y < LH - 1; y++) {
      for (let x = 1; x < LW - 1; x++) {
        const i = y * LW + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - LW] || occ[i + LW]) out[i] = y > 48 ? outD : outL;
      }
    }
    return { out, LW, LH };
  }

  const wingL = buildWing(-1);
  const wingR = buildWing(1);

  // Pinched central satin knot band
  const knotW = 30, knotH = 38;
  const kOut = new Uint32Array(knotW * knotH);
  const kOcc = new Uint8Array(knotW * knotH);
  const kCol = new Uint32Array(knotW * knotH);
  for (let y = 0; y < knotH; y++) {
    const dy = y - 19, ny = dy / 17;
    const hw = 12.2 - ny * ny * 2.4;
    for (let x = 0; x < knotW; x++) {
      const dx = x - 15;
      if (Math.abs(dx) > hw || Math.abs(dy) > 16.5) continue;
      let lum = 0.58 - dx * 0.025 - dy * 0.032;
      if (ny < -0.25 && dx < 3) lum += 0.24;
      if (Math.abs(dy) < 12 && Math.abs(dx) < hw - 2 && Math.sin(dy * 0.55) < -0.5) lum -= 0.14;
      kCol[y * knotW + x] = pick(satin, lum, x, y, 0.2);
      kOcc[y * knotW + x] = 1;
    }
  }
  for (let y = 1; y < knotH - 1; y++) {
    for (let x = 1; x < knotW - 1; x++) {
      const i = y * knotW + x;
      if (kOcc[i]) kOut[i] = kCol[i];
      else if (kOcc[i - 1] || kOcc[i + 1] || kOcc[i - knotW] || kOcc[i + knotW]) kOut[i] = outD;
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const scX = 1.0 + Math.sin(ph) * 0.095;
    const scY = 1.0 + Math.sin(ph) * 0.055;

    for (const [sp, side] of [[wingL, -1], [wingR, 1]]) {
      for (let dy = -48; dy <= 48; dy++) {
        const sy = Math.round(46 + dy / scY);
        if (sy < 0 || sy >= sp.LH) continue;
        for (let adx = 4; adx <= 68; adx++) {
          const sx = Math.round(adx / scX);
          if (sx < 0 || sx >= sp.LW) continue;
          const c = sp.out[sy * sp.LW + sx];
          if (c) plot(cx + side * adx, cy + dy, c);
        }
      }
    }

    for (let y = 0; y < knotH; y++) {
      for (let x = 0; x < knotW; x++) {
        const c = kOut[y * knotW + x];
        if (c) plot(cx - 15 + x, cy - 19 + y, c);
      }
    }

    const sp = t % 24;
    if (sp >= 5 && sp <= 13) {
      const r = sp >= 7 && sp <= 11 ? 6 : 3;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) <= 2 ? sparkW : satin[5];
        plot(cx - 3 + k, cy - 6, c); plot(cx - 3, cy - 6 + k, c);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bowtie_hi;
}
]);
