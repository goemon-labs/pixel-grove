window.pixelBatch("2311-8bit",[
function(){
const promptmagic_8bit = (() => {
  // AI自動生成　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    n: "#1a2248", // wand dark shadow
    N: "#2b376e", // wand mid navy
    l: "#5268a4", // wand upper bevel
    s: "#6e82b0", // ferrule shade
    S: "#b4c8ec", // ferrule bright
    c: "#1c6cc8", // cyan star deep edge
    C: "#2eb4ff", // cyan star bright
    i: "#92eaff", // cyan ice highlight
    y: "#b8640e", // gold star shadow
    g: "#eeae1c", // gold mid
    G: "#ffe456", // gold bright
    w: "#ffffff", // white core / flash
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function star4(cx, cy, r, isGold, flash) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d = Math.pow(Math.abs(dx), 0.65) + Math.pow(Math.abs(dy), 0.65);
        if (d > 1.0) continue;
        const dist = Math.hypot(dx, dy);
        let k;
        if (dist < 0.25 + flash * 0.14) k = "w";
        else if (isGold) k = dx + dy < 0 ? "G" : (d > 0.68 ? "y" : "g");
        else k = dx + dy < 0 ? "C" : (d > 0.68 ? "c" : "i");
        if (flash > 0.6 && dist < 0.35) k = "w";
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;

    const flick = (t >= 4 && t <= 18) ? Math.sin(((t - 4) / 14) * Math.PI) : 0;
    const x0 = 3, y0 = 18;
    const x1 = 12 + Math.round(flick * 0.9), y1 = 9 - Math.round(flick * 0.9);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    for (let y = 7; y <= 19; y++) {
      for (let x = 2; x <= 14; x++) {
        const rx = x - x0, ry = y - y0;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -0.7 || along > len + 0.7 || Math.abs(perp) > 1.35) continue;
        let k;
        if (along > len - 2.6) k = perp > 0.3 ? "S" : (perp < -0.5 ? "s" : "S");
        else k = perp > 0.45 ? "l" : (perp < -0.45 ? "n" : "N");
        if (along < 1.3 && perp > -0.3) k = "s";
        px(x, y, k);
      }
    }

    const f0 = Math.pow(Math.max(0, Math.sin(u + 0.5)), 2);
    const f1 = Math.pow(Math.max(0, Math.sin(u - 1.1)), 2);
    const f2 = Math.pow(Math.max(0, Math.sin(u - 2.6)), 2);

    star4(15, 7, 3.0 + f0 * 0.7, false, f0);
    star4(17, 13, 2.5 + f1 * 0.6, true, f1);
    star4(10, 4, 2.3 + f2 * 0.6, false, f2);

    if (flick > 0.35) {
      px(13, 8, "C");
      px(13, 5, "g");
    }
    return canvas;
  };
})();
return promptmagic_8bit;
},
function(){
const aibrain_8bit = (() => {
  // 学習モデル　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#163a94", // blue deep shadow
    b: "#2472e0", // blue rich mid
    s: "#2a8ad6", // spoke mid
    l: "#4eaeff", // blue bright bevel
    i: "#a4e4ff", // cyan glow pulse
    w: "#ffffff", // pure white core
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function seg(x0, y0, x1, y1, k) {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      px(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u), k);
    }
  }

  function node(cx, cy, r, glow) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.7) / r;
        let k = "b";
        if (d > 0.74 && dy > 0.1) k = "d";
        else if (lit > 0.4) k = "i";
        else if (lit > 0.08) k = "l";
        else if (lit < -0.35) k = "d";
        if (glow > 0.25) k = d < 0.45 + glow * 0.2 ? "w" : "i";
        else if (dx < -0.3 && dy < -0.3 && d < 0.65) k = "w";
        px(x, y, k);
      }
    }
  }

  const cx = 10.5, cy = 10.5, hexR = 6.9;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    pts.push([cx + Math.cos(a) * hexR, cy + Math.sin(a) * hexR]);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;

    // Perimeter hex links
    for (let i = 0; i < 6; i++) {
      const a = pts[i], b = pts[(i + 1) % 6];
      seg(a[0], a[1], b[0], b[1], "b");
    }
    // Radial spokes
    for (let i = 0; i < 6; i++) {
      seg(cx, cy, pts[i][0], pts[i][1], "s");
    }
    // Traveling cyan/white pulses outward along spokes
    for (let i = 0; i < 6; i++) {
      const lp = (p - i / 6 + 2) % 1;
      if (lp < 0.48) {
        const dist = lp / 0.48;
        const x1 = cx + (pts[i][0] - cx) * dist;
        const y1 = cy + (pts[i][1] - cy) * dist;
        const x0 = cx + (pts[i][0] - cx) * Math.max(0, dist - 0.25);
        const y0 = cy + (pts[i][1] - cy) * Math.max(0, dist - 0.25);
        seg(x0, y0, x1, y1, "i");
        px(Math.round(x1), Math.round(y1), "w");
      }
    }
    // Outer 6 nodes
    for (let i = 0; i < 6; i++) {
      const lp = (p - i / 6 + 2) % 1;
      const glow = (lp >= 0.44 && lp < 0.72) ? Math.sin(((lp - 0.44) / 0.28) * Math.PI) : 0;
      node(pts[i][0], pts[i][1], 2.0, glow);
    }
    // Larger center node breathing
    const cGlow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 4));
    node(cx, cy, 2.9, cGlow);
    return canvas;
  };
})();
return aibrain_8bit;
},
function(){
const voiceprompt_8bit = (() => {
  // 音声入力指示　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#1656b2", // bar shadow
    b: "#2496e8", // bar mid blue-cyan
    c: "#52d4ff", // bar bright cyan
    i: "#baf6ff", // bar top specular
    y: "#a45c0e", // gold shadow
    g: "#eaa818", // gold mid
    G: "#ffe048", // gold bright
    w: "#ffffff", // flash core
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;

    const xs = [3, 7, 11, 15];
    const baseH = [3.5, 5.8, 4.4, 2.8];
    const phases = [0.2, 1.3, 2.5, 3.8];
    const cy = 12;

    for (let i = 0; i < 4; i++) {
      const wave = 0.5 + 0.5 * Math.sin(u * 2 + phases[i]);
      const half = Math.round(baseH[i] * 0.65 + wave * 2.8);
      const y0 = Math.max(4, cy - half);
      const y1 = Math.min(19, cy + half);
      for (let y = y0; y <= y1; y++) {
        px(xs[i], y, (y === y0 || y === y0 + 1) ? "i" : "c");
        px(xs[i] + 1, y, y === y0 ? "c" : (y === y1 ? "d" : "b"));
        px(xs[i] + 2, y, "d");
      }
    }

    // Small golden 4-point star twinkling at upper-right
    const f = Math.pow(Math.max(0, Math.sin(u * 2 + 0.8)), 2);
    const sx = 17, sy = 5;
    px(sx, sy, f > 0.2 ? "w" : "G");
    px(sx - 1, sy, "G"); px(sx + 1, sy, "g");
    px(sx, sy - 1, "G"); px(sx, sy + 1, "y");
    if (f > 0.45) {
      px(sx - 2, sy, "g"); px(sx + 2, sy, "y");
      px(sx, sy - 2, "G"); px(sx, sy + 2, "y");
    }
    return canvas;
  };
})();
return voiceprompt_8bit;
},
function(){
const contextmemory_8bit = (() => {
  // 記憶コンテキスト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163c94", b: "#2472e0", l: "#52b4ff", i: "#b0e8ff", // blue card
    S: "#7b93be", m: "#c6d6ee", f: "#eef4ff", w: "#ffffff", // white card
    t: "#3e9cee", // bar on white card
    e: "#a4e0ff", // bar on blue card
    d: "#142038", // crisp dark separator
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function card(cx, cy, w, h, isBlue, gleam) {
    const x0 = Math.round(cx - w / 2);
    const y0 = Math.round(cy - h / 2);
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;

    // 1px dark separator border behind overlapping edges
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if ((y === y0 - 1 || y === y1 + 1) && (x === x0 - 1 || x === x1 + 1)) continue;
        px(x, y, "d");
      }
    }

    const dk = isBlue ? "B" : "S";
    const md = isBlue ? "b" : "f";
    const sh = isBlue ? "b" : "m";
    const hi = isBlue ? "l" : "w";
    const bar = isBlue ? "e" : "t";

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((y === y0 || y === y1) && (x === x0 || x === x1)) continue;
        let k = md;
        if (y === y0) k = gleam > 0.3 ? "w" : (isBlue ? "i" : hi);
        else if (y === y1 || x === x1) k = dk;
        else if (y === y1 - 1) k = sh;
        else if (x === x0) k = hi;
        if (gleam > 0.45 && Math.abs((x - x0) + (y - y0) - gleam * 14) < 1.8) k = "w";
        px(x, y, k);
      }
    }
    // Minimal abstract memory bars (no text)
    if (y0 + 3 < y1 - 1) {
      for (let x = x0 + 2; x <= x1 - 3; x++) px(x, y0 + 2, bar);
      for (let x = x0 + 2; x <= x1 - 4; x++) px(x, y0 + 4, gleam > 0.5 ? "w" : bar);
      if (y0 + 6 < y1 - 1) {
        for (let x = x0 + 2; x <= x1 - 2; x++) px(x, y0 + 6, bar);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    const slots = [
      { cx: 13.5, cy: 7.5, w: 10, h: 9 },
      { cx: 10.5, cy: 10.5, w: 11, h: 10 },
      { cx: 7.5, cy: 13.5, w: 11, h: 10 },
    ];
    const isBlue = [true, false, true];

    const step = Math.floor(t / 16);
    const local = (t % 16) / 16;
    const ease = local < 0.7 ? 0.5 * (1 - Math.cos((local / 0.7) * Math.PI)) : 1;

    const list = [];
    for (let i = 0; i < 3; i++) {
      const cSlot = (i + step) % 3;
      const nSlot = (cSlot + 1) % 3;
      const a = slots[cSlot], b = slots[nSlot];
      let cx = a.cx + (b.cx - a.cx) * ease;
      let cy = a.cy + (b.cy - a.cy) * ease;
      const w = a.w + (b.w - a.w) * ease;
      const h = a.h + (b.h - a.h) * ease;
      let depth = cSlot + (nSlot - cSlot) * ease;
      let gleam = 0;
      if (cSlot === 2) {
        cx += Math.sin(ease * Math.PI) * 1.6;
        cy -= Math.sin(ease * Math.PI) * 1.3;
        depth = ease < 0.5 ? 2.5 : -0.5;
      } else if (cSlot === 1) {
        gleam = ease > 0.35 ? Math.sin(((ease - 0.35) / 0.65) * Math.PI) : 0;
        depth = 1.0 + ease * 1.1;
      } else {
        depth = ease;
      }
      list.push({ depth, cx, cy, w, h, blue: isBlue[i], gleam });
    }
    list.sort((a, b) => a.depth - b.depth);
    for (const c of list) {
      card(c.cx, c.cy, Math.round(c.w), Math.round(c.h), c.blue, c.gleam);
    }
    return canvas;
  };
})();
return contextmemory_8bit;
},
function(){
const tokenmeter_8bit = (() => {
  // 使用量メーター　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#141a32", // deep outline / bezel shadow / divider
    n: "#2e3c66", // bezel mid
    l: "#586c9e", // bezel top bevel
    b: "#10162c", // dial recessed bg
    g: "#167e3e", G: "#36d462", m: "#a2fcb2", // green band
    y: "#b08616", Y: "#f8d230", j: "#fff6a4", // yellow band
    o: "#ac4812", O: "#fa8022", p: "#ffce80", // orange band
    s: "#92a4c6", w: "#ffffff", // white needle
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    const val = p < 0.62
      ? 0.5 * (1 - Math.cos((p / 0.62) * Math.PI))
      : 0.5 * (1 + Math.cos(((p - 0.62) / 0.38) * Math.PI));

    const cx = 10.5, cy = 15.0;
    const outerR = 9.0, bandOut = 7.6, bandIn = 4.4;

    // Semicircular dark bezel body + base lip
    for (let y = 5; y <= 17; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (dy <= 0 && r <= outerR) {
          let k = "n";
          if (r > outerR - 1.1 && dy < -2) k = "l";
          else if (r > outerR - 1.1) k = "d";
          else if (r < bandOut + 0.3) k = "b";
          px(x, y, k);
        } else if (dy > 0 && dy <= 2.2 && Math.abs(dx) <= outerR - 0.1) {
          px(x, y, dy >= 1.8 ? "d" : "n");
        }
      }
    }

    // Green, yellow, orange arc bands (no numbers)
    for (let y = 7; y <= 15; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const r = Math.hypot(dx, dy);
        if (r < bandIn || r > bandOut) continue;
        const angN = 1 - Math.atan2(-dy, dx) / Math.PI;
        if (Math.abs(angN - 0.333) < 0.032 || Math.abs(angN - 0.666) < 0.032) {
          px(x, y, "d");
          continue;
        }
        const active = val >= angN - 0.06;
        let k;
        if (angN < 0.333) k = active ? (r > bandOut - 1.0 ? "m" : "G") : "g";
        else if (angN < 0.666) k = active ? (r > bandOut - 1.0 ? "j" : "Y") : "y";
        else k = active ? (r > bandOut - 1.0 ? "p" : "O") : "o";
        px(x, y, k);
      }
    }

    // White beveled needle sweeping left -> right -> left
    const nAng = Math.PI - val * (Math.PI - 0.32) - 0.16;
    const ux = Math.cos(nAng), uy = -Math.sin(nAng);
    const nx = -uy, ny = ux;
    for (let i = 0; i <= 14; i++) {
      const dist = i * 0.5;
      const sx = Math.round(cx + ux * dist);
      const sy = Math.round(cy + uy * dist);
      px(Math.round(sx + nx * 0.9), Math.round(sy + ny * 0.9), "d");
      px(sx, sy, dist < 5.2 ? "w" : "s");
    }

    // Center-bottom hub cap
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 1.5 && dy < 0) continue;
        px(10 + dx + (dx >= 0 ? 1 : 0), 15 + dy, dy < 0 ? "w" : (dy > 0 ? "d" : "s"));
      }
    }
    px(10, 14, "w"); px(11, 14, "w");
    px(10, 15, "s"); px(11, 15, "w");
    return canvas;
  };
})();
return tokenmeter_8bit;
},
function(){
const branchfork_8bit = (() => {
  // ブランチ分岐　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163c94", b: "#2472e0", l: "#52b4ff", i: "#b0e8ff", // blue trunk & nodes
    G: "#0e522e", g: "#1a9c4e", h: "#4ce270", m: "#aefcbe", // green branch & node
    w: "#ffffff", // white traveling spark
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function branchPt(u) {
    const x0 = 6.5, y0 = 16.5, x1 = 6.5, y1 = 9.5, x2 = 15.5, y2 = 12.5, x3 = 15.5, y3 = 6.0;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  function node(cx, cy, r, isBlue, glow) {
    const dk = isBlue ? "B" : "G";
    const md = isBlue ? "b" : "g";
    const hi = isBlue ? "l" : "h";
    const sp = isBlue ? "i" : "m";
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / r;
        let k = md;
        if (d > 0.75 && dy > 0.1) k = dk;
        else if (lit > 0.45) k = sp;
        else if (lit > 0.12) k = hi;
        else if (lit < -0.35) k = dk;
        if (glow > 0.25) k = d < 0.42 + glow * 0.22 ? "w" : (d < 0.75 ? sp : hi);
        else if (dx < -0.5 && dy < -0.5) k = "w";
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;

    // Blue vertical trunk
    for (let y = 5; y <= 16; y++) {
      px(5, y, "l");
      px(6, y, "b");
      px(7, y, "B");
    }

    // Green S-curve branch
    for (let i = 0; i <= 36; i++) {
      const [bx, by] = branchPt(i / 36);
      const rx = Math.round(bx), ry = Math.round(by);
      px(rx, ry - 1, "h");
      px(rx, ry, "g");
      px(rx, ry + 1, "G");
    }

    let botGlow = 0, rightGlow = 0;
    if (p < 0.16) botGlow = 1 - p / 0.16;
    if (p >= 0.06 && p <= 0.72) {
      const u = (p - 0.06) / 0.66;
      for (let lag = 4; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.055);
        const [bx, by] = branchPt(lu);
        px(Math.round(bx), Math.round(by), lag < 2 ? "w" : "m");
        if (lag < 2) px(Math.round(bx), Math.round(by) - 1, "m");
      }
    }
    if (p >= 0.68 && p < 0.96) rightGlow = Math.sin(((p - 0.68) / 0.28) * Math.PI);

    if (rightGlow > 0.4) {
      px(15, 2, "w");
      px(19, 4, "m");
      px(19, 7, "w");
    }

    node(6.5, 5.5, 2.8, true, 0);
    node(6.5, 16.5, 2.8, true, botGlow);
    node(15.5, 6.0, 2.8, false, rightGlow);
    return canvas;
  };
})();
return branchfork_8bit;
},
function(){
const branchmerge_8bit = (() => {
  // ブランチ合流　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163c94", b: "#2472e0", l: "#52b4ff", i: "#b0e8ff",
    G: "#0e522e", g: "#1a9c4e", h: "#4ce270", m: "#aefcbe",
    w: "#ffffff",
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function leftPt(u) {
    return [6.5, 16.5 - u * 11.0];
  }

  function rightPt(u) {
    const x0 = 15.5, y0 = 16.0, x1 = 15.5, y1 = 9.0, x2 = 6.5, y2 = 12.0, x3 = 6.5, y3 = 5.5;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  function node(cx, cy, r, isBlue, glow) {
    const dk = isBlue ? "B" : "G";
    const md = isBlue ? "b" : "g";
    const hi = isBlue ? "l" : "h";
    const sp = isBlue ? "i" : "m";
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / r;
        let k = md;
        if (d > 0.75 && dy > 0.1) k = dk;
        else if (lit > 0.45) k = sp;
        else if (lit > 0.12) k = hi;
        else if (lit < -0.35) k = dk;
        if (glow > 0.25) k = d < 0.42 + glow * 0.24 ? "w" : (d < 0.75 ? sp : hi);
        else if (dx < -0.5 && dy < -0.5) k = "w";
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 20) % N) / N;

    // Blue vertical trunk
    for (let y = 5; y <= 16; y++) {
      px(5, y, "l");
      px(6, y, "b");
      px(7, y, "B");
    }
    // Green merging curve
    for (let i = 0; i <= 36; i++) {
      const [bx, by] = rightPt(i / 36);
      const rx = Math.round(bx), ry = Math.round(by);
      px(rx, ry - 1, "h");
      px(rx, ry, "g");
      px(rx, ry + 1, "G");
    }

    let topGlow = 0;
    if (p >= 0.06 && p <= 0.68) {
      const u = (p - 0.06) / 0.62;
      for (let lag = 4; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.055);
        for (const [fn, tail] of [[leftPt, "i"], [rightPt, "m"]]) {
          const [bx, by] = fn(lu);
          px(Math.round(bx), Math.round(by), lag < 2 ? "w" : tail);
        }
      }
    }
    if (p >= 0.64 && p < 0.96) topGlow = Math.sin(((p - 0.64) / 0.32) * Math.PI);

    if (topGlow > 0.4) {
      px(6, 2, "w");
      px(2, 4, "i");
      px(10, 4, "m");
    }

    node(6.5, 16.5, 2.8, true, 0);
    node(15.5, 16.0, 2.8, false, 0);
    node(6.5, 5.5, 3.0, true, topGlow);
    return canvas;
  };
})();
return branchmerge_8bit;
},
function(){
const mergerequest_8bit = (() => {
  // 変更統合リクエスト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163c94", b: "#2472e0", l: "#52b4ff", i: "#b0e8ff",
    G: "#0e522e", g: "#1a9c4e", h: "#4ce270", m: "#aefcbe",
    w: "#ffffff",
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function arrowPt(u) {
    if (u < 0.45) {
      const p = u / 0.45;
      return [15.5, 16.0 - p * 7.5];
    } else if (u < 0.75) {
      const p = (u - 0.45) / 0.30;
      const a = p * (Math.PI / 2);
      return [12.5 + Math.cos(a) * 3.0, 8.5 - Math.sin(a) * 3.0];
    }
    const p = (u - 0.75) / 0.25;
    return [12.5 - p * 3.0, 5.5];
  }

  function node(cx, cy, r, isBlue, glow) {
    const dk = isBlue ? "B" : "G";
    const md = isBlue ? "b" : "g";
    const hi = isBlue ? "l" : "h";
    const sp = isBlue ? "i" : "m";
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / r;
        let k = md;
        if (d > 0.75 && dy > 0.1) k = dk;
        else if (lit > 0.45) k = sp;
        else if (lit > 0.12) k = hi;
        else if (lit < -0.35) k = dk;
        if (glow > 0.25) k = d < 0.36 ? "w" : (d < 0.65 ? hi : md);
        else if (dx < -0.5 && dy < -0.5) k = "w";
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 28) % N) / N;

    // Blue vertical trunk
    for (let y = 5; y <= 16; y++) {
      px(5, y, "l");
      px(6, y, "b");
      px(7, y, "B");
    }

    let ext = 1.0, glow = 0;
    if (p < 0.45) ext = 0.50 + 0.50 * (p / 0.45);
    else if (p < 0.78) {
      ext = 1.0;
      glow = Math.sin(((p - 0.45) / 0.33) * Math.PI);
    } else {
      ext = 1.0 - 0.50 * ((p - 0.78) / 0.22);
    }

    const steps = 32;
    const endI = Math.floor(steps * Math.max(0.1, ext - 0.08));
    for (let i = 0; i <= endI; i++) {
      const [ax, ay] = arrowPt(i / steps);
      const rx = Math.round(ax), ry = Math.round(ay);
      px(rx, ry, glow > 0.65 && i > steps * 0.65 ? "m" : "g");
      if (i < steps * 0.45) {
        px(rx - 1, ry, "h");
        px(rx + 1, ry, "G");
      } else {
        px(rx, ry - 1, glow > 0.65 ? "m" : "h");
        px(rx, ry + 1, "G");
      }
    }

    // Left-pointing crisp arrowhead at top
    if (ext > 0.68) {
      const [tx, ty] = arrowPt(ext);
      const ax = Math.round(tx), ay = Math.round(ty);
      px(ax, ay, glow > 0.65 ? "w" : "h");
      px(ax + 1, ay - 1, "h"); px(ax + 1, ay, "g"); px(ax + 1, ay + 1, "G");
      px(ax + 2, ay - 2, "h"); px(ax + 2, ay - 1, "h"); px(ax + 2, ay, "g");
      px(ax + 2, ay + 1, "G"); px(ax + 2, ay + 2, "G");
    }

    node(6.0, 16.5, 2.7, true, 0);
    node(15.5, 16.0, 2.7, false, 0);
    node(6.0, 5.5, 2.8, true, glow);
    return canvas;
  };
})();
return mergerequest_8bit;
},
function(){
const commitnode_8bit = (() => {
  // 変更コミット　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#163a94", // blue shadow
    b: "#2472e0", // blue mid
    l: "#52b4ff", // blue highlight
    c: "#44ceff", // cyan ripple
    i: "#b0f0ff", // ice cyan ripple bright
    m: "#b0cae8", // core cool shadow
    h: "#e8f2ff", // core bright
    w: "#ffffff", // pure white core
    r: "#182448", // inner core separator rim
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const cx = 10.5, cy = 10.5;

    // Expanding cyan ripple ring
    if (p < 0.78) {
      const rp = p / 0.78;
      const rr = 4.6 + rp * 3.8;
      const k = rp < 0.35 ? "i" : "c";
      for (let y = 2; y <= 19; y++) {
        for (let x = 2; x <= 19; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (Math.abs(d - rr) <= 0.55) px(x, y, k);
        }
      }
    }

    // Vertical rounded blue trunk
    for (let y = 2; y <= 19; y++) {
      for (let x = 9; x <= 12; x++) {
        if ((y === 2 || y === 19) && (x === 9 || x === 12)) continue;
        let k = "b";
        if (x === 9) k = (y >= 4 && y <= 17) ? "i" : "l";
        else if (x === 12 || y === 19) k = "d";
        px(x, y, k);
      }
    }

    // Central node puffs plumply as ripple expands
    const puff = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const outerR = 4.0 + puff * 0.85;
    const innerR = 2.2 + puff * 0.5;
    for (let y = 5; y <= 16; y++) {
      for (let x = 5; x <= 16; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d <= innerR) {
          const lit = -(dx * 0.4 + dy * 0.65) / innerR;
          px(x, y, lit > 0.05 ? "w" : (lit > -0.35 ? "h" : "m"));
        } else if (d <= innerR + 0.65) {
          px(x, y, "r");
        } else {
          const lit = -(dx * 0.45 + dy * 0.72) / outerR;
          px(x, y, lit > 0.45 ? "i" : (lit > 0.1 ? "l" : (lit < -0.35 ? "d" : "b")));
        }
      }
    }
    return canvas;
  };
})();
return commitnode_8bit;
},
function(){
const codediff_8bit = (() => {
  // コード差分　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    s: "#7a90b8", // card deep shade
    m: "#c0d0e8", // card edge mid
    f: "#eef4ff", // card paper
    w: "#ffffff", // card top bevel
    h: "#445680", // header bar
    n: "#a4b6d4", // neutral line
    R: "#9e2430", r: "#e0444c", p: "#ff8688", // left red diff
    G: "#106c38", g: "#24ba5c", l: "#6cf28e", M: "#ceffd6", // right green diff
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function doc(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((y === y0 || y === y1) && (x === x0 || x === x1)) continue;
        let k = "f";
        if (y === y0) k = "w";
        else if (y === y1) k = "s";
        else if (x === x1 || y === y1 - 1) k = "m";
        px(x, y, k);
      }
    }
    // Header strip
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      px(x, y0 + 1, "h");
      px(x, y0 + 2, "h");
    }
  }

  function bar(x0, x1, y, k) {
    for (let x = x0; x <= x1; x++) px(x, y, k);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(u);

    // Two white rounded doc cards side-by-side
    doc(2, 4, 10, 19);
    doc(13, 4, 21, 19);

    // Subtle bridge dot
    px(11, 11, "h"); px(12, 11, "h");

    // Neutral stripes
    bar(4, 7, 8, "n"); bar(15, 18, 8, "n");
    bar(4, 7, 16, "n"); bar(15, 18, 16, "n");

    // Left red diff bands fade & shrink slightly
    const rFade = pulse > 0.55;
    const rShrink = Math.round(pulse * 0.9);
    bar(4, 8 - rShrink, 10, rFade ? "p" : "r");
    bar(4, 8 - rShrink, 11, rFade ? "p" : "R");
    bar(4, 7 - rShrink, 13, rFade ? "p" : "r");
    bar(4, 7 - rShrink, 14, rFade ? "p" : "R");

    // Right green diff bands brighten & extend right
    const gExt = Math.round(pulse * 1.4);
    const gTop = pulse > 0.6 ? "M" : "l";
    const gBot = pulse > 0.4 ? "l" : "g";
    bar(15, Math.min(19, 18 + gExt), 10, gTop);
    bar(15, Math.min(19, 18 + gExt), 11, gBot);
    bar(15, Math.min(19, 17 + gExt), 13, gTop);
    bar(15, Math.min(19, 17 + gExt), 14, gBot);
    return canvas;
  };
})();
return codediff_8bit;
}
]);
