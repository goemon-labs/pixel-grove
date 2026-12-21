window.pixelBatch("2341-8bit",[
function(){
const subscription_8bit = (() => {
  // 定期課金　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143892", b: "#2472e0", l: "#52b6ff", i: "#b0e8ff", // blue arrows
    A: "#924e0c", y: "#d68e18", g: "#facc34", G: "#fff28e", // gold coin
    d: "#181e30", // inner coin groove
    w: "#ffffff", // sliding white sheen
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI;
    const sheen = -6 + p * 14;
    const cx = 10.5, cy = 10.5;

    // 1. Two thick blue clockwise arrows encircling coin (stay comfortably inside [2..19])
    const midR = 6.7;
    for (let s = 0; s < 2; s++) {
      const startA = rot + s * Math.PI - 2.35;
      const arcLen = 2.0;
      for (let i = 0; i <= 26; i++) {
        const a = startA + (i / 26) * arcLen;
        const ax = cx + Math.cos(a) * midR;
        const ay = cy + Math.sin(a) * midR;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.hypot(dx, dy) > 1.2) continue;
            const lit = -(dx * 0.35 + dy * 0.72);
            let k = lit > 0.35 ? "l" : (lit < -0.35 ? "B" : "b");
            if (i > 18) k = lit > 0.15 ? "i" : "l";
            px(Math.round(ax + dx), Math.round(ay + dy), k);
          }
        }
      }
      // Crisp clockwise arrowhead
      const endA = startA + arcLen;
      const bx = cx + Math.cos(endA) * midR;
      const by = cy + Math.sin(endA) * midR;
      const tx = -Math.sin(endA), ty = Math.cos(endA);
      const nx = Math.cos(endA), ny = Math.sin(endA);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const along = dx * tx + dy * ty;
          const perp = dx * nx + dy * ny;
          if (along < -0.4 || along > 2.8) continue;
          if (Math.abs(perp) <= (1 - Math.max(0, along) / 2.8) * 2.4) {
            px(Math.round(bx + dx), Math.round(by + dy), perp > 0.4 ? "l" : (perp < -0.5 ? "B" : "i"));
          }
        }
      }
    }

    // 2. Central sculpted gold coin (diamond emblem, no currency mark)
    const coinR = 4.5;
    for (let y = 5; y <= 16; y++) {
      for (let x = 5; x <= 16; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > coinR) continue;
        let k = "g";
        if (d > coinR - 0.9) k = dx + dy < 0 ? "G" : "A";
        else if (d > coinR - 1.4) k = "d";
        else {
          const dia = Math.abs(dx) + Math.abs(dy);
          if (dia < 2.2 && dia > 1.1) k = dx + dy < 0 ? "G" : "A";
          else if (dx + dy > 1.5) k = "y";
        }
        const sDist = Math.abs((dx + dy * 0.7) - sheen);
        if (sDist < 0.85 && d < coinR - 0.3) k = "w";
        else if (sDist < 1.5 && d < coinR - 0.3 && k !== "d") k = "G";
        px(x, y, k);
      }
    }
    return canvas;
  };
})();
return subscription_8bit;
},
function(){
const invoicebill_8bit = (() => {
  // 請求書発行　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    s: "#7e92ba", // paper underside shade
    m: "#c2d2ea", // paper cool edge
    f: "#f0f6ff", // paper bright
    w: "#ffffff", // pure white top bevel
    A: "#98520c", y: "#e09818", g: "#ffda44", G: "#fffab2", // gold circular seal
    B: "#1848a8", b: "#2a86ee", l: "#66c6ff", // blue horizontal lines
    E: "#106234", e: "#2ace62", M: "#c2ffce", // green lower-right dot
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 30) % N) / N;

    // 1. Tall rounded white invoice card (x=4..17, y=2..19)
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        if ((y === 2 || y === 19) && (x === 4 || x === 17)) continue;
        let k = "f";
        if (y === 2) k = "w";
        else if (y === 19) k = "s";
        else if (x === 17 || y === 18) k = "m";
        px(x, y, k);
      }
    }

    // 2. Gold circular seal near top-center (cx=10.5, cy=6)
    for (let y = 4; y <= 8; y++) {
      for (let x = 8; x <= 13; x++) {
        const dx = x - 10.5, dy = y - 6.0;
        const d = Math.hypot(dx, dy);
        if (d > 2.4) continue;
        px(x, y, d > 1.7 ? (dx + dy < 0 ? "G" : "A") : (dx + dy < -0.5 ? "G" : "g"));
      }
    }

    // 3. Three blue horizontal lines extending sequentially left -> right
    const bars = [
      { y: 10, w: 9, s: 0.04, e: 0.24 },
      { y: 13, w: 7, s: 0.22, e: 0.42 },
      { y: 16, w: 5, s: 0.40, e: 0.58 },
    ];
    for (const bar of bars) {
      let frac = 0.14;
      if (p >= bar.e && p < 0.88) frac = 1.0;
      else if (p >= bar.s && p < bar.e) frac = (p - bar.s) / (bar.e - bar.s);
      const bw = Math.max(1, Math.round(bar.w * frac));
      for (let x = 6; x < 6 + bw; x++) {
        px(x, bar.y, "l");
        px(x, bar.y + 1, "b");
      }
    }

    // 4. Lower-right green circular dot popping brightly when 3rd bar finishes
    const pop = p >= 0.58 && p < 0.88;
    const peak = (p >= 0.58 && p < 0.72) ? Math.sin(((p - 0.58) / 0.14) * Math.PI) : 0;
    const sr = pop ? (1.7 + peak * 0.4) : 1.1;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > sr) continue;
        px(15 + dx, 16 + dy, pop ? (d < 0.9 ? "M" : (dy > 0.8 ? "E" : "e")) : "m");
      }
    }
    return canvas;
  };
})();
return invoicebill_8bit;
},
function(){
const planupgrade_8bit = (() => {
  // プラン上位変更　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#12348c", b: "#1f68dc", l: "#4aa6ff", i: "#8ad4ff", // vivid blue badge
    A: "#94520c", y: "#d88e14", g: "#ffd238", w: "#ffffe8", // golden crown
    c: "#34b8ff", h: "#9cf0ff", W: "#ffffff", // upward arrow
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;

    // 1. Blue rounded-square badge body (x=3..18, y=3..18)
    for (let y = 3; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        if (!inRR(x, y, 3, 3, 18, 18, 3)) continue;
        let k = "b";
        if (y === 3) k = (x >= 6 && x <= 14) ? "i" : "l";
        else if (x === 3) k = "l";
        else if (y >= 17) k = "B";
        px(x, y, k);
      }
    }

    // 2. Golden 3-peak crown (left-center, clearly separated from arrow)
    const rise = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 1.2);
    const flash = Math.pow(Math.max(0, Math.sin(u + 0.8)), 3);
    const by = 14 - rise;
    const cf = flash > 0.55;
    for (let x = 5; x <= 11; x++) {
      px(x, by, x > 9 ? "A" : "y");
      px(x, by - 1, cf && x === 7 ? "w" : "g");
    }
    // Three sharp peaks
    px(5, by - 2, "g"); px(8, by - 2, cf ? "w" : "g"); px(11, by - 2, "y");
    px(5, by - 3, "g"); px(7, by - 2, "g"); px(8, by - 3, "g"); px(9, by - 2, "y"); px(11, by - 3, "g");
    px(8, by - 4, "w");
    px(5, by - 4, "w"); px(11, by - 4, "w");

    // 3. Upward bouncing crisp white arrow on right side
    const ab = Math.round((0.5 + 0.5 * Math.sin(u + 0.3)) * 1.2);
    const ax = 15, ay = 11 - ab;
    px(ax, ay - 3, "W");
    px(ax - 1, ay - 2, "W"); px(ax, ay - 2, "W"); px(ax + 1, ay - 2, "h");
    px(ax - 2, ay - 1, "W"); px(ax - 1, ay - 1, "W"); px(ax, ay - 1, "h"); px(ax + 1, ay - 1, "c"); px(ax + 2, ay - 1, "c");
    for (let y = ay; y <= ay + 3; y++) {
      px(ax, y, "W");
      px(ax + 1, y, "h");
    }
    return canvas;
  };
})();
return planupgrade_8bit;
},
function(){
const freetrial_8bit = (() => {
  // 無料お試し　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    G: "#105630", g: "#1ea250", h: "#4ce072", m: "#9cf8ae", // green tag
    d: "#143022", // crisp separator rim around icons
    s: "#b8cce6", w: "#ffffff", // white star & metal grommet
    C: "#145ea8", c: "#34beff", i: "#b4f4ff", // vivid cyan hourglass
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
    const sway = Math.round(Math.sin(u) * 0.9);
    const starF = Math.pow(Math.max(0, Math.sin(u + 0.7)), 3);

    // 1. Green rounded tag card with pointed left collar tip
    const x0 = 5 + sway, x1 = 20 + sway, y0 = 6, y1 = 17;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0 - 2; x <= x1; x++) {
        const dy = Math.abs(y - 11.5);
        if (x < x0 + 2 && (x - (x0 - 2)) < dy * 0.75) continue;
        if ((y === y0 || y === y1) && x === x1) continue;
        let k = "g";
        if (y === y0) k = (x >= x0 + 3 && x <= x1 - 3) ? "m" : "h";
        else if (y === y1) k = "G";
        else if (y === y1 - 1) k = "h";
        px(x, y, k);
      }
    }

    // Eyelet hole with silver rim on left collar
    const hx = x0 + 1, hy = 11;
    px(hx, hy - 1, "s"); px(hx, hy + 1, "s");
    px(hx - 1, hy, "s"); px(hx + 1, hy, "s");
    ctx.clearRect(hx, hy, 1, 1);

    // 2. Crisp white 4-point diamond star
    const sx = 10 + sway, sy = 11;
    const st = [
      [0, -2, "w"], [0, 2, "w"], [-2, 0, "w"], [2, 0, "w"],
      [-1, -1, "w"], [0, -1, "w"], [1, -1, "w"],
      [-1, 0, "w"], [0, 0, "w"], [1, 0, "w"],
      [-1, 1, "w"], [0, 1, "w"], [1, 1, starF > 0.35 ? "w" : "s"],
    ];
    for (const [dx, dy, k] of st) px(sx + dx, sy + dy, k);
    if (starF > 0.45) {
      px(sx, sy - 3, "w");
      px(sx, sy + 3, "w");
    }

    // 3. Clear sky-cyan hourglass right beside star (wide caps -> pinched waist)
    const gx = 16 + sway, gy = 11;
    for (let dx = -2; dx <= 2; dx++) {
      px(gx + dx, gy - 3, "C");
      px(gx + dx, gy + 4, "C");
    }
    px(gx - 2, gy - 2, "C"); px(gx - 1, gy - 2, "i"); px(gx, gy - 2, "i"); px(gx + 1, gy - 2, "c"); px(gx + 2, gy - 2, "C");
    px(gx - 1, gy - 1, "c"); px(gx, gy - 1, "i"); px(gx + 1, gy - 1, "C");
    px(gx, gy, "w");
    px(gx, gy + 1, "w");
    px(gx - 1, gy + 2, "c"); px(gx, gy + 2, "c"); px(gx + 1, gy + 2, "C");
    px(gx - 2, gy + 3, "C"); px(gx - 1, gy + 3, "i"); px(gx, gy + 3, "i"); px(gx + 1, gy + 3, "i"); px(gx + 2, gy + 3, "C");
    return canvas;
  };
})();
return freetrial_8bit;
},
function(){
const teamworkspace_8bit = (() => {
  // チーム空間　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#161c38", // frame bottom shadow
    n: "#263056", // frame mid navy
    l: "#445486", // frame upper bevel
    s: "#0c1226", // dark inner viewport
    B: "#163e98", b: "#2a86ee", L: "#76d4ff", // left blue member
    G: "#105630", g: "#24b85c", m: "#7efa9e", // center green member
    O: "#9c3e10", o: "#ee7e1c", y: "#ffce6c", // right orange member
    w: "#ffffff", // rim flash
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function person(cx, baseY, dk, md, hi, glow, big) {
    const hy = baseY - (big ? 5 : 4);
    const r = big ? 2.0 : 1.7;
    // Head circle
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        let k = md;
        if (d > 0.65 && glow > 0.35) k = glow > 0.7 ? "w" : hi;
        else if (dx + dy < -0.5) k = hi;
        else if (dx + dy > 0.9) k = dk;
        px(cx + dx, hy + dy, k);
      }
    }
    // Rounded shoulders arch
    const shW = big ? 3 : 2;
    for (let dy = -2; dy <= 0; dy++) {
      for (let dx = -shW; dx <= shW; dx++) {
        if (dy === -2 && Math.abs(dx) === shW) continue;
        let k = md;
        if (glow > 0.35 && (dy === -2 || Math.abs(dx) === shW)) k = glow > 0.7 ? "w" : hi;
        else if (dx < 0) k = hi;
        else if (dx > 0 || dy === 0) k = dk;
        px(cx + dx, baseY + dy, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;

    // Wide dark-navy rounded workspace panel (x=2..21, y=5..18)
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inRR(x, y, 2, 5, 21, 18, 3)) continue;
        let k = "n";
        if (y === 5 || x === 2) k = "l";
        else if (y === 18) k = "d";
        px(x, y, k);
      }
    }
    // Inner dark recessed viewport
    for (let y = 7; y <= 16; y++) {
      for (let x = 4; x <= 19; x++) {
        if (!inRR(x, y, 4, 7, 19, 16, 2)) continue;
        px(x, y, "s");
      }
    }

    const centerGlow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const sideGlow = (p >= 0.24 && p < 0.72) ? Math.sin(((p - 0.24) / 0.48) * Math.PI) : 0;

    person(7, 15, "B", "b", "L", sideGlow, false);
    person(17, 15, "O", "o", "y", sideGlow, false);
    person(12, 16, "G", "g", "m", centerGlow, true);
    return canvas;
  };
})();
return teamworkspace_8bit;
},
function(){
const auditlog_8bit = (() => {
  // 操作履歴確認　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    s: "#7e92ba", // paper underside shade
    m: "#c2d2ea", // paper cool edge
    f: "#f0f6ff", // paper bright
    w: "#ffffff", // pure white bevel
    B: "#1a4eae", b: "#3494f2", // unscanned blue bar
    G: "#12763e", g: "#30d66c", // scanned green bar
    C: "#1670bc", c: "#4cd0ff", i: "#baf6ff", // cyan magnifying glass rim
    H: "#9c5618", h: "#e09434", // bronze handle
    d: "#141e38", // subtle rim separator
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
    const scanY = p < 0.72 ? (6 + (p / 0.72) * 10) : (16 - ((p - 0.72) / 0.28) * 10);

    // 1. White document card (x=3..15, y=2..19)
    for (let y = 2; y <= 19; y++) {
      for (let x = 3; x <= 15; x++) {
        if ((y === 2 || y === 19) && (x === 3 || x === 15)) continue;
        let k = "f";
        if (y === 2) k = "w";
        else if (y === 19) k = "s";
        else if (x === 15 || y === 18) k = "m";
        px(x, y, k);
      }
    }

    // 2. Four horizontal bars turning blue -> green as magnifier passes
    const barYs = [5, 9, 13, 16];
    const barWs = [9, 7, 9, 6];
    for (let i = 0; i < 4; i++) {
      const by = barYs[i];
      const scanned = p < 0.85 && by <= scanY + 1;
      for (let x = 5; x < 5 + barWs[i]; x++) {
        px(x, by, scanned ? "g" : "b");
        px(x, by + 1, scanned ? "G" : "B");
      }
    }

    // 3. Cyan-rimmed magnifying glass gliding down right side
    const lx = 14, ly = Math.round(scanY);
    const mag = [];
    // Bronze handle extending cleanly down-right from lens rim
    for (let d = 3; d <= 5; d++) {
      const hx = lx + d;
      const hy = ly + d;
      if (hx <= 19 && hy <= 19) {
        mag.push([hx, hy, "h"]);
        if (hx - 1 <= 19 && hy <= 19) mag.push([hx - 1, hy, "H"]);
      }
    }
    // Lens rim + bright glare streak
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.3) continue;
        if (d >= 2.2) {
          mag.push([lx + dx, ly + dy, dx + dy < 0 ? "i" : (dx + dy > 1.5 ? "C" : "c")]);
        } else if (dx + dy === -1) {
          mag.push([lx + dx, ly + dy, "w"]);
        }
      }
    }
    for (const [mx, my, k] of mag) px(mx, my, k);
    return canvas;
  };
})();
return auditlog_8bit;
},
function(){
const shieldalert_8bit = (() => {
  // 不正検知警告　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    R: "#84121c", // deep maroon shadow
    r: "#ce2430", // vivid red mid
    h: "#f85656", // bright red bevel
    p: "#ffa8a2", // corner specular
    a: "#ee4248", // expanding alert wave ring
    d: "#2a0c12", // dark crimson separator behind !
    m: "#d6babc", // dimmed blink shade
    w: "#ffffff", // bold white exclamation mark
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.16) return 4.6 + v * 6.5;
    if (v < 0.5) return 5.6;
    return 5.6 * Math.pow(Math.max(0, 1 - (v - 0.5) / 0.5), 0.72);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 12) % N) / N;
    const cx = 10.5, topY = 4, shH = 13;

    // 1. Expanding red alert wave ring radiating outside shield perimeter
    if (p < 0.58) {
      const rp = p / 0.58;
      const scale = 1.12 + rp * 0.28;
      for (let y = 2; y <= 19; y++) {
        for (let x = 2; x <= 19; x++) {
          const sy = (y - 10.5) / scale + 10.5;
          const v = (sy - topY) / shH;
          if (v < 0 || v > 1) continue;
          const hw = shieldHW(v) * scale;
          const dx = Math.abs(x - cx);
          const nearSide = Math.abs(dx - hw) < 0.75 && v >= 0.04 && v <= 0.98;
          const nearTop = v < 0.07 && dx <= hw;
          if (nearSide || nearTop) px(x, y, "a");
        }
      }
    }

    // 2. Sculpted red heraldic crest shield
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHW(v);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dx = x - cx;
        let k = "r";
        if (Math.abs(dx) > hw - 1.0 || v < 0.1) k = dx < 0 ? "h" : "R";
        else if (dx < 0) k = v < 0.28 ? "p" : "h";
        else if (dx > 2 || v > 0.72) k = "R";
        px(x, y, k);
      }
    }

    // 3. Bold white exclamation mark flashing sharply twice per cycle
    const dim = (t >= 6 && t <= 9) || (t >= 18 && t <= 21);
    const ec = dim ? "m" : "w";
    for (let y = 6; y <= 11; y++) {
      px(9, y, "d"); px(12, y, "d");
      px(10, y, ec); px(11, y, ec);
    }
    px(10, 12, "d"); px(11, 12, "d");
    px(10, 13, ec); px(11, 13, ec);
    px(10, 14, ec); px(11, 14, ec);
    return canvas;
  };
})();
return shieldalert_8bit;
},
function(){
const kpigrowth_8bit = (() => {
  // KPI上昇グラフ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143892", b: "#2472e0", l: "#52b4ff", // blue L-axis
    t: "#92aed4", // subtle Y tick notch
    G: "#0e5630", g: "#1cb056", h: "#56ee7a", m: "#ceffd6", // green growth line
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  const pts = [[5, 15], [9, 11], [12, 13], [17, 6]];

  function seg(ax, ay, bx, by, frac) {
    const steps = 16;
    const maxI = Math.floor(steps * Math.min(1, frac));
    for (let i = 0; i <= maxI; i++) {
      const u = i / steps;
      const rx = Math.round(ax + (bx - ax) * u);
      const ry = Math.round(ay + (by - ay) * u);
      px(rx, ry, "g");
      px(rx, ry - 1, "h");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;

    // Subtle Y-axis tick notches
    px(4, 7, "t"); px(4, 12, "t");

    // Blue sturdy L-shaped axis frame
    for (let y = 3; y <= 18; y++) {
      px(2, y, "l");
      px(3, y, "B");
    }
    for (let x = 2; x <= 19; x++) {
      px(x, 17, "l");
      px(x, 18, "B");
    }

    // Green upward zigzag polyline drawing smoothly left -> right
    const prog = p < 0.50 ? (p / 0.50) : 1.0;
    const bounce = (p >= 0.48 && p < 0.80) ? Math.sin(((p - 0.48) / 0.32) * Math.PI) : 0;

    for (let i = 0; i < 3; i++) {
      const s0 = i / 3, s1 = (i + 1) / 3;
      if (prog > s0) {
        const lf = Math.min(1, (prog - s0) / (s1 - s0));
        const sy = i === 2 ? Math.round(-bounce * 1.1) : 0;
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1] + sy, lf);
      }
    }

    // Crisp upward-right arrowhead popping at peak
    if (prog > 0.88) {
      const tx = 17, ty = 6 - Math.round(bounce * 1.2);
      const ck = bounce > 0.45 ? "m" : "h";
      for (let x = tx - 3; x <= tx; x++) { px(x, ty - 1, ck); px(x, ty, "g"); }
      for (let y = ty; y <= ty + 3; y++) { px(tx, y, ck); px(tx + 1, y, "G"); }
      px(tx + 1, ty - 1, ck);
    }
    return canvas;
  };
})();
return kpigrowth_8bit;
},
function(){
const donutchart_8bit = (() => {
  // ドーナツグラフ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143a94", b: "#2476e2", l: "#62c0ff", // blue slice
    G: "#105630", g: "#20ae56", m: "#6cf08a", // green slice
    O: "#9c3e0e", o: "#ee7e1a", y: "#ffc458", // orange slice (pops out)
    d: "#141a2e", // thin slice separator seam
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rot = p * Math.PI * 2;
    const pop = (0.5 + 0.5 * Math.sin(p * Math.PI * 2 + 1.0)) * 1.4;
    const cx = 10.5, cy = 10.5;
    const rOut = 6.9, rIn = 3.2;

    const slices = [
      { a0: -0.9, a1: 0.68, dk: "O", md: "o", hi: "y", pop },
      { a0: 0.68, a1: 2.75, dk: "G", md: "g", hi: "m", pop: 0 },
      { a0: 2.75, a1: Math.PI * 2 - 0.9, dk: "B", md: "b", hi: "l", pop: 0 },
    ];

    for (const sl of slices) {
      const midA = (sl.a0 + sl.a1) * 0.5 + rot;
      const sx = cx + Math.cos(midA) * sl.pop;
      const sy = cy + Math.sin(midA) * sl.pop;
      const sA0 = sl.a0 + rot;
      const span = sl.a1 - sl.a0;

      for (let y = 2; y <= 19; y++) {
        for (let x = 2; x <= 19; x++) {
          const dx = x - sx, dy = y - sy;
          const d = Math.hypot(dx, dy);
          if (d < rIn || d > rOut) continue;
          const ang = Math.atan2(dy, dx);
          const rel = ((ang - sA0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (rel > span) continue;
          if (rel < 0.045 || rel > span - 0.045) {
            px(x, y, sl.dk);
            continue;
          }
          const lit = -(dx * 0.45 + dy * 0.72) / rOut;
          let k = sl.md;
          if (d > rOut - 1.0 && dy > 0.6) k = sl.dk;
          else if (lit > 0.32 || (d > rOut - 1.0 && dy < -0.6)) k = sl.hi;
          else if (lit < -0.32) k = sl.dk;
          px(x, y, k);
        }
      }
    }
    return canvas;
  };
})();
return donutchart_8bit;
},
function(){
const funnelchart_8bit = (() => {
  // ファネル分析　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143a94", b: "#2472e0", l: "#52b4ff", // top blue tier
    C: "#1476c0", c: "#34baf8", i: "#90e8ff", // mid cyan tier
    G: "#105c34", g: "#24b85c", m: "#72f692", M: "#d6ffde", // bottom green tier
    w: "#ffffff", // white falling drops
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  const tiers = [
    { y0: 4, y1: 7, hw0: 8.2, hw1: 6.0, dk: "B", md: "b", hi: "l" },
    { y0: 9, y1: 12, hw0: 5.7, hw1: 3.7, dk: "C", md: "c", hi: "i" },
    { y0: 14, y1: 17, hw0: 3.4, hw1: 2.0, dk: "G", md: "g", hi: "m" },
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const cx = 10.5;

    const drops = [0, 0.33, 0.66].map(off => (p + off) % 1);
    let botFlash = 0;
    for (const dp of drops) {
      if (dp >= 0.72 && dp <= 0.94) {
        botFlash = Math.max(botFlash, Math.sin(((dp - 0.72) / 0.22) * Math.PI));
      }
    }

    // 3 trapezoid funnel tiers (Blue -> Cyan -> Green)
    for (let ti = 0; ti < 3; ti++) {
      const tr = tiers[ti];
      const litBot = ti === 2 ? botFlash : 0;
      for (let y = tr.y0; y <= tr.y1; y++) {
        const frac = (y - tr.y0) / (tr.y1 - tr.y0);
        const hw = tr.hw0 + (tr.hw1 - tr.hw0) * frac;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const nx = (x - cx) / hw;
          let k = tr.md;
          if (litBot > 0.35) k = (litBot > 0.68 && Math.abs(nx) < 0.6) ? "M" : "m";
          else if (y === tr.y0 || nx < -0.5) k = tr.hi;
          else if (y === tr.y1 || nx > 0.5) k = tr.dk;
          px(x, y, k);
        }
      }
    }

    // 3 white drops trickling top -> bottom through funnel
    for (let i = 0; i < drops.length; i++) {
      const dp = drops[i];
      const dyPos = 2 + dp * 17;
      const dxOff = i === 1 ? -1.4 * Math.max(0, 1 - dp * 2.2) : (i === 2 ? 1.4 * Math.max(0, 1 - dp * 2.2) : 0);
      const ix = Math.round(cx + dxOff);
      const iy = Math.round(dyPos);
      px(ix, iy, "w");
      if (dp < 0.45) px(ix, iy + 1, "i");
    }
    return canvas;
  };
})();
return funnelchart_8bit;
}
]);
