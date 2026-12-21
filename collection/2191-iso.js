window.pixelBatch("2191-iso",[
function(){
const frameskip_iso = (() => {
  // コマ送り　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#101222",
    n: "#1c223a", N: "#303a5c", M: "#54628e", L: "#8898c6",
    s: "#c2d2e8", S: "#deebf8",
    b: "#123080", B: "#1a56c6", C: "#2a8ef4", H: "#74ceff", W: "#d8f6ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [42 + lx * 0.94 - lz * 0.78, 39 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    const pitch = 11.5;
    let holeShift = 0, triNudge = 0, flash = 0;
    if (t >= 10 && t < 24) {
      const u = smoothStep((t - 10) / 14);
      holeShift = u * pitch;
      triNudge = Math.sin(u * Math.PI) * 2.5;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 31) {
      flash = Math.max(0, 1 - (t - 24) / 7) * 0.65;
    }

    // 1. Thick extruded 3D slate-navy filmstrip frame slab (integer step loop hits exact lz=0!)
    for (let s = 0; s <= 5; s++) {
      const lz = -6.5 + s * 1.3;
      const isFront = s === 5;
      for (let ly = -23; ly <= 23; ly += 0.8) {
        for (let lx = -29; lx <= 29; lx += 0.8) {
          if (!inRR(lx, ly, -28, -22, 28, 22, 4)) continue;
          const inRail = Math.abs(ly) >= 12 || Math.abs(lx) >= 25.5;
          // Punch-through transparent sprocket perforations shifting right by 1 pitch
          if (Math.abs(ly) >= 14 && Math.abs(ly) <= 19 && Math.abs(lx) <= 25.5) {
            const modX = (((lx + 25.5 - holeShift) % pitch) + pitch) % pitch;
            if (modX >= 2.0 && modX <= 7.5) continue;
          }
          const isEdge = !isFront && (Math.abs(lx) > 26.5 || Math.abs(ly) > 20.5);
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) {
            c = ly < -14 ? "M" : "n";
          } else if (inRail) {
            c = ly < -20 ? "L" : ly < -13 || (ly > 11 && ly < 13.5) ? "M" : ly > 19 ? "n" : "N";
          } else {
            c = (ly < -9 || lx < -22) ? "s" : "S";
          }
          put(c, sx, sy, lz * 2.0 + lx * 0.1 - ly * 0.05);
        }
      }
    }

    // 2. Bold floating 3D vivid blue play triangle hovering cleanly in front
    const ax = -11 + triNudge, ay = -15, bx = -11 + triNudge, by = 15, cx = 16 + triNudge, cy = 0;
    for (let s = 0; s <= 4; s++) {
      const lz = 2.0 + s * 1.1;
      const isFront = s === 4;
      for (let ly = -16; ly <= 16; ly += 0.78) {
        for (let lx = -12 + triNudge; lx <= 17 + triNudge; lx += 0.78) {
          if (!inTri(lx, ly, ax, ay, bx, by, cx, cy)) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = ly < -4 ? "B" : "b";
          else {
            const isTop = !inTri(lx, ly - 1.8, ax, ay, bx, by, cx, cy);
            const isLeft = lx < ax + 1.8;
            c = (isTop && ly < 0) || isLeft ? "H" : ly > 6 ? "B" : "C";
            if (flash > 0.25 && (isTop || isLeft || (lx > 0 && ly < 2))) c = flash > 0.55 ? "W" : "H";
            else if (isTop && lx < 2 && ly < -6) c = "W";
          }
          put(c, sx, sy, 10 + lz * 2.0);
          if (isFront && (!inTri(lx - 1.0, ly, ax, ay, bx, by, cx, cy) || !inTri(lx + 1.0, ly, ax, ay, bx, by, cx, cy) || !inTri(lx, ly + 1.0, ax, ay, bx, by, cx, cy))) {
            put("K", sx, sy, 9.5 + lz * 2.0);
          }
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frameskip_iso;
},
function(){
const slowmotion_iso = (() => {
  // スロー再生　12fps・48コマ
  const size = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e1224",
    n: "#162248", N: "#223a76", M: "#3e66b0", L: "#6298e0",
    g: "#30aaf0", G: "#88e2ff", W: "#e6faff",
    b: "#185cac", B: "#2a98e2", C: "#52cefc", H: "#9cecff", Q: "#eefcff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [42 + lx * 0.94 - lz * 0.78, 40 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    const rOut = 28.0, rIn = 20.6, numD = 5;
    const dashStep = (t / N) * (numD + 1.5);

    // 1. Extruded 3D navy circular ring (solid right half, 5 sequential-glow dashes left half)
    for (let lz = -5.5; lz <= 0; lz += 1.35) {
      const isFront = lz > -0.7;
      for (let ly = -27; ly <= 27; ly += 0.85) {
        for (let lx = -27; lx <= 27; lx += 0.85) {
          const r = Math.hypot(lx, ly);
          if (r < rIn || r > rOut) continue;
          let ang = Math.atan2(ly, lx);
          if (ang < -Math.PI / 2) ang += TAU;
          let lit = 0;
          if (ang > Math.PI / 2) {
            const slotF = ((ang - Math.PI / 2) / Math.PI) * numD;
            const slotI = Math.floor(slotF);
            const frac = slotF - slotI;
            if (frac < 0.16 || frac > 0.84) continue;
            const d = Math.abs(slotI - (dashStep - 0.3));
            lit = d < 0.72 ? 2 : (d < 1.35 || slotI < Math.floor(dashStep)) ? 1 : 0;
          }
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = lit > 0 ? "g" : "n";
          else if (lit === 2) c = ly < 6 ? "W" : "G";
          else if (lit === 1) c = ly < 0 ? "G" : "g";
          else c = (ly < -10 && r > rOut - 2.2) ? "L" : ly < -2 ? "M" : ly > 12 ? "n" : "N";
          put(c, sx, sy, lz * 2.0 + lx * 0.1 - ly * 0.05);
        }
      }
    }

    // 2. Center floating 3D sky-cyan right-pointing play triangle
    const sheen = -14 + (t / N) * 32;
    const ax = -8.5, ay = -13, bx = -8.5, by = 13, cx = 14.5, cy = 0;
    for (let lz = 0.8; lz <= 5.5; lz += 1.15) {
      const isFront = lz > 4.6;
      for (let ly = -14; ly <= 14; ly += 0.8) {
        for (let lx = -9; lx <= 15; lx += 0.8) {
          if (!inTri(lx, ly, ax, ay, bx, by, cx, cy)) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = ly < -2 ? "B" : "b";
          else {
            const isTop = !inTri(lx, ly - 1.8, ax, ay, bx, by, cx, cy);
            c = (isTop || lx < ax + 1.8) ? "H" : ly > 5 ? "B" : "C";
            if (Math.abs(lx + ly * 0.4 - sheen) < 2.4 && ly < 4) c = "Q";
          }
          put(c, sx, sy, 8 + lz * 2.0);
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slowmotion_iso;
},
function(){
const audiowave_iso = (() => {
  // 音声波形　12fps・48コマ
  const size = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e1830", n: "#203e72", N: "#4c86c6",
    b: "#1658a8", B: "#2894e0", C: "#4acafa", H: "#9aeaff", W: "#e8fcff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [42 + lx * 0.94 - lz * 0.78, 40 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;

    // 1. Crisp 3D extruded horizontal center baseline bar (no box/speaker)
    for (let lz = -3.5; lz <= 0.5; lz += 1.0) {
      for (let ly = -1.2; ly <= 1.2; ly += 0.8) {
        for (let lx = -29; lx <= 29; lx += 0.9) {
          const [sx, sy] = toIso(lx, ly, lz);
          put(lz > -0.3 && ly < 0 ? "N" : "n", sx, sy, lz * 1.5);
        }
      }
    }

    // 2. Seven thick rounded 3D vertical sky-cyan capsule bars pulsing left -> right (integer step loop!)
    for (let i = 0; i < 7; i++) {
      const bx = -26.1 + i * 8.7;
      const w = 0.5 + 0.5 * Math.sin(i * 0.85 - phase);
      const w2 = 0.5 + 0.5 * Math.sin(i * 1.45 - phase * 2 + 0.8);
      const crest = w * 0.72 + w2 * 0.28;
      const halfH = Math.round(5.5 + crest * 19.5);
      const r = 1.9;

      for (let s = 0; s <= 4; s++) {
        const lz = -3.8 + s * 1.3;
        const isFront = s === 4;
        for (let ly = -halfH; ly <= halfH; ly += 0.8) {
          for (let lx = bx - r; lx <= bx + r; lx += 0.8) {
            const dyCap = ly < -halfH + r ? (-halfH + r - ly) : ly > halfH - r ? (ly - (halfH - r)) : 0;
            if (Math.hypot(lx - bx, dyCap) > r + 0.2) continue;
            const [sx, sy] = toIso(lx, ly, lz);
            let c;
            if (!isFront) c = ly < 0 ? "B" : "b";
            else {
              const rx = lx - bx;
              c = rx > 1.0 || ly > halfH - 2 ? "b" : rx > 0.3 ? "B" : rx < -0.9 ? "H" : "C";
              if (ly <= -halfH + 2.4 && rx < 0.3 && crest > 0.58) c = "W";
              else if (ly <= -halfH + 1.4 && rx < 0) c = "H";
            }
            put(c, sx, sy, 3 + lz * 2.0 + i * 0.05);
          }
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return audiowave_iso;
},
function(){
const switchcamera_iso = (() => {
  // カメラ切り替え　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e101e",
    n: "#161c38", N: "#222e58", M: "#384c84", L: "#627ebc",
    d: "#0c1226", D: "#141e3a",
    w: "#8a9ec2", C: "#d8e4f6", W: "#ffffff",
    o: "#38445c", O: "#587688",
    g: "#22b260", G: "#76f692", Q: "#ecffe8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 39 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let rot = 0, lamp = 0;
    if (t >= 8 && t < 26) rot = smoothStep((t - 8) / 18) * Math.PI;
    else if (t >= 26 && t < 42) { rot = Math.PI; lamp = Math.sin(((t - 26) / 16) * Math.PI); }

    const inBody = (lx, ly) =>
      inRR(lx, ly, -26, -15, 26, 20, 6) ||
      (ly >= -22 && ly <= -13 && Math.abs(lx) <= 10 + (ly + 22) * 0.45) ||
      (ly >= -18 && ly <= -14 && lx >= -20 && lx <= -14);

    // 1. Thick extruded 3D navy camera housing slab
    for (let lz = -7.5; lz <= 0; lz += 1.5) {
      const isFront = lz > -0.7;
      for (let ly = -23; ly <= 21; ly += 0.9) {
        for (let lx = -27; lx <= 27; lx += 0.9) {
          if (!inBody(lx, ly)) continue;
          const isEdge = !isFront && (!inBody(lx - 1.5, ly) || !inBody(lx + 1.5, ly) || !inBody(lx, ly - 1.5) || !inBody(lx, ly + 1.5));
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = ly < -14 ? "M" : "n";
          else if (ly < -19 && Math.abs(lx) < 9) c = "L";
          else if (ly < -13) c = "M";
          else if (ly > 17) c = "n";
          else if (lx < -23) c = "M";
          else c = "N";
          put(c, sx, sy, lz * 2.0 + lx * 0.1 - ly * 0.05);
        }
      }
    }

    // 2. Dark recessed circular lens bezel & center
    const lcy = 2.5, lensR = 14.5;
    for (let ly = lcy - 16; ly <= lcy + 16; ly += 0.8) {
      for (let lx = -16; lx <= 16; lx += 0.8) {
        const d = Math.hypot(lx, ly - lcy);
        if (d > lensR + 1.1) continue;
        const [sx, sy] = toIso(lx, ly, d > lensR ? 0.6 : 0.2);
        put(d > lensR ? "K" : (d < lensR - 1.5 && ly > lcy - 6 ? "D" : "d"), sx, sy, 1.5);
      }
    }

    // 3. Two curved 3D white swap arrows rotating 180 degrees
    const arcR = 9.5;
    for (let k = 0; k < 2; k++) {
      const baseA = rot + k * Math.PI;
      const a0 = baseA - 2.38, a1 = baseA - 0.56;
      for (let i = 0; i <= 32; i++) {
        const a = a0 + ((a1 - a0) * i) / 32;
        const ax = Math.cos(a) * arcR, ay = lcy + Math.sin(a) * arcR;
        for (let dy = -2; dy <= 2; dy += 0.9) {
          for (let dx = -2; dx <= 2; dx += 0.9) {
            if (Math.hypot(dx, dy) > 2.1) continue;
            const [sx, sy] = toIso(ax + dx, ay + dy, 1.2);
            put(dy > 1 ? "w" : ay > lcy + 2 ? "C" : "W", sx, sy, 4.0);
          }
        }
      }
      const tipX = Math.cos(a1 + 0.34) * arcR, tipY = lcy + Math.sin(a1 + 0.34) * arcR;
      const bX = Math.cos(a1 - 0.14) * (arcR + 4.3), bY = lcy + Math.sin(a1 - 0.14) * (arcR + 4.3);
      const cX = Math.cos(a1 - 0.14) * (arcR - 4.3), cY = lcy + Math.sin(a1 - 0.14) * (arcR - 4.3);
      for (let ly = lcy - 15; ly <= lcy + 15; ly += 0.8) {
        for (let lx = -15; lx <= 15; lx += 0.8) {
          if (!inTri(lx, ly, tipX, tipY, bX, bY, cX, cY)) continue;
          const [sx, sy] = toIso(lx, ly, 1.4);
          put(ly > lcy + 3 ? "C" : "W", sx, sy, 4.2);
        }
      }
    }

    // 4. Upper-right emerald LED indicator lamp
    const ex = 19, ey = -9;
    for (let dy = -3; dy <= 3; dy += 0.8) {
      for (let dx = -3; dx <= 3; dx += 0.8) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const [sx, sy] = toIso(ex + dx, ey + dy, 1.0);
        let c = lamp > 0.2 ? (d <= 1.2 ? "Q" : d <= 2.3 ? "G" : lamp > 0.55 ? "g" : "K") : (d <= 2.2 ? (dx < -0.5 && dy < -0.5 ? "O" : "o") : "K");
        put(c, sx, sy, 5.0);
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return switchcamera_iso;
},
function(){
const mirrorhorizontal_iso = (() => {
  // 左右反転　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#10162a", n: "#2a365c", N: "#627aae",
    b: "#12388a", B: "#1c66d4", C: "#349ef8", H: "#7ed4ff",
    p: "#acc6e4", P: "#d2e4f6", W: "#eef6ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);
  const bayer = [0, 2, 3, 1];

  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 40 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  function drawPrism(ax, ay, bx, by, cx, cy, isLeft, fillP, active) {
    const xMin = isLeft ? -29 : 5.5, xMax = isLeft ? -5.5 : 29;
    const span = xMax - xMin;
    for (let s = 0; s <= 4; s++) {
      const lz = -5.6 + s * 1.4;
      const isFront = s === 4;
      for (let ly = -22; ly <= 22; ly += 0.85) {
        for (let lx = xMin - 1; lx <= xMax + 1; lx += 0.85) {
          if (!inTri(lx, ly, ax, ay, bx, by, cx, cy)) continue;
          const uAxis = isLeft ? (xMax - lx) / span : (lx - xMin) / span;
          const level = fillP - uAxis;
          const th = (bayer[((Math.round(ly + 40) & 1) << 1) | (Math.round(lx + 40) & 1)] + 0.5) / 4;
          const isBlue = level > 0.22 ? true : level < -0.18 ? false : ((level + 0.18) / 0.40) > th;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = isBlue ? (ly < 0 ? "B" : "b") : "p";
          else if (isBlue) c = ly > 18 ? "b" : !inTri(lx, ly - 1.6, ax, ay, bx, by, cx, cy) ? "H" : (Math.abs(level) < 0.14 && active ? "H" : "C");
          else c = ly > 18 ? "p" : !inTri(lx, ly - 1.6, ax, ay, bx, by, cx, cy) ? "W" : "P";
          put(c, sx, sy, lz * 2.0 + lx * 0.1);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let leftF = 1, rightF = 0, pulse = 0;
    if (t < 6) { leftF = 1; rightF = 0; }
    else if (t < 20) { const u = smoothStep((t - 6) / 14); leftF = 1 - u; rightF = u; pulse = Math.sin(u * Math.PI); }
    else if (t < 28) { leftF = 0; rightF = 1; }
    else if (t < 42) { const u = smoothStep((t - 28) / 14); leftF = u; rightF = 1 - u; pulse = Math.sin(u * Math.PI); }

    // Two facing 3D right-angle triangular prisms
    drawPrism(-5.5, -21, -5.5, 20, -28.5, 20, true, leftF, pulse > 0.1);
    drawPrism(5.5, -21, 5.5, 20, 28.5, 20, false, rightF, pulse > 0.1);

    // 3D dashed vertical center reflection axis
    for (let d = 0; d < 5; d++) {
      const y0 = -24 + d * 10.2, y1 = y0 + 5.6;
      const lit = pulse > 0.45 && (d === Math.floor((t / 3) % 5) || pulse > 0.8);
      for (let s = 0; s <= 3; s++) {
        const lz = -3.5 + s * 1.5;
        for (let ly = y0; ly <= y1; ly += 0.9) {
          for (let lx = -1.6; lx <= 1.6; lx += 0.9) {
            const [sx, sy] = toIso(lx, ly, lz);
            put(s === 3 ? (lit ? "H" : "N") : "n", sx, sy, 2 + lz * 1.5);
          }
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mirrorhorizontal_iso;
},
function(){
const distribute_iso = (() => {
  // 均等に配置　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e1222",
    n: "#161c38", N: "#24305c", M: "#425690", L: "#6884c6",
    b: "#123484", B: "#1c60ce", C: "#3498f6", H: "#7ed4ff", W: "#d6f6ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 40 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  function drawBlock(x0, x1, y0, y1, isGuide, glow) {
    for (let lz = -5.5; lz <= 0; lz += 1.3) {
      const isFront = lz > -0.7;
      for (let ly = y0; ly <= y1; ly += 0.9) {
        for (let lx = x0; lx <= x1; lx += 0.9) {
          const isEdge = !isFront && (lx < x0 + 1.2 || lx > x1 - 1.2 || ly < y0 + 1.2 || ly > y1 - 1.2);
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (isGuide) {
            c = !isFront ? (ly < y0 + 2 ? "M" : "n") : (ly < y0 + 1.5 ? "L" : lx < x0 + 1 ? "M" : ly > y1 - 2 ? "n" : "N");
          } else {
            c = !isFront ? (ly < y0 + 2 ? "C" : "b") : (ly > y1 - 2 ? "b" : lx > x1 - 1.1 ? "B" : (ly < y0 + 1.6 || lx < x0 + 1.1) ? "H" : "C");
            if (glow > 0.1) {
              if (glow > 0.6) c = ly > y1 - 2 ? "B" : (ly < y0 + 5 || lx < x0 + 1.1) ? "W" : "H";
              else c = ly > y1 - 2 ? "B" : (ly < y0 + 2 || lx < x0 + 1.1) ? "W" : "H";
            }
          }
          put(c, sx, sy, lz * 2.0 + lx * 0.1 - ly * 0.05);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let align = 0, glow = 0;
    if (t < 6) align = 0;
    else if (t < 20) align = smoothStep((t - 6) / 14);
    else if (t < 34) { align = 1; glow = Math.sin(((t - 20) / 14) * Math.PI); }
    else if (t < 46) align = 1 - smoothStep((t - 34) / 12);

    // 1. Left & right dark-navy vertical reference guide bars
    drawBlock(-26, -22, -23, 23, true, 0);
    drawBlock(22, 26, -23, 23, true, 0);

    // 2. Three vertical 3D blue blocks of distinct heights aligning to equal spacing
    const lx = -19 + (-16.5 - (-19)) * align;
    const mx = -8.5 + (-4 - (-8.5)) * align;
    const rx = 11.5 + (8.5 - 11.5) * align;

    drawBlock(lx, lx + 8, -16, 16, false, 0);     // medium-tall
    drawBlock(mx, mx + 8, -22, 22, false, glow);  // tallest (highlights!)
    drawBlock(rx, rx + 8, -12, 12, false, 0);     // shortest

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return distribute_iso;
},
function(){
const bringfront_iso = (() => {
  // 最前面に移動　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#101426",
    w: "#8ea0c0", W2: "#c2d0e8", W3: "#eaf0fa", W: "#ffffff",
    b: "#123486", B: "#1c62d0", C: "#3298f6", H: "#7ad0ff", S: "#def8ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 41 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  function drawTile(cx, cy, zBase, isBlue, sheenPos, sepBias) {
    const h = 15.5, r = 5.5;
    for (let lz = zBase - 4.8; lz <= zBase; lz += 1.2) {
      const isFront = lz > zBase - 0.65;
      for (let ly = cy - h; ly <= cy + h; ly += 0.85) {
        for (let lx = cx - h; lx <= cx + h; lx += 0.85) {
          if (!inRR(lx, ly, cx - h, cy - h, cx + h, cy + h, r)) continue;
          const isEdge = !inRR(lx, ly, cx - h + 1.4, cy - h + 1.4, cx + h - 1.4, cy + h - 1.4, Math.max(1, r - 1.4));
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) {
            c = isBlue ? (ly < cy - 5 ? "B" : "b") : (ly < cy - 5 ? "W2" : "w");
          } else if (isBlue) {
            c = (isEdge && (ly < cy || lx < cx)) ? "H" : (isEdge && ly > cy + 6) ? "b" : "C";
            if (sheenPos >= 0 && Math.abs((lx - cx) + (ly - cy) * 0.7 - (sheenPos - 20)) < 3.4) c = "S";
          } else {
            c = (isEdge && ly > cy + 8) ? "W2" : (lx > cx + 10 && ly > cy) ? "W3" : "W";
          }
          put(c, sx, sy, sepBias + lz * 2.5 + lx * 0.05);
        }
      }
    }
    // Thin crisp separator outline around front tile when overlapping
    for (let ly = cy - h - 1; ly <= cy + h + 1; ly += 0.8) {
      for (let lx = cx - h - 1; lx <= cx + h + 1; lx += 0.8) {
        if (inRR(lx, ly, cx - h, cy - h, cx + h, cy + h, r)) continue;
        if (inRR(lx, ly, cx - h - 1.1, cy - h - 1.1, cx + h + 1.1, cy + h + 1.1, r + 1.1)) {
          const [sx, sy] = toIso(lx, ly, zBase);
          put("K", sx, sy, sepBias + zBase * 2.5 - 0.1);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let bx = 6, by = -7, bFront = false, sheenPos = -20;
    if (t < 7) { bx = 6; by = -7; bFront = false; }
    else if (t < 18) { const u = smoothStep((t - 7) / 11); bx = 6 + 6 * u; by = -7 - 5.5 * u; bFront = false; }
    else if (t < 30) { const u = smoothStep((t - 18) / 12); bx = 12 - 6 * u; by = -12.5 + 5.5 * u; bFront = true; sheenPos = u * 48; }
    else if (t < 39) { bx = 6; by = -7; bFront = true; }
    else { const u = smoothStep((t - 39) / 9); bx = 6 + Math.sin(u * Math.PI) * 5.5; by = -7 - Math.sin(u * Math.PI) * 4.5; bFront = u < 0.45; }

    if (bFront) {
      drawTile(-7, 6, -3.5, false, -20, 0);
      drawTile(bx, by, 3.8, true, sheenPos, 15);
    } else {
      drawTile(bx, by, -5.0, true, -20, 0);
      drawTile(-7, 6, 1.8, false, -20, 15);
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bringfront_iso;
},
function(){
const handpan_iso = (() => {
  // 手のひらツール　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#161a30",
    d: "#889cc0", D: "#bacce8", M: "#e4ecf8", W: "#ffffff",
    c: "#4c6ca8", C: "#7aa4e0"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [43 + lx * 1.06 - lz * 0.86, 44 + ly * 1.06 + lx * 0.18 - lz * 0.48];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }
  function lerp(a, b, u) { return a + (b - a) * u; }

  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, isSeam, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(6, Math.ceil(len * 1.15));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r || (r > 1.5 && d2 < (r - 1.35) * (r - 1.35))) continue;
            const [sx, sy] = toIso(cx + dx, cy + dy, cz + dz);
            const c = dz < -0.35 * r || dy > 0.6 * r ? "d" : (dy > 0.15 * r || dx > 0.55 * r) ? "D" : dz > 0.25 * r || dy < -0.3 * r ? "W" : "M";
            put(c, sx, sy, dBias + (cz + dz) * 1.5 + (cx + dx) * 0.1);
          }
        }
      }
    }
    if (isSeam) {
      // Subtle edge crease behind finger
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
        const r = r0 + (r1 - r0) * u;
        const [sx, sy] = toIso(cx + r * 0.85, cy + r * 0.3, cz - r * 0.5);
        put("K", sx, sy, dBias + (cz - r * 0.5) * 1.5 - 0.1);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let curl = 0, ox = -2, oy = 0;
    if (t < 9) { curl = 0; ox = -2; oy = 0; }
    else if (t < 17) { curl = smoothStep((t - 9) / 8); ox = -2; oy = curl * 2.5; }
    else if (t < 30) { const u = smoothStep((t - 17) / 13); curl = 1; ox = -2 + u * 8; oy = 2.5 - Math.sin(u * Math.PI); }
    else if (t < 38) { curl = 1 - smoothStep((t - 30) / 8); ox = 6; oy = curl * 2.5; }
    else { const u = smoothStep((t - 38) / 10); curl = 0; ox = 6 - u * 8; oy = 0; }

    // 1. Plump 3D white gloved palm
    for (let lz = -3.8; lz <= 1.2; lz += 1.2) {
      for (let ly = -8 + curl * 2; ly <= 10; ly += 0.9) {
        for (let lx = -10; lx <= 11; lx += 0.9) {
          if (Math.hypot(Math.max(0, Math.abs(lx - 0.5) - 4.5), Math.max(0, Math.abs(ly - 1) - 3.5)) > 6.5) continue;
          const [sx, sy] = toIso(ox + lx, oy + ly, lz);
          const c = lz < -1.5 ? "d" : ly > 7 ? "D" : lx > 9 ? "M" : "W";
          put(c, sx, sy, 2 + lz * 1.6);
        }
      }
    }

    // 2. Glove wrist cuff with crisp blue-slate accent stripe
    for (let lz = -3.5; lz <= 1.5; lz += 1.2) {
      for (let ly = 10; ly <= 19; ly += 0.9) {
        for (let lx = -8.5; lx <= 9.5; lx += 0.9) {
          if (Math.hypot(Math.max(0, Math.abs(lx - 0.5) - 5.5), Math.max(0, Math.abs(ly - 14.5) - 1.8)) > 3.2) continue;
          const [sx, sy] = toIso(ox + lx, oy + ly, lz);
          const c = ly < 11 ? "K" : ly >= 17.2 ? "d" : (ly >= 12.2 && ly <= 14.0) ? (lx < 2 ? "C" : "c") : lz < -1 ? "d" : lx > 6.5 ? "D" : "W";
          put(c, sx, sy, 3 + lz * 1.6);
        }
      }
    }

    // 3. Four sculpted fingers curling smoothly into grabbing fist
    const fingers = [
      [-8.0, -5, -12.0, -22, -6.5, -11.0, 3.1],
      [-2.0, -6, -2.5, -26.5, -1.5, -12.0, 3.3],
      [4.0, -6, 6.0, -24.5, 3.5, -11.5, 3.2],
      [9.5, -4, 14.0, -19.5, 8.2, -9.5, 2.8]
    ];
    for (const [bx, by, txO, tyO, txC, tyC, r] of fingers) {
      const ty = oy + lerp(tyO, tyC, curl), tx = ox + lerp(txO, txC, curl);
      cap3d(ox + bx, oy + by + curl * 3, -1.0, tx, ty, -1.0 + curl * 2.5, r, r * 0.88, true, 4);
      if (curl > 0.35) cap3d(tx, ty, 1.5, tx, ty + 4.5 * curl, 2.2, r * 0.9, r * 0.82, true, 6);
    }
    // Thumb folding inward over palm
    cap3d(ox - 9.5, oy + 5.5, 0.2, ox + lerp(-19, -10.5, curl), oy + lerp(-4.5, -2.0, curl), 1.8, 3.5, 2.9, true, 7);

    // 3 vertical glove back seam creases
    for (const dx of [-3.5, 0.5, 4.5]) {
      for (let ly = -1 + curl * 2; ly <= 6.5; ly += 0.9) {
        const [sx, sy] = toIso(ox + dx, oy + ly, 1.5);
        put("d", sx, sy, 10);
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handpan_iso;
},
function(){
const cornerradius_iso = (() => {
  // 角の丸み　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e162a",
    b: "#123486", B: "#1c62d0", C: "#349af8", H: "#7ed4ff", S: "#d8f6ff",
    d: "#5898e0", D: "#a4d6ff",
    w: "#8ea2c2", M: "#e0ecf8", W: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 41 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  function inCorner(px, py, x0, y0, x1, y1, rOut, thick) {
    if (px < x0 || px > x1 || py < y0 || py > y1) return false;
    const cOX = x0 + rOut, cOY = y0 + rOut;
    if (px < cOX && py < cOY && Math.hypot(px - cOX, py - cOY) > rOut) return false;
    const rIn = Math.max(1.5, rOut - thick), ix0 = x0 + thick, iy0 = y0 + thick;
    if (px >= ix0 && py >= iy0) {
      const cIX = ix0 + rIn, cIY = iy0 + rIn;
      if (px >= cIX || py >= cIY) return false;
      if (Math.hypot(px - cIX, py - cIY) < rIn) return false;
    }
    return true;
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let roundAmt = 0, sheen = -20;
    if (t < 7) roundAmt = 0;
    else if (t < 21) { roundAmt = smoothStep((t - 7) / 14); sheen = roundAmt * 40; }
    else if (t < 30) { roundAmt = 1; sheen = 20 + (t - 21) * 3; }
    else if (t < 44) roundAmt = 1 - smoothStep((t - 30) / 14);

    const x0 = -28, y0 = -28, x1 = 26, y1 = 26, thick = 11.0;
    const rOut = 2.0 + roundAmt * 36.0;

    // 1. Thick extruded 3D blue upper-left L-corner bracket (integer step loop hits exact lz=0!)
    for (let s = 0; s <= 5; s++) {
      const lz = -6.5 + s * 1.3;
      const isFront = s === 5;
      for (let ly = y0; ly <= y1; ly += 0.85) {
        for (let lx = x0; lx <= x1; lx += 0.85) {
          if (!inCorner(lx, ly, x0, y0, x1, y1, rOut, thick)) continue;
          const isEdge = !isFront && (!inCorner(lx - 1.4, ly, x0, y0, x1, y1, rOut, thick) || !inCorner(lx + 1.4, ly, x0, y0, x1, y1, rOut, thick) || !inCorner(lx, ly - 1.4, x0, y0, x1, y1, rOut, thick) || !inCorner(lx, ly + 1.4, x0, y0, x1, y1, rOut, thick));
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = (ly < y0 + 8 || lx < x0 + 8) ? "B" : "b";
          else {
            const isTop = !inCorner(lx, ly - 1.6, x0, y0, x1, y1, rOut, thick);
            const isLeft = !inCorner(lx - 1.6, ly, x0, y0, x1, y1, rOut, thick);
            c = (isTop || isLeft) ? "H" : ly > y1 - 3 ? "b" : lx > x1 - 3 ? "B" : "C";
            if (roundAmt > 0.2 && Math.abs((lx - ly) - (sheen - 20)) < 3.6 && (isTop || isLeft)) c = "S";
          }
          put(c, sx, sy, lz * 2.0);
        }
      }
    }

    // 2. Dashed cyan tether connecting corner center to knob
    const kX = -3 + roundAmt * 16, kY = -3 + roundAmt * 16;
    const cX = x0 + rOut * 0.29 + 5, cY = y0 + rOut * 0.29 + 5;
    for (let i = 1; i < 6; i++) {
      if (i % 2 === 0) continue;
      const u = i / 6;
      const [sx, sy] = toIso(cX + (kX - cX) * u, cY + (kY - cY) * u, 0.5);
      put("D", sx, sy, 2); put("d", sx, sy + 1, 1.9);
    }

    // 3. Raised 3D white circular knob with blue center dot
    const knobR = 6.2 + Math.sin(roundAmt * Math.PI) * 0.6;
    for (let s = 0; s <= 4; s++) {
      const lz = -3.0 + s * 1.25;
      const isFront = s === 4;
      for (let dy = -7; dy <= 7; dy += 0.8) {
        for (let dx = -7; dx <= 7; dx += 0.8) {
          const d = Math.hypot(dx, dy);
          if (d > knobR) continue;
          const [sx, sy] = toIso(kX + dx, kY + dy, lz);
          let c = !isFront ? "w" : d <= 2.1 ? "C" : (-dx - dy > 1.5 ? "W" : dx + dy > 2.5 ? "w" : "M");
          put(c, sx, sy, 4 + lz * 2.0);
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornerradius_iso;
},
function(){
const passwordkeypad_iso = (() => {
  // 暗証番号入力　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0c0e1c",
    n: "#161c36", N: "#222c54", M: "#384a7e", L: "#627cb8",
    d: "#0a1022", D: "#101a34",
    k: "#4c6292", b: "#a2b8da", B: "#d6e4f6", W: "#f8fcff",
    C: "#5cc6fc",
    o: "#26385e", g: "#24b676", G: "#76f6a4", Q: "#e8fff2"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  // Clean angled desk-slab quarter-view isometric projection for keypad!
  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 40 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    const seqKeys = [4, 0, 8, 5];
    const wins = [[0, 5, 0], [8, 13, 1], [16, 21, 2], [24, 29, 3]];
    let pressed = -1, dotsLit = 0, flashAll = false;
    for (const [s, e, idx] of wins) {
      if (t >= s && t <= e) pressed = seqKeys[idx];
      if (t >= s + 1 && t < 39) dotsLit = Math.max(dotsLit, idx + 1);
    }
    if (t >= 32 && t <= 38) flashAll = true;
    if (t >= 39) dotsLit = 0;

    // 1. Thick extruded 3D dark-navy rounded keypad housing
    for (let lz = -7.0; lz <= 0; lz += 1.4) {
      const isFront = lz > -0.7;
      for (let ly = -27; ly <= 27; ly += 0.9) {
        for (let lx = -21; lx <= 21; lx += 0.9) {
          if (!inRR(lx, ly, -20, -26, 20, 26, 6)) continue;
          const isEdge = !isFront && !inRR(lx, ly, -18.5, -24.5, 18.5, 24.5, 4.5);
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = ly < -18 ? "M" : "n";
          else if (ly < -24.5) c = "L";
          else if (ly < -22 || lx < -18.5) c = "M";
          else if (ly > 23) c = "n";
          else c = "N";
          put(c, sx, sy, lz * 2.0 + lx * 0.08);
        }
      }
    }

    // 2. Recessed horizontal display slot near top
    for (let ly = -21; ly <= -13; ly += 0.85) {
      for (let lx = -15; lx <= 15; lx += 0.85) {
        if (!inRR(lx, ly, -15, -21, 15, -13, 2)) continue;
        const [sx, sy] = toIso(lx, ly, 0.3);
        put((ly < -19.5 || lx < -13.5) ? "d" : "D", sx, sy, 1.5);
      }
    }

    // Four circular LED indicator dots inside display slot
    const dxs = [-10.5, -3.5, 3.5, 10.5];
    for (let i = 0; i < 4; i++) {
      const lit = i < dotsLit;
      for (let dy = -2; dy <= 2; dy += 0.8) {
        for (let dx = -2; dx <= 2; dx += 0.8) {
          const d = Math.hypot(dx, dy);
          if (d > 2.2) continue;
          const [sx, sy] = toIso(dxs[i] + dx, -17 + dy, 0.7);
          const c = !lit ? "o" : flashAll ? (d < 1.5 ? "Q" : "G") : (d < 0.9 ? "Q" : d < 1.7 ? "G" : "g");
          put(c, sx, sy, 3.0);
        }
      }
    }

    // 3. 3x4 grid of raised blank 3D square buttons (NO digits!)
    const colXs = [-14.5, -3.5, 7.5];
    const rowYs = [-8, 0.5, 9, 17.5];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const kIdx = r * 3 + col;
        const isP = kIdx === pressed;
        const zTop = isP ? 0.9 : 2.8;
        const bx0 = colXs[col], bx1 = bx0 + 7.2, by0 = rowYs[r], by1 = by0 + 5.8;
        // Dark socket frame behind key
        for (let ly = by0 - 0.5; ly <= by1 + 0.5; ly += 0.9) {
          for (let lx = bx0 - 0.5; lx <= bx1 + 0.5; lx += 0.9) {
            const [sx, sy] = toIso(lx, ly, 0.25);
            put("K", sx, sy, 1.2);
          }
        }
        // Raised keycap cube
        for (let lz = 0.5; lz <= zTop; lz += 1.0) {
          const topFace = lz > zTop - 0.6;
          for (let ly = by0; ly <= by1; ly += 0.85) {
            for (let lx = bx0; lx <= bx1; lx += 0.85) {
              const [sx, sy] = toIso(lx, ly, lz);
              const c = !topFace ? "k" : isP ? (ly < by0 + 1.5 ? "W" : "C") : (ly < by0 + 1.4 || lx < bx0 + 1.2) ? "W" : ly > by1 - 1.5 ? "b" : "B";
              put(c, sx, sy, 2.0 + lz * 2.0);
            }
          }
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return passwordkeypad_iso;
}
]);
