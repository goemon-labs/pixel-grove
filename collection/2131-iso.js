window.pixelBatch("2131-iso",[
function(){
const waterdispenser_iso = (() => {
  // ウォーターサーバー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", Z: "#008c9a",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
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

  const cx = 41, cy = 63;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.78, cy + (x + y) * 0.39 - z * 0.88, x + y + z * 0.05];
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
    const tap = pulse(t, 5, 10, 23, 28) * 1.8;

    // 1. Tall white/silver floorstanding dispenser cabinet (z = 0..38)
    box(-11.5, 11.5, -10.5, 10.5, 0, 38.0, (f, x, y, z) => {
      if (f === "top") return (x < -2 && y > 0) ? "W" : "C";
      if (f === "left") {
        // Recessed dark dispenser niche (z = 16..31)
        if (Math.abs(x) <= 7.8 && z >= 16.0 && z <= 31.0) {
          if (Math.abs(x) > 6.8 || z < 17.0) return "B";
          return z > 28.0 ? "D" : "S";
        }
        // Small teal power indicator light near upper-right
        if (x >= 5.8 && x <= 8.5 && z >= 33.2 && z <= 35.2) return "Z";
        // Lower cabinet panel door seam
        if (z >= 3.0 && z <= 14.0 && Math.abs(x) <= 8.2) {
          if (Math.abs(x) > 7.4 || z < 3.8 || z > 13.2) return "A";
          return x < -2 ? "W" : "C";
        }
        if (z < 2.2) return "D";
        return x < -6 ? "W" : "C";
      }
      // Front-right darker side wall
      if (z < 2.2) return "D";
      return z > 35.5 ? "C" : (y > 4 ? "A" : "S");
    });

    // Dark drip tray grate ledge sticking slightly forward inside niche
    box(-8.0, 8.0, 6.0, 11.4, 15.6, 17.6, (f, x) => f === "top" ? (Math.floor(x * 1.2) & 1 ? "D" : "S") : f === "left" ? "B" : "D");

    // 2. Red (hot) & Blue (cold) water tap spigots & levers (blue lever presses down!)
    box(-5.5, -1.8, 8.8, 12.6, 24.5, 29.5, (f, x, y, z) => {
      if (f === "top") return "P";
      if (f === "left") return z > 27.8 ? "W" : "R";
      return "M";
    });
    box(1.8, 5.5, 8.8, 12.6, 24.5 - tap, 29.5 - tap, (f, x, y, z) => {
      if (f === "top") return "n";
      if (f === "left") return z > 27.8 - tap ? "W" : "c";
      return "b";
    });

    // 3. White collar funnel base holding the inverted blue water bottle (z = 38..41.5)
    for (let z = 38.0; z <= 41.2; z += 0.5) {
      const r = 9.0 + (z - 38.0) * 0.45;
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * r, sn * r, z);
        dot3(p[0], p[1], p[2] + 0.4, c - sn < -0.2 ? "W" : c - sn < 0.35 ? "A" : "S");
      }
    }

    // 4. Inverted blue ribbed water bottle seated on top (z = 41..61.5)
    for (let z = 41.0; z <= 61.5; z += 0.42) {
      let r;
      if (z < 44.5) r = 5.2 + ((z - 41.0) / 3.5) * 4.5; // inverted shoulder neck
      else if (z > 59.0) r = 9.8 * Math.sqrt(Math.max(0.08, 1 - ((z - 59.0) / 3.0) ** 2)); // rounded top bottom-of-jug
      else r = 9.8 - (Math.abs(z - 49.0) < 0.65 || Math.abs(z - 54.5) < 0.65 ? 0.8 : 0); // ribbed bottle rings
      const segs = Math.max(48, Math.ceil(r * 12));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * r, sn * r, z);
        const light = c * -0.5 + sn * 0.5 + 0.15;
        let col;
        if (Math.abs(z - 49.0) < 0.6 || Math.abs(z - 54.5) < 0.6) col = light > 0.1 ? "c" : "b";
        else if (light > 0.55) col = "n";
        else if (light > 0.12) col = "d";
        else if (light > -0.28) col = "c";
        else col = "b";
        // Crisp glossy white water-jug vertical highlight streak
        if (c < -0.52 && c > -0.74 && sn > 0.35 && z > 45.5 && z < 58.0) col = "W";
        dot3(p[0], p[1], p[2] + 0.6, col);
      }
    }
    // Cap flat center top of jug
    for (let x = -5.5; x <= 5.5; x += 0.55) {
      for (let y = -5.5; y <= 5.5; y += 0.55) {
        if (x * x + y * y > 30) continue;
        const p = proj(x, y, 61.6);
        dot3(p[0], p[1], p[2] + 0.7, x - y < -2 ? "W" : "n");
      }
    }

    // 5. Rising opaque bubbles inside the blue water bottle!
    for (let i = 0; i < 3; i++) {
      const rise = t - 9 - i * 6;
      if (rise < 0 || rise > 15) continue;
      const bx = 2.0 + Math.sin(rise * 0.35 + i) * 2.5;
      const bz = 44.0 + rise * 0.95;
      const p = proj(bx, 7.6, bz);
      const rad = i % 2 === 0 ? 1.8 : 1.2;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            dot3(p[0] + dx, p[1] + dy, p[2] + 4.0, (dx <= 0 && dy <= 0) ? "W" : "n");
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
return waterdispenser_iso;
},
function(){
const condenserunit_iso = (() => {
  // エアコンの室外機　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", O: "#e67926",
    G: "#ffbf24", X: "#1adac3"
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

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    // Accelerating then decelerating spin angle over 48 frames
    const spin = Math.PI * 2 * (1 - Math.cos((Math.PI * t) / 48)) * 0.5;

    // 1. Short chunky rubber support feet at bottom corners
    for (const fx of [-16, 15]) {
      box(fx - 3.5, fx + 3.5, -9.5, 9.5, 0, 3.8, (f) => f === "top" ? "B" : "D");
    }

    // 2. Main white/silver metal outdoor condenser unit cabinet
    const fanX = -7.0, fanZ = 18.2, fanR = 11.4;
    box(-21.5, 21.5, -10.5, 10.5, 3.8, 32.5, (f, x, y, z) => {
      if (f === "top") {
        // Subtle stamped top metal panel border
        if (Math.abs(x) > 19.5 || Math.abs(y) > 8.5) return "C";
        return "W";
      }
      if (f === "left") {
        const dFan = Math.hypot(x - fanX, z - fanZ);
        // Dark deep recessed circular fan cavity
        if (dFan < fanR) return dFan > fanR - 1.5 ? "B" : "K";
        if (dFan < fanR + 1.4) return "A";
        // Right side vertical divider seam & louvers + teal accent badge
        if (Math.abs(x - 7.8) < 0.7) return "S";
        if (x >= 11.0 && x <= 18.0 && z >= 23.0 && z <= 27.5) {
          return (x > 12.2 && x < 16.8 && z > 24.2 && z < 26.3) ? "X" : "B";
        }
        if (x >= 10.5 && x <= 19.0 && z >= 7.5 && z <= 20.5) {
          return (Math.floor(z * 0.85) & 1) ? "S" : "C";
        }
        if (z < 5.4) return "S";
        return "C";
      }
      // Front-right shadowed louvered side wall + brass pipe connection valves
      if (y >= -5.5 && y <= 5.5 && z >= 14.0 && z <= 28.0) {
        return (Math.floor(z * 0.9) & 1) ? "B" : "S";
      }
      return z < 5.4 ? "B" : "A";
    });

    // Brass/orange pipe valve covers protruding on right side near lower front corner
    box(21.5, 24.2, -2.5, 3.0, 9.0, 14.0, (f) => f === "top" ? "G" : f === "left" ? "O" : "B");
    box(21.5, 24.2, -2.5, 3.0, 16.5, 20.5, (f) => f === "top" ? "G" : f === "left" ? "O" : "B");

    // 3. Three spinning dark-steel fan blades inside the circular recess!
    for (let b = 0; b < 3; b++) {
      const ba = spin + (b * Math.PI * 2) / 3;
      for (let r = 2.0; r <= fanR - 1.6; r += 0.5) {
        const w = 1.6 + (r / fanR) * 3.8;
        for (let off = -w; off <= w; off += 0.55) {
          const lx = fanX + Math.cos(ba) * r - Math.sin(ba) * off;
          const lz = fanZ + Math.sin(ba) * r + Math.cos(ba) * off;
          if (Math.hypot(lx - fanX, lz - fanZ) > fanR - 1.4) continue;
          const p = proj(lx, 10.7, lz);
          dot3(p[0], p[1], p[2] + 0.35, off < -w * 0.3 ? "S" : "B");
        }
      }
    }
    // Central hub cap of fan
    for (let dz = -2.8; dz <= 2.8; dz += 0.5) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.5) {
        if (Math.hypot(dx, dz) > 2.8) continue;
        const p = proj(fanX + dx, 11.1, fanZ + dz);
        dot3(p[0], p[1], p[2] + 0.65, dx + dz < -0.5 ? "C" : "S");
      }
    }

    // 4. Crisp circular wire guard rings & thin vertical/horizontal cross wires over fan!
    for (const ringR of [fanR - 0.6, fanR * 0.66, fanR * 0.35]) {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const p = proj(fanX + Math.cos(a) * ringR, 11.4, fanZ + Math.sin(a) * ringR);
        dot3(p[0], p[1], p[2] + 0.9, "A");
      }
    }
    for (let r = -fanR + 0.5; r <= fanR - 0.5; r += 0.65) {
      const p1 = proj(fanX + r, 11.4, fanZ);
      const p2 = proj(fanX, 11.4, fanZ + r);
      dot3(p1[0], p1[1], p1[2] + 0.95, "C");
      dot3(p2[0], p2[1], p2[2] + 0.95, "C");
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
return condenserunit_iso;
},
function(){
const soupspoon_iso = (() => {
  // れんげ　12fps・38コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    W: "#fffefb", b: "#1a54b2"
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

  // Isometric ceramic Chinese soup spoon (bowl at lower-left, sweeping curved handle up-right)
  const cx = 42, cy = 44;
  function proj(x, y, z, lift) {
    const tilt = lift * 0.14;
    const lx = x, ly = y, lz = z + (x < 0 ? (-x * tilt) : 0);
    return [cx + (lx - ly) * 0.85, cy + (lx + ly) * 0.425 - lz, lx + ly + lz * 0.08];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 38;
    const scoop = pulse(t, 3, 14, 16, 32);

    // 1. Deep oval white-porcelain bowl (centered around x = -12, y = 4)
    const rx = 17.5, ry = 12.0;
    for (let u = -rx; u <= rx; u += 0.4) {
      for (let v = -ry; v <= ry; v += 0.4) {
        const d = Math.hypot(u / rx, v / ry);
        if (d > 1.0) continue;
        // Deep parabolic ceramic cup depth
        const depth = (1 - d * d) * 10.5;
        const zIn = 6.5 - depth;
        const x = -11.5 + u, y = 4.0 + v;

        // Inner concave porcelain surface with delicate cobalt-blue rim line!
        const isBlueLine = d > 0.77 && d < 0.88;
        const isRim = d >= 0.88;
        let colIn;
        if (isRim) colIn = (u < 4 && v < 4) ? "W" : "C";
        else if (isBlueLine) colIn = "b";
        else if (depth > 7.5 && Math.abs(u + 2 - scoop * 5) < 4.5 && Math.abs(v) < 3.5) colIn = "W";
        else if (u < -3 || v < -2) colIn = "S";
        else if (d < 0.55) colIn = "A";
        else colIn = "C";

        const pIn = proj(x, y, zIn, scoop);
        dot3(pIn[0], pIn[1], pIn[2] + 0.12, colIn);

        // Thick outer white porcelain underside/walls visible on front-left & front-right!
        if (d > 0.5 || v > 0 || u > 0) {
          const zOut = zIn - 2.6;
          const pOut = proj(x, y, zOut, scoop);
          const colOut = v > 6 ? "A" : u > 8 ? "S" : "C";
          dot3(pOut[0], pOut[1], pOut[2] - 0.15, colOut);
          // Rim wall thickness around top edge
          if (d > 0.90) {
            for (let dz = 0.5; dz <= 2.6; dz += 0.55) {
              const pRim = proj(x, y, zIn - dz, scoop);
              dot3(pRim[0], pRim[1], pRim[2] + 0.05, (u > 5 && v > 0) ? "S" : dz > 1.6 ? "A" : "C");
            }
          }
        }
      }
    }

    // 2. Curved upturned thick porcelain handle extending up-right from bowl rear (s: 0..1)
    for (let s = 0; s <= 1.0; s += 0.018) {
      const hx = 3.5 + s * 28.0;
      const hy = 2.0 - s * 13.0;
      const hz = 5.8 + Math.pow(s, 1.35) * 20.5 + (s > 0.82 ? Math.pow((s - 0.82) / 0.18, 2) * 3.5 : 0);
      const hw = 4.6 - s * 1.1 + (s > 0.8 ? (s - 0.8) * 3.5 : 0);
      for (let w = -hw; w <= hw; w += 0.45) {
        const cup = (w * w) / (hw * hw) * 1.4;
        const pT = proj(hx - w * 0.35, hy + w * 0.85, hz + cup, scoop);
        let colT = Math.abs(w) > hw - 1.0 ? "b" : w < 0 ? "W" : "C";
        if (s > 0.93) colT = "b"; // subtle blue tip trim
        dot3(pT[0], pT[1], pT[2] + 0.25, colT);
        // Thick rounded underside thickness of renge handle
        for (let dz = 0.6; dz <= 2.8; dz += 0.6) {
          const pB = proj(hx - w * 0.35, hy + w * 0.85, hz + cup - dz, scoop);
          dot3(pB[0], pB[1], pB[2] + 0.1, dz > 1.8 ? "S" : "A");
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
return soupspoon_iso;
},
function(){
const floursieve_iso = (() => {
  // 粉ふるい　12fps・40コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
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

  const cx = 34, aspect = 0.44, R = 20.5;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const press = pulse(t, 4, 10, 12, 17) + pulse(t, 18, 23, 24, 30);
    const vaneAng = Math.PI * (Math.min(1, Math.max(0, (t - 4) / 9)) + Math.min(1, Math.max(0, (t - 18) / 7)));

    // 1. Hollow dark steel interior back wall inside cylindrical cup
    for (let y = 21; y <= 37; y += 0.42) {
      for (let j = 0; j < 120; j++) {
        const a = Math.PI + (j / 119) * Math.PI;
        const c = Math.cos(a), s = Math.sin(a);
        const col = c < -0.35 ? "D" : c < 0.25 ? "B" : "S";
        dot3(cx + c * (R - 1.8), y + s * (R - 1.8) * aspect, s * (R - 1.8) - 4, col);
      }
    }
    // Fine wire mesh floor screen inside bottom of cup
    for (let rx = -R + 2; rx <= R - 2; rx += 0.55) {
      for (let ry = -R + 2; ry <= R - 2; ry += 0.55) {
        if (Math.hypot(rx, ry) > R - 2) continue;
        const mesh = (Math.floor(rx * 0.9) & 1) || (Math.floor(ry * 0.9) & 1);
        dot3(cx + rx, 34.5 + ry * aspect, ry - 6, mesh ? "D" : "S");
      }
    }
    // Rotating metallic agitator bar inside cup mouth!
    const vc = Math.cos(vaneAng), vs = Math.sin(vaneAng);
    for (let s = -R + 3; s <= R - 3; s += 0.45) {
      const vx = cx + vc * s;
      const vy = 29.0 + vs * s * aspect;
      dot3(vx, vy - 1, 10 + vs * s, "C");
      dot3(vx, vy, 10 + vs * s, "A");
      dot3(vx, vy + 1, 10 + vs * s, "B");
    }
    // Hub rivet on agitator
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) dot3(cx + dx, 29.0 + dy, 16, dx < 0 && dy < 0 ? "W" : "S");
      }
    }

    // 2. Brushed silver cylindrical cup exterior (y = 21..60) with lower mesh band
    for (let y = 21; y <= 60; y += 0.36) {
      const isBand = (y >= 24 && y <= 25.5) || (y >= 49.5 && y <= 51.0);
      const isMeshLower = y > 51.0 && y < 58.0;
      const segs = 192;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15 && y > 22) continue;
        const r = isBand ? R + 0.8 : R;
        const px = cx + c * r;
        const py = y + s * r * aspect;
        let col;
        if (isBand) col = c < -0.2 ? "W" : c < 0.35 ? "A" : "S";
        else if (isMeshLower) {
          const grid = (Math.floor((a * 14)) & 1) || (Math.floor(y * 0.9) & 1);
          col = grid ? (c < 0 ? "A" : "B") : "D";
        } else {
          const l = c * -0.5 + s * 0.65;
          if (c < -0.45 && c > -0.68 && s > 0.3) col = "W";
          else if (l > 0.48) col = "C";
          else if (l > 0.16) col = "A";
          else if (l > -0.22) col = "S";
          else col = "B";
        }
        dot3(px, py, s * r, col);
      }
    }
    // Crisp rolled silver upper rim lip ring
    for (let r = R - 2.0; r <= R + 0.9; r += 0.42) {
      for (let j = 0; j < 192; j++) {
        const a = (j / 192) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        dot3(cx + c * r, 21.0 + s * r * aspect, s * r + 1.5, c < 0.25 ? "W" : "C");
      }
    }

    // 3. Angular boxy silver handle loop on right side + movable squeeze trigger lever!
    const hx0 = cx + R - 1.5, hx1 = 71;
    // Upper & lower horizontal handle struts
    for (let x = hx0; x <= hx1; x += 0.48) {
      for (let z = 0; z <= 3.5; z += 0.6) {
        dot3(x, 29.0 + z * 0.9, 6 - z, z < 1.2 ? "C" : "S");
        dot3(x, 51.0 + z * 0.9, 6 - z, z < 1.2 ? "A" : "B");
      }
    }
    // Vertical back grip bar
    for (let y = 29; y <= 54; y += 0.48) {
      for (let x = hx1 - 4.0; x <= hx1; x += 0.55) {
        dot3(x, y, 5, x < hx1 - 2.5 ? "C" : x < hx1 - 1 ? "A" : "B");
      }
    }
    // Movable squeeze trigger lever inside the handle loop (pulls toward grip!)
    const lx = hx0 + 5.8 + press * 3.8;
    for (let y = 32; y <= 50; y += 0.48) {
      for (let x = lx - 1.8; x <= lx + 1.8; x += 0.55) {
        dot3(x, y, 6, x < lx ? "W" : "S");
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
return floursieve_iso;
},
function(){
const earthenpot_iso = (() => {
  // 土鍋　12fps・44コマ（アイソメトリック・完全不透明）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  // Fully opaque palette (zero alpha transparency!)
  const palette = {
    K: "#281524", D: "#4c2935", C: "#c8d7e8", W: "#fffefc",
    j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", G: "#ffbf55", I: "#ffd588", F: "#fff1c0"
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

  const cx = 41, aspect = 0.42;

  function potR(y) {
    if (y < 43) return 26.0;
    const s = (y - 43) / 22.0;
    return 27.2 * Math.sqrt(Math.max(0.28, 1 - s * s * 0.72));
  }

  function drawEar(side, py) {
    // Wide sturdy clay ear handle protruding left (-1) or right (+1)
    for (let dx = 0; dx <= 6.8; dx += 0.45) {
      const s = dx / 6.8;
      const hw = 7.5 - s * 2.2;
      for (let dz = -hw; dz <= hw; dz += 0.5) {
        const y = py + dz * aspect * 1.15;
        const x = cx + side * (24.5 + dx);
        const col = dz < -hw * 0.3 ? (side < 0 ? "T" : "O") : dx > 5.0 ? "H" : (side < 0 ? "J" : "H");
        dot3(x, y, dz + 2, col);
        dot3(x, y + 1.8, dz + 1, "j");
        dot3(x, y + 3.0, dz, "D");
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 44;
    const heat = pulse(t, 4, 11, 13, 17) + 0.7 * pulse(t, 17, 20, 21, 24);
    const lidLift = heat * 2.6;

    // 1. Sturdy dark warm-brown earthenware donabe belly
    for (let y = 41; y <= 65; y += 0.36) {
      const r = potR(y);
      for (let j = 0; j < 220; j++) {
        const a = (j / 220) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15 && y > 43) continue;
        const l = c * -0.5 + (y - 50) * -0.025 + s * 0.62;
        let col;
        if (y < 43.2) col = c < 0.2 ? "O" : "H"; // wide upper rim lip
        else if (y > 60) col = "D";
        else if (l > 0.52) col = "T";
        else if (l > 0.22) col = "O";
        else if (l > -0.12) col = "J";
        else if (l > -0.40) col = "H";
        else col = "j";
        dot3(cx + c * r, y + s * r * aspect, s * r, col);
      }
    }
    // Wide clay side ear handles
    drawEar(-1, 44.5);
    drawEar(1, 44.5);

    // 2. Dark steaming gap ring briefly visible when lid lifts!
    for (let r = 0; r <= 23.0; r += 0.6) {
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        dot3(cx + Math.cos(a) * r, 41.0 + Math.sin(a) * r * aspect, Math.sin(a) * r - 1.5, r > 18 ? "H" : "K");
      }
    }

    // 3. Domed pale-sand glazed clay lid (lifts & tilts gently!)
    const lShift = lidLift;
    const tiltSlope = heat * 0.06;
    for (let y = 26; y <= 41.5; y += 0.38) {
      const s = (y - 26) / 15.5;
      const r = 24.4 * Math.pow(Math.max(0.06, Math.sin(s * Math.PI * 0.52)), 0.72);
      const segs = Math.max(48, Math.ceil(r * 10));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const px = cx + c * r;
        const py = y - lShift + (c * r * tiltSlope) + sn * r * aspect;
        const l = c * -0.48 + (1 - s) * 0.58 + sn * 0.45;
        let col;
        if (y > 39.8) col = c < 0 ? "O" : "H"; // lower brown rim glaze edge
        else if (l > 0.74) col = "W";
        else if (l > 0.48) col = "F";
        else if (l > 0.22) col = "I";
        else if (l > -0.1) col = "T";
        else col = "O";
        // Small dark steam vent hole on front-right slope!
        if (Math.hypot(c * r - 9.0, y - 34.5) < 2.2 && sn > 0.2) col = "K";
        dot3(px, py, sn * r + 1.5, col);
      }
    }

    // 4. Chunky round clay top lid knob (y: 19.5..26.5)
    for (let y = 20.0; y <= 26.8; y += 0.4) {
      const s = (y - 20.0) / 6.8;
      const r = s < 0.65 ? 7.6 - s * 1.4 : 6.7 + (s - 0.65) * 3.0;
      for (let j = 0; j < 96; j++) {
        const a = (j / 96) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const px = cx + c * r;
        const py = y - lShift + sn * r * aspect;
        const col = y < 21.8 ? (c < 0.2 ? "F" : "I") : c < -0.25 ? "T" : c < 0.35 ? "O" : "J";
        dot3(px, py, sn * r + 3.0, col);
      }
    }
    // Flat knob top center
    for (let rx = -7.0; rx <= 7.0; rx += 0.5) {
      for (let ry = -7.0; ry <= 7.0; ry += 0.5) {
        if (Math.hypot(rx, ry) > 7.2) continue;
        dot3(cx + rx, 20.0 - lShift + ry * aspect, ry + 3.2, rx + ry < -2 ? "W" : "F");
      }
    }

    // 5. Crisp 100% opaque curled steam puffs rising out of the vent hole!
    for (let i = 0; i < 2; i++) {
      const age = t - i * 11 - 2;
      if (age < 0 || age > 22) continue;
      for (let k = Math.max(0, age - 10); k < Math.min(18, age); k++) {
        const sx = cx + 10 + Math.round(k * 0.28 + Math.sin((k + i * 3) * 0.62) * 2.2);
        const sy = Math.round(33 - lShift - k * 1.25);
        const r = k < 10 ? 1.8 : 2.5;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) {
              dot3(sx + dx, sy + dy, 45, (dx < 0 && dy < 0) ? "W" : "C");
            }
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
return earthenpot_iso;
},
function(){
const tableknife_iso = (() => {
  // テーブルナイフ　12fps・38コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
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

  // Diagonal quarter-view axis: thick rounded silver handle at lower-left, wide rounded blade upper-right
  const ang = -0.74;
  const tilt = 0.25;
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
    const slice = 3.6 * pulse(t, 4, 16, 18, 31);
    const cx = 42 - slice * 0.72;
    const cy = 40 + slice * 0.72;

    const glintU = 5 + ((t - 9) / 14) * 32;
    const hasGlint = t > 9 && t < 23;

    // 1. Thick rounded silver ergonomic handle (u: -37 .. -4)
    for (let u = -37; u <= -4; u += 0.4) {
      const s = (u + 37) / 33; // 0 = pommel end, 1 = bolster neck
      const rw = 4.4 + 1.8 * Math.sin(Math.pow(1 - s, 0.8) * Math.PI * 0.82);
      const rh = rw * 0.68;
      for (let j = 0; j < 36; j++) {
        const th = (j / 36) * Math.PI * 2;
        const c = Math.cos(th), sn = Math.sin(th);
        const px = cx + ax[0] * u + u1[0] * (c * rw) + u2[0] * (sn * rh);
        const py = cy + ax[1] * u + u1[1] * (c * rw) + u2[1] * (sn * rh);
        const pz = ax[2] * u + u1[2] * (c * rw) + u2[2] * (sn * rh);
        const nx = u1[0] * c + u2[0] * sn, ny = u1[1] * c + u2[1] * sn, nz = u1[2] * c + u2[2] * sn;
        const l = nx * -0.5 + ny * -0.55 + nz * 0.67;
        let col;
        if (u > -6.5) col = l > 0.35 ? "W" : l > -0.1 ? "A" : "D"; // bolster ring collar
        else if (l > 0.62) col = "W";
        else if (l > 0.35) col = "C";
        else if (l > 0.05) col = "A";
        else if (l > -0.28) col = "S";
        else col = "B";
        dot3(px, py, pz, col);
      }
    }

    // 2. Flat broad butter/table knife blade with wide rounded tip (u: -4 .. +38)
    for (let u = -4; u <= 38.5; u += 0.38) {
      const s = (u + 4) / 42.5;
      let wTop, wBot;
      if (s < 0.78) {
        wTop = -3.8 - s * 1.4;
        wBot = 2.8 + s * 4.2;
      } else {
        const rs = (s - 0.78) / 0.22;
        const arc = Math.sqrt(Math.max(0, 1 - rs * rs));
        wTop = -4.9 * arc;
        wBot = 6.1 * arc;
      }
      for (let w = wTop; w <= wBot; w += 0.4) {
        const edge = (w - wTop) / Math.max(0.5, wBot - wTop); // 0 = spine, 1 = sharp bevel edge
        const thick = (1 - edge) * 1.7 + 0.4;
        const px = cx + ax[0] * u + u1[0] * w;
        const py = cy + ax[1] * u + u1[1] * w;
        const pz = ax[2] * u + u1[2] * w + thick * 0.5;
        let col;
        if (hasGlint && Math.abs(u - glintU) < 3.0) col = "W";
        else if (edge < 0.25) col = "W";
        else if (edge < 0.58) col = "C";
        else if (edge < 0.85) col = "A";
        else col = "S";
        dot3(px, py, pz, col);
        // Thick spine & rounded back side visible in quarter-view
        if (edge < 0.15 || s > 0.78 && w <= wTop + 0.6) {
          dot3(px, py + 1.4, pz - 1.2, "B");
          dot3(px, py + 2.4, pz - 2.0, "D");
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
return tableknife_iso;
},
function(){
const embroideryhoop_iso = (() => {
  // 刺繍枠　12fps・42コマ（アイソメトリック）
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
    I: "#ffd588", F: "#fff1c0", w: "#f1ddc3"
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

  // Isometric horizontal double wooden embroidery hoop viewed from above
  const cx = 41, cy = 43, aspect = 0.54;
  const R = 23.0;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 42;
    const tension = pulse(t, 4, 19, 24, 38);

    // 1. Loose cream linen cloth folds draping outward beneath the clamped wooden hoop!
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const ripple = Math.sin(a * 7 + 0.6) * 2.2 + Math.cos(a * 5) * 1.4;
      const drapeLen = 7.5 + ripple - tension * 1.8;
      for (let d = 0; d <= drapeLen; d += 0.55) {
        const rr = R + 0.5 + d;
        const dropZ = d * 0.65 + Math.sin(a * 7 + 0.6) * 1.2 * (d / drapeLen);
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * aspect + dropZ;
        const pz = Math.sin(a) * rr - dropZ * 0.6 - 4.0;
        const ridge = Math.sin(a * 7 + 0.6);
        const col = ridge > 0.35 ? "F" : ridge > -0.25 ? "I" : ridge > -0.7 ? "T" : "J";
        dot3(px, py, pz, col);
      }
    }

    // 2. Taut round cream/off-white linen fabric stretched across the hoop opening!
    for (let ry = -R; ry <= R; ry += 0.32) {
      for (let rx = -R; rx <= R; rx += 0.32) {
        const d = Math.hypot(rx, ry);
        if (d > R - 1.8) continue;
        // Faint woven cross-hatch linen cloth texture
        const weave = (Math.floor((rx + 30) * 0.9) & 1) && (Math.floor((ry + 30) * 0.9) & 1);
        let col = weave ? "w" : "W";
        // Soft radial wrinkle creases smoothing out when tension increases!
        if (tension < 0.8) {
          const ang = Math.atan2(ry, rx);
          const crease = Math.sin(ang * 5 + 0.4) * (1 - tension);
          if (d > 7 && crease > 0.72) col = "I";
          else if (d > 14 && crease < -0.7) col = "F";
        }
        if (d > R - 4.2) col = rx + ry < 0 ? "F" : "I";
        dot3(cx + rx, cy - 3.5 + ry * aspect, ry + 1.0, col);
      }
    }

    // 3. Double circular wooden hoop rings (vertical wall thickness z = 0..6.8)
    for (let z = 0; z <= 6.8; z += 0.36) {
      const segs = 220;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const outer = z > 1.2 && z < 6.0;
        const rr = outer ? R + 1.0 : R - 0.6;
        const col = z > 5.8 ? (c < 0.2 ? "Y" : "T") : s < -0.1 ? (c < 0 ? "T" : "O") : (c < -0.3 ? "T" : c < 0.35 ? "O" : "H");
        dot3(cx + c * rr, cy + 2.8 - z + s * rr * aspect, s * rr + (outer ? 2.5 : 1.0), col);
      }
    }
    // Flat upper wooden rim ring top face connecting inner & outer hoop
    for (let rr = R - 2.0; rr <= R + 1.1; rr += 0.36) {
      for (let j = 0; j < 220; j++) {
        const a = (j / 220) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const isGap = Math.abs(rr - (R - 0.4)) < 0.4;
        const col = isGap ? "H" : c + s < -0.2 ? "Y" : c + s < 0.5 ? "G" : "O";
        dot3(cx + c * rr, cy - 3.6 + s * rr * aspect, s * rr + 3.0, col);
      }
    }

    // 4. Upper-back wood clamp ears + silver threaded tension screw bolt turning!
    const bx = cx, by = cy - R * aspect - 4.0;
    for (let dy = -3.0; dy <= 3.0; dy += 0.55) {
      for (let dx = -5.0; dx <= 5.0; dx += 0.55) {
        if (Math.abs(dx) < 1.2) continue;
        dot3(bx + dx, by + dy, 8, dy < 0 ? "G" : "H");
      }
    }
    // Horizontal silver tension screw + thumb nut turning with animation
    const nutH = 2.6 - Math.abs(Math.sin(tension * Math.PI * 2)) * 1.1;
    for (let dx = -7.5; dx <= 7.5; dx += 0.5) {
      const isNut = dx > 4.2 || dx < -5.8;
      const r = isNut ? nutH : 1.2;
      for (let dy = -r; dy <= r; dy += 0.5) {
        dot3(bx + dx, by + dy - 1, 12, dy < 0 ? "W" : isNut ? "S" : "A");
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
return embroideryhoop_iso;
},
function(){
const threadsnips_iso = (() => {
  // 糸切りばさみ　12fps・42コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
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

  // Isometric quarter-view projection (laying angled pointing upper-right)
  const cx = 41, cy = 44;
  function proj(x, y, z) {
    const ang = -0.68;
    const rx = x * Math.cos(ang) - y * Math.sin(ang);
    const ry = (x * Math.sin(ang) + y * Math.cos(ang)) * 0.72 - z;
    return [cx + rx, cy + ry, (x * Math.sin(ang) + y * Math.cos(ang)) + z * 0.25];
  }

  function drawBar(x0, y0, x1, y1, w, z0, z1, colTop, colSide) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2));
    for (let i = 0; i <= len; i++) {
      const s = i / len;
      const mx = x0 + (x1 - x0) * s, my = y0 + (y1 - y0) * s;
      const dx = y1 - y0, dy = -(x1 - x0);
      const dl = Math.hypot(dx, dy) || 1;
      for (let off = -w; off <= w; off += 0.45) {
        const px = mx + (dx / dl) * off;
        const py = my + (dy / dl) * off;
        const pT = proj(px, py, z1);
        dot3(pT[0], pT[1], pT[2] + 0.1, colTop(s, off));
        if (Math.abs(off) >= w - 0.55) {
          for (let z = z0; z < z1; z += 0.6) {
            const pS = proj(px, py, z);
            dot3(pS[0], pS[1], pS[2], colSide(s, z));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 42;
    const close = pulse(t, 6, 11, 12, 16) + pulse(t, 17, 21, 22, 28);
    const spread = 11.5 * (1 - close * 0.72);

    // 1. One-piece forged dark-iron U-shaped spring curve at lower-left (x around -30..-16)
    for (let a = Math.PI * 0.5; a <= Math.PI * 1.5; a += 0.04) {
      const ux = -23.0 + Math.cos(a) * 10.5;
      const uy = Math.sin(a) * 7.8;
      for (let r = -2.2; r <= 2.2; r += 0.5) {
        const px = ux + Math.cos(a) * r;
        const py = uy + Math.sin(a) * r;
        const pT = proj(px, py, 3.6);
        dot3(pT[0], pT[1], pT[2], Math.sin(a) < 0 ? "S" : "B");
        for (let z = 0; z < 3.6; z += 0.6) {
          const pS = proj(px, py, z);
          dot3(pS[0], pS[1], pS[2], "D");
        }
      }
    }

    // 2. Two red thread-wrapped spring arms (upper & lower diverging slightly)
    const armConfigs = [
      { side: -1, zTop: 4.4, zBot: 1.0 },
      { side: 1, zTop: 3.4, zBot: 0.0 }
    ];
    for (const cfg of armConfigs) {
      const sgn = cfg.side;
      const xEnd = 7.5;
      const yEnd = sgn * (spread * 0.55);
      // Red thread-wrapped grip section (x: -22 .. +8)
      drawBar(-22, sgn * 7.8, xEnd, yEnd, 3.0, cfg.zBot, cfg.zTop, (s, off) => {
        const wrap = Math.floor(s * 18) & 1;
        if (s < 0.14 || s > 0.92) return "B"; // bare dark iron transitions
        if (off < -1.0) return wrap ? "P" : "R";
        return wrap ? "R" : "E";
      }, (s, z) => z < cfg.zBot + 1.2 ? "M" : "E");

      // Sharp tapered silver steel scissor blades pointing upper-right (x: +7 .. +34)
      const bladeLen = 28.0;
      for (let i = 0; i <= 56; i++) {
        const s = i / 56;
        const bx = 7.0 + s * bladeLen;
        const tipY = sgn * (1.2 + (1 - s) * spread * 0.45);
        const bw = Math.max(0.4, 3.2 * (1 - s * 0.85));
        for (let off = -bw; off <= bw; off += 0.45) {
          const py = tipY + off;
          const pT = proj(bx, py, cfg.zTop - 0.3);
          const isEdge = sgn < 0 ? off > bw * 0.3 : off < -bw * 0.3;
          const col = isEdge ? "W" : s > 0.65 ? "C" : (sgn < 0 ? "C" : "A");
          dot3(pT[0], pT[1], pT[2] + (sgn < 0 ? 0.5 : 0.1), col);
          if (Math.abs(off) >= bw - 0.5) {
            const pS = proj(bx, py, cfg.zBot);
            dot3(pS[0], pS[1], pS[2], "B");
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
return threadsnips_iso;
},
function(){
const gluegun_iso = (() => {
  // グルーガン　12fps・42コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", H: "#773520",
    J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    Q: "#104a64", Z: "#008c9a", X: "#1adac3", z: "#9effe4"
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

  // Isometric side-quarter view facing right (+x -> down-right slightly, +z -> up)
  const cx = 42, cy = 54;
  function proj(x, y, z) {
    return [cx + x * 0.96 - y * 0.50, cy + x * 0.16 + y * 0.44 - z, x * 0.15 + y + z * 0.05];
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
    const t = frame % 42;
    const pull = pulse(t, 2, 10, 18, 26);
    const dropSize = pulse(t, 8, 21, 23, 35);

    // 1. Opaque pale-cyan hot glue stick protruding straight out the rear (-x: -31 .. -16)
    for (let x = -31.0; x <= -15.5; x += 0.45) {
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const py = Math.cos(a) * 3.0;
        const pz = 28.5 + Math.sin(a) * 3.0;
        const p = proj(x, py, pz);
        const col = Math.sin(a) > 0.35 ? "W" : Math.cos(a) > 0.2 ? "C" : Math.sin(a) < -0.35 ? "B" : "A";
        dot3(p[0], p[1], p[2] + 0.1, col);
      }
    }

    // 2. Angled ergonomic teal resin grip handle (z: 0..24)
    for (let z = 0; z <= 24.0; z += 0.55) {
      const s = z / 24.0;
      const hx = -15.5 + s * 6.5;
      box(hx - 4.2, hx + 4.2, -3.8, 3.8, z, z + 0.8, (f, x, y) => {
        if (f === "top") return "X";
        if (f === "left") return x < hx - 1.5 ? "z" : x > hx + 2 ? "Q" : "Z";
        return "Q";
      });
    }
    // Dark base heel cap at bottom of grip handle
    box(-19.5, -11.0, -4.0, 4.0, -0.5, 2.5, (f) => f === "top" ? "X" : f === "left" ? "Q" : "D");

    // 3. Orange squeeze trigger pivoting backward under barrel when pulled!
    const trigShift = pull * 3.6;
    for (let z = 11.5; z <= 23.0; z += 0.55) {
      const s = (23.0 - z) / 11.5;
      const tx = -4.2 - s * (1.8 + trigShift);
      box(tx - 2.1, tx + 2.1, -2.5, 2.5, z, z + 0.8, (f, x) => {
        if (f === "top") return "G";
        if (f === "left") return x < tx ? "G" : "O";
        return "H";
      });
    }

    // 4. Main contoured teal-turquoise gun barrel housing (x: -16.5..+17, z: 22.5..35)
    box(-16.5, 16.5, -4.5, 4.5, 22.5, 34.5, (f, x, y, z) => {
      if (f === "top") {
        if (y < -2.0 && x < 4) return "W";
        return y > 2 ? "X" : "z";
      }
      if (f === "left") {
        // Side vent slots + molded screw circle detail
        if (x >= 1.5 && x <= 10.5 && z >= 25.5 && z <= 31.0 && Math.floor(x * 0.9) % 2 === 0) return "Q";
        if (Math.hypot(x + 8.5, z - 28.5) < 2.8) return Math.hypot(x + 8.5, z - 28.5) < 1.3 ? "C" : "D";
        if (z > 32.8) return "z";
        if (z < 24.2) return "Q";
        return x > 12 ? "Z" : "X";
      }
      return z < 24.5 ? "Q" : "Z";
    });
    // Rounded rear rubber entry boot collar holding glue stick
    for (let x = -19.0; x <= -16.0; x += 0.5) {
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const p = proj(x, Math.cos(a) * 4.0, 28.5 + Math.sin(a) * 4.0);
        dot3(p[0], p[1], p[2] + 0.2, Math.sin(a) > 0.3 ? "S" : "B");
      }
    }

    // 5. Short tapered brass hot-melt nozzle cone at front-right (x: +16.5 .. +25.5)
    for (let x = 16.5; x <= 25.5; x += 0.42) {
      const s = (x - 16.5) / 9.0;
      const r = 4.2 * (1 - s * 0.68);
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const p = proj(x, Math.cos(a) * r, 28.5 + Math.sin(a) * r);
        const col = Math.sin(a) > 0.4 ? "Y" : Math.sin(a) > -0.1 ? "G" : Math.cos(a) > 0 ? "O" : "H";
        dot3(p[0], p[1], p[2] + 0.3, col);
      }
    }

    // 6. Swelling opaque glossy white-cyan glue droplet at nozzle tip!
    if (dropSize > 0.05) {
      const dr = 1.6 + dropSize * 2.8;
      const tip = proj(26.2, 0, 27.6 - dropSize * 2.2);
      for (let dy = -Math.ceil(dr); dy <= Math.ceil(dr * 1.25); dy++) {
        for (let dx = -Math.ceil(dr); dx <= Math.ceil(dr); dx++) {
          const d = Math.hypot(dx / dr, dy / (dr * 1.15));
          if (d > 1.0) continue;
          const col = (dx < -dr * 0.2 && dy < -dr * 0.1) ? "W" : d > 0.72 ? "S" : "C";
          dot3(tip[0] + dx, tip[1] + dy, tip[2] + 6.0, col);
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
return gluegun_iso;
},
function(){
const weldingmask_iso = (() => {
  // 溶接面　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", W: "#ffffff", V: "#124135", N: "#167341",
    U: "#43b746", L: "#b1ed58", Q: "#104a64", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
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

  // Isometric curved welding helmet shell turned slightly right toward front-right
  const cx = 41, cy = 42;
  const yaw = -0.38, pitch = 0.20;
  const cyw = Math.cos(yaw), syw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    // x: right, y: down, z: forward toward viewer
    const rx = x * cyw + z * syw;
    const rz = -x * syw + z * cyw;
    const ry = y * cp - rz * sp;
    const rz2 = y * sp + rz * cp;
    return [cx + rx, cy + ry, rz2];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const open = pulse(t, 5, 18, 26, 40);
    const flipAng = open * 1.92; // radians flipping visor upward around top hinge!

    // 1. Curved protective dark navy helmet shell (dome crown + cheek shield + angled chin guard)
    for (let y = -28; y <= 28; y += 0.38) {
      const yn = y / 28;
      // Wide rounded brow narrowing gently toward sloped chin bib
      const rx = y < -4 ? 21.0 * Math.sqrt(Math.max(0.05, 1 - Math.pow((y + 4) / 25, 2))) : 21.0 * (1 - Math.pow((y + 4) / 36, 1.45) * 0.55);
      const rzBase = y < 4 ? 17.5 : 17.5 - (y - 4) * 0.25;
      for (let j = 0; j < 200; j++) {
        const a = (j / 200) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        // Hollow open back half of helmet shell
        if (s < -0.58) continue;
        // Front eye opening flattened nicely across brow
        const isFrontFlat = s > 0.55 && y > -15 && y < 12;
        const lx = c * rx;
        const lz = isFrontFlat ? 14.5 + (1 - Math.abs(c)) * 2.5 : s * rzBase;
        // Sloping chin rib creases
        let col;
        const l = c * -0.45 + yn * -0.35 + s * 0.72;
        if (s < -0.38) col = "K"; // dark hollow interior edge
        else if (y > -12 && y < 2 && Math.abs(lx) < 13.8 && s > 0.45) {
          // Clear pale-blue inner protective glass shield revealed behind flip-up frame!
          if (Math.abs(lx) > 12.2 || y < -10.5 || y > 0.5) col = "B";
          else col = (lx + y < -8) ? "W" : (lx < 0 ? "n" : lx < 6 ? "d" : "c");
        } else {
          if (l > 0.58) col = "S";
          else if (l > 0.16) col = "B";
          else col = "D";
          // Vertical molded armor crease lines on chin slope
          if (y > 6 && (Math.abs(lx - 7) < 0.8 || Math.abs(lx + 7) < 0.8)) col = lx < 0 ? "S" : "K";
          // Subtle rim highlight along top crown dome
          if (y < -20 && c < 0.2 && s > 0.2) col = "A";
        }
        const p = proj(lx, y, lz);
        dot3(p[0], p[1], p[2], col);
      }
    }

    // 2. Round side tension adjustment knob mounted on left cheek side!
    for (let dy = -4.2; dy <= 4.2; dy += 0.5) {
      for (let dz = -4.2; dz <= 4.2; dz += 0.5) {
        if (Math.hypot(dy, dz) > 4.2) continue;
        for (let dx = -2.2; dx <= 0.5; dx += 0.7) {
          const p = proj(-20.8 + dx, -3.0 + dy, 0.5 + dz);
          dot3(p[0], p[1], p[2] + 0.5, dx < -1.5 ? "A" : dy < -1 ? "S" : "D");
        }
      }
    }

    // 3. Flip-up rectangular dark-green tinted glass visor frame hinged at brow (y = -13, z = 17.5)
    const ca = Math.cos(flipAng), sa = Math.sin(flipAng);
    const vW = 14.5, vH = 14.5;
    for (let vx = -vW; vx <= vW; vx += 0.48) {
      for (let d = 0; d <= vH; d += 0.48) {
        const isBorder = Math.abs(vx) > vW - 2.2 || d < 2.2 || d > vH - 2.2;
        const ly = -13.0 + d * ca;
        const lz = 18.0 + d * sa;
        let col;
        if (isBorder) {
          col = (d < 2.2 && vx < 4) ? "A" : (vx < -vW + 2.2) ? "S" : "D";
        } else {
          // Dark green welding filter glass with crisp bright lime glint streak
          if (vx + d * 0.6 < -2.0 && vx + d * 0.6 > -5.5 && d < 9) col = "L";
          else col = vx < -1 ? "U" : vx < 6 ? "N" : "V";
        }
        const pF = proj(vx, ly, lz);
        dot3(pF[0], pF[1], pF[2] + 1.8, col);
        // Frame depth rim
        if (isBorder) {
          const pB = proj(vx, ly - sa * 1.6, lz - ca * 1.6);
          dot3(pB[0], pB[1], pB[2] + 1.2, "B");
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
return weldingmask_iso;
}
]);
