window.pixelBatch("2551-hi",[
function(){
const ninjagarb_hi = (() => {
  // 忍び装束　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function makeRamp(cols) { return cols.map(hex); }
  const navy = makeRamp(["#111229","#1a1d40","#232959","#303c75","#425296","#596db5","#788ed1","#a6bae8"]);
  const red = makeRamp(["#380a1d","#5e0e26","#8c1430","#bd1734","#e32c3d","#f75454","#ff8a82","#ffc7c2","#fff2ef"]);
  const mailR = makeRamp(["#1d1f36","#323757","#525b80","#7887ad","#a6b9d9","#d6e6f7","#ffffff"]);
  const gold = makeRamp(["#592512","#994e16","#d9851b","#ffc523","#fff099"]);
  const outD = hex("#181024"), outM = hex("#221b38"), outL = hex("#3b3a66");
  const white = hex("#fffefb"), iceW = hex("#dff4ff");

  function sample(ramp, v, d) {
    const idx = clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.36), 0, ramp.length - 1);
    return ramp[idx];
  }

  // Layers: occ 1=navy, 2=mail, 3=red bracer/obi, 4=collar dark inner
  const bodyOcc = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size);
  const mailMask = new Uint8Array(size * size);
  const tailOcc = new Uint8Array(size * size);
  const tailCol = new Uint32Array(size * size);

  const cx = 82;

  function sdSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function setB(x, y, id, col) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    bodyOcc[i] = id;
    bodyCol[i] = col;
  }

  // Main silhouette coordinates
  const tunicPoly = [
    [60,21],[104,21],[118,30],[136,52],[148,74],[136,92],[120,86],[112,72],
    [110,94],[114,106],[118,128],[114,144],[91,146],[86,126],[82,123],
    [78,126],[73,146],[50,144],[46,128],[50,106],[54,94],[52,72],[44,86],
    [28,92],[16,74],[28,52],[46,30]
  ];

  // Fill back neck cavity + chainmail + tunic
  for (let y = 16; y < 152; y++) {
    for (let x = 12; x < 152; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const dx = x - cx;
      const ax = Math.abs(dx);
      const weave = ((x + y) & 1) * 0.03 - ((x - y) & 1) * 0.015;

      // Neck opening dark back
      const neckEll = Math.hypot(dx / 21, (y - 24) / 8);
      if (y >= 17 && y <= 31 && neckEll <= 1.0) {
        const lum = clamp(0.18 + (1 - neckEll) * 0.05 + (y - 18) * 0.008, 0, 0.35);
        setB(x, y, 4, sample(navy, lum, d));
        continue;
      }

      if (!inPoly(x, y, tunicPoly)) continue;

      // Split between legs
      if (y > 122 && ax < 4.5 + (y - 122) * 0.12) continue;

      // Outer navy body shading with distinct left-lit / right-shadowed RPG folds
      const lightX = -dx / 66;
      const fold1 = Math.sin((dx * 0.095 + y * 0.03) * 1.45) * 0.14;
      const fold2 = Math.sin((ax - 12) * 0.24 - y * 0.07) * 0.08;
      let lum = 0.42 + lightX * 0.20 + fold1 + fold2 + weave;
      // Armpit crease shadows
      const pitL = Math.hypot((x - 53) / 6, (y - 68) / 14);
      const pitR = Math.hypot((x - 111) / 6, (y - 68) / 14);
      if (pitL < 1.0) lum -= (1 - pitL) * 0.30;
      if (pitR < 1.0) lum -= (1 - pitR) * 0.30;
      // Lower hakama pleats & crisp highlight crests
      if (y > 100) {
        const legCx = dx < 0 ? 64 : 100;
        const ldx = x - legCx;
        const pleat = Math.cos(ldx * 0.42) * 0.14;
        lum = 0.36 + (dx < 0 ? 0.12 : -0.06) + pleat + (146 - y) * 0.003 + weave;
        if (Math.abs(ldx) < 1.5 && y > 108) lum -= 0.14;
        if (y > 137) lum -= (y - 137) * 0.04;
      }
      // Sleeve cuff taper shadow
      if (ax > 36 && y > 68 && y < 93) {
        const sleeveFold = Math.sin((y - 64) * 0.35 + ax * 0.12) * 0.12;
        lum += sleeveFold;
      }
      // Shoulder bevel highlight
      if (y < 46 && ax < 46) lum += (46 - y) * 0.007 + (dx < 0 ? 0.08 : -0.04);
      // Slight fabric grain
      lum += (hash2(x, y) - 0.5) * 0.04;

      setB(x, y, 1, sample(navy, lum, d));

      // V-neck silver chainmail insert (diamond lattice)
      const vHalf = Math.max(0, 20 - (y - 26) * 0.52);
      if (y >= 26 && y <= 65 && ax <= vHalf) {
        const i = y * size + x;
        bodyOcc[i] = 2;
        mailMask[i] = 1;
        const mx = (x + y * 0.92) / 5.4;
        const my = (x - y * 0.92) / 5.4;
        const ring = Math.hypot((mx - Math.floor(mx) - 0.5) * 2, (my - Math.floor(my) - 0.5) * 2);
        const isLink = ring > 0.46 && ring < 0.92;
        let mLum = isLink ? 0.66 - (y - 26) * 0.007 - dx * 0.006 : 0.18 + (1 - Math.abs(ring - 0.25)) * 0.08;
        if (isLink && Math.sin(mx * 6.28) < -0.2) mLum += 0.14;
        if (ax > vHalf - 2.2) mLum -= 0.26;
        bodyCol[i] = sample(mailR, mLum, d);
      }
      // Thick overlapped navy lapels framing the V-neck (right over left traditional kimono fold)
      const dLapL = sdSeg(x, y, 57, 25, 86, 82);
      const dLapR = sdSeg(x, y, 107, 25, 82, 74);
      if (dLapL < 5.5 && y >= 24 && y <= 84) {
        const t = 1 - dLapL / 5.5;
        let ll = 0.36 + t * 0.28 + (dx < 0 ? 0.08 : 0.02);
        if (dLapL > 4.2) ll = 0.12;
        setB(x, y, 5, sample(navy, ll, d));
      } else if (dLapR < 5.5 && y >= 24 && y <= 76 && x > 76) {
        const t = 1 - dLapR / 5.5;
        let ll = 0.30 + t * 0.25;
        if (dLapR > 4.2) ll = 0.10;
        setB(x, y, 5, sample(navy, ll, d));
      }
    }
  }

  // Red hand-guard bracers / tekko on both wrists
  function drawBracer(side) {
    const x0 = side < 0 ? 31 : 133;
    const y0 = 83;
    const dir = side; // -1 left, +1 right
    for (let y = 66; y < 99; y++) {
      for (let x = side < 0 ? 12 : 114; x < (side < 0 ? 50 : 152); x++) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const rx = (x - x0) * dir;
        const ry = y - y0;
        // Rotated rounded cuff
        const u = rx * 0.85 + ry * 0.52;
        const v = -rx * 0.52 + ry * 0.85;
        const shape = Math.hypot(u / 13.5, v / 10.5);
        if (shape <= 1.0 && Math.abs(v) < 9.5) {
          let lum = 0.56 - v * 0.036 + u * 0.014 - (side > 0 ? 0.08 : 0);
          // Crossed wrapping bands on bracer
          const band = Math.abs(Math.sin(u * 0.62));
          if (band < 0.22) lum -= 0.26;
          else if (band > 0.82) lum += 0.10;
          // Gold knot/rivet stud on outer tekko plate
          const stud = Math.hypot(u - 3, v + 1);
          if (stud < 2.8) {
            setB(x, y, 3, sample(gold, 0.72 - stud * 0.12, d));
          } else {
            if (shape > 0.86) lum -= 0.24;
            setB(x, y, 3, sample(red, lum, d));
          }
        }
      }
    }
  }
  drawBracer(-1);
  drawBracer(1);

  // Thick crimson obi sash around waist (y=80..104) with diagonal fabric folds & central plump knot
  for (let y = 78; y < 107; y++) {
    for (let x = 44; x < 120; x++) {
      const dx = x - cx;
      const curve = Math.pow(dx / 36, 2) * 3.5;
      const top = 80 + curve;
      const bot = 102 + curve;
      if (y < top || y > bot || Math.abs(dx) > 33 - (y - 90) * 0.08) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const ny = (y - top) / (bot - top);
      const wrap = Math.sin(ny * Math.PI * 3.0 + dx * 0.05) * 0.16;
      let lum = 0.52 - Math.abs(ny - 0.35) * 0.38 - dx * 0.004 + wrap;
      if (y < top + 2 || y > bot - 2) lum -= 0.22;
      if (ny > 0.14 && ny < 0.28 && dx < 16) lum += 0.12;
      setB(x, y, 6, sample(red, lum, d));
    }
  }
  // Obi knot at center waist
  for (let y = 80; y < 102; y++) {
    for (let x = 68; x < 96; x++) {
      const dx = x - cx, dy = y - 91;
      const ell = Math.hypot(dx / 11.5, dy / 9.2);
      if (ell > 1.0) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = 0.64 - dx * 0.025 - dy * 0.032 - ell * 0.14;
      // Tight fold crease across knot
      const cr = Math.abs(dy + dx * 0.22);
      if (cr < 1.3) lum -= 0.28;
      if (ell > 0.85) lum = 0.16;
      setB(x, y, 7, sample(red, lum, d));
    }
  }

  // Flowing twin red obi sash tails (cached separately for smooth wind wave per frame)
  for (let y = 92; y < 151; y++) {
    const k = (y - 92) / 58;
    const spread = 5.5 + Math.pow(k, 1.05) * 33;
    const w = 6.2 + Math.sin(k * Math.PI * 0.8) * 3.0;
    for (const side of [-1, 1]) {
      const tcx = cx + side * spread + Math.sin(k * 4.5 + side) * 2.2;
      for (let x = Math.floor(tcx - w - 2); x <= Math.ceil(tcx + w + 2); x++) {
        if (x < 0 || x >= size) continue;
        // Diagonal cut notched tail tip
        const tipCut = 144 + side * 0.5 - ((x - tcx) * side) * 0.55;
        if (y > tipCut) continue;
        const u = (x - tcx) / w;
        if (Math.abs(u) > 1.0) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const fold = Math.cos(u * 2.8 + k * 2.2) * 0.20;
        let lum = 0.54 + fold - (side > 0 ? 0.10 : -0.04) - k * 0.16;
        if (Math.abs(u) > 0.82) lum = 0.12;
        tailOcc[y * size + x] = 8;
        tailCol[y * size + x] = sample(red, lum, d);
      }
    }
  }

  // Add inner part outlines & crisp selective outer outline to static body
  const bodySprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      const o = bodyOcc[i];
      if (o) {
        // Subtle seam when crossing distinct material layers
        let c = bodyCol[i];
        const oU = bodyOcc[i - size], oL = bodyOcc[i - 1], oR = bodyOcc[i + 1], oD = bodyOcc[i + size];
        if ((o === 6 || o === 7 || o === 3) && ((oU && oU !== o && oU < 6) || (oD && oD !== o && oD < 6))) {
          c = red[0];
        }
        bodySprite[i] = c;
        continue;
      }
      if (bodyOcc[i - 1] || bodyOcc[i + 1] || bodyOcc[i - size] || bodyOcc[i + size]) {
        bodySprite[i] = y > 108 ? outD : y < 44 ? outL : outM;
      }
    }
  }
  // Precompute tail outline mask
  const tailSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (tailOcc[i]) { tailSprite[i] = tailCol[i]; continue; }
      if (tailOcc[i - 1] || tailOcc[i + 1] || tailOcc[i - size] || tailOcc[i + size]) {
        tailSprite[i] = red[0];
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : iceW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
    if (r >= 4) {
      plot(px - 1, py - 1, iceW); plot(px + 1, py - 1, iceW);
      plot(px - 1, py + 1, iceW); plot(px + 1, py + 1, iceW);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const w = Math.sin(t * Math.PI / 24);
    const w2 = Math.cos(t * Math.PI / 24);
    const bob = Math.round(w * 1.4);

    // Body blit with vertical breathing sway
    for (let y = 0; y < size; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size, dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const c = bodySprite[srcRow + x];
        if (c) data[dstRow + x] = c;
      }
    }

    // Light sweep gliding diagonally across silver chainmail
    const pos = 98 + (t % 36) * 2.0;
    for (let y = 26; y <= 65; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= size) continue;
      for (let x = 62; x <= 102; x++) {
        const si = y * size + x;
        if (!mailMask[si]) continue;
        const d = Math.abs((x + y * 0.9) - pos);
        if (d <= 5.5) {
          data[dy * size + x] = d < 2.2 ? white : mailR[5];
        }
      }
    }

    // Wind-rippled crimson obi tails
    for (let y = 90; y < 154; y++) {
      const k = Math.max(0, (y - 92) / 58);
      const dx = Math.round(Math.pow(k, 1.35) * (7.5 * w + 2.4 * w2));
      const dstY = y + bob;
      if (dstY < 0 || dstY >= size) continue;
      const srcRow = y * size, dstRow = dstY * size;
      for (let x = 18; x < 146; x++) {
        const c = tailSprite[srcRow + x];
        if (c) {
          const tx = x + dx;
          if (tx >= 0 && tx < size) data[dstRow + tx] = c;
        }
      }
    }

    if (t >= 10 && t < 20) {
      const r = Math.round(6 * pulse(t, 10, 14, 15, 20));
      if (r >= 2) shine(82, 42 + bob, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ninjagarb_hi;
},
function(){
const cybervisor_hi = (() => {
  // サイバーバイザー　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const silver = makeRamp(["#1a1930","#2e3152","#4e557d","#7485ad","#9cb2d6","#c7daf2","#e6f2fc","#ffffff"]);
  const cyan = makeRamp(["#05354d","#096080","#0f8db3","#1bb8de","#42dcf5","#8bf4ff","#d4ffff","#ffffff"]);
  const strap = makeRamp(["#141126","#241e3d","#383259","#53517d","#757aa6"]);
  const outD = hex("#181529"), outM = hex("#262f52"), outL = hex("#58719c");
  const white = hex("#fffefb"), aquaW = hex("#e0ffff"), aquaM = hex("#99f4ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const lensMask = new Uint8Array(size * size);

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // Right-facing futuristic sleek visor proportions matching cybervisor_16bit
  const strapPoly = [[12,68],[22,63],[60,64],[64,86],[20,88],[12,80]];
  const armPoly = [[48,54],[78,48],[126,48],[146,56],[148,66],[134,62],[84,58],[52,65]];
  const lensPoly = [[62,61],[116,58],[146,61],[146,82],[134,95],[104,104],[84,101],[72,91],[62,79]];
  const upperRim = [[60,55],[118,52],[148,56],[148,64],[116,60],[60,63]];

  for (let y = 36; y < 126; y++) {
    for (let x = 8; x < 156; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Upper sleek metallic brow arch curving over the lens
      if (y >= 46 && y <= 65) {
        const browTop = 47 + Math.pow((x - 108) / 48, 2) * 18;
        const browBot = browTop + 10 + (x > 80 && x < 138 ? 2 : 0);
        if (x >= 46 && x <= 148 && y >= browTop && y <= browBot) {
          const v = (y - browTop) / (browBot - browTop);
          let lum = 0.85 - Math.abs(v - 0.30) * 1.15 - Math.abs(x - 104) * 0.004;
          if (y < browTop + 2) lum = 0.96;
          if (y > browBot - 2) lum = 0.28;
          // Recessed vent slots along top arch
          if (v > 0.36 && v < 0.68 && (x > 76 && x < 92 && (x % 6) < 3)) lum = 0.14;
          occ[i] = 2;
          baseCol[i] = sample(silver, lum, d);
        }
      }

      // Dark temple head strap & earpiece hinge on the left
      if (inPoly(x, y, strapPoly) || Math.hypot((x - 52) / 14, (y - 74) / 14) <= 1.0) {
        const ep = Math.hypot((x - 52) / 14, (y - 74) / 14);
        if (ep <= 1.0) {
          let lum = 0.52 - (y - 74) * 0.032 - (x - 52) * 0.012;
          if (ep > 0.72 && ep <= 0.90) lum -= 0.22;
          if (ep < 0.45) lum += 0.18;
          occ[i] = 2;
          baseCol[i] = sample(silver, lum, d);
        } else if (!occ[i]) {
          const sv = (y - 63) / 25;
          let lum = 0.36 + (sv < 0.28 ? 0.35 : -sv * 0.22);
          if (x < 24) lum -= 0.14;
          occ[i] = 1;
          baseCol[i] = sample(strap, lum, d);
        }
      }

      // Sweeping silver temple arm connecting left hub to brow
      if (inPoly(x, y, armPoly)) {
        const u = (x - 48) / 100;
        let lum = 0.68 - Math.abs(y - 54 - u * 4) * 0.06;
        if (y < 52) lum += 0.18;
        occ[i] = 2;
        baseCol[i] = sample(silver, lum, d);
      }

      // Translucent neon-cyan sweeping panoramic lens
      if (inPoly(x, y, lensPoly)) {
        // Nose bridge arch cutout from bottom center-left
        const noseCut = Math.hypot((x - 95) / 13, (y - 107) / 11);
        if (noseCut < 0.92 && y > 96) continue;

        occ[i] = 3;
        lensMask[i] = 1;
        const u = (x - 62) / 84;
        const v = (y - 58) / 46;
        let lum = 0.44 + (1 - v) * 0.22 + Math.sin(u * Math.PI) * 0.14;
        // Internal translucent darker ridge simulating inner temple frame seen through glass
        if (Math.abs((x - 95) + (y - 78) * 0.35) < 4.5 && y > 74) lum -= 0.18;
        // Crisp diagonal glossy reflection panes matching cybervisor_16bit
        const g1 = (x - 86) + (y - 70) * 0.55;
        if (g1 > -6 && g1 < 11) lum += 0.28;
        if (g1 >= 14 && g1 < 20) lum += 0.18;
        // Top rim inner glow & bottom bright rim bevel
        if (y < 64) lum = Math.max(lum, 0.72);
        if (y > 93 || (x > 138)) lum += 0.16;
        // Inner dark cyan rim thickness on lower bevel
        if (noseCut < 1.15 && y > 94) lum = 0.22;
        // Subtle horizontal micro HUD scanline texture
        if ((y & 3) === 0) lum += 0.04;
        baseCol[i] = sample(cyan, lum, d);
      }

      // Thin crisp silver inner bevel trim along top/front of lens
      if (inPoly(x, y, upperRim)) {
        const v = (y - 52) / 12;
        let lum = 0.78 - v * 0.45;
        if (y === 54 || y === 55) lum = 0.98;
        occ[i] = 2;
        baseCol[i] = sample(silver, lum, d);
      }

      // Sculpted silver nose-bridge & cheek rim along right edge
      const cheekDist = Math.hypot((x - 104) / 46, (y - 68) / 38);
      if (x >= 96 && x <= 147 && y >= 82 && y <= 106 && cheekDist > 0.92 && cheekDist <= 1.04) {
        occ[i] = 2;
        baseCol[i] = sample(silver, 0.74 - (y - 82) * 0.015, d);
      }
      // Nose arch frame
      const nr = Math.hypot((x - 95) / 14, (y - 106) / 12);
      if (y >= 94 && y <= 106 && nr >= 0.86 && nr <= 1.14) {
        occ[i] = 2;
        baseCol[i] = sample(silver, 0.62 - (y - 96) * 0.03, d);
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const isLens = occ[i - 1] === 3 || occ[i + 1] === 3 || occ[i - size] === 3 || occ[i + size] === 3;
        sprite[i] = y > 92 ? outD : (isLens && y > 68) ? cyan[0] : y < 56 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : aquaW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.4);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size, dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const c = sprite[srcRow + x];
        if (c) data[dstRow + x] = c;
      }
    }

    // Smooth traveling laser scanlight sweeping across neon cyan lens
    const sx = 64 + ((t * 2.2) % 92);
    for (let y = 59; y <= 104; y++) {
      const py = y + dy;
      if (py < 0 || py >= size) continue;
      const row = y * size, dst = py * size;
      for (let x = 60; x <= 148; x++) {
        if (!lensMask[row + x]) continue;
        const dist = Math.abs((x + (y - 60) * 0.22) - sx);
        if (dist <= 6.2) {
          data[dst + x] = dist < 2.2 ? white : dist < 4.2 ? aquaW : aquaM;
        }
      }
    }

    // Blinking cyan status LED on left hinge hub
    const ledOn = (t % 24) < 12;
    const ledC = ledOn ? white : cyan[3];
    const ledRim = ledOn ? aquaM : cyan[1];
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const r = Math.hypot(i, j);
        if (r <= 3.0) plot(52 + i, 74 + j + dy, r <= 1.6 ? ledC : ledRim);
      }
    }

    if (t >= 30 && t < 40) {
      const r = Math.round(7 * pulse(t, 30, 34, 35, 40));
      if (r >= 2) shine(136, 61 + dy, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cybervisor_hi;
},
function(){
const spacehelmet_hi = (() => {
  // 宇宙ヘルメット　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const shell = makeRamp(["#26243d","#404469","#657099","#8f9ec2","#bcc8e3","#dee6f5","#f4f7fc","#ffffff"]);
  const visor = makeRamp(["#4f2012","#8c3d16","#c96c14","#eb981c","#ffc523","#ffe566","#fff6ad","#ffffff"]);
  const darkMetal = makeRamp(["#151424","#25263d","#3a3d5c","#555a80","#7882ab"]);
  const red = makeRamp(["#4f0d22","#8f1430","#d4263b","#ff5c62"]);
  const green = makeRamp(["#052e24","#0b6944","#20c975","#6ff5a0","#d1ffe0","#ffffff"]);
  const outD = hex("#181326"), outM = hex("#2e2c4a"), outL = hex("#6d7aa3");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const visorMask = new Uint8Array(size * size);

  const cx = 80, cy = 76;

  // Spherical helmet dome (y=19..126) + curved neck ring (y=114..143)
  for (let y = 14; y < 148; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const dx = x - cx, dy = y - cy;

      // Neck collar torus base
      const nr = Math.hypot(dx / 45, (y - 122) / 18);
      if (y >= 112 && y <= 143 && nr <= 1.0) {
        const ny = (y - 122) / 18;
        const nx = dx / 45;
        let lum = 0.44 - ny * 0.25 - nx * 0.16;
        // Ribbed metallic collar seam & clamp latches
        if (y >= 116 && y <= 122) lum = 0.62 - nx * 0.22;
        if (Math.abs(dx) > 20 && Math.abs(dx) < 32 && y >= 114 && y <= 128) lum += 0.16;
        occ[i] = 3;
        baseCol[i] = sample(darkMetal, lum, d);
      }

      // Main white spherical helmet shell
      const sr = Math.hypot(dx / 55, dy / 54);
      if (sr <= 1.0) {
        const nx = dx / 55, ny = dy / 54;
        const nz = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny));
        const dotL = clamp(-nx * 0.52 - ny * 0.55 + nz * 0.65, 0, 1);
        let lum = 0.22 + dotL * 0.72 + (ny > 0.35 ? -0.10 : 0);
        // Subtle panel groove arc across upper dome
        if (Math.abs(ny + 0.32 + nx * nx * 0.20) < 0.025) lum -= 0.16;
        // Crisp crimson accent stripe on lower-left cheek (matching spacehelmet_16bit)
        if (nx < -0.25 && ny > 0.34 && ny < 0.48 && nx > -0.82) {
          occ[i] = 4;
          baseCol[i] = sample(red, 0.32 + dotL * 0.60, d);
        } else {
          // Soft warm amber bounce on white cheek near gold visor
          if (nx > -0.05 && nx < 0.22 && ny > -0.35 && ny < 0.45) lum += 0.04;
          occ[i] = 1;
          baseCol[i] = sample(shell, lum, d);
        }
      }

      // Side circular communications hub on left temple (x=54, y=73)
      const hub = Math.hypot((x - 54) / 14, (y - 75) / 16);
      if (hub <= 1.0) {
        let lum = 0.55 - (x - 54) * 0.024 - (y - 75) * 0.02;
        if (hub > 0.82) lum = 0.14;
        else if (hub > 0.66) lum += 0.18;
        occ[i] = 3;
        baseCol[i] = sample(darkMetal, lum, d);
      }

      // Domed reflective golden visor (large right-side curved bubble)
      const vx = (x - 103) / 31.5;
      const vy = (y - 72) / 33.5;
      const vr = Math.hypot(vx, vy);
      if (vr <= 1.0 && x >= 71) {
        // Dark metallic visor gasket frame
        if (vr > 0.88) {
          occ[i] = 3;
          baseCol[i] = sample(darkMetal, 0.48 - (vx + vy) * 0.22, d);
        } else {
          occ[i] = 2;
          visorMask[i] = 1;
          const uz = Math.sqrt(Math.max(0.05, 1 - vx * vx - vy * vy));
          // Classic astronaut gold visor: bright top sky reflection, dark warm horizon, glowing lower amber bounce
          let lum = 0.52 - vy * 0.42 - vx * 0.18 + uz * 0.24;
          if (vy > 0.02 && vy < 0.24) lum -= 0.24; // horizon dip
          if (vy >= 0.24 && vy < 0.62) lum += 0.12; // ground bounce
          // Crisp curved bright reflection on upper-left of gold dome
          if (Math.hypot((vx + 0.34) * 1.15, (vy + 0.36) * 0.95) < 0.34) lum = 0.95;
          baseCol[i] = sample(visor, lum, d);
        }
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // White reflection band gliding smoothly across gold dome visor
    const pos = 110 + ((t * 3.1) % 132);
    for (let y = 39; y <= 106; y++) {
      const row = y * size;
      for (let x = 71; x <= 135; x++) {
        if (!visorMask[row + x]) continue;
        const dist = Math.abs((x + y * 0.72) - pos);
        if (dist <= 6.5) {
          data[row + x] = dist < 2.6 ? white : warmW;
        }
      }
    }

    // Blinking green status light on left side comms hub
    const blink = (t % 24) < 12;
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const r = Math.hypot(i, j);
        if (r <= 4.8) {
          const idx = blink
            ? (r <= 1.8 ? 5 : r <= 3.1 ? 3 : 2)
            : (r <= 2.2 ? 2 : 1);
          plot(54 + i, 74 + j, green[idx]);
        }
      }
    }
    if (blink && (t % 24) < 6) shine(54, 74, 6, green[4]);
    if (t >= 12 && t < 22) {
      const r = Math.round(7 * pulse(t, 12, 16, 17, 22));
      if (r >= 2) shine(111, 51, r, warmW);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spacehelmet_hi;
},
function(){
const irongauntlets_hi = (() => {
  // 鉄のガントレット　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const steel = makeRamp(["#1a1a30","#2e3152","#4d567d","#7385ad","#9db2d6","#c4d8f2","#e6f2fc","#ffffff"]);
  const farSteel = makeRamp(["#151426","#242642","#3b4263","#59688f","#7e90b8","#a8bdd9","#cfe0f2"]);
  const gold = makeRamp(["#4f2012","#8c3d16","#c96e14","#f2a81e","#ffd447","#fff6ab"]);
  const leather = makeRamp(["#1d111a","#3b2024","#5e342b","#824d39"]);
  const outD = hex("#181326"), outM = hex("#262845"), outL = hex("#58688f");
  const white = hex("#fffefb"), iceW = hex("#e0f4ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const baseAng = 0.08, ca = Math.cos(baseAng), sa = Math.sin(baseAng);

  function drawBaseBody(bufOcc, bufCol, ox, oy, ramp, isNear, maskOut) {
    for (let v = -24; v <= 30; v++) {
      for (let u = -45; u <= 25; u++) {
        const x = (ox + u * ca - v * sa + 0.5) | 0;
        const y = (oy + u * sa + v * ca + 0.5) | 0;
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let id = 0, c = 0;

        if (u >= -44 && u <= -15) {
          const t = (u + 44) / 29, halfH = 19 - t * 3.5;
          if (Math.abs(v) <= halfH) {
            const nv = v / halfH;
            if (u >= -20 || u <= -40) {
              id = 4; c = sample(gold, 0.76 - nv * 0.34 + (u === -18 ? 0.14 : 0), d);
            } else {
              let lum = 0.72 - Math.abs(nv + 0.25) * 0.65 - (isNear ? 0 : 0.08);
              if (Math.abs(v) < 2) lum += 0.16;
              if (Math.abs(u + 34) < 2 && (Math.abs(v + 10) < 2 || Math.abs(v - 9) < 2)) lum = 0.92;
              id = 1; c = sample(ramp, lum, d);
            }
          }
        }
        if (u >= -15 && u <= 24) {
          const t = (u + 15) / 39, halfH = 16.5 + Math.sin(t * Math.PI) * 3.5;
          if (Math.abs(v) <= halfH) {
            const nv = v / halfH, lame = (u + 14) / 13, lFrac = lame - Math.floor(lame);
            let lum = 0.74 - Math.abs(nv + 0.32) * 0.72 + (1 - lFrac) * 0.12 - (isNear ? 0 : 0.07);
            if (lFrac < 0.12) lum = 0.16;
            else if (lFrac < 0.24) lum += 0.14;
            if (u >= 18) lum = 0.64 - nv * 0.28 + Math.sin((v + 16) * 0.42) * 0.16;
            id = 2; c = sample(ramp, lum, d);
          }
        }
        const tu = (u - 8) * 0.78 - (v - 18) * 0.62, tv = (u - 8) * 0.62 + (v - 18) * 0.78;
        if (tu >= -10 && tu <= 16 && Math.abs(tv) <= 7.5 - tu * 0.10) {
          const jf = ((tu + 10) / 8.5) % 1;
          let lum = 0.52 - tv * 0.04;
          if (jf < 0.15) lum = 0.16;
          id = 3; c = sample(ramp, lum, d);
        }
        if (id) {
          const i = y * size + x;
          bufOcc[i] = id; bufCol[i] = c;
          if (maskOut && id <= 3) maskOut[i] = 1;
        }
      }
    }
  }

  function drawFingers(bufOcc, bufCol, ox, oy, ramp, isNear, curlAmt, maskOut) {
    for (let fi = 0; fi < 4; fi++) {
      const fy0 = -12 + fi * 8.2;
      const len = fi === 1 ? 26 : fi === 2 ? 24 : fi === 0 ? 22 : 19;
      const ang = curlAmt * (0.35 + fi * 0.08);
      const j1x = 22 + len * 0.48, j1y = fy0 + ang * 5;
      const j2x = j1x + len * 0.52 * Math.cos(ang * 1.65), j2y = j1y + len * 0.52 * Math.sin(ang * 1.65);
      for (const [ax, ay, bx, by, fw] of [[22, fy0, j1x, j1y, 4.1], [j1x, j1y, j2x, j2y, 3.6]]) {
        const dx = bx - ax, dy = by - ay, inv = 1 / (dx * dx + dy * dy || 1);
        for (let v = Math.floor(Math.min(ay, by) - fw - 1); v <= Math.ceil(Math.max(ay, by) + fw + 1); v++) {
          for (let u = Math.floor(Math.min(ax, bx) - fw - 1); u <= Math.ceil(Math.max(ax, bx) + fw + 1); u++) {
            const tt = clamp(((u - ax) * dx + (v - ay) * dy) * inv, 0, 1);
            const dist = Math.hypot(u - (ax + dx * tt), v - (ay + dy * tt));
            if (dist > fw) continue;
            const x = (ox + u * ca - v * sa + 0.5) | 0;
            const y = (oy + u * sa + v * ca + 0.5) | 0;
            if (x < 0 || x >= size || y < 0 || y >= size) continue;
            const nv = (v - (ay + dy * tt)) / fw;
            let lum = 0.68 - nv * 0.36 - fi * 0.06 - (isNear ? 0 : 0.08);
            if (tt < 0.18 || tt > 0.86) lum -= 0.20;
            if (dist > fw - 0.8) lum = 0.15;
            const i = y * size + x;
            bufOcc[i] = 3;
            bufCol[i] = sample(ramp, lum, bayer[y & 3][x & 3] / 16 - 0.5);
            if (maskOut) maskOut[i] = 1;
          }
        }
      }
      const kx = (ox + 21 * ca - fy0 * sa + 0.5) | 0, ky = (oy + 21 * sa + fy0 * ca + 0.5) | 0;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 6) {
          const idx = (ky + j) * size + (kx + i);
          if (idx >= 0 && idx < size * size) { bufOcc[idx] = 5; bufCol[idx] = leather[2]; }
        }
      }
    }
  }

  function makeSprite(occ, col, yMin, yMax) {
    const sp = new Uint32Array(size * size);
    for (let y = yMin; y < yMax; y++) {
      for (let x = 24; x < 152; x++) {
        const i = y * size + x;
        if (occ[i]) { sp[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          sp[i] = y > 110 ? outD : y < 78 ? outL : outM;
        }
      }
    }
    return sp;
  }

  const farOcc = new Uint8Array(size * size), farCol = new Uint32Array(size * size);
  drawBaseBody(farOcc, farCol, 66, 62, farSteel, false, null);
  drawFingers(farOcc, farCol, 66, 62, farSteel, false, 0.22, null);
  const farSprite = makeSprite(farOcc, farCol, 28, 102);

  const nearBaseOcc = new Uint8Array(size * size), nearBaseCol = new Uint32Array(size * size), nearBaseMask = new Uint8Array(size * size);
  drawBaseBody(nearBaseOcc, nearBaseCol, 86, 98, steel, true, nearBaseMask);

  const nearStates = [0.06, 0.26, 0.50].map(curl => {
    const occ = new Uint8Array(nearBaseOcc), col = new Uint32Array(nearBaseCol), mask = new Uint8Array(nearBaseMask);
    drawFingers(occ, col, 86, 98, steel, true, curl, mask);
    return { sprite: makeSprite(occ, col, 64, 146), mask };
  });

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : iceW;
      plot(px + i, py, c); plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(farSprite);
    const t = ((frame % 48) + 48) % 48;
    const curl = pulse(t, 12, 20, 26, 34);
    const st = curl > 0.65 ? nearStates[2] : curl > 0.25 ? nearStates[1] : nearStates[0];
    for (let y = 64; y < 146; y++) {
      const row = y * size;
      for (let x = 32; x < 150; x++) {
        const c = st.sprite[row + x];
        if (c) data[row + x] = c;
      }
    }
    const pos = 104 + ((t * 3.4) % 156);
    for (let y = 66; y < 140; y++) {
      const row = y * size;
      for (let x = 36; x < 148; x++) {
        if (!st.mask[row + x]) continue;
        const d = Math.abs((x + y * 0.72) - pos);
        if (d <= 5.5) data[row + x] = d < 2.2 ? white : iceW;
      }
    }
    if (t >= 20 && t < 30) {
      const r = Math.round(7 * pulse(t, 20, 24, 25, 30));
      if (r >= 2) shine(104, 92, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return irongauntlets_hi;
},
function(){
const ironboots_hi = (() => {
  // 鉄のブーツ　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const steel = makeRamp(["#1a1a30","#2e3152","#4d567d","#7385ad","#9db2d6","#c4d8f2","#e6f2fc","#ffffff"]);
  const farSteel = makeRamp(["#151426","#242642","#3b4263","#59688f","#7e90b8","#a8bdd9","#cfe0f2"]);
  const leather = makeRamp(["#261314","#452019","#693221","#914828","#ba6536","#de8c4e"]);
  const brass = makeRamp(["#572410","#994e16","#d9881a","#ffc523","#fff09e"]);
  const soleR = makeRamp(["#12101e","#1f1d33","#30304f","#45476e"]);
  const outD = hex("#181326"), outM = hex("#262845"), outL = hex("#58688f");
  const white = hex("#fffefb"), iceW = hex("#e0f4ff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  function renderBoot(occ, col, mask, ox, oy, ramp, isNear) {
    function set(x, y, id, c) {
      if (x < 0 || x >= size || y < 0 || y >= size) return;
      const i = y * size + x;
      occ[i] = id;
      col[i] = c;
      if (mask && id === 1) mask[i] = 1;
    }

    // Boot shape in local coords relative to ankle (ox, oy)
    for (let ly = -56; ly <= 42; ly++) {
      for (let lx = -24; lx <= 60; lx++) {
        const x = ox + lx, y = oy + ly;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;

        // Heavy dark treaded iron sole (ly: 30..40)
        if (ly >= 30 && ly <= 40 && lx >= -18 && lx <= 56) {
          const botCurve = ly > 36 && (lx < -12 || lx > 50);
          if (!botCurve) {
            let lum = 0.52 - (ly - 30) * 0.05;
            if ((lx + 24) % 9 < 2 && ly > 35) lum = 0.08;
            set(x, y, 4, sample(soleR, lum, d));
            continue;
          }
        }

        // Tall flared greave shin guard (ly: -52..16)
        if (ly >= -52 && ly <= 16) {
          const flare = ly < -36 ? (-36 - ly) * 0.25 : 0;
          const leftEdge = -16 - flare;
          const rightEdge = 17 + flare;
          if (lx >= leftEdge && lx <= rightEdge) {
            const u = (lx - leftEdge) / (rightEdge - leftEdge);
            // Collar top ellipse dark opening
            const topEll = Math.hypot(lx / 19.5, (ly + 48) / 7);
            if (ly < -41 && topEll <= 0.94) {
              set(x, y, 4, sample(soleR, 0.14 + u * 0.18, d));
              continue;
            }
            // Curved cylindrical steel greave with crisp center bevel crest
            const crest = Math.exp(-Math.pow((u - 0.36) * 4.2, 2)) * 0.28;
            let lum = 0.38 + crest + (1 - u) * 0.24 - (isNear ? 0 : 0.08);
            if (ly >= -43 && ly <= -38) lum += (ly === -41 ? 0.22 : -0.18); // rim lip
            // Leather straps + gleaming gold buckle at ly=-24..-17 and ly=0..7
            const onS1 = ly >= -24 && ly <= -16;
            const onS2 = ly >= -1 && ly <= 7;
            if (onS1 || onS2) {
              const sy = onS1 ? (ly + 24) / 8 : (ly + 1) / 8;
              if (lx >= -6 && lx <= 8) {
                const bx = Math.abs(lx - 1) > 4.5 || sy < 0.22 || sy > 0.78;
                set(x, y, 3, sample(bx ? brass : leather, bx ? 0.78 - sy * 0.28 : 0.38, d));
              } else {
                set(x, y, 2, sample(leather, 0.56 - sy * 0.34 - u * 0.15, d));
              }
            } else {
              set(x, y, 1, sample(ramp, lum, d));
            }
          }
        }

        // Instep & segmented articulated toe box extending right (lx: -16..55, ly: 8..31)
        if (ly >= 8 && ly <= 31 && lx >= -18 && lx <= 56) {
          const t = (lx + 18) / 74;
          const archTop = lx < 16 ? 8 : 8 + Math.pow((lx - 16) / 40, 1.35) * 16;
          if (ly >= archTop) {
            const hNorm = (ly - archTop) / Math.max(4, 31 - archTop);
            let lum = 0.78 - hNorm * 0.54 - t * 0.14 - (isNear ? 0 : 0.08);
            // Stepped lames overlapping along the vamp & toe
            const lamePhase = (lx - 14) / 11;
            const lf = lamePhase - Math.floor(lamePhase);
            if (lx >= 15 && lx <= 44 && lf < 0.16) lum = 0.14;
            else if (lx >= 15 && lx <= 44 && lf < 0.30) lum += 0.14;
            // Bright rounded toe cap highlight
            if (Math.hypot((lx - 44) / 10, (ly - 24) / 7) < 0.7) lum += 0.18;
            // Heel guard plate curve
            if (lx < -14 && ly > 24) continue;
            set(x, y, 1, sample(ramp, lum, d));
          }
        }
      }
    }
  }

  function makeSprite(occ, col) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > 118 ? outD : y < 50 ? outL : outM;
        }
      }
    }
    return out;
  }

  // Far boot (slightly left and higher)
  const farOcc = new Uint8Array(size * size);
  const farCol = new Uint32Array(size * size);
  renderBoot(farOcc, farCol, null, 46, 76, farSteel, false);
  const farSprite = makeSprite(farOcc, farCol);

  // Near boot (forward right and lower) + sheen mask
  const nearOcc = new Uint8Array(size * size);
  const nearCol = new Uint32Array(size * size);
  const nearMask = new Uint8Array(size * size);
  renderBoot(nearOcc, nearCol, nearMask, 84, 102, steel, true);
  const nearSprite = makeSprite(nearOcc, nearCol);

  // Precompute rotated sprite helper for smooth zero-allocation heel rock
  function blitRot(src, mask, cx, cy, ang, dy, sheenPos) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const minY = Math.max(0, Math.floor(cy - 66 + dy)), maxY = Math.min(size - 1, Math.ceil(cy + 48 + dy));
    const minX = Math.max(0, Math.floor(cx - 32)), maxX = Math.min(size - 1, Math.ceil(cx + 64));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - dy;
      const dRow = py * size;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let c = src[si];
        if (!c) continue;
        if (mask && mask[si]) {
          const dist = Math.abs((sx + sy * 0.85) - sheenPos);
          if (dist <= 5.2) c = dist < 2.2 ? white : iceW;
        }
        data[dRow + px] = c;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : iceW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(farSprite);
    const t = ((frame % 48) + 48) % 48;
    const lift = pulse(t, 6, 14, 18, 26);
    const pos = 112 + ((t * 3.6) % 162);
    const dy = Math.round(-lift * 3.4);
    if (lift > 0.02) {
      blitRot(nearSprite, nearMask, 72, 134, -lift * 0.14, dy, pos);
    } else {
      for (let y = 40; y < 148; y++) {
        const row = y * size;
        for (let x = 54; x < 146; x++) {
          const i = row + x;
          let c = nearSprite[i];
          if (!c) continue;
          if (nearMask[i]) {
            const dist = Math.abs((x + y * 0.85) - pos);
            if (dist <= 5.2) c = dist < 2.2 ? white : iceW;
          }
          data[i] = c;
        }
      }
    }
    if (t >= 28 && t < 38) {
      const r = Math.round(7 * pulse(t, 28, 32, 33, 38));
      if (r >= 2) shine(86, 80 + dy, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ironboots_hi;
},
function(){
const wingedshoes_hi = (() => {
  // 翼の靴　12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const whiteL = makeRamp(["#38385c","#606c91","#8f9ec2","#bcc8e3","#e1e8f7","#f5f8fd","#ffffff"]);
  const farWhite = makeRamp(["#282845","#4a5375","#7381a6","#9eaccf","#c7d2eb","#e4ebf7"]);
  const gold = makeRamp(["#572410","#994e16","#d9881a","#ffc523","#ffe566","#fff6ab","#ffffff"]);
  const outD = hex("#1d162c"), outM = hex("#38395c"), outL = hex("#7a8ab0");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }
  function makeSprite(occ, col, yLow) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > yLow ? outD : y < 56 ? outL : outM;
        }
      }
    }
    return out;
  }

  function buildWing(ox, oy, ramp) {
    const occ = new Uint8Array(size * size);
    const col = new Uint32Array(size * size);
    const feathers = [
      { ang: -2.50, len: 48, w: 8.5 },
      { ang: -2.20, len: 41, w: 7.8 },
      { ang: -1.88, len: 33, w: 7.0 },
      { ang: -1.56, len: 24, w: 6.2 }
    ];
    for (let y = oy - 58; y <= oy + 18; y++) {
      for (let x = ox - 58; x <= ox + 20; x++) {
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const dx = x - ox, dy = y - oy;
        for (let f = 0; f < feathers.length; f++) {
          const ft = feathers[f];
          const ca = Math.cos(-ft.ang), sa = Math.sin(-ft.ang);
          const u = dx * ca - dy * sa;
          const v = dx * sa + dy * ca - Math.pow(Math.max(0, u) / ft.len, 1.7) * 6;
          if (u < -2 || u > ft.len) continue;
          const t = u / ft.len;
          const hw = ft.w * Math.sin(clamp(t, 0, 1) * Math.PI * 0.90 + 0.16);
          if (Math.abs(v) <= hw) {
            const nv = v / Math.max(1, hw);
            let lum = 0.88 - f * 0.09 - Math.abs(nv + 0.25) * 0.34;
            if (Math.abs(v) < 1.1) lum += 0.12;
            if (Math.abs(nv) > 0.78) lum -= 0.26;
            occ[y * size + x] = 1 + f;
            col[y * size + x] = sample(ramp, lum, d);
          }
        }
        const clasp = Math.hypot(dx / 7.5, dy / 6.0);
        if (clasp <= 0.88) {
          occ[y * size + x] = 9;
          col[y * size + x] = sample(gold, 0.82 - dy * 0.05 - dx * 0.02, d);
        }
      }
    }
    return makeSprite(occ, col, oy + 6);
  }

  // Sculpted sleek curved winged bootie matching wingedshoes_16bit
  function buildShoe(ox, oy, ramp, isNear) {
    const occ = new Uint8Array(size * size);
    const col = new Uint32Array(size * size);
    for (let ly = -28; ly <= 22; ly++) {
      for (let lx = -22; lx <= 56; lx++) {
        const x = ox + lx, y = oy + ly;
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;

        // Golden beveled sole & slight heel lift
        if (ly >= 12 && ly <= 20 && lx >= -17 && lx <= 52) {
          const arch = lx > 6 && lx < 18 && ly > 18;
          const trim = (lx < -13 || lx > 47) && ly > 16;
          if (!arch && !trim) {
            let lum = 0.84 - (ly - 12) * 0.09;
            occ[y * size + x] = 3;
            col[y * size + x] = sample(gold, lum, d);
            continue;
          }
        }

        // Curved sneaker/bootie silhouette: vertical rounded heel, dipped ankle collar, arched vamp, plump rounded toe
        const inAnkle = lx >= -19 && lx <= 16 && ly >= -24 && ly <= 13;
        const vampY = lx <= 12 ? -10 : -8 + Math.sin(clamp((lx - 12) / 36, 0, 1) * Math.PI * 0.6) * 14;
        const toeEll = Math.hypot((lx - 37) / 17.5, (ly - 3.5) / 10.5);
        const heelEll = Math.hypot((lx + 8) / 12, (ly - 2) / 12);
        const inBody = (lx >= -16 && lx <= 37 && ly >= vampY && ly <= 13) || toeEll <= 1.0 || heelEll <= 1.0;

        if (!inAnkle && !inBody) continue;
        // Round off back-top heel edge
        if (lx < -14 && ly < -14) continue;
        if (lx > 12 && ly < -10 && lx < 17) continue;

        // Hollow ankle opening dip
        const collarEll = Math.hypot((lx + 2) / 15.5, (ly + 21) / 6);
        if (ly < -13 && collarEll < 0.78) {
          occ[y * size + x] = 2;
          col[y * size + x] = sample(ramp, 0.28, d);
          continue;
        }

        const normY = (ly + 22) / 35;
        let lum = 0.88 - normY * 0.34 - (isNear ? 0 : 0.12);
        // Sculpted golden ankle collar rim + sweeping diagonal side ribbon
        const onCollar = ly >= -24 && ly <= -16 && lx >= -18 && lx <= 16;
        const onStripe = lx >= -2 && lx <= 42 && Math.abs((ly - 2) - Math.sin((lx + 2) * 0.11) * 5.0) < 2.3 && ly > -8;
        if (onCollar || onStripe) {
          occ[y * size + x] = 3;
          col[y * size + x] = sample(gold, 0.84 - normY * 0.28, d);
        } else {
          if (toeEll < 0.72 && ly < 4) lum += 0.12;
          if (lx > 14 && lx < 28 && ly > -3 && ly < 4) lum -= 0.08;
          occ[y * size + x] = 1;
          col[y * size + x] = sample(ramp, lum, d);
        }
      }
    }
    return makeSprite(occ, col, oy + 12);
  }

  const farWingSp = buildWing(54, 72, farWhite);
  const farShoeSp = buildShoe(68, 86, farWhite, false);
  const nearShoeSp = buildShoe(86, 114, whiteL, true);
  const nearWingSp = buildWing(74, 100, whiteL);

  function blit(src, dy) {
    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const sr = sy * size, dr = y * size;
      for (let x = 0; x < size; x++) {
        const c = src[sr + x];
        if (c) data[dr + x] = c;
      }
    }
  }
  function blitRot(src, cx, cy, ang, dy) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const minY = Math.max(0, cy - 64 + dy), maxY = Math.min(size - 1, cy + 28 + dy);
    const minX = Math.max(0, cx - 64), maxX = Math.min(size - 1, cx + 26);
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - dy, dr = py * size;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = src[sy * size + sx];
        if (c) data[dr + px] = c;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 3.8);
    const flap = Math.sin(t * Math.PI / 4.5) * 0.22;

    blitRot(farWingSp, 54, 72, flap, bob);
    blit(farShoeSp, bob);
    blit(nearShoeSp, bob);
    blitRot(nearWingSp, 74, 100, -flap * 1.15, bob);

    if (t % 18 < 8) {
      const r = Math.round(6 * pulse(t % 18, 0, 3, 4, 8));
      if (r >= 2) shine(128, 114 + bob, r, warmW);
    }
    if ((t + 9) % 18 < 6) {
      shine(30, 36 + bob, 4, white);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wingedshoes_hi;
},
function(){
const powerarmor_hi = (() => {
  // パワードスーツ　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const whiteArmor = makeRamp(["#2f3352","#525e85","#7c8cb5","#aebedb","#d4def2","#edf2fa","#ffffff"]);
  const blueArmor = makeRamp(["#0f1c47","#1b3478","#2456b0","#3384de","#5cb4ff","#a3e3ff"]);
  const darkFrame = makeRamp(["#111324","#1e223d","#303759","#49537d","#6977a6"]);
  const coreCyan = makeRamp(["#0a3e5c","#1680a8","#2cc4e8","#7cebff","#d6ffff","#ffffff"]);
  const outD = hex("#181326"), outM = hex("#262b4d"), outL = hex("#586891");
  const white = hex("#fffefb"), iceW = hex("#e0ffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const whiteMask = new Uint8Array(size * size);
  const cx = 82;

  function set(x, y, id, c, isWhite) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    occ[i] = id;
    baseCol[i] = c;
    whiteMask[i] = isWhite ? 1 : 0;
  }

  // Symmetric bulky sci-fi exoskeleton torso matching powerarmor_16bit
  const torsoPoly = [
    [56,28],[108,28],[120,40],[114,82],[104,104],[116,120],[108,142],[86,142],[82,130],
    [78,142],[56,142],[48,120],[60,104],[50,82],[44,40]
  ];
  const pauldronL = [[14,50],[24,26],[46,24],[60,40],[56,74],[34,78],[14,66]];
  const pauldronR = [[150,50],[140,26],[118,24],[104,40],[108,74],[130,78],[150,66]];
  const chestPlateL = [[48,38],[76,42],[76,78],[52,72]];
  const chestPlateR = [[116,38],[88,42],[88,78],[112,72]];
  const collarPoly = [[60,26],[104,26],[96,42],[68,42]];

  for (let y = 18; y < 148; y++) {
    for (let x = 10; x < 154; x++) {
      const dx = x - cx, ax = Math.abs(dx);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const light = -dx / 72;

      // Inner dark mechanical skeleton frame & segmented abs
      if (inPoly(x, y, torsoPoly)) {
        let lum = 0.42 + light * 0.16;
        // Ribbed abdominal exo-plates
        if (y >= 78 && y <= 108 && ax < 22) {
          const rib = ((y - 78) / 8) % 1;
          lum = rib < 0.22 ? 0.18 : 0.45 + Math.sin(rib * Math.PI) * 0.16;
        }
        set(x, y, 1, sample(darkFrame, lum, d), false);
      }

      // Chunky waist & thigh blue/white armor tassets (y: 102..140)
      if (y >= 100 && y <= 142 && ax < 38) {
        if (y >= 100 && y <= 112 && ax < 28) {
          const lum = 0.56 + light * 0.22 - (y - 100) * 0.02;
          set(x, y, 2, sample(blueArmor, lum, d), false);
        } else if (y >= 112 && y <= 141 && ax >= 4) {
          const lx = ax - 20;
          if (lx < 16 && (ax > 6 || y < 128)) {
            let lum = 0.72 + light * 0.18 - (y - 112) * 0.01;
            const isBlueTrim = Math.abs(lx) > 10 || y > 134;
            if (isBlueTrim) {
              set(x, y, 2, sample(blueArmor, lum - 0.08, d), false);
            } else {
              set(x, y, 3, sample(whiteArmor, lum, d), true);
            }
          }
        }
      }

      // High armored blue-trimmed collar around neck gap
      if (inPoly(x, y, collarPoly)) {
        const lum = 0.62 - (y - 26) * 0.02 + light * 0.14;
        set(x, y, 2, sample(blueArmor, lum, d), false);
      }
      // Hollow dark neck recess
      if (Math.hypot(dx / 14, (y - 28) / 8) < 1.0 && y >= 24) {
        set(x, y, 1, sample(darkFrame, 0.12, d), false);
      }

      // Bold angled white-and-blue chest plates flanking reactor
      if (inPoly(x, y, chestPlateL) || inPoly(x, y, chestPlateR)) {
        const isTopBlue = y < 48;
        const isLowerEdge = y > 68;
        let lum = 0.80 + light * 0.18 - (y - 40) * 0.008;
        if (isLowerEdge) lum -= 0.22;
        if (isTopBlue) {
          set(x, y, 2, sample(blueArmor, lum - 0.06, d), false);
        } else {
          // Subtle panel seam line
          if (Math.abs((y - 54) - (ax - 12) * 0.12) < 1.0) lum -= 0.25;
          set(x, y, 3, sample(whiteArmor, lum, d), true);
        }
      }

      // Angular chunky SF pauldrons (left & right shoulders)
      if (inPoly(x, y, pauldronL) || inPoly(x, y, pauldronR)) {
        const side = dx < 0 ? -1 : 1;
        const pyLocal = (y - 24) / 54;
        let lum = 0.84 - pyLocal * 0.36 + (side < 0 ? 0.08 : -0.10);
        // Distinct blue armored outer wing panel & lower bevel stripe
        if (y < 42 || (ax > 50 && y < 62)) {
          set(x, y, 2, sample(blueArmor, lum - 0.05, d), false);
        } else {
          // Glow vent cyan slit on upper shoulder
          if (y >= 54 && y <= 59 && ax >= 40 && ax <= 52) {
            set(x, y, 4, sample(coreCyan, 0.82, d), false);
          } else {
            if (Math.abs(pyLocal - 0.62) < 0.03) lum -= 0.28;
            set(x, y, 3, sample(whiteArmor, lum, d), true);
          }
        }
      }

      // Center reactor housing bevel ring
      const cr = Math.hypot(dx, y - 59);
      if (cr <= 17.5) {
        if (cr > 12.2) {
          const ringL = 0.56 - (dx + (y - 59)) * 0.022;
          set(x, y, 1, sample(darkFrame, ringL, d), false);
        } else {
          // Base glow socket filled dynamically per frame
          set(x, y, 4, sample(coreCyan, 0.45, d), false);
        }
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.55) ? white : iceW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Sweeping light band across white exoskeleton plates
    const pos = 68 + ((t * 4.1) % 192);
    for (let y = 26; y <= 140; y++) {
      const row = y * size;
      for (let x = 16; x <= 148; x++) {
        if (!whiteMask[row + x]) continue;
        const d = Math.abs((x + y * 0.65) - pos);
        if (d <= 6.2) data[row + x] = d < 2.6 ? white : iceW;
      }
    }

    // Regularly pulsing circular blue chest arc reactor
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    for (let j = -12; j <= 12; j++) {
      for (let i = -12; i <= 12; i++) {
        const r = Math.hypot(i, j);
        if (r <= 12.0) {
          const val = clamp((1 - r / 12.0) * 0.78 + glow * 0.44, 0, 1);
          const idx = Math.floor(val * 5);
          plot(cx + i, 59 + j, coreCyan[clamp(idx, 0, 5)]);
        }
      }
    }
    if (glow > 0.82) shine(cx, 59, Math.round(7 + (glow - 0.82) * 14));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return powerarmor_hi;
},
function(){
const jetpack_hi = (() => {
  // ジェットパック　12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const crimson = makeRamp(["#360a1d","#5e0e26","#8c1430","#bd1734","#e32c3d","#f75454","#ff8f87","#ffc7c2"]);
  const silver = makeRamp(["#1a1a30","#2e3152","#4d567d","#7385ad","#9db2d6","#c4d8f2","#e6f2fc","#ffffff"]);
  const strap = makeRamp(["#120f1f","#201c33","#343052","#4e4a73"]);
  const flame = makeRamp(["#0f1f54","#1b499c","#2891de","#42dcf5","#99f4ff","#e0ffff","#ffffff"]);
  const outD = hex("#181224"), outM = hex("#26243d"), outL = hex("#58587d");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  function set(x, y, id, c) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    occ[y * size + x] = id;
    baseCol[y * size + x] = c;
  }

  // Dark shoulder harness belt curving on left side (x: 24..64)
  for (let y = 32; y < 118; y++) {
    const t = (y - 32) / 86;
    const bx = 46 - Math.sin(t * Math.PI) * 16;
    for (let x = Math.floor(bx - 11); x <= Math.ceil(bx + 11); x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const dx = x - bx;
      if (Math.abs(dx) <= 9.5) {
        let lum = 0.48 - Math.abs(dx) * 0.03;
        // Metal adjustment buckle near center of strap
        if (y >= 62 && y <= 74 && Math.abs(dx) <= 8) {
          set(x, y, 2, sample(silver, 0.70 - (y - 62) * 0.03, d));
        } else {
          set(x, y, 1, sample(strap, lum, d));
        }
      }
    }
  }

  // Bridge plate + small cyan gauge between twin rocket pods
  for (let y = 78; y < 106; y++) {
    for (let x = 70; x < 104; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (x >= 80 && x <= 93 && y >= 87 && y <= 98) {
        const cr = Math.hypot((x - 86.5) / 5.5, (y - 92.5) / 4.5);
        set(x, y, 4, sample(flame, 0.85 - cr * 0.35, d));
      } else {
        set(x, y, 2, sample(silver, 0.46 - (y - 78) * 0.01, d));
      }
    }
  }

  // Twin glossy rounded rocket pods (slightly right-facing: left pod back-up, right pod front-down)
  function drawPod(cx, topY, botY, r) {
    for (let y = topY - r; y <= botY + 24; y++) {
      for (let x = cx - r - 4; x <= cx + r + 4; x++) {
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const dx = x - cx;

        // Flared dark-silver thruster bell nozzle beneath pod
        if (y >= botY && y <= botY + 19) {
          const nt = (y - botY) / 19;
          const nw = r * (0.64 + nt * 0.32);
          if (Math.abs(dx) <= nw) {
            const un = dx / nw;
            let lum = 0.50 - un * 0.32 - Math.abs(un + 0.35) * 0.25 + (nt < 0.2 ? 0.14 : 0);
            if (y > botY + 15) lum -= 0.22;
            set(x, y, 2, sample(silver, lum, d));
            continue;
          }
        }

        // Main cylindrical crimson body with domed rounded nose cone
        let inside = false, ny = 0, un = 0;
        if (y < topY) {
          const cr = Math.hypot(dx / r, (y - topY) / r);
          if (cr <= 1.0) { inside = true; un = dx / r; ny = (y - topY) / r; }
        } else if (y <= botY) {
          if (Math.abs(dx) <= r) { inside = true; un = dx / r; ny = 0; }
        }
        if (!inside) continue;

        const nz = Math.sqrt(Math.max(0.05, 1 - un * un - ny * ny * 0.5));
        const spec = Math.exp(-Math.pow((un + 0.42) * 3.8, 2));
        // Wide metallic silver mounting clamps across top-mid & lower body
        const onBand = (y >= topY + 20 && y <= topY + 34) || (y >= botY - 12 && y <= botY);
        if (onBand) {
          let lum = 0.32 + nz * 0.38 + spec * 0.36 - un * 0.14;
          if (y === topY + 20 || y === topY + 34 || y === botY - 12) lum -= 0.22;
          set(x, y, 2, sample(silver, lum, d));
        } else {
          let lum = 0.28 + nz * 0.40 + spec * 0.38 - un * 0.14 - ny * 0.18;
          set(x, y, 3, sample(crimson, lum, d));
        }
      }
    }
  }
  drawPod(68, 44, 102, 20);
  drawPod(112, 48, 106, 21);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 112 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  function drawFlame(cx, topY, len, wMax, dy, phase) {
    for (let ly = 0; ly <= len; ly++) {
      const t = ly / len;
      const hw = wMax * Math.pow(1 - t, 0.72) * (1 + 0.12 * Math.sin(ly * 0.45 + phase));
      const py = topY + ly + dy;
      if (py < 0 || py >= size) continue;
      for (let lx = Math.floor(-hw - 1); lx <= Math.ceil(hw + 1); lx++) {
        const px = cx + lx;
        if (px < 0 || px >= size) continue;
        const r = Math.abs(lx) / Math.max(1, hw);
        if (r > 1.0) continue;
        const heat = clamp((1 - r * 0.85) * (1 - t * 0.58), 0, 1);
        const idx = Math.floor(heat * 6);
        data[py * size + px] = flame[clamp(idx, 0, 6)];
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 36) + 36) % 36;
    const dy = Math.round(Math.sin(t * Math.PI / 6) * 1.8 + Math.sin(t * Math.PI / 18) * 1.5);

    const leftLen = (t % 6) < 3 ? 28 : 20;
    const rightLen = ((t + 2) % 6) < 3 ? 27 : 19;
    drawFlame(68, 120, leftLen, 14, dy, t * 0.9);
    drawFlame(112, 124, rightLen, 15, dy, t * 1.1 + 2);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const sr = sy * size, dr = y * size;
      for (let x = 0; x < size; x++) {
        const c = sprite[sr + x];
        if (c) data[dr + x] = c;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return jetpack_hi;
},
function(){
const leathergloves_hi = (() => {
  // 弓手の革手袋　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function makeRamp(cols) { return cols.map(hex); }

  const nearLeather = makeRamp(["#261114","#451e18","#692f1d","#8f4524","#b5612e","#db8644","#f5b46e","#ffdca3"]);
  const farLeather = makeRamp(["#1f0f12","#361816","#54261a","#73361e","#964b25","#b86834","#d48e54"]);
  const brass = makeRamp(["#572410","#994e16","#d9881a","#ffc523","#ffe566","#fff6ab"]);
  const stitch = hex("#ffca82");
  const outD = hex("#1f1118"), outM = hex("#3b1d1b"), outL = hex("#6e3622");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  function renderGlove(occ, col, ox, oy, ramp, isNear, twitchAmt) {
    function set(x, y, id, c) {
      if (x < 0 || x >= size || y < 0 || y >= size) return;
      occ[y * size + x] = id;
      col[y * size + x] = c;
    }
    const ang = 0.08;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let v = -36; v <= 42; v++) {
      for (let u = -54; u <= 62; u++) {
        const x = Math.round(ox + u * ca - v * sa);
        const y = Math.round(oy + u * sa + v * ca);
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const grain = (hash2(x, y) - 0.5) * 0.06;

        // Flared leather archer cuff & backhand (u: -52..24)
        if (u >= -52 && u <= 24) {
          const halfH = u < -22
            ? 23.0 - ((u + 52) / 30) * 3.0
            : 20.0 + Math.sin(((u + 22) / 46) * Math.PI) * 3.5;
          if (Math.abs(v) <= halfH) {
            const nv = v / halfH;
            let lum = 0.72 - Math.abs(nv + 0.30) * 0.65 + grain - (isNear ? 0 : 0.08);
            // Subtle warm tan edge stitching along backhand
            if (Math.abs(v) > halfH - 3.2 && Math.abs(v) < halfH - 1.5 && ((u + 60) % 6) < 2) {
              set(x, y, 2, stitch); continue;
            }
            // Wrist strap + gleaming brass buckle (u: -26..-15)
            if (u >= -26 && u <= -15 && Math.abs(v) <= halfH) {
              if (u >= -24 && u <= -17 && Math.abs(v) <= 9.5) {
                const rim = Math.abs(u + 20.5) >= 2.2 || Math.abs(v) >= 6.5;
                if (rim) {
                  set(x, y, 3, sample(brass, 0.80 - nv * 0.28, d));
                } else {
                  set(x, y, 1, sample(ramp, 0.25, d));
                }
              } else {
                set(x, y, 1, sample(ramp, lum - 0.14, d));
              }
              continue;
            }
            // Soft knuckle reinforcement pad & stitch line
            if (u >= 6 && u <= 20 && Math.abs(v) < 16) lum += 0.06;
            if (Math.abs(u - 6) < 1.1 && ((v + 40) % 6) < 2) {
              set(x, y, 2, stitch); continue;
            }
            set(x, y, 1, sample(ramp, lum, d));
          }
        }

        // Thumb sleeve tucked downward
        const tu = (u - 9) * 0.72 - (v - 21) * 0.69;
        const tv = (u - 9) * 0.69 + (v - 21) * 0.72;
        if (tu >= -9 && tu <= 18 && Math.abs(tv) <= 8.2) {
          const lum = 0.56 - tv * 0.042 + grain;
          set(x, y, 1, sample(ramp, lum, d));
        }

        // Four fingerless leather stall tubes
        for (let fi = 0; fi < 4; fi++) {
          const fy0 = -14.5 + fi * 9.8;
          const lift = fi === 0 ? -twitchAmt * 5.8 : 0;
          const len = fi === 1 ? 21 : fi === 2 ? 20 : fi === 0 ? 18 : 15;
          const fw = 4.6;
          const ax = 22, ay = fy0, bx = 22 + len, by = fy0 + lift;
          const dx = bx - ax, dy = by - ay;
          const tt = clamp(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const dist = Math.hypot(u - (ax + dx * tt), v - (ay + dy * tt));
          if (dist <= fw) {
            const nv = (v - (ay + dy * tt)) / fw;
            let lum = 0.68 - nv * 0.38 - fi * 0.05 + grain - (isNear ? 0 : 0.08);
            if (tt > 0.82) lum = 0.14;
            else if (dist > fw - 0.9) lum = 0.16;
            set(x, y, 1, sample(ramp, lum, d));
          }
        }
      }
    }
  }

  function makeSprite(occ, col) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > 118 ? outD : y < 50 ? outL : outM;
        }
      }
    }
    return out;
  }

  const farOcc = new Uint8Array(size * size);
  const farCol = new Uint32Array(size * size);
  renderGlove(farOcc, farCol, 68, 56, farLeather, false, 0);
  const farSprite = makeSprite(farOcc, farCol);

  const nearSprites = [0, 0.45, 0.9].map(tw => {
    const occ = new Uint8Array(size * size);
    const col = new Uint32Array(size * size);
    renderGlove(occ, col, 96, 102, nearLeather, true, tw);
    return makeSprite(occ, col);
  });

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r, c2) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : c2;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(farSprite);
    const t = ((frame % 48) + 48) % 48;
    const tw = pulse(t, 14, 20, 24, 30);
    const near = tw > 0.65 ? nearSprites[2] : tw > 0.25 ? nearSprites[1] : nearSprites[0];
    for (let i = 0; i < size * size; i++) {
      if (near[i]) data[i] = near[i];
    }
    if (t >= 26 && t < 38) {
      const r = Math.round(8 * pulse(t, 26, 31, 32, 38));
      if (r >= 2) shine(76, 100, r, warmW);
    }
    if (t >= 6 && t < 16) shine(48, 54, 5, brass[4]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leathergloves_hi;
},
function(){
const redcape_hi = (() => {
  // 勇者のマント　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeRamp(cols) { return cols.map(hex); }

  const crimson = makeRamp(["#38091b","#590e26","#85132e","#b51834","#de2a3c","#f55154","#ff8982","#ffc4bf"]);
  const gold = makeRamp(["#572410","#994e16","#d9881a","#ffc523","#ffe566","#fff6ab","#ffffff"]);
  const outD = hex("#1d0e1f"), outM = hex("#421024"), outL = hex("#7a2234");
  const white = hex("#fffefb"), warmW = hex("#fffbd0");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
  }

  const occ = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);

  function set(x, y, id, c) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    occ[y * size + x] = id;
    baseCol[y * size + x] = c;
  }

  // Thick crimson heroic cloak draped slightly toward the right, matching redcape_16bit
  for (let y = 24; y < 142; y++) {
    const k = (y - 24) / 118;
    const leftX = 32 - Math.pow(k, 0.9) * 10 + Math.sin(k * Math.PI * 1.4) * 3;
    const rightX = 114 + Math.pow(k, 1.0) * 30 - Math.sin(k * Math.PI * 0.8) * 3;
    const topArch = Math.pow((y - 24) / 18, 2);

    for (let x = Math.floor(leftX); x <= Math.ceil(rightX); x++) {
      if (x < 10 || x >= size - 10) continue;
      const u = (x - leftX) / (rightX - leftX);
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Smooth rounded top shoulder arch
      const shoulderY = 26 + Math.pow((u - 0.44) * 2.1, 2) * 16;
      if (y < shoulderY) continue;

      // Billowing undulating lower hem profile (deep scalloped waves!)
      const hemY = 128 + Math.sin(u * Math.PI * 3.2 - 0.6) * 8.5 + (u - 0.4) * 8;
      if (y > hemY) continue;

      // Deep velvet inner throat neck curve at top-center
      const neckEll = Math.hypot((x - 74) / 20, (y - 36) / 12);
      if (neckEll < 0.88 && y > 32) {
        set(x, y, 1, sample(crimson, 0.14 + (1 - neckEll) * 0.10, d));
        continue;
      }

      // Rich sculptural vertical fabric folds catching top-left light
      const foldWave = Math.sin((u * 3.8 + Math.pow(k, 1.1) * 0.65) * Math.PI * 1.4 - 0.5);
      const rimDist = hemY - y;
      let lum = 0.46 + foldWave * 0.28 + (1 - u) * 0.16 - k * 0.12;
      // Dark recess tucked beneath shoulders
      if (y > 46 && y < 64 && u > 0.18 && u < 0.82) lum -= (1 - Math.abs(y - 54) / 10) * 0.08;
      // Crisp wide golden embroidered border running along entire bottom hem!
      if (rimDist <= 11.5) {
        const gt = rimDist / 11.5;
        let gLum = 0.72 + foldWave * 0.24 - (gt < 0.20 || gt > 0.82 ? 0.30 : 0);
        set(x, y, 2, sample(gold, gLum, d));
      } else {
        set(x, y, 1, sample(crimson, lum, d));
      }
    }
  }

  // Gold cord linking the two shoulder clasps
  for (let x = 44; x <= 98; x++) {
    const t = (x - 44) / 54;
    const cy = Math.round(48 + Math.sin(t * Math.PI) * 7.5);
    for (let dy = -2; dy <= 2; dy++) {
      set(x, cy + dy, 2, sample(gold, 0.82 - Math.abs(dy) * 0.22, 0));
    }
  }

  // Two gleaming round embossed gold shoulder clasps (brooches)
  for (const [cx, cy] of [[46, 48], [94, 48]]) {
    for (let j = -10; j <= 10; j++) {
      for (let i = -10; i <= 10; i++) {
        const r = Math.hypot(i, j);
        if (r > 10.2) continue;
        const d = bayer[(cy + j) & 3][(cx + i) & 3] / 16 - 0.5;
        let lum = 0.84 - (i + j) * 0.035;
        if (r > 8.0) lum = 0.22;
        else if (r > 5.8) lum -= 0.14;
        set(cx + i, cy + j, 3, sample(gold, lum, d));
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }
  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? white : warmW;
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI / 24;

    // Billowing wave warp on thick cloth lower body
    for (let y = 0; y < size; y++) {
      const k = Math.max(0, (y - 46) / 96);
      const dx = Math.round(k * k * Math.sin(ph - k * 2.2) * 7.8);
      const sr = y * size;
      for (let x = 0; x < size; x++) {
        const c = sprite[sr + x];
        if (c) {
          const tx = x + dx;
          if (tx >= 0 && tx < size) data[sr + tx] = c;
        }
      }
    }
    if (t >= 4 && t < 16) {
      const r = Math.round(8 * pulse(t, 4, 9, 10, 16));
      if (r >= 2) shine(45, 47, r);
    }
    if (t >= 20 && t < 32) {
      const r = Math.round(8 * pulse(t, 20, 25, 26, 32));
      if (r >= 2) shine(93, 47, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return redcape_hi;
}
]);
