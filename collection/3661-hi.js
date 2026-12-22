window.pixelBatch("3661-hi",[
function(){
const swingride_hi = (() => {
  // 回転空中ブランコ 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rRed = ramp(["#4a0f1d", "#841828", "#be2636", "#e4404a", "#ff7c7a", "#ffc4c0"]);
  const rWhite = ramp(["#6a7494", "#929ebd", "#b8c3dc", "#dbe1ef", "#f2f5fb", "#ffffff"]);
  const rBlue = ramp(["#12326e", "#1d58b0", "#2f86e0", "#64b2f8", "#b0dcff", "#e8f6ff"]);
  const rSilver = ramp(["#3f4862", "#687492", "#96a4c2", "#c8d4e8", "#eef4fc", "#ffffff"]);
  const rGold = ramp(["#5e380b", "#9c6416", "#dca226", "#f8cc40", "#ffe888", "#fff6cc"]);
  const rSlate = ramp(["#1c2036", "#2e3554", "#465076", "#64729c"]);
  const outD = hex("#1f122a"), outM = hex("#3a203e");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  function chainLine(x0, y0, x1, y1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const px = Math.round(x0 + (x1 - x0) * k);
      const py = Math.round(y0 + (y1 - y0) * k);
      setD(px, py, (s % 4 === 0) ? rSilver[5] : rSilver[2]);
      setD(px + 1, py, (s % 4 === 2) ? rSilver[3] : rSilver[1]);
    }
  }

  function drawSeat(sx, sy, isRed, dir) {
    const ix = Math.round(sx), iy = Math.round(sy);
    const pal = isRed ? rRed : rBlue;
    // Bucket seat back + pan angled slightly outward by centrifugal swing
    for (let dy = -6; dy <= 7; dy++) {
      const hw = dy < -2 ? 5 : dy > 5 ? 5 : 7;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.56 - (dy / 14) * 0.34 - (dx * dir / hw) * 0.24;
        if (dy <= -4) v += 0.16;
        if (dy >= 4) v -= 0.18;
        setT(ix + dx, iy + dy, pal[dIdx(v, pal.length, ix + dx, iy + dy, 0.26)]);
      }
    }
    // Gold lap bar accent
    for (let dx = -5; dx <= 5; dx++) {
      setT(ix + dx, iy, rGold[dx * dir < 0 ? 4 : 2]);
    }
    commitT(outD);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const cx = 82;
    const spin = (t / N) * Math.PI * 2;
    const flare = 1 + 0.08 * Math.sin(spin * 2);

    const seats = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const topX = cx + cosA * 40;
      const topY = 60 + sinA * 7.5;
      const sway = Math.sin(spin * 2 + i * 1.1) * 4.0;
      const seatX = cx + cosA * (55 * flare) + sway * 0.35;
      const seatY = 104 + sinA * 10.5 + Math.abs(sway) * 0.5;
      seats.push({ topX, topY, seatX, seatY, z: sinA, isRed: (i & 1) === 0, dir: cosA >= 0 ? 1 : -1 });
    }

    // Tiered circular pedestal base disc
    for (let y = 122; y <= 146; y++) {
      for (let x = 40; x <= 124; x++) {
        const dBot = Math.hypot((x - cx) / 40, (y - 135) / 10.8);
        const dTop = Math.hypot((x - cx) / 39, (y - 129) / 9.5);
        if (dBot > 1.0 && dTop > 1.0) continue;
        if (dTop <= 1.0) {
          if (dTop > 0.80) setT(x, y, rRed[dIdx(0.62 - (x - cx) / 40 * 0.25, rRed.length, x, y, 0.25)]);
          else setT(x, y, rWhite[dIdx(0.76 - dTop * 0.28 - (x - cx) / 80 * 0.14, rWhite.length, x, y, 0.25)]);
        } else {
          setT(x, y, rSlate[dIdx(0.42 - (x - cx) / 60 * 0.20, rSlate.length, x, y, 0.25)]);
        }
      }
    }
    commitT(outD);

    // Back chains & seats behind central carousel pillar
    for (const s of seats.filter(s => s.z < 0).sort((a, b) => a.z - b.z)) {
      chainLine(s.topX, s.topY, s.seatX, s.seatY - 5);
      drawSeat(s.seatX, s.seatY, s.isRed, s.dir);
    }

    // Tall central turned red carousel pillar with gold collar bands
    for (let y = 58; y <= 128; y++) {
      const flareW = y > 116 ? (y - 116) * 0.45 : 0;
      const hw = Math.round(9 + flareW);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const nx = (x - cx) / hw;
        const cyl = Math.cos(nx * Math.PI * 0.48) * 0.34 - nx * 0.22;
        if (Math.abs(y - 77) <= 2 || Math.abs(y - 103) <= 2) {
          setT(x, y, rGold[dIdx(0.55 + cyl, rGold.length, x, y, 0.22)]);
        } else {
          setT(x, y, rRed[dIdx(0.46 + cyl, rRed.length, x, y, 0.28)]);
        }
      }
    }
    commitT(outM);

    // Red-and-white striped spinning umbrella canopy with scalloped valance skirt
    for (let y = 26; y <= 65; y++) {
      const v = (y - 26) / 39;
      const hw = 9 + Math.pow(v, 0.72) * 45;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (y >= 57) {
          const sx = ((x - 20 + Math.round(spin * 14)) % 18 + 18) % 18 / 18;
          const lobe = Math.sqrt(Math.max(0, 1 - Math.pow((sx - 0.5) * 2, 2))) * 8.0;
          if (y > 57 + lobe) continue;
        }
        const nx = (x - cx) / Math.max(1, hw);
        const theta = Math.asin(clamp(nx, -1, 1)) + spin;
        const stripe = Math.floor((theta / (Math.PI * 2)) * 8 + 8) & 1;
        const pal = stripe === 0 ? rRed : rWhite;
        let l = 0.62 - nx * 0.26 - v * 0.16;
        if (y < 32) l += 0.16;
        if (y >= 56) l -= 0.12;
        setT(x, y, pal[dIdx(l, pal.length, x, y, 0.30)]);
      }
    }
    // Gold dome crown finial knob & spire
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        let l = 0.66 - (dx + dy) * 0.08;
        if (dx === -2 && dy === -2) l = 1.0;
        setT(cx + dx, 23 + dy, rGold[dIdx(l, rGold.length, cx + dx, 23 + dy, 0.2)]);
      }
    }
    for (let y = 14; y <= 17; y++) { setT(cx, y, rGold[5]); setT(cx + 1, y, rGold[2]); }
    commitT(outM);

    // Golden horizontal trim band above scalloped canopy skirt
    for (let x = cx - 52; x <= cx + 52; x++) {
      if (data[56 * S + x]) {
        const v = 0.66 - (x - cx) / 52 * 0.28;
        setD(x, 55, rGold[dIdx(v, rGold.length, x, 55, 0.2)]);
        setD(x, 56, rGold[dIdx(v - 0.12, rGold.length, x, 56, 0.2)]);
      }
    }

    // Front swinging seats & silver chains cleanly in front of pillar
    for (const s of seats.filter(s => s.z >= 0).sort((a, b) => a.z - b.z)) {
      chainLine(s.topX, s.topY, s.seatX, s.seatY - 5);
      drawSeat(s.seatX, s.seatY, s.isRed, s.dir);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return swingride_hi;
},
function(){
const hauntedcart_hi = (() => {
  // お化け屋敷ライド車両 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rPurp = ramp(["#150d24", "#24163e", "#3b2362", "#58368e", "#7c50bc", "#a67ae2", "#cfaef8"]);
  const rChar = ramp(["#11111c", "#1d1e2e", "#2c2e44", "#424662", "#62688a", "#8e96b8"]);
  const rVelvet = ramp(["#480d22", "#781838", "#a82650", "#d4446e", "#f07c9e"]);
  const rGold = ramp(["#5a3d10", "#966a1e", "#d29e32", "#f4ca5c", "#ffea98"]);
  const rCyan = ramp(["#1e5a74", "#3694b4", "#5cd0ec", "#a6ecfa", "#dcfaff", "#ffffff"]);
  const outD = hex("#130d1e"), outM = hex("#261938");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }
  function thickHook(x0, y0, x1, y1, r, cArr) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.3) {
            setT(Math.round(cx + dx), Math.round(cy + dy), cArr[dx + dy < 0 ? 3 : 1]);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Subtle bumpy haunted-ride rattle & eerie pale-cyan lantern flicker
    const bounce = [0, -2, 0, 0, -2, 2, 0, -2, 0][t % 9];
    const dy = bounce;
    const flick = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 12) * Math.cos(t * 0.9);
    const bright = flick > 0.68 ? 2 : (flick > 0.35 ? 1 : 0);

    // Twin tufted crimson velvet headrests peeking above cockpit
    for (let y = 57 + dy; y <= 84 + dy; y++) {
      for (let x = 32; x <= 91; x++) {
        const dL = Math.hypot((x - 46) / 15, (y - 67 - dy) / 10);
        const dR = Math.hypot((x - 77) / 15, (y - 67 - dy) / 10);
        if (y < 70 + dy && dL > 1.0 && dR > 1.0) continue;
        const seam = Math.abs(x - 61.5) < 1.2 && y < 78 + dy;
        let v = seam ? 0.08 : 0.60 - (y - 57 - dy) / 28 * 0.28 - (x - 60) / 80 * 0.16;
        // Diamond tuft dimples
        if (Math.hypot(x - 46, y - 66 - dy) < 2.1 || Math.hypot(x - 77, y - 66 - dy) < 2.1) {
          setT(x, y, rGold[3]);
          continue;
        }
        setT(x, y, rVelvet[dIdx(v, rVelvet.length, x, y, 0.28)]);
      }
    }
    commitT(outD);

    // Underside iron bogie wheels (no rail)
    for (const wx of [48, 102]) {
      for (let wy = -10; wy <= 10; wy++) {
        for (let wx0 = -10; wx0 <= 10; wx0++) {
          const d = Math.hypot(wx0, wy);
          if (d > 9.8) continue;
          const v = d < 3.5 ? 0.85 : d < 5.2 ? 0.18 : (0.50 - (wx0 + wy) * 0.04);
          setT(wx + wx0, 121 + dy + wy, rChar[dIdx(v, rChar.length, wx + wx0, 121 + dy + wy, 0.26)]);
        }
      }
    }
    commitT(outD);

    // Right-facing gothic purple-and-charcoal ride carriage hull
    for (let y = 70 + dy; y <= 116 + dy; y++) {
      for (let x = 20; x <= 125; x++) {
        if (y < 86 + dy && x > 47 && x < 92) continue; // open two-seater cockpit
        if (y < 79 + dy && x >= 92) continue;
        if (x < 29 && y > 106 + dy) continue;
        if (x > 112 && y > 107 + dy - (x - 112) * 1.1) continue;
        if (x > 116 && y < 81 + dy + (x - 116) * 0.7) continue;
        const micro = (hash2(x, y) - 0.5) * 0.035;
        if (y >= 106 + dy) {
          const v = 0.42 - (y - 106 - dy) / 10 * 0.28 + micro;
          setT(x, y, rChar[dIdx(v, rChar.length, x, y)]);
        } else {
          let v = 0.56 - (y - 70 - dy) / 38 * 0.28 - (x - 60) / 110 * 0.14 + micro;
          if (y <= 76 + dy && x < 48) v += 0.20;
          if (y <= 82 + dy && x >= 92) v += 0.18;
          if (x > 106) v -= 0.12;
          setT(x, y, rPurp[dIdx(v, rPurp.length, x, y)]);
        }
      }
    }
    commitT(outD);

    // Interior dark lap restraint bar
    for (let y = 86 + dy; y <= 92 + dy; y++) {
      for (let x = 49; x <= 91; x++) {
        setD(x, y, rChar[y === 86 + dy ? 5 : y === 87 + dy ? 3 : 1]);
      }
    }
    // Ornate golden trim rail + rivets along carriage waist
    for (let y = 102 + dy; y <= 106 + dy; y++) {
      for (let x = 25; x <= 114; x++) {
        const v = y === 102 + dy ? 0.88 : y === 106 + dy ? 0.24 : 0.58 - (x - 70) / 90 * 0.18;
        setD(x, y, rGold[dIdx(v, rGold.length, x, y, 0.22)]);
      }
    }
    for (const rx of [36, 56, 76, 98, 108]) {
      setD(rx, 104 + dy, rCyan[4]);
    }

    // Dramatic scalloped violet & black BAT WING side ornament
    for (let y = 44 + dy; y <= 102 + dy; y++) {
      for (let x = 26; x <= 96; x++) {
        const wx = x - 74;
        const wy = y - (90 + dy);
        if (wx > 18 || wx < -46) continue;
        const topArc = -30 + Math.pow((wx + 27) / 45, 2) * 32;
        if (wy < topArc) continue;
        let botArc = 9;
        if (wx < -22) botArc = 2 - Math.abs(Math.sin((wx + 22) * 0.155)) * 12;
        else if (wx < 0) botArc = 7 - Math.abs(Math.sin(wx * 0.16)) * 12;
        else botArc = 7 - (wx / 18) * 7;
        if (wy > botArc) continue;
        const bone = Math.abs(wx + 22) < 1.9 || Math.abs(wx + 4) < 1.9 || wy < topArc + 5.2;
        let v;
        if (bone) {
          v = 0.82 - (wy - topArc) / 36 * 0.28;
          if (wy < topArc + 2.4) v = 0.96;
        } else {
          v = 0.20 + (1 - Math.abs(wy - botArc) / 28) * 0.14 + (hash2(x, y) - 0.5) * 0.04;
        }
        setT(x, y, rPurp[dIdx(v, rPurp.length, x, y, 0.30)]);
      }
    }
    commitT(outD);

    // Curved brass hook extending forward off gothic prow
    thickHook(119, 84 + dy, 136, 68 + dy, 2, rGold);
    thickHook(136, 68 + dy, 141, 74 + dy, 2, rGold);
    commitT(outD);

    // Swaying eerie pale-blue ghost lantern
    const sway = Math.round(Math.sin(t * Math.PI * 2 / 18) * 3.2);
    const lx = 141 + sway;
    const ly = 87 + dy;
    // Fine iron chain
    for (let s = 0; s <= 8; s++) {
      const k = s / 8;
      setD(Math.round(141 + (lx - 141) * k), Math.round(74 + dy + (ly - 8 - (74 + dy)) * k), rChar[5]);
    }
    // Lantern roof cap & base
    for (let y = ly - 10; y <= ly - 6; y++) {
      const hw = 4 + (y - (ly - 10));
      for (let x = lx - hw; x <= lx + hw; x++) setT(x, y, rChar[x < lx ? 3 : 1]);
    }
    for (let y = ly - 6; y <= ly + 7; y++) {
      for (let x = lx - 5; x <= lx + 5; x++) {
        const d = Math.hypot(x - lx, y - ly);
        let c;
        if (Math.abs(x - lx) === 5) c = rChar[2];
        else if (bright === 2) c = d < 3.6 ? rCyan[5] : rCyan[4];
        else if (bright === 1) c = d < 3.2 ? rCyan[4] : rCyan[3];
        else c = d < 2.8 ? rCyan[2] : rCyan[1];
        setT(x, y, c);
      }
    }
    for (let x = lx - 6; x <= lx + 6; x++) { setT(x, ly + 8, rChar[2]); setT(x, ly + 9, rChar[0]); }
    commitT(outD);

    // Crisp eerie cyan twinkle rays pulsing when lantern flares bright
    if (bright >= 1) {
      const len = bright === 2 ? 11 : 7;
      for (const a of [0, 0.78, -0.78, Math.PI, Math.PI + 0.78, Math.PI - 0.78]) {
        const rx = Math.round(lx + Math.cos(a) * len);
        const ry = Math.round(ly + Math.sin(a) * len);
        setD(rx, ry, bright === 2 ? rCyan[5] : rCyan[3]);
        if (bright === 2) setD(Math.round(lx + Math.cos(a) * (len - 2)), Math.round(ly + Math.sin(a) * (len - 2)), rCyan[4]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hauntedcart_hi;
},
function(){
const clownballtoss_hi = (() => {
  // ピエロの玉入れボード 12fps・40コマ
  const S = 164;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rCream = ramp(["#a89ab4", "#c9bdd2", "#e2dae6", "#f2edf4", "#fffcff"]);
  const rRed = ramp(["#560e1c", "#8f1928", "#c82634", "#ec444c", "#ff8482", "#ffd6d2", "#ffffff"]);
  const rOrg = ramp(["#64230a", "#9e3d12", "#d4601a", "#f28a2c", "#ffba58", "#ffe49e"]);
  const rBlue = ramp(["#12326e", "#1e5ab2", "#328ae6", "#6eb8fa", "#b8e2ff", "#ffffff"]);
  const rGold = ramp(["#6e480a", "#b27c14", "#eab426", "#fce054", "#fff4a8", "#ffffff"]);
  const rPink = ramp(["#df7c9c", "#f6a4be", "#ffcadb"]);
  const rMouth = ramp(["#120e22", "#1e1736", "#2c224c"]);
  const outD = hex("#211428"), outM = hex("#3e2444");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(tCol, tOcc, outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          tCol[i] = outC;
          if (tOcc) tOcc[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) {
        tCol[i] = tmpCol[i];
        if (tOcc) tOcc[i] = 1;
        tmpOcc[i] = 0;
      }
    }
  }

  const cx = 82, cy = 89;

  // Curly bright orange side hair puffs behind face board
  const puffs = [
    [32, 75, 16], [27, 94, 15], [35, 111, 14],
    [132, 75, 16], [137, 94, 15], [129, 111, 14]
  ];
  for (const [hx, hy, rad] of puffs) {
    const ir = Math.ceil(rad);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const v = 0.56 - (dx + dy) / (rad * 2.2) - (d / rad) * 0.22 + (hash2(hx + dx, hy + dy) - 0.5) * 0.08;
        setT(hx + dx, hy + dy, rOrg[dIdx(v, rOrg.length, hx + dx, hy + dy, 0.36)]);
      }
    }
  }
  commitT(baseCol, baseOcc, outM);

  // Rounded painted wooden clown face target board
  for (let y = 39; y <= 141; y++) {
    for (let x = 39; x <= 125; x++) {
      const dx = (x - cx) / 42.5, dy = (y - 90) / 50.0;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      let v = 0.72 - dx * 0.16 - dy * 0.18 + (hash2(x, y) - 0.5) * 0.03;
      if (d > 0.85 && dx + dy > 0.1) v -= 0.28;
      if (d > 0.92 && dx + dy < -0.2) v += 0.16;
      setT(x, y, rCream[dIdx(v, rCream.length, x, y, 0.30)]);
    }
  }
  commitT(baseCol, baseOcc, outM);

  // Cute mini blue carnival cap dome & gold band brim
  for (let y = 34; y <= 55; y++) {
    for (let x = 55; x <= 109; x++) {
      if (y < 49) {
        const dx = (x - cx) / 19.0, dy = (y - 49) / 13.5;
        if (dx * dx + dy * dy > 1.0) continue;
        const v = 0.62 - dx * 0.30 - (y - 35) / 14 * 0.16;
        setT(x, y, rBlue[dIdx(v, rBlue.length, x, y, 0.28)]);
      } else {
        const v = 0.76 - (y - 49) / 6 * 0.34 - (x - cx) / 54 * 0.14;
        setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.22)]);
      }
    }
  }
  commitT(baseCol, baseOcc, outD);

  // Soft rosy painted cheeks
  for (const side of [-1, 1]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.8, dy / 4.8);
        if (d <= 1.0) {
          const px = cx + side * 26 + dx, py = 93 + dy;
          baseCol[py * S + px] = rPink[dIdx(0.75 - d * 0.45, rPink.length, px, py, 0.32)];
        }
      }
    }
  }

  // Glossy painted red lipstick mouth surrounding deep dark open target hole
  for (let y = 96; y <= 130; y++) {
    for (let x = 56; x <= 108; x++) {
      const dx = (x - cx) / 25.0, dy = (y - 110.5) / 17.5;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      if (d > 0.64) {
        const v = 0.58 - dy * 0.22 - dx * 0.16;
        baseCol[y * S + x] = rRed[dIdx(v, rRed.length, x, y, 0.28)];
      } else if (d > 0.55) {
        baseCol[y * S + x] = rRed[0];
      } else {
        baseCol[y * S + x] = rMouth[dIdx(0.2 + d * 0.4, rMouth.length, x, y, 0.22)];
      }
    }
  }
  // Crisp white teeth band peek at top inside mouth opening
  for (let y = 101; y <= 104; y++) {
    for (let x = 72; x <= 92; x++) {
      baseCol[y * S + x] = (x === 77 || x === 82 || x === 87) ? rCream[1] : rCream[4];
    }
  }

  // Shiny glossy round red clown nose
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 9.4) continue;
      let v = 0.56 - (dx + dy) * 0.044 - (d / 9.4) * 0.20;
      if (Math.hypot(dx + 3, dy + 3.2) < 2.4) v = 1.0;
      setT(cx + dx, 87 + dy, rRed[dIdx(v, rRed.length, cx + dx, 87 + dy, 0.24)]);
    }
  }
  commitT(baseCol, baseOcc, outD);

  baseOut.set(baseCol);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (!baseOcc[i] && (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S])) {
        baseOut[i] = y > 120 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    const bulbLit = (t >= 18 && t <= 29);

    // Top yellow jackpot bulb above hat
    for (let dy = -9; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.8) continue;
        let c;
        if (bulbLit) c = d < 4.5 ? rGold[5] : rGold[4];
        else {
          let v = 0.62 - (dx + dy) * 0.055;
          if (dx === -2 && dy === -2) v = 0.96;
          c = rGold[dIdx(v, rGold.length, cx + dx, 27 + dy, 0.24)];
        }
        setT(cx + dx, 27 + dy, c);
      }
    }
    commitT(data, null, outD);
    if (bulbLit) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + i * (Math.PI / 6);
        const len = (t & 1) === 0 ? 15 : 12;
        for (let s = 10; s <= len; s++) {
          setD(Math.round(cx + Math.cos(a) * s), Math.round(27 + Math.sin(a) * s), s > len - 3 ? rGold[5] : rGold[3]);
        }
      }
    }

    // Cheerful painted eyes (happy arched ^ blink when bulb lights!)
    for (const side of [-1, 1]) {
      const ex = cx + side * 18, ey = 71;
      if (bulbLit) {
        for (let dx = -6; dx <= 6; dx++) {
          const ay = ey + Math.round(Math.abs(dx) * 0.55) - 2;
          setD(ex + dx, ay, rBlue[1]);
          setD(ex + dx, ay + 1, rBlue[2]);
          setD(ex + dx, ay + 2, rBlue[0]);
        }
      } else {
        for (let dy = -6; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx / 4.8, dy / 5.4);
            if (d > 1.0) continue;
            const glint = Math.hypot(dx + 1.6, dy + 1.8) < 1.5;
            setD(ex + dx, ey + dy, glint ? rCream[4] : outD);
          }
        }
        // Cute arched blue eyebrow
        for (let dx = -5; dx <= 5; dx++) {
          const by = ey - 12 + Math.round((dx * dx) / 10);
          setD(ex + dx, by, rBlue[2]);
          setD(ex + dx, by + 1, rBlue[1]);
        }
      }
    }

    // Small glossy blue ball arcing from bottom-left into open clown mouth
    let bx = -20, by = 0, br = 7.2;
    if (t <= 17) {
      const u = t / 17;
      bx = 28 + u * 54;
      by = 135 - 4 * u * (1 - u) * 53 - u * 23;
      br = u > 0.72 ? 5.6 : 7.4;
    } else if (t >= 31) {
      const u = (t - 31) / 9;
      bx = 28;
      by = 141 - Math.sin(u * Math.PI * 0.5) * 6;
      br = 7.2;
    }
    if (bx > 0) {
      const ix = Math.round(bx), iy = Math.round(by), ir = Math.ceil(br);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          let v = 0.60 - (dx / br) * 0.28 - (dy / br) * 0.30;
          if (Math.hypot(dx + br * 0.35, dy + br * 0.35) < br * 0.26) v = 1.0;
          setT(ix + dx, iy + dy, rBlue[dIdx(v, rBlue.length, ix + dx, iy + dy, 0.22)]);
        }
      }
      commitT(data, null, outD);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clownballtoss_hi;
},
function(){
const foosballtable_hi = (() => {
  // テーブルサッカー台 12fps・40コマ
  const S = 164;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#3f2110", "#68391b", "#945529", "#be743b", "#dd9856", "#f0be7a", "#fae0aa"]);
  const rPitch = ramp(["#0f4428", "#18643a", "#22864e", "#32a462", "#4cc07a"]);
  const rLine = ramp(["#b8c6d8", "#e2eaf4", "#ffffff"]);
  const rSteel = ramp(["#3d465e", "#687492", "#98a6c4", "#cad5ea", "#f0f5fc", "#ffffff"]);
  const rChar = ramp(["#151724", "#24273c", "#3a3e5a", "#585e82"]);
  const rRed = ramp(["#56101c", "#8f1928", "#cc2a38", "#f05056", "#ff8e8c"]);
  const rBlue = ramp(["#123474", "#1d5eb8", "#328ee8", "#74baff"]);
  const rSkin = ramp(["#be8e6a", "#e4b68c", "#fae0c0"]);
  const outD = hex("#1b1324"), outM = hex("#322036");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  // Sturdy dark table legs
  for (const [lx, rx] of [[27, 39], [124, 136]]) {
    for (let y = 98; y <= 130; y++) {
      for (let x = lx; x <= rx; x++) {
        setB(x, y, rChar[dIdx(0.45 - (x - lx) / 12 * 0.30, rChar.length, x, y, 0.24)]);
      }
    }
  }

  // Oblique wooden cabinet housing + lush emerald soccer pitch
  for (let y = 46; y <= 110; y++) {
    const v = clamp((y - 49) / 44, 0, 1);
    const xL = y <= 93 ? Math.round(31 - v * 11) : 20;
    const xR = y <= 93 ? Math.round(132 + v * 11) : 143;
    for (let x = xL; x <= xR; x++) {
      const grain = Math.sin(x * 0.14 + Math.sin(y * 0.35) * 0.9) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      if (y >= 93) {
        let l = y === 93 ? 0.88 : y >= 106 ? 0.22 : 0.52 - (y - 93) / 17 * 0.24;
        setB(x, y, rWood[dIdx(l + grain, rWood.length, x, y)]);
      } else if (y <= 53 || x <= xL + 6 || x >= xR - 6) {
        // Goal mouth recesses on left/right sides
        if (y >= 64 && y <= 82 && (x <= xL + 4 || x >= xR - 4)) {
          setB(x, y, rChar[0]);
        } else {
          let l = y <= 49 ? 0.80 : (x >= xR - 6 ? 0.36 : 0.58);
          setB(x, y, rWood[dIdx(l + grain, rWood.length, x, y)]);
        }
      } else {
        const u = (x - (xL + 7)) / Math.max(1, xR - xL - 14);
        const sv = (y - 54) / 38;
        const stripe = Math.floor(u * 6) & 1;
        let l = stripe === 0 ? 0.48 : 0.62;
        if (y <= 56 || x <= xL + 9 || x >= xR - 9) l = 0.20;
        const c = rPitch[dIdx(l + (hash2(x, y) - 0.5) * 0.04, rPitch.length, x, y)];
        setB(x, y, c);
        // Crisp white soccer field markings
        const dc = Math.hypot((u - 0.5) * 2.2, (sv - 0.5) * 1.15);
        const onMid = Math.abs(u - 0.5) < 0.012;
        const onCircle = Math.abs(dc - 0.25) < 0.025;
        const inPenY = sv > 0.22 && sv < 0.78;
        const onPen = inPenY && ((u < 0.14 && (sv < 0.25 || sv > 0.75 || Math.abs(u - 0.14) < 0.012)) || (u > 0.86 && (sv < 0.25 || sv > 0.75 || Math.abs(u - 0.86) < 0.012)));
        if (onMid || onCircle || onPen) setB(x, y, rLine[1]);
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 96 ? outD : outM;
      }
    }
  }

  function drawPlayer(cx, cy, isRed, kick) {
    const pal = isRed ? rRed : rBlue;
    const dx = Math.round(kick * 5.5);
    // Kicking legs
    for (let y = cy + 4; y <= cy + 12; y++) {
      for (let x = cx - 2 + dx; x <= cx + 2 + dx; x++) {
        setD(x, y, Math.abs(x - (cx + dx)) === 2 ? outD : rChar[x < cx + dx ? 2 : 1]);
      }
    }
    // Jersey torso with collar & shade
    for (let y = cy - 5; y <= cy + 5; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const edge = Math.abs(x - cx) === 5 || y === cy - 5 || y === cy + 5;
        setD(x, y, edge ? outD : pal[dIdx(0.62 - (x - cx) / 10 * 0.30 - (y - cy) / 12 * 0.16, pal.length, x, y, 0.22)]);
      }
    }
    // Head
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx0 = -3; dx0 <= 3; dx0++) {
        const d = Math.hypot(dx0, dy);
        if (d > 3.6) continue;
        setD(cx + dx0, cy - 9 + dy, d > 2.8 ? outD : rSkin[dx0 + dy < 0 ? 2 : 1]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Ball motion: kicked right by central red rod -> rebounds off right goal -> rolls back
    let bx = 82, by = 72, kickRed = 0, kickBlue = 0;
    if (t >= 7 && t <= 11) kickRed = Math.sin(((t - 7) / 4) * Math.PI);
    if (t >= 9 && t <= 20) {
      const u = (t - 9) / 11;
      bx = 82 + u * 47;
      by = 72 - Math.sin(u * Math.PI) * 5;
    } else if (t > 20 && t <= 32) {
      const u = (t - 20) / 12;
      bx = 129 - u * 47;
      by = 72 + Math.sin(u * Math.PI) * 5;
      kickBlue = u < 0.35 ? -Math.sin((u / 0.35) * Math.PI) * 0.7 : 0;
    }

    // Grounded contact shadow & soccer ball
    const ix = Math.round(bx), iy = Math.round(by);
    for (let dx = -4; dx <= 4; dx++) setD(ix + dx, iy + 5, rPitch[0]);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.6) continue;
        if (d > 3.6) setD(ix + dx, iy + dy, outD);
        else setD(ix + dx, iy + dy, (dx === -1 && dy === -1) ? rLine[2] : (dx + dy > 1.5 ? rLine[0] : rLine[1]));
      }
    }

    // 4 gleaming chrome rods with alternating rubber handles
    const rods = [
      { x: 49, isRed: true, handleTop: true, ys: [72], kick: 0 },
      { x: 71, isRed: true, handleTop: false, ys: [65, 81], kick: kickRed },
      { x: 93, isRed: false, handleTop: true, ys: [65, 81], kick: kickBlue },
      { x: 115, isRed: false, handleTop: false, ys: [72], kick: 0 }
    ];
    for (const r of rods) {
      for (let y = 40; y <= 102; y++) {
        setD(r.x - 1, y, rSteel[4]);
        setD(r.x, y, rSteel[2]);
        setD(r.x + 1, y, outD);
      }
      const hy0 = r.handleTop ? 28 : 101;
      const hy1 = r.handleTop ? 42 : 115;
      for (let y = hy0; y <= hy1; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          const isEdge = Math.abs(dx) === 3 || y === hy0 || y === hy1;
          setD(r.x + dx, y, isEdge ? outD : rChar[(y & 2) === 0 ? (dx < 0 ? 3 : 1) : 0]);
        }
      }
      for (const py of r.ys) drawPlayer(r.x, py, r.isRed, r.kick);
    }

    // Goal bounce impact spark
    if (t >= 19 && t <= 22) {
      for (const [sx, sy] of [[131, 67], [134, 72], [131, 77]]) {
        setD(sx, sy, rLine[2]); setD(sx - 1, sy, rLine[1]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return foosballtable_hi;
},
function(){
const billiardtable_hi = (() => {
  // ビリヤード台 12fps・40コマ
  const S = 164;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.36) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWalnut = ramp(["#26130b", "#402112", "#61341d", "#864a28", "#ab6638", "#cb884e", "#e4b276"]);
  const rFelt = ramp(["#0b3d28", "#125b3a", "#197e4f", "#249c62", "#38b678"]);
  const rGold = ramp(["#8a5c18", "#c8902a", "#f2c852", "#fff0a8"]);
  const rPocket = ramp(["#0d0e18", "#181a28", "#282c42"]);
  const ballCols = {
    w: ramp(["#7e8aa6", "#aeb8d0", "#dce2f0", "#f4f6fc", "#ffffff"]),
    y: ramp(["#7e5208", "#c68a14", "#f4c42e", "#ffe674", "#ffffff"]),
    r: ramp(["#64101c", "#a61e2e", "#dc3440", "#ff7c7a", "#ffffff"]),
    b: ramp(["#123474", "#1f5eb6", "#368ee8", "#7ec4ff", "#ffffff"]),
    p: ramp(["#48186e", "#762cb0", "#a64ee2", "#d296ff", "#ffffff"]),
    o: ramp(["#722c0c", "#b84c16", "#ec7824", "#ffba64", "#ffffff"]),
    k: ramp(["#12121c", "#242434", "#3c3e54", "#686e8a", "#ffffff"]),
  };
  const outD = hex("#1b1120"), outM = hex("#321f2a");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  // Sturdy carved walnut legs under corners
  for (const [lx, rx] of [[27, 39], [124, 136]]) {
    for (let y = 102; y <= 128; y++) {
      for (let x = lx; x <= rx; x++) {
        setB(x, y, rWalnut[dIdx(0.42 - (x - lx) / 12 * 0.28, rWalnut.length, x, y, 0.26)]);
      }
    }
  }

  // Oblique walnut billiard table frame & plush baize emerald surface
  for (let y = 42; y <= 112; y++) {
    const v = clamp((y - 44) / 48, 0, 1);
    const xL = y <= 94 ? Math.round(31 - v * 13) : 18;
    const xR = y <= 94 ? Math.round(132 + v * 13) : 145;
    for (let x = xL; x <= xR; x++) {
      if ((y === 42 || y === 112) && (x < xL + 3 || x > xR - 3)) continue;
      const grain = Math.sin(x * 0.14 + Math.sin(y * 0.35) * 0.8) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      if (y >= 94) {
        let l = y === 94 ? 0.86 : y >= 109 ? 0.18 : 0.48 - (y - 94) / 18 * 0.24;
        setB(x, y, rWalnut[dIdx(l + grain, rWalnut.length, x, y)]);
      } else if (y <= 50 || y >= 88 || x <= xL + 8 || x >= xR - 8) {
        let l = y <= 45 ? 0.78 : (y >= 88 || x >= xR - 5 ? 0.30 : 0.56);
        setB(x, y, rWalnut[dIdx(l + grain, rWalnut.length, x, y)]);
      } else {
        // Lush brushed emerald baize playfield with cushion inner shadow
        const cushionAO = Math.min((x - (xL + 9)) / 6, ((xR - 9) - x) / 6, (y - 51) / 5, (87 - y) / 4);
        let l = 0.62 - (y - 50) / 42 * 0.18 + (hash2(x, y) - 0.5) * 0.05;
        if (cushionAO < 1) l *= (0.45 + 0.55 * clamp(cushionAO, 0, 1));
        setB(x, y, rFelt[dIdx(l, rFelt.length, x, y, 0.32)]);
      }
    }
  }

  // Pearl/gold diamond rail sights along top & front walnut rails
  for (const sx of [55, 82, 109]) {
    if (sx !== 82) {
      for (let d = -2; d <= 2; d++) {
        setB(sx + d, 46, rGold[Math.abs(d) < 1 ? 3 : 1]);
        setB(sx, 46 + (d >> 1), rGold[2]);
        setB(sx + d, 91, rGold[Math.abs(d) < 1 ? 3 : 1]);
      }
    }
  }

  // 6 dark leather-rimmed pockets (4 corners + 2 side pockets)
  const pockets = [
    [38, 49], [82, 47], [125, 49],
    [29, 88], [82, 90], [134, 88]
  ];
  for (const [px0, py0] of pockets) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        setB(px0 + dx, py0 + dy, d > 4.9 ? rWalnut[1] : rPocket[d < 2.8 ? 0 : 1]);
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 96 ? outD : outM;
      }
    }
  }

  function drawBall(cx, cy, pal) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const r = 5.4;
    for (let dx = -4; dx <= 5; dx++) {
      setD(ix + dx, iy + 5, rFelt[0]);
      if (Math.abs(dx) < 4) setD(ix + dx, iy + 6, rFelt[0]);
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.9) continue;
        if (d > r) { setD(ix + dx, iy + dy, outD); continue; }
        let v = 0.56 - (dx / r) * 0.28 - (dy / r) * 0.30;
        if (Math.hypot(dx + 1.9, dy + 2.0) < 1.5) v = 1.0;
        setD(ix + dx, iy + dy, pal[dIdx(v, pal.length, ix + dx, iy + dy, 0.22)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Cue ball glides rightward -> breaks apex yellow ball -> nudges & sparks
    let cueX = 47, apexNudge = 0, spark = 0;
    if (t <= 14) {
      const u = t / 14;
      cueX = 47 + u * u * 39;
    } else if (t <= 22) {
      const u = (t - 14) / 8;
      cueX = 86 - u * 9;
      apexNudge = Math.sin(u * Math.PI) * 5.5;
      spark = u < 0.45 ? 1 : 0;
    } else {
      const u = (t - 22) / 17;
      cueX = 77 - u * 30;
    }

    const rack = [
      [97 + apexNudge, 69, ballCols.y],
      [107, 63, ballCols.r], [107, 75, ballCols.b],
      [117, 57, ballCols.p], [117, 69, ballCols.k], [117, 81, ballCols.o]
    ];
    for (const [rx, ry, pal] of rack) drawBall(rx, ry, pal);
    drawBall(cueX, 69, ballCols.w);

    if (spark) {
      for (let d = -5; d <= 5; d++) {
        setD(92 + d, 63, Math.abs(d) < 2 ? ballCols.w[4] : ballCols.y[3]);
        setD(92, 63 + d, Math.abs(d) < 2 ? ballCols.w[4] : ballCols.y[3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return billiardtable_hi;
},
function(){
const bowlinglane_hi = (() => {
  // ボウリングレーン 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#563214", "#865224", "#b47636", "#d89c4e", "#eec070", "#fae0a4", "#fff4d0"]);
  const rGutter = ramp(["#151828", "#22263e", "#383f60", "#58628a", "#8694ba"]);
  const rRed = ramp(["#4e0e1c", "#861828", "#c22634", "#ea464e", "#ff8482", "#ffd2ce"]);
  const rPin = ramp(["#7e8aa6", "#aeb8d0", "#d4deee", "#edf2fa", "#ffffff"]);
  const rPit = ramp(["#0f101c", "#1a1c2e", "#262842"]);
  const outD = hex("#1b1324"), outM = hex("#322036");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  // Rear dark pin deck pit box + glossy red top fascia beam
  for (let y = 24; y <= 67; y++) {
    for (let x = 31; x <= 132; x++) {
      if (y <= 32) {
        const v = 0.72 - (y - 24) / 8 * 0.44;
        setB(x, y, rRed[dIdx(v, rRed.length, x, y, 0.28)]);
      } else {
        setB(x, y, rPit[dIdx(0.2 + (y - 32) / 35 * 0.3, rPit.length, x, y, 0.26)]);
      }
    }
  }

  // Perspective varnished maple bowling lane + curved side gutters
  for (let y = 60; y <= 141; y++) {
    const v = (y - 60) / 81;
    const laneL = Math.round(42 - v * 16);
    const laneR = Math.round(121 + v * 16);
    const gutW = Math.round(7 + v * 4.5);
    for (let x = laneL - gutW; x <= laneR + gutW; x++) {
      if (x < laneL || x > laneR) {
        const side = x < laneL ? (x - (laneL - gutW)) / gutW : (laneR + gutW - x) / gutW;
        let l = side < 0.24 ? 0.85 : 0.28 + Math.abs(side - 0.6) * 0.35;
        setB(x, y, rGutter[dIdx(l, rGutter.length, x, y, 0.25)]);
      } else {
        const u = (x - laneL) / Math.max(1, laneR - laneL);
        const plank = Math.floor(u * 14);
        let l = (plank & 1) ? 0.66 : 0.52;
        if (Math.abs(u * 14 - Math.round(u * 14)) < 0.06) l -= 0.14;
        // Varnished glossy central lane reflection
        l += Math.exp(-Math.pow((u - 0.5) / 0.18, 2)) * (0.28 - v * 0.08);
        // Overhead shadow cast near pin pit
        if (y < 76) l -= (76 - y) / 16 * 0.22;
        if (y >= 137) l = 0.22;
        l += (hash2(x, y) - 0.5) * 0.03;
        // Classic red lane targeting chevron arrows
        const arrow = (y >= 108 && y <= 116) && (
          Math.abs(Math.abs(u - 0.5) - (y - 108) * 0.011) < 0.014 ||
          (y >= 112 && Math.abs(Math.abs(u - 0.32) - (y - 112) * 0.011) < 0.013) ||
          (y >= 112 && Math.abs(Math.abs(u - 0.68) - (y - 112) * 0.011) < 0.013)
        );
        setB(x, y, arrow ? rRed[2] : rWood[dIdx(l, rWood.length, x, y)]);
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 100 ? outD : outM;
      }
    }
  }

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 10; y < S - 10; y++) {
      const r = y * S;
      for (let x = 10; x < S - 10; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outD;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }

  // Sculpted bowling pin profile widths from top head down to base
  const pinHW = [2.2, 3.0, 3.2, 2.8, 2.1, 2.0, 2.3, 3.2, 4.2, 4.8, 5.0, 4.9, 4.6, 4.2, 3.6, 3.1];
  function drawPin(cx, botY, shine) {
    const h = pinHW.length;
    for (let r = 0; r < h; r++) {
      const y = botY - (h - 1 - r);
      const hw = pinHW[r];
      const ih = Math.ceil(hw);
      for (let dx = -ih; dx <= ih; dx++) {
        if (Math.abs(dx) > hw) continue;
        const nx = dx / hw;
        const isStripe = r === 4 || r === 5;
        let l = (shine ? 0.85 : 0.64) - nx * 0.36;
        if (nx < -0.35) l = shine ? 1.0 : 0.90;
        const pal = isStripe ? rRed : rPin;
        setT(cx + dx, y, pal[dIdx(l, pal.length, cx + dx, y, 0.22)]);
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // 10 crisp pins arranged in classic triangular rack back-to-front
    const shine = (t >= 18 && t <= 26);
    for (const px of [55, 73, 91, 109]) drawPin(px, 65, shine && t >= 20);
    for (const px of [64, 82, 100]) drawPin(px, 72, shine && t >= 19);
    for (const px of [73, 91]) drawPin(px, 79, shine);
    drawPin(82, 86, shine);

    // Red overhead pinsetter bar descends to groom pins, shines, lifts back up
    let barY = 38;
    if (t >= 4 && t <= 14) {
      const u = (t - 4) / 10;
      barY = Math.round(38 + u * u * 35);
    } else if (t > 14 && t <= 24) {
      barY = 73;
    } else if (t > 24 && t <= 36) {
      const u = (t - 24) / 12;
      barY = Math.round(73 - u * 35);
    }

    // Steel suspension guide arms
    for (let y = 32; y <= barY; y++) {
      for (const sx of [44, 117]) {
        setD(sx, y, rGutter[4]);
        setD(sx + 1, y, rGutter[2]);
        setD(sx + 2, y, outD);
      }
    }
    // Glossy beveled red sweep bar
    for (let y = barY; y <= barY + 9; y++) {
      const ny = (y - barY) / 9;
      for (let x = 36; x <= 127; x++) {
        let l = y === barY ? 0.92 : y <= barY + 2 ? 0.72 : 0.44 - ny * 0.28;
        setT(x, y, rRed[dIdx(l, rRed.length, x, y, 0.26)]);
      }
    }
    // Silver end cap brackets on sweep bar
    for (const ex of [38, 122]) {
      for (let y = barY + 2; y <= barY + 7; y++) {
        for (let dx = 0; dx < 4; dx++) setT(ex + dx, y, rPin[dx < 2 ? 4 : 1]);
      }
    }
    commitT();

    // Sweeping glint star across freshly racked bowling pins
    if (t >= 19 && t <= 25) {
      const sx = 62 + (t - 19) * 6.5, sy = 56;
      for (let d = -5; d <= 5; d++) {
        setD(Math.round(sx) + d, sy, Math.abs(d) < 2 ? rPin[4] : rPin[3]);
        setD(Math.round(sx), sy + d, Math.abs(d) < 2 ? rPin[4] : rPin[3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bowlinglane_hi;
},
function(){
const automahjong_hi = (() => {
  // 全自動麻雀卓 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rFrame = ramp(["#151624", "#24273c", "#383d58", "#505778", "#6e779c", "#98a2c4"]);
  const rFelt = ramp(["#0c4028", "#135e3a", "#1c804e", "#289e62", "#3eb878"]);
  const rIvory = ramp(["#9c9484", "#c8c0ae", "#e6dfd0", "#f8f4e8", "#ffffff"]);
  const rTileG = ramp(["#126238", "#1c8c50", "#2eb66a", "#68dc96"]);
  const rPit = ramp(["#0c0f18", "#161c2c", "#262f48"]);
  const sYel = hex("#f6cf48"), sRed = hex("#e8484c"), sBlu = hex("#54b0f6"), sWht = hex("#f8f9fc");
  const outD = hex("#141122"), outM = hex("#262238");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  // Thick rounded-square outer charcoal cabinet frame
  for (let y = 21; y <= 142; y++) {
    for (let x = 21; x <= 142; x++) {
      const dx = Math.max(0, 32 - x, x - 131);
      const dy = Math.max(0, 32 - y, y - 131);
      if (Math.hypot(dx, dy) > 11.4) continue;
      let v = 0.50 - (y - 21) / 121 * 0.22 - (x - 21) / 121 * 0.14 + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 25 || x <= 25) v += 0.22;
      if (y >= 133) v = 0.20 - (y - 133) / 10 * 0.10;
      if (x >= 137) v -= 0.14;
      setB(x, y, rFrame[dIdx(v, rFrame.length, x, y)]);
    }
  }

  // Lush emerald-green baize square felt surface with inner rim AO
  for (let y = 35; y <= 128; y++) {
    for (let x = 35; x <= 128; x++) {
      if (x === 35 || x === 128 || y === 35 || y === 128) {
        setB(x, y, outD);
        continue;
      }
      const rim = Math.min(x - 36, 127 - x, y - 36, 127 - y) / 7;
      let l = 0.58 - (82 - y) / 96 * 0.14 + (hash2(x, y) - 0.5) * 0.05;
      if (rim < 1) l *= (0.48 + 0.52 * clamp(rim, 0, 1));
      setB(x, y, rFelt[dIdx(l, rFelt.length, x, y, 0.34)]);
    }
  }

  // 4 recessed point-stick trays embedded along outer rails
  function drawTray(x0, y0, x1, y1, horiz, cols) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        setB(x, y, (x === x0 || y === y0) ? rPit[0] : (x === x1 || y === y1) ? rFrame[4] : rPit[1]);
      }
    }
    if (horiz) {
      const w = Math.floor((x1 - x0 - 8) / 3);
      for (let i = 0; i < 3; i++) {
        const sx = x0 + 3 + i * (w + 2);
        for (let x = sx; x < sx + w - 1; x++) {
          setB(x, y0 + 2, cols[i]);
          setB(x, y0 + 3, cols[i]);
        }
      }
    } else {
      const h = Math.floor((y1 - y0 - 8) / 3);
      for (let i = 0; i < 3; i++) {
        const sy = y0 + 3 + i * (h + 2);
        for (let y = sy; y < sy + h - 1; y++) {
          setB(x0 + 2, y, cols[i]);
          setB(x0 + 3, y, cols[i]);
        }
      }
    }
  }
  drawTray(58, 26, 105, 31, true, [sWht, sYel, sRed]);
  drawTray(58, 132, 105, 137, true, [sWht, sBlu, sYel]);
  drawTray(26, 58, 31, 105, false, [sWht, sRed, sYel]);
  drawTray(132, 58, 137, 105, false, [sWht, sBlu, sRed]);

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 130 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    let lidOpen = 0, wallLift = 0;
    if (t >= 6 && t <= 12) lidOpen = (t - 6) / 6;
    else if (t > 12 && t <= 28) {
      lidOpen = 1;
      if (t <= 18) wallLift = (t - 12) / 6;
      else if (t <= 23) wallLift = 1;
      else wallLift = 1 - (t - 23) / 5;
    } else if (t > 28 && t <= 34) lidOpen = 1 - (t - 28) / 6;

    // Central automatic dice elevator hatch panel
    for (let y = 64; y <= 99; y++) {
      for (let x = 64; x <= 99; x++) {
        if (x === 64 || x === 99 || y === 64 || y === 99) { setD(x, y, outD); continue; }
        if (lidOpen > 0.2) {
          const inset = Math.round(lidOpen * 7);
          const inInner = x >= 66 + inset && x <= 97 - inset && y >= 66 + inset && y <= 97 - inset;
          setD(x, y, inInner ? rFrame[1] : rPit[0]);
        } else {
          const isRim = x <= 66 || x >= 97 || y <= 66 || y >= 97;
          if (isRim) setD(x, y, rFrame[y <= 66 || x <= 66 ? 4 : 1]);
          else setD(x, y, rFrame[dIdx(0.32 - (y - 67) / 30 * 0.14, rFrame.length, x, y, 0.22)]);
        }
      }
    }
    if (lidOpen <= 0.2) {
      // Center illuminated dice button cap
      for (let y = 78; y <= 85; y++) {
        for (let x = 78; x <= 85; x++) {
          setD(x, y, (x === 78 || y === 78) ? rFrame[5] : rFrame[3]);
        }
      }
      setD(81, 81, sYel); setD(82, 81, sYel); setD(81, 82, sYel); setD(82, 82, sYel);
    }

    // 4 automatic rising double-stacked ivory & jade mahjong tile walls
    if (wallLift > 0.05) {
      const h = Math.max(1, Math.round(wallLift * 9));
      // Top & bottom horizontal walls (6 tile stacks each)
      for (const baseY of [51, 108]) {
        for (let i = 0; i < 6; i++) {
          const tx = 55 + i * 9;
          // Green back top face
          for (let y = baseY - h; y <= baseY + 3 - h; y++) {
            for (let x = tx; x <= tx + 6; x++) {
              setD(x, y, rTileG[y === baseY - h ? 3 : x === tx + 6 ? 0 : 2]);
            }
          }
          // Ivory porcelain front edge
          for (let y = baseY + 4 - h; y <= baseY + 6; y++) {
            for (let x = tx; x <= tx + 6; x++) {
              const seam = y === baseY + 4 - h + Math.floor(h / 2) + 1;
              setD(x, y, seam ? rIvory[1] : rIvory[x === tx + 6 ? 1 : 3]);
            }
          }
          // Thin divider outline
          for (let y = baseY - h; y <= baseY + 6; y++) setD(tx + 7, y, outD);
        }
      }
      // Left & right vertical tile walls
      for (const baseX of [46, 109]) {
        for (let i = 0; i < 5; i++) {
          const ty = 58 + i * 9;
          for (let y = ty - h; y <= ty + 5 - h; y++) {
            for (let x = baseX; x <= baseX + 8; x++) {
              setD(x, y, rTileG[x === baseX ? 3 : y === ty + 5 - h ? 0 : 2]);
            }
          }
          for (let y = ty + 6 - h; y <= ty + 6; y++) {
            for (let x = baseX; x <= baseX + 8; x++) setD(x, y, rIvory[2]);
          }
          for (let x = baseX; x <= baseX + 8; x++) setD(x, ty + 7, outD);
        }
      }
      // Crisp specular glint sweeping across top tile row
      if (wallLift > 0.85) {
        const gx = 57 + ((t * 6) % 48);
        setD(gx, 51 - h, rIvory[4]); setD(gx + 1, 51 - h, rIvory[4]);
        setD(105 - ((t * 6) % 48), 108 - h, rIvory[4]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return automahjong_hi;
},
function(){
const blocktower_hi = (() => {
  // バランス積み木タワー 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#3f2310", "#643819", "#8c5226", "#b26f36", "#d2904c", "#e8b46c", "#f6d28e", "#fde7b8"]);
  const gapCol = hex("#261614");
  const outD = hex("#241418"), outM = hex("#3e2420");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT(outC) {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = outC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }
  function polyT(pts, shadeFn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          setT(x, y, shadeFn(x, y));
        }
      }
    }
  }

  function drawBlock(x0, y0, w, h, d, seed, isLong) {
    const x1 = x0 + w, y1 = y0 + h;
    const dx = d, dy = -Math.round(d * 0.45);
    const toneShift = (hash2(seed, 7) - 0.5) * 0.10;
    // Top face (warm pale sunlit birch/pine wood)
    polyT([[x0, y0], [x1, y0], [x1 + dx, y0 + dy], [x0 + dx, y0 + dy]], (x, y) => {
      const g = Math.sin((isLong ? y : x) * 0.85 + seed) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      return rWood[dIdx(0.76 + toneShift + g, rWood.length, x, y, 0.28)];
    });
    // Right side face (rich shaded end grain / side grain)
    polyT([[x1, y0], [x1 + dx, y0 + dy], [x1 + dx, y1 + dy], [x1, y1]], (x, y) => {
      const g = Math.sin(y * 1.05 + seed * 2) * 0.07 + (hash2(x, y) - 0.5) * 0.04;
      return rWood[dIdx(0.32 + toneShift + g, rWood.length, x, y, 0.30)];
    });
    // Front face (beveled midtone birch wood)
    polyT([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (x, y) => {
      const g = Math.sin((isLong ? y * 0.95 : (x + y * 0.3) * 0.7) + seed) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      let v = 0.56 + toneShift + g;
      if (y === y0) v = 0.88;
      if (y === y1) v = 0.24;
      if (x === x1) v = 0.14;
      return rWood[dIdx(v, rWood.length, x, y, 0.28)];
    });
    commitT(outM);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Smoothly pull out middle right block, subtle tension wobble above, push back in
    let pull = 0, wobble = 0;
    if (t >= 6 && t <= 22) {
      const u = (t - 6) / 16;
      pull = Math.round(u * u * (3 - 2 * u) * 32);
      if (u > 0.35) wobble = Math.round(Math.sin((t - 6) * 1.4) * 1.6);
    } else if (t > 22 && t <= 29) {
      pull = 32;
      wobble = Math.round(Math.sin((t - 22) * 1.6) * 2.2);
    } else if (t > 29 && t <= 42) {
      const u = (t - 29) / 13;
      pull = Math.round((1 - u * u * (3 - 2 * u)) * 32);
    }

    const baseX = 43, baseY = 131;
    const layerH = 11;
    const layers = 9;

    for (let L = 0; L < layers; L++) {
      const sw = (L > 4) ? wobble : 0;
      const y0 = baseY - L * layerH;
      const even = (L & 1) === 0;
      if (even) {
        for (let i = 0; i < 3; i++) {
          const bx = baseX + i * 20 + sw;
          const off = (L === 4 && i === 2) ? pull : 0;
          drawBlock(bx + off, y0, 18, layerH, 20, L * 11 + i * 3, false);
        }
      } else {
        for (let i = 2; i >= 0; i--) {
          const ox = i * 7;
          const oy = -Math.round(i * 3);
          drawBlock(baseX + ox + sw, y0 + oy, 58, layerH, 6, L * 13 + i * 5, true);
        }
      }
    }

    // Dark recessed gap shadow revealed when middle right block slides outward
    if (pull > 4) {
      const yGap = baseY - 4 * layerH;
      for (let y = yGap + 2; y <= yGap + layerH - 1; y++) {
        for (let x = baseX + 41; x <= Math.min(baseX + 58, baseX + 38 + pull); x++) {
          if (data[y * S + x] === 0) data[y * S + x] = gapCol;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blocktower_hi;
},
function(){
const backgammon_hi = (() => {
  // バックギャモン盤 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWalnut = ramp(["#28140c", "#422213", "#64351c", "#8c4e29", "#b06a38", "#d08c50"]);
  const rCream = ramp(["#c8b694", "#dfd0b0", "#eee2c6", "#f8f0dc"]);
  const rRed = ramp(["#6a1420", "#9c1e2a", "#cc323a", "#e85458"]);
  const rTan = ramp(["#6e5438", "#947450", "#b6946c", "#d2b48c"]);
  const rGold = ramp(["#6e4a12", "#b48224", "#eac048", "#fff09c"]);
  const rWht = ramp(["#a89e8c", "#cfc6b4", "#ede6d6", "#fffcf2"]);
  const rBlk = ramp(["#151620", "#262838", "#3e4258", "#626886"]);
  const outD = hex("#1b101e"), outM = hex("#321c26");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }
  function polyB(pts, shadeFn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = Math.max(8, minY); y <= Math.min(S - 9, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(8, Math.floor(xs[i])); x <= Math.min(S - 9, Math.ceil(xs[i + 1])); x++) {
          setB(x, y, shadeFn(x, y));
        }
      }
    }
  }

  // Open walnut wooden backgammon case in crisp 3/4 view
  for (let y = 36; y <= 128; y++) {
    for (let x = 18; x <= 145; x++) {
      const grain = Math.sin(x * 0.12 + Math.sin(y * 0.4) * 0.8) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
      let v = 0.54 + grain;
      if (y <= 40 || x <= 21) v = 0.78 + grain;
      else if (y >= 117) v = 0.34 - (y - 117) / 11 * 0.18 + grain;
      else if (x >= 141) v = 0.28 + grain;
      setB(x, y, rWalnut[dIdx(v, rWalnut.length, x, y)]);
    }
  }

  // Two recessed cream suede playing halves
  for (const [x0, x1] of [[27, 76], [87, 136]]) {
    for (let y = 46; y <= 112; y++) {
      for (let x = x0; x <= x1; x++) {
        const ao = y <= 49 || x <= x0 + 2;
        let v = ao ? 0.25 : 0.76 - (y - 46) / 66 * 0.12 + (hash2(x, y) - 0.5) * 0.04;
        setB(x, y, rCream[dIdx(v, rCream.length, x, y, 0.32)]);
      }
    }
  }

  // Crisp alternating red & warm tan long triangular inlaid points
  function drawPoints(xStart) {
    for (let i = 0; i < 6; i++) {
      const x0 = xStart + i * 8.15;
      const x1 = x0 + 7.7;
      const xm = (x0 + x1) * 0.5;
      const redTop = (i & 1) === 0;
      const pTop = redTop ? rRed : rTan;
      const pBot = redTop ? rTan : rRed;
      polyB([[x0, 46], [x1, 46], [xm, 74]], (x, y) => pTop[dIdx(0.68 - (x - xm) / 8 * 0.22 - (y - 46) / 28 * 0.18, pTop.length, x, y, 0.26)]);
      polyB([[x0, 112], [x1, 112], [xm, 84]], (x, y) => pBot[dIdx(0.62 - (x - xm) / 8 * 0.22 - (112 - y) / 28 * 0.18, pBot.length, x, y, 0.26)]);
    }
  }
  drawPoints(27.4);
  drawPoints(87.4);

  // Center walnut spine bar & twin gleaming brass hinges
  for (let y = 42; y <= 116; y++) {
    for (let x = 77; x <= 86; x++) {
      const v = x < 81 ? 0.58 : x > 83 ? 0.18 : 0.36;
      setB(x, y, rWalnut[dIdx(v, rWalnut.length, x, y, 0.24)]);
    }
  }
  for (const hy of [55, 96]) {
    for (let y = hy; y <= hy + 8; y++) {
      for (let x = 78; x <= 85; x++) {
        setB(x, y, rGold[dIdx(0.76 - (x - 78) / 7 * 0.44 - (y - hy) / 8 * 0.16, rGold.length, x, y, 0.22)]);
      }
    }
    setB(80, hy + 2, outD); setB(83, hy + 6, outD);
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 116 ? outD : outM;
      }
    }
  }

  function drawChecker(cx, cy, isWhite, elevated) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const pal = isWhite ? rWht : rBlk;
    if (!elevated) {
      for (let dx = -4; dx <= 4; dx++) setD(ix + dx, iy + 5, outD);
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6.0, dy / 5.4);
        if (d > 1.0) continue;
        if (d > 0.80) { setD(ix + dx, iy + dy, outD); continue; }
        let v = 0.60 - (dx + dy) * 0.055;
        if (d > 0.56 && d < 0.72) v -= 0.18; // turned inner rim groove
        setD(ix + dx, iy + dy, pal[dIdx(v, pal.length, ix + dx, iy + dy, 0.22)]);
      }
    }
  }

  const whites = [
    [32, 52], [32, 60], [92, 106], [92, 98], [116, 106], [124, 52]
  ];
  const blacks = [
    [32, 106], [32, 98], [56, 52], [64, 52], [92, 52], [132, 106], [132, 98]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    for (const [x, y] of whites) drawChecker(x, y, true, false);
    for (const [x, y] of blacks) drawChecker(x, y, false, false);

    // Hopping white checker gracefully arcing to opposite triangle & back
    let mx = 108, my = 106, arcH = 0;
    if (t <= 16) {
      const u = t / 16;
      mx = 108 - u * 36;
      my = 106 - u * 54;
      arcH = Math.sin(u * Math.PI) * 20;
    } else if (t <= 24) {
      mx = 72; my = 52; arcH = 0;
    } else if (t <= 40) {
      const u = (t - 24) / 16;
      mx = 72 + u * 36;
      my = 52 + u * 54;
      arcH = Math.sin(u * Math.PI) * 20;
    }
    if (arcH > 1.2) {
      for (let dx = -5; dx <= 5; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          if (dx * dx / 25 + dy * dy / 4 <= 1) setD(Math.round(mx) + dx, Math.round(my) + 4 + dy, rCream[0]);
        }
      }
    }
    drawChecker(mx, my - arcH, true, arcH > 2.0);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return backgammon_hi;
},
function(){
const mancalaboard_hi = (() => {
  // マンカラ盤 12fps・44コマ
  const S = 164;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(arr) { return arr.map(hex); }
  function dIdx(v, len, x, y, sp = 0.34) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWood = ramp(["#361d0f", "#583119", "#7d4924", "#a46632", "#c68646", "#e0a660", "#f2c886", "#fbe2b2"]);
  const rCup = ramp(["#221108", "#381e0f", "#522f18", "#704222"]);
  const gems = {
    b: ramp(["#103c80", "#1e68c6", "#389ef4", "#8cd4ff", "#e8f8ff"]),
    r: ramp(["#64101e", "#aa1e2e", "#e43a44", "#ff8482", "#fff0ee"]),
    g: ramp(["#105230", "#1c8a4e", "#32c06e", "#82ecaa", "#e8fff0"]),
    y: ramp(["#7e4e0c", "#c68416", "#f4be2e", "#ffe674", "#fffce0"]),
  };
  const outD = hex("#201218"), outM = hex("#3a221c");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }
  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  // Wide rounded honey-oak mancala board (3/4 oblique bevel thickness)
  for (let y = 46; y <= 118; y++) {
    for (let x = 16; x <= 147; x++) {
      const dx = Math.max(0, 32 - x, x - 131);
      const dy = Math.max(0, 62 - y, y - 102);
      if (Math.hypot(dx, dy) > 16.2) continue;
      const g = Math.sin(y * 0.42 + Math.sin(x * 0.08) * 1.4) * 0.07 + (hash2(x, y) - 0.5) * 0.03;
      let v = 0.62 + g;
      if (y >= 104) v = 0.34 - (y - 104) / 14 * 0.20 + g;
      else if (y <= 51 || x <= 21) v = 0.80 + g;
      else if (y >= 101 && y <= 103) v = 0.86;
      setB(x, y, rWood[dIdx(v, rWood.length, x, y)]);
    }
  }

  // Subtle carved center groove separating player rows
  for (let x = 42; x <= 121; x++) {
    setB(x, 78, rWood[1]);
    setB(x, 79, rWood[6]);
  }

  // Two large carved oval store pits on left & right ends
  for (const sx of [30, 133]) {
    for (let y = 57; y <= 100; y++) {
      for (let x = sx - 10; x <= sx + 10; x++) {
        const d = Math.hypot((x - sx) / 9.0, (y - 78.5) / 20.0);
        if (d > 1.0) continue;
        let v = d > 0.72 && y < 78 ? 0.14 : 0.45 + (y - 78.5) / 40 * 0.36;
        setB(x, y, rCup[dIdx(v, rCup.length, x, y, 0.28)]);
      }
    }
  }

  // 2 rows x 6 round carved cups (12 pits)
  const pitXs = [49, 61.5, 74, 86.5, 99, 111.5];
  const pitYs = [66, 90];
  for (const py of pitYs) {
    for (const px0 of pitXs) {
      const cx = Math.round(px0);
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx / 5.2, dy / 6.2);
          if (d > 1.0) continue;
          const v = dy < -1 ? 0.14 : 0.48 + (dy / 6.2) * 0.36;
          setB(cx + dx, py + dy, rCup[dIdx(v, rCup.length, cx + dx, py + dy, 0.26)]);
        }
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 106 ? outD : outM;
      }
    }
  }

  function drawGem(cx, cy, pal, r = 4.6) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.9) continue;
        if (d > r) { setD(ix + dx, iy + dy, outD); continue; }
        let v = 0.56 - (dx / r) * 0.30 - (dy / r) * 0.30;
        if (d > 0.72 * r && dx + dy > 0) v += 0.16; // translucent glass bounce rim
        if (Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.28) v = 1.0;
        setD(ix + dx, iy + dy, pal[dIdx(v, pal.length, ix + dx, iy + dy, 0.20)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Colorful translucent glass gems nestled in stores & pits
    drawGem(30, 71, gems.b); drawGem(30, 84, gems.g);
    drawGem(133, 73, gems.r); drawGem(133, 86, gems.y);
    drawGem(49, 66, gems.g); drawGem(62, 66, gems.y);
    drawGem(87, 66, gems.b); drawGem(99, 66, gems.r); drawGem(112, 66, gems.y);
    drawGem(49, 90, gems.r); drawGem(62, 90, gems.g);
    drawGem(74, 90, gems.b); drawGem(99, 90, gems.y); drawGem(112, 90, gems.g);

    // Blue & red glass gems gracefully hopping across neighboring cups
    let bx = 74, by = 66, bh = 0;
    if (t <= 14) {
      const u = t / 14;
      bx = 74 + u * 12.5;
      bh = Math.sin(u * Math.PI) * 18;
    } else if (t <= 22) { bx = 86.5; bh = 0; }
    else if (t <= 36) {
      const u = (t - 22) / 14;
      bx = 86.5 - u * 12.5;
      bh = Math.sin(u * Math.PI) * 18;
    }
    if (bh > 1.2) for (let dx = -3; dx <= 3; dx++) setD(Math.round(bx) + dx, by + 4, rCup[0]);
    drawGem(bx, by - bh, gems.b, bh > 2 ? 5.0 : 4.5);

    let rx = 86.5, ry = 90, rh = 0;
    if (t >= 8 && t <= 22) {
      const u = (t - 8) / 14;
      rx = 86.5 + u * 12.5;
      rh = Math.sin(u * Math.PI) * 17;
    } else if (t > 22 && t <= 30) { rx = 99; rh = 0; }
    else if (t > 30) {
      const u = (t - 30) / 13;
      rx = 99 - u * 12.5;
      rh = Math.sin(u * Math.PI) * 17;
    }
    if (rh > 1.2) for (let dx = -3; dx <= 3; dx++) setD(Math.round(rx) + dx, ry + 4, rCup[0]);
    drawGem(rx, ry - rh, gems.r, rh > 2 ? 5.0 : 4.5);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mancalaboard_hi;
}
]);
