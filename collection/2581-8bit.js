window.pixelBatch("2581-8bit",[
function(){
const worldtreeleaf_8bit = (() => {
  // 世界樹の葉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#045740", d: "#008f54", g: "#22c975", l: "#6cf09b", e: "#c4ffd6",
    u: "#ad531d", o: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb"
  };

  const leaf = [
    "...........lllle",
    ".......lllleeood",
    ".....lleeeeloogd",
    "....lelllglogggd",
    "...lellgooggood.",
    "..lelllggoggggd.",
    "..llgggoooogggd.",
    "..lgggoogggggdd.",
    "..lgggogggoggdd.",
    "..lggooogggddk..",
    "..lggogggdddk...",
    "...lggoddddk....",
    "...ggodddkk.....",
    "..goudkk........",
    ".ou.............",
    "u..............."
  ];

  // 金色の葉脈位置
  const veinPts = [
    [3, 13], [4, 12], [5, 11], [6, 10], [7, 9], [8, 8], [9, 7], [10, 6], [11, 5], [12, 4], [13, 2], [14, 1],
    [6, 8], [8, 6], [10, 4], [8, 10], [10, 8], [12, 6]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const ox = 3, oy = 3;

    for (let j = 0; j < leaf.length; j++) {
      const row = leaf[j];
      const flex = j < 6 ? (sway > 0.55 ? 1 : sway < -0.55 ? -1 : 0) : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          const px = ox + i + flex;
          const py = oy + j;
          if (px >= 1 && px <= 20) dot(px, py, row[i]);
        }
      }
    }

    // 根元から先へ淡く光る金色の葉脈
    const pos = ((t * 0.45) % 20) - 2;
    for (const [vx, vy] of veinPts) {
      const flex = vy < 6 ? (sway > 0.55 ? 1 : sway < -0.55 ? -1 : 0) : 0;
      const distAlong = vx + (15 - vy);
      const d = Math.abs(distAlong - pos * 1.4);
      if (d < 1.35) {
        dot(ox + vx + flex, oy + vy, d < 0.7 ? "w" : "y");
      }
    }

    if (t >= 26 && t < 36) {
      const flex = sway > 0.55 ? 1 : sway < -0.55 ? -1 : 0;
      const sx = ox + 13 + flex, sy = oy + 2;
      dot(sx, sy, "w");
      if (t >= 28 && t < 34) {
        dot(sx - 1, sy, "c"); dot(sx + 1, sy, "c");
        dot(sx, sy - 1, "c");
      }
    }
    return canvas;
  };
})();
return worldtreeleaf_8bit;
},
function(){
const moonstone_8bit = (() => {
  // 月長石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5b668c", s: "#8996ba", b: "#c3cde6", a: "#e6ecf7",
    c: "#85daff", n: "#99f4ff", e: "#d4f5ff", w: "#fffefb"
  };

  const stone = [
    "....aaabbb....",
    "..aaaabbbbbs..",
    ".aaaabbbbbbbs.",
    ".aaabbbbbbbbs.",
    "aaaaabbbbbbbmd",
    "aaaabbbbbbbbsd",
    "aaabbbbbbbbbmd",
    "aaabbbbbbbbbmd",
    "aabbbbbbbbbbmd",
    "aabbbbbbbbbsmd",
    "abbbbbbbbbssmd",
    ".abbbbbbbssmd.",
    ".abbbbbbsssmd.",
    "..ssbsssssmd..",
    "...ssssssdd...",
    ".....dddd....."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 4, oy = 3;
    const bx = 6.5 + Math.sin(t * Math.PI / 24) * 3.0;

    for (let j = 0; j < stone.length; j++) {
      const row = stone[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 奥に浮かぶ青白い月光の帯が右へ滑って戻る
        if (ch !== "d" && ch !== "m") {
          const distY = Math.abs(j - 7.5) / 8;
          const d = Math.abs((i - bx) + (j - 7.5) * 0.28) / (1.05 - distY * 0.3);
          if (d < 0.95) ch = "w";
          else if (d < 1.95 && (i + j) % 2 === 0) ch = "e";
          else if (d < 2.85 && (i + j) % 3 === 0) ch = "c";
        }
        dot(ox + i, oy + j, ch === "m" ? "d" : ch);
      }
    }

    if (t >= 10 && t < 22) {
      dot(ox + 4, oy + 4, "w");
      if (t >= 13 && t < 19) {
        dot(ox + 3, oy + 4, "e"); dot(ox + 5, oy + 4, "e");
        dot(ox + 4, oy + 3, "e"); dot(ox + 4, oy + 5, "e");
      }
    }
    return canvas;
  };
})();
return moonstone_8bit;
},
function(){
const sunstone_8bit = (() => {
  // 太陽石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#8a2414", d: "#c94716", j: "#f5761a", o: "#ffaa2e",
    g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb"
  };

  const stone = [
    ".....oooooo.....",
    "...ooowwwjooj...",
    "..oowwooojjjjj..",
    ".ooooogggjjjjjd.",
    ".ooogggggggjjjd.",
    "oooogggggggjjjdd",
    "oooggggggggjjjdd",
    "ooogggggggjjjjdd",
    "jjogggggggjjjddk",
    "jjjggggggjjjjddk",
    "jjjjjgggjjjjdddk",
    ".jjjjjjjjjjdddk.",
    ".djjjjjjjjdddkk.",
    "..ddjjjdddddkk..",
    "...ddddkkkkkk...",
    ".....kkkkkk....."
  ];

  const flecks = [
    [4, 5], [7, 3], [11, 5], [12, 8], [9, 11], [5, 11], [3, 8], [10, 9]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 3;

    for (let j = 0; j < stone.length; j++) {
      const row = stone[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 中心の橙光が温かく脈打つ
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const r = 2.0 + glow * 1.4;
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) {
          dot(ox + 7 + i, oy + 7 + j, d < r * 0.38 ? "c" : d < r * 0.72 ? "y" : "g");
        }
      }
    }

    // 内側の金粒が順にきらめく
    flecks.forEach(([fx, fy], i) => {
      const k = (t + i * 6) % 48;
      if (k < 8) {
        dot(ox + fx, oy + fy, k >= 2 && k <= 5 ? "w" : "c");
      }
    });
    return canvas;
  };
})();
return sunstone_8bit;
},
function(){
const circuitcell_8bit = (() => {
  // 量子チップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#161730", d: "#22284f", m: "#323f75", s: "#35314e",
    b: "#abc4e5", o: "#d97a12", g: "#ffc523", y: "#ffed76",
    n: "#38dcf5", c: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  // はっきり六角形の基板シルエット
  const chip = [
    "....dddggggddd....",
    "...dgyyddddyymd...",
    "..dddmdgddgdmddd..",
    "..dmmmdgddgdmmmd..",
    ".dgyydmbbbbmdgyyd.",
    ".ddmmmbnnnnnmdkdd.",
    "dgydggbneeeebgdygd",
    "dkddddbnnnnnbddkkd",
    ".ddkkkdbbbbdkkkkd.",
    ".dgyykdmdmdmkyygd.",
    "..dkkdgdkkgdkkkd..",
    "..ddkdgdkkgdkkdd..",
    "...dkgokkkkoggk...",
    "....kkkoooookk...."
  ];

  const tracePts = [
    [4, 1], [5, 1], [7, 2], [10, 2], [12, 1], [13, 1],
    [7, 3], [10, 3],
    [2, 4], [3, 4], [14, 4], [15, 4],
    [1, 6], [2, 6], [4, 6], [5, 6], [12, 6], [13, 6], [15, 6], [16, 6],
    [2, 9], [3, 9], [14, 9], [15, 9],
    [6, 10], [11, 10], [6, 11], [11, 11], [5, 12], [12, 12]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 2, oy = 4;

    for (let j = 0; j < chip.length; j++) {
      const row = chip[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    const r = (t * 0.48) % 9.5;
    for (const [tx, ty] of tracePts) {
      const d = Math.hypot(tx - 8.5, (ty - 6.2) * 1.15);
      if (Math.abs(d - r) < 1.1) dot(ox + tx, oy + ty, "w");
      else if (Math.abs(d - r) < 1.9) dot(ox + tx, oy + ty, "y");
    }

    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const outer = glow > 0.5 ? "c" : "n";
    const inner = glow > 0.65 ? "w" : "e";
    for (let j = 5; j <= 7; j++) {
      for (let i = 7; i <= 10; i++) {
        dot(ox + i, oy + j, (j === 6 && (i === 8 || i === 9)) ? inner : outer);
      }
    }
    return canvas;
  };
})();
return circuitcell_8bit;
},
function(){
const titaniumalloy_8bit = (() => {
  // チタン合金板　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#2e3c59", d: "#4b6287", s: "#7695bd", b: "#b1cde8", e: "#e2f2ff", w: "#fffefb"
  };

  // 角の立った斜め向き装甲プレート＋六角ハニカム模様
  const plate = [
    "....eeebbb.......",
    "...wwekeebbss....",
    "..wbeebdsseebds..",
    ".ebeesbdsbsbsekd.",
    "ebesbbsdsbsbsbsdk",
    "ebdsbsbdsbsbsbsdk",
    "ebdsbsbdsbsbsdsdk",
    "ebdsbdsbsbsdsbsdk",
    ".dkesbsbsbsdsbsdk",
    ".dksbsbsbsbsdsdk.",
    "..dksbsbsekdsdk..",
    "...dkssbsdsddk...",
    "....dksssdddk....",
    ".....dkkddkk....."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dx = tilt > 0.65 ? 1 : tilt < -0.65 ? -1 : 0;
    const ox = 2 + dx, oy = 4;
    const pos = Math.abs(tilt) <= 0.65 ? 2 + ((t * 0.56) % 24) : -99;

    for (let j = 0; j < plate.length; j++) {
      const row = plate[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const d = Math.abs((i + j * 0.72) - pos);
        if (ch !== "k" && d < 1.2) {
          ch = d < 0.55 ? "w" : "e";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    if (t >= 18 && t < 26) {
      dot(ox + 6, oy + 1, "w");
      if (t >= 20 && t < 24) {
        dot(ox + 5, oy + 1, "e"); dot(ox + 7, oy + 1, "e");
      }
    }
    return canvas;
  };
})();
return titaniumalloy_8bit;
},
function(){
const rubyring_8bit = (() => {
  // ルビーの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#ad531d", j: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    k: "#4d0f24", d: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d", w: "#fffefb"
  };

  const ring = [
    "...PPPPP.......",
    "..PRwPPRd......",
    "..PRPPPRd......",
    "..PRRRRd.......",
    "..gdddkg.......",
    ".gfjjjjju......",
    "ggguuuujju.....",
    "gfju...ujju....",
    "gfu.....ujo....",
    "ygo.....oju....",
    "ygu.....jju....",
    "yygo...ojju....",
    ".yyggjjjju.....",
    "..yygjjju......",
    "...oyjoo.......",
    "....ooo........"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dx = tilt > 0.65 ? 1 : 0;
    const ox = 3 + dx, oy = 3;

    for (let j = 0; j < ring.length; j++) {
      const row = ring[j];
      const topShift = j < 5 && tilt < -0.55 ? -1 : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i + topShift, oy + j, row[i]);
      }
    }

    const ts = tilt < -0.55 ? -1 : 0;
    if (t >= 6 && t < 18) {
      const sx = ox + 4 + ts, sy = oy + 1;
      dot(sx, sy, "w");
      if (t >= 9 && t < 15) {
        dot(sx - 1, sy, "c"); dot(sx + 1, sy, "c");
        dot(sx, sy - 1, "c"); dot(sx, sy + 1, "c");
      }
    }
    if (t >= 26 && t < 36) {
      dot(ox + 2, oy + 12, "w");
      if (t >= 28 && t < 34) dot(ox + 3, oy + 12, "c");
    }
    return canvas;
  };
})();
return rubyring_8bit;
},
function(){
const sapphirering_8bit = (() => {
  // サファイアの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", a: "#e6ecf7", w: "#fffefb",
    q: "#121d4a", d: "#1d3880", B: "#2661bf", l: "#389cf0", c: "#85daff", e: "#d4f5ff"
  };

  // 高さ17px（占有率77.3%）の細身な銀指輪＋両脇の白石
  const ring = [
    "......ceec.....",
    ".....celBBd....",
    ".....cllBqd....",
    "...gacllBqdga..",
    "...absBBdqdas..",
    "..bmsmmmmmmmk..",
    "..bgsmm..mmms..",
    "..bgs.....mms..",
    "..ggm.....sms..",
    "..gwm.....msk..",
    "..gwm.....msk..",
    "..gwm.....msk..",
    "..gwgk...kmsk..",
    "...ggwbbssmk...",
    "....gbbssmk....",
    ".....gssmk.....",
    "......kkk......"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const dx = sway > 0.65 ? 1 : 0;
    const ox = 3 + dx, oy = 2;

    for (let j = 0; j < ring.length; j++) {
      const row = ring[j];
      const topShift = j < 5 && sway < -0.55 ? -1 : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i + topShift, oy + j, row[i]);
      }
    }

    const ts = sway < -0.55 ? -1 : 0;
    if (t >= 10 && t < 22) {
      const sx = ox + 8 + ts, sy = oy + 1;
      dot(sx, sy, "w");
      if (t >= 13 && t < 19) {
        dot(sx - 1, sy, "e"); dot(sx + 1, sy, "e");
        dot(sx, sy - 1, "e"); dot(sx, sy + 1, "e");
      }
    }
    if (t >= 28 && t < 36) dot(ox + 3 + ts, oy + 3, "w");
    if (t >= 34 && t < 42) dot(ox + 12 + ts, oy + 3, "e");
    return canvas;
  };
})();
return sapphirering_8bit;
},
function(){
const emeraldring_8bit = (() => {
  // エメラルドの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#ad531d", j: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    k: "#072e29", d: "#045740", m: "#008f54", e: "#22c975", l: "#6cf09b", b: "#c4ffd6", w: "#fffefb"
  };

  const ring = [
    "...llllll......",
    "..leebleed.....",
    "..leeeeekd.....",
    "..leeeemkd.....",
    "..gddddkgu.....",
    ".gfjjjjjuu.....",
    "ggfjuooojju....",
    "ygju...ujoo....",
    "ygou....oou....",
    "ygo.....oju....",
    "ygu.....jju....",
    "oygu...ojou....",
    ".oyygjooju.....",
    "..oyyjjju......",
    "...oyjuu.......",
    "....uuu........"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dx = tilt > 0.65 ? 1 : 0;
    const ox = 3 + dx, oy = 3;
    const pos = Math.abs(tilt) < 0.6 ? 2 + ((t * 0.45) % 12) : -99;

    for (let j = 0; j < ring.length; j++) {
      const row = ring[j];
      const topShift = j < 5 && tilt < -0.55 ? -1 : 0;
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (j <= 3 && (ch === "e" || ch === "l" || ch === "b")) {
          if (Math.abs((i + j * 0.7) - pos) < 0.85) ch = "w";
        }
        dot(ox + i + topShift, oy + j, ch);
      }
    }

    if (t >= 20 && t < 30) {
      dot(ox + 3, oy + 12, "w");
      if (t >= 22 && t < 28) dot(ox + 4, oy + 12, "c");
    }
    return canvas;
  };
})();
return emeraldring_8bit;
},
function(){
const guardamulet_8bit = (() => {
  // 守護のアミュレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", a: "#c3cde6", g: "#daeefe", w: "#fffefb",
    q: "#121d4a", d: "#1d3880", B: "#2661bf", l: "#389cf0", c: "#85daff", e: "#e0ffff"
  };

  const chain = [
    "s.......s",
    ".s.....s.",
    "..s...s..",
    "...s.s...",
    "....b...."
  ];

  const med = [
    ".......b.......",
    "ga...ggbgg...as",
    "gga.bbwgsgwbb.s",
    ".gbbgkkBkkdgsa.",
    "..sbkkBlBkkbs..",
    "...skkBcBkksm..",
    "....dkBlBkkd...",
    "....skkBkkdm...",
    ".....skBsdm....",
    "......dmdk.....",
    ".......kk......"
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const mdx = sway > 0.5 ? 1 : sway < -0.5 ? -1 : 0;

    paint(chain, 6, 2);
    paint(med, 3 + mdx, 7);

    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const gx = 10 + mdx, gy = 12;
    ctx.fillStyle = glow > 0.72 ? palette.w : glow > 0.4 ? palette.e : palette.c;
    ctx.fillRect(gx, gy, 1, 1);
    if (glow > 0.5) {
      ctx.fillStyle = palette.c;
      ctx.fillRect(gx - 1, gy, 1, 1);
      ctx.fillRect(gx + 1, gy, 1, 1);
      ctx.fillRect(gx, gy - 1, 1, 1);
      ctx.fillRect(gx, gy + 1, 1, 1);
    }
    return canvas;
  };
})();
return guardamulet_8bit;
},
function(){
const magicpendant_8bit = (() => {
  // 魔法のペンダント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    d: "#4a1d75", v: "#7a2eb8", l: "#ae5beb", m: "#dc9eff", e: "#f5dcff", w: "#fffefb"
  };

  const chain = [
    "g.......g",
    ".g.....o.",
    "..g...o..",
    "...g.o...",
    "....g...."
  ];

  const pend = [
    "....y....",
    "...gwy...",
    "...gfg...",
    "..ygvfo..",
    ".ygmelvo.",
    ".ygmevvo.",
    "ygmellvvo",
    "ogmllvvuo",
    ".olllvuo.",
    "..ogfju..",
    "...ouu..."
  ];

  const p2 = { ...palette, j: "#ad531d" };

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = p2[row[i]];
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const mdx = sway > 0.5 ? 1 : sway < -0.5 ? -1 : 0;

    paint(chain, 6, 2);
    paint(pend, 6 + mdx, 7);

    // 紫水晶の芯が澄んで光る
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 16);
    const gx = 10 + mdx, gy = 13;
    ctx.fillStyle = glow > 0.6 ? p2.w : p2.e;
    ctx.fillRect(gx, gy, 1, 1);
    if (glow > 0.45) {
      ctx.fillStyle = p2.e;
      ctx.fillRect(gx - 1, gy, 1, 1);
      ctx.fillRect(gx, gy - 1, 1, 1);
      ctx.fillStyle = p2.m;
      ctx.fillRect(gx + 1, gy, 1, 1);
      ctx.fillRect(gx, gy + 1, 1, 1);
    }
    if (t >= 8 && t < 18) {
      ctx.fillStyle = p2.c;
      ctx.fillRect(10 + mdx, 8, 1, 1);
    }
    return canvas;
  };
})();
return magicpendant_8bit;
}
]);
