window.pixelBatch("2191-mono",[
function(){
const frameskip_mono = (() => {
  // コマ送り　12fps・48コマ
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
  const sc = 2.35;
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
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const fx0 = 16, fy0 = 31, fx1 = 143, fy1 = 128, fr = 10;
  const pitch = 26;

  return function(frame = 0) {
    const t = frame % N;
    let holeShift = 0, triNudge = 0, flash = 0;
    if (t >= 10 && t < 24) {
      const u = smoothStep((t - 10) / 14);
      holeShift = u * pitch;
      triNudge = Math.sin(u * Math.PI) * 5.6;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 31) {
      flash = Math.max(0, 1 - (t - 24) / 7) * 0.65;
    }

    buf.fill(0);

    // 1. Filmstrip horizontal frame housing
    for (let y = fy0; y <= fy1; y++) {
      const row = y * size;
      const inRailY = y <= 52 || y >= 106;
      for (let x = fx0; x <= fx1; x++) {
        if (!inRR(x, y, fx0, fy0, fx1, fy1, fr)) continue;
        const inRail = inRailY || x <= 23 || x >= 136;
        if (inRail) {
          let dens = 10.6;
          if (y <= fy0 + 4 || (y >= 106 && y <= 108)) dens = 4.2; // crisp top bevel highlight
          else if (y >= fy1 - 5 || (y >= 50 && y <= 52)) dens = 14.5;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          // Pale crisp blank inner film area (no image or text!)
          const dens = (y <= 57 || x <= 27) ? 3.0 : 0.4;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Transparent punch-through sprocket holes advancing right by 1 pitch
    for (const [hy0, hy1] of [[37, 48], [111, 122]]) {
      for (let y = hy0; y <= hy1; y++) {
        const row = y * size;
        for (let x = 23; x <= 136; x++) {
          const modX = (((x - 23 - holeShift) % pitch) + pitch) % pitch;
          if (modX >= 4.2 && modX <= 17.5) {
            if (y <= hy0 + 2 || y >= hy1 - 2 || modX < 6.4 || modX > 15.2) buf[row + x] = 2;
            else buf[row + x] = 0; // true punch-through hole!
          }
        }
      }
    }

    // 3. Bold right-pointing 3D beveled play triangle centered across filmstrip
    const ts = Math.round(triNudge);
    const ax = 54 + ts, ay = 44, bx = 54 + ts, by = 114, cx = 114 + ts, cy = 79;
    for (let y = 39; y <= 122; y++) {
      const row = y * size;
      for (let x = 47; x <= 124; x++) {
        const inF = inTri(x, y, ax, ay, bx, by, cx, cy);
        const inB = inTri(x, y - 6, ax, ay, bx, by, cx, cy);
        const inH = inTri(x, y, ax - 3, ay - 5, bx - 3, by + 5, cx + 6, cy) ||
                    inTri(x, y - 6, ax - 3, ay - 5, bx - 3, by + 5, cx + 6, cy);
        if (inF) {
          const isTop = !inTri(x, y - 5, ax, ay, bx, by, cx, cy);
          const isLeft = x <= ax + 4;
          const isBot = !inTri(x, y + 5, ax, ay, bx, by, cx, cy);
          let dens = 5.2;
          if (isBot && y > 79) dens = 11.4;
          else if (isTop || isLeft || (y <= 63 && x <= 74)) dens = 0.0;
          if (flash > 0.3 && (isTop || isLeft || (x > 76 && y < 82))) dens = 0.0;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (inB || inH) {
          buf[row + x] = 2; // crisp 3D dark underside lip & separator ink border
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frameskip_mono;
},
function(){
const slowmotion_mono = (() => {
  // スロー再生　12fps・48コマ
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
  const TAU = Math.PI * 2;
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  const cx = 79, cy = 79, rOut = 61.5, rIn = 46.0;
  // Precompute static pixel ring map (0=outside, 1=right solid, 10..14=left dashes)
  const slotMap = new Int8Array(size * size);
  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  for (let y = 14; y <= 144; y++) {
    for (let x = 14; x <= 144; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r < rIn || r > rOut) continue;
      let ang = Math.atan2(dy, dx);
      if (ang < -Math.PI / 2) ang += TAU;
      if (ang <= Math.PI / 2) {
        slotMap[y * size + x] = 1;
      } else {
        const u = (ang - Math.PI / 2) / Math.PI;
        const sf = u * 5;
        const si = Math.floor(sf);
        const frac = sf - si;
        if (frac >= 0.16 && frac <= 0.84) slotMap[y * size + x] = 10 + si;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const dashStep = (t / N) * 6.5;
    const sheen = 47 + (t / N) * 84;
    buf.fill(0);

    // 1. Right solid dark arc + left 5 dashes brightening sequentially bottom->top!
    for (let y = 14; y <= 144; y++) {
      const row = y * size;
      const dy = y - cy;
      for (let x = 14; x <= 144; x++) {
        const s = slotMap[row + x];
        if (!s) continue;
        let dens = 10.6;
        if (dy < -20) dens = 6.2;
        else if (dy > 20) dens = 13.8;

        if (s >= 10) {
          const idx = s - 10;
          const dist = Math.abs(idx - (dashStep - 0.3));
          if (dist < 0.72) dens = 0.0; // peak gleaming pure-white dash!
          else if (dist < 1.35 || idx < Math.floor(dashStep)) dens = 3.2; // softly lit dash
        }
        buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Center right-pointing 3D play triangle with moving sheen
    const ax = 61, ay = 49, bx = 61, by = 109, tx = 111, ty = 79;
    for (let y = 44; y <= 118; y++) {
      const row = y * size;
      for (let x = 56; x <= 118; x++) {
        const inF = inTri(x, y, ax, ay, bx, by, tx, ty);
        const inB = inTri(x, y - 6, ax, ay, bx, by, tx, ty);
        const inH = inTri(x, y, ax - 3, ay - 5, bx - 3, by + 5, tx + 6, ty) ||
                    inTri(x, y - 6, ax - 3, ay - 5, bx - 3, by + 5, tx + 6, ty);
        if (inF) {
          const isTop = !inTri(x, y - 4, ax, ay, bx, by, tx, ty);
          const isBot = !inTri(x, y + 4, ax, ay, bx, by, tx, ty);
          const isLeft = x <= ax + 3;
          let dens = 3.2;
          if (isBot && y > 79) dens = 9.2;
          else if (isTop || isLeft) dens = 0.0;
          if (Math.abs((x + (y - 79) * 0.4) - sheen) < 5.5 && !isBot) dens = 0.0;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (inB || inH) {
          buf[row + x] = 2;
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slowmotion_mono;
},
function(){
const audiowave_mono = (() => {
  // 音声波形　12fps・48コマ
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
  const TAU = Math.PI * 2;
  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const cy = 79;

    buf.fill(0);

    // 1. Crisp central horizontal baseline
    for (let x = 16; x <= 143; x++) {
      buf[78 * size + x] = 1;
      buf[79 * size + x] = 2;
      buf[80 * size + x] = 2;
    }

    // 2. Seven rounded vertical capsule bars oscillating smoothly left -> right
    const barHalfW = 6.2;
    for (let i = 0; i < 7; i++) {
      const bx = 27 + i * 17.6;
      const w = 0.5 + 0.5 * Math.sin(i * 0.85 - phase);
      const w2 = 0.5 + 0.5 * Math.sin(i * 1.45 - phase * 2 + 0.8);
      const crest = w * 0.72 + w2 * 0.28;
      const halfH = Math.round(12 + crest * 45);
      const x0 = Math.round(bx - barHalfW), x1 = Math.round(bx + barHalfW);
      const y0 = cy - halfH, y1 = cy + halfH;

      for (let y = y0; y <= y1; y++) {
        const row = y * size;
        for (let x = x0; x <= x1; x++) {
          let inside = true;
          if (y < y0 + barHalfW) inside = Math.hypot(x - bx, y0 + barHalfW - y) <= barHalfW + 0.4;
          else if (y > y1 - barHalfW) inside = Math.hypot(x - bx, y - (y1 - barHalfW)) <= barHalfW + 0.4;
          if (!inside) continue;

          const relX = x - bx;
          let dens = 4.2;
          if (relX >= 2.6 || y >= y1 - 3) dens = 10.6;
          else if (relX >= 0.8 || y >= y1 - 7) dens = 6.8;
          else if (relX <= -2.6) dens = 0.0; // crisp sunlit cylindrical stripe
          if (y <= y0 + 5 && relX <= 0.6 && crest > 0.55) dens = 0.0;
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return audiowave_mono;
},
function(){
const switchcamera_mono = (() => {
  // カメラ切り替え　12fps・48コマ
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
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  // Precompute static camera body housing & recessed lens viewport
  const base = new Uint8Array(size * size);
  const bMask = new Uint8Array(size * size);
  const cx = 79, cy = 88, lensR = 34.5;

  for (let y = 28; y <= 130; y++) {
    for (let x = 18; x <= 141; x++) {
      const inMain = inRR(x, y, 19, 47, 139, 127, 14);
      const humpW = 23 + Math.max(0, (y - 31) * 0.48);
      const inHump = y >= 31 && y <= 52 && Math.abs(x - cx) <= humpW;
      const inShutter = y >= 40 && y <= 49 && x >= 33 && x <= 47;
      if (inMain || inHump || inShutter) bMask[y * size + x] = 1;
    }
  }
  for (let y = 26; y <= 132; y++) {
    const row = y * size;
    for (let x = 16; x <= 143; x++) {
      const idx = row + x;
      if (bMask[idx]) {
        const isOut = !bMask[idx - 2] || !bMask[idx + 2] || !bMask[idx - size * 2] || !bMask[idx + size * 2] ||
                      !bMask[idx - 1] || !bMask[idx + 1] || !bMask[idx - size] || !bMask[idx + size];
        if (isOut) { base[idx] = 2; continue; }
        const d = Math.hypot(x - cx, y - cy);
        if (d <= lensR) {
          // Recessed dark lens barrel framing crisp white swap arrows!
          base[idx] = bayer[y & 3][x & 3] < (d > lensR - 4 || y < cy - 16 ? 14.5 : 12.6) ? 2 : 1;
        } else if (d <= lensR + 4.5) {
          base[idx] = d > lensR + 2.0 ? 1 : 2; // crisp double lens rim ring
        } else {
          // Navy camera body rendered with clean dark Bayer + crisp bright top-left highlight bevel
          const isTop = !bMask[idx - size * 5];
          const isBot = y >= 119;
          let dens = isBot ? 13.8 : (isTop ? 3.2 : 9.4);
          if (y >= 49 && y <= 52 && x >= 102 && x <= 130) dens = 1.0;
          if (y >= 116 && y <= 118 && x >= 30 && x <= 128) dens = 3.0;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      } else if (bMask[idx - 1] || bMask[idx + 1] || bMask[idx - size] || bMask[idx + size]) {
        base[idx] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    let rot = 0, lamp = 0;
    if (t >= 8 && t < 26) rot = smoothStep((t - 8) / 18) * Math.PI;
    else if (t >= 26 && t < 42) {
      rot = Math.PI;
      lamp = Math.sin(((t - 26) / 16) * Math.PI);
    }

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Two bold crisp white curved swap arrows rotating 180° inside circular lens
    const arcR = 22.5, thick = 5.0;
    for (let k = 0; k < 2; k++) {
      const baseAng = rot + k * Math.PI;
      const a0 = baseAng - 2.38, a1 = baseAng - 0.56;
      for (let i = 0; i <= 54; i++) {
        const a = a0 + ((a1 - a0) * i) / 54;
        const px = Math.round(cx + Math.cos(a) * arcR);
        const py = Math.round(cy + Math.sin(a) * arcR);
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= thick * thick) data[(py + dy) * size + (px + dx)] = WHITE;
          }
        }
      }
      const tipX = cx + Math.cos(a1 + 0.34) * arcR;
      const tipY = cy + Math.sin(a1 + 0.34) * arcR;
      const bX = cx + Math.cos(a1 - 0.14) * (arcR + 10.2);
      const bY = cy + Math.sin(a1 - 0.14) * (arcR + 10.2);
      const cX = cx + Math.cos(a1 - 0.14) * (arcR - 10.2);
      const cY = cy + Math.sin(a1 - 0.14) * (arcR - 10.2);
      const minX = Math.floor(Math.min(tipX, bX, cX)) - 1;
      const maxX = Math.ceil(Math.max(tipX, bX, cX)) + 1;
      const minY = Math.floor(Math.min(tipY, bY, cY)) - 1;
      const maxY = Math.ceil(Math.max(tipY, bY, cY)) + 1;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (inTri(x, y, tipX, tipY, bX, bY, cX, cY)) data[y * size + x] = WHITE;
        }
      }
    }

    // Small circular indicator LED lamp at upper-right
    const lx = 122, ly = 61;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (lamp > 0.25) {
          if (d <= 6.2) data[(ly + dy) * size + (lx + dx)] = WHITE;
          else if (d <= 8.2) data[(ly + dy) * size + (lx + dx)] = ((dx + dy) & 1) ? BLACK : WHITE;
        } else {
          if (d <= 5.2) data[(ly + dy) * size + (lx + dx)] = (dx <= -2 && dy <= -2) ? WHITE : BLACK;
          else if (d <= 7.0) data[(ly + dy) * size + (lx + dx)] = BLACK;
        }
      }
    }
    if (lamp > 0.65) {
      for (let r = 8; r <= 11; r++) {
        data[ly * size + (lx - r)] = WHITE;
        data[ly * size + (lx + r)] = WHITE;
        data[(ly - r) * size + lx] = WHITE;
        data[(ly + r) * size + lx] = WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return switchcamera_mono;
},
function(){
const mirrorhorizontal_mono = (() => {
  // 左右反転　12fps・48コマ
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
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  // Precompute both right-angle triangle masks
  const lMask = new Uint8Array(size * size);
  const rMask = new Uint8Array(size * size);
  for (let y = 32; y <= 126; y++) {
    for (let x = 18; x <= 141; x++) {
      if (inTri(x, y, 66, 35, 66, 122, 21, 122)) lMask[y * size + x] = 1;
      if (inTri(x, y, 92, 35, 92, 122, 137, 122)) rMask[y * size + x] = 1;
    }
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function fillTri(mask, isLeft, fillProgress) {
    const xMin = isLeft ? 21 : 92, xMax = isLeft ? 66 : 137, span = xMax - xMin;
    for (let y = 34; y <= 123; y++) {
      const row = y * size;
      for (let x = xMin; x <= xMax; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        const isOut = !mask[idx - 2] || !mask[idx + 2] || !mask[idx - size * 2] || !mask[idx + size * 2] ||
                      !mask[idx - 1] || !mask[idx + 1] || !mask[idx - size] || !mask[idx + size];
        if (isOut) { buf[idx] = 2; continue; }
        const uAxis = isLeft ? (xMax - x) / span : (x - xMin) / span;
        const level = fillProgress - uAxis;
        // Blue filled side renders rich mid-dark Bayer; empty pale side renders crisp airy white!
        let dens = 0.0;
        if (level > 0.22) dens = y >= 115 ? 11.5 : 7.8;
        else if (level > -0.18) dens = ((level + 0.18) / 0.40) * 7.8;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    let leftFill = 1.0, rightFill = 0.0, axisPulse = 0;
    if (t < 6) { leftFill = 1; rightFill = 0; }
    else if (t < 20) {
      const u = smoothStep((t - 6) / 14);
      leftFill = 1 - u; rightFill = u; axisPulse = Math.sin(u * Math.PI);
    } else if (t < 28) { leftFill = 0; rightFill = 1; }
    else if (t < 42) {
      const u = smoothStep((t - 28) / 14);
      leftFill = u; rightFill = 1 - u; axisPulse = Math.sin(u * Math.PI);
    }

    buf.fill(0);
    fillTri(lMask, true, leftFill);
    fillTri(rMask, false, rightFill);

    // Crisp vertical dashed center mirror axis (5 bold dashes)
    for (let d = 0; d < 5; d++) {
      const y0 = 23 + d * 23, y1 = y0 + 12;
      const lit = axisPulse > 0.45 && (d === Math.floor((t / 3) % 5) || axisPulse > 0.8);
      for (let y = y0; y <= y1; y++) {
        for (let x = 75; x <= 83; x++) {
          const isEdge = x === 75 || x === 83 || y === y0 || y === y1;
          buf[y * size + x] = (isEdge || (!lit && x >= 79)) ? 2 : 1;
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mirrorhorizontal_mono;
},
function(){
const distribute_mono = (() => {
  // 均等に配置　12fps・48コマ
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
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function drawBar(x0, y0, x1, y1, darkGuide, glow) {
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, darkGuide ? 2 : 5)) continue;
        const isEdge = !inRR(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, darkGuide ? 1 : 3);
        if (isEdge) { buf[row + x] = 2; continue; }
        if (darkGuide) {
          buf[row + x] = bayer[y & 3][x & 3] < (x < x0 + 4 ? 7.0 : 12.8) ? 2 : 1;
        } else {
          let dens = glow > 0.3 ? 0.0 : (x < x0 + 5 || y < y0 + 5 ? 0.0 : (y > y1 - 7 ? 10.6 : 5.4));
          buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    let align = 0, centerGlow = 0;
    if (t < 6) align = 0;
    else if (t < 20) align = smoothStep((t - 6) / 14);
    else if (t < 34) { align = 1; centerGlow = Math.sin(((t - 20) / 14) * Math.PI); }
    else if (t < 46) align = 1 - smoothStep((t - 34) / 12);

    buf.fill(0);

    // 1. Dark vertical reference guide rails (left & right)
    drawBar(19, 24, 28, 134, true, 0);
    drawBar(131, 24, 140, 134, true, 0);

    // 2. Three vertical rounded bars of distinct heights smoothly aligning evenly!
    const lx = Math.round(34 + (40 - 34) * align);
    const mx = Math.round(59 + (70 - 59) * align);
    const rx = Math.round(105 + (100 - 105) * align);

    drawBar(lx, 40, lx + 19, 118, false, 0);
    drawBar(mx, 28, mx + 19, 130, false, centerGlow);
    drawBar(rx, 49, rx + 19, 108, false, 0);

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return distribute_mono;
},
function(){
const bringfront_mono = (() => {
  // 最前面に移動　12fps・48コマ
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
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function drawSquare(x0, y0, sz, r, isDark, sheenPos) {
    const x1 = x0 + sz - 1, y1 = y0 + sz - 1;
    // Crisp dark separator halo around front square + subtle shadow
    for (let y = Math.max(2, y0 - 3); y <= Math.min(size - 3, y1 + 5); y++) {
      const row = y * size;
      for (let x = Math.max(2, x0 - 4); x <= Math.min(size - 3, x1 + 3); x++) {
        if (inRR(x, y, x0, y0, x1, y1, r)) {
          const isOut = !inRR(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(2, r - 3));
          if (isOut) { buf[row + x] = 2; continue; }
          if (isDark) {
            let dens = y > y1 - 9 ? 11.2 : 6.4;
            if (y < y0 + 6 || x < x0 + 6) dens = 1.6;
            if (sheenPos >= 0) {
              const d = Math.abs(((x - x0) + (y - y0) * 0.7) - sheenPos);
              if (d < 7.5 && y <= y1 - 9) dens = 0.0;
            }
            buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          } else {
            // Crisp snowy white square with clean lower 3D bevel shadow
            const dens = y > y1 - 9 ? 3.8 : (x > x1 - 7 ? 2.0 : 0.0);
            buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        } else if (inRR(x, y, x0 - 3, y0 - 3, x1 + 3, y1 + 3, r + 3)) {
          if (buf[row + x]) buf[row + x] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const wx = 26, wy = 58, sq = 75, r = 14;
    let bx = 52, by = 30, blueInFront = false, sheenPos = -40;

    if (t < 7) { bx = 52; by = 30; blueInFront = false; }
    else if (t < 18) {
      const u = smoothStep((t - 7) / 11);
      bx = Math.round(52 + 16 * u); by = Math.round(30 - 14 * u); blueInFront = false;
    } else if (t < 30) {
      const u = smoothStep((t - 18) / 12);
      bx = Math.round(68 - 16 * u); by = Math.round(16 + 14 * u); blueInFront = true;
      sheenPos = -12 + u * 140;
    } else if (t < 39) { bx = 52; by = 30; blueInFront = true; }
    else {
      const u = smoothStep((t - 39) / 9);
      bx = Math.round(52 + Math.sin(u * Math.PI) * 14);
      by = Math.round(30 - Math.sin(u * Math.PI) * 12);
      blueInFront = u < 0.45;
    }

    buf.fill(0);
    if (blueInFront) {
      drawSquare(wx, wy, sq, r, false, -40);
      drawSquare(bx, by, sq, r, true, sheenPos);
    } else {
      drawSquare(bx, by, sq, r, true, -40);
      drawSquare(wx, wy, sq, r, false, -40);
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bringfront_mono;
},
function(){
const handpan_mono = (() => {
  // 手のひらツール　12fps・48コマ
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
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }
  const lerp = (a, b, u) => a + (b - a) * u;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function capsule(x0, y0, x1, y1, r0, r1, drawSeam) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    if (drawSeam) {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
        const r = r0 + (r1 - r0) * u + 2.4;
        const ri = Math.ceil(r);
        const cxi = Math.round(cx), cyi = Math.round(cy);
        const r2 = r * r;
        for (let dy = -ri; dy <= ri; dy++) {
          const py = cyi + dy;
          if (py < 3 || py >= size - 3) continue;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const px = cxi + dx;
            if (px >= 3 && px < size - 3 && buf[py * size + px]) buf[py * size + px] = 2;
          }
        }
      }
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const ny = dy / r;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          buf[py * size + px] = (ny > 0.58 && bayer[py & 3][px & 3] < 4.5) ? 2 : 1;
        }
      }
    }
  }

  const fingers = [
    { bx: -7.5, by: -5, txOpen: -11.5, tyOpen: -22, txCurl: -6.5, tyCurl: -11.5, r: 3.1 },
    { bx: -2.0, by: -6, txOpen: -2.5, tyOpen: -26, txCurl: -1.5, tyCurl: -12.5, r: 3.3 },
    { bx: 3.8, by: -6, txOpen: 5.8, tyOpen: -24, txCurl: 3.5, tyCurl: -12.0, r: 3.2 },
    { bx: 9.0, by: -4, txOpen: 13.5, tyOpen: -19, txCurl: 8.2, tyCurl: -10.0, r: 2.8 }
  ];

  return function(frame = 0) {
    const t = frame % N;
    let curl = 0, ox = -2, oy = 0;
    if (t < 9) { curl = 0; ox = -2; oy = 0; }
    else if (t < 17) { curl = smoothStep((t - 9) / 8); ox = -2; oy = curl * 2.5; }
    else if (t < 30) {
      const u = smoothStep((t - 17) / 13);
      curl = 1; ox = -2 + u * 8; oy = 2.5 - Math.sin(u * Math.PI);
    } else if (t < 38) {
      curl = 1 - smoothStep((t - 30) / 8); ox = 6; oy = curl * 2.5;
    } else {
      const u = smoothStep((t - 38) / 10);
      curl = 0; ox = 6 - u * 8; oy = 0;
    }

    const cx = (34 + ox) * sc, cy = (36 + oy) * sc;
    buf.fill(0);

    // 1. Plump white gloved palm
    const px0 = Math.round(cx - 23), py0 = Math.round(cy - 16 + curl * 5);
    const px1 = Math.round(cx + 26), py1 = Math.round(cy + 28);
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        if (!inRR(x, y, px0, py0, px1, py1, 16)) continue;
        buf[y * size + x] = (y > py1 - 5 && bayer[y & 3][x & 3] < 4.5) ? 2 : 1;
      }
    }

    // 2. Classic glove wrist cuff with dark accent stripe
    const cy0 = py1 - 5, cy1 = cy0 + 21, cx0 = Math.round(cx - 19), cx1 = Math.round(cx + 21);
    for (let y = cy0; y <= cy1; y++) {
      for (let x = cx0; x <= cx1; x++) {
        if (!inRR(x, y, cx0, cy0, cx1, cy1, 7)) continue;
        if (y <= cy0 + 2 || y >= cy1 - 3) buf[y * size + x] = 2;
        else if (y >= cy0 + 5 && y <= cy0 + 9) buf[y * size + x] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
        else buf[y * size + x] = (x > cx1 - 6 && bayer[y & 3][x & 3] < 3.5) ? 2 : 1;
      }
    }

    // 3. Four fingers smoothly curling into grabbing fist
    for (const f of fingers) {
      const bx = cx + f.bx * sc, by = cy + (f.by + curl * 3.0) * sc;
      const tx = cx + lerp(f.txOpen, f.txCurl, curl) * sc;
      const ty = cy + lerp(f.tyOpen, f.tyCurl, curl) * sc;
      capsule(bx, by, tx, ty, f.r * sc, f.r * sc * (0.86 + 0.14 * curl), true);
      if (curl > 0.35) {
        capsule(tx, ty, tx, ty + 10.5 * curl, f.r * sc * 0.9, f.r * sc * 0.82, true);
      }
    }

    // 4. Thumb folding inward when grabbing
    capsule(cx - 21, cy + 14, cx + lerp(-18.5, -10.5, curl) * sc, cy + lerp(-4.5, -2.5, curl) * sc, 3.6 * sc, 3.0 * sc, true);

    // 5. Three classic glove back vertical stitching seams
    for (const dx of [-7, 2, 11]) {
      const sy0 = py0 + 14 + Math.round(curl * 7);
      const sy1 = py1 - 11;
      for (let y = sy0; y <= sy1; y++) {
        buf[y * size + Math.round(cx + dx)] = 2;
        buf[y * size + Math.round(cx + dx + 1)] = 2;
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handpan_mono;
},
function(){
const cornerradius_mono = (() => {
  // 角の丸み　12fps・48コマ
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
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }
  function inCornerBand(px, py, x0, y0, x1, y1, rOut, thick) {
    if (px < x0 || px > x1 || py < y0 || py > y1) return false;
    const cOutX = x0 + rOut, cOutY = y0 + rOut;
    if (px < cOutX && py < cOutY && Math.hypot(px - cOutX, py - cOutY) > rOut) return false;
    const rIn = Math.max(3.5, rOut - thick);
    const ix0 = x0 + thick, iy0 = y0 + thick;
    if (px >= ix0 && py >= iy0) {
      const cInX = ix0 + rIn, cInY = iy0 + rIn;
      if (px >= cInX || py >= cInY) return false;
      if (Math.hypot(px - cInX, py - cInY) < rIn) return false;
    }
    return true;
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % N;
    let roundAmt = 0, sheen = -40;
    if (t < 7) roundAmt = 0;
    else if (t < 21) { roundAmt = smoothStep((t - 7) / 14); sheen = roundAmt * 94; }
    else if (t < 30) { roundAmt = 1; sheen = 47 + (t - 21) * 7; }
    else if (t < 44) { roundAmt = 1 - smoothStep((t - 30) / 14); }

    const x0 = 23, y0 = 23, x1 = 135, y1 = 135, thick = 22.5;
    const rOut = 4.6 + roundAmt * 78.0;

    buf.fill(0);

    // 1. Thick zoomed-in upper-left L-corner morphing between 90° and generous arc
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        if (!inCornerBand(x, y, x0, y0, x1, y1, rOut, thick)) continue;
        const isTop = !inCornerBand(x, y - 4, x0, y0, x1, y1, rOut, thick);
        const isLeft = !inCornerBand(x - 4, y, x0, y0, x1, y1, rOut, thick);
        const isBot = !inCornerBand(x, y + 4, x0, y0, x1, y1, rOut, thick);
        let dens = 5.6;
        if (isBot && y > 38) dens = 11.4;
        else if (isTop || isLeft) dens = 0.0;
        if (roundAmt > 0.2 && Math.abs((x - y) - (sheen - 47)) < 8 && (isTop || isLeft || x + y < 135)) dens = 0.0;
        buf[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Dashed diagonal tether line connecting corner arc to circular white handle knob
    const kX = Math.round(73 + roundAmt * 35), kY = Math.round(73 + roundAmt * 35);
    const cDX = x0 + Math.round(rOut * 0.29) + 12, cDY = y0 + Math.round(rOut * 0.29) + 12;
    for (let i = 1; i < 6; i += 2) {
      const u = i / 6;
      const dx = Math.round(cDX + (kX - cDX) * u);
      const dy = Math.round(cDY + (kY - cDY) * u);
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 2 && !buf[(dy + oy) * size + (dx + ox)]) buf[(dy + oy) * size + (dx + ox)] = 2;
      }
    }

    // 3. Crisp circular white handle knob with small dark center dot
    const knobR = 12.8 + Math.sin(roundAmt * Math.PI) * 1.4;
    const ri = Math.ceil(knobR + 3);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > knobR + 2.6) continue;
        if (d > knobR - 0.5) buf[(kY + dy) * size + (kX + dx)] = 2;
        else if (d <= 4.2) buf[(kY + dy) * size + (kX + dx)] = 2;
        else buf[(kY + dy) * size + (kX + dx)] = (dx > 5 && dy > 5 && bayer[(kY + dy) & 3][(kX + dx) & 3] < 4) ? 2 : 1;
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornerradius_mono;
},
function(){
const passwordkeypad_mono = (() => {
  // 暗証番号入力　12fps・48コマ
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
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  // Precompute static rounded dark-navy keypad casing + recessed display slot
  const base = new Uint8Array(size * size);
  const x0 = 30, y0 = 16, x1 = 129, y1 = 142, r = 14;
  for (let y = y0 - 2; y <= y1 + 2; y++) {
    const row = y * size;
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      if (!inRR(x, y, x0, y0, x1, y1, r)) continue;
      const isOut = !inRR(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, r - 3);
      if (isOut) { base[row + x] = 2; continue; }
      let dens = 9.4;
      if (y <= y0 + 6 || x <= x0 + 5) dens = 4.0; // crisp top-left casing bevel highlight
      else if (y >= y1 - 9 || x >= x1 - 6) dens = 14.2;
      else if (y >= y1 - 12 && y <= y1 - 10) dens = 3.0;
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Upper horizontal recessed dark display slot
  for (let y = 26; y <= 49; y++) {
    for (let x = 41; x <= 118; x++) {
      if (!inRR(x, y, 42, 28, 117, 47, 5)) {
        if (y === 27 && x >= 44 && x <= 115) base[y * size + x] = 2;
        if (y === 48 && x >= 44 && x <= 115) base[y * size + x] = 1;
        continue;
      }
      base[y * size + x] = 2;
    }
  }

  const seqKeys = [4, 0, 8, 5];
  const pressWindows = [[0, 5, 0], [8, 13, 1], [16, 21, 2], [24, 29, 3]];
  const dotXs = [54, 71, 88, 105];
  const dotY = 38;
  const colXs = [42, 71, 100];
  const rowYs = [59, 78, 97, 116];

  return function(frame = 0) {
    const t = frame % N;
    let pressedIdx = -1, dotsLit = 0, flashAll = false;
    for (const [s, e, idx] of pressWindows) {
      if (t >= s && t <= e) pressedIdx = seqKeys[idx];
      if (t >= s + 1 && t < 39) dotsLit = Math.max(dotsLit, idx + 1);
    }
    if (t >= 32 && t <= 38) flashAll = true;
    if (t >= 39) dotsLit = 0;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Four circular LED dot indicators inside horizontal display slot
    for (let i = 0; i < 4; i++) {
      const lit = i < dotsLit;
      const cx = dotXs[i];
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.4) continue;
          if (lit) {
            data[(dotY + dy) * size + (cx + dx)] = (flashAll || d <= 4.3) ? WHITE : BLACK;
          } else {
            data[(dotY + dy) * size + (cx + dx)] = d <= 3.6 && ((dx + dy) & 1) ? WHITE : BLACK;
          }
        }
      }
    }

    // 3x4 grid of blank raised square keycaps (NO digits!)
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const kIdx = row * 3 + col;
        const pressed = kIdx === pressedIdx;
        const bx0 = colXs[col], bx1 = bx0 + 18;
        const by0 = rowYs[row], by1 = by0 + 13;

        // Recessed dark socket behind keycap
        for (let y = by0; y <= by1; y++) {
          for (let x = bx0; x <= bx1; x++) data[y * size + x] = BLACK;
        }
        // Keycap sinks cleanly when pressed!
        const sink = pressed ? 4 : 0;
        for (let y = by0 + sink; y <= by1 - (pressed ? 0 : 2); y++) {
          for (let x = bx0 + 1; x <= bx1 - 1; x++) {
            const isLip = !pressed && y >= by1 - 4;
            if (isLip) data[y * size + x] = bayer[y & 3][x & 3] < 8.5 ? BLACK : WHITE;
            else if (pressed) data[y * size + x] = bayer[y & 3][x & 3] < 5.0 ? BLACK : WHITE;
            else data[y * size + x] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return passwordkeypad_mono;
}
]);
