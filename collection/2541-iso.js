window.pixelBatch("2541-iso",[
function(){
const towershield_iso = (() => {
  // タワーシールド　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "O", "G", "Y"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 41;
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.18), sinP = Math.sin(0.18);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.C;
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.16) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.40) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.56) return idx.Y;
    if (l > 0.18) return idx.G;
    return idx.O;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenPos = (t >= 8 && t <= 32) ? -34 + ((t - 8) / 24) * 68 : (t === 0 ? -4 : -99);

    function plot3(px, py, pz, c) {
      const tx = px * ca - py * sa, ty = px * sa + py * ca;
      const rx = tx * cosY + pz * sinY, rz = -tx * sinY + pz * cosY;
      const ry = ty * cosP - rz * sinP, rz2 = ty * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    // Thick gently curved rectangular tower shield slab (3/4 quarter-view!)
    for (let py = -30; py <= 30; py += 0.75) {
      // Gently round top corners and taper slightly toward sturdy flat base
      const hw = py > 18 ? 22.5 - (py - 18) * 0.45 : py < -25 ? 22.5 - (-25 - py) * 0.9 : 22.5;
      for (let px = -hw; px <= hw; px += 0.75) {
        const bow = Math.cos((px / 24) * Math.PI * 0.48) * 7.0;
        const isEdge = Math.abs(Math.abs(px) - hw) < 2.2 || py < -27.8 || py > 27.8;
        const isGoldCross = Math.abs(px) < 3.4 || Math.abs(py + 2) < 2.8;
        const isSlit = Math.abs(px) < 11.5 && py > -19.5 && py < -15.5;
        const isSlitRim = Math.abs(px) < 13.0 && py > -21.0 && py < -14.0 && !isSlit;
        const dSh = px + py * 0.75 - sheenPos;
        const glint = (dSh >= 0 && dSh < 3.0) ? 2 : (dSh >= 3.0 && dSh < 6.0 ? 1 : 0);

        const nx = (px / 24) * 0.52, nz = 0.85;
        const l = rotL(nx, py / 60 * 0.2, nz);
        let col;
        if (isSlit) col = idx.K;
        else if (isSlitRim) col = idx.D;
        else if (isGoldCross && !isEdge) col = goldShade(l + 0.12);
        else if (isEdge) col = steelShade(l - 0.18, 0);
        else col = steelShade(l, glint);

        // Front face (+bow)
        plot3(px, py, bow + (isGoldCross && !isSlit ? 0.9 : 0), col);
        // Back inner slab rim for thick steel depth
        if (Math.abs(Math.abs(px) - hw) < 1.2 || py < -28.6 || py > 28.6) {
          for (let iz = 1; iz <= 4; iz++) {
            plot3(px, py, bow - iz * 1.15, px < 0 ? idx.S : idx.D);
          }
        }
      }
    }

    // Perimeter metallic rivets along border
    const rivets = [
      [-17, -23], [17, -23], [-17, -6], [17, -6],
      [-17, 12], [17, 12], [-12, 24], [12, 24]
    ];
    for (const [rx, ry] of rivets) {
      const bow = Math.cos((rx / 24) * Math.PI * 0.48) * 7.0;
      plot3(rx, ry, bow + 1.0, idx.W);
      plot3(rx + 0.8, ry, bow + 0.9, idx.C);
      plot3(rx, ry + 0.8, bow + 0.9, idx.D);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return towershield_iso;
},
function(){
const buckler_iso = (() => {
  // バックラー　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "n", "u", "t", "f", "G", "Y"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
    G: "#ffc523", Y: "#ffed76"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 41;
  const cosY = Math.cos(0.46), sinY = Math.sin(0.46);
  const cosP = Math.cos(0.24), sinP = Math.sin(0.24);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function steelShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.40) return idx.B;
    return idx.D;
  }
  function woodShade(l) {
    if (l > 0.46) return idx.f;
    if (l > 0.12) return idx.t;
    if (l > -0.22) return idx.u;
    return idx.n;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function plot3(px, py, pz, c) {
      const tx = px * ca - py * sa, ty = px * sa + py * ca;
      const rx = tx * cosY + pz * sinY, rz = -tx * sinY + pz * cosY;
      const ry = ty * cosP - rz * sinP, rz2 = ty * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    const R = 31.0;
    // 1. Round buckler face with chunky brown wooden outer rim & domed steel dish!
    for (let dy = -R; dy <= R; dy += 0.7) {
      for (let dx = -R; dx <= R; dx += 0.7) {
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const rn = r / R;
        const isWoodRim = rn > 0.74;
        const isRingLine = rn > 0.70 && rn <= 0.75;
        const isBossBase = rn < 0.34;
        // Conical protruding silver boss in center!
        const pz = isBossBase
          ? 7.0 + (1 - rn / 0.34) * 10.5
          : isWoodRim
            ? 2.8 + (1 - rn) * 4.5
            : 3.5 + (1 - rn / 0.74) * 3.5;

        let nx = (dx / (r || 1)) * (isBossBase ? 0.65 : 0.25);
        let ny = (dy / (r || 1)) * (isBossBase ? 0.65 : 0.25);
        let nz = isBossBase ? 0.76 : 0.96;
        const l = rotL(nx, ny, nz);

        let col;
        if (isRingLine) col = idx.D;
        else if (isWoodRim) col = woodShade(l - (rn > 0.92 ? 0.15 : 0));
        else if (isBossBase) col = rn < 0.08 ? idx.W : steelShade(l + 0.08);
        else col = steelShade(l);
        plot3(dx, dy, pz, col);
      }
    }
    // Thick wooden outer edge wall (gives genuine chunky 3D slab depth!)
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      const ca0 = Math.cos(a), sa0 = Math.sin(a);
      for (let iz = 0; iz <= 6; iz++) {
        const pz = 2.8 - iz * 1.1;
        plot3(ca0 * R, sa0 * R, pz, woodShade(rotL(ca0, sa0, 0) - 0.12));
      }
    }
    // 6 brass studs spaced around wooden rim
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const sx = Math.cos(a) * 26.8, sy = Math.sin(a) * 26.8;
      plot3(sx, sy, 4.6, idx.Y);
      plot3(sx + 0.8, sy + 0.8, 4.5, idx.G);
    }

    // Orbiting highlight around wooden/steel rim + center boss gleam
    const ga = t * 2 * Math.PI / 44;
    const gpx = Math.cos(ga) * 26.5, gpy = Math.sin(ga) * 26.5;
    const grx = gpx * cosY + 5 * sinY, grz = -gpx * sinY + 5 * cosY;
    const gry = gpy * cosP - grz * sinP;
    shine(Math.round(cx + grx), Math.round(cy + gry), (t % 11 < 4) ? 2 : 1, idx.W);
    if (t >= 14 && t <= 26) {
      shine(Math.round(cx + 17.5 * sinY), Math.round(cy - 17.5 * cosY * sinP), 2, idx.W);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return buckler_iso;
},
function(){
const kiteshield_iso = (() => {
  // カイトシールド　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "a", "b", "c", "A", "C", "W", "H", "J", "O", "T", "G", "Y", "F"];
  const colors = {
    K: "#201729", a: "#233b7a", b: "#2c62bd", c: "#4498eb",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 40;
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.18), sinP = Math.sin(0.18);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.14) return idx.T;
    if (l > -0.38) return idx.O;
    return idx.J;
  }

  // Stylized raised heraldic golden lion silhouette (normalized inside x:-12..12, y:-16..10)
  function isLion(x, y) {
    // Head + mane
    if (Math.hypot(x + 2, y + 10) < 5.2) return true;
    // Snout & crown
    if (x >= -8 && x <= -3 && y >= -12 && y <= -8) return true;
    if (x >= -3 && x <= 1 && y >= -16 && y <= -13) return true;
    // Chest & torso curving down-right
    if (Math.hypot((x - 1) * 1.15, (y + 1) * 0.72) < 6.2) return true;
    // Raised front paws
    if (x >= -10 && x <= -1 && y >= -6 && y <= -2) return true;
    if (x >= -8 && x <= -2 && y >= 0 && y <= 3.5) return true;
    // Hind legs
    if (x >= -1 && x <= 7 && y >= 4 && y <= 10.5 && (x < 2 || x > 3.8)) return true;
    // Upward sweeping curled tail
    if (x >= 5 && x <= 10.5 && y >= -9 && y <= 4 && Math.hypot(x - 6, y + 2) > 2.2) return true;
    return false;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin(t * Math.PI / 24) * 1.3);
    const sheenPos = (t >= 6 && t <= 34) ? -34 + ((t - 6) / 28) * 68 : (t === 0 ? -4 : -99);

    function plot3(px, py, pz, c) {
      const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
      const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + bob + ry), rz2, c);
    }

    // Classic pointed heater/kite shield geometry (y = -30..33)
    for (let py = -30; py <= 33; py += 0.75) {
      const hw = py < -6
        ? 25.0 - Math.max(0, (-py - 22) * 0.35)
        : 25.0 * Math.max(0, 1 - Math.pow((py + 6) / 39, 1.48));
      if (hw < 0.8) continue;
      for (let px = -hw; px <= hw; px += 0.75) {
        const bow = Math.cos((px / 27) * Math.PI * 0.48) * 8.0;
        const onRim = Math.abs(Math.abs(px) - hw) < 2.6 || py < -27.4;
        const lion = !onRim && isLion(px, py);
        const lionEdge = !onRim && !lion && (isLion(px - 1.1, py) || isLion(px + 1.1, py) || isLion(px, py - 1.1) || isLion(px, py + 1.1));
        // Quartered blue & white heraldic field!
        const quad = (px < 0) === (py < -2);
        const l = rotL((px / 26) * 0.55, (py / 36) * 0.25, 0.82);
        const dSh = px + py * 0.85 - sheenPos;
        const glint = (dSh >= 0 && dSh < 2.8) ? 2 : (dSh >= 2.8 && dSh < 5.6 ? 1 : 0);

        let col;
        if (onRim) col = goldShade(l + (glint ? 0.22 : 0));
        else if (lion) col = goldShade(l + (glint ? 0.25 : 0.08));
        else if (lionEdge) col = idx.H;
        else if (quad) col = glint === 2 ? idx.W : glint === 1 ? idx.c : l > 0.28 ? idx.c : l > -0.15 ? idx.b : idx.a;
        else col = glint ? idx.W : l > 0.5 ? idx.W : l > 0.15 ? idx.C : idx.A;

        plot3(px, py, bow + (lion ? 1.4 : onRim ? 0.9 : 0), col);
        if (Math.abs(Math.abs(px) - hw) < 1.3 || py < -28.4) {
          for (let iz = 1; iz <= 4; iz++) {
            plot3(px, py, bow - iz * 1.15, px < 0 ? idx.G : idx.H);
          }
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kiteshield_iso;
},
function(){
const knighthelm_iso = (() => {
  // 騎士兜　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "M", "E", "R", "P", "r", "J", "O", "T", "G", "Y", "F"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d", r: "#ffd0c4",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 42, cy = 47;
  // Quarter-view helmet turned rightward-front showing sleek visor & crest!
  const cosY = Math.cos(-0.48), sinY = Math.sin(-0.48);
  const cosP = Math.cos(0.24), sinP = Math.sin(0.24);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.C;
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.40) return idx.B;
    return idx.D;
  }
  function redShade(l) {
    if (l > 0.72) return idx.P;
    if (l > 0.34) return idx.R;
    if (l > -0.10) return idx.E;
    return idx.M;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 40) + 40) % 40;
    const wave = Math.sin(t * 2 * Math.PI / 40);
    const sheenPos = (t >= 8 && t <= 28) ? -22 + ((t - 8) / 20) * 44 : -99;

    // 1. Flowing crimson horsehair crest plume arching backward from crown!
    for (let i = 0; i <= 54; i++) {
      const s = i / 54;
      const pz = -2 + s * 2.0; // wait: local +x is forward (right), -x is back!
      const bx = 2 - s * 32.0;
      const by = -26.0 - Math.sin(s * Math.PI * 0.72) * 12.0 + s * s * 24.0 + wave * s * 3.0;
      const r = 6.2 * Math.sin(Math.pow(s, 0.55) * Math.PI * 0.88) + 1.2;
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(0, c0, s0);
        const streak = Math.sin(s * 10 + a * 3) > 0.65 ? 0.22 : 0;
        plot3(bx, by + c0 * r, s0 * (r * 0.62), redShade(l + streak));
      }
    }
    // Gold crest holder mount on crown
    for (let dx = -4; dx <= 4; dx += 0.9) {
      for (let dy = -23; dy <= -19; dy += 0.9) {
        for (let dz = -3.4; dz <= 3.4; dz += 0.9) {
          plot3(dx, dy, dz, dy < -21.5 ? idx.Y : idx.G);
        }
      }
    }

    // 2. Rounded steel skull dome (+x = front facing visor, -x = back)
    const R = 19.5;
    for (let lat = -Math.PI * 0.5; lat <= Math.PI * 0.24; lat += 0.045) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const y = sl * R;
      for (let lon = 0; lon < Math.PI * 2; lon += 0.045) {
        const x = cl * Math.cos(lon) * R;
        const z = cl * Math.sin(lon) * R * 0.92;
        const l = rotL(cl * Math.cos(lon), sl, cl * Math.sin(lon));
        const dSh = x + y * 0.7 - sheenPos;
        const glint = (dSh >= 0 && dSh < 2.8) ? 2 : (dSh >= 2.8 && dSh < 5.6 ? 1 : 0);
        plot3(x, y, z, steelShade(l, glint));
      }
    }

    // 3. Hinged pointed steel visor face-guard with narrow dark eye slit & breather slots!
    for (let py = -4; py <= 16; py += 0.8) {
      const prog = (py + 4) / 20;
      for (let lon = -1.25; lon <= 1.25; lon += 0.045) {
        // Pointed beak jutting forward (+x) right across nose level (py ~ 4)
        const beak = (1 - Math.abs(lon) / 1.25) * (1 - Math.abs(prog - 0.36) * 1.4);
        const rad = 19.8 + Math.max(0, beak) * 7.5;
        const px = Math.cos(lon) * rad;
        const pz = Math.sin(lon) * 18.2;
        const isEyeSlit = py > -1.0 && py < 1.8 && Math.abs(lon) < 0.95;
        const isBreath = py > 5.0 && py < 12.0 && Math.abs(lon) > 0.16 && Math.abs(lon) < 0.9 && (Math.round(lon * 8) % 2 === 0);
        const l = rotL(Math.cos(lon) * 0.9, (prog - 0.36) * 0.45, Math.sin(lon) * 0.8);
        const dSh = px + py * 0.7 - sheenPos;
        const glint = (dSh >= 0 && dSh < 2.8) ? 2 : (dSh >= 2.8 && dSh < 5.6 ? 1 : 0);
        let col;
        if (isEyeSlit || isBreath) col = idx.K;
        else col = steelShade(l + (beak > 0.4 ? 0.1 : 0), glint);
        plot3(px, py, pz, col);
      }
    }
    // Gold hinge pivot studs on cheek sides
    for (const s of [-1, 1]) {
      plot3(0, -1, s * 19.5, idx.Y);
      plot3(1, 0, s * 19.5, idx.G);
    }

    // 4. Flared steel gorget neck collar rim + dark hollow interior cavity!
    for (let lon = 0; lon < Math.PI * 2; lon += 0.04) {
      const ca0 = Math.cos(lon), sa0 = Math.sin(lon);
      for (let py = 12; py <= 20; py += 0.9) {
        const rad = 17.5 + (py - 12) * 0.75;
        const isRim = py > 18.2;
        plot3(ca0 * rad, py, sa0 * rad * 0.9, isRim ? idx.D : steelShade(rotL(ca0, 0.25, sa0), 0));
      }
    }
    for (let rx = -15; rx <= 15; rx += 1.4) {
      for (let rz = -14; rz <= 14; rz += 1.4) {
        if (rx * rx + rz * rz <= 210) plot3(rx, 17, rz, idx.K);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return knighthelm_iso;
},
function(){
const wizardhat_iso = (() => {
  // 魔法帽　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "z", "a", "b", "c", "O", "G", "Y", "F", "W"];
  const colors = {
    K: "#201729", z: "#182147", a: "#233b7a", b: "#2c62bd", c: "#4498eb",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 40, cy = 50;
  const cosY = Math.cos(0.32), sinY = Math.sin(0.32);
  const cosP = Math.cos(0.42), sinP = Math.sin(0.42);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function navyShade(l) {
    if (l > 0.56) return idx.c;
    if (l > 0.16) return idx.b;
    if (l > -0.22) return idx.a;
    return idx.z;
  }
  function goldShade(l) {
    if (l > 0.62) return idx.F;
    if (l > 0.30) return idx.Y;
    if (l > -0.05) return idx.G;
    return idx.O;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const sp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);

    // 1. Wide wavy circular brim in true 3D isometric perspective
    for (let r = 13.5; r <= 33.5; r += 0.7) {
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const ripple = Math.sin(a * 2 + 0.8) * 1.8 * ((r - 13.5) / 20.0);
        const y = 6.0 + ripple + ((r - 16) * 0.14);
        const l = rotL(ca0 * 0.25, -0.92, sa0 * 0.25);
        plot3(ca0 * r, y, sa0 * r, navyShade(l - (r > 30 ? 0.16 : 0)));
        if (r > 31.8) plot3(ca0 * r, y + 1.4, sa0 * r, idx.z);
      }
    }

    // 2. Smooth dark cavity strictly inside bottom opening (below brim plane)
    for (let r = 0; r <= 13.2; r += 1.1) {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        plot3(Math.cos(a) * r, 7.2, Math.sin(a) * r, idx.z);
      }
    }

    // 3. Tall pointed bent wizard cone swaying gently at the drooping tip
    for (let i = 0; i <= 122; i++) {
      const s = i / 122; // 0 = brim base, 1 = bent drooping tip
      const r = 17.5 * Math.pow(1 - s, 1.05) + 0.4;
      const bendX = s > 0.35 ? Math.pow((s - 0.35) / 0.65, 1.55) * 19.0 + wave * (s - 0.35) * 4.5 : 0;
      const bendY = s < 0.72 ? 5.2 - s * 55.2 : -34.5 + Math.pow((s - 0.72) / 0.28, 1.5) * 11.5;
      const isBand = s > 0.01 && s < 0.16;
      const ringN = Math.max(10, Math.ceil(r * 7.2));
      for (let j = 0; j < ringN; j++) {
        const a = (j / ringN) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(c0 * 0.85, -0.35, s0 * 0.85);
        // Front brass buckle on golden band
        const isBuckle = isBand && s > 0.03 && s < 0.13 && Math.abs(c0 - 0.1) < 0.22 && s0 > 0.8;
        let col;
        if (isBuckle) col = Math.abs(c0 - 0.1) < 0.11 && s > 0.05 && s < 0.11 ? idx.a : idx.F;
        else if (isBand) col = goldShade(l + 0.08);
        else col = navyShade(l);
        plot3(bendX + c0 * r, bendY, s0 * r, col);
      }
    }

    // Little golden star emblem printed on cone front + twinkling animation!
    const starPositions = [[-5, -14, 12.2], [5, -24, 7.6], [-2, -31, 4.5]];
    for (let i = 0; i < starPositions.length; i++) {
      const [sx, sy, sz] = starPositions[i];
      const sw = i === 1 ? wave * 1.4 : i === 2 ? wave * 2.4 : 0;
      plot3(sx + sw, sy, sz, i === 0 && sp > 0.65 ? idx.W : idx.Y);
      plot3(sx + sw + 1, sy, sz, idx.G);
      plot3(sx + sw - 1, sy, sz, idx.G);
      plot3(sx + sw, sy - 1, sz, idx.F);
      plot3(sx + sw, sy + 1, sz, idx.G);
    }
    if (sp > 0.45) {
      const rx = -5 * cosY + 13 * sinY, rz = 5 * sinY + 13 * cosY;
      const ry = -14 * cosP - rz * sinP;
      shine(Math.round(cx + rx), Math.round(cy + ry), sp > 0.8 ? 2 : 1, sp > 0.7 ? idx.W : idx.F);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wizardhat_iso;
},
function(){
const vikinghelm_iso = (() => {
  // 角付き兜　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "g", "m", "s", "O", "G"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    g: "#413e52", m: "#5f5d74", s: "#86869e", O: "#d97a12", G: "#ffc523"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 44;
  const cosY = Math.cos(0.36), sinY = Math.sin(0.36);
  const cosP = Math.cos(0.24), sinP = Math.sin(0.24);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.C;
    if (l > 0.86) return idx.W;
    if (l > 0.68) return idx.C;
    if (l > 0.42) return idx.A;
    if (l > 0.12) return idx.S;
    if (l > -0.18) return idx.B;
    return idx.D;
  }
  function ironShade(l) {
    if (l > 0.48) return idx.s;
    if (l > 0.14) return idx.m;
    return idx.g;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenPos = (t >= 10 && t <= 28) ? -34 + ((t - 10) / 18) * 68 : -99;

    function plot3(px, py, pz, c) {
      const tx = px * ca - py * sa, ty = px * sa + py * ca;
      const rx = tx * cosY + pz * sinY, rz = -tx * sinY + pz * cosY;
      const ry = ty * cosP - rz * sinP, rz2 = ty * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    // 1. Dark hollow interior shadow under helmet rim
    for (let dx = -17; dx <= 17; dx += 1.4) {
      for (let dz = -15; dz <= 15; dz += 1.4) {
        if (dx * dx + dz * dz <= 280) plot3(dx, 9.5, dz, idx.K);
      }
    }

    // 2. Rounded iron spangenhelm dome with reinforced vertical crossbands & studded brow rim!
    const R = 19.5;
    for (let lat = -Math.PI * 0.5; lat <= 0.44; lat += 0.04) {
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const y = sl * R + 1.0;
      const isRim = lat > 0.16;
      for (let lon = 0; lon < Math.PI * 2; lon += 0.04) {
        const ca0 = Math.cos(lon), sa0 = Math.sin(lon);
        const x = cl * ca0 * R, z = cl * sa0 * R * 0.94;
        const isBand = Math.abs(ca0) < 0.16 || Math.abs(sa0) < 0.16;
        const l = rotL(cl * ca0, sl, cl * sa0);
        const dSh = x + y * 0.55 - sheenPos;
        const glint = (dSh >= 0 && dSh < 2.8) ? 2 : (dSh >= 2.8 && dSh < 5.6 ? 1 : 0);
        const rad = isRim || isBand ? 1.04 : 1.0;
        plot3(x * rad, y, z * rad, isRim ? ironShade(l) : isBand ? steelShade(l + 0.14, glint) : steelShade(l - 0.08, glint));
      }
    }
    // Rivet studs along brow rim
    for (let lon = 0; lon < Math.PI * 2; lon += Math.PI / 5) {
      plot3(Math.cos(lon) * 20.4, 6.2, Math.sin(lon) * 19.2, idx.W);
    }

    // 3. Projecting iron nasal nose-guard strip dropping cleanly down front (+z)!
    for (let py = 6.5; py <= 22.5; py += 0.8) {
      for (let px = -3.2; px <= 3.2; px += 0.8) {
        const z = 19.2 + (1 - Math.abs(px) / 3.2) * 1.4;
        plot3(px, py, z, px < -1.2 ? idx.C : px > 1.2 ? idx.B : idx.A);
        plot3(px, py, z - 1.4, idx.D);
      }
    }

    // 4. Two sweeping curved ivory-white 3D Viking horns curving outward & upward!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 58; i++) {
        const s = i / 58;
        const hx = side * (17.5 + Math.sin(s * Math.PI * 0.65) * 18.0 - s * s * 4.5);
        const hy = -2.0 - Math.pow(s, 1.35) * 26.5;
        const hz = 1.0 + s * 4.0;
        const isBase = s < 0.16;
        const r = Math.max(0.6, (isBase ? 5.6 : 4.8) * (1 - s * 0.84));
        const ringN = Math.max(8, Math.ceil(r * 6));
        for (let j = 0; j < ringN; j++) {
          const a = (j / ringN) * Math.PI * 2;
          const c0 = Math.cos(a), s0 = Math.sin(a);
          const l = rotL(c0 * 0.6 + side * 0.25, -0.35, s0 * 0.85);
          let col;
          if (isBase) col = l > 0.2 ? idx.G : idx.O;
          else col = l > 0.35 ? idx.W : l > 0.02 ? idx.C : l > -0.25 ? idx.A : idx.S;
          plot3(hx + c0 * r * 0.85, hy + c0 * r * 0.35, hz + s0 * r, col);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vikinghelm_iso;
},
function(){
const hoodedcloak_iso = (() => {
  // 旅人のフードマント　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "V", "N", "U", "L", "H", "O", "T", "F"];
  const colors = {
    K: "#201729", V: "#0e3c30", N: "#1a683f", U: "#28a653", L: "#7fe677",
    H: "#883b20", O: "#d97a12", T: "#f79f2a", F: "#fffbd0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 42;
  const cosY = Math.cos(0.36), sinY = Math.sin(0.36);
  const cosP = Math.cos(0.24), sinP = Math.sin(0.24);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function greenShade(l) {
    if (l > 0.50) return idx.L;
    if (l > 0.14) return idx.U;
    if (l > -0.22) return idx.N;
    return idx.V;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);

    // 1. Billowing layered forest-green draped cloak skirt/cape with deep pleats!
    for (let i = 0; i <= 88; i++) {
      const s = i / 88; // 0 = shoulders, 1 = flared hem
      const y = -8 + s * 40;
      const sway = s * s * 5.2 * wave;
      const rX = 14.5 + s * 14.5;
      const rZ = 10.5 + s * 7.0;
      for (let j = 0; j < 120; j++) {
        const a = (j / 120) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const fold = Math.sin(a * 5.0 + s * 0.8) * (1.7 * s);
        if (sa0 > 0.84 && Math.abs(ca0) < 0.20 && s > 0.14) continue;
        const x = ca0 * (rX + fold) + sway;
        const z = sa0 * (rZ + fold * 0.6);
        const l = rotL(ca0 * 0.9 + Math.cos(a * 5) * 0.20, s < 0.15 ? -0.55 : 0.05, sa0 * 0.9);
        const col = greenShade(l - (sa0 < -0.2 ? 0.2 : 0));
        plot3(x, y, z, col);
      }
    }
    // Dark shadow strictly tucked underneath hem back wall (never pokes through front cloth!)
    for (let a = Math.PI; a < Math.PI * 2; a += 0.08) {
      for (let r = 0; r <= 18; r += 1.4) {
        plot3(Math.cos(a) * r + 5.2 * wave, 31.5, Math.sin(a) * r * 0.45 - 2.0, idx.V);
      }
    }

    // 2. Sculpted deep traveler's hood framing dark hollow shadow opening!
    for (let i = 0; i <= 46; i++) {
      const s = i / 46; // 0 = base collar, 1 = pointed trailing hood tip
      const hy = -6 - s * 25.0;
      const hx = -s * s * 6.5 + wave * s * 1.4;
      const rX = 12.2 * Math.sin((1 - s * 0.72) * Math.PI * 0.62) + 1.0;
      const rZ = 12.6 * Math.sin((1 - s * 0.72) * Math.PI * 0.62) + 1.0;
      for (let j = 0; j < 56; j++) {
        const a = (j / 56) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        // Hollow face opening facing front-right (+z)
        if (sa0 > 0.52 && s > 0.06 && s < 0.78) continue;
        const l = rotL(ca0 * 0.85, -0.32 - s * 0.2, sa0 * 0.85);
        plot3(hx + ca0 * rX, hy, sa0 * rZ, greenShade(l));
      }
    }
    // Pitch dark shadow inside empty hood opening
    for (let py = -25; py <= -7; py += 1.1) {
      for (let px = -7.5; px <= 7.5; px += 1.1) {
        if ((px / 7.5) ** 2 + ((py + 16) / 9) ** 2 <= 1) plot3(px, py, 3.0, idx.K);
      }
    }

    // 3. Round gleaming copper/bronze cloak clasp at throat!
    for (let dy = -3.8; dy <= 3.8; dy += 0.75) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.75) {
        const d = Math.hypot(dx, dy);
        if (d > 3.8) continue;
        const col = d < 1.8 && dx + dy < 0 ? idx.F : dx + dy < -0.5 ? idx.T : dx + dy < 1.8 ? idx.O : idx.H;
        plot3(dx, -6.5 + dy, 12.8 - d * 0.25, col);
      }
    }
    if (t >= 10 && t <= 26) {
      const rx = 12.8 * sinY, rz = 12.8 * cosY;
      shine(Math.round(cx + rx), Math.round(cy - 6.5 * cosP - rz * sinP), Math.max(0, 2 - Math.abs(t - 18)), idx.F);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hoodedcloak_iso;
},
function(){
const platearmor_iso = (() => {
  // プレートアーマー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "O", "G", "Y", "F"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 42;
  const cosY = Math.cos(0.40), sinY = Math.sin(0.40);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.C;
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.40) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.62) return idx.F;
    if (l > 0.30) return idx.Y;
    if (l > -0.05) return idx.G;
    return idx.O;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const breathe = Math.round(Math.sin(t * Math.PI / 24) * 1.1);
    const sheenPos = (t >= 8 && t <= 32) ? -28 + ((t - 8) / 24) * 56 : -99;

    // 1. Hollow neck collar interior cavity
    for (let y = -25; y <= -16; y += 0.9) {
      for (let x = -8.5; x <= 8.5; x += 0.9) {
        if ((x / 8.5) ** 2 + ((y + 21) / 5) ** 2 <= 1) plot3(x, y + breathe, -4.5, idx.K);
      }
    }

    // 2. Sculpted white-silver breastplate cuirass with gold center ridge & waist belt
    for (let i = 0; i <= 68; i++) {
      const s = i / 68;
      const y = -22 + s * 34 + breathe;
      const rX = 16.5 - Math.pow(s, 0.9) * 3.8 + Math.sin(s * Math.PI) * 2.8;
      const rZ = 10.2 - s * 1.5 + Math.sin(s * Math.PI) * 2.8;
      const isCollar = s < 0.13;
      const isBelt = s > 0.86;
      for (let j = 0; j < 104; j++) {
        const a = (j / 104) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const isCenterTrim = sa0 > 0.86 && Math.abs(ca0) < 0.12;
        const x = ca0 * rX, z = sa0 * rZ;
        const dSh = x + y * 0.7 - sheenPos;
        const glint = (dSh >= 0 && dSh < 2.8) ? 2 : (dSh >= 2.8 && dSh < 5.6 ? 1 : 0);
        const l = rotL(ca0 * 0.9, s < 0.3 ? -0.4 : 0.15, sa0 * 0.95);
        let col;
        if (isCollar || isBelt || isCenterTrim) col = goldShade(l + 0.12);
        else col = steelShade(l, glint);
        plot3(x, y, z, col);
      }
    }
    // Gold center waist buckle diamond
    for (let dy = -3; dy <= 3; dy += 0.75) {
      for (let dx = -3; dx <= 3; dx += 0.75) {
        if (Math.abs(dx) + Math.abs(dy) <= 3.6) plot3(dx, 9 + breathe + dy, 10.8, Math.abs(dx) + Math.abs(dy) < 1.5 ? idx.F : idx.G);
      }
    }

    // 3. Solid dense layered knight pauldrons (shoulders) with gold trim
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 46; i++) {
        const phi = (i / 46) * Math.PI * 0.78;
        const r = 10.8;
        const py = -18 + breathe + (1 - Math.cos(phi)) * 14.2;
        const isTrim = i >= 41 || i <= 4;
        const isSeam = i === 18 || i === 30;
        for (let j = 0; j < 78; j++) {
          const a = (j / 78) * Math.PI * 2;
          const ca0 = Math.cos(a), sa0 = Math.sin(a);
          const x = side * 19.5 + ca0 * Math.sin(phi) * r * 1.15;
          const z = sa0 * Math.sin(phi) * r * 0.92;
          const l = rotL(ca0 * 0.7 + side * 0.25, -Math.cos(phi) * 0.8, sa0 * 0.7);
          const col = isSeam ? idx.B : isTrim ? goldShade(l + 0.1) : steelShade(l, 0);
          plot3(x, py, z, col);
        }
      }
    }

    // 4. Three segmented armored skirt tassets hanging grounded beneath waist
    const tassets = [[-13.5, 6.2, 0.4], [0, 5.4, 9.0], [13.5, 6.2, 0.4]];
    for (const [tx, tw, tz] of tassets) {
      for (let y = 11; y <= 31; y += 0.75) {
        const isGold = y > 27.5;
        const isSeam = (y > 16.5 && y < 18.0) || (y > 22.0 && y < 23.5);
        for (let dx = -tw; dx <= tw; dx += 0.7) {
          const zCurve = tz + (1 - Math.abs(dx) / tw) * (tz > 4 ? 2.2 : 0.8);
          const l = rotL(tx / 24 + dx / 20, 0.1, 0.85);
          plot3(tx + dx, y, zCurve, isSeam ? idx.B : isGold ? goldShade(l) : steelShade(l, 0));
          plot3(tx + dx, y, zCurve - 2.2, idx.B);
        }
      }
    }
    // Dark waist shadow strictly tucked behind tassets
    for (let dx = -11; dx <= 11; dx += 1.2) {
      for (let dz = -7; dz <= 2; dz += 1.2) {
        if (dx * dx + dz * dz <= 120) plot3(dx, 26, dz, idx.D);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return platearmor_iso;
},
function(){
const magerobe_iso = (() => {
  // 魔法使いのローブ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "z", "a", "b", "O", "G", "Y", "F", "M", "E", "R", "P"];
  const colors = {
    K: "#201729", z: "#182147", a: "#233b7a", b: "#2c62bd",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 42;
  const cosY = Math.cos(0.36), sinY = Math.sin(0.36);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function navyShade(l) {
    if (l > 0.25) return idx.b;
    if (l > -0.18) return idx.a;
    return idx.z;
  }
  function goldShade(l) {
    if (l > 0.62) return idx.F;
    if (l > 0.30) return idx.Y;
    if (l > -0.05) return idx.G;
    return idx.O;
  }
  function redShade(l) {
    if (l > 0.48) return idx.P;
    if (l > 0.14) return idx.R;
    if (l > -0.20) return idx.E;
    return idx.M;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);

    // 1. Hollow collar opening cavity
    for (let y = -26; y <= -17; y += 0.9) {
      for (let x = -8.5; x <= 8.5; x += 0.9) {
        if ((x / 8.5) ** 2 + ((y + 22) / 5) ** 2 <= 1) plot3(x, y, -4.5, idx.K);
      }
    }

    // 2. Flowing deep navy robe body with gold front lapels & hem trim + red waist sash!
    for (let i = 0; i <= 76; i++) {
      const s = i / 76;
      const y = -22 + s * 54;
      const sway = s > 0.42 ? Math.pow((s - 0.42) / 0.58, 1.5) * 4.5 * wave : 0;
      const rX = s < 0.38 ? 14.5 - s * 5.0 : 12.6 + (s - 0.38) * 11.5;
      const rZ = s < 0.38 ? 9.5 - s * 2.5 : 8.5 + (s - 0.38) * 7.5;
      const isCollar = s < 0.08;
      const isHemGold = s > 0.90;
      const isSash = s >= 0.36 && s <= 0.46;
      for (let j = 0; j < 88; j++) {
        const a = (j / 88) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const isLapel = sa0 > 0.85 && Math.abs(ca0) < 0.16;
        const fold = s > 0.42 ? Math.sin(a * 6) * 0.9 * s : 0;
        const l = rotL(ca0 * 0.9, s < 0.1 ? -0.5 : 0.05, sa0 * 0.9);
        let col;
        if (isSash) col = redShade(l);
        else if (isCollar || isHemGold || isLapel) col = goldShade(l + 0.12);
        else col = navyShade(l);
        plot3(ca0 * (rX + fold) + sway, y, sa0 * (rZ + fold * 0.6), col);
      }
    }
    // Red sash knot & two hanging ribbon tails on front!
    for (const k of [-1, 1]) {
      for (let i = 0; i <= 20; i++) {
        const s = i / 20;
        plot3(k * (1.8 + s * 2.2) + wave * s * 2.0, 2.0 + s * 15.0, 9.6 + s * 1.4, redShade(0.3 - s * 0.25));
        plot3(k * (2.6 + s * 2.2) + wave * s * 2.0, 2.0 + s * 15.0, 9.5 + s * 1.4, idx.E);
      }
    }
    // Dark hollow underside strictly tucked inside rear hem
    for (let a = Math.PI; a < Math.PI * 2; a += 0.08) {
      for (let r = 0; r <= 14; r += 1.3) {
        plot3(Math.cos(a) * r + 4.5 * wave, 31.8, Math.sin(a) * r * 0.45 - 1.5, idx.z);
      }
    }

    // 3. Broad flared bell sleeves with gold cuffs!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 32; i++) {
        const s = i / 32;
        const sx = side * (12.0 + s * 17.5);
        const sy = -15.5 + s * 17.5 + wave * s * 1.4;
        const rY = 7.2 + s * 4.5, rZ = 6.2 + s * 2.8;
        const isCuff = s > 0.84;
        for (let j = 0; j < 44; j++) {
          const a = (j / 44) * Math.PI * 2;
          const ca0 = Math.cos(a), sa0 = Math.sin(a);
          const l = rotL(side * 0.35, ca0 * 0.8, sa0 * 0.8);
          plot3(sx, sy + ca0 * rY, sa0 * rZ, isCuff ? goldShade(l + 0.1) : navyShade(l));
        }
      }
      // Dark cuff hole inside sleeve
      for (let dy = -9; dy <= 9; dy += 1.2) {
        for (let dz = -6.5; dz <= 6.5; dz += 1.2) {
          if ((dy / 9) ** 2 + (dz / 6.5) ** 2 <= 1) plot3(side * 29.3, 2.0 + dy + wave * 1.4, dz, idx.K);
        }
      }
    }

    if (t >= 10 && t <= 22) {
      shine(cx + 2, cy + 28, Math.max(0, 2 - Math.abs(t - 16)), idx.F);
    }
    if (t >= 26 && t <= 38) {
      shine(cx - 8, cy - 18, 1, idx.F);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magerobe_iso;
},
function(){
const whiterobe_iso = (() => {
  // 白魔のローブ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "S", "A", "C", "W", "E", "R", "P", "r", "O", "G", "Y", "F"];
  const colors = {
    K: "#201729", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", r: "#ffd0c4",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 42;
  const cosY = Math.cos(0.36), sinY = Math.sin(0.36);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function whiteShade(l) {
    if (l > 0.36) return idx.W;
    if (l > 0.00) return idx.C;
    if (l > -0.32) return idx.A;
    return idx.S;
  }
  function redShade(l) {
    if (l > 0.42) return idx.P;
    if (l > 0.05) return idx.R;
    return idx.E;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const sheenX = (t >= 8 && t <= 32) ? -18 + ((t - 8) / 24) * 36 : -99;

    // 1. Large white healer's hood draped behind collar
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const rX = 11.5 * Math.sin(s * Math.PI * 0.72) + 4.0;
      const hy = -27 + s * 10;
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        if (sa0 > 0.45 && s > 0.3) continue;
        plot3(ca0 * rX, hy, sa0 * 8.5 - 3.0, whiteShade(rotL(ca0 * 0.7, -0.45, sa0 * 0.7)));
      }
    }
    for (let x = -7.5; x <= 7.5; x += 0.9) {
      for (let y = -22; y <= -16; y += 0.9) {
        if ((x / 7.5) ** 2 + ((y + 19) / 4.2) ** 2 <= 1) plot3(x, y, -2.5, idx.K);
      }
    }

    // 2. Pure white flowing robe body with signature crimson triangle trim!
    for (let i = 0; i <= 88; i++) {
      const s = i / 88;
      const y = -21 + s * 53;
      const sway = s > 0.4 ? Math.pow((s - 0.4) / 0.6, 1.5) * 4.2 * wave : 0;
      const rX = s < 0.36 ? 14.5 - s * 4.5 : 12.9 + (s - 0.36) * 11.5;
      const rZ = s < 0.36 ? 9.5 - s * 2.0 : 8.8 + (s - 0.36) * 7.2;
      for (let j = 0; j < 120; j++) {
        const a = (j / 120) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const fold = s > 0.42 ? Math.sin(a * 6) * 0.85 * s : 0;
        const x = ca0 * (rX + fold) + sway;
        const z = sa0 * (rZ + fold * 0.6);
        const l = rotL(ca0 * 0.9, s < 0.1 ? -0.4 : 0.05, sa0 * 0.9);
        // Classic White Mage crimson sawtooth triangle pattern near hem & center placket!
        const saw = Math.abs((((a / (Math.PI * 2)) * 12) % 1 + 1) % 1 - 0.5) * 2; // 0..1
        const isHemRed = s > 0.78 + saw * 0.14 || s > 0.93;
        const isPlacket = sa0 > 0.90 && Math.abs(ca0) < 0.10;
        const glint = Math.abs(x - sheenX) < 3.0 && isHemRed;
        let col;
        if (isHemRed) col = glint ? idx.r : redShade(l);
        else if (isPlacket) col = idx.R;
        else col = whiteShade(l);
        plot3(x, y, z, col);
      }
    }
    // Dark hollow underside strictly tucked inside rear hem
    for (let a = Math.PI; a < Math.PI * 2; a += 0.08) {
      for (let r = 0; r <= 14; r += 1.3) {
        plot3(Math.cos(a) * r + 4.2 * wave, 31.8, Math.sin(a) * r * 0.45 - 1.5, idx.S);
      }
    }

    // 3. Wide pure white flared sleeves with crimson cuffs!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 32; i++) {
        const s = i / 32;
        const sx = side * (12.0 + s * 17.0);
        const sy = -15.0 + s * 17.0 + wave * s * 1.4;
        const rY = 7.2 + s * 4.4, rZ = 6.2 + s * 2.8;
        const isRed = s > 0.80;
        for (let j = 0; j < 44; j++) {
          const a = (j / 44) * Math.PI * 2;
          const ca0 = Math.cos(a), sa0 = Math.sin(a);
          const l = rotL(side * 0.35, ca0 * 0.8, sa0 * 0.8);
          plot3(sx, sy + ca0 * rY, sa0 * rZ, isRed ? redShade(l) : whiteShade(l));
        }
      }
      for (let dy = -9; dy <= 9; dy += 1.2) {
        for (let dz = -6.5; dz <= 6.5; dz += 1.2) {
          if ((dy / 9) ** 2 + (dz / 6.5) ** 2 <= 1) plot3(side * 28.8, 2.0 + dy + wave * 1.4, dz, idx.K);
        }
      }
    }

    // 4. Gold throat clasp brooch
    for (let dy = -2.8; dy <= 2.8; dy += 0.7) {
      for (let dx = -2.8; dx <= 2.8; dx += 0.7) {
        if (dx * dx + dy * dy <= 7.8) plot3(dx, -15.5 + dy, 9.6, dx + dy < 0 ? idx.F : idx.G);
      }
    }
    if (t >= 18 && t <= 30) shine(cx + 3, cy - 16, 1, idx.F);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return whiterobe_iso;
}
]);
