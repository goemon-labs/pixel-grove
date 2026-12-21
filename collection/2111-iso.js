window.pixelBatch("2111-iso",[
function(){
const templehall_iso = (() => {
  // 寺の本堂　12fps・52コマ（アイソメトリック）
  const size = 84;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffbf55", Y: "#fff393", I: "#ffd588", F: "#fff1c0"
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

  // Standard 2:1 isometric projection: x -> down-right, y -> down-left, z -> up
  // Light from upper-left-front: top brightest, y=+max face (front-left) medium, x=+max face (front-right) dark
  const cx = 42, cy = 48;
  const sxk = 0.72, syk = 0.36;
  function proj(x, y, z) {
    return [cx + (x - y) * sxk, cy + (x + y) * syk - z * 0.86, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    const steps = 1.25;
    // Top face (z = z1)
    for (let x = x0; x <= x1; x += 0.65) {
      for (let y = y0; y <= y1; y += 0.65) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.05, fn("top", x, y, z1));
      }
    }
    // Front-left face (y = y1)
    for (let x = x0; x <= x1; x += 0.65) {
      for (let z = z0; z <= z1; z += 0.65) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    // Front-right face (x = x1)
    for (let y = y0; y <= y1; y += 0.65) {
      for (let z = z0; z <= z1; z += 0.65) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
    void steps;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 52;
    const open = pulse(t, 6, 19, 29, 45);

    // 1. Stone foundation platform
    box(-21, 21, -17, 17, 0, 6.5, (f, x, y, z) => {
      if (f === "top") return (x < 0 && y > 10) ? "C" : "A";
      if (f === "left") {
        if (z > 5.3) return "C";
        if (z < 1.2) return "D";
        return ((Math.floor((x + 25) / 6) + Math.floor(z / 2.5)) & 1) ? "A" : "S";
      }
      if (z > 5.3) return "S";
      if (z < 1.2) return "D";
      return ((Math.floor((y + 20) / 6) + Math.floor(z / 2.5)) & 1) ? "B" : "D";
    });

    // 2. Front wooden staircase protruding on front-left facade (y = 17..24)
    for (let i = 0; i < 3; i++) {
      const zTop = 6.0 - i * 2.0;
      const yMax = 19.3 + i * 2.2;
      box(-7.5, 7.5, 17, yMax, 0, zTop, (f) => {
        if (f === "top") return "S";
        if (f === "left") return zTop > 4 ? "A" : "B";
        return "D";
      });
    }
    // Wooden handrails flanking front steps
    for (const rx of [-7.5, 7.5]) {
      box(rx - 0.8, rx + 0.8, 17, 24.0, 0, 8.2, (f, x, y, z) => {
        if (z > 6.5) return f === "top" ? "I" : "T";
        return f === "left" ? "O" : "H";
      });
    }

    // 3. Main temple wooden hall body
    box(-18, 18, -14, 14, 6.5, 25.0, (f, x, y, z) => {
      if (f === "top") return "H";
      // Front-left facade (entrance side)
      if (f === "left") {
        // Horizontal wooden beams
        if (z > 23.0 || (z > 8.5 && z < 10.0) || z < 7.5) return "H";
        // Thick round corner & doorway pillars
        if (Math.abs(x) > 15.8 || (Math.abs(x) > 7.5 && Math.abs(x) < 10.0)) {
          return x < 0 ? "T" : "O";
        }
        // Central double sliding door recess
        if (Math.abs(x) <= 7.5 && z >= 7.5 && z <= 21.0) {
          const gap = open * 4.5;
          if (Math.abs(x) <= gap) {
            // Warm glowing golden interior sanctuary!
            const glow = Math.hypot(x * 0.8, z - 14.0);
            if (glow < 3.0) return open > 0.5 ? "F" : "Y";
            if (glow < 5.5) return open > 0.5 ? "Y" : "G";
            return "O";
          }
          // Sliding wooden lattice doors
          const lx = x < 0 ? x + gap : x - gap;
          const lattice = (Math.floor((lx + 20) * 0.8) % 2 === 0) || (Math.floor(z * 0.65) % 2 === 0);
          if (z > 19.6 || z < 8.6 || Math.abs(lx) < 0.7) return "j";
          return lattice ? "J" : "H";
        }
        // Left & right side wall lattice windows
        if (Math.abs(x) > 10.0 && Math.abs(x) < 15.8 && z > 12.0 && z < 20.0) {
          return (Math.floor(x * 1.1) % 2 === 0 || Math.abs(z - 16) < 0.6) ? "I" : "j";
        }
        return "O";
      }
      // Front-right wall (darker shade)
      if (z > 23.0 || (z > 8.5 && z < 10.0) || z < 7.5) return "j";
      if (Math.abs(y) > 11.8 || Math.abs(y) < 1.2) return "H";
      if (Math.abs(y) > 4.0 && Math.abs(y) < 10.0 && z > 12.0 && z < 20.0) {
        return (Math.floor(y * 1.1) % 2 === 0 || Math.abs(z - 16) < 0.6) ? "O" : "j";
      }
      return "H";
    });

    // Dark timber floor eave beam under roof
    box(-21, 21, -17, 17, 23.2, 25.4, (f) => f === "left" ? "H" : "j");

    // 4. Sweeping curved upturned Japanese blue-grey tiled roof (irimoya hip-gable)
    for (let y = -23.5; y <= 23.5; y += 0.55) {
      for (let x = -27.5; x <= 27.5; x += 0.55) {
        const ax = Math.max(0, Math.abs(x) - 10.0) / 17.5;
        const ay = Math.abs(y) / 23.5;
        const d = Math.max(ax * 0.92, ay);
        if (d > 1.03) continue;
        // Concave sweeping temple slope + upturned flaring corner eaves!
        const cornerFlare = Math.pow(Math.abs(x) / 27.5, 2.2) * Math.pow(Math.abs(y) / 23.5, 1.8) * 5.2;
        const z = 44.0 - Math.pow(d, 0.85) * 19.5 + cornerFlare;
        // Thickness underside skirt on outer edge
        const isEdge = d > 0.95;
        const isRidge = Math.abs(y) < 1.8 && Math.abs(x) <= 13.5;
        const isHip = Math.abs(Math.abs(x) - 10.0 - ay * 16.2) < 1.4 && d > 0.1;
        const rib = (Math.floor((x + 30) / 2.2) & 1) === 0;
        let col;
        if (isRidge) {
          col = (y < 0.2) ? "C" : "S";
          if (Math.abs(x) > 12.2) col = "A"; // ornamental ridge end caps
        } else if (isHip) {
          col = (y > 0 && x < 0) ? "C" : (x > 0 ? "B" : "A");
        } else if (isEdge) {
          col = y > 0 && x < 0 ? "A" : "D";
        } else if (y >= 0) {
          // Front-left slope (lit mid-bright)
          col = rib ? (d < 0.4 ? "C" : "A") : "S";
        } else {
          // Back-right slope (darker)
          col = rib ? "S" : "B";
        }
        const p = proj(x, y, z);
        dot3(p[0], p[1], p[2] + 0.12, col);
        if (isEdge) {
          for (let dz = 0.6; dz <= 2.4; dz += 0.6) {
            const p2 = proj(x, y, z - dz);
            dot3(p2[0], p2[1], p2[2], dz < 1.4 ? "B" : "D");
          }
        }
      }
    }

    // Thick raised main ridge beam + upturned ornamental finials (shachihoko/oni-gawara)
    box(-14.5, 14.5, -1.6, 1.6, 43.2, 46.8, (f, x, y, z) => {
      if (f === "top") return z > 45.8 ? "C" : "A";
      if (f === "left") return z > 45.2 ? "A" : "S";
      return "B";
    });
    for (const ex of [-14.2, 14.2]) {
      box(ex - 1.5, ex + 1.5, -1.8, 1.8, 45.5, 50.0, (f) => f === "top" ? "C" : f === "left" ? "A" : "D");
    }

    // 5. Crisp 1px silhouette outline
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
return templehall_iso;
},
function(){
const restaurant_iso = (() => {
  // レストラン　12fps・48コマ（アイソメトリック）
  const size = 84;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    C: "#deeeff", W: "#fffefa", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", j: "#541f25", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    Y: "#fff393", I: "#ffd588", F: "#fff1c0", Q: "#104967",
    b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff"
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

  const cx = 42, cy = 53;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.85, cy + (x + y) * 0.425 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.65) {
      for (let y = y0; y <= y1; y += 0.65) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.04, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.65) {
      for (let z = z0; z <= z1; z += 0.65) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.65) {
      for (let z = z0; z <= z1; z += 0.65) {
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
    const litOn = t >= 11 && t < 37;
    const breeze = Math.sin((t * Math.PI) / 12);

    // 1. Stone sidewalk / step base plinth
    box(-21, 21, -16, 17, 0, 2.5, (f) => f === "top" ? "C" : f === "left" ? "S" : "B");

    // 2. Main 1-story restaurant building block
    box(-19, 19, -14, 14, 2.5, 29.0, (f, x, y, z) => {
      if (f === "top") return "O";
      if (f === "left") {
        // Warm cream plaster upper facade + brick dado lower edge
        if (z < 6.0) return ((Math.floor(x * 0.5) + Math.floor(z * 0.6)) & 1) ? "O" : "J";
        // Large panoramic glass pane on left side
        if (x >= -15.5 && x <= 4.5 && z >= 8.5 && z <= 21.5) {
          // Dark wooden frame + cross mullions
          if (x < -14.2 || x > 3.2 || z < 9.6 || z > 20.3) return "H";
          if (Math.abs(x + 5.5) < 0.7 || Math.abs(z - 16.5) < 0.7) return "H";
          const diag = x + z * 0.8;
          if (litOn) return diag < 8 ? "Y" : diag < 14 ? "G" : "I";
          return diag < 5 ? "n" : diag < 11 ? "d" : diag < 16 ? "c" : "b";
        }
        // Wooden entrance door on front-right
        if (x >= 7.5 && x <= 15.8 && z >= 2.5 && z <= 21.0) {
          if (x < 8.6 || x > 14.7 || z > 19.8) return "j";
          if (x >= 9.4 && x <= 13.9 && z >= 12.2 && z <= 18.8) {
            return litOn ? (x < 12 ? "Y" : "G") : (x + z < 26 ? "W" : "d");
          }
          if (Math.abs(x - 10.0) < 0.8 && Math.abs(z - 9.8) < 1.0) return "Y"; // doorknob
          return "J";
        }
        return z > 24 ? "T" : "I";
      }
      // Front-right side wall (darker warm brick & side pane)
      if (z < 6.0) return ((Math.floor(y * 0.5) + Math.floor(z * 0.6)) & 1) ? "H" : "j";
      if (y >= -7.0 && y <= 7.0 && z >= 11.0 && z <= 20.0) {
        if (y < -5.8 || y > 5.8 || z < 12.0 || z > 19.0) return "j";
        return litOn ? (y < 0 ? "G" : "O") : (y < 0 ? "c" : "b");
      }
      return z > 24 ? "O" : "J";
    });

    // 3. Flat rooftop parapet ledge
    box(-21, 21, -16, 16, 27.5, 32.0, (f, x, y, z) => {
      if (f === "top") return z > 31 ? "T" : "O";
      if (f === "left") return z > 30.8 ? "I" : "O";
      return z > 30.8 ? "O" : "H";
    });
    // Slightly recessed inner roof top deck
    box(-18, 18, -13, 13, 30.5, 32.6, (f) => f === "top" ? "J" : "H");

    // 4. Red & white striped sloped awning wrapping front-left facade (flapping lightly!)
    for (let x = -20.5; x <= 20.5; x += 0.55) {
      for (let s = 0; s <= 1.0; s += 0.08) {
        const y = 14.0 + s * 8.2;
        const flap = s > 0.7 ? (s - 0.7) * 3.8 * breeze : 0;
        const z = 27.0 - s * 5.8 + flap;
        const isRed = (Math.floor((x + 24) / 4.2) & 1) === 0;
        let col;
        if (isRed) col = s > 0.85 ? "M" : s < 0.25 ? "P" : "R";
        else col = s > 0.85 ? "S" : "W";
        const p = proj(x, y, z);
        dot3(p[0], p[1], p[2] + 0.15, col);
        // Scalloped hanging valance flap at front edge
        if (s >= 0.96) {
          for (let vz = 0.6; vz <= 2.4; vz += 0.6) {
            const wave = Math.sin(((x + 24) / 4.2) * Math.PI) * 0.7;
            if (vz > 1.9 + wave) continue;
            const pv = proj(x, y, z - vz);
            dot3(pv[0], pv[1], pv[2] + 0.15, isRed ? (vz > 1.4 ? "M" : "E") : (vz > 1.4 ? "S" : "C"));
          }
        }
      }
    }

    // 5. Big round rooftop sign with crisp gold rim, red center, and white fork & knife (facing front-left)
    const sY = 8.0;
    // Sign mounting struts
    for (const sx of [-5.5, 5.5]) {
      box(sx - 0.9, sx + 0.9, sY - 0.9, sY + 0.9, 32, 36, () => "D");
    }
    const rOuter = 11.2, zCenter = 45.5;
    for (let dz = -rOuter; dz <= rOuter; dz += 0.5) {
      for (let dx = -rOuter; dx <= rOuter; dx += 0.5) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        // Sign face + solid 3D thickness back
        for (let dy = 0; dy <= 2.6; dy += 0.85) {
          const p = proj(dx, sY - dy, zCenter + dz);
          let col;
          if (dy > 0.4) {
            col = dx > 2 ? "H" : "O";
          } else if (d > rOuter - 2.0) {
            col = dz > 2 ? "Y" : dx < 0 ? "G" : "O";
          } else {
            col = d > rOuter - 2.8 ? "M" : "R";
            // Fork icon on left (dx around -3.8)
            if (Math.abs(dx + 3.8) <= 0.85 && dz >= -6.2 && dz <= 6.2) col = "W";
            if (dz >= 1.5 && dz <= 6.2 && (Math.abs(dx + 5.6) <= 0.6 || Math.abs(dx + 2.0) <= 0.6)) col = "W";
            if (dz >= 0.8 && dz <= 2.1 && dx >= -6.0 && dx <= -1.6) col = "W";
            // Knife icon on right (dx around +3.4)
            if (dx >= 2.2 && dx <= 4.3 && dz >= -6.2 && dz <= 0.2) col = "W";
            if (dx >= 2.2 && dx <= 5.4 && dz >= -0.2 && dz <= 6.2 && dx - 2.2 <= 3.2 - (dz - 2.5) * 0.45) col = "W";
          }
          dot3(p[0], p[1], p[2] + 0.25, col);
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
return restaurant_iso;
},
function(){
const barberpole_iso = (() => {
  // 理髪店のサインポール　12fps・16コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff"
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

  function silverCol(nx, ny, nz) {
    const l = nx * -0.5 + ny * -0.58 + nz * 0.65;
    if (l > 0.72) return "W";
    if (l > 0.44) return "C";
    if (l > 0.16) return "A";
    if (l > -0.14) return "S";
    if (l > -0.44) return "B";
    return "D";
  }

  const cx = 41, aspect = 0.42;

  // Vertical profile from y = 10 (top dome apex) to y = 73 (bottom dome apex)
  function capR(y) {
    if (y >= 10 && y < 18) {
      const s = (18 - y) / 8;
      return 14.5 * Math.sqrt(Math.max(0, 1 - s * s));
    }
    if (y >= 18 && y < 22) return 17.5; // wide top silver collar rim
    if (y >= 22 && y < 24.5) return 15.0;
    if (y >= 57.5 && y < 60) return 15.0;
    if (y >= 60 && y < 64) return 17.5; // wide bottom silver collar rim
    if (y >= 64 && y <= 72) {
      const s = (y - 64) / 8;
      return 14.5 * Math.sqrt(Math.max(0, 1 - s * s));
    }
    return 13.0; // clear glass rotating stripe tube
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 16;

    const stripes = [
      ["R", "P", "E", "M"],
      ["W", "W", "C", "A"],
      ["c", "d", "b", "a"],
      ["W", "W", "C", "A"]
    ];

    for (let y = 10; y <= 72; y += 0.42) {
      const isGlass = y >= 24.5 && y < 57.5;
      const r = capR(y);
      const segs = Math.max(12, Math.ceil(r * 8));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const px = cx + c * r;
        const py = y + s * r * aspect;
        const pz = s * r;
        if (s < -0.15 && y > 22 && y < 64) continue;

        if (isGlass) {
          // Rotating diagonal helical stripes flowing smoothly upward!
          const angleNorm = ((a - Math.PI * 0.5) / (Math.PI * 2) + 2) % 1;
          const phase = ((y * 0.048) + angleNorm * 2.0 + t / 16) % 1;
          const stripeIdx = Math.floor(phase * 4) % 4;
          const tone = c > 0.55 ? 3 : c > 0.12 ? 2 : c < -0.45 ? 1 : 0;
          let col = stripes[stripeIdx][tone];
          // Crisp opaque glass vertical highlight streaks on left & right edge
          if (s > 0.25 && c > -0.68 && c < -0.50) col = "W";
          if (s > 0.25 && c > 0.72 && c < 0.85) col = "C";
          dot3(px, py, pz, col);
        } else {
          let ny = 0;
          if (y < 18) ny = -(18 - y) / 8;
          else if (y > 64) ny = (y - 64) / 8;
          let col = silverCol(c, ny, s);
          if ((y >= 18 && y < 19.2) || (y >= 60 && y < 61.2)) col = c < 0.2 ? "W" : "C";
          if ((y >= 21 && y < 22) || (y >= 63 && y < 64)) col = "D";
          dot3(px, py, pz, col);
        }
      }
    }

    // Flat top face of upper silver collar rim
    for (let r = 13.8; r <= 17.6; r += 0.5) {
      const segs = Math.max(20, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        dot3(cx + c * r, 18.0 + s * r * aspect, s * r + 0.6, c < 0.25 ? "W" : "C");
      }
    }
    // Flat top ledge of lower silver collar rim
    for (let r = 13.0; r <= 17.6; r += 0.5) {
      const segs = Math.max(20, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < 0) continue;
        dot3(cx + c * r, 60.0 + s * r * aspect, s * r + 0.6, c < 0.25 ? "C" : "A");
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
return barberpole_iso;
},
function(){
const clawmachine_iso = (() => {
  // クレーンゲーム機　12fps・60コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", H: "#773520", J: "#af5126",
    G: "#ffbf24", Y: "#fff18b", F: "#fff4d0", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff", m: "#991647",
    r: "#da3973", p: "#ff84a9", u: "#ffced5"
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

  const cx = 41, cy = 62;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.86, cy + (x + y) * 0.43 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.6) {
      for (let y = y0; y <= y1; y += 0.6) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.04, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.6) {
      for (let z = z0; z <= z1; z += 0.6) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.6) {
      for (let z = z0; z <= z1; z += 0.6) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function line3(a, b, col, rad = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const p = proj(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s);
      dot3(p[0], p[1], p[2] + rad, col);
      if (rad > 0.7) {
        dot3(p[0] + 1, p[1], p[2] + rad - 0.1, col);
        dot3(p[0], p[1] + 1, p[2] + rad - 0.1, col);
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
    const t = frame % 60;
    const clawX = -6.5 + 11.5 * pulse(t, 2, 12, 42, 55);
    const dropZ = 39.5 - 9.5 * pulse(t, 11, 19, 26, 39);
    const pinch = pulse(t, 20, 26, 36, 45);

    // 1. Lower pink cabinet base (z = 0..19)
    box(-14, 14, -12, 12, 0, 19, (f, x, y, z) => {
      if (f === "top") return "p";
      if (f === "left") {
        // Dark prize pickup chute on front-left
        if (x >= -8.5 && x <= 1.5 && z >= 3.5 && z <= 12.5) {
          if (x < -7.4 || x > 0.4 || z < 4.5 || z > 11.5) return "D";
          return z > 9.5 ? "B" : "K";
        }
        // Small coin slot plate on right
        if (x >= 5.5 && x <= 9.5 && z >= 6.0 && z <= 11.0) {
          return Math.abs(x - 7.5) < 0.7 ? "K" : "A";
        }
        if (z < 2.2) return "M";
        if (x < -12 || x > 12) return "p";
        return "r";
      }
      if (z < 2.2) return "M";
      return "m";
    });

    // 2. Protruding front control console deck (y = 12..19)
    box(-14, 14, 12, 18.5, 16, 20.5, (f, x, y, z) => {
      if (f === "top") return y > 17 ? "u" : "p";
      if (f === "left") return z > 19.3 ? "u" : "r";
      return "m";
    });
    // Red joystick + yellow round button on control console
    line3([-6, 15.2, 20.5], [-6, 15.2, 24.5], "S", 0.8);
    box(-7.5, -4.5, 13.8, 16.8, 24.0, 27.0, (f) => f === "top" ? "W" : f === "left" ? "R" : "M");
    box(3.5, 8.5, 13.8, 17.0, 20.5, 22.8, (f) => f === "top" ? "F" : f === "left" ? "Y" : "G");

    // 3. Recessed interior stage floor + cool cyan back/right walls (NO prizes!)
    // Floor at z = 19.5
    for (let x = -12.5; x <= 12.5; x += 0.65) {
      for (let y = -10.5; y <= 10.5; y += 0.65) {
        const p = proj(x, y, 19.5);
        dot3(p[0], p[1], p[2] + 0.05, (x < -3 && y > 3) ? "S" : "B");
      }
    }
    // Back-left interior wall (x = -12.5)
    for (let y = -11; y <= 11; y += 0.65) {
      for (let z = 19.5; z <= 46; z += 0.65) {
        const p = proj(-12.5, y, z);
        dot3(p[0], p[1], p[2], z > 36 ? "n" : z > 27 ? "d" : "c");
      }
    }
    // Back-right interior wall (y = -11)
    for (let x = -12.5; x <= 12.5; x += 0.65) {
      for (let z = 19.5; z <= 46; z += 0.65) {
        const p = proj(x, -11, z);
        dot3(p[0], p[1], p[2], z > 37 ? "d" : z > 28 ? "c" : "b");
      }
    }

    // 4. Overhead silver gantry rail track inside glass box
    line3([-12, 0, 44.0], [12, 0, 44.0], "A", 0.9);
    line3([-12, -2.5, 44.0], [12, -2.5, 44.0], "S", 0.7);

    // 5. Moving crane carriage, cable, motor hub, and 3-prong silver claw
    box(clawX - 2.6, clawX + 2.6, -2.6, 2.6, 42.2, 45.2, (f) => f === "top" ? "C" : f === "left" ? "A" : "B");
    line3([clawX, 0, 42.5], [clawX, 0, dropZ + 2.5], "D", 0.8);
    // Silver claw motor head
    box(clawX - 2.2, clawX + 2.2, -2.2, 2.2, dropZ, dropZ + 3.2, (f) => f === "top" ? "W" : f === "left" ? "C" : "S");
    // 3 metallic prongs opening/closing around claw center
    const spread = 4.6 - pinch * 2.4;
    const prongs = [
      [-spread, 1.4],
      [spread, 1.4],
      [0, -spread * 0.9]
    ];
    for (const [px, py] of prongs) {
      const mid = [clawX + px * 0.9, py * 0.9, dropZ - 2.8];
      const tip = [clawX + px * 0.42, py * 0.42, dropZ - 6.8];
      line3([clawX, 0, dropZ], mid, "C", 0.8);
      line3(mid, tip, "W", 0.75);
    }

    // 6. Subtle glass corner reflection streaks on front-left/right panes (no solid fill to keep claw crystal clear)
    for (let z = 22; z <= 43; z += 0.65) {
      const p1 = proj(-10 + (z - 22) * 0.16, 11.8, z);
      if (z > 27 && z < 38) dot3(p1[0], p1[1], p1[2] + 4.0, "C");
      const p2 = proj(13.8, -5 + (z - 22) * 0.15, z);
      if (z > 30 && z < 40) dot3(p2[0], p2[1], p2[2] + 4.0, "A");
    }

    // 7. Four slender pink corner pillars framing the glass box
    for (const [px, py] of [[-13.2, 11.2], [13.2, 11.2], [13.2, -11.2], [-13.2, -11.2]]) {
      box(px - 1.1, px + 1.1, py - 1.1, py + 1.1, 19, 47, (f) => {
        if (f === "top") return "u";
        if (f === "left") return px < 0 ? "p" : "r";
        return "m";
      });
    }

    // 8. Top chunky pink marquee crown with golden jewel emblem (no text!)
    box(-14.5, 14.5, -12.5, 12.5, 47, 56, (f, x, y, z) => {
      if (f === "top") return z > 55 ? "u" : "p";
      if (f === "left") {
        if (Math.abs(x) < 4.8 && z >= 49.5 && z <= 53.5) {
          return (z > 52.0 && x < 0) ? "Y" : "G";
        }
        return z > 54 ? "u" : z < 48.2 ? "m" : "p";
      }
      return z > 54 ? "p" : z < 48.2 ? "M" : "r";
    });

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
return clawmachine_iso;
},
function(){
const capsulemachine_iso = (() => {
  // カプセルトイ販売機　12fps・52コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", G: "#ffbf24",
    U: "#43b746", L: "#b1ed58", Q: "#104a64", X: "#1adac3",
    c: "#148cef", n: "#a6f2ff", h: "#9556e7", r: "#da3973"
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

  const cx = 41, cy = 62;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.85, cy + (x + y) * 0.425 - z, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.6) {
      for (let y = y0; y <= y1; y += 0.6) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.04, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.6) {
      for (let z = z0; z <= z1; z += 0.6) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.6) {
      for (let z = z0; z <= z1; z += 0.6) {
        const p = proj(x1, y, z);
        dot3(p[0], p[1], p[2], fn("right", x1, y, z));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Screen-space round capsule ball helper for vivid opaque colorful globes
  function drawCapsule(sx, sy, sz, rad, mainCol, shadeCol, capCol) {
    const r2 = rad * rad;
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        let col;
        if (d2 > (rad - 0.9) * (rad - 0.9)) col = "D";
        else if (dy < -rad * 0.1) col = dx < 0 ? "C" : capCol;
        else if (Math.abs(dy + rad * 0.1) < 0.7) col = "B";
        else col = (dx + dy > rad * 0.35) ? shadeCol : mainCol;
        if (dx < -rad * 0.25 && dy < -rad * 0.2 && dx > -rad * 0.65 && dy > -rad * 0.65) col = "W";
        dot3(sx + dx, sy + dy, sz + Math.sqrt(Math.max(0, r2 - d2)), col);
      }
    }
  }

  // Colorful gachapon balls packed neatly inside the glass globe
  const capsules = [
    [-8, 6, 4.4, "R", "M", "A"], [0, 7, 4.5, "G", "E", "A"], [8, 5, 4.3, "U", "Q", "A"],
    [-10, -1, 4.3, "h", "D", "A"], [-2, 0, 4.6, "c", "Q", "A"], [6, -1, 4.4, "r", "M", "A"],
    [-7, -7, 4.2, "G", "E", "A"], [1, -7, 4.4, "R", "M", "A"], [8, -7, 4.1, "X", "Q", "A"],
    [-3, -12, 3.8, "L", "U", "A"], [4, -12, 3.8, "h", "D", "A"]
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 52;
    const spin = Math.PI * pulse(t, 2, 20, 35, 48);

    // 1. Red lower machine pedestal cabinet (z = 0..24)
    box(-13, 13, -12, 12, 0, 24, (f, x, y, z) => {
      if (f === "top") return "P";
      if (f === "left") {
        // Recessed dark dispenser chute
        if (x >= -6.5 && x <= 6.5 && z >= 2.8 && z <= 10.2) {
          if (x < -5.4 || x > 5.4 || z < 3.8 || z > 9.2) return "D";
          return z > 7.5 ? "B" : "K";
        }
        // Gold coin plate
        if (x >= -10.5 && x <= -7.5 && z >= 14.5 && z <= 20.0) {
          return Math.abs(x + 9.0) < 0.6 ? "D" : "G";
        }
        if (z < 2.2) return "M";
        if (z > 21.8) return "P";
        return "R";
      }
      if (z < 2.2) return "M";
      return "E";
    });

    // Dispensed bouncing capsule inside chute
    if (t > 17 && t < 42) {
      const amount = pulse(t, 17, 23, 36, 42);
      const bounce = 2.0 * pulse(t, 23, 25, 26, 29);
      const p = proj(0, 12.2 + amount * 1.4, 6.2 + bounce);
      drawCapsule(p[0], p[1], p[2] + 5, 3.6 * Math.max(0.5, amount), "X", "Q", "A");
    }

    // 2. Protruding white/silver turning knob on front-left facade
    const kx = 0.5, ky = 12.6, kz = 17.0;
    for (let dy = 0; dy <= 2.8; dy += 0.6) {
      for (let dz = -5.0; dz <= 5.0; dz += 0.55) {
        for (let dx = -5.0; dx <= 5.0; dx += 0.55) {
          if (Math.hypot(dx, dz) > 5.0) continue;
          const p = proj(kx + dx, ky + dy, kz + dz);
          dot3(p[0], p[1], p[2] + 0.4, dy < 1.1 ? "S" : dz > 2 ? "W" : "C");
        }
      }
    }
    const ca = Math.cos(spin), sa = Math.sin(spin);
    for (let s = -4.5; s <= 4.5; s += 0.5) {
      for (let w = -1.6; w <= 1.6; w += 0.55) {
        const dx = s * ca - w * sa;
        const dz = s * sa + w * ca;
        for (let dy = 2.8; dy <= 4.8; dy += 0.6) {
          const p = proj(kx + dx, ky + dy, kz + dz);
          dot3(p[0], p[1], p[2] + 0.8, dy > 4.0 ? "W" : w > 0 ? "A" : "S");
        }
      }
    }

    // 3. Round red lower collar ring linking cabinet to glass globe (z = 24..27)
    for (let z = 24; z <= 27.5; z += 0.5) {
      const r = 13.0;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * r, sn * r, z);
        dot3(p[0], p[1], p[2] + 0.5, z > 26.5 ? "P" : c < sn ? "R" : "M");
      }
    }

    // 4. Clean centered spherical glass globe (centered at screen (41, 25), rx = 16.5, ry = 14.5)
    const gcx = 41, gcy = 25.5, grx = 16.8, gry = 14.8;
    for (let dy = -Math.ceil(gry); dy <= Math.ceil(gry); dy++) {
      for (let dx = -Math.ceil(grx); dx <= Math.ceil(grx); dx++) {
        const d2 = (dx / grx) ** 2 + (dy / gry) ** 2;
        if (d2 > 1.0) continue;
        // Pale translucent-looking opaque glass backdrop + crisp border rim
        let col = d2 > 0.85 ? "A" : (dx < -4 ? "C" : "n");
        if (d2 > 0.92 && dx + dy > 2) col = "B";
        dot3(gcx + dx, gcy + dy, -5, col);
      }
    }
    // Packed colorful capsules inside the globe
    for (const [ox, oy, rad, mc, sc, cc] of capsules) {
      drawCapsule(gcx + ox, gcy + oy, 10 - oy * 0.5, rad, mc, sc, cc);
    }
    // Crisp curved glass specular highlight streaks on upper-left & subtle lower rim
    for (let a = 2.0; a < 3.6; a += 0.06) {
      const hx = gcx + Math.cos(a) * (grx - 2.8);
      const hy = gcy + Math.sin(a) * (gry - 2.4);
      dot3(hx, hy, 40, "W");
      dot3(hx + 1, hy, 40, "W");
    }
    // Thin front cyan glass rim ring wrapping around bottom edge
    for (let a = 0.0; a <= Math.PI; a += 0.04) {
      const rx = gcx + Math.cos(a) * grx;
      const ry = gcy + Math.sin(a) * gry;
      dot3(rx, ry, 38, a < Math.PI * 0.55 ? "S" : "C");
    }

    // 5. Smooth rounded red dome lid capping top of globe (solid cap base + dense layers!)
    for (let x = -14.0; x <= 14.0; x += 0.45) {
      for (let y = -14.0; y <= 14.0; y += 0.45) {
        if (x * x + y * y > 196) continue;
        const p = proj(x, y, 45.4);
        dot3(p[0], p[1], p[2] + 34, "M");
      }
    }
    for (let z = 45.5; z <= 51.5; z += 0.25) {
      const s = (z - 45.5) / 6.0;
      const r = 13.8 * Math.sqrt(Math.max(0.05, 1 - s * s * 0.85));
      const segs = Math.max(48, Math.ceil(r * 10));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * r, sn * r, z);
        let col;
        if (z < 46.6) col = "M";
        else if (s > 0.72) col = "P";
        else col = (c - sn < -0.25) ? "P" : (c - sn < 0.45) ? "R" : "E";
        dot3(p[0], p[1], p[2] + 35, col);
      }
    }
    // Solid flat top center disc on cap
    for (let x = -6.0; x <= 6.0; x += 0.5) {
      for (let y = -6.0; y <= 6.0; y += 0.5) {
        if (x * x + y * y > 36) continue;
        const p = proj(x, y, 51.5);
        dot3(p[0], p[1], p[2] + 36, (x - y < -2) ? "W" : "P");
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
return capsulemachine_iso;
},
function(){
const noren_iso = (() => {
  // のれん　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", j: "#541f25",
    H: "#7e3823", T: "#ec9345", I: "#ffd588", a: "#171e4d",
    b: "#234191", c: "#355bc0", d: "#779fed"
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

  // Quarter-view tilted slightly rightward so depth of cloth folds, loops & rod ends pop clearly
  const cx = 41, cy = 44;
  const yaw = -0.34, pitch = 0.24;
  const cyw = Math.cos(yaw), syw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  function proj(x, y, z) {
    // x: left-right along rod, y: down from rod, z: toward viewer
    const rx = x * cyw + z * syw;
    const rz = -x * syw + z * cyw;
    const ry = y * cp - rz * sp;
    const rz2 = y * sp + rz * cp;
    return [cx + rx, cy + ry, rz2];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;

    // 1. Horizontal cylindrical bamboo/wood curtain rod (x: -31..+31, y: -23)
    for (let x = -31; x <= 31; x += 0.5) {
      const endCap = Math.abs(x) > 30.2;
      for (let j = 0; j < 18; j++) {
        const a = (j / 18) * Math.PI * 2;
        const ry = -22.5 + Math.sin(a) * 2.8;
        const rz = Math.cos(a) * 2.8;
        const p = proj(x, ry, rz);
        let col;
        if (endCap) col = x > 0 ? "H" : "I";
        else if (Math.sin(a) < -0.35) col = "I";
        else if (Math.sin(a) < 0.2) col = "T";
        else if (Math.sin(a) < 0.65) col = "H";
        else col = "j";
        dot3(p[0], p[1], p[2], col);
      }
    }

    // 2. Three indigo cloth panels with deep slits between them + sequential billowing gusts
    const panels = [
      { x0: -25.5, x1: -9.5, gust: pulse(t, 2, 12, 15, 29), dir: -1 },
      { x0: -8.0, x1: 8.0, gust: pulse(t, 8, 18, 22, 36), dir: 0 },
      { x0: 9.5, x1: 25.5, gust: pulse(t, 14, 24, 28, 42), dir: 1 }
    ];

    for (const pan of panels) {
      // Two cloth hanging loops wrapping around the wooden rod per panel
      for (const lx of [pan.x0 + 3.2, pan.x1 - 3.2]) {
        for (let dx = -2.2; dx <= 2.2; dx += 0.55) {
          for (let j = 0; j < 20; j++) {
            const a = (j / 20) * Math.PI * 2;
            const ly = -22.0 + Math.sin(a) * 3.5;
            const lz = Math.cos(a) * 3.5;
            const p = proj(lx + dx, ly, lz);
            dot3(p[0], p[1], p[2] + 0.1, Math.sin(a) < -0.2 ? "d" : lz > 0 ? "c" : "a");
          }
        }
      }

      // Vertical hanging panel (plain deep indigo, gentle bottom curve & fold shading)
      for (let ly = -18.5; ly <= 22.0; ly += 0.55) {
        const s = (ly + 18.5) / 40.5;
        const swayBase = Math.sin(t * Math.PI / 24 + pan.dir * 0.8) * 1.4;
        const sideSpread = s * (pan.dir * pan.gust * 4.2 + swayBase * 0.5);
        const billowZ = Math.pow(s, 1.35) * (pan.gust * 9.5 + 1.2 * Math.sin(t * Math.PI / 12 + pan.dir));
        const liftY = Math.pow(s, 1.5) * pan.gust * 3.5;

        for (let lx = pan.x0; lx <= pan.x1; lx += 0.55) {
          const u = (lx - pan.x0) / (pan.x1 - pan.x0);
          const ripple = Math.sin(u * Math.PI) * 1.1;
          const px = lx + sideSpread;
          const py = ly - liftY;
          const pz = billowZ + ripple;
          // Crisp cloth shading + fold highlights + dark hem band
          let col;
          if (s > 0.92) col = "a";
          else if (u < 0.08 || u > 0.92) col = u < 0.08 ? "S" : "a";
          else if (s < 0.07) col = "b";
          else if (u > 0.15 && u < 0.36) col = pan.gust > 0.45 ? "d" : "c";
          else if (u > 0.68 && u < 0.85) col = "a";
          else col = "b";

          // Front face
          const pF = proj(px, py, pz + 0.6);
          dot3(pF[0], pF[1], pF[2] + 0.2, col);
          // Visible cloth edge thickness on right/left/bottom edges
          if (lx >= pan.x1 - 0.6 || lx <= pan.x0 + 0.6 || ly >= 21.3) {
            const pB = proj(px, py, pz - 1.1);
            dot3(pB[0], pB[1], pB[2], "a");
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
return noren_iso;
},
function(){
const paperlantern_iso = (() => {
  // ちょうちん　12fps・48コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", S: "#818db3",
    A: "#acbfdf", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e", G: "#ffbf24", Y: "#fff18b",
    o: "#ee623a"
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

  const cx = 40, aspect = 0.36;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 48;
    const sway = Math.sin((t * Math.PI) / 24);
    const glow = pulse(t, 2, 12, 17, 33);

    // 1. Semicircular wire bail handle pivoting at top
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.035) {
      const bx = cx + Math.cos(a) * 14.2;
      const by = 22.0 + Math.sin(a) * 11.5;
      for (let d = -1.0; d <= 1.0; d += 0.5) {
        dot3(bx + d * 0.5, by + d * 0.5, 4, d < 0 ? "A" : "B");
      }
    }
    for (let a = 0; a < Math.PI * 2; a += 0.25) {
      dot3(cx + Math.cos(a) * 2.2, 9.2 + Math.sin(a) * 1.8, 5, Math.sin(a) < 0 ? "A" : "B");
    }

    function swayX(y) {
      return (y - 20) * 0.09 * sway;
    }

    // 2. Dark top circular collar ring (compact rim!)
    for (let y = 20.5; y <= 26.0; y += 0.42) {
      const sx = swayX(y);
      const r = 14.2;
      for (let j = 0; j < 60; j++) {
        const a = (j / 60) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const col = y < 22.0 ? (c < 0 ? "A" : "S") : (s < -0.2 ? "D" : c < -0.2 ? "S" : c < 0.4 ? "B" : "D");
        dot3(cx + sx + c * r, y + s * r * aspect, s * r, col);
      }
    }
    // Dark hollow inside top mouth
    for (let r = 0; r <= 12.0; r += 0.55) {
      const segs = Math.max(8, Math.ceil(r * 6));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const col = r < 7.5 && glow > 0.2 ? (glow > 0.6 ? "G" : "o") : "K";
        dot3(cx + swayX(20.5) + Math.cos(a) * r, 20.8 + Math.sin(a) * r * aspect, Math.sin(a) * r - 1.5, col);
      }
    }

    // 3. Plump ribbed red paper lantern body (y: 26..63.5) with 5 crisp bamboo rib bands
    const ribYs = [32.5, 38.8, 45.0, 51.2, 57.5];
    for (let y = 26.0; y <= 63.5; y += 0.38) {
      const u = (y - 44.8) / 18.8;
      const isRib = ribYs.some(ry => Math.abs(y - ry) < 0.78);
      const r = 13.6 + 11.4 * Math.sqrt(Math.max(0, 1 - u * u)) - (isRib ? 0.5 : 0);
      const sx = swayX(y);
      const segs = Math.max(64, Math.ceil(r * 9));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.1) continue;
        const light = c * -0.48 + u * -0.22 + s * 0.66;
        let col;
        if (isRib) {
          col = (glow > 0.4 && Math.abs(c) < 0.5 && Math.abs(u) < 0.7) ? "o" : (light > 0.1 ? "E" : "M");
        } else {
          if (light > 0.52) col = "P";
          else if (light > 0.10) col = "R";
          else if (light > -0.25) col = "E";
          else col = "M";
          const glowD = Math.hypot(c * 1.15, (u + 0.04) * 1.0);
          if (glowD < glow * 0.92) {
            col = glowD < glow * 0.35 ? "Y" : glowD < glow * 0.62 ? "G" : "o";
          }
          // Sleek vertical curved paper sheen on upper-left
          if (c < -0.46 && c > -0.60 && u > -0.58 && u < 0.05 && glow < 0.55) col = "W";
        }
        dot3(cx + sx + c * r, y + s * r * aspect, s * r, col);
      }
    }

    // 4. Dark bottom circular collar ring (y: 63.5..69.0)
    for (let y = 63.5; y <= 69.0; y += 0.42) {
      const sx = swayX(y);
      const r = 13.4;
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const col = y < 65.0 ? (c < 0 ? "A" : "S") : c < -0.25 ? "S" : c < 0.35 ? "B" : "D";
        dot3(cx + sx + c * r, y + s * r * aspect, s * r + 0.2, col);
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
return paperlantern_iso;
},
function(){
const tatami_iso = (() => {
  // 畳　12fps・40コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    H: "#7e3823", J: "#ab4e27", T: "#ec9345", Y: "#dcec82",
    F: "#eefa9a", N: "#72822e", U: "#94af3c", L: "#c7d85d",
    a: "#1d2646", b: "#2e4773", c: "#4e729c"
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

  // Classic 2:1 isometric rectangular tatami mat (length along x, width along y, height z)
  const cx = 40, cy = 44;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.90, cy + (x + y) * 0.45 - z, x + y + z * 0.05];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 40;
    const sheenPos = -26 + (t / 32) * 52;
    const hasSheen = t < 32;

    const hx = 24.5, hy = 12.2, th = 7.6;

    // 1. Top woven igusa rush surface + two long navy cloth borders (heri)
    for (let x = -hx; x <= hx; x += 0.48) {
      for (let y = -hy; y <= hy; y += 0.48) {
        const isBorder = Math.abs(y) > hy - 2.6;
        let col;
        if (isBorder) {
          // Dark navy woven cloth edging along the two long sides
          const weave = (Math.floor((x + 30) * 1.4) + Math.floor((y + 20) * 1.4)) & 1;
          col = y < 0 ? (weave ? "c" : "b") : (weave ? "b" : "a");
        } else {
          // Fine parallel woven yellow-green rush ribs
          const rib = Math.floor((y + 20) * 1.4) & 1;
          const cross = Math.floor((x + 30) * 0.45) % 4 === 0;
          col = rib ? (cross ? "U" : "L") : (cross ? "N" : "U");
          // Slow diagonal soft pale gleam sweeping across rush weave
          if (hasSheen) {
            const d = Math.abs(x - sheenPos + y * 0.35);
            if (d < 2.2) col = "F";
            else if (d < 4.5) col = "Y";
          }
        }
        const p = proj(x, y, th);
        dot3(p[0], p[1], p[2] + 0.1, col);
      }
    }

    // 2. Front-left short edge (y = +hy): shows navy heri top fold + thick stacked straw core!
    for (let x = -hx; x <= hx; x += 0.48) {
      for (let z = 0; z <= th; z += 0.48) {
        let col;
        if (z > th - 1.5) col = "b";
        else if (z < 1.3) col = "H";
        else {
          // Exposed compressed tatami-doko straw layers
          col = Math.floor(z * 1.4) & 1 ? "T" : "J";
        }
        const p = proj(x, hy, z);
        dot3(p[0], p[1], p[2], col);
      }
    }

    // 3. Front-right short edge (x = +hx): darker shaded straw end & navy cloth wrap!
    for (let y = -hy; y <= hy; y += 0.48) {
      for (let z = 0; z <= th; z += 0.48) {
        const isWrap = Math.abs(y) > hy - 2.6;
        let col;
        if (isWrap) col = z > th * 0.5 ? "b" : "a";
        else if (z > th - 1.2) col = "N";
        else if (z < 1.3) col = "D";
        else col = Math.floor(z * 1.4) & 1 ? "B" : "S";
        const p = proj(hx, y, z);
        dot3(p[0], p[1], p[2], col);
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
return tatami_iso;
},
function(){
const hibachi_iso = (() => {
  // 火鉢　12fps・36コマ（アイソメトリック）
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", O: "#e67926", G: "#ffbf24",
    Y: "#fff18b", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff", o: "#ec5632"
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

  const cx = 40, aspect = 0.44;

  // Plump glazed blue ceramic bowl profile from y = 26 (rim) down to y = 66 (foot)
  function outerR(y) {
    if (y < 29) return 24.5;
    if (y < 60) {
      const s = (y - 41) / 21;
      return 29.0 * Math.sqrt(Math.max(0.28, 1 - s * s * 0.72));
    }
    return 19.0 - (y - 60) * 0.4;
  }

  function drawCoal(bx, by, bz, rx, ry, rz) {
    for (let z = -rz; z <= rz; z += 0.55) {
      for (let y = -ry; y <= ry; y += 0.55) {
        for (let x = -rx; x <= rx; x += 0.55) {
          if ((Math.abs(x) / rx) ** 1.7 + (Math.abs(y) / ry) ** 1.7 + (Math.abs(z) / rz) ** 1.7 > 1.0) continue;
          const col = z > rz * 0.4 ? "B" : x < 0 && y > 0 ? "D" : "K";
          dot3(cx + bx + x, 31 + by + y * aspect - bz - z, bz + y + 12, col);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    data.fill(0);
    const t = frame % 36;
    const heat = pulse(t, 2, 11, 17, 31);

    // 1. Plump blue glazed ceramic body & thick rim
    for (let y = 26; y <= 65; y += 0.42) {
      const r = outerR(y);
      const segs = Math.max(24, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15 && y > 29) continue;
        const light = c * -0.5 + (y - 42) * -0.015 + s * 0.65;
        let col;
        if (y < 29.5) {
          col = c < 0 ? "n" : c < 0.35 ? "d" : "c";
        } else if (y > 60.5) {
          col = c < -0.2 ? "b" : "a";
        } else {
          if (light > 0.68) col = "C";
          else if (light > 0.45) col = "n";
          else if (light > 0.16) col = "d";
          else if (light > -0.16) col = "c";
          else if (light > -0.45) col = "b";
          else col = "a";
          // Glossy ceramic specular band on upper-left belly
          if (y > 35 && y < 48 && c < -0.48 && c > -0.68 && s > 0.3) col = "W";
        }
        dot3(cx + c * r, y + s * r * aspect, s * r, col);
      }
    }

    // Thick rounded ceramic mouth rim top face (connects r=19.5..24.8)
    for (let r = 19.5; r <= 24.8; r += 0.5) {
      const segs = Math.max(30, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        let col = s > 0 ? (c < 0.1 ? "W" : "n") : (c < -0.2 ? "n" : "d");
        if (r < 20.6) col = "c";
        dot3(cx + c * r, 26.2 + s * r * aspect, s * r + 1.0, col);
      }
    }

    // 2. Recessed white-grey ash bed inside mouth opening
    for (let r = 0; r <= 19.5; r += 0.5) {
      const segs = Math.max(10, Math.ceil(r * 7));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        let col = r > 15.5 ? "S" : r > 10 ? "A" : "C";
        // Warm breathing ember glow reflecting onto center ash beneath charcoal
        const glowR = 9.5 + heat * 4.5;
        if (heat > 0.15 && r < glowR) {
          col = r < glowR * 0.35 && heat > 0.6 ? "Y" : r < glowR * 0.6 ? "G" : r < glowR * 0.8 ? "o" : "R";
        }
        dot3(cx + c * r, 30.2 + s * r * aspect, s * r - 2.0, col);
      }
    }

    // 3. Inner back glazed wall lip down to ash
    for (let y = 26.2; y <= 30.2; y += 0.5) {
      for (let j = 0; j < 44; j++) {
        const a = Math.PI + (j / 43) * Math.PI;
        dot3(cx + Math.cos(a) * 19.5, y + Math.sin(a) * 19.5 * aspect, Math.sin(a) * 19.5 - 1.5, Math.cos(a) < 0 ? "b" : "a");
      }
    }

    // 4. Chunky angular black charcoal pieces nestled over the glowing ember pit
    drawCoal(-7.2, 2.5, 2.2, 7.2, 5.2, 4.4);
    drawCoal(7.2, 1.5, 1.8, 6.8, 4.8, 4.2);
    drawCoal(-0.5, -5.8, 2.5, 7.5, 4.8, 4.2);
    drawCoal(1.5, 7.2, 1.4, 5.8, 3.8, 3.6);

    // Warm breathing red-orange glow peeking between the coals (visible faintly even on f=0)
    const colCore = heat > 0.72 ? "Y" : heat > 0.45 ? "G" : heat > 0.15 ? "o" : "R";
    const colRim = heat > 0.55 ? "o" : heat > 0.2 ? "R" : "M";
    dot3(cx - 1, 29, 25, colRim);
    dot3(cx, 29, 25, colCore);
    dot3(cx + 1, 29, 25, colCore);
    dot3(cx + 2, 29, 25, colRim);
    dot3(cx, 28, 25, colCore);
    dot3(cx + 1, 28, 25, colRim);

    // 5. Single small bright spark floating upward from the coals
    if (t > 7 && t < 21) {
      const h = t - 7;
      const sx = cx + 2 + Math.round(Math.sin(h * 0.65) * 2.0);
      const sy = Math.round(25 - h * 1.15);
      dot3(sx, sy, 35, h > 10 ? "G" : "Y");
      if (h <= 10) {
        dot3(sx + 1, sy, 34, "o");
        dot3(sx, sy + 1, 34, "R");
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
return hibachi_iso;
},
function(){
const stonelantern_iso = (() => {
  // 石灯籠　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#26192c", D: "#443047", B: "#5c5b7a", S: "#8496b8",
    A: "#b7c7e0", C: "#dfeefa", W: "#fffef6", R: "#f33743",
    H: "#783b28", J: "#a64e29", O: "#cb7130", G: "#ffb735",
    F: "#fff2cf"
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

  const cx = 41, cy = 66;
  function proj(x, y, z) {
    return [cx + (x - y) * 0.72, cy + (x + y) * 0.36 - z * 0.78, x + y + z * 0.05];
  }

  function box(x0, x1, y0, y1, z0, z1, fn) {
    for (let x = x0; x <= x1; x += 0.6) {
      for (let y = y0; y <= y1; y += 0.6) {
        const p = proj(x, y, z1);
        dot3(p[0], p[1], p[2] + 0.04, fn("top", x, y, z1));
      }
    }
    for (let x = x0; x <= x1; x += 0.6) {
      for (let z = z0; z <= z1; z += 0.6) {
        const p = proj(x, y1, z);
        dot3(p[0], p[1], p[2], fn("left", x, y1, z));
      }
    }
    for (let y = y0; y <= y1; y += 0.6) {
      for (let z = z0; z <= z1; z += 0.6) {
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
    const heat = 0.72 - 0.22 * Math.cos((t * Math.PI) / 12) - 0.1 * Math.sin((t * Math.PI) / 4);

    // 1. Stepped square stone base plinth (kiso)
    box(-14, 14, -14, 14, 0, 5.0, (f, x, y, z) => {
      if (f === "top") return z > 4.5 ? "C" : "A";
      if (f === "left") return z > 3.8 ? "A" : "S";
      return z > 3.8 ? "B" : "D";
    });
    box(-10.5, 10.5, -10.5, 10.5, 5.0, 9.0, (f) => f === "top" ? "C" : f === "left" ? "A" : "B");

    // 2. Waisted cylindrical stone shaft (sao)
    for (let z = 9.0; z <= 23.0; z += 0.5) {
      const s = (z - 16.0) / 7.0;
      const r = 5.8 + 1.8 * s * s;
      const segs = 28;
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * r, sn * r, z);
        const col = c - sn < -0.35 ? "A" : c - sn < 0.25 ? "S" : c - sn < 0.65 ? "B" : "D";
        dot3(p[0], p[1], p[2], col);
      }
    }

    // 3. Wide stepped stone firebox platform (chudai) reflecting warm orange glow on top center
    box(-11.5, 11.5, -11.5, 11.5, 23.0, 27.5, (f, x, y, z) => {
      if (f === "top") {
        if (Math.hypot(x, y) < 6.5) return heat > 0.65 ? "O" : "J";
        return x < 0 && y > 0 ? "W" : "C";
      }
      if (f === "left") return z > 26.2 ? "C" : "S";
      return z > 26.2 ? "A" : "B";
    });

    // 4. Open hollow square firebox (hibukuro) with 4 corner stone pillars & bright warm flame inside!
    const pillars = [[-8.0, 8.0], [8.0, 8.0], [8.0, -8.0], [-8.0, -8.0]];
    for (const [px, py] of pillars) {
      box(px - 1.3, px + 1.3, py - 1.3, py + 1.3, 27.5, 43.0, (f) => {
        if (f === "top") return "S";
        const warm = (px < 0 && py > 0) ? "O" : "J";
        if (f === "left") return heat > 0.45 ? warm : "A";
        return heat > 0.45 ? "H" : "B";
      });
    }
    // Bright glowing inner firebox backing floor reflecting orange-gold flame
    box(-7.2, 7.2, -7.2, 7.2, 27.0, 28.4, () => heat > 0.65 ? "G" : "O");
    // Flickering golden candle flame clearly visible inside the hollow firebox!
    const fH = 8.0 + heat * 6.0;
    const fSw = Math.sin((t * Math.PI) / 6) * 1.1;
    for (let z = 28.2; z <= 28.2 + fH; z += 0.42) {
      const s = (z - 28.2) / fH;
      const r = 4.6 * (1 - s * 0.78);
      for (let dy = -r; dy <= r; dy += 0.48) {
        for (let dx = -r; dx <= r; dx += 0.48) {
          if (dx * dx + dy * dy > r * r) continue;
          const p = proj(dx + s * fSw, dy, z);
          const col = s < 0.48 && Math.hypot(dx, dy) < r * 0.68 ? "F" : s < 0.78 ? "G" : "R";
          dot3(p[0], p[1], p[2] + 6.0, col);
        }
      }
    }
    // Subtle dark firebox side cornice bar
    box(-8.0, 8.0, 8.1, 8.6, 35.0, 35.8, () => "D");
    box(8.1, 8.6, -8.0, 8.0, 35.0, 35.8, () => "D");

    // 5. Sweeping upturned curved stone umbrella roof (kasa) elevated cleanly above firebox!
    for (let y = -19.5; y <= 19.5; y += 0.52) {
      for (let x = -19.5; x <= 19.5; x += 0.52) {
        const ax = Math.abs(x) / 19.5, ay = Math.abs(y) / 19.5;
        const d = Math.max(ax, ay);
        if (d > 1.0) continue;
        // Concave slope + upturned corner warabi-te tips
        const flare = Math.pow(ax * ay, 1.5) * 3.8;
        const z = 54.5 - Math.pow(d, 0.85) * 11.5 + flare;
        const isEdge = d > 0.92;
        const isHip = Math.abs(ax - ay) < 0.08 && d > 0.15;
        let col;
        if (isHip) col = (y > 0 && x < 0) ? "W" : x > 0 ? "B" : "C";
        else if (isEdge) col = y > 0 && x < 0 ? "C" : "D";
        else if (y > 0 && x < 0) col = "C";
        else if (y > 0) col = "A";
        else if (x < 0) col = "S";
        else col = "B";
        const p = proj(x, y, z);
        dot3(p[0], p[1], p[2] + 0.15, col);
        if (isEdge) {
          for (let dz = 0.6; dz <= 2.4; dz += 0.6) {
            const p2 = proj(x, y, z - dz);
            dot3(p2[0], p2[1], p2[2], dz < 1.2 ? (heat > 0.65 ? "O" : "B") : "D");
          }
        }
      }
    }

    // 6. Sculpted lotus-bud top finial (hoju)
    for (let z = 54.0; z <= 63.0; z += 0.42) {
      const s = (z - 54.0) / 9.0;
      const r = s < 0.35 ? 4.8 * (1 - s * 0.5) : 4.2 * Math.sin(((s - 0.15) / 0.85) * Math.PI);
      const segs = Math.max(8, Math.ceil(r * 6));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a), sn = Math.sin(a);
        const p = proj(c * r, sn * r, z);
        dot3(p[0], p[1], p[2] + 0.25, c - sn < -0.2 ? "C" : c - sn < 0.3 ? "A" : "S");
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
return stonelantern_iso;
}
]);
