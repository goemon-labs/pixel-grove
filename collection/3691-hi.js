window.pixelBatch("3691-hi",[
function(){
const continueclock_hi = (() => {
  // コンティニュー待機枠 12fps・48コマ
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
  function dIdx(v, len, x, y, sp = 0.30) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rRed = ramp(["#4e0d1c", "#861828", "#c22634", "#ea464e", "#ff8482", "#ffc8c4"]);
  const rNavy = ramp(["#0f1428", "#18203c", "#263258", "#3a4a7c"]);
  const rBlue = ramp(["#103e88", "#1e6cd2", "#3aa2f8", "#8cd8ff", "#e2f6ff", "#ffffff"]);
  const rGold = ramp(["#6c460a", "#b47e14", "#ecc024", "#ffe258", "#fff6a8", "#ffffff"]);
  const outD = hex("#1b1122"), outM = hex("#3a1b2c");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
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
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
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

  const cx = 82, cy = 82;

  // Glossy red rounded-square retro arcade UI bezel
  for (let y = 24; y <= 139; y++) {
    for (let x = 24; x <= 139; x++) {
      const dx = Math.max(0, 40 - x, x - 123);
      const dy = Math.max(0, 40 - y, y - 123);
      if (Math.hypot(dx, dy) > 16.4) continue;
      let v = 0.56 - (y - 24) / 115 * 0.24 - (x - 24) / 115 * 0.14 + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 30 || x <= 30) v = 0.84;
      if (y >= 132 || x >= 132) v = 0.18;
      setB(x, y, rRed[dIdx(v, rRed.length, x, y)]);
    }
  }
  // Inner recessed dark navy screen
  for (let y = 36; y <= 127; y++) {
    for (let x = 36; x <= 127; x++) {
      const dx = Math.max(0, 48 - x, x - 115);
      const dy = Math.max(0, 48 - y, y - 115);
      if (Math.hypot(dx, dy) > 12.2) continue;
      const edge = x === 36 || x === 127 || y === 36 || y === 127 || Math.hypot(dx, dy) > 11.2;
      setB(x, y, edge ? outD : rNavy[dIdx(0.24 - (y - 82) / 100 * 0.16, rNavy.length, x, y, 0.26)]);
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 126 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Blue circular progress ring drains clockwise (0..30), then yellow arrow spins 360° while refilling (31..47)
    let fillFrac = 1.0, arrowSpin = 0, glint = false;
    if (t <= 30) fillFrac = 1 - t / 30;
    else if (t <= 44) {
      const u = (t - 30) / 14;
      fillFrac = u;
      arrowSpin = u * Math.PI * 2;
      glint = u > 0.72;
    } else {
      fillFrac = 1;
      glint = true;
    }

    // Outer circular luminous blue gauge ring
    for (let y = cy - 42; y <= cy + 42; y++) {
      for (let x = cx - 42; x <= cx + 42; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 29.5 || d > 40.5) continue;
        if (d < 31.3 || d > 38.6) { setD(x, y, outD); continue; }
        const a = (((Math.atan2(dy, dx) + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const frac = a / (Math.PI * 2);
        const active = (t <= 30) ? (frac >= 1 - fillFrac) : (frac <= fillFrac);
        if (active) {
          const ring = Math.sin(((d - 31.3) / 7.3) * Math.PI);
          setD(x, y, rBlue[dIdx(0.32 + ring * 0.56, rBlue.length, x, y, 0.24)]);
        } else {
          setD(x, y, rNavy[2]);
        }
      }
    }

    // Central golden curved retry arrow rotating smoothly
    for (let a = 0.25; a <= Math.PI * 1.56; a += 0.035) {
      const ra = a + arrowSpin - Math.PI * 0.5;
      const ax = cx + Math.cos(ra) * 16.5;
      const ay = cy + Math.sin(ra) * 16.5;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.2) {
            const v = glint ? 0.94 : (0.64 - (dx + dy) * 0.09);
            setT(Math.round(ax + dx), Math.round(ay + dy), rGold[dIdx(v, rGold.length, Math.round(ax + dx), Math.round(ay + dy), 0.20)]);
          }
        }
      }
    }
    const headA = Math.PI * 1.58 + arrowSpin - Math.PI * 0.5;
    const tx = cx + Math.cos(headA) * 16.5, ty = cy + Math.sin(headA) * 16.5;
    const dirX = -Math.sin(headA), dirY = Math.cos(headA);
    const radX = Math.cos(headA), radY = Math.sin(headA);
    for (let s = 0; s <= 11; s += 0.6) {
      const span = Math.max(0, (11 - s) * 0.85);
      for (let w = -span; w <= span; w += 0.6) {
        const px = Math.round(tx + dirX * s + radX * w);
        const py = Math.round(ty + dirY * s + radY * w);
        setT(px, py, glint ? rGold[5] : rGold[w < 0 ? 4 : 2]);
      }
    }
    commitT();

    if (glint) {
      for (let d = -5; d <= 5; d++) {
        setD(cx + d, 38, Math.abs(d) < 2 ? rBlue[5] : rBlue[3]);
        setD(cx, 38 + d, Math.abs(d) < 2 ? rBlue[5] : rBlue[3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return continueclock_hi;
},
function(){
const scorecounter_hi = (() => {
  // スコアカウンター枠 12fps・40コマ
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
  function dIdx(v, len, x, y, sp = 0.28) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#11131e", "#1e2232", "#2f354c", "#444d6c", "#626e94", "#8a98be"]);
  const rGold = ramp(["#6c440a", "#b47c16", "#eab826", "#ffe058", "#fff6a8", "#ffffff"]);
  const rGrn = ramp(["#0c2a1f", "#144b33", "#1e8c4c", "#34cc6e", "#8bf6aa", "#e4ffea", "#ffffff"]);
  const outD = hex("#13101e"), outM = hex("#26243a");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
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
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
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
  function inStar(x, y, outerR, innerR) {
    const a = Math.atan2(y, x) + Math.PI / 2;
    const d = Math.hypot(x, y);
    const sector = Math.PI / 5;
    let m = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (m > sector) m = 2 * sector - m;
    return d <= (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
  }

  // Sleek wide horizontal brushed-metal arcade score bar housing
  for (let y = 51; y <= 112; y++) {
    for (let x = 16; x <= 147; x++) {
      const dx = Math.max(0, 27 - x, x - 136);
      const dy = Math.max(0, 62 - y, y - 101);
      if (Math.hypot(dx, dy) > 11.4) continue;
      let v = 0.50 - (y - 51) / 61 * 0.28 + (hash2(x >> 1, y) - 0.5) * 0.04;
      if (y <= 55 || x <= 20) v = 0.80;
      if (y >= 106 || x >= 142) v = 0.16;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }
  // Recessed dark LED cavity on right for 6 green luminous bar segments
  for (let y = 62; y <= 101; y++) {
    for (let x = 58; x <= 138; x++) {
      if (x === 58 || x === 138 || y === 62 || y === 101) setB(x, y, outD);
      else setB(x, y, rBody[y < 65 ? 0 : 1]);
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 104 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // 6 luminous emerald LED bar segments wave smoothly left -> right (no digits)
    const wavePos = (t / 28) * 7.5;
    for (let i = 0; i < 6; i++) {
      const sx = 64 + i * 12;
      const dist = t <= 28 ? Math.abs(i - wavePos) : 10;
      const lit = dist < 0.7 ? 2 : (dist < 1.5 || (t > 28 && t <= 34)) ? 1 : 0;
      for (let y = 68; y <= 95; y++) {
        const ny = (y - 68) / 27;
        for (let x = sx; x <= sx + 8; x++) {
          const isRim = x === sx || x === sx + 8 || y === 68 || y === 95;
          if (isRim && lit === 0) { setD(x, y, rGrn[0]); continue; }
          let v = (lit === 2 ? 0.90 : lit === 1 ? 0.64 : 0.34) - ny * 0.24;
          if (lit === 2 && x < sx + 3 && y < 74) v = 1.0;
          setD(x, y, rGrn[dIdx(v, rGrn.length, x, y, 0.22)]);
        }
      }
    }

    // Left golden 5-point star badge hops playfully after wave finishes
    const bounce = (t >= 27 && t <= 37) ? Math.round(Math.sin(((t - 27) / 10) * Math.PI) * 11) : 0;
    const scx = 38, scy = 81 - bounce;
    for (let dy = -17; dy <= 17; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        if (!inStar(dx, dy, 17, 7.5)) continue;
        let v = 0.62 - (dx + dy) * 0.025;
        if (bounce >= 6 && Math.hypot(dx + 1, dy + 2) < 4) v = 1.0;
        setT(scx + dx, scy + dy, rGold[dIdx(v, rGold.length, scx + dx, scy + dy, 0.22)]);
      }
    }
    commitT();

    if (bounce >= 8) {
      for (let d = -4; d <= 4; d++) {
        setD(scx + d, scy - 20, rGold[5]);
        setD(scx, scy - 20 + d, rGold[5]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scorecounter_hi;
},
function(){
const highscoresash_hi = (() => {
  // ハイスコア王冠リボン 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.28) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rGold = ramp(["#5a340b", "#965f16", "#cf8e20", "#f2be38", "#ffe272", "#fff6c4", "#ffffff"]);
  const rRed = ramp(["#4e0d1c", "#8a1828", "#c82634", "#ee4e54", "#ff908c", "#ffd6d2"]);
  const rSap = ramp(["#103c86", "#2c86e8", "#94d4ff", "#ffffff"]);
  const rEmr = ramp(["#10522c", "#2ab864", "#98f4b2", "#ffffff"]);
  const white = hex("#ffffff");
  const outD = hex("#201424");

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
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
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
  function drawStar(cx, cy, sz) {
    if (sz <= 0) return;
    const len = sz * 3;
    for (let d = -len; d <= len; d++) {
      setD(cx + d, cy, Math.abs(d) <= sz ? white : rGold[4]);
      setD(cx, cy + d, Math.abs(d) <= sz ? white : rGold[4]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const sheenX = 25 + (t / N) * 116;

    // Swallowtail crimson & gold ribbon tails tucked behind main horizontal sash
    for (let y = 98; y <= 132; y++) {
      const dy = Math.abs(y - 115);
      const notch = Math.max(0, 11 - dy * 0.72);
      for (let x = Math.round(16 + notch); x <= 46; x++) {
        const isTrim = y <= 104 || y >= 126;
        setT(x, y, isTrim ? rRed[1] : rGold[1]);
      }
      for (let x = 117; x <= Math.round(147 - notch); x++) {
        const isTrim = y <= 104 || y >= 126;
        setT(x, y, isTrim ? rRed[1] : rGold[1]);
      }
    }
    commitT();

    // Horizontal gilded trophy banner sash with crimson borders (no text)
    for (let y = 89; y <= 122; y++) {
      for (let x = 32; x <= 131; x++) {
        const isTrim = y <= 94 || y >= 117;
        const sheen = Math.abs((x + y * 0.6) - sheenX);
        if (isTrim) {
          const v = 0.60 - (y <= 94 ? (y - 89) : (y - 117)) / 5 * 0.28;
          setT(x, y, rRed[dIdx(v, rRed.length, x, y, 0.22)]);
        } else {
          let v = 0.62 - (y - 94) / 23 * 0.34;
          if (sheen < 8) v += 0.38 * (1 - sheen / 8);
          setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.24)]);
        }
      }
    }
    commitT();
    // Ornate center crest clasp diamond on ribbon
    for (let x = 48; x <= 115; x++) { setD(x, 105, rGold[1]); setD(x, 106, rGold[4]); }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 7) {
          setD(82 + dx, 105 + dy, Math.abs(dx) + Math.abs(dy) >= 5 ? rRed[2] : rGold[dx + dy < 0 ? 5 : 3]);
        }
      }
    }

    // Floating three-peaked regal golden crown gleaming overhead
    const floatY = Math.round(Math.sin((t / N) * Math.PI * 2) * 8);
    const cy = 60 - floatY;
    for (let y = cy - 26; y <= cy + 20; y++) {
      for (let x = 40; x <= 123; x++) {
        const dx = x - 81.5, ax = Math.abs(dx);
        let topY = cy + 4;
        if (ax < 14.5) topY = cy - 25 + ax * 1.45;
        else if (ax >= 20 && ax <= 41) topY = cy - 18 + Math.abs(ax - 32.5) * 1.65;
        else if (ax >= 14.5 && ax < 20) topY = cy - 4;
        if (y < topY) continue;
        if (ax > 36 + (cy + 20 - y) * 0.14) continue;
        let v = 0.58 - (dx / 42) * 0.24 - (y - topY) / 40 * 0.18;
        if (y < topY + 4) v += 0.24;
        if (y >= cy + 10 && y <= cy + 15) v = 0.72 - (dx / 42) * 0.24;
        if (Math.abs((x + y * 0.7) - (sheenX - 4)) < 7) v = 1.0;
        setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.24)]);
      }
    }
    // Round golden orb pearls topping all 3 crown peaks
    for (const [px0, py0] of [[49, cy - 20], [81.5, cy - 27], [114, cy - 20]]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.8) continue;
          setT(Math.round(px0 + dx), Math.round(py0 + dy), rGold[dIdx(0.70 - (dx + dy) * 0.10, rGold.length, Math.round(px0 + dx), Math.round(py0 + dy), 0.18)]);
        }
      }
    }
    commitT();

    // Faceted crown jewels: sapphire left, ruby center, emerald right
    function drawGem(gx, gy, pal) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const m = Math.abs(dx) + Math.abs(dy);
          if (m > 4) continue;
          setD(gx + dx, gy + dy, pal[m === 0 ? 3 : dx + dy < 0 ? 2 : dx + dy > 2 ? 0 : 1]);
        }
      }
    }
    drawGem(58, cy + 7, rSap);
    drawGem(82, cy + 7, rRed);
    drawGem(105, cy + 7, rEmr);

    // Pair of twinkling white star motes flanking left & right
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(t / 5.5) % 8];
    const s2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(t / 5.5) % 8];
    drawStar(27, 48 - floatY, s1);
    drawStar(136, 62 - floatY, s1);
    drawStar(36, 73, s2);
    drawStar(127, 36 - floatY, s2);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return highscoresash_hi;
},
function(){
const questionblock_hi = (() => {
  // はてなアイテム箱 12fps・40コマ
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
  function dIdx(v, len, x, y, sp = 0.30) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rOrg = ramp(["#5a1d0b", "#8a3210", "#b84b14", "#df6c1a", "#f48e28", "#ffb248", "#ffd478", "#fff0be"]);
  const rGold = ramp(["#5e380a", "#9c6416", "#dca224", "#f8cc3e", "#ffe884", "#fff8cc", "#ffffff"]);
  const outD = hex("#221218"), outM = hex("#4a241c");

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
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
        const i = r + x;
        if (!tmpOcc[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - S] || tmpOcc[i + S])) {
          data[i] = y > 125 ? outD : outM;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpOcc[i]) { data[i] = tmpCol[i]; tmpOcc[i] = 0; }
    }
  }
  function drawSpark(cx, cy, big) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const len = big ? 7 : 4;
    for (let d = -len; d <= len; d++) {
      const c = Math.abs(d) <= 2 ? rGold[6] : rGold[4];
      setD(ix + d, iy, c); setD(ix, iy + d, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Classic bump-from-below animation (no text, no symbols)
    let dy = 0;
    if (t >= 6 && t <= 16) dy = -Math.round(Math.sin(((t - 6) / 10) * Math.PI) * 22);
    else if (t > 16 && t <= 20) dy = Math.round(Math.sin(((t - 16) / 4) * Math.PI) * 4);

    const x0 = 33, x1 = 130, y0 = 46 + dy, y1 = 138 + dy;

    // Beveled golden-bordered vibrant orange mystery item cube
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.max(0, x0 + 5 - x, x - (x1 - 5));
        const dyC = Math.max(0, y0 + 5 - y, y - (y1 - 5));
        if (Math.hypot(dx, dyC) > 5.4) continue;
        const onRim = y <= y0 + 8 || y >= y1 - 8 || x <= x0 + 8 || x >= x1 - 8;
        if (onRim) {
          let v = 0.62 - (y - y0) / (y1 - y0) * 0.24 - (x - x0) / (x1 - x0) * 0.16;
          if (y <= y0 + 2 || x <= x0 + 2) v = 0.90;
          else if (y >= y1 - 2 || x >= x1 - 2) v = 0.22;
          setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.24)]);
        } else {
          const lx = x - (x0 + 9), ly = y - (y0 + 9);
          const inner = (x === x0 + 9 || x === x1 - 9 || y === y0 + 9 || y === y1 - 9);
          if (inner) { setT(x, y, rOrg[0]); continue; }
          let v = 0.62 - (lx / 80) * 0.20 - (ly / 74) * 0.22 + (hash2(x, y) - 0.5) * 0.03;
          // Diagonal warm glossy sheen band sweeping panel
          const diag = (lx + ly) - (36 + (dy < -4 ? 8 : 0));
          if (Math.abs(diag) < 11) v += 0.26 * (1 - Math.abs(diag) / 11);
          if (Math.abs((lx + ly) - 20) < 3.5 && lx < 36 && ly < 36) v = 0.95;
          setT(x, y, rOrg[dIdx(v, rOrg.length, x, y, 0.28)]);
        }
      }
    }
    commitT();

    // 4 gleaming recessed corner metal rivets
    for (const [rx, ry] of [[x0 + 16, y0 + 16], [x1 - 16, y0 + 16], [x0 + 16, y1 - 16], [x1 - 16, y1 - 16]]) {
      for (let ry0 = -4; ry0 <= 4; ry0++) {
        for (let rx0 = -4; rx0 <= 4; rx0++) {
          const d = Math.hypot(rx0, ry0);
          if (d > 4.4) continue;
          if (d > 3.5) setD(rx + rx0, ry + ry0, outD);
          else {
            let v = 0.64 - (rx0 + ry0) * 0.12;
            if (rx0 === -1 && ry0 === -1) v = 1.0;
            setD(rx + rx0, ry + ry0, rGold[dIdx(v, rGold.length, rx + rx0, ry + ry0, 0.18)]);
          }
        }
      }
    }

    // 3 crisp white light particles bursting upward off top face on bump
    if (t >= 9 && t <= 22) {
      const u = (t - 9) / 13;
      const arc = Math.sin(u * Math.PI);
      drawSpark(54 - u * 10, 32 - arc * 14, u < 0.6);
      drawSpark(82, 28 - arc * 16, u < 0.75);
      drawSpark(110 + u * 10, 32 - arc * 14, u < 0.6);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return questionblock_hi;
},
function(){
const retrocontroller_hi = (() => {
  // レトロゲームパッド 12fps・40コマ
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
  function dIdx(v, len, x, y, sp = 0.28) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rShell = ramp(["#6c7692", "#96a0ba", "#bcc4d8", "#dbe0ee", "#f1f4fa", "#ffffff"]);
  const rBezel = ramp(["#1e2336", "#2f3652", "#465074", "#647098"]);
  const rPad = ramp(["#12131f", "#1e2030", "#30344b", "#4c5272"]);
  const rRed = ramp(["#56101c", "#921a2a", "#d22e3c", "#f4585c", "#ff9a96", "#ffe2de", "#ffffff"]);
  const outD = hex("#1b1628"), outM = hex("#36304c");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);
  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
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
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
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

  // Ergonomic pill-shaped white & gray retro controller shell (no cord, no hands)
  for (let y = 47; y <= 116; y++) {
    for (let x = 16; x <= 147; x++) {
      const dx = Math.max(0, 38 - x, x - 125);
      const dy = Math.max(0, 69 - y, y - 94);
      if (Math.hypot(dx, dy) > 22.4) continue;
      let v = 0.72 - (y - 47) / 69 * 0.28 + (hash2(x, y) - 0.5) * 0.025;
      if (y <= 53) v = 0.94;
      else if (y >= 103) v = 0.34 - (y - 103) / 13 * 0.16;
      setB(x, y, rShell[dIdx(v, rShell.length, x, y)]);
    }
  }
  // Recessed matte dark-gray center faceplate inlay
  for (let y = 55; y <= 102; y++) {
    for (let x = 25; x <= 138; x++) {
      const dx = Math.max(0, 38 - x, x - 125);
      const dy = Math.max(0, 68 - y, y - 89);
      if (Math.hypot(dx, dy) > 13.2) continue;
      setB(x, y, rBezel[dIdx(y <= 57 ? 0.18 : 0.62 - (y - 55) / 47 * 0.24, rBezel.length, x, y, 0.24)]);
    }
  }
  // Classic horizontal accent stripes framing center select/start pill buttons
  for (const [sy0, sy1] of [[61, 69], [88, 97]]) {
    for (let y = sy0; y <= sy1; y++) {
      for (let x = 66; x <= 97; x++) setB(x, y, rBezel[y === sy0 ? 0 : 1]);
    }
  }
  for (const px0 of [70, 86]) {
    for (let y = 78; y <= 84; y++) {
      for (let x = px0; x <= px0 + 8; x++) {
        const edge = y === 78 || y === 84 || x === px0 || x === px0 + 8;
        setB(x, y, edge ? outD : rPad[y < 80 ? 3 : 1]);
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    const pressB = (t >= 4 && t <= 9) || (t >= 24 && t <= 29);
    const pressA = (t >= 13 && t <= 18) || (t >= 33 && t <= 38);
    const tiltR = (t >= 10 && t <= 20);

    // Matte black left D-pad cross inside circular bezel recess
    const dx = 43, dy = 78;
    for (let y = -18; y <= 18; y++) {
      for (let x = -18; x <= 18; x++) {
        if (x * x + y * y <= 324) setD(dx + x, dy + y, rBezel[0]);
      }
    }
    for (let y = -5; y <= 5; y++) {
      for (let x = -14; x <= 14; x++) {
        const shift = (tiltR && x > 3) ? 1 : 0;
        setT(dx + x, dy + y + shift, rPad[x < -4 ? 3 : tiltR && x > 5 ? 0 : 2]);
      }
    }
    for (let y = -14; y <= 14; y++) {
      for (let x = -5; x <= 5; x++) {
        setT(dx + x, dy + y, rPad[y < -4 ? 3 : 2]);
      }
    }
    commitT();
    // Recessed circular center thumb dimple
    for (let y = -3; y <= 3; y++) {
      for (let x = -3; x <= 3; x++) {
        if (x * x + y * y <= 10) setD(dx + x, dy + y, rBezel[1]);
      }
    }

    // Twin glossy red circular arcade buttons pulsing alternately when pressed
    function drawBtn(bx, by, pressed) {
      const oy = pressed ? 2 : 0;
      for (let y = -11; y <= 11; y++) {
        for (let x = -11; x <= 11; x++) {
          if (x * x + y * y <= 121) setD(bx + x, by + y, rBezel[0]);
        }
      }
      for (let y = -8; y <= 8; y++) {
        for (let x = -8; x <= 8; x++) {
          const d = Math.hypot(x, y);
          if (d > 8.2) continue;
          let v = (pressed ? 0.78 : 0.58) - (x + y) * 0.055;
          if (Math.hypot(x + 2.5, y + 2.6) < 2.2) v = 1.0;
          setT(bx + x, by + oy + y, rRed[dIdx(v, rRed.length, bx + x, by + oy + y, 0.22)]);
        }
      }
      commitT();
      if (pressed) {
        setD(bx - 10, by - 9, rRed[6]); setD(bx + 10, by - 9, rRed[6]);
      }
    }
    drawBtn(104, 86, pressB);
    drawBtn(125, 72, pressA);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return retrocontroller_hi;
},
function(){
const livescounter_hi = (() => {
  // 残機アイコン列 12fps・40コマ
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
  function dIdx(v, len, x, y, sp = 0.26) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rCyan = ramp(["#114c8c", "#1e7bc4", "#44b4f6", "#9ce0ff", "#e8f8ff", "#ffffff"]);
  const rRed = ramp(["#5a101e", "#941a2a", "#d22e3c", "#f25a5c", "#ffa09c", "#ffffff"]);
  const rSilver = ramp(["#6e7a96", "#aeb8d0", "#e2e8f5", "#ffffff"]);
  const rFlame = ramp(["#e8781c", "#fcd038", "#fff6b0", "#ffffff"]);
  const white = hex("#ffffff");
  const outD = hex("#181326");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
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

  function drawShip(cx, cy, blinkW, flame) {
    // Sleek sculpted retro arcade starfighter (pointed silver nose, swept cyan hull, crimson wings)
    for (let ly = -19; ly <= 17; ly++) {
      for (let lx = -16; lx <= 16; lx++) {
        const ax = Math.abs(lx);
        let part = 0; // 1=nose, 2=hull, 3=canopy, 4=wing
        if (ly >= -19 && ly <= -13 && ax <= (ly + 19) * 0.48) part = 1;
        else if (ly > -13 && ly <= 11 && ax <= 5 + (ly + 13) * 0.14) part = 2;
        if (ly >= 11 && ly <= 15 && ax <= 7 - (ly - 11) * 0.8) part = 2;
        if (ly >= 2 && ly <= 15 && ax >= 5 && ax <= 5 + (ly - 2) * 0.85) part = 4;
        if (ly >= 12 && ly <= 17 && ax >= 6 && ax <= 9 + (17 - ly) * 0.6) part = 4;
        if (part === 4 && ly > 12 && ax < 9.5) part = 0;
        // Glossy cockpit canopy glass
        if (ly >= -10 && ly <= 3 && ax <= 3.1 && Math.hypot(lx / 3.0, (ly + 3.5) / 6.5) <= 1.0) part = 3;
        if (!part) continue;

        let col;
        if (blinkW) {
          col = white;
        } else if (part === 1) {
          col = rSilver[dIdx(0.75 - lx * 0.16, rSilver.length, cx + lx, cy + ly, 0.2)];
        } else if (part === 3) {
          col = Math.hypot(lx + 1, ly + 6) < 1.8 ? white : rCyan[ly < -4 ? 4 : 0];
        } else if (part === 4) {
          col = rRed[dIdx(0.58 - (lx / 16) * 0.30 - (ly / 20) * 0.16, rRed.length, cx + lx, cy + ly, 0.22)];
        } else {
          col = rCyan[dIdx(0.60 - (lx / 9) * 0.34 - (ly / 20) * 0.10, rCyan.length, cx + lx, cy + ly, 0.22)];
        }
        setT(cx + lx, cy + ly, col);
      }
    }
    // Dual flickering thruster exhaust plumes
    const h = flame ? 8 : 5;
    for (let dy = 0; dy < h; dy++) {
      for (const ex of [-3, 3]) {
        const c = dy < 2 ? rFlame[3] : dy < 4 ? rFlame[1] : rFlame[0];
        setT(cx + ex, cy + 16 + dy, c);
        if (dy < h - 2) setT(cx + ex + (ex < 0 ? 1 : -1), cy + 16 + dy, c);
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const flame = (t % 4) < 2;
    const blinkW = (t >= 8 && t <= 11) || (t >= 18 && t <= 21);
    const hop = (t >= 7 && t <= 24) ? Math.round(Math.sin(((t - 7) / 17) * Math.PI) * 16) : 0;

    drawShip(33, 86, false, flame);
    drawShip(82, 86, false, flame);
    drawShip(131, 86 - hop, blinkW, flame);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return livescounter_hi;
},
function(){
const charaselect_hi = (() => {
  // キャラ選択グリッド 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.28) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rBlue = ramp(["#0e173a", "#16265e", "#223b8a", "#3256b6", "#4d78d8"]);
  const rWht = ramp(["#a8b4ce", "#dce4f4", "#ffffff"]);
  const rDark = ramp(["#111428", "#1a203e", "#28305a"]);
  const rGold = ramp(["#6c440a", "#b47c18", "#ecc024", "#ffe258", "#fff6a8", "#ffffff"]);
  const sils = [
    ramp(["#7c1624", "#d6323e", "#ff8e8c", "#ffd6d2"]),
    ramp(["#12428c", "#2e8ae8", "#88ccff", "#e2f4ff"]),
    ramp(["#12542e", "#2eb864", "#88f0a4", "#e2ffea"]),
    ramp(["#521e7a", "#9c48d8", "#d296fa", "#f2dcff"]),
  ];
  const outD = hex("#131024"), outM = hex("#262246");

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

  // Deep royal-blue rounded character select grid panel
  for (let y = 21; y <= 142; y++) {
    for (let x = 21; x <= 142; x++) {
      const dx = Math.max(0, 34 - x, x - 129);
      const dy = Math.max(0, 34 - y, y - 129);
      if (Math.hypot(dx, dy) > 13.4) continue;
      let v = 0.72 - (y - 21) / 121 * 0.56;
      if (y <= 25 || x <= 25) v = 0.90;
      else if (y >= 137 || x >= 137) v = 0.16;
      setB(x, y, rBlue[dIdx(v, rBlue.length, x, y, 0.30)]);
    }
  }
  // Inner crisp white accent rim
  for (let x = 35; x <= 128; x++) { setB(x, 26, rWht[2]); setB(x, 137, rBlue[4]); }
  for (let y = 35; y <= 128; y++) { setB(26, y, rWht[2]); setB(137, y, rBlue[4]); }

  function drawSilhouette(cx, botY, pal, variant) {
    // Simple stylized bust silhouette (no face details)
    for (let dy = -9; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (dx * dx + dy * dy <= 82) {
          setB(cx + dx, botY - 26 + dy, pal[dIdx(0.68 - (dx + dy) * 0.04, pal.length, cx + dx, botY - 26 + dy, 0.22)]);
        }
      }
    }
    // Distinct hair/hat silhouette crest per character slot
    if (variant === 0) {
      for (let dx = -6; dx <= 6; dx += 5) {
        for (let dy = -4; dy <= 0; dy++) setB(cx + dx + (dy >> 1), botY - 36 + dy, pal[dx < 0 ? 3 : 2]);
      }
    } else if (variant === 1) {
      for (let y = botY - 35; y <= botY - 31; y++) {
        for (let x = cx - 12; x <= cx + 12; x++) setB(x, y, pal[y < botY - 33 ? 3 : 1]);
      }
    } else if (variant === 2) {
      for (let y = botY - 38; y <= botY - 33; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) setB(x, y, pal[x < cx ? 3 : 1]);
      }
    } else {
      for (const s of [-1, 1]) {
        for (let y = botY - 39; y <= botY - 31; y++) {
          for (let dx = -3; dx <= 3; dx++) setB(cx + s * 8 + dx, y, pal[dx < 0 ? 3 : 1]);
        }
      }
    }
    for (let y = botY - 16; y <= botY; y++) {
      const hw = Math.min(16, 6 + (y - (botY - 16)) * 1.15);
      const ih = Math.ceil(hw);
      for (let dx = -ih; dx <= ih; dx++) {
        if (Math.abs(dx) > hw) continue;
        setB(cx + dx, y, pal[dIdx(0.62 - (dx / hw) * 0.34, pal.length, cx + dx, y, 0.22)]);
      }
    }
  }

  const slots = [
    { x0: 33, y0: 33, p: sils[0], v: 0 },
    { x0: 85, y0: 33, p: sils[1], v: 1 },
    { x0: 85, y0: 85, p: sils[3], v: 3 },
    { x0: 33, y0: 85, p: sils[2], v: 2 },
  ];
  for (const s of slots) {
    for (let y = s.y0; y <= s.y0 + 45; y++) {
      for (let x = s.x0; x <= s.x0 + 45; x++) {
        if (x === s.x0 || x === s.x0 + 45 || y === s.y0 || y === s.y0 + 45) setB(x, y, outD);
        else setB(x, y, rDark[dIdx(0.28 + (y - s.y0) / 45 * 0.38, rDark.length, x, y, 0.26)]);
      }
    }
    drawSilhouette(s.x0 + 23, s.y0 + 43, s.p, s.v);
  }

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

    // Thick glowing yellow cursor steps clockwise around 2x2 grid
    const active = Math.floor(t / 11) % 4;
    const pulse = (t % 11) < 5 ? rGold[4] : rGold[3];
    const s = slots[active];
    const bx0 = s.x0 - 2, by0 = s.y0 - 2, bx1 = s.x0 + 47, by1 = s.y0 + 47;
    for (let k = 0; k < 5; k++) {
      const cT = k < 2 ? rGold[5] : pulse;
      const cB = k < 2 ? rGold[1] : rGold[2];
      for (let x = bx0; x <= bx1; x++) { setD(x, by0 + k, cT); setD(x, by1 - k, cB); }
      for (let y = by0; y <= by1; y++) { setD(bx0 + k, y, cT); setD(bx1 - k, y, cB); }
    }
    for (const [cx, cy] of [[bx0, by0], [bx1, by0], [bx0, by1], [bx1, by1]]) {
      for (let d = -1; d <= 1; d++) { setD(cx + d, cy, rWht[2]); setD(cx, cy + d, rWht[2]); }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return charaselect_hi;
},
function(){
const menucursor_hi = (() => {
  // コマンド選択矢印 12fps・36コマ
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
  function dIdx(v, len, x, y, sp = 0.24) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWht = ramp(["#8f9bb8", "#b4bfd8", "#d6deee", "#edf2fa", "#f8faff", "#ffffff"]);
  const rGlow = ramp(["#ffe88e", "#fff7c8", "#ffffff"]);
  const outD = hex("#131020");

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    tmpOcc.fill(0);

    // Lively brisk horizontal tap-tap RPG arrow bounce
    const bounce = Math.round(Math.sin((t / N) * Math.PI * 4) * 9.5 + Math.sin((t / N) * Math.PI * 2) * 3.5);
    const tipGlow = Math.cos((t / N) * Math.PI * 4) > 0.35;

    const xBase = 29 + bounce;
    const cy = 82, maxLen = 104, halfH = 49;

    // Crisp faceted pure-white right-pointing triangle arrow with subtle lower bevel
    for (let y = cy - halfH; y <= cy + halfH; y++) {
      const dy = Math.abs(y - cy);
      const frac = 1 - dy / halfH;
      const len = Math.round(frac * maxLen);
      for (let x = xBase; x <= xBase + len; x++) {
        const notch = Math.abs(y - cy) < 14 ? Math.round((1 - Math.abs(y - cy) / 14) * 9) : 0;
        if (x < xBase + notch) continue;
        let v;
        if (y < cy) v = 0.88 - (dy / halfH) * 0.14;
        else v = 0.56 - (dy / halfH) * 0.38;
        if (y >= cy - 4 && y <= cy) v = 1.0; // sharp ridge sheen
        if (x > xBase + maxLen - 22 && Math.abs(y - cy) < 11) {
          setT(x, y, tipGlow ? rGlow[2] : rWht[5]);
          continue;
        }
        setT(x, y, rWht[dIdx(v, rWht.length, x, y, 0.24)]);
      }
    }

    // Bold crisp 4px dark retro border framing the white RPG cursor
    const R = 4;
    for (let y = 12; y < S - 12; y++) {
      for (let x = 12; x < S - 12; x++) {
        const i = y * S + x;
        if (tmpOcc[i]) { data[i] = tmpCol[i]; continue; }
        let hit = false;
        for (let oy = -R; oy <= R && !hit; oy++) {
          for (let ox = -R; ox <= R; ox++) {
            if (ox * ox + oy * oy <= R * R + 1 && tmpOcc[(y + oy) * S + (x + ox)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) data[i] = outD;
      }
    }

    // Subtle warm sparkling highlight right at arrow tip
    if (tipGlow) {
      const tx = xBase + maxLen - 6;
      setD(tx, cy, rGlow[2]);
      setD(tx - 4, cy - 2, rGlow[1]); setD(tx - 4, cy + 2, rGlow[1]);
      setD(tx - 8, cy, rGlow[0]);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return menucursor_hi;
},
function(){
const cheatcodebar_hi = (() => {
  // 隠しコマンド入力列 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.28) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rPlate = ramp(["#11131e", "#1e2234", "#2f354d", "#444d6c", "#626e94", "#8a98be"]);
  const rWht = ramp(["#8e9ab6", "#c6d0e4", "#ebf0fa", "#ffffff"]);
  const rRed = ramp(["#56101c", "#941a2a", "#d22e3c", "#f4585c", "#ff9a96", "#ffffff"]);
  const rGold = ramp(["#6c460a", "#b47e14", "#ecc024", "#ffe258", "#fff6a8", "#ffffff"]);
  const outD = hex("#13101e"), outM = hex("#26243a");

  function setD(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    data[y * S + x] = c;
  }

  function drawArrow(cx, cy, dir, lit) {
    const pal = lit > 0 ? rGold : rWht;
    const hi = lit === 2 ? pal.length - 1 : pal.length - 2;
    const lo = lit > 0 ? 1 : 0;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        let inside = false;
        if (dir === 0) inside = (dy <= 0 && Math.abs(dx) <= 10 + dy) || (dy > 0 && Math.abs(dx) <= 3.5);
        else if (dir === 1) inside = (dy >= 0 && Math.abs(dx) <= 10 - dy) || (dy < 0 && Math.abs(dx) <= 3.5);
        else if (dir === 2) inside = (dx <= 0 && Math.abs(dy) <= 10 + dx) || (dx > 0 && Math.abs(dy) <= 3.5);
        else inside = (dx >= 0 && Math.abs(dy) <= 10 - dx) || (dx < 0 && Math.abs(dy) <= 3.5);
        if (!inside) continue;
        setD(cx + dx, cy + dy, (dx + dy < -2) ? pal[hi] : (dx + dy > 3 ? pal[lo] : pal[Math.max(0, hi - 1)]));
      }
    }
  }

  const plateMask = new Uint8Array(S * S);
  const plateOut = new Uint8Array(S * S);
  for (let y = 55; y <= 108; y++) {
    for (let x = 14; x <= 149; x++) {
      const dx = Math.max(0, 25 - x, x - 138);
      const dy = Math.max(0, 66 - y, y - 97);
      if (Math.hypot(dx, dy) > 11.4) continue;
      plateMask[y * S + x] = 1;
    }
  }
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (!plateMask[i] && (plateMask[i - 1] || plateMask[i + 1] || plateMask[i - S] || plateMask[i + S])) plateOut[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const allFlash = (t >= 28 && t <= 35);
    const pal = allFlash ? rGold : rPlate;

    for (let y = 54; y <= 109; y++) {
      const r = y * S;
      for (let x = 13; x <= 150; x++) {
        const i = r + x;
        if (plateOut[i]) { data[i] = y > 96 ? outD : outM; continue; }
        if (!plateMask[i]) continue;
        if (x >= 21 && x <= 142 && y >= 63 && y <= 100) {
          const rim = x === 21 || x === 142 || y === 63 || y === 100;
          data[i] = rim ? outD : (allFlash ? rGold[1] : rPlate[1]);
        } else {
          let v = 0.56 - (y - 55) / 53 * 0.30 + (hash2(x >> 1, y) - 0.5) * 0.03;
          if (y <= 59 || x <= 18) v = 0.84;
          else if (y >= 103 || x >= 145) v = 0.18;
          data[i] = pal[dIdx(v, pal.length, x, y, 0.28)];
        }
      }
    }

    // Golden wave ripples left -> right across up, down, left, right arrows & red button
    const stepPos = t < 28 ? (t / 28) * 6 : -10;
    const xs = [36, 58, 80, 102, 126];
    for (let i = 0; i < 4; i++) {
      const dist = Math.abs(i - stepPos);
      const lit = allFlash ? 2 : (dist < 0.7 ? 2 : dist < 1.4 ? 1 : 0);
      drawArrow(xs[i], 81, i, lit);
    }
    // Red circular button emblem on right end
    const bx = xs[4], by = 81;
    const btnLit = allFlash || Math.abs(4 - stepPos) < 0.9;
    const bPal = btnLit ? rGold : rRed;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        if (d > 8.8) { setD(bx + dx, by + dy, outD); continue; }
        let v = 0.62 - (dx + dy) * 0.05;
        if (Math.hypot(dx + 3, dy + 3) < 2.4) v = 1.0;
        setD(bx + dx, by + dy, bPal[dIdx(v, bPal.length, bx + dx, by + dy, 0.22)]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cheatcodebar_hi;
},
function(){
const stagecourse_hi = (() => {
  // ステージ選択コース図 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.26) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rRed = ramp(["#56101e", "#941c2c", "#d22e3c", "#f25a5c", "#ffa29e", "#ffffff"]);
  const rBlu = ramp(["#10367c", "#1d5eb8", "#3490ec", "#72baff", "#c2e4ff", "#ffffff"]);
  const rGold = ramp(["#6e480a", "#b47e14", "#ecc024", "#ffe258", "#fff6a8", "#ffffff"]);
  const rWht = ramp(["#96a4be", "#cad4e6", "#ebf0fa", "#ffffff"]);
  const outD = hex("#1b1326");

  const tmpOcc = new Uint8Array(S * S);
  const tmpCol = new Uint32Array(S * S);
  function setT(x, y, c) {
    if (x < 8 || x >= S - 8 || y < 8 || y >= S - 8) return;
    const i = y * S + x;
    tmpOcc[i] = 1;
    tmpCol[i] = c;
  }
  function commitT() {
    for (let y = 9; y < S - 9; y++) {
      const r = y * S;
      for (let x = 9; x < S - 9; x++) {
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

  function trailPos(u) {
    return [31 + u * 102, 82 + Math.sin(u * Math.PI * 2) * 31];
  }

  function drawNode(cx, cy, pal, pulse) {
    const R = pulse ? 18.2 : 16.5;
    const ir = Math.ceil(R) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d > R - 3.6) {
          setT(cx + dx, cy + dy, rWht[pulse ? 3 : (dx + dy < 0 ? 3 : 1)]);
        } else if (d > R - 5.2) {
          setT(cx + dx, cy + dy, outD);
        } else {
          let v = 0.60 - (dx / R) * 0.34 - (dy / R) * 0.34;
          if (Math.hypot(dx + 4, dy + 4.5) < 3.2) v = 1.0;
          setT(cx + dx, cy + dy, pal[dIdx(v, pal.length, cx + dx, cy + dy, 0.22)]);
        }
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Winding red dotted S-curve course path
    for (let k = 0; k <= 16; k++) {
      const [dx, dy] = trailPos(k / 16);
      const ix = Math.round(dx), iy = Math.round(dy);
      for (let ry = -4; ry <= 4; ry++) {
        for (let rx = -4; rx <= 4; rx++) {
          if (rx * rx + ry * ry <= 16) {
            setT(ix + rx, iy + ry, rRed[rx + ry < -1 ? 4 : rx + ry > 2 ? 1 : 2]);
          }
        }
      }
      commitT();
    }

    const uDot = t <= 30 ? t / 30 : 1 - (t - 30) / 14;
    drawNode(31, 82, rBlu, uDot < 0.08);
    drawNode(82, 82, rGold, Math.abs(uDot - 0.5) < 0.08);
    drawNode(133, 82, rRed, uDot > 0.92);

    // Luminous white energy orb hopping joyfully along dotted S-curve trail
    const [tx, ty] = trailPos(uDot);
    const hop = Math.abs(Math.sin(uDot * Math.PI * 8)) * 8.5;
    const ox = Math.round(tx), oy = Math.round(ty - hop);
    for (let ry = -7; ry <= 7; ry++) {
      for (let rx = -7; rx <= 7; rx++) {
        const d = Math.hypot(rx, ry);
        if (d > 6.8) continue;
        setT(ox + rx, oy + ry, d < 4.2 ? rWht[3] : rGold[4]);
      }
    }
    commitT();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stagecourse_hi;
}
]);
