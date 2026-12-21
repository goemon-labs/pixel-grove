window.pixelBatch("2121-iso",[
function(){
const schoolbag_iso = (() => {
  // ランドセル　12fps・42コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e", j: "#492134", H: "#773520",
    J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    I: "#ffe1a0", F: "#fff4d0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  const cx = 42, cy = 58;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.85, cy + (x + y) * 0.425 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.55) {
      for (let y = y0; y <= y1; y += 0.55) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.04, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 42;
    const open = pulse(t, 4, 14, 16, 30);
    const swing = 0.28 * Math.sin(((t - 7) * Math.PI) / 9) * pulse(t, 6, 12, 28, 40);

    // 1. Curved shoulder straps peeking from behind (y < -12)
    for (const sx of [-9.5, 4.5]) {
      for (let a = 0; a <= Math.PI; a += 0.06) {
        const sy = -10.5 - Math.sin(a) * 11.5;
        const sz = 20.5 + Math.cos(a) * 15.5;
        for (let dx = -2.8; dx <= 2.8; dx += 0.6) {
          const p = proj(sx + dx, sy, sz);
          dot3(p[0], p[1], p[2] - 0.5, Math.abs(dx) > 1.8 ? "M" : sz > 28 ? "R" : "E");
        }
      }
    }

    // 2. Top carrying handle loop at back top edge
    for (let a = 0; a <= Math.PI; a += 0.08) {
      const hx = Math.cos(a) * 5.2;
      const hz = 39.0 + Math.sin(a) * 4.2;
      for (let dy = -1.1; dy <= 1.1; dy += 0.55) {
        const p = proj(hx, -4.5 + dy, hz);
        dot3(p[0], p[1], p[2] + 0.1, hz > 41.8 ? "P" : "E");
      }
    }

    // 3. Main boxy randoseru red leather body (front-left is gusset/main? Wait:
    // put glossy curved front flap on front-left (y=+10.5) & thick side gusset on front-right (x=+13.5)!)
    box(-14, 14, -10.5, 10.5, 0, 38.5, (f, x, y, z) => {
      if (f === "top") {
        // Curved glossy red top shoulder edge
        return (x < -4 && y > 0) ? "W" : y > -2 ? "P" : "R";
      }
      if (f === "left") {
        // Lower front body exposed slightly when flap lifts
        if (z < 5.5) return Math.abs(x) < 3.5 ? "M" : "E";
        if (z < 9.5) return "M";
        return "R";
      }
      // Front-right thick side gusset (machi) with vertical stitching seam, gold D-ring & side strap!
      if (Math.abs(y - 0.5) < 0.7) return "M";
      // Gold hook D-ring near upper side
      if (y > -3.5 && y < 4.0 && z > 20.5 && z < 26.5) {
        if (Math.hypot(y - 0.2, z - 22.8) < 2.2) return "G";
        if (z > 24.0) return "M";
      }
      // Lower side strap band
      if (z > 10.0 && z < 14.5) return z > 13.0 ? "R" : "M";
      return y > 5.5 ? "R" : y < -6.5 ? "M" : "E";
    });

    // 4. Rounded glossy front flap (kabuse) wrapping top curve & lifting slightly at bottom!
    const liftZ = open * 5.2;
    const liftY = open * 3.8;
    for (let x = -14.2; x <= 14.2; x += 0.55) {
      // Top curve arc over upper front edge
      for (let a = 0; a <= Math.PI * 0.5; a += 0.08) {
        const ly = 3.0 + Math.cos(a) * 8.2;
        const lz = 32.0 + Math.sin(a) * 8.2;
        const p = proj(x, ly, lz);
        dot3(p[0], p[1], p[2] + 0.5, (x < -3 && x > -11 && a > 0.55 && a < 1.05) ? "W" : a > 0.65 ? "P" : "R");
      }
      // Vertical hanging front leather flap (curves outward slightly when lifted!)
      for (let s = 0; s <= 1.0; s += 0.025) {
        const cornerCut = s > 0.85 ? Math.max(0, (Math.abs(x) - 10.5) * 0.6) : 0;
        if (s > 0.90 && Math.abs(x) > 13.6 - (s - 0.90) * 28) continue;
        const ly = 11.4 + s * liftY;
        const lz = 32.0 - s * 25.5 + s * liftZ + cornerCut;
        const p = proj(x, ly, lz);
        let col = "R";
        // Decorative leather border seam & twin vertical creases
        if (Math.abs(x) > 12.6 || s > 0.93) col = "M";
        else if (Math.abs(x - -6.0) < 0.55 || Math.abs(x - 6.0) < 0.55) col = "E";
        else if (s < 0.25 && x < -1.0 && x > -9.5) col = "P";
        else if (s < 0.10 && x < -3.0 && x > -8.0) col = "W";
        else if (s > 0.78) col = "E";
        dot3(p[0], p[1], p[2] + 0.7, col);
        // Side thickness on flap edges
        if (Math.abs(x) > 13.2 || s > 0.94) {
          const p2 = proj(x, ly - 1.1, lz);
          dot3(p2[0], p2[1], p2[2] + 0.5, "M");
        }
      }
    }

    // 5. Lower leather latch tongue + swinging golden metal twist-clasp!
    const claspY = 12.0 + liftY * 0.9;
    const claspZ = 5.5 + liftZ * 0.95;
    for (let dz = -4.2; dz <= 4.2; dz += 0.5) {
      for (let dx = -3.4; dx <= 3.4; dx += 0.5) {
        if (Math.hypot(dx / 3.4, dz / 4.2) > 1.0) continue;
        const rx = dx + dz * Math.sin(swing) * 0.65;
        const p = proj(rx, claspY + 0.8, claspZ + dz);
        let col;
        if (dz > 1.2) col = dx < 0 ? "P" : "E";
        else if (Math.hypot(dx, dz + 1.2) < 2.2) col = dx < 0 && dz < -0.5 ? "F" : "Y";
        else col = dz < -2.6 ? "H" : "G";
        dot3(p[0], p[1], p[2] + 1.2, col);
      }
    }

    // 1px dark silhouette outline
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
return schoolbag_iso;
},
function(){
const boarderaser_iso = (() => {
  // 黒板消し　12fps・42コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", H: "#883b20", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76",
    I: "#ffe1ab", a: "#1b2b61", b: "#1a54b2"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  const cx = 40, cy = 50;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.90, cy + (x + y) * 0.45 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.52) {
      for (let y = y0; y <= y1; y += 0.52) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.52) {
      for (let z = z0; z <= z1; z += 0.52) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.52) {
      for (let z = z0; z <= z1; z += 0.52) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 42;
    const press = pulse(t, 5, 16, 20, 30);
    const feltH = 10.5 - press * 3.8;
    const flare = press * 1.4;

    // 1. Thick grey compressed felt pad base (squashes slightly when pressed!)
    box(-21 - flare, 21 + flare, -11.5 - flare * 0.5, 11.5 + flare * 0.5, 0, feltH, (f, x, y, z) => {
      if (f === "top") return "S";
      // Subtle horizontal felt fiber stripes & slight chalky dust patch near bottom-left
      const fiber = Math.floor(z * 1.4) & 1;
      if (f === "left") {
        if (z < 2.2) return "B";
        if (x < -4 && z < 6.0 && ((Math.floor(x) + Math.floor(z)) & 1)) return "C";
        return fiber ? "A" : "S";
      }
      if (z < 2.2) return "D";
      return fiber ? "S" : "B";
    });

    // 2. Crisp bright orange upper plastic/wood handle plate (z = feltH .. feltH + 5.8)
    box(-21.2, 21.2, -11.6, 11.6, feltH, feltH + 5.8, (f, x, y, z) => {
      if (f === "top") {
        if (x < -16 || y > 8) return "Y";
        if (x > 16 || y < -8) return "T";
        return "G";
      }
      if (f === "left") return z > feltH + 4.4 ? "I" : z < feltH + 1.2 ? "J" : "T";
      return z > feltH + 4.4 ? "T" : z < feltH + 1.2 ? "H" : "O";
    });

    // 3. Arched dark-navy cloth grip strap across the middle top of the orange plate!
    const topZ = feltH + 5.8;
    for (let u = -9.5; u <= 9.5; u += 0.25) {
      const s = u / 9.5; // -1..+1 along width
      // Arch lifts smoothly in middle while flat tabs sit on top of orange plate
      const archH = Math.abs(s) > 0.72 ? 0.8 : (1 - (s / 0.75) ** 2) * (9.5 - press * 2.0) + 0.8;
      for (let v = -11.6; v <= 11.6; v += 0.32) {
        const zBase = topZ + archH;
        const p = proj(u, v, zBase);
        let col;
        if (archH > 6.5) col = v > 2 ? "A" : "S";
        else if (u < -2) col = "b";
        else if (u > 4) col = "a";
        else col = "b";
        // Cloth side thickness
        dot3(p[0], p[1], p[2] + 0.4, col);
        if (Math.abs(v - 11.6) < 0.45 || Math.abs(v + 11.6) < 0.45) {
          for (let dz = 0.4; dz <= 2.4; dz += 0.45) {
            const p2 = proj(u, v, zBase - dz);
            dot3(p2[0], p2[1], p2[2] + 0.3, v > 0 ? "b" : "a");
          }
        }
      }
    }

    // 1px dark silhouette outline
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
return boarderaser_iso;
},
function(){
const inkstone_iso = (() => {
  // 硯　12fps・44コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#151322", D: "#242235", B: "#35374f", S: "#555b7b",
    A: "#99a0b1"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Classic 2:1 isometric rectangular inkstone (long axis along x: back ink well at -x, flat front deck at +x)
  const cx = 40, cy = 44;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.88, cy + (x + y) * 0.44 - z, x + y + z * 0.05];
  }

  function inRoundedRect(x, y, hx, hy, r) {
    const ax = Math.max(0, Math.abs(x) - (hx - r));
    const ay = Math.max(0, Math.abs(y) - (hy - r));
    return ax * ax + ay * ay <= r * r;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 44;
    const swell = pulse(t, 1, 18, 20, 39);

    const hx = 24.5, hy = 15.0, rr = 5.2, topH = 9.2;

    for (let x = -hx; x <= hx; x += 0.46) {
      for (let y = -hy; y <= hy; y += 0.46) {
        if (!inRoundedRect(x, y, hx, hy, rr)) continue;
        const onOuter = !inRoundedRect(x - 0.8, y, hx, hy, rr) || !inRoundedRect(x + 0.8, y, hx, hy, rr) ||
                        !inRoundedRect(x, y - 0.8, hx, hy, rr) || !inRoundedRect(x, y + 0.8, hx, hy, rr);
        const insideRim = inRoundedRect(x, y, hx - 3.6, hy - 3.0, 3.6);

        if (!insideRim) {
          // Raised carved slate stone outer border rim
          const p = proj(x, y, topH);
          let col = (x < -14 || y < -10) ? "A" : (y > 10 || x > 14) ? "B" : "S";
          if (onOuter && x > 0 && y > 0) col = "B";
          dot3(p[0], p[1], p[2] + 0.15, col);
        } else if (x < -4.0) {
          // Deep recessed back ink well (umi) holding dark rippling sumi ink!
          const wellDepth = 3.6 + 1.2 * Math.sin(((x + 20) / 16) * Math.PI);
          const wave = swell * Math.sin(x * 0.55 + y * 0.35 + (t * Math.PI) / 11);
          const inkZ = topH - 2.6 + wave * 0.7;
          const p = proj(x, y, inkZ);
          let col = "K";
          if (Math.abs(y + 1.5 - wave * 2) < 1.2 && Math.abs(x + 12.5) < 5.5) col = "S";
          else if (Math.abs(x + 14 - ((t - 16) * 0.3)) < 1.8 && Math.abs(y) < 5.5) col = "A";
          else if (x < -16 && y < -4) col = "B";
          else if (wave > 0.35) col = "D";
          dot3(p[0], p[1], p[2] + 0.05, col);
          // Visible recessed dark inner wall along the rim edge
          if (x < -19.5 || y < -10.6 || y > 10.6) {
            for (let z = inkZ + 0.5; z <= topH - 0.3; z += 0.55) {
              const pw = proj(x, y, z);
              dot3(pw[0], pw[1], pw[2] + 0.08, y < -10 ? "B" : "D");
            }
          }
          void wellDepth;
        } else {
          // Flat polished gently-sloped front grinding deck (oka)
          const slopeZ = topH - 1.3 + ((x + 4.0) / 25.0) * 0.7;
          const p = proj(x, y, slopeZ);
          let col = "B";
          if (x < 0) col = "D"; // subtle wet edge near ink pool
          else if (Math.abs(x + y * 0.8 - 10) < 3.0) col = "S";
          else if (Math.abs(x - 16) < 2.2 && y < 0) col = "A";
          dot3(p[0], p[1], p[2] + 0.1, col);
        }

        // Solid stone exterior side walls (0 .. topH)
        if (onOuter) {
          for (let z = 0; z <= topH; z += 0.48) {
            const p = proj(x, y, z);
            const lit = (y > 2 && x < 18);
            const col = z < 1.4 ? "K" : lit ? (z > topH - 1.6 ? "A" : "S") : (z > topH - 1.6 ? "B" : "D");
            dot3(p[0], p[1], p[2], col);
          }
        }
      }
    }

    // 1px dark silhouette outline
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
return inkstone_iso;
},
function(){
const calligraphybrush_iso = (() => {
  // 毛筆　12fps・38コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Diagonal axis from tip (lower-left) to cord loop (upper-right)
  const ang = -0.76;
  const tilt = 0.28;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const ax = [ca * ct, sa * ct, st];
  const u1 = [-sa, ca, 0];
  const u2 = [-ca * st, -sa * st, ct];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 38;
    const dab = pulse(t, 3, 14, 19, 31);
    const cx = 42, cy = 40 + dab * 2.5;

    // 1. Bamboo shaft (u: -4..+31), dark collar ferrule (u: -9..-4), hanging cord loop (u: +31..+38)
    for (let u = -9; u <= 31; u += 0.42) {
      const isFerrule = u < -3.5;
      const isNode = Math.abs(u - 8) < 1.0 || Math.abs(u - 21) < 1.0;
      const r = isFerrule ? 4.9 : isNode ? 4.5 : 3.9;
      const segs = 28;
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * r;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * r;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * r;
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        let col;
        if (isFerrule) {
          col = l > 0.55 ? "A" : l > 0.15 ? "S" : l > -0.25 ? "B" : "D";
        } else if (isNode) {
          col = l > 0.25 ? "O" : "H";
        } else if (u > 28.5) {
          col = l > 0.3 ? "G" : "H"; // gold cap ring near loop
        } else {
          col = l > 0.62 ? "F" : l > 0.35 ? "I" : l > 0.05 ? "T" : l > -0.3 ? "O" : "J";
        }
        dot3(px, py, pz, col);
      }
    }

    // Small dark cord loop protruding from upper-right end
    for (let a = -Math.PI * 0.55; a <= Math.PI * 0.55; a += 0.08) {
      const lu = 31 + Math.cos(a) * 6.5;
      const lr = Math.sin(a) * 3.4;
      const px = cx + ax[0] * lu + u1[0] * lr;
      const py = cy + ax[1] * lu + u1[1] * lr;
      const pz = ax[2] * lu + u1[2] * lr;
      dot3(px, py, pz, "D");
      dot3(px + 1, py, pz - 0.1, "K");
    }

    // 2. Plump teardrop bristle tuft (white base transitioning smoothly to dark sumi-ink tip!)
    for (let u = -37; u <= -9; u += 0.4) {
      const s = (u + 37) / 28; // 0 = sharp tip, 1 = ferrule base
      // Plump round swell near ferrule tapering to fine calligraphy point
      const r = Math.max(0.3, 6.2 * Math.pow(Math.sin(s * Math.PI * 0.72), 0.75) * (0.15 + 0.85 * Math.pow(s, 0.45)));
      // Smooth elastic flex bend downward-right during brushstroke dab!
      const bend = (1 - s) * (1 - s) * dab * 5.8;
      const segs = Math.max(8, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * r - bend * 0.55;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * r + bend * 0.3;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * r;
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        const strand = Math.sin(th * 6) > 0.35;
        let col;
        if (s > 0.52) {
          // Cream/white upper bristles
          col = l > 0.45 ? "W" : l > 0.05 ? (strand ? "F" : "I") : "A";
        } else if (s > 0.30) {
          // Mid ink-soaked blend zone
          col = l > 0.35 ? "A" : l > -0.05 ? "S" : "B";
        } else {
          // Deep glossy sumi-ink dipped tip
          col = l > 0.35 ? "B" : l > -0.05 ? "D" : "K";
        }
        dot3(px, py, pz, col);
      }
    }

    // 1px dark silhouette outline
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
return calligraphybrush_iso;
},
function(){
const easel_iso = (() => {
  // イーゼル　12fps・46コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", A: "#acbfdf",
    W: "#fffefa", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", Y: "#fff393", I: "#ffd588",
    F: "#fff1c0"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  const cx = 41, cy = 60;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.72, cy + (x + y) * 0.36 - z * 0.84, x + y + z * 0.05];
  }

  // Thick isometric wooden beam connecting 3D points a -> b
  function beam(a, b, r, colTop, colL, colR) {
    const len = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.1));
    for (let i = 0; i <= len; i++) {
      const s = i / len;
      const mx = a[0] + (b[0] - a[0]) * s;
      const my = a[1] + (b[1] - a[1]) * s;
      const mz = a[2] + (b[2] - a[2]) * s;
      for (let dz = -r; dz <= r; dz += 0.65) {
        for (let dy = -r; dy <= r; dy += 0.65) {
          for (let dx = -r; dx <= r; dx += 0.65) {
            if (Math.abs(dx) < r - 0.6 && Math.abs(dy) < r - 0.6 && Math.abs(dz) < r - 0.6) continue;
            const p = proj(mx + dx, my + dy, mz + dz);
            const col = dz >= r - 0.6 ? colTop : dy >= r - 0.6 ? colL : colR;
            dot3(p[0], p[1], p[2], col);
          }
        }
      }
    }
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.55) {
      for (let y = y0; y <= y1; y += 0.55) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.04, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 46;
    const slide = pulse(t, 4, 18, 26, 39);
    const clampZ = 47.0 - slide * 13.5;

    // 1. Rear support leg extending backward-upward in true 3D depth!
    beam([0, -21, 0], [0, 3, 52], 1.7, "T", "O", "H");

    // 2. Two splayed front A-frame wooden legs tilting gently back toward apex
    beam([-17, 13, 0], [-5.2, 4.5, 53], 1.85, "I", "T", "J");
    beam([17, 13, 0], [5.2, 4.5, 53], 1.85, "I", "O", "H");

    // 3. Central vertical spine mast rising up past the top crossbar
    beam([0, 7.5, 19], [0, 3.0, 56], 1.8, "I", "T", "J");

    // 4. Upper horizontal bridge crossbar connecting the A-frame legs
    box(-8.5, 8.5, 2.5, 6.2, 49.5, 52.8, (f) => f === "top" ? "I" : f === "left" ? "T" : "H");

    // 5. Lower horizontal canvas ledge tray protruding toward front-left
    box(-18.5, 18.5, 7.5, 13.5, 18.0, 21.6, (f, x, y, z) => {
      if (f === "top") return y > 11.8 ? "I" : "T";
      if (f === "left") return z > 20.5 ? "I" : z < 19.0 ? "H" : "O";
      return "J";
    });
    // Small lip on front of shelf tray
    box(-18.5, 18.5, 12.2, 13.8, 21.6, 23.2, (f) => f === "top" ? "F" : f === "left" ? "T" : "J");

    // 6. Sliding upper canvas clamp block with silver screw knob on central mast!
    const mastY = 7.5 - ((clampZ - 19) / 37) * 4.5;
    box(-5.5, 5.5, mastY - 1.5, mastY + 3.8, clampZ - 2.4, clampZ + 2.4, (f, x, y, z) => {
      if (f === "top") return "F";
      if (f === "left") return Math.abs(x) < 1.8 ? "A" : z > clampZ + 1 ? "I" : "O";
      return "H";
    });
    // Tiny sparkle star when clamp stops at bottom
    if (t >= 15 && t <= 22) {
      const p = proj(0, mastY + 4.4, clampZ + 0.5);
      const r = t === 18 ? 2 : 1;
      for (let i = -r; i <= r; i++) {
        dot3(p[0] + i, p[1], p[2] + 6, "W");
        dot3(p[0], p[1] + i, p[2] + 6, "W");
      }
    }

    // 1px dark silhouette outline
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
return easel_iso;
},
function(){
const paletteknife_iso = (() => {
  // ペインティングナイフ　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Diagonal quarter-view axis pointing upper-right
  const ang = -0.74;
  const tilt = 0.28;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const ax = [ca * ct, sa * ct, st];
  const u1 = [-sa, ca, 0];
  const u2 = [-ca * st, -sa * st, ct];
  const cx = 40, cy = 42;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 36;
    const flex = pulse(t, 2, 13, 16, 28);
    const glintU = 10 + ((t - 3) / 13) * 26;
    const hasGlint = t > 3 && t < 16;

    // 1. Turned wooden reddish-brown handle (u: -35 .. -5) + brass ferrule collar (-5 .. -1)
    for (let u = -35; u <= -1; u += 0.42) {
      const isFerrule = u > -5.5;
      let r;
      if (isFerrule) r = 3.2;
      else {
        const s = (u + 35) / 29.5;
        r = Math.max(1.2, 5.2 * Math.sin(Math.pow(s, 0.72) * Math.PI * 0.85) + 1.4);
      }
      const segs = 28;
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + (u1[0] * c + u2[0] * sn) * r;
        const py = cy + ax[1] * u + (u1[1] * c + u2[1] * sn) * r;
        const pz = ax[2] * u + (u1[2] * c + u2[2] * sn) * r;
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        let col;
        if (isFerrule) {
          col = l > 0.5 ? "Y" : l > 0.15 ? "G" : l > -0.2 ? "O" : "H";
        } else {
          col = l > 0.56 ? "I" : l > 0.25 ? "T" : l > -0.08 ? "O" : l > -0.35 ? "J" : "H";
        }
        dot3(px, py, pz, col);
      }
    }

    // 2. Stepped cranked thin silver neck connecting ferrule to flat trowel blade
    for (let s = 0; s <= 1.0; s += 0.04) {
      const u = -1.0 + s * 8.5;
      const drop = s < 0.4 ? -s * 12 : -4.8; // iconic offset crank bend!
      for (let w = -1.3; w <= 1.3; w += 0.5) {
        for (let h = -0.8; h <= 0.8; h += 0.5) {
          const px = cx + ax[0] * u + u1[0] * w + u2[0] * (drop + h);
          const py = cy + ax[1] * u + u1[1] * w + u2[1] * (drop + h);
          const pz = ax[2] * u + u1[2] * w + u2[2] * (drop + h);
          dot3(px, py, pz, h > 0 ? "C" : w < 0 ? "A" : "B");
        }
      }
    }

    // 3. Flat diamond/trowel-shaped thin silver blade pointing upper-right (flexes upward!)
    for (let u = 7.0; u <= 38.0; u += 0.42) {
      const s = (u - 7.0) / 31.0; // 0 = heel, 1 = sharp trowel tip
      const hw = s < 0.28 ? 1.6 + (s / 0.28) * 9.8 : 11.4 * Math.pow(1 - (s - 0.28) / 0.72, 1.05);
      const lift = Math.pow(s, 1.6) * flex * 4.2;
      const zOff = -4.8 + lift;
      for (let w = -hw; w <= hw; w += 0.45) {
        const px = cx + ax[0] * u + u1[0] * w + u2[0] * zOff;
        const py = cy + ax[1] * u + u1[1] * w + u2[1] * zOff;
        const pz = ax[2] * u + u1[2] * w + u2[2] * zOff;
        let col;
        if (hasGlint && Math.abs(u - glintU) < 2.6) col = "W";
        else if (Math.abs(w) < 0.8) col = "A"; // faint central ridge
        else if (w < 0) col = s > 0.6 ? "W" : "C";
        else col = s > 0.7 ? "A" : "S";
        dot3(px, py, pz, col);
        // Subtle 1px edge thickness on outer rim
        if (Math.abs(w) > hw - 0.6) {
          const px2 = cx + ax[0] * u + u1[0] * w + u2[0] * (zOff - 1.2);
          const py2 = cy + ax[1] * u + u1[1] * w + u2[1] * (zOff - 1.2);
          dot3(px2, py2, pz - 1.2, "B");
        }
      }
    }

    // 1px dark silhouette outline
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
return paletteknife_iso;
},
function(){
const sketchbook_iso = (() => {
  // スケッチブック　12fps・52コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Landscape isometric sketchbook: long edge along x, short depth along y, spiral rings on back-right/upper-left edge (y=-hy)
  const cx = 40, cy = 44;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.86, cy + (x + y) * 0.43 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.52) {
      for (let y = y0; y <= y1; y += 0.52) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.52) {
      for (let z = z0; z <= z1; z += 0.52) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.52) {
      for (let z = z0; z <= z1; z += 0.52) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 52;
    const turn = pulse(t, 5, 21, 25, 43);

    // 1. Thick orange cardboard backing board (z = 0..2.8)
    box(-21, 21, -15.5, 15.5, 0, 2.8, (f) => {
      if (f === "top") return "O";
      if (f === "left") return "J";
      return "H";
    });

    // 2. Stack of crisp white drawing sheets (z = 2.8..7.6)
    box(-19.5, 19.5, -14.2, 14.2, 2.8, 7.6, (f, x, y, z) => {
      if (f === "top") {
        // Punch holes along upper-back edge (y near -12)
        if (Math.abs(y + 11.8) < 1.2) {
          for (const rx of [-15, -9, -3, 3, 9, 15]) {
            if (Math.abs(x - rx) < 1.3) return "B";
          }
        }
        return (x > 16 || y > 11) ? "C" : "W";
      }
      // Fine page edge lines along paper stack sides
      const layer = Math.floor(z * 1.8) & 1;
      return f === "left" ? (layer ? "C" : "A") : (layer ? "A" : "S");
    });

    // 3. Large curling top white page corner lifting boldly from bottom-right corner (x=+19.5, y=+14.2)!
    const curl = turn * 16.0;
    if (turn > 0.02) {
      for (let x = 2.0; x <= 19.5; x += 0.45) {
        for (let y = -1.0; y <= 14.2; y += 0.45) {
          const dist = (x - 2.0) / 17.5 + (y + 1.0) / 15.2 - 1.0;
          if (dist < 0) continue; // diagonal fold line!
          // Underneath sheet shadow triangle left revealed
          const ps = proj(x, y, 7.7);
          dot3(ps[0], ps[1], ps[2] + 0.02, dist < 0.25 ? "A" : "C");
          // Curled flap folded smoothly up and back toward center-left
          const nx = x - dist * 10.5 * turn;
          const ny = y - dist * 9.5 * turn;
          const nz = 7.7 + Math.sin(Math.min(1, dist) * Math.PI * 0.6) * curl;
          const pf = proj(nx, ny, nz);
          dot3(pf[0], pf[1], pf[2] + 0.4, dist > 0.55 ? "C" : dist < 0.12 ? "S" : "W");
        }
      }
    }

    // 4. Row of 6 big shiny silver twin-loop coil binding rings along upper-back edge (y = -14.2)
    for (const rx of [-15, -9, -3, 3, 9, 15]) {
      for (let a = -0.3; a <= Math.PI * 1.4; a += 0.08) {
        const ry = -14.5 + Math.cos(a) * 3.8;
        const rz = 7.4 + Math.sin(a) * 4.4;
        for (let dx = -0.9; dx <= 0.9; dx += 0.6) {
          const p = proj(rx + dx, ry, rz);
          dot3(p[0], p[1], p[2] + 0.6, Math.sin(a) > 0.45 ? "W" : Math.cos(a) < 0 ? "A" : "B");
        }
      }
    }

    // 1px dark silhouette outline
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
return sketchbook_iso;
},
function(){
const stampinkpad_iso = (() => {
  // スタンプ台　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  const cx = 41, cy = 53;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.85, cy + (x + y) * 0.425 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.55) {
      for (let y = y0; y <= y1; y += 0.55) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.55) {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    // Lid swings from upright open (~105 deg back) forward to flat closed (0 deg) and back open!
    const close = pulse(t, 4, 20, 24, 41);
    const ang = (1 - close) * 1.65; // radians open upward from rear hinge (y = -13, z = 8)

    // 1. Dark-navy lower rectangular plastic tray base
    box(-19.5, 19.5, -13, 13, 0, 8.2, (f, x, y, z) => {
      if (f === "top") {
        // Inner thick vermilion-red ink felt pad!
        if (Math.abs(x) < 16.0 && Math.abs(y) < 9.5) return "M";
        return y > 10 ? "A" : "S";
      }
      if (f === "left") {
        if (z > 6.6) return "A";
        if (Math.abs(x) < 4.5 && z > 2.2 && z < 5.0) return "C"; // front thumb latch recess
        return "B";
      }
      return z > 6.6 ? "S" : "D";
    });

    // 2. Thick raised plush vermilion-red felt ink pad sitting inside tray
    box(-15.5, 15.5, -9.0, 9.0, 8.0, 10.6, (f, x, y, z) => {
      if (f === "top") {
        // Subtle felt highlight band on front-left side
        if (x < -3 && y > 0 && x > -12 && y < 6) return "P";
        return (x > 11 || y < -6) ? "E" : "R";
      }
      if (f === "left") return z > 9.6 ? "R" : "E";
      return "M";
    });

    // 3. Two rear metallic hinges along y = -13, z = 8.2
    for (const hx of [-11, 11]) {
      box(hx - 2.6, hx + 2.6, -14.2, -11.8, 6.8, 9.8, (f) => f === "top" ? "W" : f === "left" ? "A" : "S");
    }

    // 4. Hinged navy plastic lid rotating smoothly around rear hinge line (y0 = -13, z0 = 8.2)
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lidL = 26.0, lidTh = 3.2;
    for (let x = -19.5; x <= 19.5; x += 0.5) {
      for (let d = 0; d <= lidL; d += 0.5) {
        for (let h = 0; h <= lidTh; h += 0.7) {
          const onShell = (h === 0 || h >= lidTh - 0.7 || Math.abs(x) >= 18.8 || d <= 0.6 || d >= lidL - 0.6);
          if (!onShell) continue;
          // Local point on lid: d runs from hinge (0) toward front edge (+26), h runs up thickness
          const ly = -13.0 + d * ca - h * sa;
          const lz = 8.2 + d * sa + h * ca;
          const p = proj(x, ly, lz);
          let col;
          if (h >= lidTh - 0.7) {
            // Outer top cover (vibrant blue glossy panel inset inside navy rim!)
            const inInset = Math.abs(x) < 16.0 && d > 3.2 && d < lidL - 3.2;
            if (inInset) col = (x < -4 && d < 12) ? "d" : (x < 6 ? "c" : "b");
            else col = ang > 0.7 ? "S" : "B";
          } else if (h === 0) {
            // Underside facing ink pad (shows silver metal frame + slight ink smudge)
            col = (Math.abs(x) < 15.5 && d > 3.5 && d < lidL - 3.5) ? (x < 0 ? "A" : "S") : "D";
          } else {
            col = x > 18.5 ? "D" : "S";
          }
          dot3(p[0], p[1], p[2] + 0.35, col);
        }
      }
    }

    // 1px dark silhouette outline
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
return stampinkpad_iso;
},
function(){
const filingbinder_iso = (() => {
  // リングファイル　12fps・42コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", V: "#124135",
    N: "#167341", U: "#43b746", L: "#b1ed58", Q: "#104a64",
    X: "#1adac3"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Open green ring binder lying in 2:1 isometric perspective (left cover -x, spine x=0, right cover +x)
  const cx = 41, cy = 44;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.85, cy + (x + y) * 0.425 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 42;
    const release = pulse(t, 5, 12, 23, 32);
    const lift = pulse(t, 11, 18, 21, 28);

    // 1. Open thick green binder cover (left wing, teal spine groove, right wing)
    box(-23, -3, -16, 16, 0, 3.8, (f, x, y, z) => {
      if (f === "top") {
        // Subtle lighter green interior pocket trim
        if (Math.abs(x + 13) > 7.5 || Math.abs(y) > 13.0) return "U";
        return x < -18 ? "L" : "N";
      }
      return f === "left" ? "U" : "V";
    });
    // Spine groove bridge in middle
    box(-3.2, 3.2, -16, 16, 0, 3.2, (f) => f === "top" ? "Q" : f === "left" ? "X" : "V");
    box(3, 23, -16, 16, 0, 3.8, (f, x, y) => {
      if (f === "top") return (x > 20 || Math.abs(y) > 13.5) ? "U" : "N";
      return f === "left" ? "N" : "V";
    });

    // 2. White punched paper stack resting on the right cover (outer edge lifts slightly!)
    for (let x = 2.5; x <= 20.5; x += 0.48) {
      for (let y = -13.5; y <= 13.5; y += 0.48) {
        const edgeLift = Math.max(0, (x - 8.5) / 12.0) * lift * 5.0;
        const zTop = 6.2 + edgeLift;
        const isHole = Math.abs(x - 5.2) < 1.3 && (Math.abs(y + 6.5) < 1.4 || Math.abs(y - 6.5) < 1.4);
        const p = proj(x, y, zTop);
        dot3(p[0], p[1], p[2] + 0.1, isHole ? "B" : (x > 18 || y > 11.5) ? "C" : "W");
        if (y >= 13.0 || x >= 20.0) {
          for (let z = 3.8; z <= zTop; z += 0.5) {
            const pe = proj(x, y, z);
            dot3(pe[0], pe[1], pe[2], x >= 20.0 ? "S" : "A");
          }
        }
      }
    }

    // 3. Silver metal mounting plate bar along central spine
    box(-2.4, 2.4, -12.5, 12.5, 3.2, 4.8, (f) => f === "top" ? "C" : f === "left" ? "A" : "B");

    // 4. Two arched silver metal binder rings splitting open left/right!
    const split = release * 0.42;
    for (const ry of [-6.5, 6.5]) {
      // Left half arc
      for (let a = Math.PI * 0.52 + split; a <= Math.PI * 1.15 + split; a += 0.06) {
        const rx = Math.cos(a) * 5.6;
        const rz = 4.6 + Math.sin(a) * 6.4;
        for (let dy = -0.8; dy <= 0.8; dy += 0.6) {
          const p = proj(rx, ry + dy, rz);
          dot3(p[0], p[1], p[2] + 0.6, rz > 8.5 ? "W" : "A");
        }
      }
      // Right half arc
      for (let a = -0.15 - split; a <= Math.PI * 0.48 - split; a += 0.06) {
        const rx = Math.cos(a) * 5.6;
        const rz = 4.6 + Math.sin(a) * 6.4;
        for (let dy = -0.8; dy <= 0.8; dy += 0.6) {
          const p = proj(rx, ry + dy, rz);
          dot3(p[0], p[1], p[2] + 0.6, rz > 8.5 ? "C" : "S");
        }
      }
    }

    // 1px dark silhouette outline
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
return filingbinder_iso;
},
function(){
const postcard_iso = (() => {
  // はがき　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", W: "#fffefa", E: "#bd1734", P: "#ff7f7d",
    H: "#7e3823", J: "#ab4e27", T: "#ec9345", I: "#ffd588",
    F: "#fff1c0", u: "#ffced5"
  };
  const pal32 = {};
  for (const k in palette) {
    const n = parseInt(palette[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const N = size * size;
  const ink = new Array(N);
  const zbuf = new Float32Array(N);

  function dot3(x, y, z, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const idx = yi * size + xi;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      ink[idx] = col;
    }
  }

  // Landscape cream postcard tilted cleanly in 2:1 isometric perspective (left & right curl upward!)
  const cx = 40, cy = 42;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.88, cy + (x + y) * 0.44 - z, x + y + z * 0.05];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const phase = (Math.PI * t) / 24;

    const hx = 21.5, hy = 14.0, th = 2.0;

    for (let x = -hx; x <= hx; x += 0.44) {
      // Smooth alternating gentle curl lifting left & right edges
      const curl = Math.sin(phase - x / 11.5) * ((x * x) / 145);
      for (let y = -hy; y <= hy; y += 0.44) {
        const zTop = curl + th;
        let col = "F";
        // Outer subtle cream bevel rim
        if (Math.abs(x) > hx - 1.5 || Math.abs(y) > hy - 1.5) {
          col = (x < 0 || y < 0) ? "W" : "I";
        }
        // Center vertical divider line separating message area (left) & address area (right)
        if (Math.abs(x - 1.2) < 0.55 && Math.abs(y) < hy - 3.0) {
          col = "T";
        }
        // Crisp red printed postage stamp rectangle at upper-right (x: +11..+20, y: -12..-3)
        if (x >= 11.0 && x <= 20.5 && y >= -12.5 && y <= -3.5) {
          const border = x < 12.1 || x > 19.4 || y < -11.4 || y > -4.6;
          if (border) col = (Math.floor(x * 1.4) + Math.floor(y * 1.4)) & 1 ? "E" : "F";
          else if (Math.hypot(x - 15.8, y + 8.0) < 2.2) col = "W";
          else col = x < 16 ? "P" : "E";
        }
        // Three subtle horizontal address bars on lower-right side (no text!)
        if (x >= 5.5 && x <= 19.5) {
          if (Math.abs(y - 2.2) < 0.55 || Math.abs(y - 6.2) < 0.55 || Math.abs(y - 10.2) < 0.55) {
            col = "J";
          }
        }
        // Slight lighting tilt from the animated paper curl
        if (col === "F" && curl < -1.0) col = "I";
        if (col === "F" && curl > 1.2) col = "W";

        const pT = proj(x, y, zTop);
        dot3(pT[0], pT[1], pT[2] + 0.1, col);

        // Visible thin cardboard edge thickness on outer sides
        if (y >= hy - 0.5 || x >= hx - 0.5) {
          for (let dz = 0.5; dz <= th; dz += 0.5) {
            const pE = proj(x, y, zTop - dz);
            dot3(pE[0], pE[1], pE[2], x >= hx - 0.5 ? "H" : "T");
          }
        }
      }
    }

    // 1px dark silhouette outline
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
return postcard_iso;
}
]);
