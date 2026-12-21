window.pixelBatch("1891-iso",[
function(){
const usergroup_iso = (() => {
  // グループ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1e1932", W: "#fffcf5",
    V: "#0b4b39", N: "#128e51", U: "#2dcc7b", L: "#87ed98",
    a: "#183578", b: "#1f58b1", c: "#2389ef", d: "#5acaff", n: "#bffbff",
    f: "#422067", g: "#6933b6", h: "#a275fc", i: "#d8aaff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Cute 3D pawn/bust figurine (head sphere + dome shoulders with flat iso base!)
  function drawBust(cx, baseY, baseZ, s, ramp, headBob) {
    // 1. Rounded thick shoulder dome with flat 2:1 isometric bottom plinth
    const rx = 14.5 * s, rz = 16.5 * s, ry = 10.5 * s;
    for (let y = Math.floor(baseY - rz - 2); y <= Math.ceil(baseY + ry * 0.45 + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const botY = baseY + Math.sqrt(Math.max(0, 1 - nx * nx)) * (ry * 0.42);
        const topY = baseY - Math.sqrt(Math.max(0, 1 - nx * nx)) * rz;
        if (y > botY || y < topY) continue;
        const ny = (y - baseY) / rz;
        const nz = Math.sqrt(Math.max(0.01, 1 - nx * nx * 0.85 - Math.min(0.95, ny * ny) * 0.6));
        const lit = -0.45 * nx - 0.55 * ny + 0.62 * nz;
        let c = ramp[2];
        if (y > botY - 2.0) c = ramp[0];
        else if (lit > 0.72) c = ramp[3];
        else if (lit > 0.35) c = ramp[2];
        else if (lit > -0.05) c = ramp[1];
        else c = ramp[0];
        if (ramp[4] && Math.hypot(nx + 0.38, ny + 0.52) < 0.24) c = ramp[4];
        put(x, y, baseZ + nz * 8 * s, c);
      }
    }

    // 2. Smooth glossy 3D spherical head perched above shoulders
    const hr = 10.6 * s;
    const hcy = baseY - rz - hr * 0.82 + headBob;
    for (let y = Math.floor(hcy - hr); y <= Math.ceil(hcy + hr); y++) {
      for (let x = Math.floor(cx - hr); x <= Math.ceil(cx + hr); x++) {
        const nx = (x - cx) / hr, ny = (y - hcy) / hr;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const lit = -0.45 * nx - 0.52 * ny + 0.72 * nz;
        let c = ramp[2];
        if (Math.hypot(nx + 0.32, ny + 0.36) < 0.22) c = "W";
        else if (lit > 0.65) c = ramp[4] || ramp[3];
        else if (lit > 0.32) c = ramp[3];
        else if (lit > -0.05) c = ramp[2];
        else if (lit > -0.38) c = ramp[1];
        else c = ramp[0];
        // Tiny neck drop shadow along bottom rim
        if (ny > 0.76) c = ramp[0];
        put(x, y, baseZ + 2 + nz * 10 * s, c);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const a = pulse(t, 3, 15, 25, 43);
    const b = pulse(t, 10, 22, 32, 50);

    // Back-left green bust (peeks left-up)
    drawBust(23 - a * 4.5, 47 - a * 4.0, 0, 0.80, ["V", "N", "U", "L"], 0);
    // Back-right purple bust (peeks right-up)
    drawBust(59 + b * 4.5, 47 - b * 4.0, 0, 0.80, ["f", "g", "h", "i"], 0);
    // Front-center larger blue bust (isometric triangle cluster!)
    drawBust(41, 61, 14, 1.05, ["a", "b", "c", "d", "n"], Math.sin((t / 60) * Math.PI * 2) * 1.1);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return usergroup_iso;
},
function(){
const hashtag_iso = (() => {
  // ハッシュタグ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1d1a34", W: "#fffcf5", a: "#182d76", b: "#1c52b5",
    c: "#188afa", d: "#5dd2ff", n: "#beffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Draw an extruded 3D rounded bar in upright isometric icon view (thick depth toward upper-right!)
  function drawBar(x0, y0, x1, y1, r, depth) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    // Isometric extrusion vector toward down-right-back? Front faces left-down, thick side right & top!
    const ex = 6.5, ey = 4.2;
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + ex + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + ey + 1);

    // Back-to-front extrusion layers for crisp smooth bevel & solid right/bottom thickness
    for (let k = depth; k >= 0; k -= 2) {
      const f = k / depth;
      const ox = f * ex, oy = f * ey;
      const isFront = k === 0;
      const zLayer = (depth - k) * 0.2;
      for (let y = Math.max(2, minY); y <= Math.min(size - 3, maxY); y++) {
        for (let x = Math.max(2, minX); x <= Math.min(size - 3, maxX); x++) {
          const px = x - (x0 + ox), py = y - (y0 + oy);
          const proj = Math.max(0, Math.min(len, px * ux + py * uy));
          const cx = x0 + ox + ux * proj, cy = y0 + oy + uy * proj;
          const d = Math.hypot(x - cx, y - cy);
          if (d > r) continue;
          let c = "c";
          if (isFront) {
            const perp = (px * -uy + py * ux) / r;
            if (d > r - 1.2 && (y - cy) < -0.5) c = "n";
            else if (d > r - 1.1 && (x - cx) < -0.6) c = "d";
            else if (perp < -0.35 || (y - cy) < -1.8) c = "d";
            else if (perp > 0.55 || (y - cy) > 2.2) c = "b";
            else c = "c";
          } else {
            // Side extrusion shading: darker on bottom-right, medium on top-edge
            const isTop = (y - cy) < -r * 0.2;
            c = f > 0.65 ? "a" : isTop ? "b" : "a";
          }
          put(x, y, zLayer + (isFront ? 3.0 : 0) + (r - d) * 0.05, c);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, rad) {
    for (let i = -rad; i <= rad; i++) {
      put(x + i, y, 20, Math.abs(i) <= 1 ? "W" : "n");
      put(x, y + i, 20, Math.abs(i) <= 1 ? "W" : "n");
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const slide = 4.5 * (1 - pulse(t, 3, 14, 26, 42));

    // Slightly tilted 2:1 isometric hashtag: two slanted uprights + two angled horizontal crossbars!
    drawBar(33, 13, 21, 61, 4.4, 8);
    drawBar(54, 15, 42, 63, 4.4, 8);
    drawBar(14 - slide, 28, 60 - slide, 26, 4.3, 8);
    drawBar(10 + slide, 47, 56 + slide, 45, 4.3, 8);

    // Highlight intersection flashes sequentially
    const joins = [
      [29.5, 27.5, 0],
      [50.5, 26.5, 4],
      [46.0, 45.5, 8],
      [25.0, 46.5, 12]
    ];
    for (const [jx, jy, wait] of joins) {
      const r = Math.round(3.6 * pulse(t - wait, 11, 15, 17, 22));
      if (r > 0) spark(jx, jy, r);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hashtag_iso;
},
function(){
const atsign_iso = (() => {
  // アットマーク　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201b30", W: "#fffcf5",
    Q: "#0a3c56", Z: "#087b8c", X: "#19c8bd", z: "#89fff0"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const mask = new Uint8Array(size * size);

  function stampMask(x, y, r) {
    const xi = Math.round(x), yi = Math.round(y), ri = Math.ceil(r), rr = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      const py = yi + dy;
      if (py < 3 || py >= size - 8) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > rr) continue;
        const px = xi + dx;
        if (px >= 3 && px < size - 10) mask[py * size + px] = 1;
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    mask.fill(0);
    data.fill(0);
    const t = frame % 64;
    const curl = Math.sin((t / 64) * Math.PI * 2);
    const cx = 38, cy = 38;

    // 1. Clean bold @ silhouette mask: outer circle spiral + inner 'a' bowl + right leg
    const tailAngle = 1.05 + curl * 0.22;
    for (let i = 0; i <= 88; i++) {
      const a = tailAngle + (i / 88) * (Math.PI * 2 - tailAngle + 0.08);
      stampMask(cx + Math.cos(a) * 24.0, cy + Math.sin(a) * 23.0, 3.6);
    }
    // Inner rounded lowercase 'a'
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      stampMask(cx - 1.5 + Math.cos(a) * 10.6, cy + Math.sin(a) * 10.6, 3.4);
    }
    // Straight right vertical stem of 'a' joining outer loop bottom-right
    for (let i = 0; i <= 16; i++) {
      const y = cy - 10 + i * 1.3;
      stampMask(cx + 9.2, y, 3.4);
    }
    // Clean connector arc from stem base up into outer right ring
    for (let i = 0; i <= 10; i++) {
      const q = i / 10;
      stampMask(cx + 9.2 + q * 12.2, cy + 10.8 - Math.sin(q * Math.PI * 0.5) * 4.5, 3.2);
    }

    // 2. Ultra-fast extruded 3D shading from 2D mask (7px thick teal extrusion!)
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (mask[i]) {
          // Top-left bevel highlight on front face
          const ul = mask[i - 1] && mask[i - size];
          const dr = mask[i + 1] && mask[i + size];
          const upLeftEdge = !mask[i - 1] || !mask[i - size];
          ink[i] = upLeftEdge ? "z" : (!dr ? "Z" : (ul && y < 34 ? "z" : "X"));
        } else {
          // Check diagonal back extrusion steps (fast O(1) 3D depth!)
          for (let d = 1; d <= 6; d++) {
            const ox = Math.round(x - d * 0.9), oy = Math.round(y - d * 0.65);
            if (ox >= 2 && oy >= 2 && mask[oy * size + ox]) {
              ink[i] = d <= 3 ? "Z" : "Q";
              break;
            }
          }
        }
      }
    }

    // 3. Traveling white-aqua sparkle racing around outer spiral
    if (t < 48) {
      const a = 1.55 + (t / 48) * Math.PI * 1.92;
      const gx = Math.round(cx + Math.cos(a) * 24.0);
      const gy = Math.round(cy + Math.sin(a) * 23.0);
      for (let k = -3; k <= 3; k++) {
        const c = Math.abs(k) < 2 ? "W" : "z";
        if (gx + k >= 1 && gx + k < size - 1) ink[gy * size + gx + k] = c;
        if (gy + k >= 1 && gy + k < size - 1) ink[(gy + k) * size + gx] = c;
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atsign_iso;
},
function(){
const subtitles_iso = (() => {
  // 字幕　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1a1727", D: "#2a2037", B: "#4c5169", S: "#839ac0",
    A: "#bbd5fa", C: "#dfefff", W: "#fffcf5", X: "#24ccb8",
    a: "#1f2653", b: "#2c396d", q: "#374580"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Isometric upright-tilted wide screen slab: width=54, height=34, thick=9
  const HU = 26.5, HZ = 18.0, depth = 9;
  const cx = 37.5, cy = 40.5;
  function proj(u, d, z) {
    // u: horizontal along screen (+right-down slightly), d: depth toward back-right, z: up
    return [cx + u * 0.96 + d * 0.72, cy + u * 0.24 - z + d * 0.40, -d + u * 0.05 + z * 0.02];
  }

  const segA = [[-17, 9], [-5, 11], [9, 8]];
  const segB = [[-17, 13], [-1, 6], [8, 7]];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const cycle = (t + 24) % 72;
    const prog = cycle % 36;
    const slide = pulse(prog, 29, 35, 36, 38) * 6.5;
    const active = cycle < 36 ? segA : segB;
    const next = cycle < 36 ? segB : segA;

    // 1. Extruded casing thickness (right side & top bevel visible in iso view!)
    for (let d = depth; d >= 0; d -= 0.75) {
      // Top edge
      for (let u = -HU; u <= HU; u += 0.65) {
        const [sx, sy, sz] = proj(u, d, HZ);
        put(sx, sy, sz, d < 2 ? "C" : d < 5 ? "A" : "S");
      }
      // Right edge
      for (let z = -HZ; z <= HZ; z += 0.65) {
        const [sx, sy, sz] = proj(HU, d, z);
        put(sx, sy, sz, d < 2 ? "S" : "B");
      }
      // Bottom edge bevel
      for (let u = -HU; u <= HU; u += 0.65) {
        const [sx, sy, sz] = proj(u, d, -HZ);
        put(sx, sy, sz, "D");
      }
    }

    // 2. Front screen bezel & glossy dark navy screen face (d = 0)
    for (let z = -HZ; z <= HZ; z += 0.6) {
      for (let u = -HU; u <= HU; u += 0.6) {
        // Rounded outer corners
        const cu = Math.max(0, Math.abs(u) - (HU - 3.6));
        const cz = Math.max(0, Math.abs(z) - (HZ - 3.6));
        if (cu * cu + cz * cz > 13.0) continue;

        const isBezel = Math.abs(u) > HU - 3.4 || z > HZ - 3.2 || z < -HZ + 4.4;
        let c;
        if (isBezel) {
          if (z > HZ - 1.8 && u < 14) c = "C";
          else if (z < -HZ + 1.8) c = "D";
          else if (z < -HZ + 4.4 && Math.abs(u) < 2.2) c = "X"; // tiny power indicator LED!
          else c = (u + z < 0) ? "A" : "B";
        } else {
          // Dark navy screen with crisp diagonal glossy reflection sheen
          const sheen = u * 0.45 + z * 0.72;
          if (sheen > 4 && sheen < 10) c = "q";
          else if (z > 2) c = "b";
          else c = "a";
        }
        const [sx, sy, sz] = proj(u, 0, z);
        put(sx, sy, sz + 0.5, c);
      }
    }

    // 3. Two animated rows of short white subtitle pill lines near bottom of screen!
    function drawRow(segs, zCenter, revealLimit) {
      for (const [su, sw] of segs) {
        const w = revealLimit === null ? sw : Math.min(sw, revealLimit - (su + 17));
        if (w < 1.5) continue;
        for (let u = su; u <= su + w; u += 0.55) {
          for (let dz = -1.6; dz <= 1.6; dz += 0.55) {
            const c = dz > 0.7 ? "C" : dz < -0.9 ? "S" : "W";
            const [sx, sy, sz] = proj(u, -0.3, zCenter + dz);
            put(sx, sy, sz + 1.0, c);
          }
        }
      }
    }

    if (slide < 4.5) drawRow(active, -6.0 + slide, null);
    drawRow(next, -11.5 + slide, (prog - 1) * 1.9);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return subtitles_iso;
},
function(){
const accessibility_iso = (() => {
  // アクセシビリティ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1d1a33", A: "#cee7f8", C: "#dfefff", W: "#fffcf5",
    a: "#113786", b: "#1457c8", c: "#198ae8", d: "#38a6ff", n: "#97eaff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Thick tilted isometric blue coin badge facing front-left with right-bottom edge depth!
  const cx = 38.5, cy = 41.0;
  const R = 28.5, sqX = 0.94, sqY = 0.96;
  const ex = 6.5, ey = 4.0;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 72;
    const armUp = pulse(t, 5, 22, 32, 56);
    const glintA = (t / 72) * Math.PI * 2 - 2.0;

    // 1. Extruded deep blue side wall (right & bottom rim thickness)
    for (let k = 8; k >= 1; k--) {
      const f = k / 8;
      const ox = f * ex, oy = f * ey;
      for (let y = Math.floor(cy - R * sqY); y <= Math.ceil(cy + R * sqY); y++) {
        for (let x = Math.floor(cx - R * sqX); x <= Math.ceil(cx + R * sqX); x++) {
          const nx = (x - cx) / (R * sqX), ny = (y - cy) / (R * sqY);
          if (nx * nx + ny * ny > 1) continue;
          dot(ny < -0.25 ? "b" : "a", x + ox, y + oy);
        }
      }
    }

    // 2. Front blue coin face with recessed inner ring & rotating rim light!
    for (let y = Math.floor(cy - R * sqY); y <= Math.ceil(cy + R * sqY); y++) {
      for (let x = Math.ceil(cx - R * sqX); x <= Math.floor(cx + R * sqX); x++) {
        const nx = (x - cx) / (R * sqX), ny = (y - cy) / (R * sqY);
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const r = Math.sqrt(rr);
        const ang = Math.atan2(ny, nx);
        let dAng = Math.abs(ang - glintA) % (Math.PI * 2);
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;

        let c = "c";
        if (r > 0.87) {
          c = dAng < 0.24 ? "W" : dAng < 0.55 ? "n" : (nx + ny < 0 ? "d" : "b");
        } else if (r > 0.81) {
          c = "a";
        } else {
          const lit = -0.5 * nx - 0.55 * ny;
          c = lit > 0.35 ? "d" : lit < -0.35 ? "b" : "c";
        }
        dot(c, x, y);
      }
    }

    // 3. Raised crisp white 3D human figure inside the badge (head, torso, open legs, gently lifting arms)
    function whiteDot(x, y, rad, cCol = "C") {
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > rad) continue;
          const xx = Math.round(x + dx), yy = Math.round(y + dy);
          // Dark subtle inner shadow behind raised white glyph (bottom-right offset)
          if (dx >= 0 && dy >= 0) dot("a", xx + 1, yy + 1);
          dot(dx + dy < 0.4 ? "W" : cCol, xx, yy);
        }
      }
    }
    function whiteSeg(x0, y0, x1, y1, rad) {
      const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
      for (let i = 0; i <= len * 1.5; i++) {
        const q = i / (len * 1.5);
        whiteDot(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, rad);
      }
    }

    // Legs (V stance)
    whiteSeg(cx - 2.5, cy + 4, cx - 7.5, cy + 17.5, 2.35);
    whiteSeg(cx + 2.5, cy + 4, cx + 7.5, cy + 17.5, 2.35);
    // Torso
    whiteSeg(cx, cy - 6, cx, cy + 4.5, 3.8);
    // Outstretched arms lifting gently upward!
    const armLift = armUp * 5.2;
    whiteSeg(cx, cy - 5.2, cx - 16.5, cy - 5.2 - armLift, 2.3);
    whiteSeg(cx, cy - 5.2, cx + 16.5, cy - 5.2 - armLift, 2.3);
    // Round head
    whiteDot(cx, cy - 13.5, 4.4, "A");

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accessibility_iso;
},
function(){
const qrcode_iso = (() => {
  // QRコード　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#171629", B: "#495171", A: "#b3c3db", C: "#deeafa", W: "#fffdf8",
    a: "#172043", b: "#1649ab", c: "#108bef", d: "#2cb9ff", n: "#91ebff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Crisp 13x13 QR grid so modules are bold and super readable on isometric face
  const grid = Array.from({ length: 13 }, () => new Uint8Array(13));
  function setFinder(ox, oy, id) {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const edge = r === 0 || r === 4 || c === 0 || c === 4;
      const core = r === 2 && c === 2;
      grid[oy + r][ox + c] = (edge || core) ? id : 0;
    }
  }
  setFinder(0, 0, 2);
  setFinder(8, 0, 3);
  setFinder(0, 8, 4);
  const dots = [
    [6,0],[6,2],[6,4],[6,6],[8,6],[10,6],[12,6],
    [0,6],[2,6],[4,6],[7,7],[9,7],[11,7],
    [6,8],[8,8],[10,8],[12,8],[7,9],[9,9],[11,9],
    [6,10],[8,10],[9,10],[12,10],[7,11],[10,11],[11,11],
    [6,12],[8,12],[11,12],[12,12]
  ];
  for (const [c, r] of dots) grid[r][c] = 1;

  const HU = 17.5, HV = 17.5, thick = 6.2;
  const cx = 41, cy = 44;
  function proj(u, v, z) {
    return [cx + (u - v) * 0.96, cy + (u + v) * 0.56 - z, u + v + z * 0.05];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;

    for (let z = 0; z <= thick; z += 0.7) {
      for (let v = -HV; v <= HV; v += 0.7) {
        const [sx, sy, sz] = proj(HU, v, z);
        put(sx, sy, sz, z > thick - 1.4 ? "A" : z < 1.8 ? "B" : "A");
      }
      for (let u = -HU; u <= HU; u += 0.7) {
        const [sx, sy, sz] = proj(u, HV, z);
        put(sx, sy, sz, z > thick - 1.4 ? "C" : z < 1.8 ? "B" : "A");
      }
    }

    const minSy = Math.floor(cy - (HU + HV) * 0.56 - thick - 1);
    const maxSy = Math.ceil(cy + (HU + HV) * 0.56 - thick + 1);
    const minSx = Math.floor(cx - (HU + HV) * 0.96 - 1);
    const maxSx = Math.ceil(cx + (HU + HV) * 0.96 + 1);
    for (let sy = Math.max(2, minSy); sy <= Math.min(size - 3, maxSy); sy++) {
      for (let sx = Math.max(2, minSx); sx <= Math.min(size - 3, maxSx); sx++) {
        const sum = (sy - cy + thick) / 0.56;
        const diff = (sx - cx) / 0.96;
        const u = (sum + diff) * 0.5;
        const v = (sum - diff) * 0.5;
        if (Math.abs(u) > HU || Math.abs(v) > HV) continue;

        let col = "W";
        if (Math.abs(u) > HU - 1.4 || Math.abs(v) > HV - 1.4) {
          col = (u + v < 0) ? "W" : "C";
        } else if (Math.abs(u) < 14.8 && Math.abs(v) < 14.8) {
          const gc = Math.floor((u + 14.8) / 29.6 * 13);
          const gr = Math.floor((v + 14.8) / 29.6 * 13);
          if (gc >= 0 && gc < 13 && gr >= 0 && gr < 13) {
            const cell = grid[gr][gc];
            if (cell === 1) col = "a";
            else if (cell >= 2) {
              const idx = cell - 2;
              const age = (t - idx * 16 + 60) % 60;
              if (age >= 4 && age < 18) {
                const scanRow = Math.floor((age - 4) / 2.8);
                const localR = idx === 2 ? gr - 8 : gr;
                col = localR === scanRow ? "n" : (age < 13 ? "c" : "b");
              } else col = "a";
            } else col = (gr + gc > 18) ? "C" : "W";
          }
        }
        put(sx, sy, u + v + thick * 0.05 + 0.5, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return qrcode_iso;
},
function(){
const edit_iso = (() => {
  // 編集　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#271927", D: "#403047", B: "#565576", A: "#afc3e2", W: "#fffcf5",
    M: "#7e1933", R: "#f7394c", P: "#ff837f",
    H: "#774125", J: "#a84e29", O: "#cf722e", G: "#ffb715",
    Y: "#ffe446", I: "#ffcd89", F: "#fff1ca",
    a: "#192d61", b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const h = (t + 29) % 60;
    const write = pulse(h, 6, 28, 36, 52);
    const raise = 1 - pulse(h, 1, 6, 28, 37);

    // 1. Thick extruded glowing blue underline drawn across lower ground (x: 11 -> 33..53)
    const lineStartX = 10, lineEndX = 27 + 20 * write;
    const baseY = 67;
    for (let x = lineStartX; x <= lineEndX; x += 0.65) {
      const q = (x - lineStartX) / Math.max(1, lineEndX - lineStartX);
      const ly = baseY - (x - 10) * 0.24;
      for (let dy = -2.4; dy <= 2.4; dy += 0.65) {
        const c = dy < -1.1 ? (q > 0.72 ? "n" : "d") : dy < 0.2 ? "c" : dy < 1.3 ? "b" : "a";
        put(x, ly + dy, 0.5, c);
      }
    }
    // Extruded shadow end cap of blue line
    if (write > 0.05 && write < 0.98) {
      const ly = baseY - (lineEndX - 10) * 0.24;
      put(lineEndX + 1, ly - 1, 2.5, "W");
      put(lineEndX + 1, ly, 2.5, "n");
    }

    // 2. Chunky 3D hexagonal yellow pencil fully framed inside canvas!
    const tipX = lineEndX - 1;
    const tipY = baseY - (tipX - 10) * 0.24 - 2 - raise * 5.0;
    const ang = -0.96 - raise * 0.06 + write * 0.05; // pointing cleanly upper-right
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;

    const totalLen = 50;
    for (let s = 0; s <= totalLen; s += 0.55) {
      let rad = 5.4;
      let seg = "body";
      if (s < 4.5) { rad = Math.max(0.9, 1.9 * (s / 4.5)); seg = "lead"; }
      else if (s < 13.5) { rad = 1.9 + ((s - 4.5) / 9.0) * 3.5; seg = "wood"; }
      else if (s < 36.0) { rad = 5.4; seg = "body"; }
      else if (s < 42.5) { rad = 5.6; seg = "ferrule"; }
      else {
        const eq = (s - 42.5) / 7.5;
        rad = eq > 0.72 ? 5.3 * Math.sqrt(Math.max(0.1, 1 - Math.pow((eq - 0.72) / 0.30, 2))) : 5.3;
        seg = "eraser";
      }

      for (let d = -rad; d <= rad; d += 0.55) {
        const px = tipX + ux * s + nx * d;
        const py = tipY + uy * s + ny * d;
        const rel = d / Math.max(0.8, rad);
        let c = "G";
        if (seg === "lead") c = rel < -0.15 ? "B" : rel < 0.35 ? "D" : "K";
        else if (seg === "wood") c = rel < -0.35 ? "F" : rel < 0.30 ? "I" : "O";
        else if (seg === "body") {
          if (rel < -0.34) c = "F";
          else if (rel < 0.28) c = "Y";
          else if (rel < 0.70) c = "G";
          else c = "H";
        } else if (seg === "ferrule") {
          if (Math.abs(s - 38.0) < 0.65 || Math.abs(s - 40.8) < 0.65) c = "D";
          else c = rel < -0.3 ? "W" : rel < 0.25 ? "A" : "B";
        } else {
          c = rel < -0.32 ? "P" : rel < 0.38 ? "R" : "M";
          if (s > 48.2) c = rel < 0 ? "P" : "M";
        }
        put(px, py, 5 + s * 0.04 + (rad - Math.abs(d)) * 0.2, c);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return edit_iso;
},
function(){
const applause_iso = (() => {
  // 拍手　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#361c2b", H: "#8b3b1d", J: "#c66a1c", O: "#df7021",
    T: "#ff9836", G: "#ffb42e", Y: "#ffdb62", I: "#ffeaa6",
    F: "#fff7c0", o: "#ff6b22"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function capsule(x0, y0, x1, y1, r, zBase, ramp) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = Math.max(2, minY); y <= Math.min(size - 3, maxY); y++) {
      for (let x = Math.max(2, minX); x <= Math.min(size - 3, maxX); x++) {
        const px = x - x0, py = y - y0;
        const proj = Math.max(0, Math.min(len, px * ux + py * uy));
        const cx = x0 + ux * proj, cy = y0 + uy * proj;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const lit = -0.45 * (x - cx) / r - 0.55 * (y - cy) / r + 0.65 * nz;
        const c = lit > 0.7 ? ramp[3] : lit > 0.35 ? ramp[2] : lit > -0.05 ? ramp[1] : ramp[0];
        put(x, y, zBase + nz * r * 0.6, c);
      }
    }
  }

  function drawHand(ox, oy, ang, zBase, ramp, flipThumb) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function pt(lx, ly) {
      return [ox + lx * ca - ly * sa, oy + lx * sa + ly * ca];
    }
    // Rounded chunky golden palm (upright pointing upper-right)
    const p0 = pt(-2, 4), p1 = pt(2, -10);
    capsule(p0[0], p0[1], p1[0], p1[1], 11.2, zBase, ramp);
    // Thumb jutting out
    const tx = flipThumb ? -10 : -11.5;
    const t0 = pt(tx * 0.55, 2), t1 = pt(tx * 1.15, -10.5);
    capsule(t0[0], t0[1], t1[0], t1[1], 4.0, zBase + 1.4, ramp);
    // 4 fingers pointing upper-right
    const fSpecs = [
      [-7.2, -11, -8.2, -26.0, 2.75],
      [-1.8, -13, -2.0, -29.8, 2.85],
      [3.8, -12, 4.4, -28.0, 2.8],
      [9.0, -9, 10.6, -22.2, 2.45]
    ];
    for (const [fx0, fy0, fx1, fy1, fr] of fSpecs) {
      const a = pt(fx0, fy0), b = pt(fx1, fy1);
      // Dark subtle crease behind each finger so fingers stay crisp and separated
      capsule(a[0] + 0.9, a[1] + 0.9, b[0] + 0.9, b[1] + 0.9, fr + 0.4, zBase + 0.1, [ramp[0], ramp[0], ramp[0], ramp[0]]);
      capsule(a[0], a[1], b[0], b[1], fr, zBase + 0.5, ramp);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const clap = Math.max(pulse(t, 2, 8, 10, 16), pulse(t, 16, 21, 23, 32));
    const space = 1 - clap;

    // Back warmer-orange hand (angled slightly upper-left)
    drawHand(36 - space * 6.5, 48 - space * 2.5, 0.52 - space * 0.28, 0, ["H", "J", "O", "T"], true);
    // Front brighter-gold hand (angled slightly closer in 3D!)
    drawHand(44 + space * 4.5, 53 + space * 2.0, 0.58 + space * 0.24, 12, ["J", "G", "Y", "F"], false);

    // Crisp orange clap shock lines popping above fingertips!
    const pop = Math.max(pulse(t, 7, 9, 10, 14), pulse(t, 20, 22, 23, 28));
    if (pop > 0.1) {
      const sparks = [[28, 22, -6, -7], [46, 13, 0, -8], [62, 21, 7, -6]];
      for (const [sx, sy, dx, dy] of sparks) {
        const x1 = sx + dx * pop, y1 = sy + dy * pop;
        const len = 6;
        for (let i = 0; i <= len; i++) {
          const q = i / len;
          put(sx + (x1 - sx) * q, sy + (y1 - sy) * q, 30, i === 0 || i === len ? "H" : "o");
          put(sx + (x1 - sx) * q + 1, sy + (y1 - sy) * q, 30, "o");
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return applause_iso;
},
function(){
const quotation_iso = (() => {
  // 引用　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#281636", W: "#fffcf5",
    f: "#462064", g: "#6e32b5", h: "#9753ef", i: "#d0a5ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Thick extruded 3D purple closing quote mark (round bulb + curving down-right tapered tail!)
  function drawQuote(cx, cy, sx, sy, shineT) {
    const ex = 6.2, ey = 4.2;
    const depth = 9;
    for (let k = depth; k >= 0; k -= 3) {
      const f = k / depth;
      const ox = f * ex, oy = f * ey;
      const isFront = k === 0;
      const zLayer = (depth - k) * 0.25;

      // 1. Round upper bulb
      const br = 11.2;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const rx = dx * sx, ry = dy * sy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          let c = "h";
          if (isFront) {
            if (Math.hypot(dx + 3.6, dy + 4.2) < 3.4) c = "W";
            else if (dx + dy < -5) c = "i";
            else if (dx + dy > 8) c = "g";
            else c = "h";
            if (shineT >= 0 && Math.abs((dx * 0.7 - dy * 0.5) - (shineT * 18 - 9)) < 2.2 && dy < 3) c = "W";
          } else {
            c = f > 0.5 ? "f" : "g";
          }
          put(cx + rx + ox, cy + ry - 8 * sy + oy, zLayer + (isFront ? 4 : 0) + (br - d) * 0.05, c);
        }
      }

      // 2. Sweeping curved tail curving down-right then tapering left-bottom (classic ” shape!)
      for (let a = -0.15; a <= 1.55; a += 0.08) {
        const q = (a + 0.15) / 1.70;
        const tx = -2.0 + Math.cos(a) * 12.2 - q * 5.0;
        const ty = -2.0 + Math.sin(a) * 24.5;
        const tr = 8.4 * (1 - q * 0.62);
        const ri = Math.ceil(tr);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > tr) continue;
            const px = (tx + dx) * sx, py = (ty + dy) * sy;
            let c = "h";
            if (isFront) c = dx + dy < -1.5 ? "i" : dx + dy > tr * 0.65 ? "g" : "h";
            else c = f > 0.45 ? "f" : "g";
            put(cx + px + ox, cy + py - 2 * sy + oy, zLayer + (isFront ? 3.8 : 0) + (tr - d) * 0.04, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;

    for (let j = 0; j < 2; j++) {
      const h = (t - j * 9 + 48) % 48;
      const up = pulse(h, 2, 10, 11, 19);
      const lift = Math.sin(up * Math.PI * 0.5) * 6.5;
      const squash = pulse(h, 18, 20, 21, 25);
      const shineT = (h >= 24 && h <= 36) ? (h - 24) / 12 : -1;
      const sx = 1 + 0.06 * squash;
      const sy = 1 - 0.09 * squash;
      const qx = j === 0 ? 25.5 : 51.5;
      const qy = (j === 0 ? 37.0 : 41.0) - lift + squash * 2.0;
      drawQuote(qx, qy, sx, sy, shineT);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quotation_iso;
},
function(){
const speedometer_iso = (() => {
  // 速度計　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#181426", D: "#26243c", B: "#434968", S: "#798ba4",
    A: "#a9c3d8", C: "#daecff", W: "#fffcf5",
    M: "#7e1933", R: "#fa3441", P: "#ff837f",
    G: "#ffb113", Y: "#fff38b", U: "#19c56a", L: "#92f488", a: "#203663"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Thick isometric open-bottom gauge arch housing tilted slightly!
  const cx = 38.5, cy = 47.0;
  const outerR = 30.0, bezelR = 25.5;
  const ex = 6.5, ey = 4.2;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 72;
    const rate = pulse(t, 4, 27, 39, 64);
    const settle = pulse(t, 26, 29, 30, 33) - 0.6 * pulse(t, 33, 36, 37, 40);
    // Needle swings from lower-left (~-2.45 rad) across top to lower-right (~-0.69 rad)
    const needleAng = -2.45 + 3.10 * (rate * rate * (3 - 2 * rate)) + 0.16 * settle;

    // 1. Thick extruded metallic bezel casing (back depth!)
    for (let k = 8; k >= 0; k--) {
      const f = k / 8;
      const ox = f * ex, oy = f * ey;
      const isFront = k === 0;
      const zLayer = (8 - k) * 0.25;
      for (let y = Math.floor(cy - outerR); y <= Math.ceil(cy + 14); y++) {
        for (let x = Math.floor(cx - outerR); x <= Math.ceil(cx + outerR); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > outerR || dy > 13) continue;
          const ang = Math.atan2(dy, dx);
          // Open bottom chord gap (only fill crescent/open-bottom housing!)
          if (dy > 9 && Math.abs(dx) < 17) continue;

          let c = "D";
          if (!isFront) {
            c = f > 0.55 ? "D" : dy < -10 ? "S" : "B";
          } else if (d > bezelR) {
            // Chunky silver metallic outer ring bevel
            if (dx + dy < -10 && d < outerR - 1.2) c = "C";
            else if (d > outerR - 1.8) c = dy < -4 ? "S" : "B";
            else c = dx < 6 ? "A" : "S";
          } else {
            // Dark blue dial face
            c = "a";
            // Subtle curved glass highlight streak
            if (dx < -4 && dy < -8 && d > 12 && d < 24 && Math.abs(dx + dy + 22) < 4) c = "B";
            // Colored green/yellow/red curved gauge arc band (NO numbers!)
            if (d >= 16.0 && d <= 23.2 && ang <= 0.34 && ang >= -3.48) {
              // Tick separators every 0.35 rad
              const tick = Math.abs(((ang + Math.PI * 2) % 0.35) - 0.175) > 0.145;
              if (tick && d >= 18.0) c = "D";
              else {
                const prog = (ang + 3.48) / 3.82; // 0 left-bottom -> 1 right-bottom
                if (prog < 0.38) c = d > 21.0 ? "L" : "U";
                else if (prog < 0.72) c = d > 21.0 ? "Y" : "G";
                else c = d > 21.0 ? "P" : "R";
              }
            }
            // Inner tick pips
            if (d >= 13.5 && d <= 15.2 && Math.abs(((ang + Math.PI * 2) % 0.35) - 0.175) > 0.15 && dy < 8) {
              c = "C";
            }
          }
          put(x + ox, y + oy, zLayer + (isFront ? 5 : 0), c);
        }
      }
    }

    // 2. Crisp 3D red needle anchored at center hub sweeping across gauge!
    const nx = Math.cos(needleAng), ny = Math.sin(needleAng);
    const px = -ny, py = nx;
    for (let s = -4; s <= 21; s += 0.45) {
      const w = s < 0 ? 2.6 : 2.3 * (1 - (s / 24.5));
      for (let d = -w; d <= w; d += 0.45) {
        const x = cx + nx * s + px * d;
        const y = cy + ny * s + py * d;
        const c = d < -0.5 ? "P" : d > 0.6 ? "M" : "R";
        put(x, y, 14 + (w - Math.abs(d)) * 0.2, c);
      }
    }

    // 3. Central protruding metallic silver pivot hub cap
    const hr = 6.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        let c = "S";
        if (Math.hypot(dx + 1.8, dy + 2.0) < 1.9) c = "W";
        else if (dx + dy < -1.5) c = "C";
        else if (d > hr - 1.2 || dx + dy > 3.2) c = "D";
        else c = "B";
        put(cx + dx, cy + dy, 18 + (hr - d) * 0.3, c);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return speedometer_iso;
}
]);
