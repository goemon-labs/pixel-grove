window.pixelBatch("3761-hi",[
function(){
const facialroller_hi = (() => {
  // 電動美顔ローラー 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rChrome = ramp(["#3c475e", "#54637e", "#70809d", "#8d9db8", "#adbacc", "#cad5e6", "#e4ecf6", "#f5f8fc", "#ffffff"]);
  const rSolar = ramp(["#151b2b", "#202a42", "#314264", "#4f6894", "#86a8d6", "#c4dcf8", "#f2f8ff"]);
  const outD = hex("#141828"), outM = hex("#323d58"), outL = hex("#5e6f90");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);

  function drawTube(x0, y0, x1, y1, r0, r1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.4);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      const r = r0 + (r1 - r0) * k;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
          // Chrome cylindrical reflection along axis
          const nd = (dx + dy) / (r * 1.35);
          const sheen = Math.exp(-Math.pow((nd + 0.45) * 3.0, 2)) * 0.40 - Math.exp(-Math.pow((nd - 0.25) * 3.5, 2)) * 0.16;
          const v = 0.56 - nd * 0.34 + sheen + (k > 0.85 && d < r * 0.5 ? 0.08 : 0);
          const idx = py * S + px;
          bOcc[idx] = 1;
          bCol[idx] = rChrome[dIdx(v, rChrome.length, px, py)];
        }
      }
    }
  }

  // Sculpted ergonomic chrome Y-shaped handle & branches
  drawTube(30, 141, 36, 134, 7.6, 10.6);
  drawTube(36, 134, 78, 86, 10.4, 12.2);
  // Collars where Y arms branch out
  drawTube(78, 86, 68, 49, 8.2, 5.2);
  drawTube(78, 86, 110, 64, 8.2, 5.2);
  // Decorative chrome neck rings
  drawTube(70, 56, 68, 52, 6.8, 6.4);
  drawTube(102, 68, 106, 66, 6.8, 6.4);

  const bOut = new Uint32Array(S * S);
  const bMask = new Uint8Array(S * S);
  bMask.set(bOcc);

  function drawFacetBall(cx, cy, rad, spin, targetCol, targetOcc) {
    const ir = Math.ceil(rad) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const idx = py * S + px;
        targetOcc[idx] = 1;

        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + spin;
        const lat = Math.asin(clamp(ny, -1, 1));
        const fLonRaw = (lon / Math.PI) * 3.8;
        const fLatRaw = (lat / Math.PI) * 3.8;
        const fLon = Math.floor(fLonRaw);
        const fLat = Math.floor(fLatRaw);
        // Faceted diamond-cut normals for metallic gleam
        const uf = (fLonRaw - fLon) - 0.5;
        const vf = (fLatRaw - fLat) - 0.5;
        const checker = ((fLon + fLat) & 1) ? 0.16 : -0.14;
        const facetTilt = uf * 0.18 - vf * 0.14;
        const rimBounce = d > rad * 0.80 && (nx + ny > 0.3) ? 0.18 : 0;
        let v = 0.52 - nx * 0.42 - ny * 0.46 + nz * 0.32 + checker + facetTilt + rimBounce;
        // Sharp crisp facet crease lines
        if (Math.abs(uf) > 0.42 || Math.abs(vf) > 0.42) {
          v = v > 0.60 ? v + 0.16 : v - 0.24;
        }
        targetCol[idx] = rChrome[dIdx(v, rChrome.length, px, py, 0.26)];
      }
    }
    // Crisp specular star glint on upper-left crown
    const gx = Math.round(cx - rad * 0.36), gy = Math.round(cy - rad * 0.38);
    targetCol[gy * S + gx] = rChrome[8];
    targetCol[gy * S + gx + 1] = rChrome[8];
    targetCol[(gy + 1) * S + gx] = rChrome[7];
  }

  // Build static outline of handle
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bMask[i]) { bOut[i] = bCol[i]; }
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;

    occ.set(bOcc);
    col.set(bCol);

    // Small black solar panel inset along angled handle with gliding white reflection band
    const sheenPos = ((u * 2) % 1) * 44 - 10;
    for (let i = 0; i <= 32; i++) {
      const k = i / 32;
      const cx = 44 + k * 27;
      const cy = 123 - k * 31;
      for (let w = -5; w <= 5; w++) {
        const px = Math.round(cx + w * 0.75);
        const py = Math.round(cy + w * 0.66);
        const idx = py * S + px;
        if (Math.abs(w) === 5) {
          col[idx] = rChrome[w < 0 ? 1 : 6];
          continue;
        }
        const dist = Math.abs(i - sheenPos);
        let c;
        if (dist < 2.2) c = rSolar[6];
        else if (dist < 4.5) c = rSolar[5];
        else if (dist < 6.8) c = rSolar[4];
        else {
          const grid = (i % 10 === 0) ? 2 : 0;
          c = rSolar[grid + (w < 0 ? 1 : 0)];
        }
        col[idx] = c;
      }
    }

    // Twin rotating faceted chrome polyhedral spheres
    drawFacetBall(64, 43, 21.2, spin, col, occ);
    drawFacetBall(114, 59, 21.2, -spin + 0.6, col, occ);

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 110 || x > 120) ? outD : (y < 46 ? outL : outM);
        }
      }
    }
    for (let y = 136; y < 152; y++) {
      for (let x = 22; x < 50; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return facialroller_hi;
},
function(){
const massagegun_hi = (() => {
  // マッサージガン 12fps・24コマ
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2d", "#242b40", "#323c56", "#445072", "#5a688c", "#7c8bb0", "#a6b6d8"]);
  const rSilver = ramp(["#475268", "#65748f", "#8a9ab5", "#b4c2d8", "#dde6f4", "#ffffff"]);
  const rFoam = ramp(["#343a49", "#4b5468", "#647088", "#828fa8", "#a2aec4", "#c4cedf", "#e0e6f0"]);
  const rBlue = ramp(["#194c8a", "#2b84db", "#4db4ff", "#98dcff", "#e2f7ff"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455172");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  function setP(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  const strokes = [5, -4, 7, -3, 5, -5, 7, -4, 3, -4, 7, -3, 5, -4, 7, -5, 5, -3, 7, -4, 5, -4, 7, -3];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const stroke = strokes[t];
    const recoil = stroke > 3 ? -2 : (stroke < -3 ? 1 : 0);
    const pulse = Math.sin((t / N) * Math.PI * 2) > -0.1;

    occ.fill(0);

    // Ergonomic angled matte-black vertical grip handle
    for (let y = 66; y <= 137; y++) {
      const tilt = (y - 66) * -0.16;
      const xL = Math.round(52 + tilt + recoil);
      const xR = Math.round(77 + tilt + recoil);
      for (let x = xL; x <= xR; x++) {
        const nx = (x - (xL + xR) * 0.5) / ((xR - xL) * 0.5);
        let v = 0.36 - nx * 0.24 + (hash2(x, y) - 0.5) * 0.04;
        if (nx < -0.68) v += 0.18;
        if (y >= 82 && y <= 126 && (y % 6 === 0) && Math.abs(nx) < 0.78) {
          v = 0.06; // textured rubber grip ribs
        } else if (y >= 82 && y <= 126 && (y % 6 === 1) && Math.abs(nx) < 0.78) {
          v += 0.12;
        }
        setP(x, y, rBody[dIdx(v, rBody.length, x, y)]);
      }
    }

    // Rounded handle bottom cap with glowing blue battery ring
    for (let y = 135; y <= 145; y++) {
      const tilt = -11.4;
      const xL = Math.round(52 + tilt + recoil - (y > 141 ? (y - 141) * -0.8 : 0));
      const xR = Math.round(77 + tilt + recoil - (y > 141 ? (y - 141) * 0.8 : 0));
      for (let x = xL; x <= xR; x++) {
        const nx = (x - (xL + xR) * 0.5) / Math.max(1, (xR - xL) * 0.5);
        if (y === 138 || y === 139) {
          const lv = (pulse ? 0.78 : 0.42) - Math.abs(nx) * 0.30;
          setP(x, y, rBlue[dIdx(lv, rBlue.length, x, y)]);
        } else {
          setP(x, y, rBody[dIdx(y > 142 ? 0.12 : 0.30 - nx * 0.18, rBody.length, x, y)]);
        }
      }
    }

    // Side battery level bar LEDs on grip
    for (let i = 0; i < 3; i++) {
      const by = 82 + i * 7;
      const bx = Math.round(56 + (by - 66) * -0.16 + recoil);
      const lit = i < 2 ? pulse : false;
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          setP(bx + dx, by + dy, i === 2 ? rBlue[0] : (lit ? rBlue[dx === 0 && dy === 0 ? 4 : 3] : rBlue[1]));
        }
      }
    }

    // Upper horizontal matte-black T-barrel motor housing
    const bx0 = 21 + recoil, bx1 = 94 + recoil, by0 = 36, by1 = 71;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const dx = Math.max(0, bx0 + 5 - x, x - (bx1 - 5));
        const dy = Math.max(0, by0 + 5 - y, y - (by1 - 5));
        if (Math.hypot(dx, dy) > 5.4) continue;
        const ny = (y - by0) / (by1 - by0);
        const micro = (hash2(x, y) - 0.5) * 0.04;
        // Cylindrical upper highlight along barrel
        const sheen = Math.exp(-Math.pow((ny - 0.22) * 4.2, 2)) * 0.34;
        let v = 0.36 - ny * 0.28 + sheen + micro;
        if (x <= bx0 + 3) v -= 0.10;
        // Brushed silver nose & tail accent rings
        if ((x >= bx1 - 6 && x <= bx1 - 3) || (x >= bx0 + 4 && x <= bx0 + 7)) {
          const sv = 0.56 - ny * 0.42 + Math.exp(-Math.pow((ny - 0.20) * 4.0, 2)) * 0.35;
          setP(x, y, rSilver[dIdx(sv, rSilver.length, x, y)]);
          continue;
        }
        // Recessed cooling vent louver slots near rear
        if (x >= bx0 + 16 && x <= bx0 + 30 && y >= 47 && y <= 60 && (y % 4 === 0)) {
          v = 0.05;
        }
        // Subtle motor housing seam line
        if (x === bx0 + 42) v = 0.08;
        setP(x, y, rBody[dIdx(v, rBody.length, x, y)]);
      }
    }

    // Reciprocating chrome piston shaft rod
    const rodEnd = 110 + stroke;
    for (let y = 47; y <= 60; y++) {
      const ny = (y - 47) / 13;
      for (let x = bx1; x <= rodEnd; x++) {
        const sv = 0.56 - ny * 0.45 + Math.exp(-Math.pow((ny - 0.22) * 4.5, 2)) * 0.42;
        setP(x, y, rSilver[dIdx(sv, rSilver.length, x, y)]);
      }
    }

    // Round matte-gray EVA cushion foam ball head vibrating rapidly
    const hx = 123 + stroke, hy = 53.5;
    const hr = 19.6;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        const nx = dx / hr, ny = dy / hr;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const grain = (hash2(hx + dx, Math.round(hy + dy)) - 0.5) * 0.11;
        const diff = clamp(-nx * 0.45 - ny * 0.55 + nz * 0.65, 0, 1);
        const rim = d > hr - 2.6 && ny < 0.2 ? 0.10 : 0;
        setP(hx + dx, Math.round(hy + dy), rFoam[dIdx(diff * 0.85 + rim + grain, rFoam.length, hx + dx, Math.round(hy + dy))]);
      }
    }
    // Soft highlight crescent on foam ball
    col[Math.round(hy - 8) * S + (hx - 7)] = rFoam[6];
    col[Math.round(hy - 7) * S + (hx - 8)] = rFoam[6];

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 125) ? outD : (y < 42 ? outL : outM);
        }
      }
    }
    for (let y = 139; y < 150; y++) {
      for (let x = 36; x < 72; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    // Crisp kinetic vibration tick marks on peak forward thrust (no black outline)
    if (stroke >= 5) {
      const tc = rFoam[5];
      for (let i = 0; i < 4; i++) {
        data[(35 + i) * S + (146 + i)] = tc;
        data[(35 + i) * S + (145 + i)] = tc;
        data[(72 - i) * S + (146 + i)] = tc;
        data[(72 - i) * S + (145 + i)] = tc;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return massagegun_hi;
},
function(){
const footmassager_hi = (() => {
  // フットマッサージャー 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rNavy = ramp(["#151f3a", "#1e2e56", "#2a4176", "#385698", "#4d70b8", "#6f92d4", "#9bb8eb", "#cadcff"]);
  const rGray = ramp(["#4e586e", "#6a758c", "#8691a8", "#a4aec4", "#c2cadc", "#dfe4f0", "#f4f6fa"]);
  const rLiner = ramp(["#171b29", "#242b3f", "#343e59", "#485478", "#627098", "#8392ba", "#a8b6d6"]);
  const rBlue = ramp(["#1c5c9c", "#30a6f5", "#76d4ff", "#dbf4ff"]);
  const outD = hex("#11162a"), outM = hex("#263254"), outL = hex("#4c608f");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Rubber feet pads underneath base
  for (const [x0, x1] of [[30, 48], [116, 134]]) {
    for (let y = 131; y <= 135; y++) {
      for (let x = x0; x <= x1; x++) setB(x, y, rLiner[y === 131 ? 2 : 0]);
    }
  }

  // Plump rounded navy-blue & gray dome shell
  for (let y = 45; y <= 131; y++) {
    for (let x = 18; x <= 146; x++) {
      const nx = (x - 82) / 64;
      if (y < 95) {
        if (Math.hypot(nx, (y - 95) / 50) > 1.0) continue;
      } else {
        if (Math.abs(nx) > 1.0 - Math.max(0, (y - 117) * 0.014)) continue;
      }
      const ny = (y - 45) / 86;
      const spec = Math.exp(-Math.pow(nx + 0.30, 2) * 5 - Math.pow(ny - 0.14, 2) * 14) * 0.36;
      let v = 0.56 - Math.abs(nx) * 0.24 - ny * 0.32 + spec;
      // Lower gray outer bumper trim band
      if (y >= 112 && y <= 121) {
        const gv = 0.68 - Math.abs(nx) * 0.32 - (y - 112) / 9 * 0.28 + (y === 112 ? 0.16 : 0);
        setB(x, y, rGray[dIdx(gv, rGray.length, x, y)]);
        continue;
      }
      // Top front gray center control bridge strip
      if (y >= 46 && y <= 90 && Math.abs(x - 82) <= 8) {
        const bx = (x - 82) / 8;
        const gv = 0.72 - Math.abs(bx) * 0.22 - (y - 46) / 44 * 0.28 + (Math.abs(x - 82) === 8 ? -0.35 : 0);
        setB(x, y, rGray[dIdx(gv, rGray.length, x, y)]);
        continue;
      }
      // Subtle molded side seam lines
      if (y >= 78 && y <= 112 && (x === 23 || x === 141)) v = 0.10;
      if (y >= 78 && y <= 112 && x === 24) v += 0.16;
      setB(x, y, rNavy[dIdx(v, rNavy.length, x, y)]);
    }
  }

  // Subtle recessed mode buttons below LED
  for (const by of [76, 84]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3, dy / 2) > 1.0) continue;
        setB(82 + dx, by + dy, rGray[dy < 0 ? 1 : 4]);
      }
    }
  }

  // Static outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 118 || x > 136) ? outD : (y < 58 ? outL : outM);
      }
    }
  }
  for (let y = 128; y < 139; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  // Precompute foot insertion bay bezels
  const bayCenters = [50, 114];
  const bayPixels = [];
  for (let dy = -25; dy <= 25; dy++) {
    for (let dx = -23; dx <= 23; dx++) {
      const d = Math.hypot(dx / 22.4, dy / 24.4);
      if (d <= 1.0) bayPixels.push(dx, dy, d);
    }
  }
  for (const bx of bayCenters) {
    for (let k = 0; k < bayPixels.length; k += 3) {
      const dx = bayPixels[k], dy = bayPixels[k + 1], d = bayPixels[k + 2];
      if (d < 0.78) continue;
      const px = bx + dx, py = 91 + dy;
      const v = 0.68 - (dy / 24.4) * 0.34 - (dx / 22.4) * 0.14 + (d > 0.94 ? -0.32 : 0);
      bOut[py * S + px] = rGray[dIdx(v, rGray.length, px, py)];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const waveL = Math.sin(u * Math.PI * 2);
    const waveR = Math.sin(u * Math.PI * 2 + Math.PI);
    const ledPulse = 0.62 + 0.38 * Math.sin(u * Math.PI * 4);

    data.set(bOut);

    // Center bridge glowing blue power light
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        const px = 82 + dx, py = 65 + dy;
        if (d > 2.6) {
          if (((px + py) & 1) === 0) data[py * S + px] = rBlue[1];
        } else {
          data[py * S + px] = rBlue[dIdx(ledPulse - d * 0.18 + 0.25, rBlue.length, px, py)];
        }
      }
    }

    // Twin foot insertion bays with fabric-textured alternating kneading air cushions!
    const waves = [waveL, waveR];
    for (let bi = 0; bi < 2; bi++) {
      const bx = bayCenters[bi];
      const wv = waves[bi];
      const swellL = 3.8 + wv * 3.2;
      const swellR = 3.8 - wv * 3.2;
      for (let k = 0; k < bayPixels.length; k += 3) {
        const dx = bayPixels[k], dy = bayPixels[k + 1], d = bayPixels[k + 2];
        if (d >= 0.78) continue;
        const px = bx + dx, py = 91 + dy;
        const mesh = ((px + py) & 1) === 0 ? 0.04 : -0.04;
        let v = 0.16 - d * 0.10 + mesh;

        // Left, right, and lower bulging padded air-cushions moving rhythmically
        const dL = Math.hypot((dx + 12.2 - swellL * 0.62) / (8.2 + swellL * 0.45), (dy - 2) / 12.6);
        const dR = Math.hypot((dx - 12.2 + swellR * 0.62) / (8.2 + swellR * 0.45), (dy - 2) / 12.6);
        const dBot = Math.hypot(dx / 13.4, (dy - 13.2 + wv * 2.2) / (7.2 + Math.abs(wv) * 0.8));

        if (dL < 1.0) v = Math.max(v, 0.78 - dL * 0.56 - (dy / 18) * 0.10 + mesh * 1.4);
        if (dR < 1.0) v = Math.max(v, 0.74 - dR * 0.54 - (dy / 18) * 0.10 + mesh * 1.4);
        if (dBot < 1.0) v = Math.max(v, 0.72 - dBot * 0.50 + mesh * 1.4);

        data[py * S + px] = rLiner[dIdx(v, rLiner.length, px, py)];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return footmassager_hi;
},
function(){
const ledbeautymask_hi = (() => {
  // LED美顔マスク 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rMask = ramp(["#6e7894", "#8a94b0", "#a6b0ca", "#c2cae0", "#dadfee", "#eceff8", "#f7f8fc", "#ffffff"]);
  const rPink = ramp(["#9e2d68", "#d64890", "#f46cb0", "#ff9ed0", "#ffcce6", "#fff0f8"]);
  const rRed = ramp(["#881b28", "#c82c38", "#ee4852", "#ff7e80", "#ffb8b8", "#ffecec"]);
  const outD = hex("#261a2c"), outM = hex("#4c3c58"), outL = hex("#7a6886");

  // Precompute static mask geometry, base shading & LED rim mask
  const maskIdx = [];
  const maskRim = []; // 0 = white shell, 1 = rim intensity weight
  const maskShade = [];
  const occ = new Uint8Array(S * S);

  // Side temple strap tabs
  for (let y = 59; y <= 74; y++) {
    for (const sx of [29, 30, 31, 32, 132, 133, 134, 135]) {
      const i = y * S + sx;
      occ[i] = 1;
      maskIdx.push(i);
      maskRim.push(0);
      maskShade.push(clamp(0.45 - (y - 59) * 0.025 + (sx < 82 ? 0.08 : -0.06), 0, 1));
    }
  }

  for (let y = 19; y <= 145; y++) {
    const ny = (y - 78) / 64;
    if (ny < -0.92 || ny > 1.04) continue;
    const widthMod = ny < 0 ? 1.0 : 1.0 - ny * ny * 0.36;
    const halfW = 49.5 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * widthMod;
    if (halfW < 2) continue;
    for (let x = Math.round(82 - halfW); x <= Math.round(82 + halfW); x++) {
      const nx = (x - 82) / halfW;
      // Smooth hollow eye openings and mouth slit
      const dEyeL = Math.hypot((x - 61.5) / 14.2, (y - 66) / 7.8);
      const dEyeR = Math.hypot((x - 102.5) / 14.2, (y - 66) / 7.8);
      const dMouth = Math.hypot((x - 82) / 15.6, (y - 112) / 4.8);
      if (dEyeL < 0.88 || dEyeR < 0.88 || dMouth < 0.88) continue;

      // Sculpted futuristic ceramic-white facial contours
      const noseRidge = Math.exp(-Math.pow((x - 82) / 7.5, 2)) * (y > 62 && y < 100 ? 0.28 : 0);
      const noseShade = (Math.exp(-Math.pow((Math.abs(x - 82) - 8.5) / 2.6, 2)) * (y > 68 && y < 98 ? -0.18 : 0))
        + (Math.exp(-Math.pow((y - 101) / 2.4, 2)) * Math.max(0, 1 - Math.abs(x - 82) / 7) * -0.26);
      const forehead = Math.exp(-Math.pow(nx * 1.4, 2) - Math.pow((ny + 0.56) * 2.5, 2)) * 0.28;
      const cheekL = Math.exp(-Math.pow((x - 53) / 11, 2) - Math.pow((y - 84) / 12, 2)) * 0.22;
      const cheekR = Math.exp(-Math.pow((x - 111) / 11, 2) - Math.pow((y - 84) / 12, 2)) * 0.14;
      const sideFall = Math.pow(Math.abs(nx), 2.2) * 0.44;
      const chinShade = Math.max(0, ny - 0.55) * 0.34;
      const baseV = clamp(0.66 - nx * 0.10 + noseRidge + noseShade + forehead + cheekL + cheekR - sideFall - chinShade, 0.12, 1.0);

      // Inner LED glow band hugging mask contour, eyes, and mouth
      const outerProx = Math.max(Math.abs(nx) - 0.84, -ny - 0.78, ny - 0.88) * 6.2;
      const eyeProx = 1.28 - Math.min(dEyeL, dEyeR);
      const mouthProx = 1.32 - dMouth;
      const rimW = clamp(Math.max(outerProx, eyeProx * 2.4, mouthProx * 2.2), 0, 1);

      const i = y * S + x;
      occ[i] = 1;
      maskIdx.push(i);
      maskRim.push(rimW);
      maskShade.push(baseV);
    }
  }

  // Precompute selective outline pixels
  const outIdx = [];
  const outCol = [];
  for (let y = 5; y < S - 5; y++) {
    const r = y * S;
    for (let x = 5; x < S - 5; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        outIdx.push(i);
        outCol.push((y > 122 || x > 118) ? outD : (y < 42 ? outL : outM));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const isRed = u >= 0.5;
    const phase = (u * 2) % 1;
    const intensity = Math.sin(phase * Math.PI);
    const rGlow = isRed ? rRed : rPink;

    data.fill(0);
    for (let k = 0; k < maskIdx.length; k++) {
      const i = maskIdx[k];
      const px = i % S, py = (i / S) | 0;
      const rw = maskRim[k];
      if (rw > 0.08) {
        const g = clamp(rw * 0.65 + intensity * 0.58 - 0.14, 0, 1);
        data[i] = rGlow[dIdx(g, rGlow.length, px, py)];
      } else {
        data[i] = rMask[dIdx(maskShade[k], rMask.length, px, py)];
      }
    }

    // Crisp outline
    for (let k = 0; k < outIdx.length; k++) data[outIdx[k]] = outCol[k];

    // Soft outer glowing halo sparkles (no black outline)
    if (intensity > 0.22) {
      const dots = 24;
      for (let p = 0; p < dots; p++) {
        const a = (p / dots) * Math.PI * 2;
        const rx = 49.5 + intensity * 5.2;
        const ry = 63.0 + intensity * 3.4;
        const gx = Math.round(82 + Math.cos(a) * rx);
        const gy = Math.round(78 + Math.sin(a) * ry);
        if (gx < 10 || gx >= S - 10 || gy < 10 || gy >= S - 10) continue;
        if (intensity < 0.55 && (p & 1) === 1) continue;
        const c = rGlow[intensity > 0.72 ? 4 : 2];
        data[gy * S + gx] = c;
        if (intensity > 0.65) {
          data[gy * S + (gx + 1)] = rGlow[3];
          data[(gy + 1) * S + gx] = rGlow[3];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ledbeautymask_hi;
},
function(){
const heatedeyemask_hi = (() => {
  // ホットアイマスク家電 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rLav = ramp(["#644c8c", "#7f66a8", "#9d85c4", "#baa4db", "#d3c2ec", "#e8dcf8", "#f7f0ff", "#ffffff"]);
  const rGlow = ramp(["#f0803c", "#ff9e58", "#ffc080", "#ffdea8", "#fff3d6"]);
  const rBtn = ramp(["#342c44", "#4f4466", "#73648f", "#b2a4cb", "#e6ddf5"]);
  const outD = hex("#241834"), outM = hex("#4c3a66"), outL = hex("#7e6a9c");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);

  // Soft curved elastic head strap looping gently behind left/right sides
  for (let x = 25; x <= 139; x++) {
    const k = (x - 82) / 57;
    const archY = Math.round(57 - (1 - k * k) * 21);
    for (let dy = 0; dy <= 6; dy++) {
      const i = (archY + dy) * S + x;
      occ[i] = 1;
      const weave = ((x + dy) & 1) === 0 ? 0.04 : -0.04;
      col[i] = rLav[dIdx(0.42 - (dy / 6) * 0.28 + weave, rLav.length, x, archY + dy)];
    }
  }

  // Plump quilted pale-lavender mask base contour
  const maskPts = [];
  for (let y = 47; y <= 122; y++) {
    for (let x = 18; x <= 146; x++) {
      const nx = (x - 82) / 63.5;
      if (Math.abs(nx) > 1.0) continue;
      const top = 60 - Math.cos(nx * 1.45) * 10.5 + Math.cos(nx * Math.PI * 2) * 2.0;
      const noseDip = Math.exp(-nx * nx * 16) * 19.6;
      const bot = 112 - nx * nx * 15.0 - noseDip;
      if (y < top || y > bot) continue;
      const yn = (y - top) / Math.max(1, bot - top);
      // Soft pillowy cloth bump over left & right eye pockets + fine linen weave
      const weave = ((x ^ y) & 1) === 0 ? 0.025 : -0.025;
      const puffL = Math.exp(-Math.pow((x - 56) / 22, 2) - Math.pow((y - 83) / 14, 2)) * 0.24;
      const puffR = Math.exp(-Math.pow((x - 108) / 22, 2) - Math.pow((y - 83) / 14, 2)) * 0.16;
      let v = 0.62 - yn * 0.28 - Math.pow(Math.abs(nx), 2) * 0.16 + puffL + puffR + weave;
      // Stitched quilted piping rim around perimeter
      const isPiping = y < top + 3.4 || y > bot - 3.4 || Math.abs(nx) > 0.94;
      if (isPiping) {
        v = ((x + y) % 5 < 2) ? 0.18 : 0.44;
      }
      const i = y * S + x;
      occ[i] = 1;
      col[i] = rLav[dIdx(v, rLav.length, x, y)];
      if (!isPiping) maskPts.push(x, y, v);
    }
  }

  // Build selective outline
  for (let y = 5; y < S - 5; y++) {
    const r = y * S;
    for (let x = 5; x < S - 5; x++) {
      const i = r + x;
      if (occ[i]) { bOut[i] = col[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        bOut[i] = (y > 102 || x > 134) ? outD : (y < 52 ? outL : outM);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    data.set(bOut);

    // Warm orange heat glow pulsing softly across twin eye cushions
    const reach = 0.44 + pulse * 0.68;
    for (let k = 0; k < maskPts.length; k += 3) {
      const px = maskPts[k], py = maskPts[k + 1];
      const dL = Math.hypot((px - 57) / 24.5, (py - 83) / 17.5);
      const dR = Math.hypot((px - 107) / 24.5, (py - 83) / 17.5);
      const dEye = Math.min(dL, dR);
      if (dEye < reach) {
        const g = clamp(1.0 - (dEye / reach) + (pulse * 0.28 - 0.14), 0, 1);
        const idx = py * S + px;
        if (dEye > reach * 0.78 && ((px + py) & 1) === 0) continue; // soft feathered Bayer edge
        data[idx] = rGlow[dIdx(g, rGlow.length, px, py)];
      }
    }

    // Small round power button module on right end
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.2) continue;
        const px = 130 + dx, py = 83 + dy;
        if (d > 5.2) data[py * S + px] = rBtn[dx + dy < 0 ? 1 : 0];
        else data[py * S + px] = rBtn[dIdx(0.72 - (dx + dy) * 0.08, rBtn.length, px, py)];
      }
    }
    // Tiny orange indicator dot in button center
    const lCol = pulse > 0.35 ? rGlow[3] : rGlow[0];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        data[(83 + dy) * S + (130 + dx)] = (dx === 0 && dy === 0 && pulse > 0.6) ? rGlow[4] : lCol;
      }
    }

    // Soft radiating warm shimmer arcs above & below eye cushions (no black outline)
    if (pulse > 0.28) {
      const rOff = Math.round(pulse * 8);
      for (const cx of [57, 107]) {
        for (let dx = -8; dx <= 8; dx++) {
          const arc = Math.round((dx * dx) / 28);
          const pyTop = 41 - rOff + arc;
          const pyBot = 123 + rOff - arc;
          const c = pulse > 0.70 ? rGlow[3] : rGlow[1];
          if (((dx + rOff) & 1) === 0 || pulse > 0.65) {
            if (pyTop >= 18) {
              data[pyTop * S + (cx + dx)] = c;
              data[(pyTop + 1) * S + (cx + dx)] = rGlow[2];
            }
            if (pyBot <= 146) {
              data[pyBot * S + (cx + dx)] = rGlow[1];
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return heatedeyemask_hi;
},
function(){
const soundconsole_hi = (() => {
  // ミキシングコンソール 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2c", "#242b3f", "#323c55", "#465372", "#627296", "#8c9ec0"]);
  const rSilver = ramp(["#475268", "#6b7a96", "#96a5be", "#c2cedf", "#e8eef8", "#ffffff"]);
  const rRed = ramp(["#6e1824", "#c42c3a", "#ee4854", "#ff8e96", "#ffd8da"]);
  const rYel = ramp(["#7a5412", "#c8901e", "#f7c438", "#ffe47a", "#fff6cc"]);
  const rCyan = ramp(["#164d78", "#2682be", "#44b8f8", "#9ae0ff", "#e2f7ff"]);
  const rGrn = ramp(["#165432", "#26964c", "#42d86e", "#94f6ae", "#dcffe4"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Angled tabletop console body (3/4 trapezoid perspective)
  for (let y = 32; y <= 134; y++) {
    const k = (y - 32) / 102;
    const xL = Math.round(25 - k * 8);
    const xR = Math.round(139 + k * 8);
    for (let x = xL; x <= xR; x++) {
      const micro = (hash2(x, y) - 0.5) * 0.04;
      let v = 0.38 - k * 0.14 + micro;
      if (y <= 36) v = 0.62 - (y - 32) * 0.05;
      else if (x <= xL + 3 || x >= xR - 3) v = 0.52 - (x >= xR - 3 ? 0.18 : 0);
      if (y >= 120) v = 0.16 - (y - 120) / 14 * 0.08;
      if (y === 118) v = 0.72; // crisp beveled front lip
      if (y === 119) v = 0.28;
      // Channel divider seam between rotary knobs and faders
      if (y === 79) v = 0.08;
      if (y === 80) v = 0.58;
      // Subtle molded cheek panels left/right
      if (x <= xL + 6 || x >= xR - 6) v += 0.08;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Channel vertical hairline dividers
  for (let ch = 0; ch < 5; ch++) {
    const dx = 46 + ch * 18.5;
    for (let y = 39; y <= 114; y++) {
      const x = Math.round(dx);
      if (y !== 79 && y !== 80) setB(x, y, rBody[0]);
    }
  }

  // Rotary knob drawing helper with color cap + pointer tick
  function drawKnob(cx, cy, rampC, angle) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.0) continue;
        const px = cx + dx, py = cy + dy;
        if (d > 4.6) {
          setB(px, py, rBody[dy > 1 ? 0 : 4]);
        } else {
          const v = 0.68 - (dx + dy) * 0.08 - (d / 5) * 0.12;
          setB(px, py, rampC[dIdx(v, rampC.length, px, py)]);
        }
      }
    }
    // White indicator stripe pointing to angle
    const ix = Math.round(cx + Math.cos(angle) * 3.0);
    const iy = Math.round(cy + Math.sin(angle) * 3.0);
    setB(ix, iy, rBody[0]);
    setB(cx, cy, rampC[4]);
  }

  const knobColors = [rRed, rYel, rCyan, rGrn, rRed];
  for (let ch = 0; ch < 5; ch++) {
    const kx = Math.round(37 + ch * 18.5);
    drawKnob(kx, 48, knobColors[ch], -1.8 + ch * 0.35);
    drawKnob(kx, 66, knobColors[(ch + 2) % 5], -1.2 - ch * 0.25);
  }

  // Dark inset bezel around stereo VU LED meter upper-right
  for (let y = 39; y <= 75; y++) {
    for (let x = 123; x <= 143; x++) {
      setB(x, y, rBody[y === 39 || x === 123 ? 0 : 1]);
    }
  }

  // 6 Vertical fader tracks & dB tick marks (lower deck)
  const faderX = [31, 49, 68, 91, 110, 128];
  for (let i = 0; i < 6; i++) {
    const fx = faderX[i];
    for (let y = 85; y <= 114; y++) {
      setB(fx, y, rBody[0]);
      setB(fx + 1, y, rBody[0]);
      setB(fx + 2, y, rBody[1]);
      if ((y - 85) % 4 === 0) {
        setB(fx - 4, y, rSilver[2]); setB(fx - 3, y, rSilver[2]);
        setB(fx + 5, y, rSilver[2]); setB(fx + 6, y, rSilver[2]);
      }
    }
  }

  // Tiny corner screws on front apron
  for (const sx of [25, 139]) {
    setB(sx, 127, rSilver[3]); setB(sx + 1, 127, rSilver[1]);
  }

  // Build selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 118 || x > 142) ? outD : (y < 36 ? outL : outM);
      }
    }
  }
  for (let y = 132; y < 140; y++) {
    for (let x = 15; x < 149; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  const faderBase = [103, 96, 98, 102, 92, 105];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(bOut);

    // Stereo green / yellow / red VU meter LEDs dancing lively
    const lvL = 3 + Math.round((Math.sin(u * Math.PI * 6) * 0.5 + 0.5) * 5);
    const lvR = 2 + Math.round((Math.sin(u * Math.PI * 6 + 1.1) * 0.5 + 0.5) * 6);
    for (let i = 0; i < 8; i++) {
      const my = 71 - i * 4;
      const rCol = i < 4 ? rGrn : i < 6 ? rYel : rRed;
      const onL = i < lvL, onR = i < lvR;
      const cL = onL ? (i === lvL - 1 ? rCol[3] : rCol[2]) : rBody[0];
      const cR = onR ? (i === lvR - 1 ? rCol[3] : rCol[2]) : rBody[0];
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          data[(my + dy) * S + (126 + dx)] = (onL && dx === 0 && dy === 0) ? rCol[4] : cL;
          data[(my + dy) * S + (135 + dx)] = (onR && dx === 0 && dy === 0) ? rCol[4] : cR;
        }
      }
    }

    // 6 Fader caps; middle two glide smoothly up & down
    for (let i = 0; i < 6; i++) {
      const fx = faderX[i];
      let fy = faderBase[i];
      if (i === 2) fy = Math.round(100 + Math.sin(u * Math.PI * 2) * 10.2);
      if (i === 3) fy = Math.round(100 - Math.sin(u * Math.PI * 2 + 0.6) * 10.2);
      const active = i === 2 || i === 3;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 7; dx++) {
          const px = fx + dx, py = fy + dy;
          let c;
          if (dy === -3) c = active ? rSilver[5] : rSilver[4];
          else if (dy === 3) c = rSilver[0];
          else if (dy === 0) c = (dx >= -3 && dx <= 5) ? rBody[0] : rSilver[2];
          else c = rSilver[dy < 0 ? 4 : 2];
          data[py * S + px] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return soundconsole_hi;
},
function(){
const micboomarm_hi = (() => {
  // マイクアームとポップガード 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rArm = ramp(["#111420", "#1c2132", "#293148", "#3a4562", "#515f82", "#7282a6"]);
  const rSilver = ramp(["#475268", "#65748e", "#8797b2", "#aebcce", "#d4dfee", "#f2f6fc", "#ffffff"]);
  const rMesh = ramp(["#121622", "#1e2434", "#2e374e", "#44506d"]);
  const rRed = ramp(["#6e1620", "#d42b38", "#f64c56", "#ff8e94", "#ffdcd8"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  function setP(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  function drawBar(x0, y0, x1, y1, r, rList = rArm) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2);
    const ir = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const v = 0.50 - ((dx + dy) / (r * 2.2)) * 0.65;
          setP(Math.round(cx + dx), Math.round(cy + dy), rList[dIdx(v, rList.length, Math.round(cx + dx), Math.round(cy + dy))]);
        }
      }
    }
  }

  function drawJoint(cx, cy, r) {
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (d < r * 0.42) setP(px, py, rSilver[dIdx(0.76 - (dx + dy) * 0.14, rSilver.length, px, py)]);
        else setP(px, py, rArm[dIdx(0.45 - (dx + dy) * 0.08, rArm.length, px, py)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bounce = Math.sin(u * Math.PI * 2) * 3.6;
    const ledOn = Math.sin(u * Math.PI * 4) > -0.15;

    occ.fill(0);

    // Desk C-clamp mount base bottom-left
    for (let y = 117; y <= 143; y++) {
      for (let x = 23; x <= 46; x++) {
        const nx = (x - 23) / 23, ny = (y - 117) / 26;
        let v = 0.42 - ny * 0.24 - nx * 0.14;
        if (y <= 120) v = 0.65;
        if (y >= 124 && y <= 134 && x <= 32) {
          // Silver tightening knob bar
          setP(x, y, rSilver[dIdx(0.68 - (y - 124) / 10 * 0.48, rSilver.length, x, y)]);
          continue;
        }
        setP(x, y, rArm[dIdx(v, rArm.length, x, y)]);
      }
    }

    // Twin scissor lower boom struts & tension spring rising to elbow
    const ex = 62, ey = 32 + bounce * 0.4;
    drawBar(32, 117, ex - 5, ey, 3.0);
    drawBar(42, 117, ex + 4, ey + 7, 3.0);
    // Fine steel tension coil spring bridging scissor rails
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const sx = Math.round(35 + (ex - 35) * k);
      const sy = Math.round(108 + (ey + 12 - 108) * k);
      const c = (s & 1) === 0 ? rSilver[4] : rSilver[1];
      setP(sx, sy, c); setP(sx + 1, sy, c);
    }
    drawJoint(37, 117, 6.4);
    drawJoint(ex, ey + 2, 7.0);

    // Upper boom arm angling right to mic tip
    const tx = 100, ty = 48 + bounce;
    drawBar(ex, ey + 2, tx, ty, 4.4);
    drawJoint(tx, ty, 6.0);

    // Suspended shock-mount stem & studio condenser microphone
    const mx = tx, my = Math.round(ty + 32);
    drawBar(tx, ty + 4, mx, my - 19, 2.5, rSilver);

    // Gooseneck stem connecting upper arm down around to round pop guard filter
    const px = 132, py = Math.round(105 + bounce * 1.1);
    drawBar(tx - 13, ty - 2, tx - 9, py + 24, 2.1);
    drawBar(tx - 9, py + 24, px - 12, py + 11, 2.1);

    // Sleek black condenser microphone body with chrome grille basket
    for (let y = my - 21; y <= my + 26; y++) {
      for (let x = mx - 10; x <= mx + 10; x++) {
        const nx = (x - mx) / 10;
        if (y >= my + 8) {
          // Fine crisscross steel wire-mesh mic capsule grille
          const weave = ((x + y) & 1) === 0;
          const v = 0.56 - nx * 0.36 + (weave ? 0.16 : -0.18);
          setP(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.25)]);
        } else {
          // Satin matte-black cylindrical body
          const sheen = Math.exp(-Math.pow((nx + 0.45) * 3.0, 2)) * 0.40;
          const v = 0.34 - nx * 0.22 + sheen;
          setP(x, y, rArm[dIdx(v, rArm.length, x, y)]);
        }
      }
    }
    // Chrome center band dividing body & capsule grille
    for (let x = mx - 10; x <= mx + 10; x++) {
      const nx = (x - mx) / 10;
      setP(x, my + 7, rSilver[dIdx(0.68 - nx * 0.32, rSilver.length, x, my + 7)]);
      setP(x, my + 8, rSilver[dIdx(0.42 - nx * 0.28, rSilver.length, x, my + 8)]);
    }

    // Shock-mount outer brushed silver suspension ring & elastic bands
    for (let dx = -16; dx <= 16; dx++) {
      const vTop = 0.72 - (dx / 16) * 0.28;
      for (let dy = -1; dy <= 1; dy++) {
        setP(mx + dx, my - 5 + dy, rSilver[dIdx(vTop, rSilver.length, mx + dx, my - 5 + dy)]);
        setP(mx + dx, my + 4 + dy, rSilver[dIdx(vTop - 0.18, rSilver.length, mx + dx, my + 4 + dy)]);
      }
    }
    for (let dy = -7; dy <= 6; dy++) {
      setP(mx - 16, my + dy, rSilver[4]); setP(mx - 15, my + dy, rSilver[3]);
      setP(mx + 15, my + dy, rSilver[2]); setP(mx + 16, my + dy, rSilver[1]);
    }

    // Pulsing red recording LED on mic front
    const lx = mx + 3, ly = my - 9;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.3) continue;
        setP(lx + dx, ly + dy, ledOn ? rRed[d < 1.0 ? 4 : dx + dy < 0 ? 3 : 2] : rRed[0]);
      }
    }

    // Round black dual-layer mesh pop guard filter
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 19.6) continue;
        const gx = px + dx, gy = py + dy;
        if (d >= 15.8) {
          const v = 0.42 - ((dx + dy) / 26) * 0.36;
          setP(gx, gy, rArm[dIdx(v, rArm.length, gx, gy)]);
        } else {
          // Fine nylon mesh screen pattern with faint diagonal sheen
          const mesh = ((gx + gy) & 1) === 0 && ((gx - gy) & 1) === 0;
          const sheen = Math.exp(-Math.pow((dx + dy + 6) / 10, 2)) * 0.18;
          const v = (mesh ? 0.56 : 0.18) + sheen;
          setP(gx, gy, rMesh[dIdx(v, rMesh.length, gx, gy, 0.18)]);
        }
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 142) ? outD : (y < 38 ? outL : outM);
        }
      }
    }
    for (let y = 138; y < 149; y++) {
      for (let x = 20; x < 52; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return micboomarm_hi;
},
function(){
const shotgunmic_hi = (() => {
  // ショットガンマイク 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rMount = ramp(["#111420", "#1c2232", "#2b334a", "#3e4866", "#586688", "#8090b2"]);
  const rSilver = ramp(["#4e5970", "#72809c", "#9caac2", "#cad5e6", "#eef3fa"]);
  const rFur = ramp(["#3f4656", "#576072", "#707a8e", "#8c96aa", "#a8b2c5", "#c4cde0", "#dfe5f0", "#f4f7fc"]);
  const rGrn = ramp(["#16482b", "#269a50", "#46e074", "#b0ffc4"]);
  const outD = hex("#0d101c"), outM = hex("#262e44"), outL = hex("#525e7a");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Cold-shoe base & knurled locking thumbscrew wheel underneath
  for (let y = 117; y <= 126; y++) {
    for (let x = 52; x <= 94; x++) {
      setB(x, y, rMount[dIdx(y <= 119 ? 0.62 : y >= 124 ? 0.16 : 0.34, rMount.length, x, y)]);
    }
  }
  for (let y = 107; y <= 116; y++) {
    for (let x = 64; x <= 82; x++) {
      const knurl = (x & 3) < 2 ? 0.56 : 0.14;
      setB(x, y, rMount[dIdx(knurl - (y - 107) * 0.02, rMount.length, x, y)]);
    }
  }

  // Lyre shock-absorption suspension curved arms rising to cradle mic barrel
  for (const ax of [55, 87]) {
    for (let y = 66; y <= 107; y++) {
      const k = (y - 66) / 41;
      const curve = Math.sin(k * Math.PI) * 8.5;
      for (let d = 0; d < 4; d++) {
        setB(Math.round(ax + curve + d), y, rMount[dIdx(0.45 - d * 0.12, rMount.length, Math.round(ax + curve + d), y)]);
        setB(Math.round(ax - curve + 7 + d), y, rMount[dIdx(0.45 - d * 0.12, rMount.length, Math.round(ax - curve + 7 + d), y)]);
      }
    }
    // Rubber cradle ring wrapping barrel
    for (let y = 57; y <= 84; y++) {
      for (let d = 0; d < 6; d++) {
        setB(ax + 2 + d, y, rMount[dIdx(0.48 - Math.abs(d - 2.5) * 0.12, rMount.length, ax + 2 + d, y)]);
      }
    }
  }

  // Rear dark cylindrical metal mic barrel on left
  for (let y = 61; y <= 81; y++) {
    const ny = (y - 61) / 20;
    for (let x = 20; x <= 60; x++) {
      const sheen = Math.exp(-Math.pow((ny - 0.24) * 4.0, 2)) * 0.34;
      const isTrim = x <= 22 || (x >= 26 && x <= 28);
      if (isTrim) {
        setB(x, y, rSilver[dIdx(0.62 - ny * 0.44 + sheen, rSilver.length, x, y)]);
      } else {
        setB(x, y, rMount[dIdx(0.40 - ny * 0.32 + sheen, rMount.length, x, y)]);
      }
    }
  }

  // Black collar ring dividing rear metal body and wind muff
  for (let y = 56; y <= 86; y++) {
    const ny = (y - 56) / 30;
    for (let x = 55; x <= 61; x++) {
      const v = 0.42 - ny * 0.30 + (x === 58 ? 0.20 : 0);
      setB(x, y, rMount[dIdx(v, rMount.length, x, y)]);
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 18) < 11;
    const sheenX = 64 + ((u * 80) % 80);

    occ.set(bOcc);
    col.set(bCol);

    // Blinking green status LED on rear barrel
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        col[(69 + dy) * S + (38 + dx)] = ledOn ? rGrn[dx === 0 && dy === 0 ? 3 : 2] : rGrn[0];
      }
    }

    // Fluffy gray deadcat wind-muff stretching right with silky fur tufts & gliding sheen
    for (let x = 58; x <= 145; x++) {
      const k = (x - 58) / 87;
      const cap = k > 0.80 ? Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.80) / 0.20, 2))) : 1.0;
      const baseR = 22.0 * cap;
      const waveT = Math.sin(u * Math.PI * 2 + x * 0.28) * 1.9;
      const waveB = Math.sin(u * Math.PI * 2 + x * 0.31 + 1.5) * 1.9;
      const tuftTop = (hash2(x >> 1, 3) * 4.8) + waveT;
      const tuftBot = (hash2(x >> 1, 9) * 4.8) + waveB;
      const yTop = Math.round(71 - baseR - tuftTop);
      const yBot = Math.round(71 + baseR + tuftBot);
      for (let y = yTop; y <= yBot; y++) {
        if (y < 14 || y >= S - 14) continue;
        const ny = (y - 71) / Math.max(1, baseR + 2);
        // Layered flowing directional fur strand noise
        const strand = hash2(Math.floor(x * 0.55 + Math.sin(y * 0.35) * 1.5), Math.floor(y * 0.9));
        const micro = (hash2(x, y) - 0.5) * 0.14;
        const sheen = Math.exp(-Math.pow((x - sheenX) / 10, 2)) * (ny < 0.22 ? 0.32 : 0.08);
        let v = 0.52 - ny * 0.34 + (strand - 0.5) * 0.34 + micro + sheen;
        if (y <= yTop + 1) v += 0.12;
        if (y >= yBot - 1) v -= 0.16;
        const idx = y * S + x;
        occ[idx] = 1;
        col[idx] = rFur[dIdx(v, rFur.length, x, y)];
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 118 || x > 140) ? outD : (y < 52 ? outL : outM);
        }
      }
    }
    for (let y = 122; y < 132; y++) {
      for (let x = 48; x < 98; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shotgunmic_hi;
},
function(){
const lavaliermic_hi = (() => {
  // ピンマイク 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2c", "#242b3f", "#333d56", "#485574", "#647498", "#94a4c4"]);
  const rSilver = ramp(["#4e5970", "#72809c", "#98a6c0", "#c2cee0", "#e6eef8", "#ffffff"]);
  const rBlue = ramp(["#15335c", "#2160a8", "#36a6ff", "#96dcff", "#e8f8ff"]);
  const rScreen = ramp(["#101a2e", "#192a46", "#253f64"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#475372");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Short vertical stub antenna on transmitter
  for (let y = 19; y <= 55; y++) {
    const w = y < 24 ? 2 : 3;
    for (let x = 41; x <= 41 + w; x++) {
      setB(x, y, rBody[dIdx(0.48 - ((x - 41) / w) * 0.34, rBody.length, x, y)]);
    }
  }
  // Smooth connecting cord looping cleanly between transmitter jack & lapel mic
  for (let i = 0; i <= 160; i++) {
    const k = i / 160;
    const ik = 1 - k;
    const px = ik * ik * 62 + 2 * ik * k * 96 + k * k * 124;
    const py = ik * ik * 53 + 2 * ik * k * 155 + k * k * 101;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) > 2.1) continue;
        setB(Math.round(px + dx), Math.round(py + dy), rBody[dy < 0 ? 3 : 1]);
      }
    }
  }

  // Silver belt clip tab peeking on left side of transmitter
  for (let y = 71; y <= 106; y++) {
    for (let x = 21; x <= 25; x++) {
      setB(x, y, rSilver[dIdx(0.68 - (x - 21) * 0.14 - (y - 71) / 35 * 0.18, rSilver.length, x, y)]);
    }
  }

  // Rounded matte-black wireless transmitter pack (left)
  for (let y = 52; y <= 126; y++) {
    for (let x = 26; x <= 76; x++) {
      const dx = Math.max(0, 34 - x, x - 68);
      const dy = Math.max(0, 60 - y, y - 118);
      if (Math.hypot(dx, dy) > 8.2) continue;
      const nx = (x - 51) / 25, ny = (y - 89) / 37;
      let v = 0.36 - nx * 0.14 - ny * 0.14 + (hash2(x, y) - 0.5) * 0.04;
      if (y <= 55 || x <= 29) v = 0.62 - Math.max(0, nx) * 0.20;
      if (y >= 122 || x >= 73) v = 0.12;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Recessed OLED status panel bezel
  for (let y = 71; y <= 88; y++) {
    for (let x = 35; x <= 67; x++) {
      setB(x, y, (y === 71 || x === 35) ? rBody[0] : (y === 88 || x === 67) ? rBody[5] : rScreen[1]);
    }
  }

  // Subtle power/mute button lower front
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 3.2) continue;
      setB(51 + dx, 106 + dy, rSilver[dIdx(d > 2.2 ? 0.2 : 0.65 - (dx + dy) * 0.1, rSilver.length, 51 + dx, 106 + dy)]);
    }
  }

  // Clip-on lavalier microphone on right with spring alligator clip
  for (let y = 85; y <= 106; y++) {
    for (let d = 0; d < 4; d++) {
      setB(110 + d, y, rSilver[dIdx(0.72 - d * 0.14, rSilver.length, 110 + d, y)]);
      setB(134 + d, y, rSilver[dIdx(0.54 - d * 0.14, rSilver.length, 134 + d, y)]);
    }
  }
  for (let y = 91; y <= 95; y++) {
    for (let x = 110; x <= 137; x++) setB(x, y, rSilver[dIdx(0.78 - (y - 91) * 0.16, rSilver.length, x, y)]);
  }
  for (let y = 75; y <= 91; y++) {
    for (let x = 121; x <= 127; x++) setB(x, y, rBody[dIdx(0.45 - (x - 121) * 0.08, rBody.length, x, y)]);
  }

  // Round black lavalier mic head capsule with fine silver ring & mesh grille
  for (let dy = -14; dy <= 14; dy++) {
    for (let dx = -14; dx <= 14; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 14.2) continue;
      const px = 124 + dx, py = 62 + dy;
      if (d >= 10.6) {
        const v = 0.66 - (dx + dy) * 0.032;
        setB(px, py, rSilver[dIdx(v, rSilver.length, px, py)]);
      } else {
        const mesh = ((px + py) & 1) === 0 && ((px - py) & 1) === 0;
        const v = (mesh ? 0.50 : 0.14) - (dx + dy) * 0.025;
        setB(px, py, rBody[dIdx(v, rBody.length, px, py, 0.22)]);
      }
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 120 || x > 132) ? outD : (y < 32 ? outL : outM);
      }
    }
  }
  for (let y = 122; y < 146; y++) {
    for (let x = 22; x < 130; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const glint = Math.max(0, Math.sin(u * Math.PI * 4));
    data.set(bOut);

    // Subtle animated audio meter bar on tiny OLED screen
    for (let x = 40; x <= 62; x += 2) {
      const active = Math.abs(Math.sin(u * Math.PI * 4 + x * 0.45)) > 0.32;
      const c = active ? rBlue[2] : rScreen[2];
      for (let y = 78; y <= 81; y++) data[y * S + x] = c;
    }

    // Blinking blue wireless link LED on transmitter
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        data[(60 + dy) * S + (60 + dx)] = ledOn ? rBlue[dx === 0 && dy === 0 ? 4 : 2] : rBlue[0];
      }
    }

    // Crisp 4-point specular glint sparkling on mic head rim
    if (glint > 0.20) {
      const gx = 113, gy = 53;
      const span = glint > 0.72 ? 5 : glint > 0.45 ? 3 : 2;
      data[gy * S + gx] = rSilver[5];
      for (let i = 1; i <= span; i++) {
        const c = i < span ? rBlue[3] : rBlue[2];
        data[gy * S + (gx + i)] = c;
        data[gy * S + (gx - i)] = c;
        data[(gy + i) * S + gx] = c;
        data[(gy - i) * S + gx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lavaliermic_hi;
},
function(){
const fieldrecorder_hi = (() => {
  // ハンディPCMレコーダー 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2c", "#242b3f", "#333d56", "#485574", "#647498", "#8fa0c2"]);
  const rSilver = ramp(["#475268", "#65748e", "#8897b2", "#aebcce", "#d3dfee", "#f1f6fc", "#ffffff"]);
  const rLcd = ramp(["#0e2444", "#163b6b", "#2264a8", "#3ea8f6", "#96dfff", "#e2f8ff"]);
  const rRed = ramp(["#6a1620", "#c82634", "#f03e48", "#ff8488", "#ffdad8"]);
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Twin V-crossed silver wire-mesh XY capsule microphones on top
  function drawCapsule(side) {
    for (let i = 0; i <= 36; i++) {
      const k = i / 36;
      const cx = 82 + side * (11 + k * 33);
      const cy = 55 - k * 31;
      const rad = i < 10 ? 7.6 : 9.6;
      const ir = Math.ceil(rad);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (i < 10) {
            setB(px, py, rBody[dIdx(0.42 - (dx + dy) * 0.04, rBody.length, px, py)]);
          } else {
            const mesh = ((px + py) & 1) === 0 && ((px - py) & 1) === 0;
            const rim = d > rad - 1.8 ? 0.14 : 0;
            const v = (mesh ? 0.68 : 0.24) - (dy * 0.03 + dx * side * 0.025) + rim;
            setB(px, py, rSilver[dIdx(v, rSilver.length, px, py, 0.22)]);
          }
        }
      }
    }
  }
  drawCapsule(-1);
  drawCapsule(1);

  // Brushed silver mounting bridge bar between capsules
  for (let y = 47; y <= 55; y++) {
    const ny = (y - 47) / 8;
    for (let x = 57; x <= 107; x++) {
      const v = 0.72 - ny * 0.56 + (x < 70 ? 0.12 : 0);
      setB(x, y, rSilver[dIdx(v, rSilver.length, x, y)]);
    }
  }

  // Compact matte-black handheld recorder body
  for (let y = 55; y <= 145; y++) {
    for (let x = 48; x <= 116; x++) {
      const dx = Math.max(0, 56 - x, x - 108);
      const dy = Math.max(0, 63 - y, y - 137);
      if (Math.hypot(dx, dy) > 9.4) continue;
      const nx = (x - 82) / 34, ny = (y - 100) / 45;
      let v = 0.36 - nx * 0.16 - ny * 0.12 + (hash2(x, y) - 0.5) * 0.04;
      if (x <= 51 || y <= 58) v = 0.62 - Math.max(0, nx) * 0.20;
      if (x >= 113 || y >= 141) v = 0.12;
      // Subtle molded thumb grip notches on sides
      if (y >= 100 && y <= 126 && (x <= 49 || x >= 115)) v = 0.10;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Blue LCD screen bezel
  for (let y = 63; y <= 92; y++) {
    for (let x = 56; x <= 108; x++) {
      if (y === 63 || x === 56) setB(x, y, rBody[0]);
      else if (y === 92 || x === 108) setB(x, y, rBody[5]);
      else setB(x, y, rLcd[dIdx(0.22 - (y - 64) / 28 * 0.12, rLcd.length, x, y)]);
    }
  }

  // Central round transport button pad with red REC button core
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 7.6) continue;
      const px = 82 + dx, py = 119 + dy;
      if (d < 3.4) setB(px, py, rRed[dIdx(0.68 - (dx + dy) * 0.10, rRed.length, px, py)]);
      else setB(px, py, rSilver[dIdx(0.56 - (dx + dy) * 0.05, rSilver.length, px, py)]);
    }
  }

  // Small silver function buttons flanking transport pad
  for (const bx of [60, 99]) {
    for (const by of [113, 123]) {
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          setB(bx + dx, by + dy, rSilver[dy === 0 || dx === 0 ? 4 : 1]);
        }
      }
    }
  }

  // Tiny speaker grille slots at bottom
  for (let x = 67; x <= 97; x += 6) {
    for (let y = 135; y <= 137; y++) {
      setB(x, y, rBody[0]); setB(x + 1, y, rBody[0]); setB(x + 2, y, rBody[0]);
    }
  }

  // Selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 130 || x > 118) ? outD : (y < 40 ? outL : outM);
      }
    }
  }
  for (let y = 140; y < 150; y++) {
    for (let x = 44; x < 120; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recBlink = (t % 12) < 7;
    data.set(bOut);

    // Animated stereo audio level bars inside blue backlit LCD screen
    const barL = 3 + Math.round((Math.sin(u * Math.PI * 6) * 0.5 + 0.5) * 11);
    const barR = 4 + Math.round((Math.sin(u * Math.PI * 6 + 1.4) * 0.5 + 0.5) * 10);
    for (let i = 0; i < 14; i++) {
      const bx = 61 + i * 3;
      const onL = i < barL, onR = i < barR;
      const cL = onL ? rLcd[i >= barL - 2 ? 4 : 3] : rLcd[0];
      const cR = onR ? rLcd[i >= barR - 2 ? 4 : 3] : rLcd[0];
      for (let dy = 0; dy < 5; dy++) {
        data[(71 + dy) * S + bx] = (onL && dy === 0) ? rLcd[5] : cL;
        data[(71 + dy) * S + bx + 1] = cL;
        data[(81 + dy) * S + bx] = (onR && dy === 0) ? rLcd[5] : cR;
        data[(81 + dy) * S + bx + 1] = cR;
      }
    }

    // Blinking red REC indicator LED above transport pad
    for (let dy = 0; dy < 5; dy++) {
      for (let dx = 0; dx < 6; dx++) {
        data[(99 + dy) * S + (79 + dx)] = recBlink ? rRed[dx === 0 && dy === 0 ? 4 : 2] : rRed[0];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fieldrecorder_hi;
}
]);
