window.pixelBatch("3681-hi",[
function(){
const cardbooster_hi = (() => {
  // トレカパック 12fps・44コマ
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

  const rNavy = ramp(["#0e1530", "#16244c", "#233a76", "#3656a4", "#5478cc", "#84a4ea", "#c8dcff"]);
  const rGold = ramp(["#5a340b", "#965f16", "#cf8e22", "#f2be38", "#ffe274", "#fff6c8", "#ffffff"]);
  const rHolo = [hex("#ff76aa"), hex("#74e6ff"), hex("#88f89a"), hex("#ffe264"), hex("#d08eff")];
  const white = hex("#ffffff");
  const outD = hex("#141122"), outM = hex("#262040");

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Closed foil pack -> top seal opens -> holographic rainbow rare card peeks -> closes
    let peek = 0;
    if (t >= 6 && t <= 16) peek = Math.round(((t - 6) / 10) * 22);
    else if (t > 16 && t <= 28) peek = 22;
    else if (t > 28 && t <= 38) peek = Math.round((1 - (t - 28) / 10) * 22);

    // Peeking rainbow holographic rare trading card behind top flap
    if (peek > 0) {
      for (let y = 40 - peek; y <= 54; y++) {
        for (let x = 55; x <= 112; x++) {
          const isRim = y <= 42 - peek || x <= 57 || x >= 110;
          if (isRim) setT(x, y, rGold[y <= 41 - peek ? 6 : 4]);
          else {
            const band = Math.floor((x + y - t * 2.2) / 9) % rHolo.length;
            setT(x, y, rHolo[(band + rHolo.length) % rHolo.length]);
          }
        }
      }
      commitT(outD);
    }

    // Glossy metallic crimped navy-and-gold booster foil pouch (serrated top & bottom edges)
    const topOpen = peek > 4 ? 4 : 0;
    const yTop = 31 + topOpen, yBot = 140;
    for (let y = yTop; y <= yBot; y++) {
      for (let x = 43; x <= 120; x++) {
        const zig = ((x - 43) % 9);
        if (y < yTop + 4 && (zig < (yTop + 4 - y) || zig > 8 - (yTop + 4 - y))) continue;
        if (y > yBot - 4 && (zig < (y - (yBot - 4)) || zig > 8 - (y - (yBot - 4)))) continue;
        const isCrimp = y <= yTop + 14 || y >= yBot - 14;
        if (isCrimp) {
          // Vertical foil crimp ribs catching specular light
          const rib = ((x - 43) % 4) / 4;
          const v = 0.34 + Math.sin(rib * Math.PI) * 0.44 - (x - 81) / 80 * 0.22;
          setT(x, y, rGold[dIdx(v, rGold.length, x, y, 0.22)]);
        } else {
          const nx = (x - 81.5) / 38.5;
          // Subtle metallic pillowed foil curvature
          let v = 0.48 + Math.cos(nx * Math.PI * 0.48) * 0.28 - nx * 0.16 + (hash2(x, y) - 0.5) * 0.03;
          // Sweeping diagonal glossy sheen
          const sheen = Math.abs((x + y - (t / N) * 180) - 40);
          if (sheen < 9) v += 0.36 * (1 - sheen / 9);
          // Gold pin border lines
          if ((x >= 49 && x <= 51) || (x >= 112 && x <= 114)) {
            setT(x, y, rGold[x < 60 ? 4 : 2]);
            continue;
          }
          if (y === yTop + 15 || y === yBot - 15) { setT(x, y, outD); continue; }
          setT(x, y, rNavy[dIdx(v, rNavy.length, x, y, 0.30)]);
        }
      }
    }
    commitT(outM);

    // Ornate stamped golden diamond crest centerpiece (no text)
    const cx = 82, cy = 86;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const manh = Math.abs(dx) + Math.abs(dy);
        if (manh > 26) continue;
        if (manh > 24) { setD(cx + dx, cy + dy, outD); continue; }
        if (manh > 16) {
          const v = 0.64 - (dx + dy) * 0.016;
          setD(cx + dx, cy + dy, rGold[dIdx(v, rGold.length, cx + dx, cy + dy, 0.24)]);
        } else if (manh > 13) {
          setD(cx + dx, cy + dy, outD);
        } else if (manh > 5) {
          const v = 0.56 - (dx + dy) * 0.025;
          setD(cx + dx, cy + dy, rNavy[dIdx(v, rNavy.length, cx + dx, cy + dy, 0.24)]);
        } else {
          setD(cx + dx, cy + dy, manh <= 2 ? white : rGold[4]);
        }
      }
    }

    // Crisp sparkle star right over peeking rainbow rare card corner
    if (peek >= 16) {
      const sx = 102, sy = Math.round(33 - peek * 0.35);
      for (let d = -6; d <= 6; d++) {
        setD(sx + d, sy, Math.abs(d) < 3 ? white : rGold[4]);
        setD(sx, sy + d, Math.abs(d) < 3 ? white : rGold[4]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cardbooster_hi;
},
function(){
const dominochain_hi = (() => {
  // 連なるドミノ倒し 12fps・48コマ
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

  const tiles = [
    { x: 35, y: 112, delay: 0, pal: ramp(["#560e1c", "#921a2a", "#d02c3a", "#f2585c", "#ffa09c", "#ffe0dc"]) },
    { x: 58, y: 120, delay: 4, pal: ramp(["#6c280a", "#ae4814", "#e47222", "#ffa444", "#ffd288", "#fff0cc"]) },
    { x: 82, y: 124, delay: 8, pal: ramp(["#764d08", "#b88212", "#ecc024", "#ffde58", "#fff2a4", "#fffce0"]) },
    { x: 106, y: 120, delay: 12, pal: ramp(["#10522c", "#1d8c4c", "#32c268", "#74e498", "#c2fad0", "#ecfff2"]) },
    { x: 129, y: 112, delay: 16, pal: ramp(["#10367c", "#1d5eb8", "#3490ec", "#72baff", "#c2e4ff", "#ecf8ff"]) },
  ];
  const outD = hex("#1c1226");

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

  function drawDomino(bx, by, angle, pal) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const W = 15, H = 60;
    for (let wy = by - 72; wy <= by + 24; wy++) {
      for (let wx = bx - 30; wx <= bx + 72; wx++) {
        const dx = wx - bx, dy = wy - by;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -W || lx > 5 || ly < -H || ly > 0) continue;
        // Rounded domino corner bevel
        const cx = lx < -W + 2 ? (-W + 2 - lx) : lx > 3 ? (lx - 3) : 0;
        const cy = ly < -H + 2 ? (-H + 2 - ly) : ly > -2 ? (ly + 2) : 0;
        if (cx * cx + cy * cy > 4.2) continue;
        let v;
        if (lx > -0.2) {
          v = 0.24 - (ly / -H) * 0.16; // 3D side thickness face
        } else if (Math.abs(ly + H * 0.5) < 1.3) {
          v = 0.12; // classic engraved center divider groove (no pips/numbers)
        } else {
          v = 0.62 - ((lx + W) / W) * 0.24 - ((ly + H) / H) * 0.22;
          if (lx < -W + 2.4 || ly < -H + 2.6) v = 0.90;
        }
        setT(wx, wy, pal[dIdx(v, pal.length, wx, wy, 0.24)]);
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    // Graceful rainbow domino wave: topples left -> right, then reverses back upright
    for (let i = 0; i < tiles.length; i++) {
      const d = tiles[i];
      let lean = 0;
      const maxLean = i === 4 ? 0.82 : 0.56;
      if (t <= 26) {
        const u = clamp((t - d.delay) / 8, 0, 1);
        lean = u * u * maxLean;
      } else {
        const revDelay = (4 - i) * 3;
        const u = clamp((t - 26 - revDelay) / 8, 0, 1);
        lean = (1 - u * u) * maxLean;
      }
      drawDomino(d.x, d.y, lean, d.pal);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dominochain_hi;
},
function(){
const colorcardgame_hi = (() => {
  // 色札カードゲーム 12fps・44コマ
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

  const rWht = ramp(["#a8b4ce", "#cdd6ea", "#ebf0fa", "#ffffff"]);
  const rRed = ramp(["#5a101e", "#941a2a", "#d22e3c", "#f25a5c", "#ffa29e"]);
  const rBlu = ramp(["#10367c", "#1d5eb8", "#3490ec", "#72baff", "#c2e4ff"]);
  const rYel = ramp(["#764d08", "#b88212", "#ecc024", "#ffde58", "#fff2a4"]);
  const rGrn = ramp(["#10522c", "#1d8c4c", "#32c268", "#74e498", "#c2fad0"]);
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

  function drawCard(cx, cy, angle, pal) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const hw = 22, hh = 33;
    for (let y = cy - 48; y <= cy + 48; y++) {
      for (let x = cx - 48; x <= cx + 48; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) continue;
        const rx = Math.max(0, Math.abs(lx) - (hw - 5.5));
        const ry = Math.max(0, Math.abs(ly) - (hh - 5.5));
        if (rx * rx + ry * ry > 30.5) continue;
        if (Math.abs(lx) > hw - 4.0 || Math.abs(ly) > hh - 4.0) {
          setT(x, y, rWht[dIdx(0.86 - (lx + ly) / 90 * 0.36, rWht.length, x, y, 0.2)]);
        } else {
          const od = Math.hypot((lx + ly * 0.24) / 12.2, (ly - lx * 0.14) / 16.5);
          if (od < 1.0 && od > 0.73) setT(x, y, rWht[3]);
          else {
            let v = 0.58 - (lx / hw) * 0.24 - (ly / hh) * 0.22;
            if (od <= 0.73) v += 0.10;
            // Subtle glossy diagonal sheen across card laminate
            if (Math.abs(lx + ly * 0.6 + 8) < 4) v += 0.16;
            setT(x, y, pal[dIdx(v, pal.length, x, y, 0.26)]);
          }
        }
      }
    }
    commitT();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const sway = Math.sin((t / N) * Math.PI * 2) * 0.04;
    const fan = [
      { cx: 47, cy: 96, a: -0.46 + sway, pal: rRed },
      { cx: 63, cy: 88, a: -0.22 + sway, pal: rGrn },
      { cx: 82, cy: 85, a: 0.0 + sway, pal: rYel },
      { cx: 101, cy: 88, a: 0.22 + sway, pal: rRed },
      { cx: 116, cy: 95, a: 0.44 + sway, pal: rBlu }
    ];

    // Front-most blue card hops upward, tucks behind red card, then slips back in front
    let lift = 0, behind = false, sx = 0;
    if (t >= 6 && t <= 16) {
      const u = (t - 6) / 10;
      lift = Math.sin(u * Math.PI) * 30;
      sx = -u * 11;
    } else if (t > 16 && t <= 28) {
      behind = true;
      lift = 11 - Math.abs((t - 22) / 6) * 11;
      sx = -11;
    } else if (t > 28 && t <= 38) {
      const u = (t - 28) / 10;
      lift = Math.sin(u * Math.PI) * 24;
      sx = -(1 - u) * 11;
    }

    if (behind) {
      const b = fan[4];
      drawCard(Math.round(b.cx + sx), Math.round(b.cy - lift), b.a - 0.14, b.pal);
    }
    for (let i = 0; i < 4; i++) {
      const c = fan[i];
      drawCard(c.cx, c.cy, c.a, c.pal);
    }
    if (!behind) {
      const b = fan[4];
      drawCard(Math.round(b.cx + sx), Math.round(b.cy - lift), b.a, b.pal);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return colorcardgame_hi;
},
function(){
const bingocage_hi = (() => {
  // ビンゴ抽選ケージ 12fps・44コマ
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

  const rStand = ramp(["#151624", "#22253a", "#363b58", "#525a80", "#7c86ae"]);
  const rSilver = ramp(["#454f6a", "#6e7b9a", "#9aa8c4", "#cad5ea", "#f0f5fc", "#ffffff"]);
  const bRamps = {
    r: ramp(["#5a101c", "#981c2c", "#dc3440", "#ff8482", "#ffffff"]),
    b: ramp(["#123478", "#1e5eb8", "#3894f0", "#82c8ff", "#ffffff"]),
    y: ramp(["#7e5208", "#c68e14", "#f6cc34", "#ffec84", "#ffffff"]),
    g: ramp(["#12542e", "#1e9250", "#38cc70", "#8ef2ae", "#ffffff"]),
    p: ramp(["#74224e", "#b83a78", "#ec6ca6", "#ffbcd8", "#ffffff"]),
  };
  const outD = hex("#181224");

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
  function lineD(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      setD(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function drawBall(cx, cy, pal, r = 5.4) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let v = 0.56 - (dx / r) * 0.30 - (dy / r) * 0.30;
        if (Math.hypot(dx + r * 0.36, dy + r * 0.36) < r * 0.28) v = 1.0;
        setT(ix + dx, iy + dy, pal[dIdx(v, pal.length, ix + dx, iy + dy, 0.20)]);
      }
    }
    commitT();
  }

  const balls = [
    { a: 0.4, r: 20, p: bRamps.r },
    { a: 1.5, r: 18, p: bRamps.b },
    { a: 2.6, r: 22, p: bRamps.y },
    { a: 3.7, r: 18, p: bRamps.g },
    { a: 4.8, r: 20, p: bRamps.p },
    { a: 5.5, r: 11, p: bRamps.b },
    { a: 0.9, r: 9, p: bRamps.y }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const cx = 73, cy = 69, R = 38;
    const rot = (t / N) * Math.PI * 2;

    // Matte black metal pedestal base & vertical side axle brackets
    for (let y = 123; y <= 139; y++) {
      for (let x = 29; x <= 117; x++) {
        const v = y === 123 ? 0.85 : y >= 136 ? 0.16 : 0.44 - (y - 123) / 16 * 0.24;
        setT(x, y, rStand[dIdx(v, rStand.length, x, y, 0.25)]);
      }
    }
    for (let y = 117; y <= 123; y++) {
      for (let x = 33; x <= 113; x++) setT(x, y, rStand[y === 117 ? 4 : 2]);
    }
    for (const [px0, px1, hi] of [[29, 38, true], [108, 117, false]]) {
      for (let y = 66; y <= 125; y++) {
        for (let x = px0; x <= px1; x++) {
          const v = (hi ? 0.62 : 0.42) - (x - px0) / 9 * 0.30;
          setT(x, y, rStand[dIdx(v, rStand.length, x, y, 0.24)]);
        }
      }
    }
    commitT();

    // Rear silver wire cage ribs behind colorful tumbling balls
    for (let i = 0; i < 6; i++) {
      const a = rot + i * (Math.PI / 3);
      lineD(cx - Math.cos(a) * 16, cy - Math.sin(a) * 16, cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2), rSilver[1]);
    }

    // Colorful glossy bingo balls tumbling around lower half inside drum
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const ba = b.a + rot * ((i & 1) === 0 ? 1.5 : 1.0);
      drawBall(cx + Math.cos(ba) * b.r, cy + 7 + Math.sin(ba) * b.r * 0.78, b.p, 5.6);
    }

    // Rotating gleaming chrome spherical wire-mesh drum outer ring
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (Math.abs(d - R) <= 2.6) {
          const v = 0.64 - ((x - cx) + (y - cy)) / (R * 2) * 0.34;
          setT(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.22)]);
        }
      }
    }
    commitT();

    // Rotating curved meridian chrome wire bands & horizontal rings
    for (let i = 0; i < 4; i++) {
      const a = rot + i * (Math.PI / 4);
      const amp = Math.cos(a) * R;
      for (let deg = -Math.PI / 2; deg <= Math.PI / 2; deg += 0.04) {
        const mx = Math.round(cx + Math.cos(deg) * amp);
        const my = Math.round(cy + Math.sin(deg) * R);
        setD(mx, my, i === 0 ? rSilver[4] : rSilver[2]);
        if (i === 0) setD(mx + 1, my, rSilver[1]);
      }
    }
    for (const dy of [-16, 0, 16]) {
      const hw = Math.sqrt(Math.max(0, R * R - dy * dy));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if ((x & 1) === 0) setD(x, cy + dy, rSilver[2]);
      }
    }

    // Center axle boss cap
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        setT(cx + dx, cy + dy, rSilver[dx + dy < -1 ? 5 : dx + dy > 2 ? 1 : 3]);
      }
    }
    commitT();

    // Right silver crank arm + glossy red handle knob
    const crankA = rot + 0.4;
    const armX = Math.round(120 + Math.cos(crankA) * 16);
    const armY = Math.round(69 + Math.sin(crankA) * 20);
    const steps = Math.max(1, Math.ceil(Math.hypot(armX - 114, armY - 69) * 2));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const sx = 114 + (armX - 114) * k, sy = 69 + (armY - 69) * k;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5.2) setT(Math.round(sx + dx), Math.round(sy + dy), rSilver[dy < 0 ? 5 : 2]);
        }
      }
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = 0; dx <= 11; dx++) {
        const rad = 3.0 + Math.sin((dx / 11) * Math.PI) * 1.2;
        if (Math.abs(dy) > rad) continue;
        setT(armX + dx, armY + dy, bRamps.r[dIdx(0.68 - (dy / rad) * 0.34, bRamps.r.length, armX + dx, armY + dy, 0.2)]);
      }
    }
    commitT();

    // Curved front chrome ball catch scoop tray
    for (let y = 107; y <= 120; y++) {
      for (let x = 49; x <= 97; x++) {
        const border = y === 107 || y === 120 || x === 49 || x === 97;
        setT(x, y, border ? rSilver[y === 107 ? 5 : 2] : rStand[1]);
      }
    }
    commitT();

    // One shiny RED ball tumbles down into catch tray & rolls back
    if (t >= 16 && t <= 39) {
      let rx = 73, ry = 109;
      if (t <= 22) {
        const u = (t - 16) / 6;
        rx = 73 + u * 11;
        ry = 98 + u * u * 15;
      } else if (t <= 32) { rx = 84; ry = 113; }
      else {
        const u = (t - 32) / 7;
        rx = 84 - u * 11;
        ry = 113 - Math.sin(u * Math.PI) * 7;
      }
      drawBall(rx, ry, bRamps.r, 5.8);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bingocage_hi;
},
function(){
const dartarcade_hi = (() => {
  // 電子ダーツマシン 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.32) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rCab = ramp(["#111320", "#1c2032", "#2a3048", "#3d4666", "#58648e"]);
  const rNeon = ramp(["#12489e", "#2278e8", "#50b6ff", "#a4e2ff", "#ffffff"]);
  const rRed = ramp(["#5c121e", "#a21e2e", "#e23a44", "#ff8482", "#ffffff"]);
  const rGrn = ramp(["#104d2a", "#1e884a", "#38c66e", "#94f2b0", "#ffffff"]);
  const rYel = ramp(["#764e0a", "#c48c16", "#f8cc36", "#fff098", "#ffffff"]);
  const rCream = ramp(["#b8b09a", "#dad2be", "#f2ecdc"]);
  const outD = hex("#110f1e"), outM = hex("#222038");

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

  // Sleek tall matte-black electronic dart machine cabinet + flared plinth base
  for (let y = 18; y <= 145; y++) {
    const xL = y >= 131 ? 37 : 42;
    const xR = y >= 131 ? 126 : 121;
    for (let x = xL; x <= xR; x++) {
      const micro = (hash2(x, y) - 0.5) * 0.035;
      let v = 0.44 - (y - 18) / 127 * 0.16 - (x - 82) / 90 * 0.14 + micro;
      if (y >= 104 && y <= 136 && x >= 48 && x <= 115) v -= 0.16;
      if (y === 131) v = 0.80;
      if (y >= 142) v = 0.12;
      setB(x, y, rCab[dIdx(v, rCab.length, x, y)]);
    }
  }
  // Control console deck bar with 3 illuminated candy arcade buttons
  for (let y = 107; y <= 117; y++) {
    for (let x = 53; x <= 110; x++) {
      setB(x, y, rNeon[y === 107 ? 2 : y === 117 ? 0 : 1]);
    }
  }
  for (const [bx, pal] of [[58, rRed], [76, rYel], [94, rGrn]]) {
    for (let y = 109; y <= 115; y++) {
      for (let x = bx; x <= bx + 11; x++) {
        setB(x, y, pal[y === 109 ? 3 : y === 115 ? 0 : 2]);
      }
    }
  }
  // Dark recessed lamp bezel bar at top
  for (let y = 27; y <= 39; y++) {
    for (let x = 53; x <= 110; x++) setB(x, y, rCab[y === 27 || x === 53 ? 0 : 1]);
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

    // Pulsing electric blue neon side & top trim strips
    const neonC = (t >= 10 && t <= 26 && (t & 1) === 0) ? rNeon[3] : rNeon[2];
    const neonGlow = (t >= 10 && t <= 26 && (t & 1) === 0) ? rNeon[2] : rNeon[1];
    for (let y = 22; y <= 140; y++) {
      setD(44, y, neonC); setD(45, y, neonGlow);
      setD(119, y, neonC); setD(118, y, neonGlow);
    }
    for (let x = 44; x <= 119; x++) {
      setD(x, 20, neonC); setD(x, 21, neonGlow);
    }

    // 3 small top indicator lamps lighting sequentially (red, yellow, green)
    const lamps = [
      { x: 64, on: t >= 12 && t <= 32, pal: rRed },
      { x: 82, on: t >= 18 && t <= 32, pal: rYel },
      { x: 100, on: t >= 24 && t <= 32, pal: rGrn }
    ];
    for (const l of lamps) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const c = l.on ? (Math.hypot(dx + 1, dy + 1) < 2.2 ? l.pal[4] : l.pal[2]) : l.pal[0];
          setD(l.x + dx, 33 + dy, c);
        }
      }
    }

    // Circular electronic segmented dart target board with expanding neon wave ring
    const cx = 82, cy = 72, R = 28;
    const pulseR = t <= 22 ? (t / 22) * 30 : -1;
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.8) continue;
        if (d > R - 1.5) { setD(x, y, outD); continue; }
        const a = Math.atan2(dy, dx);
        const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 16) & 1;
        let c;
        if (d < 4.5) c = rRed[2];
        else if (d < 8.0) c = rGrn[2];
        else if (Math.abs(d - 15.6) < 2.2 || Math.abs(d - 23.6) < 2.2) c = seg === 0 ? rRed[2] : rGrn[2];
        else c = seg === 0 ? rCream[dIdx(0.75 - d / 56, rCream.length, x, y, 0.2)] : rCab[1];
        // Crisp expanding cyan-white ring sweep from bullseye outward
        if (pulseR >= 0 && Math.abs(d - pulseR) < 2.3) {
          c = pulseR < 13 ? rNeon[4] : rNeon[3];
        }
        setD(x, y, c);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dartarcade_hi;
},
function(){
const gamecartridge_hi = (() => {
  // レトロゲームカセット 12fps・40コマ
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

  const rGray = ramp(["#565e76", "#7a849e", "#a2acc4", "#c4cde0", "#e2e8f4", "#f8faff"]);
  const rSky = ramp(["#1a5eb8", "#2d8ce6", "#64c0ff", "#b8e6ff", "#ffffff"]);
  const rOrg = ramp(["#8c300e", "#c85616", "#ec8424", "#ffb856", "#ffeb8a"]);
  const rGold = ramp(["#6e480a", "#b47c18", "#ecc032", "#ffe674", "#ffffff"]);
  const rSlot = ramp(["#151828", "#22263c", "#343a56"]);
  const outD = hex("#1b152a"), outM = hex("#32294a");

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

  // Build cartridge sprite centered around y=84 so bounce stays cleanly inside margins
  for (let y = 32; y <= 134; y++) {
    for (let x = 25; x <= 138; x++) {
      if (y > 116 && (x < 36 || x > 127)) continue;
      const dx = Math.max(0, 36 - x, x - 127);
      const dy = Math.max(0, 43 - y);
      if (Math.hypot(dx, dy) > 11.4) continue;
      const micro = (hash2(x, y) - 0.5) * 0.03;
      let v = 0.60 - (y - 32) / 102 * 0.24 - (x - 25) / 113 * 0.14 + micro;
      if (y <= 36 || x <= 29) v = 0.86;
      if (y >= 130 || x >= 133) v = 0.22;
      setB(x, y, rGray[dIdx(v, rGray.length, x, y)]);
    }
  }
  // Molded horizontal side grip ridges
  for (let i = 0; i < 4; i++) {
    const ry = 45 + i * 9;
    for (let y = ry; y <= ry + 3; y++) {
      for (let x = 28; x <= 39; x++) setB(x, y, y === ry ? rGray[5] : rGray[1]);
      for (let x = 124; x <= 135; x++) setB(x, y, y === ry ? rGray[4] : rGray[1]);
    }
  }
  // Top oval embossed nameplate recess (blank sleek groove, no text)
  for (let y = 36; y <= 46; y++) {
    for (let x = 49; x <= 114; x++) {
      const dx = Math.max(0, 53 - x, x - 110);
      const dy = Math.max(0, 40 - y, y - 42);
      if (Math.hypot(dx, dy) > 4.2) continue;
      const border = y === 36 || y === 46 || x === 49 || x === 114;
      setB(x, y, border ? rGray[1] : rGray[y < 41 ? 5 : 3]);
    }
  }
  // Glossy vivid sky-blue & orange retro landscape label art (no text)
  for (let y = 52; y <= 106; y++) {
    for (let x = 45; x <= 118; x++) {
      if (x === 45 || x === 118 || y === 52 || y === 106) { setB(x, y, outD); continue; }
      const wave = 81 + Math.sin((x - 45) * 0.072) * 7;
      const sun = Math.hypot(x - 82, y - 76);
      let c;
      if (y >= wave) {
        c = rOrg[dIdx(0.68 - (y - wave) / 28 * 0.42, rOrg.length, x, y, 0.28)];
      } else if (sun < 13.5) {
        c = rOrg[dIdx(1.0 - sun / 15 * 0.42, rOrg.length, x, y, 0.22)];
      } else {
        c = rSky[dIdx(0.76 - (y - 52) / 36 * 0.36, rSky.length, x, y, 0.30)];
      }
      // Subtle glossy laminate diagonal streak
      const diag = (x - 52) + (y - 52);
      if (Math.abs(diag - 40) < 4) c = rSky[4];
      setB(x, y, c);
    }
  }
  // Bottom recessed connector housing slot
  for (let y = 116; y <= 132; y++) {
    for (let x = 41; x <= 122; x++) {
      if (x === 41 || x === 122 || y === 116 || y === 132) setB(x, y, outD);
      else setB(x, y, rSlot[y < 120 ? 0 : 1]);
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 120 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Cheerful slight vertical bounce + gleaming sweep across gold PCB teeth
    const hop = Math.round(Math.max(0, Math.sin((t / 20) * Math.PI)) * 10);
    const yOff = 4 - hop;
    const sweepX = 36 + (t / N) * 96;

    // Blit shifted static cartridge sprite
    if (yOff !== 0) {
      data.fill(0);
      for (let y = 10; y < S - 10; y++) {
        const sy = y - yOff;
        if (sy < 0 || sy >= S) continue;
        const dstR = y * S, srcR = sy * S;
        for (let x = 10; x < S - 10; x++) data[dstR + x] = baseOut[srcR + x];
      }
    }

    // Gleaming gold connector pins with sweeping white specular glint
    for (let x = 45; x <= 118; x += 6) {
      const dist = Math.abs(x - sweepX);
      for (let py = 119; py <= 130; py++) {
        const col = dist < 7 ? rGold[4] : dist < 14 ? rGold[3] : rGold[py < 121 || py > 128 ? 1 : 2];
        setD(x, py + yOff, col);
        setD(x + 1, py + yOff, col);
        setD(x + 2, py + yOff, col);
        setD(x + 3, py + yOff, dist < 7 ? rGold[4] : rGold[1]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gamecartridge_hi;
},
function(){
const gamedisk_hi = (() => {
  // レトロゲームディスク 12fps・40コマ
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

  const rYel = ramp(["#7e520a", "#bd8614", "#eab422", "#fcd43e", "#ffea82", "#fff8cc", "#ffffff"]);
  const rSilver = ramp(["#4e5874", "#7c88a4", "#adb8d0", "#d4deef", "#eef3fa", "#ffffff"]);
  const rDark = ramp(["#161826", "#25293e", "#3a405c"]);
  const outD = hex("#221828"), outM = hex("#403024");

  const mask = new Uint8Array(S * S);
  const outMask = new Uint8Array(S * S);
  const shadeBase = new Float32Array(S * S);

  // Build yellow jacket disk casing silhouette (114x114 centered)
  for (let y = 25; y <= 138; y++) {
    for (let x = 25; x <= 138; x++) {
      const dx = Math.max(0, 31 - x, x - 132);
      const dy = Math.max(0, 31 - y, y - 132);
      if (Math.hypot(dx, dy) > 6.4) continue;
      // Right-edge small lock notch cutout
      if (x >= 122 && y >= 41 && y <= 50) continue;
      mask[y * S + x] = 1;
      let v = 0.56 - (y - 25) / 113 * 0.22 - (x - 25) / 113 * 0.14 + (hash2(x, y) - 0.5) * 0.025;
      if (y <= 31 || x <= 31) v = 0.78;
      else if (y >= 131 || x >= 131) v = 0.26;
      // Upper molded groove bar (no text)
      if (y >= 33 && y <= 41 && x >= 41 && x <= 101) {
        if (y === 33 || x === 41) v = 0.28;
        else if (y === 41 || x === 101) v = 0.74;
        else v = 0.66;
      }
      // Lower recessed blank label groove strip (no text)
      if (y >= 114 && y <= 128 && x >= 41 && x <= 122) {
        if (y === 114 || x === 41) v = 0.24;
        else if (y === 128 || x === 122) v = 0.72;
        else v = 0.34;
      }
      shadeBase[y * S + x] = v;
    }
  }
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) outMask[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const spin = (t / N) * Math.PI * 2;
    const sweep = 20 + (t / N) * 230;
    const cx = 82, cy = 80, R = 30;

    // Render yellow jacket with diagonal glossy light band sweeping across surface
    for (let y = 24; y <= 139; y++) {
      const r = y * S;
      for (let x = 24; x <= 139; x++) {
        const i = r + x;
        if (outMask[i]) { data[i] = y > 125 ? outD : outM; continue; }
        if (!mask[i]) continue;
        let v = shadeBase[i];
        const diag = Math.abs((x + y) - sweep);
        if (diag <= 6) v = 1.0;
        else if (diag <= 12) v += 0.26 * (1 - (diag - 6) / 6);
        data[i] = rYel[dIdx(v, rYel.length, x, y, 0.26)];
      }
    }

    // Small circular write-protect recess near upper-right corner
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.4) continue;
        data[(43 + dy) * S + (116 + dx)] = d > 4.6 ? outD : rDark[dy < 0 ? 0 : 1];
      }
    }

    // Central rotating brushed-metal silver drive hub
    const cosS = Math.cos(-spin), sinS = Math.sin(-spin);
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.2) continue;
        if (d > R - 1.4) { data[y * S + x] = outD; continue; }
        // Brushed radial anisotropic sheen rotating with hub
        const a = Math.atan2(dy, dx) - spin;
        const conic = Math.cos(a * 2) * 0.34 + 0.54;
        const brushed = Math.sin(d * 1.9) * 0.04;
        let c = rSilver[dIdx(conic + brushed, rSilver.length, x, y, 0.22)];
        // Center square drive spindle hole
        if (Math.abs(dx) < 5.0 && Math.abs(dy) < 5.0) c = rDark[Math.abs(dx) < 3.6 && Math.abs(dy) < 3.6 ? 0 : 2];
        // Secondary rotating rectangular notch slot
        const rx = dx * cosS - dy * sinS;
        const ry = dx * sinS + dy * cosS;
        if (rx > 9.5 && rx < 19.0 && Math.abs(ry) < 5.2) c = rDark[1];
        data[y * S + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gamedisk_hi;
},
function(){
const saveslot_hi = (() => {
  // セーブスロット枠 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.30) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rBlue = ramp(["#0e173a", "#16265e", "#223b8a", "#3256b6", "#4d78d8"]);
  const rWht = ramp(["#9eaac6", "#c6d0e4", "#e6ecf7", "#ffffff"]);
  const rSlot = ramp(["#151e3e", "#253462", "#3b508c", "#5e78b6"]);
  const rGold = ramp(["#6c440a", "#b47c18", "#ecc02a", "#ffe46a", "#fff6bc", "#ffffff"]);
  const gems = [
    ramp(["#7a1424", "#d63040", "#ff8482", "#ffffff"]),
    ramp(["#125832", "#28b462", "#88f2ac", "#ffffff"]),
    ramp(["#124c8c", "#38a4f6", "#a8e0ff", "#ffffff"]),
  ];
  const outD = hex("#131024"), outM = hex("#242246");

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

  // Classic RPG rounded-corner white-bordered royal blue save menu panel
  for (let y = 30; y <= 133; y++) {
    for (let x = 18; x <= 145; x++) {
      const dx = Math.max(0, 29 - x, x - 134);
      const dy = Math.max(0, 41 - y, y - 122);
      if (Math.hypot(dx, dy) > 11.4) continue;
      const inInner = x >= 27 && x <= 136 && y >= 39 && y <= 124;
      if (!inInner) {
        const isEdge = y <= 33 || x <= 21 || y >= 130 || x >= 142;
        setB(x, y, rWht[y >= 125 || x >= 137 ? 1 : isEdge ? 3 : 2]);
      } else if (x === 27 || x === 136 || y === 39 || y === 124) {
        setB(x, y, outD);
      } else {
        const v = 0.72 - (y - 39) / 85 * 0.56;
        setB(x, y, rBlue[dIdx(v, rBlue.length, x, y, 0.34)]);
      }
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 124 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Selection cursor clicks smoothly down 0 -> 1 -> 2 -> back to 0
    let sel = 0;
    if (t >= 11 && t < 22) sel = 1;
    else if (t >= 22 && t < 33) sel = 2;
    else if (t >= 33 && t < 38) sel = 1;
    const bobX = (t % 6 < 3) ? 2 : 0;

    const slotYs = [49, 73, 97];
    for (let i = 0; i < 3; i++) {
      const sy = slotYs[i];
      const active = (i === sel);
      for (let y = sy; y <= sy + 17; y++) {
        for (let x = 53; x <= 127; x++) {
          if (x === 53 || x === 127 || y === sy || y === sy + 17) {
            setD(x, y, outD);
            continue;
          }
          if (active) {
            const v = 0.78 - (y - sy) / 17 * 0.44;
            setD(x, y, rGold[dIdx(v, rGold.length, x, y, 0.24)]);
          } else {
            const v = 0.50 - (y - sy) / 17 * 0.30;
            setD(x, y, rSlot[dIdx(v, rSlot.length, x, y, 0.24)]);
          }
        }
      }
      // Colored save-crystal gem emblem inside each slot
      const gPal = gems[i];
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const m = Math.abs(dx) + Math.abs(dy);
          if (m > 4) continue;
          setD(63 + dx, sy + 8 + dy, gPal[m === 0 ? 3 : dx + dy < 0 ? 2 : dx + dy > 2 ? 0 : 1]);
        }
      }
      // Decorative blank progress/title bars (zero letters/digits)
      for (let y = sy + 4; y <= sy + 7; y++) {
        for (let x = 73; x <= 114; x++) setD(x, y, active ? rGold[5] : rBlue[4]);
      }
      for (let y = sy + 11; y <= sy + 12; y++) {
        for (let x = 73; x <= 99; x++) setD(x, y, active ? rGold[1] : rBlue[1]);
      }
    }

    // Crisp white right-pointing triangle cursor bobbing beside selected bar
    const cy = slotYs[sel] + 8;
    const cx = 35 + bobX;
    for (let dy = -9; dy <= 9; dy++) {
      const span = Math.round((1 - Math.abs(dy) / 9.5) * 10);
      for (let dx = 0; dx <= span; dx++) {
        setT(cx + dx, cy + dy, rWht[dy < 0 ? 3 : dy > 4 ? 1 : 2]);
      }
    }
    commitT();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return saveslot_hi;
},
function(){
const arcadetoken_hi = (() => {
  // アーケードコイン 12fps・40コマ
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

  const rSilver = ramp(["#343c52", "#525e7a", "#7885a4", "#a0aec8", "#c6d2e6", "#e4ecf8", "#f7faff", "#ffffff"]);
  const rWarm = ramp(["#fff2a8", "#ffffff"]);
  const outD = hex("#1b172a"), outM = hex("#38344e");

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
          data[i] = y > 105 ? outD : outM;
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
    const rLim = (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
    return d <= rLim;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const cx = 82, cy = 82, R = 56;
    const theta = t <= 28 ? (t / 28) * Math.PI * 2 : 0;
    const cosT = Math.cos(theta);
    const absC = Math.abs(cosT);
    const rx = Math.max(4.5, R * absC);
    const thickness = Math.round(12.5 * (1 - absC * 0.55));
    const edgeDir = cosT >= 0 ? 1 : -1;

    // Thick extruded milled coin edge rim with crisp vertical reeds
    for (let y = cy - R; y <= cy + R; y++) {
      const dy = y - cy;
      const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / R) ** 2));
      const xA = Math.round(cx + edgeDir * hw * 0.15);
      const xB = Math.round(cx + edgeDir * (hw + thickness * 0.92));
      const lo = Math.min(xA, xB), hi = Math.max(xA, xB);
      for (let x = lo; x <= hi; x++) {
        const reed = (y % 5) === 0 ? -0.22 : (y % 5) === 2 ? 0.10 : 0;
        const v = 0.44 - (dy / R) * 0.28 + reed;
        setT(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.22)]);
      }
    }

    // Embossed silver coin face with raised outer rim & crisp 5-point center star
    const flash = (t >= 30 && t <= 36);
    const sheenOff = Math.sin(theta * 2) * 38;
    for (let y = cy - R; y <= cy + R; y++) {
      for (let x = cx - Math.ceil(rx); x <= cx + Math.ceil(rx); x++) {
        const dx = (x - cx) / Math.max(0.08, absC);
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let v = 0.62 - (dx + dy) / (R * 2.5);
        if (d > R - 7.5) {
          v = 0.58 - (dx + dy) / (R * 1.6) + Math.sin(((d - (R - 7.5)) / 7.5) * Math.PI) * 0.22;
        } else if (d > R - 10.0) {
          v = 0.14;
        } else {
          if (absC > 0.20 && inStar(dx, dy, 30, 13)) {
            if (flash) { setT(x, y, rSilver[7]); continue; }
            v = 0.78 - (dx + dy) / 56;
          } else if (absC > 0.20 && inStar(dx + 2.5, dy + 2.5, 30.8, 13.5)) {
            v = 0.16;
          } else {
            // Sweeping brushed metallic reflection sheen
            const s = Math.abs((dx + dy) - sheenOff);
            if (s < 15) v += 0.28 * (1 - s / 15);
          }
        }
        setT(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.24)]);
      }
    }
    commitT();

    // Crisp bright white cross-sparkle burst directly on star when facing viewer
    if (flash) {
      const len = (t === 33 || t === 32) ? 22 : 13;
      for (let i = -len; i <= len; i++) {
        const c = Math.abs(i) < len * 0.6 ? rWarm[1] : rWarm[0];
        setD(cx + i, cy, c); setD(cx, cy + i, c);
        if (Math.abs(i) < len * 0.4) { setD(cx + i, cy + 1, c); setD(cx + 1, cy + i, c); }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return arcadetoken_hi;
},
function(){
const insertcoin_hi = (() => {
  // コイン投入口 12fps・44コマ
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
  function dIdx(v, len, x, y, sp = 0.30) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rPlate = ramp(["#111320", "#1e2234", "#2e344c", "#424a68", "#5c668c", "#828eb4"]);
  const rSilver = ramp(["#454f6a", "#6e7b9a", "#9aa8c4", "#cad5ea", "#f0f5fc", "#ffffff"]);
  const rRed = ramp(["#4e0c18", "#881626", "#ca2836", "#f04e54", "#ff928e", "#ffdcd6", "#ffffff"]);
  const rGold = ramp(["#6c440a", "#b47c18", "#ecc032", "#ffe674", "#fff6cc", "#ffffff"]);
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

  // Heavy brushed-metal arcade coin door faceplate
  for (let y = 24; y <= 140; y++) {
    for (let x = 24; x <= 139; x++) {
      const dx = Math.max(0, 31 - x, x - 132);
      const dy = Math.max(0, 31 - y, y - 133);
      if (Math.hypot(dx, dy) > 7.4) continue;
      const brush = (hash2(x >> 1, y) - 0.5) * 0.05;
      let v = 0.48 - (y - 24) / 116 * 0.24 - (x - 24) / 115 * 0.14 + brush;
      if (y <= 29 || x <= 29) v = 0.80;
      if (y >= 134 || x >= 134) v = 0.18;
      setB(x, y, rPlate[dIdx(v, rPlate.length, x, y)]);
    }
  }
  // Inner recessed bezel groove
  for (let y = 35; y <= 129; y++) {
    for (let x = 35; x <= 128; x++) {
      if (x === 35 || x === 128 || y === 35 || y === 129) setB(x, y, outD);
      else if (x === 36 || y === 36) setB(x, y, rPlate[0]);
      else if (x === 127 || y === 128) setB(x, y, rPlate[4]);
      else setB(x, y, rPlate[dIdx(0.24 + (hash2(x, y) - 0.5) * 0.04, rPlate.length, x, y)]);
    }
  }
  // 4 gleaming silver corner security screws
  for (const [sx, sy] of [[31, 31], [132, 31], [31, 133], [132, 133]]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        setB(sx + dx, sy + dy, Math.abs(dx - dy) < 0.8 ? outD : rSilver[dx + dy < 0 ? 5 : 2]);
      }
    }
  }
  // Gleaming vertical chrome coin slot housing on right
  for (let y = 49; y <= 114; y++) {
    for (let x = 93; x <= 117; x++) {
      if (x === 93 || x === 117 || y === 49 || y === 114) { setB(x, y, outD); continue; }
      const nx = (x - 105) / 12;
      let v = 0.62 - nx * 0.28 + Math.cos(nx * Math.PI * 0.5) * 0.20;
      if (x >= 102 && x <= 108 && y >= 57 && y <= 104) {
        setB(x, y, rPlate[0]);
        continue;
      }
      setB(x, y, rSilver[dIdx(v, rSilver.length, x, y, 0.22)]);
    }
  }

  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) { baseOut[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = y > 125 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseOut);

    // Translucent glowing red coin-reject button pulsing rhythmically
    const s = Math.sin((t / 22) * Math.PI * 2);
    const pulse = s > 0.1 ? 2 : (s > -0.4 ? 1 : 0);
    for (let y = 59; y <= 104; y++) {
      for (let x = 46; x <= 82; x++) {
        if (x === 46 || x === 82 || y === 59 || y === 104) { setD(x, y, outD); continue; }
        const dist = Math.hypot((x - 64) / 18, (y - 81.5) / 22);
        let v = (pulse === 2 ? 0.94 : pulse === 1 ? 0.64 : 0.30) - dist * 0.36;
        if (x < 53 && y < 68) v += 0.32;
        setD(x, y, rRed[dIdx(v, rRed.length, x, y, 0.26)]);
      }
    }

    // Gold token glides cleanly into chrome vertical coin slit
    if (t <= 26) {
      const u = t / 26;
      let cx = 124, cy = 81, rx = 10.5, ry = 12.2;
      if (u < 0.55) {
        const k = u / 0.55;
        cx = 131 - k * 25;
        rx = 10.5 - k * 4.8;
      } else {
        const k = (u - 0.55) / 0.45;
        cx = 106;
        rx = Math.max(1.6, 5.7 * (1 - k));
      }
      if (rx >= 1.6) {
        const irx = Math.ceil(rx), iry = Math.ceil(ry);
        for (let dy = -iry; dy <= iry; dy++) {
          for (let dx = -irx; dx <= irx; dx++) {
            if (Math.hypot(dx / rx, dy / ry) > 1.0) continue;
            if (u >= 0.55 && dx < -2) continue;
            let v = 0.62 - (dx / rx) * 0.28 - (dy / ry) * 0.28;
            if (Math.hypot(dx + rx * 0.3, dy + ry * 0.3) < 2.2) v = 1.0;
            setT(Math.round(cx) + dx, cy + dy, rGold[dIdx(v, rGold.length, Math.round(cx) + dx, cy + dy, 0.20)]);
          }
        }
        commitT();
      }
    }

    // Crisp gold accepted sparkle right at coin slot mouth
    if (t >= 26 && t <= 32) {
      for (let d = -8; d <= 8; d++) {
        setD(105 + d, 81, Math.abs(d) < 3 ? rGold[5] : rGold[3]);
        setD(105, 81 + d, Math.abs(d) < 3 ? rGold[5] : rGold[3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return insertcoin_hi;
}
]);
