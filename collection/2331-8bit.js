window.pixelBatch("2331-8bit",[
function(){
const rollback_8bit = (() => {
  // バージョン戻し　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143890", b: "#2270dc", l: "#52b4ff", i: "#b0ecff", // blue plates
    d: "#14203c", // crisp plate/arrow separator seam
    O: "#a8380a", o: "#ee6e16", h: "#ff9c28", y: "#ffd470", // rich bold orange arrow
    w: "#ffffff", // flash highlight
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function inDia(x, y, cx, cy, rx, ry) {
    return (Math.abs(x - cx) / rx + Math.abs(y - cy) / ry) <= 1.0;
  }

  function plate(cx, cy, glow) {
    const rx = 8.2, ry = 3.5;
    // Lower skirt thickness
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const dx = Math.abs(x - cx) / rx;
      const bot = Math.round(cy + (1 - dx) * ry);
      px(x, bot, "d");
      px(x, bot + 1, x < cx ? (glow > 0.35 ? "l" : "b") : "B");
      px(x, bot + 2, "B");
    }
    // Top beveled diamond surface
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (!inDia(x, y, cx, cy, rx, ry)) continue;
        let k = "l";
        if (glow > 0.25) k = glow > 0.6 && x < cx + 2 ? "w" : "i";
        else if (x > cx + 2 && y > cy) k = "b";
        else if (y < cy && !inDia(x, y - 1, cx, cy, rx, ry)) k = "i";
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const lowGlow = (p >= 0.48 && p < 0.86) ? Math.sin(((p - 0.48) / 0.38) * Math.PI) : 0;

    plate(10.5, 14.5, lowGlow);
    plate(10.5, 10.0, 0);

    // Orange counterclockwise curved rewind arrow sweeping across top
    const angMax = p < 0.56 ? (0.45 + 0.55 * (p / 0.56)) : 1.0;
    const cx = 10.8, cy = 8.8, rx = 6.5, ry = 4.9;
    const span = Math.PI * 0.92;
    const endA = 0.02 - span * angMax;
    const mask = new Set();

    for (let i = 0; i <= 30; i++) {
      const a = 0.02 - (i / 30) * (span * angMax);
      const ax = cx + Math.cos(a) * rx;
      const ay = cy + Math.sin(a) * ry;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.hypot(dx, dy) <= 1.2) {
            mask.add(`${Math.round(ax + dx)},${Math.round(ay + dy)}`);
          }
        }
      }
    }
    // Arrowhead pointing down-left at endA
    const tx = Math.round(cx + Math.cos(endA - 0.16) * rx);
    const ty = Math.round(cy + Math.sin(endA - 0.16) * ry + 1);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        if (Math.abs(dy) + Math.abs(dx - 0.5) <= 2.3) mask.add(`${tx + dx},${ty + dy}`);
      }
    }
    // Paint orange arrow with crisp rich rim & subtle gleam sweep
    const sweepA = 0.02 - (p * 1.3) * span;
    for (const key of mask) {
      const [x, y] = key.split(",").map(Number);
      const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      let k = "o";
      if (y < cy - 3.6) k = "h";
      else if (y > cy + 0.5 || x > cx + 5.5) k = "O";
      if (Math.abs(a - sweepA) < 0.32) k = lowGlow > 0.35 ? "y" : "h";
      px(x, y, k);
    }
    return canvas;
  };
})();
return rollback_8bit;
},
function(){
const sandboxenv_8bit = (() => {
  // 検証サンドボックス　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    C: "#1876c6", // back dashed wireframe cyan
    c: "#48ceff", // front dashed wireframe vivid cyan
    i: "#b0f2ff", // bright traveling light tail
    w: "#ffffff", // pure white comet
    G: "#0e5830", // inner cube dark shaded face
    g: "#1ca652", // inner cube mid emerald
    h: "#4ee474", // inner cube bright lit face
    m: "#b0ffbe", // inner cube top face
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function iso(x, y, z, cx, cy, sc) {
    return [cx + (x - z) * 0.866 * sc, cy + (x + z) * 0.5 * sc - y * sc];
  }

  function dashedEdge(a, b, front, pulseU) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const steps = Math.ceil(Math.hypot(dx, dy) * 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      if (Math.sin(u * Math.PI * 3.0) < -0.15) continue;
      let k = front ? "c" : "C";
      if (pulseU >= 0 && Math.abs(u - pulseU) < 0.25) {
        k = Math.abs(u - pulseU) < 0.12 ? "w" : "i";
      }
      px(Math.round(a[0] + dx * u), Math.round(a[1] + dy * u), k);
    }
  }

  function inQuad(px0, py0, q) {
    let pos = false, neg = false;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py0 - a[1]) - (b[1] - a[1]) * (px0 - a[0]);
      if (cr > 0) pos = true;
      else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  const outerV = [
    [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1],
    [-1,  1, -1], [1,  1, -1], [1,  1, 1], [-1,  1, 1],
  ];
  const backE = [[0, 1], [0, 3], [0, 4]];
  const frontE = [[1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4], [1, 5], [2, 6], [3, 7]];
  const ring = [[4, 5], [5, 6], [6, 7], [7, 4], [3, 7], [2, 3], [1, 2], [1, 5]];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rotY = p * (Math.PI / 2);
    const bob = Math.sin(p * Math.PI * 2) * 0.6;
    const cx = 11.5, cy = 11.5;
    const oPts = outerV.map(v => iso(v[0], v[1], v[2], cx, cy, 4.9));

    const ep = p * ring.length;
    const act = ring[Math.floor(ep) % ring.length];
    const actU = ep - Math.floor(ep);
    const pulseFor = e => ((e[0] === act[0] && e[1] === act[1]) || (e[0] === act[1] && e[1] === act[0])) ? actU : -1;

    for (const e of backE) dashedEdge(oPts[e[0]], oPts[e[1]], false, -1);

    // Floating rotating green mini cube in exact center
    const cr = Math.cos(rotY), sr = Math.sin(rotY);
    const m3 = outerV.map(([x, y, z]) => [x * cr - z * sr, y, x * sr + z * cr]);
    const m2 = m3.map(([x, y, z]) => iso(x, y, z, cx, cy + bob, 2.5));
    const faces = [
      { idx: [4, 5, 6, 7], n: [0, 1, 0] },
      { idx: [0, 1, 5, 4], n: [sr, 0, -cr] },
      { idx: [1, 2, 6, 5], n: [cr, 0, sr] },
      { idx: [2, 3, 7, 6], n: [-sr, 0, cr] },
      { idx: [3, 0, 4, 7], n: [-cr, 0, -sr] },
    ].map(f => ({ ...f, depth: f.idx.reduce((s, vi) => s + m3[vi][0] + m3[vi][2], 0) / 4 }))
     .sort((a, b) => a.depth - b.depth);

    for (const f of faces) {
      if (f.n[0] * 0.65 + f.n[2] * 0.65 + f.n[1] * 0.5 < -0.05) continue;
      const q = f.idx.map(vi => m2[vi]);
      const k = f.n[1] > 0.5 ? "m" : (f.n[0] < f.n[2] - 0.1 ? "h" : "G");
      for (let y = 6; y <= 17; y++) {
        for (let x = 6; x <= 17; x++) {
          if (inQuad(x, y, q)) px(x, y, k);
        }
      }
    }

    for (const e of frontE) dashedEdge(oPts[e[0]], oPts[e[1]], true, pulseFor(e));
    return canvas;
  };
})();
return sandboxenv_8bit;
},
function(){
const apitest_8bit = (() => {
  // 疎通テスト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#164498", // glass blue shadow
    b: "#3686e0", // glass mid blue
    l: "#86ccfa", // glass bright sheen
    i: "#e4f8ff", // glass specular streak
    d: "#122244", // interior dark glass bg
    C: "#168ad0", // liquid deep shade
    c: "#44d0ff", // liquid bright cyan
    a: "#b0f6ff", // meniscus / bubbles
    G: "#105630", // check badge shadow
    g: "#20ae56", // check badge vivid green
    m: "#62f084", // check badge bright
    w: "#ffffff", // crisp checkmark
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
    const cx = 10.5;

    // Neck & flared glass lip
    for (let y = 9; y <= 12; y++) {
      px(8, y, "l"); px(9, y, "d"); px(10, y, "d"); px(11, y, "d"); px(12, y, "d"); px(13, y, "B");
    }
    for (let x = 7; x <= 14; x++) px(x, 8, x < 10 ? "i" : (x > 12 ? "B" : "l"));

    // Round-bottom glass bulb + sloshing cyan liquid
    const slope = Math.sin(u) * 0.16;
    const surfY = 14.0 + Math.cos(u * 2) * 0.4;
    const bCy = 14.5, bR = 5.0;
    for (let y = 10; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        const dx = x - cx, dy = y - bCy;
        const d = Math.hypot(dx, dy);
        if (d > bR) continue;
        if (d > bR - 1.1) {
          px(x, y, dx < -1.5 ? "l" : (dx > 1.8 || dy > 2.5 ? "B" : "b"));
        } else {
          const sy = surfY + dx * slope;
          if (y >= sy) {
            px(x, y, y - sy < 0.8 ? "a" : (y > 17 ? "C" : "c"));
          } else {
            px(x, y, "d");
          }
        }
        if (dx > -4.0 && dx < -2.7 && dy > -1.5 && dy < 1.5) px(x, y, "i");
      }
    }
    // Rising bubble pixels inside liquid
    px(9, 17 - Math.floor((t * 0.1) % 3), "w");
    px(12, 16 - Math.floor(((t + 20) * 0.1) % 2), "a");

    // Floating green circular checkmark badge popping upward above mouth
    const bounce = Math.round(Math.abs(Math.sin(u)) * 1.3);
    const by = 5 - bounce;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy) / 3.2;
        if (d > 1.0) continue;
        px(10 + dx, by + dy, (d > 0.72 && dy > 0.2) ? "G" : "g");
      }
    }
    px(8, by, "w"); px(9, by + 1, "w"); px(10, by, "w"); px(11, by - 1, "w"); px(12, by - 2, "w");
    return canvas;
  };
})();
return apitest_8bit;
},
function(){
const schematable_8bit = (() => {
  // データ構造図　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    s: "#6e84ae", // table bottom shade
    m: "#adc2e2", // row divider / cool tint
    f: "#eef4ff", // paper bright
    w: "#ffffff", // highlight / spark
    B: "#143890", // blue header shadow
    b: "#2070e0", // blue header mid
    l: "#4ab0ff", // blue header bevel
    L: "#1478c6", // link shadow
    c: "#24b6ff", // link vivid cyan
    i: "#9ceeff", // lit row highlight
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function table(x0, y0, w, h, activeRow) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((y === y0 || y === y1) && (x === x0 || x === x1)) continue;
        let k = "f";
        if (y === y0) k = "l";
        else if (y === y0 + 1) k = "b";
        else if (y === y0 + 2) k = "B";
        else if (y === y1) k = "s";
        else if (x === x1) k = "m";
        px(x, y, k);
      }
    }
    const rys = [y0 + 4, y0 + 7, y0 + 10];
    for (let r = 0; r < 3; r++) {
      const ry = rys[r];
      const lit = r === activeRow;
      if (lit) {
        for (let y = ry; y <= ry + 1; y++) {
          for (let x = x0 + 1; x <= x1 - 1; x++) px(x, y, "i");
        }
      }
      for (let x = x0 + 1; x <= x1 - 2; x++) px(x, ry, lit ? "b" : "m");
      if (r < 2) {
        for (let x = x0 + 1; x <= x1 - 1; x++) px(x, ry + 2, "m");
      }
    }
  }

  function linkPt(u) {
    if (u < 0.25) return [9 + (u / 0.25) * 2.5, 8];
    if (u < 0.75) return [11.5, 8 + ((u - 0.25) / 0.5) * 6];
    return [11.5 + ((u - 0.75) / 0.25) * 2.5, 14];
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;

    const lAct = (p < 0.35 || p > 0.85) ? 0 : -1;
    const rAct = (p >= 0.55 && p < 0.94) ? 1 : -1;

    // Cyan orthogonal elbow link
    for (let i = 0; i <= 24; i++) {
      const [lx, ly] = linkPt(i / 24);
      px(Math.round(lx), Math.round(ly), "c");
      px(Math.round(lx), Math.round(ly) + 1, "L");
    }

    // White spark racing left table row 0 -> right table row 1
    if (p >= 0.12 && p <= 0.72) {
      const u = (p - 0.12) / 0.6;
      for (let lag = 3; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.08);
        const [sx, sy] = linkPt(lu);
        px(Math.round(sx), Math.round(sy), lag < 2 ? "w" : "i");
      }
    }

    table(2, 4, 8, 14, lAct);
    table(14, 6, 8, 14, rAct);

    px(9, 8, "w");
    px(14, 14, "w");
    return canvas;
  };
})();
return schematable_8bit;
},
function(){
const ratethrottle_8bit = (() => {
  // 通信制限　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143892", // blue underside wall
    b: "#2472e0", // blue wall mid
    l: "#52b4ff", // blue upper rim
    i: "#ace8ff", // blue top glint
    d: "#0e1a38", // recessed channel dark bg
    C: "#2ab2f2", // bead halo
    c: "#80ecff", // bead bright cyan
    w: "#ffffff", // bead core
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function halfH(x) {
    const d = Math.abs(x - 11.5) / 8.8;
    const pinch = 1 - Math.exp(-d * d * 7.5);
    return 2.4 + pinch * 3.8;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cy = 11.5;

    // Horizontal blue pinched hourglass pipe body
    for (let x = 3; x <= 20; x++) {
      const hh = halfH(x);
      const y0 = Math.round(cy - hh);
      const y1 = Math.round(cy + hh);
      for (let y = y0; y <= y1; y++) {
        let k = "d";
        if (y === y0) k = "i";
        else if (y === y0 + 1) k = "l";
        else if (y === y1) k = "B";
        else if (y === y1 - 1) k = "b";
        px(x, y, k);
      }
    }

    // Flared flange end cuffs
    for (const fx of [2, 21]) {
      for (let y = 5; y <= 18; y++) {
        px(fx, y, y <= 7 ? "i" : (y <= 10 ? "l" : (y >= 16 ? "B" : "b")));
      }
    }

    // Four cyan beads flowing left -> right, evenly spaced after passing center neck
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N;
      let bx, by;
      if (p < 0.42) {
        const lp = p / 0.42;
        bx = 3 + lp * 8;
        by = cy + (i % 2 === 0 ? -1 : 1) * (1 - lp) * 2.2;
      } else {
        const rp = (p - 0.42) / 0.58;
        bx = 11 + rp * 9.5;
        by = cy;
      }
      const ix = Math.round(bx), iy = Math.round(by);
      if (ix >= 3 && ix <= 20) {
        px(ix, iy, "w");
        px(ix - 1, iy, "c");
        px(ix + 1, iy, "c");
        if (Math.abs(ix - 11.5) > 2.2) {
          px(ix, iy - 1, "C");
          px(ix, iy + 1, "C");
        }
      }
    }
    return canvas;
  };
})();
return ratethrottle_8bit;
},
function(){
const apikey_8bit = (() => {
  // 認証キー　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    A: "#8a4a0c", // bronze deep shadow
    y: "#ce8616", // antique gold mid
    g: "#f8c834", // vivid bright gold
    G: "#fff086", // gold specular bevel
    B: "#103e98", // gem deep blue
    b: "#2492f2", // gem vivid cyan-blue
    c: "#76e2ff", // gem glowing cyan
    d: "#1c120a", // gem bezel ring
    w: "#ffffff", // pure white flash
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    const gemGlow = p < 0.34 ? Math.sin((p / 0.34) * Math.PI) : 0;
    const glintX = (p >= 0.16 && p <= 0.68) ? 8 + ((p - 0.16) / 0.52) * 14 : -10;

    // Golden shaft (x=9..21, y=10..12)
    for (let y = 10; y <= 12; y++) {
      for (let x = 9; x <= 21; x++) {
        let k = y === 10 ? "G" : (y === 12 ? "A" : "g");
        if (Math.abs((x + (y - 11) * 0.6) - glintX) < 1.2) k = "w";
        px(x, y, k);
      }
    }
    // Collar between bow & shaft
    px(10, 9, "G"); px(10, 10, "g"); px(10, 11, "y"); px(10, 12, "y"); px(10, 13, "A");

    // Stepped circuit-style electronic teeth underneath right shaft
    const teeth = [[13, 14, 14], [15, 16, 16], [17, 18, 15], [19, 20, 16]];
    for (const [x0, x1, y1] of teeth) {
      for (let y = 13; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let k = (x === x0) ? "g" : (y === y1 ? "A" : "y");
          if (Math.abs(x - glintX) < 1.2) k = "w";
          px(x, y, k);
        }
      }
    }
    px(15, 14, "c");

    // Rounded golden octagonal bow on left (cx=6.5, cy=11, r=4.6)
    const bx = 6.5, by = 11.0;
    for (let y = 6; y <= 16; y++) {
      for (let x = 2; x <= 11; x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > 4.6) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / 4.6;
        let k = "g";
        if (d > 3.7 && dy > 0.6) k = "A";
        else if (lit > 0.4) k = "G";
        else if (lit < -0.25) k = "A";
        else if (lit < 0.08) k = "y";
        px(x, y, k);
      }
    }

    // Faceted round BLUE gem inlaid in bow (no keyhole)
    for (let y = 8; y <= 14; y++) {
      for (let x = 3; x <= 10; x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > 2.5) continue;
        if (d > 2.0) { px(x, y, "d"); continue; }
        let k = "b";
        if (gemGlow > 0.35) k = d < 1.1 ? "w" : "c";
        else if (dx < -0.3 && dy < -0.3) k = "w";
        else if (dx + dy < 0.2) k = "c";
        else if (d > 1.3) k = "B";
        px(x, y, k);
      }
    }

    // White glint ticks at tooth tip when gleam arrives
    if (p >= 0.58 && p <= 0.74) {
      px(22, 11, "w");
      px(21, 9, "c");
      px(21, 13, "c");
    }
    return canvas;
  };
})();
return apikey_8bit;
},
function(){
const twofactorauth_8bit = (() => {
  // 二段階認証　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#141a34", // casing bottom shadow / inner separator
    n: "#263056", // casing mid navy
    l: "#445486", // casing bevel
    s: "#0e162e", // phone inner screen
    u: "#20305a", // unlit dot / UI stub
    B: "#143892", // shield shadow
    b: "#2068d8", // shield rich mid blue
    h: "#48a6f8", // shield top bevel
    c: "#4cd4ff", // lit phone dot cyan
    g: "#18a04c", // check shadow green
    m: "#5ef682", // check vivid mint green
    w: "#ffffff", // pure white glint
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.16) return 3.6 + v * 5;
    if (v < 0.5) return 4.4;
    return 4.4 * Math.pow(Math.max(0, 1 - (v - 0.5) / 0.5), 0.72);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;

    // 1. Compact dark-navy smartphone
    for (let y = 2; y <= 19; y++) {
      for (let x = 3; x <= 13; x++) {
        if ((y === 2 || y === 19) && (x === 3 || x === 13)) continue;
        let k = "n";
        if (y === 2 || x === 3) k = "l";
        else if (y === 19 || x === 13) k = "d";
        px(x, y, k);
      }
    }
    for (let y = 4; y <= 16; y++) {
      for (let x = 4; x <= 12; x++) px(x, y, "s");
    }
    for (let x = 7; x <= 9; x++) px(x, 3, "u");
    for (let x = 7; x <= 9; x++) px(x, 17, "l");

    // 2. Three sequential code dots inside phone screen
    const litCount = p < 0.14 ? 0 : p < 0.28 ? 1 : p < 0.42 ? 2 : p < 0.86 ? 3 : 0;
    const dxs = [5, 8, 11];
    for (let i = 0; i < 3; i++) {
      const lit = i < litCount;
      px(dxs[i], 8, lit ? "w" : "u");
      px(dxs[i], 9, lit ? "c" : "u");
    }
    for (let x = 5; x <= 10; x++) px(x, 12, "u");
    for (let x = 5; x <= 8; x++) px(x, 14, "u");

    // 3. Blue beveled shield overlapping lower-right corner
    const scx = 14.5, sTop = 9, sH = 10;
    for (let y = sTop; y <= sTop + sH; y++) {
      const hw = shieldHW((y - sTop) / sH);
      for (let x = Math.ceil(scx - hw) - 1; x <= Math.floor(scx + hw) + 1; x++) {
        if (x >= 9 && x <= 13 && y >= 8 && y <= 19) px(x, y, "d");
      }
    }
    for (let y = sTop; y <= sTop + sH; y++) {
      const v = (y - sTop) / sH;
      const hw = shieldHW(v);
      for (let x = Math.ceil(scx - hw); x <= Math.floor(scx + hw); x++) {
        const dx = x - scx;
        let k = "b";
        if (v < 0.12) k = "h";
        else if (dx < -1.5) k = "h";
        else if (dx > 1.5 || v > 0.72) k = "B";
        px(x, y, k);
      }
    }

    // 4. Vivid green checkmark pops inside shield with crisp dark backing
    if (litCount === 3) {
      const ck = [[12, 14], [13, 15], [14, 14], [15, 13], [16, 12], [17, 11]];
      for (const [cx, cy] of ck) px(cx, cy + 1, "d");
      for (const [cx, cy] of ck) {
        px(cx, cy, "m");
        px(cx, cy - 1, "g");
      }
      if (p >= 0.48 && p < 0.65) px(17, 10, "w");
    }
    return canvas;
  };
})();
return twofactorauth_8bit;
},
function(){
const ssopass_8bit = (() => {
  // 統合ログイン　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    S: "#4a5c7e", s: "#7d93b8", h: "#b8c8e2", w: "#ffffff", // crisp silver key
    B: "#143a94", b: "#2472e0", l: "#3cb2ff", // blue panels & rays
    G: "#106234", g: "#22b65c", m: "#66f290", // green unlocked panels
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function ray(x0, y0, x1, y1, lit) {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      px(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u), lit ? "m" : "l");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;

    const wave = (p >= 0.16 && p <= 0.68) ? Math.sin(((p - 0.16) / 0.52) * Math.PI) : 0;
    const isGreen = wave > 0.35;
    const ang = -Math.PI / 2 + wave * 0.34;

    // 1. Fanning rays to three stacked mini panels
    const ys = [4, 10, 16];
    for (const y0 of ys) ray(8, 12, 14, y0 + 1.5, isGreen);

    // 2. Left silver key rocking slightly
    const kCx = 5.5, kCy = 13.5;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 3; y <= 19; y++) {
      for (let x = 2; x <= 10; x++) {
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        const dBow = Math.hypot(lx + 2, ly);
        const inBow = dBow <= 3.1 && dBow >= 1.2;
        const inShaft = Math.abs(ly) <= 0.95 && lx >= 0 && lx <= 7.5;
        const inT1 = lx >= 4.5 && lx <= 5.6 && ly >= 0.7 && ly <= 2.6;
        const inT2 = lx >= 6.4 && lx <= 7.5 && ly >= 0.7 && ly <= 3.0;
        if (!inBow && !inShaft && !inT1 && !inT2) continue;
        let k = "s";
        if (ly < -0.2 || (inBow && lx < -1)) k = "h";
        if (wave > 0.4 && inShaft && lx > 3) k = "w";
        if (ly > 0.6) k = "S";
        px(x, y, k);
      }
    }

    // 3. Three right mini panels turning blue -> green simultaneously
    for (const y0 of ys) {
      const dk = isGreen ? "G" : "B";
      const md = isGreen ? "g" : "b";
      const hi = isGreen ? "m" : "l";
      for (let y = y0; y <= y0 + 3; y++) {
        for (let x = 14; x <= 21; x++) {
          if ((y === y0 || y === y0 + 3) && (x === 14 || x === 21)) continue;
          let k = md;
          if (y === y0) k = isGreen && x >= 15 && x <= 19 ? "w" : hi;
          else if (y === y0 + 3) k = dk;
          px(x, y, k);
        }
      }
      px(16, y0 + 2, "w");
      px(18, y0 + 2, isGreen ? "w" : "l");
      px(19, y0 + 2, isGreen ? "w" : "l");
    }
    return canvas;
  };
})();
return ssopass_8bit;
},
function(){
const encryptionlock_8bit = (() => {
  // 通信暗号化　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143892", b: "#2472e0", l: "#52b4ff", i: "#b0e8ff", // blue padlock
    S: "#546686", s: "#8fa4c4", h: "#d8e4f6", // crisp silver shackle
    d: "#14203a", // keyhole dark
    c: "#1c82d8", C: "#44caff", w: "#ffffff", // orbiting cyan dots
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
    const pulse = 0.5 + 0.5 * Math.sin(u * 2);
    const cx = 10.5, cy = 10.5;

    // 1. Silver curved padlock shackle arch
    const shCy = 9.5;
    for (let y = 5; y <= 10; y++) {
      for (let x = 7; x <= 14; x++) {
        const dx = x - cx, dy = y - shCy;
        if (y <= shCy) {
          const d = Math.hypot(dx, dy);
          if (d >= 1.7 && d <= 3.3) px(x, y, dx < 0 ? "h" : (dx > 1.5 ? "S" : "s"));
        } else if (Math.abs(dx) >= 1.7 && Math.abs(dx) <= 3.3) {
          px(x, y, dx < 0 ? "h" : "S");
        }
      }
    }

    // 2. Central blue padlock body (pulsing cyan core sheen)
    for (let y = 10; y <= 15; y++) {
      for (let x = 6; x <= 15; x++) {
        if ((y === 10 || y === 15) && (x === 6 || x === 15)) continue;
        let k = "b";
        if (y === 10) k = pulse > 0.55 ? "i" : "l";
        else if (x === 6) k = "l";
        else if (y === 15 || x === 15) k = "B";
        if (pulse > 0.65 && Math.hypot(x - cx, y - 12.5) < 2.1) k = "i";
        px(x, y, k);
      }
    }
    // Crisp dark keyhole
    px(10, 12, "d"); px(11, 12, "d");
    px(10, 13, "d"); px(11, 13, "d");
    px(10, 14, "d"); px(11, 14, "d");

    // 3. Eight cyan dots orbiting continuously clockwise at radius 8.0px
    for (let i = 0; i < 8; i++) {
      const a = u + (i * Math.PI * 2) / 8;
      const ox = Math.round(cx + Math.cos(a) * 7.8);
      const oy = Math.round(cy + Math.sin(a) * 7.8);
      const k = i % 2 === 0 ? "C" : "c";
      px(ox, oy, "w");
      px(ox + 1, oy, k);
      px(ox, oy + 1, k);
    }
    return canvas;
  };
})();
return encryptionlock_8bit;
},
function(){
const permissionrole_8bit = (() => {
  // 権限管理　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143a92", b: "#2472e0", l: "#52b4ff", i: "#b0ecff", // blue user bust
    d: "#141e38", // key overlap seam
    A: "#98540c", y: "#e4a218", g: "#ffe048", w: "#ffffe8", // golden key
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    const glow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const ang = -0.35 + glow * 0.30;

    // 1. Blue user head silhouette (cx=8.5, cy=7.0, r=3.6)
    const cx = 8.5;
    for (let y = 3; y <= 10; y++) {
      for (let x = 5; x <= 12; x++) {
        const dx = x - cx, dy = y - 7.0;
        const d = Math.hypot(dx, dy) / 3.6;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / 3.6;
        let k = "b";
        if (d > 0.78 && dy > 0.2) k = "B";
        else if (lit > 0.45) k = glow > 0.4 ? "i" : "l";
        else if (lit > 0.1) k = "l";
        else if (lit < -0.35) k = "B";
        px(x, y, k);
      }
    }
    // Rounded shoulders torso arch (y=11..18)
    for (let y = 11; y <= 18; y++) {
      for (let x = 2; x <= 15; x++) {
        const dx = (x - cx) / 6.3;
        const dy = (y - 18.0) / 6.8;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        let k = "b";
        if (d > 0.84 && glow > 0.3) k = "i";
        else if (y >= 17 || dx > 0.35) k = "B";
        else if (dx < -0.3 && dy < -0.3) k = "l";
        if (y === 11 && Math.abs(x - cx) <= 2) k = "B";
        px(x, y, k);
      }
    }

    // 2. Small golden tilting key nestled at lower-right corner
    const kCx = 14, kCy = 15;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [];
    for (let y = 11; y <= 19; y++) {
      for (let x = 10; x <= 20; x++) {
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        const dBow = Math.hypot(lx, ly);
        const inBow = dBow <= 2.4 && dBow >= 0.85;
        const inShaft = Math.abs(ly) <= 0.85 && lx >= 1.8 && lx <= 5.8;
        const inT1 = lx >= 3.8 && lx <= 4.7 && ly >= 0.6 && ly <= 2.1;
        const inT2 = lx >= 5.0 && lx <= 5.9 && ly >= 0.6 && ly <= 2.4;
        if (!inBow && !inShaft && !inT1 && !inT2) continue;
        let k = ly < -0.2 ? (glow > 0.55 ? "w" : "g") : (ly > 0.5 ? "A" : "y");
        pts.push([x, y, k]);
      }
    }
    const pSet = new Set(pts.map(([x, y]) => `${x},${y}`));
    for (const [kx, ky] of pts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = kx + ox, ny = ky + oy;
        if (!pSet.has(`${nx},${ny}`) && nx >= 2 && nx <= 15 && ny >= 11 && ny <= 18) {
          px(nx, ny, "d");
        }
      }
    }
    for (const [kx, ky, k] of pts) px(kx, ky, k);

    if (glow > 0.4) {
      px(16, 11, "w");
      px(15, 11, "g");
      px(17, 11, "g");
      px(16, 10, "w");
      px(16, 12, "g");
    }
    return canvas;
  };
})();
return permissionrole_8bit;
}
]);
