window.pixelBatch("1881-iso",[
function(){
const impact_iso = (() => {
  // 打撃の衝撃　12fps・20コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    W: "#fffef1", M: "#9e1330", R: "#fa3030",
    G: "#ffb319", Y: "#fff033", o: "#ff6620"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }
  function polyFill(pts, c) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(size - 4, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          xs.push(pts[j][0] + ((y - y1) / (y2 - y1)) * (pts[i][0] - pts[j][0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length - 1; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function shard(x0, y0, x1, y1, w, c) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const nx = -(y1 - y0) / len * w, ny = (x1 - x0) / len * w;
    polyFill([[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1, y1]], c);
  }

  const spikes = [
    [0.02, -1.0, 0.28, 28], [0.58, -0.78, 0.12, 24], [0.98, -0.22, -0.05, 29],
    [0.86, 0.48, -0.28, 26], [0.35, 0.90, -0.35, 23], [-0.32, 0.94, -0.22, 27],
    [-0.86, 0.50, 0.08, 25], [-0.98, -0.18, 0.22, 29], [-0.62, -0.75, 0.34, 24]
  ];
  const cx = 41, cy = 41;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 20;
    const age = (t + 4) % 20;
    const growths = [0.36, 0.56, 0.78, 0.92, 1.0, 1.0, 0.97, 0.94, 0.91, 0.88, 0.84];
    const g = growths[age] || 0;

    if (age >= 1 && age <= 11) {
      const ringR = 10 + age * 1.95;
      const ringRy = ringR * 0.48;
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        const rx = cx + Math.cos(a) * ringR;
        const ry = cy + 2 + Math.sin(a) * ringRy;
        if (Math.sin(a) < 0 || age > 4) {
          dot(age < 5 ? "G" : "o", rx, ry);
          if (age < 6) dot("R", rx, ry + 1);
        }
      }
    }

    if (g > 0) {
      const hole = Math.max(0, age - 4) * 3.5;
      const depthShift = 2.8;
      for (let i = 0; i < spikes.length; i++) {
        const [ux, uy, uz, len] = spikes[i];
        const tipX = cx + (ux - uz * 0.15) * len * g + 2;
        const tipY = cy + (uy * 0.86 - uz * 0.35) * len * g + depthShift;
        const pAng = Math.atan2(tipY - cy, tipX - cx);
        const bw = (6.6 + (i % 2) * 1.2) * g;
        const nx = -Math.sin(pAng) * bw, ny = Math.cos(pAng) * bw;
        polyFill([[cx + 2 + nx, cy + depthShift + ny], [cx + 2 - nx, cy + depthShift - ny], [tipX, tipY]], "R");
      }
      for (const layer of [
        { k: 1.0, bw: 6.4, c: "R" },
        { k: 0.86, bw: 5.4, c: "o" },
        { k: 0.70, bw: 4.3, c: "G" },
        { k: 0.54, bw: 3.3, c: "Y" },
        { k: 0.34, bw: 2.4, c: "W" }
      ]) {
        for (let i = 0; i < spikes.length; i++) {
          const [ux, uy, uz, len] = spikes[i];
          const tx = cx + (ux - uz * 0.15) * len * g * layer.k;
          const ty = cy + (uy * 0.86 - uz * 0.35) * len * g * layer.k;
          const pAng = Math.atan2(ty - cy, tx - cx);
          const bw = layer.bw * g;
          const nx = -Math.sin(pAng) * bw, ny = Math.cos(pAng) * bw;
          polyFill([[cx + nx, cy + ny], [cx - nx, cy - ny], [tx, ty]], layer.c);
        }
      }
      if (hole > 0) {
        const hr2 = hole * hole;
        for (let y = 1; y < size - 1; y++) {
          for (let x = 1; x < size - 1; x++) {
            const dx = x - cx, dy = (y - cy) / 0.82;
            if (dx * dx + dy * dy < hr2) ink[y * size + x] = "";
          }
        }
      }
    }

    for (let i = 0; i < spikes.length; i++) {
      const [ux, uy, uz, len] = spikes[i];
      const ph = age - ((i * 3) % 4);
      if (ph < 3 || ph > 17) continue;
      const dist = Math.min(31.5, len * (0.64 + ph * 0.028));
      const slen = Math.max(4, (17 - ph) * 0.82);
      const px0 = cx + (ux - uz * 0.15) * dist;
      const py0 = cy + (uy * 0.86 - uz * 0.35) * dist;
      const px1 = cx + (ux - uz * 0.15) * (dist - slen);
      const py1 = cy + (uy * 0.86 - uz * 0.35) * (dist - slen);
      shard(px1, py1, px0, py0, ph < 9 ? 2.2 : 1.4, ph > 13 ? "R" : ph > 9 ? "o" : "G");
      dot("Y", px1, py1);
      if (ph < 10) dot("W", px1, py1);
    }

    if (age >= 1 && age <= 6) {
      for (let i = -3; i <= 3; i++) { dot("W", cx + i, cy); dot("W", cx, cy + i); }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "M" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return impact_iso;
},
function(){
const barrier_iso = (() => {
  // バリア　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#142747", Q: "#133a7c", b: "#2151b8", c: "#149bff",
    d: "#32ceff", S: "#46a9ee", X: "#63e5f8", z: "#97ffde",
    n: "#b8fff8", C: "#d6faff", W: "#fffcf5", P: "#a5e4ff",
    p: "#70c7fb", D: "#2672d6"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = c;
  }

  // Hex cell centers on unit sphere surface (front-facing grid)
  const hexCenters = [];
  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const gx = col * 0.56 + (Math.abs(row) % 2) * 0.28;
      const gy = row * 0.48;
      if (gx * gx + gy * gy > 0.85) continue;
      hexCenters.push([gx, gy]);
    }
  }

  function hexEdge(cx, cy, R, u, v, rHex, c) {
    for (let k = 0; k < 6; k++) {
      const a0 = k * Math.PI / 3;
      const a1 = (k + 1) * Math.PI / 3;
      for (let s = 0; s <= 12; s++) {
        const q = s / 12;
        const px = u + (Math.cos(a0) * (1 - q) + Math.cos(a1) * q) * rHex;
        const py = v + (Math.sin(a0) * (1 - q) + Math.sin(a1) * q) * rHex;
        if (px * px + py * py >= 0.94) continue;
        dot(c, cx + px * R, cy + py * R);
      }
    }
  }

  const cx = 41, cy = 41;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 72;
    const pulse = Math.sin((t / 72) * Math.PI * 4);
    const R = 30.5 + pulse * 1.9;

    // 1. Sphere body (opaque stylized translucent cyan dome look!)
    for (let y = Math.ceil(cy - R); y <= Math.floor(cy + R); y++) {
      for (let x = Math.ceil(cx - R); x <= Math.floor(cx + R); x++) {
        const nx = (x - cx) / R, ny = (y - cy) / R;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const r = Math.sqrt(rr);
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const light = (-0.52 * nx - 0.56 * ny + 0.65 * nz);
        // Glassy Fresnel rim (thick glowing blue edges, soft pale cyan hollow center!)
        let c = "p";
        if (r > 0.93) c = light > 0.15 ? "c" : "Q";
        else if (r > 0.85) c = light > 0.2 ? "n" : light > -0.2 ? "c" : "b";
        else if (r > 0.74) c = light > 0.28 ? "C" : light > -0.1 ? "d" : "D";
        else if (light > 0.42) c = "P";
        else if (light < -0.12) c = "S";
        else if (((x + y) & 1) === 0 && r < 0.64) c = "P";
        else c = "p";
        ink[y * size + x] = c;
      }
    }

    // 2. Back interior glowing arcs showing translucent 3D depth (2:1 isometric latitude/equator!)
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.03) {
      const ex = cx + Math.cos(a) * (R * 0.90);
      const ey = cy + Math.sin(a) * (R * 0.34);
      dot("D", ex, ey);
      if (Math.sin(a) < -0.35) dot("S", ex, ey + 1);
    }
    // Back meridian hint
    for (let a = -Math.PI * 0.45; a <= Math.PI * 0.45; a += 0.035) {
      const mx = cx + Math.sin(a) * (R * 0.30);
      const my = cy + Math.cos(a) * (R * 0.90) * -1;
      if (Math.hypot((mx - cx) / R, (my - cy) / R) < 0.88) dot("S", mx, my);
    }

    // 3. Sweeping hexagonal energy lattice on the curved front shell
    for (const [gx, gy] of hexCenters) {
      const waveDist = gx * 0.8 + gy * 0.55;
      const phase = ((t / 72) * 2 - waveDist * 0.45 + 10) % 1;
      if (phase > 0.62) continue;
      const c = phase < 0.14 ? "W" : phase < 0.28 ? "z" : phase < 0.45 ? "n" : "X";
      hexEdge(cx, cy, R, gx, gy, 0.26, c);
    }

    // 4. Front 2:1 isometric equatorial energy ring sweeping softly
    const ringGlow = (t / 72) * Math.PI * 2;
    for (let a = 0; a <= Math.PI; a += 0.025) {
      const ex = cx + Math.cos(a) * (R * 0.94);
      const ey = cy + Math.sin(a) * (R * 0.36);
      const glint = Math.cos(a - ringGlow);
      dot(glint > 0.72 ? "W" : glint > 0.3 ? "n" : "d", ex, ey);
      if (glint > 0.5) dot("C", ex, ey - 1);
    }

    // 5. Crisp upper-left glass specular crescent & lower-right bounce rim
    for (let a = Math.PI * 1.06; a <= Math.PI * 1.44; a += 0.03) {
      const sr = R * 0.73;
      const sx = cx + Math.cos(a) * sr;
      const sy = cy + Math.sin(a) * sr;
      dot("W", sx, sy);
      dot("W", sx + 1, sy);
      dot("C", sx + 1, sy + 1);
    }
    for (let a = Math.PI * 0.18; a <= Math.PI * 0.38; a += 0.04) {
      const sr = R * 0.80;
      dot("C", cx + Math.cos(a) * sr, cy + Math.sin(a) * sr);
      dot("n", cx + Math.cos(a) * (sr - 1.2), cy + Math.sin(a) * (sr - 1.2));
    }

    // 1px deep navy outline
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
return barrier_iso;
},
function(){
const laserbeam_iso = (() => {
  // レーザー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    W: "#fffdfb", M: "#991169", f: "#5d1053",
    m: "#d50075", r: "#ff1763", p: "#ff67ad", u: "#ffcef0"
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

  const x0 = 9, y0 = 56, x1 = 73, y1 = 24;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 36;
    const age = (t + 12) % 36;
    const energy = pulse(age, 0, 8, 22, 34);
    const bulgePos = 0.08 + 0.84 * Math.min(1, age / 24);
    const bulgeStr = pulse(age, 0, 6, 18, 28);

    // Sleek straight cylindrical beam with a tight travelling flare bulge
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const px = x - x0, py = y - y0;
        const s = (px * ux + py * uy) / len;
        if (s < -0.02 || s > 1.02) continue;
        const d = px * nx + py * ny;
        const ad = Math.abs(d);
        const endTap = Math.min(1, (s + 0.02) / 0.12, (1.02 - s) / 0.12);
        const swell = Math.exp(-Math.pow((s - bulgePos) / 0.09, 2)) * bulgeStr;
        const rightThin = 1.0 - 0.36 * Math.max(0, (s - 0.65) / 0.35);
        const halfR = (2.6 + 1.8 * energy + 4.4 * swell) * Math.max(0.28, endTap) * rightThin;
        if (ad > halfR) continue;
        const q = ad / Math.max(0.8, halfR);
        const qb = q + (d < 0 ? -0.08 : 0.08);
        let c = "m";
        if (q < 0.28) c = "W";
        else if (qb < 0.48) c = "u";
        else if (qb < 0.68) c = "p";
        else if (qb < 0.86) c = "r";
        else c = "M";
        ink[y * size + x] = c;
      }
    }

    // Crisp perpendicular spark ring at travelling bulge
    if (bulgeStr > 0.25) {
      const bx = x0 + dx * bulgePos, by = y0 + dy * bulgePos;
      const rRing = 4.2 + bulgeStr * 4.5;
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        dot(Math.sin(a) > 0 ? "W" : "p", bx + nx * Math.cos(a) * rRing + ux * Math.sin(a) * 2.2, by + ny * Math.cos(a) * rRing + uy * Math.sin(a) * 2.2);
      }
    }

    // Fast parallel spark dashes
    for (let j = 0; j < 4; j++) {
      const sp = ((t * 2.4 + j * 9) % 36) / 36;
      const side = j % 2 === 0 ? -1 : 1;
      const off = side * (6.2 + (j % 3) * 1.8);
      for (let k = 0; k < 8; k++) {
        const s = sp + k * 0.015;
        if (s < 0.05 || s > 0.94) continue;
        dot(k > 5 ? "W" : "p", x0 + dx * s + nx * off, y0 + dy * s + ny * off);
      }
    }

    // Razor bright white spine
    for (let k = 0; k <= 64; k++) {
      const s = k / 64;
      dot("W", x0 + dx * s, y0 + dy * s);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "f" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laserbeam_iso;
},
function(){
const confetti_iso = (() => {
  // 紙吹雪　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#28172b",
    M: "#7e1933", E: "#be1833", R: "#f53a49", P: "#ff837f",
    J: "#a84e29", O: "#cf722e", G: "#ffbd32", Y: "#fff38b",
    V: "#144832", N: "#1a7c42", U: "#45b547", L: "#aced55",
    a: "#192d61", b: "#2453aa", c: "#198fe5", d: "#5bd4ff",
    f: "#4a2363", g: "#743eaa", h: "#975bec", i: "#cfabff",
    Q: "#104566", Z: "#108398", X: "#24ccb8", z: "#97ffde"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const colorRamps = [
    ["M", "E", "R", "P"],
    ["J", "O", "G", "Y"],
    ["a", "b", "c", "d"],
    ["V", "N", "U", "L"],
    ["f", "g", "h", "i"],
    ["Q", "Z", "X", "z"]
  ];
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function polyZ(pts, z, c, hiCol) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const yStart = Math.max(4, Math.floor(minY));
    const yEnd = Math.min(size - 5, Math.ceil(maxY));
    for (let y = yStart; y <= yEnd; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          xs.push(pts[j][0] + ((y - y1) / (y2 - y1)) * (pts[i][0] - pts[j][0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length - 1; k += 2) {
        const x0 = Math.max(4, Math.ceil(xs[k]));
        const x1 = Math.min(size - 5, Math.floor(xs[k + 1]));
        for (let x = x0; x <= x1; x++) {
          const i = y * size + x;
          if (z >= zbuf[i]) {
            zbuf[i] = z;
            ink[i] = (hiCol && y === yStart) ? hiCol : c;
          }
        }
      }
    }
  }

  const strips = Array.from({ length: 18 }, (_, i) => {
    const lane = i % 5;
    return {
      period: lane % 2 ? 42 : 84,
      offset: [5, 13, 21, 3, 17][lane] + Math.floor(i / 5) * 14,
      ramp: colorRamps[i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : i % 4 === 2 ? 2 : 3],
      xBase: -22 + lane * 11,
      zDepth: Math.sin(i * 2.1) * 12,
      spinMult: (i % 3) + 1,
      yawOff: i * 1.4
    };
  });

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 84;
    const cx = 41;

    for (let idx = 0; idx < strips.length; idx++) {
      const s = strips[idx];
      const h = (t + s.offset) % s.period;
      const u = h / s.period;
      const a = Math.PI * 2 * u;
      const fade = Math.min(1, u * 9, (1 - u) * 9);
      if (fade < 0.35) continue;

      const x0 = cx + s.xBase + Math.sin(a + idx * 1.2) * 3.8;
      const y0 = 13 + u * 54 + Math.cos(a * 2 + idx) * 1.4;
      const z0 = s.zDepth + Math.cos(a + idx) * 5;

      // Clean 3D rotated rectangle corners (length=8.5, width=4.8)
      const yaw = a * s.spinMult + s.yawOff;
      const roll = a * 2 + idx * 0.7;
      const hl = 4.3 * fade;
      const hw = Math.max(1.0, 2.5 * Math.abs(Math.cos(roll)) * fade);
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const axX = cY * hl, axY = sY * hl * 0.75;
      const bxX = -sY * hw, bxY = cY * hw * 0.85;

      const front = Math.cos(roll) >= 0;
      const c = front ? (Math.abs(Math.cos(roll)) > 0.65 ? s.ramp[2] : s.ramp[1]) : s.ramp[1];
      const hi = front ? s.ramp[3] : s.ramp[2];
      const pts = [
        [x0 - axX - bxX, y0 - axY - bxY],
        [x0 + axX - bxX, y0 + axY - bxY],
        [x0 + axX + bxX, y0 + axY + bxY],
        [x0 - axX + bxX, y0 - axY + bxY]
      ];
      // Slight extruded thickness back edge for crisp 3D ribbon feel
      polyZ(pts.map(p => [p[0] + 0.6, p[1] + 1.0]), z0 - 0.1, s.ramp[0], null);
      polyZ(pts, z0, c, hi);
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
return confetti_iso;
},
function(){
const springpad_iso = (() => {
  // ばね床　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#211a2b", D: "#30243c", B: "#575a77", S: "#888eae",
    A: "#a9bfe3", C: "#dfefff", W: "#fffcf5",
    M: "#7e1933", E: "#be1833", R: "#f53a49", P: "#ff837f",
    Y: "#fff38b", F: "#fff1ca"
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

  const cx = 41, cy = 54;
  function proj(u, v, z) {
    return [cx + (u - v), cy + (u + v) * 0.5 - z, u + v + z * 0.05];
  }

  function isoBox(hu, hv, z0, z1, rC, shadeFn) {
    // Side walls (step 0.65 for zero holes + fast speed!)
    for (let z = z0; z <= z1; z += 0.65) {
      for (let t = -hv + rC; t <= hv - rC; t += 0.65) {
        const [sx, sy, sz] = proj(hu, t, z);
        put(sx, sy, sz + 0.1, shadeFn("right", hu, t, z));
      }
      for (let t = -hu + rC; t <= hu - rC; t += 0.65) {
        const [sx, sy, sz] = proj(t, hv, z);
        put(sx, sy, sz + 0.1, shadeFn("left", t, hv, z));
      }
      for (const [su, sv] of [[1, 1], [1, -1], [-1, 1]]) {
        for (let a = 0; a <= Math.PI * 0.5; a += 0.14) {
          const u = su * (hu - rC + Math.cos(a) * rC);
          const v = sv * (hv - rC + Math.sin(a) * rC);
          const [sx, sy, sz] = proj(u, v, z);
          put(sx, sy, sz + 0.08, shadeFn(su > 0 && sv < 0 ? "right" : "left", u, v, z));
        }
      }
    }
    // Top face directly in screen-pixel integer space (zero moire seams!)
    const minSy = Math.floor(cy - hu * 0.5 - hv * 0.5 - z1 - 1);
    const maxSy = Math.ceil(cy + hu * 0.5 + hv * 0.5 - z1 + 1);
    const minSx = Math.floor(cx - hu - hv - 1);
    const maxSx = Math.ceil(cx + hu + hv + 1);
    for (let sy = Math.max(2, minSy); sy <= Math.min(size - 3, maxSy); sy++) {
      for (let sx = Math.max(2, minSx); sx <= Math.min(size - 3, maxSx); sx++) {
        const sum = (sy - cy + z1) * 2;
        const diff = sx - cx;
        const u = (sum + diff) * 0.5;
        const v = (sum - diff) * 0.5;
        const du = Math.max(0, Math.abs(u) - (hu - rC));
        const dv = Math.max(0, Math.abs(v) - (hv - rC));
        if (du * du + dv * dv > rC * rC) continue;
        put(sx, sy, u + v + z1 * 0.05 + 0.35, shadeFn("top", u, v, z1));
      }
    }
  }

  function drawHelix(zBot, zTop) {
    const turns = 2.6;
    const rad = 9.4;
    const tubeR = 2.55;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const ang = q * Math.PI * 2 * turns + Math.PI * 0.25;
      const u = Math.cos(ang) * rad, v = Math.sin(ang) * rad;
      const z = zBot + q * (zTop - zBot);
      const [sx, sy, sz] = proj(u, v, z);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > tubeR) continue;
          let c = "S";
          if (dy < -1.0 && dx < 0.8) c = "W";
          else if (dy < -0.1) c = "C";
          else if (d > 2.0) c = "D";
          else if (dy > 0.9) c = "B";
          else c = Math.cos(ang) + Math.sin(ang) < 0 ? "A" : "S";
          put(sx + dx, sy + dy, sz + (tubeR - d) * 0.35, c);
        }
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
    const t = frame % 48;
    const press = pulse(t, 0, 11, 13, 17);
    const bounce = pulse(t, 13, 17, 18, 22) - 0.53 * pulse(t, 20, 23, 24, 27) + 0.30 * pulse(t, 26, 29, 30, 34);
    const padLift = 25 - 11 * press + 5.5 * bounce;

    isoBox(15.5, 15.5, 0, 5.5, 2.6, (face, u, v, z) => {
      if (face === "top") {
        if (Math.hypot(u, v) < 10.2) return "D";
        if (Math.abs(u) > 13.6 || Math.abs(v) > 13.6) return u + v < 0 ? "C" : "S";
        return u < -6 && v < -6 ? "A" : "B";
      }
      if (face === "left") return z > 4.2 ? "C" : z < 1.5 ? "D" : (Math.abs(u) > 10 ? "A" : "B");
      return z > 4.3 ? "S" : z < 1.6 ? "D" : "B";
    });

    drawHelix(6.2, padLift - 1.2);

    isoBox(16.8, 16.8, padLift, padLift + 7.2, 2.8, (face, u, v, z) => {
      if (face === "top") {
        if (Math.abs(u) > 14.3 || Math.abs(v) > 14.3) return (u < 0 && v < 0) ? "F" : (u + v < 4 ? "P" : "E");
        if (Math.max(Math.abs(u), Math.abs(v)) > 12.2) return u + v < -3 ? "P" : "R";
        // Crisp diamond/chevron stripes on red top pad
        if (Math.abs(u - v) < 2.0 && Math.abs(u + v) < 8) return "Y";
        if (Math.abs(u) > 7.5 && Math.abs(v) > 7.5 && Math.abs(u - v) < 4) return "F";
        return (u < -3 && v < -3) ? "P" : "R";
      }
      if (face === "left") {
        if (z > padLift + 5.8) return "P";
        if (z < padLift + 1.6) return "M";
        if ((Math.abs(u + 8.5) < 2.1 || Math.abs(u - 8.5) < 2.1) && z > padLift + 2.3 && z < padLift + 5.0) return "Y";
        return "R";
      }
      if (z > padLift + 5.8) return "R";
      if (z < padLift + 1.7) return "M";
      if ((Math.abs(v + 8.5) < 2.1 || Math.abs(v - 8.5) < 2.1) && z > padLift + 2.3 && z < padLift + 5.0) return "F";
      return "E";
    });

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
return springpad_iso;
},
function(){
const domino_iso = (() => {
  // ドミノ牌　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#211a26", D: "#35303d", B: "#5a5767", S: "#8c91aa",
    A: "#bbc1d4", C: "#e3e6ef", W: "#fffdee", F: "#fff6de"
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
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Domino local dims: u in [-14..14] (width 28), v in [-5.5..5.5] (thick 11), z in [0..50] (tall 50)
  const HU = 13.5, HV = 5.5, HZ = 50;
  const pips = [
    // Top half: 6 pips (matching 16bit domino!)
    [-6.5, 41.5], [6.5, 41.5],
    [-6.5, 34.5], [6.5, 34.5],
    [-6.5, 27.5], [6.5, 27.5],
    // Bottom half: 2 pips diagonal
    [-6.0, 15.5], [6.0, 7.5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 37, cy = 63;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 68;
    const lean = pulse(t, 4, 22, 28, 46) - 0.19 * pulse(t, 46, 50, 51, 56);
    const ang = 0.25 * lean; // tilt right around bottom-right corner pivot (u = +HU, z = 0)
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function xform(u, v, z) {
      // Rotate around (u=HU, z=0) tipping toward +u
      const du = u - HU;
      const ru = HU + du * ca + z * sa;
      const rz = -du * sa + z * ca;
      // 2:1 isometric projection
      return [cx + (ru - v), cy + (ru + v) * 0.5 - rz, ru + v + rz * 0.04];
    }

    // Helper: fill a 3D face quad using 1-pixel hole-free sampling along (u, v)
    // 1. Front-left wide face (v = +HV, facing down-left with pips + divider!)
    for (let z = 0; z <= HZ; z += 0.52) {
      const zEdge = z < 1.2 || z > HZ - 1.2;
      const inDiv = Math.abs(z - 21.5) < 1.35;
      for (let u = -HU; u <= HU; u += 0.52) {
        const edge = Math.abs(u) > HU - 1.2 || zEdge;
        if (edge && (Math.abs(u) > HU - 0.6 && (z < 0.8 || z > HZ - 0.8))) continue;
        let c = edge ? "C" : (u < -4 && z > 18 ? "W" : "F");
        if (z > HZ - 2.0 && u < 8) c = "W";
        if (!edge && inDiv) {
          c = Math.abs(u) > HU - 2.2 ? "A" : (z > 21.5 ? "B" : "S");
        }
        if (!edge && !inDiv) {
          for (let k = 0; k < 8; k++) {
            const pu = pips[k][0], pz = pips[k][1];
            const du = u - pu, dz = z - pz;
            if (du > 3.0 || du < -3.0 || dz > 3.0 || dz < -3.0) continue;
            const d2 = du * du + dz * dz;
            if (d2 < 8.7) {
              if (d2 > 5.0) c = dz < 0 ? "A" : "S";
              else if (d2 < 1.8 && du > -0.6 && dz < 0.5) c = "D";
              else c = "K";
              break;
            }
          }
        }
        const [sx, sy, sz] = xform(u, HV, z);
        put(sx, sy, sz, c);
      }
    }

    // 2. Right thick side wall (u = +HU, shaded!)
    for (let z = 0; z <= HZ; z += 0.52) {
      const zBorder = z < 1.0 || z > HZ - 1.0;
      const inDiv = Math.abs(z - 21.5) < 1.0;
      for (let v = -HV; v <= HV; v += 0.52) {
        const border = Math.abs(v) > HV - 1.0 || zBorder;
        let c = border ? "A" : (v > 1.8 ? "C" : v > -1.8 ? "A" : "S");
        if (z < 3.0) c = "B";
        if (inDiv && v > -3.5) c = "S";
        const [sx, sy, sz] = xform(HU, v, z);
        put(sx, sy, sz, c);
      }
    }

    // 3. Top flat beveled face (z = +HZ, brightest!)
    for (let u = -HU; u <= HU; u += 0.52) {
      const uBorder = Math.abs(u) > HU - 1.1;
      for (let v = -HV; v <= HV; v += 0.52) {
        const border = uBorder || Math.abs(v) > HV - 1.0;
        const [sx, sy, sz] = xform(u, v, HZ);
        put(sx, sy, sz + 0.08, border ? "C" : (v < 0 ? "W" : "F"));
      }
    }

    // 4. Left-back face visible briefly when tilted? Keep clean (-u) face too!
    if (ang < -0.02) {
      for (let v = -HV; v <= HV; v += 0.45) {
        for (let z = 0; z <= HZ; z += 0.45) {
          const [sx, sy, sz] = xform(-HU, v, z);
          put(sx, sy, sz, "C");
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
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return domino_iso;
},
function(){
const pokerchip_iso = (() => {
  // ポーカーチップ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#2e1826", A: "#b6aac3", C: "#e1ebff", W: "#fffcf5",
    M: "#810d2e", E: "#bd112b", R: "#ef263b", P: "#ff7d72",
    u: "#ffcedc", S: "#897897"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  const cx = 41, baseY = 44;
  const rx = 31.0, asp = 0.46, ry = rx * asp;
  const thick = 11.5;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 64;
    const rot = (t / 64) * Math.PI * 2;
    const bob = Math.sin((t / 64) * Math.PI * 4) * 2.1;
    const cy = baseY + Math.round(bob);

    // 1. Thick vertical cylinder side wall (bottom half facing viewer)
    for (let y = Math.floor(cy); y <= Math.ceil(cy + ry + thick + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const topRimY = cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const botRimY = topRimY + thick;
        if (y < topRimY || y > botRimY) continue;

        const ang = Math.atan2(Math.sqrt(Math.max(0, 1 - u * u)), u) + rot;
        const stripeWave = Math.cos(ang * 8); // 8 evenly spaced white edge bands!
        const isStripe = stripeWave > 0.72;
        const isLip = y > botRimY - 1.6;
        let c;
        if (isStripe) {
          c = u < -0.35 ? "W" : u < 0.25 ? "C" : u < 0.7 ? "A" : "S";
          if (isLip) c = u < 0 ? "A" : "S";
        } else {
          c = u < -0.55 ? "R" : u < 0.15 ? "E" : "M";
          if (isLip) c = "M";
        }
        ink[y * size + x] = c;
      }
    }

    // 2. Top circular face (2:1 isometric ellipse) with white edge stripes + recessed center disc
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const r = Math.sqrt(rr);
        const ang = Math.atan2(ny, nx) + rot;
        const stripeWave = Math.cos(ang * 8);
        const isStripe = stripeWave > 0.72;

        let c = "R";
        if (r > 0.94) {
          // Outer bright rim bevel
          c = isStripe ? (nx + ny < 0 ? "W" : "C") : (nx + ny < 0 ? "P" : "E");
        } else if (r > 0.68) {
          // Wide outer ring with bold rotating white bands
          if (isStripe) c = nx + ny < -0.2 ? "W" : "C";
          else c = nx + ny < -0.35 ? "P" : nx + ny < 0.45 ? "R" : "E";
        } else if (r > 0.60) {
          // Recessed inner ring bevel (dark top-back shadow, bright bottom-front highlight!)
          c = ny < 0 ? "M" : "P";
        } else {
          // Flat recessed inner disc (clean, no text!)
          const spot = Math.hypot(nx + 0.24, ny + 0.24);
          if (spot < 0.16) c = "u";
          else if (spot < 0.34) c = "P";
          else if (nx + ny > 0.38) c = "E";
          else c = "R";
        }
        ink[y * size + x] = c;
      }
    }

    // Extra subtle specular highlight dot on front-left rim edge
    for (let x = cx - 22; x <= cx - 10; x++) {
      const u = (x - cx) / rx;
      const rimY = Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry);
      if (ink[rimY * size + x] === "R" || ink[rimY * size + x] === "P") {
        ink[rimY * size + x] = "u";
      }
    }

    // 1px dark plum outline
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
return pokerchip_iso;
},
function(){
const shogipiece_iso = (() => {
  // 将棋の駒　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#2e1e21", H: "#63301f", J: "#9c5023", O: "#cb752c",
    T: "#efa944", I: "#ffcc72", F: "#ffea9d"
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
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Crisp 13x15 bitmap of kanji "王" mapped cleanly onto the 3D top face
  const kanjiOu = [
    ".###########.",
    "#############",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    "..#########..",
    "..#########..",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    "#############",
    "#############",
    ".###########."
  ];

  // Classic pointed pentagon vertices in local (u: right, v: forward-down/base)
  // Tip points toward -v (upper-left/back in iso view), broad flat base at +v
  const poly = [
    [0, -28],
    [17.5, -15],
    [23.5, 25],
    [-23.5, 25],
    [-17.5, -15]
  ];

  function pointInPentagon(u, v) {
    for (let i = 0; i < 5; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % 5];
      if ((x2 - x1) * (v - y1) - (y2 - y1) * (u - x1) < 0) return false;
    }
    return true;
  }

  // Shogi piece thickness tapers from 12 at broad base (+22) down to 5.5 at pointed tip (-24)
  function heightAt(v) {
    return 10.0 + ((v + 28) / 53) * 5.8;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 41, cy = 50;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 60;
    const raise = pulse(t, 3, 14, 18, 24);
    const slide = pulse(t, 12, 22, 34, 52);
    const flick = pulse(t, 23, 25, 26, 30);

    const pitch = raise * 0.24 - flick * 0.04;
    const liftZ = raise * 4.5;
    const moveV = -slide * 6.0;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    function xform(u, v, z) {
      // Slight tilt lifting front tip toward camera (+z)
      const dv = v - 25;
      const rv = 25 + dv * cp - z * sp + moveV;
      const rz = -dv * sp + z * cp + liftZ;
      // Rotate ~20deg toward viewer in 2:1 isometric view so the pentagonal shape & thick side pop!
      const rot = 0.34;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const xu = u * cr - rv * sr;
      const yv = u * sr + rv * cr;
      return [cx + xu * 1.05, cy + yv * 0.62 - rz, yv * 0.8 + rz * 0.25];
    }

    // 1. Extruded tapered wooden side walls
    for (let i = 0; i < 5; i++) {
      const [u1, v1] = poly[i], [u2, v2] = poly[(i + 1) % 5];
      const segLen = Math.ceil(Math.hypot(u2 - u1, v2 - v1) * 1.8);
      for (let s = 0; s <= segLen; s++) {
        const q = s / segLen;
        const u = u1 + (u2 - u1) * q;
        const v = v1 + (v2 - v1) * q;
        const h = heightAt(v);
        for (let z = 0; z <= h; z += 0.7) {
          const [sx, sy, sz] = xform(u, v, z);
          let c = "J";
          if (i === 1) c = z > h - 1.8 ? "O" : z < 2.2 ? "H" : "J"; // right face shadow
          else if (i === 2) c = z > h - 1.8 ? "T" : z < 2.4 ? "H" : "O"; // broad front face!
          else if (i === 3) c = z > h - 1.5 ? "I" : "T"; // left sunlit face
          else c = "J";
          put(sx, sy, sz, c);
        }
      }
    }

    // 2. Top wooden face with subtle vertical wood grain + crisp 「王」 ink
    for (let u = -24; u <= 24; u += 0.95) {
      for (let v = -28; v <= 25; v += 0.95) {
        if (!pointInPentagon(u, v)) continue;
        const h = heightAt(v);
        const edge = Math.abs(u) > 21.5 || v > 22.8 || v < -25.2;
        const grain = Math.sin(u * 0.95 + Math.sin(v * 0.14) * 1.4);
        let c = "I";
        if (edge) c = (u < -2 && v < 8) ? "F" : (v > 18 ? "O" : "T");
        else if (u < -6 && v < 4) c = grain > 0.35 ? "F" : "I";
        else if (grain > 0.65) c = "F";
        else if (grain < -0.58) c = "T";
        else if (u > 11 && v > 4) c = "T";

        // Map kanji 王 cleanly into center box u:[-10..10], v:[-8..16]
        const gu = Math.floor((u + 11.8) / 23.6 * 13);
        const gv = Math.floor((v + 9.5) / 26.0 * 15);
        if (gu >= 0 && gu < 13 && gv >= 0 && gv < 15 && kanjiOu[gv][gu] === "#") {
          c = "K";
        }
        const [sx, sy, sz] = xform(u, v, h);
        put(sx, sy, sz + 0.15, c);
      }
    }

    // 1px dark outline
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
return shogipiece_iso;
},
function(){
const dart_iso = (() => {
  // ダーツの矢　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#281929", D: "#393141", B: "#505875", S: "#8392b6",
    A: "#b5cbe5", C: "#e6f5ff", W: "#fffcf5",
    M: "#7e1933", E: "#be1833", R: "#f53a49", P: "#ff837f",
    H: "#783725", I: "#ffdc98"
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
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Axis pointing from lower-left tail toward upper-right steel tip (2:1 iso diagonal!)
  const dir = [0.76, -0.58, 0.29]; // normalized ~unit vector
  const dLen = Math.hypot(dir[0], dir[1], dir[2]);
  const ax = dir.map(v => v / dLen);
  // Orthonormal basis perpendicular to dart axis
  const u0 = [ax[1], -ax[0], 0];
  const u0l = Math.hypot(u0[0], u0[1], u0[2]);
  const e1 = u0.map(v => v / u0l);
  const e2 = [
    ax[1] * e1[2] - ax[2] * e1[1],
    ax[2] * e1[0] - ax[0] * e1[2],
    ax[0] * e1[1] - ax[1] * e1[0]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 41, cy = 41;

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const lunge = pulse(t, 8, 16, 22, 42);
    const twist = Math.sin((t / 54) * Math.PI * 2) * 0.95 + (t / 54) * Math.PI * 0.5;
    const shift = lunge * 5.0;
    const ox = cx + ax[0] * shift, oy = cy + ax[1] * shift;

    // 1. Crossed 4-fin red flights near tail (s in [-31 .. -8]) rotating around dart axis!
    for (let fin = 0; fin < 4; fin++) {
      const ang = twist + fin * Math.PI * 0.5;
      const fx = e1[0] * Math.cos(ang) + e2[0] * Math.sin(ang);
      const fy = e1[1] * Math.cos(ang) + e2[1] * Math.sin(ang);
      const fz = e1[2] * Math.cos(ang) + e2[2] * Math.sin(ang);
      // Normal vector of fin plane for lighting
      const nFin = [
        -e1[0] * Math.sin(ang) + e2[0] * Math.cos(ang),
        -e1[1] * Math.sin(ang) + e2[1] * Math.cos(ang),
        -e1[2] * Math.sin(ang) + e2[2] * Math.cos(ang)
      ];
      const light = Math.abs(-0.5 * nFin[0] - 0.65 * nFin[1] + 0.55 * nFin[2]);
      const baseCol = light > 0.68 ? "R" : light > 0.35 ? "E" : "M";
      const hiCol = light > 0.5 ? "P" : "R";

      for (let s = -30.5; s <= -9.5; s += 0.45) {
        const q = (s + 30.5) / 21.0; // 0 tail -> 1 front
        // Cute chunky dart flight silhouette (wide diamond-leaf flare near rear)
        const maxR = q < 0.25 ? 2.5 + (q / 0.25) * 11.8 : q < 0.72 ? 14.3 - (q - 0.25) * 3.8 : (1 - q) / 0.28 * 12.5;
        for (let r = 1.2; r <= maxR; r += 0.5) {
          const px = ox + ax[0] * s + fx * r;
          const py = oy + ax[1] * s + fy * r;
          const pz = ax[2] * s + fz * r;
          let c = baseCol;
          if (r > maxR - 1.4) c = q < 0.7 && fy < 0 ? "P" : "M";
          else if (q > 0.38 && q < 0.55 && r < maxR * 0.72) c = light > 0.45 ? "I" : "H"; // gold trim stripe!
          else if (fy < -0.25 && r > 3.5 && q < 0.6) c = hiCol;
          put(px, py, pz, c);
        }
      }
    }

    // 2. Shaft, grooved heavy silver barrel, gold collar, and thin steel needle tip
    for (let s = -28; s <= 35; s += 0.4) {
      let rad = 1.6;
      let kind = "shaft";
      if (s < -10) { rad = 1.8; kind = "shaft"; }
      else if (s < -4) { rad = 2.0 + (s + 10) * 0.14; kind = "collar"; }
      else if (s < 14.5) {
        kind = "barrel";
        // Chunky tapered silver barrel with 4 dark recessed grip grooves!
        const bq = (s + 4) / 18.5;
        rad = bq < 0.2 ? 3.2 + bq * 6.5 : 4.5 - (bq - 0.2) * 1.4;
        if (Math.abs(s + 0.5) < 0.7 || Math.abs(s - 3.0) < 0.7 || Math.abs(s - 6.5) < 0.7 || Math.abs(s - 10.0) < 0.7) {
          rad -= 0.75;
          kind = "groove";
        }
        if (s > 12.2 && s < 14.0) kind = "gold";
      } else {
        // Thin steel needle tip pointing upper-right
        kind = "needle";
        rad = Math.max(0.55, 1.85 * (1 - (s - 14.5) / 21.0));
      }

      const angStep = rad > 2 ? 0.25 : 0.5;
      for (let a = 0; a < Math.PI * 2; a += angStep) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const rx = e1[0] * ca + e2[0] * sa;
        const ry = e1[1] * ca + e2[1] * sa;
        const rz = e1[2] * ca + e2[2] * sa;
        if (rz < -0.25) continue;
        const px = ox + ax[0] * s + rx * rad;
        const py = oy + ax[1] * s + ry * rad;
        const pz = ax[2] * s + rz * rad + 0.2;
        const lit = -0.5 * rx - 0.7 * ry + 0.5 * rz;
        let c = "S";
        if (kind === "shaft") c = lit > 0.35 ? "P" : lit > -0.1 ? "R" : "M";
        else if (kind === "collar") c = lit > 0.35 ? "I" : "H";
        else if (kind === "groove") c = "D";
        else if (kind === "gold") c = lit > 0.3 ? "W" : lit > -0.1 ? "I" : "H";
        else if (kind === "barrel") c = lit > 0.55 ? "W" : lit > 0.2 ? "C" : lit > -0.2 ? "A" : "B";
        else c = lit > 0.2 ? "C" : lit > -0.2 ? "S" : "D";
        put(px, py, pz, c);
      }
    }

    // 1px dark outline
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
return dart_iso;
},
function(){
const poolball_iso = (() => {
  // ビリヤード球　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#15111e", D: "#252335", q: "#343448", B: "#4b4d69",
    S: "#7b85a3", A: "#c5c9e0", C: "#eff6fe", W: "#fffff8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  // Super crisp bold symmetric "8" bitmap
  const eight = [
    ".#####.",
    "#######",
    "##...##",
    "##...##",
    ".#####.",
    "##...##",
    "##...##",
    "##...##",
    "#######",
    ".#####."
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const R = 28.5;
  const baseCx = 38.5, baseCy = 41.0;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 72;
    const roll = pulse(t, 4, 28, 37, 65);
    const cx = baseCx + roll * 5.2;
    const cy = baseCy;

    // Roll turning rightward cleanly, keeping "8" centered-ish and crisp!
    const yaw = -0.10 + roll * 0.56;
    const pitch = 0.16 + Math.sin(roll * Math.PI) * 0.08;
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const cP = Math.cos(pitch), sP = Math.sin(pitch);

    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x - cx) / R, ny = (y - cy) / R;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));

        const lx = nx * cY - nz * sY;
        const z1 = nx * sY + nz * cY;
        const ly = ny * cP + z1 * sP;
        const lz = -ny * sP + z1 * cP;

        const lit = -0.48 * nx - 0.56 * ny + 0.67 * nz;
        const spec = Math.hypot(nx + 0.48, ny + 0.50);
        const rimBounce = Math.hypot(nx - 0.50, ny - 0.58);

        let c = "D";
        if (lz > 0.72) {
          const d = Math.hypot(lx, ly);
          if (d < 0.46) {
            c = lit > 0.50 ? "W" : lit > 0.12 ? "C" : lit > -0.18 ? "A" : "S";
            if (d > 0.41) c = "B";
            const gx = Math.floor((lx + 0.19) / 0.38 * 7);
            const gy = Math.floor((ly + 0.27) / 0.54 * 10);
            if (gx >= 0 && gx < 7 && gy >= 0 && gy < 10 && eight[gy][gx] === "#") {
              c = "K";
            }
          }
        }
        if (c === "D") {
          if (lit > 0.70) c = "S";
          else if (lit > 0.44) c = "B";
          else if (lit > 0.10) c = "q";
          else if (lit > -0.35) c = "D";
          else c = "K";
          if (rimBounce < 0.40 && rr > 0.68) c = "B";
        }
        // Studio highlight cleanly positioned upper-left away from the "8" medallion!
        if (spec < 0.13) c = "W";
        else if (spec < 0.21 && nx < -0.32 && ny < -0.32) c = "C";

        ink[y * size + x] = c;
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
return poolball_iso;
}
]);
