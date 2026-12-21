window.pixelBatch("2301-8bit",[
function(){
const aisparkle_8bit = (() => {
  // AIスパークル　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#2f2294", // deep violet shadow
    v: "#5244d4", // blue-violet mid
    l: "#7c68f2", // violet highlight
    b: "#1d5ec4", // deep azure blue
    a: "#2d92f2", // bright azure mid
    c: "#3cc0ff", // vivid cyan
    i: "#8ee6ff", // ice-cyan highlight
    w: "#ffffff", // pure white core
  };

  function dot(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function star4(cx, cy, rx, ry, flash, small) {
    const x0 = Math.max(1, Math.floor(cx - rx));
    const x1 = Math.min(S - 2, Math.ceil(cx + rx));
    const y0 = Math.max(1, Math.floor(cy - ry));
    const y1 = Math.min(S - 2, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        const d = Math.pow(ax, 0.62) + Math.pow(ay, 0.62);
        if (d > 1.0) continue;
        const r = Math.hypot(dx, dy);
        const g = Math.max(0, Math.min(1, 0.5 + dx * 0.45 - dy * 0.48));
        let k;
        if (r < (small ? 0.22 : 0.24 + flash * 0.14)) {
          k = "w";
        } else if (d > 0.72) {
          k = g > 0.58 ? (dx + dy < 0.08 ? "c" : "b") : (dx + dy < 0 ? "a" : "d");
        } else if (g > 0.62) {
          k = (dx + dy < 0.1) ? "c" : (small ? "a" : "b");
        } else if (g > 0.36) {
          k = (dx < 0 && dy < 0) ? "i" : (dy < 0 ? "c" : "a");
        } else {
          k = (dx + dy < 0.05) ? "l" : (dy > 0.2 || dx > 0.2 ? "d" : "v");
        }
        if (flash > 0.6 && r < 0.36 && !small) k = "w";
        if (flash > 0.65 && k === "d") k = "v";
        dot(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;

    const swell = 0.5 + 0.5 * Math.sin(u + 0.9);
    const bigFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.7)), 3);
    const bigRx = 6.6 + swell * 0.8;
    const bigRy = 7.0 + swell * 0.9;

    const s1Flash = Math.pow(Math.max(0, Math.cos(u * 2)), 2);
    const s2Flash = Math.pow(Math.max(0, -Math.cos(u * 2)), 2);

    star4(8.5, 12.5, bigRx, bigRy, bigFlash, false);
    star4(16.5, 7.0, 2.8 + s1Flash * 0.7, 3.0 + s1Flash * 0.7, s1Flash, true);
    star4(13.0, 3.5, 1.9 + s2Flash * 0.7, 2.0 + s2Flash * 0.7, s2Flash, true);

    if (bigFlash > 0.55) {
      dot(3, 7, "a");
      dot(14, 17, "v");
    }
    return canvas;
  };
})();
return aisparkle_8bit;
},
function(){
const aiagent_8bit = (() => {
  // AIエージェント　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    s: "#6e86b4", // shell deep cool shadow
    m: "#a6bada", // shell mid shade
    h: "#dce7f7", // shell soft white
    w: "#ffffff", // pure white specular
    v: "#141f44", // dark navy visor
    V: "#23366d", // visor lighter lower edge
    e: "#1688d6", // eye blue rim
    c: "#38ceff", // eye cyan glow
    i: "#b4f6ff", // eye bright glint
    H: "#1c56c6", // halo deep blue
    b: "#3092f8", // halo vivid blue
    l: "#7ed8ff", // halo light cyan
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
    const bob = Math.round(Math.sin(u) * 0.6);
    const hBob = Math.round(Math.sin(u + 0.6) * 0.6);
    const hy = 3 + hBob;
    const cy = 12 + bob;

    // Rotating glowing blue halo above head
    const sparkAng = u + 2.2;
    for (let y = hy - 2; y <= hy + 2; y++) {
      for (let x = 5; x <= 16; x++) {
        const dx = (x - 10.5) / 5.5;
        const dy = (y - hy) / 1.5;
        const ell = Math.hypot(dx, dy);
        if (ell < 0.62 || ell > 1.24) continue;
        const ang = Math.atan2(dy, dx);
        let d = Math.abs(ang - Math.atan2(Math.sin(sparkAng), Math.cos(sparkAng)));
        if (d > Math.PI) d = Math.PI * 2 - d;
        let k = dy > 0 ? "b" : "H";
        if (d < 0.34) k = "w";
        else if (d < 0.85) k = "l";
        px(x, y, k);
      }
    }

    // Blue ear pods
    for (let y = cy - 1; y <= cy + 2; y++) {
      px(2, y, y < cy ? "b" : "H");
      px(3, y, y < cy ? "l" : "b");
      px(18, y, y < cy ? "b" : "H");
      px(19, y, y < cy ? "H" : "H");
    }

    // White rounded robot head with clear cool underside shading
    for (let y = cy - 5; y <= cy + 6; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = (x - 10.5) / 7.0;
        const dy = (y - (cy + 0.5)) / 5.8;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72);
        let k = "h";
        if (d > 0.8 && (dy > 0.15 || dx > 0.35)) k = "s";
        else if (lit > 0.38) k = "w";
        else if (lit < -0.25) k = "m";
        if (y === cy + 6) k = "s";
        px(x, y, k);
      }
    }

    // Dark recessed visor
    for (let y = cy - 2; y <= cy + 3; y++) {
      for (let x = 6; x <= 15; x++) {
        if (!inRR(x, y, 6, cy - 2, 15, cy + 3, 2)) continue;
        px(x, y, y === cy + 3 ? "V" : "v");
      }
    }

    // Eyes blink once (t=18..23), then brighten (t=24..34)
    const blink = t >= 19 && t <= 22;
    const bright = t >= 24 && t <= 34;
    for (const ex of [8, 12]) {
      if (blink) {
        px(ex, cy, "c");
        px(ex + 1, cy, "i");
      } else {
        const cTop = bright ? "w" : "i";
        const cMid = bright ? "i" : "c";
        const cBot = bright ? "c" : "e";
        px(ex, cy - 1, cTop);
        px(ex + 1, cy - 1, cMid);
        px(ex, cy, cMid);
        px(ex + 1, cy, cMid);
        px(ex, cy + 1, cBot);
        px(ex + 1, cy + 1, cBot);
      }
    }
    return canvas;
  };
})();
return aiagent_8bit;
},
function(){
const chatbot_8bit = (() => {
  // チャットボット　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#163e98", // bubble deep shadow
    b: "#226cda", // bubble rich blue
    l: "#3e9ef8", // bubble top bevel
    s: "#8ad6ff", // bubble specular
    f: "#dce7f7", // white face soft
    m: "#8fa7d2", // white face cool shade
    w: "#ffffff", // pure white highlight
    v: "#121c3e", // visor dark navy
    c: "#4cd6ff", // cyan digital eyes
    u: "#485c88", // unlit mouth dot
    p: "#1864d2", // lit dot mid blue
    g: "#34baff", // lit dot peak cyan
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
    const sway = Math.round(Math.sin(u) * 0.9);
    const bob = Math.round(Math.sin(u * 2) * 0.55);

    const by0 = 3 + bob;
    const by1 = 15 + bob;

    // Speech bubble tail (lower-left, sways slightly)
    px(5, by1 + 1, "b"); px(6, by1 + 1, "b"); px(7, by1 + 1, "b"); px(8, by1 + 1, "d");
    px(5 + sway, by1 + 2, "b"); px(6 + sway, by1 + 2, "d"); px(7 + sway, by1 + 2, "d");
    px(5 + sway, by1 + 3, "d");

    // Rounded blue speech bubble body
    for (let y = by0; y <= by1; y++) {
      for (let x = 2; x <= 19; x++) {
        if (!inRR(x, y, 2, by0, 19, by1, 3)) continue;
        let k = "b";
        if (y === by0) k = (x >= 6 && x <= 14) ? "s" : "l";
        else if (x === 2) k = "l";
        else if (y === by1) k = "d";
        else if (x === 19 && y > by0 + 2) k = "d";
        px(x, y, k);
      }
    }

    // Tiny antenna stub on bot head inside bubble
    px(10, by0 + 1, "c"); px(11, by0 + 1, "w");

    // White mini robot face inside bubble
    const fy0 = by0 + 2, fy1 = by1 - 2;
    for (let y = fy0; y <= fy1; y++) {
      for (let x = 5; x <= 16; x++) {
        if (!inRR(x, y, 5, fy0, 16, fy1, 2)) continue;
        let k = "w";
        if (y === fy1) k = "m";
        else if (x === 16 || y === fy1 - 1) k = "f";
        px(x, y, k);
      }
    }

    // Dark electronic eye visor strip
    for (let y = fy0 + 1; y <= fy0 + 4; y++) {
      for (let x = 6; x <= 15; x++) {
        if ((y === fy0 + 1 || y === fy0 + 4) && (x === 6 || x === 15)) continue;
        px(x, y, "v");
      }
    }

    // Two cyan eyes (blink once around t=38..41)
    const eyeBlink = t >= 38 && t <= 41;
    for (const ex of [8, 12]) {
      px(ex, fy0 + 2, "c");
      px(ex + 1, fy0 + 2, eyeBlink ? "c" : "w");
      if (!eyeBlink) {
        px(ex, fy0 + 3, "c");
        px(ex + 1, fy0 + 3, "c");
      }
    }

    // Three typing dots lighting left -> center -> right (frame=0 has dots 0 & 1 lit)
    const phase = (t + 14) % N;
    const dotXs = [7, 10, 13];
    for (let i = 0; i < 3; i++) {
      const start = i * 9;
      const lit = phase >= start && phase < 36;
      const peak = phase >= start && phase < start + 6;
      const k = lit ? (peak ? "g" : "p") : "u";
      px(dotXs[i], fy1 - 1, k);
      px(dotXs[i] + 1, fy1 - 1, k);
    }
    return canvas;
  };
})();
return chatbot_8bit;
},
function(){
const promptbox_8bit = (() => {
  // プロンプト入力　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#141a34", // casing deep bottom shadow
    n: "#222c54", // casing mid navy
    l: "#465992", // casing top bevel
    s: "#7690cc", // casing corner glint
    f: "#0c1226", // inner recessed dark
    g: "#121c38", // inner slate field
    p: "#233764", // faint placeholder line
    a: "#1c76ce", // star shadow blue
    c: "#42c6ff", // star cyan
    i: "#acf2ff", // star highlight
    B: "#1444a2", // button shadow
    b: "#2476e8", // button vivid blue
    t: "#5eb6ff", // button top bevel
    w: "#ffffff", // white caret & arrow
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

    // Outer dark navy rounded input bar: x=2..21 (20px = 83.3%), y=6..17 (12px)
    for (let y = 6; y <= 17; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inRR(x, y, 2, 6, 21, 17, 3)) continue;
        let k = "n";
        if (y === 6) k = (x >= 6 && x <= 16) ? "s" : "l";
        else if (x === 2) k = "l";
        else if (y === 17) k = "d";
        px(x, y, k);
      }
    }

    // Recessed inner prompt field
    for (let y = 8; y <= 15; y++) {
      for (let x = 4; x <= 19; x++) {
        if (!inRR(x, y, 4, 8, 19, 15, 2)) continue;
        px(x, y, (y === 8 || x === 4) ? "f" : "g");
      }
    }

    // Subtle placeholder line behind caret
    for (let x = 9; x <= 13; x++) px(x, 12, "p");

    // Left cyan 4-point sparkle star pulsing gently
    const stPulse = 0.5 + 0.5 * Math.sin(u * 2 + 0.5);
    const sx = 6, sy = 11;
    px(sx, sy, stPulse > 0.35 ? "w" : "i");
    px(sx, sy - 1, "i");
    px(sx, sy + 1, "c");
    px(sx - 1, sy, "i");
    px(sx + 1, sy, "c");
    if (stPulse > 0.45) {
      px(sx, sy - 2, "c");
      px(sx, sy + 2, "a");
      px(sx - 2, sy, "c");
      px(sx + 2, sy, "a");
    }

    // Blinking white vertical caret bar in center
    const caretOn = t < 17 || (t >= 25 && t < 41);
    if (caretOn) {
      for (let y = 9; y <= 14; y++) px(11, y, "w");
      px(10, 9, "i"); px(12, 9, "i");
      px(10, 14, "i"); px(12, 14, "i");
    }

    // Right blue send button with bouncing right arrow
    let pushX = 0;
    let flash = false;
    if (t >= 10 && t <= 19) {
      const p = Math.sin(((t - 10) / 9) * Math.PI);
      pushX = Math.round(p);
      flash = p > 0.45;
    }
    for (let y = 9; y <= 14; y++) {
      for (let x = 14; x <= 19; x++) {
        if (!inRR(x, y, 14, 9, 19, 14, 1)) continue;
        let k = flash ? "t" : "b";
        if (y === 9) k = flash ? "i" : "t";
        else if (y === 14) k = "B";
        px(x, y, k);
      }
    }
    // Crisp white right-pointing arrow inside send button
    const ax = 15 + pushX;
    px(ax, 11, "w"); px(ax + 1, 11, "w"); px(ax + 2, 11, "w");
    px(ax, 12, "w"); px(ax + 1, 12, "w"); px(ax + 2, 12, "w");
    px(ax + 1, 10, "w");
    px(ax + 1, 13, "i");
    return canvas;
  };
})();
return promptbox_8bit;
},
function(){
const workflowbranch_8bit = (() => {
  // ワークフロー分岐　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143c94", // blue deep shadow
    b: "#2272e0", // blue mid
    l: "#52b2ff", // blue highlight
    i: "#b0e8ff", // blue specular
    G: "#0e522e", // green deep shadow
    g: "#1a984a", // green mid
    h: "#44de6c", // green highlight
    m: "#a4fcb2", // green glow
    c: "#88eeff", // cyan trail
    w: "#ffffff", // white traveling pulse
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function sampleBranch(u, sign) {
    if (u <= 0.4) return [4.5 + (u / 0.4) * 5.5, 10.5];
    const p = (u - 0.4) / 0.6;
    const x0 = 10, y0 = 10.5;
    const x1 = 12.8, y1 = 10.5;
    const x2 = 12.2, y2 = 10.5 + sign * 5.5;
    const x3 = 16.5, y3 = 10.5 + sign * 5.5;
    const ip = 1 - p;
    return [
      ip * ip * ip * x0 + 3 * ip * ip * p * x1 + 3 * ip * p * p * x2 + p * p * p * x3,
      ip * ip * ip * y0 + 3 * ip * ip * p * y1 + 3 * ip * p * p * y2 + p * p * p * y3
    ];
  }

  function drawPipe(sign) {
    for (let i = 0; i <= 40; i++) {
      const [x, y] = sampleBranch(i / 40, sign);
      const rx = Math.round(x), ry = Math.round(y);
      px(rx, ry, "g");
      px(rx, ry - 1, "h");
      px(rx, ry + 1, "G");
    }
  }

  function drawNode(cx, cy, r, isBlue, glow) {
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
        if (d > 0.75 && dy > 0.15) k = dk;
        else if (lit > 0.45) k = sp;
        else if (lit > 0.12) k = hi;
        else if (lit < -0.35) k = dk;
        if (glow > 0.25) {
          k = d < 0.42 + glow * 0.22 ? "w" : (d < 0.75 ? sp : hi);
        } else if (Math.hypot(dx + r * 0.3, dy + r * 0.3) < r * 0.28) {
          k = "w";
        }
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 shows splitting white sparks along both pipes
    const p = ((t + 26) % N) / N;

    drawPipe(-1);
    drawPipe(1);

    // Junction collar
    px(10, 9, "h"); px(10, 10, "g"); px(10, 11, "g"); px(10, 12, "G");

    let leftGlow = 0, rightGlow = 0;
    if (p < 0.16) leftGlow = 1 - p / 0.16;
    if (p >= 0.70 && p < 0.96) rightGlow = Math.sin(((p - 0.70) / 0.26) * Math.PI);

    // White light packet traveling from stem into both branches
    if (p >= 0.04 && p <= 0.76) {
      const u = Math.min(1, (p - 0.04) / 0.70);
      const signs = u > 0.4 ? [-1, 1] : [-1];
      for (const sgn of signs) {
        for (let lag = 0; lag < 5; lag++) {
          const lu = Math.max(0, u - lag * 0.055);
          const [sx, sy] = sampleBranch(lu, sgn);
          const k = lag < 2 ? "w" : (lag < 4 ? "m" : "c");
          px(Math.round(sx), Math.round(sy), k);
          if (lag < 2) px(Math.round(sx), Math.round(sy) - 1, "m");
        }
      }
    }

    // Arrival glint ticks around both right nodes
    if (rightGlow > 0.45) {
      px(17, 2, "m"); px(19, 4, "m");
      px(17, 19, "m"); px(19, 17, "m");
    }

    // Left blue node (x=2..7), two right green nodes (x=14..19)
    drawNode(4.5, 10.5, 3.0, true, leftGlow);
    drawNode(16.5, 5.0, 2.7, false, rightGlow);
    drawNode(16.5, 16.0, 2.7, false, rightGlow);
    return canvas;
  };
})();
return workflowbranch_8bit;
},
function(){
const workflowloop_8bit = (() => {
  // 自動ループ処理　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    d: "#163a92", // blue deep shadow
    b: "#2472e2", // blue rich mid
    a: "#1898de", // arc mid cyan-blue
    l: "#52b4ff", // blue bright bevel
    i: "#a6e4ff", // cyan tail / highlight
    w: "#ffffff", // pure white comet core
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function topArc(u) {
    const ang = Math.PI + u * Math.PI;
    return [10.5 + Math.cos(ang) * 6.0, 8.6 + Math.sin(ang) * 4.9];
  }

  function botArc(u) {
    const ang = u * Math.PI;
    return [10.5 + Math.cos(ang) * 6.0, 12.4 + Math.sin(ang) * 4.9];
  }

  function drawArc(isTop) {
    const fn = isTop ? topArc : botArc;
    for (let i = 0; i <= 32; i++) {
      const [x, y] = fn((i / 40));
      const rx = Math.round(x), ry = Math.round(y);
      px(rx, ry, isTop ? "a" : "b");
      px(rx, isTop ? ry - 1 : ry + 1, isTop ? "l" : "d");
    }
    // Crisp triangular arrowhead entering node
    if (isTop) {
      px(14, 5, "l"); px(15, 5, "b"); px(15, 6, "b"); px(16, 6, "d");
      px(14, 7, "d"); px(15, 7, "d");
    } else {
      px(6, 14, "l"); px(7, 14, "l"); px(6, 15, "b"); px(5, 15, "b");
      px(6, 16, "d"); px(7, 16, "d");
    }
  }

  function drawNode(cx, cy, glow) {
    const r = 3.0;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / r;
        let k = "b";
        if (d > 0.74 && dy > 0.1) k = "d";
        else if (lit > 0.45) k = "i";
        else if (lit > 0.1) k = "l";
        else if (lit < -0.35) k = "d";
        if (glow > 0.25) {
          k = d < 0.42 + glow * 0.2 ? "w" : (d < 0.74 ? "i" : "l");
        } else if (dx < -0.5 && dy < -0.5) {
          k = "w";
        }
        px(x, y, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Frame 0 shows white comet sweeping upper arc toward right node
    const p = ((t + 10) % N) / N;

    drawArc(true);
    drawArc(false);

    // Smooth white comet gliding continuously around loop
    for (let lag = 6; lag >= 0; lag--) {
      const lp = (p - lag * 0.025 + 1) % 1;
      const pt = lp < 0.5 ? topArc(lp * 2) : botArc((lp - 0.5) * 2);
      const k = lag < 2 ? "w" : (lag < 5 ? "i" : "l");
      const rx = Math.round(pt[0]), ry = Math.round(pt[1]);
      px(rx, ry, k);
      if (lag < 2) {
        px(rx, lp < 0.5 ? ry - 1 : ry + 1, "i");
      }
    }

    const dRight = Math.min(Math.abs(p - 0.5), 1 - Math.abs(p - 0.5));
    const dLeft = Math.min(p, 1 - p);
    const rightGlow = dRight < 0.15 ? 1 - dRight / 0.15 : 0;
    const leftGlow = dLeft < 0.15 ? 1 - dLeft / 0.15 : 0;

    drawNode(4.5, 10.5, leftGlow);
    drawNode(16.5, 10.5, rightGlow);
    return canvas;
  };
})();
return workflowloop_8bit;
},
function(){
const apiconnect_8bit = (() => {
  // API接続　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#143a94", b: "#2472e2", l: "#52b4ff", i: "#aee8ff", // blue plug
    G: "#0e4e2c", g: "#1a984a", h: "#48e06e", m: "#a8fcb8", // green socket
    S: "#586886", s: "#a8bccf", M: "#e8f2fc", // silver prongs / collar
    A: "#d88a12", y: "#ffcf38", w: "#ffffff", // crisp gold-white sparks
    d: "#162238", // socket slot recess
  };

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }
  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;

    let gap = 0;
    let spark = 0;
    if (p < 0.30) gap = 2;
    else if (p < 0.42) gap = Math.round(2 * (1 - (p - 0.30) / 0.12));
    else if (p < 0.72) {
      gap = 0;
      if (p < 0.62) spark = Math.sin(((p - 0.42) / 0.20) * Math.PI);
    } else {
      gap = Math.round(2 * Math.min(1, (p - 0.72) / 0.18));
    }

    const mid = 11;
    // Left blue plug + cable stub
    const px1 = mid - gap - 1;
    const px0 = px1 - 5;
    const cx0 = Math.max(2, px0 - 3);
    rect(cx0, 10, px0 - cx0 + 1, 1, "l");
    rect(cx0, 11, px0 - cx0 + 1, 2, "b");
    rect(cx0, 13, px0 - cx0 + 1, 1, "B");
    for (let y = 7; y <= 16; y++) {
      for (let x = px0; x <= px1; x++) {
        if ((y === 7 || y === 16) && x === px0) continue;
        let k = "b";
        if (y === 7) k = x > px0 + 1 ? "i" : "l";
        else if (y === 8) k = "l";
        else if (y === 15 || y === 16) k = "B";
        px(x, y, k);
      }
    }
    rect(px1 + 1, 7, 1, 10, "s");
    px(px1 + 1, 7, "M"); px(px1 + 1, 16, "S");
    if (gap > 0) {
      rect(px1 + 2, 10, 2, 1, "S");
      rect(px1 + 2, 13, 2, 1, "S");
    }

    // Right green socket + cable stub
    const sx0 = mid + gap + 2;
    const sx1 = sx0 + 5;
    const cx1 = Math.min(21, sx1 + 3);
    rect(sx1, 10, cx1 - sx1 + 1, 1, "h");
    rect(sx1, 11, cx1 - sx1 + 1, 2, "g");
    rect(sx1, 13, cx1 - sx1 + 1, 1, "G");
    for (let y = 7; y <= 16; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if ((y === 7 || y === 16) && x === sx1) continue;
        let k = "g";
        if (y === 7) k = x < sx1 - 1 ? "m" : "h";
        else if (y === 8) k = "h";
        else if (y === 15 || y === 16) k = "G";
        px(x, y, k);
      }
    }
    rect(sx0 - 1, 7, 1, 10, "s");
    px(sx0 - 1, 7, "M"); px(sx0 - 1, 16, "S");
    if (gap > 0) {
      px(sx0 - 1, 10, "d");
      px(sx0 - 1, 13, "d");
      px(mid, 11, "A");
    }

    // Snap seam flash + crisp amber-gold sparks shooting up & down (stay inside y=[3..20] -> 75%!)
    if (gap === 0 && spark > 0.1) {
      for (let y = 7; y <= 16; y++) {
        px(mid, y, spark > 0.5 ? "w" : "y");
        px(mid + 1, y, "y");
      }
      const d = 2 + Math.round((1 - spark) * 1.4);
      for (const sgn of [-1, 1]) {
        const sy = (sgn < 0 ? 6 : 17) + sgn * d;
        px(mid, sy, "y");
        px(mid, sy - sgn, "A");
        px(mid - 2, sy - sgn, "A");
        px(mid + 2, sy - sgn, "A");
        px(mid - 3, sy, "y");
        px(mid + 3, sy, "y");
      }
    }
    return canvas;
  };
})();
return apiconnect_8bit;
},
function(){
const pluginmodule_8bit = (() => {
  // プラグイン拡張　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163e98", b: "#2476e4", l: "#52b6ff", i: "#b0e8ff", // blue male puzzle
    G: "#10522e", g: "#1e9c4e", h: "#4ee272", m: "#aefcbe", // green female puzzle
    s: "#303e58", S: "#8a9cba", // lamp base
    u: "#164e34", L: "#52f886", w: "#f4fff6", // LED unlit/lit/core
    d: "#142038", // crisp seam
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Frame 0: snapped together, green connection lamp brightly lit
    const p = ((t + 22) % N) / N;

    let gap = 0;
    let ledGlow = 0;
    if (p < 0.24) gap = 2;
    else if (p < 0.38) gap = Math.round(2 * (1 - (p - 0.24) / 0.14));
    else if (p < 0.72) {
      gap = 0;
      ledGlow = Math.sin(((p - 0.38) / 0.34) * Math.PI);
    } else {
      gap = Math.round(2 * Math.min(1, (p - 0.72) / 0.18));
    }

    // Small connection LED lamp perched above seam
    px(9, 6, "S"); px(10, 6, "s"); px(11, 6, "s"); px(12, 6, "s");
    for (let y = 3; y <= 5; y++) {
      for (let x = 9; x <= 12; x++) {
        if (y === 3 && (x === 9 || x === 12)) continue;
        let k = ledGlow > 0.2 ? "L" : "u";
        if (ledGlow > 0.2 && (x === 10 || x === 11) && y === 4) k = "w";
        else if (ledGlow <= 0.2 && x === 10 && y === 4) k = "h";
        px(x, y, k);
      }
    }
    if (ledGlow > 0.45) {
      px(7, 3, "g"); px(6, 2, "L");
      px(14, 3, "g"); px(15, 2, "L");
      px(10, 1, "g"); px(11, 1, "L");
    }

    const y0 = 7, y1 = 18;
    const cy = 12.5;

    // Right green female puzzle block with circular left notch
    const gx0 = 11 + Math.ceil(gap * 0.5);
    const gx1 = gx0 + 7;
    for (let y = y0; y <= y1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        if ((y === y0 || y === y1) && (x === gx0 || x === gx1)) continue;
        const inNotch = Math.hypot(x - (gx0 + 0.5), y - cy) < 2.6 && x < gx0 + 3;
        if (inNotch) continue;
        let k = "g";
        if (y === y0) k = (x < gx1 - 1) ? "m" : "h";
        else if (y === y0 + 1) k = "h";
        else if (y === y1 || x === gx1) k = "G";
        px(x, y, k);
      }
    }

    // Left blue male puzzle block with right circular knob
    const bx1 = 10 - Math.floor(gap * 0.5);
    const bx0 = bx1 - 7;
    for (let y = y0; y <= y1; y++) {
      for (let x = bx0; x <= bx1 + 3; x++) {
        const inBody = x <= bx1 && !((y === y0 || y === y1) && (x === bx0 || x === bx1));
        const inKnob = x > bx1 && Math.hypot(x - (bx1 + 1.2), y - cy) <= 2.3;
        if (!inBody && !inKnob) continue;
        let k = "b";
        if (inBody) {
          if (y === y0) k = (x > bx0 + 1) ? "i" : "l";
          else if (y === y0 + 1 || x === bx0) k = "l";
          else if (y === y1) k = "B";
        } else {
          k = (y < cy) ? "l" : (y > cy + 1 ? "B" : "b");
          if (x === bx1 + 1 && y === 11) k = "i";
        }
        px(x, y, k);
      }
    }

    // Crisp seam line between blocks when interlocked
    if (gap === 0) {
      for (let y = y0 + 1; y <= y1 - 1; y++) {
        if (Math.abs(y - cy) > 2.5) px(11, y, "d");
      }
    }
    return canvas;
  };
})();
return pluginmodule_8bit;
},
function(){
const toolbridge_8bit = (() => {
  // ツール連携　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163c94", b: "#2476e4", l: "#52b6ff", i: "#a8e6ff", // blue gear
    G: "#0e4e2c", g: "#1c9e4e", h: "#4ce070", m: "#96f8aa", // green wrench
    A: "#167cc8", c: "#44caff", w: "#ffffff", // cyan arc + white bead
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function arcPt(u) {
    return [7 + u * 10, 9.0 - Math.sin(u * Math.PI) * 5.2];
  }

  // Crisp hand-pixelled 8-tooth gear frames (rocking gently)
  const gearA = [
    "...ll...",
    ".l.lb.b.",
    ".lbbbBB.",
    "llB..bBB",
    "lbB..bBB",
    ".bBBBBb.",
    ".B.BB.B.",
    "...BB...",
  ];
  const gearB = [
    "..ll.b..",
    "..lbbB..",
    "llbbbBBb",
    ".lB..bB.",
    ".bB..bB.",
    "lbBBBBBB",
    "..BBBB..",
    "..B..B..",
  ];

  // Crisp hand-pixelled angled open-end green spanner wrench
  const wrench = [
    ".h..h...",
    "hg.hh...",
    "hgggG...",
    ".gggG...",
    "..gggG..",
    "...gggG.",
    "....ggGG",
    ".....gGG",
    "......GG",
  ];

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        if (r[i] !== ".") px(x + i, y + j, r[i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;

    // Connecting cyan arc above gear & wrench
    for (let i = 0; i <= 40; i++) {
      const [x, y] = arcPt(i / 40);
      const rx = Math.round(x), ry = Math.round(y);
      px(rx, ry, "c");
      px(rx, ry + 1, "A");
    }
    px(6, 9, "c"); px(7, 9, "A");
    px(17, 9, "c"); px(18, 9, "A");

    // White light bead gliding smoothly back and forth along arc
    const beadU = 0.5 + 0.45 * Math.sin(u);
    const dir = Math.cos(u) >= 0 ? -1 : 1;
    for (let lag = 3; lag >= 0; lag--) {
      const lu = Math.max(0.02, Math.min(0.98, beadU + dir * lag * 0.07));
      const [bx, by] = arcPt(lu);
      const rx = Math.round(bx), ry = Math.round(by);
      px(rx, ry, lag < 2 ? "w" : "i");
      if (lag === 0) px(rx, ry - 1, "c");
    }

    // Left blue rocking gear (2 crisp phases)
    const g = Math.sin(u) >= 0 ? gearA : gearB;
    paint(g, 3, 11);
    // Right green spanner wrench
    paint(wrench, 13, 11);
    return canvas;
  };
})();
return toolbridge_8bit;
},
function(){
const eventhook_8bit = (() => {
  // イベント通知連携　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    B: "#163a94", b: "#2476e4", l: "#52b6ff", // blue ring
    d: "#141d36", // crisp inner ring/bolt seam
    A: "#b8640a", y: "#ee9e16", g: "#ffde44", Y: "#ffffdc", // bold golden bolt
    u: "#3a4f7a", c: "#28a6f2", i: "#7ed8ff", w: "#ffffff", // output wires & glowing nodes
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function line(x0, y0, x1, y1, k) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      px(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u), k);
    }
  }

  function dotNode(cx, cy, lit, peak) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.2) continue;
        let k = "b";
        if (lit) {
          k = peak ? (d < 1.0 ? "w" : "g") : (d < 1.0 ? "w" : "c");
        } else {
          k = dy < -0.5 ? "l" : (dy > 0.8 ? "B" : "b");
        }
        px(cx + dx, cy + dy, k);
      }
    }
  }

  const boltFull = [
    [8, 3], [9, 3], [10, 3],
    [7, 4], [8, 4], [9, 4],
    [6, 5], [7, 5], [8, 5], [9, 5],
    [6, 6], [7, 6], [8, 6],
    [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [11, 7],
    [4, 8], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8],
    [7, 9], [8, 9], [9, 9],
    [6, 10], [7, 10], [8, 10],
    [6, 11], [7, 11],
    [5, 12], [6, 12],
    [5, 13],
  ];
  const boltSet = new Set(boltFull.map(([x, y]) => `${x},${y + 2}`));

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = ((t + 8) % N) / N;
    const flash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) : 0;

    // 1. Fan-out wires to three output dots
    const outs = [[19, 5], [20, 11], [19, 17]];
    const starts = [0.16, 0.28, 0.40];
    for (let i = 0; i < 3; i++) {
      const lit = p >= starts[i] && p < 0.78;
      line(12, 11, outs[i][0], outs[i][1], lit ? "c" : "u");
    }

    // 2. Central vivid blue ring
    const cx = 8, cy = 11.5;
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 14; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < 3.4 || r > 5.7) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / 5.7;
        let k = "b";
        if (lit > 0.28) k = "l";
        else if (lit < -0.25) k = "B";
        px(x, y, k);
      }
    }

    // Thin dark seam border behind bolt where it crosses ring
    for (const [bx, by] of boltFull) {
      const py = by + 2;
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = bx + ox, ny = py + oy;
        if (!boltSet.has(`${nx},${ny}`) && Math.hypot(nx - cx, ny - cy) >= 3.4 && Math.hypot(nx - cx, ny - cy) <= 5.7) {
          px(nx, ny, "d");
        }
      }
    }

    // 3. Rich golden lightning bolt piercing ring
    for (const [bx, by] of boltFull) {
      let k = "g";
      if (flash > 0.65 && by >= 5 && by <= 8 && bx >= 6 && bx <= 8) k = "Y";
      else if (by >= 11 || bx >= 10) k = "A";
      else if (by >= 9 || bx <= 5) k = "y";
      px(bx, by + 2, k);
    }

    // Lower-right blue ring arc overlapping lower waist for 3D thread look
    for (let y = 13; y <= 17; y++) {
      for (let x = 8; x <= 13; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r >= 3.4 && r <= 5.7 && dx > 0 && dy > 2) {
          px(x, y, dy > 4.2 ? "B" : (r < 4.2 ? "l" : "b"));
        }
      }
    }

    // 4. Three output dots lighting top -> middle -> bottom
    for (let i = 0; i < 3; i++) {
      const lit = p >= starts[i] && p < 0.78;
      const peak = p >= starts[i] && p < starts[i] + 0.14;
      dotNode(outs[i][0], outs[i][1], lit, peak);
    }
    return canvas;
  };
})();
return eventhook_8bit;
}
]);
