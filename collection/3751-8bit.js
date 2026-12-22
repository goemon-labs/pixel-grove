window.pixelBatch("3751-8bit",[
function(){
const tumbledryer_8bit = (() => {
  // 衣類乾燥機 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f9", A: "#c6d2e4", D: "#9cabc4",
    M: "#78869e", s: "#b0bcd0", h: "#dce6f4",
    k: "#283044", d: "#3c4a66",
    b: "#52b8f4", c: "#92deff", e: "#2c82c6",
    y: "#f8ca3e", Y: "#ffec84", o: "#ce921e",
    g: "#d0ecff", G: "#40da80", r: "#ffa838"
  };

  // White front/3-4 square body with silver dial panel (17x18 on 22x22)
  const body = [
    ".WWWWWWWWWWWWLLAA",
    "WLLLLLLLLLLLLLLAD",
    "WLssMMLLGLLrLLLAD",
    "WLsMssLLLLLLLLLAD",
    "WMMMMMMMMMMMMMAAD",
    "WLLLLLLLLLLLLLAAD",
    "WLLsssssssssLLAAD",
    "WLLsdddddddssLAAD",
    "WLsdkkkkkkkdsLAAD",
    "WLskkkkkkkkkdLAAD",
    "WLskkkkkkkkkdLAAD",
    "WLskkkkkkkkkdLAAD",
    "WLskkkkkkkkkdLAAD",
    "WLsdkkkkkkkdsLAAD",
    "WLLsdddddddssLAAD",
    "WLLsssssssssLLAAD",
    "WAAAAAAAAAAAAADDD",
    "..kk.........kk.."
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
    const ang = (t / N) * Math.PI * 2;
    const ox = 2, oy = 2;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }

    // Blinking amber indicator dot
    px(ox + 11, oy + 2, (t % 12 < 8) ? "r" : "d");

    // Rotating sky-blue and yellow cloth blobs inside drum opening (center ~ ox+8, oy+11)
    const cx = ox + 8, cy = oy + 11;
    const bx = cx + Math.cos(ang) * 2.1;
    const by = cy + Math.sin(ang) * 2.0;
    const yx = cx + Math.cos(ang + Math.PI) * 2.1;
    const yy = cy + Math.sin(ang + Math.PI) * 2.0;

    const inside = (x, y) => {
      const dx = x - cx, dy = y - cy;
      return dx * dx + dy * dy <= 11.5;
    };

    const drawBlob = (mx, my, mid, hi, sh) => {
      const rx = Math.round(mx), ry = Math.round(my);
      const pts = [[0,0,mid],[-1,0,hi],[0,-1,hi],[1,0,mid],[0,1,sh],[1,1,sh],[-1,1,mid]];
      for (const [dx, dy, c] of pts) {
        if (inside(rx + dx, ry + dy)) px(rx + dx, ry + dy, c);
      }
    };

    drawBlob(bx, by, "b", "c", "e");
    drawBlob(yx, yy, "y", "Y", "o");

    // Subtle glass sheen arc
    if (inside(cx - 2, cy - 2)) px(cx - 2, cy - 2, "g");
    if (inside(cx - 1, cy - 3)) px(cx - 1, cy - 3, "W");

    return canvas;
  };
})();
return tumbledryer_8bit;
},
function(){
const shoedryer_8bit = (() => {
  // 靴乾燥機 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#e8eff9", A: "#c2cfe2", D: "#96a6c0",
    d: "#2a72b0", b: "#4ca8e4", c: "#8ad6ff", h: "#c6eeff", n: "#1c3456",
    o: "#ff863e", O: "#ffba70", p: "#ffe4b2",
    r: "#e63038", R: "#ff9894", k: "#781a22", v: "#62708a"
  };

  // V-shaped blue corrugated nozzles rising from compact white base
  const base = [
    ".WWWWWWWWWWL.",
    "WLLLLLLLLLLAD",
    "WLLvLLrLLvLAD",
    "WLLLLvLvLLLAD",
    "WLLvvLLvvLLAD",
    "WAAAAAAAAAADD",
    ".DD......DD.."
  ];

  const nozzleL = [
    ".nn.",
    "cnhb",
    "bbdb",
    ".hbd",
    "..cb",
    "..bd",
    "...c",
    "...b"
  ];

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function paintNozzle(side) {
    const ox = 4;
    for (let j = 0; j < nozzleL.length; j++) {
      const row = nozzleL[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const x = side < 0 ? ox + i : S - 1 - (ox + i);
        px(x, 6 + j, c);
      }
    }
    // Thick ribbed collar connecting nozzle to base
    const colX = side < 0 ? 7 : 12;
    px(colX, 13, "h"); px(colX + 1, 13, "b"); px(colX + 2, 13, "d");
    px(colX, 12, "c"); px(colX + 1, 12, "d");
  }

  function drawWave(cx, phase) {
    // Rising alternating soft orange warm air wisps (y from 5 down to 1)
    for (let k = 0; k < 2; k++) {
      const p = (phase + k * 0.5) % 1;
      if (p > 0.92) continue;
      const y = Math.round(5 - p * 4);
      const sway = Math.round(Math.sin(p * Math.PI * 2) * 0.8);
      const c = p < 0.35 ? "o" : (p < 0.7 ? "O" : "p");
      px(cx + sway, y, c);
      if (p < 0.65) px(cx + sway + (k === 0 ? 1 : -1), y, p < 0.35 ? "O" : "p");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    paintNozzle(-1);
    paintNozzle(1);

    drawWave(5, u);
    drawWave(15, (u + 0.5) % 1);

    // Compact white main body
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) px(4 + i, 13 + j, row[i]);
    }

    // Blinking red operation LED
    const on = (t % 18) < 13;
    px(10, 15, on ? "r" : "k");
    if (on) px(10, 14, "R");

    return canvas;
  };
})();
return shoedryer_8bit;
},
function(){
const futondryer_8bit = (() => {
  // 布団乾燥機 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#e8eef8", A: "#c2cee0", D: "#98a6bc",
    h: "#e8ca9e", m: "#d2ae7e", g: "#b08a5c", w: "#88663e",
    v: "#525a6e", k: "#2c3242", s: "#80889a",
    o: "#ffa252", O: "#ffca88", p: "#ffecc6", r: "#f46a3e"
  };

  // Compact white & pale-wood boxy dryer on left
  const box = [
    ".WWWWWWWL.",
    "WLLLLLLLAD",
    "WLhhhhmLAD",
    "WLhgmgmLAD",
    "WLhmgmgLAD",
    "WLgmhgmLAD",
    "WLmhmrmLAD",
    "WLggggwLAD",
    "WAAAAAAADD",
    ".kk....kk."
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
    const lift = Math.round(Math.sin(u * Math.PI * 2));

    // Boxy unit
    for (let j = 0; j < box.length; j++) {
      const row = box[j];
      for (let i = 0; i < row.length; i++) px(2 + i, 8 + j, row[i]);
    }
    // Blinking warm orange power dot
    px(7, 14, (t % 18 < 12) ? "r" : "w");

    // Corrugated thick white hose extending right and lifting slightly
    const segs = [
      [11, 12], [12, 11], [13, 10], [14, 9], [15, 8], [16, 7]
    ];
    for (let i = 0; i < segs.length; i++) {
      const [sx, baseY] = segs[i];
      const dy = i >= 3 ? lift : (i >= 2 ? Math.round(lift * 0.5) : 0);
      const y = baseY + dy;
      const rib = (i % 2 === 0);
      px(sx, y - 1, rib ? "W" : "L");
      px(sx, y, rib ? "L" : "s");
      px(sx, y + 1, rib ? "A" : "D");
    }

    // Nozzle flared tip
    const tipX = 16, tipY = 7 + lift;
    px(tipX + 1, tipY - 2, "L");
    px(tipX + 1, tipY - 1, "W");
    px(tipX + 1, tipY, "v");
    px(tipX + 1, tipY + 1, "D");

    // Soft warm pale-orange wind particles puffing rightward-upward
    for (let k = 0; k < 3; k++) {
      const p = (u * 2 + k * 0.34) % 1;
      const wx = Math.round(tipX + 2 + p * 2.5);
      const wy = Math.round(tipY - p * 2 + (k === 1 ? 1 : 0));
      if (wx >= 1 && wx <= S - 2 && wy >= 1 && wy <= S - 2) {
        const c = p < 0.35 ? "o" : (p < 0.7 ? "O" : "p");
        px(wx, wy, c);
      }
    }

    return canvas;
  };
})();
return futondryer_8bit;
},
function(){
const automatedfeeder_8bit = (() => {
  // 自動給餌器 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f8", A: "#c2cee0", D: "#98a6bc",
    t: "#cee8f8", T: "#9ecae4",
    k: "#7a4822", m: "#a8662e", h: "#d6944c",
    s: "#b0bed2", S: "#768298", H: "#e0eaf6",
    c: "#2a3042", G: "#42d08c", B: "#52aee0"
  };

  // Tank lid & clear food tank on top
  const tankTop = [
    ".WWWWWWWT.",
    "WtttttttTT",
    "WtttttttTT",
    "WtttttttTT",
    "WtttttttTT",
    "WtttttttTT"
  ];

  // Rounded vertical white body + dispenser chute
  const body = [
    ".WWWWWWWA.",
    "WLLLLLLLAD",
    "WLLGLLBLAD",
    "WLLccccLAD",
    "WLLccccLAD",
    ".LLccccAD.",
    "..AAAAAA.."
  ];

  // Silver bowl at bottom
  const bowl = [
    ".HHHHHHHHSS.",
    "HssssssssSSD",
    ".SSSSSSSSDD."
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

    // Clear tank
    for (let j = 0; j < tankTop.length; j++) {
      for (let i = 0; i < tankTop[j].length; i++) px(6 + i, 2 + j, tankTop[j][i]);
    }

    // Shifting brown kibble mound inside tank
    const shift = Math.round(Math.sin(u * Math.PI * 2));
    for (let y = 4; y <= 7; y++) {
      for (let x = 7; x <= 14; x++) {
        if (y === 4 && (x === 7 || x === 14)) continue;
        const hash = (x + shift + y * 3) % 4;
        px(x, y, hash === 0 ? "h" : (hash === 3 ? "k" : "m"));
      }
    }
    // Tank white gloss streak
    px(7, 3, "W"); px(7, 4, "W");

    // Main white body
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) px(6 + i, 8 + j, body[j][i]);
    }

    // Silver round bowl underneath
    for (let j = 0; j < bowl.length; j++) {
      for (let i = 0; i < bowl[j].length; i++) px(5 + i, 17 + j, bowl[j][i]);
    }
    // Existing kibble pile sitting in bowl
    px(9, 16, "m"); px(10, 16, "h"); px(11, 16, "m");
    px(8, 17, "k"); px(9, 17, "m"); px(10, 17, "h"); px(11, 17, "m"); px(12, 17, "k");

    // Three falling kibble pellets looping smoothly from chute to bowl
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      if (p < 0.72) {
        const py = Math.round(12 + (p / 0.72) * 4.5);
        const pxPos = 9 + i;
        px(pxPos, py, i === 1 ? "h" : "m");
      }
    }

    return canvas;
  };
})();
return automatedfeeder_8bit;
},
function(){
const smartlock_8bit = (() => {
  // スマートロック 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#141822", k: "#202432", m: "#303648", h: "#48526a", c: "#6c7894",
    S: "#768298", s: "#b0bed4", H: "#e0eaf8", W: "#ffffff",
    b: "#1860ba", B: "#34aeff", g: "#8ae0ff"
  };

  // Vertical matte-black rounded smart lock body (13x18)
  const body = [
    "..ccccccccc..",
    ".chhhhhhhhmh.",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "chmmmmmmmmmkd",
    "ckkkkkkkkkkkd",
    ".dkkkkkkkkkd.",
    "..ddddddddd.."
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

    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) px(4 + i, 2 + j, body[j][i]);
    }

    // Center of knob
    const cx = 10, cy = 11;

    // Blue light ring chases around before turning, stays softly lit during lock
    const ringPts = [
      [0,-4],[2,-4],[4,-2],[4,0],[4,2],[2,4],[0,4],[-2,4],[-4,2],[-4,0],[-4,-2],[-2,-4]
    ];
    for (let i = 0; i < ringPts.length; i++) {
      const [dx, dy] = ringPts[i];
      if (t < 20) {
        const head = Math.floor((t / 20) * ringPts.length);
        const dist = (head - i + ringPts.length) % ringPts.length;
        const c = dist === 0 ? "W" : (dist <= 2 ? "g" : (dist <= 5 ? "B" : "b"));
        px(cx + dx, cy + dy, c);
      } else if (t < 38) {
        px(cx + dx, cy + dy, (i % 2 === 0) ? "B" : "b");
      } else {
        px(cx + dx, cy + dy, "b");
      }
    }

    // Silver bezel circle around thumb-turn
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 10) continue;
        if (d2 >= 6) {
          px(cx + dx, cy + dy, dy < 0 ? "H" : (dx > 1 ? "S" : "s"));
        } else {
          px(cx + dx, cy + dy, "d");
        }
      }
    }

    // Thumb-turn knob rotates 90 deg after ring glow, then returns vertical
    let horiz = false;
    if (t >= 20 && t < 36) horiz = true;
    const isTurnMid = (t === 19 || t === 36);

    if (isTurnMid) {
      // Diagonal transitional state
      px(cx - 2, cy - 2, "H"); px(cx - 1, cy - 1, "s");
      px(cx, cy, "W");
      px(cx + 1, cy + 1, "s"); px(cx + 2, cy + 2, "S");
    } else if (horiz) {
      for (let dx = -3; dx <= 3; dx++) {
        px(cx + dx, cy - 1, dx <= 0 ? "H" : "s");
        px(cx + dx, cy, dx === 0 ? "W" : "s");
        px(cx + dx, cy + 1, "S");
      }
    } else {
      for (let dy = -3; dy <= 3; dy++) {
        px(cx - 1, cy + dy, dy <= 0 ? "H" : "s");
        px(cx, cy + dy, dy === 0 ? "W" : "s");
        px(cx + 1, cy + dy, "S");
      }
    }

    // Top tiny status indicator LED
    px(cx, 5, t >= 20 && t < 36 ? "g" : "B");

    return canvas;
  };
})();
return smartlock_8bit;
},
function(){
const dehumidifier_8bit = (() => {
  // 除湿機 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f9", A: "#c2cfe2", D: "#94a2ba",
    v: "#2a3042", h: "#4c566c",
    w: "#3498da", b: "#66c6f8", c: "#b0e8ff", g: "#d6f0ff",
    G: "#48e0b2"
  };

  // Slim tall white dehumidifier body with dark vent slot & lower tank
  const body = [
    ".WWWWWWWWWWAA",
    "WLLLLLLLLLLAD",
    "WLLvvGvvLLLAD",
    "WLLLLLLLLLLAD",
    "WLLhhhhhLLLAD",
    "WLLLLLLLLLLAD",
    "WLLLLLLLLLLAD",
    "WLLLLLLLLLLAD",
    "WLLgggggLLLAD",
    "WLgggggggLLAD",
    "WLgggggggLLAD",
    "WLgggggggLLAD",
    "WLgggggggLLAD",
    "WLgggggggLLAD",
    "WAAAAAAAAAAAD",
    ".vv.......vv."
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
    const open = (1 - Math.cos(u * Math.PI * 2)) * 0.5;

    // Animated top movable louver flap opening and closing
    const lift = Math.round(open * 2);
    for (let x = 6; x <= 14; x++) {
      px(x, 4 - lift, "W");
      if (lift > 0) {
        px(x, 4 - lift + 1, "v");
        if (lift > 1) px(x, 4, "h");
      }
    }

    // Main slim white body
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) px(4 + i, 4 + j, body[j][i]);
    }
    // Blinking gentle cyan-green LED
    px(9, 6, Math.sin(u * Math.PI * 2) > -0.2 ? "G" : "h");

    // Rippling blue water inside clear lower tank (x=6..12, y=13..17)
    const sheenX = 6 + Math.round(((u * 2) % 1) * 6);
    for (let x = 6; x <= 12; x++) {
      const wave = Math.round(Math.sin(u * Math.PI * 2 + x * 0.8) * 0.6);
      const surfY = 14 + wave;
      for (let y = surfY; y <= 17; y++) {
        let c = y === surfY ? "c" : (y === 17 ? "w" : "b");
        if (y === surfY && x === sheenX) c = "W";
        if (y === surfY + 1 && x === sheenX) c = "c";
        px(x, y, c);
      }
    }

    // Glass gloss on left of tank
    px(6, 12, "W"); px(6, 13, "W");

    return canvas;
  };
})();
return dehumidifier_8bit;
},
function(){
const circulator_8bit = (() => {
  // サーキュレーター 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161a26", d: "#202432", m: "#343a4c", h: "#525c76", r: "#7a86a2",
    S: "#5c667e", s: "#98a6c0", H: "#cedaee",
    c: "#3ec4f8", W: "#ffffff"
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

    // Slow head oscillation left -> right -> left
    const yaw = Math.sin(u * Math.PI * 2);
    const hx = 10.5 + yaw * 1.4;
    const hy = 9;
    const spin = u * Math.PI * 2 * 4;

    // Round dark pedestal base
    for (let y = 16; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        const dx = (x - 10.5) / 5.6, dy = (y - 17.5) / 2.0;
        if (dx * dx + dy * dy <= 1.0) {
          px(x, y, y === 16 ? "h" : (y === 19 ? "k" : "m"));
        }
      }
    }
    // Tiny cyan power dot on base
    px(10, 17, "c"); px(11, 17, "W");

    // U-shaped yoke arm cradling the circular head
    for (let y = 10; y <= 16; y++) {
      px(4, y, "m"); px(5, y, "h");
      px(16, y, "d"); px(17, y, "m");
    }
    px(5, 15, "m"); px(16, 15, "d");

    // Circular black cage guard (oscillating)
    const rxScale = 1 - Math.abs(yaw) * 0.14;
    for (let y = 2; y <= 16; y++) {
      for (let x = 3; x <= 18; x++) {
        const dx = (x - hx) / (6.3 * rxScale);
        const dy = (y - hy) / 6.3;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        if (d2 >= 0.68) {
          px(x, y, dy < -0.35 ? "r" : (dy > 0.45 ? "d" : "m"));
        } else {
          px(x, y, "k");
        }
      }
    }

    // 3 spinning angled silver blades inside cage
    for (let b = 0; b < 3; b++) {
      const a = spin + (b * Math.PI * 2) / 3;
      for (let r = 1; r <= 4.3; r += 0.8) {
        const bx = hx + Math.cos(a) * r * rxScale;
        const by = hy + Math.sin(a) * r * 0.92;
        const c = r > 3 ? "H" : (b === 0 ? "s" : "S");
        px(bx, by, c);
        px(bx + Math.sin(a) * 0.6, by - Math.cos(a) * 0.6, b === 0 ? "s" : "S");
      }
    }

    // Center hub cap
    px(hx, hy, "h");
    px(hx - 1, hy, "m");
    px(hx, hy - 1, "r");

    // Subtle crisp grille crossbars
    for (let i = -4; i <= 4; i += 2) {
      const gx = hx + i * rxScale;
      if (Math.abs(i) === 2) {
        px(gx, hy - 4, "m");
        px(gx, hy + 4, "d");
      }
    }

    return canvas;
  };
})();
return circulator_8bit;
},
function(){
const oilheater_8bit = (() => {
  // オイルヒーター 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eaf0f8", A: "#c4d0e0", D: "#98a6bc", M: "#768298",
    k: "#222634", b: "#424a60",
    r: "#ec3038", R: "#ffa29c", o: "#921e26",
    h: "#ffae5c", H: "#ffd498", p: "#ffeeca"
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

    // Gentle rising pale-orange heat shimmer above the fins
    for (let i = 0; i < 4; i++) {
      const p = (u + i * 0.25) % 1;
      const hx = 7 + i * 4 + Math.round(Math.sin(p * Math.PI * 2 + i) * 0.8);
      const hy = Math.round(6 - p * 4);
      const c = p < 0.35 ? "h" : (p < 0.7 ? "H" : "p");
      if (hy >= 2 && hy <= 6) {
        px(hx, hy, c);
        if (hy + 1 <= 6 && p < 0.7) px(hx - (i % 2 ? 1 : -1), hy + 1, "p");
      }
    }

    // Two small dark casters underneath
    for (const cx of [5, 18]) {
      px(cx, 19, "b"); px(cx + 1, 19, "b");
      px(cx, 20, "k"); px(cx + 1, 20, "k");
    }

    // Inner connecting bars between fins
    for (let x = 5; x <= 20; x++) {
      px(x, 9, "M");
      px(x, 17, "M");
    }

    // Left front control panel housing
    for (let y = 7; y <= 18; y++) {
      px(2, y, y === 7 ? "W" : (y === 18 ? "D" : "L"));
      px(3, y, y === 7 ? "W" : (y === 18 ? "D" : "A"));
      px(4, y, "D");
    }
    // Control dial & blinking red indicator lamp
    px(3, 10, "M"); px(3, 11, "b");
    const lampOn = (t % 18) < 13;
    px(3, 14, lampOn ? "r" : "o");
    if (lampOn) px(2, 14, "R");

    // Eight vertical fluted white fins (x = 5..20, pitch 2)
    for (let f = 0; f < 8; f++) {
      const x = 5 + f * 2;
      for (let y = 7; y <= 18; y++) {
        let c = "L";
        if (y === 7) c = "W";
        else if (y === 18) c = "A";
        else if (f === 0) c = "W";
        px(x, y, c);
        // Subtle groove shade between fins
        px(x + 1, y, y === 7 ? "A" : (y === 18 ? "M" : "D"));
      }
    }

    return canvas;
  };
})();
return oilheater_8bit;
},
function(){
const towerfan_8bit = (() => {
  // タワーファン 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202434", m: "#363e52", h: "#58627c",
    S: "#7a869e", s: "#b0bed4", H: "#e0eaf8", W: "#ffffff",
    b: "#78d6ff", p: "#c2f0ff", c: "#38c0f8"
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
    const osc = Math.sin(u * Math.PI * 2);
    const cx = 9 + Math.round(osc * 0.6);
    const slitX = cx + Math.round(osc * 1.1);

    // Circular black pedestal base
    for (let x = 5; x <= 13; x++) px(x, 18, "h");
    for (let x = 4; x <= 14; x++) px(x, 19, "m");
    for (let x = 5; x <= 13; x++) px(x, 20, "d");

    // Slender tall silver-and-black cylindrical tower body
    for (let y = 2; y <= 17; y++) {
      const cap = y === 2;
      const topCtrl = y >= 3 && y <= 4;
      for (let dx = -2; dx <= 2; dx++) {
        const x = cx + dx;
        if (cap) {
          px(x, y, dx < 0 ? "W" : (dx === 2 ? "S" : "H"));
        } else if (topCtrl) {
          px(x, y, dx === 0 && y === 3 ? "c" : (dx < 0 ? "h" : "d"));
        } else {
          let c = dx === -2 ? "H" : (dx === -1 ? "W" : (dx === 0 ? "s" : (dx === 1 ? "S" : "d")));
          if (y === 17) c = "m";
          px(x, y, c);
        }
      }
      // Vertical black air outlet slit shifting horizontally during oscillation
      if (y >= 6 && y <= 16) {
        const sx = Math.max(cx - 1, Math.min(cx + 1, slitX));
        px(sx, y, "d");
      }
    }

    // Soft pale sky-blue airflow wisps gliding rightward from the slit
    for (let w = 0; w < 3; w++) {
      const wy = 7 + w * 4;
      const p = (u * 2 + w * 0.33) % 1;
      const ax = Math.round(13 + p * 6);
      const ay = wy + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
      if (ax <= 19) {
        px(ax, ay, p < 0.55 ? "b" : "p");
        if (ax + 1 <= 20) px(ax + 1, ay, "p");
      }
    }

    return canvas;
  };
})();
return towerfan_8bit;
},
function(){
const facialsteamer_8bit = (() => {
  // フェイススチーマー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#faf0f4", A: "#e0ced6", D: "#baa6b2",
    r: "#ffe2d8", R: "#ea988a", d: "#b8625a",
    k: "#423644",
    p: "#ff76b2", P: "#ffcee8", o: "#b03e70",
    m: "#e4f2ff", M: "#c2e0f8"
  };

  // Rounded pearl-white & rose-gold dome steamer facing upper-right
  const body = [
    "...RRRRRd...",
    "..rLLLLLRd..",
    ".WLLLLLLkAd.",
    ".WLLLLLLLkAd",
    "WLLLLLLLLLAD",
    "WLLLLLLLLLAD",
    "WLLLLLPLLLAD",
    "WLLLLLpLLLAD",
    "WAAAAAAAAADD",
    ".rRRRRRRRdd.",
    ".RRRRRRRRdd.",
    "..dddddddd.."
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

    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) px(3 + i, 8 + j, body[j][i]);
    }
    // Gentle pink beauty LED
    const on = (t % 18) < 12;
    px(9, 14, on ? "P" : "p");
    px(9, 15, on ? "p" : "o");

    // Curved delicate white & pale-blue mist puffs drifting upward-right from nozzle
    const nozzleX = 13, nozzleY = 10;
    for (let k = 0; k < 4; k++) {
      const p = (u + k * 0.25) % 1;
      const mx = Math.round(nozzleX + p * 6.5);
      const my = Math.round(nozzleY - p * 7.5 - Math.sin(p * Math.PI) * 1.1);
      const c = p < 0.35 ? "W" : (p < 0.7 ? "m" : "M");
      if (mx >= 1 && mx <= S - 2 && my >= 1 && my <= S - 2) {
        px(mx, my, c);
        if (p > 0.2 && p < 0.85 && mx + 1 <= S - 2) px(mx + 1, my, "M");
        if (p > 0.3 && p < 0.75 && my - 1 >= 1) px(mx, my - 1, p < 0.55 ? "W" : "m");
      }
    }

    return canvas;
  };
})();
return facialsteamer_8bit;
}
]);
