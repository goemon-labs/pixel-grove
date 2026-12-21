window.pixelBatch("1921-iso",[
function(){
const skis_iso = (() => {
  // スキー板　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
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

  function drawSki(baseX, baseY, ang, zBase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const len = 58;
    const ex = 3.2, ey = 1.9; // crisp extruded side edge thickness!
    for (let s = 0; s <= len; s += 0.6) {
      const q = s / len; // 0 bottom tail -> 1 upturned tip
      let hw = 4.6;
      if (q > 0.84) hw = Math.max(1.2, 4.6 * Math.sqrt(Math.max(0.06, 1 - Math.pow((q - 0.84) / 0.16, 2))));
      else if (q < 0.05) hw = 4.0;
      // Curved upturned tip bends forward-left!
      const curl = q > 0.82 ? Math.pow((q - 0.82) / 0.18, 2) * 5.2 : 0;

      for (let d = -hw; d <= hw; d += 0.6) {
        const lx = d;
        const ly = -s;
        const rx = baseX + lx * ca - ly * sa - curl * 0.45;
        const ry = baseY + lx * sa + ly * ca - curl * 0.3;

        // Top ski graphic face: bright red + crisp white racing center stripe!
        let c = Math.abs(d) < 1.25 ? (q > 0.25 && q < 0.85 ? "W" : "C") : (d < -1.5 ? "P" : d > 2.5 ? "E" : "R");
        if (q > 0.72 && q < 0.78) c = "W";
        if (q < 0.12 && q > 0.06) c = "C";
        if (q > 0.86) c = d < 0 ? "P" : "R";

        // Side extruded thickness
        put(rx + ex, ry + ey, zBase - 1.5, "M");
        put(rx + ex * 0.5, ry + ey * 0.5, zBase - 0.8, "E");
        put(rx, ry, zBase, c);
      }
      // 3D chunky dark silver ski binding block mounted in center!
      if (s > 21 && s < 35) {
        const isCap = (s < 24 || s > 32);
        for (let d = -4.2; d <= 4.2; d += 0.65) {
          const lx = d, ly = -s;
          const rx = baseX + lx * ca - ly * sa;
          const ry = baseY + lx * sa + ly * ca - 2.6;
          const c = isCap ? (d < 0 ? "C" : "B") : (Math.abs(d) < 2.2 ? "S" : "D");
          put(rx + 1.4, ry + 2.0, zBase + 1.2, "D");
          put(rx, ry, zBase + 2.8, c);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 44;
    // Bottom ends stay close, top tips spread apart and nearly cross!
    const spread = 0.21 + 0.21 * pulse(t, 1, 13, 15, 29) - 0.22 * pulse(t, 29, 34, 35, 43);
    drawSki(35, 67, -spread + 0.04, 0);
    drawSki(45, 69, spread + 0.04, 8);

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
return skis_iso;
},
function(){
const surfboard_iso = (() => {
  // サーフボード　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", C: "#daefff", W: "#ffffff", E: "#bd1734",
    O: "#e67926", T: "#f6a454", Q: "#164281", Z: "#107eb2",
    X: "#21c6e9", z: "#8ff8fe", n: "#a6f2ff"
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

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 52;
    const slope = Math.sin((t / 52) * Math.PI * 2);
    const ang = 0.22 + 0.14 * slope; // gentle isometric tilt & sway!
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const cx = 40, cy = 41;
    const ex = 4.2, ey = 2.6;

    // 1. Protruding orange tail fin near lower-right rear!
    for (let s = 0; s <= 16; s += 0.65) {
      const q = s / 16;
      const fh = (1 - q * 0.55) * 13.5;
      for (let d = 0; d <= fh; d += 0.65) {
        const lx = 8.5 + d * 0.92;
        const ly = 13.5 + s * 0.85 + d * 0.18;
        const px = cx + lx * ca - ly * sa;
        const py = cy + lx * sa + ly * ca;
        put(px, py, 2, d < 2.2 ? "T" : d > fh - 2.0 ? "E" : "O");
      }
    }

    // 2. Vertical pointed aqua surfboard (thick beveled isometric rail + central white stripe!)
    const sheenY = -28 + (t / 52) * 58;
    for (let ly = -30; ly <= 30; ly += 0.55) {
      const q = (ly + 30) / 60; // 0 pointed nose -> 1 rounded tail
      const hw = q < 0.52
        ? 14.5 * Math.pow(q / 0.52, 0.72)
        : 14.5 * (1 - 0.58 * Math.pow((q - 0.52) / 0.48, 1.4));
      for (let lx = -hw; lx <= hw; lx += 0.55) {
        const px = cx + lx * ca - ly * sa;
        const py = cy + lx * sa + ly * ca;
        const u = hw > 0.5 ? lx / hw : 0;

        // Thick extruded dark-blue bottom rail
        put(px + ex, py + ey, -1, "Q");
        put(px + ex * 0.5, py + ey * 0.5, 0, u > 0 ? "Q" : "Z");

        // Top glossy sky-blue deck with central crisp white stringer stripe!
        let c = "X";
        if (Math.abs(lx) < 1.5) c = Math.abs(lx) < 0.85 ? "W" : "C";
        else if (u < -0.78) c = "z";
        else if (u < -0.25) c = (q < 0.45 ? "n" : "X");
        else if (u > 0.75) c = "Q";
        else if (u > 0.35) c = "Z";

        // Moving wet gloss glint flowing down left curved rail
        if (u < -0.35 && u > -0.82 && Math.abs(ly - sheenY) < 4.5) {
          c = Math.abs(ly - sheenY) < 2.2 ? "W" : "n";
        }
        put(px, py, 3 + (1 - u * u) * 1.5, c);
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
return surfboard_iso;
},
function(){
const boxingglove_iso = (() => {
  // ボクシンググローブ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#2a1429", B: "#575677", S: "#818db3", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", M: "#781935", E: "#bb1531", R: "#fa3a48", P: "#ff827e"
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

  function ellipsoid(cx, cy, cz, rx, ry, rz, ramp, specOn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const lit = -0.45 * nx - 0.56 * ny + 0.68 * nz;
        let c = ramp[2];
        if (specOn && Math.hypot(nx + 0.34, ny + 0.36) < 0.24) c = "W";
        else if (specOn && Math.hypot(nx + 0.32, ny + 0.34) < 0.38) c = ramp[3];
        else if (lit > 0.66) c = ramp[3];
        else if (lit > 0.22) c = ramp[2];
        else if (lit > -0.22) c = ramp[1];
        else c = ramp[0];
        put(cx + dx, cy + dy, cz + nz * rz, c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 36;
    const pull = pulse(t, 2, 8, 9, 13);
    const punch = pulse(t, 9, 13, 15, 26);
    const sx = 1 - 0.08 * punch + 0.04 * pull;
    const sy = 1 + 0.07 * punch - 0.03 * pull;
    const ox = 41 + punch * 6.5 - pull * 4.5;
    const oy = 42 - punch * 3.0 + pull * 2.0;

    // 1. White padded wrist cuff strap extending lower-left in isometric angle!
    const cuffX = ox - 15.5, cuffY = oy + 12.5;
    const ang = -0.58;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    for (let s = -11; s <= 11; s += 0.65) {
      for (let d = -10.5; d <= 10.5; d += 0.65) {
        const px = cuffX + ux * s * 0.6 + nx * d;
        const py = cuffY + uy * s * 0.6 + ny * d;
        const isTrim = Math.abs(s) > 7.5;
        let c;
        if (isTrim) c = d < -3 ? "R" : d > 4 ? "M" : "E";
        else c = d < -4 ? "W" : d < 1 ? "C" : d < 6 ? "A" : "S";
        const z = (11 - Math.abs(d)) * 0.4 + s * 0.1;
        put(px, py, z - 2, c);
      }
    }

    // 2. Plump shiny red leather fist dome with slight leather squash on punch!
    ellipsoid(ox + 3, oy - 6, 4, 21.5 * sx, 19.5 * sy, 16, ["M", "E", "R", "P"], true);
    // Subtle padded knuckle roll ridge across right-front
    ellipsoid(ox + 10 * sx, oy - 9 * sy, 8, 13.5 * sx, 11.5 * sy, 11, ["M", "E", "R", "P"], true);

    // 3. Cute tucked red leather thumb curving on front-right!
    ellipsoid(ox + 11.5 * sx, oy + 6.5 * sy, 11, 9.2 * sx, 7.2 * sy, 8, ["M", "E", "R", "P"], false);
    // Thumb crease shadow groove separating thumb from palm
    for (let a = 0.8; a <= 2.35; a += 0.1) {
      const gx = ox + 11.5 * sx + Math.cos(a) * 9.5;
      const gy = oy + 6.5 * sy - Math.sin(a) * 6.8;
      put(gx, gy, 18, "M");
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
return boxingglove_iso;
},
function(){
const hurdle_iso = (() => {
  // ハードル　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff"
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

  // 2:1 iso: u along crossbar (-left to +right), v toward back-right, z up
  const cx = 36, cy = 53;
  function proj(u, v, z) {
    return [cx + u * 0.90 + v * 0.72, cy + u * 0.28 - v * 0.42 - z, u * 0.25 - v * 0.9 + z * 0.05];
  }

  function tube(u0, v0, z0, u1, v1, z1, r, cHi, cMid, cLo) {
    const len = Math.max(1, Math.hypot(u1 - u0, v1 - v0, z1 - z0));
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * q, v0 + (v1 - v0) * q, z0 + (z1 - z0) * q);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const c = dx + dy < -r * 0.3 ? cHi : dx + dy > r * 0.5 ? cLo : cMid;
          put(sx + dx, sy + dy, sz + (r - d) * 0.2, c);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 42;
    const lean = pulse(t, 4, 14, 17, 29) - 0.25 * pulse(t, 29, 32, 33, 39);
    const tipV = lean * 9.0;
    const tipZ = 33.5 - lean * 2.5;

    // 1. Two weighted L-frame feet extending backward (+v) along track
    for (const su of [-21, 21]) {
      // Back foot bar + silver end cap
      tube(su, 0, 0, su, 24, 0, 2.7, "d", "c", "a");
      tube(su, 21, 0, su, 26, 0, 3.0, "W", "A", "B");
      // Vertical upright post pivoting slightly backward when hit!
      tube(su, 0, 0, su, tipV, tipZ, 2.7, "d", "c", "b");
      // Metallic reinforcing collar halfway up
      tube(su, tipV * 0.35, tipZ * 0.35, su, tipV * 0.45, tipZ * 0.45, 3.1, "C", "A", "B");
    }

    // 2. Chunky red & white striped crossbar spanning across the two uprights
    const thickV = 3.2;
    const barH = 10.5;
    for (let u = -25.5; u <= 25.5; u += 0.65) {
      // 7 crisp diagonal-free vertical stripes (white / red alternating!)
      const stripe = Math.floor((u + 25.5) / 7.3) % 2;
      for (let zOff = -barH * 0.5; zOff <= barH * 0.5; zOff += 0.65) {
        // Front face
        const [fx, fy, fz] = proj(u, tipV, tipZ + zOff);
        let cf;
        if (stripe === 0) cf = zOff > 2.8 ? "P" : zOff < -3.0 ? "E" : "R";
        else cf = zOff > 2.8 ? "W" : zOff < -3.0 ? "S" : "C";
        put(fx, fy, fz + 0.6, cf);

        // Top beveled rim
        if (zOff > barH * 0.5 - 0.8) {
          for (let v = 0; v <= thickV; v += 0.75) {
            const [tx, ty, tz] = proj(u, tipV + v, tipZ + barH * 0.5);
            put(tx, ty, tz + 0.5, stripe === 0 ? "P" : "W");
          }
        }
        // Right end cap
        if (u > 24.8) {
          for (let v = 0; v <= thickV; v += 0.75) {
            const [rx, ry, rz] = proj(25.5, tipV + v, tipZ + zOff);
            put(rx, ry, rz + 0.4, "E");
          }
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
return hurdle_iso;
},
function(){
const baton_iso = (() => {
  // リレーバトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab"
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
    const t = frame % 36;
    const swing = pulse(t, 1, 12, 14, 28);
    const ang = -0.68 + 0.14 * swing; // pointing lower-left -> upper-right!
    const dir = [Math.cos(ang), Math.sin(ang), 0.34];
    const dl = Math.hypot(dir[0], dir[1], dir[2]);
    const ax = dir.map(v => v / dl);
    const u0 = [ax[1], -ax[0], 0];
    const ul = Math.hypot(u0[0], u0[1], u0[2]);
    const e1 = u0.map(v => v / ul);
    const e2 = [
      ax[1] * e1[2] - ax[2] * e1[1],
      ax[2] * e1[0] - ax[0] * e1[2],
      ax[0] * e1[1] - ax[1] * e1[0]
    ];

    const ox = 41 + swing * 2.5, oy = 42 - swing * 1.0;
    const sheenPos = t >= 4 && t <= 24 ? -22 + ((t - 4) / 20) * 44 : -99;

    // 1. Hollow golden aluminum baton cylinder barrel
    const halfL = 26.5, rad = 9.0;
    for (let s = -halfL; s <= halfL; s += 0.55) {
      // Slightly rolled smooth lip at both ends
      const endLip = Math.abs(s) > halfL - 2.2 ? 0.55 : 0;
      const r = rad + endLip;
      for (let a = 0; a < Math.PI * 2; a += 0.11) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const rx = e1[0] * ca + e2[0] * sa;
        const ry = e1[1] * ca + e2[1] * sa;
        const rz = e1[2] * ca + e2[2] * sa;
        if (rz < -0.2) continue;
        const lit = -0.45 * rx - 0.68 * ry + 0.56 * rz;
        let c = "G";
        if (lit > 0.72) c = "Y";
        else if (lit > 0.44) c = "G";
        else if (lit > 0.10) c = "T";
        else if (lit > -0.25) c = "O";
        else if (lit > -0.58) c = "J";
        else c = "H";
        // Traveling bright white gleam along baton barrel
        if (Math.abs(s - sheenPos) < 3.6 && lit > 0.18) {
          c = Math.abs(s - sheenPos) < 1.8 && lit > 0.4 ? "W" : "I";
        }
        // Subtle specular band running along top side
        if (lit > 0.78 && Math.abs(s) < halfL - 4) c = "W";
        put(ox + ax[0] * s + rx * r, oy + ax[1] * s + ry * r, ax[2] * s + rz * r, c);
      }
    }

    // 2. Dark hollow interior opening at upper-right rim (rolled gold bevel lip!)
    const hx = ox + ax[0] * halfL, hy = oy + ax[1] * halfL, hz = ax[2] * halfL;
    for (let u = -rad; u <= rad; u += 0.55) {
      for (let v = -rad; v <= rad; v += 0.55) {
        const d = Math.hypot(u, v);
        if (d > rad + 0.4) continue;
        let c;
        if (d > rad - 1.9) c = (u + v < 0) ? "W" : "I";
        else if (d > rad - 3.0) c = (u < 0 ? "H" : "O");
        else c = (d < 4.5 ? "j" : "H");
        put(hx + e1[0] * u + e2[0] * v, hy + e1[1] * u + e2[1] * v, hz + e1[2] * u + e2[2] * v + 0.5, c);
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
return baton_iso;
},
function(){
const hockeystick_iso = (() => {
  // アイスホッケーのスティック　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff",
    a: "#15295e", c: "#148cef", d: "#4dcfff"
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
    const t = frame % 44;
    const back = pulse(t, 3, 10, 12, 16);
    const strike = pulse(t, 12, 16, 18, 34);
    const ang = 0.20 * back - 0.14 * strike;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // Pivot at upper-left handle top!
    const px0 = 19 - back * 1.5, py0 = 13;
    function rot(lx, ly) {
      return [px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca];
    }

    function seg3D(lx0, ly0, lx1, ly1, hw, zOff, shadeFn) {
      const len = Math.max(1, Math.hypot(lx1 - lx0, ly1 - ly0));
      const ux = (lx1 - lx0) / len, uy = (ly1 - ly0) / len;
      const nx = -uy, ny = ux;
      for (let s = 0; s <= len; s += 0.6) {
        const q = s / len;
        for (let d = -hw; d <= hw; d += 0.6) {
          const [wx, wy] = rot(lx0 + ux * s + nx * d, ly0 + uy * s + ny * d);
          const cf = shadeFn("front", q, d / hw);
          const cs = shadeFn("side", q, d / hw);
          put(wx + 2.8, wy + 2.2, zOff - 2, cs);
          put(wx + 1.4, wy + 1.1, zOff - 1, cs);
          put(wx, wy, zOff + (hw - Math.abs(d)) * 0.15, cf);
        }
      }
    }

    // 1. Sleek diagonal black & blue composite shaft running upper-left -> heel lower-center
    seg3D(0, 0, 21, 50, 3.0, 4, (f, q, d) => {
      if (f === "side") return q < 0.16 ? "D" : q < 0.72 ? "a" : "D";
      if (q < 0.16) return d < -0.3 ? "S" : "D"; // black grip tape butt end
      if (q < 0.68) {
        // Blue & white sporty graphic bands along shaft
        if (Math.abs(q - 0.34) < 0.04 || Math.abs(q - 0.56) < 0.04) return "W";
        return d < -0.3 ? "d" : d > 0.45 ? "a" : "c";
      }
      return d < -0.3 ? "S" : d > 0.45 ? "D" : "B";
    });

    // 2. Curved white-taped hockey blade sweeping to the RIGHT!
    seg3D(20, 49, 48, 52, 4.4, 4.5, (f, q, d) => {
      if (f === "side") return q > 0.25 ? "S" : "D";
      if (q < 0.22) return d < -0.3 ? "S" : "B";
      // Crisp diagonal white hockey tape wraps!
      const wrap = Math.floor((q * 11 + d * 0.4)) % 2 === 0;
      if (wrap) return d < -0.3 ? "W" : d > 0.55 ? "A" : "C";
      return d < -0.3 ? "C" : d > 0.55 ? "B" : "A";
    });
    // Rounded blade toe cap
    const [tx, ty] = rot(48.5, 52.0);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (Math.hypot(dx, dy) > 4.2) continue;
      put(tx + dx + 2.4, ty + dy + 2.0, 2.5, "S");
      put(tx + dx, ty + dy, 5.2, dx + dy < -1 ? "W" : "A");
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
return hockeystick_iso;
},
function(){
const hockeypuck_iso = (() => {
  // アイスホッケーのパック　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#2c2947", B: "#464768", S: "#737fa3", A: "#abc7ea"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const rx = 28.5, asp = 0.44, ry = rx * asp, thick = 18.0;
  const baseCx = 38.5, cy = 37.5;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 40;
    const glide = pulse(t, 1, 17, 22, 39);
    const cx = baseCx + glide * 5.2;
    const rot = glide * Math.PI * 1.4;

    // 1. Thick black rubber side cylinder with diamond-grid knurled grip pattern rotating smoothly!
    for (let y = Math.floor(cy); y <= Math.ceil(cy + ry + thick + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const topRim = cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const botRim = topRim + thick;
        if (y < topRim || y > botRim) continue;

        const row = y - topRim;
        const ang = Math.atan2(Math.sqrt(Math.max(0, 1 - u * u)), u) + rot;
        const knurlBand = row > 3.5 && row < thick - 3.5;
        let c = "D";
        if (knurlBand) {
          const kU = Math.round(ang * 14);
          const kV = Math.round(row * 0.72);
          const diamond = ((kU + kV) & 1) === 0;
          const sheen = u < -0.25 && u > -0.68;
          c = diamond ? (sheen ? "S" : u < 0.2 ? "B" : "D") : "K";
        } else {
          // Smooth chamfered rubber rim bands top & bottom of side wall
          if (row < 1.8) c = u < 0 ? "A" : "S";
          else if (row > thick - 2.0) c = "K";
          else c = u < -0.35 ? "S" : u < 0.2 ? "B" : "D";
        }
        ink[y * size + x] = c;
      }
    }

    // 2. Flat rubber top face with subtle concentric machined lathe circles + orbiting edge glint
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const r = Math.sqrt(rr);
        const ang = Math.atan2(ny, nx);
        let dAng = Math.abs(ang - (rot - 1.5)) % (Math.PI * 2);
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;

        let c = "B";
        if (r > 0.90) {
          c = dAng < 0.45 ? "A" : (nx + ny < 0 ? "S" : "B");
        } else if (Math.abs(r - 0.70) < 0.045 || Math.abs(r - 0.46) < 0.04 || Math.abs(r - 0.22) < 0.035) {
          c = nx + ny < 0 ? "S" : "D";
        } else if (nx + ny < -0.45) c = "S";
        else if (nx + ny > 0.55) c = "D";
        else c = "B";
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
return hockeypuck_iso;
},
function(){
const curlingstone_iso = (() => {
  // カーリングストーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", D: "#35314e", B: "#5a546a", S: "#8e8ba4",
    A: "#bbbacd", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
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
  function grain(a, b) {
    const n = Math.sin(a * 19.3 + b * 47.7) * 43758.5;
    return n - Math.floor(n);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const slide = pulse(t, 2, 18, 22, 44);
    const cx = 38.5 + slide * 5.0;
    const cy = 53.5;
    const rot = slide * 1.15;

    // 1. Rounded thick gray granite curling stone body (smooth squished barrel!)
    const maxRx = 28.5, height = 27.0, asp = 0.44;
    for (let z = 0; z <= height; z += 0.65) {
      const q = z / height; // 0 bottom running base -> 1 flat top shoulder
      // Classic rounded barrel profile: wide polished band in middle!
      const bulge = Math.sin(Math.PI * (0.14 + q * 0.72));
      const rx = 20.5 + bulge * 8.2;
      const ry = rx * asp;
      const isBand = q > 0.34 && q < 0.60;
      const isTopRed = q > 0.76;

      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = cx + ca * rx;
        const py = cy + sa * ry - z;
        const sz = sa * rx + z * 0.1;
        if (sa < -0.2 && q < 0.75) continue;

        let c = "S";
        if (isTopRed) {
          // Red painted upper shoulder ring
          c = ca < -0.35 ? "P" : ca < 0.35 ? "R" : ca < 0.72 ? "E" : "M";
        } else if (isBand) {
          // Smooth polished glossy strike band!
          const gAng = a - rot;
          c = ca < -0.55 ? "W" : ca < -0.25 ? "C" : ca < 0.25 ? "A" : ca < 0.65 ? "S" : "B";
          if (Math.cos(gAng + 1.2) > 0.85 && q > 0.42 && q < 0.52) c = "W";
        } else {
          // Speckled matte granite stone top/bottom bevel!
          const g = grain(Math.round((a - rot) * 14), Math.round(z * 1.2));
          if (ca < -0.4) c = g > 0.72 ? "C" : g < 0.2 ? "B" : "A";
          else if (ca < 0.35) c = g > 0.78 ? "A" : g < 0.22 ? "D" : "S";
          else c = g > 0.78 ? "S" : g < 0.25 ? "D" : "B";
        }
        put(px, py, sz, c);
      }
    }

    // 2. Flat red circular top plate inside shoulder
    const topRx = 23.0, topRy = topRx * asp, topY = cy - height;
    for (let dy = -Math.ceil(topRy); dy <= Math.ceil(topRy); dy++) {
      for (let dx = -Math.ceil(topRx); dx <= Math.ceil(topRx); dx++) {
        const nx = dx / topRx, ny = dy / topRy;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        let c = "R";
        if (rr > 0.82) c = nx + ny < 0 ? "P" : "E";
        else if (nx + ny < -0.35) c = "P";
        else if (nx + ny > 0.45) c = "E";
        put(cx + dx, topY + dy, 35, c);
      }
    }

    // 3. Cute curved red gooseneck handle rotating smoothly around vertical axis!
    const hAng = rot * 0.85 - 0.12;
    const hDirX = Math.cos(hAng), hDirY = Math.sin(hAng) * asp;
    const pts = [];
    // Vertical neck rising from center
    for (let i = 0; i <= 10; i++) {
      pts.push([cx, topY - i * 1.35, 3.8 - i * 0.08]);
    }
    // Curved horizontal grip extending toward right!
    for (let i = 0; i <= 16; i++) {
      const q = i / 16;
      const dist = q * 19.5;
      const arch = Math.sin(q * Math.PI) * 1.8;
      pts.push([cx + hDirX * dist, topY - 13.5 + hDirY * dist - arch, 3.2 - q * 0.35]);
    }
    for (let i = 0; i < pts.length; i++) {
      const [hx, hy, hr] = pts[i];
      const ri = Math.ceil(hr);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > hr * hr) continue;
        const c = dy < -1.0 ? "P" : dy > 1.4 ? "M" : dx + dy < -1.2 ? "W" : "R";
        put(hx + dx, hy + dy, 40 + i * 0.1 + (hr - Math.hypot(dx, dy)) * 0.2, c);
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
return curlingstone_iso;
},
function(){
const yogamat_iso = (() => {
  // ヨガマット　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#241628", D: "#403048", W: "#fffefa",
    f: "#502260", g: "#732f9d", h: "#ba69ed", i: "#e5a6ff"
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

  // 2:1 isometric axes: u extends toward back-left / front-right?
  // Let flat mat lie extending lower-left (-u), coiled cylinder roll sitting along upper-right (+u)!
  const cx = 42, cy = 50;
  function proj(u, v, z) {
    // u: along mat length (-left/down-left -> +right/up-right), v: mat width (-back -> +front)
    return [cx + u * 0.88 - v * 0.62, cy - u * 0.30 + v * 0.48 - z, v + u * 0.1 + z * 0.05];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 42;
    const open = pulse(t, 2, 16, 21, 40);
    const matStart = -21.0 - open * 6.5;
    const rollU = 11.0 + open * 3.8;
    const rollR = 13.0 - open * 2.0;
    const halfV = 18.5;

    // 1. Flat unrolled purple yoga mat with horizontal grip ribs & darker underside edge
    for (let u = matStart; u <= rollU; u += 0.6) {
      for (let v = -halfV; v <= halfV; v += 0.6) {
        const rib = Math.floor(u * 0.8) % 3 === 0;
        const edge = Math.abs(v) > halfV - 1.4 || u < matStart + 1.4;
        const cTop = edge ? "i" : (rib ? "h" : "i");
        const [sx, sy, sz] = proj(u, v, 3.0);
        put(sx, sy, sz + 0.1, cTop);

        // Front edge thickness (v = +halfV) showing dark underside purple foam!
        if (v > halfV - 0.8 || u < matStart + 0.8) {
          for (let z = 0; z < 3.0; z += 0.6) {
            const [ex, ey, ez] = proj(u, v, z);
            put(ex, ey, ez, z > 1.5 ? "g" : "f");
          }
        }
      }
    }

    // 2. Chunky spiral coiled roll cylinder sitting on the right end!
    const rollCenterZ = rollR;
    for (let v = -halfV; v <= halfV; v += 0.65) {
      const isCap = v > halfV - 0.9;
      if (isCap) {
        // Front circular end face showing crisp spiral purple coils!
        for (let du = -rollR; du <= rollR; du += 0.55) {
          for (let dz = -rollR; dz <= rollR; dz += 0.55) {
            const d = Math.hypot(du, dz);
            if (d > rollR) continue;
            const ang = Math.atan2(dz, du);
            const spiral = (d + (ang / (Math.PI * 2)) * 3.8) % 3.8;
            let c = "g";
            if (d < 2.8) c = "f"; // dark hollow core
            else if (spiral < 1.3) c = "i";
            else if (spiral < 2.4) c = "h";
            else c = "f";
            const [sx, sy, sz] = proj(rollU + du, v, rollCenterZ + dz);
            put(sx, sy, sz + 1.0, c);
          }
        }
      } else {
        // Curved cylindrical outer wrap surface with top-left glossy purple highlight
        for (let a = -Math.PI * 0.15; a <= Math.PI * 1.15; a += 0.08) {
          const du = Math.cos(a) * rollR;
          const dz = Math.sin(a) * rollR;
          const lit = Math.sin(a) * 0.7 - Math.cos(a) * 0.45;
          let c = "h";
          if (lit > 0.72) c = "W";
          else if (lit > 0.42) c = "i";
          else if (lit > -0.1) c = "h";
          else if (lit > -0.45) c = "g";
          else c = "f";
          const [sx, sy, sz] = proj(rollU + du, v, rollCenterZ + dz);
          put(sx, sy, sz + (dz > 0 ? 0.2 : -0.2), c);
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
return yogamat_iso;
},
function(){
const pommelhorse_iso = (() => {
  // あん馬　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa",
    j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff"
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

  const cx = 41, cy = 49;
  function proj(u, v, z) {
    return [cx + u * 0.96 - v * 0.68, cy + u * 0.32 + v * 0.48 - z, v + u * 0.2 + z * 0.04];
  }

  function boxFoot(uCenter) {
    for (let u = uCenter - 6.0; u <= uCenter + 6.0; u += 0.7) {
      for (let v = -10.2; v <= 10.2; v += 0.7) {
        for (let z = -14; z <= -10.0; z += 0.7) {
          const [sx, sy, sz] = proj(u, v, z);
          put(sx, sy, sz, z > -10.7 ? "C" : (v > 9.2 ? "S" : "B"));
        }
      }
    }
    for (let z = -10.5; z <= 6.5; z += 0.7) {
      for (let u = uCenter - 4.0; u <= uCenter + 4.0; u += 0.7) {
        for (let v = -4.2; v <= 4.2; v += 0.7) {
          if (Math.abs(u - uCenter) < 2.5 && Math.abs(v) < 2.5) continue;
          const [sx, sy, sz] = proj(u, v, z);
          put(sx, sy, sz, v < -2 ? "d" : (u < uCenter - 2 ? "d" : u > uCenter + 2 ? "a" : "c"));
        }
      }
    }
  }

  function pommelArch(uPos, dip) {
    const baseZ = 18.0 - dip;
    for (let a = 0; a <= Math.PI; a += 0.08) {
      const v = Math.cos(a) * 7.0;
      const z = baseZ + Math.sin(a) * 12.2;
      const [sx, sy, sz] = proj(uPos, v, z);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4.4) continue;
        put(sx + dx, sy + dy, sz + 2.5, dy < -0.5 ? "W" : dy > 1.0 ? "S" : "C");
      }
    }
    for (const sv of [-7.0, 7.0]) {
      const [sx, sy, sz] = proj(uPos, sv, baseZ);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
        put(sx + dx, sy + dy, sz + 2.8, dy < 0 ? "A" : "D");
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const leftDip = 3.0 * pulse(t, 3, 13, 16, 25);
    const rightDip = 3.0 * pulse(t, 25, 34, 37, 46);

    boxFoot(-16.5);
    boxFoot(16.5);

    const halfU = 29.5, bodyR = 9.2;
    for (let u = -halfU; u <= halfU; u += 0.68) {
      const cap = Math.abs(u) > halfU - 6.0
        ? Math.sqrt(Math.max(0.08, 1 - Math.pow((Math.abs(u) - (halfU - 6.0)) / 6.0, 2)))
        : 1.0;
      const flex = (u < 0 ? leftDip : rightDip) * (1 - Math.abs(u) / halfU) * 0.65;
      const r = bodyR * cap;
      for (let a = 0; a < Math.PI * 2; a += 0.13) {
        const v = Math.cos(a) * r;
        const z = 11.2 + Math.sin(a) * r * 0.85 - flex;
        const lit = Math.sin(a) * 0.72 - Math.cos(a) * 0.40;
        let c = "O";
        if (lit > 0.76) c = "F";
        else if (lit > 0.48) c = "I";
        else if (lit > 0.20) c = "T";
        else if (lit > -0.15) c = "O";
        else if (lit > -0.50) c = "J";
        else c = "H";
        if (Math.sin(a) < -0.75) c = "j";
        if (Math.abs(Math.abs(u) - 20.5) < 0.75 && lit > -0.3) c = "H";
        const [sx, sy, sz] = proj(u, v, z);
        put(sx, sy, sz + (v > 0 ? 0.4 : -0.2), c);
      }
    }

    pommelArch(-8.2, leftDip);
    pommelArch(8.2, rightDip);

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
return pommelhorse_iso;
}
]);
