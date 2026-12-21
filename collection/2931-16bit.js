window.pixelBatch("2931-16bit",[
function(){
const earthglobe_16bit = (() => {
  // 地球　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [18, 22, 46],     // 1 K dark outline
    [18, 56, 134],    // 2 d deep ocean shadow
    [28, 98, 198],    // 3 O ocean mid blue
    [64, 158, 240],   // 4 o ocean bright blue
    [136, 214, 255],  // 5 c ocean rim highlight
    [38, 108, 56],    // 6 g dark land green
    [68, 166, 78],    // 7 G bright land green
    [142, 206, 98],   // 8 L sunlit green
    [172, 134, 78],   // 9 t desert tan shadow
    [222, 186, 120],  // 10 T sunlit desert tan
    [214, 232, 250],  // 11 S cloud shadow
    [255, 255, 255]   // 12 W pure white cloud/ice
  ];
  const K=1,d=2,O=3,o=4,c=5,g=6,G=7,L1=8,t1=9,T1=10,S1=11,W=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N; // Left -> right rotation around vertical axis!
    const cloudRot = rot * 1.0 - t * 0.0;
    grid.fill(0);
    L.fill(0);

    const cx = 35, cy = 35, R = 27.5;
    for (let j = 2; j < S - 2; j++) {
      const y = (j - cy) / R;
      if (Math.abs(y) > 1.01) continue;
      for (let i = 2; i < S - 2; i++) {
        const x = (i - cx) / R;
        const r2 = x * x + y * y;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);

        // Lighting from upper-left
        const light = -0.45 * x - 0.38 * y + 0.8 * z;
        const shade = light < 0.25 ? 0 : (light > 0.78 ? 2 : 1);
        const rim = r2 > 0.86 && light > 0.1;

        const lon = Math.atan2(x, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));

        // Swirling cloud field drifting slightly shifted
        const clon = Math.atan2(x, z) + cloudRot + Math.sin(lat * 4) * 0.45;
        const cv = Math.sin(clon * 2.0 + 0.8) * Math.cos(lat * 3.0 - 0.2)
                 + 0.45 * Math.sin(clon * 4.0 - lat * 2.0);
        const isCloud = cv > 0.92 && Math.abs(lat) < 1.15;

        // North & south polar ice caps
        const ice = Math.abs(lat) > 1.24 + 0.08 * Math.sin(lon * 3);

        // Recognizable green + tan continent regions wrapping smoothly around globe
        const landVal = Math.sin(lon * 1.0 + 0.3) * Math.cos(lat * 1.6 - 0.15)
                      + 0.65 * Math.sin(lon * 2.0 - 1.1 + lat * 0.8)
                      + 0.35 * Math.cos(lon * 3.0 + 0.5) * Math.sin(lat * 2.2)
                      + 0.25 * Math.sin(lat * 4.0 + lon * 1.0);
        const isLand = landVal > 0.22;
        const isDesert = isLand && Math.abs(lat + 0.1) < 0.42 && Math.sin(lon * 2.0 + 0.7) > 0.25;

        let col;
        if (ice) {
          col = shade === 0 ? S1 : W;
        } else if (isCloud) {
          col = shade === 0 ? S1 : W;
        } else if (isLand) {
          if (isDesert) col = shade === 0 ? t1 : T1;
          else col = shade === 0 ? g : (shade === 2 ? L1 : G);
        } else {
          col = shade === 0 ? d : (shade === 2 ? o : O);
          if (rim) col = c;
        }
        L[j * S + i] = col;
      }
    }

    // Crisp dark 1px outline around planet sphere
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = K;
      }
    }
    grid.set(T);
    return flush();
  };
})();
return earthglobe_16bit;
},
function(){
const marsplanet_16bit = (() => {
  // 火星　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [38, 18, 22],     // 1 K dark outline
    [104, 34, 24],    // 2 m dark rust shadow
    [146, 52, 32],    // 3 r dark maria terrain
    [194, 78, 42],    // 4 R Mars rust mid
    [228, 114, 58],   // 5 O sunlit rust orange
    [250, 166, 94],   // 6 o pale orange rim glow
    [255, 212, 152],  // 7 Y hot rim edge
    [224, 214, 210],  // 8 S polar ice shadow
    [255, 252, 248]   // 9 W polar white ice cap
  ];
  const K=1,m=2,r=3,R=4,O=5,o=6,Y=7,S1=8,W=9;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const cx = 35, cy = 35, rad = 27.5;
    for (let j = 2; j < S - 2; j++) {
      const y = (j - cy) / rad;
      if (Math.abs(y) > 1.01) continue;
      for (let i = 2; i < S - 2; i++) {
        const x = (i - cx) / rad;
        const r2 = x * x + y * y;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const light = -0.45 * x - 0.35 * y + 0.8 * z;
        const shade = light < 0.2 ? 0 : (light > 0.72 ? 2 : 1);

        const lon = Math.atan2(x, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));

        // Subtle pale orange limb atmospheric rim rotating subtly in brightness
        const rimGlow = r2 > 0.82 && light > 0.05;
        // White north polar ice cap
        const northCap = lat < -1.16 + 0.08 * Math.sin(lon * 3);

        // Dark basalt patches & canyon scar
        const patch = Math.sin(lon * 1.0 - 0.4) * Math.cos(lat * 2.1 + 0.3)
                    + 0.5 * Math.cos(lon * 2.0 + 1.2)
                    + 0.35 * Math.sin(lon * 3.0 - lat * 2.5);
        const isDark = patch > 0.42;
        const crater = Math.hypot((lon + 3.14) % 1.4 - 0.7, lat - 0.35) < 0.16;

        let col;
        if (northCap) {
          col = shade === 0 ? S1 : W;
        } else if (rimGlow) {
          col = r2 > 0.91 && light > 0.4 ? Y : o;
        } else if (isDark) {
          col = shade === 0 ? m : (shade === 2 ? R : r);
        } else if (crater) {
          col = shade === 0 ? m : r;
        } else {
          col = shade === 0 ? r : (shade === 2 ? O : R);
        }
        L[j * S + i] = col;
      }
    }

    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = K;
      }
    }
    grid.set(T);
    return flush();
  };
})();
return marsplanet_16bit;
},
function(){
const jupiterplanet_16bit = (() => {
  // 木星　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [40, 22, 24],     // 1 K dark outline
    [114, 62, 42],    // 2 b deep brown band shadow
    [164, 96, 56],    // 3 B warm brown band
    [206, 146, 94],   // 4 O ochre band
    [234, 198, 148],  // 5 C cream band shade
    [252, 236, 202],  // 6 W bright cream band
    [156, 48, 34],    // 7 r dark Great Red Spot ring
    [214, 78, 50],    // 8 R Great Red Spot mid
    [244, 134, 88]    // 9 P Great Red Spot bright swirl
  ];
  const K=1,b=2,B=3,O=4,C=5,W=6,r=7,R=8,P=9;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = -t * Math.PI * 2 / N; // Cloud bands drift left -> right
    grid.fill(0);
    L.fill(0);

    const cx = 35, cy = 35, rad = 28;
    for (let j = 2; j < S - 2; j++) {
      const y = (j - cy) / rad;
      if (Math.abs(y) > 1.01) continue;
      for (let i = 2; i < S - 2; i++) {
        const x = (i - cx) / rad;
        const r2 = x * x + y * y;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const light = -0.38 * x - 0.3 * y + 0.85 * z;
        const dark = light < 0.32;

        const lon = Math.atan2(x, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));

        // Iconic Great Red Spot oval wrapping around longitude 0
        let dlon = ((lon + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        const spotD = Math.pow(dlon / 0.42, 2) + Math.pow((lat - 0.34) / 0.2, 2);

        let col;
        if (spotD < 1.0) {
          if (spotD < 0.25) col = dark ? R : P;
          else if (spotD < 0.68) col = dark ? r : R;
          else col = r;
        } else {
          // Subtle wavy horizontal cream & brown cloud bands
          const wave = 0.045 * Math.sin(lon * 3 + lat * 7) + 0.025 * Math.sin(lon * 5 - lat * 11);
          const bandY = lat + wave;
          if (Math.abs(bandY) > 1.15) {
            col = dark ? b : B;
          } else {
            const idx = Math.floor((bandY + 2.0) * 6.5) % 6;
            if (idx === 0 || idx === 3) col = dark ? C : W;
            else if (idx === 1 || idx === 4) col = dark ? B : O;
            else if (idx === 2) col = dark ? b : B;
            else col = dark ? O : C;
          }
        }
        L[j * S + i] = col;
      }
    }

    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = K;
      }
    }
    grid.set(T);
    return flush();
  };
})();
return jupiterplanet_16bit;
},
function(){
const solarsystem_16bit = (() => {
  // 太陽系模型　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 20, 42],     // 1 K dark outline
    [58, 74, 118],    // 2 T orbit ring dark back
    [118, 146, 204],  // 3 t orbit ring front cyan-blue
    [214, 98, 22],    // 4 o deep sun orange
    [248, 168, 36],   // 5 O bright sun gold
    [255, 224, 78],   // 6 Y sun bright yellow
    [255, 252, 200],  // 7 W sun pure glint
    [24, 88, 198],    // 8 b blue planet shade
    [68, 166, 252],   // 9 B blue planet bright
    [168, 38, 42],    // 10 r red planet shade
    [242, 82, 68],    // 11 R red planet bright
    [206, 154, 24],   // 12 y yellow planet shade
    [252, 222, 74]    // 13 g yellow planet bright
  ];
  const K=1,T1=2,t1=3,o=4,O=5,Y=6,W=7,b=8,B=9,r=10,R=11,y=12,g=13;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const cx = 36, cy = 36;
    const tilt = -0.26;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);

    const orbitPt = (rx, ry, ang) => {
      const lx = Math.cos(ang) * rx;
      const ly = Math.sin(ang) * ry;
      return [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, Math.sin(ang)];
    };

    const orbits = [
      { rx: 13.5, ry: 6.8, speed: 3, p0: 0.4, rad: 3.1, c1: b, c2: B }, // Blue
      { rx: 19.5, ry: 9.8, speed: 2, p0: 2.3, rad: 3.6, c1: r, c2: R }, // Red
      { rx: 25.5, ry: 12.8, speed: 1, p0: 5.0, rad: 4.1, c1: y, c2: g } // Yellow
    ];

    const drawRingHalf = (back) => {
      for (const orb of orbits) {
        for (let k = 0; k < 120; k++) {
          const ang = k * Math.PI * 2 / 120;
          const [px, py, z] = orbitPt(orb.rx, orb.ry, ang);
          if ((back && z < 0) || (!back && z >= 0)) {
            const ix = Math.round(px), iy = Math.round(py);
            if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) {
              L[iy * S + ix] = back ? T1 : t1;
            }
          }
        }
      }
      commit(0);
    };

    // Planet positions & z-depth sort
    const planets = orbits.map(orb => {
      const [px, py, z] = orbitPt(orb.rx, orb.ry, orb.p0 + ph * orb.speed);
      return { ...orb, px, py, z };
    });

    const drawPlanet = (p) => {
      ell(p.px, p.py, p.rad, p.rad, (nx, ny) => {
        const d = Math.hypot(nx + 0.3, ny + 0.3);
        if (d < 0.35) return W;
        if (d < 0.85) return p.c2;
        return p.c1;
      });
      commit();
    };

    // Back orbit arcs
    drawRingHalf(true);
    // Planets behind sun
    for (const p of planets.filter(x => x.z < 0).sort((a, b0) => a.z - b0.z)) drawPlanet(p);

    // Central gleaming golden Sun with short pulsing solar rays
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph * 0.5;
      const r0 = 9.5, r1 = 11.5 + (k % 2 === 0 ? pulse * 1.6 : 0.4);
      const sx = Math.round(cx + Math.cos(a) * r1), sy = Math.round(cy + Math.sin(a) * r1);
      const mx = Math.round(cx + Math.cos(a) * r0), my = Math.round(cy + Math.sin(a) * r0);
      L[my * S + mx] = Y;
      L[sy * S + sx] = W;
    }
    commit(0);
    ell(cx, cy, 8.8, 8.8, (nx, ny, nd) => {
      if (nd < 0.25) return W;
      if (nd < 0.62) return Y;
      if (ny > 0.35 || nx > 0.45) return o;
      return O;
    });
    commit(o);

    // Front orbit arcs & planets in front of sun
    drawRingHalf(false);
    for (const p of planets.filter(x => x.z >= 0).sort((a, b0) => a.z - b0.z)) drawPlanet(p);

    return flush();
  };
})();
return solarsystem_16bit;
},
function(){
const starwheel_16bit = (() => {
  // 星座早見盤　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 22, 44],     // 1 K dark outline
    [16, 26, 66],     // 2 d deep night sky disc
    [26, 44, 102],    // 3 n navy sky disc
    [52, 86, 158],    // 4 b subtle sky gradient
    [122, 152, 206],  // 5 c thin constellation line
    [248, 208, 72],   // 6 G gold star dot
    [255, 250, 206],  // 7 Y bright gold star core
    [162, 178, 208],  // 8 S frame cool shadow
    [214, 226, 244],  // 9 A frame pale grey-white
    [252, 253, 255],  // 10 W pure white bezel
    [224, 180, 68]    // 11 p brass center pin
  ];
  const K=1,d=2,n=3,b=4,c=5,G=6,Y=7,S1=8,A=9,W=10,p=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  // Star coordinates on the rotating inner sky disc (no text!)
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

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = t * Math.PI * 2 / N;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    grid.fill(0);
    L.fill(0);

    const cx = 35, cy = 35, R = 27.5;
    // Pre-transform star sky onto buffer
    const sky = new Uint8Array(S * S);
    for (let j = 4; j < S - 4; j++) {
      for (let i = 4; i < S - 4; i++) {
        const dx = i - cx, dy = j - cy;
        if (dx * dx + dy * dy <= 24 * 24) {
          const dist = Math.hypot(dx, dy) / 24;
          sky[j * S + i] = dist < 0.45 ? b : (dist < 0.78 ? n : d);
        }
      }
    }
    // Draw rotating constellation lines into L temporarily
    const rotPts = stars.map(([sx, sy, big]) => [cx + sx * cs - sy * sn, cy + sx * sn + sy * cs, big]);
    for (const [a0, b0] of pairs) {
      line(rotPts[a0][0], rotPts[a0][1], rotPts[b0][0], rotPts[b0][1], c);
    }
    for (const [px, py, big] of rotPts) {
      const ix = Math.round(px), iy = Math.round(py);
      if (ix >= 4 && iy >= 4 && ix < S - 4 && iy < S - 4) {
        L[iy * S + ix] = Y;
        if (big) {
          L[iy * S + ix - 1] = G; L[iy * S + ix + 1] = G;
          L[(iy - 1) * S + ix] = G; L[(iy + 1) * S + ix] = G;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (L[i] && sky[i]) sky[i] = L[i];
    L.fill(0);

    // Build outer white bezel frame with oval cutout pane revealing the rotating navy sky disc
    for (let j = 2; j < S - 2; j++) {
      const dy = j - cy;
      for (let i = 2; i < S - 2; i++) {
        const dx = i - cx;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        // Oval opening pane shifted slightly upward
        const ox = dx / 18.5;
        const oy = (dy + 2.5) / 13.5;
        const inPane = ox * ox + oy * oy <= 1.0;
        const onPaneRim = !inPane && ox * ox + oy * oy <= 1.24;

        if (inPane) {
          L[j * S + i] = sky[j * S + i] || d;
        } else if (onPaneRim) {
          L[j * S + i] = (dy + 2.5 < 0) ? S1 : K;
        } else {
          // Outer white holder rim with subtle radial tick marks (no text!)
          const ang = Math.atan2(dy, dx);
          const tick = r > 22.5 && r < 25.5 && Math.abs(Math.sin(ang * 12)) < 0.14;
          if (tick) L[j * S + i] = S1;
          else if (r > 24.5) L[j * S + i] = dy > 4 ? S1 : A;
          else if (dx + dy < -10) L[j * S + i] = W;
          else if (dx + dy > 14) L[j * S + i] = S1;
          else L[j * S + i] = A;
        }
      }
    }

    // Center brass pivot rivet pin
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) L[(cy + dy) * S + (cx + dx)] = (dx + dy < 0) ? Y : p;
      }
    }

    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = K;
      }
    }
    grid.set(T);
    return flush();
  };
})();
return starwheel_16bit;
},
function(){
const refractortelescope_16bit = (() => {
  // 天体望遠鏡　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 22, 38],     // 1 K dark outline
    [38, 44, 62],     // 2 D black tripod/mount
    [76, 86, 114],    // 3 M tripod metallic highlight
    [146, 168, 204],  // 4 S tube cool shadow
    [214, 228, 246],  // 5 A white tube body
    [252, 253, 255],  // 6 W pure white highlight
    [24, 96, 186],    // 7 b deep lens blue
    [68, 178, 248],   // 8 c vivid lens cyan
    [186, 242, 255]   // 9 e lens sparkle
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,b=7,c=8,e=9;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const px = 35, py = 35; // mount pivot
    // Gently tilts up a bit and settles back
    const ang = -0.58 - 0.14 * (0.5 - 0.5 * Math.cos(ph));
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const nx = -sn, ny = cs; // perpendicular pointing "down" relative to tube

    // Sturdy black tripod (3 spread legs + center brace)
    cap(px, py + 4, px - 17, 63, 1.8, (u, dx) => dx < 0 ? M : D);
    cap(px, py + 4, px + 1, 61, 1.6, D);
    cap(px, py + 4, px + 19, 63, 1.8, (u, dx) => dx < 0 ? M : D);
    cap(px - 8, 49, px + 10, 49, 1.1, M);
    commit();

    // Equatorial mount pivot yoke
    ell(px, py, 5, 5, (lx, ly) => ly < 0 ? M : D);
    commit();

    // Eyepiece rear end & small elbow diagonal (bottom-left of tube)
    const ex = px - cs * 24, ey = py - sn * 24;
    cap(ex, ey, ex - cs * 6, ey - sn * 6, 2.2, D);
    cap(ex - cs * 5, ey - sn * 5, ex - cs * 7 - nx * 6, ey - sn * 5 - ny * 6, 2.0, M);
    commit();

    // Auxiliary small finder scope piggybacked on top of main tube
    const fx1 = px - cs * 13 - nx * 8, fy1 = py - sn * 13 - ny * 8;
    const fx2 = px + cs * 3 - nx * 8, fy2 = py + sn * 3 - ny * 8;
    cap(px - cs * 9, py - sn * 9, fx1 + cs * 4, fy1 + sn * 4, 1.3, D);
    cap(px - cs * 1, py - sn * 1, fx2 - cs * 4, fy2 - sn * 4, 1.3, D);
    cap(fx1, fy1, fx2, fy2, 2.0, (u, dx, dy) => dy < -0.5 ? W : (dy > 0.8 ? S1 : A));
    commit();

    // Main slender white optical tube pointing up-right
    const tx1 = px - cs * 22, ty1 = py - sn * 22;
    const tx2 = px + cs * 21, ty2 = py + sn * 21;
    cap(tx1, ty1, tx2, ty2, 4.1, (u, dx, dy) => {
      if (dy < -1.8) return W;
      if (dy > 1.8) return S1;
      return A;
    });
    // Wide flared dew shield hood & glowing blue objective lens at front right
    const hx1 = px + cs * 18, hy1 = py + sn * 18;
    const hx2 = px + cs * 27, hy2 = py + sn * 27;
    cap(hx1, hy1, hx2, hy2, 5.2, (u, dx, dy) => {
      if (u < 0.2) return D;
      if (dy < -2.0) return W;
      if (dy > 2.0) return S1;
      return A;
    });
    ell(hx2 + cs * 1.0, hy2 + sn * 1.0, 3.6, 4.6, (lx, ly) => {
      if (lx + ly < -0.3) return e;
      if (lx + ly < 0.35) return c;
      return b;
    });
    commit();

    // Animated blue lens sparkle glint
    const glint = 0.5 + 0.5 * Math.sin(ph * 4);
    if (glint > 0.45) {
      const gx = Math.round(hx2 + cs * 2), gy = Math.round(hy2 + sn * 2);
      pset(gx, gy, W);
      pset(gx - 2, gy, e); pset(gx + 2, gy, e);
      pset(gx, gy - 2, e); pset(gx, gy + 2, e);
      if (glint > 0.78) {
        pset(gx - 1, gy, W); pset(gx + 1, gy, W);
        pset(gx, gy - 1, W); pset(gx, gy + 1, W);
      }
      commit(0);
    }

    return flush();
  };
})();
return refractortelescope_16bit;
},
function(){
const plasmaglobe_16bit = (() => {
  // プラズマ球　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [18, 16, 36],     // 1 K dark outline
    [32, 34, 52],     // 2 D black base pedestal
    [68, 72, 98],     // 3 M base highlight
    [22, 18, 52],     // 4 g deep indigo glass interior
    [48, 32, 92],     // 5 G plum glass sheen
    [122, 46, 206],   // 6 v deep violet plasma arc
    [194, 88, 252],   // 7 V bright purple plasma
    [46, 178, 248],   // 8 c electric cyan plasma
    [164, 240, 255],  // 9 e ice cyan glint/rim
    [255, 255, 255],  // 10 W pure white core/reflection
    [244, 62, 102]    // 11 R tiny power LED
  ];
  const K=1,D=2,M=3,g=4,G=5,v=6,V=7,c=8,e=9,W=10,R=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h0 = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h0, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const cx = 35, cy = 28;

    // Stepped black pedestal base (bottom)
    poly([[21, 47], [49, 47], [53, 62], [17, 62]], (vx, vy) => {
      if (vy < 0.2) return M;
      if (vx < 0.25 && vy < 0.85) return M;
      return D;
    });
    pset(35, 56, t % 12 < 6 ? R : V);
    pset(36, 56, t % 12 < 6 ? R : V);
    commit();

    // Large glass globe with deep indigo interior so purple/cyan tendrils glow vividly
    ell(cx, cy, 21.5, 21.5, (nx, ny, nd) => {
      if (nd > 0.88) return (nx + ny < 0) ? e : c;
      if (nd < 0.25) return G;
      return g;
    });
    commit();

    // 7 animated radial purple & cyan plasma tendrils flickering from center electrode
    for (let k = 0; k < 7; k++) {
      const seed = k * 2.13 + Math.floor(t / 3) * 0.7;
      const baseAng = k * Math.PI * 2 / 7 + Math.sin(ph + k * 1.4) * 0.55;
      const isCyan = k % 2 === 1;
      for (let s = 3; s <= 19; s++) {
        const u = s / 19;
        const wiggle = Math.sin(u * 9.0 + seed * 3.1) * 2.4 * Math.sin(u * Math.PI);
        const ax = cx + Math.cos(baseAng) * s - Math.sin(baseAng) * wiggle;
        const ay = cy + Math.sin(baseAng) * s + Math.cos(baseAng) * wiggle;
        if (Math.hypot(ax - cx, ay - cy) < 20.2) {
          pset(ax, ay, isCyan ? (u > 0.8 ? W : e) : (u > 0.8 ? W : V));
          if (u < 0.65) pset(ax + 1, ay, isCyan ? c : v);
        }
      }
      // Small bright discharge spot on inner glass wall
      const tx = cx + Math.cos(baseAng) * 19.5;
      const ty = cy + Math.sin(baseAng) * 19.5;
      pset(tx, ty, isCyan ? W : V);
    }
    commit(0);

    // Stem & central glowing electrode sphere inside glass globe
    poly([[cx - 2, cy + 5], [cx + 2, cy + 5], [cx + 4, 48], [cx - 4, 48]], D);
    ell(cx, cy, 4.4, 4.4, (nx, ny, nd) => nd < 0.35 ? W : (nx + ny < 0 ? V : v));
    commit(0);

    // Crisp glossy glass highlight reflection arc on upper-left
    for (let k = 0; k <= 12; k++) {
      const a = 3.55 + k * 0.08;
      pset(cx + Math.cos(a) * 16.5, cy + Math.sin(a) * 16.5, W);
      if (k > 2 && k < 10) pset(cx + Math.cos(a) * 15.3, cy + Math.sin(a) * 15.3, e);
    }
    commit(0);

    return flush();
  };
})();
return plasmaglobe_16bit;
},
function(){
const teslacoil_16bit = (() => {
  // テスラコイル　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 K dark outline
    [42, 46, 68],     // 2 D dark pedestal
    [88, 98, 128],    // 3 M pedestal highlight / rim
    [136, 62, 28],    // 4 h dark copper wire shadow
    [194, 98, 42],    // 5 H rich copper coil
    [242, 152, 74],   // 6 O copper highlight sheen
    [154, 174, 206],  // 7 S silver toroid shade
    [214, 228, 246],  // 8 A silver toroid bright
    [255, 255, 255],  // 9 W white glint / bolt core
    [42, 154, 246],   // 10 b deep electric blue edge
    [134, 228, 255]   // 11 c pale cyan lightning bolt
  ];
  const K=1,D=2,M=3,h=4,H=5,O=6,S1=7,A=8,W=9,b=10,c=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    L.fill(0);

    const cx = 36;

    // Stepped dark insulated base pedestal
    rbox(19, 55, 34, 8, 2, (vx, vy) => vy < 0.3 ? M : D);
    rbox(23, 50, 26, 6, 1, (vx, vy) => vy < 0.3 ? S1 : D);
    commit();

    // Tall copper-wound secondary coil cylinder with gleaming vertical highlight
    rbox(29, 25, 14, 26, 1, (vx, vy, px, py) => {
      const stripe = py % 2 === 0;
      if (vx > 0.2 && vx < 0.42) return stripe ? O : H;
      if (vx > 0.72) return h;
      return stripe ? H : h;
    });
    commit();

    // Dark top neck collar
    rbox(31, 21, 10, 5, 1, (vx, vy) => vx < 0.35 ? M : D);
    commit();

    // Sharp crackling pale-cyan-white lightning bolts shooting left & right!
    const drawBolt = (dir, seed, phaseOff) => {
      const localT = (t + phaseOff) % 12;
      if (localT > 8) return; // snaps on and disappears briskly
      const reach = 11 + ((localT * 3 + seed * 7) % 4);
      let bx = cx + dir * 13;
      let by = 16;
      for (let s = 1; s <= reach; s++) {
        bx += dir;
        by += Math.round(Math.sin(s * 1.9 + seed + Math.floor(t / 2)) * 1.7);
        if (bx < 4 || bx >= S - 4 || by < 4 || by >= S - 4) break;
        pset(bx, by, W);
        pset(bx, by - 1, c);
        pset(bx, by + 1, b);
      }
      // Small secondary fork twig
      if (localT < 5) {
        const fx = cx + dir * 21, fy = 16 + Math.round(Math.sin(seed + t) * 2);
        for (let s = 0; s < 5; s++) {
          pset(fx + dir * s, fy + (s % 2 === 0 ? -s : s * 0.4), c);
        }
      }
      commit(b);
    };
    drawBolt(-1, 1.4, 0);
    drawBolt(1, 3.8, 5);

    // Gleaming silver donut/toroid discharge electrode perched on top
    ell(cx, 16, 14.5, 6.2, (nx, ny, nd) => {
      const lit = Math.hypot(nx + 0.25, ny + 0.42);
      if (lit < 0.35) return W;
      if (lit < 0.72) return A;
      if (ny > 0.45) return M;
      return S1;
    });
    // Subtle dark indentation ring inside top of donut
    ell(cx, 14.5, 4.8, 1.8, (nx, ny) => ny > 0 ? M : S1);
    commit();

    return flush();
  };
})();
return teslacoil_16bit;
},
function(){
const testtuberack_16bit = (() => {
  // 試験管ラック　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [30, 20, 26],     // 1 K dark outline
    [104, 60, 32],    // 2 H dark wood rack
    [164, 102, 54],   // 3 J mid wood rack
    [214, 148, 86],   // 4 O wood highlight
    [172, 198, 226],  // 5 S glass shadow edge
    [232, 244, 255],  // 6 A pale glass
    [255, 255, 255],  // 7 W pure white specular / bubble
    [206, 44, 54],    // 8 r red liquid
    [252, 114, 106],  // 9 R red meniscus
    [218, 168, 24],   // 10 y yellow liquid
    [255, 232, 92],   // 11 Y yellow meniscus
    [34, 114, 214],   // 12 b blue liquid
    [112, 202, 255],  // 13 B blue meniscus
    [38, 164, 82],    // 14 g green liquid
    [122, 234, 134]   // 15 G green meniscus
  ];
  const K=1,H=2,J=3,O=4,S1=5,A=6,W=7,r=8,R=9,y=10,Y=11,b=12,B=13,g=14,G=15;
  const tubes = [
    { x: 17, col: r, hi: R, lvl: 34 },
    { x: 29, col: y, hi: Y, lvl: 30 },
    { x: 41, col: b, hi: B, lvl: 32 },
    { x: 53, col: g, hi: G, lvl: 28 }
  ];
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    // Wooden rack back pillars & bottom shelf behind tubes
    rbox(7, 25, 4, 34, 1, (vx, vy) => vx < 0.35 ? O : (vx > 0.7 ? H : J));
    rbox(59, 25, 4, 34, 1, (vx, vy) => vx < 0.35 ? O : (vx > 0.7 ? H : J));
    rbox(6, 54, 58, 6, 1, (vx, vy) => vy < 0.3 ? O : (vy > 0.7 ? H : J));
    rbox(8, 25, 54, 4, 1, H);
    commit();

    // 4 crisp glass test tubes (red, yellow, blue, green!)
    for (let k = 0; k < 4; k++) {
      const tb = tubes[k];
      const delay = k * 12;
      const local = ((t - delay) + N) % N;
      // Gentle meniscus wave rippled sequentially left -> right
      const waveAmp = local < 18 ? Math.sin(local * Math.PI / 9) * 1.6 : 0;

      // Glass tube cylinder with rounded bottom
      rbox(tb.x - 4, 11, 9, 44, 4, (vx, vy, px, py) => {
        const edge = vx < 0.15 || vx > 0.85;
        const surfY = tb.lvl + Math.round(Math.sin((px - tb.x) * 0.7 + ph * 2) * waveAmp);
        if (py >= surfY) {
          if (py <= surfY + 1) return tb.hi;
          if (vx < 0.3) return tb.hi;
          return tb.col;
        }
        if (edge) return S1;
        return A;
      });
      // Rising single bubble per tube sequentially!
      if (local >= 2 && local <= 22) {
        const u = (local - 2) / 20;
        const by = 50 - Math.round(u * (50 - tb.lvl - 1));
        if (by >= tb.lvl) {
          pset(tb.x + (u > 0.5 ? 1 : -1), by, W);
          pset(tb.x + (u > 0.5 ? 1 : -1), by + 1, tb.hi);
        }
      }
      // Curved vertical glass specular highlight streak
      for (let py = 14; py <= 49; py++) {
        if (py % 4 !== 0) pset(tb.x - 2, py, W);
      }
      // Flared glass rim lip at top
      rbox(tb.x - 5, 10, 11, 3, 1, (vx, vy) => vy === 0 ? W : S1);
      commit();
    }

    // Front wooden upper slotted rail bar crossing smoothly across all 4 tubes
    rbox(7, 25, 56, 4, 1, (vx, vy) => vy < 0.3 ? O : (vy > 0.75 ? H : J));
    rbox(7, 54, 56, 6, 1, (vx, vy) => vy < 0.3 ? O : (vy > 0.72 ? H : J));
    commit();

    return flush();
  };
})();
return testtuberack_16bit;
},
function(){
const roundflask_16bit = (() => {
  // 丸底フラスコ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 46],     // 1 K dark outline
    [136, 166, 206],  // 2 S glass cool shadow rim
    [206, 226, 246],  // 3 A pale glass edge tint
    [244, 250, 255],  // 4 g glass inner bright tint
    [255, 255, 255],  // 5 W pure white specular / bubble
    [122, 74, 178],   // 6 p deep lavender liquid shade
    [168, 124, 226],  // 7 P pale violet liquid mid
    [214, 184, 250],  // 8 L bright lavender liquid highlight
    [242, 226, 255]   // 9 l liquid top meniscus wave
  ];
  const K=1,S1=2,A=3,g=4,W=5,p=6,P=7,L1=8,l=9;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const cx = 35, cy = 44;

    // Slender glass neck column above round bulb
    rbox(cx - 5, 11, 11, 20, 1, (vx, vy) => {
      if (vx < 0.2 || vx > 0.8) return S1;
      if (vx < 0.38) return W;
      return A;
    });
    // Flared top glass lip rim
    rbox(cx - 8, 8, 17, 4, 2, (vx, vy) => vy < 0.4 ? W : S1);
    commit();

    // Plump round spherical glass bulb containing pale purple liquid
    const slosh = Math.sin(ph) * 0.14;
    ell(cx, cy, 19.5, 18.5, (nx, ny, nd, px, py) => {
      // Smooth liquid meniscus level gently rocking left-right
      const surf = 0.05 + nx * slosh + Math.sin(nx * 5.0 + ph * 2) * 0.04;
      if (nd > 0.86) return (nx + ny < 0.2) ? A : S1;
      if (ny > surf) {
        if (ny < surf + 0.1) return l;
        if (ny > 0.55 || nx > 0.48) return p;
        if (nx < -0.2 && ny < 0.4) return L1;
        return P;
      }
      return g;
    });
    // Two rising bubbles floating from bottom & popping at surface
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.86) continue;
      const p0 = u / 0.86;
      const bx = cx + (k === 0 ? -5 : 5) + Math.round(Math.sin(p0 * Math.PI * 2) * 1.5);
      const by = 56 - Math.round(p0 * 13);
      ell(bx, by, k === 0 ? 2.1 : 1.7, k === 0 ? 2.1 : 1.7, (nx, ny) => ny < 0 ? W : l);
    }
    // Crisp curved glass highlight streaks on left shoulder
    for (let k = 0; k <= 10; k++) {
      const a = 3.45 + k * 0.09;
      pset(cx + Math.cos(a) * 14.5, cy + Math.sin(a) * 13.8, W);
      if (k > 2 && k < 9) pset(cx + Math.cos(a) * 13.2, cy + Math.sin(a) * 12.5, W);
    }
    commit();

    // Re-open thin inner neck glass transition so bulb merges cleanly into neck
    rbox(cx - 4, 22, 9, 8, 0, (vx) => vx < 0.35 ? W : A);
    commit(0);

    return flush();
  };
})();
return roundflask_16bit;
}
]);
