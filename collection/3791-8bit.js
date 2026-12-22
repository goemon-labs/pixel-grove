window.pixelBatch("3791-8bit",[
function(){
const mriscanner_8bit = (() => {
  // MRIスキャナー 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f9", A: "#c2cee0", D: "#94a2ba",
    k: "#28324a", d: "#1a2234",
    b: "#30a4f8", B: "#98e2ff",
    p: "#52b2e8", P: "#9ee0ff", q: "#307eb4"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const slide = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const glowHi = Math.sin(u * Math.PI * 4) > 0;

    // Rear/left 3/4 depth of white gantry housing
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 9; x++) {
        const d = Math.hypot((x - 7.5) / 5.5, (y - 10.5) / 6);
        if (d > 1.0 && y < 14) continue;
        px(x, y, y <= 6 ? "L" : (x <= 3 || y >= 17 ? "D" : "A"));
      }
    }

    // Large white donut-shaped gantry front face
    const cx = 10, cy = 10.5;
    for (let y = 4; y <= 18; y++) {
      for (let x = 4; x <= 16; x++) {
        const dx = (x - cx) / 5.8;
        const dy = (y - cy) / 6.2;
        const d = Math.hypot(dx, dy);
        if (d > 1.0 && y < 15) continue;
        if (x < 5 || x > 15) continue;
        if (d < 0.58) {
          // Deep bore tunnel & pulsing blue guide ring
          if (d >= 0.44) {
            px(x, y, glowHi ? "B" : "b");
          } else {
            px(x, y, d < 0.28 ? "d" : "k");
          }
        } else {
          let c = "L";
          if (y <= 5 || (dx < -0.4 && dy < 0)) c = "W";
          else if (y >= 17 || dx > 0.65) c = "A";
          else if (y === 18) c = "D";
          px(x, y, c);
        }
      }
    }
    // Sturdy wide bottom plinth
    for (let x = 3; x <= 15; x++) px(x, 18, x < 10 ? "A" : "D");
    for (let x = 4; x <= 14; x++) px(x, 19, "D");

    // Pedestal supporting sliding examination bed on right
    for (let y = 14; y <= 19; y++) {
      for (let x = 14; x <= 18; x++) {
        px(x, y, x === 14 ? "L" : (y === 19 ? "D" : "A"));
      }
    }

    // Sliding sky-blue narrow examination table gliding smoothly into bore
    const shift = Math.round(slide * 3.5);
    const tx0 = 10 - shift;
    const tx1 = 21 - shift;
    for (let x = tx0; x <= tx1; x++) {
      if (x <= 8) continue; // clipped inside bore tunnel
      px(x, 12, x < tx1 - 1 ? "P" : "p");
      px(x, 13, x === tx1 ? "q" : "p");
      px(x, 14, x < tx0 + 2 ? "D" : "A");
    }

    return canvas;
  };
})();
return mriscanner_8bit;
},
function(){
const ultrasound_8bit = (() => {
  // 超音波エコー装置 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f8", A: "#c2cee0", D: "#94a2ba",
    d: "#202634", k: "#10141c",
    g: "#626c7a", G: "#9ca8b6", h: "#d6e0ec",
    c: "#40c6f8", C: "#aceeff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scanA = Math.sin(u * Math.PI * 4) * 0.45;
    const glow = Math.sin(u * Math.PI * 2) > 0;

    // 4 small dark caster wheels under white cart
    px(5, 19, "d"); px(6, 19, "k");
    px(12, 19, "d"); px(13, 19, "k");

    // White wheeled mobile cart cabinet
    for (let y = 12; y <= 18; y++) {
      for (let x = 4; x <= 14; x++) {
        let c = y === 12 ? "W" : (x === 4 ? "L" : (x >= 13 || y === 18 ? "D" : "A"));
        if (y === 14 && x >= 5 && x <= 12) c = "D";
        px(x, y, c);
      }
    }
    // Control keypad deck lip
    for (let x = 4; x <= 15; x++) px(x, 11, x < 12 ? "W" : "L");
    px(6, 11, "d"); px(8, 11, "c"); px(10, 11, "d");

    // Upright monitor arm & dark-bezel screen on top
    px(8, 9, "A"); px(9, 9, "D"); px(8, 10, "A"); px(9, 10, "D");
    for (let y = 2; y <= 9; y++) {
      for (let x = 3; x <= 14; x++) {
        const edge = y === 2 || y === 9 || x === 3 || x === 14;
        if (edge) {
          px(x, y, y === 2 || x === 3 ? "A" : "d");
        } else {
          px(x, y, "k");
        }
      }
    }

    // Flickering fan-shaped pale gray-white ultrasound sector scan inside screen
    const apexX = 8.5, apexY = 3;
    for (let y = 3; y <= 8; y++) {
      for (let x = 4; x <= 13; x++) {
        const dx = x - apexX, dy = y - apexY;
        if (dy < 0) continue;
        const r = Math.hypot(dx, dy);
        if (r > 5.2) continue;
        const ang = Math.atan2(dx, dy + 0.01);
        if (Math.abs(ang) > 0.72) continue;
        const nearBeam = Math.abs(ang - scanA) < 0.22;
        const wave = Math.sin(r * 2.2 - u * Math.PI * 4) > 0.2;
        let c = "g";
        if (nearBeam) c = wave ? "h" : "G";
        else if (r > 2.2 && r < 4.2 && wave) c = "G";
        px(x, y, c);
      }
    }

    // Curved probe cable & hanging handheld probe on right side with cyan glow
    px(15, 12, "d"); px(16, 13, "d"); px(16, 14, "d"); px(17, 13, "d");
    px(17, 9, "A"); px(18, 9, "D");
    px(17, 10, "L"); px(18, 10, "A");
    px(17, 11, glow ? "C" : "c"); px(18, 11, glow ? "c" : "d");

    return canvas;
  };
})();
return ultrasound_8bit;
},
function(){
const eyechart_8bit = (() => {
  // 視力検査表 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161826", d: "#202430",
    W: "#ffffff", L: "#eef2f8", A: "#c6d0e0", D: "#94a2b8",
    s: "#7a869c"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Crisp white vertical eye-chart panel (14x18) with cool-gray beveled edge
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        let c = "L";
        if (y === 2 || x === 4) c = "W";
        else if (x === 17) c = "D";
        else if (y === 19) c = "A";
        px(x, y, c);
      }
    }
    px(6, 3, "s"); px(15, 3, "s");

    // Top row: crisp black Landolt C (opening right)
    const bigC = [
      ".kkkk.",
      "kk..kk",
      "kk....",
      ".kkkk."
    ];
    for (let j = 0; j < bigC.length; j++) {
      for (let i = 0; i < bigC[j].length; i++) px(8 + i, 4 + j, bigC[j][i]);
    }

    // Center black Landolt C rotates cleanly -> pauses facing left -> rotates back
    let dir = 0; // 0: right, 1: down, 2: left, 3: up
    if (t >= 6 && t < 11) dir = 1;
    else if (t >= 11 && t < 28) dir = 2;
    else if (t >= 28 && t < 33) dir = 3;

    const ring = [
      ".kkk.",
      "k...k",
      "k...k",
      "k...k",
      ".kkk."
    ];
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        if (ring[j][i] !== "k") continue;
        if (dir === 0 && i === 4 && j === 2) continue;
        if (dir === 1 && j === 4 && i === 2) continue;
        if (dir === 2 && i === 0 && j === 2) continue;
        if (dir === 3 && j === 0 && i === 2) continue;
        px(8 + i, 9 + j, "k");
      }
    }

    // Bottom row: 3 tiny clearly separated 3x3 Landolt C rings
    const sm = [
      [5, 15, 0], [9, 15, 2], [13, 15, 1]
    ];
    for (const [sx, sy, gap] of sm) {
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if (dx === 1 && dy === 1) continue;
          if (gap === 0 && dx === 2 && dy === 1) continue;
          if (gap === 1 && dx === 1 && dy === 2) continue;
          if (gap === 2 && dx === 0 && dy === 1) continue;
          px(sx + dx, sy + dy, "k");
        }
      }
    }

    return canvas;
  };
})();
return eyechart_8bit;
},
function(){
const surgicaltray_8bit = (() => {
  // 膿盆と鉗子 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", H: "#dee8f6", s: "#b0bed4", m: "#7a88a0", d: "#525e76",
    c: "#cee0f2"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const open = (1 - Math.cos(u * Math.PI * 2)) * 0.5 > 0.5 ? 1 : 0;
    const sheenX = 3 + Math.round(((u * 16) % 16));

    // Silver kidney-shaped emesis tray (clear curved rim & bean indent)
    for (let y = 7; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - 10.5) / 8.5;
        const curveY = 12 - nx * nx * 2.5;
        const ny = (y - curveY) / 4.2;
        const wMod = 1.0 - nx * nx * 0.28;
        const d = Math.hypot(nx * 0.96, ny / wMod);
        if (d > 1.0) continue;
        if (d >= 0.78) {
          let c = y < curveY ? "H" : (y > 14 ? "d" : "m");
          if (y < curveY && Math.abs(x - sheenX) <= 1) c = "W";
          px(x, y, c);
        } else {
          let c = y < curveY - 0.3 ? "H" : "s";
          if (y > curveY + 1.1) c = "m";
          if (y > curveY + 2.0) c = "d";
          px(x, y, c);
        }
      }
    }

    // Crisp slender diagonal silver forceps resting cleanly across basin
    for (let i = 0; i <= 9; i++) {
      const fx = 5 + i;
      const fy = 15 - i;
      const shine = Math.abs(fx - sheenX) <= 1;
      px(fx, fy, shine ? "W" : (i < 4 ? "c" : "H"));
      if (i > 1 && i < 8) px(fx, fy + 1, "d");
    }

    // Two distinct handle finger loops at bottom-left
    px(3, 15, "H"); px(4, 14, "H"); px(3, 16, "s"); px(4, 16, "m");
    px(5, 16, "H"); px(6, 17, "d"); px(7, 16, "s");

    // Gently opening/closing slender forceps tip at top-right
    px(15, 5 - open, "W"); px(16, 4 - open, "H");
    px(15, 6 + open, "s"); px(16, 5 + open, "m");

    return canvas;
  };
})();
return surgicaltray_8bit;
},
function(){
const scalpel_8bit = (() => {
  // 手術用メス 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", H: "#e2eaf6", s: "#b0bed4", m: "#7a88a0", d: "#4c5870",
    c: "#c2e0f8"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // Slight gentle tilt angle + razor glint sweeping from tip down to handle
    const tilt = Math.sin(u * Math.PI * 2) * 0.06;
    const ang = -0.78 + tilt;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const glintPos = 10 - ((u * 24) % 24);
    const cx = 10.5, cy = 10.5;

    for (let s = -9.5; s <= 9.5; s += 0.5) {
      let wLo = -0.8, wHi = 0.8;
      const isBlade = s > 2.2;
      if (isBlade) {
        const k = (s - 2.2) / 7.3;
        wLo = -0.7 - Math.sin(k * Math.PI) * 1.1;
        wHi = 0.6 - k * 0.9;
      } else if (s < -7.5) {
        const k = (-7.5 - s) / 2;
        wLo = -0.8 + k * 0.3;
        wHi = 0.8 - k * 0.3;
      } else if (s < 1.2) {
        wLo = -1.0; wHi = 1.0;
      }

      for (let w = wLo; w <= wHi; w += 0.5) {
        const gx = cx + s * ca - w * sa;
        const gy = cy + s * sa + w * ca;
        let c = "s";
        if (Math.abs(s - glintPos) < 1.2) {
          c = "W";
        } else if (isBlade) {
          c = w < -0.5 ? "c" : (w < 0.1 ? "H" : "m");
        } else {
          // Subtle grip grooves along metallic handle
          if (s > -6.5 && s < -1.5 && Math.round(s * 2) % 2 === 0 && w > -0.3) c = "d";
          else if (w < -0.35) c = "H";
          else if (w > 0.55) c = "m";
        }
        px(gx, gy, c);
      }
    }

    return canvas;
  };
})();
return scalpel_8bit;
},
function(){
const hearingaid_8bit = (() => {
  // 補聴器 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", H: "#fae8d2", m: "#e0c2a2", s: "#b89676", d: "#8e7056",
    g: "#ceecfc", G: "#98ceea",
    b: "#58c4f8", B: "#b0eaff"
  };

  // Pale-beige comma-shaped behind-the-ear hearing aid
  const body = [
    "...HHH...",
    "..Hmmmms.",
    ".Hmmmmms.",
    ".Hmmmmdd.",
    ".Hmmmsd..",
    ".Hmmsd...",
    "..Hmsd...",
    "..Hmsd...",
    "...msd...",
    "...mmd...",
    "....dd..."
  ];

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // Clear curved sound tube arching right down to round dome ear tip
    const tube = [
      [10,4],[11,3],[12,3],[13,4],[14,5],[15,6],[15,7],[16,8],
      [16,9],[16,10],[16,11],[15,12],[15,13],[14,14]
    ];
    for (let i = 0; i < tube.length; i++) {
      const [tx, ty] = tube[i];
      px(tx, ty, i % 3 === 0 ? "W" : "g");
      px(tx + 1, ty, "G");
    }
    // Translucent rounded ear dome tip
    px(13, 14, "W"); px(14, 14, "g"); px(15, 14, "G");
    px(12, 15, "g"); px(13, 15, "g"); px(14, 15, "G"); px(15, 15, "G");
    px(13, 16, "G"); px(14, 16, "G");

    // Pale-beige hearing aid main body
    const sheenY = 6 + Math.round(((u * 9) % 9));
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const y = 5 + j;
        if (Math.abs(y - sheenY) <= 0 && c === "H") c = "W";
        px(5 + i, y, c);
      }
    }

    // Two soft sky-blue curved sound wave arcs rippling outward on left
    for (let w = 0; w < 2; w++) {
      const p = (u + w * 0.5) % 1;
      if (p > 0.88) continue;
      const dist = Math.round(p * 3);
      const wx = 4 - dist;
      const c = p < 0.45 ? "b" : "B";
      if (wx >= 1) {
        px(wx, 9, c);
        px(wx, 10, c);
        px(wx + 1, 8, "B");
        px(wx + 1, 11, "B");
      }
    }

    return canvas;
  };
})();
return hearingaid_8bit;
},
function(){
const surgicallamp_8bit = (() => {
  // 手術用無影灯 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf2fc", A: "#c2d0e2", D: "#92a2ba", s: "#7a869c",
    c: "#cee8ff", v: "#eef8ff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;

    // Soft pure-white downward illumination cone fanning gently below lamp
    if (glow > 0.15) {
      const beamH = Math.round(2 + glow * 4);
      for (let dy = 0; dy < beamH; dy++) {
        const y = 14 + dy;
        if (y > 19) break;
        const spread = 4 + dy;
        for (let x = 10 - spread; x <= 11 + spread; x++) {
          if (x < 2 || x > 19) continue;
          px(x, y, dy < 2 && glow > 0.55 ? "W" : "v");
        }
      }
    }

    // Articulated white suspension ceiling arm from top
    for (let y = 2; y <= 5; y++) {
      px(10, y, "L"); px(11, y, "D");
    }
    px(9, 4, "s"); px(12, 4, "s");

    // Wide circular flower-head surgical lamp housing (cool shadow around bright lenses)
    const cx = 10.5, cy = 10;
    for (let y = 5; y <= 14; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = (x - cx) / 6.2;
        const dy = (y - cy) / 4.4;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        let c = "A";
        if (d >= 0.85) c = dy < 0 ? "L" : "D";
        else if (dy < -0.25 && dx < 0.25) c = "L";
        else if (dy > 0.35 || dx > 0.55) c = "D";
        px(x, y, c);
      }
    }

    // Six round glowing lenses arranged in a flower ring
    const lensCol = glow > 0.45 ? "W" : "c";
    const lenses = [
      [10, 7], [7, 8], [13, 8],
      [7, 11], [13, 11], [10, 12]
    ];
    for (const [lx, ly] of lenses) {
      px(lx, ly, lensCol);
      px(lx + 1, ly, glow > 0.65 ? "W" : "c");
    }
    // Central sterile handle knob
    px(10, 9, "s"); px(11, 9, "D"); px(10, 10, "A");

    return canvas;
  };
})();
return surgicallamp_8bit;
},
function(){
const hospitalbed_8bit = (() => {
  // 医療用電動ベッド 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f8", A: "#c2cee0", D: "#909eb6", k: "#2a3042",
    b: "#60b6e8", B: "#9edeff", d: "#3682b8"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // Motorized backrest on right smoothly lifts up and lowers flat
    const raise = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const ang = raise * 0.72;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // 4 small dark caster wheels & under-bed motor frame
    for (const wx of [4, 18]) {
      px(wx, 18, "k"); px(wx + 1, 18, "k");
      px(wx, 17, "D"); px(wx + 1, 17, "D");
    }
    for (let x = 4; x <= 19; x++) px(x, 16, "D");
    px(10, 17, "k"); px(11, 17, "k"); px(12, 17, "k"); // motor actuator

    // White headboard/footboard posts
    for (let y = 10; y <= 16; y++) {
      px(3, y, "L"); px(20, y, "A");
    }
    px(3, 10, "W"); px(20, 10, "L");

    // Flat left foot-side sky-blue mattress & sheet
    for (let x = 4; x <= 12; x++) {
      px(x, 13, "B");
      px(x, 14, "b");
      px(x, 15, x < 10 ? "L" : "A");
    }

    // Hinged right backrest raising smoothly from hinge (12, 13)
    for (let s = 0; s <= 7; s += 0.5) {
      const bx = 12 + s * ca;
      const by = 13 - s * sa;
      px(bx, by, "B");
      px(bx, by + 1, "b");
      px(bx, by + 2, "A");
      // White pillow tucked at upper end
      if (s >= 4.5 && s <= 6.8) {
        px(bx - sa * 1.1, by - ca * 1.1, "W");
      }
    }

    // White side safety guard rail along middle
    for (let x = 6; x <= 12; x++) px(x, 11, "W");
    px(6, 12, "L"); px(9, 12, "L"); px(12, 12, "L");

    return canvas;
  };
})();
return hospitalbed_8bit;
},
function(){
const pillorganizer_8bit = (() => {
  // 週間お薬ケース 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#e2ecf6", A: "#bacadc", D: "#8ea0b8",
    c1: "#3e94e8", c2: "#34c6d4", c3: "#48cc6c", c4: "#f8ce3a",
    c5: "#fa8634", c6: "#f468a4", c7: "#9468e0", hi: "#9cd6ff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // Leftmost blue lid pops open, reveals 2 white pills, holds, snaps shut
    let lidOpen = 0;
    if (t < 8) lidOpen = t / 7;
    else if (t < 28) lidOpen = 1;
    else if (t < 36) lidOpen = 1 - (t - 28) / 7;

    // Clear translucent white 7-compartment organizer base (x=2..22, 3px per day slot -> 21px!)
    // Actually 7 slots * 3px = 21px (2..22) -> 21/24 = 87.5%! Zero edge touch!
    for (let y = 12; y <= 17; y++) {
      for (let x = 2; x <= 22; x++) {
        const isDiv = ((x - 2) % 3 === 0) || x === 22;
        if (isDiv) px(x, y, y >= 16 ? "D" : "D");
        else px(x, y, y === 17 ? "A" : "L");
      }
    }
    // Crisp bottom shadow rim along translucent base
    for (let x = 3; x <= 21; x++) px(x, 18, "A");

    // 7 rainbow day lids (slots 0..6, each 3px wide: x = 2 + d*3 .. 4 + d*3)
    const days = ["c1", "c2", "c3", "c4", "c5", "c6", "c7"];
    for (let d = 0; d < 7; d++) {
      const x0 = 2 + d * 3;
      if (d === 0 && lidOpen > 0.15) {
        // Open compartment showing 2 tiny white round tablets
        px(x0 + 1, 12, "D"); px(x0 + 2, 12, "D");
        px(x0 + 1, 13, "W"); px(x0 + 2, 13, "W");
        px(x0 + 1, 14, "L"); px(x0 + 2, 14, "W");
        // Popped-up hinged blue lid angled above
        const lift = Math.round(lidOpen * 4);
        for (let y = 11 - lift; y <= 11; y++) {
          px(x0, y, y === 11 - lift ? "hi" : "c1");
          px(x0 + 1, y, y === 11 - lift ? "hi" : "c1");
          px(x0 + 2, y, "c1");
        }
      } else {
        // Closed colorful snap lid
        for (let y = 10; y <= 11; y++) {
          px(x0, y, y === 10 ? days[d] : days[d]);
          px(x0 + 1, y, y === 10 ? "W" : days[d]);
          px(x0 + 2, y, days[d]);
        }
        // Subtle color strip visible on top rim
        px(x0 + 1, 10, days[d]);
        px(x0, 9, "A"); px(x0 + 1, 9, days[d]); px(x0 + 2, 9, "A");
      }
    }

    return canvas;
  };
})();
return pillorganizer_8bit;
},
function(){
const dentalchair_8bit = (() => {
  // 歯科診療チェア 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#e8eef8", A: "#c0cee0", D: "#909eb6", k: "#4c5668",
    d: "#3486bc", b: "#62baee", h: "#a4e0ff", g: "#fff8d2"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function seg(x0, y0, x1, y1, c1, c2) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      px(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, c1);
      if (c2) px(x0 + (x1 - x0) * k + 1, y0 + (y1 - y0) * k, c2);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // Sky-blue backrest reclines backward (left) smoothly then rises upright
    const recline = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const backAng = 0.25 + recline * 0.68;

    // Overhead white dental lamp arm & glowing lamp head (clear cool-slate contrast)
    seg(15, 19, 15, 7, "A", "D");
    seg(15, 7, 19, 4, "A", "D");
    // Lamp head angled down-left
    px(17, 4, "W"); px(18, 4, "A"); px(19, 5, "D");
    px(17, 5, "g"); px(16, 6, "g");

    // Small white side cuspidor bowl mounted beside pedestal
    px(16, 12, "W"); px(17, 12, "L"); px(18, 12, "A");
    px(16, 13, "A"); px(17, 13, "D"); px(18, 13, "k");

    // Sturdy white pedestal base plate on floor
    for (let x = 7; x <= 17; x++) px(x, 20, x < 12 ? "A" : "D");
    for (let x = 8; x <= 16; x++) px(x, 19, "L");
    for (let y = 15; y <= 18; y++) {
      px(10, y, "L"); px(11, y, "A"); px(12, y, "D");
    }

    // Dark hinge joint under seat
    px(9, 14, "k"); px(10, 14, "k");

    // Fixed right-facing sky-blue seat cushion & footrest leg
    for (let x = 9; x <= 14; x++) {
      px(x, 13, "h");
      px(x, 14, "b");
    }
    // Lower leg rest sloping down-right
    seg(14, 14, 17, 17, "b", "d");
    px(17, 17, "d"); px(18, 17, "d");

    // Reclining sky-blue backrest & headrest pivoting left from (9, 13)
    const bx = 9 - Math.sin(backAng) * 7.5;
    const by = 13 - Math.cos(backAng) * 7.5;
    seg(9, 13, bx, by, "b", "d");
    // Cushion highlight along front edge
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const hx = 9 - Math.sin(backAng) * (k * 7.2) + Math.cos(backAng) * 0.9;
      const hy = 13 - Math.cos(backAng) * (k * 7.2) - Math.sin(backAng) * 0.9;
      px(hx, hy, "h");
    }
    // Headrest pad at top end
    px(bx, by - 1, "h"); px(bx + 1, by - 1, "b");

    return canvas;
  };
})();
return dentalchair_8bit;
}
]);
