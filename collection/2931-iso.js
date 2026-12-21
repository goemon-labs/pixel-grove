window.pixelBatch("2931-iso",[
function(){
const earthglobe_iso = (() => {
  // 地球　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#12162e", d: "#123886", O: "#1c62c6", o: "#409ef0", c: "#88d6ff",
    g: "#266c38", G: "#44a64e", L: "#8ece62", t: "#ac864e", T: "#deba78",
    S: "#d6e8fa", W: "#ffffff"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;

  return function(frame = 0) {
    col.fill(0);
    data.fill(0);
    const t = ((frame % P) + P) % P;
    const rot = -t * Math.PI * 2 / P;
    const cx = 41, cy = 41, R = 32.5;
    // Subtle isometric axial tilt looking slightly down on north pole!
    const tilt = 0.34, ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let j = 2; j < N - 2; j++) {
      const sy = (j - cy) / R;
      if (Math.abs(sy) > 1.01) continue;
      for (let i = 2; i < N - 2; i++) {
        const sx = (i - cx) / R;
        const r2 = sx * sx + sy * sy;
        if (r2 > 1.0) continue;
        const sz = Math.sqrt(1 - r2);

        // Rotate view normal into tilted planet frame
        const py = sy * ct - sz * st;
        const pz = sy * st + sz * ct;
        const px = sx;

        const light = -0.46 * sx - 0.38 * sy + 0.80 * sz;
        const sh = light < 0.24 ? 0 : light > 0.78 ? 2 : 1;
        const rim = r2 > 0.85 && light > 0.1;

        const lon = Math.atan2(px, pz) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, py)));

        // Swirling cloud field
        const clon = lon + Math.sin(lat * 4) * 0.45;
        const cv = Math.sin(clon * 2.0 + 0.8) * Math.cos(lat * 3.0 - 0.2) + 0.45 * Math.sin(clon * 4.0 - lat * 2.0);
        const isCloud = cv > 0.90 && Math.abs(lat) < 1.15;
        const ice = Math.abs(lat) > 1.20 + 0.08 * Math.sin(lon * 3);

        const landVal = Math.sin(lon + 0.3) * Math.cos(lat * 1.6 - 0.15)
                      + 0.65 * Math.sin(lon * 2.0 - 1.1 + lat * 0.8)
                      + 0.35 * Math.cos(lon * 3.0 + 0.5) * Math.sin(lat * 2.2)
                      + 0.25 * Math.sin(lat * 4.0 + lon);
        const isLand = landVal > 0.22;
        const isDesert = isLand && Math.abs(lat + 0.1) < 0.42 && Math.sin(lon * 2.0 + 0.7) > 0.25;

        let c = "O";
        if (ice || isCloud) c = sh === 0 ? "S" : "W";
        else if (isLand) c = isDesert ? (sh === 0 ? "t" : "T") : (sh === 0 ? "g" : sh === 2 ? "L" : "G");
        else { c = sh === 0 ? "d" : sh === 2 ? "o" : "O"; if (rim) c = "c"; }
        col[j * N + i] = pMap[c];
      }
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earthglobe_iso;
},
function(){
const marsplanet_iso = (() => {
  // 火星　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#261216", m: "#682218", r: "#923420", R: "#c24e2a", O: "#e4723a",
    o: "#faa65e", Y: "#ffd498", S: "#e0d6d2", W: "#fffcf8"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;

  return function(frame = 0) {
    col.fill(0);
    data.fill(0);
    const t = ((frame % P) + P) % P;
    const rot = -t * Math.PI * 2 / P;
    const cx = 41, cy = 41, R = 32.5;
    // Slight iso top-down tilt showing off white north polar ice cap!
    const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let j = 2; j < N - 2; j++) {
      const sy = (j - cy) / R;
      if (Math.abs(sy) > 1.01) continue;
      for (let i = 2; i < N - 2; i++) {
        const sx = (i - cx) / R;
        const r2 = sx * sx + sy * sy;
        if (r2 > 1.0) continue;
        const sz = Math.sqrt(1 - r2);

        const py = sy * ct - sz * st;
        const pz = sy * st + sz * ct;
        const px = sx;

        const light = -0.45 * sx - 0.36 * sy + 0.80 * sz;
        const sh = light < 0.2 ? 0 : light > 0.72 ? 2 : 1;
        const lon = Math.atan2(px, pz) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, py)));

        const rimGlow = r2 > 0.83 && light > 0.05;
        const northCap = lat < -1.10 + 0.09 * Math.sin(lon * 3);
        const patch = Math.sin(lon - 0.4) * Math.cos(lat * 2.1 + 0.3)
                    + 0.5 * Math.cos(lon * 2.0 + 1.2)
                    + 0.35 * Math.sin(lon * 3.0 - lat * 2.5);
        const isDark = patch > 0.42;
        const wLon = ((lon + Math.PI * 3) % 1.4) - 0.7;
        const crater = Math.hypot(wLon, lat - 0.35) < 0.16;

        let c = "R";
        if (northCap) c = sh === 0 ? "S" : "W";
        else if (rimGlow) c = (r2 > 0.91 && light > 0.35) ? "Y" : "o";
        else if (isDark) c = sh === 0 ? "m" : sh === 2 ? "R" : "r";
        else if (crater) c = sh === 0 ? "m" : "r";
        else c = sh === 0 ? "r" : sh === 2 ? "O" : "R";
        col[j * N + i] = pMap[c];
      }
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marsplanet_iso;
},
function(){
const jupiterplanet_iso = (() => {
  // 木星　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#281618", b: "#723e2a", B: "#a46038", O: "#ce925e", C: "#eac694",
    W: "#fcecca", r: "#9c3022", R: "#d64e32", P: "#f48658"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;

  return function(frame = 0) {
    col.fill(0);
    data.fill(0);
    const t = ((frame % P) + P) % P;
    const rot = -t * Math.PI * 2 / P;
    const cx = 41, cy = 41, R = 33.0;
    // Slight iso polar tilt so horizontal gas bands curve gracefully!
    const tilt = 0.28, ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let j = 2; j < N - 2; j++) {
      const sy = (j - cy) / (R * 0.94); // slight oblate gas giant flattening
      if (Math.abs(sy) > 1.01) continue;
      for (let i = 2; i < N - 2; i++) {
        const sx = (i - cx) / R;
        const r2 = sx * sx + sy * sy;
        if (r2 > 1.0) continue;
        const sz = Math.sqrt(1 - r2);

        const py = sy * ct - sz * st;
        const pz = sy * st + sz * ct;
        const px = sx;

        const light = -0.38 * sx - 0.30 * sy + 0.85 * sz;
        const dark = light < 0.32;
        const lon = Math.atan2(px, pz) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, py)));

        // Iconic Great Red Spot oval wrapping around longitude 0
        const dlon = ((lon + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        const spotD = Math.pow(dlon / 0.42, 2) + Math.pow((lat - 0.32) / 0.21, 2);

        let c = "O";
        if (spotD < 1.0) {
          c = spotD < 0.25 ? (dark ? "R" : "P") : spotD < 0.68 ? (dark ? "r" : "R") : "r";
        } else {
          const wave = 0.045 * Math.sin(lon * 3 + lat * 7) + 0.025 * Math.sin(lon * 5 - lat * 11);
          const bandY = lat + wave;
          if (Math.abs(bandY) > 1.15) c = dark ? "b" : "B";
          else {
            const idx = Math.floor((bandY + 2.0) * 6.5) % 6;
            if (idx === 0 || idx === 3) c = dark ? "C" : "W";
            else if (idx === 1 || idx === 4) c = dark ? "B" : "O";
            else if (idx === 2) c = dark ? "b" : "B";
            else c = dark ? "O" : "C";
          }
        }
        col[j * N + i] = pMap[c];
      }
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jupiterplanet_iso;
},
function(){
const solarsystem_iso = (() => {
  // 太陽系模型　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16142a", T: "#3a4a76", t: "#7692cc", o: "#d66216", O: "#f8a824",
    Y: "#ffe04e", W: "#fffcc8", b: "#1858c6", B: "#44a6fc",
    r: "#a8262a", R: "#f25244", y: "#ce9a18", g: "#fcde4a"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.78, CX = 41, CY = 41;
  function clear() { col.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    const dep = x + y + z;
    if (dep <= zbf[i]) return;
    zbf[i] = dep; col[i] = pMap[c]; outC[i] = oc || INK;
  }
  function sphere(mx, my, mz, rad, fn, oc = 0) {
    const sx = CX + (mx - my) * S, sy = CY + (mx + my) * 0.5 * S - mz * S;
    const pr = rad * S * 1.15;
    const x0 = Math.max(1, Math.floor(sx - pr - 1)), x1 = Math.min(N - 2, Math.ceil(sx + pr + 1));
    const y0 = Math.max(1, Math.floor(sy - pr - 1)), y1 = Math.min(N - 2, Math.ceil(sy + pr + 1));
    const centerDep = mx + my + mz;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = (i - sx) / pr, dy = (j - sy) / pr, r2 = dx * dx + dy * dy;
      if (r2 > 1.0) continue;
      const dz = Math.sqrt(1 - r2);
      const dep = centerDep + dz * rad;
      const idx = j * N + i;
      if (dep <= zbf[idx]) continue;
      zbf[idx] = dep;
      col[idx] = pMap[fn(dx, dy, dz, r2)];
      outC[idx] = oc || INK;
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);

    // 3 tilted 3D circular orbital rings in isometric plane
    const orbits = [
      { rad: 15.0, tx: 0.14, ty: -0.22, speed: 3, p0: 0.4, pr: 3.4, c1: "b", c2: "B" },
      { rad: 21.8, tx: -0.18, ty: 0.12, speed: 2, p0: 2.3, pr: 4.0, c1: "r", c2: "R" },
      { rad: 28.5, tx: 0.10, ty: 0.20, speed: 1, p0: 5.0, pr: 4.6, c1: "y", c2: "g" }
    ];
    const orbPos = (o, ang) => {
      const lx = Math.cos(ang) * o.rad, ly = Math.sin(ang) * o.rad;
      return [lx, ly, lx * o.ty + ly * o.tx];
    };

    for (const o of orbits) {
      for (let k = 0; k < 140; k++) {
        const ang = (k / 140) * Math.PI * 2;
        const [ox, oy, oz] = orbPos(o, ang);
        put3(ox, oy, oz, (ox + oy) > 0 ? "t" : "T", 255);
      }
      const [px, py, pz] = orbPos(o, o.p0 + ph * o.speed);
      sphere(px, py, pz, o.pr, (dx, dy) => {
        const d = Math.hypot(dx + 0.3, dy + 0.3);
        return d < 0.35 ? "W" : d < 0.85 ? o.c2 : o.c1;
      }, INK);
    }

    // Gleaming central golden Sun with pulsing solar flares
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph * 0.5;
      const r1 = 11.2 + (k % 2 === 0 ? pulse * 1.8 : 0.5);
      put3(Math.cos(a) * r1, -Math.sin(a) * r1 * 0.4, Math.sin(a) * r1, "W", 255);
      put3(Math.cos(a) * (r1 - 1.5), -Math.sin(a) * (r1 - 1.5) * 0.4, Math.sin(a) * (r1 - 1.5), "Y", 255);
    }
    sphere(0, 0, 0, 8.8, (dx, dy, dz, r2) => r2 < 0.25 ? "W" : r2 < 0.62 ? "Y" : (dy > 0.35 || dx > 0.45) ? "o" : "O", pMap.o);

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solarsystem_iso;
},
function(){
const starwheel_iso = (() => {
  // 星座早見盤　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#14162c", d: "#101a42", n: "#1a2c66", b: "#34569e", c: "#7a98ce",
    G: "#f8d048", Y: "#ffface", S: "#a2b2d0", A: "#d6e2f4", W: "#fcfdff",
    p: "#e0b444"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;

  const stars = [
    [-12, -8, 1], [-5, -13, 0], [4, -11, 1], [11, -5, 0],
    [14, 4, 1], [7, 12, 0], [-3, 14, 1], [-12, 9, 0],
    [-15, 0, 0], [1, -4, 1], [-6, 4, 1], [8, 1, 0],
    [-1, -18, 0], [16, -11, 0], [-16, -12, 0], [12, 14, 0],
    [-10, 17, 0], [2, 8, 0], [-9, -3, 0], [6, -6, 0]
  ];
  const pairs = [
    [0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7],
    [9, 10], [10, 11], [11, 19], [9, 19], [0, 8], [8, 7]
  ];

  return function(frame = 0) {
    col.fill(0);
    data.fill(0);
    const t = ((frame % P) + P) % P;
    const rot = t * Math.PI * 2 / P;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const cx = 41, cy = 38, rx = 33.5, ry = 21.5, thick = 6;

    // Thick 3D isometric disc side wall underneath
    for (let h = thick; h >= 1; h--) {
      for (let j = Math.floor(cy - ry) + h; j <= Math.ceil(cy + ry) + h; j++) {
        const dy = (j - (cy + h)) / ry;
        if (Math.abs(dy) > 1) continue;
        const span = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
        for (let i = Math.ceil(cx - span); i <= Math.floor(cx + span); i++) {
          if (dy < -0.05) continue;
          const relX = (i - cx) / rx;
          col[j * N + i] = pMap[h > 4 ? "d" : h > 2 ? (relX < -0.2 ? "A" : "S") : "S"];
        }
      }
    }

    // Build rotating sky disc texture in local flat circle space (r <= 27)
    const discS = 64, discC = 32;
    const sky = new Uint8Array(discS * discS);
    for (let y = 0; y < discS; y++) for (let x = 0; x < discS; x++) {
      const dx = x - discC, dy = y - discC;
      const dist = Math.hypot(dx, dy) / 26;
      if (dist <= 1) sky[y * discS + x] = pMap[dist < 0.45 ? "b" : dist < 0.78 ? "n" : "d"];
    }
    const rPts = stars.map(([sx, sy, big]) => [discC + sx * cs - sy * sn, discC + sx * sn + sy * cs, big]);
    for (const [a, b0] of pairs) {
      let x0 = Math.round(rPts[a][0]), y0 = Math.round(rPts[a][1]);
      const x1 = Math.round(rPts[b0][0]), y1 = Math.round(rPts[b0][1]);
      const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx - dy;
      for (;;) {
        if (x0 >= 2 && x0 < discS - 2 && y0 >= 2 && y0 < discS - 2 && sky[y0 * discS + x0]) sky[y0 * discS + x0] = pMap.c;
        if (x0 === x1 && y0 === y1) break;
        const e2 = err * 2;
        if (e2 > -dy) { err -= dy; x0 += sx; }
        if (e2 < dx) { err += dx; y0 += sy; }
      }
    }
    for (const [px, py, big] of rPts) {
      const ix = Math.round(px), iy = Math.round(py);
      if (ix >= 3 && ix < discS - 3 && iy >= 3 && iy < discS - 3 && sky[iy * discS + ix]) {
        sky[iy * discS + ix] = pMap.Y;
        if (big) {
          sky[iy * discS + ix - 1] = pMap.G; sky[iy * discS + ix + 1] = pMap.G;
          sky[(iy - 1) * discS + ix] = pMap.G; sky[(iy + 1) * discS + ix] = pMap.G;
        }
      }
    }

    // Top isometric white bezel face with recessed oval sky aperture (NO text!)
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) {
      const ny = (j - cy) / ry;
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const nx = (i - cx) / rx;
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;
        // Oval aperture opening slightly shifted upward
        const ax = nx / 0.68, ay = (ny + 0.12) / 0.56;
        const ap = ax * ax + ay * ay;
        if (ap <= 1.0) {
          const sx = Math.round(discC + nx * 26);
          const sy = Math.round(discC + ny * 26);
          col[j * N + i] = sky[sy * discS + sx] || pMap.d;
        } else if (ap <= 1.24) {
          col[j * N + i] = pMap[ay < 0 ? "S" : "K"];
        } else {
          const ang = Math.atan2(ny, nx);
          const tick = r > 0.80 && r < 0.93 && Math.abs(Math.sin(ang * 12)) < 0.12;
          if (tick) col[j * N + i] = pMap.S;
          else if (nx + ny < -0.35) col[j * N + i] = pMap.W;
          else if (nx + ny > 0.55) col[j * N + i] = pMap.S;
          else col[j * N + i] = pMap.A;
        }
      }
    }

    // Center brass pivot pin
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if ((dx * dx) / 9 + (dy * dy) / 4 <= 1.0) col[(cy + dy) * N + (cx + dx)] = pMap[(dx + dy < 0) ? "Y" : "p"];
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starwheel_iso;
},
function(){
const refractortelescope_iso = (() => {
  // 天体望遠鏡　12fps・48コマ（アイソメトリック・右上がり）
  const pal = {
    K: "#141626", D: "#262c3e", M: "#4c5672", S: "#92a8cc", A: "#d6e4f6",
    W: "#fcfdff", b: "#1860ba", B: "#44b2f8", e: "#baf2ff"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.80, CX = 39, CY = 43;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz; const nl = Math.hypot(nx, ny, nz) || 1;
      const c = fn ? fn(lx, ly, lz, nx / nl, ny / nl, nz / nl, (nx * LX + ny * LY + nz * LZ) / nl) : shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl);
      if (c !== null) put(px, py, t, c, part, nk, 0);
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0, len = Math.hypot(ux, uy, uz) || 1e-5, rm = Math.max(r0, r1);
    const bb = projBounds(Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
                          Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm);
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az, k = (r1 - r0) / len, A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py);
      for (let s = 0; s < 2; s++) {
        const sr = s ? r1 : r0; if (sr < 0.05) continue;
        const ox = rx - (s ? x1 : x0), oy = ry - (s ? y1 : y0), oz = -(s ? z1 : z0);
        const B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - sr * sr, disc = B * B - 3 * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / 3; if (t <= zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t, nx = lx / sr, ny = ly / sr, nz = lz / sr;
        const c = fn ? fn(s ? len : 0, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
        if (c !== null) put(px, py, t, c, part, nk, 0);
      }
      const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
      const ob = ox0 * bx + oy0 * by + oz0 * bz, oc0 = ox0 * cx + oy0 * cy + oz0 * cz, oa = ox0 * ax + oy0 * ay + oz0 * az;
      const rb = r0 + k * oa, B = ob * db + oc0 * dc - rb * k * da, C = ob * ob + oc0 * oc0 - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t > zbf[py * N + px]) {
          const h = oa + da * t;
          if (h >= 0 && h <= len) {
            const wb = ob + db * t, wc = oc0 + dc * t, rad = r0 + k * h;
            let lnx = wb, lny = wc, lnz = -k * rad; const nl = Math.hypot(lnx, lny, lnz) || 1;
            const nx = (lnx * bx + lny * cx + lnz * ax) / nl, ny = (lnx * by + lny * cy + lnz * ay) / nl, nz = (lnx * bz + lny * cz + lnz * az) / nl;
            const c = fn ? fn(h, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
            if (c !== null) put(px, py, t, c, part, nk, 0);
          }
        }
      }
    }
  }
  function put3(x, y, z, c, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    zbf[i] = 999; col[i] = pMap[c]; noInk[i] = 1; outC[i] = oc || 255;
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    // Gently tilts up and returns
    const elev = 0.44 + 0.16 * (0.5 - 0.5 * Math.cos(ph));
    const glint = 0.5 + 0.5 * Math.sin(ph * 4);
    const whtR = ["S", "A", "W"];

    // 3 spread black tripod legs + center triangle brace
    const feet = [[-13, 12, -20], [16, 8, -20], [-2, -16, -20]];
    for (let k = 0; k < 3; k++) {
      cap(0, 0, 4.0, feet[k][0], feet[k][1], feet[k][2], 1.7, 1.4, ["D", "M"], 4 + k);
    }
    cap(-6.5, 6, -8, 8, 4, -8, 1.0, 1.0, ["M"], 8);
    cap(8, 4, -8, -1, -8, -8, 1.0, 1.0, ["M"], 9);
    cap(-1, -8, -8, -6.5, 6, -8, 1.0, 1.0, ["M"], 10);

    // Mount pivot yoke
    ell(0, 0, 8.0, 4.8, 4.8, 5.2, ["D", "M"], 12);

    // Direction vector pointing clearly UP-RIGHT along (-Y, +Z) with slight +X!
    const dLen = Math.cos(elev);
    const dx = dLen * 0.42, dy = -dLen * 0.91, dz = Math.sin(elev);
    const px = 0, py = 0, pz = 11.5;

    // Rear eyepiece + diagonal elbow on lower-left
    const ex = px - dx * 21, ey = py - dy * 21, ez = pz - dz * 21;
    cap(ex, ey, ez, ex - dx * 5, ey - dy * 5, ez - dz * 5, 2.2, 2.0, ["D", "M"], 14);
    cap(ex - dx * 4.5, ey - dy * 4.5, ez - dz * 4.5, ex - dx * 4.5 - 2.0, ey - dy * 4.5, ez - dz * 4.5 + 5.5, 1.8, 2.2, ["M", "S"], 15);

    // Main slender white optical tube pointing up-right
    const tx0 = px - dx * 20, ty0 = py - dy * 20, tz0 = pz - dz * 20;
    const tx1 = px + dx * 22, ty1 = py + dy * 22, tz1 = pz + dz * 22;
    cap(tx0, ty0, tz0, tx1, ty1, tz1, 3.8, 4.2, whtR, 18, {
      fn: (h, nx, ny, nz, nd) => shade(whtR, nd + 0.08)
    });

    // Flared dew shield hood + glowing blue objective lens at upper-right end
    const hx0 = px + dx * 19, hy0 = py + dy * 19, hz0 = pz + dz * 19;
    const hx1 = px + dx * 28, hy1 = py + dy * 28, hz1 = pz + dz * 28;
    cap(hx0, hy0, hz0, hx1, hy1, hz1, 5.1, 5.3, whtR, 20, {
      fn: (h, nx, ny, nz, nd) => h < 1.8 ? "D" : shade(whtR, nd + 0.1)
    });
    ell(hx1 + dx * 0.6, hy1 + dy * 0.6, hz1 + dz * 0.6, 4.2, 4.2, 4.2, ["b", "B", "e"], 22, {
      fn: (lx, ly, lz, nx, ny, nz) => (nz > 0.35 && lx < 1.0) ? "e" : nz < -0.2 ? "b" : "B"
    });

    // Auxiliary finder scope piggybacked above main tube
    const nx = -dz * 0.42, ny = dz * 0.91, nz = dLen;
    const f0x = px - dx * 11 + nx * 7.8, f0y = py - dy * 11 + ny * 7.8, f0z = pz - dz * 11 + nz * 7.8;
    const f1x = px + dx * 7 + nx * 7.8, f1y = py + dy * 7 + ny * 7.8, f1z = pz + dz * 7.8 + nz * 7.8;
    cap(px - dx * 7, py - dy * 7, pz - dz * 7, f0x + dx * 4, f0y + dy * 4, f0z + dz * 4, 1.0, 1.0, ["D"], 25);
    cap(px + dx * 3, py + dy * 3, pz + dz * 3, f1x - dx * 4, f1y - dy * 4, f1z - dz * 4, 1.0, 1.0, ["D"], 26);
    cap(f0x, f0y, f0z, f1x, f1y, f1z, 1.9, 1.9, whtR, 27);

    // Animated blue lens sparkle glint
    if (glint > 0.45) {
      const gx = hx1 + dx * 2.5, gy = hy1 + dy * 2.5, gz = hz1 + dz * 2.5;
      put3(gx, gy, gz, "W");
      put3(gx - 2, gy, gz, "e"); put3(gx + 2, gy, gz, "e");
      put3(gx, gy, gz + 2, "e"); put3(gx, gy, gz - 2, "e");
      if (glint > 0.78) {
        put3(gx - 1, gy, gz, "W"); put3(gx + 1, gy, gz, "W");
        put3(gx, gy, gz + 1, "W"); put3(gx, gy, gz - 1, "W");
      }
    }

    flush(3.2);
    return canvas;
  };
})();
return refractortelescope_iso;
},
function(){
const plasmaglobe_iso = (() => {
  // プラズマ球　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#121024", D: "#202234", M: "#444862", g: "#161234", G: "#30205c",
    v: "#7a2ece", V: "#c258fc", c: "#2eb2f8", e: "#a4f0ff", W: "#ffffff",
    R: "#f43e66"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.80, CX = 41, CY = 44;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, fn(cx1, cy1, h, LZ), part);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl), part);
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;

    // Stepped black cylindrical pedestal base + small blinking red power LED
    cyl(0, 0, -24, -10, 19.5, 14.5, 5, (lx, ly, lz, nd) => {
      if (lx > 10 && ly > 10 && lz > 4.2 && lz < 7.2 && Math.abs(lx - ly) < 2.4) return (t % 12 < 6) ? "R" : "V";
      return nd > 0.25 ? "M" : "D";
    });
    cyl(0, 0, -10, -7, 15.0, 13.0, 6, (lx, ly, lz, nd) => nd > 0.2 ? "M" : "D");

    // Large glass plasma globe centered at (41, 31), R = 21.5
    const cx = 41, cy = 31, R = 21.5;
    for (let j = Math.floor(cy - R); j <= Math.ceil(cy + R); j++) {
      const ny = (j - cy) / R;
      for (let i = Math.floor(cx - R); i <= Math.ceil(cx + R); i++) {
        const nx = (i - cx) / R, nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        const c = nd > 0.88 ? ((nx + ny < 0) ? "e" : "c") : nd < 0.24 ? "G" : "g";
        put(i, j, 50, c, 12);
      }
    }

    // 7 animated radial purple & cyan plasma tendrils flickering from center electrode
    for (let k = 0; k < 7; k++) {
      const seed = k * 2.13 + Math.floor(t / 3) * 0.7;
      const baseAng = k * Math.PI * 2 / 7 + Math.sin(ph + k * 1.4) * 0.55;
      const isCyan = k % 2 === 1;
      for (let s = 3; s <= 19.5; s += 0.85) {
        const u = s / 19.5;
        const wig = Math.sin(u * 9.0 + seed * 3.1) * 2.4 * Math.sin(u * Math.PI);
        const ax = Math.round(cx + Math.cos(baseAng) * s - Math.sin(baseAng) * wig);
        const ay = Math.round(cy + Math.sin(baseAng) * s + Math.cos(baseAng) * wig);
        if (Math.hypot(ax - cx, ay - cy) < R - 1.2) {
          put(ax, ay, 80, isCyan ? (u > 0.78 ? "W" : "e") : (u > 0.78 ? "W" : "V"), 14, 1);
          if (u < 0.65 && ax + 1 < N - 1) put(ax + 1, ay, 79, isCyan ? "c" : "v", 14, 1);
        }
      }
    }

    // Inner stem & central glowing electrode sphere
    for (let j = cy + 4; j <= cy + 19; j++) for (let i = cx - 2; i <= cx + 2; i++) put(i, j, 75, "D", 16, 1);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d2 = dx * dx + dy * dy; if (d2 > 18) continue;
      put(cx + dx, cy + dy, 90, d2 < 5 ? "W" : (dx + dy < 0 ? "V" : "v"), 17, 1);
    }

    // Crisp glossy glass highlight reflection arc on upper-left
    for (let k = 0; k <= 12; k++) {
      const a = 3.5 + k * 0.085;
      put(Math.round(cx + Math.cos(a) * 16.5), Math.round(cy + Math.sin(a) * 16.5), 95, "W", 20, 1);
      if (k > 2 && k < 10) put(Math.round(cx + Math.cos(a) * 15.2), Math.round(cy + Math.sin(a) * 15.2), 95, "e", 20, 1);
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasmaglobe_iso;
},
function(){
const teslacoil_iso = (() => {
  // テスラコイル　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161224", D: "#2a2e44", M: "#586280", h: "#883e1c", H: "#c2622a",
    O: "#f2984a", S: "#9aaece", A: "#d6e4f6", W: "#ffffff",
    b: "#2a9af6", c: "#86e4ff"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.78, CX = 41, CY = 49;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.3, c, part, nk, oc);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, fn(cx1, cy1, h, LZ, true), part);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl, false), part);
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;

    // Stepped dark insulated base pedestal
    cyl(0, 0, -20, -11, 18.0, 17.5, 4, (lx, ly, lz, nd, top) => top ? "M" : nd > 0.25 ? "M" : "D");
    cyl(0, 0, -11, -5, 13.5, 12.8, 5, (lx, ly, lz, nd, top) => top ? "S" : nd > 0.25 ? "M" : "D");

    // Tall copper-wound secondary coil cylinder
    cyl(0, 0, -5, 22, 8.2, 8.2, 10, (lx, ly, lz, nd, top) => {
      if (top) return "D";
      const stripe = (Math.floor(lz * 1.4) & 1) === 0;
      if (nd > 0.48) return stripe ? "O" : "H";
      if (nd < -0.15) return "h";
      return stripe ? "H" : "h";
    });
    // Neck collar
    cyl(0, 0, 22, 26, 6.2, 6.2, 12, (lx, ly, lz, nd) => nd > 0.3 ? "M" : "D");

    // 3D silver donut / toroid discharge electrode perched atop coil
    const torZ = 29.5, R = 10.5, r = 4.6;
    for (let u = 0; u < 64; u++) {
      const a = (u / 64) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let v = 0; v < 36; v++) {
        const b = (v / 36) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b);
        const rr = R + cb * r;
        const nx = cb * ca, ny = cb * sa, nz = sb;
        const nd = nx * LX + ny * LY + nz * LZ;
        const c = nd > 0.62 ? "W" : nd > 0.22 ? "A" : nd > -0.18 ? "S" : "M";
        put3(ca * rr, sa * rr, torZ + sb * r, c, 18);
      }
    }

    // Sharp crackling cyan-white lightning bolts shooting left & right!
    const drawBolt = (dir, seed, phaseOff) => {
      const lt = (t + phaseOff) % 12;
      if (lt > 8) return;
      const reach = 13 + ((lt * 3 + seed * 7) % 5);
      let bx = dir * 14.5, by = 0, bz = torZ;
      for (let s = 1; s <= reach; s++) {
        bx += dir * 1.1;
        bz += Math.sin(s * 1.9 + seed + Math.floor(t / 2)) * 2.1;
        by += Math.cos(s * 1.4 + seed) * 0.9;
        put3(bx, by, bz, "W", 25, 1, pMap.b);
        put3(bx, by, bz + 1.0, "c", 25, 1, pMap.b);
        put3(bx, by, bz - 1.0, "b", 25, 1, pMap.b);
      }
      if (lt < 5) {
        for (let s = 0; s < 5; s++) {
          put3(bx - dir * 3 + dir * s, by, bz + (s % 2 === 0 ? -s : s * 0.5), "c", 26, 1, pMap.b);
        }
      }
    };
    drawBolt(-1, 1.4, 0);
    drawBolt(1, 3.8, 5);

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > 3.2) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > 3.2) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > 3.2) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > 3.2)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teslacoil_iso;
},
function(){
const testtuberack_iso = (() => {
  // 試験管ラック　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1e141a", H: "#683c20", J: "#a46636", O: "#d69456", S: "#acc6e2",
    A: "#e8f4ff", W: "#ffffff", r: "#ce2c36", R: "#fc726a",
    y: "#daa818", Y: "#ffe85c", b: "#2272d6", B: "#70caff",
    g: "#26a452", G: "#7aea86"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.86, CX = 41, CY = 42;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function put3(x, y, z, c, part, nk = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.35, c, part, nk);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function box(mx, my, mz, hx, hy, hz, part, fn) {
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn(ox + t1, oy + t1, oz + t1, hf);
      if (c !== null) put(px, py, t1, c, part);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
        const c = fn(cx1, cy1, h, LZ, true); if (c !== null) put(px, py, tc, c, part);
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          const c = fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl, false);
          if (c !== null) put(px, py, t, c, part);
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const wood = (lx, ly, lz, hf) => hf === 3 ? "O" : hf === 2 ? "J" : "H";

    // Wooden rack base shelf + twin end pillars + upper slotted rail (holes for 4 tubes!)
    box(0, 0, -17.5, 27.5, 7.5, 2.5, 4, wood);
    box(-25.0, 0, -3.5, 2.2, 7.2, 13.5, 5, wood);
    box(25.0, 0, -3.5, 2.2, 7.2, 13.5, 6, wood);
    box(0, -5.8, 9.0, 26.5, 1.8, 2.0, 7, wood);

    const tubes = [
      { x: -16.5, col: "r", hi: "R", lvl: 16.0 },
      { x: -5.5, col: "y", hi: "Y", lvl: 20.0 },
      { x: 5.5, col: "b", hi: "B", lvl: 18.0 },
      { x: 16.5, col: "g", hi: "G", lvl: 22.0 }
    ];
    for (let k = 0; k < 4; k++) {
      const tb = tubes[k];
      const local = ((t - k * 12) + P) % P;
      const waveAmp = local < 18 ? Math.sin(local * Math.PI / 9) * 1.8 : 0;

      // Test tube glass cylinder with colored sloshing liquid
      cyl(tb.x, 0, -14.5, 24.5, 4.0, 4.0, 10 + k, (lx, ly, lz, nd, top) => {
        if (top) {
          const d = Math.hypot(lx, ly);
          return d > 2.6 ? "W" : "S";
        }
        const surf = tb.lvl + Math.sin(lx * 0.65 + ph * 2) * waveAmp;
        if (lz <= surf) {
          if (lz > surf - 1.6) return tb.hi;
          if (nd > 0.45) return tb.hi;
          return tb.col;
        }
        if (nd > 0.58) return "W";
        if (nd < -0.15) return "S";
        return "A";
      });
      // Flared glass lip rim
      cyl(tb.x, 0, 24.5, 26.2, 4.6, 4.8, 15 + k, (lx, ly, lz, nd, top) => top ? (Math.hypot(lx, ly) < 3.0 ? "S" : "W") : "S");
      // Rising single bubble per tube sequentially
      if (local >= 2 && local <= 22) {
        const u = (local - 2) / 20;
        const bz = -11.0 + u * (tb.lvl + 11.0);
        put3(tb.x + (u > 0.5 ? 1.2 : -1.2), 3.9, bz, "W", 20 + k, 1);
      }
    }

    // Front wooden slotted upper rail
    box(0, 5.8, 9.0, 26.5, 1.8, 2.0, 25, wood);

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > 3.2) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > 3.2) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > 3.2) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > 3.2)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return testtuberack_iso;
},
function(){
const roundflask_iso = (() => {
  // 丸底フラスコ　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16162e", S: "#88a6ce", A: "#cee2f6", g: "#f4faff", W: "#ffffff",
    p: "#7a4ab2", P: "#a87ce2", L: "#d6b8fa", l: "#f2e2ff"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.98, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, fn(cx1, cy1, h, LZ, true), part);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl, false), part);
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const slosh = Math.sin(ph) * 0.16;

    // Slender cylindrical glass neck + flared top rim lip
    cyl(0, 0, 10, 29, 6.2, 5.8, 10, (lx, ly, lz, nd, top) => {
      if (top) return "A";
      if (nd > 0.56) return "W";
      if (nd < -0.18) return "S";
      return "A";
    });
    cyl(0, 0, 29, 32.5, 8.6, 8.8, 12, (lx, ly, lz, nd, top) => {
      if (top) {
        const d = Math.hypot(lx, ly);
        return d < 5.4 ? "S" : d < 7.0 ? "A" : "W";
      }
      return nd > 0.35 ? "W" : "S";
    });

    // Plump spherical glass bulb centered at screen (41, 47), R = 23.5 with sloshing lavender liquid!
    const cx = 41, cy = 47, R = 23.5;
    for (let j = Math.floor(cy - R); j <= Math.ceil(cy + R); j++) {
      const ny = (j - cy) / R;
      for (let i = Math.floor(cx - R); i <= Math.ceil(cx + R); i++) {
        const nx = (i - cx) / R, nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        // Isometric curved meniscus surface tilting left/right smoothly!
        const surf = 0.06 + nx * slosh + Math.sin(nx * 5.0 + ph * 2) * 0.04;
        const rim = nd > 0.87;
        let c = "g";
        if (rim) c = (nx + ny < 0.2) ? "A" : "S";
        else if (ny > surf) {
          if (ny < surf + 0.12) c = "l";
          else if (ny > 0.55 || nx > 0.48) c = "p";
          else if (nx < -0.2 && ny < 0.4) c = "L";
          else c = "P";
        } else {
          // Visible elliptical lavender surface plane!
          const distSurf = Math.abs(ny - surf);
          if (distSurf < 0.06) c = "l";
          else c = "g";
        }
        put(i, j, 30, c, 20);
      }
    }
    // Draw clean top meniscus ellipse inside bulb
    const surfRy = 6.2;
    for (let j = Math.floor(cy - surfRy - 2); j <= Math.ceil(cy + surfRy + 2); j++) {
      for (let i = Math.floor(cx - 21); i <= Math.ceil(cx + 21); i++) {
        const nx = (i - cx) / 21.0;
        const localY = cy + 1.5 + nx * slosh * R;
        const ny = (j - localY) / surfRy;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0 && Math.hypot(nx, (j - cy) / R) < 0.87) {
          put(i, j, 40, d2 > 0.72 ? "l" : nx < -0.2 ? "L" : "P", 22, 1);
        }
      }
    }

    // Two rising bubbles popping cleanly at surface
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % P) / P;
      if (u > 0.86) continue;
      const p0 = u / 0.86;
      const bx = Math.round(cx + (k === 0 ? -6 : 6) + Math.sin(p0 * Math.PI * 2) * 1.8);
      const by = Math.round(62 - p0 * 14);
      const br = k === 0 ? 2.4 : 1.9;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= br * br) put(bx + dx, by + dy, 50, dy < 0 ? "W" : "l", 25, 1);
      }
    }

    // Glossy white curved highlight arc on upper-left shoulder
    for (let k = 0; k <= 12; k++) {
      const a = 3.45 + k * 0.09;
      put(Math.round(cx + Math.cos(a) * 17.5), Math.round(cy + Math.sin(a) * 17.5), 55, "W", 30, 1);
      if (k > 2 && k < 10) put(Math.round(cx + Math.cos(a) * 16.0), Math.round(cy + Math.sin(a) * 16.0), 55, "W", 30, 1);
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roundflask_iso;
}
]);
