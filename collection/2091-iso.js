window.pixelBatch("2091-iso",[
function(){
const recycle_iso = (() => {
  // リサイクル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e261e", D: "#0c4a2a", H: "#127a38", M: "#22b248",
    L: "#54e460", I: "#a4fa7c", W: "#eaffcc"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function pointInPoly(px, py, pts) {
    let pos = false, neg = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const cross = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cross > 0) pos = true;
      else if (cross < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  // Project tilted quarter-view plane so recycle triangle lies proudly angled in 3D iso!
  function toIso(lx, ly, lz) {
    // Tilt top edge slightly back and give thick extruded Z depth
    return [
      40 + lx * 1.15 - ly * 0.28,
      42 + lx * 0.16 + ly * 0.94 - lz * 1.05
    ];
  }

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function drawExtrudedPoly(poly2d, z0, z1, cTop, cWall, zBias = 0) {
    const steps = Math.max(1, Math.ceil(z1 - z0));
    for (let y = -34; y <= 34; y += 0.65) {
      for (let x = -34; x <= 34; x += 0.65) {
        if (!pointInPoly(x, y, poly2d)) continue;
        // Side extrusion wall
        for (let s = 0; s < steps; s++) {
          const z = z0 + s;
          const [sx, sy] = toIso(x, y, z);
          px(cWall(x, y, s / steps), Math.round(sx), Math.round(sy), y * 0.8 + x * 0.15 + z * 0.4 + zBias);
        }
        // Top bright beveled face
        const [tx, ty] = toIso(x, y, z1);
        px(cTop(x, y), Math.round(tx), Math.round(ty), y * 0.8 + x * 0.15 + z1 * 0.4 + zBias + 0.15);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const p0 = wavePulse(t, 8, 9);
    const p1 = wavePulse(t, 24, 9);
    const p2 = wavePulse(t, 40, 9);
    const pulses = [p0, p1, p2];
    const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

    for (let i = 0; i < 3; i++) {
      const ang = angles[i];
      const ext = pulses[i] * 4.2;
      const glow = pulses[i];

      // 1. Back tucked folded tail under corner
      const backPoly = [
        [-1.0, -27.5], [-13.0, -6.5], [-4.2, -1.5], [4.0, -16.5]
      ].map(([x, y]) => rotPt(x, y, ang));
      drawExtrudedPoly(backPoly, -3.5, 1.5,
        () => "H",
        () => "D",
        0.0
      );

      // 2. Front outgoing ribbon shaft + broad flat-backed arrowhead
      const uX = 0.5, uY = 0.866, nX = 0.866, nY = -0.5;
      const toEdge = (a, b) => rotPt(a * uX + b * nX, -22.5 + a * uY + b * nY, ang);
      const shaftEnd = 12.2 + ext;
      const tipEnd = shaftEnd + 10.2;
      const halfS = 4.6, halfH = 8.8;

      const shaftPoly = [
        toEdge(-5.8, -halfS + 1.4), toEdge(-4.2, halfS + 0.1),
        toEdge(shaftEnd, halfS), toEdge(shaftEnd, -halfS)
      ];
      const headPoly = [
        toEdge(shaftEnd - 0.8, -halfH), toEdge(shaftEnd - 0.8, halfH), toEdge(tipEnd, 0)
      ];

      const colTop = (x, y) => {
        if (glow > 0.45) return (x + y < 6) ? "W" : "I";
        if (glow > 0.18 && (x + y < 0)) return "I";
        return (x * 0.4 + y * 0.7 < -8) ? "I" : (x * 0.4 + y * 0.7 < 6) ? "L" : "M";
      };
      const colWall = (x, y) => (x > 6 || y > 8) ? "D" : "H";
      drawExtrudedPoly(shaftPoly, -1.0, 5.5, colTop, colWall, 1.2 + i * 0.05);
      drawExtrudedPoly(headPoly, -1.0, 5.5, colTop, colWall, 1.3 + i * 0.05);
    }

    // 1px crisp dark silhouette outline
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
return recycle_iso;
},
function(){
const infinity_iso = (() => {
  // 無限大　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#181234", D: "#2a206c", B: "#4434ae", M: "#6c56e8",
    L: "#9486ff", P: "#d4d0ff", W: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Tilted 3D isometric infinity ribbon (figure-8 with real +z over/under weave!)
  const SAMPLES = 240;
  const ox = 40, oy = 42;
  function proj(u, v, z) {
    return [ox + u * 0.90 - v * 0.42, oy + u * 0.24 + v * 0.62 - z];
  }

  const pts = [];
  for (let i = 0; i < SAMPLES; i++) {
    const u = (i / SAMPLES) * Math.PI * 2;
    const lx = 26.5 * Math.sin(u);
    const ly = 15.0 * Math.sin(2 * u);
    const lz = 4.2 * Math.cos(u); // genuine 3D crossover height!
    pts.push([lx, ly, lz]);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const headIdx = Math.floor(((t / 48) * SAMPLES + 52) % SAMPLES);
    const tailLen = 42;
    const r = 5.4;
    const ri = Math.ceil(r);

    for (let i = 0; i < SAMPLES; i++) {
      const [u, v, z] = pts[i];
      const [cx, cy] = proj(u, v, z);
      const dp0 = v * 0.8 + z * 1.4 + u * 0.08;
      // Traveling bright comet distance behind headIdx
      const lag = (headIdx - i + SAMPLES) % SAMPLES;
      const isComet = lag <= tailLen;

      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const lit = -nx * 0.42 - ny * 0.65 + nz * 0.42;
          let c;
          if (isComet && nz > 0.35) {
            c = lag <= 11 ? "W" : lag <= 25 ? "P" : "L";
          } else if (z < -1.5 && Math.hypot(u, v) < 12) {
            c = "D"; // crossing cast shadow!
          } else if (lit > 0.58) c = "P";
          else if (lit > 0.25) c = "L";
          else if (lit > -0.18) c = "M";
          else if (lit > -0.5) c = "B";
          else c = "D";
          px(c, Math.round(cx + dx), Math.round(cy + dy), dp0 + nz * r * 0.45);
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
return infinity_iso;
},
function(){
const percent_iso = (() => {
  // パーセント　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2a121c", D: "#882416", H: "#cc4416", O: "#f5761c",
    T: "#ffa834", G: "#ffda6c", W: "#fff9ce"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  // Quarter-view iso projection: extruded thickness faces right-down (+v)!
  function toIso(lx, ly, lz) {
    return [39 + lx * 0.90 + lz * 0.62, 40 + ly * 0.92 + lx * 0.14 + lz * 0.42];
  }

  function extrudeRing(cx, cy, rOut, rIn, glow) {
    for (let z = -5.5; z <= 0.0; z += 0.9) {
      const isFront = z > -0.5;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.065) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let r = rIn; r <= rOut; r += 0.72) {
          if (!isFront && r > rIn + 0.8 && r < rOut - 0.8) continue;
          const lx = cx + ca * r, ly = cy + sa * r;
          const [sx, sy] = toIso(lx, ly, -z);
          let c;
          if (!isFront) {
            c = sa < -0.2 ? "O" : sa > 0.3 || ca > 0.3 ? "D" : "H";
          } else {
            const lit = -ca * 0.6 - sa * 0.68;
            if (glow > 0.45 && lit > 0.05) c = "W";
            else if (lit > 0.42) c = "G";
            else if (lit > 0.05) c = "T";
            else if (lit > -0.35) c = "O";
            else c = "H";
            if (r > rOut - 1.2 && lit > 0.25) c = glow > 0.35 ? "W" : "G";
          }
          px(c, Math.round(sx), Math.round(sy), z * 2.0 + ly * 0.1 + lx * 0.05);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const sheenPos = -0.2 + ((t + 4) % 48) / 34;
    const pTop = pulse(t, 16, 10);
    const pBot = pulse(t, 34, 10);

    // 1. Thick extruded diagonal slash bar sloping from lower-left to upper-right!
    const ax = -22, ay = 22, bx = 22, by = -22;
    for (let z = -5.5; z <= 0.0; z += 0.9) {
      const isFront = z > -0.5;
      for (let s = 0; s <= 1.0; s += 0.015) {
        const cx = ax + (bx - ax) * s, cy = ay + (by - ay) * s;
        for (let w = -4.6; w <= 4.6; w += 0.72) {
          if (!isFront && Math.abs(w) < 3.6 && s > 0.03 && s < 0.97) continue;
          const lx = cx + w * 0.707, ly = cy + w * 0.707;
          const [sx, sy] = toIso(lx, ly, -z);
          let c;
          if (!isFront) {
            c = w < -1.5 ? "O" : "D";
          } else {
            const sd = Math.abs(s - sheenPos);
            if (sd < 0.09) c = "W";
            else if (sd < 0.18 || w < -2.6) c = "G";
            else if (w < 0.8) c = "T";
            else if (w < 3.0) c = "O";
            else c = "H";
          }
          px(c, Math.round(sx), Math.round(sy), z * 2.0 + ly * 0.1 + lx * 0.05);
        }
      }
    }

    // 2. Two thick extruded 3D percent rings pulsing sequentially!
    extrudeRing(-16.5, -16.5, 10.6 + pTop * 1.4, 4.2, pTop);
    extrudeRing(16.0, 16.0, 10.6 + pBot * 1.4, 4.2, pBot);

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
return percent_iso;
},
function(){
const dislike_iso = (() => {
  // 低評価　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#221628",
    a: "#152f6e", b: "#1e5ec4", c: "#3494f2", d: "#78d2ff", w: "#d9f4ff",
    s: "#8ea0bd", W: "#ffffff",
    h: "#8a3c32", r: "#bd6043", o: "#e68e5c", p: "#ffbb86", y: "#ffe4be",
    n: "#fff3df"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const ox = 40, oy = 37;
  function proj(u, v, z) {
    return [ox + u * 1.02 - v * 0.55, oy + u * 0.28 + v * 0.48 - z * 1.12];
  }

  function capsule(p0, p1, r, fn) {
    const steps = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 1.4));
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const u = p0[0] + (p1[0] - p0[0]) * f;
      const v = p0[1] + (p1[1] - p0[1]) * f;
      const z = p0[2] + (p1[2] - p0[2]) * f;
      const [cx, cy] = proj(u, v, z);
      const dp0 = v * 1.4 + u * 0.2 + z * 0.08;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const nz = -dy / r, nu = dx / r, nv = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          px(fn(nu, nv, nz, f), Math.round(cx + dx), Math.round(cy + dy), dp0 + nv * r * 0.25);
        }
      }
    }
  }

  function skin(nu, nv, nz) {
    const lit = nz * 0.65 - nu * 0.42 + nv * 0.25;
    if (lit > 0.62) return "y";
    if (lit > 0.28) return "p";
    if (lit > -0.15) return "o";
    if (lit > -0.5) return "r";
    return "h";
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const lift = pulse(t, 2, 7, 9, 13);
    const thrust = pulse(t, 12, 19, 24, 38);
    const handZ = 1.6 * lift - 3.6 * thrust;
    const cuffZ = 0.8 * lift - 1.6 * thrust;
    const thumbZ = 1.6 * lift - 7.5 * thrust;

    // 1. Sturdy 3D downward-pointing thumb thrusting straight down below palm!
    capsule([-4, 1.5, -2 + handZ], [-8.5, 2.5, -18.5 + thumbZ], 5.6, (nu, nv, nz, f) => {
      // Cute pale thumbnail on outer lower tip
      if (f > 0.65 && nu < -0.25 && nv > 0.5) return "n";
      return skin(nu, nv, nz);
    });

    // 2. Main chunky rounded palm block facing down-left viewer
    for (let u = -9; u <= 8; u += 1.5) {
      capsule([u, 0, 11 + handZ], [u, 0, -3 + handZ], 6.8, skin);
    }

    // 3. Four plump curled fingers stacked vertically on right-front side (+u)!
    const fingerZs = [12.5, 6.2, -0.2, -6.4];
    for (let i = 0; i < 4; i++) {
      const fz = fingerZs[i] + handZ;
      const len = i === 3 ? 11.5 : i === 0 ? 12.8 : 14.0;
      capsule([6.5, 2.2, fz], [len, 4.2, fz], 3.85, skin);
      // Dark shadow crease separating stacked fingers
      if (i < 3) {
        const [sx, sy] = proj(10.5, 7.6, fz - 3.2);
        px("h", Math.round(sx), Math.round(sy), 25);
        px("h", Math.round(sx - 2), Math.round(sy), 25);
      }
    }

    // 4. Chunky angled blue shirt sleeve cuff overlapping wrist on left (-u) with shiny silver button!
    for (let u = -25; u <= -10; u += 0.55) {
      const zMid = 4.5 + cuffZ;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.08) {
        const v = Math.cos(ang) * 8.2;
        const z = zMid + Math.sin(ang) * 11.8;
        const [sx, sy] = proj(u, v, z);
        const lit = Math.sin(ang) * 0.65 - Math.cos(ang) * 0.25;
        let c = lit > 0.55 ? "w" : lit > 0.25 ? "d" : lit > -0.15 ? "c" : lit > -0.5 ? "b" : "a";
        // Crisp seam lip at cuff opening edge
        if (u > -11.5) c = lit > 0.1 ? "w" : "b";
        px(c, Math.round(sx), Math.round(sy), v * 1.4 + u * 0.2 + z * 0.08 + 1.0);
      }
    }
    // Cap closed sleeve back end on far left (u = -25) so no pinholes appear
    for (let v = -8.2; v <= 8.2; v += 0.6) {
      for (let dz = -11.8; dz <= 11.8; dz += 0.6) {
        if ((v / 8.2) ** 2 + (dz / 11.8) ** 2 > 1.0) continue;
        const [sx, sy] = proj(-25, v, 4.5 + cuffZ + dz);
        px(dz > 2 ? "c" : "a", Math.round(sx), Math.round(sy), v * 1.4 - 25 * 0.2 + (4.5 + cuffZ + dz) * 0.08 + 0.9);
      }
    }
    // Silver round cuff button on front face of sleeve!
    capsule([-16.5, 8.6, 0.5 + cuffZ], [-16.5, 9.6, 0.5 + cuffZ], 2.5, (nu, nv, nz) => nz - nu > 0.2 ? "W" : "s");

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
return dislike_iso;
},
function(){
const terminal_iso = (() => {
  // コマンド画面　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0e0f1e",
    D: "#161b34", B: "#242c4e", S: "#3c4a76", A: "#6276a8",
    b: "#143e94", c: "#226ce0", d: "#4caaff", n: "#a4e0ff",
    s: "#0a0e1c", screen: "#0f1428", glow: "#151c34",
    g: "#0e4c2c", G: "#1cae4e", L: "#62f57e", Y: "#d0ffd0",
    h: "#889ec6", C: "#deecff", W: "#ffffff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Tilted 3D rounded terminal slab angled gracefully in iso!
  function toIso(lx, ly, lz) {
    return [39 + lx * 1.02 - lz * 0.80, 41 + ly * 1.02 + lx * 0.28 - lz * 0.40];
  }

  function inRR(x, y, hx, hy, r) {
    const dx = Math.max(0, Math.abs(x) - (hx - r));
    const dy = Math.max(0, Math.abs(y) - (hy - r));
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;

    let cursorOn = true, charStep = 0;
    if (t >= 11 && t <= 15) cursorOn = false;
    else if (t >= 16 && t <= 27) charStep = 1;
    else if (t >= 28 && t <= 32) { cursorOn = false; charStep = 1; }
    const sheenCenter = -30 + (t / 48) * 66;

    const hx = 26, hy = 21, rad = 5.0;
    // Extrude thick 3D casing from back (lz=-8.5) to front bezel (lz=0)
    for (let lz = -8.5; lz <= 0; lz += 0.85) {
      const isFront = lz > -0.6;
      for (let ly = -hy; ly <= hy; ly += 0.65) {
        for (let lx = -hx; lx <= hx; lx += 0.65) {
          if (!inRR(lx, ly, hx, hy, rad)) continue;
          const onRim = !inRR(lx, ly, hx - 1.2, hy - 1.2, Math.max(0.5, rad - 1.2));
          if (!isFront && !onRim) continue;

          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) {
            c = ly < -hy + 3.5 ? "S" : lx > hx - 3.5 || ly > hy - 3.5 ? "D" : "B";
          } else if (onRim) {
            c = ly < -hy + 2.5 || lx < -hx + 2.5 ? "A" : "B";
          } else {
            // Inner blue top header bar vs dark black-navy terminal screen!
            if (ly < -11.5) {
              const dS = Math.abs(lx + (ly + 15) * 0.8 - sheenCenter);
              if (dS < 2.5) c = "n";
              else if (dS < 5.0) c = "d";
              else if (ly < -16.5) c = "d";
              else if (ly > -12.8) c = "b";
              else c = "c";
            } else if (ly < -9.8) {
              c = "K"; // dark separator groove
            } else {
              // Deep dark recessed screen
              c = (ly < -7.5 || lx < -21.5) ? "s" : ly > 16 ? "glow" : "screen";
              // Crisp green `>` chevron prompt!
              const gx = lx + 12.5, gy = ly - 3.5;
              const chev = (gy >= -7 && gy <= 7) && Math.abs(gx - (4.5 - Math.abs(gy) * 1.05)) < 2.2;
              if (chev) c = (gy < -2 && cursorOn && charStep === 1) ? "Y" : gy > 3 ? "G" : "L";
              // Blinking white `_` cursor advancing 1 char right!
              if (cursorOn) {
                const ux = -3.0 + charStep * 10.5;
                if (lx >= ux && lx <= ux + 9.5 && ly >= 8.0 && ly <= 11.4) {
                  c = ly < 9.6 ? "W" : ly < 10.5 ? "C" : "h";
                }
              }
            }
          }
          px(c, Math.round(sx), Math.round(sy), lz * 2.5 + lx * 0.12 - ly * 0.05);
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
return terminal_iso;
},
function(){
const playlist_iso = (() => {
  // 再生リスト　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#121428",
    b: "#122c6c", B: "#1856ba", S: "#3698f0", A: "#82d4ff", C: "#d6f6ff", W: "#ffffff",
    d: "#0c482a", g: "#16863e", G: "#28c252", L: "#74f076", Y: "#daffc0"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function toIso(lx, ly, lz) {
    return [39 + lx * 0.90 + lz * 0.65, 41 + ly * 0.90 + lx * 0.14 + lz * 0.42];
  }

  function drawPillBar(x0, y0, len, h, active) {
    const r = h * 0.5;
    const dx = active * 2.0;
    for (let lz = -5.5; lz <= 0; lz += 0.9) {
      const isFront = lz > -0.6;
      for (let ly = y0; ly <= y0 + h; ly += 0.65) {
        for (let lx = x0 + dx; lx <= x0 + len + dx; lx += 0.65) {
          const cx = Math.max(x0 + dx + r, Math.min(x0 + len + dx - r, lx));
          const cy = y0 + r;
          if (Math.hypot(lx - cx, ly - cy) > r) continue;
          const [sx, sy] = toIso(lx, ly, -lz);
          let c;
          if (!isFront) {
            c = ly < y0 + r - 1 ? "S" : "b";
          } else {
            const ny = (ly - cy) / r;
            if (active > 0.45 && ny < 0.0) c = "W";
            else if (active > 0.25 && ny < 0.35) c = "C";
            else if (ny < -0.45) c = "A";
            else if (ny < 0.25) c = "S";
            else c = "B";
          }
          px(c, Math.round(sx), Math.round(sy), lz * 2.2 - 1.0);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const a0 = pulse(t, 6, 7);
    const a1 = pulse(t, 16, 7);
    const a2 = pulse(t, 26, 7);
    const pop = pulse(t, 36, 7.0) - 0.22 * pulse(t, 43, 3.5);

    // 1. Three thick extruded 3D blue pill bars stacked vertically (long -> medium -> short)
    drawPillBar(-26, -21, 48, 9.2, a0);
    drawPillBar(-26, -5.5, 40, 9.2, a1);
    drawPillBar(-26, 10, 25, 9.2, a2);

    // 2. Chunky raised 3D green play triangle floating in FRONT at lower-right!
    const ax = 4.5 + pop * 3.8, ay = -2.0;
    const bx = 4.5 + pop * 3.8, by = 24.0;
    const cx = 25.0 + pop * 3.8, cy = 11.0;

    function insideTri(px, py) {
      const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
      const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
      const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
      return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
    }

    for (let lz = -6.0; lz <= 0; lz += 0.85) {
      const isFront = lz > -0.6;
      for (let ly = -3; ly <= 26; ly += 0.6) {
        for (let lx = 3; lx <= 27 + pop * 4; lx += 0.6) {
          if (!insideTri(lx, ly)) continue;
          const [sx, sy] = toIso(lx, ly, -lz + 5.5); // pops in front!
          let c;
          if (!isFront) {
            c = ly < 10 ? "G" : "d";
          } else {
            if (pop > 0.45 && ly < 10) c = "Y";
            else if (ly < 5 || lx < ax + 2.8) c = "L";
            else if (ly > 18) c = "g";
            else c = "G";
          }
          px(c, Math.round(sx), Math.round(sy), lz * 2.2 + 20.0);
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
return playlist_iso;
},
function(){
const bezier_iso = (() => {
  // ベジェ曲線　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#16142a",
    d: "#586282", s: "#9caaca", A: "#e0eaf8",
    Q: "#12307c", Z: "#1c66d4", X: "#44aeff", C: "#b0eaff",
    S: "#768ab0", W: "#ffffff",
    H: "#8e2a12", J: "#d85218", O: "#fc8824", T: "#ffc456", Y: "#fff6c4"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Quarter-view iso coordinates (+u right-down, +v left-down, +z up)
  const ox = 40, oy = 52;
  function proj(u, v, z) {
    return [ox + u * 0.88 - v * 0.55, oy + u * 0.30 + v * 0.44 - z];
  }

  function tube(p0, p1, r, fn) {
    const steps = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 1.6));
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const u = p0[0] + (p1[0] - p0[0]) * f;
      const v = p0[1] + (p1[1] - p0[1]) * f;
      const z = p0[2] + (p1[2] - p0[2]) * f;
      const [cx, cy] = proj(u, v, z);
      const dp0 = v * 1.2 + u * 0.1 + z * 0.25;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const nz = -dy / r, nu = dx / r, nv = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          px(fn(nu, nv, nz), Math.round(cx + dx), Math.round(cy + dy), dp0 + nv * r * 0.2);
        }
      }
    }
  }

  function boxNode(cu, cv, cz, h) {
    for (let u = cu - h; u <= cu + h; u += 0.65) {
      for (let v = cv - h; v <= cv + h; v += 0.65) {
        for (let z = cz - h; z <= cz + h; z += 0.65) {
          const isTop = z > cz + h - 0.7;
          const isFront = v > cv + h - 0.7;
          const isRight = u > cu + h - 0.7;
          if (!isTop && !isFront && !isRight) continue;
          const [sx, sy] = proj(u, v, z);
          let c;
          if (isTop) c = Math.abs(u - cu) < 2.2 && Math.abs(v - cv) < 2.2 ? "X" : "W";
          else if (isFront) c = Math.abs(u - cu) < 2.2 && Math.abs(z - cz) < 2.2 ? "Z" : "A";
          else c = "S";
          px(c, Math.round(sx), Math.round(sy), v * 1.2 + u * 0.1 + z * 0.25 + 1.2);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sweep = 0.5 - 0.5 * Math.cos(ph);
    const cU = -15 + 32 * sweep;
    const cV = -5;
    const cZ = 34 - 2.0 * Math.sin(ph);

    const p0 = [-22, 4, 2];
    const p2 = [22, 4, 2];
    const p1 = [cU, cV, cZ];

    // 1. Thin silver tangent helper rods rising up to orange spherical handle!
    tube(p0, p1, 1.4, (nu, nv, nz) => nz > 0.2 ? "A" : nz < -0.2 ? "d" : "s");
    tube(p1, p2, 1.4, (nu, nv, nz) => nz > 0.2 ? "A" : nz < -0.2 ? "d" : "s");

    // 2. Chunky blue quadratic Bezier arc floating in 3D iso!
    const STEPS = 60;
    for (let i = 0; i < STEPS; i++) {
      const u0 = i / STEPS, u1 = (i + 1) / STEPS;
      const ev = u => {
        const iu = 1 - u;
        return [
          iu * iu * p0[0] + 2 * iu * u * p1[0] + u * u * p2[0],
          iu * iu * p0[1] + 2 * iu * u * p1[1] + u * u * p2[1],
          iu * iu * p0[2] + 2 * iu * u * p1[2] + u * u * p2[2]
        ];
      };
      tube(ev(u0), ev(u1), 3.4, (nu, nv, nz) => {
        const lit = nz * 0.65 - nu * 0.35 + nv * 0.2;
        return lit > 0.52 ? "C" : lit > 0.15 ? "X" : lit > -0.28 ? "Z" : "Q";
      });
    }

    // 3. Two chunky white-and-blue beveled 3D square endpoint nodes!
    boxNode(p0[0], p0[1], p0[2], 5.0);
    boxNode(p2[0], p2[1], p2[2], 5.0);

    // 4. Glossy round 3D orange control handle sphere!
    const [hx, hy] = proj(...p1);
    const r = 6.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
        const lit = -nx * 0.55 - ny * 0.65 + nz * 0.45;
        let c;
        if (Math.hypot(nx + 0.35, ny + 0.38) < 0.3) c = "Y";
        else if (lit > 0.48) c = "T";
        else if (lit > 0.05) c = "O";
        else if (lit > -0.35) c = "J";
        else c = "H";
        px(c, Math.round(hx + dx), Math.round(hy + dy), 30 + nz * 4);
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
return bezier_iso;
},
function(){
const opacity_iso = (() => {
  // 不透明度　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function mix(bg, fg, a) {
    return [
      Math.round(bg[0] + (fg[0] - bg[0]) * a),
      Math.round(bg[1] + (fg[1] - bg[1]) * a),
      Math.round(bg[2] + (fg[2] - bg[2]) * a)
    ];
  }

  const K_OUT = [30, 36, 56];
  const BEVEL_HI = [255, 255, 255];
  const BEVEL_LO = [166, 178, 202];
  const WALL_L = [148, 162, 188];
  const WALL_R = [108, 122, 152];
  const TILE_A = [212, 222, 236];
  const TILE_B = [246, 248, 252];

  const DROP_OUT = [18, 28, 66];
  const DROP_SHAD = [18, 72, 174];
  const DROP_MID = [32, 134, 238];
  const DROP_HI = [98, 198, 255];
  const DROP_SPEC = [240, 252, 255];

  const rgbBuf = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pxRGB(rgb, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; rgbBuf[i] = rgb; }
  }

  // Tilted 3D rounded checkerboard slab resting in true 2:1 iso!
  function toIso(lx, ly, lz) {
    return [40 + lx * 0.88 - ly * 0.88, 46 + lx * 0.44 + ly * 0.44 - lz];
  }
  function inRR(x, y, h, r) {
    const dx = Math.max(0, Math.abs(x) - (h - r));
    const dy = Math.max(0, Math.abs(y) - (h - r));
    return dx * dx + dy * dy <= r * r;
  }

  // Floating 3D plump water droplet standing cleanly upright above the slab!
  function dropDist(dx, dy) {
    const ax = Math.abs(dx);
    const by = 6.5, br = 11.8;
    if (dy >= 4.0) return Math.hypot(ax, dy - by) - br;
    const tipY = -17.5;
    if (dy < tipY) return Math.hypot(ax, dy - tipY);
    const u = (dy - tipY) / (4.5 - tipY);
    return ax - br * Math.sin(u * Math.PI * 0.5);
  }

  return function(frame = 0) {
    rgbBuf.fill(null);
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const rawOp = 0.62 + 0.38 * Math.cos((t / 48) * Math.PI * 2);
    const op = Math.round(rawOp * 16) / 16; // crisp stepped translucency!

    // 1. Thick rounded-square 3D checkerboard tile base slab
    const H = 19.5, rad = 4.2;
    for (let lz = 0; lz <= 6.2; lz += 0.8) {
      const isTop = lz > 5.5;
      for (let ly = -H; ly <= H; ly += 0.48) {
        for (let lx = -H; lx <= H; lx += 0.48) {
          if (!inRR(lx, ly, H, rad)) continue;
          const onRim = !inRR(lx, ly, H - 1.5, Math.max(0.5, rad - 1.5));
          if (!isTop && !onRim) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let rgb;
          if (!isTop) {
            rgb = lx > ly ? WALL_R : WALL_L;
          } else if (onRim) {
            rgb = lx + ly < 0 ? BEVEL_HI : BEVEL_LO;
          } else {
            const tx = Math.floor((lx + H) / 6.5);
            const ty = Math.floor((ly + H) / 6.5);
            rgb = ((tx + ty) & 1) === 0 ? TILE_A : TILE_B;
          }
          pxRGB(rgb, Math.round(sx), Math.round(sy), lx + ly + lz * 0.25);
        }
      }
    }

    // 2. Plump glossy 3D cerulean water droplet hovering above slab, turning translucent via RGB blend!
    const dcx = 40, dcy = 34;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = dropDist(dx, dy);
        if (d > 1.05) continue;
        const tx = dcx + dx, ty = dcy + dy;
        const idx = ty * size + tx;
        const bg = rgbBuf[idx] || TILE_B;

        if (d > 0) {
          pxRGB(mix(bg, DROP_OUT, 0.35 + 0.65 * op), tx, ty, 50);
          continue;
        }
        const lit = -(dx * 0.6 + (dy - 6) * 0.72) / 12.5;
        let fg = DROP_MID;
        let effOp = op;
        if (d > -2.0 && dy > 6) fg = DROP_SHAD;
        else if (lit < -0.35) fg = DROP_SHAD;
        else if (lit > 0.35) fg = DROP_HI;
        if (dx < -2 && dy >= -6 && dy <= 8 && d > -5.5 && d < -1.6) {
          fg = (dy >= -1 && dy <= 5 && dx <= -5) ? DROP_SPEC : DROP_HI;
          if (fg === DROP_SPEC) effOp = Math.min(1, op * 0.7 + 0.3);
        }
        if (dx >= -2 && dx <= 0 && dy >= -13 && dy <= -9) {
          fg = DROP_SPEC;
          effOp = Math.min(1, op * 0.7 + 0.3);
        }
        pxRGB(mix(bg, fg, effOp), tx, ty, 50);
      }
    }

    // 1px dark outer contour around whole slab + droplet
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const rgb = rgbBuf[i];
        if (rgb) {
          data[i] = pack(rgb[0], rgb[1], rgb[2]);
        } else if (
          (x > 0 && rgbBuf[i - 1]) || (x < size - 1 && rgbBuf[i + 1]) ||
          (y > 0 && rgbBuf[i - size]) || (y < size - 1 && rgbBuf[i + size])
        ) {
          data[i] = pack(K_OUT[0], K_OUT[1], K_OUT[2]);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return opacity_iso;
},
function(){
const boldtext_iso = (() => {
  // 太字　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0d1024", D: "#141f46", B: "#1c306c", M: "#2a4a98",
    S: "#4272cc", A: "#6abaff", C: "#b0e8ff", W: "#eefcff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function inBowl(x, y, xL, cx, cy, rx, ry) {
    if (x < xL) return false;
    if (x <= cx) return Math.abs(y - cy) <= ry;
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0;
  }

  function sampleB(x, y, grow) {
    const stemL = -17.0 - grow * 0.7;
    const topY = -23.0 - grow * 0.4;
    const botY = 23.0 + grow * 0.4;
    const uRX = 13.5 + grow * 1.15, uRY = 11.6 + grow * 0.5;
    const lRX = 15.5 + grow * 1.25, lRY = 12.8 + grow * 0.5;
    const uCX = 1.0 + grow * 0.4, uCY = topY + uRY;
    const lCX = 2.0 + grow * 0.4, lCY = botY - lRY;

    const inStem = x >= stemL && x <= -6.0 + grow * 0.7 && y >= topY && y <= botY;
    const inTop = inBowl(x, y, stemL, uCX, uCY, uRX, uRY);
    const inBot = inBowl(x, y, stemL, lCX, lCY, lRX, lRY);
    const inMid = x >= stemL && x <= 1.5 + grow * 0.5 && y >= -4.2 && y <= 4.2;
    if (!inStem && !inTop && !inBot && !inMid) return false;

    const holeL = -6.5 + grow * 0.7;
    const hu = inBowl(x, y, holeL, uCX - 0.8, uCY + 0.1, Math.max(4.4, 7.2 - grow * 0.45), Math.max(3.6, 5.2 - grow * 0.35));
    const hl = inBowl(x, y, holeL, lCX - 0.5, lCY - 0.1, Math.max(5.4, 8.6 - grow * 0.48), Math.max(4.2, 6.2 - grow * 0.38));
    return !hu && !hl;
  }

  function toIso(lx, ly, lz) {
    return [37 + lx * 1.06 - lz * 0.82, 39 + ly * 1.06 + lx * 0.20 - lz * 0.44];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const bold = pulse(t, 20, 15);
    const grow = bold * 2.2;
    const sheenPos = -32 + ((t + 4) % 48) * 1.6;

    // Extrude chunky 3D capital `B` in crisp quarter-view iso!
    for (let lz = -8.0; lz <= 0; lz += 0.95) {
      const isFront = lz > -0.6;
      for (let ly = -27; ly <= 27; ly += 0.72) {
        for (let lx = -22; lx <= 22; lx += 0.72) {
          if (!sampleB(lx, ly, grow)) continue;
          const isEdge = !sampleB(lx - 1.1, ly, grow) || !sampleB(lx + 1.1, ly, grow) ||
                         !sampleB(lx, ly - 1.1, grow) || !sampleB(lx, ly + 1.1, grow);
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) {
            c = ly < -14 ? "S" : lx > 4 || ly > 12 ? "D" : "B";
          } else {
            const ds = Math.abs(lx * 0.8 + ly * 0.6 - sheenPos);
            if (ds < 3.6) c = bold > 0.3 ? "W" : "C";
            else if (ds < 7.8) c = "A";
            else if (bold > 0.65) c = "A";
            else if (isEdge && (lx < -5 || ly < -8)) c = "S";
            else if (bold > 0.3) c = "S";
            else if (ly > 14 || lx > 8) c = "B";
            else c = "M";
          }
          px(c, Math.round(sx), Math.round(sy), lz * 2.2 + lx * 0.1 - ly * 0.05);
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
return boldtext_iso;
},
function(){
const yensign_iso = (() => {
  // 円記号　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 80;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281612", D: "#6e3812", H: "#a85c16", O: "#da901c",
    G: "#ffc434", Y: "#ffea76", W: "#fffcde"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function px(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    if (d >= width) return 0;
    return 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function inDiagArm(x, y, ax, ay, bx, by, ht) {
    if (y < ay || y > by + 2) return false;
    const u = (y - ay) / (by - ay);
    return Math.abs(x - (ax + (bx - ax) * u)) <= ht;
  }

  function toIso(lx, ly, lz) {
    return [39 + lx * 1.08 + lz * 0.72, 40 + ly * 1.08 + lx * 0.16 + lz * 0.46];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const dx1 = -3.8 * pulse(t, 12, 10);
    const dx2 = 3.8 * pulse(t, 24, 10);
    const sheenY = -30 + ((t + 2) % 48) * 1.45;

    function sampleY(x, y) {
      const leftArm = inDiagArm(x, y, -14.5, -24, 0, -1, 4.9);
      const rightArm = inDiagArm(x, y, 14.5, -24, 0, -1, 4.9);
      const stem = Math.abs(x) <= 4.7 && y >= -5 && y <= 23;
      const topBar = Math.abs(x - dx1) <= 15.0 && Math.abs(y - 3.5) <= 2.9;
      const botBar = Math.abs(x - dx2) <= 15.0 && Math.abs(y - 13.0) <= 2.9;
      return leftArm || rightArm || stem || topBar || botBar;
    }

    // Extrude thick 3D gleaming golden ¥ emblem in crisp quarter-view iso!
    for (let lz = -7.2; lz <= 0; lz += 0.85) {
      const isFront = lz > -0.6;
      for (let ly = -26; ly <= 25; ly += 0.65) {
        for (let lx = -21; lx <= 21; lx += 0.65) {
          if (!sampleY(lx, ly)) continue;
          const isEdge = !sampleY(lx - 1.1, ly) || !sampleY(lx + 1.1, ly) ||
                         !sampleY(lx, ly - 1.1) || !sampleY(lx, ly + 1.1);
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, -lz);
          let c;
          if (!isFront) {
            c = ly < -18 ? "O" : ly > 16 || lx > 6 ? "D" : "H";
          } else {
            const ds = Math.abs(ly + lx * 0.22 - sheenY);
            if (ds < 2.6) c = "W";
            else if (ds < 5.5) c = "Y";
            else if (isEdge && (lx < 0 || ly < 0)) c = "Y";
            else if (ly > 15) c = "H";
            else if (lx > 4) c = "O";
            else c = "G";
          }
          px(c, Math.round(sx), Math.round(sy), lz * 2.2 + lx * 0.08 + ly * 0.06);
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
return yensign_iso;
}
]);
