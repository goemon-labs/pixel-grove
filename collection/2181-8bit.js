window.pixelBatch("2181-8bit",[
function(){
const lotusleaf_8bit = (() => {
  // ハスの葉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#12422e", v: "#1a6e3e", g: "#36a648", l: "#6cd658",
    y: "#b8f27c", c: "#688c3e"
  };

  // 中心のくぼみから放射状に葉脈が伸びる丸いハスの葉
  const leaf = [
    ".....llyygyll.....",
    "...llgggygggygl...",
    "..lggvgggygggvgl..",
    ".lgvgvgllgllgvgvl.",
    "lgvgggllgcyllgvgvd",
    "lgyyyllccggllgyyyd",
    "lgvgggllgggglgvgvd",
    ".vgvgvgllgllgvgvd.",
    "..dvgvgggygggvgd..",
    "...dvddvgygvddd...",
    ".....dddvvvdd....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const cx = 10.5, cy = 10.5;
    for (let j = 0; j < leaf.length; j++) {
      const row = leaf[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const x = 2 + i;
        const y = 5 + j;
        const r = Math.hypot((x - cx) / 8.5, (y - cy) / 5.5);
        const wave = Math.sin(phase - r * 5.2);
        const dy = Math.round(wave * r * 0.65);
        if (wave > 0.6 && (ch === "g" || ch === "l")) ch = ch === "l" ? "y" : "l";
        dot(x, y + dy, ch);
      }
    }
    return canvas;
  };
})();
return lotusleaf_8bit;
},
function(){
const eucalyptus_8bit = (() => {
  // ユーカリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#6e2c2a", r: "#aa463c", d: "#326258", g: "#5c9e8a",
    l: "#9ed4bc", b: "#7aa4ba", w: "#c8e8e6"
  };

  // 対になる丸い葉の基準位置（根元→先）
  const pairs = [
    { x: 6,  y: 16, r: 2, lx: -3, ly: -2, rx: 3,  ry: 1 },
    { x: 9,  y: 13, r: 2, lx: -3, ly: -2, rx: 3,  ry: 1 },
    { x: 12, y: 9,  r: 2, lx: -3, ly: -2, rx: 3,  ry: 1 },
    { x: 15, y: 6,  r: 1, lx: -2, ly: -1, rx: 2,  ry: 1 }
  ];

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawLeaf(cx, cy, r, showBack) {
    const cMain = showBack ? "b" : "g";
    const cHi = showBack ? "w" : "l";
    const cSh = showBack ? "g" : "d";
    if (r === 1) {
      dot(cx, cy, cHi);
      dot(cx + 1, cy, cMain);
      dot(cx, cy + 1, cMain);
      dot(cx + 1, cy + 1, cSh);
      return;
    }
    dot(cx - 1, cy - 1, cHi); dot(cx, cy - 1, cHi); dot(cx + 1, cy - 1, cMain);
    dot(cx - 1, cy, cHi);     dot(cx, cy, cMain);   dot(cx + 1, cy, cSh);
    dot(cx - 1, cy + 1, cMain); dot(cx, cy + 1, cSh); dot(cx + 1, cy + 1, cSh);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;

    // 細い赤茶色の茎が先ほど大きく揺れる
    for (let k = 0; k <= 14; k++) {
      const u = k / 14;
      const sway = Math.round(Math.sin(phase - u * 1.4) * (u * u * 1.4));
      const sx = 5 + Math.round(u * 11) + sway;
      const sy = 18 - Math.round(u * 13);
      dot(sx, sy, k < 10 ? "r" : "h");
    }

    // 対になった銀緑の丸い葉が順に裏をのぞかせる
    for (let p = 0; p < pairs.length; p++) {
      const pr = pairs[p];
      const u = (p + 1) / pairs.length;
      const sway = Math.round(Math.sin(phase - u * 1.4) * (u * u * 1.4));
      const flipL = Math.cos(phase - p * 1.15 - 0.35) < -0.15;
      const flipR = Math.cos(phase - p * 1.15 - 1.25) < -0.15;
      drawLeaf(pr.x + pr.lx + sway, pr.y + pr.ly, pr.r, flipL);
      drawLeaf(pr.x + pr.rx + sway, pr.y + pr.ry, pr.r, flipR);
    }
    return canvas;
  };
})();
return eucalyptus_8bit;
},
function(){
const chameleonplant_8bit = (() => {
  // ドクダミ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    r: "#7d2c3a", d: "#124432", g: "#287c4a", l: "#5cb262",
    s: "#8ea4c4", q: "#c2d2e8", w: "#ffffff", o: "#d99a1e", y: "#ffde38"
  };

  const heart = [
    ".gg.gg.",
    "gllgllg",
    "gglgggd",
    ".gglgd.",
    "..dgd..",
    "...r..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
  }

  function drawBract(cx, cy) {
    dot(cx - 1, cy - 1, "w"); dot(cx, cy - 1, "w"); dot(cx + 1, cy - 1, "q");
    dot(cx - 1, cy, "w");     dot(cx, cy, "w");     dot(cx + 1, cy, "s");
    dot(cx - 1, cy + 1, "q"); dot(cx, cy + 1, "s"); dot(cx + 1, cy + 1, "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const open = 0.5 - 0.5 * Math.cos(phase) > 0.5 ? 1 : 0;
    const flex = Math.sin(phase - 0.6) > 0.45 ? 1 : 0;

    // 赤みのある茎
    for (let y = 9; y <= 18; y++) {
      dot(10, y, "r");
      dot(11, y, "r");
    }

    // 下のハート形の深緑の葉
    paint(heart, 3, 12 + flex);
    paint(heart, 12, 13 - flex);

    // 丸い白色の四枚の総苞が開いて戻る（青灰の陰で輪郭くっきり）
    drawBract(10, 4 - open);
    drawBract(7 - open, 7);
    drawBract(13 + open, 7);
    drawBract(10, 10 + open);

    // 中央の黄色い小さな花穂
    dot(10, 4, "y"); dot(11, 4, "o");
    dot(10, 5, "y"); dot(11, 5, "y");
    dot(10, 6, "o"); dot(11, 6, "o");
    dot(10, 7, "y"); dot(11, 7, "o");
    return canvas;
  };
})();
return chameleonplant_8bit;
},
function(){
const foxtailgrass_8bit = (() => {
  // エノコログサ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#184e28", g: "#2f8c38", m: "#5eb842", l: "#a2e45c",
    y: "#d8fa94", w: "#f4ffce"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const sway = Math.round(Math.sin(phase) * 1.4);
    const lag = Math.round(Math.sin(phase - 1.0) * 1.4);

    // 細い茎
    const stemPts = [
      [6, 19], [6, 18], [5, 17], [5, 16], [5, 15], [5, 14],
      [5, 13], [5, 12], [6, 11], [6, 10], [7, 9], [8, 8]
    ];
    for (let i = 0; i < stemPts.length; i++) {
      const [sx, sy] = stemPts[i];
      const u = i / (stemPts.length - 1);
      const dx = Math.round(u * sway * 0.6);
      dot(sx + dx, sy, i < 6 ? "d" : "g");
      if (i < 5) dot(sx + dx + 1, sy, "g");
    }

    // 細長い葉二枚
    const lSway = Math.sin(phase - 0.7) > 0.35 ? 1 : 0;
    dot(6, 15, "g"); dot(7, 14, "g"); dot(8, 13, "m");
    dot(9, 13, "m"); dot(10, 14, "g"); dot(11, 15 + lSway, "d");
    dot(5, 12, "g"); dot(4, 11, "g"); dot(4, 10, "m");
    dot(4, 9, "m");  dot(3, 8, "l");

    // 穂先の外の柔らかい毛（やや遅れてなびく）
    const hx = 8 + Math.round(sway * 0.6);
    const hy = 5;
    const hairs = [
      [1, -2], [3, -2], [5, -2], [7, -1], [8, 0],
      [9, 2], [9, 4], [2, 3], [4, 3], [6, 4]
    ];
    for (let i = 0; i < hairs.length; i++) {
      const [dx, dy] = hairs[i];
      const extra = i >= 3 ? lag : Math.round(lag * 0.5);
      dot(hx + dx + extra, hy + dy + (dy > 0 ? 1 : 0), dy < 0 ? "y" : "l");
    }

    // 明るい緑の毛に包まれた円柱形の穂（右にしなる）
    const head = [
      "..wlyyl..",
      ".yllmmyl.",
      "ylmmmmmyl",
      "gmmmlmmml",
      ".ddgggmmm",
      "......gmg"
    ];
    for (let j = 0; j < head.length; j++) {
      const row = head[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const shift = i >= 5 ? sway : Math.round(sway * 0.5);
        dot(hx + i + shift, hy + j + (i >= 6 ? Math.round(sway * 0.5) : 0), ch);
      }
    }
    return canvas;
  };
})();
return foxtailgrass_8bit;
},
function(){
const mapleseed_8bit = (() => {
  // カエデの種　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#6e2e24", j: "#b8583c", t: "#e89864", d: "#a43c48",
    r: "#db686e", p: "#f7a29e", w: "#ffdad2"
  };

  // 左右上へ大きくV字に開く薄赤の羽
  const leftWide = [
    ".ddd....",
    "drrrd...",
    "dwwprd..",
    ".dppprd.",
    "..dppprd",
    "...dpprd",
    "....dprd",
    ".....dhd"
  ];

  const leftNarrow = [
    "..dd...",
    ".drrd..",
    ".dpprd.",
    "..dprd.",
    "..dprd.",
    "...drd.",
    "...drd.",
    "....dd."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paintWing(rows, x0, y0, flip, dim) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (dim) ch = ch === "w" ? "p" : ch === "p" ? "r" : ch;
        const x = flip ? x0 + (row.length - 1 - i) : x0 + i;
        dot(x, y0 + j, ch);
      }
    }
  }

  function drawSeed(cx, cy, front) {
    const hi = front ? "t" : "j";
    const mid = front ? "j" : "h";
    dot(cx - 1, cy - 1, hi); dot(cx, cy - 1, mid);
    dot(cx - 1, cy, mid);    dot(cx, cy, "h");
    dot(cx - 1, cy + 1, "h"); dot(cx, cy + 1, "h");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const bx = Math.round(Math.sin(phase));
    const by = Math.round(Math.sin(phase * 2));
    const leftFront = Math.sin(phase) >= 0;

    if (leftFront) {
      paintWing(leftNarrow, 12 + bx, 6 + by, true, true);
      drawSeed(13 + bx, 15 + by, false);
      paintWing(leftWide, 3 + bx, 6 + by, false, false);
      drawSeed(10 + bx, 15 + by, true);
    } else {
      paintWing(leftNarrow, 4 + bx, 6 + by, false, true);
      drawSeed(10 + bx, 15 + by, false);
      paintWing(leftWide, 12 + bx, 6 + by, true, false);
      drawSeed(13 + bx, 15 + by, true);
    }
    return canvas;
  };
})();
return mapleseed_8bit;
},
function(){
const stunstatus_8bit = (() => {
  // 気絶状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#163880", b: "#2e76d8", c: "#7cc4ff",
    o: "#c87814", g: "#f5b822", y: "#ffe84c", w: "#ffffe8"
  };

  function dot(x, y, ink) {
    if (x < 2 || x >= 20 || y < 2 || y >= 20) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function orbitPt(ang) {
    const lx = Math.cos(ang) * 6.4;
    const ly = Math.sin(ang) * 2.7;
    const c = Math.cos(-0.24), s = Math.sin(-0.24);
    return [10.5 + lx * c - ly * s, 10.5 + lx * s + ly * c, Math.sin(ang)];
  }

  function drawOrbit(front) {
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2;
      const z = Math.sin(ang);
      if (front ? z < 0 : z >= 0) continue;
      const [px, py] = orbitPt(ang);
      dot(Math.round(px), Math.round(py), front ? "c" : "n");
      if (front) dot(Math.round(px), Math.round(py) + 1, "b");
    }
  }

  function drawStar(cx, cy, z) {
    const x = Math.round(cx), y = Math.round(cy);
    if (z < -0.2) {
      // 奥では小さく
      dot(x, y - 1, "g");
      dot(x - 1, y, "g"); dot(x, y, "y"); dot(x + 1, y, "o");
      dot(x, y + 1, "o");
    } else if (z < 0.35) {
      dot(x, y - 2, "y");
      dot(x - 1, y - 1, "y"); dot(x, y - 1, "w"); dot(x + 1, y - 1, "g");
      dot(x - 2, y, "g"); dot(x - 1, y, "y"); dot(x, y, "y"); dot(x + 1, y, "g"); dot(x + 2, y, "o");
      dot(x - 1, y + 1, "o"); dot(x, y + 1, "g"); dot(x + 1, y + 1, "o");
      dot(x, y + 2, "o");
    } else {
      // 手前では大きく輝く
      dot(x, y - 2, "w");
      dot(x - 1, y - 1, "y"); dot(x, y - 1, "w"); dot(x + 1, y - 1, "y");
      dot(x - 2, y, "y"); dot(x - 1, y, "w"); dot(x, y, "w"); dot(x + 1, y, "y"); dot(x + 2, y, "g");
      dot(x - 1, y + 1, "g"); dot(x, y + 1, "y"); dot(x + 1, y + 1, "o");
      dot(x, y + 2, "o");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = (t / 48) * Math.PI * 2;
    const stars = [];
    for (let i = 0; i < 3; i++) {
      const [sx, sy, z] = orbitPt(phase + i * Math.PI * 2 / 3 + 0.55);
      stars.push({ sx, sy, z });
    }
    stars.sort((a, b) => a.z - b.z);

    drawOrbit(false);
    for (const s of stars) if (s.z < 0) drawStar(s.sx, s.sy, s.z);
    drawOrbit(true);
    for (const s of stars) if (s.z >= 0) drawStar(s.sx, s.sy, s.z);
    return canvas;
  };
})();
return stunstatus_8bit;
},
function(){
const silencestatus_8bit = (() => {
  // 沈黙状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#849abf", q: "#c4d2e8", w: "#ffffff", e: "#30385a",
    d: "#8c1828", r: "#ee3c46", p: "#ff9e94"
  };

  // 角の丸い白い吹き出し（下・右に青灰の陰）
  const bubble = [
    "..wwwwwwwwwwwwww..",
    ".wwwwwwwwwwwwwwww.",
    "wwwwwwwwwwwwwwwwwq",
    "wwwwwwwwwwwwwwwwwq",
    "wwwwwwwwwwwwwwwwwq",
    "wwwwwwwwwwwwwwwwwq",
    "wwwwwwwwwwwwwwwwwq",
    "wwwwwwwwwwwwwwwwqs",
    ".qqwwwwwwwwwwwwqs.",
    "..ssqwwwwwwqqsss..",
    "....wqqssssssss...",
    "...wqs............",
    "...ss............."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let slashFrac = 1.0;
    let bigDots = false;
    if (t >= 7 && t < 18) {
      const u = smooth((t - 7) / 11);
      slashFrac = 1.0 - 0.72 * u;
      bigDots = u > 0.45;
    } else if (t >= 18 && t < 25) {
      slashFrac = 0.28;
      bigDots = true;
    } else if (t >= 25 && t < 39) {
      const u = smooth((t - 25) / 14);
      slashFrac = 0.28 + 0.72 * u;
      bigDots = u < 0.45;
    }

    for (let j = 0; j < bubble.length; j++) {
      const row = bubble[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }

    // 吹き出しの中の三つの点（斜線が伸びると小さくなる）
    const xs = [6, 10, 14];
    for (const dx of xs) {
      dot(dx, 8, "e");
      if (bigDots) {
        dot(dx + 1, 8, "e");
        dot(dx, 9, "e");
        dot(dx + 1, 9, "e");
      }
    }

    // 右下がりの赤い斜線一本
    const steps = Math.max(2, Math.round(14 * slashFrac));
    for (let k = 0; k <= steps; k++) {
      const sx = 3 + k;
      const sy = 3 + k;
      dot(sx + 1, sy, "p");
      dot(sx, sy, "r");
      dot(sx, sy + 1, "d");
    }
    return canvas;
  };
})();
return silencestatus_8bit;
},
function(){
const confusionstatus_8bit = (() => {
  // 混乱状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#361860", p: "#5e2aa0", m: "#8c46d8", l: "#b676f4",
    b: "#7ea2ff", c: "#c4daff", w: "#f4f8ff"
  };

  function dot(x, y, ink) {
    if (x < 1 || x >= 20 || y < 1 || y >= 20) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = (t / 48) * Math.PI * 2;
    const rock = Math.sin(phase) * 0.45;
    const sheenU = ((t / 48) * 1.25) % 1.0;

    // 立体的な渦巻きの下陰を先に描く
    const samples = 96;
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const r = 7.4 * (1 - u) + 0.8 * u;
      const ang = -0.3 + rock + u * 2.35 * Math.PI * 2;
      const x = Math.round(10 + Math.cos(ang) * r);
      const y = Math.round(10 + Math.sin(ang) * r);
      pts.push([x, y, u]);
      dot(x, y + 1, "d");
    }

    // 紫の太い一本線と移動する青紫の照り
    for (let i = 0; i < pts.length; i++) {
      const [x, y, u] = pts[i];
      let dSheen = Math.abs(u - sheenU);
      dSheen = Math.min(dSheen, 1.0 - dSheen);
      let ink = u > 0.65 ? "l" : "m";
      if (dSheen < 0.08) ink = "w";
      else if (dSheen < 0.16) ink = "c";
      else if (dSheen < 0.24) ink = "b";
      dot(x, y, ink);
      dot(x + 1, y, ink === "w" ? "c" : "p");
    }
    return canvas;
  };
})();
return confusionstatus_8bit;
},
function(){
const flee_8bit = (() => {
  // 逃走　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#86a4d0", q: "#c0d4ef", w: "#ffffff",
    b: "#2072c4", c: "#4cc4fc", l: "#c0f2ff"
  };

  // 右へ駆け出す白い人型のシルエット（前傾して走る2ポーズ）
  const runA = [
    ".......www..",
    "......wwww..",
    ".......qqs..",
    ".....wwqq...",
    "..wwwwwwwww.",
    ".qq..wwww.w.",
    "....qwwww...",
    "...sswwqqq..",
    "..ss...qqq..",
    ".ss.....qq..",
    "ss......qq..",
    ".........qq."
  ];

  const runB = [
    ".......www..",
    "......wwww..",
    ".......qqs..",
    ".....wwqq...",
    "...wwwwqqq..",
    "....wwww.q..",
    "...qwwww....",
    "...qwwwwq...",
    "..ss...qqq..",
    ".ss.....qq..",
    "..s.....qq..",
    ".........qq."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const pose = (t % 12) < 6 ? runA : runB;
    const bob = (t % 6) < 3 ? 0 : 1;

    // 左に伸びる水色の短い速度線（外周1px余白を厳守）
    const lines = [
      [5, 6, 3], [5, 9, 4], [5, 13, 3], [6, 16, 3]
    ];
    for (let i = 0; i < lines.length; i++) {
      const [rx, y, len] = lines[i];
      const shift = Math.floor((t + i * 3) / 3) % 2;
      const sx = rx - shift;
      for (let k = 0; k < len; k++) {
        const px = sx - k;
        if (px < 1) continue;
        dot(px, y, k === 0 ? "l" : k < len - 1 ? "c" : "b");
      }
    }

    for (let j = 0; j < pose.length; j++) {
      const row = pose[j];
      for (let i = 0; i < row.length; i++) dot(8 + i, 4 + j + bob, row[i]);
    }
    return canvas;
  };
})();
return flee_8bit;
},
function(){
const extralife_8bit = (() => {
  // 残機追加　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#7c4412", g: "#e6a422", y: "#ffe058", b: "#1e62a8",
    c: "#4ca2e2", w: "#ffffff", s: "#b0c8e2", h: "#12783e", e: "#34cc5c"
  };

  function dot(x, y, ink) {
    if (x < 1 || x >= 21 || y < 1 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let spin = 0;
    if (t >= 8 && t < 28) spin = smooth((t - 8) / 20) * Math.PI * 2;
    const cosA = Math.cos(spin);
    const front = cosA >= 0;
    const rx = Math.max(1.2, 7.2 * Math.abs(cosA));
    const ry = 7.2;
    const cx = 10, cy = 10;

    // 金の縁の丸いメダルと青いエナメル面・白い人型の顔と肩
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const nx = dx / rx, ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        let ink = "g";
        if (d > 0.72) {
          ink = (nx + ny < -0.3) ? "y" : (nx + ny > 0.45 ? "d" : "g");
        } else if (front) {
          ink = ny < -0.2 ? "c" : "b";
          // 白い人型の頭と肩
          const inHead = Math.hypot(nx / 0.42, (ny + 0.22) / 0.34) <= 0.75;
          const inBody = ny >= 0.08 && ny <= 0.68 && Math.abs(nx) <= 0.46;
          if (inHead || inBody) ink = nx > 0.15 ? "s" : "w";
        } else {
          ink = Math.abs(nx) < 0.2 || Math.abs(ny) < 0.2 ? "y" : "g";
        }
        dot(cx + dx, cy + dy, ink);
      }
    }

    // 右下の緑のプラス（メダルが回転したあとに弾む）
    let py = 15;
    if (t >= 28 && t < 43) {
      const b = Math.sin(((t - 28) / 15) * Math.PI);
      py = 15 - Math.round(b * 2);
    }
    const px = 16;
    dot(px, py - 2, "e"); dot(px + 1, py - 2, "h");
    dot(px, py - 1, "e"); dot(px + 1, py - 1, "e");
    dot(px - 2, py, "e"); dot(px - 1, py, "e"); dot(px, py, "w"); dot(px + 1, py, "e"); dot(px + 2, py, "h");
    dot(px - 2, py + 1, "h"); dot(px - 1, py + 1, "e"); dot(px, py + 1, "e"); dot(px + 1, py + 1, "h"); dot(px + 2, py + 1, "h");
    dot(px, py + 2, "h"); dot(px + 1, py + 2, "h");
    return canvas;
  };
})();
return extralife_8bit;
}
]);
