window.pixelBatch("3761-8bit",[
function(){
const facialroller_8bit = (() => {
  // 電動美顔ローラー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", H: "#dee8f6", s: "#b0bed4", m: "#7e8ca6", d: "#54607a",
    k: "#202638", b: "#34405a", g: "#6680a8", c: "#c6dcf8"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(ix, iy, 1, 1);
  }

  function seg(x0, y0, x1, y1, thick) {
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      px(cx, cy, "s");
      if (thick) {
        px(cx - 0.7, cy - 0.7, "H");
        px(cx + 0.7, cy + 0.7, "d");
      } else {
        px(cx - 0.5, cy - 0.5, "H");
      }
    }
  }

  function drawBall(cx, cy, phase) {
    const r = 2.65;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const ang = Math.atan2(dy, dx) + phase;
        const facet = Math.floor((ang + Math.PI) / (Math.PI / 2)) % 4;
        let c = "s";
        if (dx < -0.5 && dy < -0.5) c = "W";
        else if (dx <= 0.5 && dy <= 0.5) c = facet % 2 === 0 ? "H" : "s";
        else if (dx > 1.2 || dy > 1.2) c = "d";
        else c = facet % 2 === 0 ? "s" : "m";
        px(cx + dx, cy + dy, c);
      }
    }
    const gx = cx + Math.round(Math.cos(phase) * 0.9 - 0.6);
    const gy = cy + Math.round(Math.sin(phase) * 0.9 - 0.6);
    px(gx, gy, "W");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;

    // Angled ergonomic silver handle from lower-left to fork center
    seg(4, 18, 11, 11, true);
    px(3, 18, "H"); px(3, 19, "s"); px(4, 19, "d");

    // Y-fork arms extending to the two roller spheres
    seg(11, 11, 9, 6, false);
    seg(11, 11, 15, 9, false);

    // Small black solar panel inset on handle with gliding white sheen
    const panelPts = [[6,16],[7,15],[8,14],[9,13]];
    const sheenIdx = Math.floor(((u * 2) % 1) * 6) - 1;
    for (let i = 0; i < panelPts.length; i++) {
      const [sx, sy] = panelPts[i];
      let c = i % 2 === 0 ? "k" : "b";
      if (i === sheenIdx) c = "W";
      else if (i === sheenIdx + 1) c = "c";
      else if (i === sheenIdx - 1) c = "g";
      px(sx, sy, c);
    }

    // Two clean round rotating multi-faceted silver spheres
    drawBall(9, 5, spin);
    drawBall(16, 9, -spin + 0.8);

    return canvas;
  };
})();
return facialroller_8bit;
},
function(){
const massagegun_8bit = (() => {
  // マッサージガン 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161a26", d: "#202434", m: "#343a4e", h: "#525c76", t: "#7a86a2",
    s: "#c0cce0", g: "#626c80", G: "#8a94a8", H: "#b6c0d2",
    b: "#30aeff", B: "#92e2ff", W: "#ffffff"
  };

  // T-shaped right-facing matte-black massage gun barrel & grip
  const gun = [
    ".thhhhhhht.",
    "thmmmmmmmmt",
    "hmmmmmmmmmd",
    "hdddddddddk",
    ".dkkhhmdkk.",
    "...kmmmd...",
    "...kmBmd...",
    "...kmmmd...",
    "...kmbmd...",
    "...kmkmd...",
    "..kmmkd....",
    "..kmmkd....",
    "..kmmkd....",
    "..kmmkd....",
    "..kddkd...."
  ];

  // Round gray cushion head
  const head = [
    ".HHG.",
    "HHGGg",
    "HGGgg",
    "HGGgg",
    ".ggg."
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

    // Rapid piston back-and-forth vibration
    const stroke = [1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0][t];
    const recoil = stroke === 2 ? -1 : 0;
    const pulse = Math.sin((t / N) * Math.PI * 2) > -0.15;

    for (let j = 0; j < gun.length; j++) {
      const row = gun[j];
      for (let i = 0; i < row.length; i++) px(3 + recoil + i, 4 + j, row[i]);
    }
    // Blue battery indicator pulsing on grip
    px(8 + recoil, 10, pulse ? "B" : "b");
    px(8 + recoil, 12, pulse ? "b" : "d");

    // Silver piston shaft
    const shaftStart = 14 + recoil;
    const headX = 14 + stroke;
    for (let x = shaftStart; x <= headX + 1; x++) {
      px(x, 5, "W");
      px(x, 6, "s");
    }

    // Vibrating gray cushion head
    for (let j = 0; j < head.length; j++) {
      const row = head[j];
      for (let i = 0; i < row.length; i++) px(headX + i, 4 + j, row[i]);
    }

    return canvas;
  };
})();
return massagegun_8bit;
},
function(){
const footmassager_8bit = (() => {
  // フットマッサージャー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#7492ca", h: "#4c68a2", n: "#304676", d: "#1e2c4e",
    G: "#d4dcec", g: "#a4aec2", k: "#747e90",
    r: "#2c3244", p: "#4e5874", P: "#7a86a6",
    b: "#36bcff", B: "#9ce8ff"
  };

  // Plump rounded navy dome with two clearly distinct oval foot openings
  const shell = [
    "....sshhhhhhnn....",
    "..shhhhhhhhhhhnd..",
    ".shhhhhhhhhhhhhnd.",
    ".shnGGgnnnngGGhnd.",
    "shnGrrrgnhngrrrgnd",
    "nhnGrrrgnhngrrrgnd",
    "nhnGrrrgnhngrrrgnd",
    "nhnGrrrgnhngrrrgnd",
    "nhnGrrrgnhngrrrgnd",
    "nhnkgkgknhnkgkgknd",
    "ndddddddbbdddddddn",
    ".nddddddddddddddn.",
    "..dddddddddddddd.."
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

    for (let j = 0; j < shell.length; j++) {
      for (let i = 0; i < shell[j].length; i++) px(2 + i, 5 + j, shell[j][i]);
    }

    // Two alternating pulsing kneading cushions inside left & right openings
    const waveL = Math.sin(u * Math.PI * 2);
    const waveR = Math.sin(u * Math.PI * 2 + Math.PI);

    const drawHole = (x0, w) => {
      const puff = w > 0.25 ? 2 : (w > -0.35 ? 1 : 0);
      const col = puff === 2 ? "P" : "p";
      px(x0 + 1, 10 + (puff === 0 ? 1 : 0), col);
      px(x0, 11 + (puff === 2 ? -1 : 0), col);
      px(x0 + 2, 12 - (puff === 2 ? 1 : 0), puff === 0 ? "r" : col);
      px(x0 + 1, 13, puff === 2 ? "G" : col);
    };

    drawHole(6, waveL);
    drawHole(13, waveR);

    // Central gentle blue power LED
    const ledHi = Math.sin(u * Math.PI * 4) > 0;
    px(10, 15, ledHi ? "B" : "b");
    px(11, 15, "b");

    return canvas;
  };
})();
return footmassager_8bit;
},
function(){
const ledbeautymask_8bit = (() => {
  // LED美顔マスク 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#eef0f8", A: "#cad0e0", D: "#9ca6be",
    c: "#2e263a",
    p: "#ff76b2", P: "#ffc0de", q: "#d64080",
    r: "#ee3844", R: "#ff9292", d: "#a41e2c"
  };

  // Sculpted oval glossy white futuristic LED face mask (13x18)
  const mask = [
    "...WWWWLLA...",
    "..WLLLLLLAA..",
    ".WLLLLLLLLAD.",
    ".WLLLLLLLLAD.",
    "WLLLLLLLLLLAD",
    "WLLcccLLcccAD",
    "WLLcccLLcccAD",
    "WLLLLLWLLLLAD",
    "WLLLLLWLLLLAD",
    "WLLLLLALLLLAD",
    "WLLLLccLLLLAD",
    "WLLLLLLLLLLAD",
    ".WLLccccLLAD.",
    ".WLLLLLLLLAD.",
    "..WLLLLLLAD..",
    "..WALLLLAAD..",
    "...AAAAAAAD..",
    "....DDDDDD..."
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

    // Alternating pink (first half) and red (second half) beauty light swell
    const isRed = u >= 0.5;
    const phase = (u * 2) % 1;
    const intensity = Math.sin(phase * Math.PI);
    const glowDeep = isRed ? "d" : "q";
    const glowMid = isRed ? "r" : "p";
    const glowHi = isRed ? "R" : "P";

    const ox = 4, oy = 2;
    for (let j = 0; j < mask.length; j++) {
      const row = mask[j];
      for (let i = 0; i < row.length; i++) {
        px(ox + i, oy + j, row[i]);
      }
    }

    // Inner-rim LED glow leaking from eye/mouth cutouts and side edge
    const cRim = intensity > 0.65 ? glowHi : (intensity > 0.25 ? glowMid : glowDeep);
    const cEdge = intensity > 0.5 ? glowMid : glowDeep;

    // Eye socket glowing rims
    for (const ex of [3, 8]) {
      px(ox + ex, oy + 5, cRim);
      px(ox + ex + 2, oy + 5, cRim);
      px(ox + ex + 1, oy + 6, cEdge);
    }
    // Mouth LED slit glow
    for (let mx = 4; mx <= 7; mx++) px(ox + mx, oy + 12, cRim);
    // Side rim halo when brightness rises
    if (intensity > 0.18) {
      for (let y = 4; y <= 14; y++) {
        px(ox - 1, oy + y, (y % 2 === 0 && intensity > 0.6) ? glowHi : cEdge);
        px(ox + 13, oy + y, (y % 2 === 1 && intensity > 0.6) ? glowHi : cEdge);
      }
      if (intensity > 0.55) {
        px(ox + 1, oy + 15, cEdge);
        px(ox + 11, oy + 15, cEdge);
        px(ox + 5, oy + 18, cEdge);
        px(ox + 7, oy + 18, cEdge);
      }
    }

    return canvas;
  };
})();
return ledbeautymask_8bit;
},
function(){
const heatedeyemask_8bit = (() => {
  // ホットアイマスク家電 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    H: "#f4e8ff", m: "#d4c0f0", s: "#ac92d2", d: "#826aac", e: "#bcaada",
    o: "#ffa056", O: "#ffca86", p: "#ffecba", W: "#fffae8",
    b: "#524866", r: "#ff8048"
  };

  // Curved elastic strap arching gently behind mask
  const strap = [
    ".....ddddddd.....",
    "...ddsssssssdd...",
    "..d...........d..",
    ".d.............d."
  ];

  // Plump quilted pale-lavender eye mask (17x9 -> 77.3% on 22px)
  const mask = [
    "..HHHHHmmmmssdd..",
    ".HHmmmmmmmmmssdd.",
    "HHmmmmmmmmmmssbd.",
    "HHmmmmmmmmmmssrd.",
    "HHmmmmmmmmmmssdd.",
    "Hmmemmmmmmmemssd.",
    "Hmmmmmmmmmmmmmdd.",
    ".ssmddddddssddd..",
    "..dd......ddd...."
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
    const pulse = (1 - Math.cos(u * Math.PI * 2)) * 0.5;

    for (let j = 0; j < strap.length; j++) {
      for (let i = 0; i < strap[j].length; i++) px(2 + i, 4 + j, strap[j][i]);
    }

    for (let j = 0; j < mask.length; j++) {
      for (let i = 0; i < mask[j].length; i++) px(2 + i, 8 + j, mask[j][i]);
    }

    const drawGlow = (cx, cy) => {
      px(cx, cy, pulse > 0.55 ? "W" : "p");
      px(cx + 1, cy, pulse > 0.3 ? "p" : "O");
      if (pulse > 0.25) {
        px(cx - 1, cy, "O");
        px(cx + 2, cy, "O");
        px(cx, cy - 1, "O");
        px(cx + 1, cy + 1, "O");
      }
      if (pulse > 0.65) {
        px(cx + 1, cy - 1, "o");
        px(cx, cy + 1, "o");
        px(cx - 1, cy - 1, "o");
        px(cx + 2, cy + 1, "o");
      }
    };

    drawGlow(5, 11);
    drawGlow(12, 11);

    // Tiny power button glow on right edge
    px(16, 11, pulse > 0.4 ? "p" : "r");

    return canvas;
  };
})();
return heatedeyemask_8bit;
},
function(){
const soundconsole_8bit = (() => {
  // ミキシングコンソール 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#121620", d: "#202430", m: "#303646", h: "#485268", e: "#6c7892",
    s: "#b0bed4", W: "#e8f0fc",
    r: "#ec3e4a", R: "#ffa0a8",
    y: "#face3e",
    c: "#38b8f8",
    g: "#42d86a", G: "#b6ffc4"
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

    // 3/4 sloped matte-black tabletop mixer console
    for (let y = 5; y <= 19; y++) {
      const xL = y < 10 ? 3 : 2;
      const xR = y < 10 ? 20 : 21;
      for (let x = xL; x <= xR; x++) {
        let c = "m";
        if (y === 5 || x === xL) c = "h";
        else if (y === 18) c = "e";
        else if (y === 19) c = "d";
        else if (x === xR) c = "d";
        px(x, y, c);
      }
    }

    // Upper row of colorful channel knobs (6 channels)
    const knobColors = ["r", "y", "c", "g", "y", "r"];
    for (let i = 0; i < 6; i++) {
      const kx = 4 + i * 2 + (i >= 3 ? 1 : 0);
      px(kx, 7, knobColors[i]);
      px(kx, 9, i % 2 === 0 ? "c" : "y");
    }

    // Right-side leaping green/yellow/red VU level meter
    const lvL = 2 + Math.round((Math.sin(u * Math.PI * 4) * 0.5 + 0.5) * 4);
    const lvR = 2 + Math.round((Math.sin(u * Math.PI * 4 + 1.4) * 0.5 + 0.5) * 4);
    const drawMeter = (mx, lv) => {
      for (let i = 0; i < 6; i++) {
        const my = 15 - i;
        if (i < lv) {
          const c = i >= 5 ? "r" : (i >= 3 ? "y" : (i === 0 ? "G" : "g"));
          px(mx, my, c);
        } else {
          px(mx, my, "k");
        }
      }
    };
    drawMeter(18, lvL);
    drawMeter(19, lvR);

    // Lower 6 vertical fader tracks (center 2 move smoothly up and down)
    const fBase = [14, 15, 13, 13, 15, 14];
    const move1 = Math.round(Math.sin(u * Math.PI * 2) * 2);
    const move2 = Math.round(Math.cos(u * Math.PI * 2) * 2);
    for (let i = 0; i < 6; i++) {
      const fx = 4 + i * 2 + (i >= 3 ? 1 : 0);
      for (let fy = 11; fy <= 17; fy++) px(fx, fy, "k");
      let capY = fBase[i];
      if (i === 2) capY = 14 + move1;
      if (i === 3) capY = 14 + move2;
      px(fx, capY, "W");
      px(fx, Math.min(17, capY + 1), "s");
    }

    return canvas;
  };
})();
return soundconsole_8bit;
},
function(){
const micboomarm_8bit = (() => {
  // マイクアームとポップガード 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202430", m: "#363e50", h: "#58627a",
    S: "#8e9cb6", s: "#d0daec",
    k: "#181c26", p: "#2e3646",
    r: "#f2343c", R: "#ffa6a2", o: "#881c24"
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
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      px(cx, cy, c1);
      px(cx + 1, cy, c2);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bounce = Math.round(Math.sin(u * Math.PI * 2));
    const ledOn = Math.sin(u * Math.PI * 4) > -0.15;

    // Desk clamp base bottom-left
    px(2, 17, "h"); px(3, 17, "h"); px(4, 17, "m");
    px(2, 18, "S"); px(3, 18, "m"); px(4, 18, "d");
    px(3, 19, "d"); px(4, 19, "d");

    // Lower articulated scissor arm rising to elbow joint
    const ex = 6, ey = 7;
    seg(3, 17, ex, ey, "h", "d");
    px(ex, ey, "s"); px(ex + 1, ey, "S");

    // Upper boom arm extending right to bouncing tip
    const tx = 11, ty = 4 + bounce;
    seg(ex + 1, ey, tx, ty, "h", "m");
    px(tx, ty, "S");

    // Hanging condenser mic capsule under tip (clear gap before pop guard)
    const mx = tx, my = ty + 3;
    px(mx, ty + 1, "S"); px(mx, ty + 2, "m");
    for (let y = my; y <= my + 3; y++) {
      px(mx - 1, y, y % 2 ? "s" : "S");
      px(mx, y, y % 2 ? "S" : "s");
      px(mx + 1, y, "d");
    }
    for (let y = my + 4; y <= my + 6; y++) {
      px(mx - 1, y, "h"); px(mx, y, "m"); px(mx + 1, y, "d");
    }
    px(mx, my + 5, ledOn ? "R" : "o");
    px(mx - 1, my + 5, ledOn ? "r" : "m");

    // Round black mesh pop guard clearly separated to the right of mic
    const gx = 17, gy = my + 3;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 10) continue;
        const rim = dx * dx + dy * dy >= 6;
        if (rim) px(gx + dx, gy + dy, dy < 0 ? "h" : "d");
        else px(gx + dx, gy + dy, (dx + dy) % 2 === 0 ? "k" : "p");
      }
    }
    // Curved neck connecting pop guard underneath
    px(16, gy + 3, "m"); px(15, gy + 3, "m"); px(14, gy + 3, "d"); px(13, gy + 2, "d");

    return canvas;
  };
})();
return micboomarm_8bit;
},
function(){
const shotgunmic_8bit = (() => {
  // ショットガンマイク 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202432", m: "#383e52", h: "#5e6880", s: "#909cb2",
    f: "#5e6676", F: "#8690a0", l: "#b2baca", W: "#dce2ee",
    g: "#38e06c", G: "#acffc0", k: "#18582e"
  };

  // Fluffy right-facing windjammer fur silhouette
  const fur = [
    "..lF.lF.lF.lF.",
    ".lFllFllFllFl.",
    "FFlFFlFFlFFlFF",
    "FFFFFFFFFFFFFF",
    "fFFfFFfFFfFFfF",
    ".ff.ff.ff.ff.."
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
    const ledOn = (t % 18) < 11;
    const sheenX = 6 + Math.round(((u * 14) % 14));

    // Shock-absorption black mount & cold shoe base underneath
    for (let x = 7; x <= 13; x++) px(x, 16, x < 10 ? "h" : "d");
    for (let x = 8; x <= 12; x++) px(x, 15, "m");
    for (let x = 9; x <= 11; x++) px(x, 14, x % 2 ? "h" : "d");
    // Mount cradle struts holding barrel
    px(7, 13, "m"); px(8, 13, "h"); px(12, 13, "h"); px(13, 13, "d");
    px(7, 12, "m"); px(13, 12, "d");

    // Left rear metal mic barrel sticking out with blinking green status LED
    px(2, 9, "h"); px(3, 9, "s"); px(4, 9, "s"); px(5, 9, "m");
    px(2, 10, "m"); px(3, 10, "m"); px(4, 10, ledOn ? "g" : "k"); px(5, 10, "d");
    px(2, 11, "d"); px(3, 11, "d"); px(4, 11, "d"); px(5, 11, "d");
    if (ledOn) px(4, 9, "G");

    // Fluffy windjammer fur body with subtly fluttering edge & gliding sheen
    const ruff = Math.round(Math.sin(u * Math.PI * 2) * 0.7);
    for (let j = 0; j < fur.length; j++) {
      const row = fur[j];
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const x = 6 + i;
        const y = 7 + j;
        if (j <= 1 && Math.abs(x - sheenX) <= 1) c = "W";
        else if (j === 1 && Math.abs(x - sheenX) === 2) c = "l";
        const dy = (j === 0 && (i % 3 === 0)) ? ruff : 0;
        px(x, y + dy, c);
      }
    }

    return canvas;
  };
})();
return shotgunmic_8bit;
},
function(){
const lavaliermic_8bit = (() => {
  // ピンマイク 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1e2230", m: "#343a4c", h: "#525c76",
    S: "#7a86a0", s: "#cedaee", W: "#ffffff",
    b: "#30a4ff", B: "#9ce4ff", k: "#1a3866", c: "#222e44"
  };

  // Compact matte-black wireless transmitter body on left
  const txBody = [
    ".hhhhhd",
    "hmmmmmd",
    "hmcccmd",
    "hmckcmd",
    "hmmmmmd",
    "hmmmmmd",
    "hmmmmmd",
    "hmmmmmd",
    ".ddddd."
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
    const ledOn = (t % 12) < 6;
    const glint = Math.sin(u * Math.PI * 4);

    // Short stub antenna on transmitter
    px(4, 3, "h");
    px(4, 4, "h"); px(5, 4, "d");
    px(4, 5, "h"); px(5, 5, "d");
    px(4, 6, "h"); px(5, 6, "d");

    // Transmitter main housing
    for (let j = 0; j < txBody.length; j++) {
      for (let i = 0; i < txBody[j].length; i++) px(3 + i, 7 + j, txBody[j][i]);
    }
    // Blinking blue communication LED
    px(6, 10, ledOn ? "B" : "k");
    px(5, 10, ledOn ? "b" : "c");

    // Thin curved black wire connecting transmitter to lapel mic
    const cord = [
      [10,12],[11,13],[11,14],[12,15],[12,16],[13,17],
      [14,17],[15,16],[16,15],[16,14],[16,13]
    ];
    for (const [cx, cy] of cord) px(cx, cy, "d");

    // Silver clip & tiny round lapel microphone head on right
    px(15, 12, "S"); px(16, 12, "s"); px(17, 12, "S");
    px(16, 11, "s"); px(17, 11, "S");
    // Mic capsule head
    px(15, 7, "h"); px(16, 7, "s"); px(17, 7, "h");
    px(14, 8, "h"); px(15, 8, "m"); px(16, 8, "m"); px(17, 8, "d"); px(18, 8, "d");
    px(15, 9, "m"); px(16, 9, "d"); px(17, 9, "d");
    px(16, 10, "s");

    // Twinkling white glint on mic head rim
    if (glint > 0.35) {
      px(15, 7, "W");
      if (glint > 0.75) {
        px(16, 6, "s");
        px(14, 7, "s");
      }
    }

    return canvas;
  };
})();
return lavaliermic_8bit;
},
function(){
const fieldrecorder_8bit = (() => {
  // ハンディPCMレコーダー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#202430", m: "#343a4c", h: "#525c76",
    S: "#76829c", s: "#b0bed6", H: "#e4ecfa",
    l: "#1a3e6c", b: "#3eaef8", c: "#a6e6ff",
    r: "#ee3038", R: "#ffa6a2", o: "#881a22"
  };

  // Handheld matte-black body
  const body = [
    ".ssssssss.",
    "hmmmmmmmmd",
    "hmllllllmd",
    "hmllllllmd",
    "hmllllllmd",
    "hmmmmmmmmd",
    "hmmsormmmd",
    "hmmmmmmmmd",
    "hmmhmmhmmd",
    "hmmmmmmmmd",
    "hmhmmmmhmd",
    "hddddddddk",
    ".dddddddd."
  ];

  // V-crossed silver mesh stereo mics on top
  const capL = [
    "Hs..",
    "Hss.",
    ".sSS",
    "..sS"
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
    const recOn = (t % 12) < 7;

    // Twin V-crossed silver mesh mic capsules
    for (let j = 0; j < capL.length; j++) {
      for (let i = 0; i < capL[j].length; i++) {
        const c = capL[j][i];
        if (c === ".") continue;
        px(5 + i, 3 + j, c);
        px(16 - i, 3 + j, c);
      }
    }

    // Main handheld body
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) {
        const c = body[j][i];
        px(6 + i, 7 + j, c === "k" ? "d" : c);
      }
    }

    // Blue backlit LCD audio level bars dancing smoothly
    const bars = [
      1 + Math.round((Math.sin(u * Math.PI * 4) * 0.5 + 0.5) * 4),
      1 + Math.round((Math.sin(u * Math.PI * 4 + 1.1) * 0.5 + 0.5) * 4)
    ];
    for (let row = 0; row < 2; row++) {
      const y = 9 + row * 2;
      for (let bx = 0; bx < 6; bx++) {
        if (bx < bars[row]) {
          px(8 + bx, y, bx >= 4 ? "c" : "b");
        } else {
          px(8 + bx, y, "l");
        }
      }
    }

    // Blinking red record LED / button
    px(11, 13, recOn ? "r" : "o");
    px(10, 13, recOn ? "R" : "m");

    return canvas;
  };
})();
return fieldrecorder_8bit;
}
]);
