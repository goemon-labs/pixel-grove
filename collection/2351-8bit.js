window.pixelBatch("2351-8bit",[
function(){
const abtesting_8bit = (() => {
  // AB比較テスト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    // Stand / seesaw
    s: "#3e4d73", m: "#6c80ab", h: "#9eb2d6",
    // Left blue card
    b: "#1a4aa8", B: "#2876e8", c: "#70bfff", w: "#eef6ff", p: "#8cb6e8",
    // Right orange card
    o: "#a43e14", O: "#ec7420", q: "#ffaa48", W: "#fff5e6", r: "#f0b678",
    // Golden star (rich warm gold edges so silhouette pops on light bg)
    g: "#b86b08", y: "#ec9c14", Y: "#ffd82e", k: "#fff6a8"
  };

  function px(x, y, ch) {
    if (!ch || ch === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function card(x0, y0, theme) {
    const lip = theme ? "o" : "b";
    const hdr = theme ? "O" : "B";
    const top = theme ? "q" : "c";
    const face = theme ? "W" : "w";
    const bar = theme ? "r" : "p";
    const rows = [
      "TTTTTT",
      "HHHHHH",
      "FFFFFF",
      "FHHFFF",
      "FHHFFF",
      "FBBBBF",
      "FBBFFF",
      "FFFFFF",
      "LLLLLL"
    ];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < 6; i++) {
        const k = rows[j][i];
        const ch = k === "T" ? top : k === "H" ? hdr : k === "F" ? face : k === "B" ? bar : lip;
        px(x0 + i, y0 + j, ch);
      }
    }
    // Slight bevel shade on right edge so pale face stays crisp on light bg
    for (let j = 2; j < 8; j++) px(x0 + 5, y0 + j, theme ? "q" : "c");
  }

  function star(cx, cy, big, gleam) {
    const core = gleam > 0.55 ? "k" : "Y";
    const edge = gleam > 0.55 ? "Y" : "y";
    if (big) {
      px(cx, cy - 2, core);
      px(cx - 1, cy - 1, edge); px(cx, cy - 1, "k"); px(cx + 1, cy - 1, edge);
      px(cx - 2, cy, edge); px(cx - 1, cy, core); px(cx, cy, "k"); px(cx + 1, cy, core); px(cx + 2, cy, edge);
      px(cx - 1, cy + 1, edge); px(cx, cy + 1, edge); px(cx + 1, cy + 1, "g");
      px(cx - 1, cy + 2, "g"); px(cx + 1, cy + 2, "g");
    } else {
      px(cx, cy - 2, core);
      px(cx - 1, cy - 1, "k"); px(cx, cy - 1, core); px(cx + 1, cy - 1, edge);
      px(cx - 2, cy, edge); px(cx - 1, cy, core); px(cx, cy, core); px(cx + 1, cy, edge); px(cx + 2, cy, "g");
      px(cx - 1, cy + 1, "g"); px(cx, cy + 1, edge); px(cx + 1, cy + 1, "g");
      px(cx - 1, cy + 2, "g"); px(cx + 1, cy + 2, "g");
    }
    if (gleam > 0.55 && cx + 3 <= S - 2 && cy - 2 >= 1) {
      px(cx + 3, cy - 2, "k");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.cos(ph); // frame=0: left low, right lifted
    const ldy = Math.round(tilt);
    const rdy = -ldy;

    // Seesaw beam
    for (let x = 3; x <= 18; x++) {
      const f = (x - 10.5) / 7.5;
      const by = Math.round(17 + f * tilt * 1.15);
      px(x, by, x < 11 ? "h" : "m");
      px(x, by + 1, "s");
    }

    // Triangular fulcrum stand
    px(10, 17, "h"); px(11, 17, "m");
    px(9, 18, "h"); px(10, 18, "m"); px(11, 18, "m"); px(12, 18, "s");
    px(8, 19, "h"); px(9, 19, "m"); px(10, 19, "s"); px(11, 19, "s"); px(12, 19, "s"); px(13, 19, "s");

    // Left blue card & right orange card seated cleanly on seesaw beam
    card(3, 8 + ldy, 0);
    card(13, 6 + rdy, 1);

    // Golden winning star bouncing above right card
    const win = 0.5 + 0.5 * tilt;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * win);
    const sy = 3 + rdy - (win > 0.6 && bounce > 0 ? 1 : 0);
    star(16, Math.max(3, sy), win > 0.45, win);

    return canvas;
  };
})();
return abtesting_8bit;
},
function(){
const kanbanboard_8bit = (() => {
  // カンバンボード　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d: "#141d38", n: "#233362", h: "#4862a4",
    l: "#0e152c", s: "#070b1a",
    t0: "#4884dc", t1: "#36b4a6", t2: "#44c872",
    c0: "#1466a8", c1: "#32a4ea", c2: "#8ee4ff", w: "#f2fdff"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x0, y0, w, h, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x0, y0, w, h);
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function card(x, y, lit) {
    rect(x, y, 3, 1, lit ? "w" : "c2");
    rect(x, y + 1, 3, 1, lit ? "c2" : "c1");
    rect(x, y + 2, 3, 1, "c0");
    px(x + 1, y + 1, lit ? "w" : "c1");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    // Offset matching 16bit so frame=0 shows card mid-flight
    const u = ((t / N) + 0.14) % 1;

    // Outer rounded navy board x=2..19 (18px = 81.8%), y=4..17 (14px)
    rect(3, 4, 16, 14, "n");
    rect(2, 5, 18, 12, "n");
    rect(3, 4, 16, 1, "h");
    rect(3, 17, 16, 1, "d");
    rect(2, 16, 18, 1, "d");

    // 3 vertical recessed lanes: x=3..6, x=9..12, x=15..18
    const lanes = [3, 9, 15];
    const heads = ["t0", "t1", "t2"];
    for (let i = 0; i < 3; i++) {
      const lx = lanes[i];
      rect(lx, 6, 4, 10, "l");
      rect(lx, 6, 4, 1, heads[i]);
    }

    // Two static cards (mid bottom, right top)
    card(9, 12, false);
    card(15, 8, false);

    // Moving card: left lane (3,8) -> mid lane (9,8) -> back
    let mv = 0, lift = 0;
    if (u < 0.08) { mv = 0; lift = 0; }
    else if (u < 0.36) { const p = (u - 0.08) / 0.28; mv = ease(p); lift = Math.sin(p * Math.PI); }
    else if (u < 0.56) { mv = 1; lift = 0; }
    else if (u < 0.84) { const p = (u - 0.56) / 0.28; mv = 1 - ease(p); lift = Math.sin(p * Math.PI); }

    const cx = Math.round(3 + mv * 6);
    const cy = Math.round(8 - lift * 2);
    if (lift > 0.25) {
      rect(cx, cy + 2, 3, 2, "s");
    }
    card(cx, cy, lift > 0.35);

    return canvas;
  };
})();
return kanbanboard_8bit;
},
function(){
const timelineview_8bit = (() => {
  // タイムライン表示　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#18409e", b1: "#2674e8", b2: "#6cc2ff", w: "#ffffff",
    o0: "#a43216", o1: "#ea6228", o2: "#ffa862",
    g0: "#106834", g1: "#26bc5c", g2: "#78ee98",
    y0: "#aa6a0e", y1: "#eba818", y2: "#ffe45c"
  };

  function rect(x, y, w, h, ch) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, w, h);
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function band(x0, y0, maxW, prog, lo, mid, hi, glow) {
    const w = Math.round(maxW * prog);
    if (w < 1) return;
    rect(x0, y0, w, 1, glow > 0.45 ? "w" : hi);
    rect(x0, y0 + 1, w, 1, glow > 0.7 ? hi : mid);
    rect(x0, y0 + 2, w, 1, lo);
    if (prog > 0.08 && prog < 0.99) rect(x0 + w - 1, y0, 1, 2, "w");
  }

  function node(cx, cy, lit) {
    rect(cx - 1, cy - 1, 3, 3, lit > 0.35 ? "w" : "b1");
    rect(cx - 1, cy - 2, 3, 1, "b2");
    rect(cx - 1, cy + 2, 3, 1, "b0");
    rect(cx, cy - 1, 1, 1, lit > 0.25 ? "w" : "b2");
    rect(cx + 1, cy + 1, 1, 1, "b0");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.68) % 1;

    let p0, p1, p2, g0 = 0, g1 = 0, g2 = 0;
    if (u < 0.24) { p0 = ease(u / 0.18); p1 = 0; p2 = 0; g0 = p0 > 0.5 ? 0.8 : 0.4; }
    else if (u < 0.46) { p0 = 1; p1 = ease((u - 0.24) / 0.18); p2 = 0; g1 = p1 > 0.5 ? 0.8 : 0.4; }
    else if (u < 0.66) { p0 = 1; p1 = 1; p2 = ease((u - 0.46) / 0.18); g2 = p2 > 0.5 ? 0.8 : 0.4; }
    else if (u < 0.84) { p0 = 1; p1 = 1; p2 = 1; g0 = g1 = g2 = Math.sin(((u - 0.66) / 0.18) * Math.PI); }
    else { const k = 1 - ease((u - 0.84) / 0.16); p0 = p1 = p2 = k; }

    // Vertical stems
    if (p0 > 0.05) rect(5, 7, 1, 3, g0 > 0.45 ? "w" : "b1");
    if (p1 > 0.05) rect(11, 13, 1, 3, g1 > 0.45 ? "w" : "b1");
    if (p2 > 0.05) rect(17, 7, 1, 3, g2 > 0.45 ? "w" : "b1");

    // 3 staggered color bands
    band(3, 4, 8, p0, "o0", "o1", "o2", g0);
    band(7, 16, 9, p1, "g0", "g1", "g2", g1);
    band(13, 4, 7, p2, "y0", "y1", "y2", g2);

    // Horizontal blue timeline axis x=2..20 (19px = 82.6%)
    rect(2, 10, 19, 1, "b2");
    rect(2, 11, 19, 1, "b1");
    rect(2, 12, 19, 1, "b0");

    // 3 circular timeline nodes
    node(5, 11, g0);
    node(11, 11, g1);
    node(17, 11, g2);

    return canvas;
  };
})();
return timelineview_8bit;
},
function(){
const ganttbars_8bit = (() => {
  // スケジュール帯　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d0: "#7a90b6", d1: "#b8cce4",
    b0: "#1a429e", b1: "#287ee8", b2: "#70c4ff",
    g0: "#126834", g1: "#26bc5a", g2: "#7ef29c",
    o0: "#a64212", o1: "#ee7420", o2: "#ffbc5a",
    w: "#ffffff"
  };

  function rect(x, y, w, h, ch) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, w, h);
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function bar(x0, y0, w, lo, mid, hi, flash, growing) {
    if (w < 2) return;
    rect(x0, y0, w, 1, flash > 0.4 ? "w" : hi);
    rect(x0, y0 + 1, w, 1, flash > 0.65 ? hi : mid);
    rect(x0, y0 + 2, w, 1, lo);
    if (growing) rect(x0 + w - 1, y0, 1, 2, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.68) % 1;

    // 4 thin vertical divider guide lines (y=3..18 -> 16px = 72.7%)
    const guides = [4, 9, 13, 18];
    for (const gx of guides) {
      rect(gx, 3, 1, 16, "d0");
      rect(gx - 1, 3, 1, 16, "d1");
    }

    let p0, p1, p2, flash = 0;
    if (u < 0.22) { p0 = ease(u / 0.19); p1 = 0; p2 = 0; }
    else if (u < 0.44) { p0 = 1; p1 = ease((u - 0.22) / 0.19); p2 = 0; }
    else if (u < 0.66) { p0 = 1; p1 = 1; p2 = ease((u - 0.44) / 0.19); }
    else if (u < 0.85) { p0 = 1; p1 = 1; p2 = 1; flash = Math.sin(((u - 0.66) / 0.19) * Math.PI); }
    else { const k = 1 - ease((u - 0.85) / 0.15); p0 = p1 = p2 = k; }

    // 3 staggered colored bars spanning x=2..19 (18px = 81.8%)
    if (p0 > 0.08) bar(2, 4, Math.max(2, Math.round(11 * p0)), "b0", "b1", "b2", flash, p0 < 0.99);
    if (p1 > 0.08) bar(6, 9, Math.max(2, Math.round(11 * p1)), "g0", "g1", "g2", flash, p1 < 0.99);
    if (p2 > 0.08) bar(9, 14, Math.max(2, Math.round(11 * p2)), "o0", "o1", "o2", flash, p2 < 0.99);

    return canvas;
  };
})();
return ganttbars_8bit;
},
function(){
const heatmapgrid_8bit = (() => {
  // ヒートマップ　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // 12-step discrete heat palette cycle: pale blue -> yellow-green -> orange -> vivid red
  const RAMPS = [
    ["#76c4f8", "#3d85c6", "#b6e6ff"], // 0: cool blue
    ["#6cd0d8", "#318a96", "#b0f2f6"], // 1: cyan
    ["#6ad89c", "#2d925d", "#b4f6cf"], // 2: mint green
    ["#80e060", "#429628", "#c2f8a8"], // 3: yellow-green
    ["#b8dc46", "#749218", "#e2f692"], // 4: lime
    ["#f0d036", "#a88412", "#fff096"], // 5: yellow
    ["#fca830", "#ae6210", "#ffd688"], // 6: orange
    ["#f6782c", "#a83c10", "#ffb884"], // 7: deep orange
    ["#ea463c", "#981e1a", "#ff9e98"], // 8: vivid red
    ["#dc446c", "#8e1c3e", "#fa9eb6"], // 9: coral-magenta
    ["#b068b8", "#6e3276", "#e0b4e8"], // 10: soft violet
    ["#889ce4", "#485ca4", "#c6d4ff"], // 11: periwinkle
  ];

  function tile(x0, y0, ramp) {
    const [mid, lo, hi] = ramp;
    ctx.fillStyle = mid;
    ctx.fillRect(x0 + 1, y0, 3, 5);
    ctx.fillRect(x0, y0 + 1, 5, 3);
    ctx.fillStyle = lo;
    ctx.fillRect(x0 + 1, y0 + 4, 3, 1);
    ctx.fillRect(x0 + 4, y0 + 1, 1, 3);
    ctx.fillStyle = hi;
    ctx.fillRect(x0 + 1, y0, 2, 1);
    ctx.fillRect(x0 + 1, y0 + 1, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 3x3 rounded squares, NO outer frame, NO numbers: x=2..18 (17px = 81.0%)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const wave = (((r + c) / 4) * 0.72 + t / N) % 1;
        const idx = Math.floor(wave * RAMPS.length) % RAMPS.length;
        tile(2 + c * 6, 2 + r * 6, RAMPS[idx]);
      }
    }

    return canvas;
  };
})();
return heatmapgrid_8bit;
},
function(){
const areachart_8bit = (() => {
  // 推移エリアグラフ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    bdr: "#7d98bf", bg: "#e2edf8", gl: "#c0d4eb",
    a0: "#1a429c", a1: "#287ee8",
    f0: "#7cd0fa", f1: "#a6e2fc",
    l0: "#1a62cc", l1: "#3096f4", l2: "#9ee6ff",
    w: "#ffffff"
  };

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // Crisp rounded chart backing x=2..19 (18px = 81.8%), y=3..18
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(3, 3, 16, 16);
    ctx.fillRect(2, 4, 18, 14);
    // Subtle bottom-right edge so light panel stands out on #dee5f0
    ctx.fillStyle = PAL.bdr;
    ctx.fillRect(3, 18, 16, 1);
    ctx.fillRect(19, 4, 1, 14);
    ctx.fillRect(2, 17, 1, 1);
    ctx.fillRect(19, 17, 1, 1);

    // Subtle horizontal guide lines
    ctx.fillStyle = PAL.gl;
    ctx.fillRect(4, 7, 14, 1);
    ctx.fillRect(4, 11, 14, 1);

    // Two undulating mountain peaks
    const p1x = 8, p1y = 6.5 - Math.sin(ph) * 2.0;
    const p2x = 14.5, p2y = 7.5 + Math.sin(ph) * 2.0;
    const baseY = 15;
    const g1 = Math.max(0, Math.cos(ph));
    const g2 = Math.max(0, -Math.cos(ph));

    for (let x = 4; x <= 18; x++) {
      const m1 = Math.exp(-Math.pow((x - p1x) / 3.2, 2)) * (baseY - p1y);
      const m2 = Math.exp(-Math.pow((x - p2x) / 3.2, 2)) * (baseY - p2y);
      const cy = Math.round(baseY - Math.max(m1, m2, (m1 + m2) * 0.65));
      for (let y = Math.max(4, cy); y <= baseY; y++) {
        if (y === cy) px(x, y, "l1");
        else if (y === cy + 1) px(x, y, "l2");
        else px(x, y, y < baseY - 3 ? "f0" : "f1");
      }
    }

    // Blue L-axis (x=3, y=5..16 and y=16, x=3..18)
    ctx.fillStyle = PAL.a1;
    ctx.fillRect(3, 5, 1, 11);
    ctx.fillRect(3, 16, 15, 1);
    ctx.fillStyle = PAL.a0;
    ctx.fillRect(3, 16, 1, 1);
    ctx.fillRect(18, 16, 1, 1);

    // Peak markers alternating white glow
    const peaks = [
      { x: Math.round(p1x), y: Math.max(5, Math.round(p1y)), g: g1 },
      { x: Math.round(p2x), y: Math.max(5, Math.round(p2y)), g: g2 }
    ];
    for (const pk of peaks) {
      if (pk.g > 0.35) {
        px(pk.x, pk.y, "w");
        px(pk.x - 1, pk.y, "l2");
        px(pk.x + 1, pk.y, "l2");
        px(pk.x, pk.y - 1, "w");
        px(pk.x, pk.y + 1, "l1");
      } else {
        px(pk.x, pk.y, "l0");
        px(pk.x, pk.y - 1, "l1");
      }
    }

    return canvas;
  };
})();
return areachart_8bit;
},
function(){
const scatterchart_8bit = (() => {
  // 散布図グラフ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    a0: "#1a429c", a1: "#287ee8", a2: "#70c6ff",
    g: "#c2d2e8",
    b0: "#1646a6", b1: "#2c86ee", b2: "#7cd0ff",
    o0: "#a43e14", o1: "#ee7622", o2: "#ffc462",
    w: "#ffffff"
  };

  const DOTS = [
    { x: 7, y: 14, o: 0, p: 0 },
    { x: 10, y: 10, o: 0, p: 2 },
    { x: 14, y: 5, o: 0, p: 4 },
    { x: 11, y: 13, o: 1, p: 1 },
    { x: 14, y: 9, o: 1, p: 3 },
    { x: 17, y: 6, o: 1, p: 5 }
  ];

  function px(x, y, ch) {
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const drift = 0.5 - 0.5 * Math.cos(ph);

    // Subtle dotted inner guide lines
    for (const gy of [7, 11, 14]) {
      for (let x = 6; x <= 18; x += 3) px(x, gy, "g");
    }
    for (const gx of [8, 12, 16]) {
      for (let y = 4; y <= 16; y += 3) px(gx, y, "g");
    }

    // Blue L-axis x=2..19, y=2..19 (18px = 81.8%)
    ctx.fillStyle = PAL.a1;
    ctx.fillRect(2, 3, 2, 16);
    ctx.fillRect(2, 17, 17, 2);
    ctx.fillStyle = PAL.a2;
    ctx.fillRect(2, 2, 1, 16);
    ctx.fillRect(2, 17, 17, 1);
    ctx.fillStyle = PAL.a0;
    ctx.fillRect(3, 18, 16, 1);
    px(19, 18, "a1");
    px(3, 2, "a1");

    // 6 glossy blue & orange dots drifting slightly top-right & blinking
    for (const d of DOTS) {
      const tx = Math.round(d.x + (16 - d.x) * 0.2 * drift);
      const ty = Math.round(d.y + (6 - d.y) * 0.2 * drift);
      let dp = Math.abs((t / N) - (d.p / 6));
      dp = Math.min(dp, 1 - dp);
      const gleam = dp < 0.13;
      const hi = gleam ? "w" : (d.o ? "o2" : "b2");
      const mid = gleam ? (d.o ? "o2" : "b2") : (d.o ? "o1" : "b1");
      const lo = d.o ? "o0" : "b0";
      px(tx, ty, hi);
      px(tx + 1, ty, mid);
      px(tx, ty + 1, mid);
      px(tx + 1, ty + 1, lo);
    }

    return canvas;
  };
})();
return scatterchart_8bit;
},
function(){
const roadmapflag_8bit = (() => {
  // ロードマップ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#163b92", b1: "#2672e0", b2: "#6cc0ff", c: "#c4f0ff", w: "#ffffff",
    g0: "#b87410", g1: "#ffd23c", g2: "#fff6a8",
    p0: "#58688a", p1: "#bccce6",
    r0: "#9c1e2a", r1: "#e63644", r2: "#ff7c7c"
  };

  // Smooth S-curve path bottom-left (3,18) -> top-right (16,8)
  const SAMPLES = 48;
  const pts = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const s = i / SAMPLES, u = 1 - s;
    const x = u * u * u * 3 + 3 * u * u * s * 18 + 3 * u * s * s * 3 + s * s * s * 16;
    const y = u * u * u * 18 + 3 * u * u * s * 17 + 3 * u * s * s * 9 + s * s * s * 8;
    pts.push([Math.round(x), Math.round(y)]);
  }

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.58) % 1;

    // 1. Thick blue S-curve road
    for (let i = 0; i <= SAMPLES; i++) {
      const [x, y] = pts[i];
      px(x, y + 1, "b0");
      px(x + 1, y + 1, "b0");
    }
    for (let i = 0; i <= SAMPLES; i++) {
      const [x, y] = pts[i];
      px(x, y, "b1");
      px(x + 1, y, "b1");
      px(x, y - 1, "b2");
    }
    // Dashed cyan centerline
    for (let i = 4; i < SAMPLES - 4; i += 6) {
      px(pts[i][0], pts[i][1], "c");
    }

    // 2. Two gold milestone dots along path (2x2 crisp)
    const m1 = pts[Math.round(SAMPLES * 0.34)];
    const m2 = pts[Math.round(SAMPLES * 0.68)];
    for (const [mx, my] of [m1, m2]) {
      px(mx, my - 1, "g2"); px(mx + 1, my - 1, "g1");
      px(mx, my, "g1"); px(mx + 1, my, "g0");
    }

    // 3. White glowing orb gliding along S-curve
    const head = Math.min(SAMPLES, Math.floor(u * (SAMPLES + 4)));
    for (let k = 4; k >= 1; k--) {
      const ti = head - k * 2;
      if (ti >= 0) px(pts[ti][0], pts[ti][1], k <= 2 ? "c" : "b2");
    }
    const [hx, hy] = pts[head];
    px(hx, hy, "w");
    px(hx + 1, hy, "c");

    // 4. Upright flagpole & waving red pennant at top-right (16, 8)
    const arrive = u > 0.85 ? 1 : 0;
    const wave = Math.sin((t / N) * Math.PI * 4) > 0.3 ? 1 : 0;
    for (let y = 3; y <= 8; y++) {
      px(16, y, y < 5 ? "p1" : "p0");
    }
    px(16, 2, "g2");
    px(16, 8, "p0"); px(17, 8, "p0");

    // Red triangular flag pointing right (x=17..20)
    const fy = 3 - arrive;
    px(17, fy, "r2"); px(17, fy + 1, "r1"); px(17, fy + 2, "r1"); px(17, fy + 3, "r0");
    px(18, fy + 1, "r2"); px(18, fy + 2, "r1");
    px(19, fy + 1 + wave, "r1"); px(19, fy + 2, wave ? "r0" : "r1");
    px(20, fy + 1 + wave, arrive ? "r2" : "r1");

    return canvas;
  };
})();
return roadmapflag_8bit;
},
function(){
const sprintcycle_8bit = (() => {
  // スプリント反復　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#14388e", b1: "#2470dc", b2: "#62baff", c: "#bef0ff", w: "#ffffff",
    y0: "#b8680a", y1: "#f0a414", y2: "#ffdc36", y3: "#ffffc8"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.25) % 1;
    const cx = 10, cy = 10, R = 6.3;

    // Head angle moving clockwise along the loop (0..0.78) then tail (0.78..1.0)
    const onLoop = u < 0.78;
    const headAng = Math.PI * 0.5 + (Math.min(0.78, u) / 0.78) * Math.PI * 2;
    const tailX = 10 + ((u - 0.78) / 0.22) * 10;

    // 1. Smooth circular blue loop
    for (let y = 2; y <= 18; y++) {
      for (let x = 2; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - R) > 1.15) continue;
        let ch = dy > 3 ? "b0" : dy < -2 ? "b2" : "b1";
        if (onLoop) {
          const a = Math.atan2(dy, dx);
          const tr = angDiff(a, headAng);
          if (tr <= 0 && tr > -0.35) ch = "w";
          else if (tr <= 0 && tr > -0.95) ch = "c";
        }
        px(x, y, ch);
      }
    }

    // 2. Straight bottom extension right to arrowhead (x=10..19, y=15..17)
    for (let x = 10; x <= 18; x++) {
      let chTop = "b2", chMid = "b1";
      if (!onLoop && Math.abs(x - tailX) < 1.5) { chTop = "w"; chMid = "c"; }
      else if (!onLoop && x < tailX && tailX - x < 3.5) { chTop = "c"; }
      px(x, 15, chTop);
      px(x, 16, chMid);
      px(x, 17, "b0");
    }

    // Bold right-pointing arrowhead (tip x=20 -> span x=2..20 = 19px = 82.6%)
    px(17, 14, "b2"); px(17, 15, "b2"); px(17, 16, "b1"); px(17, 17, "b0"); px(17, 18, "b0");
    px(18, 15, "b2"); px(18, 16, "b1"); px(18, 17, "b0");
    px(19, 16, !onLoop && tailX > 18 ? "w" : "b2"); px(19, 17, "b0");
    px(20, 16, "b1");

    // 3. Center crisp golden lightning bolt flashing when pulse completes loop
    const flash = u > 0.68 && u < 0.96;
    const hi = flash ? "y3" : "y2";
    const mid = flash ? "y2" : "y1";
    const sh = flash ? "y1" : "y0";
    px(11, 7, hi);
    px(10, 8, hi); px(11, 8, mid);
    px(9, 9, hi); px(10, 9, mid); px(11, 9, sh);
    px(8, 10, mid); px(9, 10, mid); px(10, 10, mid); px(11, 10, mid); px(12, 10, sh);
    px(10, 11, mid); px(11, 11, sh);
    px(9, 12, mid); px(10, 12, sh);
    px(9, 13, sh);

    return canvas;
  };
})();
return sprintcycle_8bit;
},
function(){
const milestonegem_8bit = (() => {
  // マイルストーン　12fps・48コマ
  const S = 23;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b0: "#163b96", b1: "#2674e2", b2: "#70c4ff", c: "#c2f0ff", w: "#ffffff",
    g0: "#9c560c", g1: "#d89216", g2: "#ffca2c", g3: "#fff298"
  };

  function px(x, y, ch) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;

    // 1. Horizontal blue line charging left -> right (x=2..20 -> 19px = 82.6%)
    const charge = u < 0.45 ? u / 0.45 : u < 0.85 ? 1 : Math.max(0, 1 - (u - 0.85) / 0.15);
    const cxCharge = 2 + charge * 18;
    for (let x = 2; x <= 20; x++) {
      const lit = x <= cxCharge;
      const head = Math.abs(x - cxCharge) < 1.2 && charge > 0.04 && charge < 0.99;
      px(x, 10, head ? "w" : lit ? "c" : "b2");
      px(x, 11, head ? "w" : lit ? "b2" : "b1");
      px(x, 12, lit ? "b1" : "b0");
    }
    // Rounded end caps
    px(2, 9, charge > 0.02 ? "c" : "b2"); px(2, 13, "b0");
    px(20, 9, charge > 0.96 ? "w" : "b2"); px(20, 13, "b0");

    // 2. Center golden faceted diamond spinning 360°
    let ang = 0, flash = 0;
    if (u >= 0.25 && u <= 0.65) {
      const sp = (u - 0.25) / 0.40;
      ang = sp * Math.PI * 2;
      flash = Math.sin(sp * Math.PI);
    } else if (u > 0.65 && u <= 0.82) {
      flash = 0.55 * (1 - (u - 0.65) / 0.17);
    }

    const cx = 11, cy = 11, hh = 7;
    const hw = Math.max(1, Math.round(6 * Math.abs(Math.cos(ang))));
    const side = Math.abs(Math.sin(ang)) > 0.35 ? 1 : 0;

    for (let dy = -hh; dy <= hh; dy++) {
      const ady = Math.abs(dy);
      const rowW = Math.round((1 - ady / (hh + 0.5)) * hw);
      for (let dx = -rowW; dx <= rowW; dx++) {
        let ch;
        if (flash > 0.65 && ady < 5) ch = "w";
        else if (dx <= 0 && dy <= 0) ch = flash > 0.35 ? "w" : (ady < 3 && dx === 0 ? "g3" : "g2");
        else if (dx > 0 && dy <= 0) ch = "g2";
        else if (dx <= 0 && dy > 0) ch = "g1";
        else ch = "g0";
        px(cx + dx, cy + dy, ch);
      }
      if (side && rowW > 0) px(cx + rowW + 1, cy + dy, "g0");
    }

    // Crisp sparkle star top-right when gleaming
    if (flash > 0.35) {
      px(17, 5, "w");
      if (flash > 0.65) {
        px(16, 5, "g3"); px(18, 5, "g3");
        px(17, 4, "g3"); px(17, 6, "g3");
      }
    }

    return canvas;
  };
})();
return milestonegem_8bit;
}
]);
